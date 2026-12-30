import { expect, test } from '@playwright/test';

const MOCK_WEATHER = [
  { current: { temperature_2m: 1.2, weather_code: 1, wind_speed_10m: 9.4 } },
  { current: { temperature_2m: 3.2, weather_code: 2, wind_speed_10m: 15.6 } },
];

test.beforeEach(async ({ page }) => {
  await page.route('https://api.open-meteo.com/**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_WEATHER),
    });
  });
  await page.route('https://api.frankfurter.app/**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ date: '2027-01-01', rates: { KRW: 360 } }),
    });
  });
});

test.describe('Korea 2027 Trip Manager', () => {
  test('loads live bar, packing list, and persists changes in localStorage', async ({ page, isMobile }) => {
    await page.goto('./');

    await expect(page.getByRole('heading', { name: 'Korea 2027' })).toBeVisible();
    const weatherBar = isMobile ? page.getByRole('banner') : page.getByRole('main');
    await expect(weatherBar.getByText('1°C')).toBeVisible();
    await expect(weatherBar.getByText('3°C')).toBeVisible();

    const nav = isMobile ? page.locator('nav').last() : page.locator('header nav');
    await nav.getByRole('button', { name: /Lista rzeczy|Lista/i }).click();

    const itemName = 'Słuchawki ANC';
    await page.getByRole('button', { name: 'Dodaj rzecz' }).click();
    await page.getByPlaceholder('Dodaj rzecz do spakowania...').fill(itemName);
    await page.getByRole('button', { name: /Dodaj/i }).click();
    await expect(page.getByText(itemName)).toBeVisible();

    // Reload and verify persistence
    await page.reload();
    await nav.getByRole('button', { name: /Lista rzeczy|Lista/i }).click();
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
    await nav.getByRole('button', { name: /Timeline|Zadania/i }).click();
    await expect(page.getByText('Tu jesteśmy')).toBeVisible();

    const taskName = 'Kupić ubezpieczenie';
    await page.getByRole('button', { name: 'Dodaj zadanie' }).click();
    await page.getByPlaceholder('Zadanie przed wyjazdem...').fill(taskName);
    await page.getByTitle('Dodaj').click();
    await expect(page.getByText(taskName)).toBeVisible();

    // Budget flow
    await nav.getByRole('button', { name: /Budżet/i }).click();
    await expect(page.getByText('Suma planowana')).toBeVisible();

    const budgetItem = 'Kawa w Seulu';
    await page.getByRole('button', { name: 'Dodaj pozycję budżetu' }).click();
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

  test('uses calculator, map and Korean phrase flows', async ({ page, isMobile }) => {
    await page.goto('./');

    const nav = isMobile ? page.locator('nav').last() : page.locator('header nav');

    await nav.getByRole('button', { name: /Kalkulator|Kurs/i }).click();
    await page.getByLabel('Kwota w KRW').fill('36000');
    await expect(page.getByLabel('Kwota w PLN')).toHaveValue('100.00');

    await nav.getByRole('button', { name: /Mapa/i }).click();
    await page.getByPlaceholder('Nazwa hotelu lub miejsca...').fill('Hotel Testowy');
    await page.getByPlaceholder('Lat (np. 37.56)').fill('37.5651');
    await page.getByPlaceholder('Lng (np. 126.97)').fill('126.9810');
    await page.getByTitle('Dodaj punkt').click();
    await expect(page.getByTitle('Mapa: Hotel Testowy')).toBeVisible();
    await page.getByRole('button', { name: 'Usuń Hotel Testowy' }).click();
    await expect(page.getByTitle('Mapa: Hotel Testowy')).toHaveCount(0);

    await nav.getByRole('button', { name: /Info Korea|Info/i }).click();
    await page.getByRole('button', { name: 'Jedzenie' }).click();
    await expect(page.getByText('고기 빼주세요')).toBeVisible();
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
