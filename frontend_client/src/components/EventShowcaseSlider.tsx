import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Flame,
  Calendar,
  Clock,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Gift,
  Zap,
  MapPin,
  Users,
  ShieldCheck,
  Tag,
  CheckCircle2,
  ExternalLink,
  Percent,
  TrendingUp
} from 'lucide-react';
import { eventBus, MFE_EVENTS } from '../micro-frontends/shared/event-bus.ts';

export interface EventSlide {
  id: string;
  tag: string;
  tagColor: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: { label: string; value: string }[];
  primaryBtnText: string;
  primaryAction: () => void;
  secondaryBtnText?: string;
  secondaryAction?: () => void;
  bgGradient: string;
  accentColor: string;
  badgeIcon: string;
  bannerImage: string;
  imageBadgeText: string;
  participantCount: string;
  partnerLogos: string[];
}

export const EventShowcaseSlider: React.FC = () => {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const [timeLeft, setTimeLeft] = useState({
    days: 2,
    hours: 14,
    minutes: 36,
    seconds: 45,
  });

  // Countdown timer simulation (NO blinking animation)
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else if (prev.days > 0) {
          return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const slides: EventSlide[] = [
    {
      id: 'super-sale-1111',
      tag: 'SIÊU HỘI MUA SẮM 11.11',
      tagColor: 'bg-rose-500 text-white',
      title: 'Đại Tiệc Siêu Sale 11.11 - Nhân Đôi Tỷ Lệ Hoàn Tiền Đến 35%',
      subtitle: 'Săn Siêu Voucher 150K Toàn Sàn Shopee, Lazada, Tiki, TikTok Shop',
      description:
        'Cơ hội lớn nhất năm dành riêng cho cộng đồng Luvio! Hoàn tiền tới 35%, tặng ngay 150.000₫ cho 1.000 đơn hàng đầu tiên trong ngày và tự động đối soát trong 24 giờ.',
      highlights: [
        { label: 'Tỷ lệ hoàn', value: 'Đến 35%' },
        { label: 'Thưởng nóng', value: '150.000₫' },
        { label: 'Freeship toàn quốc', value: 'Đơn từ 0Đ' },
      ],
      primaryBtnText: 'Săn Deal Siêu Hội Ngay',
      primaryAction: () => {
        eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'offers');
      },
      secondaryBtnText: 'Xem Tất Cả Thương Hiệu',
      secondaryAction: () => {
        navigate('/stores');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      bgGradient: 'from-slate-950 via-indigo-950 to-slate-900',
      accentColor: 'text-rose-400',
      badgeIcon: 'local_fire_department',
      bannerImage: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=900&q=80',
      imageBadgeText: 'GIẢM ĐẾN 50% + HOÀN 35%',
      participantCount: '34.820 người tham gia',
      partnerLogos: ['Shopee', 'Lazada', 'Tiki', 'TikTok Shop'],
    },
    {
      id: 'o2o-weekend-tour',
      tag: 'SỰ KIỆN CUỐI TUẦN O2O',
      tagColor: 'bg-emerald-500 text-white',
      title: 'Tuần Lễ Cà Phê & Ẩm Thực: Quét Mã Giảm 50% & Hoàn 20% Tại Quầy',
      subtitle: 'Ghé hơn 500 cửa hàng đối tác Phúc Long, Highlands, Annam Gourmet',
      description:
        'Cuối tuần thảnh thơi cùng bạn bè! Sử dụng tính năng Chỉ Đường Google Maps của Luvio để ghé các quán gần nhất, quét mã hóa đơn tại quầy nhận tiền hoàn tự động vào ví trong 30 giây.',
      highlights: [
        { label: 'Điểm áp dụng', value: '500+ Quán' },
        { label: 'Hoàn tại quầy', value: 'Đến 20%' },
        { label: 'Voucher tặng thêm', value: '50.000₫' },
      ],
      primaryBtnText: 'Xem Bản Đồ & Chỉ Đường',
      primaryAction: () => {
        navigate('/directions/pl');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      secondaryBtnText: 'Quán Gần Bạn Nhất',
      secondaryAction: () => {
        const el = document.getElementById('nearby-stores-section');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
        else navigate('/directions');
      },
      bgGradient: 'from-slate-950 via-emerald-950 to-slate-900',
      accentColor: 'text-emerald-400',
      badgeIcon: 'near_me',
      bannerImage: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=900&q=80',
      imageBadgeText: 'HOÀN 20% TỨC THÌ TẠI QUẦY',
      participantCount: '18.450 lượt quét mã',
      partnerLogos: ['Phúc Long', 'Highlands', 'Annam Gourmet', 'Circle K'],
    },
    {
      id: 'referral-championship',
      tag: 'HOA HỒNG GIỚI THIỆU TRỌN ĐỜI',
      tagColor: 'bg-blue-500 text-white',
      title: 'Đua Top Đại Sứ Luvio: Thưởng Nóng 10.000.000₫ & Hưởng 10% Dòng Tiền',
      subtitle: 'Xây dựng dòng thu nhập thụ động bền vững khi giới thiệu người thân mua sắm',
      description:
        'Chỉ cần chia sẻ mã giới thiệu của bạn. Nhận ngay 30.000₫ khi bạn bè phát sinh đơn đầu tiên, đồng thời tự động chia 10% hoa hồng hoàn tiền từ mọi giao dịch của bạn bè trọn đời!',
      highlights: [
        { label: 'Thưởng bạn mới', value: '30.000₫/bạn' },
        { label: 'Hoa hồng trọn đời', value: '10% Doanh thu' },
        { label: 'Giải thưởng Top 1', value: '10.000.000₫' },
      ],
      primaryBtnText: 'Lấy Mã Giới Thiệu Của Bạn',
      primaryAction: () => {
        eventBus.emit(MFE_EVENTS.OPEN_REFERRAL);
      },
      secondaryBtnText: 'Xem Mô Hình Tài Chính',
      secondaryAction: () => {
        navigate('/financial-model');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      bgGradient: 'from-slate-950 via-blue-950 to-slate-900',
      accentColor: 'text-blue-400',
      badgeIcon: 'groups',
      bannerImage: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80',
      imageBadgeText: 'TOP 1 THƯỞNG 10 TRIỆU ĐỒNG',
      participantCount: '5.210 đại sứ tham gia',
      partnerLogos: ['Cộng đồng Luvio', 'Chia dòng tiền', 'Thu nhập thụ động'],
    },
    {
      id: 'family-wednesday',
      tag: 'THỨ 4 SIÊU THỊ TIÊU DÙNG',
      tagColor: 'bg-amber-500 text-white',
      title: 'Ngày Hội Siêu Thị & Tiêu Dùng: Nhân Đôi Tích Điểm Lotte Mart & Circle K',
      subtitle: 'Giảm giá nhu yếu phẩm, thực phẩm sạch và hóa mỹ phẩm gia đình',
      description:
        'Mỗi thứ 4 hàng tuần, hoàn tiền đặc biệt 18% cho tất cả đơn hàng bách hóa tiêu dùng. Thanh toán tiện lợi, hoàn tiền cộng dồn cùng các chương trình khuyến mãi thẻ ngân hàng.',
      highlights: [
        { label: 'Tích điểm', value: 'Nhân 2 Điểm' },
        { label: 'Hoàn tiền bách hóa', value: 'Đến 18%' },
        { label: 'Đổi trả miễn phí', value: 'Trong 7 ngày' },
      ],
      primaryBtnText: 'Xem Ưu Đãi Siêu Thị',
      primaryAction: () => {
        navigate('/category/grocery');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      secondaryBtnText: 'Thương Hiệu Tiêu Dùng',
      secondaryAction: () => {
        navigate('/stores');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      bgGradient: 'from-slate-950 via-amber-950 to-slate-900',
      accentColor: 'text-amber-400',
      badgeIcon: 'shopping_cart',
      bannerImage: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80',
      imageBadgeText: 'X2 ĐIỂM + HOÀN 18%',
      participantCount: '21.390 lượt mua sắm',
      partnerLogos: ['Lotte Mart', 'Circle K', 'Guardian', 'Annam Gourmet'],
    },
  ];

  // Auto slide rotation
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setCurrentSlide((curr) => (curr + 1) % slides.length);
    }, 5500);

    return () => clearInterval(interval);
  }, [isPaused, slides.length]);

  const goToSlide = (idx: number) => {
    setCurrentSlide(idx);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const active = slides[currentSlide];

  return (
    <section
      className="max-w-[1280px] mx-auto px-gutter w-full my-8 sm:my-10"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Sự kiện và chương trình nổi bật"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center font-bold">
            <Flame className="w-4 h-4 fill-rose-500 text-rose-500" />
          </div>
          <div>
            <h2 className="font-extrabold text-slate-900 text-lg sm:text-xl tracking-tight flex items-center gap-2">
              <span>Sự Kiện &amp; Lễ Hội Ưu Đãi Nổi Bật</span>
              <span className="text-[11px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full uppercase tracking-wider hidden sm:inline-block">
                Hot Events
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Cập nhật các chương trình hoàn tiền quy mô lớn, nhân đôi điểm thưởng và sự kiện O2O quanh bạn.
            </p>
          </div>
        </div>

        {/* Quick event jump tabs with active progress */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => goToSlide(idx)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                currentSlide === idx
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]">{s.badgeIcon}</span>
              <span className="hidden md:inline">{s.tag}</span>
              <span className="md:hidden">Sự kiện {idx + 1}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Showcase Banner Card: 2-Column Split Hero Layout */}
      <div className="relative rounded-3xl overflow-hidden shadow-xl border border-slate-200/80 bg-slate-950 text-white min-h-[420px] flex flex-col justify-between group">
        {/* Subtle Ambient Background Gradient that smoothly changes per slide */}
        <div className="absolute inset-0 z-0 transition-opacity duration-700 ease-in-out">
          <div className={`absolute inset-0 bg-gradient-to-r ${active.bgGradient} opacity-95`}></div>
          <div className="absolute inset-0 bg-radial from-transparent via-slate-950/50 to-slate-950/90"></div>
        </div>

        {/* Top Header Bar: Event Tag + Live Countdown (NO BLINKING DOTS) */}
        <div className="relative z-10 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/10">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-xs ${active.tagColor}`}>
              {active.tag}
            </span>
            <span className="text-xs text-slate-300 font-medium flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Chương trình độc quyền tại Luvio</span>
            </span>
          </div>

          {/* Live Countdown Box (Clean, stable styling with no blinking) */}
          <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3.5 py-1.5 rounded-2xl border border-white/15 text-xs">
            <Clock className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span className="text-slate-300 font-semibold text-[11px] hidden sm:inline">Kết thúc trong:</span>
            <div className="flex items-center gap-1 font-mono font-bold text-white text-xs">
              <span className="bg-white/20 px-1.5 py-0.5 rounded-md">{String(timeLeft.days).padStart(2, '0')} ngày</span>
              <span>:</span>
              <span className="bg-white/20 px-1.5 py-0.5 rounded-md">{String(timeLeft.hours).padStart(2, '0')} giờ</span>
              <span>:</span>
              <span className="bg-white/20 px-1.5 py-0.5 rounded-md">{String(timeLeft.minutes).padStart(2, '0')}p</span>
              <span>:</span>
              <span className="bg-rose-600 px-1.5 py-0.5 rounded-md text-white font-black">
                {String(timeLeft.seconds).padStart(2, '0')}s
              </span>
            </div>
          </div>
        </div>

        {/* Content Body: Split Layout with Text on Left and Big Vivid Event Image on Right */}
        <div className="relative z-10 p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Column (7 cols): Event Details & CTAs */}
          <div className="lg:col-span-7 space-y-4">
            <div className="space-y-2">
              <div className={`text-xs sm:text-sm font-extrabold uppercase tracking-wide flex items-center gap-2 ${active.accentColor}`}>
                <span>{active.subtitle}</span>
              </div>
              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight">
                {active.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
                {active.description}
              </p>
            </div>

            {/* Highlight metrics pills */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 max-w-md pt-1">
              {active.highlights.map((h, i) => (
                <div
                  key={i}
                  className="bg-white/10 backdrop-blur-md rounded-2xl p-2.5 sm:p-3 border border-white/10 flex flex-col justify-center"
                >
                  <span className="text-[10px] sm:text-[11px] text-slate-300 font-medium block truncate">
                    {h.label}
                  </span>
                  <span className="text-sm sm:text-base font-black text-white mt-0.5 block truncate">
                    {h.value}
                  </span>
                </div>
              ))}
            </div>

            {/* Action CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={active.primaryAction}
                className="bg-white hover:bg-slate-100 text-slate-950 font-black text-xs sm:text-sm py-3 px-6 rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2 group cursor-pointer hover:scale-[1.02]"
                type="button"
              >
                <span>{active.primaryBtnText}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              {active.secondaryBtnText && active.secondaryAction && (
                <button
                  onClick={active.secondaryAction}
                  className="bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm py-3 px-5 rounded-2xl backdrop-blur-md border border-white/20 transition-all cursor-pointer"
                  type="button"
                >
                  {active.secondaryBtnText}
                </button>
              )}
            </div>
          </div>

          {/* Right Column (5 cols): Large Vivid Event Photo Card with Dynamic Visual Badges */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl overflow-hidden border-2 border-white/20 shadow-2xl bg-slate-900 group/img aspect-4/3 sm:aspect-16/10 lg:aspect-4/3 flex items-center justify-center">
              {/* Event Image with smooth transition */}
              <img
                key={active.id}
                src={active.bannerImage}
                alt={active.title}
                className="w-full h-full object-cover object-center group-hover/img:scale-108 transition-all duration-700 ease-out"
                loading="eager"
              />

              {/* Gradient Overlay for photo readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent"></div>

              {/* Top floating promotional badge on photo */}
              <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 pointer-events-none">
                <span className="bg-slate-950/85 backdrop-blur-md text-amber-300 border border-amber-300/30 text-[11px] font-black px-3 py-1 rounded-xl shadow-md flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                  <span>{active.imageBadgeText}</span>
                </span>

                <span className="bg-white/20 backdrop-blur-md text-white text-[10px] font-extrabold px-2.5 py-1 rounded-lg">
                  {currentSlide + 1}/{slides.length}
                </span>
              </div>

              {/* Bottom floating info badge on photo */}
              <div className="absolute bottom-3.5 left-3.5 right-3.5 bg-slate-950/85 backdrop-blur-md rounded-2xl p-3 border border-white/15 text-xs flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 font-bold">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-white truncate">{active.participantCount}</div>
                    <div className="text-[10px] text-slate-300 truncate">
                      {active.partnerLogos.join(' • ')}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={active.primaryAction}
                  className="bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold px-3 py-1.5 rounded-xl transition-colors shrink-0 cursor-pointer flex items-center gap-1"
                >
                  <span>Tham gia</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Navigation & Indicator Controls */}
        <div className="relative z-10 p-4 sm:p-5 bg-slate-950/70 backdrop-blur-md border-t border-white/10 flex items-center justify-between gap-3">
          {/* Slide Indicator Dots */}
          <div className="flex items-center gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => goToSlide(i)}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  currentSlide === i
                    ? 'w-10 bg-white'
                    : 'w-2.5 bg-white/30 hover:bg-white/60'
                }`}
                aria-label={`Chuyển đến sự kiện ${i + 1}`}
              />
            ))}
          </div>

          {/* Arrow Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={prevSlide}
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer border border-white/10"
              aria-label="Sự kiện trước"
              type="button"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={nextSlide}
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer border border-white/10"
              aria-label="Sự kiện kế tiếp"
              type="button"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
