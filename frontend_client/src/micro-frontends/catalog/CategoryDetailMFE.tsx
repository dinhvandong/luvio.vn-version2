import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Merchant, Offer } from '../../types';
import { eventBus, MFE_EVENTS } from '../shared/event-bus.ts';
import { CategoryProduct, getProductsByCategory } from './category-products.data';
import { handleImageError } from '../../utils/imageUtils';

interface CategoryDetailMFEProps {
  merchants?: Merchant[];
  offers?: Offer[];
  initialCategory?: string;
  onNavigateHome?: () => void;
  onOpenBrandDetail?: (slug: string) => void;
  onOpenPartner?: () => void;
}

export interface PartnerCardData {
  id: string;
  name: string;
  slug: string;
  category: string;
  subCategory: string;
  cashbackDisplay: string;
  cashbackRate: number;
  rating: number;
  reviewCount: string;
  image: string;
  dataAlt: string;
  redemptionType: 'instore' | 'delivery' | 'voucher' | 'all';
  channelBadge: string;
  channelIcon: string;
  dealHighlight: string;
  dealIcon: string;
  area: 'hcm' | 'hn' | 'dn' | 'all';
  areaText: string;
  actionText: string;
  hasCoupon: boolean;
  instantCashback: boolean;
  isFiveStar: boolean;
}

export interface CategoryVoucher {
  id: string;
  code: string;
  brandName: string;
  brandLogoText: string;
  discountBadge: string;
  title: string;
  description: string;
  minSpend: string;
  badgeColor: string;
}

export interface CategoryConfig {
  slug: string;
  name: string;
  englishName: string;
  badge: string;
  icon: string;
  maxCashback: string;
  partnerCount: string;
  weeklyTransactions: string;
  description: string;
  subCategories: { id: string; name: string; icon?: string; rateBadge?: string }[];
  spotlight: {
    tag: string;
    title: string;
    subtitle: string;
    description: string;
    bannerGradient: string;
    icon: string;
  };
  vouchers: CategoryVoucher[];
  merchants: PartnerCardData[];
}

