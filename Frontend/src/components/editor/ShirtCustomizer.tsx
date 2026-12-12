import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from 'react';
import type Konva from 'konva';
import { Layer, Stage, Transformer } from 'react-konva';
import {
  QUICK_GRAPHICS,
  SHIRT_COLORS,
  SHIRT_SIZES,
  formatCOP,
  getProductById,
  getShirtColor,
  type ProductResolution,
} from '../../data/catalog';
import { addCartItem } from '../../lib/cartStorage';
import { readAndDecodeImageFile } from '../../lib/imageValidation';
import type {
  CartItem,
  EditorLayer,
  ImageLayer,
  ShirtColorId,
  ShirtSize,
  TextLayer,
} from '../../types/frecuency';
import { EditorLayerNode } from './EditorLayerNode';
import {
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  PRINT_AREA,
  ShirtSilhouette,
} from './ShirtSilhouette';

type ToolTab = 'texto' | 'imagenes' | 'graficos' | 'capas';

const FONT_OPTIONS = [
  { label: 'Space Grotesk (Moderna)', value: 'Space Grotesk, Segoe UI, sans-serif' },
  { label: 'Impact (Urbana)', value: 'Impact, Arial Black, sans-serif' },
  { label: 'Georgia (Editorial)', value: 'Georgia, serif' },
  { label: 'Courier (Tech)', value: 'Courier New, monospace' },
];

const TEXT_SWATCHES = [
  '#ffffff',
  '#111116',
  '#ff48ad',
  '#d2d6e3',
  '#ffd166',
  '#7bf1a8',
];

function createLayerId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function buildInitialLayers(resolution: ProductResolution): EditorLayer[] {
  if (!resolution.product.printSrc) {
    return [];
  }
  const initialGraphic: ImageLayer = {
    id: 'layer-base-print',
    type: 'image',
    name: resolution.product.name,
    src: resolution.product.printSrc,
    x: 195,
    y: 195,
    width: 210,
    height: 210,
    scaleX: 1,
    scaleY: 1,
    rotation: 0,
    opacity: 1,
  };
  return [initialGraphic];
}

