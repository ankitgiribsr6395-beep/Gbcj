export type Language = 'hi' | 'en';

export type CategoryId =
  | 'seeds'
  | 'fertilizers'
  | 'pesticides'
  | 'tools'
  | 'irrigation'
  | 'livestock';

export type PaymentMethod = 'COD' | 'ONLINE_UPI' | 'ONLINE_CARD';
export type PaymentStatus = 'PENDING_COD' | 'PAID' | 'REFUNDED';
export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type ActiveTab = 'home' | 'orders' | 'track' | 'admin' | 'account';
export type LoginIntent = 'customer' | 'admin';

export interface Product {
  id: string;
  nameHi: string;
  nameEn: string;
  category: CategoryId;
  brand: string;
  unit: string;
  price: number;
  mrp: number;
  stock: number;
  inStock: boolean;
  imageUrl: string;
  descriptionHi: string;
  descriptionEn: string;
  usageHi?: string;
  usageEn?: string;
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartItem {
  productId: string;
  nameHi: string;
  nameEn: string;
  category: CategoryId;
  unit: string;
  price: number;
  imageUrl: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  nameHi: string;
  nameEn: string;
  unit: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface Order {
  id: string;
  orderCode: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  address: string;
  district: string;
  state: string;
  pincode: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentRef?: string;
  status: OrderStatus;
  courierName?: string;
  trackingNumber?: string;
  estimatedDelivery?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  address?: string;
  district?: string;
  state?: string;
  pincode?: string;
  role: 'customer' | 'admin';
  language: Language;
  createdAt?: unknown;
  updatedAt?: unknown;
}
