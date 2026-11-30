import React, { useState, useEffect } from 'react';
import { User, UserBalances } from '../types';
import { eventBus, MFE_EVENTS } from '../micro-frontends/shared/event-bus.ts';
import { handleImageError } from '../utils/imageUtils';

interface MobileBottomNavProps {
  activeTab: string;
  isLoggedIn: boolean;
  user: User | null;
  balances: UserBalances | null;
  onTabChange: (tab: string) => void;
  onOpenReferral: () => void;
  onLogout: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  isLoggedIn,
  user,
  balances,
  onTabChange,
  onOpenReferral,
  onLogout,
}) => {
  const [showAccountSheet, setShowAccountSheet] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowAccountSheet(false);
        setConfirmLogout(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const formatVND = (num: number) => new Intl.NumberFormat('vi-VN').format(num) + '₫';

  const roleLabels: Record<string, { roleTag: string; badgeColor: string }> = {
    shopper: { roleTag: 'Thành viên VIP', badgeColor: 'bg-primary/10 text-primary' },
    referrer: { roleTag: 'Đại sứ hoa hồng', badgeColor: 'bg-purple-100 text-purple-700' },
    merchant: { roleTag: 'Đối tác bán hàng', badgeColor: 'bg-emerald-100 text-emerald-700' },
    admin: { roleTag: 'Quản trị hệ thống', badgeColor: 'bg-rose-100 text-rose-700' },
  };

  const isHomeActive = activeTab === 'home';
  const isOffersActive =
    activeTab === 'offers' ||
    activeTab === 'stores' ||
    activeTab === 'category-detail' ||
    activeTab === 'brand-detail';
  const isWalletActive = activeTab === 'wallet';
  const isMoreActive =
    showAccountSheet ||
    activeTab === 'partner' ||
    activeTab === 'financial-model' ||
    activeTab === 'merchant-dashboard' ||
    activeTab === 'admin-dashboard' ||
    activeTab === 'guide' ||
    activeTab === 'login' ||
    activeTab === 'register';

  const handleOpenQR = () => {
    setShowAccountSheet(false);
    eventBus.emit(MFE_EVENTS.OPEN_QR_PAYMENT, {
      orderId: `ORD-${Date.now().toString().slice(-6)}`,
      amount: 150000,
      cashbackAmount: 22500,
      merchantName: 'Đối tác nhà hàng / Điểm bán Luvio',
      productName: 'Hóa đơn thanh toán tại điểm bán Luvio',
      quantity: 1,
    });
  };

  const navigateFromSheet = (tab: string) => {
    setShowAccountSheet(false);
    setConfirmLogout(false);
    onTabChange(tab);
  };

  return (
    <>
      {/* Fixed Native Mobile Bottom Tab Bar (< 768px only) */}
      <nav
        aria-label="Điều hướng ứng dụng di động"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 shadow-[0_-4px_20px_rgba(15,23,42,0.06)] pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-[60px] px-1">
          {/* Tab 1: Trang chủ */}
          <button
            type="button"
            onClick={() => {
              setShowAccountSheet(false);
              onTabChange('home');
            }}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-transform active:scale-95 cursor-pointer ${
              isHomeActive && !showAccountSheet ? 'text-primary' : 'text-slate-500'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[22px] leading-none ${
                isHomeActive && !showAccountSheet ? 'material-symbols-filled' : ''
              }`}
            >
              home
            </span>
            <span className={`text-[10px] leading-tight tracking-tight ${isHomeActive && !showAccountSheet ? 'font-bold' : 'font-medium'}`}>
              Trang chủ
            </span>
          </button>

          {/* Tab 2: Ưu đãi */}
          <button
            type="button"
            onClick={() => {
              setShowAccountSheet(false);
              onTabChange('offers');
            }}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-transform active:scale-95 cursor-pointer ${
              isOffersActive && !showAccountSheet ? 'text-primary' : 'text-slate-500'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[22px] leading-none ${
                isOffersActive && !showAccountSheet ? 'material-symbols-filled' : ''
              }`}
            >
              local_offer
            </span>
            <span className={`text-[10px] leading-tight tracking-tight ${isOffersActive && !showAccountSheet ? 'font-bold' : 'font-medium'}`}>
              Ưu đãi
            </span>
          </button>

          {/* Tab 3 (Center): Quét VietQR */}
          <div className="flex flex-col items-center justify-center -mt-4">
            <button
              type="button"
              onClick={handleOpenQR}
              aria-label="Quét mã VietQR hoàn tiền"
              className="w-12 h-12 rounded-full bg-gradient-to-tr from-primary to-primary-container text-white shadow-lg shadow-primary/35 ring-4 ring-white flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
            >
              <span className="material-symbols-outlined text-[24px]">qr_code_scanner</span>
            </button>
            <span className="text-[10px] font-bold text-primary leading-tight mt-0.5 tracking-tight">
              Quét QR
            </span>
          </div>

          {/* Tab 4: Ví tiền */}
          <button
            type="button"
            onClick={() => {
              setShowAccountSheet(false);
              onTabChange('wallet');
            }}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-transform active:scale-95 cursor-pointer relative ${
              isWalletActive && !showAccountSheet ? 'text-primary' : 'text-slate-500'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[22px] leading-none ${
                isWalletActive && !showAccountSheet ? 'material-symbols-filled' : ''
              }`}
            >
              account_balance_wallet
            </span>
            <span className={`text-[10px] leading-tight tracking-tight ${isWalletActive && !showAccountSheet ? 'font-bold' : 'font-medium'}`}>
              Ví tiền
            </span>
          </button>

          {/* Tab 5: Tài khoản / Thêm */}
          <button
            type="button"
            onClick={() => setShowAccountSheet((prev) => !prev)}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-transform active:scale-95 cursor-pointer ${
              isMoreActive ? 'text-primary' : 'text-slate-500'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[22px] leading-none ${
                isMoreActive ? 'material-symbols-filled' : ''
              }`}
            >
              {isLoggedIn ? 'person' : 'grid_view'}
            </span>
            <span className={`text-[10px] leading-tight tracking-tight ${isMoreActive ? 'font-bold' : 'font-medium'}`}>
              {isLoggedIn ? 'Tài khoản' : 'Thêm'}
            </span>
          </button>
        </div>
      </nav>

      {/* Native Mobile Account & Services Bottom Sheet */}
      {showAccountSheet && (
        <div
          className="md:hidden fixed inset-0 z-50 flex flex-col justify-end bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => {
            setShowAccountSheet(false);
            setConfirmLogout(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Menu tài khoản và tiện ích"
        >
          <div
            className="bg-white rounded-t-3xl shadow-2xl max-h-[85dvh] flex flex-col animate-in slide-in-from-bottom duration-200 pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag Handle & Close Header */}
            <div className="pt-2.5 pb-2 px-5 flex flex-col items-center border-b border-slate-100 shrink-0">
              <div className="w-10 h-1.5 bg-slate-300 rounded-full mb-2.5"></div>
              <div className="w-full flex items-center justify-between">
                <span className="text-sm font-extrabold text-slate-900">
                  {isLoggedIn ? 'Tài khoản & Tiện ích' : 'Khám phá Luvio'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setShowAccountSheet(false);
                    setConfirmLogout(false);
                  }}
                  aria-label="Đóng"
                  className="w-9 h-9 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center active:scale-95 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto px-4 py-4 space-y-4">
              {isLoggedIn && user ? (
                /* Logged-in User Profile & Wallet Summary Card */
                <div className="bg-gradient-to-br from-primary to-primary-container rounded-2xl p-4 text-white shadow-sm">
                  <div className="flex items-center gap-3">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
                      alt={user.fullName}
                      className="w-12 h-12 rounded-full object-cover ring-2 ring-white/40 shrink-0"
                      onError={handleImageError}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-extrabold truncate">{user.fullName}</div>
                      <div className="text-[11px] text-blue-100 truncate">{user.email}</div>
                      <div className="text-[10px] font-bold text-white/90 mt-0.5">
                        {roleLabels[user.role]?.roleTag || 'Thành viên Luvio'}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-white/20 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-blue-100 font-medium">Số dư khả dụng</div>
                      <div className="text-lg font-black tabular-nums leading-tight">
                        {balances ? formatVND(balances.availableCashback) : '1.250.000₫'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateFromSheet('wallet')}
                      className="px-3.5 py-2 rounded-xl bg-white text-primary text-xs font-extrabold shadow-xs active:scale-95 transition-transform cursor-pointer"
                    >
                      Rút tiền
                    </button>
                  </div>
                </div>
              ) : (
                /* Guest Welcome CTA Card */
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
                  <div>
                    <div className="text-sm font-extrabold text-slate-900">
                      Đăng nhập để nhận hoàn tiền thật
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Nhận ngay thưởng +50.000₫ cho thành viên mới và tích lũy tự động mọi hóa đơn.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => navigateFromSheet('login')}
                      className="min-h-[44px] rounded-xl bg-white border border-slate-300 text-slate-800 text-xs font-bold active:scale-[0.98] cursor-pointer"
                    >
                      Đăng nhập
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateFromSheet('register')}
                      className="min-h-[44px] rounded-xl bg-primary text-white text-xs font-extrabold shadow-sm active:scale-[0.98] cursor-pointer"
                    >
                      Đăng ký +50k
                    </button>
                  </div>
                </div>
              )}

              {/* Role-specific Dashboards */}
              {isLoggedIn && (user?.role === 'merchant' || user?.role === 'admin') && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-400 px-1">Quản trị hệ thống</div>
                  <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
                    {user?.role === 'merchant' && (
                      <button
                        type="button"
                        onClick={() => navigateFromSheet('merchant-dashboard')}
                        className="w-full min-h-[54px] px-3.5 flex items-center gap-3 active:bg-slate-50 cursor-pointer"
                      >
                        <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-[20px]">storefront</span>
                        </div>
                        <div className="flex-1 text-left">
                          <div className="text-xs font-bold text-slate-900">Bảng quản trị Cửa hàng</div>
                          <div className="text-[11px] text-slate-500">Quản lý đơn hàng &amp; đối soát Merchant</div>
                        </div>
                        <span className="material-symbols-outlined text-slate-400 text-[18px]">chevron_right</span>
                      </button>
                    )}
                    {user?.role === 'admin' && (
                      <button
                        type="button"
                        onClick={() => navigateFromSheet('admin-dashboard')}
                        className="w-full min-h-[54px] px-3.5 flex items-center gap-3 active:bg-slate-50 cursor-pointer"
                      >
                        <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-[20px]">shield</span>
                        </div>
                        <div className="flex-1 text-left">
                          <div className="text-xs font-bold text-slate-900">Quản trị Admin &amp; SRE Ops</div>
                          <div className="text-[11px] text-slate-500">Đối soát toàn hệ thống &amp; vận hành</div>
                        </div>
                        <span className="material-symbols-outlined text-slate-400 text-[18px]">chevron_right</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* App Features List Rows (56px touch rows) */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-400 px-1">Tiện ích &amp; Dịch vụ</div>
                <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => navigateFromSheet('stores')}
                    className="w-full min-h-[54px] px-3.5 flex items-center gap-3 active:bg-slate-50 cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[20px]">store</span>
                    </div>
                    <div className="flex-1 text-left">
                      <div className="text-xs font-bold text-slate-900">Danh bạ Thương hiệu đối tác</div>
                      <div className="text-[11px] text-slate-500">50.000+ điểm bán &amp; sàn TMĐT</div>
                    </div>
                    <span className="material-symbols-outlined text-slate-400 text-[18px]">chevron_right</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowAccountSheet(false);
                      onOpenReferral();
                    }}
                    className="w-full min-h-[54px] px-3.5 flex items-center gap-3 active:bg-slate-50 cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-xl bg-orange-50 text-secondary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[20px]">share</span>
                    </div>
                    <div className="flex-1 text-left">
                      <div className="text-xs font-bold text-slate-900">Mời bạn bè nhận +50.000₫</div>
                      <div className="text-[11px] text-slate-500">Chia sẻ mã giới thiệu nhận hoa hồng trọn đời</div>
                    </div>
                    <span className="material-symbols-outlined text-slate-400 text-[18px]">chevron_right</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateFromSheet('directions')}
                    className="w-full min-h-[54px] px-3.5 flex items-center gap-3 active:bg-slate-50 cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[20px]">near_me</span>
                    </div>
                    <div className="flex-1 text-left">
                      <div className="text-xs font-bold text-slate-900">Bản đồ cửa hàng quanh bạn</div>
                      <div className="text-[11px] text-slate-500">Chỉ đường &amp; quét mã hoàn tiền tại quầy</div>
                    </div>
                    <span className="material-symbols-outlined text-slate-400 text-[18px]">chevron_right</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateFromSheet('partner')}
                    className="w-full min-h-[54px] px-3.5 flex items-center gap-3 active:bg-slate-50 cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[20px]">handshake</span>
                    </div>
                    <div className="flex-1 text-left">
                      <div className="text-xs font-bold text-slate-900">Dành cho đối tác doanh nghiệp</div>
                      <div className="text-[11px] text-slate-500">Đăng ký gian hàng &amp; kết nối Webhook</div>
                    </div>
                    <span className="material-symbols-outlined text-slate-400 text-[18px]">chevron_right</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateFromSheet('financial-model')}
                    className="w-full min-h-[54px] px-3.5 flex items-center gap-3 active:bg-slate-50 cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[20px]">account_tree</span>
                    </div>
                    <div className="flex-1 text-left">
                      <div className="text-xs font-bold text-slate-900">Bài toán dòng tiền &amp; Đối soát</div>
                      <div className="text-[11px] text-slate-500">Mô hình chia hoa hồng 3 bên minh bạch</div>
                    </div>
                    <span className="material-symbols-outlined text-slate-400 text-[18px]">chevron_right</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateFromSheet('guide')}
                    className="w-full min-h-[54px] px-3.5 flex items-center gap-3 active:bg-slate-50 cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[20px]">help</span>
                    </div>
                    <div className="flex-1 text-left">
                      <div className="text-xs font-bold text-slate-900">Hướng dẫn hoàn tiền &amp; Hỗ trợ</div>
                      <div className="text-[11px] text-slate-500">Quy trình đối soát &amp; rút tiền miễn phí</div>
                    </div>
                    <span className="material-symbols-outlined text-slate-400 text-[18px]">chevron_right</span>
                  </button>
                </div>
              </div>

              {/* Logout Action for Logged-in Users */}
              {isLoggedIn && (
                <div className="pt-1">
                  {confirmLogout ? (
                    <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl space-y-2.5">
                      <div className="text-xs font-bold text-rose-800 text-center">
                        Xác nhận đăng xuất khỏi tài khoản Luvio?
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmLogout(false)}
                          className="min-h-[42px] rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          Hủy bỏ
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmLogout(false);
                            setShowAccountSheet(false);
                            onLogout();
                          }}
                          className="min-h-[42px] rounded-xl bg-rose-600 text-white text-xs font-extrabold cursor-pointer"
                        >
                          Đăng xuất ngay
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmLogout(true)}
                      className="w-full min-h-[48px] rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs flex items-center justify-center gap-2 active:scale-[0.98] transition-transform cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">logout</span>
                      <span>Đăng xuất tài khoản</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
