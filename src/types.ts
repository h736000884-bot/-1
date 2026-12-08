export type SulimanModuleId =
  | 'all'
  | 'suliman'
  | 'hyper'
  | 'mall'
  | 'mathaq'
  | 'tawfeer'
  | 'qeu'
  | 'taibah'
  | 'smsm'
  | 'yemenfiy'
  | 'yemenoffers'
  | 'mandrain'
  | 'azab';

export type CategoryId =
  | 'all'
  | 'deals'
  | 'chocolates'
  | 'biscuits'
  | 'chips'
  | 'nuts'
  | 'candy'
  | 'drinks'
  | 'pantry'
  | 'care'
  | 'fashion'
  | 'electronics'
  | 'food'
  | 'favorites';

export type ProductCategory = Exclude<CategoryId, 'all' | 'deals' | 'favorites'>;

export type CollectionTab =
  | 'all'
  | 'featured'
  | 'best-selling'
  | 'latest'
  | 'top-rated';

export type SortOption =
  | 'most-ordered'
  | 'popular'
  | 'price-asc'
  | 'price-desc'
  | 'savings';

export type AccentColor = 'blue' | 'red' | 'emerald' | 'violet';

export type SvgMotif =
  | 'chocolate'
  | 'biscuit'
  | 'chips'
  | 'nuts'
  | 'candy'
  | 'olive-oil'
  | 'honey'
  | 'dates'
  | 'pasta'
  | 'apples'
  | 'avocado'
  | 'yogurt'
  | 'sparkling-water'
  | 'detergent';

export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  originalPrice?: number;
}

export interface OfferPageItem {
  pageNumber: number;
  productName: string;
  size?: string;
  offerPrice: number;
  previousPrice?: number | null;
  platformPrice?: number | null;
  platformProductName?: string | null;
  savingsAmount?: number;
  savingsPercent?: number;
  note?: string;
}

export interface OfferPageSummary {
  pageNumber: number;
  pageTitle: string;
  itemsCount: number;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  categoryLabel: string;
  sourceSite?:
    | 'suliman'
    | 'tawfeer'
    | 'qeu'
    | 'taibah'
    | 'smsm'
    | 'yemenfiy'
    | 'yemenoffers'
    | 'mandrain'
    | 'azab';
  moduleKey?:
    | 'hyper'
    | 'mall'
    | 'mathaq'
    | 'tawfeer'
    | 'qeu'
    | 'taibah'
    | 'smsm'
    | 'yemenfiy'
    | 'yemenoffers'
    | 'mandrain'
    | 'azab';
  moduleName?: string;
  rawCategoryName?: string;
  storeName?: string;
  unit: string;
  origin: string;
  price: number;
  originalPrice?: number;
  image?: string;
  galleryImages?: string[];
  offerPageItems?: OfferPageItem[];
  offerPageSummaries?: OfferPageSummary[];
  hasRealImage?: boolean;
  svgMotif?: SvgMotif;
  description: string;
  highlights: string[];
  isHistoricDeal?: boolean;
  dealTag?: string;
  inStock: boolean;
  popularity: number;
  sourceOrder: number;
  barcode?: string;
  sourceUrl?: string;
  variants?: ProductVariant[];
}

export interface Bundle {
  id: string;
  title: string;
  subtitle: string;
  itemCount: number;
  itemsSummary: string[];
  items?: { product: Product; quantity: number }[];
  price: number;
  originalPrice: number;
  image: string;
  productIds: { productId: string; quantity: number }[];
}

export interface RecipeIngredient {
  productId: string;
  quantity: number;
  roleNote: string;
  product: Product;
}

export interface Recipe {
  id: string;
  title: string;
  category: string;
  prepTime: string;
  servings: number;
  subtitle: string;
  image: string;
  steps: string[];
  ingredients: RecipeIngredient[];
  totalPrice: number;
  totalOriginalPrice?: number;
}

export interface CartItem {
  key: string;
  productId: string;
  variantId?: string;
  variantLabel?: string;
  name: string;
  unit: string;
  price: number;
  originalPrice?: number;
  quantity: number;
  image?: string;
  svgMotif?: SvgMotif;
}

export interface DeliverySlot {
  id: string;
  dayLabel: string;
  timeWindow: string;
  availability: string;
}

export type PaymentMethod = 'kuraimi' | 'jawali' | 'card' | 'cod';

export type OrderStatusStep = 0 | 1 | 2 | 3;

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  neighborhood: string;
  street: string;
  deliverySlot: string;
  paymentMethod: PaymentMethod;
  statusStep: OrderStatusStep;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  items: CartItem[];
}
