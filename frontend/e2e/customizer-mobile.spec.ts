import { test, expect } from '@playwright/test';

test.describe('Crocs Customizer - Mobile Portrait Orientation Gate', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('blocks portrait mobile viewports with rotate-to-landscape prompt', async ({ page }) => {
    await page.goto('/');
    const overlay = page.getByTestId('portrait-orientation-overlay');
    await expect(overlay).toBeVisible();
    await expect(page.getByText(/rotate to landscape/i)).toBeVisible();
  });
});

test.describe('Crocs Customizer - Mobile Landscape Horizontal Suite', () => {
  test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('renders side-by-side horizontal layout without portrait overlay', async ({ page }) => {
    await expect(page.getByTestId('portrait-orientation-overlay')).not.toBeVisible();
    await expect(page.getByTestId('size-badge')).toBeVisible();
    await expect(page.getByTestId('reset-customizer-btn')).toBeVisible();

    const sidebarBox = await page.locator('aside').boundingBox();
    const canvasBox = await page.locator('section').boundingBox();
    expect(sidebarBox).not.toBeNull();
    expect(canvasBox).not.toBeNull();
    expect(sidebarBox!.x).toBeLessThan(canvasBox!.x);
    expect(sidebarBox!.height).toBeGreaterThan(300);
  });

  test('switches tabs smoothly between Charms and Shoe Color on mobile landscape', async ({ page }) => {
    const shoeTab = page.getByRole('tab', { name: /shoe color/i });
    const charmsTab = page.getByRole('tab', { name: /charms/i });

    await shoeTab.click();
    await expect(page.getByText(/shoe size/i)).toBeVisible();

    await charmsTab.click();
    await expect(page.getByTestId('charm-card').first()).toBeVisible({ timeout: 15000 });
  });

  test('places charm and requires 2-click reset on mobile landscape', async ({ page }) => {
    const firstCharm = page.getByTestId('charm-card').first();
    await expect(firstCharm).toBeVisible({ timeout: 15000 });
    await firstCharm.click();

    await expect(page.getByTestId('placed-charm')).toHaveCount(1);

    const resetBtn = page.getByTestId('reset-customizer-btn');
    await resetBtn.click();
    await expect(resetBtn).toHaveText(/confirm\?/i);
    await expect(page.getByTestId('placed-charm')).toHaveCount(1);

    await resetBtn.click();
    await expect(page.getByTestId('placed-charm')).toHaveCount(0);
  });

  test('opens and dismisses legal modal on mobile landscape without overflow', async ({ page }) => {
    await page.getByTestId('legal-disclaimers-trigger').click();

    const modal = page.getByTestId('legal-disclaimer-modal');
    await expect(modal).toBeVisible();
    await expect(page.getByText(/non-affiliation/i)).toBeVisible();

    await page.getByTestId('close-legal-modal-btn').click();
    await expect(modal).not.toBeVisible();
  });
});
