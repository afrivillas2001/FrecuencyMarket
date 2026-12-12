import { useEffect, useRef, useState, type FormEvent } from 'react';
import { formatCOP } from '../data/catalog';
import {
  CART_UPDATED_EVENT,
  calculateCartTotal,
  clearCart,
  loadCart,
} from '../lib/cartStorage';
import type {
  CartItem,
  DeliveryFormData,
  PaymentMethodId,
} from '../types/frecuency';

type RequiredField = 'fullName' | 'phone' | 'address' | 'city' | 'department';

const INITIAL_FORM: DeliveryFormData = {
  fullName: '',
  phonePrefix: '+57',
  phone: '',
  address: '',
  city: '',
  department: '',
  postalCode: '',
  paymentMethod: 'contraentrega',
};

const PAYMENT_METHODS: { id: PaymentMethodId; label: string; hint: string }[] = [
  { id: 'contraentrega', label: 'Contraentrega (demo)', hint: 'Simulación sin cobro' },
  { id: 'pse', label: 'PSE (demo)', hint: 'Sin redirección bancaria' },
  { id: 'nequi', label: 'Nequi (demo)', hint: 'Sin débito real' },
  { id: 'tarjeta', label: 'Tarjeta (demo)', hint: 'No se piden datos reales' },
];

const DEPARTMENTS = ['Antioquia', 'Bogotá D.C.', 'Valle del Cauca', 'Atlántico', 'Santander'];
const CITIES = ['Medellín', 'Bogotá', 'Cali', 'Barranquilla', 'Bucaramanga'];

interface ConfirmedReceipt {
  orderCode: string;
  items: CartItem[];
  total: number;
  delivery: DeliveryFormData;
}

