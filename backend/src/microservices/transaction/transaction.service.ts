import { MongoCollection } from '../../database/mongodb.ts';
import { ClickRecord, ITransactionService, TransactionRecord } from './transaction.interfaces.ts';
import { TransactionStatus } from '../../core/types.ts';
import { merchantService } from '../merchant/merchant.service.ts';
import { cashbackEngineService } from '../cashback-engine/cashback-engine.service.ts';
import { transactionalOutboxManager } from '../../database/outbox.ts';
import { postgresFinancialCore } from '../../database/postgres.ts';
import { domainEventBus, DOMAIN_EVENTS } from '../../core/event-bus.ts';
import { NotFoundError } from '../../core/errors.ts';

export class TransactionService implements ITransactionService {
  private clicks: MongoCollection<ClickRecord>;
  private transactions: MongoCollection<TransactionRecord>;

  constructor() {
    this.clicks = new MongoCollection<ClickRecord>('click_events');
    this.transactions = new MongoCollection<TransactionRecord>('transactions');
  }

  async createClick(params: {
    userId: string;
    merchantId: string;
    offerId?: string;
    ip: string;
    userAgent: string;
  }): Promise<{ clickId: string; affiliateUrl: string; merchantName: string }> {
    let store = await merchantService.getStoreBySlug(params.merchantId);
    if (!store) {
      const stores = await merchantService.getStores();
      store = stores[0];
    }
    const storeName = store ? store.name : 'Đối tác Luvio';
    const storeSlug = store ? store.slug : 'shopee';

    const clickId = `clk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const affiliateUrl = `https://${storeSlug}.vn/partner-luvio?aff_sub=${clickId}&uid=${params.userId}`;

    await this.clicks.insertOne({
      _id: `clk_ev_${Date.now()}`,
      clickId,
      userId: params.userId,
      merchantId: store ? store._id : params.merchantId,
      merchantName: storeName,
      offerId: params.offerId,
      affiliateUrl,
      ip: params.ip,
      userAgent: params.userAgent,
      createdAt: new Date().toISOString(),
    });

    return { clickId, affiliateUrl, merchantName: storeName };
  }

  async recordPurchase(params: {
    userId: string;
    merchantId: string;
    gmv: number;
    orderId?: string;
    clickId?: string;
    productId?: string;
    productName?: string;
    paymentMethod?: string;
    paymentLabel?: string;
  }): Promise<TransactionRecord> {
    let store = await merchantService.getStoreBySlug(params.merchantId);
    if (!store) {
      const stores = await merchantService.getStores();
      store = stores.find((s) => s._id === params.merchantId) || stores[0];
    }

    const contract = store ? await merchantService.getCashbackContract(store._id) : null;
    const partnerCommissionRate = contract?.partnerGrossRate || store?.partnerCommissionRate || 0.08;
    const customerCashbackRate = contract?.customerCashbackRate || (store ? store.maxCashbackRate / 100 : 0.05);

    // 1. Calculate financials via Cashback Engine
    const calculation = cashbackEngineService.calculate({
      gmv: Number(params.gmv) || 1000000,
      partnerCommissionRate,
      customerCashbackRate,
      referralShareRate: contract?.referralShareRate || 0.10,
      variableExpenses: contract?.variableFeeReserve || 10000,
      maxCashbackCapVND: contract?.maxCashbackCapVND,
      category: store?.category,
    });

    const usersCol = new MongoCollection<any>('users');
    const user = await usersCol.findById(params.userId);
    const referrerId = user?.referredBy || 'usr_referrer';

    const cleanMerchantSlug = (store?.slug || 'shp').replace(/[^a-zA-Z]/g, '').substring(0, 3).toUpperCase();
    const orderId = params.orderId || `ORD-${cleanMerchantSlug}-${Math.floor(10000 + Math.random() * 90000)}`;

    const newTx: TransactionRecord = {
      _id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      orderId,
      clickId: params.clickId || `clk_sim_${Date.now()}`,
      userId: params.userId,
      userEmail: user?.email || 'user@luvio.vn',
      merchantId: store ? store._id : params.merchantId,
      merchantName: store ? store.name : 'Đối tác Luvio',
      merchantLogo: store ? store.logo : '',
      productId: params.productId,
      productName: params.productName,
      gmv: calculation.gmv,
      cashbackRate: calculation.customerCashbackRate,
      cashbackAmount: calculation.cashbackAmount,
      referrerId,
      referralRate: calculation.referralShareRate,
      referralCommission: calculation.referralCommission,
      partnerCommission: calculation.partnerGrossCommission,
      platformNet: calculation.platformNetMargin,
      status: 'PENDING',
      paymentMethod: params.paymentMethod || 'vietqr',
      paymentLabel: params.paymentLabel || 'Thanh toán tức thì (VietQR 24/7)',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Step 1: Write transaction to MongoDB (Business Data Source of Truth)
    await this.transactions.insertOne(newTx);

    // Step 2: Write Transactional Outbox Event in MongoDB
    await transactionalOutboxManager.stageEvent({
      eventType: 'PURCHASE_TRANSACTION_RECORDED',
      aggregateType: 'Transaction',
      aggregateId: orderId,
      payload: newTx,
    });

    // Step 3: Publish to Event Bus
    await domainEventBus.publish(DOMAIN_EVENTS.TRANSACTION_CREATED, newTx);

    return newTx;
  }

  async updateStatus(
    txId: string,
    status: TransactionStatus,
    reason?: string,
    actorEmail?: string
  ): Promise<TransactionRecord> {
    const tx = (await this.transactions.findById(txId)) || (await this.transactions.findOne({ orderId: txId }));
    if (!tx) {
      throw new NotFoundError('Giao dịch không tồn tại');
    }

    const updates: Partial<TransactionRecord> = {
      status,
      rejectionReason: reason,
      updatedAt: new Date().toISOString(),
    };

    if (status === 'CONFIRMED') updates.confirmedAt = new Date().toISOString();
    if (status === 'AVAILABLE') updates.availableAt = new Date().toISOString();

    const updated = await this.transactions.updateOne(tx._id, updates);

    // Step 4: Dispatch Outbox Event for status update into PostgreSQL Financial Core
    if (status === 'AVAILABLE') {
      await transactionalOutboxManager.stageEvent({
        eventType: 'TRANSACTION_CONFIRMED_AVAILABLE',
        aggregateType: 'Transaction',
        aggregateId: tx.orderId,
        payload: { orderId: tx.orderId, userId: tx.userId, amount: tx.cashbackAmount },
      });
    }

    await domainEventBus.publish(DOMAIN_EVENTS.TRANSACTION_STATUS_UPDATED, {
      transaction: updated,
      actorEmail,
    });

    return updated!;
  }

  async getTransactions(filter?: { userId?: string; merchantId?: string; status?: TransactionStatus }): Promise<TransactionRecord[]> {
    let list = await this.transactions.find();
    if (filter?.userId) {
      list = list.filter((t) => t.userId === filter.userId || t.referrerId === filter.userId);
    }
    if (filter?.merchantId) {
      list = list.filter((t) => t.merchantId === filter.merchantId);
    }
    if (filter?.status) {
      list = list.filter((t) => t.status === filter.status);
    }
    return list;
  }

  async getTransactionById(id: string): Promise<TransactionRecord | null> {
    return (await this.transactions.findById(id)) || (await this.transactions.findOne({ orderId: id }));
  }
}

export const transactionService = new TransactionService();