// ============================================================================
// COMPREHENSIVE MOCK STORES DATA GROUPED BY HOMEPAGE CATEGORIES
// ============================================================================
export const CATEGORY_CONFIG_DATABASE: Record<string, CategoryConfig> = {
  // 1. ẨM THỰC & NHÀ HÀNG
  food: {
    slug: 'food',
    name: 'Ẩm thực & Nhà hàng',
    englishName: 'Food & Beverage',
    badge: 'Ngành hàng trọng điểm',
    icon: 'restaurant_menu',
    maxCashback: 'Hoàn tiền lên tới 25%',
    partnerCount: '1.250+',
    weeklyTransactions: '18.500+',
    description:
      'Khám phá hơn 1.200+ nhà hàng, quán cà phê, chuỗi trà sữa và ứng dụng giao nhận hoàn tiền thật mỗi ngày qua app Luvio hoặc quét mã thanh toán trực tiếp tại bàn ăn.',
    subCategories: [
      { id: 'all', name: 'Tất cả' },
      { id: 'cafe_tea', name: 'Cà phê & Trà sữa', icon: 'local_cafe', rateBadge: 'Hoàn đến 20%' },
      { id: 'hotpot', name: 'Nhà hàng lẩu nướng', icon: 'skillet', rateBadge: 'Hoàn 15%' },
      { id: 'delivery', name: 'Giao đồ ăn tận nơi (ShopeeFood, GrabFood)', icon: 'two_wheeler' },
      { id: 'buffet_hotel', name: 'Buffet & Khách sạn' },
      { id: 'dessert', name: 'Bánh ngọt & Tráng miệng' },
      { id: 'fastfood', name: 'Fastfood & Gà rán' },
    ],
    spotlight: {
      tag: 'Spotlight Tháng 10',
      title: 'Tuần Lễ Ẩm Thực Sài Gòn & Hà Nội',
      subtitle: 'Tặng voucher giảm 50.000₫ + Nhân đôi hoàn tiền',
      description:
        'Tặng thêm voucher giảm ngay 50.000₫ + Nhân đôi % Hoàn tiền khi quét mã thanh toán Luvio QR tại 500+ điểm F&B đối tác liên kết!',
      bannerGradient: 'from-primary via-primary-container to-secondary',
      icon: 'local_fire_department',
    },
    vouchers: [
      {
        id: 'v_pl',
        code: 'LUVIOPL30K',
        brandName: 'Phúc Long Coffee & Tea',
        brandLogoText: 'PL',
        discountBadge: '-30.000₫',
        title: 'Giảm 30k tại quầy',
        description: 'Giảm trực tiếp 30k trên hóa đơn tại quầy khi thanh toán quét QR qua ứng dụng Luvio.',
        minSpend: 'Đơn từ 100.000₫',
        badgeColor: 'bg-secondary/10 text-secondary',
      },
      {
        id: 'v_gf',
        code: 'LUVGRAB25K',
        brandName: 'GrabFood Delivery',
        brandLogoText: 'GF',
        discountBadge: 'Hoàn 25K',
        title: 'Hoàn thêm 25k bữa trưa',
        description: 'Nhận thêm 25.000₫ tiền hoàn trực tiếp vào Ví Luvio cho đơn đồ ăn trưa từ 11:00 - 13:30.',
        minSpend: 'Áp dụng mọi đơn',
        badgeColor: 'bg-tertiary/10 text-tertiary',
      },
      {
        id: 'v_gg',
        code: 'LUVIOGOLD100',
        brandName: 'Golden Gate Buffet',
        brandLogoText: 'GG',
        discountBadge: 'Tặng 100K',
        title: 'E-Voucher Manwah & Gogi',
        description: 'E-Voucher tặng 100.000₫ cho bàn từ 4 khách khi thanh toán liên kết trực tiếp ví Luvio Pay.',
        minSpend: 'Hóa đơn từ 800.000₫',
        badgeColor: 'bg-secondary/10 text-secondary',
      },
    ],
    merchants: [
      {
        id: 'phuc-long',
        name: 'Phúc Long Coffee & Tea',
        slug: 'phuc-long',
        category: 'food',
        subCategory: 'cafe_tea',
        cashbackDisplay: 'Hoàn tiền 15%',
        cashbackRate: 15,
        rating: 4.8,
        reviewCount: '1.2k',
        image:
          'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Phuc Long tea and coffee store interior',
        redemptionType: 'instore',
        channelBadge: 'In-store QR Pay',
        channelIcon: 'qr_code_scanner',
        dealHighlight: 'Mã giảm 20.000₫ cho đơn từ 80k',
        dealIcon: 'local_offer',
        area: 'all',
        areaText: 'Toàn quốc',
        actionText: 'Nhận hoàn tiền ngay',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: false,
      },
      {
        id: 'highlands-coffee',
        name: 'Highlands Coffee',
        slug: 'highlands-coffee',
        category: 'food',
        subCategory: 'cafe_tea',
        cashbackDisplay: 'Hoàn 12%',
        cashbackRate: 12,
        rating: 4.7,
        reviewCount: '2.5k',
        image:
          'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Highlands Coffee drinks and banh mi',
        redemptionType: 'instore',
        channelBadge: '300+ chi nhánh',
        channelIcon: 'store',
        dealHighlight: 'Áp dụng thanh toán Luvio QR tại quầy',
        dealIcon: 'verified',
        area: 'all',
        areaText: 'Tức thì',
        actionText: 'Nhận hoàn tiền ngay',
        hasCoupon: false,
        instantCashback: true,
        isFiveStar: false,
      },
      {
        id: 'shopeefood',
        name: 'ShopeeFood',
        slug: 'shopeefood',
        category: 'food',
        subCategory: 'delivery',
        cashbackDisplay: 'Hoàn tới 18%',
        cashbackRate: 18,
        rating: 4.9,
        reviewCount: '9.8k',
        image:
          'https://images.unsplash.com/photo-1526367790999-0150786686a2?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'ShopeeFood delivery app order',
        redemptionType: 'delivery',
        channelBadge: 'Giao hàng app',
        channelIcon: 'smartphone',
        dealHighlight: 'Mã freeship 30.000₫ độc quyền Luvio',
        dealIcon: 'local_shipping',
        area: 'all',
        areaText: 'Online',
        actionText: 'Kích hoạt & Mở app',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: true,
      },
      {
        id: 'grabfood',
        name: 'GrabFood',
        slug: 'grabfood',
        category: 'food',
        subCategory: 'delivery',
        cashbackDisplay: 'Hoàn 10%',
        cashbackRate: 10,
        rating: 4.8,
        reviewCount: '5.1k',
        image:
          'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'GrabFood delivery gourmet lunch bowls',
        redemptionType: 'delivery',
        channelBadge: 'Hoàn trong 24h',
        channelIcon: 'schedule',
        dealHighlight: 'Tích lũy song song điểm GrabRewards',
        dealIcon: 'redeem',
        area: 'all',
        areaText: 'Liên kết',
        actionText: 'Kích hoạt & Mở app',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: false,
      },
      {
        id: 'haidilao',
        name: 'Haidilao Hotpot Vietnam',
        slug: 'haidilao',
        category: 'food',
        subCategory: 'hotpot',
        cashbackDisplay: 'Hoàn 8% + Tặng món',
        cashbackRate: 8,
        rating: 4.9,
        reviewCount: '3.4k',
        image:
          'https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Haidilao hotpot feast table',
        redemptionType: 'instore',
        channelBadge: 'Lẩu cao cấp',
        channelIcon: 'dinner_dining',
        dealHighlight: 'Đặt bàn qua Luvio & Quét mã hoàn 8%',
        dealIcon: 'table_bar',
        area: 'hn',
        areaText: 'Hà Nội & HCM',
        actionText: 'Xem chi tiết',
        hasCoupon: true,
        instantCashback: false,
        isFiveStar: true,
      },
      {
        id: 'the-coffee-house',
        name: 'The Coffee House',
        slug: 'the-coffee-house',
        category: 'food',
        subCategory: 'cafe_tea',
        cashbackDisplay: 'Hoàn 15%',
        cashbackRate: 15,
        rating: 4.7,
        reviewCount: '1.8k',
        image:
          'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'The Coffee House artisan drinks and workspace',
        redemptionType: 'instore',
        channelBadge: 'Luvio QR',
        channelIcon: 'qr_code_scanner',
        dealHighlight: 'Tích lũy điểm BEAN nhân đôi',
        dealIcon: 'military_tech',
        area: 'all',
        areaText: '150+ Điểm',
        actionText: 'Nhận hoàn tiền ngay',
        hasCoupon: false,
        instantCashback: true,
        isFiveStar: false,
      },
      {
        id: 'golden-gate',
        name: 'Golden Gate Restaurant Group',
        slug: 'golden-gate',
        category: 'food',
        subCategory: 'hotpot',
        cashbackDisplay: 'Hoàn 10%',
        cashbackRate: 10,
        rating: 4.8,
        reviewCount: '4.2k',
        image:
          'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Korean BBQ sizzling grill meat platters',
        redemptionType: 'voucher',
        channelBadge: 'Manwah, Gogi, Kichi',
        channelIcon: 'loyalty',
        dealHighlight: 'Áp dụng toàn bộ hệ thống 400+ nhà hàng',
        dealIcon: 'apartment',
        area: 'all',
        areaText: 'Toàn quốc',
        actionText: 'Nhận hoàn tiền ngay',
        hasCoupon: true,
        instantCashback: false,
        isFiveStar: false,
      },
      {
        id: 'kfc-vietnam',
        name: 'KFC Vietnam',
        slug: 'kfc',
        category: 'food',
        subCategory: 'fastfood',
        cashbackDisplay: 'Hoàn 12%',
        cashbackRate: 12,
        rating: 4.6,
        reviewCount: '3.1k',
        image:
          'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'KFC fried chicken and burgers combo',
        redemptionType: 'voucher',
        channelBadge: 'Fastfood & Gà rán',
        channelIcon: 'fastfood',
        dealHighlight: 'Voucher combo độc quyền Luvio giảm 35%',
        dealIcon: 'confirmation_number',
        area: 'all',
        areaText: 'QR & Delivery',
        actionText: 'Nhận hoàn tiền ngay',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: false,
      },
      {
        id: 'pizza-4ps',
        name: "Pizza 4P's",
        slug: 'pizza-4ps',
        category: 'food',
        subCategory: 'buffet_hotel',
        cashbackDisplay: 'Hoàn 7%',
        cashbackRate: 7,
        rating: 4.9,
        reviewCount: '6.8k',
        image:
          'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Pizza 4Ps burrata cheese pizza artisanal table',
        redemptionType: 'instore',
        channelBadge: 'Pizza thủ công',
        channelIcon: 'eco',
        dealHighlight: 'Trải nghiệm ẩm thực bền vững & Cheese bar',
        dealIcon: 'workspace_premium',
        area: 'all',
        areaText: 'In-store',
        actionText: 'Xem chi tiết',
        hasCoupon: false,
        instantCashback: false,
        isFiveStar: true,
      },
    ],
  },

  // 2. SÀN THƯƠNG MẠI ĐIỆN TỬ (E-COMMERCE)
  ecom: {
    slug: 'ecom',
    name: 'Sàn Thương Mại Điện Tử',
    englishName: 'E-Commerce Marketplaces',
    badge: 'Siêu Hoàn Tiền Online',
    icon: 'storefront',
    maxCashback: 'Hoàn tiền lên tới 20%',
    partnerCount: '450+',
    weeklyTransactions: '48.900+',
    description:
      'Mua sắm trên Shopee, Lazada, Tiki, TikTok Shop qua link Luvio để được hoàn thêm tiền mặt tự động vào ví, áp dụng đồng thời voucher giảm giá và freeship của sàn.',
    subCategories: [
      { id: 'all', name: 'Tất cả sàn TMĐT' },
      { id: 'first_order', name: 'Đơn hàng đầu tiên', icon: 'stars', rateBadge: 'X2 Hoàn tiền' },
      { id: 'flash_sale', name: 'Flash Sale Ngày Đôi (11/11, 12/12)', icon: 'bolt' },
      { id: 'mall', name: 'Chính hãng ShopeeMall / LazMall', icon: 'verified' },
      { id: 'freeship', name: 'Miễn phí vận chuyển 0Đ', icon: 'local_shipping' },
    ],
    spotlight: {
      tag: 'Siêu Đại Tiệc Sàn TMĐT',
      title: 'Đại Lễ Mua Sắm Shopee, Lazada & Tiki',
      subtitle: 'Hoàn thêm 20% + Voucher độc quyền Luvio',
      description:
        'Nhận hoàn tiền không giới hạn giá trị đơn hàng! Bấm chuyển tiếp từ Luvio sang ứng dụng mua sắm, hệ thống tự động ghi nhận hoa hồng sau 15 phút.',
      bannerGradient: 'from-orange-600 via-amber-600 to-rose-600',
      icon: 'shopping_bag',
    },
    vouchers: [
      {
        id: 'v_shopee_50k',
        code: 'LUVIOSHP50',
        brandName: 'Shopee Vietnam',
        brandLogoText: 'SHP',
        discountBadge: 'Giảm 50.000₫',
        title: 'Voucher Shopee Mall',
        description: 'Giảm trực tiếp 50k cho đơn từ 250k trên Shopee Mall, cộng thêm 20% hoàn tiền từ Luvio.',
        minSpend: 'Đơn từ 250.000₫',
        badgeColor: 'bg-orange-500/10 text-orange-600',
      },
      {
        id: 'v_laz_80k',
        code: 'LUVIOLAZ80',
        brandName: 'Lazada Vietnam',
        brandLogoText: 'LAZ',
        discountBadge: 'Giảm 80.000₫',
        title: 'Mã LazMall Chính Hãng',
        description: 'Áp dụng cho các thương hiệu điện tử, gia dụng và mỹ phẩm chính hãng trên Lazada.',
        minSpend: 'Đơn từ 400.000₫',
        badgeColor: 'bg-blue-500/10 text-blue-600',
      },
      {
        id: 'v_tiki_free',
        code: 'LUVTIKI30',
        brandName: 'Tiki Vietnam',
        brandLogoText: 'TIKI',
        discountBadge: 'Freeship 30K',
        title: 'TikiNOW Giao Siêu Tốc 2H',
        description: 'Tài trợ 100% phí giao hàng TikiNOW cho đơn sách và công nghệ trên toàn quốc.',
        minSpend: 'Đơn từ 150.000₫',
        badgeColor: 'bg-sky-500/10 text-sky-600',
      },
    ],
    merchants: [
      {
        id: 'shopee',
        name: 'Shopee Vietnam',
        slug: 'shopee',
        category: 'ecom',
        subCategory: 'mall',
        cashbackDisplay: 'Hoàn tới 20%',
        cashbackRate: 20,
        rating: 4.9,
        reviewCount: '15.4k',
        image:
          'https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Shopee online shopping promotion package box',
        redemptionType: 'delivery',
        channelBadge: 'Shopee Mall & Sàn',
        channelIcon: 'storefront',
        dealHighlight: 'Hoàn xu kép + Ghi nhận tự động',
        dealIcon: 'monetization_on',
        area: 'all',
        areaText: 'Toàn quốc',
        actionText: 'Kích hoạt & Mua ngay',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: true,
      },
      {
        id: 'lazada',
        name: 'Lazada Vietnam',
        slug: 'lazada',
        category: 'ecom',
        subCategory: 'mall',
        cashbackDisplay: 'Hoàn tới 18%',
        cashbackRate: 18,
        rating: 4.8,
        reviewCount: '11.2k',
        image:
          'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Lazada luxury brand gift parcels and delivery bag',
        redemptionType: 'delivery',
        channelBadge: 'LazMall 100% Chính Hãng',
        channelIcon: 'verified',
        dealHighlight: 'Áp dụng mã giảm giá 80k độc quyền',
        dealIcon: 'confirmation_number',
        area: 'all',
        areaText: 'Toàn quốc',
        actionText: 'Kích hoạt & Mua ngay',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: false,
      },
      {
        id: 'tiki',
        name: 'Tiki Official',
        slug: 'tiki',
        category: 'ecom',
        subCategory: 'first_order',
        cashbackDisplay: 'Hoàn 12%',
        cashbackRate: 12,
        rating: 4.8,
        reviewCount: '8.3k',
        image:
          'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Tiki delivery box books technology and home life',
        redemptionType: 'delivery',
        channelBadge: 'TikiNOW Giao 2H',
        channelIcon: 'speed',
        dealHighlight: 'Cam kết 100% hàng thật & bồi thường 111%',
        dealIcon: 'security',
        area: 'all',
        areaText: 'Toàn quốc',
        actionText: 'Kích hoạt & Mua ngay',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: false,
      },
      {
        id: 'tiktok-shop',
        name: 'TikTok Shop VN',
        slug: 'tiktok-shop',
        category: 'ecom',
        subCategory: 'flash_sale',
        cashbackDisplay: 'Hoàn tới 16%',
        cashbackRate: 16,
        rating: 4.9,
        reviewCount: '19.5k',
        image:
          'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'TikTok Shop social commerce livestream shopping items',
        redemptionType: 'delivery',
        channelBadge: 'Livestream Flash Deal',
        channelIcon: 'live_tv',
        dealHighlight: 'Săn deal trực tiếp phiên live hoàn 16%',
        dealIcon: 'local_fire_department',
        area: 'all',
        areaText: 'Online',
        actionText: 'Kích hoạt & Mở TikTok',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: true,
      },
      {
        id: 'sendo',
        name: 'Sendo Official',
        slug: 'sendo',
        category: 'ecom',
        subCategory: 'freeship',
        cashbackDisplay: 'Hoàn 14%',
        cashbackRate: 14,
        rating: 4.6,
        reviewCount: '4.1k',
        image:
          'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Sendo agricultural and Vietnamese specialty marketplace goods',
        redemptionType: 'delivery',
        channelBadge: 'Chợ Việt Chất Lượng',
        channelIcon: 'handshake',
        dealHighlight: 'Hoàn thêm 14% trực tiếp qua ví SenPay',
        dealIcon: 'account_balance_wallet',
        area: 'all',
        areaText: 'Toàn quốc',
        actionText: 'Kích hoạt & Mua ngay',
        hasCoupon: false,
        instantCashback: true,
        isFiveStar: false,
      },
    ],
  },

  // 3. ĐIỆN THOẠI & CÔNG NGHỆ (ELECTRONICS & TECH)
  tech: {
    slug: 'tech',
    name: 'Điện thoại & Công nghệ',
    englishName: 'Electronics & Tech Gadgets',
    badge: 'Chính Hãng Bảo Hành',
    icon: 'devices',
    maxCashback: 'Hoàn tiền lên tới 12%',
    partnerCount: '320+',
    weeklyTransactions: '12.400+',
    description:
      'Tối ưu hóa chi phí khi mua iPhone, iPad, MacBook, smartphone Samsung, laptop văn phòng hay phụ kiện tai nghe qua hệ thống bán lẻ công nghệ hàng đầu Việt Nam.',
    subCategories: [
      { id: 'all', name: 'Tất cả thiết bị' },
      { id: 'apple', name: 'Hệ sinh thái Apple', icon: 'phone_iphone', rateBadge: 'Hoàn đến 1.5M' },
      { id: 'samsung', name: 'Samsung Galaxy & TV', icon: 'tv' },
      { id: 'laptop', name: 'Laptop & PC Gaming', icon: 'laptop_mac' },
      { id: 'audio_acc', name: 'Tai nghe & Củ sạc cáp Anker' },
      { id: 'smarthome', name: 'Gia dụng thông minh Smarthome' },
    ],
    spotlight: {
      tag: 'Tech Festival',
      title: 'Tuần Lễ Đại Tiệc Apple & Flagship Tech',
      subtitle: 'Hoàn tiền tới 1.500.000₫ mua thiết bị công nghệ',
      description:
        'Nhận hoàn tiền mặt cực lớn khi mua iPhone 16 Pro Max, MacBook Air M3, Samsung Galaxy S24 Ultra từ Apple Store VN, CellphoneS và FPT Shop!',
      bannerGradient: 'from-blue-600 via-indigo-700 to-slate-900',
      icon: 'memory',
    },
    vouchers: [
      {
        id: 'v_apple_500k',
        code: 'LUVAPPLE500',
        brandName: 'Apple Store Online VN',
        brandLogoText: 'APL',
        discountBadge: 'Hoàn 500.000₫',
        title: 'Mua iPhone & iPad',
        description: 'Tặng thêm 500.000₫ tiền hoàn trực tiếp vào Ví Luvio cho đơn mua điện thoại và máy tính bảng Apple.',
        minSpend: 'Đơn từ 12.000.000₫',
        badgeColor: 'bg-slate-900/10 text-slate-900',
      },
      {
        id: 'v_sam_300k',
        code: 'LUVSAM300',
        brandName: 'Samsung Official',
        brandLogoText: 'SS',
        discountBadge: 'Giảm 300.000₫',
        title: 'Galaxy AI Mới Nhất',
        description: 'Mã giảm trực tiếp áp dụng cho dòng Galaxy Z Fold, Z Flip và máy tính bảng Galaxy Tab.',
        minSpend: 'Đơn từ 8.000.000₫',
        badgeColor: 'bg-blue-600/10 text-blue-700',
      },
      {
        id: 'v_anker_50k',
        code: 'LUVANKER50',
        brandName: 'Anker Official VN',
        brandLogoText: 'ANK',
        discountBadge: 'Giảm 50.000₫',
        title: 'Củ sạc GaN & Pin sạc',
        description: 'Voucher giảm 50k cho các loại sạc nhanh GaNPrime công suất cao và pin dự phòng Anker.',
        minSpend: 'Đơn từ 350.000₫',
        badgeColor: 'bg-cyan-600/10 text-cyan-700',
      },
    ],
    merchants: [
      {
        id: 'apple-store-vn',
        name: 'Apple Store Online VN',
        slug: 'apple-store-vn',
        category: 'tech',
        subCategory: 'apple',
        cashbackDisplay: 'Hoàn tới 5%',
        cashbackRate: 5,
        rating: 4.9,
        reviewCount: '18.2k',
        image:
          'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Apple Store gadgets iPhone MacBook clean setup',
        redemptionType: 'delivery',
        channelBadge: 'Chính Hãng Apple VN',
        channelIcon: 'verified',
        dealHighlight: 'Hoàn tới 1.500.000₫ cho iPhone & Mac',
        dealIcon: 'phone_iphone',
        area: 'all',
        areaText: 'Toàn quốc',
        actionText: 'Kích hoạt & Mua ngay',
        hasCoupon: true,
        instantCashback: false,
        isFiveStar: true,
      },
      {
        id: 'samsung-official',
        name: 'Samsung Official Store',
        slug: 'samsung-official',
        category: 'tech',
        subCategory: 'samsung',
        cashbackDisplay: 'Hoàn tới 8%',
        cashbackRate: 8,
        rating: 4.8,
        reviewCount: '14.1k',
        image:
          'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Samsung Galaxy smartphones smart watch and monitors',
        redemptionType: 'delivery',
        channelBadge: 'Samsung E-Store VN',
        channelIcon: 'devices_other',
        dealHighlight: 'Tặng voucher 300k cho dòng Galaxy AI',
        dealIcon: 'star',
        area: 'all',
        areaText: 'Toàn quốc',
        actionText: 'Kích hoạt & Mua ngay',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: false,
      },
      {
        id: 'cellphones',
        name: 'CellphoneS',
        slug: 'cellphones',
        category: 'tech',
        subCategory: 'laptop',
        cashbackDisplay: 'Hoàn 6%',
        cashbackRate: 6,
        rating: 4.8,
        reviewCount: '9.4k',
        image:
          'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'CellphoneS retail store electronics and smartphones',
        redemptionType: 'instore',
        channelBadge: '120+ Cửa Hàng',
        channelIcon: 'store',
        dealHighlight: 'Tích điểm Smember nhân đôi cùng Luvio',
        dealIcon: 'workspace_premium',
        area: 'all',
        areaText: 'Toàn quốc',
        actionText: 'Nhận hoàn tiền ngay',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: false,
      },
      {
        id: 'fpt-shop',
        name: 'FPT Shop',
        slug: 'fpt-shop',
        category: 'tech',
        subCategory: 'laptop',
        cashbackDisplay: 'Hoàn 5%',
        cashbackRate: 5,
        rating: 4.7,
        reviewCount: '12.8k',
        image:
          'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'FPT Shop laptops accessories showroom',
        redemptionType: 'all',
        channelBadge: '800+ Điểm Bán',
        channelIcon: 'verified_user',
        dealHighlight: 'Giảm thêm 300k cho học sinh, sinh viên',
        dealIcon: 'school',
        area: 'all',
        areaText: 'Toàn quốc',
        actionText: 'Nhận hoàn tiền ngay',
        hasCoupon: false,
        instantCashback: true,
        isFiveStar: false,
      },
      {
        id: 'anker-vn',
        name: 'Anker Innovations VN',
        slug: 'anker-vn',
        category: 'tech',
        subCategory: 'audio_acc',
        cashbackDisplay: 'Hoàn 12%',
        cashbackRate: 12,
        rating: 4.9,
        reviewCount: '7.6k',
        image:
          'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Anker GaN fast chargers portable battery packs',
        redemptionType: 'delivery',
        channelBadge: 'Phụ Kiện Cao Cấp',
        channelIcon: 'battery_charging_full',
        dealHighlight: 'Voucher 50k cho đơn sạc cáp từ 350k',
        dealIcon: 'bolt',
        area: 'all',
        areaText: 'Chính hãng',
        actionText: 'Kích hoạt & Mua ngay',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: true,
      },
    ],
  },

  // 4. THỜI TRANG & PHỤ KIỆN (FASHION)
  fashion: {
    slug: 'fashion',
    name: 'Thời trang & Phụ kiện',
    englishName: 'Fashion & Apparel',
    badge: 'Phong Cách & Xu Hướng',
    icon: 'apparel',
    maxCashback: 'Hoàn tiền lên tới 25%',
    partnerCount: '680+',
    weeklyTransactions: '24.100+',
    description:
      'Mua sắm trang phục, giày sneaker, túi xách thời thượng từ Uniqlo, Routine, Coolmate, Zara, MLB và hàng loạt local brand danh tiếng với mức hoàn tiền siêu hấp dẫn.',
    subCategories: [
      { id: 'all', name: 'Tất cả phong cách' },
      { id: 'casual', name: 'Đồ thường ngày & Công sở', icon: 'checkroom', rateBadge: 'Hoàn 15%' },
      { id: 'menswear', name: 'Thời trang nam (Coolmate, Routine)', icon: 'man' },
      { id: 'womenswear', name: 'Thời trang nữ & Váy đầm', icon: 'woman' },
      { id: 'shoes_bags', name: 'Giày dép & Túi ví (Juno, MLB)' },
      { id: 'underwear', name: 'Đồ lót & Đồ mặc nhà' },
    ],
    spotlight: {
      tag: 'Fashion Week',
      title: 'Tuần Lễ Thời Trang Thu Đông 2026',
      subtitle: 'Giảm tới 50% + Hoàn tiền ví Luvio 25%',
      description:
        'Freeship mọi đơn hàng + Tặng thêm voucher độc quyền 50k khi đặt trang phục mới từ các nhãn hiệu thời trang được yêu thích nhất!',
      bannerGradient: 'from-pink-600 via-rose-600 to-purple-800',
      icon: 'style',
    },
    vouchers: [
      {
        id: 'v_coolmate_50k',
        code: 'LUVCOOL50',
        brandName: 'Coolmate Vietnam',
        brandLogoText: 'CM',
        discountBadge: 'Giảm 50.000₫',
        title: 'Áo thun & Quần thể thao',
        description: 'Giảm 50k cho đơn từ 299k, đổi trả 60 ngày miễn phí vì bất kỳ lý do gì.',
        minSpend: 'Đơn từ 299.000₫',
        badgeColor: 'bg-blue-600/10 text-blue-700',
      },
      {
        id: 'v_routine_70k',
        code: 'LUVROUTINE70',
        brandName: 'Routine Vietnam',
        brandLogoText: 'RT',
        discountBadge: 'Giảm 70.000₫',
        title: 'Bộ sưu tập công sở mới',
        description: 'Áp dụng cho sơ mi, quần tây và áo khoác blazer thanh lịch tại hệ thống Routine.',
        minSpend: 'Đơn từ 500.000₫',
        badgeColor: 'bg-emerald-600/10 text-emerald-700',
      },
      {
        id: 'v_juno_100k',
        code: 'LUVJUNO100',
        brandName: 'Juno Giày & Túi',
        brandLogoText: 'JN',
        discountBadge: 'Tặng 100.000₫',
        title: 'Combo Giày & Túi Xách',
        description: 'Voucher 100k áp dụng tại hơn 90 showroom Juno trên toàn quốc.',
        minSpend: 'Hóa đơn từ 650.000₫',
        badgeColor: 'bg-pink-600/10 text-pink-700',
      },
    ],
    merchants: [
      {
        id: 'uniqlo-vn',
        name: 'Uniqlo Vietnam',
        slug: 'uniqlo-vn',
        category: 'fashion',
        subCategory: 'casual',
        cashbackDisplay: 'Hoàn 10%',
        cashbackRate: 10,
        rating: 4.9,
        reviewCount: '13.5k',
        image:
          'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Uniqlo modern casual clothing display',
        redemptionType: 'all',
        channelBadge: 'LifeWear Nhật Bản',
        channelIcon: 'verified',
        dealHighlight: 'Hoàn 10% tại cửa hàng & qua app',
        dealIcon: 'store',
        area: 'all',
        areaText: 'Toàn quốc',
        actionText: 'Kích hoạt & Mua ngay',
        hasCoupon: false,
        instantCashback: true,
        isFiveStar: true,
      },
      {
        id: 'coolmate',
        name: 'Coolmate Vietnam',
        slug: 'coolmate',
        category: 'fashion',
        subCategory: 'menswear',
        cashbackDisplay: 'Hoàn tới 18%',
        cashbackRate: 18,
        rating: 4.9,
        reviewCount: '11.8k',
        image:
          'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Coolmate menswear shirts activewear',
        redemptionType: 'delivery',
        channelBadge: 'Đổi Trả 60 Ngày',
        channelIcon: 'autorenew',
        dealHighlight: 'Giảm 50k đơn đầu + Hoàn 18%',
        dealIcon: 'local_offer',
        area: 'all',
        areaText: 'Online',
        actionText: 'Kích hoạt & Mua ngay',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: true,
      },
      {
        id: 'routine',
        name: 'Routine Vietnam',
        slug: 'routine',
        category: 'fashion',
        subCategory: 'casual',
        cashbackDisplay: 'Hoàn 15%',
        cashbackRate: 15,
        rating: 4.8,
        reviewCount: '7.9k',
        image:
          'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Routine boutique store modern apparel outfit',
        redemptionType: 'instore',
        channelBadge: 'Chuỗi 50+ Showroom',
        channelIcon: 'storefront',
        dealHighlight: 'Quét Luvio QR tại quầy hoàn 15%',
        dealIcon: 'qr_code_2',
        area: 'all',
        areaText: 'Toàn quốc',
        actionText: 'Nhận hoàn tiền ngay',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: false,
      },
      {
        id: 'zara-vn',
        name: 'Zara Vietnam',
        slug: 'zara-vn',
        category: 'fashion',
        subCategory: 'womenswear',
        cashbackDisplay: 'Hoàn 8%',
        cashbackRate: 8,
        rating: 4.7,
        reviewCount: '6.4k',
        image:
          'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Zara trendy urban fashion wardrobe',
        redemptionType: 'all',
        channelBadge: 'BST Mới Hàng Tuần',
        channelIcon: 'trending_up',
        dealHighlight: 'Hoàn tiền 8% toàn bộ giỏ hàng',
        dealIcon: 'percent',
        area: 'hn',
        areaText: 'Hà Nội & HCM',
        actionText: 'Xem chi tiết',
        hasCoupon: false,
        instantCashback: false,
        isFiveStar: false,
      },
      {
        id: 'juno',
        name: 'Juno Giày & Túi',
        slug: 'juno',
        category: 'fashion',
        subCategory: 'shoes_bags',
        cashbackDisplay: 'Hoàn 16%',
        cashbackRate: 16,
        rating: 4.7,
        reviewCount: '5.2k',
        image:
          'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Juno high heels shoes and luxury leather handbag',
        redemptionType: 'instore',
        channelBadge: '90+ Cửa Hàng',
        channelIcon: 'shopping_bag',
        dealHighlight: 'Voucher 100k cho hóa đơn từ 650k',
        dealIcon: 'sell',
        area: 'all',
        areaText: 'Toàn quốc',
        actionText: 'Nhận hoàn tiền ngay',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: false,
      },
    ],
  },

  // 5. MỸ PHẨM & LÀM ĐẸP (BEAUTY)
  beauty: {
    slug: 'beauty',
    name: 'Mỹ phẩm & Làm đẹp',
    englishName: 'Beauty, Skincare & Spa',
    badge: '100% Chính Hãng',
    icon: 'spa',
    maxCashback: 'Hoàn tiền lên tới 22%',
    partnerCount: '540+',
    weeklyTransactions: '19.800+',
    description:
      'Chăm sóc làn da rạng ngời với mỹ phẩm chính hãng từ Hasaki, Watsons, Innisfree, Guardian, Laneige. Đảm bảo nguồn gốc xuất xứ, hoàn tiền tức thì vào ví.',
    subCategories: [
      { id: 'all', name: 'Tất cả làm đẹp' },
      { id: 'skincare', name: 'Chăm sóc da mặt (Serum, Kem chống nắng)', icon: 'face', rateBadge: 'Hoàn 18%' },
      { id: 'makeup', name: 'Trang điểm son phấn (Son lì, Cushion)' },
      { id: 'haircare', name: 'Chăm sóc tóc & Da đầu' },
      { id: 'perfume', name: 'Nước hoa chính hãng' },
      { id: 'clinic', name: 'Spa & Liệu trình Clinic Hasaki' },
    ],
    spotlight: {
      tag: 'Beauty Week',
      title: 'Đại Tiệc Skincare & Dược Mỹ Phẩm',
      subtitle: 'Hoàn tiền tới 22% + Quà tặng full-size cao cấp',
      description:
        'Mua sắm tại Hasaki Clinic & Watsons tích lũy điểm kép! Nhận thêm voucher giảm trực tiếp 50k cho mọi đơn hàng chăm sóc da.',
      bannerGradient: 'from-purple-600 via-pink-600 to-rose-500',
      icon: 'auto_awesome',
    },
    vouchers: [
      {
        id: 'v_hasaki_40k',
        code: 'LUVHASAKI40',
        brandName: 'Hasaki Beauty & Clinic',
        brandLogoText: 'HSK',
        discountBadge: 'Giảm 40.000₫',
        title: 'Mỹ phẩm & Spa Clinic',
        description: 'Giảm 40k cho đơn từ 299k tại 150+ chi nhánh hoặc website Hasaki.vn.',
        minSpend: 'Đơn từ 299.000₫',
        badgeColor: 'bg-emerald-600/10 text-emerald-700',
      },
      {
        id: 'v_watsons_60k',
        code: 'LUVWATSONS60',
        brandName: 'Watsons Vietnam',
        brandLogoText: 'WTS',
        discountBadge: 'Giảm 60.000₫',
        title: 'Thành viên Watsons Club',
        description: 'Voucher áp dụng cho các sản phẩm chăm sóc cá nhân và mỹ phẩm Dược Hàn Quốc.',
        minSpend: 'Đơn từ 350.000₫',
        badgeColor: 'bg-teal-600/10 text-teal-700',
      },
      {
        id: 'v_inni_sample',
        code: 'LUVINNISFREE',
        brandName: 'Innisfree Vietnam',
        brandLogoText: 'IFS',
        discountBadge: 'Tặng Set Mini',
        title: 'Trà Xanh Dưỡng Ẩm',
        description: 'Tặng ngay set dưỡng da mini Green Tea Seed Serum khi mua đơn bất kỳ qua Luvio.',
        minSpend: 'Đơn từ 250.000₫',
        badgeColor: 'bg-green-600/10 text-green-700',
      },
    ],
    merchants: [
      {
        id: 'hasaki',
        name: 'Hasaki Beauty & Clinic',
        slug: 'hasaki',
        category: 'beauty',
        subCategory: 'skincare',
        cashbackDisplay: 'Hoàn 15%',
        cashbackRate: 15,
        rating: 4.9,
        reviewCount: '16.8k',
        image:
          'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Hasaki Beauty store skincare serums cosmetics',
        redemptionType: 'all',
        channelBadge: '150+ Chi Nhánh & Giao 2H',
        channelIcon: 'local_shipping',
        dealHighlight: 'Quét Luvio QR tại quầy hoặc mua app',
        dealIcon: 'verified',
        area: 'all',
        areaText: 'Toàn quốc',
        actionText: 'Nhận hoàn tiền ngay',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: true,
      },
      {
        id: 'watsons-vn',
        name: 'Watsons Vietnam',
        slug: 'watsons-vn',
        category: 'beauty',
        subCategory: 'skincare',
        cashbackDisplay: 'Hoàn 14%',
        cashbackRate: 14,
        rating: 4.8,
        reviewCount: '8.4k',
        image:
          'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Watsons beauty and health drugstore shelves',
        redemptionType: 'all',
        channelBadge: 'Watsons Club Member',
        channelIcon: 'badge',
        dealHighlight: 'Voucher 60k cho đơn từ 350k',
        dealIcon: 'local_offer',
        area: 'all',
        areaText: 'Toàn quốc',
        actionText: 'Kích hoạt & Mua ngay',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: false,
      },
      {
        id: 'innisfree-vn',
        name: 'Innisfree Vietnam',
        slug: 'innisfree-vn',
        category: 'beauty',
        subCategory: 'skincare',
        cashbackDisplay: 'Hoàn tới 16%',
        cashbackRate: 16,
        rating: 4.8,
        reviewCount: '7.1k',
        image:
          'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Innisfree green tea natural skincare cosmetics',
        redemptionType: 'delivery',
        channelBadge: 'Jeju Island Natural',
        channelIcon: 'eco',
        dealHighlight: 'Tặng bộ dưỡng da mini cho mọi đơn',
        dealIcon: 'card_giftcard',
        area: 'all',
        areaText: 'Chính hãng',
        actionText: 'Kích hoạt & Mua ngay',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: false,
      },
      {
        id: 'guardian-vn',
        name: 'Guardian Vietnam',
        slug: 'guardian-vn',
        category: 'beauty',
        subCategory: 'haircare',
        cashbackDisplay: 'Hoàn 12%',
        cashbackRate: 12,
        rating: 4.7,
        reviewCount: '6.3k',
        image:
          'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Guardian orange store retail cosmetics and personal care',
        redemptionType: 'instore',
        channelBadge: 'Chuỗi Bán Lẻ Hàng Đầu',
        channelIcon: 'store',
        dealHighlight: 'Đồng giá 1k món thứ 2 + Hoàn 12%',
        dealIcon: 'loyalty',
        area: 'all',
        areaText: 'Toàn quốc',
        actionText: 'Nhận hoàn tiền ngay',
        hasCoupon: false,
        instantCashback: true,
        isFiveStar: false,
      },
    ],
  },

  // 6. VÉ MÁY BAY & DU LỊCH (TRAVEL)
  travel: {
    slug: 'travel',
    name: 'Vé máy bay & Du lịch',
    englishName: 'Travel, Flights & Hotels',
    badge: 'Xê Dịch Tiết Kiệm',
    icon: 'flight_takeoff',
    maxCashback: 'Hoàn tiền lên tới 18%',
    partnerCount: '210+',
    weeklyTransactions: '8.300+',
    description:
      'Săn vé máy bay giá rẻ, đặt phòng khách sạn, resort 5 sao và tour vui chơi từ Traveloka, Agoda, Booking.com, Vietjet Air, Klook với mức hoàn tiền mặt cao nhất thị trường.',
    subCategories: [
      { id: 'all', name: 'Tất cả du lịch' },
      { id: 'flights', name: 'Vé máy bay nội địa & quốc tế', icon: 'flight', rateBadge: 'Hoàn đến 500k' },
      { id: 'hotels', name: 'Khách sạn & Resort (Agoda, Booking)', icon: 'hotel' },
      { id: 'tours', name: 'Vé tham quan & Tour (Klook, Sun World)' },
      { id: 'transport', name: 'Vé xe khách & Tàu hỏa' },
    ],
    spotlight: {
      tag: 'Mùa Du Lịch 2026',
      title: 'Đại Tiệc Săn Vé Máy Bay & Khách Sạn Hè',
      subtitle: 'Hoàn tới 1.200.000₫ cho chuyến đi của bạn',
      description:
        'Đặt phòng Agoda, vé bay Traveloka qua Luvio để được hưởng giá gốc của sàn, tích lũy dặm bay + Nhận thêm hoàn tiền mặt trực tiếp vào tài khoản ngân hàng!',
      bannerGradient: 'from-cyan-600 via-blue-700 to-indigo-900',
      icon: 'beach_access',
    },
    vouchers: [
      {
        id: 'v_traveloka_200k',
        code: 'LUVTVL200',
        brandName: 'Traveloka Vietnam',
        brandLogoText: 'TVL',
        discountBadge: 'Giảm 200.000₫',
        title: 'Vé bay khứ hồi',
        description: 'Giảm 200k cho vé bay nội địa từ các hãng Vietnam Airlines, Vietjet Air, Bamboo Airways.',
        minSpend: 'Đơn từ 2.000.000₫',
        badgeColor: 'bg-blue-600/10 text-blue-700',
      },
      {
        id: 'v_agoda_12pct',
        code: 'LUVAGODA12',
        brandName: 'Agoda Official',
        brandLogoText: 'AGD',
        discountBadge: 'Hoàn 12%',
        title: 'Đặt phòng Resort & Khách sạn',
        description: 'Ưu đãi hoàn tiền 12% không giới hạn cho mọi khách sạn tại Đà Nẵng, Phú Quốc, Nha Trang.',
        minSpend: 'Áp dụng mọi đơn',
        badgeColor: 'bg-emerald-600/10 text-emerald-700',
      },
      {
        id: 'v_klook_50k',
        code: 'LUVKLOOK50',
        brandName: 'Klook Vietnam',
        brandLogoText: 'KLK',
        discountBadge: 'Giảm 50.000₫',
        title: 'Vé vui chơi & Tour',
        description: 'Voucher giảm 50k cho vé Sun World Bà Nà Hills, VinWonders và tour du lịch trong ngày.',
        minSpend: 'Đơn từ 500.000₫',
        badgeColor: 'bg-orange-600/10 text-orange-700',
      },
    ],
    merchants: [
      {
        id: 'traveloka',
        name: 'Traveloka',
        slug: 'traveloka',
        category: 'travel',
        subCategory: 'flights',
        cashbackDisplay: 'Hoàn tới 12%',
        cashbackRate: 12,
        rating: 4.8,
        reviewCount: '14.2k',
        image:
          'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Traveloka flight ticket booking and airplane travel',
        redemptionType: 'delivery',
        channelBadge: 'Vé Bay & Khách Sạn',
        channelIcon: 'flight',
        dealHighlight: 'Giảm ngay 200k cho vé khứ hồi',
        dealIcon: 'airplane_ticket',
        area: 'all',
        areaText: 'Toàn cầu',
        actionText: 'Kích hoạt & Đặt ngay',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: false,
      },
      {
        id: 'agoda',
        name: 'Agoda Vietnam',
        slug: 'agoda',
        category: 'travel',
        subCategory: 'hotels',
        cashbackDisplay: 'Hoàn 10%',
        cashbackRate: 10,
        rating: 4.8,
        reviewCount: '17.9k',
        image:
          'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Agoda luxury resort with pool and tropical view',
        redemptionType: 'delivery',
        channelBadge: 'Đặt Phòng Khách Sạn',
        channelIcon: 'hotel',
        dealHighlight: 'Đồng bộ giá VIP + Hoàn 10% Luvio',
        dealIcon: 'star',
        area: 'all',
        areaText: 'Toàn quốc',
        actionText: 'Kích hoạt & Đặt ngay',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: false,
      },
      {
        id: 'klook-vn',
        name: 'Klook Vietnam',
        slug: 'klook-vn',
        category: 'travel',
        subCategory: 'tours',
        cashbackDisplay: 'Hoàn 15%',
        cashbackRate: 15,
        rating: 4.9,
        reviewCount: '10.3k',
        image:
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Klook sightseeing tours and theme park attraction tickets',
        redemptionType: 'delivery',
        channelBadge: 'Vé Vui Chơi & Tour',
        channelIcon: 'attractions',
        dealHighlight: 'Mã giảm 50k cho vé Sun World, VinWonders',
        dealIcon: 'confirmation_number',
        area: 'all',
        areaText: 'Châu Á',
        actionText: 'Kích hoạt & Đặt ngay',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: true,
      },
    ],
  },

  // 7. SIÊU THỊ & TIÊU DÙNG (SUPERMARKET)
  supermarket: {
    slug: 'supermarket',
    name: 'Siêu thị & Tiêu dùng',
    englishName: 'Supermarket & Groceries',
    badge: 'Tiêu Dùng Hàng Ngày',
    icon: 'shopping_cart',
    maxCashback: 'Hoàn tiền lên tới 12%',
    partnerCount: '780+',
    weeklyTransactions: '32.600+',
    description:
      'Đi siêu thị mỗi tuần nhẹ gánh chi tiêu cùng WinMart, Co.opmart, Bách Hóa Xanh, Kingfoodmart. Tích lũy hoàn tiền trên từng giỏ thực phẩm tươi sống, rau củ và đồ gia dụng.',
    subCategories: [
      { id: 'all', name: 'Tất cả siêu thị' },
      { id: 'fresh', name: 'Thịt tươi & Rau củ MEATDeli', icon: 'nutrition', rateBadge: 'Hoàn 8%' },
      { id: 'fmcg', name: 'Hàng tiêu dùng nhanh (Dầu ăn, Gạo, Sữa)' },
      { id: 'beverage', name: 'Nước giải khát & Bia' },
      { id: 'organic', name: 'Thực phẩm sạch & Organic' },
    ],
    spotlight: {
      tag: 'Đi Chợ Thảnh Thơi',
      title: 'Đại Tiệc Siêu Thị WinMart & Co.opmart',
      subtitle: 'Hoàn tiền 8% - 12% trực tiếp trên hóa đơn',
      description:
        'Quét mã QR thanh toán Luvio tại hơn 3.500 siêu thị và cửa hàng tiện lợi trên toàn quốc. Không cần mang theo tiền mặt, tiền hoàn về ví tức thì!',
      bannerGradient: 'from-emerald-700 via-teal-700 to-cyan-800',
      icon: 'local_grocery_store',
    },
    vouchers: [
      {
        id: 'v_winmart_30k',
        code: 'LUVWIN30K',
        brandName: 'WinMart / WinMart+',
        brandLogoText: 'WIN',
        discountBadge: 'Giảm 30.000₫',
        title: 'Hóa đơn đi chợ WinMart',
        description: 'Giảm 30k cho hóa đơn từ 200k khi thanh toán quét mã Luvio QR tại quầy thu ngân.',
        minSpend: 'Đơn từ 200.000₫',
        badgeColor: 'bg-red-600/10 text-red-700',
      },
      {
        id: 'v_coop_40k',
        code: 'LUVCOOP40K',
        brandName: 'Co.opmart Vietnam',
        brandLogoText: 'COP',
        discountBadge: 'Giảm 40.000₫',
        title: 'Khách hàng thân thiết Co.op',
        description: 'Tích điểm Co.opmart song song cùng % hoàn tiền ví Luvio.',
        minSpend: 'Đơn từ 300.000₫',
        badgeColor: 'bg-blue-600/10 text-blue-700',
      },
    ],
    merchants: [
      {
        id: 'winmart',
        name: 'WinMart & WinMart+',
        slug: 'winmart',
        category: 'supermarket',
        subCategory: 'fresh',
        cashbackDisplay: 'Hoàn 8%',
        cashbackRate: 8,
        rating: 4.8,
        reviewCount: '19.2k',
        image:
          'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'WinMart fresh grocery vegetables and meat shelves',
        redemptionType: 'instore',
        channelBadge: '3.500+ Điểm Bán',
        channelIcon: 'store',
        dealHighlight: 'Hội viên WiN tiết kiệm 20% rau thịt MEATDeli',
        dealIcon: 'verified',
        area: 'all',
        areaText: 'Toàn quốc',
        actionText: 'Nhận hoàn tiền ngay',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: false,
      },
      {
        id: 'coopmart',
        name: 'Co.opmart Vietnam',
        slug: 'coopmart',
        category: 'supermarket',
        subCategory: 'fmcg',
        cashbackDisplay: 'Hoàn 7%',
        cashbackRate: 7,
        rating: 4.7,
        reviewCount: '14.5k',
        image:
          'https://images.unsplash.com/photo-1583258292688-d0213dc5a3a8?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Coopmart grocery supermarket shopping cart goods',
        redemptionType: 'instore',
        channelBadge: 'Siêu Thị Thuần Việt',
        channelIcon: 'favorite',
        dealHighlight: 'Tích lũy điểm thẻ Co.op song song',
        dealIcon: 'loyalty',
        area: 'all',
        areaText: 'Toàn quốc',
        actionText: 'Nhận hoàn tiền ngay',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: false,
      },
      {
        id: 'kingfoodmart',
        name: 'Kingfoodmart',
        slug: 'kingfoodmart',
        category: 'supermarket',
        subCategory: 'fresh',
        cashbackDisplay: 'Hoàn 12%',
        cashbackRate: 12,
        rating: 4.9,
        reviewCount: '4.8k',
        image:
          'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Kingfoodmart premium imported food fruit store',
        redemptionType: 'all',
        channelBadge: 'Thực Phẩm Nhập Khẩu',
        channelIcon: 'restaurant',
        dealHighlight: 'Giảm 30k cho đơn từ 250k thực phẩm tươi',
        dealIcon: 'eco',
        area: 'hcm',
        areaText: 'TP. Hồ Chí Minh',
        actionText: 'Nhận hoàn tiền ngay',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: true,
      },
    ],
  },

  // 8. MẸ & BÉ CAO CẤP (MOM & BABY)
  mom: {
    slug: 'mom',
    name: 'Mẹ & Bé cao cấp',
    englishName: 'Mom & Baby Care',
    badge: 'Yêu Thương & An Toàn',
    icon: 'child_care',
    maxCashback: 'Hoàn tiền lên tới 16%',
    partnerCount: '340+',
    weeklyTransactions: '11.500+',
    description:
      'Đồng hành cùng cha mẹ nuôi dạy con yêu với tã bỉm, sữa bột chính hãng, đồ chơi giáo dục và thời trang sơ sinh từ Con Cưng, KidsPlaza, AVAKids.',
    subCategories: [
      { id: 'all', name: 'Tất cả mẹ & bé' },
      { id: 'milk_diaper', name: 'Sữa bột & Tã bỉm (Merries, Meiji)', icon: 'baby_changing_station', rateBadge: 'Hoàn 12%' },
      { id: 'baby_clothing', name: 'Thời trang sơ sinh hữu cơ' },
      { id: 'toys', name: 'Đồ chơi phát triển trí tuệ' },
      { id: 'maternity', name: 'Chăm sóc mẹ bầu & sau sinh' },
    ],
    spotlight: {
      tag: 'Vì Nụ Cười Của Bé',
      title: 'Lễ Hội Mẹ & Bé Con Cưng, KidsPlaza',
      subtitle: 'Hoàn 12% - 16% + Quà tặng cho bé yêu',
      description:
        'An tâm 100% về chất lượng sản phẩm cho bé với hóa đơn rõ ràng, chính hãng cùng mức hoàn tiền ví Luvio hỗ trợ chi phí nuôi con mỗi tháng.',
      bannerGradient: 'from-rose-500 via-pink-600 to-amber-600',
      icon: 'child_friendly',
    },
    vouchers: [
      {
        id: 'v_concung_50k',
        code: 'LUVCONCUNG50',
        brandName: 'Con Cưng Official',
        brandLogoText: 'CC',
        discountBadge: 'Giảm 50.000₫',
        title: 'Tã bỉm & Sữa bột',
        description: 'Giảm 50k cho đơn từ 400k tã bỉm sữa Meiji, Nan, Merries tại hơn 700 siêu thị Con Cưng.',
        minSpend: 'Đơn từ 400.000₫',
        badgeColor: 'bg-rose-600/10 text-rose-700',
      },
      {
        id: 'v_kids_gift',
        code: 'LUVKIDSPLAZA',
        brandName: 'KidsPlaza Vietnam',
        brandLogoText: 'KP',
        discountBadge: 'Tặng Quà 70K',
        title: 'Mẹ Bầu & Sơ Sinh',
        description: 'Tặng bộ khăn xô hữu cơ cao cấp cho đơn hàng đồ sơ sinh đầu tiên.',
        minSpend: 'Đơn từ 350.000₫',
        badgeColor: 'bg-sky-600/10 text-sky-700',
      },
    ],
    merchants: [
      {
        id: 'con-cung',
        name: 'Con Cưng Official',
        slug: 'con-cung',
        category: 'mom',
        subCategory: 'milk_diaper',
        cashbackDisplay: 'Hoàn 12%',
        cashbackRate: 12,
        rating: 4.9,
        reviewCount: '15.2k',
        image:
          'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'Con Cung baby diapers milk baby care store',
        redemptionType: 'all',
        channelBadge: '700+ Siêu Thị Toàn Quốc',
        channelIcon: 'storefront',
        dealHighlight: 'Hoàn 12% khi quét mã tại quầy hoặc mua app',
        dealIcon: 'verified',
        area: 'all',
        areaText: 'Toàn quốc',
        actionText: 'Nhận hoàn tiền ngay',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: true,
      },
      {
        id: 'kidsplaza',
        name: 'KidsPlaza Vietnam',
        slug: 'kidsplaza',
        category: 'mom',
        subCategory: 'milk_diaper',
        cashbackDisplay: 'Hoàn 14%',
        cashbackRate: 14,
        rating: 4.8,
        reviewCount: '9.6k',
        image:
          'https://images.unsplash.com/photo-1505377059067-e285a7bac49b?auto=format&fit=crop&w=600&q=80',
        dataAlt: 'KidsPlaza mom and baby products clothing accessories',
        redemptionType: 'all',
        channelBadge: 'Hệ Thống Mẹ & Bé',
        channelIcon: 'child_care',
        dealHighlight: 'Voucher 50k tặng mẹ bầu',
        dealIcon: 'card_giftcard',
        area: 'all',
        areaText: 'Toàn quốc',
        actionText: 'Nhận hoàn tiền ngay',
        hasCoupon: true,
        instantCashback: true,
        isFiveStar: false,
      },
    ],
  },
  // 9. NHÀ CỬA & ĐỜI SỐNG
  home: {
    slug: 'home',
    name: 'Nhà cửa & Đời sống',
    englishName: 'Home & Living',
    badge: 'Tiện nghi gia đình',
    icon: 'home',
    maxCashback: 'Hoàn tiền lên tới 18%',
    partnerCount: '620+',
    weeklyTransactions: '9.400+',
    description:
      'Trang hoàng tổ ấm với thiết bị gia dụng thông minh, đồ bếp cao cấp, nội thất hiện đại và nhận hoàn tiền trên từng đơn hàng.',
    subCategories: [
      { id: 'all', name: 'Tất cả' },
      { id: 'kitchen', name: 'Đồ bếp & Gia dụng', icon: 'kitchen', rateBadge: 'Hoàn 15%' },
      { id: 'cleaning', name: 'Robot & Thiết bị dọn dẹp', icon: 'smart_toy', rateBadge: 'Hoàn 12%' },
      { id: 'furniture', name: 'Nội thất & Chăn ga' },
    ],
    spotlight: {
      tag: 'Nhà Đẹp Đón Mùa Mới',
      title: 'Tuần Lễ Gia Dụng & Robot Hút Bụi',
      subtitle: 'Tặng voucher 200k + Hoàn tiền đến 1.2M₫',
      description: 'Sắm robot hút bụi, nồi chiên không dầu và chăn ga gối đệm với mức hoàn tiền kỷ lục.',
      bannerGradient: 'from-sky-700 via-primary to-indigo-700',
      icon: 'home_repair_service',
    },
    vouchers: [
      {
        id: 'v_hm1',
        code: 'LUVROBOROCK200',
        brandName: 'Roborock Official',
        brandLogoText: 'RR',
        discountBadge: 'Giảm 200K',
        title: 'Giảm 200k cho Robot hút bụi',
        description: 'Giảm ngay 200k áp dụng cho dòng Roborock Q Revo & S8 Series khi mua qua Luvio.',
        minSpend: 'Đơn từ 8.000.000₫',
        badgeColor: 'bg-primary/10 text-primary',
      },
    ],
    merchants: [],
  },
  // 10. THỂ THAO & DÃ NGOẠI
  sport: {
    slug: 'sport',
    name: 'Thể thao & Dã ngoại',
    englishName: 'Sports & Outdoors',
    badge: 'Năng động mỗi ngày',
    icon: 'fitness_center',
    maxCashback: 'Hoàn tiền lên tới 15%',
    partnerCount: '450+',
    weeklyTransactions: '7.200+',
    description: 'Trang phục chạy bộ, giày sneaker thể thao, dụng cụ tập gym yoga và đồ dã ngoại cắm trại hoàn tiền thật.',
    subCategories: [
      { id: 'all', name: 'Tất cả' },
      { id: 'running', name: 'Chạy bộ & Giày thể thao', icon: 'directions_run', rateBadge: 'Hoàn 14%' },
      { id: 'gym', name: 'Gym & Fitness', icon: 'fitness_center' },
      { id: 'camping', name: 'Cắm trại & Leo núi' },
    ],
    spotlight: {
      tag: 'Bứt Phá Giới Hạn',
      title: 'Đại Hội Thể Thao & Chạy Bộ Marathon',
      subtitle: 'Hoàn tiền 12% mọi sản phẩm Nike & Adidas',
      description: 'Nâng cấp đôi giày chạy cùng thiết bị thể thao với tiền hoàn cộng ngay vào ví Luvio.',
      bannerGradient: 'from-emerald-700 via-teal-700 to-primary',
      icon: 'sprint',
    },
    vouchers: [],
    merchants: [],
  },
  // 11. SÁCH & KHÓA HỌC
  edu: {
    slug: 'edu',
    name: 'Khóa học & Sách',
    englishName: 'Education & Books',
    badge: 'Phát triển bản thân',
    icon: 'auto_stories',
    maxCashback: 'Hoàn tiền lên tới 25%',
    partnerCount: '320+',
    weeklyTransactions: '12.000+',
    description: 'Sách kinh tế, kỹ năng sống, văn học best-seller cùng các khóa học ngoại ngữ, lập trình hoàn tiền cao nhất thị trường.',
    subCategories: [
      { id: 'all', name: 'Tất cả' },
      { id: 'books', name: 'Sách giấy & Fahasa', icon: 'menu_book', rateBadge: 'Hoàn 20%' },
      { id: 'courses', name: 'Khóa học trực tuyến', icon: 'school', rateBadge: 'Hoàn 25%' },
    ],
    spotlight: {
      tag: 'Mở Khóa Tri Thức',
      title: 'Hội Sách Luvio x Fahasa & Tiki',
      subtitle: 'Hoàn tiền 20% sách bán chạy nhất',
      description: 'Đọc sách không giới hạn với hàng nghìn đầu sách được hoàn tiền cao kỷ lục.',
      bannerGradient: 'from-violet-700 via-purple-700 to-indigo-800',
      icon: 'school',
    },
    vouchers: [],
    merchants: [],
  },
};

