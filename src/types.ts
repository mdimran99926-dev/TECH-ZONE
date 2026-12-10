export type StoreBrand = 'techzone' | 'fashionzone';

export type AppView = 'storefront' | 'checkout' | 'track_order' | 'admin';

export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered';

export type PaymentMethod = 'card' | 'bkash' | 'nagad' | 'mobile_banking' | 'cod';

export type VisualKind =
  | 'photo'
  | 'smartphone'
  | 'earbuds'
  | 'laptop'
  | 'gaming'
  | 'camera'
  | 'speaker'
  | 'keyboard'
  | 'tablet'
  | 'powerbank'
  | 'mouse'
  | 'polo'
  | 'hoodie'
  | 'kids_tee'
  | 'bag'
  | 'sunglasses'
  | 'watch_fashion'
  | 'denim_jacket'
  | 'running_shoes'
  | 'backpack'
  | 'cap'
  | 'silk_dress';

export interface Product {
  id: string;
  brand: StoreBrand;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  stock: number;
  soldCount: number;
  rating: number;
  description: string;
  variants: {
    colors?: string[];
    sizes?: string[];
  };
  visualKind: VisualKind;
  imageUrl?: string;
  featured?: boolean;
}

export interface CartItem {
  productId: string;
  name: string;
  brand: StoreBrand;
  price: number;
  originalPrice?: number;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
  visualKind: VisualKind;
  imageUrl?: string;
}

export interface OrderItemSummary {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  selectedColor?: string;
  selectedSize?: string;
  visualKind: VisualKind;
  imageUrl?: string;
}

export interface Order {
  id: string;
  brand: StoreBrand;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  items: OrderItemSummary[];
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  status: OrderStatus;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  ordersCount: number;
  totalSpent: number;
  joinedAt: string;
}

export interface CategoryItem {
  id: string;
  label: string;
  brand: StoreBrand;
  iconKey: string;
}

export interface SalesDataPoint {
  label: string;
  revenue: number;
  orders: number;
}
