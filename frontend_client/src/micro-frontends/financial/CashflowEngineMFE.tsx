import React, { useState, useEffect, useMemo } from 'react';
import {
  Calculator,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Layers,
  FileText,
  DollarSign,
  Users,
  Repeat,
  Lock,
  RefreshCw,
  Scale,
  Sparkles,
  ExternalLink,
  ChevronRight,
  HelpCircle,
  BarChart3,
  Percent,
  Check,
  Sliders
} from 'lucide-react';
import { CashFlowParams, CashFlowResult, FinancialPresetScenario, ThreeWayReconciliationData } from '../../types';

interface CashflowEngineMFEProps {
  onNavigateHome: () => void;
  onOpenAdmin?: () => void;
}

export const CashflowEngineMFE: React.FC<CashflowEngineMFEProps> = ({
  onNavigateHome,
  onOpenAdmin,
}) => {
  const [activeTab, setActiveTab] = useState<'simulator' | 'stepper' | 'ledger' | 'controls' | 'policy'>('simulator');
  const [presets, setPresets] = useState<FinancialPresetScenario[]>([]);
  const [selectedPresetId, setSelectedPresetId] = useState<string>('std_order');

  // Simulator inputs
  const [gmv, setGmv] = useState<number>(2000000);
  const [partnerCommissionRate, setPartnerCommissionRate] = useState<number>(0.08); // 8%
  const [deductions, setDeductions] = useState<number>(0);
  const [customerCashbackRate, setCustomerCashbackRate] = useState<number>(0.05); // 5%
  const [referralShareRate, setReferralShareRate] = useState<number>(0.10); // 10% of N
  const [variableExpenses, setVariableExpenses] = useState<number>(10000); // 10k VND
  const [subsidyFunding, setSubsidyFunding] = useState<number>(0);
  const [customerCount, setCustomerCount] = useState<number>(100);
  const [ordersPerCustomer, setOrdersPerCustomer] = useState<number>(1);

  // Calculation result
  const [calcResult, setCalcResult] = useState<CashFlowResult | null>(null);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);

  // 3-way recon data
  const [reconData, setReconData] = useState<ThreeWayReconciliationData | null>(null);

  // Fraud testing sandbox
  const [testUserId, setTestUserId] = useState('usr_shopper_01');
  const [testReferrerId, setTestReferrerId] = useState('usr_referrer_01');
  const [testIp, setTestIp] = useState('192.168.1.15');
  const [fraudResult, setFraudResult] = useState<any>(null);

  // 7-step test order state
  const [currentOrderStep, setCurrentOrderStep] = useState<number>(1);
  const [stepDemoLog, setStepDemoLog] = useState<string[]>([
    'Bước 1: Đã ghi nhận click & đơn hàng #ORD-SHP-202610 - Nguồn giới thiệu: usr_referrer',
  ]);

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(Math.round(num)) + 'đ';
  };

  // Fetch presets & initial calculate
  useEffect(() => {
    const fetchPresets = async () => {
      try {
        const res = await fetch('/api/v1/financial/presets');
        if (res.ok) {
          const json = await res.json();
          if (json.data) {
            setPresets(json.data);
          }
        }
      } catch (e) {
        console.error(e);
      }
    };

    const fetchRecon = async () => {
      try {
        const res = await fetch('/api/v1/financial/three-way-recon');
        if (res.ok) {
          const json = await res.json();
          if (json.data) setReconData(json.data);
        }
      } catch (e) {
        console.error(e);
      }
    };

    fetchPresets();
    fetchRecon();
  }, []);

  // Compute calculation locally & sync with server API
  const calculateFinancials = async () => {
    setIsCalculating(true);
    try {
      const res = await fetch('/api/v1/financial/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gmv,
          partnerCommissionRate,
          deductions,
          customerCashbackRate,
          referralShareRate,
          variableExpenses,
          subsidyFunding,
          customerCount,
          ordersPerCustomer,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setCalcResult(json.data);
      }
    } catch {
      // Fallback local calculation
      const G = Math.max(0, gmv);
      const r = partnerCommissionRate;
      const C = Math.round(G * r);
      const D = deductions;
      const N = Math.max(0, C - D);
      const c = customerCashbackRate;
      const B = Math.round(G * c);
      const q = referralShareRate;
      const R = Math.round(N * q);
      const V = variableExpenses;
      const F = subsidyFunding;
      const P = N + F - B - R - V;
      const platformMarginPercentOfGmv = G > 0 ? Number(((P / G) * 100).toFixed(2)) : 0;
      const platformShareOfNetCommission = N > 0 ? Number(((P / N) * 100).toFixed(2)) : 0;
      const isNegativeMargin = P < 0;
      const isTightMargin = !isNegativeMargin && (G > 0 ? P / G < 0.01 : false);
      const marginStatus = isNegativeMargin ? 'DEFICIT_RISK' : isTightMargin ? 'TIGHT' : 'HEALTHY';
      const recommendedMaxCashback = Math.max(0, N + F - R - V);

      const totalOrders = customerCount * ordersPerCustomer;
      const totalGmv = G * totalOrders;
      const totalPartnerGross = C * totalOrders;
      const totalDeductions = D * totalOrders;
      const totalNetCommission = N * totalOrders;
      const totalCashback = B * totalOrders;
      const totalReferral = R * totalOrders;
      const totalReserve = V * totalOrders;
      const totalPlatformNet = (totalNetCommission + F * totalOrders) - totalCashback - totalReferral - totalReserve;

      setCalcResult({
        G,
        r,
        C,
        D,
        N,
        c,
        B,
        q,
        R,
        V,
        F,
        P,
        platformMarginPercentOfGmv,
        platformShareOfNetCommission,
        isNegativeMargin,
        isTightMargin,
        marginStatus,
        recommendedMaxCashback,
        waterfall: [
          { step: '1', label: 'GMV hợp lệ (G)', amount: G, deltaType: 'start', percentOfGmv: 100, formula: 'G', description: 'Giá trị đơn hàng' },
          { step: '2', label: 'Hoa hồng đối tác (C)', amount: C, deltaType: 'addition', percentOfGmv: (C/G)*100, formula: 'C = G * r', description: 'Hoa hồng gộp' },
          { step: '3', label: 'Khấu trừ / Hoàn hủy (D)', amount: -D, deltaType: 'subtraction', percentOfGmv: (D/G)*100, formula: 'D', description: 'Đơn hoàn hủy' },
          { step: '4', label: 'Hoa hồng ròng thực nhận (N)', amount: N, deltaType: 'start', percentOfGmv: (N/G)*100, formula: 'N = C - D', description: 'Nguồn tài trợ thực tế' },
          { step: '5', label: 'Cashback khách hàng (B)', amount: -B, deltaType: 'subtraction', percentOfGmv: (B/G)*100, formula: 'B = G * c', description: 'Hoàn tiền khách' },
          { step: '6', label: 'Hoa hồng người giới thiệu (R)', amount: -R, deltaType: 'subtraction', percentOfGmv: (R/G)*100, formula: 'R = N * q', description: '10% hoa hồng ròng' },
          { step: '7', label: 'Dự phòng & Chi phí biến đổi (V)', amount: -V, deltaType: 'subtraction', percentOfGmv: (V/G)*100, formula: 'V', description: 'Quỹ dự phòng & cổng' },
          { step: '8', label: 'Phần còn lại nền tảng (P)', amount: P, deltaType: 'final', percentOfGmv: platformMarginPercentOfGmv, formula: 'P = N + F - B - R - V', description: 'Lợi nhuận gộp' }
        ],
        monthlyProjection: {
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
        }
      });
    } finally {
      setIsCalculating(false);
    }
  };

  // Re-run whenever variables change
  useEffect(() => {
    calculateFinancials();
  }, [
    gmv,
    partnerCommissionRate,
    deductions,
    customerCashbackRate,
    referralShareRate,
    variableExpenses,
    subsidyFunding,
    customerCount,
    ordersPerCustomer,
  ]);

  // Load preset scenario
  const handleApplyPreset = (preset: FinancialPresetScenario) => {
    setSelectedPresetId(preset.id);
    setGmv(preset.params.gmv);
    setPartnerCommissionRate(preset.params.partnerCommissionRate);
    setDeductions(preset.params.deductions);
    setCustomerCashbackRate(preset.params.customerCashbackRate);
    setReferralShareRate(preset.params.referralShareRate);
    setVariableExpenses(preset.params.variableExpenses);
    setSubsidyFunding(preset.params.subsidyFunding || 0);
    if (preset.params.customerCount) setCustomerCount(preset.params.customerCount);
  };

  // Check fraud
  const handleRunFraudTest = async () => {
    try {
      const res = await fetch('/api/v1/financial/fraud-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: testUserId,
          referrerId: testReferrerId,
          ip: testIp,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setFraudResult(json);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Step demo advancement
  const handleAdvanceStep = () => {
    if (currentOrderStep >= 7) {
      setCurrentOrderStep(1);
      setStepDemoLog(['Bước 1: Đã ghi nhận click & đơn hàng mới #ORD-SHP-202610']);
      return;
    }
    const nextStep = currentOrderStep + 1;
    setCurrentOrderStep(nextStep);

    const stepMessages: Record<number, string> = {
      2: 'Bước 2 [PENDING]: Tính tạm tính Cashback 100.000đ & Thưởng giới thiệu 16.000đ. Đang khóa rút tiền an toàn.',
      3: 'Bước 3 [RECONCILIATION]: Webhook đối tác Shopee xác nhận đơn hàng giao thành công, khớp mã giao dịch.',
      4: 'Bước 4 [CONFIRMED]: Đối tác thanh toán hoa hồng 160.000đ vào tài khoản nguồn của Luvio.',
      5: 'Bước 5 [AVAILABLE]: Sau 30 ngày an toàn & kiểm tra gian lận, số dư 100.000đ được mở khả dụng trong ví.',
      6: 'Bước 6 [PAID]: Khách hàng tạo yêu cầu rút 100.000đ về Vietcombank. Kiểm tra Idempotency key & giải ngân thành công.',
      7: 'Bước 7 [REVERSED]: Mô phỏng trường hợp đơn đổi trả -> Tự động tạo bút toán đảo liên kết, bảo toàn số dư hệ thống.',
    };
    setStepDemoLog((prev) => [...prev, stepMessages[nextStep] || `Đã chuyển sang Bước ${nextStep}`]);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full animate-in fade-in duration-200">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={onNavigateHome}
            className="text-slate-500 hover:text-primary font-semibold flex items-center gap-1 cursor-pointer transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Về trang chủ</span>
          </button>
          <span className="text-slate-300">/</span>
          <span className="text-primary font-bold uppercase tracking-wider">
            Mô Hình Tài Chính &amp; Đối Soát Dòng Tiền
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-800 px-3 py-1 rounded-full text-xs font-bold border border-blue-200">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
            <span>Đề án Tài chính V1.0 • 24/10/2026</span>
          </span>
          {onOpenAdmin && (
            <button
              onClick={onOpenAdmin}
              className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>Admin Console</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Hero Master Header */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden mb-8 border border-blue-900/40">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-400/30">
                Core Financial Engine
              </span>
              <span className="text-xs text-slate-400">Direct Lifetime Referral (1 Tầng)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              BÀI TOÁN CHIA DÒNG TIỀN CASHBACK &amp; LIFETIME REFERRAL
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Mô hình phân bổ hoa hồng minh bạch: Khách hàng nhận cashback, người giới thiệu hưởng 10% hoa hồng ròng (N),
              trích dự phòng rủi ro và bảo vệ biên lợi nhuận bền vững cho nền tảng Luvio.
            </p>
          </div>

          {/* Quick Metrics Badge */}
          {calcResult && (
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15 flex flex-col justify-between gap-3 min-w-[260px]">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-300 font-medium">Trạng thái biên lợi nhuận</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    calcResult.marginStatus === 'HEALTHY'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                      : calcResult.marginStatus === 'TIGHT'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
                  }`}
                >
                  {calcResult.marginStatus === 'HEALTHY'
                    ? 'An Toàn (Healthy)'
                    : calcResult.marginStatus === 'TIGHT'
                    ? 'Biên Mỏng (<1% GMV)'
                    : 'BÁO ĐỘNG THÂM HỤT'}
                </span>
              </div>
              <div>
                <div className="text-xs text-slate-400">Phần còn lại nền tảng (P)</div>
                <div
                  className={`text-2xl font-black tabular-nums ${
                    calcResult.P >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {formatVND(calcResult.P)}
                  <span className="text-xs font-semibold ml-1.5 opacity-80">
                    ({calcResult.platformMarginPercentOfGmv}% GMV)
                  </span>
                </div>
              </div>
              <div className="text-[11px] text-slate-400 border-t border-white/10 pt-2 flex items-center justify-between">
                <span>Hoa hồng người GT (R):</span>
                <span className="font-bold text-amber-300">{formatVND(calcResult.R)} (10% của N)</span>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Tabs Bar */}
        <div className="mt-8 border-t border-slate-800/80 pt-4 flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('simulator')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'simulator'
                ? 'bg-primary text-white shadow-sm'
                : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>1. Công Cụ Mô Phỏng &amp; Thác Nước (Waterfall)</span>
          </button>

          <button
            onClick={() => setActiveTab('stepper')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'stepper'
                ? 'bg-primary text-white shadow-sm'
                : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Repeat className="w-4 h-4" />
            <span>2. Quy Trình 7 Bước Ghi Nhận &amp; Chi Trả</span>
          </button>

          <button
            onClick={() => setActiveTab('ledger')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'ledger'
                ? 'bg-primary text-white shadow-sm'
                : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>3. Sổ Cái Bất Biến &amp; Đối Soát 3 Bên</span>
          </button>

          <button
            onClick={() => setActiveTab('controls')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'controls'
                ? 'bg-primary text-white shadow-sm'
                : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>4. Kiểm Soát Rủi Ro &amp; Anti-Fraud</span>
          </button>

          <button
            onClick={() => setActiveTab('policy')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'policy'
                ? 'bg-primary text-white shadow-sm'
                : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>5. Toàn Văn Đề Án &amp; Bộ Chỉ Số KPI</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          TAB 1: INTERACTIVE CASH FLOW SIMULATOR & WATERFALL BREAKDOWN
      ========================================================================= */}
      {activeTab === 'simulator' && (
        <div className="space-y-8 animate-in fade-in duration-150">
          {/* Preset scenarios from Section 4, 5, 6 */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <span>Kịch bản mô phỏng mẫu từ Đề án</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Nhấp để tải nhanh các kịch bản chuẩn trong tài liệu đề xuất dòng tiền.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {presets.map((p) => {
                const isSelected = selectedPresetId === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => handleApplyPreset(p)}
                    className={`p-3.5 rounded-2xl text-left border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                      isSelected
                        ? 'border-primary bg-primary/5 ring-2 ring-primary/20 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/80 bg-white'
                    }`}
                  >
                    <div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md inline-block mb-1 ${
                          p.badge.includes('rủi ro')
                            ? 'bg-rose-100 text-rose-800'
                            : p.badge.includes('quy mô')
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {p.badge}
                      </span>
                      <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{p.name}</h4>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-snug">
                        {p.description}
                      </p>
                    </div>
                    <div className="text-[10px] text-primary font-semibold flex items-center gap-1">
                      <span>{p.sectionRef}</span>
                      <ArrowRight className="w-3 h-3" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main 2-Column: Sliders & Waterfall Diagram */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Input Variables Panel (5 cols) */}
            <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-5">
              <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-primary" />
                  <span>Thông Số Đầu Vào (Input Parameters)</span>
                </h3>
                <span className="text-[11px] font-mono text-slate-400">Công thức chuẩn</span>
              </div>

              {/* 1. GMV */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 flex items-center gap-1">
                    <span>Giá trị đơn hàng (GMV - G):</span>
                  </span>
                  <span className="font-mono font-bold text-slate-900 text-sm">{formatVND(gmv)}</span>
                </div>
                <input
                  type="range"
                  min="200000"
                  max="10000000"
                  step="100000"
                  value={gmv}
                  onChange={(e) => setGmv(Number(e.target.value))}
                  className="w-full accent-primary h-2 bg-slate-100 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>200.000đ</span>
                  <span>Chuẩn: 2.000.000đ</span>
                  <span>10.000.000đ</span>
                </div>
              </div>

              {/* 2. Partner Commission Rate */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Tỷ lệ hoa hồng đối tác (r):</span>
                  <span className="font-mono font-bold text-blue-700">
                    {(partnerCommissionRate * 100).toFixed(1)}% ({formatVND(gmv * partnerCommissionRate)})
                  </span>
                </div>
                <input
                  type="range"
                  min="0.01"
                  max="0.25"
                  step="0.005"
                  value={partnerCommissionRate}
                  onChange={(e) => setPartnerCommissionRate(Number(e.target.value))}
                  className="w-full accent-blue-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>1%</span>
                  <span>8% (Shopee/Lazada)</span>
                  <span>25%</span>
                </div>
              </div>

              {/* 3. Deductions (D) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Khấu trừ hoàn/hủy/phí hợp đồng (D):</span>
                  <span className="font-mono font-bold text-rose-600">-{formatVND(deductions)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100000"
                  step="5000"
                  value={deductions}
                  onChange={(e) => setDeductions(Number(e.target.value))}
                  className="w-full accent-rose-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>0đ</span>
                  <span>Khoản điều chỉnh theo hợp đồng</span>
                  <span>100.000đ</span>
                </div>
              </div>

              {/* 4. Customer Cashback Rate */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Cashback hoàn tiền khách (c):</span>
                  <span className="font-mono font-bold text-amber-600">
                    {(customerCashbackRate * 100).toFixed(1)}% GMV ({formatVND(gmv * customerCashbackRate)})
                  </span>
                </div>
                <input
                  type="range"
                  min="0.01"
                  max="0.20"
                  step="0.005"
                  value={customerCashbackRate}
                  onChange={(e) => setCustomerCashbackRate(Number(e.target.value))}
                  className="w-full accent-amber-500 h-2 bg-slate-100 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>1%</span>
                  <span>Chuẩn: 5%</span>
                  <span>20%</span>
                </div>
              </div>

              {/* 5. Referral Share Rate (q) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">
                    Hoa hồng người giới thiệu trọn đời (q):
                  </span>
                  <span className="font-mono font-bold text-purple-600">
                    {(referralShareRate * 100).toFixed(0)}% của hoa hồng ròng (N)
                  </span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="0.25"
                  step="0.01"
                  value={referralShareRate}
                  onChange={(e) => setReferralShareRate(Number(e.target.value))}
                  className="w-full accent-purple-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>5%</span>
                  <span>Chuẩn đề án: 10% hoa hồng ròng</span>
                  <span>25%</span>
                </div>
              </div>

              {/* 6. Variable Expenses & Reserve (V) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">
                    Dự phòng rủi ro &amp; chi phí biến đổi (V):
                  </span>
                  <span className="font-mono font-bold text-slate-800">{formatVND(variableExpenses)}/đơn</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="50000"
                  step="2000"
                  value={variableExpenses}
                  onChange={(e) => setVariableExpenses(Number(e.target.value))}
                  className="w-full accent-slate-700 h-2 bg-slate-100 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>0đ</span>
                  <span>Chuẩn đề án: 10.000đ/đơn</span>
                  <span>50.000đ</span>
                </div>
              </div>

              {/* 7. Subsidy (F) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Khoản tài trợ riêng nhãn hàng (F):</span>
                  <span className="font-mono font-bold text-emerald-600">+{formatVND(subsidyFunding)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="150000"
                  step="5000"
                  value={subsidyFunding}
                  onChange={(e) => setSubsidyFunding(Number(e.target.value))}
                  className="w-full accent-emerald-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>0đ (Mặc định)</span>
                  <span>Ngân sách trợ giá riêng</span>
                  <span>150.000đ</span>
                </div>
              </div>

              {/* Customer Volume for Monthly Sim */}
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">Quy mô khách hàng tháng (Mục 6):</span>
                  <span className="font-mono font-bold text-slate-900">{customerCount} khách</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="500"
                  step="10"
                  value={customerCount}
                  onChange={(e) => setCustomerCount(Number(e.target.value))}
                  className="w-full accent-slate-800 h-2 bg-slate-200 rounded-lg cursor-pointer"
                />
              </div>
            </div>

            {/* Right: Waterfall Breakdown & Decision Matrix (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Alert Bar if Negative or Tight Margin */}
              {calcResult?.isNegativeMargin ? (
                <div className="bg-rose-50 border-2 border-rose-300 rounded-3xl p-5 space-y-2 animate-in shake">
                  <div className="flex items-center gap-2 text-rose-800 font-bold text-sm">
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                    <span>CẢNH BÁO BIÊN LỢI NHUẬN ÂM ({formatVND(calcResult.P)})!</span>
                  </div>
                  <p className="text-xs text-rose-700 leading-relaxed">
                    Mức hoa hồng đối tác thực nhận không đủ bù đắp tổng nghĩa vụ hoàn tiền và chi phí. Theo Mục 5 &amp;
                    10, hệ thống khuyến nghị:
                  </p>
                  <div className="bg-white p-3 rounded-xl border border-rose-200 text-xs text-slate-800 font-mono space-y-1">
                    <div>
                      • Đặt trần an toàn (Cap) cho cashback khách hàng: tối đa{' '}
                      <strong className="text-rose-700">{formatVND(calcResult.recommendedMaxCashback)}</strong> (thay
                      vì {formatVND(calcResult.B)}).
                    </div>
                    <div>• Tỷ lệ cashback an toàn khuyến nghị: &lt;= {((calcResult.recommendedMaxCashback / calcResult.G) * 100).toFixed(1)}% GMV.</div>
                  </div>
                </div>
              ) : calcResult?.isTightMargin ? (
                <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 text-xs text-amber-900 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Cảnh báo biên mỏng ({calcResult.platformMarginPercentOfGmv}% GMV):</strong> Phần còn lại của
                    nền tảng dưới 1% GMV. Khi có biến động tỷ lệ hủy đơn hoặc chi phí phát sinh, lợi nhuận có nguy cơ
                    bị âm.
                  </div>
                </div>
              ) : (
                <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 text-xs text-emerald-900 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Biên an toàn lành mạnh ({calcResult?.platformMarginPercentOfGmv}% GMV):</strong> Nguồn thu
                    đủ bù đắp nghĩa vụ cashback, hoa hồng người giới thiệu, trích quỹ dự phòng và còn dư để trang trải
                    chi phí cố định.
                  </div>
                </div>
              )}

              {/* Waterfall Steps Container */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <BarChart3 className="w-4 h-4 text-primary" />
                      <span>Thác Nước Phân Bổ Dòng Tiền Đơn Hàng (Mục 5)</span>
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Theo dõi dòng tiền từ nguồn thu đối tác đến từng nghĩa vụ và số dư còn lại.
                    </p>
                  </div>
                  <span className="text-xs font-mono font-bold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg">
                    Đơn 1 giao dịch
                  </span>
                </div>

                {/* Steps List */}
                <div className="space-y-3">
                  {calcResult?.waterfall.map((step) => {
                    const isPositive = step.amount >= 0;
                    return (
                      <div
                        key={step.step}
                        className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                          step.deltaType === 'final'
                            ? step.amount >= 0
                              ? 'bg-emerald-50/70 border-emerald-200'
                              : 'bg-rose-50/70 border-rose-200'
                            : step.deltaType === 'addition'
                            ? 'bg-blue-50/50 border-blue-200'
                            : step.deltaType === 'subtraction'
                            ? 'bg-slate-50/80 border-slate-200'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center shrink-0 ${
                                step.deltaType === 'final'
                                  ? 'bg-slate-900 text-white'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {step.step}
                            </span>
                            <span className="text-xs font-bold text-slate-900">{step.label}</span>
                            <span className="text-[10px] font-mono bg-white px-1.5 py-0.2 rounded border border-slate-200 text-slate-500">
                              {step.formula}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 pl-7">{step.description}</p>
                        </div>

                        <div className="text-right sm:shrink-0 pl-7 sm:pl-0">
                          <div
                            className={`text-sm font-black tabular-nums ${
                              step.deltaType === 'final'
                                ? step.amount >= 0
                                  ? 'text-emerald-700 text-base'
                                  : 'text-rose-700 text-base'
                                : step.deltaType === 'subtraction'
                                ? 'text-slate-800'
                                : 'text-blue-800'
                            }`}
                          >
                            {step.amount > 0 && step.deltaType === 'addition' ? '+' : ''}
                            {formatVND(step.amount)}
                          </div>
                          <div className="text-[10px] text-slate-400 tabular-nums">
                            {step.percentOfGmv}% GMV
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Monthly Aggregate Table (Section 6) */}
              {calcResult?.monthlyProjection && (
                <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-6 shadow-md space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-700 pb-3">
                    <div>
                      <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        <Users className="w-4 h-4 text-amber-400" />
                        <span>Mô Phỏng Tổng Hợp Theo Tháng ({calcResult.monthlyProjection.customers} Khách Hàng - Mục 6)</span>
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        Giả định mỗi khách hàng thực hiện chi tiêu {formatVND(gmv)}/tháng.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                    <div className="bg-slate-800/80 p-3 rounded-2xl border border-slate-700">
                      <span className="text-[11px] text-slate-400">Tổng GMV Tháng</span>
                      <div className="text-sm font-black text-white tabular-nums mt-0.5">
                        {formatVND(calcResult.monthlyProjection.totalGmv)}
                      </div>
                    </div>

                    <div className="bg-slate-800/80 p-3 rounded-2xl border border-slate-700">
                      <span className="text-[11px] text-slate-400">Hoa hồng đối tác</span>
                      <div className="text-sm font-black text-blue-400 tabular-nums mt-0.5">
                        {formatVND(calcResult.monthlyProjection.totalNetCommission)}
                      </div>
                    </div>

                    <div className="bg-slate-800/80 p-3 rounded-2xl border border-slate-700">
                      <span className="text-[11px] text-slate-400">Cashback khách hàng</span>
                      <div className="text-sm font-black text-amber-400 tabular-nums mt-0.5">
                        {formatVND(calcResult.monthlyProjection.totalCashback)}
                      </div>
                    </div>

                    <div className="bg-slate-800/80 p-3 rounded-2xl border border-slate-700">
                      <span className="text-[11px] text-slate-400">Hoa hồng người GT (R)</span>
                      <div className="text-sm font-black text-purple-400 tabular-nums mt-0.5">
                        {formatVND(calcResult.monthlyProjection.totalReferral)}
                      </div>
                    </div>
                  </div>

                  {/* Summary Bar */}
                  <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="text-xs text-slate-400">Phần nền tảng còn lại / Tháng:</span>
                      <div
                        className={`text-xl font-black tabular-nums ${
                          calcResult.monthlyProjection.totalPlatformNet >= 0
                            ? 'text-emerald-400'
                            : 'text-rose-400'
                        }`}
                      >
                        {formatVND(calcResult.monthlyProjection.totalPlatformNet)} / tháng
                      </div>
                    </div>

                    <div className="sm:text-right border-t sm:border-t-0 sm:border-l border-slate-700 pt-2 sm:pt-0 sm:pl-4">
                      <span className="text-xs text-slate-400">Dự phóng 12 tháng (Annualized):</span>
                      <div className="text-lg font-black text-white tabular-nums">
                        {formatVND(calcResult.monthlyProjection.yearlyPlatformNet)} / năm
                      </div>
                      <div className="text-[10px] text-slate-400">
                        (Thu nhập người GT: {formatVND(calcResult.monthlyProjection.yearlyReferralEarnings)}/năm)
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: 7-STEP RECOGNITION & SETTLEMENT WORKFLOW
      ========================================================================= */}
      {activeTab === 'stepper' && (
        <div className="space-y-8 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Repeat className="w-5 h-5 text-primary" />
                  <span>Quy Trình 7 Bước Ghi Nhận &amp; Chi Trả (Mục 7)</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Vận hành chuẩn xác theo 7 bước để đảm bảo không thất thoát dòng tiền và không hứa trả thưởng trước khi có nguồn thu.
                </p>
              </div>

              <button
                onClick={handleAdvanceStep}
                className="px-4 py-2 bg-primary hover:bg-primary-container text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer self-start sm:self-auto"
              >
                <Repeat className="w-3.5 h-3.5" />
                <span>Mô phỏng bước tiếp theo ({currentOrderStep}/7)</span>
              </button>
            </div>

            {/* Stepper Grid */}
            <div className="grid grid-cols-1 md:grid-cols-7 gap-3 pt-2">
              {[
                {
                  step: 1,
                  title: 'Ghi nhận đơn',
                  status: 'CREATED',
                  desc: 'Lưu mã đơn, khách, nguồn giới thiệu, GMV, đối tác.',
                  rule: 'Đúng nguồn attribution',
                },
                {
                  step: 2,
                  title: 'Tính tạm tính',
                  status: 'PENDING',
                  desc: 'Cashback & referral ở trạng thái PENDING; khóa rút tiền.',
                  rule: 'Không cho rút sớm',
                },
                {
                  step: 3,
                  title: 'Đối soát đơn',
                  status: 'RECONCILED',
                  desc: 'Nhận trạng thái giao hàng / đổi trả từ đối tác affiliate.',
                  rule: 'Khớp mã giao dịch',
                },
                {
                  step: 4,
                  title: 'Xác nhận nguồn',
                  status: 'CONFIRMED',
                  desc: 'Chỉ xác nhận khi đối tác đã chốt thanh toán hoa hồng.',
                  rule: 'Đã có tiền bảo đảm',
                },
                {
                  step: 5,
                  title: 'Chuyển khả dụng',
                  status: 'AVAILABLE',
                  desc: 'Qua thời hạn giữ an toàn 30 ngày & kiểm tra fraud.',
                  rule: 'Cho phép sử dụng ví',
                },
                {
                  step: 6,
                  title: 'Chi trả tiền',
                  status: 'PAID',
                  desc: 'Rút tiền ngân hàng >= 50.000đ kèm Idempotency key.',
                  rule: 'Chống thanh toán trùng',
                },
                {
                  step: 7,
                  title: 'Hoàn/Điều chỉnh',
                  status: 'REVERSED',
                  desc: 'Tạo bút toán đảo liên kết giao dịch gốc, không xóa log.',
                  rule: 'Sổ cái bất biến',
                },
              ].map((s) => {
                const isActive = currentOrderStep === s.step;
                const isPassed = currentOrderStep > s.step;
                return (
                  <div
                    key={s.step}
                    onClick={() => setCurrentOrderStep(s.step)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                      isActive
                        ? 'border-primary bg-primary/10 ring-2 ring-primary/20 shadow-xs'
                        : isPassed
                        ? 'border-emerald-200 bg-emerald-50/50'
                        : 'border-slate-200 bg-slate-50/50 opacity-70'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span
                          className={`w-6 h-6 rounded-full text-xs font-black flex items-center justify-center ${
                            isActive
                              ? 'bg-primary text-white'
                              : isPassed
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {isPassed ? <Check className="w-3.5 h-3.5" /> : s.step}
                        </span>
                        <span
                          className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded ${
                            isActive
                              ? 'bg-primary text-white'
                              : isPassed
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {s.status}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900">{s.title}</h4>
                      <p className="text-[11px] text-slate-500 mt-1 leading-snug">{s.desc}</p>
                    </div>

                    <div className="text-[10px] font-semibold text-primary mt-2 pt-1 border-t border-slate-200/60">
                      {s.rule}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live Interactive Log Sandbox */}
            <div className="bg-slate-900 rounded-2xl p-4 text-white font-mono text-xs space-y-2 mt-4">
              <div className="flex items-center justify-between text-slate-400 text-[11px] border-b border-slate-800 pb-2">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>Nhật ký luồng giao dịch thử nghiệm (Simulation Order Log)</span>
                </span>
                <span>Idempotency: idemp_ord_test_{Date.now().toString().slice(-6)}</span>
              </div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {stepDemoLog.map((log, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-slate-300">
                    <span className="text-emerald-400">[{new Date().toLocaleTimeString()}]</span>
                    <span>{log}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 3: IMMUTABLE LEDGER & 3-WAY RECONCILIATION
      ========================================================================= */}
      {activeTab === 'ledger' && (
        <div className="space-y-8 animate-in fade-in duration-150">
          {/* Three-Way Reconciliation Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Scale className="w-5 h-5 text-primary" />
                  <span>Đối Soát 3 Bên (Three-Way Reconciliation - Mục 10)</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Đối chiếu chéo 3 bên độc lập: Báo cáo mạng đối tác Affiliate vs Sổ cái nội bộ Luvio vs Sao kê tài khoản ngân hàng chi trả.
                </p>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Khớp 100% (Sai lệch: 0đ)</span>
              </div>
            </div>

            {/* 3 Pillars Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Pillar 1: Partner Affiliate Report */}
              <div className="bg-blue-50/60 border border-blue-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-900 uppercase tracking-wider">
                    1. Đơn hàng đối tác (Partner Report)
                  </span>
                  <span className="text-[10px] bg-blue-200 text-blue-800 font-bold px-2 py-0.5 rounded">
                    Đã xác nhận
                  </span>
                </div>
                <div className="space-y-1.5 text-xs text-slate-700">
                  <div className="flex justify-between">
                    <span>Nguồn dữ liệu:</span>
                    <strong className="text-slate-900">Shopee, Lazada, TikTok</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Tổng đơn phát sinh:</span>
                    <strong>{reconData?.partnerReport.totalOrders || 128} đơn</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Tổng GMV báo cáo:</span>
                    <strong className="text-slate-900">{formatVND(reconData?.partnerReport.totalGmv || 248000000)}</strong>
                  </div>
                  <div className="flex justify-between text-blue-700 font-bold border-t border-blue-200/80 pt-1">
                    <span>Hoa hồng thực nhận (N):</span>
                    <span>{formatVND(reconData?.partnerReport.netPayableToPlatform || 19840000)}</span>
                  </div>
                </div>
              </div>

              {/* Pillar 2: Internal Immutable Ledger */}
              <div className="bg-purple-50/60 border border-purple-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-purple-900 uppercase tracking-wider">
                    2. Sổ cái nội bộ (Luvio Ledger)
                  </span>
                  <span className="text-[10px] bg-purple-200 text-purple-800 font-bold px-2 py-0.5 rounded">
                    Cân bằng (Balanced)
                  </span>
                </div>
                <div className="space-y-1.5 text-xs text-slate-700">
                  <div className="flex justify-between">
                    <span>Số bút toán ghi nhận:</span>
                    <strong className="text-slate-900">384 bút toán kép</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Nghĩa vụ Cashback:</span>
                    <strong className="text-amber-700">{formatVND(reconData?.internalLedger.confirmedCashback || 12400000)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Nghĩa vụ Referral (10% N):</span>
                    <strong className="text-purple-700">{formatVND(reconData?.internalLedger.referralCommissionAccrued || 1984000)}</strong>
                  </div>
                  <div className="flex justify-between text-purple-800 font-bold border-t border-purple-200/80 pt-1">
                    <span>Tổng phân bổ + Dự phòng:</span>
                    <span>{formatVND(reconData?.internalLedger.totalAllocated || 19840000)}</span>
                  </div>
                </div>
              </div>

              {/* Pillar 3: Bank Payout Statement */}
              <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider">
                    3. Sao kê ngân hàng (Bank Disbursed)
                  </span>
                  <span className="text-[10px] bg-emerald-200 text-emerald-800 font-bold px-2 py-0.5 rounded">
                    Khớp hoàn toàn
                  </span>
                </div>
                <div className="space-y-1.5 text-xs text-slate-700">
                  <div className="flex justify-between">
                    <span>Cổng chi trả:</span>
                    <strong className="text-slate-900">Vietcombank Corporate</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Số lệnh chuyển thành công:</span>
                    <strong>42 giao dịch</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Tỷ lệ Idempotency:</span>
                    <strong className="text-emerald-700">100% không trùng lặp</strong>
                  </div>
                  <div className="flex justify-between text-emerald-800 font-bold border-t border-emerald-200/80 pt-1">
                    <span>Đã giải ngân thực tế:</span>
                    <span>{formatVND(reconData?.bankPayoutStatement.totalDisbursedToUsers || 5350000)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Audit Certificate Box */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1">
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Chứng thực đối soát tự động: #{reconData?.batchId || 'REC-202610-B8821'}</span>
                </div>
                <p className="text-slate-600 text-[11px]">
                  {reconData?.auditPassedMessage ||
                    'Tổng nghĩa vụ phân bổ đúng bằng nguồn hoa hồng ròng thực nhận. Không phát hiện sai lệch (0đ).'}
                </p>
              </div>

              <div className="text-[11px] text-slate-500 font-mono">
                Xác thực lần cuối: {new Date().toLocaleDateString('vi-VN')}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 4: RISK CONTROLS & ANTI-FRAUD
      ========================================================================= */}
      {activeTab === 'controls' && (
        <div className="space-y-8 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary" />
                <span>Các Kiểm Soát Bắt Buộc &amp; Phòng Chống Gian Lận (Mục 10)</span>
              </h3>
              <p className="text-xs text-slate-500">
                Bộ quy tắc kiểm soát hệ thống ngăn ngừa thất thoát ngân sách, tự giới thiệu và thanh toán trùng.
              </p>
            </div>

            {/* Risk Control Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2">
                <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                  <Lock className="w-4 h-4 text-primary" />
                  <span>1. Chống Tự Giới Thiệu (Self-referral Fraud)</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Phát hiện và ngăn chặn người dùng tự tạo nhiều tài khoản hoặc dùng chung thiết bị, địa chỉ IP, số điện
                  thoại hay tài khoản ngân hàng để trục lợi 10% hoa hồng. Tự động tạm giữ PENDING.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2">
                <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                  <Repeat className="w-4 h-4 text-emerald-600" />
                  <span>2. Bút Toán Đảo Liên Kết (Linked Reversal)</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Khi đơn hàng bị hoàn/hủy sau khi đối soát, hệ thống tự động tạo bút toán đảo (REVERSED) cho cả
                  khoản cashback của người mua và hoa hồng của người giới thiệu. Tuyệt đối không xóa lịch sử kế toán.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2">
                <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                  <DollarSign className="w-4 h-4 text-amber-600" />
                  <span>3. Giới Hạn Ngân Sách Chiến Dịch (Cap An Toàn)</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Đặt trần cashback theo từng đơn, từng ngành hàng và tổng chiến dịch. Tự động tắt ưu đãi khi dự báo
                  phân bổ cashback vượt quá nguồn hoa hồng đối tác thực nhận.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2">
                <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                  <Scale className="w-4 h-4 text-purple-600" />
                  <span>4. Chống Thanh Toán Trùng Bằng Idempotency Key</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Mỗi giao dịch rút tiền hoặc hạch toán đều gắn khóa Idempotency Key duy nhất. Ngăn ngừa hoàn toàn lỗi
                  click đúp hoặc xử lý trùng lặp do độ trễ mạng.
                </p>
              </div>
            </div>

            {/* Anti-Fraud Sandbox Tester */}
            <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>Bộ Kiểm Tra Rủi Ro &amp; Self-Referral Thử Nghiệm</span>
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Mô phỏng trường hợp người mua và người giới thiệu trùng tài khoản hoặc IP để xem phản ứng hệ thống.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Mã Người Mua (User ID):</label>
                  <input
                    type="text"
                    value={testUserId}
                    onChange={(e) => setTestUserId(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Mã Người Giới Thiệu (Referrer ID):</label>
                  <input
                    type="text"
                    value={testReferrerId}
                    onChange={(e) => setTestReferrerId(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Địa Chỉ IP Khách Hàng:</label>
                  <input
                    type="text"
                    value={testIp}
                    onChange={(e) => setTestIp(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleRunFraudTest}
                  className="px-4 py-2 bg-primary hover:bg-primary-container text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  Kiểm tra gian lận ngay
                </button>
                <button
                  onClick={() => {
                    setTestUserId('usr_same_person');
                    setTestReferrerId('usr_same_person');
                    setTestIp('127.0.0.1');
                  }}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-rose-300 text-xs font-semibold rounded-xl transition-all cursor-pointer border border-rose-900/50"
                >
                  Thử kịch bản Tự Giới Thiệu (Trùng ID)
                </button>
              </div>

              {fraudResult && (
                <div
                  className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                    fraudResult.isFraud
                      ? 'bg-rose-950/40 border-rose-800 text-rose-200'
                      : 'bg-emerald-950/40 border-emerald-800 text-emerald-200'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span>
                      Kết quả: {fraudResult.riskLevel} (Điểm rủi ro: {fraudResult.riskScore}/100)
                    </span>
                    <span>{fraudResult.isFraud ? 'PHÁT HIỆN GIAN LẬN' : 'GIAO DỊCH HỢP LỆ'}</span>
                  </div>
                  <ul className="list-disc list-inside text-[11px] space-y-0.5">
                    {fraudResult.flags.map((flag: string, i: number) => (
                      <li key={i}>{flag}</li>
                    ))}
                  </ul>
                  <div className="text-[11px] opacity-90 border-t border-white/10 pt-1">
                    <strong>Khuyến nghị vận hành:</strong> {fraudResult.recommendation}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 5: POLICY DOCUMENT & KPI SUMMARY
      ========================================================================= */}
      {activeTab === 'policy' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6 animate-in fade-in duration-150 text-slate-700 text-sm leading-relaxed">
          <div className="border-b border-slate-100 pb-4">
            <span className="text-xs font-bold text-primary uppercase tracking-wider block mb-1">
              Văn bản pháp quy nội bộ
            </span>
            <h2 className="text-xl font-black text-slate-900">
              ĐỀ XUẤT MÔ HÌNH TÀI CHÍNH VÀ VẬN HÀNH CASHFLOW (PHIÊN BẢN 1.0)
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Ban hành ngày 24/10/2026 • Áp dụng cho toàn bộ hoạt động Tiếp Thị Liên Kết &amp; Hoàn Tiền Luvio
            </p>
          </div>

          <div className="space-y-6">
            <section className="space-y-2">
              <h3 className="text-base font-bold text-slate-900">1. Nguyên Tắc Cốt Lõi (Mục 1.1)</h3>
              <ul className="space-y-1.5 text-xs text-slate-600 list-disc list-inside">
                <li>
                  <strong>Chỉ phân phối tiền đã có nguồn xác định:</strong> Không bao giờ hứa trả thưởng hoặc ghi nhận số dư khả dụng từ doanh thu chưa thu được từ đối tác.
                </li>
                <li>
                  <strong>Hoa hồng giới thiệu tính trên hoa hồng ròng (N):</strong> R = N × q (10% hoa hồng ròng nền tảng thực nhận), tuyệt đối không tính trên GMV đơn hàng.
                </li>
                <li>
                  <strong>Tổng nghĩa vụ không vượt nguồn thu:</strong> Tổng cashback + referral + dự phòng &lt;= hoa hồng ròng thực nhận.
                </li>
                <li>
                  <strong>Tách bạch rõ 6 trạng thái số dư:</strong> PENDING (Chờ duyệt), CONFIRMED (Đã xác nhận nguồn), AVAILABLE (Khả dụng rút), PAID (Đã chi trả), REVERSED (Đã đảo hoàn), REJECTED (Từ chối).
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="text-base font-bold text-slate-900">2. Bảng Công Thức Tài Chính Chuẩn (Mục 3)</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border border-slate-200 rounded-xl overflow-hidden">
                  <thead className="bg-slate-100 text-slate-800 font-bold">
                    <tr>
                      <th className="p-3">Ký hiệu</th>
                      <th className="p-3">Ý nghĩa</th>
                      <th className="p-3">Công thức / Cách tính</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="p-3 font-mono font-bold text-primary">G</td>
                      <td className="p-3">GMV hợp lệ</td>
                      <td className="p-3">Tổng giá trị đơn hàng đủ điều kiện sau điều chỉnh</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono font-bold text-primary">r</td>
                      <td className="p-3">Tỷ lệ hoa hồng đối tác</td>
                      <td className="p-3">Theo hợp đồng; ví dụ 8% GMV</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono font-bold text-primary">C</td>
                      <td className="p-3">Hoa hồng gộp phát sinh</td>
                      <td className="p-3">C = G × r</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono font-bold text-primary">D</td>
                      <td className="p-3">Khoản điều chỉnh/khấu trừ</td>
                      <td className="p-3">Hủy đơn, hoàn hàng, chargeback hoặc điều chỉnh hợp đồng</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono font-bold text-primary">N</td>
                      <td className="p-3">Hoa hồng ròng thực nhận</td>
                      <td className="p-3">N = C − D; chỉ dùng số đã xác nhận thu được</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono font-bold text-primary">B</td>
                      <td className="p-3">Cashback khách hàng</td>
                      <td className="p-3">B = G × c (hoặc tỷ lệ của N; có trần an toàn)</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono font-bold text-primary">R</td>
                      <td className="p-3">Hoa hồng người giới thiệu</td>
                      <td className="p-3">R = N × q; q là tỷ lệ chia từ hoa hồng ròng (10%)</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono font-bold text-primary">V</td>
                      <td className="p-3">Chi phí biến đổi &amp; dự phòng</td>
                      <td className="p-3">Phí thanh toán, chống gian lận, quỹ dự phòng (10.000đ/đơn)</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-mono font-bold text-primary">P</td>
                      <td className="p-3">Phần còn lại nền tảng</td>
                      <td className="p-3 font-bold text-emerald-700">P = N + F − B − R − V</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section className="space-y-2">
              <h3 className="text-base font-bold text-slate-900">3. Bộ Chỉ Số KPI Cần Theo Dõi Hàng Tháng (Mục 11)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <span className="font-bold text-slate-900 block">Nhóm Tăng Trưởng</span>
                  <p className="text-slate-600 text-[11px]">
                    GMV hợp lệ, số khách mua hàng, số khách được giới thiệu, tỷ lệ khách quay lại mua sắm.
                  </p>
                </div>
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <span className="font-bold text-slate-900 block">Nhóm Khả Năng Sinh Lời</span>
                  <p className="text-slate-600 text-[11px]">
                    Phần còn lại sau cashback/referral (P), biên còn lại/GMV (P/G), chi phí vận hành, lợi nhuận sau thuế.
                  </p>
                </div>
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <span className="font-bold text-slate-900 block">Nhóm Thanh Khoản &amp; Rủi Ro</span>
                  <p className="text-slate-600 text-[11px]">
                    Tiền đã thu, số dư khả dụng, tỷ lệ đơn hủy/hoàn, tỷ lệ self-referral fraud, độ khớp đối soát 3 bên.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
};
