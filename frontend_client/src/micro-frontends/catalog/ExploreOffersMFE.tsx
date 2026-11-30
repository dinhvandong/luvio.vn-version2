import React, { useState, useEffect } from 'react';
import { Merchant, Offer } from '../../types';
import { eventBus, MFE_EVENTS } from '../shared/event-bus.ts';
import { getBrandLogo, handleLogoError, handleImageError } from '../../utils/imageUtils';

interface StoreDeal {
  id: string;
  name: string;
  logo: string;
  badge?: {
    text: string;
    bgClass: string;
  };
  verified: boolean;
  rating: number;
  reviewsCount: string;
  cashbackText: string;
  cashbackNum: number;
  category: 'ecom' | 'food' | 'travel' | 'tech' | 'fashion' | 'mom' | 'edu';
  description: string;
  couponCode?: string;
  couponLabel?: string;
  tags: { text: string; icon?: string; colorClass?: string }[];
  payoutSpeed: 'instant' | '24h' | 'standard';
  dealType: 'flash' | 'exclusive' | 'double' | 'freemail';
  actionText: string;
  actionIcon: string;
  merchantRefId?: string;
}

const STORE_DEALS_DATA: StoreDeal[] = [
  {
    id: 'shopee',
    name: 'Shopee',
    logo: getBrandLogo('shopee'),
    badge: { text: 'HOT DEAL', bgClass: 'bg-secondary text-on-secondary' },
    verified: true,
    rating: 4.9,
    reviewsCount: '128.5k lượt mua',
    cashbackText: 'Đến 20.0%',
    cashbackNum: 20.0,
    category: 'ecom',
    description: 'Áp dụng cho mọi ngành hàng Tiêu dùng, Điện tử, Thời trang & Đời sống với hoàn tiền tự động vào ví.',
    tags: [
      { text: '45 Mã voucher' },
      { text: 'Duyệt 2h', icon: 'bolt', colorClass: 'text-tertiary' },
    ],
    payoutSpeed: 'instant',
    dealType: 'flash',
    actionText: 'Nhận hoàn tiền ngay',
    actionIcon: 'launch',
  },
  {
    id: 'lazada',
    name: 'Lazada',
    logo: getBrandLogo('lazada'),
    badge: { text: 'MÃ ĐỘC QUYỀN', bgClass: 'bg-primary text-on-primary' },
    verified: true,
    rating: 4.8,
    reviewsCount: '94.2k lượt mua',
    cashbackText: 'Đến 15.0%',
    cashbackNum: 15.0,
    category: 'ecom',
    couponCode: 'LUVIO50K',
    couponLabel: 'Mã giảm thêm:',
    description: 'Áp dụng toàn sàn cho đơn từ 250k. Tích hợp thanh toán Luvio hoàn thêm 5%.',
    tags: [
      { text: '38 Mã voucher' },
      { text: 'Duyệt 24h', icon: 'bolt', colorClass: 'text-tertiary' },
    ],
    payoutSpeed: '24h',
    dealType: 'exclusive',
    actionText: 'Lấy mã & Mua sắm',
    actionIcon: 'arrow_forward',
  },
  {
    id: 'tiktok',
    name: 'TikTok Shop',
    logo: getBrandLogo('tiktok-shop'),
    badge: { text: 'TRENDING', bgClass: 'bg-tertiary text-on-tertiary' },
    verified: true,
    rating: 4.9,
    reviewsCount: '185.1k lượt mua',
    cashbackText: 'Đến 18.5%',
    cashbackNum: 18.5,
    category: 'ecom',
    description: 'Hoàn tiền tự động trực tiếp trên các phiên Livestream và giỏ hàng video ngắn TikTok.',
    tags: [
      { text: 'Livestream Flash' },
      { text: 'Tự động kết nối', icon: 'check_circle', colorClass: 'text-tertiary' },
    ],
    payoutSpeed: 'instant',
    dealType: 'double',
    actionText: 'Nhận hoàn tiền ngay',
    actionIcon: 'launch',
  },
  {
    id: 'tiki',
    name: 'Tiki',
    logo: getBrandLogo('tiki'),
    verified: true,
    rating: 4.7,
    reviewsCount: '62.3k lượt mua',
    cashbackText: 'Đến 12.0%',
    cashbackNum: 12.0,
    category: 'ecom',
    description: 'Chính hãng TikiNOW giao siêu tốc 2h. Tích lũy tiền hoàn cho sách, điện máy gia dụng và hàng tiêu dùng.',
    tags: [
      { text: '22 Mã voucher' },
      { text: 'Giao 2H', colorClass: 'text-tertiary' },
    ],
    payoutSpeed: '24h',
    dealType: 'freemail',
    actionText: 'Nhận hoàn tiền ngay',
    actionIcon: 'launch',
  },
  {
    id: 'traveloka',
    name: 'Traveloka',
    logo: getBrandLogo('traveloka'),
    badge: { text: 'DU LỊCH HOT', bgClass: 'bg-tertiary text-on-tertiary' },
    verified: true,
    rating: 4.9,
    reviewsCount: '45.9k lượt đặt',
    cashbackText: 'Đến 10.5%',
    cashbackNum: 10.5,
    category: 'travel',
    description: 'Vé máy bay nội địa & quốc tế, đặt phòng khách sạn và vé trải nghiệm Xperience trên toàn thế giới.',
    tags: [
      { text: 'Khách sạn 4-5 sao' },
      { text: 'Vé bay 0đ', colorClass: 'text-tertiary' },
    ],
    payoutSpeed: 'standard',
    dealType: 'flash',
    actionText: 'Đặt phòng & Nhận hoàn',
    actionIcon: 'flight_takeoff',
  },
  {
    id: 'agoda',
    name: 'Agoda',
    logo: getBrandLogo('agoda'),
    verified: true,
    rating: 4.8,
    reviewsCount: '81.2k lượt đặt',
    cashbackText: 'Đến 8.0%',
    cashbackNum: 8.0,
    category: 'travel',
    description: 'Hơn 2.000.000 khách sạn toàn cầu, chính sách hoàn hủy linh hoạt, tích lũy thêm Luvio Cash.',
    tags: [
      { text: '19 Mã VIP' },
      { text: 'Global Stay', colorClass: 'text-primary' },
    ],
    payoutSpeed: 'standard',
    dealType: 'exclusive',
    actionText: 'Nhận hoàn tiền ngay',
    actionIcon: 'launch',
  },
  {
    id: 'cellphones',
    name: 'CellphoneS',
    logo: getBrandLogo('cellphones'),
    badge: { text: 'ĐỘC QUYỀN', bgClass: 'bg-error text-on-error' },
    verified: true,
    rating: 4.9,
    reviewsCount: '38.0k lượt mua',
    cashbackText: 'Đến 6.5%',
    cashbackNum: 6.5,
    category: 'tech',
    couponCode: 'CPSLUVIO10',
    couponLabel: 'Mã giảm phụ kiện:',
    description: 'Hệ thống bán lẻ ủy quyền Apple, Samsung, Xiaomi với hơn 115 cửa hàng toàn quốc.',
    tags: [
      { text: 'Apple & Samsung' },
      { text: 'Duyệt nhanh 1h', icon: 'bolt', colorClass: 'text-tertiary' },
    ],
    payoutSpeed: 'instant',
    dealType: 'exclusive',
    actionText: 'Lấy mã & Mua sắm',
    actionIcon: 'shopping_cart',
  },
  {
    id: 'samsung',
    name: 'Samsung Store',
    logo: getBrandLogo('samsung'),
    verified: true,
    rating: 4.9,
    reviewsCount: '21.4k lượt mua',
    cashbackText: 'Đến 9.0%',
    cashbackNum: 9.0,
    category: 'tech',
    description: 'Cửa hàng chính hãng Samsung Online: Galaxy S24 Series, Z Fold6, TV OLED và máy giặt sấy thông minh.',
    tags: [
      { text: 'Trả góp 0%' },
      { text: 'Bảo hành VIP 2 năm', colorClass: 'text-primary' },
    ],
    payoutSpeed: '24h',
    dealType: 'double',
    actionText: 'Nhận hoàn tiền ngay',
    actionIcon: 'launch',
  },
  {
    id: 'grabfood',
    name: 'GrabFood',
    logo: getBrandLogo('grab'),
    verified: true,
    rating: 4.8,
    reviewsCount: '112k đơn hàng',
    cashbackText: 'Đến 10.0%',
    cashbackNum: 10.0,
    category: 'food',
    description: 'Đặt món ăn hằng ngày, cà phê, trà sữa và đi chợ siêu thị GrabMart nhận hoàn tiền tức thì.',
    tags: [
      { text: 'Freeship Extra' },
      { text: 'Hoàn tức thì', colorClass: 'text-tertiary' },
    ],
    payoutSpeed: 'instant',
    dealType: 'freemail',
    actionText: 'Đặt món & Nhận hoàn',
    actionIcon: 'restaurant_menu',
  },
  {
    id: 'uniqlo',
    name: 'Uniqlo',
    logo: getBrandLogo('uniqlo'),
    verified: true,
    rating: 4.9,
    reviewsCount: '53.2k lượt mua',
    cashbackText: 'Đến 8.5%',
    cashbackNum: 8.5,
    category: 'fashion',
    description: 'Thời trang phong cách LifeWear, áo khoác chống nắng UV, trang phục công sở và bộ sưu tập độc quyền.',
    tags: [
      { text: 'Đổi trả 30 ngày' },
      { text: 'Chính hãng 100%', colorClass: 'text-primary' },
    ],
    payoutSpeed: 'standard',
    dealType: 'exclusive',
    actionText: 'Nhận hoàn tiền ngay',
    actionIcon: 'launch',
  },
  {
    id: 'watsons',
    name: 'Watsons',
    logo: getBrandLogo('watsons'),
    badge: { text: 'FLASH CODE', bgClass: 'bg-primary text-on-primary' },
    verified: true,
    rating: 4.8,
    reviewsCount: '29.6k lượt mua',
    cashbackText: 'Đến 14.0%',
    cashbackNum: 14.0,
    category: 'fashion',
    couponCode: 'WATBEAUTY',
    couponLabel: 'Mã giảm Skincare:',
    description: 'Chuỗi bán lẻ mỹ phẩm, thực phẩm bảo vệ sức khỏe và chăm sóc cá nhân chính hãng hàng đầu Châu Á.',
    tags: [
      { text: 'Mỹ phẩm chính hãng' },
      { text: 'Freeship đơn 199k', colorClass: 'text-tertiary' },
    ],
    payoutSpeed: '24h',
    dealType: 'flash',
    actionText: 'Lấy mã & Mua sắm',
    actionIcon: 'arrow_forward',
  },
  {
    id: 'ankhang',
    name: 'Nhà Thuốc An Khang',
    logo: getBrandLogo('ankhang'),
    verified: true,
    rating: 4.9,
    reviewsCount: '17.8k lượt mua',
    cashbackText: 'Đến 7.5%',
    cashbackNum: 7.5,
    category: 'mom',
    description: 'Dược phẩm, thực phẩm chức năng, vitamin & khoáng chất, thiết bị y tế gia đình từ tập đoàn MWG.',
    tags: [
      { text: 'Dược sĩ tư vấn' },
      { text: 'Giao thuốc 1h', colorClass: 'text-tertiary' },
    ],
    payoutSpeed: 'instant',
    dealType: 'freemail',
    actionText: 'Nhận hoàn tiền ngay',
    actionIcon: 'launch',
  },
];

