import { expect, test } from '@playwright/test';

// 1x1 transparent-magenta PNG valid binary
const SAMPLE_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAH0lEQVQYV2P8z8Dw/z8DAwMjIpgKZgHJMDAyMDIAAH4GBv4k8n2CAAAAAElFTkSuQmCC';

test.describe('Recorrido completo Frecuency V1', () => {
  test('Inicio permite recorrer accesos por teclado y el personalizador soporta entrada directa o desconocida', async ({
    page,
  }) => {
    await page.goto('/');
    const createLink = page.getByRole('link', { name: /Crea tu diseño/i });
    await createLink.focus();
    await expect(createLink).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/personalizador$/);
    await expect(page.getByRole('heading', { name: /Camiseta Base/i })).toBeVisible();

    await page.goto('/personalizador?producto=referencia-desconocida');
    await expect(page.getByRole('heading', { name: /Camiseta Base/i })).toBeVisible();
    await expect(page.getByText(/No encontramos la referencia/i)).toBeVisible();
  });

  test('Catálogo -> Personalizador (capas, error de archivo, fallo de storage) -> Carrito -> Checkout -> Confirmación', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/catalogo');

    await page.getByPlaceholder('Buscar camisetas...').fill('Frecuency');
    await expect(page.getByTestId('product-card-frecuency-core')).toBeVisible();
    await page.getByRole('link', { name: 'Personalizar Frecuency Core' }).click();

    await expect(page).toHaveURL(/\/personalizador\?producto=frecuency-core/);
    await expect(page.getByRole('heading', { name: /Frecuency Core/i })).toBeVisible();

    // Wait for canvas stage mount
    const stage = page.getByTestId('editor-stage').locator('canvas').first();
    await expect(stage).toBeVisible();

    // Change shirt color & size
    await page.getByRole('button', { name: 'Color Negro' }).click();
    await page.getByRole('button', { name: 'L', exact: true }).click();

    // Add text layer & edit it
    await page.getByTestId('add-text-btn').click();
    const textInput = page.locator('#editor-text-input');
    await textInput.fill('CYBER PULSE');

    // Drag layer on stage and verify logical coords change
    const beforeCoords = await page.getByTestId('selected-layer-coords').innerText();
    const box = await stage.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      await page.mouse.move(box.x + box.width * 0.48, box.y + box.height * 0.43);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.56, box.y + box.height * 0.50, {
        steps: 6,
      });
      await page.mouse.up();
    }

    // Scale & rotate via sliders
    await page.locator('#layer-scale-range').fill('130');
    await page.locator('#layer-rotation-range').fill('18');
    const afterCoords = await page.getByTestId('selected-layer-coords').innerText();
    expect(afterCoords).not.toBe(beforeCoords);

    // Upload valid local PNG and invalid .txt file
    await page.getByRole('tab', { name: /Imágenes/i }).click();
    const fileInput = page.getByTestId('image-upload-input');

    await fileInput.setInputFiles({
      name: 'invalido.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('esto no es una imagen'),
    });
    await expect(page.getByTestId('editor-error')).toContainText(/no compatible/i);

    await fileInput.setInputFiles({
      name: 'sello-custom.png',
      mimeType: 'image/png',
      buffer: Buffer.from(SAMPLE_PNG_BASE64, 'base64'),
    });
    await expect(page.getByTestId('editor-status')).toContainText('sello-custom.png');

    // Layer order & deletion in Capas tab
    await page.getByRole('tab', { name: /Capas/i }).click();
    const layerItems = page.getByTestId('layer-item');
    await expect(layerItems).toHaveCount(3);
    const firstTopName = await layerItems.first().innerText();
    expect(firstTopName).toContain('sello-custom');

    // Move top layer down and confirm order changed
    await layerItems.first().getByRole('button', { name: 'Bajar' }).click();
    const updatedTopName = await layerItems.first().innerText();
    expect(updatedTopName).not.toContain('sello-custom');

    // Delete the uploaded sticker layer while preserving the rest
    const stickerRow = layerItems.filter({ hasText: 'sello-custom' });
    await stickerRow.getByRole('button', { name: 'Eliminar' }).click();
    await expect(layerItems).toHaveCount(2);

    // Simulate sessionStorage failure and verify design stays intact
    await page.evaluate(() => {
      const orig = Storage.prototype.setItem;
      (window as unknown as { __origSetItem?: typeof orig }).__origSetItem = orig;
      Storage.prototype.setItem = () => {
        throw new DOMException('QuotaExceededError');
      };
    });

    await page.getByTestId('add-to-cart-btn').click();
    await expect(page.getByTestId('editor-error')).toContainText(/No fue posible guardar/i);
    await expect(page.getByTestId('layer-item')).toHaveCount(2);

    // Restore sessionStorage and add to cart successfully
    await page.evaluate(() => {
      const orig = (window as unknown as { __origSetItem?: Storage['setItem'] }).__origSetItem;
      if (orig) {
        Storage.prototype.setItem = orig;
      }
    });

    await page.getByTestId('add-to-cart-btn').click();
    await expect(page.getByTestId('editor-status')).toContainText(/añadido al carrito/i);
    await page.getByRole('link', { name: /Ver carrito/i }).click();

    // Carrito: reload and verify persistence, thumbnail, variant & total
    await expect(page).toHaveURL(/\/carrito$/);
    await page.reload();

    const thumb = page.getByTestId('cart-item-thumb').first();
    await expect(thumb).toHaveAttribute('src', /^data:image\/jpeg/);
    const imgLoaded = await thumb.evaluate(
      (img: HTMLImageElement) => img.complete && img.naturalWidth > 0
    );
    expect(imgLoaded).toBe(true);

    await expect(page.getByTestId('cart-item-card').first()).toContainText('Negro');
    await expect(page.getByTestId('cart-item-card').first()).toContainText('L');
    await expect(page.getByTestId('cart-total')).toHaveText('$79.900');

    // Increase quantity and check recalculated total
    await page
      .getByRole('button', { name: /Aumentar cantidad de Frecuency Core/i })
      .click();
    await expect(page.getByTestId('cart-item-qty').first()).toHaveText('2');
    await expect(page.getByTestId('cart-total')).toHaveText('$159.800');

    // Navigate to Checkout
    await page.getByRole('link', { name: /Continuar a entrega y pago/i }).click();
    await expect(page).toHaveURL(/\/checkout$/);

    // Incomplete form validation
    await page.getByTestId('confirm-demo-order-btn').click();
    await expect(page.getByTestId('checkout-error-summary')).toBeVisible();
    await expect(page.getByTestId('error-fullName')).toBeVisible();
    await expect(page.getByTestId('checkout-total')).toHaveText('$159.800');

    // Valid fictitious submission
    await page.locator('#checkout-full-name').fill('Camila Torres Demo');
    await page.locator('#checkout-phone').fill('3001234567');
    await page.locator('#checkout-address').fill('Cra 45 #12-34');
    await page.locator('#checkout-city').selectOption('Medellín');
    await page.locator('#checkout-department').selectOption('Antioquia');

    await page.getByTestId('confirm-demo-order-btn').click();
    await expect(page.getByTestId('checkout-confirmation')).toBeVisible();
    await expect(page.getByTestId('header-cart-link')).toContainText('0');

    // Reloading checkout with empty cart shows empty guard
    await page.reload();
    await expect(page.getByTestId('checkout-empty-guard')).toBeVisible();
    await expect(page.getByTestId('confirm-demo-order-btn')).toHaveCount(0);
  });

  test('Eliminar la última línea del carrito muestra el estado vacío', async ({ page }) => {
    await page.goto('/personalizador');
    await expect(page.getByTestId('editor-stage').locator('canvas').first()).toBeVisible();
    await page.getByTestId('add-to-cart-btn').click();
    await page.goto('/carrito');
    await expect(page.getByTestId('cart-item-card')).toHaveCount(1);
    await page.getByTestId('remove-cart-item-btn').click();
    await expect(page.getByTestId('empty-cart-state')).toBeVisible();
    await expect(page.getByRole('link', { name: /Explorar catálogo/i })).toBeVisible();
  });
});
