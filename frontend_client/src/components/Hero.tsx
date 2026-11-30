import React, { useState, useEffect, useRef } from 'react';
import { handleImageError } from '../utils/imageUtils';
import { User, UserBalances } from '../types';
import { eventBus, MFE_EVENTS } from '../micro-frontends/shared/event-bus.ts';

interface HeroProps {
  onSearchSubmit: (query: string) => void;
  onSelectMerchant: (merchantSlug: string) => void;
  onOpenWallet: () => void;
  isLoggedIn?: boolean;
  user?: User | null;
  balances?: UserBalances | null;
}

export const Hero: React.FC<HeroProps> = ({
  onSearchSubmit,
  onSelectMerchant,
  onOpenWallet,
  isLoggedIn = false,
  user = null,
  balances = null,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);
  const autoSlideRef = useRef<NodeJS.Timeout | null>(null);

  const slides = [
    {
      url: 'https://images.unsplash.com/photo-1481437156560-3205f6a55735?auto=format&fit=crop&w=2000&q=85',
      alt: 'Mua sắm tại trung tâm thương mại',
    },
    {
      url: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=2000&q=85',
      alt: 'Du lịch và trải nghiệm phong cách sống',
    },
    {
      url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=2000&q=85',
      alt: 'Ẩm thực, cà phê và trải nghiệm phong cách sống',
    },
  ];

  const popularKeywords = ['Shopee', 'Lazada', 'Tiki', 'Grab', 'Du lịch', 'Ăn uống'];

  const startAutoSlide = () => {
    stopAutoSlide();
    autoSlideRef.current = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
  };

  const stopAutoSlide = () => {
    if (autoSlideRef.current) {
      clearInterval(autoSlideRef.current);
      autoSlideRef.current = null;
    }
  };

  useEffect(() => {
    startAutoSlide();
    return stopAutoSlide;
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onSearchSubmit(searchInput.trim());
    }
  };

  const formatVND = (num: number) => new Intl.NumberFormat('vi-VN').format(num) + '₫';

  const mobilePromoBanners = [
    {
      title: 'Flash Cash X2 Shopee & Lazada',
      subtitle: 'Hoàn đến 20% mọi đơn hàng hôm nay',
      accent: 'from-blue-600 to-indigo-700',
      img: slides[0].url,
      action: () => onSelectMerchant('shopee'),
    },
    {
      title: 'Du lịch & Khách sạn Agoda',
      subtitle: 'Hoàn tiền trực tiếp 18% về ví Luvio',
      accent: 'from-sky-600 to-blue-700',
      img: slides[1].url,
      action: () => onSelectMerchant('agoda'),
    },
    {
      title: 'Ăn uống & Cà phê quanh bạn',
      subtitle: 'Quét VietQR tại quầy hoàn ngay 15%',
      accent: 'from-emerald-600 to-teal-700',
      img: slides[2].url,
      action: () => {
        const el = document.getElementById('nearby-stores-section');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      },
    },
  ];

  return (
    <>
      {/* =========================================================================
          NATIVE MOBILE SUPER-APP HOME HEADER (< 768px)
      ========================================================================= */}
      <section className="md:hidden w-full bg-slate-50 pb-3">
        {/* Royal Blue Curved App Top Background */}
        <div className="bg-gradient-to-br from-primary via-[#0058db] to-primary-container px-4 pt-3 pb-14 rounded-b-[28px] text-white">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[11px] text-blue-100 font-medium">
                {isLoggedIn && user ? `Xin chào, ${user.fullName}` : 'Chào mừng đến với Luvio'}
              </div>
              <div className="text-sm font-extrabold tracking-tight truncate">
                {isLoggedIn ? 'Hoàn tiền tự động mọi hóa đơn' : 'Mua sắm thông minh, hoàn đến 30%'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'directions')}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/15 active:bg-white/25 text-white text-[11px] font-semibold shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[14px]">location_on</span>
              <span>TP.HCM</span>
            </button>
          </div>
        </div>

        {/* Floating Native Wallet + 4 Quick Actions Card */}
        <div className="px-4 -mt-11 relative z-10">
          <div className="bg-white rounded-3xl shadow-[0_8px_24px_rgba(15,23,42,0.08)] border border-slate-100 p-4">
            {/* Wallet Row */}
            {isLoggedIn ? (
              <div
                onClick={onOpenWallet}
                className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-slate-100 cursor-pointer active:opacity-80"
              >
                <div>
                  <div className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
                    <span>Số dư hoàn tiền khả dụng</span>
                    <span className="material-symbols-outlined text-[13px] text-emerald-600">verified</span>
                  </div>
                  <div className="text-2xl font-black text-slate-900 tracking-tight tabular-nums mt-0.5 leading-none">
                    {balances ? formatVND(balances.availableCashback) : '1.250.000₫'}
                  </div>
                  {balances && balances.pendingCashback > 0 && (
                    <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
                      Đang chờ duyệt: <span className="font-bold text-amber-600">{formatVND(balances.pendingCashback)}</span>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenWallet();
                  }}
                  className="min-h-[40px] px-3.5 rounded-2xl bg-primary/10 text-primary font-bold text-xs flex items-center gap-1 active:scale-95 transition-transform shrink-0 cursor-pointer"
                >
                  <span>Ví của tôi</span>
                  <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 pb-3.5 mb-3.5 border-b border-slate-100">
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-slate-900 leading-tight">
                    Nhận thưởng +50.000₫ ngay
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Đăng nhập để tích luỹ &amp; rút tiền 0đ phí
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'register')}
                  className="min-h-[40px] px-3.5 rounded-2xl bg-primary text-white font-bold text-xs shadow-sm active:scale-95 transition-transform shrink-0 cursor-pointer"
                >
                  Đăng ký
                </button>
              </div>
            )}

            {/* 4-Column Thumb-Friendly Quick Actions */}
            <div className="grid grid-cols-4 gap-2 text-center">
              <button
                type="button"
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
                className="flex flex-col items-center gap-1.5 py-1 active:scale-95 transition-transform cursor-pointer"
              >
                <div className="w-11 h-11 rounded-2xl bg-blue-50 text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[23px]">qr_code_scanner</span>
                </div>
                <span className="text-[11px] font-bold text-slate-800 leading-tight">Quét QR</span>
              </button>

              <button
                type="button"
                onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'offers')}
                className="flex flex-col items-center gap-1.5 py-1 active:scale-95 transition-transform cursor-pointer"
              >
                <div className="w-11 h-11 rounded-2xl bg-orange-50 text-secondary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[23px]">local_offer</span>
                </div>
                <span className="text-[11px] font-bold text-slate-800 leading-tight">Săn ưu đãi</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('nearby-stores-section');
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth' });
                  } else {
                    eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'directions');
                  }
                }}
                className="flex flex-col items-center gap-1.5 py-1 active:scale-95 transition-transform cursor-pointer"
              >
                <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[23px]">near_me</span>
                </div>
                <span className="text-[11px] font-bold text-slate-800 leading-tight">Gần bạn</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isLoggedIn) {
                    eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'login');
                  } else {
                    eventBus.emit(MFE_EVENTS.OPEN_REFERRAL);
                  }
                }}
                className="flex flex-col items-center gap-1.5 py-1 active:scale-95 transition-transform cursor-pointer"
              >
                <div className="w-11 h-11 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[23px]">redeem</span>
                </div>
                <span className="text-[11px] font-bold text-slate-800 leading-tight">Mời +50k</span>
              </button>
            </div>
          </div>
        </div>

        {/* Compact Swipeable Mobile Promo Banner */}
        <div className="px-4 mt-3.5">
          <div
            onClick={mobilePromoBanners[currentSlide].action}
            className="relative h-[132px] rounded-2xl overflow-hidden shadow-sm active:scale-[0.99] transition-transform cursor-pointer"
          >
            <img
              src={mobilePromoBanners[currentSlide].img}
              alt={mobilePromoBanners[currentSlide].title}
              className="w-full h-full object-cover"
              onError={handleImageError}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-900/55 to-transparent flex flex-col justify-between p-4">
              <div>
                <div className="text-[10px] font-bold text-sky-300 tracking-wide">
                  Ưu đãi nổi bật hôm nay
                </div>
                <h2 className="text-base font-extrabold text-white leading-snug mt-0.5 max-w-[75%]">
                  {mobilePromoBanners[currentSlide].title}
                </h2>
                <p className="text-[11px] text-slate-200 mt-0.5 max-w-[75%]">
                  {mobilePromoBanners[currentSlide].subtitle}
                </p>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-white">
                  <span>Khám phá ngay</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </span>
                <div className="flex items-center gap-1.5">
                  {mobilePromoBanners.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-label={`Banner ${i + 1}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentSlide(i);
                        startAutoSlide();
                      }}
                      className={`h-1.5 rounded-full transition-all ${
                        i === currentSlide ? 'w-5 bg-white' : 'w-1.5 bg-white/45'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          DESKTOP & TABLET HERO SHOWCASE (>= 768px)
      ========================================================================= */}
      <section
        className="hidden md:flex relative overflow-hidden min-h-[580px] lg:min-h-[640px] items-center pb-16 pt-8 group/hero"
        id="heroBannerSection"
        onMouseEnter={stopAutoSlide}
        onMouseLeave={startAutoSlide}
      >
      {/* Background Carousel Slider Container */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none" id="heroCarouselWrapper">
        {slides.map((slide, idx) => (
          <div
            key={idx}
            className={`hero-bg-slide absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              idx === currentSlide ? 'opacity-100 z-0' : 'opacity-0 -z-10'
            }`}
            style={{ opacity: idx === currentSlide ? 1 : 0 }}
          >
            <img
              alt={slide.alt}
              className={`w-full h-full object-cover object-center transform transition-transform duration-[10000ms] ease-out ${
                idx === currentSlide ? 'scale-105' : 'scale-100'
              }`}
              src={slide.url}
              onError={handleImageError}
            />
          </div>
        ))}
      </div>

      {/* Dark subtle gradient overlay: No white haze, not too thick, deep cinematic tone */}
      <div className="absolute inset-0 z-[1] bg-gradient-to-r from-slate-950/80 via-slate-900/40 to-slate-950/15 pointer-events-none"></div>
      <div className="absolute inset-0 z-[1] bg-gradient-to-t from-slate-950/60 via-transparent to-transparent pointer-events-none"></div>

      {/* Carousel Interactive Controls (Next / Prev) */}
      <button
        aria-label="Slide trước"
        onClick={() => {
          setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
          startAutoSlide();
        }}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-slate-900/60 hover:bg-slate-900 text-white backdrop-blur-md shadow-lg flex items-center justify-center transition-all opacity-0 group-hover/hero:opacity-100 focus:opacity-100 hover:scale-105 cursor-pointer border border-white/20"
        type="button"
      >
        <span className="material-symbols-outlined text-[24px]">chevron_left</span>
      </button>

      <button
        aria-label="Slide kế tiếp"
        onClick={() => {
          setCurrentSlide((prev) => (prev + 1) % slides.length);
          startAutoSlide();
        }}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-slate-900/60 hover:bg-slate-900 text-white backdrop-blur-md shadow-lg flex items-center justify-center transition-all opacity-0 group-hover/hero:opacity-100 focus:opacity-100 hover:scale-105 cursor-pointer border border-white/20"
        type="button"
      >
        <span className="material-symbols-outlined text-[24px]">chevron_right</span>
      </button>

      {/* Slide Indicator Dots */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 bg-slate-900/70 backdrop-blur-md px-4 py-2 rounded-full shadow-md border border-white/15">
        {slides.map((_, i) => (
          <button
            key={i}
            aria-label={`Chuyển đến ảnh ${i + 1}`}
            onClick={() => {
              setCurrentSlide(i);
              startAutoSlide();
            }}
            className={`hero-dot transition-all duration-300 rounded-full cursor-pointer ${
              i === currentSlide ? 'w-6 h-2 bg-blue-500' : 'w-2 h-2 bg-white/40 hover:bg-white/70'
            }`}
          ></button>
        ))}
      </div>

      <div className="max-w-[1280px] mx-auto px-gutter relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Hero Column */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            <div className="inline-flex items-center gap-2 self-start bg-blue-500/20 text-sky-300 border border-blue-400/30 px-3.5 py-1.5 rounded-full font-label-sm text-label-sm tracking-wide uppercase backdrop-blur-md font-bold text-xs">
              <span className="material-symbols-outlined text-[16px]">verified</span>
              <span>MUA SẮM THÔNG MINH CÙNG LUVIO</span>
            </div>

            <h1 className="font-display-hero text-4xl sm:text-5xl lg:text-[48px] leading-[1.15] text-white font-extrabold tracking-tight">
              Hoàn tiền thật<br />
              <span className="text-sky-400 bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-300 bg-clip-text text-transparent">
                Từ những thương hiệu
              </span><br />
              bạn yêu thích
            </h1>

            <p className="font-body-lg text-base sm:text-lg text-slate-200 max-w-xl leading-relaxed">
              Khám phá hàng nghìn ưu đãi từ các cửa hàng đối tác. Mua sắm, trải nghiệm và nhận hoàn tiền thật dễ dàng vào tài khoản ví của bạn.
            </p>

            {/* Search Widget */}
            <form
              onSubmit={handleSearch}
              className="mt-2 p-2 bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-2xl border border-white/80"
            >
              <div className="flex items-center gap-3 px-3 flex-1">
                <span className="material-symbols-outlined text-outline text-[22px] text-slate-400">search</span>
                <input
                  className="w-full bg-transparent text-slate-900 placeholder:text-slate-400 text-sm focus:outline-hidden font-medium"
                  id="heroSearchInput"
                  placeholder="Tìm cửa hàng, sản phẩm, dịch vụ..."
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
              </div>
              <button
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-7 py-3 rounded-xl transition-all shadow-md hover:shadow-blue-500/25 flex items-center justify-center gap-2 shrink-0 cursor-pointer"
                type="submit"
              >
                <span>Tìm kiếm</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            </form>

            {/* Popular Tags */}
            <div className="flex items-center flex-wrap gap-2 pt-1 font-body-sm text-xs text-slate-300">
              <span className="font-label-md text-white font-bold">Từ khóa phổ biến:</span>
              {popularKeywords.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setSearchInput(tag);
                    onSearchSubmit(tag);
                  }}
                  className="bg-white/15 backdrop-blur-md hover:bg-white/25 text-white px-3 py-1 rounded-full transition-colors border border-white/20 cursor-pointer text-xs font-semibold"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Right Hero Phone Mockup */}
          <div className="lg:col-span-5 relative flex justify-center lg:justify-end">
            {/* Ambient Decorative Glow */}
            <div className="absolute -top-12 -right-8 w-72 h-72 bg-primary/20 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute -bottom-8 -left-8 w-60 h-60 bg-secondary/15 rounded-full blur-2xl pointer-events-none"></div>

            {/* Interactive Realistic Handheld Phone Mockup */}
            <div className="relative w-[310px] sm:w-[340px] bg-inverse-surface p-3.5 rounded-[42px] shadow-[0_24px_60px_rgba(17,28,45,0.22)]">
              <div className="bg-surface-container-lowest rounded-[34px] overflow-hidden flex flex-col">
                {/* Notch Bar */}
                <div className="bg-surface-container-lowest pt-3 px-6 pb-2 flex justify-between items-center text-[10px] font-semibold text-on-surface">
                  <span>9:41</span>
                  <div className="w-20 h-4 bg-on-surface/90 rounded-full"></div>
                  <div className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[12px]">signal_cellular_4_bar</span>
                    <span className="material-symbols-outlined text-[12px]">wifi</span>
                    <span className="material-symbols-outlined text-[12px]">battery_full</span>
                  </div>
                </div>

                {/* App Top Balance Card */}
                <div
                  onClick={onOpenWallet}
                  className="bg-gradient-to-br from-primary to-primary-container p-5 text-on-primary cursor-pointer hover:opacity-95 transition-opacity"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-headline-sm font-bold tracking-tight text-lg">Luvio</span>
                    <span className="material-symbols-outlined text-[20px] opacity-80">qr_code_scanner</span>
                  </div>
                  <div className="text-[12px] opacity-90">Số dư hoàn tiền</div>
                  <div className="text-[26px] font-extrabold tracking-tight mt-0.5">1.250.000₫</div>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px]">
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectMerchant('shopee');
                      }}
                      className="bg-on-primary/15 rounded-xl py-2 px-1 flex flex-col items-center hover:bg-on-primary/25 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
                      <span className="mt-0.5">Mua sắm</span>
                    </div>
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectMerchant('grab');
                      }}
                      className="bg-on-primary/15 rounded-xl py-2 px-1 flex flex-col items-center hover:bg-on-primary/25 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">restaurant</span>
                      <span className="mt-0.5">Ăn uống</span>
                    </div>
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectMerchant('agoda');
                      }}
                      className="bg-on-primary/15 rounded-xl py-2 px-1 flex flex-col items-center hover:bg-on-primary/25 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">flight</span>
                      <span className="mt-0.5">Du lịch</span>
                    </div>
                  </div>
                </div>

                {/* App Hot Deals Sub-Card */}
                <div className="p-4 flex flex-col gap-3 bg-surface-container-low">
                  <div className="flex items-center justify-between">
                    <span className="font-label-md text-on-surface font-bold text-xs">Ưu đãi nổi bật</span>
                    <span className="text-[11px] text-primary font-semibold">Xem thêm</span>
                  </div>

                  <div
                    onClick={() => onSelectMerchant('shopee')}
                    className="bg-surface-container-lowest p-3 rounded-2xl shadow-xs flex items-center justify-between cursor-pointer hover:bg-orange-50 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-secondary-fixed flex items-center justify-center text-secondary font-bold">
                        <span className="material-symbols-outlined text-[22px]">shopping_cart</span>
                      </div>
                      <div>
                        <div className="font-label-md text-on-surface font-bold leading-tight text-xs">Shopee Mall</div>
                        <div className="text-[11px] text-secondary font-semibold">Hoàn tiền đến 20%</div>
                      </div>
                    </div>
                    <span className="bg-secondary text-on-secondary text-[10px] font-bold px-2.5 py-1 rounded-full">
                      Xem ngay
                    </span>
                  </div>

                  <div
                    onClick={() => onSelectMerchant('grab')}
                    className="bg-surface-container-lowest p-3 rounded-2xl shadow-xs flex items-center justify-between cursor-pointer hover:bg-emerald-50 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-tertiary-fixed flex items-center justify-center text-tertiary font-bold">
                        <span className="material-symbols-outlined text-[22px]">local_taxi</span>
                      </div>
                      <div>
                        <div className="font-label-md text-on-surface font-bold leading-tight text-xs">GrabFood &amp; Car</div>
                        <div className="text-[11px] text-tertiary font-semibold">Hoàn 10% tức thì</div>
                      </div>
                    </div>
                    <span className="bg-tertiary-container text-on-tertiary text-[10px] font-bold px-2.5 py-1 rounded-full">
                      Xem ngay
                    </span>
                  </div>
                </div>

                {/* Lifestyle Photo in Mockup */}
                <div className="h-28 overflow-hidden relative">
                  <img
                    className="w-full h-full object-cover"
                    alt="A modern happy young Vietnamese woman holding an iced latte coffee"
                    src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80"
                    onError={handleImageError}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-on-surface/60 to-transparent flex items-end p-3">
                    <span className="text-on-primary text-[11px] font-semibold">
                      Tích luỹ mọi hóa đơn mỗi ngày ✨
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating badge note */}
            <div className="absolute -top-3 right-6 bg-surface-container-lowest px-4 py-2 rounded-2xl shadow-lg flex items-center gap-2 text-on-surface border border-outline-variant/30">
              <span className="w-2.5 h-2.5 rounded-full bg-tertiary animate-ping"></span>
              <span className="font-label-md font-bold text-tertiary text-xs">Hoàn tiền tự động 100%</span>
            </div>
          </div>
        </div>
      </div>
      </section>
    </>
  );
};
