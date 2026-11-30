import { CashbackCalculationParams, CashbackCalculationResult, ICashbackStrategy } from '../cashback-engine.interfaces.ts';

export class StandardTierStrategy implements ICashbackStrategy {
  strategyName = 'StandardTierStrategy';

  canHandle(_category?: string, hasSubsidy?: boolean): boolean {
    return !hasSubsidy;
  }

  calculate(params: CashbackCalculationParams): CashbackCalculationResult {
    const gmv = Math.max(0, params.gmv || 0);
    const partnerCommissionRate = params.partnerCommissionRate || 0.08;
    const partnerGrossCommission = Math.round(gmv * partnerCommissionRate);

    const deductions = Math.max(0, params.deductions || 0);
    const netCommission = Math.max(0, partnerGrossCommission - deductions);

    const customerCashbackRate = params.customerCashbackRate || 0.05;
    let rawCashback = Math.round(gmv * customerCashbackRate);
    if (params.maxCashbackCapVND && params.maxCashbackCapVND > 0) {
      rawCashback = Math.min(rawCashback, params.maxCashbackCapVND);
    }
    const cashbackAmount = rawCashback;

    const referralShareRate = params.referralShareRate !== undefined ? params.referralShareRate : 0.10;
    const referralCommission = Math.round(netCommission * referralShareRate);

    const variableExpenses = params.variableExpenses !== undefined ? params.variableExpenses : 10000;
    const subsidyFunding = params.subsidyFunding || 0;

    const platformNetMargin = netCommission + subsidyFunding - cashbackAmount - referralCommission - variableExpenses;
    const platformMarginPercentOfGmv = gmv > 0 ? Number(((platformNetMargin / gmv) * 100).toFixed(2)) : 0;

    const isNegativeMargin = platformNetMargin < 0;
    const isTightMargin = platformNetMargin >= 0 && platformMarginPercentOfGmv < 1.0;
    const marginStatus = isNegativeMargin ? 'DEFICIT_RISK' : isTightMargin ? 'TIGHT' : 'HEALTHY';

    const waterfall = [
      {
        step: '1_GMV',
        label: 'Giá trị đơn hàng (GMV)',
        amount: gmv,
        deltaType: 'start' as const,
        percentOfGmv: 100,
        description: 'Tổng số tiền người dùng thanh toán cho đối tác',
      },
      {
        step: '2_GROSS_COMMISSION',
        label: 'Hoa hồng gộp đối tác trả (C = G * r)',
        amount: partnerGrossCommission,
        deltaType: 'addition' as const,
        percentOfGmv: Number((partnerCommissionRate * 100).toFixed(2)),
        description: `Đối tác chi trả ${(partnerCommissionRate * 100).toFixed(1)}% trên GMV`,
      },
      {
        step: '3_DEDUCTIONS',
        label: 'Khoản giảm trừ/hoàn trả (D)',
        amount: -deductions,
        deltaType: 'subtraction' as const,
        percentOfGmv: gmv > 0 ? Number(((deductions / gmv) * 100).toFixed(2)) : 0,
        description: 'Chi phí xử lý trả hàng hoặc giảm trừ khuyến mãi đối tác',
      },
      {
        step: '4_CUSTOMER_CASHBACK',
        label: 'Hoàn tiền người mua (B = G * c)',
        amount: -cashbackAmount,
        deltaType: 'subtraction' as const,
        percentOfGmv: gmv > 0 ? Number(((cashbackAmount / gmv) * 100).toFixed(2)) : 0,
        description: `Tích lũy ví người mua sắm (${(customerCashbackRate * 100).toFixed(1)}% GMV)`,
      },
      {
        step: '5_REFERRAL_COMMISSION',
        label: 'Hoa hồng người giới thiệu trọn đời (R = N * q)',
        amount: -referralCommission,
        deltaType: 'subtraction' as const,
        percentOfGmv: gmv > 0 ? Number(((referralCommission / gmv) * 100).toFixed(2)) : 0,
        description: `Chia sẻ ${(referralShareRate * 100).toFixed(0)}% hoa hồng ròng cho người giới thiệu`,
      },
      {
        step: '6_VARIABLE_EXPENSES',
        label: 'Chi phí cổng VietQR & SMS biến đổi (V)',
        amount: -variableExpenses,
        deltaType: 'subtraction' as const,
        percentOfGmv: gmv > 0 ? Number(((variableExpenses / gmv) * 100).toFixed(2)) : 0,
        description: 'Phí giao dịch Napas 24/7 và thông báo OTP ngân hàng',
      },
      {
        step: '7_PLATFORM_NET',
        label: 'Lợi nhuận ròng nền tảng (P)',
        amount: platformNetMargin,
        deltaType: 'final' as const,
        percentOfGmv: platformMarginPercentOfGmv,
        description: 'Dòng tiền thặng dư thực tế nền tảng tích lũy an toàn',
      },
    ];

    return {
      gmv,
      partnerCommissionRate,
      partnerGrossCommission,
      deductions,
      netCommission,
      customerCashbackRate,
      cashbackAmount,
      referralShareRate,
      referralCommission,
      variableExpenses,
      subsidyFunding,
      platformNetMargin,
      platformMarginPercentOfGmv,
      isNegativeMargin,
      isTightMargin,
      marginStatus,
      waterfall,
    };
  }
}
