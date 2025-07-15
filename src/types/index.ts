export interface User {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  plan: 'free' | 'pro';
  qrCodesCreated: number;
  qrCodesLimit: number;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface QRCode {
  id: string;
  userId: string;
  name: string;
  url: string;
  qrCodeUrl: string;
  isDynamic: boolean;
  customColors?: {
    foreground: string;
    background: string;
  };
  logo?: string;
  analytics: {
    totalClicks: number;
    uniqueClicks: number;
    lastClicked?: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface QRCodeClick {
  id: string;
  qrCodeId: string;
  userId: string;
  ipAddress?: string;
  userAgent?: string;
  country?: string;
  city?: string;
  device?: string;
  browser?: string;
  timestamp: Date;
}

export interface Plan {
  id: 'free' | 'pro';
  name: string;
  price: number;
  qrCodesLimit: number;
  features: string[];
  stripePriceId: string;
}

export interface Analytics {
  totalClicks: number;
  uniqueClicks: number;
  clicksByDate: { date: string; clicks: number }[];
  clicksByCountry: { country: string; clicks: number }[];
  clicksByDevice: { device: string; clicks: number }[];
  clicksByBrowser: { browser: string; clicks: number }[];
} 