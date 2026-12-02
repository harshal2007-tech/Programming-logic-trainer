'use strict';
/**
 * workspace.js — validated, account-scoped multi-file workspaces.
 *
 * The browser never supplies a filesystem path. A "path" here is a logical
 * project path such as `Main.java` or `lib/Helper.java`; it is validated,
 * stored in SQLite, and only joined to a temporary directory at execution
 * time (see executor.js). This module owns every validation rule so the API,
 * tests and mobile client all behave identically.
 */
const crypto = require('crypto');
const { db } = require('./db');
const { stripNonCode } = require('./requirements');

const MAX_FILES = 24;
const MAX_FILE_BYTES = 64 * 1024;
const MAX_PATH_LENGTH = 160;
const MAX_SEGMENT_LENGTH = 64;

const LANGUAGE_RULES = {
  java: {
    label: 'Java',
    entryExtension: '.java',
    extensions: ['.java'],
    defaultName: 'Main.java',
  },
  python: {
    label: 'Python',
    entryExtension: '.py',
    extensions: ['.py'],
    defaultName: 'main.py',
  },
  c: {
    label: 'C',
    entryExtension: '.c',
    extensions: ['.c', '.h'],
    defaultName: 'main.c',
  },
  cpp: {
    label: 'C++',
    entryExtension: '.cpp',
    extensions: ['.cpp', '.cc', '.cxx', '.hpp', '.h'],
    defaultName: 'main.cpp',
  },
};

const RESERVED_WINDOWS = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;

function languageRules(languageId) {
  return LANGUAGE_RULES[languageId] || null;
}

function extensionOf(pathValue) {
  const base = String(pathValue).split('/').pop();
  const idx = base.lastIndexOf('.');
  return idx > 0 ? base.slice(idx).toLowerCase() : '';
}

function baseName(pathValue) {
  return String(pathValue).split('/').pop();
}

/**
 * Validate a logical project path for a language. Returns
 * { ok: true, path, name, extension } or { ok: false, error }.
 */
