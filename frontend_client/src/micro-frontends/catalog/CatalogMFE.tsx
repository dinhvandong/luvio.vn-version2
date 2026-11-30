import React, { useState } from 'react';
import { Hero } from '../../components/Hero';
import { CategoryQuickBar } from '../../components/CategoryQuickBar';
import { StatsBar } from '../../components/StatsBar';
import { EventShowcaseSlider } from '../../components/EventShowcaseSlider';
import { FeaturedCategories } from '../../components/FeaturedCategories';
import { SmartCashbackPicks } from '../../components/SmartCashbackPicks';
import { BrandOffers } from '../../components/BrandOffers';
import { NearbyStores } from '../../components/NearbyStores';
import { HowItWorks } from '../../components/HowItWorks';
import { PromoBanners } from '../../components/PromoBanners';
import { Testimonials } from '../../components/Testimonials';
import { Merchant, Category, User, UserBalances } from '../../types';
import { eventBus, MFE_EVENTS } from '../shared/event-bus.ts';

interface CatalogMFEProps {
  merchants: Merchant[];
  categories: Category[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  isLoggedIn?: boolean;
  user?: User | null;
  balances?: UserBalances | null;
}

export const CatalogMFE: React.FC<CatalogMFEProps> = ({
  merchants,
  categories,
  searchQuery,
  onSearchChange,
  isLoggedIn = false,
  user = null,
  balances = null,
}) => {
  const [selectedQuickCat, setSelectedQuickCat] = useState<string>('all');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('');

  const handleSelectQuickCategory = (catId: string, filterKey?: string) => {
    setSelectedQuickCat(catId);
    setSelectedCategoryFilter(filterKey || '');
  };

  return (
    <div className="w-full">
      {/* SECTION 1: HERO SHOWCASE (Native Mobile App Wallet Header on <768px, Cinematic Hero on Desktop) */}
      <Hero
        isLoggedIn={isLoggedIn}
        user={user}
        balances={balances}
        onSearchSubmit={(q) => {
          onSearchChange(q);
          const el = document.getElementById('catalog-offers-strip');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        onSelectMerchant={(slug) => {
          const m = merchants.find((item) => item.slug === slug);
          if (m) eventBus.emit(MFE_EVENTS.OPEN_TRACKING, m);
        }}
        onOpenWallet={() => eventBus.emit(MFE_EVENTS.OPEN_WALLET)}
      />

      {/* SECTION 1.5: SHOPPING CATEGORIES QUICK BAR (THANH DANH MỤC MUA SẮM NGAY DƯỚI BANNER) */}
      <CategoryQuickBar
        activeCategory={selectedQuickCat}
        onSelectCategory={handleSelectQuickCategory}
      />

      {/* SECTION 2: KEY METRICS BAR */}
      <StatsBar />

      {/* SECTION 2.5: SLIDESHOW SỰ KIỆN & LỄ HỘI NỔI BẬT (HIGHLIGHT EVENTS SLIDESHOW) */}
      <EventShowcaseSlider />

      {/* SECTION 3: FEATURED CATEGORIES (16 CATEGORIES + FILTER CHIPS) */}
      <FeaturedCategories
        categories={categories}
        selectedCategory="all"
        onSelectCategory={(cat) => {
          const el = document.getElementById('catalog-offers-strip');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        onViewAll={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'stores')}
      />

      {/* SECTION 3.5: TOP CHUYÊN MỤC ƯU ĐÃI ĐỘC QUYỀN & LỰA CHỌN THÔNG MINH */}
      <SmartCashbackPicks />

      {/* SECTION 4: TOP CASHBACK STORES */}
      <div id="catalog-offers-strip">
        <BrandOffers
          merchants={merchants}
          selectedCategory={selectedCategoryFilter}
          onClearCategory={() => {
            setSelectedQuickCat('all');
            setSelectedCategoryFilter('');
          }}
          onSelectMerchant={(merchant) => eventBus.emit(MFE_EVENTS.OPEN_BRAND_DETAIL, merchant.slug)}
          onViewAll={() => eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'offers')}
        />
      </div>

      {/* SECTION: NEARBY STORES / HOÀN TIỀN TẠI QUẦY (O2O) */}
      <NearbyStores />

      {/* SECTION 5: HOW LUVIO WORKS & APP DOWNLOAD BENTO */}
      <HowItWorks />

      {/* SECTION 6: DUAL CTA BANNERS */}
      <PromoBanners
        isLoggedIn={isLoggedIn}
        onOpenReferral={() => {
          if (!isLoggedIn) {
            eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'login');
          } else {
            eventBus.emit(MFE_EVENTS.OPEN_REFERRAL);
          }
        }}
        onOpenPartner={() => eventBus.emit(MFE_EVENTS.OPEN_PARTNER)}
      />

      {/* SECTION 7: USER TESTIMONIALS */}
      <Testimonials onViewAll={() => {}} />
    </div>
  );
};
