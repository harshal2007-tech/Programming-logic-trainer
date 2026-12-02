const { test, expect } = require('@playwright/test');

test('Homepage loads successfully', async ({ page }) => {
    const response = await page.goto('http://localhost:3000/');

    expect(response.ok()).toBeTruthy();
    await expect(page.locator('body')).toBeVisible();
});

