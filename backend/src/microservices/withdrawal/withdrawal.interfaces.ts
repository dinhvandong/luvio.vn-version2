import { PayoutStatus } from '../../core/types.ts';

export interface PayoutRecord {
  _id: string;
  userId: string;
  userEmail: string;
  userName: string;
  amount: number;
  bankName: string;
  accountNumber: string;
  accountName: string;
  gatewayFee: number;
  status: PayoutStatus;
  rejectionReason?: string;
  transactionRef?: string;
  requestedAt: string;
  processedAt?: string;
}

export interface IWithdrawalService {
  requestPayout(params: {
    userId: string;
    amount: number;
    bankName: string;
    accountNumber: string;
    accountName: string;
  }): Promise<PayoutRecord>;

  reviewPayout(
    payoutId: string,
    status: PayoutStatus,
    reason?: string,
    actorEmail?: string
  ): Promise<PayoutRecord>;

  getPayouts(filter?: { userId?: string; status?: PayoutStatus }): Promise<PayoutRecord[]>;
}
