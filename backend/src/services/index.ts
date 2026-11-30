import {
  MerchantRepository,
  CategoryRepository,
  OfferRepository,
  UserRepository,
  ClickEventRepository,
  TransactionRepository,
  LedgerRepository,
  PayoutRepository,
  AuditLogRepository,
  repositories,
} from '../repositories/index.ts';
import {
  MerchantEntity,
  CategoryEntity,
  OfferEntity,
  UserEntity,
  ClickEventEntity,
  TransactionEntity,
  LedgerEntryEntity,
  PayoutRequestEntity,
  TransactionStatus,
  PayoutStatus,
} from '../models/index.ts';
import { StandardCashbackCalculationStrategy } from './cashback-calculation.strategy.ts';
import { ICashbackCalculationStrategy } from '../core/interfaces.ts';

export class MerchantService {
  constructor(
    private merchantRepo: MerchantRepository,
    private categoryRepo: CategoryRepository,
    private offerRepo: OfferRepository
  ) {}

  async getMerchants(filter?: { category?: string; search?: string; popular?: boolean }): Promise<MerchantEntity[]> {
    let list = await this.merchantRepo.find();

    if (filter?.category && filter.category !== 'all') {
      const cat = filter.category.toLowerCase();
      list = list.filter((m) => m.category.toLowerCase() === cat);
    }
    if (filter?.popular) {
      list = list.filter((m) => m.popular);
    }
    if (filter?.search) {
      const term = filter.search.toLowerCase();
      list = list.filter(
        (m) =>
          m.name.toLowerCase().includes(term) ||
          m.category.toLowerCase().includes(term) ||
          m.description.toLowerCase().includes(term)
      );
    }
    return list;
  }

  async getMerchantBySlug(slug: string): Promise<{ merchant: MerchantEntity; offers: OfferEntity[] } | null> {
    const merchant = await this.merchantRepo.findBySlug(slug);
    if (!merchant) return null;
    const offers = await this.offerRepo.findByMerchantId(merchant._id);
    return { merchant, offers };
  }

  async getCategories(): Promise<CategoryEntity[]> {
    return this.categoryRepo.find();
  }

  async getOffers(category?: string, popular?: boolean): Promise<OfferEntity[]> {
    let offers = await this.offerRepo.find();
    if (category && category !== 'all') {
      offers = offers.filter((o) => o.category.toLowerCase() === category.toLowerCase());
    }
    if (popular) {
      offers = offers.filter((o) => o.popular);
    }
    return offers;
  }
}

export class TrackingService {
  constructor(
    private clickRepo: ClickEventRepository,
    private merchantRepo: MerchantRepository
  ) {}

  async createClick(params: {
    userId: string;
    merchantId: string;
    offerId?: string;
    ip: string;
    userAgent: string;
  }): Promise<{ clickId: string; trackingUrl: string; merchant: MerchantEntity }> {
    let merchant = await this.merchantRepo.findById(params.merchantId);
    if (!merchant) {
      merchant = await this.merchantRepo.findBySlug(params.merchantId.replace(/^m_/, ''));
    }
    if (!merchant) {
      const all = await this.merchantRepo.find();
      merchant = all[0];
    }
    if (!merchant) {
      throw new Error('Đối tác không tồn tại');
    }

    const clickId = `clk_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const trackingUrl = `https://${merchant.slug}.vn/luvio-partner?aff_sub=${clickId}&uid=${params.userId}`;

    await this.clickRepo.create({
      _id: `clk_ev_${Date.now()}`,
      clickId,
      userId: params.userId,
      merchantId: merchant._id,
      merchantName: merchant.name,
      offerId: params.offerId,
      affiliateUrl: trackingUrl,
      ip: params.ip,
      userAgent: params.userAgent,
    });

    return { clickId, trackingUrl, merchant };
  }
}

export class CashbackService {
  constructor(
    private txRepo: TransactionRepository,
    private merchantRepo: MerchantRepository,
    private userRepo: UserRepository,
    private ledgerRepo: LedgerRepository,
    private calculationStrategy: ICashbackCalculationStrategy
  ) {}

