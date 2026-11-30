export interface Merchant {
  _id: string;
  name: string;
  slug: string;
  logo: string;
  category: string;
  maxCashbackRate: number;
  displayCashback: string;
  description: string;
  avgConfirmationDays: number;
  partnerCommissionRate: number;
  rating: number;
  totalOrders: number;
  popular: boolean;
  terms: string[];
  website?: string;
  hotline?: string;
  foundedYear?: string;
  headquarters?: string;
  slogan?: string;
  tags?: string[];
  ratesByCategory?: Array<{ name: string; rate: string; note: string }>;
}

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  merchantName: string;
  merchantSlug: string;
  merchantLogo?: string;
  image: string;
  price: number;
  originalPrice: number;
  cashbackRate: number;
  cashbackAmount: number;
  quantity: number;
  selectedOptions?: Record<string, string>;
  channel?: string;
  inStock?: boolean;
}

export interface Category {
  _id: string;
  id: string;
  name: string;
  iconName: string;
  imageUrl: string;
  count: number;
}

export interface Offer {
  _id: string;
  merchantId: string;
  merchantName: string;
  merchantLogo: string;
  title: string;
  description: string;
  category: string;
  cashbackRate: number;
  displayCashback: string;
  couponCode?: string;
  expiryDate: string;
  terms: string;
  minSpend?: number;
  popular: boolean;
}

export interface User {
  _id: string;
  email: string;
  fullName: string;
  phone: string;
  role: 'shopper' | 'referrer' | 'merchant' | 'admin';
  referralCode: string;
  referredBy?: string;
  createdAt: string;
  bankInfo?: {
    bankName: string;
    accountNumber: string;
    accountName: string;
  };
}

export interface UserBalances {
  pendingCashback: number;
  confirmedCashback: number;
  availableCashback: number;
  totalEarnings: number;
  referralCount: number;
  referralPending: number;
  referralAvailable: number;
}

export interface Transaction {
  _id: string;
  orderId: string;
  clickId: string;
  userId: string;
  userEmail: string;
  merchantId: string;
  merchantName: string;
  merchantLogo: string;
  gmv: number;
  cashbackRate: number;
  cashbackAmount: number;
  referrerId?: string;
  referralRate?: number;
  referralCommission?: number;
  partnerCommission: number;
  platformNet: number;
  status: 'PENDING' | 'CONFIRMED' | 'AVAILABLE' | 'PAID' | 'REJECTED' | 'REVERSED';
  paymentMethod?: 'instant' | 'cod' | 'debit_card' | string;
  paymentLabel?: string;
  rejectionReason?: string;
  createdAt: string;
  confirmedAt?: string;
  availableAt?: string;
}

export interface LedgerEntry {
  _id: string;
  userId: string;
  beneficiaryId?: string;
  type: string;
  sourceType?: 'PARTNER_COMMISSION' | 'CASHBACK_PENDING' | 'CASHBACK_CONFIRMED' | 'CASHBACK_AVAILABLE' | 'REFERRAL_COMMISSION' | 'RESERVE_ALLOCATION' | 'PLATFORM_REVENUE' | 'ADJUSTMENT_REVERSAL' | 'PAYOUT_SETTLED';
  amount: number;
  balanceAfter: number;
  referenceId: string;
  description: string;
  idempotencyKey?: string;
  reversalOf?: string;
  createdAt: string;
}

export interface PayoutRequest {
  _id: string;
  userId: string;
  userEmail: string;
  userName: string;
  amount: number;
  bankName: string;
  accountNumber: string;
  accountName: string;
  status: 'PENDING' | 'PROCESSING' | 'PAID' | 'REJECTED';
  rejectionReason?: string;
  idempotencyKey?: string;
  requestedAt: string;
  processedAt?: string;
}

