'use strict';
const { chromium } = require('@playwright/test');
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
  console.error('ADMIN_USERNAME and ADMIN_PASSWORD are required for the admin E2E test.');
  process.exit(1);
}
(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  try {
    await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
    await page.fill('#username', ADMIN_USERNAME);
    await page.fill('#password', ADMIN_PASSWORD);
    await Promise.all([page.waitForURL('**/dashboard'), page.click('#auth-submit')]);
    await page.goto(`${BASE}/admin`, { waitUntil: 'networkidle' });
    await page.waitForSelector('h1');
    const heading = await page.locator('h1').first().innerText();
    if (!heading.includes('Admin console')) throw new Error('admin heading missing: ' + heading);
    const topicRows = await page.locator('.table tbody tr').count();
    if (topicRows < 40) throw new Error('topic table did not render: ' + topicRows);
    const importBtn = await page.locator('#import-all').isVisible();
    if (!importBtn) throw new Error('import button missing');

    // Full UI CRUD round-trip: create -> search -> edit -> delete.
    const suffix = Date.now().toString(36);
    const title = `E2E admin question ${suffix}`;
    const editedTitle = `${title} edited`;
    let createdId = null;
    try {
      await page.click('#admin-new');
      await page.fill('#q-title', title);
      await page.fill('#q-statement', 'Temporary question created by the admin E2E test.');
      await page.evaluate(() => {
        document.getElementById('q-starter').value = 'print("temporary")';
        document.getElementById('q-tests').value = JSON.stringify([{ input: '1', output: '1', hidden: false }]);
        document.getElementById('q-examples').value = JSON.stringify([{ input: '1', output: '1', explanation: 'Identity.' }]);
      });
      const createResponse = page.waitForResponse((res) => res.url().includes('/api/admin/questions') && res.request().method() === 'POST');
      await page.click('#q-save');
      const created = await createResponse;
      if (created.status() !== 201) throw new Error('UI create failed: ' + created.status());
      await page.waitForURL(/\/admin\?search=/);
      await page.waitForSelector('.table');
      const createBody = await created.json();
      createdId = createBody.question.id;

      const row = page.locator('.table tbody tr', { hasText: title }).first();
      await row.waitFor();
      await row.locator('[data-edit]').click();
      await page.waitForSelector('#question-editor-panel:not([hidden])');
      await page.fill('#q-title', editedTitle);
      const updateResponse = page.waitForResponse((res) => res.url().includes(`/api/admin/questions/${createdId}`) && res.request().method() === 'PUT');
      await page.click('#q-save');
      const updated = await updateResponse;
      if (updated.status() !== 200) throw new Error('UI update failed: ' + updated.status());
      await page.waitForURL(/\/admin\?search=/);
      await page.waitForSelector('.table');
      await page.locator('.table tbody tr', { hasText: editedTitle }).first().waitFor();

      page.once('dialog', (dialog) => dialog.accept());
      const deletedResponse = page.waitForResponse((res) => res.url().includes(`/api/admin/questions/${createdId}`) && res.request().method() === 'DELETE');
      await page.locator('.table tbody tr', { hasText: editedTitle }).first().locator('[data-delete]').click();
      const deleted = await deletedResponse;
      if (deleted.status() !== 200) throw new Error('UI delete failed: ' + deleted.status());
      createdId = null;
    } finally {
      if (createdId) {
        await page.evaluate(async (id) => {
          await fetch(`/api/admin/questions/${id}`, { method: 'DELETE', credentials: 'same-origin' });
        }, createdId).catch(() => {});
      }
    }

    if (errors.length) throw new Error('browser errors: ' + errors.join(' | '));
    console.log(JSON.stringify({ ok: true, heading, topicRows, importBtn, crud: 'create-edit-delete' }, null, 2));
  } catch (e) {
    await page.screenshot({ path: 'tests/admin-failure.png', fullPage: true }).catch(() => {});
    console.error(e.stack || e.message);
    process.exit(1);
  } finally { await browser.close(); }
})();
