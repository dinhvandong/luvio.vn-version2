import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventBus, MFE_EVENTS } from '../micro-frontends/shared/event-bus.ts';

export interface CategoryItem {
  id: string;
  slug: string;
  name: string;
  subText: string;
  cashback: string;
  tag?: string;
  tagColor?: string;
  icon: string;
  iconBg: string;
  iconColor: string;
  filterKey: string;
}

export const SHOPPING_CATEGORIES: CategoryItem[] = [
  {
    id: 'ecom',
    slug: 'ecom',
    name: 'Sàn TMĐT',
    subText: 'Shopee, Lazada, Tiki',
    cashback: 'Hoàn đến 20%',
    tag: 'HOT DEAL',
    tagColor: 'bg-secondary text-white',
    icon: 'storefront',
    iconBg: 'bg-orange-50 hover:bg-orange-100',
    iconColor: 'text-orange-600',
    filterKey: 'Mua sắm',
  },
  {
    id: 'tech',
    slug: 'tech',
    name: 'Điện thoại & Công nghệ',
    subText: 'Apple, Samsung, Laptop',
    cashback: 'Hoàn đến 12%',
    tag: 'X2 XU',
    tagColor: 'bg-blue-600 text-white',
    icon: 'devices',
    iconBg: 'bg-blue-50 hover:bg-blue-100',
    iconColor: 'text-blue-600',
    filterKey: 'Điện tử',
  },
  {
    id: 'fashion',
    slug: 'fashion',
    name: 'Thời trang & Phụ kiện',
    subText: 'Quần áo, Giày dép, Túi',
    cashback: 'Hoàn đến 25%',
    tag: 'XU HƯỚNG',
    tagColor: 'bg-pink-600 text-white',
    icon: 'apparel',
    iconBg: 'bg-pink-50 hover:bg-pink-100',
    iconColor: 'text-pink-600',
    filterKey: 'Thời trang',
  },
  {
    id: 'beauty',
    slug: 'beauty',
    name: 'Mỹ phẩm & Làm đẹp',
    subText: 'Skincare, Son phấn, Spa',
    cashback: 'Hoàn đến 22%',
    tag: 'CHÍNH HÃNG',
    tagColor: 'bg-purple-600 text-white',
    icon: 'spa',
    iconBg: 'bg-purple-50 hover:bg-purple-100',
    iconColor: 'text-purple-600',
    filterKey: 'Làm đẹp',
  },
  {
    id: 'food',
    slug: 'food',
    name: 'Ẩm thực & Giao món',
    subText: 'GrabFood, Highlands, Trà sữa',
    cashback: 'Hoàn đến 30%',
    tag: 'ƯU ĐÃI KHỦNG',
    tagColor: 'bg-emerald-600 text-white',
    icon: 'restaurant',
    iconBg: 'bg-emerald-50 hover:bg-emerald-100',
    iconColor: 'text-emerald-600',
    filterKey: 'Ăn uống',
  },
  {
    id: 'travel',
    slug: 'travel',
    name: 'Vé máy bay & Du lịch',
    subText: 'Agoda, Booking, Khách sạn',
    cashback: 'Hoàn đến 18%',
    tag: 'MÙA DU LỊCH',
    tagColor: 'bg-cyan-600 text-white',
    icon: 'flight_takeoff',
    iconBg: 'bg-cyan-50 hover:bg-cyan-100',
    iconColor: 'text-cyan-600',
    filterKey: 'Du lịch',
  },
  {
    id: 'supermarket',
    slug: 'supermarket',
    name: 'Siêu thị & Tiêu dùng',
    subText: 'LOTTE Mart, Co.op, Nhu yếu',
    cashback: 'Hoàn đến 10%',
    tag: 'TIẾT KIỆM',
    tagColor: 'bg-amber-600 text-white',
    icon: 'shopping_cart',
    iconBg: 'bg-amber-50 hover:bg-amber-100',
    iconColor: 'text-amber-600',
    filterKey: 'Siêu thị',
  },
  {
    id: 'baby',
    slug: 'baby',
    name: 'Mẹ & Bé',
    subText: 'Bỉm sữa, Quần áo trẻ em',
    cashback: 'Hoàn đến 15%',
    tag: 'MẸ YÊU CON',
    tagColor: 'bg-rose-600 text-white',
    icon: 'child_care',
    iconBg: 'bg-rose-50 hover:bg-rose-100',
    iconColor: 'text-rose-600',
    filterKey: 'Mẹ & bé',
  },
  {
    id: 'health',
    slug: 'health',
    name: 'Sức khỏe & Dược phẩm',
    subText: 'Nhà thuốc, Vitamin bổ sung',
    cashback: 'Hoàn đến 16%',
    tag: 'AN TÂM',
    tagColor: 'bg-teal-600 text-white',
    icon: 'health_and_safety',
    iconBg: 'bg-teal-50 hover:bg-teal-100',
    iconColor: 'text-teal-600',
    filterKey: 'Sức khỏe',
  },
  {
    id: 'finance',
    slug: 'finance',
    name: 'Thẻ & Tài chính số',
    subText: 'Mở thẻ tín dụng, Vay online',
    cashback: 'Thưởng 2.500.000₫',
    tag: 'TIỀN MẶT',
    tagColor: 'bg-indigo-600 text-white',
    icon: 'credit_card',
    iconBg: 'bg-indigo-50 hover:bg-indigo-100',
    iconColor: 'text-indigo-600',
    filterKey: 'Tài chính',
  },
  {
    id: 'home',
    slug: 'home',
    name: 'Nhà cửa & Đời sống',
    subText: 'Nội thất, Gia dụng tiện ích',
    cashback: 'Hoàn đến 14%',
    tag: 'TIỆN NGHI',
    tagColor: 'bg-sky-600 text-white',
    icon: 'home',
    iconBg: 'bg-sky-50 hover:bg-sky-100',
    iconColor: 'text-sky-600',
    filterKey: 'Nhà cửa',
  },
  {
    id: 'education',
    slug: 'education',
    name: 'Sách & Khóa học',
    subText: 'Fahasa, Ngoại ngữ, Kỹ năng',
    cashback: 'Hoàn đến 35%',
    tag: 'CAO NHẤT',
    tagColor: 'bg-violet-600 text-white',
    icon: 'auto_stories',
    iconBg: 'bg-violet-50 hover:bg-violet-100',
    iconColor: 'text-violet-600',
    filterKey: 'Giáo dục',
  },
];

