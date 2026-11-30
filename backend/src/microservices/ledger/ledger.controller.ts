import { Request, Response } from 'express';
import { ledgerService } from './ledger.service.ts';
import { transactionalOutboxManager } from '../../database/outbox.ts';
import { identityService } from '../identity/identity.service.ts';

export class LedgerController {
  static async getJournals(req: Request, res: Response) {
    try {
      const { userId } = req.query;
      const targetUserId = userId === 'me' ? identityService.currentActiveUserId : (userId as string);
      const entries = await ledgerService.getEntries(targetUserId);
      const txs = await ledgerService.getTransactions();

      res.json({
        success: true,
        data: entries,
        transactions: txs,
        total: entries.length,
        engine: 'PostgreSQL Financial Core (Double-Entry Debit/Credit Ledger)',
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async getObligations(req: Request, res: Response) {
    try {
      const { userId } = req.query;
      const targetUserId = userId === 'me' ? identityService.currentActiveUserId : (userId as string);
      const obligations = await ledgerService.getObligations(targetUserId);
      res.json({
        success: true,
        data: obligations,
        description: 'Bảng cashback_obligations trong PostgreSQL (Financial Source of Truth)',
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async getChartOfAccounts(_req: Request, res: Response) {
    try {
      const accounts = await ledgerService.getChartOfAccounts();
      res.json({
        success: true,
        data: accounts,
        description: 'Bảng hệ thống tài khoản kế toán chuẩn Luvio (Tài sản, Nợ phải trả, Vốn chủ, Doanh thu, Chi phí)',
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async verifyIntegrity(_req: Request, res: Response) {
    try {
      const auditResult = await ledgerService.verifyIntegrity();
      res.json({
        success: true,
        ...auditResult,
        auditEngine: 'PostgreSQL Double-Entry Debit/Credit Invariance & SHA-256 Audit',
        status: auditResult.isValid ? 'VERIFIED_BALANCED' : 'IMBALANCE_DETECTED',
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async getOutboxEvents(_req: Request, res: Response) {
    try {
      const events = await transactionalOutboxManager.getOutboxEvents();
      res.json({
        success: true,
        data: events.reverse(),
        description: 'Bảng outbox_events trong MongoDB (Transactional Outbox Pattern)',
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
}