export function CheckoutView() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [form, setForm] = useState<DeliveryFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<RequiredField, string>>>({});
  const [receipt, setReceipt] = useState<ConfirmedReceipt | null>(null);

  const fullNameRef = useRef<HTMLInputElement | null>(null);
  const phoneRef = useRef<HTMLInputElement | null>(null);
  const addressRef = useRef<HTMLInputElement | null>(null);
  const cityRef = useRef<HTMLSelectElement | null>(null);
  const departmentRef = useRef<HTMLSelectElement | null>(null);

  useEffect(() => {
    const sync = () => {
      setItems(loadCart());
      setHydrated(true);
    };
    sync();
    window.addEventListener(CART_UPDATED_EVENT, sync);
    return () => window.removeEventListener(CART_UPDATED_EVENT, sync);
  }, []);

  function updateField<K extends keyof DeliveryFormData>(
    key: K,
    value: DeliveryFormData[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key in errors) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key as RequiredField];
        return next;
      });
    }
  }

  function validate(): Partial<Record<RequiredField, string>> {
    const nextErrors: Partial<Record<RequiredField, string>> = {};
    if (!form.fullName.trim()) {
      nextErrors.fullName = 'Ingresa un nombre completo ficticio para la demostración.';
    }
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 7) {
      nextErrors.phone = 'Ingresa un teléfono de ejemplo (mínimo 7 dígitos).';
    }
    if (!form.address.trim()) {
      nextErrors.address = 'Ingresa una dirección ficticia de entrega.';
    }
    if (!form.city.trim()) {
      nextErrors.city = 'Selecciona una ciudad.';
    }
    if (!form.department.trim()) {
      nextErrors.department = 'Selecciona un departamento.';
    }
    return nextErrors;
  }

  function focusFirstInvalid(nextErrors: Partial<Record<RequiredField, string>>) {
    if (nextErrors.fullName) fullNameRef.current?.focus();
    else if (nextErrors.phone) phoneRef.current?.focus();
    else if (nextErrors.address) addressRef.current?.focus();
    else if (nextErrors.city) cityRef.current?.focus();
    else if (nextErrors.department) departmentRef.current?.focus();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (items.length === 0) return;

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      focusFirstInvalid(nextErrors);
      return;
    }

    const total = calculateCartTotal(items);
    const snapshot: ConfirmedReceipt = {
      orderCode: `DEMO-FRC-${Math.floor(1000 + Math.random() * 9000)}`,
      items: [...items],
      total,
      delivery: { ...form },
    };

    clearCart();
    setItems([]);
    setReceipt(snapshot);
  }

  const total = calculateCartTotal(items);
  const errorKeys = Object.keys(errors) as RequiredField[];

  return (
    <div className="container">
      <nav className="stepper" aria-label="Progreso de compra simulada">
        <div className="stepper-item is-done">
          <span className="stepper-dot">✓</span>
          <span className="stepper-label">Carrito</span>
        </div>
        <span className="stepper-line" aria-hidden="true" />
        <div className={`stepper-item ${receipt ? 'is-done' : 'is-active'}`}>
          <span className="stepper-dot">{receipt ? '✓' : '2'}</span>
          <span className="stepper-label">Envío y pago</span>
        </div>
        <span className="stepper-line" aria-hidden="true" />
        <div className={`stepper-item ${receipt ? 'is-active' : ''}`}>
          <span className="stepper-dot">3</span>
          <span className="stepper-label">Confirmación</span>
        </div>
      </nav>

      {!hydrated ? (
        <div className="empty-state" role="status">
          <p>Preparando resumen del pedido...</p>
        </div>
      ) : receipt ? (
        <section
          className="panel-card"
          style={{ maxWidth: '46rem', margin: '1.5rem auto 3rem', padding: '1.75rem' }}
          data-testid="checkout-confirmation"
        >
          <p className="hero-eyebrow" style={{ marginBottom: '0.4rem' }}>
            SIMULACIÓN COMPLETADA
          </p>
          <h1 style={{ margin: '0 0 0.6rem', fontSize: 'clamp(1.6rem, 3vw, 2.2rem)' }}>
            ¡Pedido de demostración registrado!
          </h1>
          <p style={{ margin: '0 0 1rem', color: 'var(--text-secondary)' }}>
            Código ficticio: <strong>{receipt.orderCode}</strong>. Esta prueba
            vació tu carrito sin realizar cobros reales ni transmitir los datos
            fuera de tu navegador.
          </p>

          <div
            className="alert-banner alert-banner--info"
            style={{ marginBottom: '1.25rem' }}
          >
            Entrega simulada para <strong>{receipt.delivery.fullName}</strong> en{' '}
            {receipt.delivery.address}, {receipt.delivery.city} (
            {receipt.delivery.department}).
          </div>

          <div className="cart-list" style={{ marginBottom: '1.25rem' }}>
            {receipt.items.map((item) => (
              <div key={item.id} className="cart-item-card">
                <img
                  src={item.thumbnailDataUrl}
                  alt={`Miniatura de ${item.productName}`}
                  className="cart-thumb"
                />
                <div className="cart-item-body">
                  <h2 className="cart-item-title">{item.productName}</h2>
                  <p className="cart-item-specs">
                    Color: {item.colorName} · Talla: {item.size} · Unidades:{' '}
                    {item.quantity}
                  </p>
                  <strong style={{ color: 'var(--pink-bright)' }}>
                    {formatCOP(item.unitPrice * item.quantity)}
                  </strong>
                </div>
              </div>
            ))}
          </div>

          <div className="summary-total" style={{ marginBottom: '1.35rem' }}>
            <span>Total ilustrativo confirmado</span>
            <strong>{formatCOP(receipt.total)}</strong>
          </div>

          <div className="empty-actions" style={{ justifyContent: 'flex-start' }}>
            <a href="/catalogo" className="btn-primary">
              Volver al catálogo →
            </a>
            <a href="/personalizador" className="btn-secondary">
              Diseñar otra camiseta
            </a>
          </div>
        </section>
      ) : items.length === 0 ? (
        <section className="empty-state" data-testid="checkout-empty-guard">
          <h2>No hay prendas para confirmar</h2>
          <p>
            Tu carrito está vacío en este momento. No es posible confirmar una
            compra simulada sin al menos una camiseta personalizada.
          </p>
          <div className="empty-actions">
            <a href="/catalogo" className="btn-primary">
              Volver al catálogo →
            </a>
            <a href="/personalizador" className="btn-secondary">
              Personalizar camiseta
            </a>
          </div>
        </section>
      ) : (
        <>
          <header style={{ marginBottom: '1rem' }}>
            <h1 className="catalog-title" style={{ fontSize: 'clamp(1.7rem, 3vw, 2.35rem)' }}>
              <span className="chrome-text">Finaliza tu</span>{' '}
              <span className="neon-text">compra simulada</span>
            </h1>
            <div
              className="alert-banner alert-banner--info"
              role="note"
              style={{ marginTop: '0.75rem' }}
            >
              <strong>Entorno de demostración:</strong> ingresa datos ficticios de
              entrega. Se conservan solo en memoria durante este formulario y no
              se realizan cobros ni envíos reales.
            </div>
          </header>

          {errorKeys.length > 0 ? (
            <div
              className="alert-banner alert-banner--error"
              role="alert"
              data-testid="checkout-error-summary"
              style={{ marginBottom: '1rem' }}
            >
              Completa los campos obligatorios marcados antes de confirmar:{' '}
              {errorKeys
                .map((key) => {
                  if (key === 'fullName') return 'Nombre completo';
                  if (key === 'phone') return 'Teléfono';
                  if (key === 'address') return 'Dirección';
                  if (key === 'city') return 'Ciudad';
                  return 'Departamento';
                })
                .join(', ')}
              .
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="flow-grid">
            <div>
              <section className="form-panel" aria-labelledby="datos-entrega-heading">
                <h2 id="datos-entrega-heading" style={{ margin: 0, fontSize: '1.15rem' }}>
                  Datos de entrega (ficticios)
                </h2>

                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="checkout-full-name">Nombre completo *</label>
                    <input
                      ref={fullNameRef}
                      id="checkout-full-name"
                      type="text"
                      placeholder="Ej. Juan Pérez"
                      value={form.fullName}
                      aria-invalid={errors.fullName ? 'true' : 'false'}
                      onChange={(e) => updateField('fullName', e.target.value)}
                    />
                    {errors.fullName ? (
                      <p className="field-error" data-testid="error-fullName">
                        {errors.fullName}
                      </p>
                    ) : null}
                  </div>

                  <div className="field">
                    <label htmlFor="checkout-phone">Teléfono *</label>
                    <div style={{ display: 'flex', gap: '0.45rem' }}>
                      <select
                        aria-label="Indicativo telefónico"
                        value={form.phonePrefix}
                        onChange={(e) => updateField('phonePrefix', e.target.value)}
                        style={{ width: '90px', flexShrink: 0 }}
                      >
                        <option value="+57">+57</option>
                        <option value="+52">+52</option>
                        <option value="+34">+34</option>
                      </select>
                      <input
                        ref={phoneRef}
                        id="checkout-phone"
                        type="tel"
                        placeholder="300 123 4567"
                        value={form.phone}
                        aria-invalid={errors.phone ? 'true' : 'false'}
                        onChange={(e) => updateField('phone', e.target.value)}
                      />
                    </div>
                    {errors.phone ? (
                      <p className="field-error" data-testid="error-phone">
                        {errors.phone}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="checkout-address">Dirección *</label>
                  <input
                    ref={addressRef}
                    id="checkout-address"
                    type="text"
                    placeholder="Ej. Cra. 45 #12-34"
                    value={form.address}
                    aria-invalid={errors.address ? 'true' : 'false'}
                    onChange={(e) => updateField('address', e.target.value)}
                  />
                  {errors.address ? (
                    <p className="field-error" data-testid="error-address">
                      {errors.address}
                    </p>
                  ) : null}
                </div>

                <div className="form-grid-3">
                  <div className="field">
                    <label htmlFor="checkout-city">Ciudad *</label>
                    <select
                      ref={cityRef}
                      id="checkout-city"
                      value={form.city}
                      aria-invalid={errors.city ? 'true' : 'false'}
                      onChange={(e) => updateField('city', e.target.value)}
                    >
                      <option value="">Selecciona tu ciudad</option>
                      {CITIES.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                    {errors.city ? (
                      <p className="field-error" data-testid="error-city">
                        {errors.city}
                      </p>
                    ) : null}
                  </div>

                  <div className="field">
                    <label htmlFor="checkout-department">Departamento *</label>
                    <select
                      ref={departmentRef}
                      id="checkout-department"
                      value={form.department}
                      aria-invalid={errors.department ? 'true' : 'false'}
                      onChange={(e) => updateField('department', e.target.value)}
                    >
                      <option value="">Selecciona</option>
                      {DEPARTMENTS.map((dep) => (
                        <option key={dep} value={dep}>
                          {dep}
                        </option>
                      ))}
                    </select>
                    {errors.department ? (
                      <p className="field-error" data-testid="error-department">
                        {errors.department}
                      </p>
                    ) : null}
                  </div>

                  <div className="field">
                    <label htmlFor="checkout-postal">Código postal</label>
                    <input
                      id="checkout-postal"
                      type="text"
                      placeholder="Opcional"
                      value={form.postalCode}
                      onChange={(e) => updateField('postalCode', e.target.value)}
                    />
                  </div>
                </div>
              </section>

              <section className="form-panel" aria-labelledby="metodo-pago-heading">
                <h2 id="metodo-pago-heading" style={{ margin: 0, fontSize: '1.15rem' }}>
                  Método de pago (simulado)
                </h2>
                <div className="payment-options">
                  {PAYMENT_METHODS.map((method) => {
                    const selected = form.paymentMethod === method.id;
                    return (
                      <label
                        key={method.id}
                        className={`payment-option ${selected ? 'is-selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={method.id}
                          checked={selected}
                          onChange={() => updateField('paymentMethod', method.id)}
                        />
                        <div>
                          <div style={{ fontWeight: 700 }}>{method.label}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {method.hint}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </section>
            </div>

            <aside className="summary-card" aria-label="Resumen del pedido">
              <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Resumen del pedido</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {items.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      gap: '0.75rem',
                      alignItems: 'center',
                    }}
                  >
                    <img
                      src={item.thumbnailDataUrl}
                      alt={`Miniatura de ${item.productName}`}
                      style={{
                        width: 62,
                        height: 70,
                        objectFit: 'contain',
                        borderRadius: 8,
                        border: '1px solid rgba(255,255,255,0.14)',
                        background: '#07070b',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>
                        {item.productName}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {item.colorName} · Talla {item.size} · x{item.quantity}
                      </div>
                    </div>
                    <strong style={{ fontSize: '0.94rem' }}>
                      {formatCOP(item.unitPrice * item.quantity)}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="summary-row">
                <span>Subtotal</span>
                <span>{formatCOP(total)}</span>
              </div>
              <div className="summary-row">
                <span>Envío simulado</span>
                <span>Gratis ($0)</span>
              </div>
              <div className="summary-total">
                <span>Total</span>
                <strong data-testid="checkout-total">{formatCOP(total)}</strong>
              </div>

              <button
                type="submit"
                className="btn-primary btn-full-mobile"
                style={{ width: '100%' }}
                data-testid="confirm-demo-order-btn"
              >
                Confirmar pedido de demostración →
              </button>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.8rem',
                  color: 'var(--text-muted)',
                  textAlign: 'center',
                }}
              >
                Simulación sin cobros reales ni envío de datos.
              </p>
            </aside>
          </form>
        </>
      )}
    </div>
  );
}
