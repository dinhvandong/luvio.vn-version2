import { Request, Response } from 'express';
import { cashbackEngineService } from './cashback-engine.service.ts';

export class CashbackEngineController {
  static async calculate(req: Request, res: Response) {
    try {
      const {
        gmv = 2000000,
        partnerCommissionRate = 0.08,
        customerCashbackRate = 0.05,
        deductions = 0,
        referralShareRate = 0.10,
        variableExpenses = 10000,
        subsidyFunding = 0,
        maxCashbackCapVND,
        category,
      } = req.body;

      const result = cashbackEngineService.calculate({
        gmv: Number(gmv),
        partnerCommissionRate: Number(partnerCommissionRate),
        customerCashbackRate: Number(customerCashbackRate),
        deductions: Number(deductions),
        referralShareRate: Number(referralShareRate),
        variableExpenses: Number(variableExpenses),
        subsidyFunding: Number(subsidyFunding),
        maxCashbackCapVND: maxCashbackCapVND ? Number(maxCashbackCapVND) : undefined,
        category,
      });

      const safety = cashbackEngineService.validateMarginSafety(result);

      res.json({
        success: true,
        data: result,
        safety,
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async getPresets(_req: Request, res: Response) {
    try {
      const presets = [
        {
          id: 'std_order',
          name: '1. Đơn Hàng Tiêu Chuẩn (Mục 5)',
          description: 'Đơn hàng 2.000.000đ, đối tác trả 8% GMV, cashback 5% GMV, hoa hồng người giới thiệu 10% hoa hồng ròng.',
          params: {
            gmv: 2000000,
            partnerCommissionRate: 0.08,
            customerCashbackRate: 0.05,
            deductions: 0,
            referralShareRate: 0.10,
            variableExpenses: 10000,
            subsidyFunding: 0,
          },
        },
        {
          id: 'deficit_risk',
          name: '2. Cảnh Báo Thâm Hụt Biên Lợi Nhuận',
          description: 'Hoa hồng đối tác chỉ 4% nhưng cashback 5% + chi phí biến đổi 10.000đ -> Lợi nhuận nền tảng âm!',
          params: {
            gmv: 1500000,
            partnerCommissionRate: 0.04,
            customerCashbackRate: 0.05,
            deductions: 5000,
            referralShareRate: 0.10,
            variableExpenses: 10000,
            subsidyFunding: 0,
          },
        },
        {
          id: 'brand_subsidy',
          name: '3. Chiến Dịch Trợ Giá Thương Hiệu (+F)',
          description: 'Nhãn hàng tài trợ thêm 50.000đ/đơn để đẩy mạnh doanh số mà không ảnh hưởng biên lợi nhuận sàn.',
          params: {
            gmv: 3000000,
            partnerCommissionRate: 0.09,
            customerCashbackRate: 0.08,
            deductions: 0,
            referralShareRate: 0.10,
            variableExpenses: 12000,
            subsidyFunding: 50000,
          },
        },
      ];
      res.json({ success: true, data: presets });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
}
