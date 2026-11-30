import React, { useMemo, useState } from 'react';
import { useAdmin, DateFilterType } from '../../context/AdminContext';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  CreditCard,
  FileSpreadsheet,
  RefreshCw,
  ShieldAlert,
  Store,
  TrendingUp,
  AlertTriangle,
  Headphones,
  Layers,
  Wallet
} from 'lucide-react';

type ChartMode = 'gmv_commission' | 'net_split';

const DATE_FILTER_OPTIONS: { id: DateFilterType; label: string; multiplier: number; vsLabel: string }[] = [
  { id: 'today', label: 'Hôm nay', multiplier: 0.042, vsLabel: 'so với hôm qua' },
  { id: '7days', label: '7 ngày', multiplier: 0.27, vsLabel: 'so với 7 ngày trước' },
  { id: '30days', label: '30 ngày', multiplier: 1.0, vsLabel: 'so với 30 ngày trước' },
  { id: 'this_month', label: 'Tháng này', multiplier: 1.0, vsLabel: 'so với tháng trước' },
  { id: 'last_month', label: 'Tháng trước', multiplier: 0.845, vsLabel: 'so với kỳ T09/2026' }
];

const DAILY_SERIES_BY_PERIOD: Record<
  DateFilterType,
  { day: string; gmv: number; comm: number; cashback: number; referral: number; orders: number; cvr: number }[]
> = {
  today: [
    { day: '08:00', gmv: 210, comm: 17, cashback: 10.5, referral: 3.1, orders: 295, cvr: 6.4 },
    { day: '10:00', gmv: 345, comm: 28.5, cashback: 17.4, referral: 5.2, orders: 482, cvr: 6.8 },
    { day: '12:00', gmv: 490, comm: 40.2, cashback: 24.6, referral: 7.5, orders: 690, cvr: 7.2 },
    { day: '14:00', gmv: 380, comm: 31.1, cashback: 19.1, referral: 5.8, orders: 534, cvr: 6.9 },
    { day: '16:00', gmv: 290, comm: 23.8, cashback: 14.6, referral: 4.4, orders: 412, cvr: 6.7 },
    { day: '18:00', gmv: 195, comm: 16.1, cashback: 9.8, referral: 3.0, orders: 278, cvr: 6.5 },
    { day: '20:00', gmv: 112, comm: 9.3, cashback: 5.7, referral: 1.7, orders: 160, cvr: 6.3 }
  ],
  '7days': [
    { day: '31/10', gmv: 1620, comm: 133, cashback: 82, referral: 25, orders: 2260, cvr: 6.5 },
    { day: '01/11', gmv: 1790, comm: 147, cashback: 91, referral: 28, orders: 2490, cvr: 6.7 },
    { day: '02/11', gmv: 1680, comm: 138, cashback: 85, referral: 26, orders: 2350, cvr: 6.6 },
    { day: '03/11', gmv: 1850, comm: 152, cashback: 94, referral: 29, orders: 2610, cvr: 6.9 },
    { day: '04/11', gmv: 1980, comm: 163, cashback: 101, referral: 31, orders: 2790, cvr: 7.1 },
    { day: '05/11', gmv: 2040, comm: 168, cashback: 104, referral: 32, orders: 2890, cvr: 7.2 },
    { day: '06/11', gmv: 2150, comm: 177, cashback: 109, referral: 34, orders: 3040, cvr: 7.3 }
  ],
  '30days': [
    { day: 'T1', gmv: 6200, comm: 510, cashback: 314, referral: 96, orders: 8650, cvr: 6.4 },
    { day: 'T2', gmv: 6950, comm: 572, cashback: 352, referral: 108, orders: 9680, cvr: 6.6 },
    { day: 'T3', gmv: 7420, comm: 612, cashback: 376, referral: 115, orders: 10340, cvr: 6.8 },
    { day: 'T4', gmv: 8100, comm: 668, cashback: 411, referral: 126, orders: 11310, cvr: 7.0 },
    { day: 'T5', gmv: 8900, comm: 734, cashback: 452, referral: 139, orders: 12420, cvr: 7.1 },
    { day: 'T6', gmv: 9350, comm: 772, cashback: 475, referral: 146, orders: 13080, cvr: 7.2 },
    { day: '06/11', gmv: 1130, comm: 93, cashback: 58, referral: 18, orders: 1720, cvr: 7.3 }
  ],
  this_month: [
    { day: '31/10', gmv: 6200, comm: 510, cashback: 314, referral: 96, orders: 8650, cvr: 6.4 },
    { day: '01/11', gmv: 7100, comm: 586, cashback: 360, referral: 111, orders: 9910, cvr: 6.7 },
    { day: '02/11', gmv: 6800, comm: 560, cashback: 345, referral: 106, orders: 9490, cvr: 6.6 },
    { day: '03/11', gmv: 7500, comm: 618, cashback: 381, referral: 117, orders: 10470, cvr: 6.9 },
    { day: '04/11', gmv: 8200, comm: 676, cashback: 416, referral: 128, orders: 11440, cvr: 7.0 },
    { day: '05/11', gmv: 8900, comm: 734, cashback: 452, referral: 139, orders: 12420, cvr: 7.1 },
    { day: '06/11', gmv: 9350, comm: 772, cashback: 475, referral: 146, orders: 13080, cvr: 7.2 }
  ],
  last_month: [
    { day: 'T10-W1', gmv: 5400, comm: 444, cashback: 274, referral: 84, orders: 7520, cvr: 6.2 },
    { day: 'T10-W2', gmv: 5900, comm: 486, cashback: 299, referral: 92, orders: 8230, cvr: 6.4 },
    { day: 'T10-W3', gmv: 6150, comm: 506, cashback: 312, referral: 96, orders: 8590, cvr: 6.5 },
    { day: 'T10-W4', gmv: 6780, comm: 558, cashback: 344, referral: 106, orders: 9470, cvr: 6.7 },
    { day: 'T10-W5', gmv: 7120, comm: 586, cashback: 361, referral: 111, orders: 9940, cvr: 6.8 },
    { day: 'T10-W6', gmv: 4650, comm: 383, cashback: 236, referral: 72, orders: 6490, cvr: 6.6 },
    { day: 'Chốt sổ', gmv: 4600, comm: 379, cashback: 233, referral: 72, orders: 6410, cvr: 6.7 }
  ]
};

