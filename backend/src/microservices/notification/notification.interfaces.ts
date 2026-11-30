import { NotificationChannel } from '../../core/types.ts';

export interface NotificationRecord {
  _id: string;
  userId: string;
  title: string;
  message: string;
  channel: NotificationChannel;
  type: 'ORDER_CASHBACK' | 'PAYOUT_STATUS' | 'REFERRAL_BONUS' | 'SECURITY_ALERT' | 'SYSTEM';
  isRead: boolean;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface INotificationService {
  send(params: {
    userId: string;
    title: string;
    message: string;
    channel?: NotificationChannel;
    type?: 'ORDER_CASHBACK' | 'PAYOUT_STATUS' | 'REFERRAL_BONUS' | 'SECURITY_ALERT' | 'SYSTEM';
    metadata?: Record<string, any>;
  }): Promise<NotificationRecord>;

  getUserNotifications(userId: string): Promise<NotificationRecord[]>;
  markAsRead(notificationId: string): Promise<boolean>;
}
