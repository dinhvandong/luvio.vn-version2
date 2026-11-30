/**
 * Luvio Core Domain Types & Enumerations
 * Adheres to Interface Segregation Principle & Strict Type Safety
 */

export type UserRole =
  | 'customer'
  | 'shopper'
  | 'merchant_owner'
  | 'merchant_staff'
  | 'admin'
  | 'super_admin'
  | 'sale'
  | 'affiliate_partner'
  | 'referrer';

export type KYCTier = 'tier0_unverified' | 'tier1_basic' | 'tier2_id_card' | 'tier3_enterprise';

export type TransactionStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'AVAILABLE'
  | 'PAID'
  | 'REJECTED'
  | 'REVERSED';

export type PayoutStatus = 'PENDING' | 'PROCESSING' | 'APPROVED' | 'PAID' | 'REJECTED' | 'FAILED';

export type FraudRiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type NotificationChannel = 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP';

export type AccountType = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';

export interface BankAccountInfo {
  bankCode: string; // VCB, TCB, MB, ACB, etc.
  bankName: string;
  accountNumber: string;
  accountName: string;
  isDefault?: boolean;
  verified?: boolean;
}

export interface CashbackContract {
  contractId: string;
  merchantId: string;
  effectiveFrom: string;
  effectiveTo: string;
  partnerGrossRate: number; // e.g. 0.08 (8% GMV)
  customerCashbackRate: number; // e.g. 0.05 (5% GMV)
  referralShareRate: number; // e.g. 0.10 (10% net commission)
  platformMarginRate: number; // 0.02
  variableFeeReserve: number; // 10000 VND
  settlementPeriodDays: number; // 30 days
  maxCashbackCapVND?: number; // 500000 VND
  status: 'ACTIVE' | 'EXPIRED' | 'SUSPENDED';
}

export interface ProductItem {
  _id: string;
  sku: string;
  barcode?: string;
  name: string;
  brandId: string;
  brandName: string;
  merchantId: string;
  merchantName: string;
  category: string;
  price: number;
  originalPrice?: number;
  cashbackRate: number;
  cashbackAmountVND: number;
  stock: number;
  imageUrl: string;
  images?: string[];
  description: string;
  rating: number;
  reviewCount: number;
  isPopular?: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BrandItem {
  _id: string;
  slug: string;
  name: string;
  logo: string;
  country: string;
  category: string;
  isVerified: boolean;
  productCount: number;
  description: string;
  createdAt: string;
}
