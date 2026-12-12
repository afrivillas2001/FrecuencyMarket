import { describe, expect, it } from 'vitest';
import {
  BASE_SHIRT,
  formatCOP,
  getProductById,
} from '../../src/data/catalog';
import { validateImageFileMetadata } from '../../src/lib/imageValidation';

describe('catalog resolution and formatting', () => {
  it('resuelve un producto conocido, entrada directa y producto desconocido', () => {
    const known = getProductById('frecuency-core');
    expect(known.found).toBe(true);
    expect(known.isDirectBlank).toBe(false);
    expect(known.product.name).toBe('Frecuency Core');

    const direct = getProductById(null);
    expect(direct.found).toBe(true);
    expect(direct.isDirectBlank).toBe(true);
    expect(direct.product.id).toBe(BASE_SHIRT.id);

    const unknown = getProductById('no-existe-123');
    expect(unknown.found).toBe(false);
    expect(unknown.isDirectBlank).toBe(true);
    expect(unknown.product.id).toBe(BASE_SHIRT.id);
  });

  it('formatea montos en pesos colombianos con separador de miles', () => {
    expect(formatCOP(79900)).toBe('$79.900');
    expect(formatCOP(159800)).toBe('$159.800');
  });
});

describe('image metadata validation', () => {
  it('acepta PNG y JPEG no vacíos y rechaza archivos incompatibles en español', () => {
    expect(
      validateImageFileMetadata({ name: 'estampado.png', type: 'image/png', size: 1024 })
    ).toEqual({ ok: true });

    expect(
      validateImageFileMetadata({ name: 'foto.jpg', type: 'image/jpeg', size: 2048 })
    ).toEqual({ ok: true });

    const txtResult = validateImageFileMetadata({
      name: 'notas.txt',
      type: 'text/plain',
      size: 120,
    });
    expect(txtResult.ok).toBe(false);
    if (!txtResult.ok) {
      expect(txtResult.message).toContain('no compatible');
    }
  });
});
