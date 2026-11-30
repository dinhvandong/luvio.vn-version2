import { Request, Response } from 'express';
import { fraudService } from './fraud.service.ts';

export class FraudController {
  static async evaluate(req: Request, res: Response) {
    try {
      const evaluation = await fraudService.evaluateTransaction(req.body);
      res.json({ success: true, ...evaluation });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async getLogs(_req: Request, res: Response) {
    try {
      const logs = await fraudService.getFlaggedLogs();
      res.json({ success: true, data: logs.reverse() });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
}
