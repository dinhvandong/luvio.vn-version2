import { MongoCollection } from '../../database/mongodb.ts';
import { INotificationService, NotificationRecord } from './notification.interfaces.ts';
import { NotificationChannel } from '../../core/types.ts';
import { domainEventBus, DOMAIN_EVENTS, IDomainEvent } from '../../core/event-bus.ts';

export class NotificationService implements INotificationService {
  private notifications: MongoCollection<NotificationRecord>;

  constructor() {
    this.notifications = new MongoCollection<NotificationRecord>('notifications');
    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    // When a transaction is created, automatically send a notification
    domainEventBus.subscribe(DOMAIN_EVENTS.TRANSACTION_CREATED, async (event: IDomainEvent<any>) => {
      const tx = event.payload;
      await this.send({
        userId: tx.userId,
        title: `Đơn hàng #${tx.orderId} đã ghi nhận cashback!`,
        message: `Bạn được tích lũy +${tx.cashbackAmount.toLocaleString('vi-VN')}₫ hoàn tiền từ ${tx.merchantName}.`,
        channel: 'IN_APP',
        type: 'ORDER_CASHBACK',
        metadata: { orderId: tx.orderId, amount: tx.cashbackAmount },
      });

      if (tx.referrerId && tx.referralCommission > 0) {
        await this.send({
          userId: tx.referrerId,
          title: `Hoa hồng giới thiệu mới từ bạn bè!`,
          message: `Bạn nhận được +${tx.referralCommission.toLocaleString('vi-VN')}₫ hoa hồng trọn đời từ đơn #${tx.orderId}.`,
          channel: 'IN_APP',
          type: 'REFERRAL_BONUS',
          metadata: { orderId: tx.orderId, amount: tx.referralCommission },
        });
      }
    });

    // When payout status is updated
    domainEventBus.subscribe(DOMAIN_EVENTS.PAYOUT_PROCESSED, async (event: IDomainEvent<any>) => {
      const payout = event.payload;
      await this.send({
        userId: payout.userId,
        title: `Lệnh rút tiền đã được xử lý thành công!`,
        message: `Số tiền ${payout.amount.toLocaleString('vi-VN')}₫ đã được chuyển về tài khoản ngân hàng ${payout.bankName}.`,
        channel: 'PUSH',
        type: 'PAYOUT_STATUS',
        metadata: { payoutId: payout._id, amount: payout.amount },
      });
    });
  }

  async send(params: {
    userId: string;
    title: string;
    message: string;
    channel?: NotificationChannel;
    type?: 'ORDER_CASHBACK' | 'PAYOUT_STATUS' | 'REFERRAL_BONUS' | 'SECURITY_ALERT' | 'SYSTEM';
    metadata?: Record<string, any>;
  }): Promise<NotificationRecord> {
    const record: NotificationRecord = {
      _id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId: params.userId,
      title: params.title,
      message: params.message,
      channel: params.channel || 'IN_APP',
      type: params.type || 'SYSTEM',
      isRead: false,
      metadata: params.metadata,
      createdAt: new Date().toISOString(),
    };

    await this.notifications.insertOne(record);
    return record;
  }

  async getUserNotifications(userId: string): Promise<NotificationRecord[]> {
    const list = await this.notifications.find((n) => n.userId === userId);
    return list.reverse();
  }

  async markAsRead(notificationId: string): Promise<boolean> {
    const updated = await this.notifications.updateOne(notificationId, { isRead: true });
    return Boolean(updated);
  }
}

export const notificationService = new NotificationService();