interface ExploreOffersMFEProps {
  merchants?: Merchant[];
  offers?: Offer[];
  onNavigateHome?: () => void;
}

export const ExploreOffersMFE: React.FC<ExploreOffersMFEProps> = ({
  merchants = [],
  onNavigateHome,
}) => {
  // Category chip filter
  const [selectedCat, setSelectedCat] = useState<string>('all');
  // Secondary dropdown filters
  const [cashbackFilter, setCashbackFilter] = useState<string>('all');
  const [speedFilter, setSpeedFilter] = useState<string>('all');
  const [dealTypeFilter, setDealTypeFilter] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<string>('popular');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Live countdown timer state (hours, mins, secs)
  const [countdown, setCountdown] = useState<{ hours: string; mins: string; secs: string }>({
    hours: '08',
    mins: '25',
    secs: '22',
  });

  useEffect(() => {
    let totalSeconds = 8 * 3600 + 25 * 60 + 22;
    const interval = setInterval(() => {
      if (totalSeconds > 0) {
        totalSeconds--;
        const hours = Math.floor(totalSeconds / 3600);
        const mins = Math.floor((totalSeconds % 3600) / 60);
        const secs = totalSeconds % 60;
        setCountdown({
          hours: String(hours).padStart(2, '0'),
          mins: String(mins).padStart(2, '0'),
          secs: String(secs).padStart(2, '0'),
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => {
      setCopiedCode(null);
    }, 2500);
  };

  const handleOpenTracking = (deal: StoreDeal) => {
    // Look up matching merchant from loaded MongoDB data or synthesize rich merchant payload
    const matched = merchants.find(
      (m) => m.name.toLowerCase() === deal.name.toLowerCase() || m.slug.includes(deal.id)
    );

    const payload: Merchant = matched || {
      _id: deal.id,
      name: deal.name,
      slug: deal.id,
      category: deal.category,
      logo: deal.logo,
      maxCashbackRate: deal.cashbackNum / 100,
      displayCashback: deal.cashbackText,
      description: deal.description,
      avgConfirmationDays: deal.payoutSpeed === 'instant' ? 1 : 24,
      partnerCommissionRate: (deal.cashbackNum + 2) / 100,
      rating: deal.rating,
      totalOrders: 50000,
      popular: true,
      terms: ['Hoàn tiền tự động vào ví', 'Chỉ áp dụng đơn hàng hợp lệ'],
    };

    eventBus.emit(MFE_EVENTS.OPEN_TRACKING, payload);
  };

  const handleResetFilters = () => {
    setSelectedCat('all');
    setCashbackFilter('all');
    setSpeedFilter('all');
    setDealTypeFilter('all');
    setSortOrder('popular');
  };

  // Filter deals logic
  const filteredDeals = STORE_DEALS_DATA.filter((item) => {
    // 1. Category
    if (selectedCat !== 'all' && item.category !== selectedCat) {
      return false;
    }
    // 2. Min cashback
    if (cashbackFilter !== 'all') {
      const minVal = parseFloat(cashbackFilter);
      if (item.cashbackNum < minVal) return false;
    }
    // 3. Payout Speed
    if (speedFilter !== 'all' && item.payoutSpeed !== speedFilter) {
      return false;
    }
    // 4. Deal Type
    if (dealTypeFilter !== 'all' && item.dealType !== dealTypeFilter) {
      return false;
    }
    return true;
  }).sort((a, b) => {
    if (sortOrder === 'cashback-desc') {
      return b.cashbackNum - a.cashbackNum;
    }
    if (sortOrder === 'rating') {
      return b.rating - a.rating;
    }
    if (sortOrder === 'vouchers') {
      return (b.couponCode ? 2 : 1) - (a.couponCode ? 2 : 1);
    }
    return 0; // Default / popular
  });

  return (
    <div className="flex flex-col w-full bg-background font-body-md text-on-surface">
      {/* Top Ambient Glow and Breadcrumbs */}
      <div className="relative w-full overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[360px] bg-gradient-to-b from-primary/10 via-primary-fixed/30 to-transparent blur-3xl pointer-events-none -z-10"></div>
        <div className="max-w-[1280px] mx-auto px-gutter py-space-md">
          {/* Breadcrumb navigation */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm mb-space-sm"
          >
            <button
              onClick={() => {
                if (onNavigateHome) onNavigateHome();
                else eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'home');
              }}
              className="hover:text-primary transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">home</span>
              Trang chủ
            </button>
            <span className="material-symbols-outlined text-[14px] text-outline-variant">
              chevron_right
            </span>
            <span className="text-on-surface font-semibold">Khám phá ưu đãi &amp; Cửa hàng</span>
          </nav>

          {/* Page Header Section */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md mb-space-lg">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-fixed text-primary font-label-sm text-label-sm mb-3 shadow-sm">
                <span
                  className="material-symbols-outlined text-[16px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  verified
                </span>
                Hơn 50.000+ Đối tác chính hãng &amp; Uy tín
              </div>
              <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight text-3xl font-extrabold">
                Khám Phá Ưu Đãi &amp; Cửa Hàng Hoàn Tiền
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant mt-2 text-slate-600 leading-relaxed">
                Tự động tích lũy tiền hoàn vào ví Luvio khi đặt hàng tại các thương hiệu yêu thích
                của bạn. Tiền mặt thực tế, rút nhanh về tài khoản ngân hàng liên kết.
              </p>
            </div>

            {/* Quick Summary Stats Pills */}
            <div className="flex items-center gap-space-sm overflow-x-auto pb-1 shrink-0">
              <div className="bg-surface-container-lowest px-4 py-2.5 rounded-xl shadow-xs border border-slate-150 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[22px]">percent</span>
                </div>
                <div>
                  <div className="font-headline-sm text-headline-sm text-secondary font-bold leading-tight">
                    Đến 35%
                  </div>
                  <div className="font-body-sm text-body-sm text-on-surface-variant leading-none text-slate-500">
                    Hoàn tiền cao nhất
                  </div>
                </div>
              </div>

              <div className="bg-surface-container-lowest px-4 py-2.5 rounded-xl shadow-xs border border-slate-150 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-tertiary">
                  <span className="material-symbols-outlined text-[22px]">bolt</span>
                </div>
                <div>
                  <div className="font-headline-sm text-headline-sm text-tertiary font-bold leading-tight">
                    2.420+
                  </div>
                  <div className="font-body-sm text-body-sm text-on-surface-variant leading-none text-slate-500">
                    Mã ưu đãi độc quyền
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mega Cashback Promo Banner with Countdown */}
          <section className="relative w-full rounded-2xl bg-gradient-to-r from-primary to-primary-container text-on-primary shadow-xl overflow-hidden mb-space-lg py-10 md:p-8 px-6">
            <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-15 pointer-events-none bg-gradient-to-l from-surface-container-lowest to-transparent mix-blend-overlay"></div>
            <div className="absolute -right-8 -bottom-8 w-60 h-60 rounded-full bg-secondary-container/30 blur-2xl pointer-events-none"></div>

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-space-md">
              <div className="flex items-start md:items-center gap-space-md">
                <div className="w-32 h-32 md:w-48 md:h-48 rounded-2xl overflow-hidden shrink-0 shadow-2xl border-2 border-white/20 bg-surface-container-lowest/10 group">
                  <img
                    src="https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?auto=format&fit=crop&w=600&q=80"
                    alt="Mega Cashback Festival Promotion"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={handleImageError}
                  />
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 font-label-sm text-label-sm uppercase tracking-wider text-secondary-fixed bg-secondary-container/50 px-2.5 py-0.5 rounded-full mb-1">
                    <span className="inline-block w-2 h-2 rounded-full bg-secondary-fixed animate-ping"></span>
                    Sự kiện độc quyền trong tháng
                  </div>
                  <h2 className="font-headline-lg text-headline-lg md:text-[30px] font-extrabold text-white tracking-tight leading-tight mb-2">
                    Mega Cashback Day — Hoàn tiền bùng nổ lên tới 35%
                  </h2>
                  <p className="font-body-md text-body-md text-primary-fixed-dim mt-0.5 text-blue-100">
                    Nhận hoàn tiền X2 cho tất cả đơn hàng phát sinh từ Shopee, Tiki, Traveloka &amp;
                    CellphoneS hôm nay!
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-space-md shrink-0">
                {/* Countdown Container */}
                <div className="flex items-center gap-2 bg-surface-container-lowest/10 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/20">
                  <span className="font-label-sm text-label-sm text-white/80 uppercase text-xs">
                    Kết thúc sau:
                  </span>
                  <div className="flex items-center gap-1.5 font-headline-sm text-headline-sm font-bold text-white">
                    <span className="bg-white/20 px-2 py-0.5 rounded font-mono">
                      {countdown.hours}
                    </span>
                    <span>:</span>
                    <span className="bg-white/20 px-2 py-0.5 rounded font-mono">
                      {countdown.mins}
                    </span>
                    <span>:</span>
                    <span className="bg-white/20 px-2 py-0.5 rounded font-mono">
                      {countdown.secs}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSelectedCat('all');
                    setCashbackFilter('15');
                    const el = document.getElementById('storeCardsGrid');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="bg-white text-primary hover:bg-slate-100 font-label-md text-label-md px-5 py-3 rounded-xl font-bold transition-all shadow-md hover:scale-[1.02] active:scale-95 flex items-center gap-2 shrink-0 cursor-pointer"
                  type="button"
                >
                  <span>Khám phá Mega Deals</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </div>
            </div>
          </section>

          {/* Smart Filter & Search Bar Cluster */}
          <section className="flex flex-col gap-space-md bg-surface-container-lowest p-space-md md:p-space-lg rounded-2xl shadow-xs border border-slate-150 mb-space-lg">
            {/* Category Tab Chips */}
            <div
              className="flex items-center gap-space-xs overflow-x-auto pb-1 scrollbar-none"
              id="categoryChips"
            >
              <button
                onClick={() => setSelectedCat('all')}
                className={`cat-chip whitespace-nowrap px-4 py-2 rounded-full font-label-md text-label-md transition-all flex items-center gap-1.5 cursor-pointer ${
                  selectedCat === 'all'
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant'
                }`}
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">apps</span>
                <span>Tất cả</span>
                <span className="bg-white/25 px-1.5 py-0.2 rounded-full text-xs font-mono">
                  54.2K
                </span>
              </button>

              <button
                onClick={() => setSelectedCat('ecom')}
                className={`cat-chip whitespace-nowrap px-4 py-2 rounded-full font-label-md text-label-md transition-all flex items-center gap-1.5 cursor-pointer ${
                  selectedCat === 'ecom'
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant'
                }`}
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
                <span>Thương mại điện tử</span>
              </button>

              <button
                onClick={() => setSelectedCat('food')}
                className={`cat-chip whitespace-nowrap px-4 py-2 rounded-full font-label-md text-label-md transition-all flex items-center gap-1.5 cursor-pointer ${
                  selectedCat === 'food'
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant'
                }`}
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">restaurant</span>
                <span>Ẩm thực &amp; F&amp;B</span>
              </button>

              <button
                onClick={() => setSelectedCat('travel')}
                className={`cat-chip whitespace-nowrap px-4 py-2 rounded-full font-label-md text-label-md transition-all flex items-center gap-1.5 cursor-pointer ${
                  selectedCat === 'travel'
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant'
                }`}
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">flight</span>
                <span>Du lịch &amp; Khách sạn</span>
              </button>

              <button
                onClick={() => setSelectedCat('tech')}
                className={`cat-chip whitespace-nowrap px-4 py-2 rounded-full font-label-md text-label-md transition-all flex items-center gap-1.5 cursor-pointer ${
                  selectedCat === 'tech'
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant'
                }`}
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">devices</span>
                <span>Công nghệ &amp; Điện máy</span>
              </button>

              <button
                onClick={() => setSelectedCat('fashion')}
                className={`cat-chip whitespace-nowrap px-4 py-2 rounded-full font-label-md text-label-md transition-all flex items-center gap-1.5 cursor-pointer ${
                  selectedCat === 'fashion'
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant'
                }`}
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">styler</span>
                <span>Thời trang &amp; Mỹ phẩm</span>
              </button>

              <button
                onClick={() => setSelectedCat('mom')}
                className={`cat-chip whitespace-nowrap px-4 py-2 rounded-full font-label-md text-label-md transition-all flex items-center gap-1.5 cursor-pointer ${
                  selectedCat === 'mom'
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant'
                }`}
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">child_care</span>
                <span>Mẹ &amp; Bé</span>
              </button>

              <button
                onClick={() => setSelectedCat('edu')}
                className={`cat-chip whitespace-nowrap px-4 py-2 rounded-full font-label-md text-label-md transition-all flex items-center gap-1.5 cursor-pointer ${
                  selectedCat === 'edu'
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant'
                }`}
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">menu_book</span>
                <span>Sách &amp; Khóa học</span>
              </button>
            </div>

            {/* Filter Sub-Controls & Sorters Row */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-space-sm pt-space-xs items-center">
              {/* Cashback % Dropdown Pill */}
              <div className="md:col-span-3">
                <div className="relative">
                  <select
                    value={cashbackFilter}
                    onChange={(e) => setCashbackFilter(e.target.value)}
                    className="w-full bg-surface-container-low hover:bg-surface-container text-on-surface font-body-sm text-body-sm px-3.5 py-2.5 rounded-xl appearance-none cursor-pointer focus:outline-none focus:bg-surface-container-high transition-colors pr-9 border border-slate-200"
                    id="cashbackFilter"
                  >
                    <option value="all">Mức hoàn tiền: Mọi mức</option>
                    <option value="5">Hoàn từ 5% trở lên</option>
                    <option value="10">Hoàn từ 10% trở lên</option>
                    <option value="15">Hoàn từ 15% trở lên</option>
                    <option value="20">Siêu hoàn tiền (20% - 35%)</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none text-[18px]">
                    expand_more
                  </span>
                </div>
              </div>

              {/* Payout Speed Filter */}
              <div className="md:col-span-3">
                <div className="relative">
                  <select
                    value={speedFilter}
                    onChange={(e) => setSpeedFilter(e.target.value)}
                    className="w-full bg-surface-container-low hover:bg-surface-container text-on-surface font-body-sm text-body-sm px-3.5 py-2.5 rounded-xl appearance-none cursor-pointer focus:outline-none focus:bg-surface-container-high transition-colors pr-9 border border-slate-200"
                    id="speedFilter"
                  >
                    <option value="all">Thời gian xác nhận hoàn</option>
                    <option value="instant">Xác nhận tức thì (&lt; 2 giờ)</option>
                    <option value="24h">Nhanh trong 24 giờ</option>
                    <option value="standard">Chuẩn đối tác (15 - 30 ngày)</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none text-[18px]">
                    expand_more
                  </span>
                </div>
              </div>

              {/* Deal Type Filter */}
              <div className="md:col-span-3">
                <div className="relative">
                  <select
                    value={dealTypeFilter}
                    onChange={(e) => setDealTypeFilter(e.target.value)}
                    className="w-full bg-surface-container-low hover:bg-surface-container text-on-surface font-body-sm text-body-sm px-3.5 py-2.5 rounded-xl appearance-none cursor-pointer focus:outline-none focus:bg-surface-container-high transition-colors pr-9 border border-slate-200"
                    id="dealTypeFilter"
                  >
                    <option value="all">Loại ưu đãi: Tất cả</option>
                    <option value="flash">Flash Deal có hạn</option>
                    <option value="exclusive">Mã giảm độc quyền</option>
                    <option value="double">Hoàn tiền nhân đôi X2</option>
                    <option value="freemail">Miễn phí vận chuyển</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none text-[18px]">
                    expand_more
                  </span>
                </div>
              </div>

              {/* Sorting Mode */}
              <div className="md:col-span-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-outline text-[18px] shrink-0">
                  sort
                </span>
                <div className="relative w-full">
                  <select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="w-full bg-surface-container-low hover:bg-surface-container text-on-surface font-label-md text-label-md px-3.5 py-2.5 rounded-xl appearance-none cursor-pointer focus:outline-none focus:bg-surface-container-high transition-colors pr-9 border border-slate-200"
                    id="sortOrder"
                  >
                    <option value="popular">Sắp xếp: Phổ biến nhất</option>
                    <option value="cashback-desc">% Hoàn tiền cao nhất</option>
                    <option value="rating">Được đánh giá cao nhất</option>
                    <option value="vouchers">Nhiều coupon nhất</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none text-[18px]">
                    expand_more
                  </span>
                </div>
              </div>
            </div>

            {/* Filter Tags Status Row */}
            <div className="flex flex-wrap items-center justify-between gap-space-sm pt-space-xs border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-2 text-on-surface-variant font-body-sm text-body-sm">
                <span>
                  Đang hiển thị:{' '}
                  <strong className="text-on-surface font-bold text-primary">
                    {filteredDeals.length}
                  </strong>{' '}
                  cửa hàng nổi bật
                </span>

                {selectedCat !== 'all' && (
                  <span className="inline-flex items-center gap-1 bg-surface-container px-2.5 py-1 rounded-md text-primary font-label-sm text-label-sm">
                    Danh mục: {selectedCat}
                    <button
                      onClick={() => setSelectedCat('all')}
                      aria-label="Xóa bộ lọc"
                      className="hover:text-error cursor-pointer"
                      type="button"
                    >
                      <span className="material-symbols-outlined text-[14px]">close</span>
                    </button>
                  </span>
                )}

                {cashbackFilter !== 'all' && (
                  <span className="inline-flex items-center gap-1 bg-surface-container px-2.5 py-1 rounded-md text-on-surface font-label-sm text-label-sm">
                    Hoàn từ {cashbackFilter}%+
                    <button
                      onClick={() => setCashbackFilter('all')}
                      aria-label="Xóa bộ lọc"
                      className="hover:text-error cursor-pointer"
                      type="button"
                    >
                      <span className="material-symbols-outlined text-[14px]">close</span>
                    </button>
                  </span>
                )}

                {speedFilter !== 'all' && (
                  <span className="inline-flex items-center gap-1 bg-surface-container px-2.5 py-1 rounded-md text-tertiary font-label-sm text-label-sm">
                    Xác nhận: {speedFilter}
                    <button
                      onClick={() => setSpeedFilter('all')}
                      aria-label="Xóa bộ lọc"
                      className="hover:text-error cursor-pointer"
                      type="button"
                    >
                      <span className="material-symbols-outlined text-[14px]">close</span>
                    </button>
                  </span>
                )}

                {dealTypeFilter !== 'all' && (
                  <span className="inline-flex items-center gap-1 bg-surface-container px-2.5 py-1 rounded-md text-secondary font-label-sm text-label-sm">
                    Deal: {dealTypeFilter}
                    <button
                      onClick={() => setDealTypeFilter('all')}
                      aria-label="Xóa bộ lọc"
                      className="hover:text-error cursor-pointer"
                      type="button"
                    >
                      <span className="material-symbols-outlined text-[14px]">close</span>
                    </button>
                  </span>
                )}
              </div>

              <button
                onClick={handleResetFilters}
                className="text-primary hover:text-primary-container font-label-sm text-label-sm flex items-center gap-1 transition-colors cursor-pointer"
                type="button"
              >
                <span className="material-symbols-outlined text-[16px]">restart_alt</span>
                Đặt lại bộ lọc
              </button>
            </div>
          </section>

          {/* Store & Deals Rich Grid */}
          <section
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-space-md mb-space-xl"
            id="storeCardsGrid"
          >
            {filteredDeals.map((deal) => (
              <article
                key={deal.id}
                className="group bg-surface-container-lowest rounded-2xl p-space-md shadow-xs hover:shadow-xl border border-slate-150 transition-all duration-300 flex flex-col justify-between relative overflow-hidden"
              >
                {deal.badge && (
                  <div
                    className={`absolute top-0 right-0 ${deal.badge.bgClass} font-label-sm text-label-sm px-3 py-1 rounded-bl-xl shadow-xs font-bold text-[11px]`}
                  >
                    {deal.badge.text}
                  </div>
                )}

                <div>
                  <div className="flex items-center gap-3 mb-space-sm">
                    <div className="w-14 h-14 rounded-xl bg-surface-container-low p-2 border border-slate-150 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200">
                      <img
                        className="w-full h-full object-contain"
                        alt={deal.name}
                        referrerPolicy="no-referrer"
                        src={deal.logo}
                        onError={(e) => handleLogoError(e, deal.name)}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold truncate">
                          {deal.name}
                        </h3>
                        {deal.verified && (
                          <span
                            className="material-symbols-outlined text-primary text-[16px]"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                            title="Đối tác xác minh"
                          >
                            verified
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-on-surface-variant font-body-sm text-body-sm">
                        <span
                          className="material-symbols-outlined text-[15px] text-amber-500"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          star
                        </span>
                        <span className="font-semibold text-on-surface">{deal.rating}</span>
                        <span className="text-slate-400 text-xs">({deal.reviewsCount})</span>
                      </div>
                    </div>
                  </div>

                  {/* Cashback Rate Highlight */}
                  <div className="bg-secondary/10 px-3.5 py-2 rounded-xl mb-3 flex items-center justify-between border border-secondary/15">
                    <span className="font-body-sm text-body-sm text-secondary font-medium">
                      Hoàn tiền thực tế:
                    </span>
                    <span className="font-headline-sm text-headline-sm text-secondary font-extrabold tracking-tight">
                      {deal.cashbackText}
                    </span>
                  </div>

                  {/* Coupon Box if present */}
                  {deal.couponCode && (
                    <div className="bg-surface-container-low p-2.5 rounded-xl mb-3 flex items-center justify-between border border-dashed border-slate-300">
                      <div className="min-w-0 pr-2">
                        <div className="font-label-sm text-label-sm text-on-surface-variant leading-none text-slate-500 text-[11px]">
                          {deal.couponLabel || 'Mã ưu đãi:'}
                        </div>
                        <span className="font-label-md text-label-md text-primary font-mono font-bold tracking-wider">
                          {deal.couponCode}
                        </span>
                      </div>
                      <button
                        className="bg-surface-container-lowest hover:bg-surface-container text-primary font-label-sm text-label-sm px-2.5 py-1.5 rounded-lg shadow-xs transition-colors shrink-0 cursor-pointer border border-slate-200"
                        onClick={() => handleCopyCode(deal.couponCode!)}
                        type="button"
                      >
                        {copiedCode === deal.couponCode ? 'Đã sao chép!' : 'Sao chép mã'}
                      </button>
                    </div>
                  )}

                  <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 mb-3 text-slate-600 text-xs leading-relaxed">
                    {deal.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-space-md">
                    {deal.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className={`bg-surface-container-low ${
                          tag.colorClass || 'text-on-surface-variant'
                        } font-label-sm text-label-sm px-2.5 py-1 rounded-lg flex items-center gap-1 text-[11px] font-medium`}
                      >
                        {tag.icon && (
                          <span className="material-symbols-outlined text-[13px]">{tag.icon}</span>
                        )}
                        {tag.text}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-space-xs grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      const merchantMatch = merchants.find(
                        (m) =>
                          m.slug === deal.id ||
                          m.name.toLowerCase().includes(deal.name.toLowerCase()) ||
                          deal.name.toLowerCase().includes(m.name.toLowerCase())
                      );
                      eventBus.emit(MFE_EVENTS.OPEN_BRAND_DETAIL, merchantMatch?.slug || deal.id);
                    }}
                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-label-md text-label-md py-2 px-3 rounded-xl font-bold transition-all flex items-center justify-center gap-1 cursor-pointer text-xs"
                    type="button"
                  >
                    <span>Chi tiết</span>
                    <span className="material-symbols-outlined text-[16px]">visibility</span>
                  </button>
                  <button
                    onClick={() => handleOpenTracking(deal)}
                    className="w-full bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md py-2 px-3 rounded-xl font-bold transition-all shadow-xs flex items-center justify-center gap-1 group-hover:shadow-md cursor-pointer text-xs"
                    type="button"
                  >
                    <span>Mua ngay</span>
                    <span className="material-symbols-outlined text-[16px]">
                      {deal.actionIcon}
                    </span>
                  </button>
                </div>
              </article>
            ))}
          </section>

          {/* Pagination Component */}
          <section className="flex flex-col sm:flex-row items-center justify-between gap-space-md bg-surface-container-lowest p-space-md rounded-2xl shadow-xs border border-slate-150 mb-space-xl">
            <span className="font-body-sm text-body-sm text-on-surface-variant text-slate-500">
              Hiển thị <strong className="text-on-surface font-bold text-slate-800">1 - {filteredDeals.length}</strong>{' '}
              trong số <strong className="text-on-surface font-bold text-slate-800">324</strong> thương hiệu đối tác
            </span>
            <nav aria-label="Pagination" className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                aria-label="Trang trước"
                className="w-9 h-9 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface-variant flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_left</span>
              </button>

              <button
                onClick={() => setCurrentPage(1)}
                className={`w-9 h-9 rounded-xl font-label-md text-label-md flex items-center justify-center shadow-xs cursor-pointer ${
                  currentPage === 1
                    ? 'bg-primary text-on-primary font-bold'
                    : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
                }`}
                type="button"
              >
                1
              </button>
              <button
                onClick={() => setCurrentPage(2)}
                className={`w-9 h-9 rounded-xl font-label-md text-label-md flex items-center justify-center transition-colors cursor-pointer ${
                  currentPage === 2
                    ? 'bg-primary text-on-primary font-bold'
                    : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
                }`}
                type="button"
              >
                2
              </button>
              <button
                onClick={() => setCurrentPage(3)}
                className={`w-9 h-9 rounded-xl font-label-md text-label-md flex items-center justify-center transition-colors cursor-pointer ${
                  currentPage === 3
                    ? 'bg-primary text-on-primary font-bold'
                    : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
                }`}
                type="button"
              >
                3
              </button>
              <span className="w-8 h-9 flex items-center justify-center text-outline font-label-md text-label-md text-slate-400">
                ...
              </span>
              <button
                onClick={() => setCurrentPage(25)}
                className={`w-9 h-9 rounded-xl font-label-md text-label-md flex items-center justify-center transition-colors cursor-pointer ${
                  currentPage === 25
                    ? 'bg-primary text-on-primary font-bold'
                    : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
                }`}
                type="button"
              >
                25
              </button>
              <button
                onClick={() => setCurrentPage((p) => Math.min(25, p + 1))}
                aria-label="Trang kế tiếp"
                className="w-9 h-9 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface-variant flex items-center justify-center transition-colors cursor-pointer"
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              </button>
            </nav>
          </section>

          {/* Educational / Smart Pro Tips Bento Section */}
          <section className="mb-space-xl">
            <div className="text-center max-w-xl mx-auto mb-space-lg">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold">
                Bí quyết mua sắm thông minh
              </span>
              <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight mt-1 text-2xl">
                Mẹo Nhận Hoàn Tiền Tối Đa Cùng Luvio
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant mt-2 text-slate-600">
                Đảm bảo 100% đơn hàng ghi nhận thành công và số tiền hoàn không bị thất lạc qua 4 lưu ý vàng.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-md">
              {/* TIP 1 */}
              <div className="bg-surface-container-lowest p-space-md rounded-2xl shadow-xs border border-slate-150 hover:shadow-md transition-shadow relative">
                <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-space-sm">
                  <span className="material-symbols-outlined text-[26px]">open_in_new</span>
                </div>
                <div className="inline-block px-2 py-0.5 rounded bg-surface-container text-primary font-label-sm text-label-sm mb-2 font-bold text-[11px]">
                  Bước 1: Chuyển hướng sạch
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-1">
                  Bắt đầu từ link Luvio
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant text-slate-600 text-xs leading-relaxed">
                  Luôn nhấn "Nhận hoàn tiền" trên website hoặc app Luvio ngay trước khi tiến hành thanh toán giỏ hàng.
                </p>
              </div>

              {/* TIP 2 */}
              <div className="bg-surface-container-lowest p-space-md rounded-2xl shadow-xs border border-slate-150 hover:shadow-md transition-shadow relative">
                <div className="w-12 h-12 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center mb-space-sm">
                  <span className="material-symbols-outlined text-[26px]">cookie</span>
                </div>
                <div className="inline-block px-2 py-0.5 rounded bg-surface-container text-secondary font-label-sm text-label-sm mb-2 font-bold text-[11px]">
                  Bước 2: Tránh chặn Cookie
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-1">
                  Tắt AdBlock khi mua sắm
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant text-slate-600 text-xs leading-relaxed">
                  Tạm tắt các tiện ích chặn quảng cáo trên trình duyệt để cookie của đối tác ghi nhận nguồn hoa hồng chính xác.
                </p>
              </div>

              {/* TIP 3 */}
              <div className="bg-surface-container-lowest p-space-md rounded-2xl shadow-xs border border-slate-150 hover:shadow-md transition-shadow relative">
                <div className="w-12 h-12 rounded-xl bg-tertiary/10 text-tertiary flex items-center justify-center mb-space-sm">
                  <span className="material-symbols-outlined text-[26px]">layers</span>
                </div>
                <div className="inline-block px-2 py-0.5 rounded bg-surface-container text-tertiary font-label-sm text-label-sm mb-2 font-bold text-[11px]">
                  Bước 3: Gộp tầng ưu đãi
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-1">
                  Áp mã giảm giá kép
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant text-slate-600 text-xs leading-relaxed">
                  Sử dụng đồng thời Voucher sàn + Mã độc quyền Luvio + Hoàn tiền ví để tiết kiệm lên tới 40% giá trị gốc.
                </p>
              </div>

              {/* TIP 4 */}
              <div className="bg-surface-container-lowest p-space-md rounded-2xl shadow-xs border border-slate-150 hover:shadow-md transition-shadow relative">
                <div className="w-12 h-12 rounded-xl bg-surface-container-high text-primary flex items-center justify-center mb-space-sm">
                  <span className="material-symbols-outlined text-[26px]">account_balance</span>
                </div>
                <div className="inline-block px-2 py-0.5 rounded bg-surface-container text-on-surface font-label-sm text-label-sm mb-2 font-bold text-[11px]">
                  Bước 4: Rút tiền 0đ phí
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-1">
                  Rút về ngân hàng 24/7
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant text-slate-600 text-xs leading-relaxed">
                  Chỉ cần số dư đạt tối thiểu 50.000₫, bạn có thể rút trực tiếp về bất kỳ tài khoản ngân hàng nội địa hoặc ví MoMo.
                </p>
              </div>
            </div>
          </section>

          {/* App Download Mini CTA Bar */}
          <section className="bg-gradient-to-br from-surface-container-high via-surface-container to-surface-container-lowest rounded-2xl p-space-lg flex flex-col md:flex-row items-center justify-between gap-space-lg mb-space-xl border border-slate-200">
            <div className="flex items-center gap-space-md">
              <div className="w-16 h-16 rounded-2xl bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-md">
                <span className="material-symbols-outlined text-[32px]">smartphone</span>
              </div>
              <div>
                <h3 className="font-headline-md text-headline-md text-on-surface font-bold text-xl">
                  Cài đặt Extension &amp; Ứng dụng Luvio
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant mt-0.5 text-slate-600 text-sm">
                  Tự động nhắc hoàn tiền ngay khi bạn lướt web mua sắm, không bao giờ bỏ lỡ voucher hot!
                </p>
              </div>
            </div>
            <div className="flex items-center gap-space-sm shrink-0">
              <button
                onClick={() => {
                  alert('Luvio Chrome Extension sẽ kích hoạt tự động nhắc hoàn tiền trên 50.000+ website đối tác!');
                }}
                className="bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md px-5 py-2.5 rounded-xl font-bold transition-all shadow-sm flex items-center gap-2 cursor-pointer"
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">extension</span>
                Thêm vào Chrome (Miễn phí)
              </button>
              <button
                onClick={() => {
                  const footer = document.querySelector('footer');
                  if (footer) footer.scrollIntoView({ behavior: 'smooth' });
                }}
                className="bg-surface-container-lowest hover:bg-surface-container text-on-surface font-label-md text-label-md px-4 py-2.5 rounded-xl font-semibold transition-colors shadow-xs flex items-center gap-2 cursor-pointer border border-slate-200"
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">qr_code_2</span>
                Tải app di động
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
