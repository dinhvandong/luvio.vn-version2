export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'REVERSED';

export type StoreOperatingStatus = 'OPEN' | 'BUSY' | 'TEMP_CLOSED';

export type RBACRole = 'OWNER' | 'STORE_MANAGER' | 'CASHIER' | 'ACCOUNTANT';

export interface OrderItem {
  sku: string;
  name: string;
  quantity: number;
  price: number;
}

export interface StorefrontProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  cashbackRate: number;
  description: string;
  isBestSeller: boolean;
  inStock: boolean;
}

export interface StorefrontProfile {
  brandName: string;
  displayName: string;
  slug: string;
  category: string;
  tagline: string;
  description: string;
  hotline: string;
  headquartersAddress: string;
  website: string;
  cashbackRateMin: number;
  cashbackRateMax: number;
  cpaCommissionRate: number;
  specialOfferBadge: string;
  promoHighlights: string[];
  products: StorefrontProduct[];
  operatingHours: string;
  isPublishedOnWebTong: boolean;
}

export interface Order {
  id: string; // e.g. ORD-20261106-99812
  customerName: string;
  customerPhone?: string;
  clickId: string;
  storeId: string;
  branchName: string;
  cashierId: string;
  timestamp: string;
  gmv: number; // Gross Merchandise Value
  netAmount: number;
  discountAmount: number;
  cashbackRate: number; // e.g. 10%
  cashbackAmount: number; // e.g. 35.000₫
  cpaRate: number; // e.g. 15%
  cpaFee: number; // e.g. 52.500₫
  status: OrderStatus;
  items: OrderItem[];
  method: 'O2O_STANDEE' | 'POS_INTEGRATED' | 'WEBHOOK_API';
  fraudCheck: {
    geoFencePassed: boolean;
    deviceFingerprintScore: number; // 0-100
    isSuspicious: boolean;
    flags?: string[];
  };
}

export interface StoreBranch {
  id: string;
  code: string;
  name: string;
  address: string;
  district: string;
  city: string;
  hotline: string;
  managerName: string;
  lat: number;
  lng: number;
  geoRadiusKm: number;
  operatingHours: string;
  status: StoreOperatingStatus;
  totalOrdersToday: number;
  todayGmv: number;
}

export interface Campaign {
  id: string;
  title: string;
  badge: string;
  type: 'BASE_CASHBACK' | 'HAPPY_HOUR' | 'WELCOME_DEAL' | 'TIERED_SPENDING' | 'E_COUPON';
  cashbackRate: number; // e.g. 15%
  commissionRate: number; // e.g. 18%
  startDate: string;
  endDate: string;
  minOrderValue: number;
  maxCashbackPerOrder: number; // Cap limit per order
  totalBudgetCap: number; // Total budget cap
  currentSpent: number;
  frequencyCapPerUser: string;
  targetBranches: string[]; // branch IDs or 'ALL'
  status: 'ACTIVE' | 'SCHEDULED' | 'PAUSED' | 'EXPIRED';
  happyHourConfig?: {
    startTime: string; // e.g. "14:00"
    endTime: string; // e.g. "17:00"
    daysOfWeek: number[]; // 2 = Tue, 3 = Wed, etc.
    boostedRate: number;
  };
}

export interface CommissionPolicy {
  versionId: string;
  type: 'FLAT' | 'CATEGORY' | 'VOLUME_TIERED';
  flatRate?: number;
  categoryRates?: { category: string; rate: number }[];
  tieredRates?: { minGmvMillion: number; rate: number }[];
  effectiveDate: string;
  noticePeriodDays: number;
  status: 'ACTIVE' | 'PENDING_APPROVAL' | 'HISTORICAL';
}

export interface ReconciliationCycle {
  id: string;
  cycleName: string; // e.g. "Kỳ 1 (01/11 - 15/11/2026)"
  periodType: 'T+15' | 'T+30';
  startDate: string;
  endDate: string;
  totalGmv: number;
  totalOrdersCount: number;
  confirmedOrdersCount: number;
  reversedOrdersCount: number;
  grossCommission: number;
  adjustmentsDeduction: number;
  netPayableCommission: number; // Total CPA to pay Luvio
  vatRate: number; // e.g. 8%
  vatAmount: number;
  totalPaymentWithVat: number;
  status: 'PENDING_MERCHANT_CONFIRMATION' | 'CONFIRMED' | 'INVOICED' | 'PAID';
  vietQrUrl?: string;
  invoiceNumber?: string;
}
