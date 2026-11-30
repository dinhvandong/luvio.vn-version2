import { TransactionStatus } from '../../core/types.ts';

export interface ClickRecord {
  _id: string;
  clickId: string;
  userId: string;
  merchantId: string;
  merchantName: string;
  offerId?: string;
  affiliateUrl: string;
  ip: string;
  userAgent: string;
  createdAt: string;
}

export interface TransactionRecord {
  _id: string;
  orderId: string;
  clickId: string;
  userId: string;
  userEmail: string;
  merchantId: string;
  merchantName: string;
  merchantLogo: string;
  productId?: string;
  productName?: string;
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
  createdAt: string;
  confirmedAt?: string;
  availableAt?: string;
  updatedAt?: string;
}

export interface ITransactionService {
  createClick(params: {
    userId: string;
    merchantId: string;
    offerId?: string;
    ip: string;
    userAgent: string;
  }): Promise<{ clickId: string; affiliateUrl: string; merchantName: string }>;

  recordPurchase(params: {
    userId: string;
    merchantId: string;
    gmv: number;
    orderId?: string;
    clickId?: string;
    productId?: string;
    productName?: string;
    paymentMethod?: string;
    paymentLabel?: string;
  }): Promise<TransactionRecord>;

  updateStatus(
    txId: string,
    status: TransactionStatus,
    reason?: string,
    actorEmail?: string
  ): Promise<TransactionRecord>;

  getTransactions(filter?: { userId?: string; merchantId?: string; status?: TransactionStatus }): Promise<TransactionRecord[]>;
  getTransactionById(id: string): Promise<TransactionRecord | null>;
}
