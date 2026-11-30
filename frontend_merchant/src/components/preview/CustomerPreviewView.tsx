import React, { useState } from 'react';
import { StorefrontProfile, StoreBranch } from '../../types/merchant';
import { HighlandsLogo, LuvioLogo } from '../common/HighlandsLogo';
import { 
  ArrowLeft, 
  Smartphone, 
  Monitor, 
  Eye, 
  Search, 
  QrCode, 
  ShoppingCart, 
  Sparkles, 
  MapPin, 
  Phone, 
  Clock, 
  ShieldCheck, 
  Star, 
  CheckCircle2, 
  Coffee, 
  ChevronRight, 
  Zap, 
  Plus, 
  Minus, 
  Check, 
  ExternalLink,
  Flame,
  Info
} from 'lucide-react';

interface CustomerPreviewViewProps {
  storeProfile: StorefrontProfile;
  branches: StoreBranch[];
  onExitPreview: () => void;
}

export const CustomerPreviewView: React.FC<CustomerPreviewViewProps> = ({
  storeProfile,
  branches,
  onExitPreview,
}) => {
  // Device view mode: 'MOBILE' (phone frame) or 'DESKTOP' (full width)
  const [deviceMode, setDeviceMode] = useState<'MOBILE' | 'DESKTOP'>('MOBILE');

  // Customer sub-tab: 'STOREFRONT' (Highlands store page) or 'MARKETPLACE' (Luvio home discovery)
  const [customerPage, setCustomerPage] = useState<'STOREFRONT' | 'MARKETPLACE'>('STOREFRONT');

  // Interactive simulated cart for customer to test cashback calculation
  const [cart, setCart] = useState<{ [productId: string]: number }>({
    'prod-01': 1,
    'prod-02': 1,
  });

  // Selected branch in customer view
  const [customerSelectedBranch, setCustomerSelectedBranch] = useState(branches[0]?.id || 'STR-HL-001');

  // Simulated scan state
  const [scanSimulated, setScanSimulated] = useState(false);

  const formatVnd = (val: number) => new Intl.NumberFormat('vi-VN').format(val) + '₫';

  // Calculate cart total and estimated cashback
  const cartItems = storeProfile.products.filter(p => (cart[p.id] || 0) > 0);
  const totalAmount = cartItems.reduce((sum, item) => sum + item.price * (cart[item.id] || 0), 0);
  const estimatedCashback = cartItems.reduce(
    (sum, item) => sum + Math.round((item.price * (cart[item.id] || 0) * item.cashbackRate) / 100),
    0
  );

  const updateCartQty = (id: string, delta: number) => {
    setCart(prev => {
      const current = prev[id] || 0;
      const next = Math.max(0, current + delta);
      return { ...prev, [id]: next };
    });
  };

  const handleSimulateScan = () => {
    setScanSimulated(true);
    setTimeout(() => {
      setScanSimulated(false);
    }, 4000);
  };

  const currentBranch = branches.find(b => b.id === customerSelectedBranch) || branches[0];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      {/* =========================================================================
          TOP CONTROL BAR: MERCHANT PREVIEW CONTROLLER
         ========================================================================= */}
      <div className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur-md border-b border-slate-800 px-4 py-2.5">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Left: Mode indicator & Exit Button */}
          <div className="flex items-center gap-3">
            <button
              onClick={onExitPreview}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl transition-all shadow-md cursor-pointer group"
              title="Thoát chế độ xem khách và quay lại Cổng Quản Trị Cửa Hàng"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
              <span>Quay Lại Cổng Quản Trị</span>
            </button>

            <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-900 border border-slate-700/80 rounded-full text-slate-300">
              <Eye className="w-3.5 h-3.5 text-blue-400" />
              <span>Chế độ: <strong className="text-white">Góc Nhìn Khách Hàng (Customer View)</strong></span>
            </div>
          </div>

          {/* Center: Customer Page Selector (Storefront vs Web Tong) */}
          <div className="flex items-center p-1 bg-slate-900 border border-slate-800 rounded-xl">
            <button
              onClick={() => setCustomerPage('STOREFRONT')}
              className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                customerPage === 'STOREFRONT'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Coffee className="w-3.5 h-3.5" />
              <span>Gian Hàng Highlands Coffee</span>
            </button>

            <button
              onClick={() => setCustomerPage('MARKETPLACE')}
              className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                customerPage === 'MARKETPLACE'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Khám Phá Web Tổng (Luvio)</span>
            </button>
          </div>

          {/* Right: Device Mode Toggle (Mobile 390px vs Desktop 100%) */}
          <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl text-xs">
            <button
              onClick={() => setDeviceMode('MOBILE')}
              className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1.5 cursor-pointer ${
                deviceMode === 'MOBILE' ? 'bg-slate-800 text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
              title="Xem mô phỏng trên màn hình điện thoại (ứng dụng quét mã tại quầy)"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Điện Thoại (Mobile)</span>
            </button>

            <button
              onClick={() => setDeviceMode('DESKTOP')}
              className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1.5 cursor-pointer ${
                deviceMode === 'DESKTOP' ? 'bg-slate-800 text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
              title="Xem trên màn hình máy tính đầy đủ"
            >
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Máy Tính (Desktop)</span>
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          VIEWPORT CONTAINER
         ========================================================================= */}
      <div className="flex-1 overflow-y-auto flex justify-center p-4 sm:p-6 bg-slate-950/80">
        <div
          className={`transition-all duration-300 w-full ${
            deviceMode === 'MOBILE'
              ? 'max-w-[420px] bg-white text-slate-900 rounded-[38px] shadow-2xl border-[10px] border-slate-800 overflow-hidden min-h-[820px] flex flex-col'
              : 'max-w-[1280px] bg-white text-slate-900 rounded-2xl shadow-xl overflow-hidden'
          }`}
        >
          {/* Mobile phone bezel top notch (if mobile mode) */}
          {deviceMode === 'MOBILE' && (
            <div className="bg-slate-900 text-white pt-2 pb-1.5 px-6 flex items-center justify-between text-[11px] font-semibold shrink-0">
              <span>9:41</span>
              <div className="w-20 h-4 bg-slate-950 rounded-full mx-auto" />
              <div className="flex items-center gap-1 text-[10px]">
                <span>5G</span>
                <span>100%</span>
              </div>
            </div>
          )}

          {/* =====================================================================
              VIEW A: HIGHLANDS COFFEE STOREFRONT PAGE (FROM CUSTOMER VIEW)
             ===================================================================== */}
          {customerPage === 'STOREFRONT' && (
            <div className="flex-1 flex flex-col text-slate-900 bg-[#f8fafc]">
              {/* Consumer App Top Navigation Header */}
              <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between gap-3 sticky top-0 z-30">
                <div className="flex items-center gap-2">
                  <LuvioLogo subtitle={false} />
                  <span className="text-[10px] font-bold text-slate-400">/ Gian Hàng</span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-full text-[11px] font-bold border border-emerald-200">
                    <Sparkles className="w-3 h-3 text-emerald-600" />
                    <span>Ví Luvio: 154.000₫</span>
                  </div>
                  <div className="relative p-1.5 text-slate-600">
                    <ShoppingCart className="w-4 h-4" />
                    {cartItems.length > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-orange-600 text-white rounded-full text-[9px] font-bold flex items-center justify-center">
                        {cartItems.length}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Cover Banner with Highlands Coffee Theme */}
              <div className="bg-gradient-to-r from-[#991b1b] via-[#b91c1c] to-[#7f1d1d] text-white p-5 sm:p-7 relative overflow-hidden">
                <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start sm:items-center gap-3.5">
                    <HighlandsLogo size={56} className="shadow-lg ring-2 ring-white/30 shrink-0" />
                    <div>
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-bold uppercase tracking-wider mb-1">
                        <span>ĐỐI TÁC KIM CƯƠNG F&B</span>
                      </div>
                      <h1 className="text-lg sm:text-xl font-extrabold text-white leading-tight">
                        {storeProfile.displayName}
                      </h1>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-red-100">
                        <span className="flex items-center gap-1 text-amber-300 font-bold">
                          <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                          <span>4.9</span>
                        </span>
                        <span>·</span>
                        <span>12.8k+ lượt đánh giá</span>
                        <span>·</span>
                        <span>{branches.length} chi nhánh</span>
                      </div>
                    </div>
                  </div>

                  {/* Big Cashback Badge as seen by customer */}
                  <div className="bg-white text-slate-900 p-3.5 px-5 rounded-2xl shadow-xl flex flex-col items-center text-center self-stretch sm:self-auto border border-red-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ƯU ĐÃI ĐỘC QUYỀN</span>
                    <span className="text-xl font-black text-orange-600 font-mono mt-0.5">
                      {storeProfile.cashbackRateMin}% - {storeProfile.cashbackRateMax}%
                    </span>
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full mt-1">
                      Hoàn tiền tự động về ví
                    </span>
                  </div>
                </div>

                <p className="mt-3 text-xs text-red-100/90 leading-relaxed max-w-2xl line-clamp-2">
                  {storeProfile.tagline}
                </p>
              </div>

              {/* Promo Highlights Strip as seen by customer */}
              <div className="bg-orange-50 border-b border-orange-200/80 p-3 px-4 sm:px-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {storeProfile.promoHighlights.slice(0, 2).map((hl, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-slate-800 font-medium">
                      <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0" />
                      <span className="line-clamp-1">{hl}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* O2O IN-STORE STANDEE SCANNER HERO CARD (The core customer action!) */}
              <div className="p-4 sm:p-6 space-y-5">
                <div className="bg-gradient-to-br from-emerald-900 via-teal-900 to-slate-900 text-white rounded-2xl p-5 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-1.5 text-center sm:text-left">
                    <div className="inline-flex items-center gap-1.5 text-emerald-400 font-mono text-[11px] font-bold uppercase tracking-wider">
                      <Zap className="w-3.5 h-3.5" />
                      <span>QUÉT MÃ STANDY QR TẠI QUẦY THU NGÂN</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-white">
                      Đang có mặt tại quán? Quét mã nhận hoàn tiền ngay!
                    </h3>
                    <p className="text-xs text-emerald-100/80 max-w-md">
                      Mở camera hoặc quét mã Standee QR đặt cạnh máy POS thu ngân để tiền tự động nhảy vào ví Luvio trong 3 giây.
                    </p>
                  </div>

                  <button
                    onClick={handleSimulateScan}
                    className="flex items-center gap-2 px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl shadow-lg transition-transform active:scale-95 cursor-pointer shrink-0"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>Mô Phỏng Quét QR Nhận Hoàn Tiền</span>
                  </button>
                </div>

                {/* Simulated Scan Notification Toast */}
                {scanSimulated && (
                  <div className="p-4 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-950 text-xs flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold">
                        ✓
                      </div>
                      <div>
                        <strong className="block font-bold">Quét Standee QR Thành Công!</strong>
                        <span className="text-[11px] text-emerald-800">
                          Chi nhánh: {currentBranch.name} · Đã kích hoạt hoàn tiền 15% cho hóa đơn này!
                        </span>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-emerald-700 bg-emerald-200/60 px-2 py-1 rounded">
                      Click ID: clk_demo_998
                    </span>
                  </div>
                )}

                {/* Branch Location Selector for customer */}
                <div className="bg-white p-3.5 rounded-2xl border border-slate-200 text-xs flex flex-wrap items-center justify-between gap-3 shadow-2xs">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-red-600 shrink-0" />
                    <span className="text-slate-500 font-semibold">Điểm quán gần bạn:</span>
                    <select
                      value={customerSelectedBranch}
                      onChange={(e) => setCustomerSelectedBranch(e.target.value)}
                      className="font-bold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
                    >
                      {branches.map(b => (
                        <option key={b.id} value={b.id}>
                          {b.name} (Bán kính {b.geoRadiusKm}km)
                        </option>
                      ))}
                    </select>
                  </div>

                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    {currentBranch.status === 'OPEN' ? '🟢 Đang mở cửa' : '🟠 Quán đang bận'}
                  </span>
                </div>

                {/* MENU & PRODUCTS AS SEEN BY CUSTOMER */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-base">
                        Thực Đơn Đồ Uống & Món Ăn Bán Tại Quán
                      </h3>
                      <p className="text-xs text-slate-500">
                        Chọn món để mô phỏng tính tiền hoàn thực tế mà khách hàng sẽ nhận được:
                      </p>
                    </div>

                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg font-mono">
                      {storeProfile.products.length} món niêm yết
                    </span>
                  </div>

                  {/* Menu Items Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {storeProfile.products.map((p) => {
                      const qty = cart[p.id] || 0;
                      return (
                        <div
                          key={p.id}
                          className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                            qty > 0 ? 'bg-emerald-50/40 border-emerald-300 shadow-2xs' : 'bg-white border-slate-200/90 hover:border-slate-300'
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h4 className="font-bold text-slate-900 text-sm">{p.name}</h4>
                                <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                                  {p.category}
                                </span>
                              </div>
                              {p.isBestSeller && (
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-amber-100 text-amber-800 uppercase shrink-0">
                                  Bán chạy
                                </span>
                              )}
                            </div>

                            <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                              {p.description}
                            </p>
                          </div>

                          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                            <div>
                              <div className="font-mono font-extrabold text-slate-900 text-sm">
                                {formatVnd(p.price)}
                              </div>
                              <div className="text-[10px] font-bold text-emerald-700 font-mono">
                                Hoàn ví: +{formatVnd(Math.round((p.price * p.cashbackRate) / 100))} ({p.cashbackRate}%)
                              </div>
                            </div>

                            {/* Cart quantity control */}
                            <div className="flex items-center gap-1.5">
                              {qty > 0 && (
                                <button
                                  onClick={() => updateCartQty(p.id, -1)}
                                  className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                              )}

                              {qty > 0 && (
                                <span className="w-6 text-center font-mono font-bold text-xs text-slate-900">
                                  {qty}
                                </span>
                              )}

                              <button
                                onClick={() => updateCartQty(p.id, 1)}
                                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 shadow-xs cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                                <span>{qty === 0 ? 'Thử chọn' : 'Thêm'}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* SIMULATED CASHBACK RECEIPT SUMMARY FOR THE CUSTOMER */}
                {totalAmount > 0 && (
                  <div className="bg-gradient-to-br from-emerald-950 to-slate-900 text-white rounded-2xl p-5 shadow-lg space-y-3 border border-emerald-700/60">
                    <div className="flex items-center justify-between text-xs text-emerald-400 font-bold uppercase tracking-wider">
                      <span>Mô phỏng ví tiền của khách hàng khi thanh toán:</span>
                      <span className="font-mono">Tự động 3s</span>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-xs">
                      <span className="text-slate-300">Tổng giá trị đơn thanh toán:</span>
                      <span className="font-mono font-bold text-white text-sm">{formatVnd(totalAmount)}</span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-emerald-300">
                      <span>Tiền hoàn thực tế khách nhận vào ví Luvio:</span>
                      <span className="font-mono font-extrabold text-base text-emerald-400">+{formatVnd(estimatedCashback)}</span>
                    </div>

                    <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                      <span>Khách hàng có thể rút ngay về tài khoản ngân hàng liên kết Napas247!</span>
                      <span className="text-emerald-400 font-semibold">Tỷ lệ hoàn ~{Math.round((estimatedCashback/totalAmount)*100)}%</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* =====================================================================
              VIEW B: LUVIO DISCOVERY (WEB TỔNG) FROM CUSTOMER PERSPECTIVE
             ===================================================================== */}
          {customerPage === 'MARKETPLACE' && (
            <div className="flex-1 flex flex-col text-slate-900 bg-[#f8fafc]">
              {/* Header */}
              <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between gap-3 sticky top-0 z-30">
                <LuvioLogo subtitle={false} />
                <div className="relative flex-1 max-w-xs">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Tìm kiếm trà, cà phê, quán ăn..."
                    defaultValue="Highlands Coffee"
                    readOnly
                    className="w-full text-xs pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
                  />
                </div>
                <div className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  Ví: 154.000₫
                </div>
              </div>

              {/* Main Feed */}
              <div className="p-4 sm:p-6 space-y-6">
                {/* Promo Carousel Banner */}
                <div className="rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-800 text-white p-6 shadow-md">
                  <span className="px-2 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-bold uppercase">
                    SIÊU TIỆN ÍCH HOÀN TIỀN
                  </span>
                  <h3 className="text-lg font-bold text-white mt-2">
                    Khám phá 50.000+ Đối tác Hoàn Tiền Luvio
                  </h3>
                  <p className="text-xs text-blue-100 mt-1 max-w-md">
                    Mua sắm tại Shopee, ăn uống tại Highlands Coffee, đặt phòng Agoda hoàn tiền tức thì.
                  </p>
                </div>

                {/* Highlands Coffee Featured Card inside Popular Brands */}
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm mb-3">
                    Thương Hiệu Nổi Bật Được Đề Xuất Hôm Nay
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {/* Highlands Coffee Card with live profile data */}
                    <div
                      onClick={() => setCustomerPage('STOREFRONT')}
                      className="p-4 rounded-2xl bg-gradient-to-br from-red-50 to-white border-2 border-red-500/40 shadow-xs hover:shadow-md transition-all cursor-pointer relative"
                    >
                      <div className="absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-600 text-white">
                        ĐỐI TÁC CỦA BẠN
                      </div>

                      <div className="flex items-center gap-3">
                        <HighlandsLogo size={48} className="shrink-0 shadow-sm" />
                        <div>
                          <h5 className="font-bold text-slate-900 text-sm">
                            {storeProfile.brandName}
                          </h5>
                          <span className="text-[11px] text-slate-500 block">
                            {storeProfile.category}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between pt-3 border-t border-red-100 text-xs">
                        <span className="font-bold text-orange-600 font-mono">
                          Hoàn tiền {storeProfile.cashbackRateMin}% - {storeProfile.cashbackRateMax}%
                        </span>
                        <span className="font-semibold text-red-700 flex items-center gap-1">
                          <span>Vào xem quán</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>

                    {/* Other mock brands for comparison */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs opacity-75">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-black text-xl">
                          S
                        </div>
                        <div>
                          <h5 className="font-bold text-slate-900 text-sm">Shopee Mall</h5>
                          <span className="text-[11px] text-slate-500">Thương Mại Điện Tử</span>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                        <span className="font-bold text-slate-700 font-mono">Hoàn tiền đến 20%</span>
                        <span className="text-slate-400">Xem ưu đãi ➔</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
