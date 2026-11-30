import { ICashbackCalculationStrategy, ICommissionCalculationResult } from '../core/interfaces.ts';

/**
 * Standard Luvio Cash Flow Allocation Strategy (Tài liệu Đề Xuất Mô Hình Tài Chính V1.0)
 *
 * Ký hiệu chuẩn:
 * G: GMV hợp lệ (Giá trị đơn hàng đủ điều kiện)
 * r: Tỷ lệ hoa hồng đối tác (vd: 8% GMV)
 * C = G * r: Hoa hồng gộp phát sinh
 * D: Khoản điều chỉnh/khấu trừ (hủy/hoàn đơn, chargeback, phí hợp đồng)
 * N = C - D: Hoa hồng ròng thực nhận nền tảng
 * c: Tỷ lệ cashback khách hàng (vd: 5% GMV)
 * B = G * c: Cashback khách hàng
 * q: Tỷ lệ chia hoa hồng giới thiệu trực tiếp (10% hoa hồng ròng N)
 * R = N * q: Hoa hồng người giới thiệu trọn đời (tính trên N, KHÔNG tính trên GMV)
 * V: Dự phòng rủi ro biến đổi (phí thanh toán, chống gian lận, quỹ dự phòng: vd 10.000đ/đơn)
 * F: Khoản tài trợ cashback riêng nếu có từ nhãn hàng/chiến dịch
 * P = N + F - B - R - V: Phần còn lại của nền tảng trước chi phí cố định và thuế
 */
