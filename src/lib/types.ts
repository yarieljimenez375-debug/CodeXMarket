
export type Role = "admin" | "client" | string;

export interface SessionUser {
  id: string;
  discordId?: string;
  username: string;
  role: Role;
  avatar?: string;
  balance?: number;
}

export interface SiteSettings {
  storeName?: string;
  discordInvite?: string;
  discordWebhookUrl?: string;
  paypalEmail?: string;
  currency?: string;
}

export interface Product {
  id: string;
  title: string;
  category: string;
  price: number;
  description: string;
  image?: string;
  fileUrl?: string;
  createdAt?: string;
}

export interface Plan {
  id: string;
  name: string;
  price: number;
  interval: string;
  description: string;
  features: string[];
  active?: boolean;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Coupon {
  id?: string;
  code: string;
  discountPct: number;
  active: boolean;
  uses?: number;
  createdAt?: string;
}

export interface Order {
  id: string;
  userId: string;
  total: number;
  status: string;
  createdAt: string;
}

export interface Subscription {
  id: string;
  userId: string;
  planId?: string;
  status: string;
  createdAt?: string;
  expiresAt?: string;
}

export interface DbSchema {
  users: SessionUser[];
  products: Product[];
  plans: Plan[];
  reviews: Review[];
  coupons: Coupon[];
  orders: Order[];
  subscriptions: Subscription[];
  settings: SiteSettings;
}