  async recordOrderTransaction(params: {
    userId: string;
    merchantId: string;
    gmv: number;
    orderId?: string;
    clickId?: string;
    paymentMethod?: string;
    paymentLabel?: string;
  }): Promise<TransactionEntity> {
    let merchant = await this.merchantRepo.findById(params.merchantId);
    if (!merchant) {
      const cleanSlug = params.merchantId.replace(/^m_/, '');
      merchant = await this.merchantRepo.findBySlug(cleanSlug);
    }
    if (!merchant) {
      const all = await this.merchantRepo.find();
      const cleanTerm = params.merchantId.toLowerCase().replace(/[^a-z0-9]/g, '');
      merchant =
        all.find(
          (m) =>
            m.slug.toLowerCase().includes(cleanTerm) ||
            cleanTerm.includes(m.slug.toLowerCase()) ||
            m.name.toLowerCase().includes(cleanTerm)
        ) || all[0];
    }
    if (!merchant) throw new Error('Không tìm thấy thương hiệu đối tác');

    const user = await this.userRepo.findById(params.userId);

    // Calculate financials using Open-Closed Strategy
    const calculated = this.calculationStrategy.calculate({
      gmv: Number(params.gmv) || 1500000,
      merchantCashbackRate: merchant.maxCashbackRate,
      partnerCommissionRate: merchant.partnerCommissionRate,
      referralShareRate: 0.10,
    });

    const orderId =
      params.orderId ||
      `ORD-${merchant.slug.substring(0, 3).toUpperCase()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const referrerId = user?.referredBy || 'usr_referrer';
    const idempotencyKey = `idemp_${orderId}_${Date.now()}`;

    const newTx: TransactionEntity = {
      _id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      orderId,
      clickId: params.clickId || `clk_sim_${Date.now()}`,
      userId: params.userId,
      userEmail: user?.email || 'shopper@luvio.vn',
      merchantId: merchant._id,
      merchantName: merchant.name,
      merchantLogo: merchant.logo,
      gmv: calculated.gmv,
      cashbackRate: calculated.cashbackRate,
      cashbackAmount: calculated.cashbackAmount,
      referrerId, // Attributed direct lifetime referrer
      referralRate: 0.10,
      referralCommission: calculated.referralCommission,
      partnerCommission: calculated.partnerGrossCommission,
      platformNet: calculated.platformNetMargin,
      status: 'PENDING',
      paymentMethod: params.paymentMethod || 'instant',
      paymentLabel: params.paymentLabel || 'Thanh toán luôn (VietQR 24/7)',
    };

    await this.txRepo.create(newTx);

    // Bút toán 1: Ghi nhận nghĩa vụ hoàn tiền khách hàng (PENDING - Chưa cho rút)
    await this.ledgerRepo.create({
      _id: `led_cb_${Date.now()}`,
      userId: params.userId,
      type: 'CASHBACK_PENDING',
      amount: calculated.cashbackAmount,
      balanceAfter: calculated.cashbackAmount,
      referenceId: orderId,
      description: `[Bước 2 - Tạm tính] Ghi nhận hoàn tiền dự kiến #${orderId} tại ${merchant.name}`,
    });

    // Bút toán 2: Ghi nhận hoa hồng người giới thiệu trọn đời (PENDING - 10% hoa hồng ròng)
    if (referrerId && calculated.referralCommission > 0) {
      await this.ledgerRepo.create({
        _id: `led_ref_${Date.now()}`,
        userId: referrerId,
        type: 'REFERRAL_BONUS',
        amount: calculated.referralCommission,
        balanceAfter: calculated.referralCommission,
        referenceId: orderId,
        description: `[Lifetime Referral] Hoa hồng 10% hoa hồng ròng từ bạn bè #${orderId}`,
      });
    }

    return newTx;
  }

  async calculateBalances(userId: string) {
    const user = await this.userRepo.findById(userId);
    const userTxs = await this.txRepo.find((t) => t.userId === userId);

    let pendingCashback = 0;
    let confirmedCashback = 0;
    let availableCashback = 0;

    for (const tx of userTxs) {
      if (tx.status === 'PENDING') pendingCashback += tx.cashbackAmount;
      else if (tx.status === 'CONFIRMED') confirmedCashback += tx.cashbackAmount;
      else if (tx.status === 'AVAILABLE') availableCashback += tx.cashbackAmount;
    }

    // Referral earnings
    const refTxs = await this.txRepo.find({ referrerId: userId });
    let referralPending = 0;
    let referralAvailable = 0;
    for (const rtx of refTxs) {
      if (rtx.status === 'PENDING') referralPending += rtx.referralCommission || 0;
      else if (rtx.status === 'CONFIRMED' || rtx.status === 'AVAILABLE' || rtx.status === 'PAID') {
        referralAvailable += rtx.referralCommission || 0;
      }
    }

    const payouts = await repositories.payout.find({ userId, status: 'PAID' });
    const totalWithdrawn = payouts.reduce((sum, p) => sum + p.amount, 0);

    const netAvailable = Math.max(
      0,
      availableCashback + (user?.role === 'referrer' ? referralAvailable : 0) - totalWithdrawn
    );

    return {
      pendingCashback,
      confirmedCashback,
      availableCashback: netAvailable,
      totalEarnings: availableCashback + confirmedCashback + (user?.role === 'referrer' ? referralAvailable : 0),
      referralCount: user?.role === 'referrer' ? 54 : 3,
      referralPending,
      referralAvailable,
    };
  }
}

