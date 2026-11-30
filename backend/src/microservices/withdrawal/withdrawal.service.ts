import { MongoCollection } from '../../database/mongodb.ts';
import { IWithdrawalService, PayoutRecord } from './withdrawal.interfaces.ts';
import { PayoutStatus } from '../../core/types.ts';
import { walletService } from '../wallet/wallet.service.ts';
import { ledgerService } from '../ledger/ledger.service.ts';
import { ValidationError, NotFoundError } from '../../core/errors.ts';

export class WithdrawalService implements IWithdrawalService {
  private payouts: MongoCollection<PayoutRecord>;

  constructor() {
    this.payouts = new MongoCollection<PayoutRecord>('payout_requests');
  }

  async requestPayout(params: {
    userId: string;
    amount: number;
    bankName: string;
    accountNumber: string;
    accountName: string;
  }): Promise<PayoutRecord> {
    const amount = Math.round(Number(params.amount) || 0);
    if (amount < 50000) {
      throw new ValidationError('Hạn mức rút tối thiểu là 50.000 VNĐ');
    }

    // 1. Check wallet status and balance
    const balances = await walletService.getBalances(params.userId);
    if (balances.isFrozen) {
      throw new ValidationError(`Ví của bạn đang bị tạm khóa để kiểm tra bảo mật: ${balances.frozenReason || 'Vui lòng liên hệ CSKH'}`);
    }

    if (balances.availableCashback < amount) {
      throw new ValidationError(`Số dư khả dụng (${balances.availableCashback.toLocaleString('vi-VN')}đ) không đủ để thực hiện lệnh rút ${amount.toLocaleString('vi-VN')}đ`);
    }

    // 2. Velocity check: Max 3 pending/processing payouts in 24h
    const now = Date.now();
    const oneDayAgo = new Date(now - 86400000).toISOString();
    const recentPayouts = await this.payouts.find(
      (p) => p.userId === params.userId && p.requestedAt >= oneDayAgo
    );

    if (recentPayouts.length >= 3) {
      throw new ValidationError('Bạn đã đạt giới hạn tối đa 3 yêu cầu rút tiền trong vòng 24 giờ. Vui lòng quay lại sau.');
    }

    const usersCol = new MongoCollection<any>('users');
    const user = await usersCol.findById(params.userId);

    const payout: PayoutRecord = {
      _id: `po_${Date.now()}`,
      userId: params.userId,
      userEmail: user?.email || '',
      userName: user?.fullName || 'Khách hàng Luvio',
      amount,
      bankName: params.bankName,
      accountNumber: params.accountNumber,
      accountName: params.accountName.toUpperCase(),
      gatewayFee: 0, // Miễn phí cho người dùng
      status: 'PENDING',
      requestedAt: new Date().toISOString(),
    };

    await this.payouts.insertOne(payout);
    return payout;
  }

  async reviewPayout(
    payoutId: string,
    status: PayoutStatus,
    reason?: string,
    actorEmail?: string
  ): Promise<PayoutRecord> {
    const payout = await this.payouts.findById(payoutId);
    if (!payout) {
      throw new NotFoundError('Yêu cầu rút tiền không tồn tại');
    }

    const updates: Partial<PayoutRecord> = {
      status,
      rejectionReason: reason,
      processedAt: new Date().toISOString(),
      transactionRef: status === 'PAID' ? `NAPAS-FAST-${Date.now().toString().slice(-8)}` : undefined,
    };

    const updated = await this.payouts.updateOne(payoutId, updates);

    // If approved and PAID, atomically disburse in PostgreSQL Financial Core
    if (status === 'PAID') {
      const { postgresFinancialCore } = await import('../../database/postgres.ts');
      await postgresFinancialCore.executePayoutDisbursement({
        payoutId: payout._id,
        userId: payout.userId,
        amount: payout.amount,
        gatewayFee: 1100, // Phí dịch vụ cổng Napas 24/7 ghi nhận vào chi phí biến đổi
        bankName: payout.bankName,
        accountNumber: payout.accountNumber,
      });
    }

    return updated!;
  }

  async getPayouts(filter?: { userId?: string; status?: PayoutStatus }): Promise<PayoutRecord[]> {
    let list = await this.payouts.find();
    if (filter?.userId) {
      list = list.filter((p) => p.userId === filter.userId);
    }
    if (filter?.status) {
      list = list.filter((p) => p.status === filter.status);
    }
    return list;
  }
}

export const withdrawalService = new WithdrawalService();
