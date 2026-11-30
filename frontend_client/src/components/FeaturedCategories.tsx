import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Category } from '../types';
import { eventBus, MFE_EVENTS } from '../micro-frontends/shared/event-bus.ts';
import { handleImageError } from '../utils/imageUtils';

interface FeaturedCategoriesProps {
  categories?: Category[];
  selectedCategory: string;
  onSelectCategory: (categoryName: string) => void;
  onViewAll: () => void;
}

export const FeaturedCategories: React.FC<FeaturedCategoriesProps> = ({
  selectedCategory,
  onSelectCategory,
  onViewAll,
}) => {
  const navigate = useNavigate();
  const [activeChip, setActiveChip] = useState('all');

  const fullCategories = [
    {
      name: 'Ẩm thực',
      rate: 'Hoàn đến 25%',
      img: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=600&q=80',
      alt: 'Pho ẩm thực',
    },
    {
      name: 'Mua sắm online',
      rate: 'Hoàn đến 20%',
      img: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80',
      alt: 'Túi mua sắm thời trang',
    },
    {
      name: 'Vé bay & Khách sạn',
      rate: 'Hoàn đến 15%',
      img: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=600&q=80',
      alt: 'Máy bay du lịch',
    },
    {
      name: 'Siêu thị & Tạp hóa',
      rate: 'Hoàn đến 12%',
      img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80',
      alt: 'Hàng hóa siêu thị',
    },
    {
      name: 'Điện máy & Gadget',
      rate: 'Hoàn đến 10%',
      img: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=600&q=80',
      alt: 'Đồ công nghệ máy tính',
    },
    {
      name: 'Thời trang & Phụ kiện',
      rate: 'Hoàn đến 18%',
      img: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80',
      alt: 'Thời trang trang phục',
    },
    {
      name: 'Mẹ & Bé cao cấp',
      rate: 'Hoàn đến 16%',
      img: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=600&q=80',
      alt: 'Mẹ và bé chăm sóc',
    },
    {
      name: 'Khóa học & Sách',
      rate: 'Hoàn đến 30%',
      img: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80',
      alt: 'Giáo dục học tập',
    },
    {
      name: 'Thể thao & Dã ngoại',
      rate: 'Hoàn đến 14%',
      img: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80',
      alt: 'Dụng cụ tập thể dục',
    },
    {
      name: 'Game & Giải trí',
      rate: 'Hoàn đến 20%',
      img: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80',
      alt: 'Tay cầm game giải trí',
    },
    {
      name: 'Mỹ phẩm & Làm đẹp',
      rate: 'Hoàn đến 22%',
      img: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80',
      alt: 'Chân dung phụ nữ chăm sóc da',
    },
    {
      name: 'Nhà cửa & Đời sống',
      rate: 'Hoàn đến 15%',
      img: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80',
      alt: 'Cà phê phong cách sống',
    },
    {
      name: 'Thẻ & Tài chính',
      rate: 'Thưởng 1.5M₫',
      icon: 'credit_card',
      iconBg: 'bg-primary/10 text-primary',
    },
    {
      name: 'Thú cưng & Petcare',
      rate: 'Hoàn đến 18%',
      icon: 'pets',
      iconBg: 'bg-secondary/10 text-secondary',
    },
    {
      name: 'Ô tô & Xe máy',
      rate: 'Hoàn đến 12%',
      icon: 'directions_car',
      iconBg: 'bg-tertiary/10 text-tertiary',
    },
    {
      name: 'Tất cả danh mục',
      rate: 'Xem thêm 12+',
      icon: 'apps',
      iconBg: 'bg-surface-container-high text-primary',
      isViewAll: true,
    },
  ];

  return (
    <section className="max-w-[1280px] mx-auto px-gutter w-full mb-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1 rounded-full font-label-sm text-label-sm mb-2.5 font-bold uppercase tracking-wide text-xs">
            <span className="material-symbols-outlined text-[16px]">category</span>
            <span>ĐA DẠNG 16+ NGÀNH HÀNG</span>
          </div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface font-extrabold tracking-tight text-2xl sm:text-3xl">
            Danh mục nổi bật
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1 text-sm text-slate-500">
            Khám phá mạng lưới hoàn tiền đa ngành, tối ưu tích lũy trên từng chi tiêu
          </p>
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setActiveChip('all')}
            className={`px-3.5 py-1.5 rounded-full font-label-sm text-xs font-bold shadow-xs whitespace-nowrap cursor-pointer transition-colors ${
              activeChip === 'all'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-lowest hover:bg-surface-container text-on-surface-variant border border-outline-variant/30'
            }`}
          >
            Tất cả
          </button>
          <button
            type="button"
            onClick={() => setActiveChip('trending')}
            className={`px-3.5 py-1.5 rounded-full font-label-sm text-xs font-semibold transition-colors border border-outline-variant/30 whitespace-nowrap cursor-pointer ${
              activeChip === 'trending'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-lowest hover:bg-surface-container text-on-surface-variant'
            }`}
          >
            🔥 Xu hướng
          </button>
          <button
            type="button"
            onClick={() => setActiveChip('highest')}
            className={`px-3.5 py-1.5 rounded-full font-label-sm text-xs font-semibold transition-colors border border-outline-variant/30 whitespace-nowrap cursor-pointer ${
              activeChip === 'highest'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-lowest hover:bg-surface-container text-on-surface-variant'
            }`}
          >
            ⚡ Hoàn tiền cao nhất
          </button>
          <button
            type="button"
            onClick={() => setActiveChip('flash')}
            className={`px-3.5 py-1.5 rounded-full font-label-sm text-xs font-semibold transition-colors border border-outline-variant/30 whitespace-nowrap cursor-pointer ${
              activeChip === 'flash'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-lowest hover:bg-surface-container text-on-surface-variant'
            }`}
          >
            🎁 Flash Sale hôm nay
          </button>
          <button
            type="button"
            onClick={() => setActiveChip('nearby')}
            className={`px-3.5 py-1.5 rounded-full font-label-sm text-xs font-semibold transition-colors border border-outline-variant/30 whitespace-nowrap cursor-pointer ${
              activeChip === 'nearby'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-lowest hover:bg-surface-container text-on-surface-variant'
            }`}
          >
            📍 Gần bạn
          </button>
        </div>
      </div>

      {/* 16 Category Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3.5">
        {fullCategories.map((cat, idx) => {
          const isSelected = selectedCategory === cat.name;

          return (
            <div
              key={idx}
              onClick={() => {
                const categorySlugMap: Record<string, string> = {
                  'Ẩm thực': 'food',
                  'Mua sắm online': 'ecom',
                  'Vé bay & Khách sạn': 'travel',
                  'Siêu thị & Tạp hóa': 'supermarket',
                  'Điện máy & Gadget': 'tech',
                  'Thời trang & Phụ kiện': 'fashion',
                  'Mẹ & Bé cao cấp': 'mom',
                  'Khóa học & Sách': 'edu',
                  'Thể thao & Dã ngoại': 'sport',
                  'Game & Giải trí': 'game',
                  'Mỹ phẩm & Làm đẹp': 'beauty',
                  'Nhà cửa & Đời sống': 'home',
                  'Thẻ & Tài chính': 'finance',
                  'Thú cưng & Petcare': 'pet',
                  'Ô tô & Xe máy': 'auto',
                  'Tất cả danh mục': 'all',
                };
                const slug = categorySlugMap[cat.name] || 'food';
                navigate(`/category/${slug}`);
                eventBus.emit(MFE_EVENTS.OPEN_CATEGORY_DETAIL, { slug });
              }}
              className={`group bg-surface-container-lowest p-3 rounded-2xl shadow-xs hover:shadow-lg transition-all flex flex-col items-center text-center border cursor-pointer ${
                isSelected
                  ? 'border-primary ring-2 ring-primary/20 bg-blue-50/30'
                  : 'border-outline-variant/30 hover:border-primary'
              }`}
            >
              <div className="w-full aspect-square rounded-xl overflow-hidden mb-2.5 bg-surface-container-low flex items-center justify-center">
                {cat.img ? (
                  <img
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    alt={cat.alt || cat.name}
                    src={cat.img}
                    loading="lazy"
                    onError={handleImageError}
                  />
                ) : (
                  <div className={`w-full h-full flex items-center justify-center ${cat.iconBg}`}>
                    <span className="material-symbols-outlined text-[36px]">{cat.icon}</span>
                  </div>
                )}
              </div>

              <span className="font-label-md text-xs text-on-surface font-semibold group-hover:text-primary transition-colors truncate w-full">
                {cat.name}
              </span>
              <span
                className={`text-[11px] font-bold mt-0.5 truncate w-full ${
                  cat.isViewAll ? 'text-outline' : 'text-tertiary'
                }`}
              >
                {cat.rate}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
};