// Fallback for slugs like 'edu', 'sport', 'finance', 'home', 'game', 'pet', 'auto', 'all'
function getResolvedCategoryConfig(slugKey: string): CategoryConfig {
  const normalizedKey = slugKey?.toLowerCase()?.trim() || 'food';
  if (CATEGORY_CONFIG_DATABASE[normalizedKey]) {
    return CATEGORY_CONFIG_DATABASE[normalizedKey];
  }

  // Alias maps
  if (normalizedKey === 'am-thuc' || normalizedKey === 'food' || normalizedKey === 'ẩm thực') {
    return CATEGORY_CONFIG_DATABASE.food;
  }
  if (normalizedKey === 'mua-sam' || normalizedKey === 'san-tmdt' || normalizedKey === 'ecom' || normalizedKey === 'mua sắm online') {
    return CATEGORY_CONFIG_DATABASE.ecom;
  }
  if (normalizedKey === 'cong-nghe' || normalizedKey === 'tech' || normalizedKey === 'dien-may' || normalizedKey === 'điện máy & gadget') {
    return CATEGORY_CONFIG_DATABASE.tech;
  }
  if (normalizedKey === 'thoi-trang' || normalizedKey === 'fashion' || normalizedKey === 'thời trang & phụ kiện') {
    return CATEGORY_CONFIG_DATABASE.fashion;
  }
  if (normalizedKey === 'my-pham' || normalizedKey === 'beauty' || normalizedKey === 'mỹ phẩm & làm đẹp') {
    return CATEGORY_CONFIG_DATABASE.beauty;
  }
  if (normalizedKey === 'du-lich' || normalizedKey === 'travel' || normalizedKey === 'vé bay & khách sạn') {
    return CATEGORY_CONFIG_DATABASE.travel;
  }
  if (normalizedKey === 'sieu-thi' || normalizedKey === 'supermarket' || normalizedKey === 'siêu thị & tạp hóa') {
    return CATEGORY_CONFIG_DATABASE.supermarket;
  }
  if (normalizedKey === 'me-be' || normalizedKey === 'mom' || normalizedKey === 'mẹ & bé cao cấp') {
    return CATEGORY_CONFIG_DATABASE.mom;
  }
  if (normalizedKey === 'nha-cua' || normalizedKey === 'home' || normalizedKey === 'nhà cửa & đời sống') {
    return CATEGORY_CONFIG_DATABASE.home;
  }
  if (normalizedKey === 'the-thao' || normalizedKey === 'sport' || normalizedKey === 'thể thao & dã ngoại') {
    return CATEGORY_CONFIG_DATABASE.sport;
  }
  if (normalizedKey === 'khoa-hoc' || normalizedKey === 'sach' || normalizedKey === 'edu' || normalizedKey === 'education' || normalizedKey === 'khóa học & sách') {
    return CATEGORY_CONFIG_DATABASE.edu;
  }

  // If 'all', create a composite view combining all categories!
  if (normalizedKey === 'all') {
    const allMerchants: PartnerCardData[] = Object.values(CATEGORY_CONFIG_DATABASE).flatMap((c) => c.merchants);
    const allVouchers: CategoryVoucher[] = Object.values(CATEGORY_CONFIG_DATABASE).flatMap((c) => c.vouchers).slice(0, 6);
    return {
      slug: 'all',
      name: 'Tất Cả Danh Mục Mua Sắm',
      englishName: 'All Shopping Categories',
      badge: 'Mạng Lưới 16+ Ngành Hàng',
      icon: 'apps',
      maxCashback: 'Hoàn tiền lên tới 25%',
      partnerCount: '50.000+',
      weeklyTransactions: '150.000+',
      description:
        'Toàn bộ mạng lưới thương hiệu, sàn thương mại điện tử, chuỗi ẩm thực và cửa hàng bán lẻ có liên kết hoàn tiền chính thức cùng Luvio.',
      subCategories: [
        { id: 'all', name: 'Tất cả đối tác' },
        { id: 'ecom', name: 'Sàn TMĐT' },
        { id: 'food', name: 'Ẩm thực & Nhà hàng' },
        { id: 'tech', name: 'Điện thoại & Công nghệ' },
        { id: 'fashion', name: 'Thời trang' },
        { id: 'beauty', name: 'Mỹ phẩm & Làm đẹp' },
        { id: 'travel', name: 'Du lịch & Khách sạn' },
      ],
      spotlight: {
        tag: 'Đại Tiệc Mua Sắm Luvio',
        title: 'Mạng Lưới Hoàn Tiền Đa Ngành Toàn Quốc',
        subtitle: 'Hơn 50.000 điểm chấp nhận thanh toán & tích lũy',
        description:
          'Mua sắm bất kỳ đâu, tích lũy tiền mặt về Ví Luvio và rút tiền miễn phí về tài khoản ngân hàng 24/7.',
        bannerGradient: 'from-primary via-indigo-700 to-secondary',
        icon: 'stars',
      },
      vouchers: allVouchers,
      merchants: allMerchants,
    };
  }

  // Default to food
  return CATEGORY_CONFIG_DATABASE.food;
}

