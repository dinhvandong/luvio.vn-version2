import { Request, Response } from 'express';
import { userService } from './user.service.ts';
import { identityService } from '../identity/identity.service.ts';

export class UserController {
  static async getProfile(req: Request, res: Response) {
    try {
      const userId = (req.query.userId as string) || identityService.currentActiveUserId;
      const profile = await userService.getProfile(userId);
      res.json({ success: true, data: profile });
    } catch (err: any) {
      res.status(err.statusCode || 400).json({ error: err.message });
    }
  }

  static async updateProfile(req: Request, res: Response) {
    try {
      const userId = (req.body.userId as string) || identityService.currentActiveUserId;
      const profile = await userService.updateProfile(userId, req.body);
      res.json({ success: true, data: profile, message: 'Cập nhật thông tin thành công!' });
    } catch (err: any) {
      res.status(err.statusCode || 400).json({ error: err.message });
    }
  }

  static async submitKYC(req: Request, res: Response) {
    try {
      const userId = (req.body.userId as string) || identityService.currentActiveUserId;
      const { idNumber, idType, fullName } = req.body;
      const profile = await userService.submitKYC(userId, { idNumber, idType: idType || 'CCCD', fullName });
      res.json({
        success: true,
        data: profile,
        message: 'Xác thực eKYC thành công! Hạn mức giao dịch và rút tiền đã được nâng cấp.',
      });
    } catch (err: any) {
      res.status(err.statusCode || 400).json({ error: err.message });
    }
  }

  static async addBankAccount(req: Request, res: Response) {
    try {
      const userId = (req.body.userId as string) || identityService.currentActiveUserId;
      const { bankCode, bankName, accountNumber, accountName, isDefault } = req.body;
      const profile = await userService.addBankAccount(userId, {
        bankCode,
        bankName,
        accountNumber,
        accountName,
        isDefault,
      });
      res.json({ success: true, data: profile, message: 'Liên kết tài khoản ngân hàng thành công!' });
    } catch (err: any) {
      res.status(err.statusCode || 400).json({ error: err.message });
    }
  }

  static async removeBankAccount(req: Request, res: Response) {
    try {
      const userId = identityService.currentActiveUserId;
      const { accountNumber } = req.params;
      const profile = await userService.removeBankAccount(userId, accountNumber);
      res.json({ success: true, data: profile, message: 'Đã hủy liên kết tài khoản ngân hàng.' });
    } catch (err: any) {
      res.status(err.statusCode || 400).json({ error: err.message });
    }
  }

  static async setDefaultBankAccount(req: Request, res: Response) {
    try {
      const userId = identityService.currentActiveUserId;
      const { accountNumber } = req.params;
      const profile = await userService.setDefaultBankAccount(userId, accountNumber);
      res.json({ success: true, data: profile, message: 'Đã đặt làm tài khoản rút tiền mặc định.' });
    } catch (err: any) {
      res.status(err.statusCode || 400).json({ error: err.message });
    }
  }
}
