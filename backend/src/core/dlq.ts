import { MongoCollection } from '../database/mongodb.ts';

/**
 * Dead Letter Queue (DLQ) Manager for Luvio Financial Infrastructure
 * Catches unrecoverable or failed events after max retries (3 retries).
 * Provides an audit trail, prevents financial data loss, and exposes replay capabilities.
 */

export interface DeadLetterItem {
  _id: string;
  eventId: string;
  service: string;
  eventType: string;
  payload: any;
  retryCount: number;
  failureReason: string;
  stackTrace?: string;
  status: 'UNRESOLVED' | 'REPLAYED' | 'DISCARDED';
  traceId?: string;
  failedAt: string;
  replayedAt?: string;
  replayedBy?: string;
  notes?: string;
}

export class DeadLetterQueueManager {
  private static instance: DeadLetterQueueManager;
  private dlqCollection: MongoCollection<DeadLetterItem>;

  private constructor() {
    this.dlqCollection = new MongoCollection<DeadLetterItem>('dead_letter_events');
    this.seedInitialDlq();
  }

  private async seedInitialDlq() {
    try {
      const existing = await this.dlqCollection.find();
      if (existing.length === 0) {
        await this.dlqCollection.insertOne({
          _id: 'dlq_demo_shopee_timeout_01',
          eventId: 'evt_outbox_retry_fail_9941',
          service: 'transaction-service',
          eventType: 'PURCHASE_TRANSACTION_RECORDED',
          payload: {
            orderId: 'ORD-SP-DEMO-9941',
            transactionId: 'tx_demo_fail_9941',
            userId: 'usr_shopper_01',
            merchantId: 'm_shopee',
            merchantName: 'Shopee Mall Official',
            cashbackAmount: 125000,
            partnerCommission: 200000,
            referralCommission: 20000,
            referrerId: 'usr_referrer_01',
          },
          retryCount: 3,
          failureReason: 'Gateway Connection Timeout (Upstream Shopee Webhook 504 Gateway Timeout sau 3 lần retry)',
          stackTrace: 'Error: Connection pool timeout after 15000ms at HttpClient.post (node:net:312)',
          status: 'UNRESOLVED',
          traceId: '00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01',
          failedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
        });
      }
    } catch {
      // Ignored
    }
  }

  static getInstance(): DeadLetterQueueManager {
    if (!DeadLetterQueueManager.instance) {
      DeadLetterQueueManager.instance = new DeadLetterQueueManager();
    }
    return DeadLetterQueueManager.instance;
  }

  /**
   * Enqueue a failed event into the Dead Letter Queue
   */
  async enqueue(item: {
    eventId: string;
    service: string;
    eventType: string;
    payload: any;
    retryCount: number;
    failureReason: string;
    stackTrace?: string;
    traceId?: string;
  }): Promise<DeadLetterItem> {
    const dlqId = `dlq_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const dlqRecord: DeadLetterItem = {
      _id: dlqId,
      eventId: item.eventId,
      service: item.service,
      eventType: item.eventType,
      payload: item.payload,
      retryCount: item.retryCount,
      failureReason: item.failureReason,
      stackTrace: item.stackTrace,
      status: 'UNRESOLVED',
      traceId: item.traceId,
      failedAt: new Date().toISOString(),
    };

    await this.dlqCollection.insertOne(dlqRecord);
    console.error(`[DLQ ALERT] Event #${item.eventId} (${item.eventType}) was moved to Dead Letter Queue: ${item.failureReason}`);
    return dlqRecord;
  }

  /**
   * Retrieve all items in the DLQ with optional status filter
   */
  async listItems(status?: 'UNRESOLVED' | 'REPLAYED' | 'DISCARDED'): Promise<DeadLetterItem[]> {
    if (status) {
      return this.dlqCollection.find((item) => item.status === status);
    }
    return this.dlqCollection.find();
  }

  /**
   * Get DLQ statistics
   */
  async getStats() {
    const all = await this.dlqCollection.find();
    return {
      total: all.length,
      unresolved: all.filter((i) => i.status === 'UNRESOLVED').length,
      replayed: all.filter((i) => i.status === 'REPLAYED').length,
      discarded: all.filter((i) => i.status === 'DISCARDED').length,
    };
  }

  /**
   * Manual Replay: Trigger re-execution of a failed event
   */
  async replayItem(id: string, operator = 'admin'): Promise<{ success: boolean; message: string }> {
    const item = await this.dlqCollection.findOne({ _id: id });
    if (!item) {
      throw new Error(`Bản ghi DLQ với ID ${id} không tồn tại.`);
    }

    if (item.status === 'REPLAYED') {
      return { success: true, message: `Bản ghi ${id} đã được re-play trước đó.` };
    }

    try {
      // Re-dispatch into the Financial Core or respective service
      if (item.eventType === 'PURCHASE_TRANSACTION_RECORDED') {
        const { postgresFinancialCore } = await import('../database/postgres.ts');
        await postgresFinancialCore.recordCashbackAccrual({
          eventId: `replay_${item.eventId}_${Date.now()}`,
          transactionId: item.payload.orderId || item.payload.transactionId,
          userId: item.payload.userId,
          merchantId: item.payload.merchantId,
          merchantName: item.payload.merchantName,
          amount: item.payload.cashbackAmount,
          partnerGrossCommission: item.payload.partnerCommission,
          referralCommission: item.payload.referralCommission || 0,
          variableFeeReserve: 10000,
          referrerId: item.payload.referrerId,
        });
      }

      await this.dlqCollection.updateOne(id, {
        status: 'REPLAYED',
        replayedAt: new Date().toISOString(),
        replayedBy: operator,
        notes: `Replayed successfully by ${operator}`,
      });

      return {
        success: true,
        message: `Đã re-play thành công sự kiện #${item.eventId} (${item.eventType}) vào hệ thống tài chính!`,
      };
    } catch (err: any) {
      await this.dlqCollection.updateOne(id, {
        notes: `Replay failed at ${new Date().toISOString()}: ${err.message}`,
      });
      throw new Error(`Replay thất bại: ${err.message}`);
    }
  }

  /**
   * Discard an item with reason
   */
  async discardItem(id: string, reason: string, operator = 'admin'): Promise<void> {
    await this.dlqCollection.updateOne(id, {
      status: 'DISCARDED',
      replayedBy: operator,
      notes: `Discarded: ${reason}`,
    });
  }
}

export const dlqManager = DeadLetterQueueManager.getInstance();
