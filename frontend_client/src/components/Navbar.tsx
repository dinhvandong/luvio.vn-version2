import React, { useState, useRef, useEffect } from 'react';
import { User, UserBalances } from '../types';
import { CartService } from '../micro-frontends/catalog/cart-service';
import { eventBus, MFE_EVENTS } from '../micro-frontends/shared/event-bus.ts';
import { handleImageError } from '../utils/imageUtils';

interface NavbarProps {
  user: User | null;
  balances: UserBalances | null;
  isLoggedIn: boolean;
  onLogout: () => void;
  onQuickLogin?: (role?: 'shopper' | 'referrer' | 'merchant' | 'admin') => void;
  onSwitchRole: (role: 'shopper' | 'referrer' | 'merchant' | 'admin') => void;
  onOpenWallet: () => void;
  onOpenReferral: () => void;
  onOpenPartner: () => void;
  onOpenAdmin: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenCart?: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  balances,
  isLoggedIn,
  onLogout,
  onQuickLogin,
  onSwitchRole,
  onOpenWallet,
  onOpenReferral,
  onOpenPartner,
  onOpenAdmin,
  onOpenAuth,
  onOpenCart,
  searchQuery,
  onSearchChange,
  activeTab,
  onTabChange,
}) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotificationMenu, setShowNotificationMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [cartCount, setCartCount] = useState<number>(() => {
    return CartService.getCartSummary().itemCount;
  });

  useEffect(() => {
    const unsub = eventBus.subscribe(MFE_EVENTS.CART_UPDATED, (items) => {
      setCartCount(CartService.getCartSummary(items).itemCount);
    });
    return unsub;
  }, []);

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Close menus on outside click & escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotificationMenu(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowProfileMenu(false);
        setShowNotificationMenu(false);
        setShowLogoutModal(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num) + '₫';
  };

  const roleLabels: Record<string, { label: string; roleTag: string; badgeColor: string }> = {
    shopper: { label: 'Nguyễn Thu Hà', roleTag: 'Người mua VIP', badgeColor: 'bg-primary/10 text-primary' },
    referrer: { label: 'Trần Minh Đức', roleTag: 'Đại sứ hoa hồng', badgeColor: 'bg-purple-100 text-purple-700' },
    merchant: { label: 'Highlands Coffee', roleTag: 'Đối tác bán hàng', badgeColor: 'bg-emerald-100 text-emerald-700' },
    admin: { label: 'Quản Trị Viên', roleTag: 'Admin hệ thống', badgeColor: 'bg-rose-100 text-rose-700' },
  };

  const notifications = [
    {
      id: 'notif_1',
      title: 'Hoàn tiền Shopee Mall thành công',
      desc: 'Đơn hàng #LUV-98231 đã được duyệt hoàn 222.000₫ vào số dư khả dụng.',
      time: '15 phút trước',
      icon: 'check_circle',
      iconColor: 'text-emerald-500 bg-emerald-50',
    },
    {
      id: 'notif_2',
      title: 'Thưởng hoa hồng giới thiệu mới',
      desc: 'Bạn nhận được +50.000₫ hoa hồng từ bạn bè vừa hoàn tất đơn hàng đầu tiên.',
      time: '2 giờ trước',
      icon: 'redeem',
      iconColor: 'text-secondary bg-secondary/10',
    },
    {
      id: 'notif_3',
      title: 'Flash Cash X2 Agoda & Booking',
      desc: 'Cuối tuần này hoàn đến 18% cho mọi giao dịch đặt phòng khách sạn.',
      time: '1 ngày trước',
      icon: 'bolt',
      iconColor: 'text-amber-500 bg-amber-50',
    },
  ];

  const mobilePageTitles: Record<string, string> = {
    home: 'Luvio',
    offers: 'Khám phá ưu đãi',
    'category-detail': 'Danh mục hoàn tiền',
    stores: 'Thương hiệu đối tác',
    'brand-detail': 'Chi tiết thương hiệu',
    directions: 'Chỉ đường cửa hàng',
    wallet: 'Ví hoàn tiền',
    partner: 'Dành cho đối tác',
    'merchant-dashboard': 'Quản trị Cửa hàng',
    'admin-dashboard': 'Quản trị Admin',
    'financial-model': 'Bài toán dòng tiền',
    login: 'Đăng nhập',
    register: 'Đăng ký thành viên',
    guide: 'Hướng dẫn hoàn tiền',
    about: 'Về Luvio',
  };

  const currentMobileTitle = mobilePageTitles[activeTab] || 'Luvio';
  const isHomeRoute = activeTab === 'home';

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md shadow-[0_1px_6px_rgba(0,0,0,0.05)] border-b border-slate-100 pt-safe">
        {/* =========================================================================
            NATIVE MOBILE APP TOP BAR (< 768px, Height: 52px)
        ========================================================================= */}
        <div className="md:hidden h-[52px] w-full px-3 flex items-center justify-between gap-2">
          {isHomeRoute ? (
            <>
              {/* Compact App Brand Mark */}
              <button
                type="button"
                onClick={() => onTabChange('home')}
                className="flex items-center gap-1.5 shrink-0 active:scale-95 transition-transform cursor-pointer"
                aria-label="Về trang chủ Luvio"
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-primary to-primary-container flex items-center justify-center text-white font-black text-base shadow-xs">
                  L
                </div>
                <span className="text-base font-black text-primary tracking-tight leading-none">
                  Luvio
                </span>
              </button>

              {/* Inline Native Search Input */}
              <div className="flex-1 min-w-0">
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-2.5 text-slate-400 text-[17px] pointer-events-none">
                    search
                  </span>
                  <input
                    className="w-full h-9 bg-slate-100/90 focus:bg-white text-slate-800 placeholder:text-slate-400 pl-8 pr-7 rounded-full text-xs font-medium border border-slate-200/70 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    placeholder="Tìm cửa hàng, ưu đãi..."
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => onSearchChange('')}
                      className="absolute right-2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                      aria-label="Xóa tìm kiếm"
                    >
                      <span className="material-symbols-outlined text-[15px]">close</span>
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : (
            /* Sub-page Native Back Arrow + Page Title */
            <div className="flex items-center gap-1.5 flex-1 min-w-0">
              <button
                type="button"
                onClick={() => {
                  if (window.history.length > 1) {
                    window.history.back();
                  } else {
                    onTabChange('home');
                  }
                }}
                aria-label="Quay lại"
                className="w-10 h-10 -ml-1.5 rounded-full flex items-center justify-center text-slate-700 active:bg-slate-100 shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[22px]">arrow_back</span>
              </button>
              <h1 className="text-[15px] font-extrabold text-slate-900 truncate">
                {currentMobileTitle}
              </h1>
            </div>
          )}

          {/* Mobile Right Actions (Cart + Bell / Login) */}
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => (onOpenCart ? onOpenCart() : eventBus.emit(MFE_EVENTS.OPEN_CART))}
              className="w-10 h-10 rounded-full text-slate-700 active:bg-slate-100 flex items-center justify-center relative cursor-pointer"
              aria-label="Giỏ hàng hoàn tiền"
            >
              <span className="material-symbols-outlined text-[21px]">shopping_cart</span>
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 bg-secondary text-white text-[9.5px] font-black min-w-4 h-4 px-1 rounded-full flex items-center justify-center ring-2 ring-white">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </button>

            {isLoggedIn ? (
              <button
                type="button"
                aria-label="Thông báo"
                onClick={() => setShowNotificationMenu((prev) => !prev)}
                className="w-10 h-10 rounded-full text-slate-700 active:bg-slate-100 flex items-center justify-center relative cursor-pointer"
              >
                <span className="material-symbols-outlined text-[21px]">notifications</span>
                <span className="absolute top-2 right-2 w-2 h-2 bg-secondary rounded-full ring-2 ring-white"></span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onTabChange('login')}
                className="px-2.5 h-8 rounded-full bg-primary text-white text-[11px] font-bold active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
              >
                Đăng nhập
              </button>
            )}
          </div>
        </div>

        {/* Mobile Notification Sheet/Popover when toggled from mobile top bar */}
        {showNotificationMenu && (
          <div className="md:hidden fixed inset-x-3 top-[60px] bg-white rounded-2xl shadow-2xl border border-slate-200 py-2.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="px-4 pb-2 border-b border-slate-100 flex items-center justify-between">
              <div className="font-extrabold text-slate-900 text-xs">Thông báo hoàn tiền</div>
              <button
                type="button"
                onClick={() => setShowNotificationMenu(false)}
                className="text-slate-400 p-1 cursor-pointer"
                aria-label="Đóng thông báo"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
              {notifications.map((n) => (
                <div key={n.id} className="p-3 active:bg-slate-50 flex items-start gap-2.5">
                  <div className={`w-8 h-8 rounded-xl ${n.iconColor} flex items-center justify-center shrink-0`}>
                    <span className="material-symbols-outlined text-[17px]">{n.icon}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-900 leading-tight">{n.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">{n.desc}</div>
                    <div className="text-[10px] text-slate-400 mt-1 font-medium">{n.time}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="pt-2 px-4 border-t border-slate-100 text-center">
              <button
                type="button"
                onClick={() => {
                  setShowNotificationMenu(false);
                  onTabChange('wallet');
                }}
                className="text-xs font-bold text-primary py-1 cursor-pointer"
              >
                Xem tất cả lịch sử ví &amp; hoàn tiền
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
            MAIN COMPACT NAVBAR ROW (Desktop & Tablet >= 768px, Height: h-16)
        ========================================================================= */}
        <div className="hidden md:flex h-16 w-full max-w-[1320px] mx-auto px-3 sm:px-5 items-center justify-between gap-2 xl:gap-3">
          {/* LEFT ZONE: Logo & Compact Menu Links */}
          <div className="flex items-center gap-2.5 xl:gap-3 shrink-0 min-w-0">
            {/* Logo */}
            <button
              onClick={() => onTabChange('home')}
              className="flex items-center gap-1.5 cursor-pointer group shrink-0"
              aria-label="Về trang chủ Luvio"
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-primary to-primary-container flex items-center justify-center text-white font-black text-base shadow-sm group-hover:scale-105 transition-transform">
                L
              </div>
              <div className="flex flex-col text-left">
                <span className="text-lg text-primary font-black tracking-tight leading-none">
                  Luvio
                </span>
                <span className="text-[8px] text-slate-400 font-semibold tracking-wide uppercase mt-0.5 leading-none">
                  Hoàn tiền
                </span>
              </div>
            </button>

            {/* Navigation Menu Links - Gọn gàng, đầy đủ trên desktop */}
            <nav className="hidden xl:flex items-center gap-0.5 text-[11.5px] font-medium whitespace-nowrap">
              <button
                onClick={() => onTabChange('home')}
                className={`px-2 py-1.5 rounded-lg transition-all cursor-pointer ${
                  activeTab === 'home'
                    ? 'text-primary font-bold bg-primary/10'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
              >
                Trang chủ
              </button>
              <button
                onClick={() => onTabChange('offers')}
                className={`px-2 py-1.5 rounded-lg transition-all cursor-pointer ${
                  activeTab === 'offers'
                    ? 'text-primary font-bold bg-primary/10'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
              >
                Khám phá ưu đãi
              </button>

              {/* Conditional Menu Links based on Auth */}
              {isLoggedIn ? (
                <>
                  {user?.role === 'merchant' && (
                    <button
                      onClick={() => onTabChange('merchant-dashboard')}
                      className={`px-2 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                        activeTab === 'merchant-dashboard'
                          ? 'text-emerald-700 font-bold bg-emerald-100'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                      }`}
                      title="Cửa hàng đối tác"
                    >
                      <span className="material-symbols-outlined text-[15px] text-emerald-600 hidden 2xl:inline">storefront</span>
                      <span>Cửa hàng</span>
                    </button>
                  )}

                  {user?.role === 'admin' && (
                    <button
                      onClick={() => onTabChange('admin-dashboard')}
                      className={`px-2 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                        activeTab === 'admin-dashboard'
                          ? 'text-rose-700 font-bold bg-rose-100'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                      }`}
                      title="Quản trị Admin"
                    >
                      <span className="material-symbols-outlined text-[15px] text-rose-600 hidden 2xl:inline">shield</span>
                      <span>Quản trị</span>
                    </button>
                  )}

                  <button
                    onClick={() => onTabChange('wallet')}
                    className={`px-2 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                      activeTab === 'wallet'
                        ? 'text-primary font-bold bg-primary/10'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                    }`}
                    title="Bảng điều khiển & Ví tiền"
                  >
                    <span className="material-symbols-outlined text-[15px] hidden 2xl:inline">account_balance_wallet</span>
                    <span>Ví &amp; Thống kê</span>
                  </button>
                  <button
                    onClick={onOpenReferral}
                    className="px-2 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 transition-all cursor-pointer flex items-center gap-1"
                    title="Mời bạn bè nhận hoa hồng"
                  >
                    <span className="material-symbols-outlined text-[15px] text-secondary hidden 2xl:inline">share</span>
                    <span>Mời bạn bè</span>
                    <span className="text-[9.5px] font-black bg-secondary-fixed text-secondary px-1 py-0.2 rounded-full">
                      +50k
                    </span>
                  </button>
                  <button
                    onClick={() => onTabChange('partner')}
                    className={`px-2 py-1.5 rounded-lg transition-all cursor-pointer ${
                      activeTab === 'partner'
                        ? 'text-primary font-bold bg-primary/10'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                    }`}
                    title="Dành cho đối tác"
                  >
                    Đối tác
                  </button>
                  <button
                    onClick={() => onTabChange('financial-model')}
                    className={`px-2 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                      activeTab === 'financial-model'
                        ? 'text-blue-700 font-bold bg-blue-100 ring-1 ring-blue-300'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                    }`}
                    title="Mô hình phân bổ dòng tiền, đối soát 3 bên & tính toán hoa hồng"
                  >
                    <span className="material-symbols-outlined text-[15px] text-blue-600 hidden 2xl:inline">account_tree</span>
                    <span>Dòng tiền</span>
                    <span className="text-[9px] font-extrabold bg-blue-100 text-blue-700 border border-blue-200 px-1 py-0.2 rounded">
                      V1.0
                    </span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => onTabChange('stores')}
                    className={`px-2 py-1.5 rounded-lg transition-all cursor-pointer ${
                      activeTab === 'stores' || activeTab === 'brand-detail'
                        ? 'text-primary font-bold bg-primary/10'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                    }`}
                    title="Thương hiệu đối tác"
                  >
                    Thương hiệu
                  </button>
                  <button
                    onClick={() => onTabChange('guide')}
                    className={`px-2 py-1.5 rounded-lg transition-all cursor-pointer ${
                      activeTab === 'guide'
                        ? 'text-primary font-bold bg-primary/10'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                    }`}
                    title="Cách thức hoàn tiền"
                  >
                    Cách hoàn tiền
                  </button>
                  <button
                    onClick={() => onTabChange('partner')}
                    className={`px-2 py-1.5 rounded-lg transition-all cursor-pointer ${
                      activeTab === 'partner'
                        ? 'text-primary font-bold bg-primary/10'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                    }`}
                    title="Dành cho đối tác"
                  >
                    Đối tác
                  </button>
                  <button
                    onClick={() => onTabChange('financial-model')}
                    className={`px-2 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                      activeTab === 'financial-model'
                        ? 'text-blue-700 font-bold bg-blue-100 ring-1 ring-blue-300'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                    }`}
                    title="Mô hình phân bổ dòng tiền & tính toán hoa hồng"
                  >
                    <span className="material-symbols-outlined text-[15px] text-blue-600 hidden 2xl:inline">account_tree</span>
                    <span>Dòng tiền</span>
                    <span className="text-[9px] font-extrabold bg-blue-100 text-blue-700 border border-blue-200 px-1 py-0.2 rounded">
                      V1.0
                    </span>
                  </button>
                </>
              )}
            </nav>
          </div>

          {/* CENTER ZONE: Search Input */}
          <div className="flex-1 min-w-[120px] max-w-[220px] 2xl:max-w-[260px] hidden md:block">
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-2.5 text-slate-400 text-[15px] pointer-events-none">
                search
              </span>
              <input
                className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-slate-800 placeholder:text-slate-400 pl-8 pr-6 py-1.5 rounded-full text-[11.5px] font-medium border border-slate-200 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                placeholder={
                  isLoggedIn
                    ? 'Tìm cửa hàng, voucher...'
                    : 'Tìm cửa hàng hoàn tiền...'
                }
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              )}
            </div>
          </div>

          {/* RIGHT ZONE: Gọn gàng và tinh gọn */}
          <div className="flex items-center gap-1.5 shrink-0">
            {isLoggedIn && user ? (
              /* =================================================================
                 1. TRẠNG THÁI ĐÃ ĐĂNG NHẬP
                 Hiển thị gọn gàng: VietQR, Giỏ hàng, Chuông, Capsule ví tiền mini, Menu avatar
              ================================================================= */
              <div className="flex items-center gap-1.5">
                {/* Quick VietQR Button */}
                <button
                  onClick={() => {
                    eventBus.emit(MFE_EVENTS.OPEN_QR_PAYMENT, {
                      orderId: `ORD-${Date.now().toString().slice(-6)}`,
                      amount: 150000,
                      cashbackAmount: 22500,
                      merchantName: 'Đối tác nhà hàng / Điểm bán Luvio',
                      productName: 'Hóa đơn thanh toán tại điểm bán Luvio',
                      quantity: 1,
                    });
                  }}
                  className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition-colors cursor-pointer text-[11px] font-bold shadow-2xs whitespace-nowrap"
                  title="Quét mã VietQR thanh toán nhận hoàn tiền tức thì"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[15px] text-blue-600">qr_code_scanner</span>
                  <span className="hidden md:inline">VietQR</span>
                </button>

                {/* Shopping Cart Button */}
                <button
                  onClick={() => (onOpenCart ? onOpenCart() : eventBus.emit(MFE_EVENTS.OPEN_CART))}
                  className="p-1.5 text-slate-600 hover:text-primary hover:bg-slate-100 rounded-full transition-colors relative cursor-pointer flex items-center justify-center border border-slate-200/80"
                  aria-label="Giỏ hàng hoàn tiền"
                  title="Xem giỏ hàng hoàn tiền"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[19px]">shopping_cart</span>
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-secondary text-white text-[9.5px] font-black min-w-4 h-4 px-1 rounded-full flex items-center justify-center ring-2 ring-white animate-in zoom-in shadow-xs">
                      {cartCount > 99 ? '99+' : cartCount}
                    </span>
                  )}
                </button>

                {/* Notification Popover */}
                <div className="relative" ref={notifRef}>
                  <button
                    aria-label="Thông báo"
                    onClick={() => setShowNotificationMenu(!showNotificationMenu)}
                    className="p-1.5 text-slate-600 hover:text-primary hover:bg-slate-100 rounded-full transition-colors relative cursor-pointer"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[19px]">notifications</span>
                    <span className="absolute top-1 right-1 w-2 h-2 bg-secondary rounded-full ring-2 ring-white"></span>
                  </button>

                  {showNotificationMenu && (
                    <div className="absolute right-0 top-11 w-80 sm:w-92 bg-white rounded-2xl shadow-xl border border-slate-200 py-2.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                      <div className="px-4 pb-2 border-b border-slate-100 flex items-center justify-between">
                        <div className="font-extrabold text-slate-900 text-xs">Thông báo hoàn tiền</div>
                        <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                          3 mới
                        </span>
                      </div>

                      <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                        {notifications.map((n) => (
                          <div key={n.id} className="p-3 hover:bg-slate-50 transition-colors flex items-start gap-2.5 cursor-pointer">
                            <div className={`w-7 h-7 rounded-lg ${n.iconColor} flex items-center justify-center shrink-0`}>
                              <span className="material-symbols-outlined text-[16px]">{n.icon}</span>
                            </div>
                            <div className="flex-1">
                              <div className="text-xs font-bold text-slate-900 leading-tight">{n.title}</div>
                              <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">{n.desc}</div>
                              <div className="text-[10px] text-slate-400 mt-1 font-medium">{n.time}</div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 px-4 border-t border-slate-100 text-center">
                        <button
                          onClick={() => {
                            setShowNotificationMenu(false);
                            onTabChange('wallet');
                          }}
                          className="text-xs font-bold text-primary hover:underline cursor-pointer"
                        >
                          Xem tất cả lịch sử ví & hoàn tiền
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Wallet Balance Capsule - Nhỏ gọn, hiển thị số dư trực quan */}
                <button
                  onClick={() => onTabChange('wallet')}
                  className="flex items-center gap-1.5 bg-emerald-50/90 hover:bg-emerald-100 text-emerald-950 px-2 py-1 rounded-full transition-all cursor-pointer border border-emerald-200/80 shadow-2xs whitespace-nowrap"
                  title="Xem số dư ví và yêu cầu rút tiền"
                >
                  <div className="w-4.5 h-4.5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[12px]">account_balance_wallet</span>
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-[8px] uppercase tracking-wider text-emerald-700 font-extrabold leading-none">
                      Ví tiền
                    </span>
                    <span className="text-[10.5px] font-black text-emerald-800 leading-tight tabular-nums">
                      {balances ? formatVND(balances.availableCashback) : '1.250.000₫'}
                    </span>
                  </div>
                </button>

                {/* User Profile Pill & Dropdown Menu */}
                <div className="relative" ref={profileRef}>
                  <button
                    aria-label="Tài khoản cá nhân"
                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                    className="flex items-center gap-1 p-0.5 pr-1.5 rounded-full hover:bg-slate-100 border border-slate-200/90 transition-all cursor-pointer group"
                    type="button"
                  >
                    <img
                      alt="Avatar"
                      className="w-6.5 h-6.5 rounded-full object-cover ring-1 ring-primary/30 shrink-0"
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
                      onError={handleImageError}
                    />
                    <div className="hidden lg:flex flex-col text-left">
                      <span className="text-[11px] font-bold text-slate-800 leading-tight group-hover:text-primary transition-colors max-w-[78px] 2xl:max-w-[105px] truncate">
                        {user.fullName}
                      </span>
                    </div>
                    <span className="material-symbols-outlined text-slate-400 text-[15px]">expand_more</span>
                  </button>

                  {showProfileMenu && (
                    <div className="absolute right-0 top-11 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 py-1.5 z-50 text-xs animate-in fade-in slide-in-from-top-2 duration-150">
                      {/* User Header */}
                      <div className="px-3.5 py-2.5 border-b border-slate-100 bg-slate-50/60">
                        <div className="flex items-center gap-2.5">
                          <img
                            alt="Avatar"
                            className="w-9 h-9 rounded-full object-cover ring-2 ring-primary/20"
                            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
                            onError={handleImageError}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="font-extrabold text-slate-900 truncate">{user.fullName}</div>
                            <div className="text-[11px] text-slate-500 truncate">{user.email}</div>
                            <span className={`inline-block mt-0.5 text-[9px] font-bold px-1.5 py-0.2 rounded-md ${roleLabels[user.role]?.badgeColor || 'bg-slate-100 text-slate-700'}`}>
                              {roleLabels[user.role]?.roleTag}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Menu items */}
                      <div className="py-1">
                        {user.role === 'merchant' && (
                          <button
                            onClick={() => { onTabChange('merchant-dashboard'); setShowProfileMenu(false); }}
                            className={`w-full text-left px-3.5 py-2 hover:bg-emerald-50 font-bold flex items-center gap-2.5 cursor-pointer ${
                              activeTab === 'merchant-dashboard' ? 'text-emerald-700 bg-emerald-50/80' : 'text-emerald-700'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[17px] text-emerald-600">storefront</span>
                            <span>Bảng quản trị Cửa hàng</span>
                          </button>
                        )}

                        {user.role === 'admin' && (
                          <button
                            onClick={() => { onTabChange('admin-dashboard'); setShowProfileMenu(false); }}
                            className={`w-full text-left px-3.5 py-2 hover:bg-rose-50 font-bold flex items-center gap-2.5 cursor-pointer ${
                              activeTab === 'admin-dashboard' ? 'text-rose-700 bg-rose-50/80' : 'text-rose-600'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[17px] text-rose-600">shield</span>
                            <span>Bảng Quản trị &amp; Đối soát Admin</span>
                          </button>
                        )}

                        <button
                          onClick={() => { onTabChange('wallet'); setShowProfileMenu(false); }}
                          className={`w-full text-left px-3.5 py-2 hover:bg-slate-50 font-semibold flex items-center gap-2.5 cursor-pointer ${
                            activeTab === 'wallet' ? 'text-primary bg-primary/5' : 'text-slate-700 hover:text-primary'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[17px] text-primary">account_balance_wallet</span>
                          <span>Bảng điều khiển &amp; Ví tiền</span>
                        </button>

                        <button
                          onClick={() => { onOpenReferral(); setShowProfileMenu(false); }}
                          className="w-full text-left px-3.5 py-2 hover:bg-slate-50 font-semibold text-slate-700 hover:text-secondary flex items-center justify-between cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5">
                            <span className="material-symbols-outlined text-[17px] text-secondary">share</span>
                            <span>Mời bạn bè nhận hoa hồng</span>
                          </span>
                          <span className="bg-secondary-fixed text-secondary text-[10px] font-black px-1.5 py-0.2 rounded-md">
                            +50k
                          </span>
                        </button>

                        <button
                          onClick={() => { onTabChange('partner'); setShowProfileMenu(false); }}
                          className={`w-full text-left px-3.5 py-2 hover:bg-slate-50 font-semibold flex items-center gap-2.5 cursor-pointer ${
                            activeTab === 'partner' ? 'text-primary bg-primary/5' : 'text-slate-700 hover:text-emerald-600'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[17px] text-emerald-600">storefront</span>
                          <span>Dành cho đối tác &amp; Merchant</span>
                        </button>
                      </div>

                      {/* Divider and Logout Action -> Triggers Modal */}
                      <div className="border-t border-slate-100 my-1"></div>

                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          setShowLogoutModal(true);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-rose-50 text-rose-600 font-bold flex items-center gap-2.5 cursor-pointer transition-colors"
                      >
                        <span className="material-symbols-outlined text-[17px]">logout</span>
                        <span>Đăng xuất tài khoản</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* =================================================================
                 2. TRẠNG THÁI CHƯA ĐĂNG NHẬP (GUEST)
                 Nút Đăng nhập & Đăng ký gọn gàng, trang nhã
              ================================================================= */
              <div className="flex items-center gap-1.5">
                {/* Quick VietQR Button for Guest */}
                <button
                  onClick={() => {
                    eventBus.emit(MFE_EVENTS.OPEN_QR_PAYMENT, {
                      orderId: `ORD-${Date.now().toString().slice(-6)}`,
                      amount: 150000,
                      cashbackAmount: 22500,
                      merchantName: 'Đối tác nhà hàng / Điểm bán Luvio',
                      productName: 'Hóa đơn thanh toán tại điểm bán Luvio',
                      quantity: 1,
                    });
                  }}
                  className="hidden sm:flex items-center gap-1 px-2 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition-colors cursor-pointer text-[11px] font-bold shadow-2xs whitespace-nowrap"
                  title="Quét mã VietQR thanh toán nhận hoàn tiền tức thì"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[15px] text-blue-600">qr_code_scanner</span>
                  <span className="hidden md:inline">VietQR</span>
                </button>

                {/* Cart Button for Guest */}
                <button
                  onClick={onOpenCart}
                  className="relative p-1.5 text-slate-700 hover:text-primary hover:bg-slate-100 rounded-lg transition-colors cursor-pointer flex items-center justify-center"
                  title="Giỏ hàng mua sắm"
                >
                  <span className="material-symbols-outlined text-[20px]">shopping_cart</span>
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[9.5px] font-black h-4 min-w-4 px-1 rounded-full flex items-center justify-center ring-2 ring-white animate-in zoom-in-75">
                      {cartCount > 99 ? '99+' : cartCount}
                    </span>
                  )}
                </button>

                {/* Login Button */}
                <button
                  onClick={() => onTabChange('login')}
                  className="px-2.5 py-1.5 rounded-lg text-[11.5px] font-bold text-slate-700 hover:text-primary hover:bg-slate-100 border border-slate-200 transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[15px] text-primary">login</span>
                  <span>Đăng nhập</span>
                </button>

                {/* Register Button */}
                <button
                  onClick={() => onTabChange('register')}
                  className="px-2.5 py-1.5 rounded-lg text-[11.5px] font-extrabold text-white bg-primary hover:bg-primary-container shadow-sm hover:shadow transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[15px]">how_to_reg</span>
                  <span>Đăng ký</span>
                  <span className="text-[9.5px] bg-white/20 text-white px-1 py-0.2 rounded font-black">
                    +50k
                  </span>
                </button>
              </div>
            )}

            {/* Tablet Menu Toggle Button */}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="hidden md:inline-flex xl:hidden p-1.5 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
              aria-label="Menu"
            >
              <span className="material-symbols-outlined text-[22px]">
                {showMobileMenu ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* =========================================================================
            TABLET DRAWER / MENU (768px - 1279px)
        ========================================================================= */}
        {showMobileMenu && (
          <div className="hidden md:block xl:hidden bg-white border-t border-slate-100 px-4 py-3 space-y-2.5 shadow-xl animate-in slide-in-from-top duration-150">
            {/* Mobile Search */}
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[17px]">
                search
              </span>
              <input
                className="w-full bg-slate-50 text-slate-800 placeholder:text-slate-400 pl-9 pr-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200"
                placeholder="Tìm kiếm ưu đãi, thương hiệu..."
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
              />
            </div>

            {/* Mobile Navigation Links */}
            <div className="space-y-1 text-xs font-semibold">
              <button
                onClick={() => { onTabChange('home'); setShowMobileMenu(false); }}
                className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 ${activeTab === 'home' ? 'bg-primary/10 text-primary font-bold' : 'text-slate-700'}`}
              >
                <span className="material-symbols-outlined text-[17px]">home</span>
                <span>Trang chủ</span>
              </button>
              <button
                onClick={() => { onTabChange('offers'); setShowMobileMenu(false); }}
                className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 ${activeTab === 'offers' ? 'bg-primary/10 text-primary font-bold' : 'text-slate-700'}`}
              >
                <span className="material-symbols-outlined text-[17px]">local_offer</span>
                <span>Khám phá ưu đãi</span>
              </button>

              {isLoggedIn ? (
                <>
                  {user?.role === 'merchant' && (
                    <button
                      onClick={() => { onTabChange('merchant-dashboard'); setShowMobileMenu(false); }}
                      className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 ${activeTab === 'merchant-dashboard' ? 'bg-emerald-100 text-emerald-800 font-bold' : 'text-emerald-700 font-bold'}`}
                    >
                      <span className="material-symbols-outlined text-[17px] text-emerald-600">storefront</span>
                      <span>Bảng Quản trị Cửa hàng</span>
                    </button>
                  )}

                  {user?.role === 'admin' && (
                    <button
                      onClick={() => { onTabChange('admin-dashboard'); setShowMobileMenu(false); }}
                      className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 ${activeTab === 'admin-dashboard' ? 'bg-rose-100 text-rose-800 font-bold' : 'text-rose-600 font-bold'}`}
                    >
                      <span className="material-symbols-outlined text-[17px] text-rose-600">shield</span>
                      <span>Bảng Quản trị Admin</span>
                    </button>
                  )}

                  <button
                    onClick={() => { onTabChange('wallet'); setShowMobileMenu(false); }}
                    className={`w-full text-left px-3 py-2 rounded-lg flex items-center justify-between ${activeTab === 'wallet' ? 'bg-primary/10 text-primary font-bold' : 'text-slate-700'}`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[17px]">account_balance_wallet</span>
                      <span>Bảng điều khiển & Ví tiền</span>
                    </span>
                    <span className="text-xs font-black text-emerald-700">
                      {balances ? formatVND(balances.availableCashback) : '1.250.000₫'}
                    </span>
                  </button>
                  <button
                    onClick={() => { onOpenReferral(); setShowMobileMenu(false); }}
                    className="w-full text-left px-3 py-2 rounded-lg text-slate-700 flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[17px] text-secondary">share</span>
                      <span>Mời bạn bè & Hoa hồng</span>
                    </span>
                    <span className="text-[10px] font-black bg-secondary-fixed text-secondary px-1.5 py-0.2 rounded-full">+50k</span>
                  </button>
                  <button
                    onClick={() => { onTabChange('partner'); setShowMobileMenu(false); }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-slate-700 flex items-center gap-2 ${
                      activeTab === 'partner' ? 'bg-primary/10 text-primary font-bold' : ''
                    }`}
                  >
                    <span className="material-symbols-outlined text-[17px]">handshake</span>
                    <span>Dành cho đối tác</span>
                  </button>
                  <button
                    onClick={() => { onTabChange('financial-model'); setShowMobileMenu(false); }}
                    className={`w-full text-left px-3 py-2 rounded-lg flex items-center justify-between ${
                      activeTab === 'financial-model' ? 'bg-blue-100 text-blue-800 font-bold' : 'text-slate-700'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[17px] text-blue-600">account_tree</span>
                      <span>Bài toán dòng tiền &amp; Đối soát</span>
                    </span>
                    <span className="text-[10px] font-black bg-blue-100 text-blue-700 px-1.5 py-0.2 rounded-full">V1.0</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowMobileMenu(false);
                      setShowLogoutModal(true);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-rose-600 font-bold flex items-center gap-2 hover:bg-rose-50"
                  >
                    <span className="material-symbols-outlined text-[17px]">logout</span>
                    <span>Đăng xuất</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => { onTabChange('stores'); setShowMobileMenu(false); }}
                    className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 ${
                      activeTab === 'stores' ? 'bg-primary/10 text-primary font-bold' : 'text-slate-700'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[17px]">storefront</span>
                    <span>Thương hiệu đối tác</span>
                  </button>
                  <button
                    onClick={() => { onTabChange('guide'); setShowMobileMenu(false); }}
                    className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 ${
                      activeTab === 'guide' ? 'bg-primary/10 text-primary font-bold' : 'text-slate-700'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[17px]">help</span>
                    <span>Cách thức hoàn tiền</span>
                  </button>
                  <button
                    onClick={() => { onTabChange('partner'); setShowMobileMenu(false); }}
                    className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 ${
                      activeTab === 'partner' ? 'bg-primary/10 text-primary font-bold' : 'text-slate-700'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[17px]">handshake</span>
                    <span>Dành cho đối tác</span>
                  </button>
                  <button
                    onClick={() => { onTabChange('financial-model'); setShowMobileMenu(false); }}
                    className={`w-full text-left px-3 py-2 rounded-lg flex items-center justify-between ${
                      activeTab === 'financial-model' ? 'bg-blue-100 text-blue-800 font-bold' : 'text-slate-700'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[17px] text-blue-600">account_tree</span>
                      <span>Bài toán dòng tiền &amp; Đối soát</span>
                    </span>
                    <span className="text-[10px] font-black bg-blue-100 text-blue-700 px-1.5 py-0.2 rounded-full">V1.0</span>
                  </button>
                  <div className="pt-2 grid grid-cols-2 gap-2">
                    <button
                      onClick={() => { onTabChange('login'); setShowMobileMenu(false); }}
                      className="w-full py-2 text-center text-xs font-bold text-slate-800 bg-slate-100 rounded-lg"
                    >
                      Đăng nhập
                    </button>
                    <button
                      onClick={() => { onTabChange('register'); setShowMobileMenu(false); }}
                      className="w-full py-2 text-center text-xs font-bold text-white bg-primary rounded-lg"
                    >
                      Đăng ký (+50k)
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* =========================================================================
          POPUP XÁC NHẬN ĐĂNG XUẤT Ở GIỮA MÀN HÌNH (CENTERED MODAL)
          Theo yêu cầu: Khi đăng xuất phải có popup xác nhận ở giữa màn hình
      ========================================================================= */}
      {showLogoutModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowLogoutModal(false);
            }
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-dialog-title"
        >
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 text-center transform transition-all animate-in zoom-in-95 duration-150">
            {/* Warning Icon Badge */}
            <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4 shadow-xs">
              <span className="material-symbols-outlined text-[30px]">logout</span>
            </div>

            {/* Dialog Heading */}
            <h3 id="logout-dialog-title" className="text-lg font-black text-slate-900 mb-1.5">
              Xác nhận đăng xuất?
            </h3>

            {/* Dialog Description */}
            <p className="text-xs text-slate-500 leading-relaxed mb-6">
              Bạn có chắc chắn muốn đăng xuất khỏi tài khoản{' '}
              <strong className="text-slate-800 font-bold">{user?.fullName || 'thành viên'}</strong>?
              Toàn bộ số dư ví và ưu đãi hoàn tiền đã lưu của bạn vẫn được bảo lưu an toàn.
            </p>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                className="py-2.5 px-4 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLogoutModal(false);
                  onLogout();
                }}
                className="py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-md shadow-rose-600/25 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[16px]">logout</span>
                <span>Đăng xuất</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
