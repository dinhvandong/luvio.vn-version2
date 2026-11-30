import { CashbackCalculationParams, CashbackCalculationResult, ICashbackStrategy } from '../cashback-engine.interfaces.ts';
import { StandardTierStrategy } from './standard-tier.strategy.ts';

export class SubsidizedCampaignStrategy implements ICashbackStrategy {
  strategyName = 'SubsidizedCampaignStrategy';
  private fallbackStrategy = new StandardTierStrategy();

  canHandle(_category?: string, hasSubsidy?: boolean): boolean {
    return Boolean(hasSubsidy);
  }

  calculate(params: CashbackCalculationParams): CashbackCalculationResult {
    // Brand or merchant provides additional budget co-funding (F)
    const baseResult = this.fallbackStrategy.calculate(params);
    const subsidy = params.subsidyFunding || 0;

    const newPlatformNet = baseResult.netCommission + subsidy - baseResult.cashbackAmount - baseResult.referralCommission - baseResult.variableExpenses;
    const newMarginPercent = baseResult.gmv > 0 ? Number(((newPlatformNet / baseResult.gmv) * 100).toFixed(2)) : 0;

    const isNegativeMargin = newPlatformNet < 0;
    const isTightMargin = newPlatformNet >= 0 && newMarginPercent < 1.0;

    // Insert Subsidy step into waterfall
    const updatedWaterfall = [...baseResult.waterfall];
    const insertIdx = updatedWaterfall.findIndex((w) => w.step === '3_DEDUCTIONS') + 1;
    updatedWaterfall.splice(insertIdx, 0, {
      step: '3B_BRAND_SUBSIDY',
      label: 'Trợ giá chiến dịch từ nhãn hàng (+F)',
      amount: subsidy,
      deltaType: 'addition',
      percentOfGmv: baseResult.gmv > 0 ? Number(((subsidy / baseResult.gmv) * 100).toFixed(2)) : 0,
      description: 'Nhãn hàng / Thương hiệu tài trợ ngân sách đẩy doanh số',
    });

    const finalStep = updatedWaterfall.find((w) => w.step === '7_PLATFORM_NET');
    if (finalStep) {
      finalStep.amount = newPlatformNet;
      finalStep.percentOfGmv = newMarginPercent;
    }

    return {
      ...baseResult,
      subsidyFunding: subsidy,
      platformNetMargin: newPlatformNet,
      platformMarginPercentOfGmv: newMarginPercent,
      isNegativeMargin,
      isTightMargin,
      marginStatus: isNegativeMargin ? 'DEFICIT_RISK' : isTightMargin ? 'TIGHT' : 'HEALTHY',
      waterfall: updatedWaterfall,
    };
  }
}
