import type { CartItem } from '../types/frecuency';

export const CART_STORAGE_KEY = 'frecuency_cart_v1';
export const CART_UPDATED_EVENT = 'frecuency:cart-updated';

export type SaveCartResult =
  | { ok: true }
  | { ok: false; message: string };

function getStorage(storage?: Storage): Storage | null {
  if (storage) return storage;
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function notifyCartUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CART_UPDATED_EVENT));
  }
}

export function loadCart(storage?: Storage): CartItem[] {
  const target = getStorage(storage);
  if (!target) return [];

  try {
    const raw = target.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is CartItem =>
        Boolean(entry) &&
        typeof entry.id === 'string' &&
        typeof entry.productName === 'string' &&
        typeof entry.quantity === 'number' &&
        typeof entry.unitPrice === 'number'
    );
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[], storage?: Storage): SaveCartResult {
  const target = getStorage(storage);
  if (!target) {
    return {
      ok: false,
      message:
        'El almacenamiento de sesión no está disponible en este navegador. Tu diseño sigue abierto para que no pierdas el trabajo.',
    };
  }

  try {
    target.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    notifyCartUpdated();
    return { ok: true };
  } catch {
    return {
      ok: false,
      message:
        'No fue posible guardar el diseño en la sesión del navegador (espacio insuficiente o almacenamiento bloqueado). Tu composición sigue activa en el editor para que puedas reducir capas o reintentar.',
    };
  }
}

export function addCartItem(item: CartItem, storage?: Storage): SaveCartResult {
  const current = loadCart(storage);
  return saveCart([...current, item], storage);
}

export function updateCartItemQuantity(
  id: string,
  quantity: number,
  storage?: Storage
): { items: CartItem[]; result: SaveCartResult } {
  const normalizedQty = Math.max(1, Math.min(99, Math.round(quantity)));
  const current = loadCart(storage);
  const next = current.map((item) =>
    item.id === id ? { ...item, quantity: normalizedQty } : item
  );
  const result = saveCart(next, storage);
  return { items: next, result };
}

export function removeCartItem(
  id: string,
  storage?: Storage
): { items: CartItem[]; result: SaveCartResult } {
  const current = loadCart(storage);
  const next = current.filter((item) => item.id !== id);
  const result = saveCart(next, storage);
  return { items: next, result };
}

export function clearCart(storage?: Storage): SaveCartResult {
  return saveCart([], storage);
}

export function calculateCartTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
}

export function calculateCartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}
