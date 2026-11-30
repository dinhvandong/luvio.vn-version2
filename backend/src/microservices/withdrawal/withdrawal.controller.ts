import { Request, Response } from 'express';
import { withdrawalService } from './withdrawal.service.ts';
import { identityService } from '../identity/identity.service.ts';

export class WithdrawalController {
  static async requestPayout(req: Request, res: Response) {
    try {
      const { amount, bankName, accountNumber, accountName } = req.body;
      const userId = req.body.userId || identityService.currentActiveUserId;

      const payout = await withdrawalService.requestPayout({
        userId,
        amount,
        bankName,
        accountNumber,
        accountName,
      });

      res.status(201).json({
        success: true,
        message: 'Lệnh rút tiền đã được tạo thành công và đang chuyển sang quy trình đối soát payout.',
        payout,
      });
    } catch (err: any) {
      res.status(err.statusCode || 400).json({ error: err.message });
    }
  }

  static async getPayouts(req: Request, res: Response) {
    try {
      const { userId, status } = req.query;
      const list = await withdrawalService.getPayouts({
        userId: userId as string,
        status: status as any,
      });
      res.json({ success: true, data: list.reverse() });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async reviewPayout(req: Request, res: Response) {
    try {
      const { status, reason, actorEmail } = req.body;
      const updated = await withdrawalService.reviewPayout(
        req.params.id,
        status,
        reason,
        actorEmail || 'admin@luvio.vn'
      );
      res.json({
        success: true,
        payout: updated,
        message: `Đã cập nhật trạng thái lệnh rút tiền #${updated._id} thành ${status}.`,
      });
    } catch (err: any) {
      res.status(err.statusCode || 400).json({ error: err.message });
    }
  }
}