interface CategoryQuickBarProps {
  activeCategory?: string;
  onSelectCategory: (categoryId: string, filterKey?: string) => void;
}

export const CategoryQuickBar: React.FC<CategoryQuickBarProps> = ({
  activeCategory = 'all',
  onSelectCategory,
}) => {
  const navigate = useNavigate();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [filterSearch, setFilterSearch] = useState('');
  const [activeQuickTab, setActiveQuickTab] = useState('all');
  const [showAllMobile, setShowAllMobile] = useState(false);

  const quickFilterTabs = [
    { id: 'all', label: 'Tất cả danh mục' },
    { id: 'hot', label: '🔥 Hoàn cao >15%' },
    { id: 'ecom', label: '🛒 Sàn TMĐT' },
    { id: 'tech', label: '📱 Điện máy' },
    { id: 'fashion', label: '👗 Thời trang' },
    { id: 'food', label: '🍔 Ăn uống' },
    { id: 'travel', label: '✈️ Du lịch' },
    { id: 'finance', label: '💳 Thẻ & Tài chính' },
  ];

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -320 : 320;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Filter categories by search and quick tab
  const displayedCategories = SHOPPING_CATEGORIES.filter((cat) => {
    const matchesSearch =
      filterSearch === '' ||
      cat.name.toLowerCase().includes(filterSearch.toLowerCase()) ||
      cat.subText.toLowerCase().includes(filterSearch.toLowerCase()) ||
      cat.cashback.toLowerCase().includes(filterSearch.toLowerCase());

    if (!matchesSearch) return false;

    if (activeQuickTab === 'all') return true;
    if (activeQuickTab === 'hot') {
      return (
        cat.cashback.includes('20%') ||
        cat.cashback.includes('22%') ||
        cat.cashback.includes('25%') ||
        cat.cashback.includes('30%') ||
        cat.cashback.includes('35%') ||
        cat.cashback.includes('2.500.000₫')
      );
    }
    return cat.id === activeQuickTab;
  });

  const mobileCats = showAllMobile ? SHOPPING_CATEGORIES : SHOPPING_CATEGORIES.slice(0, 8);

  return (
    <>
      {/* =========================================================================
          NATIVE MOBILE APP 4-COLUMN CATEGORY ICON GRID (< 768px)
      ========================================================================= */}
      <section className="md:hidden px-4 mb-5 w-full">
        <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_2px_12px_rgba(15,23,42,0.04)] p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-extrabold text-slate-900 tracking-tight">
              Danh mục hoàn tiền
            </h3>
            <button
              type="button"
              onClick={() => setShowAllMobile((prev) => !prev)}
              className="text-xs font-bold text-primary flex items-center gap-0.5 active:opacity-70 cursor-pointer"
            >
              <span>{showAllMobile ? 'Thu gọn' : 'Tất cả'}</span>
              <span className="material-symbols-outlined text-[15px]">
                {showAllMobile ? 'expand_less' : 'chevron_right'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-x-2 gap-y-3.5">
            {mobileCats.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  const slug = cat.slug || cat.id;
                  onSelectCategory(cat.id, cat.filterKey);
                  navigate(`/category/${slug}`);
                  eventBus.emit(MFE_EVENTS.OPEN_CATEGORY_DETAIL, { slug });
                }}
                className="flex flex-col items-center text-center gap-1 active:scale-95 transition-transform cursor-pointer"
              >
                <div
                  className={`w-12 h-12 rounded-2xl ${cat.iconBg} ${cat.iconColor} flex items-center justify-center shadow-2xs`}
                >
                  <span className="material-symbols-outlined text-[24px]">{cat.icon}</span>
                </div>
                <span className="text-[11px] font-bold text-slate-800 leading-tight line-clamp-1 w-full">
                  {cat.name.split('&')[0].trim()}
                </span>
                <span className="text-[10px] font-bold text-secondary leading-none">
                  {cat.cashback.replace('Hoàn đến ', '')}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          DESKTOP & TABLET CATEGORY CAROUSEL (>= 768px)
      ========================================================================= */}
      <section className="hidden md:block relative z-20 -mt-6 max-w-[1280px] mx-auto px-4 sm:px-6 w-full mb-10">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200/90 p-4 sm:p-6 backdrop-blur-md transition-all">
        {/* TOP BAR: Heading & Quick Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-bold shadow-xs">
              <span className="material-symbols-outlined text-[24px]">category</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-slate-900 text-lg sm:text-xl tracking-tight">
                  Danh mục mua sắm hoàn tiền
                </h3>
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Lên đến 35% hoàn tiền
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Chọn ngành hàng để khám phá hàng ngàn ưu đãi đối tác chính thức từ Luvio
              </p>
            </div>
          </div>

          {/* Quick Search & Explore Button */}
          <div className="flex items-center gap-2.5 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">
                search
              </span>
              <input
                type="text"
                placeholder="Tìm danh mục, ngành hàng..."
                value={filterSearch}
                onChange={(e) => setFilterSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200 focus:border-primary rounded-xl outline-hidden text-slate-800 placeholder-slate-400 transition-all"
              />
              {filterSearch && (
                <button
                  onClick={() => setFilterSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              )}
            </div>

            <button
              onClick={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'offers')}
              className="hidden sm:flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-container bg-primary/5 hover:bg-primary/10 px-3.5 py-2 rounded-xl transition-colors cursor-pointer shrink-0"
            >
              <span>Xem tất cả ưu đãi</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </div>
        </div>

        {/* QUICK FILTER PILLS */}
        <div className="flex items-center gap-2 pt-3 pb-2 overflow-x-auto scrollbar-none text-xs">
          {quickFilterTabs.map((tab) => {
            const isActive = activeQuickTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveQuickTab(tab.id)}
                className={`px-3 py-1.5 rounded-full font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-primary text-white border-primary shadow-xs shadow-primary/20 scale-102'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200/80'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* HORIZONTAL CAROUSEL OF CATEGORIES */}
        <div className="relative mt-2">
          {/* Scroll Navigation Buttons (Desktop) */}
          <button
            onClick={() => handleScroll('left')}
            className="hidden md:flex absolute -left-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white shadow-md border border-slate-200 items-center justify-center text-slate-700 hover:text-primary hover:scale-110 active:scale-95 transition-all cursor-pointer"
            aria-label="Cuộn sang trái"
          >
            <span className="material-symbols-outlined text-[20px]">chevron_left</span>
          </button>

          <button
            onClick={() => handleScroll('right')}
            className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white shadow-md border border-slate-200 items-center justify-center text-slate-700 hover:text-primary hover:scale-110 active:scale-95 transition-all cursor-pointer"
            aria-label="Cuộn sang phải"
          >
            <span className="material-symbols-outlined text-[20px]">chevron_right</span>
          </button>

          {/* Scrollable Container */}
          <div
            ref={scrollContainerRef}
            className="flex items-stretch gap-3 overflow-x-auto scroll-smooth py-2 px-1 scrollbar-none snap-x"
          >
            {displayedCategories.map((cat) => {
              const isSelected = activeCategory === cat.id || activeCategory === cat.slug;

              return (
                <div
                  key={cat.id}
                  onClick={() => {
                    const slug = cat.slug || cat.id;
                    onSelectCategory(cat.id, cat.filterKey);
                    navigate(`/category/${slug}`);
                    eventBus.emit(MFE_EVENTS.OPEN_CATEGORY_DETAIL, { slug });
                  }}
                  className={`group relative shrink-0 w-[175px] sm:w-[195px] p-3.5 rounded-2xl cursor-pointer transition-all duration-200 flex flex-col justify-between snap-start border ${
                    isSelected
                      ? 'bg-primary/5 border-primary shadow-md ring-2 ring-primary/20'
                      : 'bg-slate-50/70 hover:bg-white border-slate-200/80 hover:border-primary/40 hover:shadow-md'
                  }`}
                >
                  {/* Category Card Header: Icon & Badge */}
                  <div className="flex items-start justify-between gap-1 mb-2.5">
                    <div
                      className={`w-11 h-11 rounded-xl ${cat.iconBg} ${cat.iconColor} flex items-center justify-center transition-transform group-hover:scale-110 shadow-xs`}
                    >
                      <span className="material-symbols-outlined text-[24px]">{cat.icon}</span>
                    </div>

                    {cat.tag && (
                      <span
                        className={`text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded-md ${
                          cat.tagColor || 'bg-slate-800 text-white'
                        }`}
                      >
                        {cat.tag}
                      </span>
                    )}
                  </div>

                  {/* Name & Subtext */}
                  <div className="flex-1">
                    <h4 className="font-bold text-slate-900 text-xs sm:text-sm leading-snug line-clamp-1 group-hover:text-primary transition-colors">
                      {cat.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{cat.subText}</p>
                  </div>

                  {/* Cashback Rate Pill */}
                  <div className="mt-3 pt-2.5 border-t border-slate-200/60 flex items-center justify-between">
                    <span className="text-[11px] font-extrabold text-secondary tracking-tight">
                      {cat.cashback}
                    </span>
                    <span className="material-symbols-outlined text-[15px] text-slate-400 group-hover:text-primary group-hover:translate-x-0.5 transition-all">
                      chevron_right
                    </span>
                  </div>
                </div>
              );
            })}

            {displayedCategories.length === 0 && (
              <div className="w-full py-8 text-center text-slate-500 text-xs flex flex-col items-center justify-center">
                <span className="material-symbols-outlined text-3xl text-slate-400 mb-1">
                  search_off
                </span>
                Không tìm thấy danh mục phù hợp với "{filterSearch}".
                <button
                  onClick={() => {
                    setFilterSearch('');
                    setActiveQuickTab('all');
                  }}
                  className="mt-2 text-primary font-bold hover:underline cursor-pointer"
                >
                  Xóa bộ lọc
                </button>
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM METRIC SUMMARY BAR */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 font-medium">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[14px] text-emerald-600">
                check_circle
              </span>
              Hoàn tiền tự động 100%
            </span>
            <span className="hidden sm:flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[14px] text-blue-600">verified</span>
              Hơn 500+ thương hiệu đối tác
            </span>
            <span className="hidden md:flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[14px] text-purple-600">speed</span>
              Ghi nhận nhanh từ 2 giờ
            </span>
          </div>

          <div className="flex items-center gap-1 text-slate-600">
            <span>Bạn muốn mở rộng ngành hàng?</span>
            <button
              onClick={() => eventBus.emit(MFE_EVENTS.OPEN_PARTNER)}
              className="text-primary font-bold hover:underline cursor-pointer"
            >
              Hợp tác thương hiệu
            </button>
          </div>
        </div>
        </div>
      </section>
    </>
  );
};
