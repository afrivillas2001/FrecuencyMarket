import { describe, expect, it } from 'vitest';
import {
  addCartItem,
  calculateCartCount,
  calculateCartTotal,
  clearCart,
  loadCart,
  removeCartItem,
  saveCart,
  updateCartItemQuantity,
} from '../../src/lib/cartStorage';
import type { CartItem } from '../../src/types/frecuency';

function createMemoryStorage(shouldThrowOnSet = false): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      if (shouldThrowOnSet) {
        throw new Error('QuotaExceededError');
      }
      store.set(key, value);
    },
  };
}

function makeItem(overrides: Partial<CartItem> = {}): CartItem {
  return {
    id: overrides.id ?? 'item-1',
    productId: overrides.productId ?? 'frecuency-core',
    productName: overrides.productName ?? 'Frecuency Core',
    colorId: overrides.colorId ?? 'negro',
    colorName: overrides.colorName ?? 'Negro',
    size: overrides.size ?? 'M',
    quantity: overrides.quantity ?? 1,
    unitPrice: overrides.unitPrice ?? 79900,
    thumbnailDataUrl: overrides.thumbnailDataUrl ?? 'data:image/jpeg;base64,abc',
    layersSummary: overrides.layersSummary ?? ['Texto: "FRECUENCY"'],
    createdAt: overrides.createdAt ?? '2026-12-11T00:00:00.000Z',
  };
}

describe('cartStorage', () => {
  it('calcula el total correctamente al añadir, actualizar cantidades y eliminar', () => {
    const storage = createMemoryStorage();
    const first = makeItem({ id: 'a', unitPrice: 79900, quantity: 1 });
    const second = makeItem({ id: 'b', unitPrice: 69900, quantity: 2 });

    expect(addCartItem(first, storage)).toEqual({ ok: true });
    expect(addCartItem(second, storage)).toEqual({ ok: true });

    let items = loadCart(storage);
    expect(items).toHaveLength(2);
    expect(calculateCartCount(items)).toBe(3);
    expect(calculateCartTotal(items)).toBe(79900 + 69900 * 2);

    const updated = updateCartItemQuantity('a', 3, storage);
    expect(updated.result).toEqual({ ok: true });
    expect(calculateCartTotal(updated.items)).toBe(79900 * 3 + 69900 * 2);

    const afterRemoveOne = removeCartItem('b', storage);
    expect(afterRemoveOne.items).toHaveLength(1);
    expect(calculateCartTotal(afterRemoveOne.items)).toBe(79900 * 3);

    const afterRemoveLast = removeCartItem('a', storage);
    expect(afterRemoveLast.items).toHaveLength(0);
    expect(calculateCartTotal(afterRemoveLast.items)).toBe(0);
  });

  it('vacía el carrito sin error y devuelve fallo recuperable si sessionStorage rechaza el guardado', () => {
    const okStorage = createMemoryStorage(false);
    saveCart([makeItem()], okStorage);
    expect(clearCart(okStorage)).toEqual({ ok: true });
    expect(loadCart(okStorage)).toEqual([]);

    const failingStorage = createMemoryStorage(true);
    const result = addCartItem(makeItem(), failingStorage);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toContain('almacenamiento');
    }
  });
});