function formatCompactVnd(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000_000) {
    return `${sign}${(abs / 1_000_000_000).toFixed(2)} Tỷ`;
  }
  if (abs >= 1_000_000) {
    return `${sign}${(abs / 1_000_000).toFixed(1)} Tr`;
  }
  return `${sign}${abs.toLocaleString('vi-VN')} đ`;
}

export const OverviewTab: React.FC = () => {
  const {
    dateFilter,
    setDateFilter,
    setActiveTab,
    users,
    transactions,
    payouts,
    riskCases,
    partners,
    campaigns,
    tickets,
    alerts,
    auditLogs,
    reconBatches,
    systemConfig,
    isSyncing,
    refreshData,
    exportCSV
  } = useAdmin();

  const [chartMode, setChartMode] = useState<ChartMode>('gmv_commission');
  const [activityTab, setActivityTab] = useState<'transactions' | 'audit'>('transactions');
  const [activeDayIdx, setActiveDayIdx] = useState<number>(6);

  const periodMeta = useMemo(
    () => DATE_FILTER_OPTIONS.find(o => o.id === dateFilter) ?? DATE_FILTER_OPTIONS[3],
    [dateFilter]
  );

  // Combine partner baseline macro volume with live transactional adjustments
  const metrics = useMemo(() => {
    const partnerGmvSum = partners.reduce((sum, p) => sum + p.totalGmv, 0);
    const partnerOrdersSum = partners.reduce((sum, p) => sum + p.totalOrders, 0);
    const partnerClicksSum = partners.reduce((sum, p) => sum + p.totalClicks, 0);

    const reversedTxDeduction = transactions
      .filter(t => t.status === 'REVERSED' || t.status === 'RETURNED' || t.status === 'CANCELLED')
      .reduce((sum, t) => sum + t.grossCommission, 0);

    const baseGmv = partnerGmvSum > 0 ? partnerGmvSum : 48_050_000_000;
    const totalGmv = Math.round(baseGmv * periodMeta.multiplier);

    const reversedGmv = transactions
      .filter(t => t.status === 'REVERSED' || t.status === 'RETURNED' || t.status === 'CANCELLED')
      .reduce((sum, t) => sum + t.gmv, 0);
    const eligibleGmv = Math.max(0, Math.round(totalGmv * 0.9615) - reversedGmv);

    const weightedCommRate =
      partners.length > 0
        ? partners.reduce((sum, p) => sum + p.totalGmv * p.defaultCommissionRate, 0) /
          Math.max(1, partners.reduce((sum, p) => sum + p.totalGmv, 0))
        : 0.0828;

    const grossCommissionC = Math.round(totalGmv * weightedCommRate);
    const deductionsD = Math.round(grossCommissionC * 0.0364) + reversedTxDeduction;
    const netCommissionN = Math.max(0, grossCommissionC - deductionsD);
    const specialFundingF = Math.round(150_000_000 * periodMeta.multiplier);
    const cashbackPayableB = Math.round(netCommissionN * 0.6388);
    const referralCommissionR = Math.round(netCommissionN * systemConfig.directReferralCommissionPercent);
    const variableCostV = Math.round(netCommissionN * 0.0495);
    const platformRemainingP =
      netCommissionN + specialFundingF - cashbackPayableB - referralCommissionR - variableCostV;

    const totalOrders = Math.round((partnerOrdersSum > 0 ? partnerOrdersSum : 67_200) * periodMeta.multiplier);
    const totalClicks = Math.round((partnerClicksSum > 0 ? partnerClicksSum : 969_000) * periodMeta.multiplier);
    const cvr = totalClicks > 0 ? ((totalOrders / totalClicks) * 100).toFixed(2) : '0.00';

    // Live wallet obligations combined with platform baseline
    const livePending = users.reduce((s, u) => s + u.cashbackPending + u.referralPending, 0);
    const liveConfirmed = users.reduce((s, u) => s + u.cashbackConfirmed, 0);
    const liveAvailable = users.reduce((s, u) => s + u.cashbackAvailable + u.referralAvailable, 0);
    const livePaid =
      users.reduce((s, u) => s + u.cashbackPaid + u.referralPaid, 0) +
      payouts.filter(p => p.status === 'COMPLETED').reduce((s, p) => s + p.amount, 0);

    return {
      totalGmv,
      eligibleGmv,
      eligibleRatio: totalGmv > 0 ? ((eligibleGmv / totalGmv) * 100).toFixed(1) : '0.0',
      weightedCommRate,
      grossCommissionC,
      deductionsD,
      netCommissionN,
      specialFundingF,
      cashbackPayableB,
      referralCommissionR,
      variableCostV,
      platformRemainingP,
      netMarginPct: totalGmv > 0 ? ((platformRemainingP / totalGmv) * 100).toFixed(2) : '0.00',
      totalOrders,
      totalClicks,
      cvr,
      pendingObligations: 845_000_000 + livePending,
      confirmedObligations: 1_248_000_000 + liveConfirmed,
      availableObligations: 734_000_000 + liveAvailable,
      paidObligations: 4_805_000_000 + livePaid
    };
  }, [partners, transactions, users, payouts, systemConfig.directReferralCommissionPercent, periodMeta.multiplier]);

  // Operational action queue counts (100% live from backend state)
  const queueStats = useMemo(() => {
    const pendingPayouts = payouts.filter(p => p.status === 'PENDING_APPROVAL');
    const pendingPayoutAmount = pendingPayouts.reduce((s, p) => s + p.amount, 0);
    const reviewTxCount = transactions.filter(
      t => t.status === 'NEEDS_REVIEW' || t.status === 'DISPUTED'
    ).length;
    const openRiskCases = riskCases.filter(
      r => r.status !== 'RESOLVED_CLEAN' && r.status !== 'PENALIZED'
    );
    const criticalRiskCount = openRiskCases.filter(r => r.severity === 'CRITICAL' || r.severity === 'HIGH').length;
    const reconIssues = reconBatches.filter(b => b.status !== 'RECONCILED' || b.discrepancyCount > 0);
    const reconVariance = reconIssues.reduce((s, b) => s + b.varianceAmount, 0);
    const openTickets = tickets.filter(t => t.status !== 'RESOLVED' && t.status !== 'CLOSED');
    const pendingCampaigns = campaigns.filter(c => c.status === 'PENDING_APPROVAL' || c.status === 'DRAFT').length;
    const unreadAlerts = alerts.filter(a => !a.read).length;

    return {
      pendingPayoutCount: pendingPayouts.length,
      pendingPayoutAmount,
      reviewTxCount,
      criticalRiskCount,
      openRiskAmount: openRiskCases.reduce((s, r) => s + r.relatedAmount, 0),
      reconIssueCount: reconIssues.length,
      reconVariance,
      openTicketCount: openTickets.length,
      pendingCampaigns,
      unreadAlerts,
      totalActionCount:
        pendingPayouts.length + reviewTxCount + criticalRiskCount + reconIssues.length + openTickets.length
    };
  }, [payouts, transactions, riskCases, reconBatches, tickets, campaigns, alerts]);

  const chartSeries = useMemo(
    () => DAILY_SERIES_BY_PERIOD[dateFilter] ?? DAILY_SERIES_BY_PERIOD.this_month,
    [dateFilter]
  );

  const selectedDay = chartSeries[Math.min(activeDayIdx, chartSeries.length - 1)];

  const maxChartGmv = useMemo(
    () => Math.max(...chartSeries.map(d => d.gmv), 100),
    [chartSeries]
  );

  const sortedPartners = useMemo(
    () => [...partners].sort((a, b) => b.totalGmv - a.totalGmv).slice(0, 5),
    [partners]
  );

  const topPartnerGmv = sortedPartners[0]?.totalGmv || 1;
  const activePartnersCount = partners.filter(p => p.status === 'ACTIVE').length;
  const healthyWebhooksCount = partners.filter(p => p.webhookStatus === 'HEALTHY').length;
  const activeUsersCount = users.filter(u => u.status === 'ACTIVE').length;

  const obligationTotal =
    metrics.pendingObligations +
    metrics.confirmedObligations +
    metrics.availableObligations +
    metrics.paidObligations;

  const netAllocationBase = Math.max(1, metrics.netCommissionN + metrics.specialFundingF);
  const cashbackShare = Math.round((metrics.cashbackPayableB / netAllocationBase) * 100);
  const referralShare = Math.round((metrics.referralCommissionR / netAllocationBase) * 100);
  const variableShare = Math.round((metrics.variableCostV / netAllocationBase) * 100);
  const platformShare = Math.max(0, 100 - cashbackShare - referralShare - variableShare);

  return (
    <div className="space-y-6">
      {/* Band 1: Executive Briefing Header */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight text-balance">
            Trung tâm Điều hành Tài chính & Vận hành
          </h2>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600">
            <span>{systemConfig.policyVersion}</span>
            <span aria-hidden="true">·</span>
            <span>
              Đối soát gần nhất:{' '}
              <span className="font-mono tabular-nums text-slate-800 font-medium">
                {systemConfig.lastReconciledAt || '06/11/2026 00:00'}
              </span>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {activePartnersCount}/{partners.length} đối tác hoạt động ({healthyWebhooksCount} webhook ổn định)
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Chọn kỳ thống kê"
            className="inline-flex items-center rounded-lg bg-slate-100 p-1 text-xs font-medium text-slate-600"
          >
            {DATE_FILTER_OPTIONS.map(item => (
              <button
                type="button"
                key={item.id}
                onClick={() => setDateFilter(item.id)}
                className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  dateFilter === item.id
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void refreshData()}
            disabled={isSyncing}
            className="px-3.5 py-2 text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-60 rounded-lg text-slate-700 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-blue-600' : 'text-slate-500'}`} />
            <span>{isSyncing ? 'Đang đồng bộ' : 'Đồng bộ'}</span>
          </button>

          <button
            type="button"
            onClick={() => void exportCSV('Executive_Dashboard')}
            className="px-4 py-2 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Xuất báo cáo CSV</span>
          </button>
        </div>
      </div>

      {/* Band 2: Top Executive KPI Strip (4 uniform metric cells in one hairline grid) */}
      <section
        aria-label="Chỉ số hiệu suất chính"
        className="bg-white border border-slate-200 rounded-xl grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 overflow-hidden"
      >
        <div className="p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Tổng GMV ghi nhận ({periodMeta.label})</span>
            <TrendingUp className="w-4 h-4 text-blue-600 shrink-0" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 tracking-tight">
              {formatCompactVnd(metrics.totalGmv)}
            </div>
            <div className="text-[11px] font-mono tabular-nums text-slate-500 mt-0.5">
              {metrics.totalGmv.toLocaleString('vi-VN')} đ
            </div>
          </div>
          <div className="text-xs text-emerald-700 font-medium">
            +18.4% <span className="text-slate-500 font-normal">{periodMeta.vsLabel}</span>
          </div>
        </div>

        <div className="p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>GMV đủ điều kiện hoàn tiền</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 tracking-tight">
              {formatCompactVnd(metrics.eligibleGmv)}
            </div>
            <div className="text-[11px] font-mono tabular-nums text-slate-500 mt-0.5">
              {metrics.eligibleGmv.toLocaleString('vi-VN')} đ
            </div>
          </div>
          <div className="text-xs text-slate-600">
            <span className="font-mono tabular-nums font-semibold text-slate-900">{metrics.eligibleRatio}%</span> tổng GMV sau khấu trừ hoàn hủy
          </div>
        </div>

        <div className="p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Lợi nhuận gộp giữ lại (P)</span>
            <Wallet className="w-4 h-4 text-blue-600 shrink-0" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono tabular-nums text-blue-700 tracking-tight">
              {formatCompactVnd(metrics.platformRemainingP)}
            </div>
            <div className="text-[11px] font-mono tabular-nums text-slate-500 mt-0.5">
              {metrics.platformRemainingP.toLocaleString('vi-VN')} đ
            </div>
          </div>
          <div className="text-xs text-slate-600">
            Biên giữ lại <span className="font-mono tabular-nums font-semibold text-emerald-700">{metrics.netMarginPct}% GMV</span>
          </div>
        </div>

        <div className="p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Chuyển đổi & Tài khoản hoạt động</span>
            <Layers className="w-4 h-4 text-slate-600 shrink-0" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 tracking-tight">
              {metrics.totalOrders.toLocaleString('vi-VN')}{' '}
              <span className="text-xs font-sans font-normal text-slate-500">đơn</span>
            </div>
            <div className="text-[11px] font-mono tabular-nums text-slate-500 mt-0.5">
              {metrics.totalClicks.toLocaleString('vi-VN')} clicks · CVR {metrics.cvr}%
            </div>
          </div>
          <div className="text-xs text-slate-600">
            <span className="font-mono tabular-nums font-semibold text-slate-900">{activeUsersCount}/{users.length}</span> hồ sơ mẫu KYC chuẩn
          </div>
        </div>
      </section>

      {/* Band 3: Hero Focal Anchor — Interactive Chart (7 cols) + Actionable Triage Workbench (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Primary Visual Anchor (Chart & Inspector) */}
        <section
          aria-labelledby="chart-heading"
          className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 id="chart-heading" className="text-base font-bold text-slate-900">
                Biểu đồ Dòng tiền & Hiệu suất ({periodMeta.label})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Đơn vị: Triệu VNĐ · Di chuột hoặc chọn từng mốc để xem chi tiết
              </p>
            </div>

            <div className="inline-flex rounded-lg bg-slate-100 p-1 text-xs font-medium self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setChartMode('gmv_commission')}
                className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  chartMode === 'gmv_commission'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                GMV & Hoa hồng
              </button>
              <button
                type="button"
                onClick={() => setChartMode('net_split')}
                className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  chartMode === 'net_split'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Cashback & Referral
              </button>
            </div>
          </div>

          {/* Selected Data Point Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-b border-slate-100 text-xs">
            <div>
              <div className="text-slate-500">Mốc thời gian</div>
              <div className="font-mono tabular-nums font-bold text-slate-900 text-sm mt-0.5">
                {selectedDay.day}
              </div>
            </div>
            <div>
              <div className="text-slate-500">GMV ghi nhận</div>
              <div className="font-mono tabular-nums font-bold text-blue-700 text-sm mt-0.5">
                {selectedDay.gmv.toLocaleString('vi-VN')} Tr
              </div>
            </div>
            <div>
              <div className="text-slate-500">
                {chartMode === 'gmv_commission' ? 'Hoa hồng đối tác' : 'Cashback phân bổ'}
              </div>
              <div className="font-mono tabular-nums font-bold text-slate-900 text-sm mt-0.5">
                {(chartMode === 'gmv_commission' ? selectedDay.comm : selectedDay.cashback).toLocaleString('vi-VN')} Tr
              </div>
            </div>
            <div>
              <div className="text-slate-500">
                {chartMode === 'gmv_commission' ? 'Đơn hàng / CVR' : 'Hoa hồng F1 (R)'}
              </div>
              <div className="font-mono tabular-nums font-bold text-emerald-700 text-sm mt-0.5">
                {chartMode === 'gmv_commission'
                  ? `${selectedDay.orders.toLocaleString('vi-VN')} · ${selectedDay.cvr}%`
                  : `${selectedDay.referral.toLocaleString('vi-VN')} Tr`}
              </div>
            </div>
          </div>

          {/* Interactive Column Chart */}
          <div className="pt-6 pb-2 flex-1 flex flex-col justify-end">
            <div className="relative h-56 flex items-end justify-between gap-2 sm:gap-4 px-2 border-b border-slate-200">
              {/* Y-Axis Scale Lines */}
              <div className="absolute inset-x-0 top-0 bottom-0 flex flex-col justify-between pointer-events-none">
                {[1, 0.75, 0.5, 0.25].map((ratio, rIdx) => (
                  <div key={rIdx} className="relative border-t border-dashed border-slate-100 w-full">
                    <span className="absolute -top-2.5 right-0 text-[10px] font-mono tabular-nums text-slate-400 bg-white pl-1">
                      {Math.round(maxChartGmv * ratio).toLocaleString('vi-VN')}M
                    </span>
                  </div>
                ))}
              </div>

              {chartSeries.map((col, idx) => {
                const isSelected = idx === activeDayIdx;
                const primaryVal = chartMode === 'gmv_commission' ? col.gmv : col.cashback * 10;
                const secondaryVal =
                  chartMode === 'gmv_commission' ? col.comm * 4.5 : col.referral * 10;
                const primaryMax =
                  chartMode === 'gmv_commission'
                    ? maxChartGmv
                    : Math.max(...chartSeries.map(d => d.cashback * 10), 100);

                const h1 = Math.max(8, Math.min(96, (primaryVal / primaryMax) * 92));
                const h2 = Math.max(6, Math.min(96, (secondaryVal / primaryMax) * 92));

                return (
                  <button
                    type="button"
                    key={col.day}
                    onMouseEnter={() => setActiveDayIdx(idx)}
                    onFocus={() => setActiveDayIdx(idx)}
                    onClick={() => setActiveDayIdx(idx)}
                    className={`relative z-10 flex-1 h-full flex flex-col items-center justify-end pb-1 rounded-t-md transition-colors cursor-pointer ${
                      isSelected ? 'bg-blue-50/40' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="w-full h-full flex items-end justify-center gap-1.5 px-1">
                      <div
                        style={{ height: `${h1}%` }}
                        className={`w-full max-w-[26px] rounded-t transition-opacity ${
                          isSelected ? 'bg-blue-600' : 'bg-blue-600/80'
                        }`}
                      />
                      <div
                        style={{ height: `${h2}%` }}
                        className={`w-full max-w-[14px] rounded-t transition-opacity ${
                          chartMode === 'gmv_commission'
                            ? isSelected
                              ? 'bg-slate-900'
                              : 'bg-slate-700/75'
                            : isSelected
                            ? 'bg-emerald-600'
                            : 'bg-emerald-600/75'
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 sm:gap-4 px-2 pt-2">
              {chartSeries.map((col, idx) => (
                <button
                  type="button"
                  key={col.day}
                  onClick={() => setActiveDayIdx(idx)}
                  className={`flex-1 text-center text-[11px] font-mono tabular-nums transition-colors cursor-pointer ${
                    idx === activeDayIdx ? 'text-blue-700 font-bold' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {col.day}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 mt-2 border-t border-slate-100 text-xs text-slate-600">
              <div className="flex items-center gap-5">
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-xs bg-blue-600" />
                  <span>{chartMode === 'gmv_commission' ? 'GMV (Tr đ)' : 'Cashback (×10 tỷ lệ)'}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-xs ${
                      chartMode === 'gmv_commission' ? 'bg-slate-800' : 'bg-emerald-600'
                    }`}
                  />
                  <span>
                    {chartMode === 'gmv_commission'
                      ? 'Hoa hồng (×4.5 tỷ lệ)'
                      : 'Hoa hồng Referral F1 (×10 tỷ lệ)'}
                  </span>
                </span>
              </div>
              <span className="hidden sm:inline text-slate-500">
                Nguồn: Sổ cái đối soát thời gian thực
              </span>
            </div>
          </div>
        </section>

        {/* Right: Actionable Triage Workbench */}
        <section
          aria-labelledby="triage-heading"
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 id="triage-heading" className="text-base font-bold text-slate-900">
                  Hàng đợi Cần Xử lý Ngay
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tác vụ vận hành & rủi ro đang chờ phê duyệt từ backend
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums font-bold text-slate-900">
                {queueStats.totalActionCount} đầu việc
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              <button
                type="button"
                onClick={() => setActiveTab('payouts')}
                className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/80 transition-colors group cursor-pointer"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <CreditCard className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                      Lệnh rút tiền chờ duyệt Maker-Checker
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                      Tổng giá trị: {queueStats.pendingPayoutAmount.toLocaleString('vi-VN')} đ
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`font-mono tabular-nums text-sm font-bold ${
                      queueStats.pendingPayoutCount > 0 ? 'text-amber-700' : 'text-emerald-700'
                    }`}
                  >
                    {queueStats.pendingPayoutCount} lệnh
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('risk')}
                className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/80 transition-colors group cursor-pointer"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 group-hover:text-red-700 transition-colors">
                      Cảnh báo gian lận mức độ cao
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                      Giá trị đóng băng: {queueStats.openRiskAmount.toLocaleString('vi-VN')} đ
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`font-mono tabular-nums text-sm font-bold ${
                      queueStats.criticalRiskCount > 0 ? 'text-red-600' : 'text-emerald-700'
                    }`}
                  >
                    {queueStats.criticalRiskCount} hồ sơ
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-red-600 transition-colors" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('reconciliation')}
                className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/80 transition-colors group cursor-pointer"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                      Giao dịch cần rà soát & Khiếu nại
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Kiểm tra click burst / tranh chấp hoa hồng
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`font-mono tabular-nums text-sm font-bold ${
                      queueStats.reviewTxCount > 0 ? 'text-amber-700' : 'text-emerald-700'
                    }`}
                  >
                    {queueStats.reviewTxCount} đơn
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('reconciliation')}
                className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/80 transition-colors group cursor-pointer"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <Layers className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                      Đợt đối soát 3 bên còn chênh lệch
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                      Sai lệch GMV: {queueStats.reconVariance.toLocaleString('vi-VN')} đ
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono tabular-nums text-sm font-bold text-slate-900">
                    {queueStats.reconIssueCount} đợt
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('tickets')}
                className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/80 transition-colors group cursor-pointer"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <Headphones className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                      Ticket CSKH đang chờ phản hồi
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Hỗ trợ sai lệch cashback và hoàn tiền
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono tabular-nums text-sm font-bold text-slate-900">
                    {queueStats.openTicketCount} ticket
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
                </div>
              </button>
            </div>
          </div>

          <div className="pt-3 mt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <button
              type="button"
              onClick={() => setActiveTab('campaigns')}
              className="hover:text-blue-700 font-medium transition-colors cursor-pointer"
            >
              Chiến dịch chờ duyệt:{' '}
              <span className="font-mono tabular-nums font-bold text-slate-900">
                {queueStats.pendingCampaigns}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ledger')}
              className="text-blue-600 hover:underline font-semibold cursor-pointer"
            >
              Kiểm tra sổ cái
            </button>
          </div>
        </section>
      </div>

      {/* Band 4: Financial Breakdown (P = N + F - B - R - V) & Obligation Pipeline */}
      <section
        aria-labelledby="financial-model-heading"
        className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      >
        <div className="p-6 pb-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 id="financial-model-heading" className="text-base font-bold text-slate-900">
              Cấu trúc Dòng tiền & Vòng đời Nghĩa vụ Chi trả
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Phân tách hoa hồng đối tác, quỹ tài trợ thương hiệu, nghĩa vụ hoàn tiền và phần giữ lại của nền tảng
            </p>
          </div>
          <div className="text-xs font-mono tabular-nums text-slate-700 whitespace-nowrap shrink-0">
            Công thức chuẩn: P = N + F - B - R - V (VNĐ)
          </div>
        </div>

        {/* 8-Column Accounting Equation Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 divide-y md:divide-y-0 md:divide-x divide-slate-200 border-b border-slate-200 text-xs">
          <div className="p-4">
            <div className="text-slate-500 mb-1">Hoa hồng gộp (C)</div>
            <div className="font-mono tabular-nums font-bold text-slate-900 text-sm">
              {metrics.grossCommissionC.toLocaleString('vi-VN')}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 font-mono tabular-nums">
              G × {(metrics.weightedCommRate * 100).toFixed(2)}%
            </div>
          </div>

          <div className="p-4">
            <div className="text-slate-500 mb-1">Khấu trừ (D)</div>
            <div className="font-mono tabular-nums font-bold text-red-600 text-sm">
              -{metrics.deductionsD.toLocaleString('vi-VN')}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Hoàn hủy, đảo bút toán</div>
          </div>

          <div className="p-4 bg-slate-50/80">
            <div className="text-slate-900 font-semibold mb-1">Hoa hồng ròng (N)</div>
            <div className="font-mono tabular-nums font-bold text-blue-700 text-sm">
              {metrics.netCommissionN.toLocaleString('vi-VN')}
            </div>
            <div className="text-[11px] text-slate-600 mt-1 font-mono">N = C - D</div>
          </div>

          <div className="p-4">
            <div className="text-slate-500 mb-1">Tài trợ riêng (F)</div>
            <div className="font-mono tabular-nums font-bold text-emerald-700 text-sm">
              +{metrics.specialFundingF.toLocaleString('vi-VN')}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Ngân sách nhãn hàng</div>
          </div>

          <div className="p-4">
            <div className="text-slate-500 mb-1">Cashback (B)</div>
            <div className="font-mono tabular-nums font-bold text-amber-700 text-sm">
              -{metrics.cashbackPayableB.toLocaleString('vi-VN')}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 font-mono tabular-nums">
              {cashbackShare}% nguồn (N+F)
            </div>
          </div>

          <div className="p-4">
            <div className="text-slate-500 mb-1">Referral F1 (R)</div>
            <div className="font-mono tabular-nums font-bold text-slate-900 text-sm">
              -{metrics.referralCommissionR.toLocaleString('vi-VN')}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 font-mono tabular-nums">
              {(systemConfig.directReferralCommissionPercent * 100).toFixed(0)}% Net
            </div>
          </div>

          <div className="p-4">
            <div className="text-slate-500 mb-1">Biến phí & DP (V)</div>
            <div className="font-mono tabular-nums font-bold text-slate-700 text-sm">
              -{metrics.variableCostV.toLocaleString('vi-VN')}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 font-mono tabular-nums">
              {variableShare}% dự phòng PG
            </div>
          </div>

          <div className="p-4 bg-blue-50/50">
            <div className="text-blue-950 font-semibold mb-1">Phần giữ lại (P)</div>
            <div className="font-mono tabular-nums font-bold text-emerald-700 text-sm">
              {metrics.platformRemainingP.toLocaleString('vi-VN')}
            </div>
            <div className="text-[11px] text-blue-800 mt-1 font-mono tabular-nums">
              {platformShare}% nguồn (N+F)
            </div>
          </div>
        </div>

        {/* Allocation Proportion Bar + 4-Stage Obligation Lifecycle */}
        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-800">Tỷ trọng phân bổ nguồn thu (N + F)</span>
              <div className="flex flex-wrap items-center gap-4 text-slate-600 font-mono tabular-nums">
                <span>Cashback {cashbackShare}%</span>
                <span>Referral {referralShare}%</span>
                <span>Biến phí {variableShare}%</span>
                <span className="font-bold text-emerald-700">Nền tảng {platformShare}%</span>
              </div>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
              <div style={{ width: `${cashbackShare}%` }} className="bg-amber-500 h-full" />
              <div style={{ width: `${referralShare}%` }} className="bg-slate-600 h-full" />
              <div style={{ width: `${variableShare}%` }} className="bg-slate-300 h-full" />
              <div style={{ width: `${platformShare}%` }} className="bg-blue-600 h-full" />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-4 text-xs">
              <span className="font-semibold text-slate-900">
                Vòng đời Nghĩa vụ Chi trả Cashback & Referral
              </span>
              <span className="text-slate-500">
                Quy tắc khóa sổ: Số dư PENDING chỉ kết chuyển sang AVAILABLE sau chu kỳ holding {systemConfig.holdingPeriodDays} ngày
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border border-slate-200 rounded-xl overflow-hidden text-xs">
              <div className="p-4">
                <div className="flex items-center justify-between text-slate-600 font-medium">
                  <span>PENDING · Chờ đối tác chốt</span>
                  <Clock className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-2">
                  {metrics.pendingObligations.toLocaleString('vi-VN')} đ
                </div>
                <div className="text-[11px] text-slate-500 mt-1 font-mono tabular-nums">
                  {Math.round((metrics.pendingObligations / obligationTotal) * 100)}% tổng vòng đời
                </div>
              </div>

              <div className="p-4">
                <div className="flex items-center justify-between text-slate-600 font-medium">
                  <span>CONFIRMED · Đang holding</span>
                  <CheckCircle2 className="w-4 h-4 text-blue-600" />
                </div>
                <div className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-2">
                  {metrics.confirmedObligations.toLocaleString('vi-VN')} đ
                </div>
                <div className="text-[11px] text-slate-500 mt-1 font-mono tabular-nums">
                  {Math.round((metrics.confirmedObligations / obligationTotal) * 100)}% chờ hết hạn trả hàng
                </div>
              </div>

              <div className="p-4 bg-emerald-50/40">
                <div className="flex items-center justify-between text-emerald-900 font-semibold">
                  <span>AVAILABLE · Khả dụng rút</span>
                  <Wallet className="w-4 h-4 text-emerald-700" />
                </div>
                <div className="text-lg font-bold font-mono tabular-nums text-emerald-800 mt-2">
                  {metrics.availableObligations.toLocaleString('vi-VN')} đ
                </div>
                <div className="text-[11px] text-emerald-700 mt-1 font-mono tabular-nums">
                  Ngưỡng tối thiểu {systemConfig.minPayoutThreshold.toLocaleString('vi-VN')} đ
                </div>
              </div>

              <div className="p-4">
                <div className="flex items-center justify-between text-slate-600 font-medium">
                  <span>PAID · Đã giải ngân</span>
                  <CheckCircle2 className="w-4 h-4 text-slate-700" />
                </div>
                <div className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-2">
                  {metrics.paidObligations.toLocaleString('vi-VN')} đ
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  Thanh toán qua Napas / VietQR 24/7
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 5: Bottom Intelligence Split — Top Partners (5 cols) + Recent Ledger/Tx Activity Table (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Top Partners Leaderboard */}
        <section
          aria-labelledby="top-partners-heading"
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 id="top-partners-heading" className="text-base font-bold text-slate-900">
                  Top Đối tác Đóng góp GMV
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Xếp hạng doanh thu & tình trạng webhook trực tiếp
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('partners')}
                className="text-xs text-blue-600 hover:underline font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Tất cả ({partners.length})
              </button>
            </div>

            {sortedPartners.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                Chưa có dữ liệu đối tác nào từ máy chủ.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {sortedPartners.map((p, idx) => {
                  const pct = Math.min(100, Math.round((p.totalGmv / topPartnerGmv) * 100));
                  return (
                    <div key={p.id} className="py-3.5 text-xs space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono tabular-nums text-slate-400 font-medium">
                            0{idx + 1}.
                          </span>
                          <Store className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="font-semibold text-slate-900 truncate">{p.name}</span>
                        </div>
                        <span className="font-mono tabular-nums font-bold text-slate-900 shrink-0">
                          {(p.totalGmv / 1_000_000_000).toFixed(2)} Tỷ
                        </span>
                      </div>

                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            idx === 0 ? 'bg-blue-600' : idx === 1 ? 'bg-slate-700' : 'bg-slate-400'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono tabular-nums">
                        <span>
                          {p.totalOrders.toLocaleString('vi-VN')} đơn · HH {(p.defaultCommissionRate * 100).toFixed(1)}%
                        </span>
                        <span
                          className={`font-sans font-medium ${
                            p.webhookStatus === 'HEALTHY' ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {p.webhookStatus === 'HEALTHY' ? 'Webhook ổn định' : 'Webhook suy giảm'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Live Transactions & Audit Trail Table */}
        <section
          aria-labelledby="activity-feed-heading"
          className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h3 id="activity-feed-heading" className="text-base font-bold text-slate-900">
                  Biến động Giao dịch & Nhật ký Quản trị
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Bản ghi mới nhất đồng bộ trực tiếp từ API backend
                </p>
              </div>

              <div className="flex items-center gap-3 self-start sm:self-auto">
                <div className="inline-flex rounded-lg bg-slate-100 p-1 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => setActivityTab('transactions')}
                    className={`px-3 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activityTab === 'transactions'
                        ? 'bg-white text-slate-900 shadow-xs font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Giao dịch ({transactions.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivityTab('audit')}
                    className={`px-3 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activityTab === 'audit'
                        ? 'bg-white text-slate-900 shadow-xs font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Audit Log ({auditLogs.length})
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab(activityTab === 'transactions' ? 'reconciliation' : 'audit')}
                  className="text-xs text-blue-600 hover:underline font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Chi tiết
                </button>
              </div>
            </div>

            {activityTab === 'transactions' ? (
              transactions.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  Chưa có giao dịch phát sinh nào từ hệ thống đối soát.
                </div>
              ) : (
                <div className="overflow-x-auto -mx-2 px-2">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 text-slate-500 font-semibold">
                      <tr>
                        <th className="py-2.5 pr-3">Mã GD / Khách hàng</th>
                        <th className="py-2.5 px-3">Đối tác</th>
                        <th className="py-2.5 px-3 text-right">GMV</th>
                        <th className="py-2.5 px-3 text-right">Cashback</th>
                        <th className="py-2.5 pl-3 text-right">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {transactions.slice(0, 6).map(tx => (
                        <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-2.5 pr-3">
                            <div className="font-mono tabular-nums font-semibold text-slate-900">{tx.id}</div>
                            <div className="text-[11px] text-slate-500 truncate max-w-[150px]">{tx.userName}</div>
                          </td>
                          <td className="py-2.5 px-3 text-slate-700">{tx.partnerName}</td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                            {tx.gmv.toLocaleString('vi-VN')} đ
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-emerald-700 font-medium">
                            +{tx.cashbackExpected.toLocaleString('vi-VN')} đ
                          </td>
                          <td className="py-2.5 pl-3 text-right font-medium whitespace-nowrap">
                            <span
                              className={
                                tx.status === 'CONFIRMED'
                                  ? 'text-emerald-700'
                                  : tx.status === 'REVERSED' || tx.status === 'REJECTED'
                                  ? 'text-red-700'
                                  : 'text-amber-700'
                              }
                            >
                              {tx.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            ) : auditLogs.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                Chưa có bản ghi nhật ký hoạt động quản trị nào.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {auditLogs.slice(0, 6).map(log => (
                  <div key={log.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-slate-900">{log.actorName}</span>
                        <span className="text-slate-400">·</span>
                        <span className="font-mono text-blue-700 font-medium">{log.action}</span>
                        <span className="text-slate-400">·</span>
                        <span className="font-mono text-slate-600">{log.entityId}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{log.reason}</div>
                    </div>
                    <span className="font-mono tabular-nums text-[11px] text-slate-500 shrink-0">
                      {log.timestamp.slice(11, 19) || log.timestamp}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