function validatePath(languageId, rawPath, { allowHeader = true } = {}) {
  const rules = languageRules(languageId);
  if (!rules) return { ok: false, error: 'Unsupported language.' };
  let value = String(rawPath == null ? '' : rawPath).trim();
  if (!value) return { ok: false, error: 'Enter a file name, for example ' + rules.defaultName + '.' };
  if (value.length > MAX_PATH_LENGTH) return { ok: false, error: `File paths can be at most ${MAX_PATH_LENGTH} characters.` };
  if (/[\u0000-\u001f]/.test(value)) return { ok: false, error: 'File names cannot contain control characters.' };
  if (value.includes('\\')) return { ok: false, error: 'Use forward slashes (/) to separate folders, not backslashes.' };
  if (value.startsWith('/') || /^[A-Za-z]:/.test(value)) return { ok: false, error: 'Use a project-relative path, not an absolute path.' };
  if (value.includes('..')) return { ok: false, error: 'File paths cannot contain "..".' };
  if (/[<>:"|?*]/.test(value)) return { ok: false, error: 'File names cannot contain < > : " | ? * characters.' };
  const segments = value.split('/');
  if (segments.some((s) => !s || s === '.')) return { ok: false, error: 'File paths cannot contain empty folder names.' };
  for (const segment of segments) {
    if (segment.length > MAX_SEGMENT_LENGTH) return { ok: false, error: `Each folder/file name must be at most ${MAX_SEGMENT_LENGTH} characters.` };
    if (/[. ]$/.test(segment)) return { ok: false, error: 'Folder and file names cannot end with a dot or space.' };
    if (RESERVED_WINDOWS.test(segment)) return { ok: false, error: `"${segment}" is a reserved Windows file name. Choose another name.` };
  }
  const extension = extensionOf(value);
  const allowed = allowHeader ? rules.extensions : [rules.entryExtension];
  if (!allowed.includes(extension)) {
    const shown = allowed.map((x) => x).join(' or ');
    return {
      ok: false,
      error: `${rules.label} files must end with ${shown}. You entered "${baseName(value)}".`,
    };
  }
  return { ok: true, path: segments.join('/'), name: baseName(value), extension };
}

/** Find a public top-level type in Java source (comments/strings removed). */
function javaPublicType(code) {
  const clean = stripNonCode(String(code || ''), 'java');
  const match = clean.match(/\bpublic\s+(?:final\s+|abstract\s+|sealed\s+|non-sealed\s+)?(?:class|interface|enum|record)\s+([A-Za-z_$][\w$]*)/);
  return match ? match[1] : null;
}

/** Validate source content. Java public type names must match the file name. */
function validateContent(languageId, pathValue, content) {
  const text = String(content == null ? '' : content);
  if (Buffer.byteLength(text, 'utf8') > MAX_FILE_BYTES) {
    return { ok: false, error: `A file can be at most ${Math.floor(MAX_FILE_BYTES / 1024)} KB.` };
  }
  if (text.includes('\u0000')) return { ok: false, error: 'Source files cannot contain NUL bytes.' };
  if (languageId === 'java') {
    const publicType = javaPublicType(text);
    const base = baseName(pathValue).replace(/\.java$/i, '');
    if (publicType && publicType !== base) {
      return {
        ok: false,
        error: `Java requires the file name to match the public class. Rename this file to ${publicType}.java, or rename the public class to ${base}.`,
        publicType,
        expectedName: `${publicType}.java`,
      };
    }
  }
  return { ok: true };
}

/** Starter/initial file name for a question. */
function initialPathFor(languageId, code) {
  const rules = languageRules(languageId);
  if (languageId === 'java') {
    const type = javaPublicType(code);
    if (type) return `${type}.java`;
  }
  return rules ? rules.defaultName : 'main.txt';
}

function rowToFile(row) {
  return {
    id: row.id,
    path: row.path,
    name: baseName(row.path),
    content: row.content,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function rowToWorkspace(row) {
  return {
    id: row.id,
    questionId: row.question_id,
    name: row.name,
    languageId: row.language_id,
    entryFileId: row.entry_file_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const Q = {
  byId: db.prepare('SELECT * FROM workspaces WHERE id = ?'),
  byUserQuestion: db.prepare('SELECT * FROM workspaces WHERE user_id = ? AND question_id = ?'),
  list: db.prepare('SELECT * FROM workspaces WHERE user_id = ? ORDER BY updated_at DESC'),
  files: db.prepare('SELECT * FROM workspace_files WHERE workspace_id = ? ORDER BY path COLLATE NOCASE'),
  fileById: db.prepare('SELECT * FROM workspace_files WHERE id = ? AND workspace_id = ?'),
  fileByPath: db.prepare('SELECT * FROM workspace_files WHERE workspace_id = ? AND path = ?'),
  countFiles: db.prepare('SELECT COUNT(*) AS n FROM workspace_files WHERE workspace_id = ?'),
};

function getWorkspaceForUser(userId, workspaceId) {
  const row = Q.byId.get(String(workspaceId));
  if (!row || row.user_id !== userId) return null;
  return row;
}

function getWorkspace(userId, workspaceId) {
  const row = getWorkspaceForUser(userId, workspaceId);
  if (!row) return null;
  const files = Q.files.all(row.id).map(rowToFile);
  return { ...rowToWorkspace(row), files };
}

function listWorkspaces(userId) {
  return Q.list.all(userId).map((row) => {
    const files = Q.files.all(row.id).map(rowToFile);
    return { ...rowToWorkspace(row), files };
  });
}

function createWorkspace({ userId, questionId = null, name, languageId, initialPath, initialContent = '', entry = true }) {
  const rules = languageRules(languageId);
  if (!rules) throw new Error('Unsupported language.');
  const pathCheck = validatePath(languageId, initialPath || rules.defaultName, { allowHeader: false });
  if (!pathCheck.ok) throw new Error(pathCheck.error);
  const contentCheck = validateContent(languageId, pathCheck.path, initialContent);
  if (!contentCheck.ok) throw new Error(contentCheck.error);
  const now = Date.now();
  const workspaceId = crypto.randomUUID();
  const fileId = crypto.randomUUID();
  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare('INSERT INTO workspaces (id, user_id, question_id, name, language_id, entry_file_id, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?)')
      .run(workspaceId, userId, questionId, String(name || 'My project').slice(0, 120), languageId, entry ? fileId : null, now, now);
    db.prepare('INSERT INTO workspace_files (id, workspace_id, path, content, created_at, updated_at) VALUES (?,?,?,?,?,?)')
      .run(fileId, workspaceId, pathCheck.path, String(initialContent || ''), now, now);
    db.exec('COMMIT');
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch (_) {}
    throw err;
  }
  return getWorkspace(userId, workspaceId);
}

/** Return the account's workspace for a question, creating it from draft/starter. */
function getOrCreateForQuestion(userId, questionId) {
  const existing = Q.byUserQuestion.get(userId, questionId);
  if (existing) return getWorkspace(userId, existing.id);

  const q = db.prepare(`
    SELECT q.*, t.language_id, t.name AS topic_name
    FROM questions q JOIN topics t ON t.id = q.topic_id
    WHERE q.id = ?`).get(questionId);
  if (!q) return null;
  const draft = db.prepare('SELECT code FROM drafts WHERE user_id = ? AND question_id = ?').get(userId, questionId);
  const code = draft?.code ?? q.starter_code ?? '';
  const path = initialPathFor(q.language_id, code);
  return createWorkspace({
    userId,
    questionId,
    name: q.title,
    languageId: q.language_id,
    initialPath: path,
    initialContent: code,
  });
}

function addFile(userId, workspaceId, { path: rawPath, content = '' }) {
  const ws = getWorkspaceForUser(userId, workspaceId);
  if (!ws) return { status: 404, error: 'Workspace not found.' };
  if (Q.countFiles.get(ws.id).n >= MAX_FILES) return { status: 400, error: `A project can contain at most ${MAX_FILES} files.` };
  const check = validatePath(ws.language_id, rawPath);
  if (!check.ok) return { status: 400, error: check.error };
  if (Q.fileByPath.get(ws.id, check.path)) return { status: 409, error: `A file named ${check.path} already exists in this project.` };
  const contentCheck = validateContent(ws.language_id, check.path, content);
  if (!contentCheck.ok) return { status: 400, error: contentCheck.error, ...contentCheck };
  const now = Date.now();
  const id = crypto.randomUUID();
  db.prepare('INSERT INTO workspace_files (id, workspace_id, path, content, created_at, updated_at) VALUES (?,?,?,?,?,?)')
    .run(id, ws.id, check.path, String(content || ''), now, now);
  db.prepare('UPDATE workspaces SET updated_at = ? WHERE id = ?').run(now, ws.id);
  return { status: 200, file: rowToFile(Q.fileById.get(id, ws.id)), workspace: getWorkspace(userId, ws.id) };
}

function updateFile(userId, workspaceId, fileId, { path: rawPath, content }) {
  const ws = getWorkspaceForUser(userId, workspaceId);
  if (!ws) return { status: 404, error: 'Workspace not found.' };
  const existing = Q.fileById.get(String(fileId), ws.id);
  if (!existing) return { status: 404, error: 'File not found.' };
  const nextPath = rawPath == null ? existing.path : rawPath;
  const check = validatePath(ws.language_id, nextPath);
  if (!check.ok) return { status: 400, error: check.error };
  const nextContent = content == null ? existing.content : String(content);
  const contentCheck = validateContent(ws.language_id, check.path, nextContent);
  if (!contentCheck.ok) return { status: 400, error: contentCheck.error, ...contentCheck };
  const duplicate = Q.fileByPath.get(ws.id, check.path);
  if (duplicate && duplicate.id !== existing.id) {
    return { status: 409, error: `A file named ${check.path} already exists. Choose a different name.` };
  }
  const now = Date.now();
  db.prepare('UPDATE workspace_files SET path = ?, content = ?, updated_at = ? WHERE id = ? AND workspace_id = ?')
    .run(check.path, nextContent, now, existing.id, ws.id);
  db.prepare('UPDATE workspaces SET updated_at = ? WHERE id = ?').run(now, ws.id);
  return {
    status: 200,
    file: rowToFile(Q.fileById.get(existing.id, ws.id)),
    workspace: getWorkspace(userId, ws.id),
  };
}

function deleteFile(userId, workspaceId, fileId) {
  const ws = getWorkspaceForUser(userId, workspaceId);
  if (!ws) return { status: 404, error: 'Workspace not found.' };
  const files = Q.files.all(ws.id);
  if (files.length <= 1) return { status: 400, error: 'A project must keep at least one file.' };
  const target = files.find((f) => f.id === String(fileId));
  if (!target) return { status: 404, error: 'File not found.' };
  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare('DELETE FROM workspace_files WHERE id = ? AND workspace_id = ?').run(target.id, ws.id);
    if (ws.entry_file_id === target.id) {
      const next = files.find((f) => f.id !== target.id);
      db.prepare('UPDATE workspaces SET entry_file_id = ?, updated_at = ? WHERE id = ?').run(next.id, Date.now(), ws.id);
    } else {
      db.prepare('UPDATE workspaces SET updated_at = ? WHERE id = ?').run(Date.now(), ws.id);
    }
    db.exec('COMMIT');
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch (_) {}
    throw err;
  }
  return { status: 200, workspace: getWorkspace(userId, ws.id) };
}

function setEntry(userId, workspaceId, fileId) {
  const ws = getWorkspaceForUser(userId, workspaceId);
  if (!ws) return { status: 404, error: 'Workspace not found.' };
  const file = Q.fileById.get(String(fileId), ws.id);
  if (!file) return { status: 404, error: 'File not found.' };
  if (extensionOf(file.path) !== languageRules(ws.language_id)?.entryExtension &&
      !(ws.language_id === 'cpp' && ['.cc', '.cxx'].includes(extensionOf(file.path)))) {
    return { status: 400, error: `The runnable entry file must be a ${languageRules(ws.language_id)?.entryExtension} file.` };
  }
  db.prepare('UPDATE workspaces SET entry_file_id = ?, updated_at = ? WHERE id = ?').run(file.id, Date.now(), ws.id);
  return { status: 200, workspace: getWorkspace(userId, ws.id) };
}

/**
 * Validate an optional editor snapshot for execution.
 *
 * Run/Submit must compile exactly what the learner sees, not a stale database
 * row. The browser sends the live contents of every open workspace file. We
 * accept only paths that already belong to this account's workspace, so a
 * snapshot cannot create arbitrary files or escape the temporary directory.
 * The complete file set is required because helper classes/modules may be
 * needed by the entry file.
 */
function validateSnapshot(workspace, snapshotFiles) {
  if (!Array.isArray(snapshotFiles) || snapshotFiles.length === 0) {
    return { ok: false, error: 'The editor snapshot is empty. Refresh the file list and try again.' };
  }
  if (snapshotFiles.length > MAX_FILES) {
    return { ok: false, error: `A project can contain at most ${MAX_FILES} files.` };
  }
  const known = new Set(workspace.files.map((f) => f.path));
  const seen = new Set();
  const files = [];
  for (const item of snapshotFiles) {
    if (!item || typeof item.path !== 'string' || typeof item.content !== 'string') {
      return { ok: false, error: 'Every snapshot file needs a path and text content.' };
    }
    const check = validatePath(workspace.languageId, item.path);
    if (!check.ok) return { ok: false, error: check.error };
    if (!known.has(check.path)) {
      return { ok: false, error: `The editor snapshot contains an unknown file (${check.path}). Refresh the file list and try again.` };
    }
    if (seen.has(check.path)) {
      return { ok: false, error: `The editor snapshot contains ${check.path} twice.` };
    }
    if (Buffer.byteLength(item.content, 'utf8') > MAX_FILE_BYTES) {
      return { ok: false, error: `${check.path} is larger than ${Math.floor(MAX_FILE_BYTES / 1024)} KB.` };
    }
    if (item.content.includes('\u0000')) {
      return { ok: false, error: `${check.path} contains a NUL byte.` };
    }
    seen.add(check.path);
    files.push({ path: check.path, content: item.content });
  }
  if (seen.size !== known.size) {
    return { ok: false, error: 'The editor snapshot is out of date. Refresh the file list and try again.' };
  }
  return { ok: true, files };
}

/** Files for execution: [{path, content}], entry path, entry content. */
function executionPayload(userId, workspaceId, fileId = null, snapshotFiles = null) {
  const workspace = getWorkspace(userId, workspaceId);
  if (!workspace) return { status: 404, error: 'Workspace not found.' };
  const entryId = fileId || workspace.entryFileId || workspace.files[0]?.id;
  const entry = workspace.files.find((f) => f.id === entryId);
  if (!entry) return { status: 400, error: 'Choose a runnable entry file first.' };
  const rules = languageRules(workspace.languageId);
  const ext = extensionOf(entry.path);
  const validEntry = ext === rules.entryExtension || (workspace.languageId === 'cpp' && ['.cc', '.cxx'].includes(ext));
  if (!validEntry) return { status: 400, error: `The entry file must be a ${rules.entryExtension} source file.` };

  if (snapshotFiles != null) {
    const check = validateSnapshot(workspace, snapshotFiles);
    if (!check.ok) return { status: 400, error: check.error };
    const snapEntry = check.files.find((f) => f.path === entry.path);
    if (!snapEntry) return { status: 400, error: 'The entry file is missing from the editor snapshot. Refresh and try again.' };
    return {
      status: 200,
      workspace,
      entry: { ...entry, content: snapEntry.content },
      files: check.files,
      snapshot: true,
    };
  }

  return {
    status: 200,
    workspace,
    entry,
    files: workspace.files.map((f) => ({ path: f.path, content: f.content })),
    snapshot: false,
  };
}

module.exports = {
  LANGUAGE_RULES,
  MAX_FILES,
  MAX_FILE_BYTES,
  validatePath,
  validateContent,
  javaPublicType,
  initialPathFor,
  getWorkspace,
  listWorkspaces,
  getOrCreateForQuestion,
  createWorkspace,
  addFile,
  updateFile,
  deleteFile,
  setEntry,
  validateSnapshot,
  executionPayload,
};
