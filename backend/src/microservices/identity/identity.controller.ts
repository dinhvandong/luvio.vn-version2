import { Request, Response } from 'express';
import { identityService } from './identity.service.ts';
import { walletService } from '../wallet/wallet.service.ts';

export class IdentityController {
  static async login(req: Request, res: Response) {
    try {
      const { email, role } = req.body;
      const result = await identityService.login(email, role);
      const balances = await walletService.getBalances(result.user._id);

      res.json({
        success: true,
        user: result.user,
        token: result.token,
        expiresIn: result.expiresIn,
        balances,
      });
    } catch (err: any) {
      res.status(err.statusCode || 400).json({ error: err.message });
    }
  }

  static async register(req: Request, res: Response) {
    try {
      const { fullName, email, phone, role, referralCode, merchantId } = req.body;
      const result = await identityService.register({
        fullName,
        email,
        phone,
        role,
        referralCode,
        merchantId,
      });
      const balances = await walletService.getBalances(result.user._id);

      res.status(201).json({
        success: true,
        user: result.user,
        token: result.token,
        balances,
        message: 'Đăng ký tài khoản thành công trên Luvio Microservices!',
      });
    } catch (err: any) {
      res.status(err.statusCode || 400).json({ error: err.message });
    }
  }

  static async getTestAccounts(_req: Request, res: Response) {
    try {
      const accounts = await identityService.getTestAccounts();
      res.json({ success: true, data: accounts });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async switchRole(req: Request, res: Response) {
    try {
      const { role } = req.body;
      const user = await identityService.switchRole(role);
      const balances = await walletService.getBalances(user._id);

      res.json({
        success: true,
        activeUser: user,
        data: user,
        balances,
        message: `Đã chuyển đổi sang vai trò ${user.role} thành công.`,
      });
    } catch (err: any) {
      res.status(err.statusCode || 400).json({ error: err.message });
    }
  }

  static async getMe(_req: Request, res: Response) {
    try {
      const user = await (await import('./identity.service.ts')).identityService.login(undefined, undefined);
      const balances = await walletService.getBalances(user.user._id);

      res.json({
        success: true,
        user: user.user,
        data: user.user,
        balances,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async logout(req: Request, res: Response) {
    try {
      const user = (req as any).user;
      if (user) {
        await identityService.logout(user.jti, user.exp, user.sessionId);
      }
      res.json({
        success: true,
        message: 'Đăng xuất thành công. Token đã được đưa vào blacklist và vô hiệu hóa tức thì.',
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async revokeAll(req: Request, res: Response) {
    try {
      const user = (req as any).user;
      const targetUserId = req.body?.userId || user?.userId;
      if (!targetUserId) {
        return res.status(400).json({ error: 'Yêu cầu userId để thu hồi toàn bộ phiên.' });
      }

      await identityService.revokeAllSessions(targetUserId);
      res.json({
        success: true,
        message: `Đã thu hồi toàn bộ phiên đăng nhập của người dùng ${targetUserId} trên tất cả thiết bị.`,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async getSessions(req: Request, res: Response) {
    try {
      const user = (req as any).user;
      const targetUserId = (req.query?.userId as string) || user?.userId;
      const { tokenRevocationService } = await import('../../core/token-revocation.ts');
      const metrics = tokenRevocationService.getMetrics();

      if (!targetUserId || targetUserId === 'all') {
        const allSessions = await tokenRevocationService.getAllSessions();
        return res.json({
          success: true,
          metrics,
          data: allSessions,
        });
      }

      const sessions = await identityService.getSessions(targetUserId);
      res.json({
        success: true,
        metrics,
        data: sessions,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
}
