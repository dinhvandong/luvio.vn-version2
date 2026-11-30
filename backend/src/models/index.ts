import { IEntity } from '../core/interfaces.ts';

export type UserRole = 'shopper' | 'referrer' | 'merchant' | 'admin';

export type TransactionStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'AVAILABLE'
  | 'PAID'
  | 'REJECTED'
  | 'REVERSED';

export type LedgerEntryType =
  | 'CASHBACK_PENDING'
  | 'CASHBACK_CONFIRMED'
  | 'CASHBACK_AVAILABLE'
  | 'REFERRAL_BONUS'
  | 'PAYOUT_REQUEST'
  | 'PAYOUT_COMPLETED'
  | 'ADJUSTMENT_REVERSAL';

export type PayoutStatus = 'PENDING' | 'PROCESSING' | 'PAID' | 'REJECTED';

export interface MerchantEntity extends IEntity {
  name: string;
  slug: string;
  logo: string;
  category: string;
  maxCashbackRate: number; // e.g. 20 for 20%
  displayCashback: string; // "Hoàn tiền đến 20%"
  description: string;
  avgConfirmationDays: number;
  partnerCommissionRate: number; // e.g. 0.10
  rating: number;
  totalOrders: number;
  popular: boolean;
  terms: string[];
}

export interface CategoryEntity extends IEntity {
  id: string;
  name: string;
  iconName: string;
  imageUrl: string;
  count: number;
}

export interface OfferEntity extends IEntity {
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

export interface UserEntity extends IEntity {
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
  referralCode: string;
  referredBy?: string;
  bankInfo?: {
    bankName: string;
    accountNumber: string;
    accountName: string;
  };
}

export interface ClickEventEntity extends IEntity {
  clickId: string;
  userId: string;
  merchantId: string;
  merchantName: string;
  offerId?: string;
  affiliateUrl: string;
  ip: string;
  userAgent: string;
}

export interface TransactionEntity extends IEntity {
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
  status: TransactionStatus;
  paymentMethod?: string;
  paymentLabel?: string;
  rejectionReason?: string;
  confirmedAt?: string;
  availableAt?: string;
}

export interface LedgerEntryEntity extends IEntity {
  userId: string;
  type: LedgerEntryType;
  amount: number;
  balanceAfter: number;
  referenceId: string;
  description: string;
}

export interface PayoutRequestEntity extends IEntity {
  userId: string;
  userEmail: string;
  userName: string;
  amount: number;
  bankName: string;
  accountNumber: string;
  accountName: string;
  status: PayoutStatus;
  rejectionReason?: string;
  requestedAt: string;
  processedAt?: string;
}

export interface AuditLogEntity extends IEntity {
  action: string;
  actor: string;
  targetId: string;
  details: string;
  ip: string;
}