export class PayoutService {
  constructor(
    private payoutRepo: PayoutRepository,
    private userRepo: UserRepository,
    private cashbackService: CashbackService,
    private ledgerRepo: LedgerRepository
  ) {}

  async requestPayout(params: {
    userId: string;
    amount: number;
    bankName: string;
    accountNumber: string;
    accountName: string;
  }): Promise<PayoutRequestEntity> {
    const numAmount = Number(params.amount);
    if (!numAmount || numAmount < 50000) {
      throw new Error('Ngưỡng rút tối thiểu là 50.000 VNĐ');
    }

    const balances = await this.cashbackService.calculateBalances(params.userId);
    if (balances.availableCashback < numAmount) {
      throw new Error('Số dư khả dụng trong ví không đủ');
    }

    const user = await this.userRepo.findById(params.userId);

    const payout: PayoutRequestEntity = {
      _id: `po_${Date.now()}`,
      userId: params.userId,
      userEmail: user?.email || '',
      userName: user?.fullName || 'Khách hàng Luvio',
      amount: numAmount,
      bankName: params.bankName,
      accountNumber: params.accountNumber,
      accountName: params.accountName,
      status: 'PENDING',
      requestedAt: new Date().toISOString(),
    };

    await this.payoutRepo.create(payout);

    // Ledger record
    await this.ledgerRepo.create({
      _id: `led_${Date.now()}`,
      userId: params.userId,
      type: 'PAYOUT_REQUEST',
      amount: -numAmount,
      balanceAfter: balances.availableCashback - numAmount,
      referenceId: payout._id,
      description: `Yêu cầu rút tiền về ${params.bankName} - ${params.accountNumber}`,
    });

    return payout;
  }
}

export class ReconciliationService {
  constructor(
    private txRepo: TransactionRepository,
    private payoutRepo: PayoutRepository,
    private userRepo: UserRepository,
    private auditLogRepo: AuditLogRepository,
    private ledgerRepo: LedgerRepository
  ) {}

