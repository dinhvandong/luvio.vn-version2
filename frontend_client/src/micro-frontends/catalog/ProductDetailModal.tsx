import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CategoryProduct } from './category-products.data';
import { CartService } from './cart-service';
import { eventBus, MFE_EVENTS } from '../shared/event-bus.ts';
import { handleImageError } from '../../utils/imageUtils';
import { SocialShareModal } from '../../components/SocialShareModal';
import { getRestaurantOrBrand } from './restaurant-brands.data';
import { VietQRPaymentModal } from '../../components/VietQRPaymentModal';
import { ProductReviewModal } from '../../components/ProductReviewModal';
import { Review } from '../../types';

interface ProductDetailModalProps {
  product: CategoryProduct | null;
  initialTab?: 'details' | 'reviews';
  onClose: () => void;
  onPurchase: (
    product: CategoryProduct,
    quantity: number,
    selectedOptions: Record<string, string>,
    paymentMethod?: 'instant' | 'cod' | 'debit_card',
    paymentLabel?: string
  ) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  initialTab = 'details',
  onClose,
  onPurchase,
}) => {
  if (!product) return null;

  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'details' | 'reviews'>(initialTab);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewFilter, setReviewFilter] = useState<number | 'all'>('all');
  const [reviewStats, setReviewStats] = useState<{
    averageRating: number;
    totalApproved: number;
    breakdown: Record<number, number>;
  } | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [quantity, setQuantity] = useState<number>(1);
  const [paymentMethod, setPaymentMethod] = useState<'instant' | 'cod' | 'debit_card'>('instant');
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    if (product.options) {
      product.options.forEach((opt) => {
        if (opt.values.length > 0) {
          initial[opt.name] = opt.values[0];
        }
      });
    }
    return initial;
  });
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [addedToast, setAddedToast] = useState(false);
  const [transferNote, setTransferNote] = useState<string>('');

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab, product]);

  // Load reviews & stats
  useEffect(() => {
    if (!product) return;
    const loadReviews = async () => {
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
    loadReviews();

    const unsub = eventBus.subscribe(MFE_EVENTS.DATA_REFRESH_REQUESTED, loadReviews);
    return unsub;
  }, [product]);

  const restaurantInfo = getRestaurantOrBrand(product.brandSlug);

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num) + '₫';
  };

  const totalSale = product.salePrice * quantity;
  const totalCashback = Math.round(product.cashbackAmount * quantity);
  const totalEffective = totalSale - totalCashback;

  const handleOpenBrandPage = () => {
    onClose();
    navigate(`/brand/${product.brandSlug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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

  const handleExecutePurchase = () => {
    const baseLabel =
      paymentMethod === 'instant'
        ? 'Thanh toán luôn (VietQR 24/7)'
        : paymentMethod === 'cod'
        ? 'Thanh toán khi nhận hàng (COD)'
        : 'Thẻ ghi nợ (Visa/NAPAS)';
    const label = transferNote.trim() ? `${baseLabel} • Ghi chú: ${transferNote.trim()}` : baseLabel;
    onPurchase(product, quantity, selectedOptions, paymentMethod, label);
  };

  const filteredReviews = reviews.filter((r) => {
    if (reviewFilter === 'all') return true;
    return r.rating === reviewFilter;
  });

  const avgRating = reviewStats?.averageRating || product.rating || 5.0;
  const totalReviewsCount = reviewStats?.totalApproved ?? (reviews.length || product.reviewCount || 1);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div
        className="relative bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-100 overflow-hidden my-6 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Bar with Close Button */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
          <button
            onClick={() => setIsShareModalOpen(true)}
            type="button"
            aria-label="Chia sẻ sản phẩm"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-all cursor-pointer shadow-xs"
            title="Chia sẻ sản phẩm"
          >
            <span className="material-symbols-outlined text-[18px]">share</span>
          </button>
          <button
            onClick={onClose}
            type="button"
            aria-label="Đóng chi tiết sản phẩm"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-all cursor-pointer shadow-xs"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 max-h-[85vh] overflow-y-auto">
          {/* Left Column: Product Visual & Brand Card */}
          <div className="md:col-span-5 bg-slate-50 p-5 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-100">
            <div>
              <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-white shadow-inner mb-3 border border-slate-100">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  onError={handleImageError}
                />
                <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                  <span className="px-2.5 py-1 rounded-full bg-secondary text-white text-xs font-black shadow-md flex items-center gap-1">
                    <span className="material-symbols-outlined text-[13px]">bolt</span>
                    Hoàn {product.cashbackRate}%
                  </span>
                  {product.originalPrice > product.salePrice && (
                    <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold shadow-xs">
                      -{Math.round(((product.originalPrice - product.salePrice) / product.originalPrice) * 100)}%
                    </span>
                  )}
                </div>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1 mb-3">
                {product.tags.slice(0, 3).map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-md bg-blue-50 text-primary text-[10px] font-bold"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Merchant / Restaurant Info Box */}
            <div
              onClick={handleOpenBrandPage}
              className="bg-white hover:bg-blue-50/70 rounded-2xl p-3 border border-slate-200 shadow-2xs cursor-pointer transition-all group"
              title="Nhấp để xem trang gian hàng"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-black text-xs group-hover:scale-105 transition-transform shrink-0 border border-primary/20">
                    {product.brandLogoText || product.brandName.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-black text-slate-900 group-hover:text-primary transition-colors flex items-center gap-1 truncate">
                      <span className="truncate">{product.brandName}</span>
                      <span className="material-symbols-outlined text-[13px] text-emerald-600 shrink-0">verified</span>
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {product.channelBadge || 'Đối tác chính hãng'}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-primary font-bold bg-primary/10 group-hover:bg-primary group-hover:text-white px-2 py-0.5 rounded-md transition-all shrink-0">
                  Xem shop →
                </span>
              </div>
              {restaurantInfo?.address && (
                <div className="pt-2 mt-2 border-t border-slate-150 text-[10px] text-slate-500 truncate flex items-center gap-1">
                  <span className="material-symbols-outlined text-[12px] text-slate-400">location_on</span>
                  <span className="truncate">{restaurantInfo.address}</span>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Details, Rating, Tabs & Actions */}
          <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-between">
            <div>
              {/* Product Title */}
              <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug mb-1.5 pr-14">
                {product.name}
              </h3>

              {/* Star Rating & Reviews Bar */}
              <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100 flex-wrap">
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveTab('reviews')}
                    className="flex items-center text-amber-500 font-extrabold gap-0.5 hover:opacity-80 transition-opacity cursor-pointer bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200/80"
                    title="Xem đánh giá"
                  >
                    <span className="material-symbols-outlined text-[14px]">star</span>
                    <span>{avgRating}</span>
                    <span className="text-slate-500 font-normal ml-0.5">({totalReviewsCount})</span>
                  </button>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-500 font-medium">Đã bán {product.soldCount}</span>
                </div>

                {/* Primary Button to Open Review Form directly */}
                <button
                  type="button"
                  onClick={() => setIsReviewModalOpen(true)}
                  className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shadow-2xs hover:shadow-xs"
                >
                  <span className="material-symbols-outlined text-[14px] text-amber-600">rate_review</span>
                  <span>Đánh giá sản phẩm</span>
                </button>
              </div>

              {/* Navigation Tabs: Chi tiết vs Đánh giá */}
              <div className="flex items-center gap-2 mb-4 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setActiveTab('details')}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === 'details'
                      ? 'bg-white text-primary shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px]">info</span>
                  <span>Thông tin sản phẩm</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('reviews')}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === 'reviews'
                      ? 'bg-white text-amber-600 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px]">reviews</span>
                  <span>Đánh giá ({reviews.length})</span>
                </button>
              </div>

              {/* Tab 1: Product Details */}
              {activeTab === 'details' ? (
                <div className="space-y-4">
                  {/* Clean Price Breakdown Box */}
                  <div className="bg-gradient-to-br from-emerald-50/80 via-blue-50/50 to-slate-50 p-3.5 rounded-2xl border border-emerald-200/60">
                    <div className="flex items-baseline justify-between mb-1.5">
                      <div>
                        <div className="text-[11px] text-slate-500">Giá thanh toán:</div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl sm:text-2xl font-black text-slate-900">
                            {formatVND(totalSale)}
                          </span>
                          {product.originalPrice > product.salePrice && (
                            <span className="text-xs text-slate-400 line-through">
                              {formatVND(product.originalPrice * quantity)}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[11px] text-emerald-700 font-semibold">Ví hoàn lại:</div>
                        <span className="text-base font-black text-emerald-600">
                          +{formatVND(totalCashback)}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-emerald-200/50 flex items-center justify-between text-xs">
                      <span className="text-slate-600 font-medium">Chi phí thực tế:</span>
                      <span className="font-black text-primary bg-white px-2.5 py-0.5 rounded-lg border border-primary/20 shadow-2xs">
                        Chỉ {formatVND(totalEffective)}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {product.description}
                  </p>

                  {/* Options selection if available */}
                  {product.options && product.options.length > 0 && (
                    <div className="space-y-2">
                      {product.options.map((opt) => (
                        <div key={opt.name}>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            {opt.name}: <span className="text-primary font-normal">{selectedOptions[opt.name]}</span>
                          </label>
                          <div className="flex flex-wrap gap-1.5">
                            {opt.values.map((val) => {
                              const isSelected = selectedOptions[opt.name] === val;
                              return (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() => setSelectedOptions({ ...selectedOptions, [opt.name]: val })}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                                    isSelected
                                      ? 'border-primary bg-primary text-white shadow-2xs'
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
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">Số lượng:</span>
                    <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                      <button
                        type="button"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={quantity <= 1}
                        className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-10 text-center text-xs font-bold text-slate-800">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity(quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-200 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Streamlined Payment Method Selector */}
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                        <span className="material-symbols-outlined text-[15px] text-primary">payments</span>
                        <span>Hình thức thanh toán:</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 text-center">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('instant')}
                        className={`p-2 rounded-xl border cursor-pointer transition-all ${
                          paymentMethod === 'instant'
                            ? 'border-blue-600 bg-blue-50/90 text-blue-900 font-extrabold shadow-2xs'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <div className="text-[11px] flex items-center justify-center gap-1">
                          <span>⚡</span>
                          <span>VietQR 24/7</span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod('cod')}
                        className={`p-2 rounded-xl border cursor-pointer transition-all ${
                          paymentMethod === 'cod'
                            ? 'border-emerald-600 bg-emerald-50/90 text-emerald-900 font-extrabold shadow-2xs'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <div className="text-[11px] flex items-center justify-center gap-1">
                          <span>🚚</span>
                          <span>COD tiền mặt</span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod('debit_card')}
                        className={`p-2 rounded-xl border cursor-pointer transition-all ${
                          paymentMethod === 'debit_card'
                            ? 'border-purple-600 bg-purple-50/90 text-purple-900 font-extrabold shadow-2xs'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <div className="text-[11px] flex items-center justify-center gap-1">
                          <span>💳</span>
                          <span>Thẻ ngân hàng</span>
                        </div>
                      </button>
                    </div>

                    <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-200/60">
                      {paymentMethod === 'instant' && '⚡ Quét VietQR 24/7 khớp lệnh tự động & nhận hoàn tiền vào ví.'}
                      {paymentMethod === 'cod' && '🚚 Đồng kiểm hàng hóa trước khi thanh toán tiền mặt cho shipper (0đ phí COD).'}
                      {paymentMethod === 'debit_card' && '💳 Thẻ NAPAS / Visa Debit bảo mật mã OTP ngân hàng.'}
                    </div>
                  </div>

                  {/* Ghi chú chuyển khoản / Đơn hàng */}
                  <div className="bg-slate-50/70 p-2.5 rounded-2xl border border-slate-200/70 space-y-1">
                    <label className="text-[11px] font-bold text-slate-700 flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px] text-primary">edit_note</span>
                        <span>Ghi chú chuyển khoản / Lời nhắn:</span>
                      </span>
                      <span className="text-[10px] text-slate-400 font-normal">Tùy chọn</span>
                    </label>
                    <input
                      type="text"
                      value={transferNote}
                      onChange={(e) => setTransferNote(e.target.value)}
                      placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi giao..."
                      className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-primary text-slate-800 placeholder:text-slate-400 shadow-2xs"
                    />
                  </div>

                  {/* Highlights Review Snippet */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1 text-slate-600">
                      <span className="material-symbols-outlined text-amber-500 text-[16px]">rate_review</span>
                      <span>Đánh giá từ khách hàng: <strong>{avgRating}★</strong> ({reviews.length})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('reviews')}
                      className="text-primary hover:underline font-bold text-xs cursor-pointer flex items-center gap-0.5"
                    >
                      <span>Xem bình luận</span>
                      <span>→</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* Tab 2: Reviews & Comments */
                <div className="space-y-3.5">
                  {/* Rating Breakdown Header */}
                  <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl sm:text-3xl font-black text-amber-600 tabular-nums">
                        {avgRating}
                      </div>
                      <div>
                        <div className="flex items-center text-amber-400">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <span key={s} className="material-symbols-outlined text-[16px]">
                              star
                            </span>
                          ))}
                        </div>
                        <div className="text-[11px] text-slate-600 mt-0.5">
                          Dựa trên <strong>{totalReviewsCount}</strong> đánh giá
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsReviewModalOpen(true)}
                      className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1 shrink-0"
                    >
                      <span className="material-symbols-outlined text-[15px]">rate_review</span>
                      <span>Viết đánh giá</span>
                    </button>
                  </div>

                  {/* Star Filter Chips */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setReviewFilter('all')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                        reviewFilter === 'all'
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      Tất cả ({reviews.length})
                    </button>
                    {[5, 4, 3].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewFilter(star)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-0.5 ${
                          reviewFilter === star
                            ? 'bg-amber-500 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        <span>{star}</span>
                        <span className="material-symbols-outlined text-[13px]">star</span>
                      </button>
                    ))}
                  </div>

                  {/* Reviews List */}
                  <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1 divide-y divide-slate-100">
                    {filteredReviews.length === 0 ? (
                      <div className="text-center py-6 text-slate-400 text-xs">
                        Chưa có đánh giá nào. Hãy là người đầu tiên nhận xét sản phẩm này!
                      </div>
                    ) : (
                      filteredReviews.map((r) => (
                        <div key={r._id} className="pt-2.5 first:pt-0 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-[11px] uppercase">
                                {r.userName?.charAt(0) || 'U'}
                              </div>
                              <div>
                                <div className="text-xs font-bold text-slate-900 flex items-center gap-1">
                                  <span>{r.userName}</span>
                                  <span className="text-[9px] text-emerald-700 bg-emerald-50 px-1 rounded">
                                    ✓ Đã mua
                                  </span>
                                </div>
                                <div className="text-[9px] text-slate-400">
                                  {new Date(r.createdAt).toLocaleDateString('vi-VN')}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center text-amber-400">
                              {Array.from({ length: r.rating }).map((_, idx) => (
                                <span key={idx} className="material-symbols-outlined text-[13px]">
                                  star
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Tags */}
                          {r.tags && r.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {r.tags.map((t, idx) => (
                                <span key={idx} className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-medium">
                                  #{t}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Comment */}
                          <p className="text-xs text-slate-700 leading-relaxed bg-slate-50/70 p-2 rounded-xl border border-slate-150">
                            {r.comment}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Actions Bar - Streamlined, Clean, No Bloat */}
            <div className="pt-4 mt-3 border-t border-slate-150 flex items-center gap-2">
              {/* Add to Cart Button */}
              <button
                type="button"
                onClick={handleAddToCart}
                className="py-2.5 px-3.5 rounded-xl border border-slate-200 hover:border-primary text-slate-700 hover:text-primary text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs hover:shadow-xs shrink-0"
                title="Thêm vào giỏ hàng"
              >
                <span className="material-symbols-outlined text-[17px]">add_shopping_cart</span>
                <span className="hidden sm:inline">Thêm giỏ</span>
              </button>

              {/* Dedicated VietQR Trigger button if instant payment */}
              {paymentMethod === 'instant' && (
                <button
                  type="button"
                  onClick={() => setIsQrModalOpen(true)}
                  className="py-2.5 px-3.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs shrink-0"
                  title="Mở mã VietQR chuyển khoản tự động"
                >
                  <span className="material-symbols-outlined text-[17px]">qr_code_2</span>
                  <span>Quét mã VietQR</span>
                </button>
              )}

              {/* Primary Purchase Button: Clean & Punchy */}
              <button
                type="button"
                onClick={handleExecutePurchase}
                className="flex-1 py-2.5 px-4 rounded-xl text-white text-xs sm:text-sm font-extrabold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 bg-gradient-to-r from-blue-600 via-primary to-indigo-600"
              >
                <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
                <span>Đặt mua ngay</span>
                <span className="text-[11px] font-semibold opacity-90 ml-1 bg-white/20 px-1.5 py-0.2 rounded-full">
                  +{formatVND(totalCashback)}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Added to Cart Notification Toast */}
        {addedToast && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 bg-slate-900 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2 animate-in slide-in-from-top duration-150 border border-slate-700">
            <span className="material-symbols-outlined text-[16px] text-emerald-400">check_circle</span>
            <span>Đã thêm vào giỏ hàng thành công!</span>
            <button
              type="button"
              onClick={() => {
                onClose();
                eventBus.emit(MFE_EVENTS.OPEN_CART);
              }}
              className="text-amber-300 hover:underline font-extrabold ml-1 cursor-pointer flex items-center gap-0.5"
            >
              <span>Xem giỏ</span>
              <span>→</span>
            </button>
          </div>
        )}

        {/* Optimized Social Share Modal */}
        <SocialShareModal
          product={product}
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
        />

        {/* Dedicated VietQR Payment Modal */}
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
          onConfirmSuccess={() => {
            setIsQrModalOpen(false);
            const label = transferNote.trim()
              ? `Thanh toán luôn (VietQR 24/7) • Ghi chú: ${transferNote.trim()}`
              : 'Thanh toán luôn (VietQR 24/7)';
            onPurchase(
              product,
              quantity,
              selectedOptions,
              'instant',
              label
            );
          }}
          onSwitchPaymentMethod={(method) => {
            setIsQrModalOpen(false);
            setPaymentMethod(method);
          }}
        />

        {/* Dedicated Product Review & Customer Comment Modal */}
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
            setActiveTab('reviews');
            eventBus.emit(MFE_EVENTS.DATA_REFRESH_REQUESTED);
          }}
        />
      </div>
    </div>
  );
};