export const CategoryDetailMFE: React.FC<CategoryDetailMFEProps> = ({
  merchants = [],
  offers = [],
  initialCategory = 'food',
  onNavigateHome,
  onOpenBrandDetail,
  onOpenPartner,
}) => {
  const params = useParams<{ slug?: string }>();
  const navigate = useNavigate();

  // Route slug from react-router-dom /category/:slug or /danh-muc/:slug takes top priority
  const activeSlug = params.slug || initialCategory || 'food';

  // Current active category key
  const [currentCategorySlug, setCurrentCategorySlug] = useState<string>(activeSlug);

  // Synchronize when route slug changes
  useEffect(() => {
    if (params.slug) {
      setCurrentCategorySlug(params.slug);
      setActiveSubCat('all');
      setCurrentPage(1);
    }
  }, [params.slug]);

  // Listen to open category detail events
  useEffect(() => {
    const unsub = eventBus.subscribe(MFE_EVENTS.OPEN_CATEGORY_DETAIL, (payload: any) => {
      const slug = typeof payload === 'string' ? payload : payload?.slug || 'food';
      setCurrentCategorySlug(slug);
      setActiveSubCat('all');
      setCurrentPage(1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    return () => unsub();
  }, []);

  // Update if prop changes
  useEffect(() => {
    if (initialCategory && !params.slug) {
      setCurrentCategorySlug(initialCategory);
      setActiveSubCat('all');
    }
  }, [initialCategory, params.slug]);

  // Current category config data
  const currentConfig = useMemo(() => {
    return getResolvedCategoryConfig(currentCategorySlug);
  }, [currentCategorySlug]);

  // Sub-category filter pill
  const [activeSubCat, setActiveSubCat] = useState<string>('all');

  // Smart filter panel states
  const [selectedArea, setSelectedArea] = useState<string>('all');
  const [selectedChannel, setSelectedChannel] = useState<string>('all');
  const [selectedCashbackLevel, setSelectedCashbackLevel] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('popular');

  // Checkbox filters
  const [filterCouponOnly, setFilterCouponOnly] = useState<boolean>(false);
  const [filterInstantOnly, setFilterInstantOnly] = useState<boolean>(false);
  const [filterFiveStarOnly, setFilterFiveStarOnly] = useState<boolean>(false);

  // Bookmarked merchant IDs
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Countdown timer ticker for Spotlight
  const [countdownSeconds, setCountdownSeconds] = useState<number>(3 * 86400 + 14 * 3600 + 22 * 60 + 8);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (totalSec: number) => {
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${pad(days)} ngày ${pad(hours)}:${pad(mins)}:${pad(secs)}`;
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const toggleBookmark = (id: string, name: string) => {
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        showToast(`Đã bỏ lưu ${name}`);
      } else {
        next.add(id);
        showToast(`Đã lưu ${name} vào danh sách quan tâm!`);
      }
      return next;
    });
  };

  const handleCopyCode = (code: string, label: string) => {
    navigator.clipboard?.writeText(code);
    showToast(`Đã sao chép mã ${code} (${label})!`);
  };

  const handleMerchantAction = (merchantItem: PartnerCardData) => {
    if (merchantItem.actionText.includes('chi tiết') || merchantItem.actionText === 'Xem chi tiết') {
      if (onOpenBrandDetail) {
        onOpenBrandDetail(merchantItem.slug);
      } else {
        eventBus.emit(MFE_EVENTS.OPEN_BRAND_DETAIL, { slug: merchantItem.slug });
      }
    } else {
      // Find matched merchant or construct tracking payload
      const matched = merchants.find((m) => m.slug === merchantItem.slug) || {
        _id: `m_${merchantItem.id}`,
        name: merchantItem.name,
        slug: merchantItem.slug,
        logo: merchantItem.image,
        displayCashback: merchantItem.cashbackDisplay,
        maxCashbackRate: merchantItem.cashbackRate,
        category: currentConfig.name,
      };
      eventBus.emit(MFE_EVENTS.OPEN_TRACKING, matched);
    }
  };

  // Filtered and Sorted merchant list
  const filteredMerchants = useMemo(() => {
    return currentConfig.merchants
      .filter((m) => {
        // Sub category
        if (activeSubCat !== 'all' && m.subCategory !== activeSubCat) {
          return false;
        }
        // Area
        if (selectedArea !== 'all' && m.area !== selectedArea && m.area !== 'all') {
          return false;
        }
        // Channel
        if (selectedChannel !== 'all' && m.redemptionType !== selectedChannel) {
          return false;
        }
        // Cashback level
        if (selectedCashbackLevel === 'high' && m.cashbackRate < 15) return false;
        if (selectedCashbackLevel === 'mid' && (m.cashbackRate < 10 || m.cashbackRate > 15)) return false;
        if (selectedCashbackLevel === 'low' && (m.cashbackRate < 5 || m.cashbackRate >= 10)) return false;

        // Checkbox toggles
        if (filterCouponOnly && !m.hasCoupon) return false;
        if (filterInstantOnly && !m.instantCashback) return false;
        if (filterFiveStarOnly && !m.isFiveStar && m.rating < 4.9) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'cashback_desc') return b.cashbackRate - a.cashbackRate;
        if (sortBy === 'rating_desc') return b.rating - a.rating;
        if (sortBy === 'near_me') return a.name.localeCompare(b.name);
        return b.rating * b.cashbackRate - a.rating * a.cashbackRate; // Popular default
      });
  }, [
    currentConfig,
    activeSubCat,
    selectedArea,
    selectedChannel,
    selectedCashbackLevel,
    filterCouponOnly,
    filterInstantOnly,
    filterFiveStarOnly,
    sortBy,
  ]);

  // View mode tab: 'products' (default), 'merchants', 'vouchers'
  const [activeViewMode, setActiveViewMode] = useState<'products' | 'merchants' | 'vouchers'>('products');
  const [productSearch, setProductSearch] = useState<string>('');
  const [productPriceFilter, setProductPriceFilter] = useState<string>('all');
  const [productSortBy, setProductSortBy] = useState<string>('featured');
  const [bookmarkedProductIds, setBookmarkedProductIds] = useState<Set<string>>(new Set());

  const formatVND = (num: number) => new Intl.NumberFormat('vi-VN').format(num) + '₫';

  const categoryProducts = useMemo(() => {
    return getProductsByCategory(currentCategorySlug);
  }, [currentCategorySlug]);

  const filteredProducts = useMemo(() => {
    return categoryProducts
      .filter((p) => {
        // Sub category filter
        if (activeSubCat !== 'all' && p.subCategory !== activeSubCat) {
          return false;
        }
        // Price filter
        if (productPriceFilter === 'under_100k' && p.salePrice >= 100000) return false;
        if (productPriceFilter === '100k_500k' && (p.salePrice < 100000 || p.salePrice > 500000)) return false;
        if (productPriceFilter === '500k_2m' && (p.salePrice < 500000 || p.salePrice > 2000000)) return false;
        if (productPriceFilter === 'over_2m' && p.salePrice <= 2000000) return false;

        // Search query
        if (productSearch.trim()) {
          const q = productSearch.toLowerCase().trim();
          const matchName = p.name.toLowerCase().includes(q);
          const matchBrand = p.brandName.toLowerCase().includes(q);
          const matchDesc = p.description.toLowerCase().includes(q);
          const matchTag = p.tags.some((t) => t.toLowerCase().includes(q));
          if (!matchName && !matchBrand && !matchDesc && !matchTag) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (productSortBy === 'price_asc') return a.salePrice - b.salePrice;
        if (productSortBy === 'price_desc') return b.salePrice - a.salePrice;
        if (productSortBy === 'cashback_desc') return b.cashbackRate - a.cashbackRate;
        if (productSortBy === 'rating_desc') return b.rating - a.rating;
        return b.rating * b.cashbackRate - a.rating * a.cashbackRate;
      });
  }, [categoryProducts, activeSubCat, productPriceFilter, productSearch, productSortBy]);

  const toggleProductBookmark = (id: string, name: string) => {
    setBookmarkedProductIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        showToast(`Đã bỏ lưu ${name}`);
      } else {
        next.add(id);
        showToast(`Đã lưu "${name}" vào danh sách yêu thích!`);
      }
      return next;
    });
  };


  // Main category tabs for quick switching right on this page
  const categoryTabList = [
    { key: 'food', label: '🍔 Ẩm thực & Nhà hàng' },
    { key: 'ecom', label: '🛒 Sàn TMĐT' },
    { key: 'tech', label: '📱 Điện thoại & Công nghệ' },
    { key: 'fashion', label: '👗 Thời trang & Phụ kiện' },
    { key: 'beauty', label: '💄 Mỹ phẩm & Làm đẹp' },
    { key: 'travel', label: '✈️ Du lịch & Vé bay' },
    { key: 'supermarket', label: '🥦 Siêu thị & Tiêu dùng' },
    { key: 'mom', label: '🍼 Mẹ & Bé cao cấp' },
    { key: 'home', label: '🏡 Nhà cửa & Đời sống' },
    { key: 'sport', label: '🏃 Thể thao & Dã ngoại' },
    { key: 'edu', label: '📚 Khóa học & Sách' },
  ];

  return (
    <div className="w-full bg-background min-h-screen text-on-surface">
      {/* Toast Notification Popup */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom duration-200">
          <span className="material-symbols-outlined text-emerald-400 text-[20px]">check_circle</span>
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* =========================================================================
          1. BREADCRUMB & CATEGORY HERO HEADER
      ========================================================================= */}
      <section className="w-full bg-surface-container-low/70 py-space-lg relative overflow-hidden">
        {/* Atmospheric Ambient Glows */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-secondary/5 rounded-full blur-2xl pointer-events-none"></div>

        <div className="max-w-[1280px] mx-auto px-gutter relative z-10 flex flex-col gap-space-lg">
          {/* Breadcrumb & Home Return */}
          <div className="flex items-center justify-between gap-4">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-space-xs text-on-surface-variant font-label-md text-label-md"
            >
              <Link
                to="/"
                className="hover:text-primary transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">home</span> Trang chủ
              </Link>
              <span className="material-symbols-outlined text-[14px] text-outline">chevron_right</span>
              <span className="text-slate-600">Ngành hàng</span>
              <span className="material-symbols-outlined text-[14px] text-outline">chevron_right</span>
              <span className="text-primary font-bold">{currentConfig.name}</span>
            </nav>

            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-primary bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-xs cursor-pointer transition-all hover:shadow-sm"
            >
              <span className="material-symbols-outlined text-[15px]">arrow_back</span>
              <span>Quay lại trang chủ</span>
            </Link>
          </div>

          {/* QUICK CATEGORY SWITCHER BAR */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none pt-1">
            {categoryTabList.map((catTab) => {
              const isCurrent = currentCategorySlug === catTab.key;
              return (
                <button
                  key={catTab.key}
                  onClick={() => {
                    setCurrentCategorySlug(catTab.key);
                    setActiveSubCat('all');
                    setCurrentPage(1);
                    navigate(`/category/${catTab.key}`);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${
                    isCurrent
                      ? 'bg-primary text-white border-primary shadow-sm shadow-primary/20 scale-102'
                      : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {catTab.label}
                </button>
              );
            })}
          </div>

          {/* Category Hero Title & Visual Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-center">
            <div className="lg:col-span-8 flex flex-col gap-space-sm">
              <div className="flex flex-wrap items-center gap-space-sm">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-surface-container rounded-full text-primary font-label-sm text-label-sm uppercase tracking-wider font-bold">
                  <span className="material-symbols-outlined text-[16px]">{currentConfig.icon}</span>
                  {currentConfig.badge}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-secondary-container text-on-secondary-container rounded-full font-label-sm text-label-sm shadow-sm font-bold">
                  <span className="material-symbols-outlined text-[16px]">bolt</span>
                  {currentConfig.maxCashback}
                </span>
              </div>

              <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight flex items-center gap-space-sm font-extrabold text-2xl sm:text-3xl">
                {currentConfig.name}
                <span className="font-headline-sm text-headline-sm text-on-surface-variant font-normal hidden sm:inline text-base sm:text-lg">
                  ({currentConfig.englishName})
                </span>
              </h1>

              <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl text-slate-600">
                {currentConfig.description}
              </p>

              {/* Key Metrics / Micro Visual Counter */}
              <div className="grid grid-cols-3 gap-space-md pt-space-xs max-w-xl">
                <div className="bg-surface-container-lowest p-3.5 rounded-xl shadow-sm flex flex-col border border-slate-100">
                  <span className="font-headline-sm text-headline-sm text-primary font-bold text-xl sm:text-2xl">
                    {currentConfig.partnerCount}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant text-xs">Cửa hàng đối tác</span>
                </div>
                <div className="bg-surface-container-lowest p-3.5 rounded-xl shadow-sm flex flex-col border border-slate-100">
                  <span className="font-headline-sm text-headline-sm text-secondary font-bold text-xl sm:text-2xl">
                    {currentConfig.weeklyTransactions}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant text-xs">Giao dịch / tuần</span>
                </div>
                <div className="bg-surface-container-lowest p-3.5 rounded-xl shadow-sm flex flex-col border border-slate-100">
                  <span className="font-headline-sm text-headline-sm text-tertiary font-bold text-xl sm:text-2xl">
                    Tức thì
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant text-xs">Ghi nhận hoa hồng</span>
                </div>
              </div>
            </div>

            {/* Metric Accent Illustration / Interactive Badge Tile */}
            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-xs p-5 bg-gradient-to-br from-surface-container-lowest to-surface-container rounded-2xl shadow-md overflow-hidden border border-slate-100">
                <div className="flex items-center justify-between pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[18px]">verified</span>
                    </span>
                    <span className="font-label-md text-label-md text-on-surface font-bold">Đảm bảo Luvio</span>
                  </div>
                  <span className="text-tertiary font-label-sm text-label-sm font-bold bg-tertiary-container/10 px-2 py-0.5 rounded">
                    Tự động 100%
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant mb-4 leading-relaxed text-xs">
                  Không cần giữ hóa đơn giấy. Thanh toán bằng ví Luvio Pay, quét mã QR tại quầy hoặc mở app đối tác để
                  nhận hoàn tiền tự động trong 1 - 24 giờ.
                </p>
                <div className="flex items-center gap-2 pt-2 text-primary font-label-md text-label-md font-semibold text-xs">
                  <span className="material-symbols-outlined text-[18px]">payments</span>
                  <span>Rút tiền về tài khoản ngân hàng 24/7 (0đ phí)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sub-category Filter Pills */}
          <div className="flex items-center gap-space-xs overflow-x-auto pb-1 pt-space-xs scrollbar-none">
            {currentConfig.subCategories.map((sub) => {
              const isSelected = activeSubCat === sub.id;
              return (
                <button
                  key={sub.id}
                  onClick={() => setActiveSubCat(sub.id)}
                  className={`px-4 py-2 rounded-full font-label-md text-xs sm:text-sm whitespace-nowrap transition-colors shadow-sm shrink-0 flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'bg-primary text-white font-bold'
                      : 'bg-surface-container-lowest hover:bg-surface-container text-on-surface'
                  }`}
                >
                  {sub.icon && <span className="material-symbols-outlined text-[16px]">{sub.icon}</span>}
                  <span>{sub.name}</span>
                  {sub.rateBadge && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-secondary/10 text-secondary'
                      }`}
                    >
                      {sub.rateBadge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. SPECIAL MEGA SPOTLIGHT OFFER BANNER
      ========================================================================= */}
      <section className="w-full max-w-[1280px] mx-auto px-gutter mt-space-lg">
        <div
          className={`relative w-full rounded-2xl overflow-hidden bg-gradient-to-r ${currentConfig.spotlight.bannerGradient} p-space-md sm:p-space-lg text-on-primary shadow-xl`}
        >
          {/* Decorative Background Grid Accent */}
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-space-md">
            <div className="flex items-start gap-space-md max-w-3xl">
              <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/20">
                <span className="material-symbols-outlined text-[32px] text-white">
                  {currentConfig.spotlight.icon}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white font-label-sm text-label-sm uppercase tracking-wide font-extrabold shadow-xs">
                    {currentConfig.spotlight.tag}
                  </span>
                  <span className="font-label-sm text-label-sm text-white/90 flex items-center gap-1 font-semibold text-xs">
                    <span className="material-symbols-outlined text-[16px]">schedule</span>
                    Kết thúc trong {formatCountdown(countdownSeconds)}
                  </span>
                </div>
                <h2 className="font-headline-md text-headline-md font-extrabold text-white text-xl sm:text-2xl">
                  {currentConfig.spotlight.title}
                </h2>
                <p className="font-body-md text-body-md text-white/90 text-sm">{currentConfig.spotlight.description}</p>
              </div>
            </div>

            <div className="flex items-center gap-space-sm shrink-0 w-full sm:w-auto">
              <button
                onClick={() => {
                  setSelectedCashbackLevel('high');
                  showToast('Đang hiển thị các ưu đãi hoàn tiền cao nhất!');
                  const el = document.getElementById('category-merchants-grid');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white text-slate-900 font-label-lg text-label-lg font-bold shadow-md hover:bg-slate-50 transition-transform hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Xem deal độc quyền</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          3. MAIN LISTING SECTION WITH TABS: SẢN PHẨM / ĐỐI TÁC / VOUCHERS
      ========================================================================= */}
      <section className="w-full max-w-[1280px] mx-auto px-gutter py-space-xl flex flex-col gap-space-lg">
        {/* VIEW MODE TABS: SẢN PHẨM / ĐỐI TÁC / VOUCHERS */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-100 rounded-2xl">
            <button
              type="button"
              onClick={() => setActiveViewMode('products')}
              className={`px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer ${
                activeViewMode === 'products'
                  ? 'bg-white text-primary shadow-sm font-extrabold scale-102'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
              <span>Sản phẩm trong danh mục ({filteredProducts.length})</span>
              <span className="px-2 py-0.5 rounded-full bg-secondary/10 text-secondary text-[10px] font-black uppercase">
                Hot
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveViewMode('merchants')}
              className={`px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer ${
                activeViewMode === 'merchants'
                  ? 'bg-white text-primary shadow-sm font-extrabold scale-102'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">storefront</span>
              <span>Cửa hàng & Đối tác ({filteredMerchants.length})</span>
            </button>

            {currentConfig.vouchers && currentConfig.vouchers.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveViewMode('vouchers')}
                className={`px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer ${
                  activeViewMode === 'vouchers'
                    ? 'bg-white text-primary shadow-sm font-extrabold scale-102'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">confirmation_number</span>
                <span>Voucher & Mã giảm ({currentConfig.vouchers.length})</span>
              </button>
            )}
          </div>

          <div className="text-xs text-slate-500 font-medium">
            {activeViewMode === 'products' ? (
              <span>Hiển thị <strong>{filteredProducts.length}</strong> sản phẩm ưu đãi</span>
            ) : (
              <span>Hiển thị <strong>{filteredMerchants.length}</strong> thương hiệu đối tác</span>
            )}
          </div>
        </div>

        {/* -------------------------------------------------------------------------
            TAB 1: PRODUCTS IN THIS CATEGORY (SẢN PHẨM TRONG DANH MỤC)
        ------------------------------------------------------------------------- */}
        {activeViewMode === 'products' && (
          <div className="flex flex-col gap-space-lg">
            {/* Product Filter Header Panel */}
            <div className="bg-surface-container-lowest p-space-md rounded-2xl shadow-sm flex flex-col gap-space-md border border-slate-100">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-space-sm items-center">
                {/* Search in category */}
                <div className="md:col-span-5 flex flex-col gap-1.5">
                  <label className="font-label-sm text-on-surface-variant flex items-center gap-1 font-semibold text-xs">
                    <span className="material-symbols-outlined text-[14px]">search</span> Tìm sản phẩm trong {currentConfig.name}
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="Tìm theo tên sản phẩm, thương hiệu, món ăn..."
                      className="w-full bg-surface-container-low text-on-surface rounded-xl pl-9 pr-8 py-2.5 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 border border-transparent hover:border-slate-300"
                    />
                    <span className="material-symbols-outlined text-outline absolute left-3 top-2.5 pointer-events-none text-[18px]">
                      search
                    </span>
                    {productSearch && (
                      <button
                        onClick={() => setProductSearch('')}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>

                {/* Price range filter */}
                <div className="md:col-span-4 flex flex-col gap-1.5">
                  <label className="font-label-sm text-on-surface-variant flex items-center gap-1 font-semibold text-xs">
                    <span className="material-symbols-outlined text-[14px]">payments</span> Mức giá
                  </label>
                  <div className="relative">
                    <select
                      value={productPriceFilter}
                      onChange={(e) => setProductPriceFilter(e.target.value)}
                      className="w-full bg-surface-container-low text-on-surface rounded-xl px-3.5 py-2.5 text-xs sm:text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer border border-transparent hover:border-slate-300"
                    >
                      <option value="all">Tất cả mức giá</option>
                      <option value="under_100k">Dưới 100.000₫</option>
                      <option value="100k_500k">Từ 100.000₫ - 500.000₫</option>
                      <option value="500k_2m">Từ 500.000₫ - 2.000.000₫</option>
                      <option value="over_2m">Trên 2.000.000₫</option>
                    </select>
                    <span className="material-symbols-outlined text-outline absolute right-3 top-2.5 pointer-events-none text-[20px]">
                      expand_more
                    </span>
                  </div>
                </div>

                {/* Sort By */}
                <div className="md:col-span-3 flex flex-col gap-1.5">
                  <label className="font-label-sm text-on-surface-variant flex items-center gap-1 font-semibold text-xs">
                    <span className="material-symbols-outlined text-[14px]">sort</span> Sắp xếp theo
                  </label>
                  <div className="relative">
                    <select
                      value={productSortBy}
                      onChange={(e) => setProductSortBy(e.target.value)}
                      className="w-full bg-surface-container-low text-on-surface rounded-xl px-3.5 py-2.5 text-xs sm:text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer border border-transparent hover:border-slate-300"
                    >
                      <option value="featured">Ưu đãi nổi bật nhất</option>
                      <option value="cashback_desc">% Hoàn tiền cao nhất</option>
                      <option value="price_asc">Giá: Thấp đến Cao</option>
                      <option value="price_desc">Giá: Cao đến Thấp</option>
                      <option value="rating_desc">Đánh giá cao nhất (4.8+)</option>
                    </select>
                    <span className="material-symbols-outlined text-outline absolute right-3 top-2.5 pointer-events-none text-[20px]">
                      expand_more
                    </span>
                  </div>
                </div>
              </div>

              {/* Sub-category Quick Filter Pills */}
              {currentConfig.subCategories && currentConfig.subCategories.length > 1 && (
                <div className="pt-2 border-t border-slate-100 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                  <span className="text-xs font-bold text-slate-500 whitespace-nowrap">Nhóm hàng:</span>
                  {currentConfig.subCategories.map((sub) => {
                    const isSubActive = activeSubCat === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => setActiveSubCat(sub.id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                          isSubActive
                            ? 'bg-primary text-white border-primary shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        {sub.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* PRODUCT CARDS GRID */}
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                {filteredProducts.map((prod) => {
                  const isBookmarked = bookmarkedProductIds.has(prod.id);
                  const discountPercent =
                    prod.originalPrice > prod.salePrice
                      ? Math.round(((prod.originalPrice - prod.salePrice) / prod.originalPrice) * 100)
                      : 0;

                  return (
                    <div
                      key={prod.id}
                      onClick={() => navigate(`/product/${prod.id}`)}
                      className="bg-white rounded-2xl p-3.5 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group border border-slate-100 relative cursor-pointer"
                    >
                      <div>
                        {/* Product Image & Badges */}
                        <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-slate-50 mb-3">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                            onError={handleImageError}
                          />
                          {/* Cashback Badge */}
                          <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1">
                            <span className="px-2.5 py-0.5 rounded-full bg-secondary text-white text-[11px] font-black shadow-md flex items-center gap-1">
                              <span className="material-symbols-outlined text-[13px]">bolt</span>
                              Hoàn {prod.cashbackRate}%
                            </span>
                            {discountPercent > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold shadow-xs">
                                -{discountPercent}%
                              </span>
                            )}
                          </div>

                          {/* Heart bookmark */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleProductBookmark(prod.id, prod.name);
                            }}
                            className={`absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full backdrop-blur-md flex items-center justify-center transition-all cursor-pointer shadow-xs ${
                              isBookmarked
                                ? 'bg-rose-500 text-white'
                                : 'bg-white/80 hover:bg-white text-slate-700 hover:text-rose-500'
                            }`}
                          >
                            <span
                              className="material-symbols-outlined text-[16px]"
                              style={{ fontVariationSettings: isBookmarked ? "'FILL' 1" : "'FILL' 0" }}
                            >
                              favorite
                            </span>
                          </button>

                          {/* Bottom Tag Bar */}
                          <div className="absolute bottom-2 left-2 right-2 z-10 flex items-center justify-between text-[10px] font-bold">
                            <span className="bg-black/55 backdrop-blur-xs text-white px-2 py-0.5 rounded-full flex items-center gap-1">
                              <span className="material-symbols-outlined text-[12px] text-amber-400">star</span>
                              {prod.rating}
                            </span>
                            <span className="bg-black/55 backdrop-blur-xs text-white px-2 py-0.5 rounded-full">
                              {prod.soldCount}
                            </span>
                          </div>
                        </div>

                        {/* Brand / Restaurant Link & Channel */}
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/brand/${prod.brandSlug}`);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="text-[11px] font-extrabold text-primary hover:text-blue-700 hover:underline truncate flex items-center gap-1 cursor-pointer text-left"
                            title={`Xem thông tin nhà hàng & nhãn hàng ${prod.brandName}`}
                          >
                            <span className="material-symbols-outlined text-[13px] text-primary shrink-0">storefront</span>
                            <span className="truncate">{prod.brandName}</span>
                          </button>
                          <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded flex items-center gap-0.5 shrink-0">
                            <span className="material-symbols-outlined text-[11px]">{prod.channelIcon}</span>
                            <span>{prod.channelBadge}</span>
                          </span>
                        </div>

                        {/* Product Title */}
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-primary transition-colors line-clamp-2 leading-snug mb-2">
                          {prod.name}
                        </h4>

                        {/* Pricing section */}
                        <div className="mb-2.5">
                          <div className="flex items-baseline gap-2">
                            <span className="text-base font-black text-slate-900">
                              {formatVND(prod.salePrice)}
                            </span>
                            {prod.originalPrice > prod.salePrice && (
                              <span className="text-xs text-slate-400 line-through">
                                {formatVND(prod.originalPrice)}
                              </span>
                            )}
                          </div>

                          {/* Luvio Cashback Benefit Box */}
                          <div className="mt-1.5 p-2 rounded-xl bg-emerald-50 border border-emerald-200/60 flex items-center justify-between text-[11px]">
                            <span className="text-emerald-700 font-bold flex items-center gap-1">
                              <span className="material-symbols-outlined text-[13px]">account_balance_wallet</span>
                              Hoàn {formatVND(prod.cashbackAmount)}
                            </span>
                            <span className="text-slate-600 font-semibold">
                              Chỉ còn:{' '}
                              <strong className="text-emerald-800 font-black">
                                {formatVND(prod.effectivePrice)}
                              </strong>
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Card Action Buttons */}
                      <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/product/${prod.id}`);
                          }}
                          className="flex-1 py-2 rounded-xl border border-slate-200 hover:bg-blue-50 hover:border-primary/40 text-slate-700 hover:text-primary text-xs font-bold transition-all text-center cursor-pointer flex items-center justify-center gap-1"
                        >
                          <span className="material-symbols-outlined text-[14px] text-amber-500">star</span>
                          <span>Chi tiết</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/product/${prod.id}`);
                          }}
                          className="flex-1 py-2 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold shadow-2xs hover:shadow-sm transition-all flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[14px]">shopping_cart_checkout</span>
                          <span>Đặt Mua Ngay</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-surface-container-lowest rounded-3xl p-12 text-center border border-slate-100 flex flex-col items-center justify-center gap-3">
                <span className="material-symbols-outlined text-[48px] text-outline">search_off</span>
                <h4 className="font-headline-sm text-on-surface font-bold text-lg">Không tìm thấy sản phẩm phù hợp</h4>
                <p className="text-on-surface-variant font-body-sm text-sm max-w-md">
                  Hãy thử tìm kiếm với từ khóa khác hoặc nới lỏng bộ lọc mức giá để xem thêm sản phẩm.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setProductSearch('');
                    setProductPriceFilter('all');
                    setProductSortBy('featured');
                    setActiveSubCat('all');
                  }}
                  className="mt-4 px-4 py-2 bg-primary text-white text-xs font-bold rounded-xl hover:bg-primary-container cursor-pointer"
                >
                  Xem tất cả sản phẩm
                </button>
              </div>
            )}
          </div>
        )}

        {/* -------------------------------------------------------------------------
            TAB 2: PARTNER STORES & MERCHANTS (CỬA HÀNG & THƯƠNG HIỆU ĐỐI TÁC)
        ------------------------------------------------------------------------- */}
        {activeViewMode === 'merchants' && (
          <div className="flex flex-col gap-space-lg">
            {/* Filter Control Header Panel */}
            <div className="bg-surface-container-lowest p-space-md rounded-2xl shadow-sm flex flex-col gap-space-md border border-slate-100">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-sm">
                {/* Area Selector */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1 font-semibold text-xs">
                    <span className="material-symbols-outlined text-[14px]">location_on</span> Khu vực / Tỉnh thành
                  </label>
                  <div className="relative">
                    <select
                      value={selectedArea}
                      onChange={(e) => setSelectedArea(e.target.value)}
                      className="w-full bg-surface-container-low text-on-surface rounded-xl px-3.5 py-2.5 font-label-md text-xs sm:text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer border border-transparent hover:border-slate-300"
                    >
                      <option value="all">Toàn quốc (Hồ Chí Minh, HN, ĐN...)</option>
                      <option value="hcm">TP. Hồ Chí Minh (Q.1, Q.3, Bình Thạnh...)</option>
                      <option value="hn">Hà Nội (Hoàn Kiếm, Cầu Giấy...)</option>
                      <option value="dn">Đà Nẵng &amp; Miền Trung</option>
                    </select>
                    <span className="material-symbols-outlined text-outline absolute right-3 top-2.5 pointer-events-none text-[20px]">
                      expand_more
                    </span>
                  </div>
                </div>

                {/* Redemption Channel */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1 font-semibold text-xs">
                    <span className="material-symbols-outlined text-[14px]">qr_code_scanner</span> Hình thức tích lũy
                  </label>
                  <div className="relative">
                    <select
                      value={selectedChannel}
                      onChange={(e) => setSelectedChannel(e.target.value)}
                      className="w-full bg-surface-container-low text-on-surface rounded-xl px-3.5 py-2.5 font-label-md text-xs sm:text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer border border-transparent hover:border-slate-300"
                    >
                      <option value="all">Tất cả hình thức</option>
                      <option value="instore">Quét QR tại quầy (In-store)</option>
                      <option value="voucher">Mua E-Voucher / Coupon online</option>
                      <option value="delivery">Đặt hàng trực tuyến / Giao tận nơi</option>
                    </select>
                    <span className="material-symbols-outlined text-outline absolute right-3 top-2.5 pointer-events-none text-[20px]">
                      expand_more
                    </span>
                  </div>
                </div>

                {/* Cashback Rate Filter */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1 font-semibold text-xs">
                    <span className="material-symbols-outlined text-[14px]">percent</span> Mức hoàn tiền
                  </label>
                  <div className="relative">
                    <select
                      value={selectedCashbackLevel}
                      onChange={(e) => setSelectedCashbackLevel(e.target.value)}
                      className="w-full bg-surface-container-low text-on-surface rounded-xl px-3.5 py-2.5 font-label-md text-xs sm:text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer border border-transparent hover:border-slate-300"
                    >
                      <option value="all">Tất cả mức hoàn</option>
                      <option value="high">Trên 15% (Cực cao)</option>
                      <option value="mid">Từ 10% - 15%</option>
                      <option value="low">Từ 5% - 10%</option>
                    </select>
                    <span className="material-symbols-outlined text-outline absolute right-3 top-2.5 pointer-events-none text-[20px]">
                      expand_more
                    </span>
                  </div>
                </div>

                {/* Sorting Mode */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1 font-semibold text-xs">
                    <span className="material-symbols-outlined text-[14px]">sort</span> Sắp xếp theo
                  </label>
                  <div className="relative">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full bg-surface-container-low text-on-surface rounded-xl px-3.5 py-2.5 font-label-md text-xs sm:text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer border border-transparent hover:border-slate-300"
                    >
                      <option value="popular">Phổ biến nhất (Lượt giao dịch)</option>
                      <option value="cashback_desc">% Hoàn tiền cao nhất</option>
                      <option value="rating_desc">Đánh giá cao nhất (4.8+)</option>
                      <option value="near_me">Tên A-Z</option>
                    </select>
                    <span className="material-symbols-outlined text-outline absolute right-3 top-2.5 pointer-events-none text-[20px]">
                      expand_more
                    </span>
                  </div>
                </div>
              </div>

              {/* Additional Filter Checkboxes & Quick Summary */}
              <div className="flex flex-wrap items-center justify-between gap-space-sm pt-space-xs border-t border-surface-container-high/60 text-xs">
                <div className="flex flex-wrap items-center gap-space-md">
                  <label className="flex items-center gap-2 cursor-pointer font-label-sm text-on-surface select-none">
                    <input
                      type="checkbox"
                      checked={filterCouponOnly}
                      onChange={(e) => setFilterCouponOnly(e.target.checked)}
                      className="rounded text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                    />
                    <span>Có mã giảm giá đi kèm</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer font-label-sm text-on-surface select-none">
                    <input
                      type="checkbox"
                      checked={filterInstantOnly}
                      onChange={(e) => setFilterInstantOnly(e.target.checked)}
                      className="rounded text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                    />
                    <span>Hoàn tiền tức thì (&lt;24h)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer font-label-sm text-on-surface select-none">
                    <input
                      type="checkbox"
                      checked={filterFiveStarOnly}
                      onChange={(e) => setFilterFiveStarOnly(e.target.checked)}
                      className="rounded text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                    />
                    <span>Top đánh giá 5 sao</span>
                  </label>
                </div>

                <div className="font-label-sm text-on-surface-variant">
                  Tìm thấy <strong className="text-primary font-bold">{filteredMerchants.length}</strong> thương hiệu đối tác
                  trong ngành
                </div>
              </div>
            </div>

            {/* Merchant Cards Grid */}
            <div id="category-merchants-grid" className="w-full">
              {filteredMerchants.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-lg">
                  {filteredMerchants.map((merchant) => {
                    const isBookmarked = bookmarkedIds.has(merchant.id);

                    return (
                      <div
                        key={merchant.id}
                        className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group border border-slate-100 relative overflow-hidden"
                      >
                        <div>
                          {/* Store Card Image Header */}
                          <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-space-sm bg-surface-container-low">
                            <img
                              src={merchant.image}
                              alt={merchant.name}
                              data-alt={merchant.dataAlt}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              loading="lazy"
                              onError={handleImageError}
                            />

                            {/* Top Overlays: Cashback Badge & Bookmark */}
                            <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5">
                              <span className="px-3 py-1 rounded-full bg-secondary text-white font-label-sm text-xs font-black shadow-md flex items-center gap-1">
                                <span className="material-symbols-outlined text-[14px]">bolt</span>
                                {merchant.cashbackDisplay}
                              </span>
                            </div>

                            <button
                              type="button"
                              aria-label={`Lưu thương hiệu ${merchant.name}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleBookmark(merchant.id, merchant.name);
                              }}
                              className={`absolute top-3 right-3 z-10 w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center transition-all cursor-pointer shadow-sm ${
                                isBookmarked
                                  ? 'bg-rose-500 text-white'
                                  : 'bg-white/80 hover:bg-white text-slate-700 hover:text-rose-500'
                              }`}
                            >
                              <span
                                className="material-symbols-outlined text-[18px]"
                                style={{ fontVariationSettings: isBookmarked ? "'FILL' 1" : "'FILL' 0" }}
                              >
                                favorite
                              </span>
                            </button>

                            {/* Bottom Tag Bar */}
                            <div className="absolute bottom-2.5 left-3 right-3 z-10 flex items-center justify-between text-white text-[11px] font-bold drop-shadow-md">
                              <span className="flex items-center gap-1 bg-black/50 backdrop-blur-md px-2.5 py-0.5 rounded-full">
                                <span className="material-symbols-outlined text-[13px] text-amber-400">star</span>
                                <span>{merchant.rating}</span>
                                <span className="text-white/70">({merchant.reviewCount})</span>
                              </span>
                              <span className="bg-black/50 backdrop-blur-md px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                <span className="material-symbols-outlined text-[13px]">{merchant.channelIcon}</span>
                                <span>{merchant.channelBadge}</span>
                              </span>
                            </div>
                          </div>

                          {/* Store Title & Location */}
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div>
                              <h3
                                onClick={() => handleMerchantAction(merchant)}
                                className="font-headline-sm text-base sm:text-lg text-on-surface font-extrabold group-hover:text-primary transition-colors cursor-pointer line-clamp-1"
                              >
                                {merchant.name}
                              </h3>
                              <span className="font-body-sm text-xs text-on-surface-variant flex items-center gap-1 mt-0.5">
                                <span className="material-symbols-outlined text-[14px] text-primary">location_on</span>
                                {merchant.areaText}
                              </span>
                            </div>
                          </div>

                          {/* Deal highlight banner */}
                          <div className="p-2.5 rounded-xl bg-surface-container-low/70 border border-slate-100/80 mb-space-sm flex items-center gap-2">
                            <span className="material-symbols-outlined text-[16px] text-primary shrink-0">
                              {merchant.dealIcon}
                            </span>
                            <p className="font-body-sm text-xs text-on-surface line-clamp-1 font-medium">
                              {merchant.dealHighlight}
                            </p>
                          </div>
                        </div>

                        {/* Action Button */}
                        <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleMerchantAction(merchant)}
                            className="flex-1 py-2.5 px-4 rounded-xl bg-primary hover:bg-primary-container text-white font-label-md text-xs sm:text-sm font-bold shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                          >
                            <span>{merchant.actionText}</span>
                            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-surface-container-lowest rounded-3xl p-12 text-center border border-slate-100 flex flex-col items-center justify-center gap-3">
                  <span className="material-symbols-outlined text-[48px] text-outline">search_off</span>
                  <h4 className="font-headline-sm text-on-surface font-bold text-lg">Không tìm thấy thương hiệu phù hợp</h4>
                  <p className="text-on-surface-variant font-body-sm text-sm max-w-md">
                    Hãy thử nới lỏng các bộ lọc (Mức hoàn tiền, Khu vực, Checkbox) để khám phá thêm nhiều lựa chọn ưu đãi.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSubCat('all');
                      setSelectedArea('all');
                      setSelectedChannel('all');
                      setSelectedCashbackLevel('all');
                      setFilterCouponOnly(false);
                      setFilterInstantOnly(false);
                      setFilterFiveStarOnly(false);
                    }}
                    className="mt-4 px-4 py-2 bg-primary text-white text-xs font-bold rounded-xl hover:bg-primary-container cursor-pointer"
                  >
                    Đặt lại tất cả bộ lọc
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------------------
            TAB 3: VOUCHERS & COUPONS (WHEN EXPLICITLY SWITCHED)
        ------------------------------------------------------------------------- */}
        {activeViewMode === 'vouchers' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
            {currentConfig.vouchers.map((voucher) => (
              <div
                key={voucher.id}
                className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm relative overflow-hidden flex flex-col justify-between border border-slate-100"
              >
                <div className="absolute -right-3 -top-3 w-16 h-16 bg-primary/10 rounded-full blur-xl pointer-events-none"></div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center font-headline-sm text-primary font-bold text-sm">
                      {voucher.brandLogoText}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-label-md text-label-md text-on-surface font-bold text-xs sm:text-sm">
                        {voucher.brandName}
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant text-xs">
                        {voucher.minSpend}
                      </span>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded font-label-sm text-label-sm font-bold text-xs ${voucher.badgeColor}`}>
                    {voucher.discountBadge}
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant mb-4 text-xs leading-relaxed">
                  {voucher.description}
                </p>
                <div className="flex items-center justify-between bg-surface-container-low px-3 py-2 rounded-xl">
                  <span className="font-mono text-primary font-bold text-[13px]">{voucher.code}</span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(voucher.code, voucher.brandName)}
                    className="text-primary hover:text-primary-container font-label-sm text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">content_copy</span>
                    <span>Sao chép mã</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* =========================================================================
          5. EXCLUSIVE CATEGORY VOUCHERS & COUPONS SECTION
      ========================================================================= */}
      {currentConfig.vouchers && currentConfig.vouchers.length > 0 && (
        <section className="w-full bg-surface-container-low py-space-xl">
          <div className="max-w-[1280px] mx-auto px-gutter flex flex-col gap-space-lg">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-space-sm">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-secondary"></span>
                  <span className="font-label-sm text-label-sm text-secondary uppercase font-bold tracking-wider text-xs">
                    Ưu đãi kép cùng Luvio
                  </span>
                </div>
                <h2 className="font-headline-md text-headline-md font-bold text-on-surface text-xl sm:text-2xl">
                  Mã Giảm Giá &amp; E-Voucher {currentConfig.name} Hot Nhất
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant text-sm">
                  Kết hợp mã giảm giá độc quyền cùng % hoàn tiền ví Luvio để tối đa hóa số tiền tiết kiệm mỗi đơn hàng.
                </p>
              </div>

              <button
                onClick={() => {
                  eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'offers');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1 font-label-md text-xs sm:text-sm text-primary hover:underline cursor-pointer"
              >
                <span>Xem tất cả ưu đãi</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>

            {/* Coupon Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
              {currentConfig.vouchers.map((voucher) => (
                <div
                  key={voucher.id}
                  className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm relative overflow-hidden flex flex-col justify-between border border-slate-100"
                >
                  <div className="absolute -right-3 -top-3 w-16 h-16 bg-primary/10 rounded-full blur-xl pointer-events-none"></div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center font-headline-sm text-primary font-bold text-sm">
                        {voucher.brandLogoText}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-label-md text-label-md text-on-surface font-bold text-xs sm:text-sm">
                          {voucher.brandName}
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant text-xs">
                          {voucher.minSpend}
                        </span>
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded font-label-sm text-label-sm font-bold text-xs ${voucher.badgeColor}`}>
                      {voucher.discountBadge}
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mb-4 text-xs leading-relaxed">
                    {voucher.description}
                  </p>
                  <div className="flex items-center justify-between bg-surface-container-low px-3 py-2 rounded-xl">
                    <span className="font-mono text-primary font-bold text-[13px]">{voucher.code}</span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(voucher.code, voucher.brandName)}
                      className="text-primary hover:text-primary-container font-label-sm text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">content_copy</span>
                      <span>Sao chép mã</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =========================================================================
          6. STEP-BY-STEP CASHBACK GUIDE SECTION
      ========================================================================= */}
      <section className="w-full max-w-[1280px] mx-auto px-gutter py-space-xl">
        <div className="bg-surface-container-lowest rounded-3xl p-space-md sm:p-space-xl shadow-sm flex flex-col gap-space-lg border border-slate-100">
          <div className="flex flex-col items-center text-center max-w-2xl mx-auto gap-2">
            <span className="px-3 py-1 bg-surface-container text-primary rounded-full font-label-sm text-label-sm uppercase font-bold tracking-wider text-xs">
              Đơn Giản &amp; Minh Bạch
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface font-extrabold text-xl sm:text-2xl">
              Cách Nhận Hoàn Tiền Khi Mua Sắm {currentConfig.name} Cùng Luvio
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant text-sm">
              Chỉ với 3 bước chạm trên màn hình, bạn luôn được nhận lại một phần hóa đơn mà không mất thêm bất kỳ chi
              phí nào.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg relative">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center gap-space-sm p-4 rounded-2xl bg-surface-container-low/50 relative border border-slate-100">
              <div className="w-14 h-14 rounded-full bg-primary text-on-primary font-headline-sm flex items-center justify-center font-bold shadow-md shadow-primary/20 text-xl">
                1
              </div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold text-sm sm:text-base">
                Chọn Thương Hiệu &amp; Danh Mục
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed text-xs">
                Mở app Luvio, duyệt danh sách thương hiệu đối tác trong ngành {currentConfig.name} hoặc tìm kiếm theo khu
                vực bạn đang sinh sống.
              </p>
              <div className="pt-2 text-primary font-label-sm text-label-sm flex items-center gap-1 font-semibold text-xs">
                <span className="material-symbols-outlined text-[16px]">travel_explore</span>
                Duyệt hơn {currentConfig.partnerCount} điểm bán
              </div>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center gap-space-sm p-4 rounded-2xl bg-surface-container-low/50 relative border border-slate-100">
              <div className="w-14 h-14 rounded-full bg-secondary text-on-secondary font-headline-sm flex items-center justify-center font-bold shadow-md shadow-secondary/20 text-xl">
                2
              </div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold text-sm sm:text-base">
                Quét QR Hoặc Bấm Chuyển Tiếp
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed text-xs">
                Khi thanh toán tại quầy, quét mã Luvio QR. Khi mua online, bấm nút "Kích hoạt &amp; Mua ngay" để Luvio tự
                động gắn Tracking ID vào đơn hàng.
              </p>
              <div className="pt-2 text-secondary font-label-sm text-label-sm flex items-center gap-1 font-semibold text-xs">
                <span className="material-symbols-outlined text-[16px]">qr_code_2</span>
                Ghi nhận đơn tự động
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center gap-space-sm p-4 rounded-2xl bg-surface-container-low/50 relative border border-slate-100">
              <div className="w-14 h-14 rounded-full bg-tertiary text-on-tertiary font-headline-sm flex items-center justify-center font-bold shadow-md shadow-tertiary/20 text-xl">
                3
              </div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold text-sm sm:text-base">
                Nhận Tiền &amp; Rút Về Ngân Hàng
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed text-xs">
                Tiền hoàn tự động cộng vào Ví Luvio trong vòng 1 - 24 giờ. Rút trực tiếp về tài khoản mọi ngân hàng tại
                Việt Nam 24/7 không mất phí.
              </p>
              <div className="pt-2 text-tertiary font-label-sm text-label-sm flex items-center gap-1 font-semibold text-xs">
                <span className="material-symbols-outlined text-[16px]">account_balance</span>
                Miễn 100% phí chuyển khoản
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          7. PAGINATION & MERCHANT PARTNER CALLOUT
      ========================================================================= */}
      <section className="w-full max-w-[1280px] mx-auto px-gutter pb-space-xl flex flex-col gap-space-xl">
        {/* Pagination */}
        <div className="flex items-center justify-center gap-2">
          <button
            aria-label="Trang trước"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="w-10 h-10 rounded-xl bg-surface-container-lowest text-outline hover:text-on-surface hover:bg-surface-container flex items-center justify-center transition-colors shadow-sm disabled:opacity-40 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">chevron_left</span>
          </button>

          {[1, 2, 3].map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`w-10 h-10 rounded-xl font-label-md text-label-md font-bold shadow-sm transition-colors cursor-pointer text-xs sm:text-sm ${
                currentPage === page
                  ? 'bg-primary text-white shadow-primary/20'
                  : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container'
              }`}
            >
              {page}
            </button>
          ))}

          <button
            aria-label="Trang kế tiếp"
            disabled={currentPage === 3}
            onClick={() => setCurrentPage((p) => Math.min(3, p + 1))}
            className="w-10 h-10 rounded-xl bg-surface-container-lowest text-outline hover:text-on-surface hover:bg-surface-container flex items-center justify-center transition-colors shadow-sm disabled:opacity-40 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">chevron_right</span>
          </button>
        </div>

        {/* Merchant Partner In-Category Callout */}
        <div className="bg-gradient-to-r from-surface-container-low to-surface-container p-6 sm:p-8 rounded-3xl border border-primary/20 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[36px]">storefront</span>
            </div>
            <div>
              <span className="text-xs uppercase font-extrabold text-primary tracking-wider">
                Dành cho chủ cửa hàng &amp; Doanh nghiệp
              </span>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">
                Bạn sở hữu điểm bán hoặc thương hiệu trong ngành {currentConfig.name}?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl">
                Gia nhập hệ sinh thái Luvio Merchant để tiếp cận hơn 500.000 khách hàng tích cực, tăng doanh thu và chỉ
                trả hoa hồng khi có đơn phát sinh thành công (CPA).
              </p>
            </div>
          </div>

          <div className="shrink-0 w-full md:w-auto">
            <button
              type="button"
              onClick={() => {
                if (onOpenPartner) {
                  onOpenPartner();
                } else {
                  eventBus.emit(MFE_EVENTS.OPEN_PARTNER);
                }
              }}
              className="w-full md:w-auto px-6 py-3 rounded-xl bg-primary text-white font-bold text-xs sm:text-sm shadow-md hover:bg-primary-container transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">handshake</span>
              <span>Đăng ký đối tác bán hàng</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