  async updateTransactionStatus(
    txId: string,
    status: TransactionStatus,
    reason: string,
    actorEmail: string
  ): Promise<TransactionEntity | null> {
    const tx = await this.txRepo.findById(txId);
    if (!tx) throw new Error('Không tìm thấy giao dịch');

    const updates: Partial<TransactionEntity> = {
      status,
      rejectionReason: reason || undefined,
    };

    if (status === 'CONFIRMED') updates.confirmedAt = new Date().toISOString();
    if (status === 'AVAILABLE') updates.availableAt = new Date().toISOString();

    const updated = await this.txRepo.update(tx._id, updates);

    // Section 7 Bước 5: Chuyển khả dụng
    if (status === 'AVAILABLE') {
      await this.ledgerRepo.create({
        _id: `led_avail_${Date.now()}`,
        userId: tx.userId,
        type: 'CASHBACK_AVAILABLE',
        amount: tx.cashbackAmount,
        balanceAfter: tx.cashbackAmount,
        referenceId: tx.orderId,
        description: `[Bước 5 - Khả dụng] Hoàn tiền #${tx.orderId} đã đủ điều kiện rút về ngân hàng`,
      });
    }

    // Section 7 Bước 7 & Section 9: Nếu đơn hàng bị hủy/hoàn, tạo bút toán đảo liên kết giao dịch gốc cho cả người mua và người giới thiệu
    if (status === 'REVERSED') {
      // Đảo cashback người mua
      await this.ledgerRepo.create({
        _id: `led_rev_cb_${Date.now()}`,
        userId: tx.userId,
        type: 'ADJUSTMENT_REVERSAL',
        amount: -tx.cashbackAmount,
        balanceAfter: 0,
        referenceId: tx.orderId,
        description: `[Bước 7 - Bút toán đảo] Hủy hoàn tiền đơn hàng #${tx.orderId} do hủy/đổi trả (${reason || 'Đối tác báo hoàn trả'})`,
      });

      // Đảo hoa hồng người giới thiệu
      if (tx.referrerId && tx.referralCommission) {
        await this.ledgerRepo.create({
          _id: `led_rev_ref_${Date.now()}`,
          userId: tx.referrerId,
          type: 'ADJUSTMENT_REVERSAL',
          amount: -tx.referralCommission,
          balanceAfter: 0,
          referenceId: tx.orderId,
          description: `[Bước 7 - Bút toán đảo] Hủy hoa hồng giới thiệu đơn #${tx.orderId} do đơn hàng phát sinh hoàn/hủy`,
        });
      }
    }

    // Audit log
    await this.auditLogRepo.create({
      _id: `aud_${Date.now()}`,
      action: `RECONCILIATION_TX_${status}`,
      actor: actorEmail,
      targetId: tx.orderId,
      details: `Chuyển trạng thái từ ${tx.status} sang ${status}. Lý do: ${reason || 'N/A'}`,
      ip: '127.0.0.1',
    });

    return updated;
  }

  async getAdminDashboardMetrics() {
    const allTxs = await this.txRepo.find();
    const allUsers = await this.userRepo.find();
    const allPayouts = await this.payoutRepo.find();
    const auditLogs = await this.auditLogRepo.find();

    let totalGmv = 0;
    let totalCashback = 0;
    let totalReferralPaid = 0;
    let totalPlatformNet = 0;

    for (const t of allTxs) {
      totalGmv += t.gmv;
      if (t.status !== 'REJECTED' && t.status !== 'REVERSED') {
        totalCashback += t.cashbackAmount;
        totalReferralPaid += t.referralCommission || 0;
        totalPlatformNet += t.platformNet;
      }
    }

    return {
      metrics: {
        totalGmv,
        totalCashback,
        totalReferralPaid,
        totalPlatformNet,
        totalOrders: allTxs.length,
        totalUsers: allUsers.length,
        pendingPayoutsCount: allPayouts.filter((p) => p.status === 'PENDING').length,
      },
      recentTransactions: allTxs.slice(-15).reverse(),
      recentPayouts: allPayouts.slice(-15).reverse(),
      auditLogs: auditLogs.slice(-15).reverse(),
    };
  }
}

// Dependency Injection Factory / Registry
export const calculationStrategy = new StandardCashbackCalculationStrategy();

export const services = {
  merchant: new MerchantService(repositories.merchant, repositories.category, repositories.offer),
  tracking: new TrackingService(repositories.clickEvent, repositories.merchant),
  cashback: new CashbackService(
    repositories.transaction,
    repositories.merchant,
    repositories.user,
    repositories.ledger,
    calculationStrategy
  ),
  payout: new PayoutService(
    repositories.payout,
    repositories.user,
    new CashbackService(
      repositories.transaction,
      repositories.merchant,
      repositories.user,
      repositories.ledger,
      calculationStrategy
    ),
    repositories.ledger
  ),
  reconciliation: new ReconciliationService(
    repositories.transaction,
    repositories.payout,
    repositories.user,
    repositories.auditLog,
    repositories.ledger
  ),
};
