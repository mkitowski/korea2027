import { expect, test } from '@playwright/test';

const MOCK_WEATHER = [
  { current: { temperature_2m: 1.2, weather_code: 1, wind_speed_10m: 9.4 } },
  { current: { temperature_2m: 8.5, weather_code: 0, wind_speed_10m: 18.1 } },
];

test.beforeEach(async ({ page }) => {
  await page.route('https://api.open-meteo.com/**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_WEATHER),
    });
  });
});

test.describe('Korea 2027 Trip Manager', () => {
  test('loads live bar, packing list, and persists changes in localStorage', async ({ page }) => {
    await page.goto('./');

    await expect(page.getByRole('heading', { name: 'Korea 2027' })).toBeVisible();
    await expect(page.getByText('15–26 lutego 2027')).toBeVisible();
    await expect(page.getByText('1°C')).toBeVisible();
    await expect(page.getByText('9°C')).toBeVisible();

    const itemName = 'Słuchawki ANC';
    await page.getByPlaceholder('Dodaj rzecz do spakowania...').fill(itemName);
    await page.getByRole('button', { name: /Dodaj/i }).click();
    await expect(page.getByText(itemName)).toBeVisible();

    // Reload and verify persistence
    await page.reload();
    await expect(page.getByText(itemName)).toBeVisible();

    // Toggle packed checkbox for the newly added item
    const itemRow = page.locator('li', { hasText: itemName });
    await itemRow.getByRole('checkbox').check();
    await expect(itemRow.getByRole('checkbox')).toBeChecked();

    // Delete item
    await itemRow.getByTitle('Usuń').click();
    await expect(page.getByText(itemName)).toHaveCount(0);
  });

  test('switches tabs and manages Timeline and Budget flows', async ({ page, isMobile }) => {
    await page.goto('./');

    const nav = isMobile ? page.locator('nav').last() : page.locator('header nav');

    // Timeline flow
    await nav.getByRole('button', { name: /Timeline/i }).click();
    await expect(page.getByText('Tu jesteśmy')).toBeVisible();

    const taskName = 'Kupić ubezpieczenie';
    await page.getByPlaceholder('Zadanie przed wyjazdem...').fill(taskName);
    await page.getByTitle('Dodaj').click();
    await expect(page.getByText(taskName)).toBeVisible();

    // Budget flow
    await nav.getByRole('button', { name: /Budżet/i }).click();
    await expect(page.getByText('Suma planowana')).toBeVisible();

    const budgetItem = 'Kawa w Seulu';
    await page.getByPlaceholder('Element (np. Loty)').fill(budgetItem);
    await page.getByPlaceholder('Plan').fill('300');
    await page.getByPlaceholder('Wydane').fill('120');
    await page.getByTitle('Dodaj pozycję').click();

    if (isMobile) {
      // Mobile uses card layout and should not overflow horizontally
      await expect(page.locator('.md\\:hidden').getByText(budgetItem)).toBeVisible();
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(hasOverflow).toBe(false);
    } else {
      await expect(page.locator('table').getByText(budgetItem)).toBeVisible();
    }
  });

  test('serves valid PWA manifest and icons', async ({ request }) => {
    const manifestRes = await request.get('./manifest.webmanifest');
    expect(manifestRes.status()).toBe(200);
    const manifest = await manifestRes.json();
    expect(manifest.short_name).toBe('Korea 2027');
    expect(manifest.display).toBe('standalone');
    expect(manifest.icons.length).toBeGreaterThanOrEqual(3);

    for (const icon of manifest.icons) {
      const iconPath = icon.src.replace(/^\.\//, './');
      const iconRes = await request.get(iconPath);
      expect(iconRes.status()).toBe(200);
    }
  });
});
