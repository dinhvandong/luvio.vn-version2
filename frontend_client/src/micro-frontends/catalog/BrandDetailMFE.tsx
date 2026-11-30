import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Merchant, Offer } from '../../types';
import { eventBus, MFE_EVENTS } from '../shared/event-bus.ts';
import { handleLogoError, handleImageError, getBrandLogo } from '../../utils/imageUtils';
import {
  getRestaurantOrBrand,
  getProductsByBrand,
  getEquivalentRestaurantOrBrand,
  RESTAURANT_BRANDS_DATABASE,
} from './restaurant-brands.data';
import { CategoryProduct } from './category-products.data';

interface BrandDetailMFEProps {
  merchants: Merchant[];
  offers?: Offer[];
  selectedSlug?: string;
  onSelectMerchant?: (slug: string) => void;
  onNavigateHome?: () => void;
}

export const BrandDetailMFE: React.FC<BrandDetailMFEProps> = ({
  merchants,
  offers = [],
  selectedSlug = 'shopee',
  onSelectMerchant,
  onNavigateHome,
}) => {
  const navigate = useNavigate();
  const [currentSlug, setCurrentSlug] = useState<string>(selectedSlug || 'shopee');
  const [activePolicyTab, setActivePolicyTab] = useState<'steps' | 'exceptions' | 'timeline'>('steps');
  const [isFavorited, setIsFavorited] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync selectedSlug from route param
  useEffect(() => {
    if (selectedSlug && selectedSlug !== currentSlug) {
      setCurrentSlug(selectedSlug);
    }
  }, [selectedSlug]);

  // Restaurant & Brand rich data
  const restaurantInfo = useMemo(() => {
    return getRestaurantOrBrand(currentSlug);
  }, [currentSlug]);

  // Products belonging to this brand / restaurant
  const brandProducts = useMemo(() => {
    return getProductsByBrand(currentSlug);
  }, [currentSlug]);

  // Equivalent restaurant or partner recommendation
  const equivalentBrandRec = useMemo(() => {
    return getEquivalentRestaurantOrBrand(currentSlug);
  }, [currentSlug]);

  // Combined list of partners for switcher bar
  const partnerList = useMemo(() => {
    const list = [...merchants];
    Object.values(RESTAURANT_BRANDS_DATABASE).forEach((rb) => {
      if (!list.some((m) => m.slug === rb.slug)) {
        list.push({
          _id: rb.id,
          name: rb.name,
          slug: rb.slug,
          logo: rb.logo,
          category: rb.category,
          maxCashbackRate: rb.maxCashbackRate,
          displayCashback: rb.displayCashback,
          description: rb.description,
          avgConfirmationDays: 14,
          partnerCommissionRate: 0.08,
          rating: rb.rating,
          totalOrders: rb.totalOrders,
          popular: rb.popular,
          terms: rb.terms,
        });
      }
    });
    return list;
  }, [merchants]);

  // Calculator state
  const [orderAmount, setOrderAmount] = useState<number>(1200000);
  const [selectedRateCategory, setSelectedRateCategory] = useState<'fashion' | 'fmcg' | 'tech' | 'other'>('fashion');
  const [customerType, setCustomerType] = useState<'new' | 'existing'>('new');

  // Find the selected merchant or fallback to restaurantInfo
  const currentMerchant = useMemo(() => {
    const fromProps = merchants.find((m) => m.slug === currentSlug);
    if (fromProps) {
      return {
        ...fromProps,
        address: restaurantInfo.address,
        phone: restaurantInfo.phone,
        openHours: restaurantInfo.openHours,
        storeId: restaurantInfo.storeId || restaurantInfo.slug,
        type: restaurantInfo.type,
      };
    }
    return {
      _id: restaurantInfo.id,
      name: restaurantInfo.name,
      slug: restaurantInfo.slug,
      logo: restaurantInfo.logo,
      category: restaurantInfo.category,
      maxCashbackRate: restaurantInfo.maxCashbackRate,
      displayCashback: restaurantInfo.displayCashback,
      description: restaurantInfo.description,
      avgConfirmationDays: 14,
      partnerCommissionRate: 0.08,
      rating: restaurantInfo.rating,
      totalOrders: restaurantInfo.totalOrders,
      popular: restaurantInfo.popular,
      address: restaurantInfo.address,
      phone: restaurantInfo.phone,
      openHours: restaurantInfo.openHours,
      storeId: restaurantInfo.storeId || restaurantInfo.slug,
      type: restaurantInfo.type,
      terms: restaurantInfo.terms,
    };
  }, [merchants, currentSlug, restaurantInfo]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCopy = (code: string) => {
    navigator.clipboard?.writeText(code);
    showToast(`Đã sao chép mã ưu đãi "${code}"!`);
  };

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard?.writeText(url);
    showToast('Đã sao chép liên kết chia sẻ nhận hoa hồng giới thiệu!');
  };

  const handleActivateCashback = () => {
    eventBus.emit(MFE_EVENTS.OPEN_TRACKING, currentMerchant);
  };

  const handleGoToDirections = () => {
    const targetStoreId = restaurantInfo.storeId || currentMerchant.slug || 'pl';
    navigate(`/directions/${targetStoreId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectMerchant = (slug: string) => {
    setCurrentSlug(slug);
    navigate(`/brand/${slug}`);
    if (onSelectMerchant) onSelectMerchant(slug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Rates definition based on merchant category
  const rateBreakdowns = useMemo(() => {
    const base = currentMerchant.maxCashbackRate || 15;
    return [
      {
        id: 'fashion',
        category: 'Thời trang, Phụ kiện & Làm đẹp',
        sub: 'Quần áo, giày dép, mỹ phẩm chăm sóc da chính hãng',
        icon: 'checkroom',
        bg: 'bg-rose-50 text-rose-600',
        newRate: base,
        existingRate: Math.round(base * 0.5 * 10) / 10,
        limit: 'Không giới hạn',
      },
      {
        id: 'fmcg',
        category: 'Hàng tiêu dùng nhanh & Bách hóa',
        sub: 'Thực phẩm, đồ uống đóng gói, nhu yếu phẩm gia đình',
        icon: 'shopping_cart',
        bg: 'bg-emerald-50 text-emerald-600',
        newRate: Math.round(base * 0.6 * 10) / 10,
        existingRate: Math.round(base * 0.3 * 10) / 10,
        limit: '150.000₫ / đơn',
      },
      {
        id: 'tech',
        category: 'Điện tử, Công nghệ & Gia dụng',
        sub: 'Điện thoại, laptop, TV, tủ lạnh, thiết bị nhà thông minh',
        icon: 'devices',
        bg: 'bg-blue-50 text-blue-600',
        newRate: Math.round(base * 0.4 * 10) / 10,
        existingRate: Math.round(base * 0.2 * 10) / 10,
        limit: '500.000₫ / đơn',
      },
      {
        id: 'other',
        category: 'Các ngành hàng còn lại',
        sub: 'Sách, văn phòng phẩm, phụ kiện xe cộ, đời sống',
        icon: 'category',
        bg: 'bg-purple-50 text-purple-600',
        newRate: Math.round(base * 0.25 * 10) / 10,
        existingRate: Math.round(base * 0.15 * 10) / 10,
        limit: 'Không giới hạn',
      },
    ];
  }, [currentMerchant]);

  // Current calculation result
  const calculatedResult = useMemo(() => {
    const selectedRateRow = rateBreakdowns.find((r) => r.id === selectedRateCategory) || rateBreakdowns[0];
    const ratePercent = customerType === 'new' ? selectedRateRow.newRate : selectedRateRow.existingRate;
    const rawCashback = Math.round((orderAmount * ratePercent) / 100);
    // 10% referral commission potential
    const estimatedReferral = Math.round(rawCashback * 0.1);
    return {
      ratePercent,
      cashback: rawCashback,
      referral: estimatedReferral,
    };
  }, [orderAmount, selectedRateCategory, customerType, rateBreakdowns]);

  // Vouchers for this merchant
  const merchantVouchers = useMemo(() => {
    const name = currentMerchant.name;
    const prefix = currentMerchant.slug.substring(0, 4).toUpperCase();
    return [
      {
        id: 'v1',
        title: 'Giảm 50.000₫',
        desc: `Đơn từ 250.000₫ toàn sàn ${name}`,
        badge: 'HOT DEAL',
        badgeColor: 'bg-rose-500 text-white',
        expiry: '31/12/2026',
        code: `LUVIO${prefix}50K`,
      },
      {
        id: 'v2',
        title: 'Freeship đơn từ 0đ',
        desc: `Tối đa 30.000₫ phí giao hàng ${name}`,
        badge: 'FREESHIP',
        badgeColor: 'bg-emerald-600 text-white',
        expiry: '28/02/2026',
        code: `LUVIOFREE${prefix}`,
      },
      {
        id: 'v3',
        title: 'Giảm thêm 15% tối đa 100k',
        desc: `Áp dụng đơn hàng thời trang, mỹ phẩm & công nghệ`,
        badge: 'ĐỘC QUYỀN',
        badgeColor: 'bg-blue-600 text-white',
        expiry: 'Còn 24 lượt',
        code: `LUVIOPRO${prefix}`,
      },
    ];
  }, [currentMerchant]);

  // Similar merchants in same or related categories
  const similarMerchants = useMemo(() => {
    return merchants.filter((m) => m.slug !== currentMerchant.slug).slice(0, 4);
  }, [merchants, currentMerchant]);

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num) + '₫';
  };

  return (
    <div className="w-full bg-[#f9f9ff] text-slate-800 pb-20">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-in fade-in slide-in-from-bottom-5">
          <span className="material-symbols-outlined text-emerald-400 text-[20px]">check_circle</span>
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Brand Switcher Carousel Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-[52px] md:top-16 z-30 shadow-xs">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1 hidden sm:inline">
              Đối tác:
            </span>
            {partnerList.map((m) => {
              const isSelected = m.slug === currentMerchant.slug;
              return (
                <button
                  key={m._id}
                  onClick={() => handleSelectMerchant(m.slug)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all flex items-center gap-2 ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-600/30'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  <img
                    src={m.logo}
                    alt={m.name}
                    className="w-4 h-4 rounded-full object-contain bg-white"
                    onError={(e) => handleLogoError(e, m.name)}
                  />
                  <span>{m.name}</span>
                  <span
                    className={`text-[10px] px-1 rounded ${
                      isSelected ? 'bg-blue-700 text-white' : 'bg-slate-200 text-orange-600 font-extrabold'
                    }`}
                  >
                    {m.displayCashback}
                  </span>
                </button>
              );
            })}
          </div>

          {onNavigateHome && (
            <button
              onClick={onNavigateHome}
              className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              <span className="hidden sm:inline">Trang chủ</span>
            </button>
          )}
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Đường dẫn" className="flex items-center gap-2 text-slate-500 text-xs mb-6">
          <button
            onClick={onNavigateHome}
            className="hover:text-blue-600 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">home</span>
            Trang chủ
          </button>
          <span className="material-symbols-outlined text-slate-400 text-[14px]">chevron_right</span>
          <span className="hover:text-blue-600 cursor-pointer">{currentMerchant.category}</span>
          <span className="material-symbols-outlined text-slate-400 text-[14px]">chevron_right</span>
          <span className="text-slate-900 font-bold">{currentMerchant.name}</span>
        </nav>

        {/* Merchant Top Masthead & Hero Card */}
        <div className="relative bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8 mb-8 overflow-hidden">
          {/* Subtle Ambient Glow */}
          <div className="absolute -top-28 -right-28 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-24 -left-20 w-80 h-80 bg-orange-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Brand Identity & Highlights */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50 p-3 flex items-center justify-center shrink-0 shadow-md border border-slate-200 group">
                <img
                  src={currentMerchant.logo}
                  alt={currentMerchant.name}
                  className="w-full h-full object-contain p-1 group-hover:scale-105 transition-transform"
                  onError={(e) => handleLogoError(e, currentMerchant.name)}
                />
                <span
                  className="absolute -bottom-2 -right-2 bg-emerald-600 text-white rounded-full p-1 flex items-center justify-center shadow-md ring-2 ring-white"
                  title="Đối tác chính thức được kiểm duyệt"
                >
                  <span className="material-symbols-outlined text-[16px]">verified</span>
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                    {currentMerchant.name}
                  </h1>
                  <span className="bg-blue-50 text-blue-700 text-xs px-3 py-1 rounded-full flex items-center gap-1.5 font-bold border border-blue-200">
                    <span className="material-symbols-outlined text-[15px]">verified_user</span>
                    Đối tác chính thức
                  </span>
                  <span className="bg-emerald-50 text-emerald-700 text-xs px-2.5 py-1 rounded-full font-bold flex items-center gap-1 border border-emerald-200">
                    <span className="material-symbols-outlined text-[14px]">bolt</span>
                    Nhân đôi Luvio Xu
                  </span>
                </div>

                <div className="flex items-center gap-4 flex-wrap text-xs text-slate-500">
                  <div className="flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded-md">
                    <span
                      className="material-symbols-outlined text-[18px] text-amber-500"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                    <span className="font-bold text-slate-900 ml-1">
                      {currentMerchant.rating || 4.9}
                    </span>
                    <span className="text-slate-500 ml-1">
                      ({(currentMerchant.totalOrders || 128500).toLocaleString('vi-VN')} lượt mua qua Luvio)
                    </span>
                  </div>
                  <span className="text-slate-300 font-black">•</span>
                  <div className="flex items-center gap-1 text-emerald-700 font-bold">
                    <span className="material-symbols-outlined text-[18px]">verified</span>
                    <span>Tỷ lệ duyệt đơn 99.2%</span>
                  </div>
                </div>

                {/* Cashback Headline Badge */}
                <div className="mt-1 flex items-baseline gap-2.5 flex-wrap">
                  <span className="text-sm text-slate-600 font-medium">Hoàn tiền cao nhất lên tới:</span>
                  <span className="text-3xl sm:text-4xl text-orange-600 font-black tracking-tight leading-none bg-gradient-to-r from-orange-600 to-amber-500 bg-clip-text text-transparent">
                    {currentMerchant.maxCashbackRate}%
                  </span>
                  <span className="bg-orange-100 text-orange-800 text-xs px-2.5 py-0.5 rounded-full font-bold shadow-xs">
                    Độc quyền trên Luvio
                  </span>
                </div>
              </div>
            </div>

            {/* Action Panel */}
            <div className="flex flex-col sm:items-end gap-3 w-full lg:w-auto shrink-0">
              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <button
                  aria-label="Lưu thương hiệu yêu thích"
                  onClick={() => {
                    setIsFavorited(!isFavorited);
                    showToast(isFavorited ? 'Đã hủy lưu khỏi mục yêu thích' : 'Đã lưu thương hiệu vào mục yêu thích!');
                  }}
                  className={`p-3.5 rounded-2xl transition-all flex items-center justify-center border shadow-xs cursor-pointer ${
                    isFavorited
                      ? 'bg-rose-50 border-rose-300 text-rose-600'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600 hover:text-rose-600'
                  }`}
                  type="button"
                >
                  <span
                    className="material-symbols-outlined text-[22px]"
                    style={isFavorited ? { fontVariationSettings: "'FILL' 1" } : {}}
                  >
                    favorite
                  </span>
                </button>

                <button
                  aria-label="Chia sẻ ưu đãi"
                  onClick={handleShare}
                  className="p-3.5 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-blue-600 rounded-2xl transition-all flex items-center justify-center border border-slate-200 shadow-xs cursor-pointer"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[22px]">share</span>
                </button>

                <button
                  onClick={handleActivateCashback}
                  className="flex-1 sm:flex-none bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold text-sm px-7 py-3.5 rounded-2xl shadow-md hover:shadow-xl transition-all flex items-center justify-center gap-2.5 cursor-pointer group"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[20px] transition-transform group-hover:scale-110">
                    rocket_launch
                  </span>
                  <span>Kích hoạt hoàn tiền & Mua ngay</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5 text-slate-500 text-xs bg-slate-50 px-3.5 py-1.5 rounded-full border border-slate-150">
                <span className="material-symbols-outlined text-emerald-600 text-[16px]">schedule</span>
                <span>
                  Ghi nhận tạm tính:{' '}
                  <strong className="text-slate-800 font-semibold">~15 phút</strong> sau thanh toán
                </span>
              </div>
            </div>
          </div>

          {/* Restaurant / Store Address & Directions Banner */}
          {restaurantInfo.address && (
            <div className="mt-6 pt-4 border-t border-slate-150 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/90 p-4 rounded-2xl border border-slate-200">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">
                    {restaurantInfo.type === 'restaurant' || restaurantInfo.type === 'cafe' ? 'restaurant' : 'storefront'}
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-slate-900 text-xs sm:text-sm">{restaurantInfo.address}</span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                      {restaurantInfo.branchCount}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-1 flex-wrap">
                    <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                      <span className="material-symbols-outlined text-[14px]">schedule</span>
                      {restaurantInfo.openHours}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-blue-700 font-semibold">
                      <span className="material-symbols-outlined text-[14px]">call</span>
                      Hotline: {restaurantInfo.phone}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleGoToDirections}
                  className="w-full md:w-auto px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm hover:shadow transition-all cursor-pointer active:scale-95"
                >
                  <span className="material-symbols-outlined text-[18px]">navigation</span>
                  <span>Chỉ đường (Google Maps)</span>
                </button>
              </div>
            </div>
          )}

          {/* Quick Trust Indicators Banner inside Hero */}
          <div className="mt-8 pt-6 bg-slate-50/80 rounded-2xl p-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-center border border-slate-200">
            <div className="flex flex-col items-center border-r border-slate-200 last:border-none">
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <span className="material-symbols-outlined text-[15px] text-blue-600">category</span> Ngành hàng
              </span>
              <span className="text-xs text-slate-900 mt-1 font-bold">Tất cả danh mục</span>
            </div>
            <div className="flex flex-col items-center border-r border-slate-200 last:border-none">
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <span className="material-symbols-outlined text-[15px] text-emerald-600">history</span> Đối soát
              </span>
              <span className="text-xs text-slate-900 mt-1 font-bold">
                {currentMerchant.avgConfirmationDays || 30} - 45 ngày
              </span>
            </div>
            <div className="flex flex-col items-center border-r border-slate-200 last:border-none">
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <span className="material-symbols-outlined text-[15px] text-orange-600">confirmation_number</span> Voucher sàn
              </span>
              <span className="text-xs text-emerald-700 mt-1 font-bold">Cộng dồn 100%</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <span className="material-symbols-outlined text-[15px] text-blue-600">devices</span> Thiết bị hỗ trợ
              </span>
              <span className="text-xs text-slate-900 mt-1 font-bold">App & Web</span>
            </div>
          </div>
        </div>

        {/* SECTION: EQUIVALENT RESTAURANT / BRAND RECOMMENDATION */}
        {equivalentBrandRec && (
          <section className="bg-gradient-to-r from-amber-50/95 via-orange-50/70 to-blue-50/80 rounded-3xl p-5 sm:p-6 mb-8 border-2 border-amber-300 shadow-sm relative overflow-hidden">
            <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
              <div className="flex items-start sm:items-center gap-4 min-w-0">
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white p-2.5 flex items-center justify-center shrink-0 shadow-md border border-amber-200 group">
                  <img
                    src={equivalentBrandRec.brand.logo}
                    alt={equivalentBrandRec.brand.name}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                    onError={(e) => handleLogoError(e, equivalentBrandRec.brand.name)}
                  />
                  <span className="absolute -bottom-1 -right-1 bg-amber-500 text-white rounded-full p-1 shadow-xs ring-2 ring-white">
                    <span className="material-symbols-outlined text-[13px]">
                      {equivalentBrandRec.brand.type === 'restaurant' || equivalentBrandRec.brand.type === 'cafe'
                        ? 'restaurant'
                        : 'storefront'}
                    </span>
                  </span>
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-white text-[11px] font-black shadow-2xs">
                      {equivalentBrandRec.badge}
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      Gợi ý tương đương dành cho bạn
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-1.5 flex-wrap">
                    <span>{equivalentBrandRec.brand.name}</span>
                    <span className="material-symbols-outlined text-[16px] text-emerald-600" title="Đã xác thực">verified</span>
                    <span className="text-xs font-bold text-orange-600 bg-orange-100 px-2 py-0.5 rounded-full">
                      Hoàn tiền tới {equivalentBrandRec.brand.maxCashbackRate}%
                    </span>
                  </h3>

                  <p className="text-xs text-slate-700 leading-snug">
                    💡 {equivalentBrandRec.reason}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-0.5">
                    <span className="flex items-center gap-1 text-slate-700 font-semibold">
                      <span className="material-symbols-outlined text-[14px] text-amber-500" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                      <strong>{equivalentBrandRec.brand.rating}</strong> ({equivalentBrandRec.brand.reviewCount} đánh giá)
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="flex items-center gap-1 text-slate-600 truncate max-w-xs">
                      <span className="material-symbols-outlined text-[13px] text-slate-400">location_on</span>
                      <span className="truncate">{equivalentBrandRec.brand.address}</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-stretch lg:self-auto shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    if (onSelectMerchant) {
                      onSelectMerchant(equivalentBrandRec.brand.slug);
                    }
                    setCurrentSlug(equivalentBrandRec.brand.slug);
                    navigate(`/brand/${equivalentBrandRec.brand.slug}`);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-black shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>
                    {equivalentBrandRec.brand.type === 'restaurant' || equivalentBrandRec.brand.type === 'cafe'
                      ? 'Khám phá quán tương đương này'
                      : 'Khám phá đối tác tương đương'}
                  </span>
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Main Content Grid: 8 cols left / 4 cols right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-8">
            {/* SECTION: BRAND / RESTAURANT PRODUCTS & MENU SHOWCASE */}
            <section className="bg-white rounded-3xl shadow-sm p-6 sm:p-8 border border-slate-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-6 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-6 bg-primary rounded-full"></span>
                  <div>
                    <h2 className="text-xl font-black text-slate-900">
                      {restaurantInfo.type === 'restaurant' || restaurantInfo.type === 'cafe'
                        ? `Thực đơn & Món ngon tại ${currentMerchant.name}`
                        : `Sản phẩm nổi bật của ${currentMerchant.name}`}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Đặt mua trực tiếp hoặc xem chi tiết nhận tiền hoàn tự động vào ví Luvio
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold bg-primary/10 text-primary px-3 py-1 rounded-full self-start sm:self-auto">
                  {brandProducts.length} Sản phẩm có sẵn
                </span>
              </div>

              {brandProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {brandProducts.map((prod) => (
                    <div
                      key={prod.id}
                      onClick={() => navigate(`/product/${prod.id}`)}
                      className="bg-slate-50 hover:bg-white rounded-2xl p-3 border border-slate-200 hover:border-primary/40 shadow-2xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between group cursor-pointer"
                    >
                      <div>
                        <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-white mb-2.5">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            onError={handleImageError}
                          />
                          <div className="absolute top-2 left-2 flex flex-col gap-1">
                            <span className="px-2 py-0.5 rounded-full bg-secondary text-white text-[10px] font-black shadow-sm flex items-center gap-0.5">
                              <span className="material-symbols-outlined text-[12px]">bolt</span>
                              Hoàn {prod.cashbackRate}%
                            </span>
                          </div>
                        </div>

                        <div className="text-[10px] text-slate-500 flex items-center gap-1 mb-1">
                          <span className="material-symbols-outlined text-[12px]">{prod.channelIcon}</span>
                          <span>{prod.channelBadge}</span>
                        </div>

                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-primary transition-colors line-clamp-2 leading-snug mb-2">
                          {prod.name}
                        </h4>

                        <div className="mb-2">
                          <div className="flex items-baseline gap-2">
                            <span className="text-sm font-black text-slate-900">{formatVND(prod.salePrice)}</span>
                            {prod.originalPrice > prod.salePrice && (
                              <span className="text-[11px] text-slate-400 line-through">
                                {formatVND(prod.originalPrice)}
                              </span>
                            )}
                          </div>
                          <div className="mt-1 text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200/50 flex items-center justify-between">
                            <span>Ví hoàn lại:</span>
                            <span className="font-black">+{formatVND(prod.cashbackAmount)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-200/70 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/product/${prod.id}`);
                          }}
                          className="flex-1 py-1.5 rounded-xl border border-slate-200 hover:bg-blue-50 hover:border-primary/40 text-slate-700 hover:text-primary text-xs font-bold transition-all text-center cursor-pointer flex items-center justify-center gap-1"
                        >
                          <span className="material-symbols-outlined text-[13px] text-amber-500">star</span>
                          <span>Chi tiết</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/product/${prod.id}`);
                          }}
                          className="flex-1 py-1.5 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-bold shadow-2xs transition-all flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[14px]">shopping_cart_checkout</span>
                          <span>Mua Ngay</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-slate-500 text-xs">
                  Đang cập nhật thêm sản phẩm từ {currentMerchant.name}...
                </div>
              )}
            </section>

            {/* SECTION 1: Cashback Rates Breakdown */}
            <section className="bg-white rounded-3xl shadow-sm p-6 sm:p-8 border border-slate-200">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-6 bg-blue-600 rounded-full"></span>
                  <h2 className="text-xl font-black text-slate-900">Bảng tỷ lệ hoàn tiền chi tiết</h2>
                </div>
                <span className="bg-slate-100 text-slate-600 text-xs px-3 py-1 rounded-full font-semibold">
                  Cập nhật 10/2026
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 text-xs font-bold uppercase tracking-wider">
                      <th className="py-3 px-4 rounded-l-xl">Danh mục ngành hàng</th>
                      <th className="py-3 px-4 text-center">Khách hàng mới</th>
                      <th className="py-3 px-4 text-center">Khách hàng hiện tại</th>
                      <th className="py-3 px-4 rounded-r-xl text-right">Giới hạn tối đa</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm divide-y divide-slate-100">
                    {rateBreakdowns.map((rate) => (
                      <tr key={rate.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-4 px-4 flex items-center gap-3">
                          <span className={`p-2 rounded-xl flex items-center justify-center shrink-0 ${rate.bg}`}>
                            <span className="material-symbols-outlined text-[20px]">{rate.icon}</span>
                          </span>
                          <div>
                            <div className="font-bold text-slate-900">{rate.category}</div>
                            <div className="text-xs text-slate-500">{rate.sub}</div>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span className="text-sm font-black text-orange-600 bg-orange-50 px-2.5 py-1 rounded-lg">
                            {rate.newRate}%
                          </span>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span className="text-sm font-bold text-blue-600">{rate.existingRate}%</span>
                        </td>
                        <td className="py-4 px-4 text-right text-xs font-semibold text-slate-500">
                          {rate.limit}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 p-4 bg-blue-50/80 rounded-2xl flex items-start gap-3 text-xs text-slate-600 border border-blue-150">
                <span className="material-symbols-outlined text-blue-600 text-[20px] shrink-0 mt-0.5">info</span>
                <p>
                  <strong>Lưu ý về tài khoản khách hàng mới:</strong> Áp dụng cho người dùng lần đầu mua hàng qua liên kết Luvio hoặc cài mới ứng dụng của đối tác. Tiền hoàn tiền được tính trên giá trị đơn hàng thực tế sau khi đã trừ mã giảm giá của sàn và người bán.
                </p>
              </div>
            </section>

            {/* SECTION 2: Interactive Cashback Calculator */}
            <section className="bg-gradient-to-br from-white to-blue-50/30 rounded-3xl shadow-sm p-6 sm:p-8 border border-blue-200">
              <div className="flex items-center gap-3 mb-6">
                <span className="w-2.5 h-6 bg-emerald-600 rounded-full"></span>
                <div>
                  <h2 className="text-xl font-black text-slate-900">
                    Công cụ ước tính khoản hoàn tiền nhận được
                  </h2>
                  <p className="text-xs text-slate-500">
                    Kéo chọn giá trị đơn hàng để biết chính xác số tiền hoàn về ví Luvio
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-2">
                      Giá trị đơn hàng dự kiến (GMV):
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="100000"
                        max="10000000"
                        step="100000"
                        value={orderAmount}
                        onChange={(e) => setOrderAmount(Number(e.target.value))}
                        className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
                      />
                    </div>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-xs text-slate-400">100.000₫</span>
                      <span className="text-lg font-black text-blue-600">{formatVND(orderAmount)}</span>
                      <span className="text-xs text-slate-400">10.000.000₫</span>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-2">
                      Ngành hàng lựa chọn:
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {rateBreakdowns.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setSelectedRateCategory(r.id as any)}
                          className={`p-2.5 rounded-xl text-xs font-bold text-left transition-all border cursor-pointer ${
                            selectedRateCategory === r.id
                              ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <div className="truncate">{r.category.split(',')[0]}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-2">
                      Loại khách hàng:
                    </label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setCustomerType('new')}
                        className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          customerType === 'new'
                            ? 'bg-orange-500 text-white border-orange-500 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        Khách hàng mới
                      </button>
                      <button
                        type="button"
                        onClick={() => setCustomerType('existing')}
                        className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          customerType === 'existing'
                            ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        Khách hàng hiện tại
                      </button>
                    </div>
                  </div>
                </div>

                {/* Calculation Output Card */}
                <div className="bg-white rounded-2xl border border-blue-150 p-6 flex flex-col justify-between shadow-sm">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-xs pb-3 border-b border-slate-100">
                      <span className="text-slate-500">Tỷ lệ hoàn tiền áp dụng:</span>
                      <span className="text-base font-extrabold text-blue-600">
                        {calculatedResult.ratePercent}%
                      </span>
                    </div>

                    <div>
                      <span className="text-xs text-slate-500 block mb-1">
                        Tiền hoàn Luvio bạn sẽ nhận:
                      </span>
                      <div className="text-3xl font-black text-orange-600 tracking-tight">
                        +{formatVND(calculatedResult.cashback)}
                      </div>
                      <span className="text-[11px] text-emerald-600 font-semibold block mt-1">
                        ✓ Rút về tài khoản ngân hàng khi số dư từ 50.000₫
                      </span>
                    </div>

                    <div className="p-3 bg-purple-50 rounded-xl border border-purple-150">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-purple-700 font-semibold">Hoa hồng giới thiệu bạn bè (10%):</span>
                        <span className="font-bold text-purple-900">+{formatVND(calculatedResult.referral)}</span>
                      </div>
                      <span className="text-[10px] text-purple-600 block mt-0.5">
                        *Nếu người bạn mời mua đơn này qua mã của bạn
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={handleActivateCashback}
                    className="w-full mt-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">shopping_cart</span>
                    Kích hoạt nhận ngay khoản hoàn tiền này
                  </button>
                </div>
              </div>
            </section>

            {/* SECTION 3: Exclusive Coupons & Voucher Deals */}
            <section className="bg-white rounded-3xl shadow-sm p-6 sm:p-8 border border-slate-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-6 bg-orange-600 rounded-full"></span>
                  <div>
                    <h2 className="text-xl font-black text-slate-900">
                      Mã giảm giá & Voucher độc quyền
                    </h2>
                    <p className="text-xs text-slate-500">
                      Có thể áp dụng cùng hoàn tiền từ Luvio để tối đa mức tiết kiệm
                    </p>
                  </div>
                </div>
                <span className="text-xs bg-orange-100 text-orange-800 px-3 py-1 rounded-full font-bold self-start sm:self-auto">
                  {merchantVouchers.length} Mã khả dụng
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {merchantVouchers.map((v) => (
                  <div
                    key={v.id}
                    className="bg-slate-50 hover:bg-slate-100/80 transition-all rounded-2xl p-5 flex flex-col justify-between border border-slate-200 relative group overflow-hidden"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${v.badgeColor}`}>
                          {v.badge}
                        </span>
                        <span className="text-[11px] text-slate-400">HSD: {v.expiry}</span>
                      </div>
                      <h3 className="text-base font-extrabold text-slate-900">{v.title}</h3>
                      <p className="text-xs text-slate-500 mt-1">{v.desc}</p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-200/80 flex flex-col gap-2">
                      <div className="bg-white p-2 rounded-xl flex items-center justify-between border border-slate-200">
                        <code className="text-xs text-blue-700 font-mono tracking-wider font-bold">
                          {v.code}
                        </code>
                        <button
                          onClick={() => handleCopy(v.code)}
                          className="text-slate-500 hover:text-blue-600 p-1 cursor-pointer"
                          title="Sao chép mã"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-[18px]">content_copy</span>
                        </button>
                      </div>
                      <button
                        onClick={() => {
                          handleCopy(v.code);
                          handleActivateCashback();
                        }}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 rounded-xl transition-colors text-center cursor-pointer"
                        type="button"
                      >
                        Sao chép & Mua ngay
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* SECTION 4: Cashback Terms & Policies with Interactive Tabs */}
            <section className="bg-white rounded-3xl shadow-sm p-6 sm:p-8 border border-slate-200">
              <div className="flex items-center gap-3 mb-6">
                <span className="w-2.5 h-6 bg-emerald-600 rounded-full"></span>
                <h2 className="text-xl font-black text-slate-900">
                  Điều kiện & Quy định nhận hoàn tiền
                </h2>
              </div>

              {/* Tab Navigation */}
              <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-2xl mb-6 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setActivePolicyTab('steps')}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    activePolicyTab === 'steps'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">verified</span>
                  Các bước để được hoàn tiền
                </button>
                <button
                  type="button"
                  onClick={() => setActivePolicyTab('exceptions')}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    activePolicyTab === 'exceptions'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">cancel</span>
                  Trường hợp không hợp lệ
                </button>
                <button
                  type="button"
                  onClick={() => setActivePolicyTab('timeline')}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    activePolicyTab === 'timeline'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">timeline</span>
                  Thời gian đối soát & Rút tiền
                </button>
              </div>

              {/* Tab Pane 1: Steps */}
              {activePolicyTab === 'steps' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-150">
                    <span className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                      1
                    </span>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">Bắt đầu từ Luvio</h4>
                      <p className="text-xs text-slate-600 mt-1">
                        Bấm nút <em>"Kích hoạt hoàn tiền"</em> trên trang đối tác Luvio trước mỗi phiên mua sắm để hệ thống ghi nhận Click ID tracking.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-150">
                    <span className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center font-bold text-sm shrink-0">
                      2
                    </span>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">Thêm giỏ hàng & Đặt hàng</h4>
                      <p className="text-xs text-slate-600 mt-1">
                        Sau khi chuyển sang trang/ứng dụng đối tác, thêm sản phẩm vào giỏ và hoàn tất thanh toán trong cùng phiên duyệt web.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-150">
                    <span className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                      3
                    </span>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">Giữ kết nối thông suốt</h4>
                      <p className="text-xs text-slate-600 mt-1">
                        Không sử dụng tab ẩn danh (Incognito) hoặc tiện ích chặn quảng cáo (AdBlock) để tránh gián đoạn liên kết affiliate.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-150">
                    <span className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                      4
                    </span>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">Nhận tiền vào ví Luvio</h4>
                      <p className="text-xs text-slate-600 mt-1">
                        Đơn được ghi nhận tạm tính sau 15 - 60 phút. Sau khi đối tác xác nhận giao hàng thành công, tiền chuyển sang khả dụng để rút.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab Pane 2: Exceptions */}
              {activePolicyTab === 'exceptions' && (
                <div className="bg-rose-50/80 p-5 rounded-2xl border border-rose-200 flex items-start gap-3">
                  <span className="material-symbols-outlined text-rose-600 text-[24px] shrink-0 mt-0.5">
                    warning
                  </span>
                  <div className="text-xs text-slate-700 space-y-2">
                    <h4 className="font-bold text-rose-900 text-sm">
                      Những trường hợp không đủ điều kiện hoàn tiền:
                    </h4>
                    <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
                      <li>Khách hàng hủy đơn, đổi trả hàng hoặc tranh chấp hoàn tiền với người bán.</li>
                      <li>Sản phẩm đã được thêm sẵn vào giỏ hàng từ trước khi bấm liên kết từ Luvio.</li>
                      <li>Click vào banner quảng cáo khác (Google, Facebook, KOC Affiliate) trước khi bấm thanh toán.</li>
                      <li>Đơn hàng vi phạm chính sách gian lận, đầu cơ tích trữ của sàn đối tác.</li>
                      <li>Danh mục loại trừ: thẻ nạp điện thoại, thanh toán hóa đơn tiện ích hoặc thẻ quà tặng điện tử.</li>
                    </ul>
                  </div>
                </div>
              )}

              {/* Tab Pane 3: Timeline */}
              {activePolicyTab === 'timeline' && (
                <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                  <div className="relative">
                    <span className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-blue-600 ring-4 ring-blue-100"></span>
                    <h4 className="font-bold text-slate-900 text-sm">Ghi nhận tạm tính (15 - 60 phút)</h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Hệ thống Luvio nhận webhook từ đối tác và hiển thị giao dịch ở trạng thái "Chờ xác nhận" (PENDING).
                    </p>
                  </div>

                  <div className="relative">
                    <span className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-amber-500 ring-4 ring-amber-100"></span>
                    <h4 className="font-bold text-slate-900 text-sm">Thời gian đối soát đối tác (30 - 45 ngày)</h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Đối tác kiểm tra hoàn tất đơn hàng, vượt qua thời hạn khiếu nại đổi trả và gửi danh sách quyết toán.
                    </p>
                  </div>

                  <div className="relative">
                    <span className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-emerald-600 ring-4 ring-emerald-100"></span>
                    <h4 className="font-bold text-slate-900 text-sm">Khả dụng & Cho phép rút tiền</h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Tiền chuyển vào số dư khả dụng (AVAILABLE). Bạn có thể gửi yêu cầu rút tiền miễn phí về bất kỳ ngân hàng nào tại Việt Nam từ 50.000₫.
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* SECTION 5: Real-time Shopper Activity Proof */}
            <section className="bg-slate-50 rounded-3xl p-6 border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-600 text-[20px]">trending_up</span>
                  <span className="font-black text-slate-900 text-sm">
                    Giao dịch vừa được ghi nhận hoàn tiền qua Luvio
                  </span>
                </div>
                <span className="text-xs text-slate-400">Cập nhật theo thời gian thực</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white p-3.5 rounded-2xl flex items-center gap-3 shadow-xs border border-slate-150">
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-xs">
                    TH
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-900 truncate">Thu Thảo (Hà Nội)</div>
                    <div className="text-xs text-emerald-600 font-bold truncate">+64.800₫ • 3 phút trước</div>
                  </div>
                </div>

                <div className="bg-white p-3.5 rounded-2xl flex items-center gap-3 shadow-xs border border-slate-150">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center shrink-0 text-xs">
                    MQ
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-900 truncate">Minh Quân (TP.HCM)</div>
                    <div className="text-xs text-emerald-600 font-bold truncate">+148.000₫ • 7 phút trước</div>
                  </div>
                </div>

                <div className="bg-white p-3.5 rounded-2xl flex items-center gap-3 shadow-xs border border-slate-150">
                  <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-700 font-bold flex items-center justify-center shrink-0 text-xs">
                    NA
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-900 truncate">Ngọc Ánh (Đà Nẵng)</div>
                    <div className="text-xs text-emerald-600 font-bold truncate">+28.500₫ • 12 phút trước</div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Right Sidebar (4 cols) */}
          <aside className="lg:col-span-4 flex flex-col gap-6 sticky top-44">
            {/* Action Summary Card Widget */}
            <div className="bg-white rounded-3xl shadow-sm p-6 border border-slate-200 flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-blue-600 text-[24px]">verified</span>
                <h3 className="font-black text-slate-900 text-base">Mua sắm an toàn qua Luvio</h3>
              </div>

              <ul className="flex flex-col gap-2.5 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-emerald-600 text-[18px] shrink-0">
                    check_circle
                  </span>
                  <span>Ghi nhận đơn hàng tự động thông qua Click ID bảo mật.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-emerald-600 text-[18px] shrink-0">
                    check_circle
                  </span>
                  <span>Bảo vệ quyền lợi hoàn tiền 100% với hệ thống đối soát tự động.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-emerald-600 text-[18px] shrink-0">
                    check_circle
                  </span>
                  <span>Rút tiền miễn phí (0đ phí giao dịch) về tài khoản ngân hàng.</span>
                </li>
              </ul>

              <div className="p-3 bg-blue-50 rounded-xl flex items-center justify-between border border-blue-150">
                <span className="text-xs text-slate-700">Đánh giá độ uy tín:</span>
                <div className="flex items-center gap-1 text-xs font-bold text-blue-700">
                  <span className="material-symbols-outlined text-[16px] text-blue-700">security</span>
                  <span>99.8% thành công</span>
                </div>
              </div>

              <button
                onClick={handleActivateCashback}
                className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm py-3.5 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                type="button"
              >
                <span className="material-symbols-outlined text-[20px]">shopping_cart_checkout</span>
                <span>Mở {currentMerchant.name} ngay</span>
              </button>
            </div>

            {/* SIMILAR STORES SECTION */}
            <div className="bg-white rounded-3xl shadow-sm p-6 border border-slate-200 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h3 className="font-black text-slate-900 text-sm">Thương hiệu đối tác cùng ngành</h3>
                <span className="text-xs text-slate-400">Gợi ý</span>
              </div>

              <div className="flex flex-col gap-2.5">
                {similarMerchants.map((m) => (
                  <button
                    key={m._id}
                    onClick={() => handleSelectMerchant(m.slug)}
                    className="p-3 bg-slate-50 hover:bg-blue-50/60 rounded-2xl flex items-center justify-between transition-all group border border-slate-150 cursor-pointer text-left w-full"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center p-1 shadow-xs border border-slate-100 group-hover:scale-105 transition-transform">
                        <img
                          src={m.logo}
                          alt={m.name}
                          className="max-h-full max-w-full object-contain"
                          onError={(e) => handleLogoError(e, m.name)}
                        />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">{m.name}</div>
                        <div className="text-[11px] text-slate-400">{m.category}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-extrabold text-orange-600">{m.displayCashback}</div>
                      <div className="text-[10px] text-slate-400">Hoàn tiền</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Download App Mini Banner */}
            <div className="bg-slate-50 rounded-3xl p-5 border border-slate-200 flex items-center gap-4">
              <div className="w-14 h-14 bg-white rounded-2xl p-2 flex items-center justify-center shrink-0 shadow-xs border border-slate-200">
                <span className="material-symbols-outlined text-blue-600 text-[32px]">qr_code_2</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-900">Cài App Luvio Mobile</span>
                <span className="text-[11px] text-slate-500 mt-0.5 leading-tight">
                  Nhận thông báo hoàn tiền & theo dõi đơn hàng tức thì trên điện thoại.
                </span>
                <span className="text-[11px] text-blue-600 font-bold mt-1 inline-flex items-center gap-0.5">
                  Quét QR để nhận mã <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
                </span>
              </div>
            </div>
          </aside>
        </div>

        {/* FAQ Accordion Subsection */}
        <section className="mt-12 bg-white rounded-3xl shadow-sm p-6 sm:p-8 border border-slate-200">
          <div className="flex items-center gap-3 mb-6">
            <span className="w-2.5 h-6 bg-blue-600 rounded-full"></span>
            <h2 className="text-xl font-black text-slate-900">
              Câu hỏi thường gặp khi mua hàng qua Luvio
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-5 bg-slate-50 rounded-2xl border border-slate-150">
              <h4 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                <span className="material-symbols-outlined text-blue-600 text-[18px]">help_outline</span>
                Tôi có thể sử dụng mã giảm giá của sàn cùng hoàn tiền không?
              </h4>
              <p className="text-slate-600 mt-2 leading-relaxed">
                Hoàn toàn được! Bạn vẫn áp dụng voucher Freeship, Shopee Xu và mã giảm giá của shop như bình thường. Tiền hoàn Luvio sẽ được tính trên giá trị thực tế sau khi trừ khuyến mãi.
              </p>
            </div>

            <div className="p-5 bg-slate-50 rounded-2xl border border-slate-150">
              <h4 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                <span className="material-symbols-outlined text-blue-600 text-[18px]">help_outline</span>
                Sau bao lâu thì đơn hàng của tôi hiển thị trên Luvio?
              </h4>
              <p className="text-slate-600 mt-2 leading-relaxed">
                Thời gian trung bình để đối tác gửi thông báo đơn hàng sang Luvio là từ 15 đến 60 phút. Trong các dịp Siêu Sale lớn (11.11, 12.12), thời gian có thể kéo dài tối đa 24 giờ.
              </p>
            </div>

            <div className="p-5 bg-slate-50 rounded-2xl border border-slate-150">
              <h4 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                <span className="material-symbols-outlined text-blue-600 text-[18px]">help_outline</span>
                Tại sao đơn hàng của tôi bị hủy hoặc từ chối hoàn tiền?
              </h4>
              <p className="text-slate-600 mt-2 leading-relaxed">
                Nguyên nhân thường gặp gồm: đơn hàng bị hủy hoặc hoàn trả trên ứng dụng đối tác, bạn chuyển sang trình duyệt khác giữa chừng, hoặc đơn hàng chứa sản phẩm trong danh mục loại trừ.
              </p>
            </div>

            <div className="p-5 bg-slate-50 rounded-2xl border border-slate-150">
              <h4 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                <span className="material-symbols-outlined text-blue-600 text-[18px]">help_outline</span>
                Hạn mức tối thiểu để rút tiền về ngân hàng là bao nhiêu?
              </h4>
              <p className="text-slate-600 mt-2 leading-relaxed">
                Chỉ từ 50.000₫ số dư khả dụng, bạn có thể gửi yêu cầu rút tiền miễn phí về bất kỳ ngân hàng nội địa nào tại Việt Nam (Vietcombank, MB Bank, Techcombank, ACB, v.v.).
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
