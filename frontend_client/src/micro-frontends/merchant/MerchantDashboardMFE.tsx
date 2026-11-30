import React, { useState, useEffect } from 'react';
import { User, Merchant, Transaction } from '../../types';
import { eventBus, MFE_EVENTS } from '../shared/event-bus.ts';
import { handleLogoError } from '../../utils/imageUtils';

interface MerchantDashboardMFEProps {
  user: User | null;
  merchants: Merchant[];
  transactions: Transaction[];
  onRefresh: () => void;
  onNavigateHome: () => void;
}

export const MerchantDashboardMFE: React.FC<MerchantDashboardMFEProps> = ({
  user,
  merchants,
  transactions,
  onRefresh,
  onNavigateHome,
}) => {
  const [testOrderId, setTestOrderId] = useState(`ORD-HL-${Math.floor(10000 + Math.random() * 90000)}`);
  const [testGmv, setTestGmv] = useState<number>(350000);
  const [testBranch, setTestBranch] = useState('Highlands Coffee - Nhà Hát Lớn Hà Nội');
  const [isSubmittingWebhook, setIsSubmittingWebhook] = useState(false);
  const [webhookMessage, setWebhookMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'webhook' | 'campaigns'>('overview');

  // Highlands Coffee is default merchant for this role
  const currentMerchant = merchants.find((m) => m._id === 'm_highlands') || merchants[0] || {
    _id: 'm_highlands',
    name: 'Highlands Coffee',
    slug: 'highlands-coffee',
    logo: 'https://www.highlandscoffee.com.vn/vnt_upload/weblink/logo_highlands.png',
    category: 'Ăn uống',
    maxCashbackRate: 15,
    displayCashback: 'Hoàn tiền 10% - 15%',
    partnerCommissionRate: 0.09,
    avgConfirmationDays: 7,
  };

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num) + '₫';
  };

  // Filter transactions for this merchant or sample
  const merchantTransactions = transactions.filter(
    (t) => t.merchantId === currentMerchant._id || t.merchantName.toLowerCase().includes('highlands')
  );

  // If no transactions yet, show all or relevant
  const displayTransactions = merchantTransactions.length > 0 ? merchantTransactions : transactions.slice(0, 5);

  const totalMerchantGMV = displayTransactions.reduce((sum, t) => sum + (t.gmv || 0), 0) + 185400000;
  const totalOrdersCount = displayTransactions.length + 642;
  const commissionPaid = Math.round(totalMerchantGMV * (currentMerchant.partnerCommissionRate || 0.09));

  const handleSendWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingWebhook(true);
    setWebhookMessage(null);

    try {
      const res = await fetch('/api/v1/tracking/simulate-purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          merchantId: currentMerchant._id,
          gmv: testGmv,
          orderId: testOrderId,
        }),
      });

      if (res.ok) {
        setWebhookMessage(`Đã gửi thành công Webhook đơn hàng #${testOrderId} (${formatVND(testGmv)}) về hệ thống Luvio! Đơn hàng đã được đồng bộ vào sổ cái.`);
        setTestOrderId(`ORD-HL-${Math.floor(10000 + Math.random() * 90000)}`);
        onRefresh();
        eventBus.emit(MFE_EVENTS.DATA_REFRESH_REQUESTED);
      } else {
        setWebhookMessage('Gửi webhook thất bại, vui lòng thử lại.');
      }
    } catch (err: any) {
      setWebhookMessage(`Lỗi kết nối: ${err.message}`);
    } finally {
      setIsSubmittingWebhook(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full animate-in fade-in duration-150">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={onNavigateHome}
            className="text-slate-500 hover:text-emerald-700 font-semibold flex items-center gap-1 cursor-pointer transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Về trang chủ</span>
          </button>
          <span className="text-slate-300">/</span>
          <span className="text-emerald-700 font-bold uppercase tracking-wider">Cổng Quản Trị Cửa Hàng &amp; Đối Tác</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-bold border border-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
            <span>Đang hoạt động: {user?.fullName || 'Chủ Highlands Coffee'}</span>
          </span>
        </div>
      </div>

      {/* Merchant Profile Header Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden mb-8 border border-emerald-700/50">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-white p-3 flex items-center justify-center shadow-lg border border-white/20 shrink-0">
              <img
                src={currentMerchant.logo}
                alt={currentMerchant.name}
                className="max-h-full max-w-full object-contain"
                onError={(e) => handleLogoError(e, currentMerchant.name)}
              />
            </div>
            <div>
              <div className="inline-flex items-center gap-2 bg-emerald-950/60 text-emerald-300 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/30 mb-1.5">
                <span className="material-symbols-outlined text-[14px]">verified</span>
                <span>ĐỐI TÁC THƯƠNG HIỆU KIM CƯƠNG F&B</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {currentMerchant.name} — Cổng Quản Trị Đối Tác
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100 mt-1 max-w-2xl leading-relaxed">
                Quản lý chiến dịch hoàn tiền khách hàng, theo dõi đơn hàng phát sinh, gửi Webhook đối soát và đo lường doanh thu thời gian thực.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => setActiveTab('webhook')}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">terminal</span>
              <span>Test Webhook Đơn Hàng</span>
            </button>
            <button
              onClick={onRefresh}
              className="bg-white/10 hover:bg-white/20 text-white font-semibold px-3 py-2.5 rounded-xl text-xs flex items-center gap-1 border border-white/20 transition-colors cursor-pointer"
              title="Làm mới dữ liệu"
            >
              <span className="material-symbols-outlined text-[18px]">refresh</span>
              <span>Đồng bộ</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Performance Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Metric 1 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2 font-bold uppercase tracking-wider">
            <span>Doanh thu qua Luvio (GMV)</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">payments</span>
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 tabular-nums">
            {formatVND(totalMerchantGMV)}
          </div>
          <div className="text-[11px] text-emerald-700 font-bold mt-1.5 flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">trending_up</span>
            <span>+28.5% so với tháng trước</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2 font-bold uppercase tracking-wider">
            <span>Đơn hàng đã bán</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 tabular-nums">
            {totalOrdersCount.toLocaleString('vi-VN')} <span className="text-sm font-medium text-slate-500">đơn</span>
          </div>
          <div className="text-[11px] text-blue-700 font-bold mt-1.5 flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">verified</span>
            <span>Tỷ lệ hoàn tất đơn đạt 98.2%</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2 font-bold uppercase tracking-wider">
            <span>Tỷ lệ hoàn tiền hiện hành</span>
            <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-700 flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">percent</span>
            </div>
          </div>
          <div className="text-2xl font-black text-orange-600">
            {currentMerchant.displayCashback}
          </div>
          <div className="text-[11px] text-slate-500 font-semibold mt-1.5">
            Áp dụng qua quét mã QR tại quầy &amp; giao hàng
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2 font-bold uppercase tracking-wider">
            <span>Chi phí tiếp thị hiệu suất (CPA)</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">receipt_long</span>
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 tabular-nums">
            {formatVND(commissionPaid)}
          </div>
          <div className="text-[11px] text-purple-700 font-bold mt-1.5 flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">savings</span>
            <span>Chỉ trả phí trên đơn thành công 100%</span>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 mb-6 bg-slate-50 p-1.5 rounded-2xl">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'overview'
              ? 'bg-white text-emerald-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span className="material-symbols-outlined text-[17px]">dashboard</span>
          <span>Tổng quan cửa hàng</span>
        </button>

        <button
          onClick={() => setActiveTab('webhook')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'webhook'
              ? 'bg-white text-emerald-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span className="material-symbols-outlined text-[17px]">send</span>
          <span>Công cụ giả lập Webhook API</span>
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'orders'
              ? 'bg-white text-emerald-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span className="material-symbols-outlined text-[17px]">receipt</span>
          <span>Quản lý đơn hàng mua sắm ({displayTransactions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('campaigns')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'campaigns'
              ? 'bg-white text-emerald-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span className="material-symbols-outlined text-[17px]">campaign</span>
          <span>Cấu hình chiến dịch &amp; Standee QR</span>
        </button>
      </div>

      {/* TAB CONTENT: WEBHOOK SIMULATOR SANDBOX */}
      {activeTab === 'webhook' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-bold uppercase mb-2">
                <span className="material-symbols-outlined text-[16px]">sync</span>
                <span>POSTBACK &amp; WEBHOOK SANDBOX</span>
              </div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                Mô Phỏng Gửi Webhook Đơn Hàng Đối Tác (Order Postback API)
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Cho phép chủ cửa hàng hoặc đội ngũ kỹ thuật đối tác gửi payload đơn hàng thử nghiệm vào hệ thống đối soát Luvio.
              </p>
            </div>
            <span className="px-3 py-1.5 bg-slate-900 text-emerald-400 font-mono text-xs rounded-xl self-start sm:self-center font-bold">
              POST /api/v1/tracking/simulate-purchase
            </span>
          </div>

          {webhookMessage && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-semibold mb-6 flex items-start gap-3">
              <span className="material-symbols-outlined text-emerald-600 text-[20px] shrink-0">check_circle</span>
              <span className="leading-relaxed">{webhookMessage}</span>
            </div>
          )}

          <form onSubmit={handleSendWebhook} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  Mã đơn hàng đối tác (Order ID):
                </label>
                <input
                  type="text"
                  required
                  value={testOrderId}
                  onChange={(e) => setTestOrderId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-mono text-xs font-bold text-slate-900 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  Giá trị đơn hàng (GMV VNĐ):
                </label>
                <input
                  type="number"
                  step="50000"
                  required
                  value={testGmv}
                  onChange={(e) => setTestGmv(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-bold tabular-nums text-slate-900 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  Chi nhánh Highlands Coffee:
                </label>
                <select
                  value={testBranch}
                  onChange={(e) => setTestBranch(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-900 focus:bg-white focus:border-emerald-600 outline-hidden"
                >
                  <option value="Highlands Coffee - Nhà Hát Lớn Hà Nội">Highlands Coffee - Nhà Hát Lớn Hà Nội</option>
                  <option value="Highlands Coffee - Hàm Cá Mập Hoàn Kiếm">Highlands Coffee - Hàm Cá Mập Hoàn Kiếm</option>
                  <option value="Highlands Coffee - Diamond Plaza Q1 TP.HCM">Highlands Coffee - Diamond Plaza Q1 TP.HCM</option>
                  <option value="Highlands Coffee - Vincom Landmark 81">Highlands Coffee - Vincom Landmark 81</option>
                </select>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
              <div className="space-y-1">
                <div className="text-slate-600">
                  Mức chiết khấu cho Luvio: <strong className="text-emerald-700">9% GMV ({formatVND(testGmv * 0.09)})</strong>
                </div>
                <div className="text-slate-600">
                  Hoàn tiền dự kiến cho khách: <strong className="text-orange-600">{formatVND(testGmv * 0.15)}</strong>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmittingWebhook}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[18px]">send</span>
                <span>{isSubmittingWebhook ? 'Đang gửi Webhook...' : 'Gửi Webhook ghi nhận đơn'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB CONTENT: ORDERS LIST */}
      {(activeTab === 'overview' || activeTab === 'orders') && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">
                Đơn Hàng Gần Đây Khách Hàng Mua Tại Cửa Hàng
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Danh sách giao dịch khách hàng Luvio áp dụng hoàn tiền tại hệ thống Highlands Coffee.
              </p>
            </div>

            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
              {displayTransactions.length} giao dịch đối soát
            </span>
          </div>

          <div className="border border-slate-200 rounded-2xl overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Mã đơn hàng</th>
                  <th className="py-3 px-4">Khách hàng</th>
                  <th className="py-3 px-4">Giá trị đơn (GMV)</th>
                  <th className="py-3 px-4">Hoàn tiền khách</th>
                  <th className="py-3 px-4">Phí CPA đối tác</th>
                  <th className="py-3 px-4">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayTransactions.map((tx) => (
                  <tr key={tx._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      #{tx.orderId}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">{tx.userEmail || 'Khách hàng Luvio'}</div>
                      <div className="text-[10px] text-slate-400">Click ID: {tx.clickId || 'clk_pos_direct'}</div>
                    </td>
                    <td className="py-3.5 px-4 font-bold tabular-nums text-slate-900">
                      {formatVND(tx.gmv)}
                    </td>
                    <td className="py-3.5 px-4 font-bold tabular-nums text-orange-600">
                      {formatVND(tx.cashbackAmount)}
                    </td>
                    <td className="py-3.5 px-4 font-bold tabular-nums text-purple-700">
                      {formatVND(Math.round(tx.gmv * 0.09))}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        tx.status === 'CONFIRMED' || tx.status === 'AVAILABLE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : tx.status === 'REVERSED' || tx.status === 'REJECTED'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                        <span>{tx.status}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: CAMPAIGN CONFIGURATION */}
      {activeTab === 'campaigns' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Card 1: Standee QR O2O */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                <span className="material-symbols-outlined text-[22px]">qr_code_2</span>
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Mã QR Standee Thu Ngân</h3>
                <p className="text-xs text-slate-500">Dành cho 185 chi nhánh toàn quốc</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Khách hàng dùng camera điện thoại hoặc app Luvio quét mã tại quầy thu ngân sẽ tự động áp dụng mức hoàn tiền 15% vào hóa đơn cà phê.
            </p>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-900">Mã QR: HIGHLANDS-O2O-2026</div>
                <div className="text-[11px] text-emerald-700 font-semibold">Tích hợp POS Haravan/Sapo</div>
              </div>
              <button
                onClick={() => alert('Đã tạo liên kết tải file in ấn Standee khổ A5 chuẩn cho cửa hàng!')}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors"
              >
                Tải bản in
              </button>
            </div>
          </div>

          {/* Card 2: Happy Hour Boost */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-800 flex items-center justify-center font-bold">
                <span className="material-symbols-outlined text-[22px]">bolt</span>
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Chiến Dịch Khung Giờ Vàng</h3>
                <p className="text-xs text-slate-500">Tăng hoàn tiền 20% từ 14h - 17h</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Kích hoạt đẩy số giờ thấp điểm vào buổi chiều ngày thứ 3 và thứ 5. Tự động thông báo tới 1.000.000+ thành viên Luvio trong bán kính 3km quanh cửa hàng.
            </p>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-900">Trạng thái: Đang diễn ra</div>
                <div className="text-[11px] text-orange-600 font-semibold">+145 khách hàng tham gia</div>
              </div>
              <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-lg">
                Đang bật
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
