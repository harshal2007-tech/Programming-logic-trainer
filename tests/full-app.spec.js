const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    headless: false
  });
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto('http://localhost:3000/');
  await page.getByRole('link', { name: 'J Java Enterprise-grade class' }).click();
  await page.getByRole('link', { name: '01 20 q Variables & Data' }).click();
  await page.getByRole('link', { name: 'L1 First Greeting · →' }).click();
  await page.getByRole('textbox', { name: 'Username or email' }).click();
  await page.getByRole('textbox', { name: 'Username or email' }).click();
  await page.getByRole('textbox', { name: 'Username or email' }).fill('sunil_2007_pro');
  await page.getByRole('textbox', { name: 'Password' }).click();
  await page.getByRole('textbox', { name: 'Password' }).fill('sunil@2007');
  await page.getByRole('textbox', { name: 'Password' }).press('Enter');
  await page.locator('.monaco-editor').first().click();
  await page.getByRole('button', { name: 'Submit ✓' }).click();
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Dashboard' }).click();
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Arena' }).click();
  await page.getByRole('button', { name: 'J Java' }).click();
  await page.getByRole('button', { name: 'Create game' }).click();
  await page.getByRole('button', { name: 'A double price = 19.99;' }).click();
  await page.getByRole('button', { name: 'Submit answer' }).click();
  await page.getByRole('button', { name: 'B 6' }).click();
  await page.getByRole('button', { name: 'Submit answer' }).click();
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Quiz' }).click();
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Progress' }).click();
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Compare' }).click();
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'About' }).click();
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Profile' }).click();
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Languages' }).click();
  await page.close();

  // ---------------------
  await context.close();
  await browser.close();
})();