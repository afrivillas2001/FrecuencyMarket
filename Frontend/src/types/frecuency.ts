export type ShirtColorId = 'blanco' | 'negro' | 'gris' | 'crema' | 'rosa';

export type ShirtSize = 'XS' | 'S' | 'M' | 'L' | 'XL';

export type ProductCategory = 'Camisetas' | 'Oversize' | 'Unisex';

export type ProductStyle = 'Urbano' | 'Anime' | 'Tech' | 'Minimal' | 'Personalizable';

export interface ShirtColorOption {
  id: ShirtColorId;
  name: string;
  hex: string;
  shadeHex: string;
  borderHex: string;
  isDark: boolean;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: ProductCategory;
  style: ProductStyle;
  defaultColor: ShirtColorId;
  badge?: string;
  description: string;
  printSrc?: string;
  isBlankBase?: boolean;
}

interface BaseLayer {
  id: string;
  name: string;
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  rotation: number;
  opacity: number;
}

export interface TextLayer extends BaseLayer {
  type: 'text';
  text: string;
  fontFamily: string;
  fontSize: number;
  fill: string;
  fontStyle: 'normal' | 'bold' | 'italic' | 'bold italic';
}

export interface ImageLayer extends BaseLayer {
  type: 'image';
  src: string;
  width: number;
  height: number;
}

export type EditorLayer = TextLayer | ImageLayer;

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  colorId: ShirtColorId;
  colorName: string;
  size: ShirtSize;
  quantity: number;
  unitPrice: number;
  thumbnailDataUrl: string;
  layersSummary: string[];
  createdAt: string;
}

export type PaymentMethodId = 'contraentrega' | 'pse' | 'nequi' | 'tarjeta';

export interface DeliveryFormData {
  fullName: string;
  phonePrefix: string;
  phone: string;
  address: string;
  city: string;
  department: string;
  postalCode: string;
  paymentMethod: PaymentMethodId;
}