export class StandardCashbackCalculationStrategy implements ICashbackCalculationStrategy {
  calculate(params: {
    gmv: number;
    merchantCashbackRate: number;
    partnerCommissionRate: number;
    deductions?: number;
    referralShareRate?: number;
    variableExpenses?: number;
    subsidyFunding?: number;
    customerCount?: number;
    ordersPerCustomer?: number;
  }): ICommissionCalculationResult {
    const {
      gmv,
      merchantCashbackRate,
      partnerCommissionRate,
      deductions = 0,
      referralShareRate = 0.10,
      variableExpenses = 10000,
      subsidyFunding = 0,
      customerCount,
      ordersPerCustomer = 1,
    } = params;

    const G = Math.max(0, Math.round(gmv));
    const r = partnerCommissionRate || 0.08;
    const C = Math.round(G * r);
    const D = Math.max(0, Math.round(deductions));
    const N = Math.max(0, C - D);

    const c = merchantCashbackRate > 1 ? merchantCashbackRate / 100 : merchantCashbackRate;
    const B = Math.round(G * c);

    const q = referralShareRate;
    // Section 1.1 & 3: Hoa hồng người giới thiệu tính trên N (hoa hồng ròng), KHÔNG tính trên GMV!
    const R = Math.round(N * q);

    const V = Math.max(0, Math.round(variableExpenses));
    const F = Math.max(0, Math.round(subsidyFunding));

    // Section 3: P = N + F - B - R - V
    const P = N + F - B - R - V;

    const platformMarginPercentOfGmv = G > 0 ? Number(((P / G) * 100).toFixed(2)) : 0;
    const platformShareOfNetCommission = N > 0 ? Number(((P / N) * 100).toFixed(2)) : 0;

    const isNegativeMargin = P < 0;
    const isTightMargin = !isNegativeMargin && (G > 0 ? P / G < 0.01 : false); // Dưới 1% GMV là rủi ro

    let marginStatus: 'HEALTHY' | 'TIGHT' | 'DEFICIT_RISK' = 'HEALTHY';
    if (isNegativeMargin) marginStatus = 'DEFICIT_RISK';
    else if (isTightMargin) marginStatus = 'TIGHT';

    // Trần an toàn tối đa cho cashback khách hàng để nền tảng không bị âm
    const recommendedMaxCashback = Math.max(0, N + F - R - V);

    // Xây dựng các bước thác nước dòng tiền (Waterfall Steps)
    const waterfall: Array<{
      step: string;
      label: string;
      amount: number;
      deltaType: 'start' | 'subtraction' | 'addition' | 'final';
      percentOfGmv: number;
      formula: string;
      description: string;
    }> = [
      {
        step: '1',
        label: 'Giá trị đơn hàng (GMV)',
        amount: G,
        deltaType: 'start' as const,
        percentOfGmv: 100,
        formula: 'G',
        description: 'Tổng giá trị hàng hóa thực hiện qua link tiếp thị liên kết Luvio.',
      },
      {
        step: '2',
        label: 'Hoa hồng đối tác phát sinh (Gross)',
        amount: C,
        deltaType: 'addition' as const,
        percentOfGmv: G > 0 ? Number(((C / G) * 100).toFixed(2)) : 0,
        formula: `C = G × ${(r * 100).toFixed(1)}%`,
        description: 'Khoản hoa hồng gộp đối tác / sàn cam kết chi trả cho nền tảng.',
      },
      {
        step: '3',
        label: 'Khấu trừ / Hoàn hủy / Thuế phí (D)',
        amount: -D,
        deltaType: 'subtraction' as const,
        percentOfGmv: G > 0 ? Number(((D / G) * 100).toFixed(2)) : 0,
        formula: 'D',
        description: 'Tỷ lệ đơn hủy, trả hàng hoặc phí hợp đồng phát sinh trước khi thanh toán.',
      },
      {
        step: '4',
        label: 'Hoa hồng ròng thực nhận nền tảng (Net)',
        amount: N,
        deltaType: 'start' as const,
        percentOfGmv: G > 0 ? Number(((N / G) * 100).toFixed(2)) : 0,
        formula: 'N = C − D',
        description: 'Nguồn tài trợ thực tế làm căn cứ chia sẻ nghĩa vụ, tuyệt đối không chia từ doanh thu chưa thu.',
      },
      {
        step: '5',
        label: 'Cashback hoàn tiền khách hàng (B)',
        amount: -B,
        deltaType: 'subtraction' as const,
        percentOfGmv: G > 0 ? Number(((B / G) * 100).toFixed(2)) : 0,
        formula: `B = G × ${(c * 100).toFixed(1)}%`,
        description: 'Khoản hoàn tiền chuyển vào ví tích lũy của người mua hàng.',
      },
      {
        step: '6',
        label: 'Hoa hồng giới thiệu trực tiếp (R)',
        amount: -R,
        deltaType: 'subtraction' as const,
        percentOfGmv: G > 0 ? Number(((R / G) * 100).toFixed(2)) : 0,
        formula: `R = N × ${(q * 100).toFixed(0)}%`,
        description: 'Thưởng người giới thiệu trọn đời tính trên HOA HỒNG RÒNG (N), không tính trên GMV.',
      },
      {
        step: '7',
        label: 'Dự phòng rủi ro & Chi phí biến đổi (V)',
        amount: -V,
        deltaType: 'subtraction' as const,
        percentOfGmv: G > 0 ? Number(((V / G) * 100).toFixed(2)) : 0,
        formula: 'V (10.000đ/đơn + cổng)',
        description: 'Quỹ dự phòng hoàn tiền, phí cổng thanh toán ngân hàng, hạ tầng và chống gian lận.',
      },
    ];

    if (F > 0) {
      waterfall.push({
        step: '8',
        label: 'Khoản tài trợ chiến dịch riêng (F)',
        amount: F,
        deltaType: 'addition' as const,
        percentOfGmv: G > 0 ? Number(((F / G) * 100).toFixed(2)) : 0,
        formula: 'F (Trợ giá riêng)',
        description: 'Ngân sách marketing thương hiệu tài trợ ngoài hoa hồng cơ bản.',
      });
    }

    waterfall.push({
      step: '9',
      label: 'Phần còn lại nền tảng trước thuế & CF cố định (P)',
      amount: P,
      deltaType: 'final' as const,
      percentOfGmv: platformMarginPercentOfGmv,
      formula: 'P = N + F − B − R − V',
      description: 'Dùng chi trả chi phí cố định, vận hành, nhân sự, máy chủ và lợi nhuận ròng.',
    });

    // Dự phóng tổng hợp (Section 6: ví dụ 100 khách hàng / tháng)
    let monthlyProjection;
    if (customerCount && customerCount > 0) {
      const totalOrders = customerCount * ordersPerCustomer;
      const totalGmv = G * totalOrders;
      const totalPartnerGross = C * totalOrders;
      const totalDeductions = D * totalOrders;
      const totalNetCommission = N * totalOrders;
      const totalCashback = B * totalOrders;
      const totalReferral = R * totalOrders;
      const totalReserve = V * totalOrders;
      const totalPlatformNet = (totalNetCommission + (F * totalOrders)) - totalCashback - totalReferral - totalReserve;

      monthlyProjection = {
        customers: customerCount,
        ordersPerMonth: totalOrders,
        totalGmv,
        totalPartnerGross,
        totalDeductions,
        totalNetCommission,
        totalCashback,
        totalReferral,
        totalReserve,
        totalPlatformNet,
        yearlyPlatformNet: totalPlatformNet * 12,
        yearlyReferralEarnings: totalReferral * 12,
      };
    }

    return {
      gmv: G,
      partnerCommissionRate: r,
      partnerGrossCommission: C,
      deductions: D,
      netCommission: N,
      cashbackRate: c,
      cashbackAmount: B,
      referralShareRate: q,
      referralCommission: R,
      variableExpenses: V,
      subsidyFunding: F,
      platformNetMargin: P,
      platformMarginPercentOfGmv,
      platformShareOfNetCommission,
      isNegativeMargin,
      isTightMargin,
      marginStatus,
      recommendedMaxCashback,
      waterfall,
      monthlyProjection,
    };
  }
}
