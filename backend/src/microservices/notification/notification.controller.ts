import { Request, Response } from 'express';
import { notificationService } from './notification.service.ts';
import { identityService } from '../identity/identity.service.ts';

export class NotificationController {
  static async getNotifications(req: Request, res: Response) {
    try {
      const userId = (req.query.userId as string) || identityService.currentActiveUserId;
      const list = await notificationService.getUserNotifications(userId);
      res.json({ success: true, data: list });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async sendNotification(req: Request, res: Response) {
    try {
      const { userId, title, message, channel, type, metadata } = req.body;
      const targetUserId = userId || identityService.currentActiveUserId;
      const record = await notificationService.send({
        userId: targetUserId,
        title,
        message,
        channel,
        type,
        metadata,
      });
      res.status(201).json({ success: true, data: record });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async markAsRead(req: Request, res: Response) {
    try {
      const success = await notificationService.markAsRead(req.params.id);
      res.json({ success });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }
}
