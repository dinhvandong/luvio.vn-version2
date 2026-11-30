import { CashbackCalculationParams, CashbackCalculationResult, ICashbackStrategy } from './cashback-engine.interfaces.ts';
import { StandardTierStrategy } from './strategies/standard-tier.strategy.ts';
import { SubsidizedCampaignStrategy } from './strategies/subsidized-campaign.strategy.ts';

export class CashbackEngineService {
  private strategies: ICashbackStrategy[] = [];

  constructor() {
    // Register strategies adhering to Open/Closed Principle
    this.strategies.push(new SubsidizedCampaignStrategy());
    this.strategies.push(new StandardTierStrategy());
  }

  registerStrategy(strategy: ICashbackStrategy): void {
    this.strategies.unshift(strategy);
  }

  calculate(params: CashbackCalculationParams): CashbackCalculationResult {
    const hasSubsidy = Boolean(params.subsidyFunding && params.subsidyFunding > 0);
    const matchedStrategy = this.strategies.find((s) => s.canHandle(params.category, hasSubsidy)) || this.strategies[this.strategies.length - 1];
    return matchedStrategy.calculate(params);
  }

  validateMarginSafety(result: CashbackCalculationResult): { isSafe: boolean; warningMessage?: string } {
    if (result.isNegativeMargin) {
      return {
        isSafe: false,
        warningMessage: `CẢNH BÁO THÂM HỤT: Lợi nhuận nền tảng bị âm (${result.platformNetMargin.toLocaleString('vi-VN')}đ). Tỷ lệ hoàn tiền khách hàng (${(result.customerCashbackRate * 100).toFixed(1)}%) vượt quá hoa hồng đối tác (${(result.partnerCommissionRate * 100).toFixed(1)}%). Cần thiết lập giới hạn trần Cashback Cap hoặc bổ sung tài trợ từ nhãn hàng.`,
      };
    }
    if (result.isTightMargin) {
      return {
        isSafe: true,
        warningMessage: `Cảnh báo biên mỏng: Biên lợi nhuận nền tảng (${result.platformMarginPercentOfGmv}%) dưới 1% GMV. Khuyến nghị giám sát kỹ chi phí biến đổi VietQR/SMS.`,
      };
    }
    return { isSafe: true };
  }
}

export const cashbackEngineService = new CashbackEngineService();
