import { expect, test, type Page } from '@playwright/test';

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(`console.error: ${msg.text()}`);
    }
  });
  return errors;
}

async function waitForPreloaderToClear(page: Page) {
  const preloader = page.getByTestId('gooey-preloader');
  if (await preloader.count()) {
    await preloader.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
  }
}

test.describe('Portfolio real-browser E2E smoke tests', () => {
  test('Regular Mode loads with zero errors, single SM mark, loaded hero image, and Dock scroll-spy', async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await page.goto('/?preview=regular');
    await waitForPreloaderToClear(page);

    // Exactly one SM button in the hero (prevents duplicate overlap regression)
    const smButtons = page.getByRole('button', { name: 'SM' });
    await expect(smButtons).toHaveCount(1);
    await expect(smButtons.first()).toBeVisible();

    // No Birthday Mode click toggles visible in Regular Mode
    await expect(page.getByRole('button', { name: /01\/07 Preview/i })).toHaveCount(0);

    // Hero portrait actually loaded (naturalWidth > 0)
    const heroLoaded = await page.evaluate(() => {
      const imgs = Array.from(
        document.querySelectorAll<HTMLImageElement>('img.hero-portrait-img'),
      );
      return imgs.some((img) => img.complete && img.naturalWidth > 0);
    });
    expect(heroLoaded).toBe(true);

    // Bottom Dock is hidden at scrollY = 0
    await expect(page.getByTestId('floating-dock')).toHaveCount(0);

    // Scrolling past 140px reveals the bottom Dock
    await page.evaluate(() => window.scrollTo(0, 600));
    await expect(page.getByTestId('floating-dock')).toBeVisible({ timeout: 5000 });

    // Scroll to contact and ensure no broken images
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);

    const brokenImages = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLImageElement>('img'))
        .filter((img) => img.complete && img.naturalWidth === 0)
        .map((img) => img.src),
    );
    expect(brokenImages).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('Typing "sipra" unlocks Birthday Mode and renders Lookbook FlexCarousel cleanly', async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await page.goto('/?preview=regular');
    await waitForPreloaderToClear(page);

    await page.keyboard.type('SiPrA', { delay: 40 });
    await expect(page).toHaveURL(/\?preview=birthday/);
    await expect(page.getByTestId('birthday-experience')).toBeVisible({
      timeout: 10000,
    });

    // Scroll to Lookbook and verify either WebGL canvas OR fallback renders with non-zero dimensions
    const lookbook = page.locator('#lookbook');
    await lookbook.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);

    const carouselBox = await page
      .getByTestId('flex-carousel')
      .first()
      .boundingBox();
    expect(carouselBox).not.toBeNull();
    expect((carouselBox?.width ?? 0) > 200).toBe(true);
    expect((carouselBox?.height ?? 0) > 200).toBe(true);

    const hasCanvasOrFallback = await page.evaluate(() => {
      const root = document.querySelector('[data-testid="flex-carousel"]');
      if (!root) return false;
      const canvas = root.querySelector('canvas');
      const fallback = root.querySelector('[data-testid="flex-carousel-fallback"]');
      return (
        (canvas !== null && canvas.width > 0 && canvas.height > 0) ||
        fallback !== null
      );
    });
    expect(hasCanvasOrFallback).toBe(true);

    // No broken images across Birthday Mode
    const brokenImages = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLImageElement>('img'))
        .filter((img) => img.complete && img.naturalWidth === 0)
        .map((img) => img.src),
    );
    expect(brokenImages).toEqual([]);

    // Exit Birthday Mode via footer button
    const exitBtn = page.getByRole('button', { name: 'Exit Birthday Preview' });
    await exitBtn.scrollIntoViewIfNeeded();
    await exitBtn.click();
    await expect(page).toHaveURL(/\?preview=regular/);
    expect(errors).toEqual([]);
  });

  test('Triple-clicking SM in Regular Mode unlocks Birthday Mode', async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await page.goto('/?preview=regular');
    await waitForPreloaderToClear(page);

    const smBtn = page.getByRole('button', { name: 'SM' });
    await smBtn.click({ clickCount: 3 });

    await expect(page).toHaveURL(/\?preview=birthday/);
    await expect(page.getByTestId('birthday-experience')).toBeVisible({
      timeout: 10000,
    });
    expect(errors).toEqual([]);
  });
});
