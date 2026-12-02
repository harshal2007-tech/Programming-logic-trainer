export const colors = {
  bg: '#070b14',
  bgSoft: '#0a101d',
  panel: '#0f172a',
  panel2: '#111c33',
  panel3: '#16233d',
  border: '#1e2b45',
  borderSoft: '#162137',
  text: '#e6edf7',
  muted: '#a8b7cd',
  muted2: '#8496b0',
  accent: '#60a5fa',
  accent2: '#22d3ee',
  violet: '#a78bfa',
  green: '#34d399',
  red: '#f87171',
  amber: '#fbbf24',
  pink: '#f472b6',
};

export const langMeta = {
  java: { name: 'Java', mark: 'J', color: '#f59e0b', soft: 'rgba(245, 158, 11, .15)' },
  python: { name: 'Python', mark: 'Py', color: '#38bdf8', soft: 'rgba(56, 189, 248, .15)' },
  c: { name: 'C', mark: 'C', color: '#94a3b8', soft: 'rgba(148, 163, 184, .15)' },
  cpp: { name: 'C++', mark: 'C++', color: '#a78bfa', soft: 'rgba(167, 139, 250, .15)' },
};

export const statusMeta = {
  accepted: { label: 'Accepted', color: colors.green, icon: '✓' },
  wrong_answer: { label: 'Wrong answer', color: colors.red, icon: '✗' },
  compile_error: { label: 'Compilation error', color: colors.amber, icon: '!' },
  runtime_error: { label: 'Runtime error', color: colors.amber, icon: '!' },
  time_limit_exceeded: { label: 'Time limit exceeded', color: colors.amber, icon: '⏱' },
  success: { label: 'Finished', color: colors.green, icon: '✓' },
  completed: { label: 'Completed', color: colors.green, icon: '✓' },
  attempted: { label: 'In progress', color: colors.amber, icon: '·' },
  revealed_solution: { label: 'Solution seen', color: colors.violet, icon: '◇' },
  not_started: { label: 'Not started', color: colors.muted2, icon: '·' },
};

export function statusOf(value) {
  return statusMeta[value] || { label: String(value || 'Unknown'), color: colors.muted, icon: '·' };
}

export function levelLabel(level) {
  return `Level ${level}`;
}
