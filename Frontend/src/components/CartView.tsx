import { useEffect, useState } from 'react';
import { formatCOP } from '../data/catalog';
import {
  CART_UPDATED_EVENT,
  calculateCartCount,
  calculateCartTotal,
  loadCart,
  removeCartItem,
  updateCartItemQuantity,
} from '../lib/cartStorage';
import type { CartItem } from '../types/frecuency';

export function CartView() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      setItems(loadCart());
      setHydrated(true);
    };
    sync();
    window.addEventListener(CART_UPDATED_EVENT, sync);
    return () => window.removeEventListener(CART_UPDATED_EVENT, sync);
  }, []);

  function handleQtyChange(id: string, nextQty: number) {
    setStorageWarning(null);
    const { items: updated, result } = updateCartItemQuantity(id, nextQty);
    setItems(updated);
    if (!result.ok) {
      setStorageWarning(result.message);
    }
  }

  function handleRemove(id: string) {
    setStorageWarning(null);
    const { items: updated, result } = removeCartItem(id);
    setItems(updated);
    if (!result.ok) {
      setStorageWarning(result.message);
    }
  }

  const subtotal = calculateCartTotal(items);
  const totalUnits = calculateCartCount(items);

  return (
    <div className="container">
      <nav className="stepper" aria-label="Progreso de compra simulada">
        <div className="stepper-item is-active">
          <span className="stepper-dot">1</span>
          <span className="stepper-label">Carrito</span>
        </div>
        <span className="stepper-line" aria-hidden="true" />
        <div className="stepper-item">
          <span className="stepper-dot">2</span>
          <span className="stepper-label">Envío y pago</span>
        </div>
        <span className="stepper-line" aria-hidden="true" />
        <div className="stepper-item">
          <span className="stepper-dot">3</span>
          <span className="stepper-label">Confirmación</span>
        </div>
      </nav>

      <header style={{ marginBottom: '1rem' }}>
        <h1 className="catalog-title" style={{ fontSize: 'clamp(1.7rem, 3vw, 2.3rem)' }}>
          <span className="chrome-text">Tu carrito</span>{' '}
          <span className="neon-text">de prueba</span>
        </h1>
        <p style={{ margin: '0.35rem 0 0', color: 'var(--text-secondary)' }}>
          Revisa la miniatura de cada camiseta personalizada, ajusta cantidades y
          continúa a la entrega ficticia.
        </p>
      </header>

      {storageWarning ? (
        <div className="alert-banner alert-banner--error" role="alert" style={{ marginBottom: '1rem' }}>
          {storageWarning}
        </div>
      ) : null}

      {!hydrated ? (
        <div className="empty-state" role="status">
          <p>Cargando tu selección...</p>
        </div>
      ) : items.length === 0 ? (
        <section className="empty-state" data-testid="empty-cart-state">
          <h2>Tu carrito está vacío</h2>
          <p>
            Aún no has añadido camisetas personalizadas. Explora el catálogo o
            crea una composición desde cero en el personalizador.
          </p>
          <div className="empty-actions">
            <a href="/catalogo" className="btn-primary">
              Explorar catálogo →
            </a>
            <a href="/personalizador" className="btn-secondary">
              Diseñar desde cero
            </a>
          </div>
        </section>
      ) : (
        <div className="flow-grid">
          <section className="cart-list" aria-label="Artículos en tu carrito">
            {items.map((item) => (
              <article
                key={item.id}
                className="cart-item-card"
                data-testid="cart-item-card"
              >
                <img
                  src={item.thumbnailDataUrl}
                  alt={`Miniatura personalizada de ${item.productName}`}
                  className="cart-thumb"
                  data-testid="cart-item-thumb"
                />

                <div className="cart-item-body">
                  <div className="cart-item-header">
                    <div>
                      <h2 className="cart-item-title">{item.productName}</h2>
                      <p className="cart-item-specs">
                        Color: <strong>{item.colorName}</strong> · Talla:{' '}
                        <strong>{item.size}</strong>
                      </p>
                      <p className="cart-item-specs">
                        Capas: {item.layersSummary.join(', ')}
                      </p>
                    </div>
                    <strong style={{ whiteSpace: 'nowrap' }}>
                      {formatCOP(item.unitPrice * item.quantity)}
                    </strong>
                  </div>

                  <div className="cart-item-actions">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="qty-control" aria-label={`Cantidad para ${item.productName}`}>
                        <button
                          type="button"
                          aria-label={`Disminuir cantidad de ${item.productName}`}
                          onClick={() => handleQtyChange(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                        >
                          −
                        </button>
                        <span data-testid="cart-item-qty">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Aumentar cantidad de ${item.productName}`}
                          onClick={() => handleQtyChange(item.id, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                        {formatCOP(item.unitPrice)} c/u
                      </span>
                    </div>

                    <button
                      type="button"
                      className="mini-btn mini-btn--danger"
                      onClick={() => handleRemove(item.id)}
                      data-testid="remove-cart-item-btn"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>

          <aside className="summary-card" aria-label="Resumen del carrito">
            <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Resumen del pedido</h2>
            <div className="summary-row">
              <span>Prendas ({totalUnits})</span>
              <span>{formatCOP(subtotal)}</span>
            </div>
            <div className="summary-row">
              <span>Envío demostrativo</span>
              <span>Gratis ($0)</span>
            </div>
            <div className="summary-total">
              <span>Total</span>
              <strong data-testid="cart-total">{formatCOP(subtotal)}</strong>
            </div>
            <a href="/checkout" className="btn-primary btn-full-mobile">
              Continuar a entrega y pago →
            </a>
            <a href="/catalogo" className="btn-secondary btn-full-mobile">
              Seguir diseñando
            </a>
          </aside>
        </div>
      )}
    </div>
  );
}
