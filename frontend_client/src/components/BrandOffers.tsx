import React from 'react';
import { Merchant } from '../types';
import { eventBus, MFE_EVENTS } from '../micro-frontends/shared/event-bus.ts';

interface BrandOffersProps {
  merchants: Merchant[];
  onSelectMerchant: (merchant: Merchant) => void;
  onViewAll: () => void;
  selectedCategory?: string;
  onClearCategory?: () => void;
}

export const BrandOffers: React.FC<BrandOffersProps> = ({
  merchants,
  onSelectMerchant,
  onViewAll,
  selectedCategory,
  onClearCategory,
}) => {
  // Store cards with specific icons and styling matching template HTML
  const storeVisuals: Record<string, { icon: string; bg: string; color: string }> = {
    shopee: { icon: 'local_mall', bg: 'bg-secondary-fixed/40', color: 'text-secondary' },
    lazada: { icon: 'favorite', bg: 'bg-error-container/40', color: 'text-error' },
    tiki: { icon: 'bolt', bg: 'bg-primary-fixed', color: 'text-primary' },
    grab: { icon: 'two_wheeler', bg: 'bg-tertiary-fixed', color: 'text-tertiary' },
    'booking-com': { icon: 'hotel', bg: 'bg-surface-container-high', color: 'text-primary' },
    agoda: { icon: 'travel_explore', bg: 'bg-surface-container-high', color: 'text-tertiary' },
    'highlands-coffee': { icon: 'coffee', bg: 'bg-error-container/50', color: 'text-error' },
    'lotte-mart': { icon: 'shopping_basket', bg: 'bg-error-container/40', color: 'text-error' },
  };

  const filteredMerchants = selectedCategory && selectedCategory !== 'all'
    ? merchants.filter((m) => {
        const cat = (m.category || '').toLowerCase();
        const sel = selectedCategory.toLowerCase();
        return cat.includes(sel) || sel.includes(cat);
      })
    : merchants;

  const displayList = filteredMerchants.length > 0 ? filteredMerchants : merchants;

  return (
    <section className="max-w-[1280px] mx-auto px-4 md:px-gutter w-full mb-10 md:mb-20">
      <div className="flex items-center justify-between gap-3 mb-4 md:mb-8">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="font-headline-lg text-headline-lg text-on-surface font-extrabold tracking-tight text-lg sm:text-2xl md:text-3xl">
              Thương hiệu hoàn tiền nổi bật
            </h2>
            {selectedCategory && selectedCategory !== 'all' && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-primary bg-primary/10 border border-primary/20 px-2.5 py-0.5 rounded-full">
                <span>{selectedCategory}</span>
                {onClearCategory && (
                  <button
                    onClick={onClearCategory}
                    className="hover:text-red-500 cursor-pointer"
                    title="Bỏ lọc"
                  >
                    <span className="material-symbols-outlined text-[13px]">close</span>
                  </button>
                )}
              </span>
            )}
          </div>
          <p className="hidden md:block font-body-md text-body-md text-on-surface-variant mt-1 text-sm text-slate-500">
            Nhận hoàn tiền cao nhất hôm nay khi thanh toán qua Luvio. Click vào nhãn hàng để xem thông tin chính thức.
          </p>
        </div>
        <button
          onClick={onViewAll}
          className="inline-flex items-center gap-0.5 font-label-md text-label-md text-primary hover:text-primary-container font-bold group cursor-pointer text-xs sm:text-sm shrink-0 whitespace-nowrap"
        >
          <span>Tất cả</span>
          <span className="material-symbols-outlined text-[17px] group-hover:translate-x-0.5 transition-transform">
            chevron_right
          </span>
        </button>
      </div>

      {/* Store Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 sm:gap-4">
        {displayList.slice(0, 8).map((merchant) => {
          const visual = storeVisuals[merchant.slug] || {
            icon: 'storefront',
            bg: 'bg-primary-fixed',
            color: 'text-primary',
          };

          return (
            <div
              key={merchant._id}
              onClick={() => eventBus.emit(MFE_EVENTS.OPEN_MERCHANT_INFO, merchant)}
              className="group bg-surface-container-lowest p-3 sm:p-3.5 rounded-2xl shadow-xs hover:shadow-xl active:scale-[0.97] transition-all flex flex-col items-center text-center cursor-pointer border border-outline-variant/20 hover:border-primary/40 relative md:hover:-translate-y-0.5"
            >
              {/* Quick Info Trigger Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  eventBus.emit(MFE_EVENTS.OPEN_MERCHANT_INFO, merchant);
                }}
                className="absolute top-2 right-2 w-5 h-5 rounded-full bg-slate-100 hover:bg-primary hover:text-white text-slate-500 flex items-center justify-center transition-colors"
                title="Xem thông tin chi tiết nhãn hàng cung cấp"
              >
                <span className="material-symbols-outlined text-[13px]">info</span>
              </button>

              <div
                className={`w-14 h-14 rounded-2xl ${visual.bg} flex items-center justify-center ${visual.color} mb-2.5 group-hover:scale-105 transition-transform`}
              >
                <span className="material-symbols-outlined text-[30px]">{visual.icon}</span>
              </div>
              <h3 className="font-headline-sm text-xs text-on-surface font-bold truncate w-full group-hover:text-primary transition-colors">
                {merchant.name}
              </h3>
              <span className="mt-1.5 text-[10px] font-bold text-secondary bg-secondary-fixed/50 px-2 py-0.5 rounded-full whitespace-nowrap">
                {merchant.displayCashback}
              </span>
              <span className="mt-2 text-[10px] text-blue-600 font-semibold flex items-center gap-0.5 group-hover:underline">
                <span className="material-symbols-outlined text-[12px]">verified</span>
                <span>Thông tin hãng</span>
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
};
