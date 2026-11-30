import { Request, Response } from 'express';
import { settlementService } from './settlement.service.ts';

export class SettlementController {
  static async getThreeWayRecon(_req: Request, res: Response) {
    try {
      const data = await settlementService.getThreeWayReconciliation();
      res.json({ success: true, data });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async runBatchSettlement(req: Request, res: Response) {
    try {
      const period = req.body.period || `Kỳ ${new Date().getMonth() + 1}/${new Date().getFullYear()}`;
      const data = await settlementService.runBatchSettlement(period);
      res.json({ success: true, data, message: `Hoàn tất đối soát chu kỳ ${period} thành công!` });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
}
