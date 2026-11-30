import React, { useState } from 'react';
import {
  X,
  Store,
  ExternalLink,
  ShieldCheck,
  Clock,
  Percent,
  CheckCircle2,
  AlertCircle,
  Phone,
  Globe,
  MapPin,
  Calendar,
  Sparkles,
  ShoppingBag,
  Plus,
  ArrowRight,
  HelpCircle,
  FileText,
  Tag
} from 'lucide-react';
import { Merchant } from '../types';
import { eventBus, MFE_EVENTS } from '../micro-frontends/shared/event-bus.ts';
import { CATEGORY_PRODUCTS_DATABASE, CategoryProduct } from '../micro-frontends/catalog/category-products.data';
import { CartService } from '../micro-frontends/catalog/cart-service';
import { handleLogoError, handleImageError } from '../utils/imageUtils';

interface MerchantInfoModalProps {
  merchant: Merchant | null;
  onClose: () => void;
  onViewFullBrandPage?: (slug: string) => void;
}

export const MerchantInfoModal: React.FC<MerchantInfoModalProps> = ({
  merchant,
  onClose,
  onViewFullBrandPage,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'rates' | 'products' | 'faq'>('overview');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  if (!merchant) return null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(Math.round(num)) + '₫';
  };

  // Find products associated with this brand from the database
  const brandProducts: CategoryProduct[] = React.useMemo(() => {
    const list: CategoryProduct[] = [];
    const targetSlug = (merchant.slug || '').toLowerCase();
    const targetName = (merchant.name || '').toLowerCase();

    Object.values(CATEGORY_PRODUCTS_DATABASE).forEach((categoryItems) => {
      categoryItems.forEach((p) => {
        const pBrand = (p.brandSlug || '').toLowerCase();
        const pName = (p.brandName || '').toLowerCase();
        if (
          pBrand.includes(targetSlug) ||
          targetSlug.includes(pBrand) ||
          pName.includes(targetName) ||
          targetName.includes(pName)
        ) {
          list.push(p);
        }
      });
    });

    // If no exact products found, take top 4 featured items as recommended store items
    if (list.length === 0) {
      const all = Object.values(CATEGORY_PRODUCTS_DATABASE).flat();
      return all.slice(0, 4);
    }

    return list.slice(0, 6);
  }, [merchant]);

  // Handle Add to Cart from Brand Modal
  const handleAddToCart = (product: CategoryProduct) => {
    CartService.addToCart({
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      merchantName: merchant.name,
      merchantSlug: merchant.slug,
      merchantLogo: merchant.logo,
      image: product.image,
      price: product.salePrice,
      originalPrice: product.originalPrice,
      cashbackRate: product.cashbackRate,
      cashbackAmount: product.cashbackAmount,
      quantity: 1,
      selectedOptions: product.options?.[0] ? { [product.options[0].name]: product.options[0].values[0] } : undefined,
      channel: product.channel,
      inStock: product.inStock,
    });

    showToast(`Đã thêm "${product.name}" vào giỏ hàng!`);
  };

  // Default enriched brand details if missing in seed
  const brandMeta = {
    website: merchant.website || `https://${merchant.slug}.vn`,
    hotline: merchant.hotline || '1900 6868 (8:00 - 21:00)',
    foundedYear: merchant.foundedYear || '2015',
    headquarters: merchant.headquarters || 'TP. Hồ Chí Minh & Hà Nội, Việt Nam',
    slogan: merchant.slogan || 'Cam kết chính hãng 100%, bảo đảm hoàn tiền cao nhất cùng Luvio',
    categoryRates: merchant.ratesByCategory || [
      { name: 'Thời trang & Mỹ phẩm', rate: `${merchant.maxCashbackRate}%`, note: 'Đơn hàng đầu tiên & khách hàng mới' },
      { name: 'Hàng tiêu dùng nhanh & Bách hóa', rate: `${Math.round(merchant.maxCashbackRate * 0.6)}%`, note: 'Áp dụng cho mọi đơn hợp lệ' },
      { name: 'Điện tử gia dụng & Công nghệ', rate: `${Math.round(merchant.maxCashbackRate * 0.4)}%`, note: 'Tối đa 200.000₫/đơn' },
      { name: 'Dịch vụ & Voucher ẩm thực', rate: `${Math.round(merchant.maxCashbackRate * 0.8)}%`, note: 'Quét mã QR tại điểm bán' },
    ],
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div
        className="relative bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-6 animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Toast Alert */}
        {toastMessage && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg flex items-center gap-1.5 animate-in slide-in-from-top">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Brand Header Banner */}
        <div className="relative bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 text-white p-6 sm:p-7 shrink-0 overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-primary/20 rounded-full blur-3xl pointer-events-none"></div>

          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer shadow-xs z-10"
            aria-label="Đóng cửa sổ"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-4">
            {/* Merchant Logo */}
            <div className="w-18 h-18 rounded-2xl bg-white p-2.5 flex items-center justify-center shadow-md shrink-0 border border-white/20">
              <img
                src={merchant.logo}
                alt={merchant.name}
                className="max-h-full max-w-full object-contain"
                onError={(e) => handleLogoError(e, merchant.name)}
              />
            </div>

            {/* Merchant Summary */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
                  {merchant.category}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Đối tác xác thực Luvio
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {merchant.name}
              </h2>

              <p className="text-xs text-slate-300 line-clamp-1 italic">
                "{brandMeta.slogan}"
              </p>

              {/* Quick stats pill */}
              <div className="flex items-center gap-3 text-xs text-slate-300 pt-1">
                <span className="flex items-center gap-1 text-amber-300 font-bold">
                  <span>★</span>
                  <span>{merchant.rating || 4.9}</span>
                  <span className="text-slate-400 font-normal">({(merchant.totalOrders || 12000).toLocaleString('vi-VN')} đơn)</span>
                </span>
                <span>•</span>
                <span className="text-emerald-400 font-bold">
                  {merchant.displayCashback}
                </span>
                <span>•</span>
                <span className="text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-primary" />
                  Duyệt ~{merchant.avgConfirmationDays || 30} ngày
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center border-b border-slate-200 bg-slate-50 px-4 sm:px-6 shrink-0 overflow-x-auto text-xs font-bold">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 px-3.5 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'overview'
                ? 'border-primary text-primary bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>Thông tin thương hiệu</span>
          </button>

          <button
            onClick={() => setActiveTab('rates')}
            className={`py-3 px-3.5 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'rates'
                ? 'border-primary text-primary bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Percent className="w-3.5 h-3.5" />
            <span>Tỷ lệ &amp; Điều khoản hoàn tiền</span>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`py-3 px-3.5 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'products'
                ? 'border-primary text-primary bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Sản phẩm &amp; Ưu đãi ({brandProducts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('faq')}
            className={`py-3 px-3.5 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'faq'
                ? 'border-primary text-primary bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Lưu ý ghi nhận</span>
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-slate-700 text-xs">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Official Description */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-1.5">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
                  Giới thiệu nhãn hàng
                </span>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {merchant.description ||
                    `${merchant.name} là một trong những đối tác chiến lược hàng đầu của Luvio, chuyên cung cấp các sản phẩm và dịch vụ uy tín với chính sách hoàn tiền vượt trội dành cho người tiêu dùng.`}
                </p>
              </div>

              {/* Company Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl border border-slate-200 bg-white flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] text-slate-400 block">Website chính thức:</span>
                    <a
                      href={brandMeta.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-primary hover:underline truncate block"
                    >
                      {brandMeta.website}
                    </a>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl border border-slate-200 bg-white flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] text-slate-400 block">Hotline chăm sóc khách hàng:</span>
                    <strong className="text-slate-900 block">{brandMeta.hotline}</strong>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl border border-slate-200 bg-white flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] text-slate-400 block">Năm thành lập / Hoạt động:</span>
                    <strong className="text-slate-900 block">Từ năm {brandMeta.foundedYear}</strong>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl border border-slate-200 bg-white flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] text-slate-400 block">Phạm vi phục vụ:</span>
                    <strong className="text-slate-900 block">{brandMeta.headquarters}</strong>
                  </div>
                </div>
              </div>

              {/* Commitments Bar */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-4 space-y-2">
                <span className="font-bold text-blue-900 text-xs flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  <span>Cam kết từ nhãn hàng và Luvio:</span>
                </span>
                <ul className="space-y-1.5 text-[11px] text-slate-700">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Hàng chính hãng 100%, bảo hành theo tiêu chuẩn nhà sản xuất.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Hoàn tiền tự động ghi nhận trong vòng 24 - 48 giờ sau khi đơn hàng phát sinh.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Áp dụng đồng thời cùng voucher giảm giá và chương trình freeship của sàn.</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB 2: RATES & CASHBACK TERMS */}
          {activeTab === 'rates' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between bg-orange-50/80 border border-orange-200 p-4 rounded-2xl">
                <div>
                  <span className="text-[11px] font-semibold text-orange-900">Mức hoàn tiền cao nhất</span>
                  <div className="text-xl font-black text-orange-600">{merchant.displayCashback}</div>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-semibold text-slate-500">Thời gian đối soát dự kiến</span>
                  <div className="text-xs font-bold text-slate-800 flex items-center gap-1 justify-end mt-0.5">
                    <Clock className="w-3.5 h-3.5 text-primary" />
                    <span>Khoảng {merchant.avgConfirmationDays || 30} ngày</span>
                  </div>
                </div>
              </div>

              {/* Table of Rates */}
              <div className="space-y-2">
                <span className="font-bold text-slate-900 text-xs">Biểu phí hoàn tiền theo ngành hàng:</span>
                <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100 bg-white shadow-xs">
                  {brandMeta.categoryRates.map((cat, idx) => (
                    <div key={idx} className="p-3 flex items-center justify-between text-xs hover:bg-slate-50">
                      <div>
                        <div className="font-bold text-slate-900">{cat.name}</div>
                        <div className="text-[11px] text-slate-500">{cat.note}</div>
                      </div>
                      <span className="font-black text-orange-600 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-lg tabular-nums">
                        Hoàn {cat.rate}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Terms & Conditions */}
              <div className="space-y-2">
                <span className="font-bold text-slate-900 text-xs flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-slate-600" />
                  <span>Điều kiện ghi nhận từ nhãn hàng:</span>
                </span>
                <ul className="space-y-1.5 text-[11px] text-slate-600 list-disc list-inside bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  {merchant.terms && merchant.terms.length > 0 ? (
                    merchant.terms.map((term, i) => <li key={i}>{term}</li>)
                  ) : (
                    <>
                      <li>Bắt buộc nhấp link qua Luvio và hoàn tất đơn hàng trong cùng một phiên mua sắm.</li>
                      <li>Không xóa cookie hoặc mở tab ẩn danh sau khi bấm liên kết tiếp thị.</li>
                      <li>Đơn hàng bị đổi trả, hủy, hoặc chargeback sẽ tự động bị hủy khoản hoàn tiền.</li>
                    </>
                  )}
                </ul>
              </div>
            </div>
          )}

          {/* TAB 3: PRODUCTS & DEALS */}
          {activeTab === 'products' && (
            <div className="space-y-3 animate-in fade-in duration-150">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Ưu đãi &amp; Sản phẩm nổi bật đang áp dụng ({brandProducts.length})</span>
                <span className="text-[11px] text-primary font-semibold">Tích hợp thêm vào giỏ hàng ngay</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {brandProducts.map((p) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-2xl border border-slate-200 hover:border-primary/50 bg-white hover:shadow-md transition-all flex flex-col justify-between gap-3 group"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          onError={handleImageError}
                        />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold text-primary bg-primary/10 px-1.5 py-0.2 rounded">
                          {p.brandName}
                        </span>
                        <h4 className="text-xs font-bold text-slate-900 line-clamp-1 mt-0.5">{p.name}</h4>
                        <div className="flex items-baseline gap-1 mt-1">
                          <span className="text-xs font-black text-slate-900">{formatVND(p.salePrice)}</span>
                          {p.originalPrice > p.salePrice && (
                            <span className="text-[10px] text-slate-400 line-through">{formatVND(p.originalPrice)}</span>
                          )}
                        </div>
                        <span className="inline-block mt-0.5 text-[10px] font-black text-orange-600 bg-orange-50 border border-orange-200 px-1.5 py-0.2 rounded">
                          Hoàn {p.cashbackRate}% (+{formatVND(p.cashbackAmount)})
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => handleAddToCart(p)}
                        className="flex-1 py-1.5 px-2 bg-blue-50 hover:bg-blue-100 text-primary text-[11px] font-bold rounded-xl transition-colors flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Thêm vào giỏ</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleAddToCart(p);
                          eventBus.emit(MFE_EVENTS.OPEN_CART);
                          onClose();
                        }}
                        className="py-1.5 px-3 bg-primary hover:bg-primary-container text-white text-[11px] font-bold rounded-xl transition-colors cursor-pointer"
                      >
                        Mua ngay
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: FAQ / NOTES */}
          {activeTab === 'faq' && (
            <div className="space-y-3 animate-in fade-in duration-150">
              <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl space-y-2">
                <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  <span>5 Lưu Ý Vàng Để Nhận Hoàn Tiền 100% Thành Công</span>
                </span>
                <ol className="list-decimal list-inside space-y-1.5 text-[11px] text-slate-700">
                  <li>
                    <strong>Giữ kết nối liên tục:</strong> Không đóng tab hoặc thoát trình duyệt sau khi bấm vào nút
                    "Mua ngay &amp; Hoàn tiền" qua Luvio.
                  </li>
                  <li>
                    <strong>Không dùng công cụ chặn quảng cáo:</strong> Tắt AdBlock / Brave Shields vì có thể làm gián
                    đoạn mã tracking tiếp thị liên kết.
                  </li>
                  <li>
                    <strong>Không nhập voucher ngoài luồng:</strong> Chỉ sử dụng các mã giảm giá được cung cấp chính thức
                    trên Luvio hoặc mã mặc định của sàn.
                  </li>
                  <li>
                    <strong>Thời gian chờ ghi nhận:</strong> Đơn hàng sẽ xuất hiện ở mục "Chờ xác nhận (PENDING)" trong vòng
                    24 - 48 giờ.
                  </li>
                  <li>
                    <strong>Quy trình chuyển khả dụng:</strong> Sau khi đơn hàng giao thành công và hết hạn đổi trả (~30 ngày),
                    tiền sẽ tự động chuyển vào số dư có thể rút về ngân hàng.
                  </li>
                </ol>
              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Sticky Action Bar */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 shrink-0 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-[11px] text-slate-500 hidden sm:block">
            <span>Duyệt đối soát tự động theo chuẩn kế toán Luvio V1.0</span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => {
                onClose();
                eventBus.emit(MFE_EVENTS.OPEN_DIRECTIONS, {
                  id: merchant._id || merchant.slug,
                  name: merchant.name,
                  branch: merchant.headquarters || 'Hệ thống cửa hàng đối tác Luvio',
                  address: merchant.headquarters || `${merchant.name}, TP. Hồ Chí Minh`,
                  distance: 'Gần bạn nhất',
                  cashback: merchant.displayCashback,
                  category: merchant.category,
                  logo: merchant.logo,
                  phone: merchant.hotline,
                });
              }}
              className="py-2.5 px-3.5 rounded-xl border border-blue-200 bg-blue-50/70 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
              title="Mở form chỉ đường Google Maps tới nhãn hàng này"
            >
              <MapPin className="w-3.5 h-3.5 text-blue-600" />
              <span>Chỉ đường</span>
            </button>

            {onViewFullBrandPage && (
              <button
                type="button"
                onClick={() => {
                  onViewFullBrandPage(merchant.slug);
                  onClose();
                }}
                className="flex-1 sm:flex-none py-2.5 px-4 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>Xem trang thương hiệu</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                eventBus.emit(MFE_EVENTS.OPEN_TRACKING, merchant);
                onClose();
              }}
              className="flex-1 sm:flex-none py-2.5 px-5 rounded-xl bg-gradient-to-r from-primary to-primary-container text-white text-xs font-black shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.02]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Mua Ngay &amp; Nhận {merchant.displayCashback}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
