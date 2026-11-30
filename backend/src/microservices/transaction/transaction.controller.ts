import { Request, Response } from 'express';
import { transactionService } from './transaction.service.ts';
import { identityService } from '../identity/identity.service.ts';

export class TransactionController {
  static async createClick(req: Request, res: Response) {
    try {
      const { merchantId, offerId } = req.body;
      const userId = req.body.userId || identityService.currentActiveUserId;
      const result = await transactionService.createClick({
        userId,
        merchantId,
        offerId,
        ip: req.ip || '127.0.0.1',
        userAgent: req.headers['user-agent'] || 'LuvioApp',
      });
      res.json({ success: true, ...result });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async simulatePurchase(req: Request, res: Response) {
    try {
      const { merchantId, gmv, orderId, clickId, productId, productName, paymentMethod, paymentLabel } = req.body;
      const userId = req.body.userId || identityService.currentActiveUserId;

      const tx = await transactionService.recordPurchase({
        userId,
        merchantId,
        gmv,
        orderId,
        clickId,
        productId,
        productName,
        paymentMethod,
        paymentLabel,
      });

      res.status(201).json({
        success: true,
        message: `Đơn hàng #${tx.orderId} đã ghi nhận thành công từ đối tác ${tx.merchantName}!`,
        transaction: tx,
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async getTransactions(req: Request, res: Response) {
    try {
      const { userId, merchantId, status } = req.query;
      const list = await transactionService.getTransactions({
        userId: userId as string,
        merchantId: merchantId as string,
        status: status as any,
      });
      res.json({ success: true, data: list.reverse() });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async updateStatus(req: Request, res: Response) {
    try {
      const { status, reason, actorEmail } = req.body;
      const updated = await transactionService.updateStatus(
        req.params.id,
        status,
        reason,
        actorEmail || 'admin@luvio.vn'
      );
      res.json({
        success: true,
        transaction: updated,
        message: `Đã cập nhật trạng thái đơn #${updated.orderId} thành ${status}.`,
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }
}
