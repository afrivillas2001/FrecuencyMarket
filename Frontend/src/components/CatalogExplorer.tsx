import { useEffect, useMemo, useState } from 'react';
import {
  CATALOG_PRODUCTS,
  SHIRT_COLORS,
  formatCOP,
} from '../data/catalog';
import type {
  ProductCategory,
  ProductStyle,
  ShirtColorId,
} from '../types/frecuency';
import { ShirtPreviewSvg } from './ShirtPreviewSvg';

type SortMode = 'recent' | 'price-asc' | 'price-desc' | 'name-asc';

const CATEGORIES: ProductCategory[] = ['Camisetas', 'Oversize', 'Unisex'];
const STYLES: ProductStyle[] = [
  'Urbano',
  'Anime',
  'Tech',
  'Minimal',
  'Personalizable',
];

export function CatalogExplorer() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<ProductCategory[]>([]);
  const [selectedStyles, setSelectedStyles] = useState<ProductStyle[]>([]);
  const [selectedColor, setSelectedColor] = useState<ShirtColorId | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const catParam = params.get('categoria');
    if (catParam && CATEGORIES.includes(catParam as ProductCategory)) {
      setSelectedCategories([catParam as ProductCategory]);
    }
  }, []);

  function toggleCategory(cat: ProductCategory) {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  }

  function toggleStyle(style: ProductStyle) {
    setSelectedStyles((prev) =>
      prev.includes(style)
        ? prev.filter((item) => item !== style)
        : [...prev, style]
    );
  }

  function clearAllFilters() {
    setSearchTerm('');
    setSelectedCategories([]);
    setSelectedStyles([]);
    setSelectedColor(null);
    setSortMode('recent');
  }

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const list = CATALOG_PRODUCTS.filter((product) => {
      if (query) {
        const matchesText =
          product.name.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query) ||
          product.style.toLowerCase().includes(query);
        if (!matchesText) return false;
      }
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(product.category)
      ) {
        return false;
      }
      if (
        selectedStyles.length > 0 &&
        !selectedStyles.includes(product.style)
      ) {
        return false;
      }
      if (selectedColor && product.defaultColor !== selectedColor) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortMode === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortMode === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortMode === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name, 'es'));
    }
    return sorted;
  }, [
    searchTerm,
    selectedCategories,
    selectedStyles,
    selectedColor,
    sortMode,
  ]);

  return (
    <div className="container catalog-layout">
      <aside className="filter-sidebar" aria-label="Filtros del catálogo">
        <div>
          <h2 className="filter-group-title">Categorías</h2>
          <div className="filter-options">
            <label className="filter-check">
              <input
                type="checkbox"
                checked={selectedCategories.length === 0}
                onChange={() => setSelectedCategories([])}
              />
              <span>Todas</span>
            </label>
            {CATEGORIES.map((category) => (
              <label key={category} className="filter-check">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category)}
                  onChange={() => toggleCategory(category)}
                />
                <span>{category}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <h2 className="filter-group-title">Estilo</h2>
          <div className="filter-options">
            {STYLES.map((style) => (
              <label key={style} className="filter-check">
                <input
                  type="checkbox"
                  checked={selectedStyles.includes(style)}
                  onChange={() => toggleStyle(style)}
                />
                <span>{style}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <h2 className="filter-group-title">Color base</h2>
          <div className="color-swatches">
            {SHIRT_COLORS.map((color) => {
              const isActive = selectedColor === color.id;
              return (
                <button
                  key={color.id}
                  type="button"
                  className={`color-swatch-btn ${isActive ? 'is-active' : ''}`}
                  style={{ backgroundColor: color.hex }}
                  aria-label={`Filtrar por color ${color.name}`}
                  aria-pressed={isActive}
                  onClick={() =>
                    setSelectedColor((prev) =>
                      prev === color.id ? null : color.id
                    )
                  }
                />
              );
            })}
            {selectedColor ? (
              <button
                type="button"
                className="mini-btn"
                onClick={() => setSelectedColor(null)}
              >
                Todos
              </button>
            ) : null}
          </div>
        </div>
      </aside>

      <div>
        <div className="catalog-toolbar">
          <div className="search-box">
            <span className="search-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
            </span>
            <label htmlFor="buscar" className="sr-only">
              Buscar camisetas
            </label>
            <input
              id="buscar"
              type="search"
              className="search-input"
              placeholder="Buscar camisetas..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div className="toolbar-controls">
            <label htmlFor="ordenar-catalogo" className="sr-only">
              Ordenar por
            </label>
            <select
              id="ordenar-catalogo"
              className="select-control"
              value={sortMode}
              onChange={(event) => setSortMode(event.target.value as SortMode)}
            >
              <option value="recent">Más recientes</option>
              <option value="price-asc">Precio: menor a mayor</option>
              <option value="price-desc">Precio: mayor a menor</option>
              <option value="name-asc">Nombre: A - Z</option>
            </select>

            <div className="view-toggle" role="group" aria-label="Modo de vista">
              <button
                type="button"
                className={viewMode === 'grid' ? 'is-active' : ''}
                aria-label="Vista en cuadrícula"
                aria-pressed={viewMode === 'grid'}
                onClick={() => setViewMode('grid')}
              >
                ▦
              </button>
              <button
                type="button"
                className={viewMode === 'list' ? 'is-active' : ''}
                aria-label="Vista en lista"
                aria-pressed={viewMode === 'list'}
                onClick={() => setViewMode('list')}
              >
                ☰
              </button>
            </div>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="empty-state" role="status">
            <h2>No encontramos camisetas con esos filtros</h2>
            <p>
              Prueba limpiando los filtros o crea tu propia composición desde cero.
            </p>
            <div className="empty-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={clearAllFilters}
              >
                Limpiar filtros
              </button>
              <a href="/personalizador" className="btn-primary">
                Personalizar desde cero →
              </a>
            </div>
          </div>
        ) : (
          <div
            className={`products-grid ${viewMode === 'list' ? 'is-list' : ''}`}
            data-testid="catalog-grid"
          >
            {filteredProducts.map((product) => {
              const editorHref = `/personalizador?producto=${encodeURIComponent(
                product.id
              )}`;
              return (
                <article
                  key={product.id}
                  className="product-card"
                  data-testid={`product-card-${product.id}`}
                >
                  {product.badge ? (
                    <span className="product-badge">{product.badge}</span>
                  ) : null}

                  <a
                    href={editorHref}
                    className="product-visual"
                    aria-label={`Personalizar camiseta ${product.name}`}
                  >
                    <ShirtPreviewSvg
                      colorId={product.defaultColor}
                      printSrc={product.printSrc}
                      alt={`Camiseta ${product.name}`}
                    />
                  </a>

                  <div className="product-info">
                    <div>
                      <h3 className="product-name">
                        <a href={editorHref}>{product.name}</a>
                      </h3>
                      <p className="product-meta">
                        {product.category} · {product.style}
                      </p>
                      <p className="product-price">{formatCOP(product.price)}</p>
                    </div>

                    <a
                      href={editorHref}
                      className="product-customize-btn"
                      aria-label={`Personalizar ${product.name}`}
                      title={`Personalizar ${product.name}`}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
                      </svg>
                    </a>
                  </div>
                </article>
              );
            })}

            <article className="create-custom-card">
              <div style={{ width: 68, height: 68 }} aria-hidden="true">
                <ShirtPreviewSvg colorId="negro" />
              </div>
              <h3>Crea tu diseño</h3>
              <p>Personaliza tu camiseta desde cero</p>
              <a href="/personalizador" className="btn-primary">
                Personalizar ahora →
              </a>
            </article>
          </div>
        )}
      </div>
    </div>
  );
}
