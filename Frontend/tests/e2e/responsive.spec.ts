import { expect, test } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const SCREENSHOT_DIR =
  'C:/Users/Rivimakia/.gemini/antigravity/brain/699153e0-e6c3-48cb-8197-139eabde5893/scratch/screenshots';

const VIEWPORTS = [
  { name: 'desktop', width: 1280, height: 800, hasTouch: false },
  { name: 'tablet', width: 834, height: 1112, hasTouch: false },
  { name: 'mobile', width: 390, height: 844, hasTouch: true },
] as const;

test.describe('Adaptabilidad responsive en 1280, 834 y 390 px', () => {
  test.beforeAll(() => {
    mkdirSync(SCREENSHOT_DIR, { recursive: true });
  });

  for (const vp of VIEWPORTS) {
    test(`Las 5 rutas no tienen desbordamiento horizontal en ${vp.name} (${vp.width}px)`, async ({
      browser,
    }) => {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        hasTouch: vp.hasTouch,
      });
      const page = await context.newPage();

      // 1. Inicio
      await page.goto('/');
      const homeOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1
      );
      expect(homeOverflow).toBe(true);
      if (vp.name === 'desktop') {
        await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'home-desktop.png') });
      }

      // 2. Catálogo
      await page.goto('/catalogo');
      const catalogGrid = page.getByTestId('catalog-grid');
      await expect(catalogGrid).toBeVisible();
      const catalogCols = await catalogGrid.evaluate(
        (el) => getComputedStyle(el).gridTemplateColumns.split(' ').length
      );
      if (vp.width === 834) {
        expect(catalogCols).toBe(3);
      } else if (vp.width === 390) {
        expect(catalogCols).toBe(2);
      } else {
        expect(catalogCols).toBe(4);
      }
      const catalogOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1
      );
      expect(catalogOverflow).toBe(true);
      if (vp.name === 'desktop') {
        await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'catalogo-desktop.png') });
      }

      // 3. Personalizador
      await page.goto('/personalizador?producto=frecuency-core');
      const stageCanvas = page.getByTestId('editor-stage').locator('canvas').first();
      await expect(stageCanvas).toBeVisible();
      const editorOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1
      );
      expect(editorOverflow).toBe(true);

      if (vp.width === 390) {
        const stageBox = await page.getByTestId('editor-stage').boundingBox();
        const toolsBox = await page.getByTestId('tools-panel').boundingBox();
        expect(stageBox).not.toBeNull();
        expect(toolsBox).not.toBeNull();
        if (stageBox && toolsBox) {
          expect(toolsBox.y).toBeGreaterThanOrEqual(stageBox.y + stageBox.height - 12);
        }
      }

      if (vp.name === 'desktop') {
        await page.screenshot({
          path: resolve(SCREENSHOT_DIR, 'personalizador-desktop.png'),
        });
      } else if (vp.name === 'mobile') {
        await page.screenshot({
          path: resolve(SCREENSHOT_DIR, 'personalizador-mobile.png'),
        });
      }

      // Add item so Carrito & Checkout render full populated flow
      await page.getByTestId('add-to-cart-btn').click();
      await expect(page.getByTestId('editor-status')).toBeVisible();

      // 4. Carrito
      await page.goto('/carrito');
      await expect(page.getByTestId('cart-item-card')).toBeVisible();
      const cartOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1
      );
      expect(cartOverflow).toBe(true);
      if (vp.name === 'desktop') {
        await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'carrito-desktop.png') });
      }

      // 5. Checkout
      await page.goto('/checkout');
      await expect(page.getByTestId('confirm-demo-order-btn')).toBeVisible();
      const checkoutOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1
      );
      expect(checkoutOverflow).toBe(true);
      if (vp.name === 'desktop') {
        await page.screenshot({ path: resolve(SCREENSHOT_DIR, 'checkout-desktop.png') });
      }

      await context.close();
    });
  }

  test('En móvil 390px la interacción táctil mueve una capa y se conserva la posición al cambiar a 834 y 1280px', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const page = await context.newPage();

    await page.goto('/personalizador');
    const stage = page.getByTestId('editor-stage').locator('canvas').first();
    await expect(stage).toBeVisible();

    await page.getByTestId('add-text-btn').click();
    const initialCoords = await page.getByTestId('selected-layer-coords').innerText();

    // Real finger touch drag via CDP on mobile viewport (scroll instantaneously past sticky header)
    await page.evaluate(() => {
      const el = document.querySelector('[data-testid="editor-stage"]');
      if (el) {
        const rect = el.getBoundingClientRect();
        window.scrollTo({
          top: Math.max(0, window.scrollY + rect.top - 100),
          behavior: 'instant',
        });
      }
    });
    await page.waitForTimeout(100);
    const box = await stage.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      const startX = Math.round(box.x + box.width * 0.43);
      const startY = Math.round(box.y + box.height * 0.41);
      const endX = Math.round(box.x + box.width * 0.54);
      const endY = Math.round(box.y + box.height * 0.49);

      const cdp = await context.newCDPSession(page);
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: startX, y: startY, id: 1 }],
      });
      for (let step = 1; step <= 6; step++) {
        const x = Math.round(startX + ((endX - startX) * step) / 6);
        const y = Math.round(startY + ((endY - startY) * step) / 6);
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: [{ x, y, id: 1 }],
        });
        await page.waitForTimeout(25);
      }
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
      });
      await page.waitForTimeout(100);
    }

    const mobileCoords = await page.getByTestId('selected-layer-coords').innerText();
    expect(mobileCoords).not.toBe(initialCoords);

    // Resize to 834px and 1280px: logical coords must stay identical
    await page.setViewportSize({ width: 834, height: 1112 });
    await page.waitForTimeout(150);
    await expect(page.getByTestId('selected-layer-coords')).toHaveText(mobileCoords);

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(150);
    await expect(page.getByTestId('selected-layer-coords')).toHaveText(mobileCoords);

    await context.close();
  });
});