export interface CashFlowParams {
  gmv: number; // G: Giá trị đơn hàng (GMV)
  partnerCommissionRate: number; // r: Tỷ lệ hoa hồng đối tác (vd: 0.08)
  deductions: number; // D: Khấu trừ, hủy/hoàn, phí hợp đồng (vd: 0)
  customerCashbackRate: number; // c: Tỷ lệ cashback khách hàng (vd: 0.05)
  referralShareRate: number; // q: Tỷ lệ hoa hồng người giới thiệu từ hoa hồng ròng N (vd: 0.10)
  variableExpenses: number; // V: Dự phòng và chi phí biến đổi (vd: 10.000đ/đơn)
  subsidyFunding?: number; // F: Khoản tài trợ riêng nếu có
  customerCount?: number; // Số lượng khách hàng (cho mô phỏng tháng)
  ordersPerCustomer?: number; // Tần suất mua / tháng
}

export interface WaterfallStep {
  step: string;
  label: string;
  amount: number;
  deltaType: 'start' | 'subtraction' | 'addition' | 'final';
  percentOfGmv: number;
  formula: string;
  description: string;
}

export interface CashFlowResult {
  G: number; // GMV hợp lệ
  r: number; // Tỷ lệ hoa hồng đối tác
  C: number; // Hoa hồng gộp (G * r)
  D: number; // Khấu trừ/hoàn trả
  N: number; // Hoa hồng ròng thực nhận (C - D)
  c: number; // Tỷ lệ cashback khách hàng
  B: number; // Cashback khách hàng (G * c)
  q: number; // Tỷ lệ hoa hồng người giới thiệu
  R: number; // Hoa hồng người giới thiệu (N * q)
  V: number; // Chi phí biến đổi & dự phòng
  F: number; // Khoản tài trợ riêng
  P: number; // Phần còn lại của nền tảng (N + F - B - R - V)
  platformMarginPercentOfGmv: number; // P / G (%)
  platformShareOfNetCommission: number; // P / N (%)
  isNegativeMargin: boolean; // P < 0 (Nguy cơ thâm hụt)
  isTightMargin: boolean; // P / G < 1.0% (Biên mỏng nguy cơ rủi ro)
  marginStatus: 'HEALTHY' | 'TIGHT' | 'DEFICIT_RISK';
  recommendedMaxCashback: number; // Trần cashback an toàn tối đa
  waterfall: WaterfallStep[];
  monthlyProjection?: {
    customers: number;
    ordersPerMonth: number;
    totalGmv: number;
    totalPartnerGross: number;
    totalDeductions: number;
    totalNetCommission: number;
    totalCashback: number;
    totalReferral: number;
    totalReserve: number;
    totalPlatformNet: number;
    yearlyPlatformNet: number;
    yearlyReferralEarnings: number;
  };
}

export interface FinancialPresetScenario {
  id: string;
  name: string;
  description: string;
  sectionRef: string;
  badge: string;
  params: CashFlowParams;
}

export interface ThreeWayReconciliationData {
  batchId: string;
  reconciliationDate: string;
  period: string;
  partnerReport: {
    source: string;
    totalOrders: number;
    totalGmv: number;
    grossCommission: number;
    deductions: number;
    netPayableToPlatform: number;
    confirmedAt: string;
    status: 'VERIFIED' | 'DISCREPANCY' | 'PENDING';
  };
  internalLedger: {
    recordedOrders: number;
    pendingCashback: number;
    confirmedCashback: number;
    referralCommissionAccrued: number;
    reserveAllocated: number;
    platformRetained: number;
    totalAllocated: number;
    status: 'BALANCED' | 'MISMATCH';
  };
  bankPayoutStatement: {
    bankName: string;
    totalPayoutCount: number;
    totalDisbursedToUsers: number;
    gatewayProcessingFees: number;
    idempotencyPassRate: string;
    status: 'CLEARED' | 'PENDING';
  };
  netDiscrepancy: number;
  isAudited: boolean;
  auditPassedMessage: string;
}

export interface Review {
  _id: string;
  orderId?: string;
  productId: string;
  productName: string;
  productImage?: string;
  merchantSlug?: string;
  merchantName?: string;
  userId: string;
  userName: string;
  userEmail?: string;
  userAvatar?: string;
  rating: number; // 1 to 5
  tags: string[];
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  adminNote?: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

