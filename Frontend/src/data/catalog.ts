import type {
  Product,
  ShirtColorId,
  ShirtColorOption,
  ShirtSize,
} from '../types/frecuency';

export const SHIRT_COLORS: ShirtColorOption[] = [
  {
    id: 'blanco',
    name: 'Blanco',
    hex: '#f4f4f6',
    shadeHex: '#d9dbe3',
    borderHex: '#ffffff',
    isDark: false,
  },
  {
    id: 'negro',
    name: 'Negro',
    hex: '#16161b',
    shadeHex: '#0b0b0f',
    borderHex: '#353744',
    isDark: true,
  },
  {
    id: 'gris',
    name: 'Gris',
    hex: '#8c8f98',
    shadeHex: '#6c6f78',
    borderHex: '#aeb2bc',
    isDark: false,
  },
  {
    id: 'crema',
    name: 'Crema',
    hex: '#ece3d3',
    shadeHex: '#d3c7b2',
    borderHex: '#f6efe3',
    isDark: false,
  },
  {
    id: 'rosa',
    name: 'Rosa',
    hex: '#f074b4',
    shadeHex: '#c84d8d',
    borderHex: '#ff9fd1',
    isDark: false,
  },
];

export const SHIRT_SIZES: ShirtSize[] = ['XS', 'S', 'M', 'L', 'XL'];

export const BASE_SHIRT: Product = {
  id: 'camiseta-base',
  name: 'Camiseta Base',
  price: 69900,
  category: 'Unisex',
  style: 'Personalizable',
  defaultColor: 'blanco',
  description:
    'Camiseta base de algodón peinado lista para diseñar desde cero con tus textos, gráficos o imágenes.',
  isBlankBase: true,
};

export const CATALOG_PRODUCTS: Product[] = [
  {
    id: 'frecuency-core',
    name: 'Frecuency Core',
    price: 79900,
    category: 'Oversize',
    style: 'Urbano',
    defaultColor: 'blanco',
    badge: 'Nuevo',
    description:
      'Emblema cyber-sigil Frecuency en plateado cromado y onda rosada neón sobre corte oversize.',
    printSrc: '/assets/prints/frecuency-core.svg',
  },
  {
    id: 'neo-anime',
    name: 'Neo Anime',
    price: 84900,
    category: 'Oversize',
    style: 'Anime',
    defaultColor: 'negro',
    description:
      'Viñeta monocromática cyberpunk con destello rosa fucsia y tipografía técnica.',
    printSrc: '/assets/prints/neo-anime.svg',
  },
  {
    id: 'tribal-wave',
    name: 'Tribal Wave',
    price: 79900,
    category: 'Unisex',
    style: 'Urbano',
    defaultColor: 'blanco',
    description:
      'Trazo tribal simétrico de estética Y2K con acabado metálico y detalle rosado.',
    printSrc: '/assets/prints/tribal-wave.svg',
  },
  {
    id: 'orbit',
    name: 'Orbit',
    price: 82900,
    category: 'Camisetas',
    style: 'Tech',
    defaultColor: 'negro',
    description:
      'Planeta retrofuturista con anillos en retícula vectorial rosa y plata.',
    printSrc: '/assets/prints/orbit.svg',
  },
  {
    id: 'starline',
    name: 'Starline',
    price: 76900,
    category: 'Unisex',
    style: 'Minimal',
    defaultColor: 'negro',
    description:
      'Constelación de destellos cromados con halo rosado en composición limpia.',
    printSrc: '/assets/prints/starline.svg',
  },
  {
    id: 'flame',
    name: 'Flame',
    price: 84900,
    category: 'Oversize',
    style: 'Urbano',
    defaultColor: 'blanco',
    description:
      'Llamas cyber de alto contraste en degradado fucsia para estética streetwear.',
    printSrc: '/assets/prints/flame.svg',
  },
  {
    id: 'energy',
    name: 'Energy',
    price: 79900,
    category: 'Camisetas',
    style: 'Anime',
    defaultColor: 'negro',
    description:
      'Doble recuadro manga con mirada contrastada y rótulo japonés エネルギー.',
    printSrc: '/assets/prints/energy.svg',
  },
];

export const QUICK_GRAPHICS = [
  ...CATALOG_PRODUCTS.map((product) => ({
    id: product.id,
    name: product.name,
    src: product.printSrc!,
  })),
  {
    id: 'frecuency-logo',
    name: 'Sello Frecuency',
    src: '/assets/frecuencylog.jpeg',
  },
];

export function formatCOP(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `$${formatted}`;
}

export function getShirtColor(colorId?: string | null): ShirtColorOption {
  const found = SHIRT_COLORS.find((color) => color.id === colorId);
  return found ?? SHIRT_COLORS[0];
}

export interface ProductResolution {
  product: Product;
  found: boolean;
  isDirectBlank: boolean;
  requestedId: string | null;
}

export function getProductById(id?: string | null): ProductResolution {
  const trimmed = id?.trim() ?? '';
  if (!trimmed) {
    return {
      product: BASE_SHIRT,
      found: true,
      isDirectBlank: true,
      requestedId: null,
    };
  }

  if (trimmed === BASE_SHIRT.id) {
    return {
      product: BASE_SHIRT,
      found: true,
      isDirectBlank: true,
      requestedId: trimmed,
    };
  }

  const matched = CATALOG_PRODUCTS.find((item) => item.id === trimmed);
  if (matched) {
    return {
      product: matched,
      found: true,
      isDirectBlank: false,
      requestedId: trimmed,
    };
  }

  return {
    product: BASE_SHIRT,
    found: false,
    isDirectBlank: true,
    requestedId: trimmed,
  };
}

export function getColorOptionById(colorId: ShirtColorId): ShirtColorOption {
  return getShirtColor(colorId);
}