export function ShirtCustomizer() {
  const initialResolution = useMemo(() => {
    if (typeof window === 'undefined') {
      return getProductById(null);
    }
    const params = new URLSearchParams(window.location.search);
    return getProductById(params.get('producto'));
  }, []);

  const [resolution] = useState<ProductResolution>(initialResolution);
  const [shirtColor, setShirtColor] = useState<ShirtColorId>(
    initialResolution.product.defaultColor
  );
  const [shirtSize, setShirtSize] = useState<ShirtSize>('M');
  const [side, setSide] = useState<'frontal' | 'trasera'>('frontal');
  const [activeTab, setActiveTab] = useState<ToolTab>('texto');

  const [layers, setLayers] = useState<EditorLayer[]>(() =>
    buildInitialLayers(initialResolution)
  );
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    initialResolution.product.printSrc ? 'layer-base-print' : null
  );

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [addedToCart, setAddedToCart] = useState(false);

  const stageHostRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const transformerRef = useRef<Konva.Transformer | null>(null);
  const guideRef = useRef<Konva.Group | null>(null);
  const nodeMapRef = useRef<Map<string, Konva.Node>>(new Map());

  const [hostWidth, setHostWidth] = useState<number>(560);
  const [nodeReadyTick, setNodeReadyTick] = useState(0);

  useEffect(() => {
    const host = stageHostRef.current;
    if (!host) return;

    const updateWidth = () => {
      const next = host.clientWidth;
      if (next > 0) {
        setHostWidth(next);
      }
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(host);
    window.addEventListener('resize', updateWidth);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, []);

  const stageScale = useMemo(
    () => Math.max(0.45, Math.min(1, hostWidth / LOGICAL_WIDTH)),
    [hostWidth]
  );

  const stagePixelWidth = Math.round(LOGICAL_WIDTH * stageScale);
  const stagePixelHeight = Math.round(LOGICAL_HEIGHT * stageScale);
  const isCompactTouch = stageScale < 0.78;

  const registerNode = useCallback((id: string, node: Konva.Node | null) => {
    const prev = nodeMapRef.current.get(id) ?? null;
    if (node) {
      nodeMapRef.current.set(id, node);
      if (prev !== node) {
        setNodeReadyTick((tick) => tick + 1);
      }
    } else {
      nodeMapRef.current.delete(id);
    }
  }, []);

  useEffect(() => {
    const transformer = transformerRef.current;
    if (!transformer) return;

    if (!selectedId) {
      transformer.nodes([]);
      transformer.getLayer()?.batchDraw();
      return;
    }

    const targetNode = nodeMapRef.current.get(selectedId);
    if (targetNode) {
      transformer.nodes([targetNode]);
    } else {
      transformer.nodes([]);
    }
    transformer.getLayer()?.batchDraw();
  }, [selectedId, layers, nodeReadyTick]);

  const selectedLayer = useMemo(
    () => layers.find((layer) => layer.id === selectedId) ?? null,
    [layers, selectedId]
  );

  const updateLayer = useCallback(
    (id: string, patch: Partial<EditorLayer>) => {
      setLayers((prev) =>
        prev.map((layer) =>
          layer.id === id ? ({ ...layer, ...patch } as EditorLayer) : layer
        )
      );
    },
    []
  );

  function addTextLayer() {
    setErrorMessage(null);
    setStatusMessage(null);
    setAddedToCart(false);

    const colorOption = getShirtColor(shirtColor);
    const defaultFill = colorOption.isDark ? '#ffffff' : '#ff3ca6';
    const newLayer: TextLayer = {
      id: createLayerId('txt'),
      type: 'text',
      name: 'Texto nuevo',
      text: 'FRECUENCY',
      x: 185,
      y: 252,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      opacity: 1,
      fontFamily: FONT_OPTIONS[0].value,
      fontSize: 42,
      fill: defaultFill,
      fontStyle: 'bold',
    };
    setLayers((prev) => [...prev, newLayer]);
    setSelectedId(newLayer.id);
    setActiveTab('texto');
  }

  function addPresetGraphic(name: string, src: string) {
    setErrorMessage(null);
    setStatusMessage(null);
    setAddedToCart(false);

    const newLayer: ImageLayer = {
      id: createLayerId('gfx'),
      type: 'image',
      name,
      src,
      x: 200,
      y: 215,
      width: 200,
      height: 200,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      opacity: 1,
    };
    setLayers((prev) => [...prev, newLayer]);
    setSelectedId(newLayer.id);
  }

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setErrorMessage(null);
    setStatusMessage(null);
    setAddedToCart(false);

    const decoded = await readAndDecodeImageFile(file);
    if (!decoded.ok) {
      setErrorMessage(decoded.message);
      return;
    }

    const maxBox = 200;
    const ratio = Math.min(maxBox / decoded.width, maxBox / decoded.height, 1);
    const renderW = Math.max(48, Math.round(decoded.width * ratio));
    const renderH = Math.max(48, Math.round(decoded.height * ratio));

    const newLayer: ImageLayer = {
      id: createLayerId('img'),
      type: 'image',
      name: file.name.replace(/\.[^.]+$/, '') || 'Imagen subida',
      src: decoded.src,
      x: Math.round(PRINT_AREA.x + (PRINT_AREA.width - renderW) / 2),
      y: Math.round(PRINT_AREA.y + (PRINT_AREA.height - renderH) / 2),
      width: renderW,
      height: renderH,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      opacity: 1,
    };

    setLayers((prev) => [...prev, newLayer]);
    setSelectedId(newLayer.id);
    setStatusMessage(`Imagen "${file.name}" añadida al lienzo.`);
  }

  function moveLayerOrder(id: string, direction: 'up' | 'down') {
    setLayers((prev) => {
      const index = prev.findIndex((item) => item.id === id);
      if (index === -1) return prev;
      const targetIndex = direction === 'up' ? index + 1 : index - 1;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return copy;
    });
  }

  function duplicateLayer(id: string) {
    const source = layers.find((item) => item.id === id);
    if (!source) return;
    const copy: EditorLayer = {
      ...source,
      id: createLayerId(source.type === 'text' ? 'txt' : 'img'),
      name: `${source.name} (copia)`,
      x: source.x + 18,
      y: source.y + 18,
    };
    setLayers((prev) => [...prev, copy]);
    setSelectedId(copy.id);
  }

  function deleteLayer(id: string) {
    setLayers((prev) => prev.filter((item) => item.id !== id));
    if (selectedId === id) {
      setSelectedId(null);
    }
  }

  function centerSelected(axis: 'horizontal' | 'vertical') {
    if (!selectedLayer) return;
    const node = nodeMapRef.current.get(selectedLayer.id);
    const rect = node?.getClientRect({ skipTransform: false });
    const logicalW = rect ? rect.width / stageScale : 140;
    const logicalH = rect ? rect.height / stageScale : 80;

    if (axis === 'horizontal') {
      updateLayer(selectedLayer.id, {
        x: Math.round(PRINT_AREA.x + (PRINT_AREA.width - logicalW) / 2),
      });
    } else {
      updateLayer(selectedLayer.id, {
        y: Math.round(PRINT_AREA.y + (PRINT_AREA.height - logicalH) / 2),
      });
    }
  }

  function exportCleanStageDataUrl(
    mimeType: 'image/jpeg' | 'image/png',
    targetPixelWidth = 340
  ): string {
    const stage = stageRef.current;
    if (!stage) return '';

    const transformer = transformerRef.current;
    const guide = guideRef.current;

    const prevTransformerVisible = transformer?.visible() ?? true;
    const prevGuideVisible = guide?.visible() ?? true;

    transformer?.visible(false);
    guide?.visible(false);
    stage.batchDraw();

    const dataUrl = stage.toDataURL({
      mimeType,
      quality: mimeType === 'image/jpeg' ? 0.78 : 1,
      pixelRatio: targetPixelWidth / (LOGICAL_WIDTH * stageScale),
    });

    transformer?.visible(prevTransformerVisible);
    guide?.visible(prevGuideVisible);
    stage.batchDraw();

    return dataUrl;
  }

  function handleAddToCart() {
    setErrorMessage(null);
    setStatusMessage(null);

    const thumbnailDataUrl = exportCleanStageDataUrl('image/jpeg', 340);
    if (!thumbnailDataUrl) {
      setErrorMessage(
        'El lienzo aún se está preparando. Intenta nuevamente en un segundo.'
      );
      return;
    }

    const colorOption = getShirtColor(shirtColor);
    const summary =
      layers.length > 0
        ? layers.map((layer) =>
            layer.type === 'text' ? `Texto: "${layer.text}"` : layer.name
          )
        : ['Camiseta lisa sin estampado'];

    const cartItem: CartItem = {
      id: createLayerId('cart'),
      productId: resolution.product.id,
      productName: resolution.product.name,
      colorId: shirtColor,
      colorName: colorOption.name,
      size: shirtSize,
      quantity: 1,
      unitPrice: resolution.product.price,
      thumbnailDataUrl,
      layersSummary: summary,
      createdAt: new Date().toISOString(),
    };

    const result = addCartItem(cartItem);
    if (!result.ok) {
      setAddedToCart(false);
      setErrorMessage(result.message);
      return;
    }

    setAddedToCart(true);
    setStatusMessage(
      `Diseño "${resolution.product.name}" (${colorOption.name}, talla ${shirtSize}) añadido al carrito.`
    );
  }

  function handleDownloadPreview() {
    const pngUrl = exportCleanStageDataUrl('image/png', 600);
    if (!pngUrl) return;
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = `frecuency-${resolution.product.id}.png`;
    link.click();
  }

  const topFirstLayers = useMemo(() => [...layers].reverse(), [layers]);
  const selectedScalePercent = selectedLayer
    ? Math.round(selectedLayer.scaleX * 100)
    : 100;

  return (
    <div className="container editor-shell">
      <div className="editor-header-bar">
        <div className="editor-title-block">
          <h1>
            Personaliza:{' '}
            <span className="neon-text">{resolution.product.name}</span>
          </h1>
          <p>
            {resolution.isDirectBlank
              ? 'Modo diseño libre sobre Camiseta Base.'
              : `${resolution.product.category} · ${resolution.product.style} · ${formatCOP(
                  resolution.product.price
                )}`}
          </p>
        </div>

        <a href="/catalogo" className="btn-ghost">
          ← Cambiar camiseta base
        </a>
      </div>

      {!resolution.found && resolution.requestedId ? (
        <div className="alert-banner alert-banner--info" role="status" style={{ marginBottom: '1rem' }}>
          No encontramos la referencia «{resolution.requestedId}». Cargamos la{' '}
          <strong>Camiseta Base</strong> para que puedas empezar tu diseño sin
          contratiempos.
        </div>
      ) : null}

      {errorMessage ? (
        <div
          className="alert-banner alert-banner--error"
          role="alert"
          data-testid="editor-error"
          style={{ marginBottom: '1rem' }}
        >
          {errorMessage}
        </div>
      ) : null}

      {statusMessage ? (
        <div
          className="alert-banner alert-banner--success"
          role="status"
          data-testid="editor-status"
          style={{
            marginBottom: '1rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <span>{statusMessage}</span>
          {addedToCart ? (
            <a href="/carrito" className="btn-primary" style={{ padding: '0.45rem 1rem' }}>
              Ver carrito →
            </a>
          ) : null}
        </div>
      ) : null}

      <div className="editor-grid">
        {/* Left tools panel */}
        <aside
          className="editor-panel editor-tools-panel"
          aria-label="Herramientas de diseño"
          data-testid="tools-panel"
        >
          <h2 className="editor-panel-title">Personaliza tu prenda</h2>

          <div className="tool-tabs" role="tablist" aria-label="Categorías de herramientas">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'texto'}
              className={`tool-tab-btn ${activeTab === 'texto' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('texto')}
            >
              T Texto
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'imagenes'}
              className={`tool-tab-btn ${activeTab === 'imagenes' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('imagenes')}
            >
              🖼 Imágenes
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'graficos'}
              className={`tool-tab-btn ${activeTab === 'graficos' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('graficos')}
            >
              ✦ Gráficos
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'capas'}
              className={`tool-tab-btn ${activeTab === 'capas' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('capas')}
            >
              ☰ Capas ({layers.length})
            </button>
          </div>

          {activeTab === 'texto' ? (
            <div className="tool-section">
              <button
                type="button"
                className="btn-primary"
                onClick={addTextLayer}
                data-testid="add-text-btn"
              >
                + Añadir texto
              </button>

              {selectedLayer?.type === 'text' ? (
                <>
                  <div>
                    <label htmlFor="editor-text-input" className="tool-label">
                      Contenido del texto
                    </label>
                    <textarea
                      id="editor-text-input"
                      className="tool-textarea"
                      value={selectedLayer.text}
                      onChange={(event) => {
                        const value = event.target.value;
                        updateLayer(selectedLayer.id, {
                          text: value,
                          name: value.trim() ? value.trim().slice(0, 18) : 'Texto',
                        });
                      }}
                    />
                  </div>

                  <div>
                    <label htmlFor="editor-font-select" className="tool-label">
                      Tipografía
                    </label>
                    <select
                      id="editor-font-select"
                      className="tool-select"
                      value={selectedLayer.fontFamily}
                      onChange={(event) =>
                        updateLayer(selectedLayer.id, {
                          fontFamily: event.target.value,
                        })
                      }
                    >
                      {FONT_OPTIONS.map((font) => (
                        <option key={font.value} value={font.value}>
                          {font.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <span className="tool-label">Color de texto</span>
                    <div className="color-swatches">
                      {TEXT_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          className={`color-swatch-btn ${
                            selectedLayer.fill.toLowerCase() === hex ? 'is-active' : ''
                          }`}
                          style={{ backgroundColor: hex }}
                          aria-label={`Color de texto ${hex}`}
                          onClick={() =>
                            updateLayer(selectedLayer.id, { fill: hex })
                          }
                        />
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  Pulsa «Añadir texto» para crear una capa de texto o selecciona una
                  capa de texto existente en el lienzo.
                </p>
              )}
            </div>
          ) : null}

          {activeTab === 'imagenes' ? (
            <div className="tool-section">
              <label className="upload-drop">
                <strong>Subir imagen desde tu equipo</strong>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                  Formatos admitidos: PNG, JPEG o WebP (procesado local en tu navegador)
                </span>
                <input
                  type="file"
                  accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                  onChange={handleImageUpload}
                  data-testid="image-upload-input"
                />
              </label>
            </div>
          ) : null}

          {activeTab === 'graficos' ? (
            <div className="tool-section">
              <span className="tool-label">Estampados y sello Frecuency</span>
              <div className="graphics-grid">
                {QUICK_GRAPHICS.map((graphic) => (
                  <button
                    key={graphic.id}
                    type="button"
                    className="graphic-preset-btn"
                    onClick={() => addPresetGraphic(graphic.name, graphic.src)}
                  >
                    <img src={graphic.src} alt="" />
                    <span>{graphic.name}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {activeTab === 'capas' ? (
            <div className="tool-section">
              <span className="tool-label">
                Orden de capas (arriba se imprime encima)
              </span>
              {topFirstLayers.length === 0 ? (
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  Aún no hay capas en la camiseta. Añade un texto o sube una imagen.
                </p>
              ) : (
                <div className="layers-list" data-testid="layers-list">
                  {topFirstLayers.map((layer, visualIdx) => {
                    const isTop = visualIdx === 0;
                    const isBottom = visualIdx === topFirstLayers.length - 1;
                    const isSelected = layer.id === selectedId;
                    return (
                      <div
                        key={layer.id}
                        className={`layer-row ${isSelected ? 'is-selected' : ''}`}
                        data-testid="layer-item"
                        data-layer-id={layer.id}
                      >
                        <button
                          type="button"
                          className="layer-select-btn"
                          onClick={() => setSelectedId(layer.id)}
                        >
                          <span>{layer.name}</span>
                          <span className="layer-type-tag">
                            {layer.type === 'text' ? 'Texto' : 'Imagen'}
                          </span>
                        </button>
                        <div className="layer-actions">
                          <button
                            type="button"
                            className="mini-btn"
                            disabled={isTop}
                            onClick={() => moveLayerOrder(layer.id, 'up')}
                          >
                            Subir
                          </button>
                          <button
                            type="button"
                            className="mini-btn"
                            disabled={isBottom}
                            onClick={() => moveLayerOrder(layer.id, 'down')}
                          >
                            Bajar
                          </button>
                          <button
                            type="button"
                            className="mini-btn"
                            onClick={() => duplicateLayer(layer.id)}
                          >
                            Duplicar
                          </button>
                          <button
                            type="button"
                            className="mini-btn mini-btn--danger"
                            onClick={() => deleteLayer(layer.id)}
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : null}
        </aside>

        {/* Center interactive Konva stage */}
        <section className="stage-column" aria-label="Lienzo de personalización">
          <div className="stage-topbar">
            <div className="view-pill-group" role="group" aria-label="Vista de camiseta">
              <button
                type="button"
                className={`view-pill-btn ${side === 'frontal' ? 'is-active' : ''}`}
                onClick={() => setSide('frontal')}
              >
                Frontal
              </button>
              <button
                type="button"
                className={`view-pill-btn ${side === 'trasera' ? 'is-active' : ''}`}
                onClick={() => setSide('trasera')}
              >
                Trasera
              </button>
            </div>

            {selectedLayer ? (
              <div className="quick-floating-bar" aria-label="Acciones rápidas de capa">
                <span
                  style={{ fontSize: '0.8rem', color: '#ffd6ee', fontWeight: 600 }}
                  data-testid="active-layer-name"
                >
                  {selectedLayer.name}
                </span>
                <button
                  type="button"
                  className="mini-btn"
                  onClick={() => moveLayerOrder(selectedLayer.id, 'up')}
                  disabled={layers[layers.length - 1]?.id === selectedLayer.id}
                >
                  Traer al frente
                </button>
                <button
                  type="button"
                  className="mini-btn"
                  onClick={() => moveLayerOrder(selectedLayer.id, 'down')}
                  disabled={layers[0]?.id === selectedLayer.id}
                >
                  Enviar atrás
                </button>
                <button
                  type="button"
                  className="mini-btn mini-btn--danger"
                  onClick={() => deleteLayer(selectedLayer.id)}
                >
                  Eliminar
                </button>
              </div>
            ) : (
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Toca o haz clic sobre una capa para editarla
              </span>
            )}
          </div>

          <div className="stage-frame">
            <div
              ref={stageHostRef}
              className="stage-canvas-host"
              data-testid="editor-stage"
            >
              <Stage
                ref={stageRef}
                width={stagePixelWidth}
                height={stagePixelHeight}
                scaleX={stageScale}
                scaleY={stageScale}
                onMouseDown={(event) => {
                  if (event.target === event.target.getStage()) {
                    setSelectedId(null);
                  }
                }}
                onTouchStart={(event) => {
                  if (event.target === event.target.getStage()) {
                    setSelectedId(null);
                  }
                }}
              >
                <ShirtSilhouette
                  colorId={shirtColor}
                  side={side}
                  guideRef={guideRef}
                />

                <Layer>
                  {layers.map((layer) => (
                    <EditorLayerNode
                      key={layer.id}
                      layer={layer}
                      isSelected={layer.id === selectedId}
                      onSelect={(id) => {
                        setSelectedId(id);
                        const found = layers.find((item) => item.id === id);
                        if (found?.type === 'text') {
                          setActiveTab('texto');
                        }
                      }}
                      onChange={updateLayer}
                      registerNode={registerNode}
                    />
                  ))}

                  <Transformer
                    ref={transformerRef}
                    rotateEnabled
                    keepRatio={false}
                    padding={8}
                    borderStroke="#ff48ad"
                    borderStrokeWidth={2}
                    anchorStroke="#ff48ad"
                    anchorFill="#ffffff"
                    anchorSize={isCompactTouch ? 12 : 10}
                    anchorCornerRadius={3}
                    boundBoxFunc={(oldBox, newBox) => {
                      if (newBox.width < 24 || newBox.height < 24) {
                        return oldBox;
                      }
                      return newBox;
                    }}
                  />
                </Layer>
              </Stage>
            </div>
          </div>

          {selectedLayer ? (
            <div
              style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}
              data-testid="selected-layer-coords"
            >
              Posición lógica: X {selectedLayer.x} · Y {selectedLayer.y} · Escala{' '}
              {selectedScalePercent}% · Rotación {selectedLayer.rotation}°
            </div>
          ) : null}
        </section>

        {/* Right properties panel */}
        <aside
          className="editor-panel editor-properties-panel"
          aria-label="Propiedades de prenda y capa"
          data-testid="properties-panel"
        >
          <div>
            <h2 className="editor-panel-title" style={{ marginBottom: '0.7rem' }}>
              Tu diseño
            </h2>
            <span className="tool-label">
              Color de prenda: <strong>{getShirtColor(shirtColor).name}</strong>
            </span>
            <div className="color-swatches">
              {SHIRT_COLORS.map((color) => {
                const isActive = shirtColor === color.id;
                return (
                  <button
                    key={color.id}
                    type="button"
                    className={`color-swatch-btn ${isActive ? 'is-active' : ''}`}
                    style={{ backgroundColor: color.hex }}
                    aria-label={`Color ${color.name}`}
                    aria-pressed={isActive}
                    onClick={() => setShirtColor(color.id)}
                  />
                );
              })}
            </div>
          </div>

          <div>
            <span className="tool-label">Talla</span>
            <div className="size-pills" role="group" aria-label="Seleccionar talla">
              {SHIRT_SIZES.map((size) => (
                <button
                  key={size}
                  type="button"
                  className={`size-pill ${shirtSize === size ? 'is-active' : ''}`}
                  aria-pressed={shirtSize === size}
                  onClick={() => setShirtSize(size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="tool-section">
            <span className="tool-label">Propiedades del elemento</span>
            {selectedLayer ? (
              <>
                <div style={{ display: 'flex', gap: '0.45rem' }}>
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={() => centerSelected('horizontal')}
                  >
                    Centrar H
                  </button>
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={() => centerSelected('vertical')}
                  >
                    Centrar V
                  </button>
                </div>

                <div className="range-row">
                  <div className="range-header">
                    <label htmlFor="layer-scale-range">Tamaño</label>
                    <span>{selectedScalePercent}%</span>
                  </div>
                  <input
                    id="layer-scale-range"
                    type="range"
                    min={25}
                    max={220}
                    value={selectedScalePercent}
                    className="range-input"
                    onChange={(event) => {
                      const ratio = Number(event.target.value) / 100;
                      updateLayer(selectedLayer.id, {
                        scaleX: ratio,
                        scaleY: ratio,
                      });
                    }}
                  />
                </div>

                <div className="range-row">
                  <div className="range-header">
                    <label htmlFor="layer-rotation-range">Rotación</label>
                    <span>{selectedLayer.rotation}°</span>
                  </div>
                  <input
                    id="layer-rotation-range"
                    type="range"
                    min={-180}
                    max={180}
                    value={selectedLayer.rotation}
                    className="range-input"
                    onChange={(event) =>
                      updateLayer(selectedLayer.id, {
                        rotation: Number(event.target.value),
                      })
                    }
                  />
                </div>

                <div className="range-row">
                  <div className="range-header">
                    <label htmlFor="layer-opacity-range">Opacidad</label>
                    <span>{Math.round(selectedLayer.opacity * 100)}%</span>
                  </div>
                  <input
                    id="layer-opacity-range"
                    type="range"
                    min={20}
                    max={100}
                    value={Math.round(selectedLayer.opacity * 100)}
                    className="range-input"
                    onChange={(event) =>
                      updateLayer(selectedLayer.id, {
                        opacity: Number(event.target.value) / 100,
                      })
                    }
                  />
                </div>
              </>
            ) : (
              <p style={{ margin: 0, fontSize: '0.83rem', color: 'var(--text-muted)' }}>
                Selecciona una capa en el lienzo o en la pestaña Capas para
                ajustar escala, rotación y opacidad.
              </p>
            )}
          </div>

          <div className="tool-section">
            <div className="summary-row">
              <span>Precio ilustrativo</span>
              <strong style={{ color: '#ffffff', fontSize: '1.1rem' }}>
                {formatCOP(resolution.product.price)}
              </strong>
            </div>

            <button
              type="button"
              className="btn-primary"
              onClick={handleAddToCart}
              data-testid="add-to-cart-btn"
            >
              Añadir al carrito →
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={handleDownloadPreview}
            >
              Guardar vista previa
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
