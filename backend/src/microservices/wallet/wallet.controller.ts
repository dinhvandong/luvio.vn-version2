import { Request, Response } from 'express';
import { walletService } from './wallet.service.ts';
import { identityService } from '../identity/identity.service.ts';

export class WalletController {
  static async getBalances(req: Request, res: Response) {
    try {
      const userId = (req.query.userId as string) || identityService.currentActiveUserId;
      const balances = await walletService.getBalances(userId);
      res.json({ success: true, balances, data: balances });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async freezeWallet(req: Request, res: Response) {
    try {
      const { userId, reason } = req.body;
      await walletService.freezeWallet(userId, reason || 'Phát hiện rủi ro bất thường');
      res.json({ success: true, message: `Đã tạm khóa ví người dùng ${userId}` });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async unfreezeWallet(req: Request, res: Response) {
    try {
      const { userId } = req.body;
      await walletService.unfreezeWallet(userId);
      res.json({ success: true, message: `Đã mở khóa ví người dùng ${userId}` });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }
}
