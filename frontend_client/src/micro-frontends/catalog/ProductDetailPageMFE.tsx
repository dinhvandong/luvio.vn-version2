import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  getProductById,
  getProductsByCategory,
  CategoryProduct,
  getEquivalentProduct,
} from './category-products.data';
import { getRestaurantOrBrand } from './restaurant-brands.data';
import { CartService } from './cart-service';
import { eventBus, MFE_EVENTS } from '../shared/event-bus.ts';
import { handleImageError } from '../../utils/imageUtils';
import { SocialShareModal } from '../../components/SocialShareModal';
import { VietQRPaymentModal } from '../../components/VietQRPaymentModal';
import { ProductReviewModal } from '../../components/ProductReviewModal';
import { Review } from '../../types';

interface ProductDetailPageMFEProps {
  onPurchaseSuccess?: () => void;
}

export const ProductDetailPageMFE: React.FC<ProductDetailPageMFEProps> = ({
  onPurchaseSuccess,
}) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const product = id ? getProductById(id) : null;

  // Active state
  const [quantity, setQuantity] = useState<number>(1);
  const [paymentMethod, setPaymentMethod] = useState<'instant' | 'cod' | 'debit_card'>('instant');
  const [transferNote, setTransferNote] = useState<string>('');
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [activeBottomTab, setActiveBottomTab] = useState<'reviews' | 'description' | 'policy'>('reviews');

  // Reviews state
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewFilter, setReviewFilter] = useState<number | 'all'>('all');
  const [reviewStats, setReviewStats] = useState<{
    averageRating: number;
    totalApproved: number;
    breakdown: Record<number, number>;
  } | null>(null);

  // Modals & Feedback
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [addedToast, setAddedToast] = useState(false);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [purchaseSuccess, setPurchaseSuccess] = useState<any | null>(null);

  // Initialize selected options when product loads
  useEffect(() => {
    if (product?.options) {
      const initial: Record<string, string> = {};
      product.options.forEach((opt) => {
        if (opt.values.length > 0) {
          initial[opt.name] = opt.values[0];
        }
      });
      setSelectedOptions(initial);
    }
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product]);

  // Load reviews from API
  const loadReviews = async () => {
    if (!product) return;
    try {
      let userId = '';
      try {
        const stored = localStorage.getItem('luvio_user');
        if (stored) userId = JSON.parse(stored)._id || '';
      } catch {}
      const res = await fetch(
        `/api/v1/reviews?productId=${product.id}&merchantSlug=${product.brandSlug}&userId=${userId}`
      );
      const json = await res.json();
      if (json.data) {
        setReviews(json.data);
      }
      if (json.stats) {
        setReviewStats(json.stats);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadReviews();
    const unsub = eventBus.subscribe(MFE_EVENTS.DATA_REFRESH_REQUESTED, loadReviews);
    return unsub;
  }, [product]);

  if (!product) {
    return (
      <div className="max-w-[1280px] mx-auto px-gutter py-20 text-center">
        <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-3xl mx-auto flex items-center justify-center mb-4 border border-rose-100 shadow-sm">
          <span className="material-symbols-outlined text-[40px]">inventory_2</span>
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-2">Không tìm thấy sản phẩm</h2>
        <p className="text-sm text-slate-500 mb-6 max-w-md mx-auto">
          Sản phẩm bạn đang tìm kiếm có thể đã tạm hết hàng hoặc đường dẫn không hợp lệ.
        </p>
        <button
          onClick={() => navigate('/')}
          className="px-6 py-2.5 bg-primary text-white text-sm font-bold rounded-xl shadow-md hover:bg-primary-container transition-all cursor-pointer"
        >
          Trở về Trang Chủ
        </button>
      </div>
    );
  }

  const restaurantInfo = getRestaurantOrBrand(product.brandSlug);
  const equivalentRec = getEquivalentProduct(product);
  const relatedProducts = getProductsByCategory(product.category)
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(Math.round(num)) + '₫';
  };

  const totalSale = product.salePrice * quantity;
  const totalCashback = Math.round(product.cashbackAmount * quantity);
  const totalEffective = totalSale - totalCashback;

  const handleAddToCart = () => {
    CartService.addToCart({
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      merchantName: product.brandName,
      merchantSlug: product.brandSlug,
      image: product.image,
      price: product.salePrice,
      originalPrice: product.originalPrice,
      cashbackRate: product.cashbackRate,
      cashbackAmount: product.cashbackAmount,
      quantity,
      selectedOptions,
      channel: product.channel,
      inStock: product.inStock,
    });
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 3000);
  };

  const handleDirectPurchase = async () => {
    if (paymentMethod === 'instant') {
      setIsQrModalOpen(true);
      return;
    }

    setIsPurchasing(true);
    try {
      const baseLabel =
        paymentMethod === 'cod'
          ? 'Thanh toán khi nhận hàng (COD)'
          : 'Thẻ ghi nợ (Visa/NAPAS)';
      const paymentLabel = transferNote.trim()
        ? `${baseLabel} • Ghi chú: ${transferNote.trim()}`
        : baseLabel;

      const res = await fetch('/api/v1/tracking/simulate-purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          merchantId: `m_${product.brandSlug}`,
          merchantName: product.brandName,
          gmv: totalSale,
          productName: product.name,
          quantity,
          paymentMethod,
          paymentLabel,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setPurchaseSuccess(data.transaction);
        eventBus.emit(MFE_EVENTS.PURCHASE_SIMULATED, {
          productName: product.name,
          cashback: totalCashback,
        });
        eventBus.emit(MFE_EVENTS.DATA_REFRESH_REQUESTED);
        if (onPurchaseSuccess) onPurchaseSuccess();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsPurchasing(false);
    }
  };

  const filteredReviews = reviews.filter((r) => {
    if (reviewFilter === 'all') return true;
    return r.rating === reviewFilter;
  });

  const avgRating = reviewStats?.averageRating || product.rating || 5.0;
  const totalReviewsCount = reviewStats?.totalApproved ?? (reviews.length || product.reviewCount || 1);

  return (
    <div className="w-full bg-[#f8faff] min-h-screen py-6 sm:py-10">
      <div className="max-w-[1280px] mx-auto px-gutter">
        {/* Breadcrumb Navigation & Back Button */}
        <div className="flex items-center justify-between gap-3 mb-6">
          <nav className="flex items-center gap-1.5 text-xs text-slate-500 overflow-x-auto whitespace-nowrap py-1">
            <Link to="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <span className="material-symbols-outlined text-[15px]">home</span>
              <span>Trang chủ</span>
            </Link>
            <span className="text-slate-300">/</span>
            <Link
              to={`/category/${product.category}`}
              className="hover:text-primary transition-colors capitalize"
            >
              Danh mục {product.category}
            </Link>
            <span className="text-slate-300">/</span>
            <Link
              to={`/brand/${product.brandSlug}`}
              className="hover:text-primary transition-colors font-semibold"
            >
              {product.brandName}
            </Link>
            <span className="text-slate-300">/</span>
            <span className="text-slate-900 font-bold truncate max-w-[200px] sm:max-w-xs">
              {product.name}
            </span>
          </nav>

          <button
            type="button"
            onClick={() => {
              if (window.history.length > 2) {
                navigate(-1);
              } else {
                navigate(`/category/${product.category}`);
              }
            }}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-primary bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs hover:shadow-xs transition-all cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Quay lại</span>
          </button>
        </div>

        {/* Main Product Card 2-Column Grid */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden mb-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-8">
            {/* Left Column: Visual Gallery & Partner Info */}
            <div className="lg:col-span-5 space-y-6">
              <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-slate-50 border border-slate-150 shadow-inner group">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={handleImageError}
                />
                {/* Badges */}
                <div className="absolute top-3.5 left-3.5 flex flex-col gap-1.5 z-10">
                  <span className="px-3 py-1 rounded-full bg-secondary text-white text-xs font-black shadow-md flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">bolt</span>
                    Hoàn {product.cashbackRate}%
                  </span>
                  {product.originalPrice > product.salePrice && (
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[11px] font-bold shadow-xs">
                      -{Math.round(((product.originalPrice - product.salePrice) / product.originalPrice) * 100)}%
                    </span>
                  )}
                </div>

                {/* Channel Icon */}
                <div className="absolute bottom-3.5 left-3.5 z-10">
                  <span className="bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5 border border-white/20">
                    <span className="material-symbols-outlined text-[14px]">{product.channelIcon}</span>
                    <span>{product.channelBadge}</span>
                  </span>
                </div>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5">
                {product.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-blue-50/80 text-primary text-xs font-bold border border-blue-100"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              {/* Verified Merchant / Partner Card */}
              <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200">
                <div className="flex items-center justify-between gap-3 mb-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-black text-sm border border-primary/20 shrink-0">
                      {product.brandLogoText || product.brandName.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5 truncate">
                        <span className="truncate">{product.brandName}</span>
                        <span className="material-symbols-outlined text-[16px] text-emerald-600 shrink-0" title="Đối tác xác minh">verified</span>
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        Đối tác thương hiệu chính thức Luvio
                      </div>
                    </div>
                  </div>

                  <Link
                    to={`/brand/${product.brandSlug}`}
                    className="text-xs font-bold text-primary hover:text-white bg-white hover:bg-primary px-3 py-1.5 rounded-xl border border-primary/30 shadow-2xs transition-all shrink-0"
                  >
                    Xem shop →
                  </Link>
                </div>

                {restaurantInfo?.address && (
                  <div className="pt-2.5 border-t border-slate-200/80 text-xs text-slate-600 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[14px] text-slate-400 shrink-0">location_on</span>
                      <span className="truncate">{restaurantInfo.address}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="text-emerald-700 font-bold flex items-center gap-1">
                        <span className="material-symbols-outlined text-[13px]">schedule</span>
                        {restaurantInfo.openHours.split('(')[0]}
                      </span>
                      <Link to={`/directions`} className="text-primary font-bold hover:underline">
                        Chỉ đường tới quầy →
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* Safe Shopping Guarantee */}
              <div className="p-3.5 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl flex items-center gap-3 text-xs text-emerald-900">
                <span className="material-symbols-outlined text-[24px] text-emerald-600 shrink-0">verified_user</span>
                <div>
                  <div className="font-extrabold text-[12px]">Bảo Vệ Hoàn Tiền 100% Luvio Care</div>
                  <div className="text-[11px] text-emerald-800 leading-snug">
                    Khớp lệnh Napas 24/7 tự động. Đảm bảo quyền lợi hoàn tiền thật minh bạch và hỗ trợ khiếu nại trọn vẹn.
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Pricing, Buy Box, Quantity & Options */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div>
                {/* Brand & Category row */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <Link
                    to={`/brand/${product.brandSlug}`}
                    className="text-xs font-extrabold text-primary uppercase tracking-wider flex items-center gap-1 hover:underline"
                  >
                    <span className="material-symbols-outlined text-[15px]">storefront</span>
                    <span>{product.brandName}</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setIsShareModalOpen(true)}
                    className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-primary font-semibold cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">share</span>
                    <span>Chia sẻ</span>
                  </button>
                </div>

                {/* Main Product Name */}
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 leading-snug mb-3">
                  {product.name}
                </h1>

                {/* Star Rating & Action Row */}
                <div className="flex items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-100 flex-wrap">
                  <div className="flex items-center gap-2.5 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveBottomTab('reviews');
                        const el = document.getElementById('product-tabs-section');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="flex items-center text-amber-500 font-extrabold gap-1 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200 cursor-pointer hover:bg-amber-100 transition-colors"
                      title="Xem danh sách đánh giá"
                    >
                      <span className="material-symbols-outlined text-[16px]">star</span>
                      <span className="text-sm font-black text-amber-600">{avgRating}</span>
                      <span className="text-slate-600 font-medium">({totalReviewsCount} đánh giá)</span>
                    </button>
                    <span className="text-slate-300">•</span>
                    <span className="text-slate-600 font-medium">Đã bán {product.soldCount}</span>
                    <span className="text-slate-300">•</span>
                    <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold">
                      {product.inStock ? 'Còn hàng' : 'Tạm hết'}
                    </span>
                  </div>

                  {/* Review Button */}
                  <button
                    type="button"
                    onClick={() => setIsReviewModalOpen(true)}
                    className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <span className="material-symbols-outlined text-[16px] text-amber-600">rate_review</span>
                    <span>Đánh giá sản phẩm</span>
                  </button>
                </div>

                {/* Price Breakdown Hero Box */}
                <div className="bg-gradient-to-br from-emerald-50/90 via-blue-50/50 to-slate-50 p-4 sm:p-5 rounded-3xl border border-emerald-200/80 mb-5">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 mb-3">
                    <div>
                      <div className="text-xs text-slate-500 font-medium mb-0.5">Giá thanh toán tại đối tác:</div>
                      <div className="flex items-baseline gap-2.5">
                        <span className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
                          {formatVND(totalSale)}
                        </span>
                        {product.originalPrice > product.salePrice && (
                          <span className="text-sm text-slate-400 line-through">
                            {formatVND(product.originalPrice * quantity)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="sm:text-right bg-emerald-100/70 sm:bg-transparent p-2 sm:p-0 rounded-xl">
                      <div className="text-xs text-emerald-800 font-bold">Ví Luvio hoàn lại:</div>
                      <span className="text-lg sm:text-xl font-black text-emerald-600 flex items-center sm:justify-end gap-1 font-mono">
                        <span className="material-symbols-outlined text-[18px]">account_balance_wallet</span>
                        +{formatVND(totalCashback)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-emerald-200/60 flex items-center justify-between text-xs sm:text-sm">
                    <span className="text-slate-700 font-bold">Chi phí thực tế sau khi nhận hoàn tiền:</span>
                    <span className="font-black text-primary bg-white px-3 py-1 rounded-xl border border-primary/20 shadow-2xs text-sm sm:text-base font-mono">
                      Chỉ {formatVND(totalEffective)}
                    </span>
                  </div>
                </div>

                {/* Short Description & Key Features */}
                <div className="space-y-3 mb-5">
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {product.description}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {product.features.map((feat, i) => (
                      <div key={i} className="flex items-center gap-1.5 text-xs text-slate-700">
                        <span className="material-symbols-outlined text-emerald-600 text-[15px] shrink-0">check_circle</span>
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Options Selection (e.g. Size / Color) */}
                {product.options && product.options.length > 0 && (
                  <div className="space-y-3 mb-5">
                    {product.options.map((opt) => (
                      <div key={opt.name}>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {opt.name}: <span className="text-primary font-bold">{selectedOptions[opt.name]}</span>
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {opt.values.map((val) => {
                            const isSelected = selectedOptions[opt.name] === val;
                            return (
                              <button
                                key={val}
                                type="button"
                                onClick={() => setSelectedOptions({ ...selectedOptions, [opt.name]: val })}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                  isSelected
                                    ? 'border-primary bg-primary text-white shadow-xs'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                                }`}
                              >
                                {val}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Quantity Selector */}
                <div className="flex items-center justify-between py-3 mb-5 border-y border-slate-100">
                  <span className="text-xs font-bold text-slate-700">Số lượng đặt:</span>
                  <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50 shadow-2xs">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                      className="w-9 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-200 disabled:opacity-30 cursor-pointer font-bold"
                    >
                      -
                    </button>
                    <span className="w-12 text-center text-xs font-black text-slate-800 font-mono">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-9 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-200 cursor-pointer font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Payment Method Selector */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2.5 mb-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px] text-primary">payments</span>
                      <span>Hình thức thanh toán:</span>
                    </span>
                    <span className="text-[10px] text-primary font-bold bg-primary/10 px-2 py-0.5 rounded-full">
                      Khớp lệnh 24/7
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('instant')}
                      className={`p-2.5 rounded-xl border cursor-pointer transition-all ${
                        paymentMethod === 'instant'
                          ? 'border-blue-600 bg-blue-50 text-blue-900 font-black shadow-2xs ring-1 ring-blue-500'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <div className="text-xs flex items-center justify-center gap-1 font-bold">
                        <span>⚡</span>
                        <span>VietQR 24/7</span>
                      </div>
                      <div className="text-[9px] text-slate-500 mt-0.5">Khớp tức thì</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cod')}
                      className={`p-2.5 rounded-xl border cursor-pointer transition-all ${
                        paymentMethod === 'cod'
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-black shadow-2xs ring-1 ring-emerald-500'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <div className="text-xs flex items-center justify-center gap-1 font-bold">
                        <span>🚚</span>
                        <span>COD tiền mặt</span>
                      </div>
                      <div className="text-[9px] text-slate-500 mt-0.5">Khi nhận hàng</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('debit_card')}
                      className={`p-2.5 rounded-xl border cursor-pointer transition-all ${
                        paymentMethod === 'debit_card'
                          ? 'border-purple-600 bg-purple-50 text-purple-900 font-black shadow-2xs ring-1 ring-purple-500'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <div className="text-xs flex items-center justify-center gap-1 font-bold">
                        <span>💳</span>
                        <span>Thẻ ngân hàng</span>
                      </div>
                      <div className="text-[9px] text-slate-500 mt-0.5">Visa / NAPAS</div>
                    </button>
                  </div>

                  <div className="text-[11px] text-slate-600 pt-1.5 border-t border-slate-200/70">
                    {paymentMethod === 'instant' && '⚡ Quét mã VietQR khớp lệnh tự động qua Napas 24/7 & nhận hoàn tiền vào Ví Luvio.'}
                    {paymentMethod === 'cod' && '🚚 Kiểm tra hàng hóa trước khi thanh toán tiền mặt cho shipper (Miễn phí COD 0đ).'}
                    {paymentMethod === 'debit_card' && '💳 Thẻ ATM nội địa NAPAS / Visa Debit bảo mật mã OTP ngân hàng chuẩn PCI-DSS.'}
                  </div>
                </div>

                {/* Ghi Chú Chuyển Khoản & Đơn Hàng */}
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 space-y-1.5 mb-6">
                  <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px] text-primary">edit_note</span>
                      <span>Ghi chú chuyển khoản / Đơn hàng:</span>
                    </span>
                    <span className="text-[10px] text-slate-400 font-normal">Tự động gắn vào mã VietQR</span>
                  </label>
                  <input
                    type="text"
                    value={transferNote}
                    onChange={(e) => setTransferNote(e.target.value)}
                    placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi giao, SĐT người nhận..."
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-primary text-slate-800 placeholder:text-slate-400 shadow-2xs"
                  />
                  <div className="flex flex-wrap gap-1.5 items-center text-[10px] pt-1">
                    <span className="text-slate-400">Gợi ý nhanh:</span>
                    {['Giao giờ hành chính', 'Gọi trước khi giao', 'Hàng dễ vỡ'].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setTransferNote(preset)}
                        className={`px-2 py-0.5 rounded-md border text-[10px] transition-colors cursor-pointer ${
                          transferNote === preset
                            ? 'bg-blue-600 text-white border-blue-600 font-bold'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons Bar */}
              <div className="pt-4 border-t border-slate-150 flex flex-col sm:flex-row items-center gap-3">
                {/* Add to Cart Button */}
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="w-full sm:w-auto py-3 px-5 rounded-2xl border-2 border-primary text-primary hover:bg-primary/5 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-95"
                >
                  <span className="material-symbols-outlined text-[18px]">add_shopping_cart</span>
                  <span>Thêm vào giỏ</span>
                </button>

                {/* VietQR button if instant */}
                {paymentMethod === 'instant' && (
                  <button
                    type="button"
                    onClick={() => setIsQrModalOpen(true)}
                    className="w-full sm:w-auto py-3 px-4 rounded-2xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                    title="Mở mã QR kích thước lớn để chuyển khoản"
                  >
                    <span className="material-symbols-outlined text-[18px]">qr_code_2</span>
                    <span>Quét mã VietQR</span>
                  </button>
                )}

                {/* Primary Buy Now Button */}
                <button
                  type="button"
                  disabled={isPurchasing}
                  onClick={handleDirectPurchase}
                  className="w-full flex-1 py-3.5 px-6 rounded-2xl text-white text-sm font-black shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 bg-gradient-to-r from-blue-600 via-primary to-indigo-600 disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
                  <span>
                    {isPurchasing ? 'Đang xử lý đơn...' : 'Đặt mua ngay'}
                  </span>
                  <span className="text-xs font-semibold bg-white/20 px-2 py-0.5 rounded-full font-mono">
                    +{formatVND(totalCashback)}
                  </span>
                </button>
              </div>

              {/* SECTION: EQUIVALENT PRODUCT RECOMMENDATION */}
              {equivalentRec && (
                <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-amber-50/95 via-orange-50/60 to-blue-50/80 border-2 border-amber-300 shadow-xs relative overflow-hidden">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-4 bg-amber-500 rounded-full"></span>
                      <span className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px] text-amber-600">compare_arrows</span>
                        Gợi ý 1 sản phẩm tương đương
                      </span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-black shadow-xs">
                      {equivalentRec.badge}
                    </span>
                  </div>

                  <div className="bg-white rounded-xl p-3 sm:p-3.5 border border-amber-200/90 shadow-2xs flex flex-col sm:flex-row items-center gap-3.5">
                    <div className="relative w-18 h-18 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-slate-50 shrink-0 border border-slate-200 group">
                      <img
                        src={equivalentRec.product.image}
                        alt={equivalentRec.product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        onError={handleImageError}
                      />
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 bg-secondary text-white text-[9px] font-black rounded-md shadow-xs">
                        Hoàn {equivalentRec.product.cashbackRate}%
                      </span>
                    </div>

                    <div className="flex-1 min-w-0 text-center sm:text-left">
                      <div className="text-[10px] font-bold text-slate-500 flex items-center justify-center sm:justify-start gap-1">
                        <span>{equivalentRec.product.brandName}</span>
                        <span className="material-symbols-outlined text-[13px] text-emerald-600">verified</span>
                      </div>
                      <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 line-clamp-1">
                        {equivalentRec.product.name}
                      </h4>
                      <div className="flex items-center justify-center sm:justify-start gap-2 mt-1">
                        <span className="text-sm font-black text-slate-900 font-mono">
                          {formatVND(equivalentRec.product.salePrice)}
                        </span>
                        <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200/60">
                          +Hoàn {formatVND(equivalentRec.product.cashbackAmount)}
                        </span>
                      </div>
                      <div className="text-[11px] text-amber-900 font-semibold mt-1 flex items-center justify-center sm:justify-start gap-1">
                        <span className="material-symbols-outlined text-[14px] text-amber-600 shrink-0">tips_and_updates</span>
                        <span>{equivalentRec.reason}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        navigate(`/product/${equivalentRec.product.id}`);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-black shadow-xs hover:shadow-md transition-all shrink-0 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Xem ngay</span>
                      <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tab Sections Below the Fold */}
        <div id="product-tabs-section" className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 mb-12">
          {/* Tab Selector */}
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3 mb-6 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveBottomTab('reviews')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                activeBottomTab === 'reviews'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 bg-slate-100'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">reviews</span>
              <span>Đánh giá &amp; Bình luận ({reviews.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveBottomTab('description')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                activeBottomTab === 'description'
                  ? 'bg-primary text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 bg-slate-100'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">description</span>
              <span>Thông số &amp; Chi tiết</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveBottomTab('policy')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                activeBottomTab === 'policy'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 bg-slate-100'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">verified</span>
              <span>Chính sách hoàn tiền Luvio</span>
            </button>
          </div>

          {/* Tab Content 1: Reviews & Comments */}
          {activeBottomTab === 'reviews' && (
            <div className="space-y-6">
              {/* Review Overview Banner */}
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4 text-center sm:text-left">
                  <div className="text-4xl sm:text-5xl font-black text-amber-600 font-mono">
                    {avgRating}
                  </div>
                  <div>
                    <div className="flex items-center text-amber-400 mb-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <span key={s} className="material-symbols-outlined text-[20px]">
                          star
                        </span>
                      ))}
                    </div>
                    <div className="text-xs text-slate-600">
                      Dựa trên <strong>{totalReviewsCount}</strong> đánh giá xác thực từ người mua hàng
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsReviewModalOpen(true)}
                  className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-2 shrink-0"
                >
                  <span className="material-symbols-outlined text-[18px]">rate_review</span>
                  <span>Viết đánh giá sản phẩm</span>
                </button>
              </div>

              {/* Star Filters */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
                <button
                  type="button"
                  onClick={() => setReviewFilter('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    reviewFilter === 'all'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Tất cả ({reviews.length})
                </button>
                {[5, 4, 3, 2, 1].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewFilter(star)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                      reviewFilter === star
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <span>{star}</span>
                    <span className="material-symbols-outlined text-[14px]">star</span>
                  </button>
                ))}
              </div>

              {/* Review Cards List */}
              <div className="space-y-4 divide-y divide-slate-100">
                {filteredReviews.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 text-xs sm:text-sm">
                    Chưa có đánh giá nào ở mức sao này. Hãy là người đầu tiên nhận xét sản phẩm!
                  </div>
                ) : (
                  filteredReviews.map((r) => (
                    <div key={r._id} className="pt-4 first:pt-0 space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-black text-xs uppercase">
                            {r.userName?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <div className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5">
                              <span>{r.userName}</span>
                              <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.2 rounded-full font-semibold">
                                ✓ Đã mua hàng
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {new Date(r.createdAt).toLocaleDateString('vi-VN')}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center text-amber-400">
                          {Array.from({ length: r.rating }).map((_, idx) => (
                            <span key={idx} className="material-symbols-outlined text-[15px]">
                              star
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Tags */}
                      {r.tags && r.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {r.tags.map((t, idx) => (
                            <span key={idx} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium">
                              #{t}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Comment body */}
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50/70 p-3.5 rounded-2xl border border-slate-150">
                        {r.comment}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Tab Content 2: Description & Specifications */}
          {activeBottomTab === 'description' && (
            <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed max-w-3xl">
              <h3 className="text-base font-bold text-slate-900">Chi tiết sản phẩm</h3>
              <p>{product.description}</p>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mt-4">Điểm nổi bật:</h4>
              <ul className="space-y-2 list-disc list-inside text-slate-600">
                {product.features.map((feat, i) => (
                  <li key={i}>{feat}</li>
                ))}
              </ul>
              <div className="pt-4 border-t border-slate-200 text-xs text-slate-500">
                Khu vực áp dụng: <strong>{product.location}</strong> • Kênh bán: <strong>{product.channelBadge}</strong>
              </div>
            </div>
          )}

          {/* Tab Content 3: Cashback Policy */}
          {activeBottomTab === 'policy' && (
            <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed max-w-3xl">
              <h3 className="text-base font-bold text-slate-900">Quy trình tích lũy và đối soát hoàn tiền Luvio</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                  <div className="font-bold text-slate-900">1. Đặt mua và khớp lệnh</div>
                  <p className="text-xs text-slate-600">
                    Khoản hoàn tiền <strong>{product.cashbackRate}%</strong> ({formatVND(product.cashbackAmount)}) được ghi nhận ngay lập tức vào Ví Luvio ở trạng thái Chờ xác nhận (Pending).
                  </p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                  <div className="font-bold text-slate-900">2. Rút tiền về tài khoản ngân hàng</div>
                  <p className="text-xs text-slate-600">
                    Khi số dư khả dụng đạt tối thiểu <strong>50.000₫</strong>, bạn có thể gửi yêu cầu rút tiền miễn phí (0đ) về mọi ngân hàng nội địa tại Việt Nam.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                  Sản phẩm tương tự cùng danh mục
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Khám phá thêm các ưu đãi hoàn tiền hấp dẫn khác
                </p>
              </div>
              <Link
                to={`/category/${product.category}`}
                className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
              >
                <span>Xem tất cả</span>
                <span>→</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {relatedProducts.map((rel) => (
                <div
                  key={rel.id}
                  onClick={() => navigate(`/product/${rel.id}`)}
                  className="bg-white rounded-2xl p-3 border border-slate-200/80 hover:border-primary/40 shadow-2xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between group cursor-pointer"
                >
                  <div>
                    <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-slate-50 mb-2.5">
                      <img
                        src={rel.image}
                        alt={rel.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={handleImageError}
                      />
                      <div className="absolute top-2 left-2">
                        <span className="px-2 py-0.5 rounded-full bg-secondary text-white text-[10px] font-black shadow-xs flex items-center gap-0.5">
                          <span className="material-symbols-outlined text-[11px]">bolt</span>
                          Hoàn {rel.cashbackRate}%
                        </span>
                      </div>
                    </div>

                    <div className="text-[10px] text-slate-500 flex items-center gap-1 mb-1 truncate">
                      <span className="font-semibold text-primary truncate">{rel.brandName}</span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-900 group-hover:text-primary transition-colors line-clamp-2 leading-snug mb-2">
                      {rel.name}
                    </h4>

                    <div className="mb-2">
                      <div className="text-xs font-black text-slate-900 font-mono">
                        {formatVND(rel.salePrice)}
                      </div>
                      <div className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded mt-1">
                        Hoàn: +{formatVND(rel.cashbackAmount)}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="w-full py-1.5 rounded-xl border border-slate-200 group-hover:border-primary group-hover:bg-primary group-hover:text-white text-slate-700 text-xs font-bold transition-all text-center"
                  >
                    Xem chi tiết
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Cart Toast Notification */}
      {addedToast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-2xl flex items-center gap-2 animate-in slide-in-from-top duration-150 border border-slate-700">
          <span className="material-symbols-outlined text-[16px] text-emerald-400">check_circle</span>
          <span>Đã thêm sản phẩm vào giỏ hàng thành công!</span>
          <button
            type="button"
            onClick={() => eventBus.emit(MFE_EVENTS.OPEN_CART)}
            className="text-amber-300 hover:underline font-extrabold ml-1 cursor-pointer"
          >
            Xem giỏ →
          </button>
        </div>
      )}

      {/* Purchase Success Modal */}
      {purchaseSuccess && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
              <span className="material-symbols-outlined text-[36px]">check_circle</span>
            </div>
            <h3 className="text-xl font-black text-slate-900">Đặt hàng thành công!</h3>
            <p className="text-xs text-slate-600">
              Đơn hàng <strong className="font-mono text-slate-800">#{purchaseSuccess.orderId}</strong> đã ghi nhận thành công từ {purchaseSuccess.merchantName}.
            </p>
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-left text-xs space-y-1">
              <div className="flex items-center justify-between text-amber-900 font-bold">
                <span>Hoàn tiền vào ví:</span>
                <span className="font-mono text-base text-amber-700 font-black">
                  +{formatVND(purchaseSuccess.cashbackAmount)}
                </span>
              </div>
              <div className="text-[11px] text-slate-500">
                Trạng thái: <strong>{purchaseSuccess.status}</strong> • Tự động khớp đối soát Napas 24/7.
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setPurchaseSuccess(null);
                  setIsReviewModalOpen(true);
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-all shadow-xs"
              >
                Đánh giá sản phẩm
              </button>
              <button
                type="button"
                onClick={() => setPurchaseSuccess(null)}
                className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Social Share Modal */}
      <SocialShareModal
        product={product}
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
      />

      {/* VietQR Payment Modal */}
      <VietQRPaymentModal
        isOpen={isQrModalOpen}
        orderInfo={{
          orderId: `ORD-${Date.now().toString().slice(-6)}`,
          amount: totalSale,
          cashbackAmount: totalCashback,
          merchantName: product.brandName,
          productName: product.name,
          quantity,
          productImage: product.image,
          customerNote: transferNote,
        }}
        onClose={() => setIsQrModalOpen(false)}
        onConfirmSuccess={async () => {
          setIsQrModalOpen(false);
          const baseLabel = 'Thanh toán luôn (VietQR 24/7)';
          const paymentLabel = transferNote.trim()
            ? `${baseLabel} • Ghi chú: ${transferNote.trim()}`
            : baseLabel;

          const res = await fetch('/api/v1/tracking/simulate-purchase', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              merchantId: `m_${product.brandSlug}`,
              merchantName: product.brandName,
              gmv: totalSale,
              productName: product.name,
              quantity,
              paymentMethod: 'instant',
              paymentLabel,
            }),
          });
          const data = await res.json();
          if (data.success) {
            setPurchaseSuccess(data.transaction);
            eventBus.emit(MFE_EVENTS.PURCHASE_SIMULATED, {
              productName: product.name,
              cashback: totalCashback,
            });
            eventBus.emit(MFE_EVENTS.DATA_REFRESH_REQUESTED);
            if (onPurchaseSuccess) onPurchaseSuccess();
          }
        }}
        onSwitchPaymentMethod={(method) => {
          setIsQrModalOpen(false);
          setPaymentMethod(method);
        }}
      />

      {/* Product Review Modal */}
      <ProductReviewModal
        isOpen={isReviewModalOpen}
        target={{
          productId: product.id,
          productName: product.name,
          productImage: product.image,
          merchantSlug: product.brandSlug,
          merchantName: product.brandName,
        }}
        onClose={() => setIsReviewModalOpen(false)}
        onSuccess={() => {
          setActiveBottomTab('reviews');
          loadReviews();
          eventBus.emit(MFE_EVENTS.DATA_REFRESH_REQUESTED);
        }}
      />
    </div>
  );
};
