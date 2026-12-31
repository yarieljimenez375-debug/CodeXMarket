
export type UserRole = "user" | "admin";

export interface SessionUser {
  id: string;
  discordId: string;
  username: string;
  avatar: string;
  role: UserRole;
  balance?: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: "MTA" | "MTAX";
  tag: string;
  price: number;
  oldPrice?: number;
  discountPct?: number;
  badge?: string;
  description: string;
  videoUrl?: string;
  downloadUrl?: string;
  isOffer?: boolean;
  createdAt: string;
}

export interface Coupon {
  code: string;
  discountPct: number;
  active: boolean;
  uses: number;
  createdAt: string;
}

export interface Plan {
  id: string;
  name: string;
  monthlyPrice: number;
  description: string;
  scriptIds: string[];
  active: boolean;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
  category: "MTA" | "MTAX";
}

export interface Order {
  id: string;
  userId: string;
  discordId: string;
  username: string;
  items: OrderItem[];
  total: number;
  discount: number;
  couponCode?: string;
  paymentMethod: "PayPal";
  paypalEmail: string;
  paypalOrderId?: string;
  status: "PAID" | "PENDING";
  createdAt: string;
}

export interface License {
  id: string;
  userId: string;
  productId: string;
  productName: string;
  category: "MTA" | "MTAX";
  serverIp: string;
  serverPort: string;
  updatedAt: string;
}

export interface Subscription {
  id: string;
  userId: string;
  planId: string;
  planName: string;
  monthlyPrice: number;
  status: "ACTIVE" | "CANCELLED";
  renewsAt: string;
  monthsActive: number;
}

export interface Review {
  id: string;
  userId: string;
  username: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface RegisteredUser {
  id: string;
  discordId: string;
  username: string;
  avatar: string;
  role: UserRole;
  createdAt: string;
}

export interface SiteSettings {
  discordWebhookUrl: string;
  paypalEmail: string;
  discordInvite: string;
}

export interface StoreDatabase {
  users: RegisteredUser[];
  products: Product[];
  coupons: Coupon[];
  plans: Plan[];
  orders: Order[];
  licenses: License[];
  subscriptions: Subscription[];
  reviews: Review[];
  settings: SiteSettings;
}
