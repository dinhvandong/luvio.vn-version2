import React, { useState, useEffect } from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Tag,
  CreditCard,
  QrCode,
  Truck,
  Repeat,
  Copy,
  Check,
  Zap,
  AlertCircle,
  Building2,
  Lock,
  Phone,
  MapPin,
  FileText,
  Star
} from 'lucide-react';
import { CartItem } from '../types';
import { CartService } from '../micro-frontends/catalog/cart-service';
import { eventBus, MFE_EVENTS } from '../micro-frontends/shared/event-bus.ts';
import { handleImageError } from '../utils/imageUtils';
import { VietQRPaymentModal } from './VietQRPaymentModal';

export type PaymentMethodOption = 'instant' | 'cod' | 'debit_card';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenWallet?: () => void;
  onOpenBrand?: (slug: string) => void;
}

const DEBIT_BANKS = [
  { id: 'vcb', name: 'Vietcombank', fullName: 'Ngân hàng Ngoại thương Việt Nam' },
  { id: 'tcb', name: 'Techcombank', fullName: 'Ngân hàng Kỹ Thương Việt Nam' },
  { id: 'mb', name: 'MB Bank', fullName: 'Ngân hàng TMCP Quân Đội' },
  { id: 'bidv', name: 'BIDV', fullName: 'Ngân hàng Đầu tư & Phát triển' },
  { id: 'acb', name: 'ACB', fullName: 'Ngân hàng Á Châu' },
  { id: 'vpb', name: 'VPBank', fullName: 'Ngân hàng Việt Nam Thịnh Vượng' },
  { id: 'napas', name: 'Thẻ ATM NAPAS', fullName: 'Thẻ Ghi nợ Nội địa Tất cả Ngân hàng' },
];

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  onOpenWallet,
  onOpenBrand,
}) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState<{ code: string; discount: number; note: string } | null>(null);
  const [voucherError, setVoucherError] = useState<string | null>(null);
  
  // 3 Payment types as requested: Thanh toán luôn, Thanh toán khi được giao, Thẻ ghi nợ
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodOption>('instant');
  
  // Specific inputs for "Thanh toán khi được giao" (COD)
  const [codAddress, setCodAddress] = useState('Số 123 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh');
  const [codPhone, setCodPhone] = useState('0988 123 456');
  const [codNote, setCodNote] = useState('Giao giờ hành chính, gọi trước 15 phút');

  // Specific inputs for "Thẻ ghi nợ" (Debit Card)
  const [cardBank, setCardBank] = useState('Vietcombank');
  const [cardNumber, setCardNumber] = useState('9704 3600 8899 1234');
  const [cardHolder, setCardHolder] = useState('NGUYEN VAN A');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('888');

  // VietQR instant payment state
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [copiedStk, setCopiedStk] = useState(false);
  const [copiedMemo, setCopiedMemo] = useState(false);
  const [transferNote, setTransferNote] = useState('Thanh toán đơn giỏ hàng Luvio');

  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutResult, setCheckoutResult] = useState<{
    orderId: string;
    totalGmv: number;
    cashbackAmount: number;
    message: string;
    paymentMethod: string;
    paymentLabel: string;
  } | null>(null);

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(Math.round(num)) + '₫';
  };

  const reloadCart = () => {
    setItems(CartService.getCart());
  };

  useEffect(() => {
    reloadCart();

    const unsub = eventBus.subscribe(MFE_EVENTS.CART_UPDATED, (newItems: CartItem[]) => {
      setItems(newItems || []);
    });

    return unsub;
  }, []);

  const handleUpdateQty = (itemId: string, newQty: number) => {
    const updated = CartService.updateQuantity(itemId, newQty);
    setItems(updated);
  };

  const handleRemove = (itemId: string) => {
    const updated = CartService.removeFromCart(itemId);
    setItems(updated);
  };

  const handleApplyVoucher = (codeToApply?: string) => {
    const code = (codeToApply || voucherInput).trim().toUpperCase();
    setVoucherError(null);

    if (!code) {
      setVoucherError('Vui lòng nhập mã giảm giá.');
      return;
    }

    if (code === 'LUVIO50K') {
      setAppliedVoucher({ code, discount: 50000, note: 'Giảm trực tiếp 50.000₫ cho đơn hàng Luvio' });
    } else if (code === 'FREESHIP') {
      setAppliedVoucher({ code, discount: 25000, note: 'Miễn phí vận chuyển toàn quốc (-25.000₫)' });
    } else if (code === 'VIP100K') {
      setAppliedVoucher({ code, discount: 100000, note: 'Ưu đãi thành viên VIP (-100.000₫)' });
    } else {
      setVoucherError('Mã ưu đãi không hợp lệ hoặc đã hết hạn.');
    }
  };

  const summary = CartService.getCartSummary(items);
  const voucherDiscount = appliedVoucher ? appliedVoucher.discount : 0;
  // If paymentMethod is 'instant', provide a 0.5% instant bonus discount simulation
  const instantBonusDiscount = paymentMethod === 'instant' ? Math.round(summary.totalGmv * 0.005) : 0;
  const finalPayable = Math.max(0, summary.totalGmv - voucherDiscount - instantBonusDiscount);

  // Copy helper
  const handleCopyText = (text: string, type: 'stk' | 'memo') => {
    navigator.clipboard?.writeText(text);
    if (type === 'stk') {
      setCopiedStk(true);
      setTimeout(() => setCopiedStk(false), 2000);
    } else {
      setCopiedMemo(true);
      setTimeout(() => setCopiedMemo(false), 2000);
    }
  };

  const handleCheckout = async () => {
    if (items.length === 0) return;
    setCheckoutError(null);

    // Validation
    if (paymentMethod === 'cod') {
      if (!codAddress.trim()) {
        setCheckoutError('Vui lòng nhập địa chỉ nhận hàng khi chọn Thanh toán khi được giao.');
        return;
      }
      if (!codPhone.trim()) {
        setCheckoutError('Vui lòng nhập số điện thoại liên hệ nhận hàng.');
        return;
      }
    } else if (paymentMethod === 'debit_card') {
      if (cardNumber.replace(/\s/g, '').length < 12) {
        setCheckoutError('Vui lòng nhập số thẻ ghi nợ hợp lệ (từ 12 đến 16 số).');
        return;
      }
      if (!cardHolder.trim()) {
        setCheckoutError('Vui lòng nhập tên chủ thẻ ghi nợ in trên mặt thẻ.');
        return;
      }
    }

    let paymentLabel = 'Thanh toán luôn (VietQR 24/7)';
    let paymentDetails: any = {};

    if (paymentMethod === 'instant') {
      paymentLabel = 'Thanh toán luôn (VietQR / Chuyển khoản 24/7)';
      paymentDetails = {
        bankName: 'MB Bank',
        accountNumber: '9988226688',
        accountName: 'CONG TY CP CONG NGHE LUVIO',
        amount: finalPayable,
      };
    } else if (paymentMethod === 'cod') {
      paymentLabel = 'Thanh toán khi được giao (COD - Tiền mặt)';
      paymentDetails = {
        shippingAddress: codAddress,
        phone: codPhone,
        note: codNote,
        codFee: 0,
      };
    } else if (paymentMethod === 'debit_card') {
      const maskedCard = cardNumber.slice(-4) ? `•••• ${cardNumber.slice(-4)}` : '•••• 1234';
      paymentLabel = `Thẻ ghi nợ ${cardBank} (${maskedCard})`;
      paymentDetails = {
        bank: cardBank,
        cardLast4: cardNumber.slice(-4),
        cardHolder: cardHolder.toUpperCase(),
        expiry: cardExpiry,
      };
    }

    setIsCheckingOut(true);
    try {
      const res = await CartService.checkout({
        paymentMethod,
        paymentLabel,
        paymentDetails,
        voucherCode: appliedVoucher?.code,
        voucherDiscount: voucherDiscount + instantBonusDiscount,
        note: `Hình thức thanh toán: ${paymentLabel}`,
      });

      setCheckoutResult(res);
      reloadCart();
    } catch (err: any) {
      setCheckoutError(err.message || 'Lỗi khi xử lý đặt hàng hoàn tiền.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-xs flex items-end md:items-stretch justify-end animate-in fade-in duration-200">
      {/* Backdrop click to close */}
      <div className="absolute inset-0 cursor-pointer" onClick={onClose}></div>

      {/* Native Bottom Sheet on Mobile (<768px) / Slide-over Drawer on Desktop */}
      <div className="relative w-full md:max-w-xl bg-white h-[92dvh] md:h-full rounded-t-3xl md:rounded-none shadow-2xl flex flex-col z-10 overflow-hidden animate-in slide-in-from-bottom md:slide-in-from-right duration-250">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 via-primary to-indigo-800 text-white px-4 pt-2.5 pb-4 md:p-5 shrink-0 shadow-sm">
          {/* Mobile Bottom Sheet Drag Handle */}
          <div className="md:hidden w-10 h-1 bg-white/35 rounded-full mx-auto mb-3"></div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white shadow-xs shrink-0">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm sm:text-base font-bold truncate">Giỏ Hàng Hoàn Tiền Luvio</h2>
                  <span className="text-[11px] font-bold px-2 py-0.2 rounded-full bg-white/20 text-blue-100 shrink-0">
                    {summary.itemCount} món
                  </span>
                </div>
                <p className="text-[11px] text-blue-100 truncate">
                  Tích lũy hoàn tiền &amp; đối soát dòng tiền tự động
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 active:scale-95"
              aria-label="Đóng giỏ hàng"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {checkoutResult ? (
            /* Checkout Success State */
            <div className="py-6 px-3 text-center space-y-4 animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center shadow-sm">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  Ghi nhận đơn thành công
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-2">
                  Đặt Hàng &amp; Kích Hoạt Hoàn Tiền Thành Công!
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Mã đơn hàng: <strong className="font-mono text-slate-800">{checkoutResult.orderId}</strong>
                </p>
              </div>

              {/* Payment Method Selected Card Confirmation */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-left space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-semibold">Phương thức đã chọn:</span>
                  <span className="font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                    {checkoutResult.paymentLabel}
                  </span>
                </div>

                {checkoutResult.paymentMethod === 'instant' && (
                  <div className="text-[11px] text-blue-700 bg-blue-50/70 p-2.5 rounded-xl border border-blue-200 space-y-1">
                    <div className="font-bold flex items-center gap-1.5 text-blue-900">
                      <Zap className="w-3.5 h-3.5 text-blue-600" />
                      <span>Thanh toán luôn - VietQR 24/7 đã kích hoạt</span>
                    </div>
                    <p className="text-slate-600">
                      Hệ thống tự động đồng bộ qua cổng Napas 24/7. Hoàn tiền được ghi nhận lập tức vào sổ cái kế toán Luvio.
                    </p>
                  </div>
                )}

                {checkoutResult.paymentMethod === 'cod' && (
                  <div className="text-[11px] text-emerald-800 bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-200 space-y-1">
                    <div className="font-bold flex items-center gap-1.5 text-emerald-900">
                      <Truck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Thanh toán khi được giao (COD)</span>
                    </div>
                    <p className="text-slate-600">
                      Đơn hàng đã chuyển tới đối tác chuẩn bị đóng gói. Bưu tá sẽ liên hệ giao hàng tận nơi. Bạn được quyền đồng kiểm hàng hóa trước khi thanh toán tiền mặt <strong>{formatVND(checkoutResult.totalGmv)}</strong>.
                    </p>
                  </div>
                )}

                {checkoutResult.paymentMethod === 'debit_card' && (
                  <div className="text-[11px] text-purple-800 bg-purple-50/70 p-2.5 rounded-xl border border-purple-200 space-y-1">
                    <div className="font-bold flex items-center gap-1.5 text-purple-900">
                      <CreditCard className="w-3.5 h-3.5 text-purple-600" />
                      <span>Giao dịch Thẻ ghi nợ bảo mật PCI-DSS</span>
                    </div>
                    <p className="text-slate-600">
                      Ủy quyền thanh toán thẻ ghi nợ thành công qua hạ tầng ngân hàng đối tác. Mã chuẩn chi giao dịch đã được lưu trữ an toàn.
                    </p>
                  </div>
                )}
              </div>

              {/* Cashback Highlight Card */}
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-orange-200 rounded-2xl p-4 text-left space-y-2">
                <div className="flex items-center justify-between text-xs text-orange-800 font-bold">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-orange-600" />
                    <span>Hoàn tiền tạm tính ghi nhận:</span>
                  </span>
                  <span className="text-base text-orange-600 font-black tabular-nums">
                    +{formatVND(checkoutResult.cashbackAmount)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Khoản hoàn tiền đã được ghi vào <strong>Sổ cái kế toán kép</strong> ở trạng thái{' '}
                  <span className="font-bold text-amber-700 bg-amber-100 px-1 rounded">PENDING</span>. Sau khi đối
                  tác giao hàng và đối soát qua thời gian an toàn, số dư sẽ chuyển thành{' '}
                  <span className="font-bold text-emerald-700 bg-emerald-100 px-1 rounded">AVAILABLE</span> để bạn rút về
                  ngân hàng.
                </p>
              </div>

              {/* 7-Step Progress Indicator */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-left space-y-2">
                <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                  <Repeat className="w-3.5 h-3.5 text-primary" />
                  <span>Tiến trình 7 bước đối soát Luvio:</span>
                </span>
                <div className="flex items-center gap-1 text-[10px] font-bold">
                  <span className="px-2 py-0.5 rounded bg-emerald-600 text-white">1. Đã ghi nhận</span>
                  <ArrowRight className="w-3 h-3 text-slate-400" />
                  <span className="px-2 py-0.5 rounded bg-amber-500 text-white">2. Tạm tính (PENDING)</span>
                  <ArrowRight className="w-3 h-3 text-slate-400" />
                  <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-500">3. Đối soát đối tác</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const orderId = checkoutResult.orderId;
                    setCheckoutResult(null);
                    onClose();
                    eventBus.emit(MFE_EVENTS.OPEN_REVIEW_MODAL, {
                      orderId,
                      productName: 'Sản phẩm giỏ hàng Luvio',
                      merchantName: 'Luvio Partners',
                    });
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
                >
                  <Star className="w-4 h-4 fill-white" />
                  <span>Đánh Giá &amp; Nhận Xét Đơn Hàng Ngay</span>
                </button>

                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutResult(null);
                      onClose();
                      if (onOpenWallet) onOpenWallet();
                    }}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
                  >
                    Xem trong Ví Hoàn Tiền
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutResult(null);
                      onClose();
                    }}
                    className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all cursor-pointer"
                  >
                    Tiếp tục mua sắm
                  </button>
                </div>
              </div>
            </div>
          ) : items.length === 0 ? (
            /* Empty Cart State */
            <div className="py-16 text-center space-y-4">
              <div className="w-20 h-20 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                <ShoppingBag className="w-10 h-10" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-800">Giỏ hàng của bạn đang trống</h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  Khám phá các sản phẩm và thương hiệu đối tác hoàn tiền đến 30% để thêm vào giỏ!
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'offers');
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-container transition-all shadow-sm cursor-pointer"
              >
                <span>Khám phá ưu đãi ngay</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            /* Has Items Cart */
            <>
              {/* Product List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                  <span>Sản phẩm trong giỏ ({items.length})</span>
                  <button
                    type="button"
                    onClick={() => CartService.clearCart()}
                    className="text-rose-600 hover:underline cursor-pointer flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xóa toàn bộ</span>
                  </button>
                </div>

                <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-xs">
                  {items.map((item) => (
                    <div key={item.id} className="p-3.5 flex items-start gap-3 hover:bg-slate-50/50 transition-colors">
                      {/* Product Thumbnail */}
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                        <img
                          src={item.image}
                          alt={item.productName}
                          className="w-full h-full object-cover"
                          onError={handleImageError}
                        />
                      </div>

                      {/* Info & Pricing */}
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.2 rounded-md">
                              {item.merchantName}
                            </span>
                            <h4 className="text-xs font-bold text-slate-900 line-clamp-1 mt-0.5">
                              {item.productName}
                            </h4>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemove(item.id)}
                            className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer transition-colors"
                            title="Xóa sản phẩm"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Selected options if any */}
                        {item.selectedOptions && Object.keys(item.selectedOptions).length > 0 && (
                          <div className="text-[10px] text-slate-500 font-medium">
                            {Object.entries(item.selectedOptions)
                              .map(([k, v]) => `${k}: ${v}`)
                              .join(' • ')}
                          </div>
                        )}

                        {/* Price & Cashback Badge */}
                        <div className="flex items-center justify-between pt-1">
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-xs font-bold text-slate-900 tabular-nums">
                              {formatVND(item.price)}
                            </span>
                            {item.originalPrice > item.price && (
                              <span className="text-[10px] text-slate-400 line-through tabular-nums">
                                {formatVND(item.originalPrice)}
                              </span>
                            )}
                          </div>

                          <span className="text-[10px] font-extrabold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.2 rounded">
                            Hoàn {item.cashbackRate}% (+{formatVND(item.cashbackAmount * item.quantity)})
                          </span>
                        </div>

                        {/* Quantity Stepper */}
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                          <span className="text-[11px] text-slate-500">Số lượng:</span>
                          <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                            <button
                              type="button"
                              onClick={() => handleUpdateQty(item.id, item.quantity - 1)}
                              className="w-9 h-9 md:w-7 md:h-7 flex items-center justify-center text-slate-600 hover:bg-slate-200 active:bg-slate-200 cursor-pointer"
                              aria-label="Giảm số lượng"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-bold text-slate-800 tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleUpdateQty(item.id, item.quantity + 1)}
                              className="w-9 h-9 md:w-7 md:h-7 flex items-center justify-center text-slate-600 hover:bg-slate-200 active:bg-slate-200 cursor-pointer"
                              aria-label="Tăng số lượng"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Voucher Input & Quick Codes */}
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-primary" />
                    <span>Mã Giảm Giá / Voucher</span>
                  </span>
                  {appliedVoucher && (
                    <button
                      type="button"
                      onClick={() => setAppliedVoucher(null)}
                      className="text-[11px] text-rose-600 font-semibold hover:underline cursor-pointer"
                    >
                      Bỏ áp dụng
                    </button>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value)}
                    placeholder="Nhập mã ưu đãi (ví dụ: LUVIO50K)"
                    className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs uppercase font-mono font-bold text-slate-800 placeholder:normal-case placeholder:font-normal"
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyVoucher()}
                    className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                  >
                    Áp dụng
                  </button>
                </div>

                {/* Quick Voucher Chips */}
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => handleApplyVoucher('LUVIO50K')}
                    className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-primary hover:border-primary cursor-pointer transition-colors"
                  >
                    LUVIO50K (-50k)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyVoucher('FREESHIP')}
                    className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-emerald-700 hover:border-emerald-600 cursor-pointer transition-colors"
                  >
                    FREESHIP (-25k)
                  </button>
                </div>

                {appliedVoucher && (
                  <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center justify-between">
                    <span>{appliedVoucher.note}</span>
                    <strong className="font-mono">-{formatVND(appliedVoucher.discount)}</strong>
                  </div>
                )}

                {voucherError && (
                  <div className="text-[11px] text-rose-600 font-semibold">{voucherError}</div>
                )}
              </div>

              {/* =========================================================================
                  3 PAYMENT TYPES REQUESTED:
                  1. Thanh toán luôn (Pay Now / Instant online payment: VietQR 24/7)
                  2. Thanh toán khi được giao (COD - Cash on delivery)
                  3. Thẻ ghi nợ (Debit Card: Visa/Mastercard & NAPAS Debit)
              ========================================================================= */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 block">
                    Chọn hình thức thanh toán khi đặt mua:
                  </span>
                  <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                    3 lựa chọn tiện lợi
                  </span>
                </div>

                {/* 3 Payment Options Radios */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  {/* 1. Thanh toán luôn */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('instant')}
                    className={`p-3 rounded-2xl border text-left flex flex-col justify-between gap-2 cursor-pointer transition-all ${
                      paymentMethod === 'instant'
                        ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-500 shadow-sm'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                        <Zap className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">
                        +0.5% Hoàn
                      </span>
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 text-xs sm:text-[13px]">Thanh toán luôn</div>
                      <div className="text-[10px] text-slate-500 font-medium mt-0.5">
                        VietQR 24/7 tức thì
                      </div>
                    </div>
                  </button>

                  {/* 2. Thanh toán khi được giao (COD) */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`p-3 rounded-2xl border text-left flex flex-col justify-between gap-2 cursor-pointer transition-all ${
                      paymentMethod === 'cod'
                        ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-500 shadow-sm'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                        <Truck className="w-4 h-4 text-emerald-600" />
                      </div>
                      <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">
                        Đồng kiểm
                      </span>
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 text-xs sm:text-[13px]">Thanh toán khi được giao</div>
                      <div className="text-[10px] text-slate-500 font-medium mt-0.5">
                        COD tiền mặt khi nhận
                      </div>
                    </div>
                  </button>

                  {/* 3. Thẻ ghi nợ */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('debit_card')}
                    className={`p-3 rounded-2xl border text-left flex flex-col justify-between gap-2 cursor-pointer transition-all ${
                      paymentMethod === 'debit_card'
                        ? 'border-purple-600 bg-purple-50/60 ring-2 ring-purple-500 shadow-sm'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                        <CreditCard className="w-4 h-4 text-purple-600" />
                      </div>
                      <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-100 text-purple-700">
                        PCI-DSS
                      </span>
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 text-xs sm:text-[13px]">Thẻ ghi nợ</div>
                      <div className="text-[10px] text-slate-500 font-medium mt-0.5">
                        Visa / Master / NAPAS
                      </div>
                    </div>
                  </button>
                </div>

                {/* Sub-Panel: Dynamic Form / Preview based on Selected Payment Method */}
                {/* 1. Dynamic Panel for "Thanh toán luôn" */}
                {paymentMethod === 'instant' && (
                  <div className="p-4 bg-gradient-to-br from-blue-50/80 to-indigo-50/80 border border-blue-200 rounded-2xl space-y-3 animate-in fade-in duration-150">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                        <QrCode className="w-4 h-4 text-blue-600" />
                        <span>Mã VietQR Thanh Toán Luôn (Khớp Lệnh Tức Thì)</span>
                      </span>
                      <span className="text-[10px] font-extrabold text-blue-700 bg-blue-100/80 px-2 py-0.5 rounded-full">
                        Tự động 24/7
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-4 bg-white p-3.5 rounded-xl border border-blue-150 shadow-2xs">
                      {/* VietQR Code Box */}
                      <div
                        onClick={() => setIsQrModalOpen(true)}
                        className="w-28 h-28 bg-white border-2 border-blue-200 hover:border-blue-500 rounded-xl p-1 flex flex-col items-center justify-center shadow-xs shrink-0 cursor-pointer group relative transition-all"
                        title="Bấm để phóng to mã QR quét thanh toán"
                      >
                        <img
                          src={`https://img.vietqr.io/image/MB-9988226688-compact2.png?amount=${finalPayable}&addInfo=LUVIO+THANHTOANLUON&accountName=CONG+TY+CP+CONG+NGHE+LUVIO`}
                          alt="VietQR MB Bank"
                          className="w-full h-full object-contain rounded-lg group-hover:scale-105 transition-transform"
                          onError={(e) => {
                            // Fallback to SVG QR representation if blocked
                            (e.currentTarget as HTMLElement).style.display = 'none';
                            const fallback = e.currentTarget.parentElement?.querySelector('.qr-fallback');
                            if (fallback) (fallback as HTMLElement).style.display = 'flex';
                          }}
                        />
                        <div className="qr-fallback hidden w-full h-full bg-slate-900 rounded-lg flex flex-col items-center justify-center text-white p-1 text-center">
                          <QrCode className="w-12 h-12 text-white" />
                          <span className="text-[7px] font-mono tracking-tighter text-blue-200 mt-0.5">
                            VIETQR • NAPAS247
                          </span>
                        </div>
                        <span className="absolute bottom-1 bg-black/75 text-[8px] text-white font-bold px-1.5 py-0.2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                          Phóng to QR
                        </span>
                      </div>

                      {/* Bank Details & Copy */}
                      <div className="flex-1 min-w-0 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 text-[11px]">Ngân hàng:</span>
                          <span className="font-bold text-slate-900">MB Bank (Quân Đội)</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 text-[11px]">Số tài khoản:</span>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-black text-blue-700 text-sm">9988226688</span>
                            <button
                              type="button"
                              onClick={() => handleCopyText('9988226688', 'stk')}
                              className="text-[10px] text-blue-600 hover:text-blue-800 font-bold p-1 hover:bg-blue-50 rounded cursor-pointer"
                              title="Sao chép STK"
                            >
                              {copiedStk ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 text-[11px]">Chủ tài khoản:</span>
                          <span className="font-bold text-slate-800 text-[11px]">CONG TY CP LUVIO</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 text-[11px]">Số tiền thanh toán:</span>
                          <span className="font-mono font-black text-emerald-600 text-sm">
                            {formatVND(finalPayable)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                          <span className="text-slate-500 text-[11px]">Nội dung CK:</span>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-slate-800 text-[11px]">
                              LUVIO THANHTOANLUON
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyText('LUVIO THANHTOANLUON', 'memo')}
                              className="text-[10px] text-blue-600 hover:text-blue-800 font-bold p-1 hover:bg-blue-50 rounded cursor-pointer"
                              title="Sao chép nội dung"
                            >
                              {copiedMemo ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-blue-800">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>Ưu đãi thanh toán luôn: <strong>Tặng thêm 0.5% hoàn tiền</strong> vào ví ngay sau khi quét mã!</span>
                    </div>

                    {/* Direct Order Button for Instant Payment */}
                    <div className="pt-2.5 border-t border-blue-200 flex flex-col sm:flex-row items-center justify-between gap-2">
                      <div className="text-[11px] text-blue-800 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span>Hình thức đã chọn: <strong>Thanh toán luôn (VietQR)</strong></span>
                      </div>
                      <button
                        type="button"
                        disabled={isCheckingOut}
                        onClick={() => setIsQrModalOpen(true)}
                        className="w-full sm:w-auto py-2 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                      >
                        <QrCode className="w-3.5 h-3.5 text-amber-300" />
                        <span>Bấm Đặt Hàng &amp; Quét Mã VietQR</span>
                        <span className="font-mono font-black text-amber-200 ml-1">({formatVND(finalPayable)})</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* 2. Dynamic Panel for "Thanh toán khi được giao" (COD) */}
                {paymentMethod === 'cod' && (
                  <div className="p-4 bg-gradient-to-br from-emerald-50/80 to-teal-50/80 border border-emerald-200 rounded-2xl space-y-3 animate-in fade-in duration-150">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                        <Truck className="w-4 h-4 text-emerald-600" />
                        <span>Thông Tin Giao Hàng &amp; Thanh Toán Tiền Mặt Khi Nhận</span>
                      </span>
                      <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                        Phí COD 0đ
                      </span>
                    </div>

                    <div className="space-y-2 bg-white p-3.5 rounded-xl border border-emerald-150 text-xs">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-emerald-600" />
                          <span>Địa chỉ giao hàng tận nơi:</span>
                        </label>
                        <input
                          type="text"
                          value={codAddress}
                          onChange={(e) => setCodAddress(e.target.value)}
                          placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành..."
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 font-medium focus:bg-white focus:border-emerald-500 focus:outline-hidden"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                            <Phone className="w-3 h-3 text-emerald-600" />
                            <span>Số điện thoại người nhận:</span>
                          </label>
                          <input
                            type="text"
                            value={codPhone}
                            onChange={(e) => setCodPhone(e.target.value)}
                            placeholder="Ví dụ: 0988 123 456"
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 font-mono font-bold focus:bg-white focus:border-emerald-500 focus:outline-hidden"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                            <FileText className="w-3 h-3 text-emerald-600" />
                            <span>Ghi chú cho bưu tá:</span>
                          </label>
                          <input
                            type="text"
                            value={codNote}
                            onChange={(e) => setCodNote(e.target.value)}
                            placeholder="Giao giờ hành chính..."
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 font-medium focus:bg-white focus:border-emerald-500 focus:outline-hidden"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 text-[11px] text-emerald-800">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Chính sách đồng kiểm:</strong> Bạn được quyền mở hộp kiểm tra đúng mẫu mã, số lượng trước khi thanh toán tiền mặt cho Shipper. Không phát sinh phụ phí thu hộ COD.
                      </span>
                    </div>

                    {/* Direct Order Button for COD */}
                    <div className="pt-2.5 border-t border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-2">
                      <div className="text-[11px] text-emerald-800 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>Hình thức đã chọn: <strong>Thanh toán khi được giao (COD)</strong></span>
                      </div>
                      <button
                        type="button"
                        disabled={isCheckingOut}
                        onClick={handleCheckout}
                        className="w-full sm:w-auto py-2 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                      >
                        {isCheckingOut ? (
                          <>
                            <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                            <span>Đang xử lý...</span>
                          </>
                        ) : (
                          <>
                            <Truck className="w-3.5 h-3.5 text-emerald-200" />
                            <span>Bấm Đặt Hàng Giao Tận Nơi (COD)</span>
                            <span className="font-mono font-black text-emerald-100 ml-1">({formatVND(finalPayable)})</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* 3. Dynamic Panel for "Thẻ ghi nợ" (Debit Card) */}
                {paymentMethod === 'debit_card' && (
                  <div className="p-4 bg-gradient-to-br from-purple-50/80 to-slate-50 border border-purple-200 rounded-2xl space-y-3 animate-in fade-in duration-150">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                        <CreditCard className="w-4 h-4 text-purple-600" />
                        <span>Thẻ Ghi Nợ Quốc Tế &amp; Thẻ Ghi Nợ Nội Địa (NAPAS / Visa Debit)</span>
                      </span>
                      <span className="text-[10px] font-extrabold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Lock className="w-3 h-3" /> PCI-DSS V4.0
                      </span>
                    </div>

                    {/* Virtual Modern Debit Card Preview */}
                    <div className="w-full max-w-sm mx-auto bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-900 text-white rounded-2xl p-4 shadow-lg border border-indigo-700/50 space-y-3 relative overflow-hidden">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-amber-300" />
                          <span className="text-xs font-bold tracking-wide uppercase">{cardBank}</span>
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded text-amber-300">
                          DEBIT CARD
                        </span>
                      </div>

                      {/* Chip */}
                      <div className="w-8 h-6 rounded bg-amber-200/80 border border-amber-300 flex items-center justify-center">
                        <div className="w-6 h-4 border border-amber-400/80 rounded-xs"></div>
                      </div>

                      {/* Card Number */}
                      <div className="font-mono text-sm tracking-widest text-slate-150 font-bold">
                        {cardNumber || '•••• •••• •••• ••••'}
                      </div>

                      {/* Holder & Expiry */}
                      <div className="flex items-end justify-between text-[10px] uppercase tracking-wider pt-1 border-t border-white/10">
                        <div>
                          <div className="text-slate-400 text-[8px]">Chủ thẻ ghi nợ</div>
                          <div className="font-bold text-slate-200 line-clamp-1">{cardHolder || 'NGUYEN VAN A'}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-slate-400 text-[8px]">Hết hạn</div>
                          <div className="font-mono font-bold text-slate-200">{cardExpiry || '12/28'}</div>
                        </div>
                      </div>
                    </div>

                    {/* Debit Card Form Fields */}
                    <div className="space-y-2.5 bg-white p-3.5 rounded-xl border border-purple-150 text-xs">
                      {/* Bank Selector */}
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Ngân hàng phát hành thẻ ghi nợ:
                        </label>
                        <select
                          value={cardBank}
                          onChange={(e) => setCardBank(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 font-semibold focus:bg-white focus:border-purple-500 focus:outline-hidden"
                        >
                          {DEBIT_BANKS.map((b) => (
                            <option key={b.id} value={b.name}>
                              {b.name} - {b.fullName}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Card Number Input */}
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Số thẻ ghi nợ (16 số trên mặt thẻ):
                        </label>
                        <input
                          type="text"
                          maxLength={19}
                          value={cardNumber}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, '').replace(/(\d{4})/g, '$1 ').trim();
                            setCardNumber(val);
                          }}
                          placeholder="9704 3600 1234 5678"
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono font-bold text-slate-800 focus:bg-white focus:border-purple-500 focus:outline-hidden"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            Tên in trên thẻ (không dấu):
                          </label>
                          <input
                            type="text"
                            value={cardHolder}
                            onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                            placeholder="NGUYEN VAN A"
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-bold uppercase text-slate-800 focus:bg-white focus:border-purple-500 focus:outline-hidden"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              Hết hạn:
                            </label>
                            <input
                              type="text"
                              maxLength={5}
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                              placeholder="MM/YY"
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-mono font-bold text-center text-slate-800 focus:bg-white focus:border-purple-500 focus:outline-hidden"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              CVV/CVC:
                            </label>
                            <input
                              type="password"
                              maxLength={3}
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value)}
                              placeholder="•••"
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-mono font-bold text-center text-slate-800 focus:bg-white focus:border-purple-500 focus:outline-hidden"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-purple-800">
                      <Lock className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span>Xác thực 3D-Secure mã OTP qua SMS ngân hàng khi hoàn tất đặt hàng. Thông tin thẻ được mã hóa tuyệt đối.</span>
                    </div>

                    {/* Direct Order Button for Debit Card */}
                    <div className="pt-2.5 border-t border-purple-200 flex flex-col sm:flex-row items-center justify-between gap-2">
                      <div className="text-[11px] text-purple-800 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                        <span>Hình thức đã chọn: <strong>Thẻ ghi nợ ({cardBank})</strong></span>
                      </div>
                      <button
                        type="button"
                        disabled={isCheckingOut}
                        onClick={handleCheckout}
                        className="w-full sm:w-auto py-2 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-700 hover:from-purple-700 hover:to-indigo-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                      >
                        {isCheckingOut ? (
                          <>
                            <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                            <span>Đang xử lý...</span>
                          </>
                        ) : (
                          <>
                            <CreditCard className="w-3.5 h-3.5 text-purple-200" />
                            <span>Bấm Đặt Hàng Qua Thẻ Ghi Nợ</span>
                            <span className="font-mono font-black text-purple-100 ml-1">({formatVND(finalPayable)})</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Checkout Error Toast */}
              {checkoutError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{checkoutError}</span>
                </div>
              )}

              {/* Order Cost & Cashflow Engine Summary */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs space-y-2">
                <div className="flex justify-between text-slate-600">
                  <span>Tổng tiền hàng (GMV):</span>
                  <span className="font-mono text-slate-800 font-semibold">{formatVND(summary.totalGmv)}</span>
                </div>

                {appliedVoucher && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Giảm giá voucher ({appliedVoucher.code}):</span>
                    <span className="font-mono">-{formatVND(appliedVoucher.discount)}</span>
                  </div>
                )}

                {instantBonusDiscount > 0 && (
                  <div className="flex justify-between text-blue-700 font-semibold">
                    <span>Ưu đãi thanh toán luôn (+0.5%):</span>
                    <span className="font-mono">-{formatVND(instantBonusDiscount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-600">
                  <span>Phí giao hàng:</span>
                  <span className="text-emerald-600 font-bold">Miễn phí (0đ)</span>
                </div>

                <div className="border-t border-slate-200 pt-2 flex justify-between items-baseline">
                  <span className="font-bold text-slate-900 text-sm">Tổng thanh toán:</span>
                  <span className="font-black text-slate-900 text-base font-mono">{formatVND(finalPayable)}</span>
                </div>

                {/* Cashback & Financial Engine Card */}
                <div className="mt-2 bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-xl p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-orange-900 font-bold">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                      <span>Hoàn tiền vào ví Luvio:</span>
                    </span>
                    <span className="text-sm font-black text-orange-600 tabular-nums">
                      +{formatVND(summary.totalCashback)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-600">
                    <span>Đại sứ hoa hồng nhận (10% N):</span>
                    <span className="text-purple-700 font-bold">
                      +{formatVND(Math.round(summary.totalCashback * 0.15))}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 pt-1 border-t border-orange-200/60 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
                    <span>Bảo lãnh hoàn tiền theo quy trình 7 bước đối soát minh bạch V1.0</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Bottom Checkout Action */}
        {!checkoutResult && items.length > 0 && (
          <div className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] bg-white border-t border-slate-200 shrink-0 space-y-2.5 shadow-lg">
            {/* Quick Summary Pill above main Order Button */}
            <div className="flex items-center justify-between text-xs px-1">
              <span className="text-slate-500 flex items-center gap-1">
                <span>Hình thức:</span>
                <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-full">
                  {paymentMethod === 'instant' && '⚡ Thanh toán luôn'}
                  {paymentMethod === 'cod' && '🚚 Khi được giao (COD)'}
                  {paymentMethod === 'debit_card' && `💳 Thẻ ghi nợ (${cardBank})`}
                </span>
              </span>
              <span className="font-mono font-bold text-slate-900 text-sm">
                {formatVND(finalPayable)}
              </span>
            </div>

            {/* Ghi chú chuyển khoản / Đơn hàng */}
            <div className="bg-slate-50 p-2.5 rounded-2xl border border-slate-200/80 space-y-1">
              <label className="text-[11px] font-bold text-slate-700 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-blue-600" />
                  <span>Ghi chú chuyển khoản / Đơn hàng:</span>
                </span>
                <span className="text-[10px] text-slate-400">Tùy chọn</span>
              </label>
              <input
                type="text"
                value={transferNote}
                onChange={(e) => setTransferNote(e.target.value)}
                placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi giao..."
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-500 text-slate-800 placeholder:text-slate-400"
              />
            </div>

            {/* Main Order Button */}
            <button
              type="button"
              disabled={isCheckingOut}
              onClick={() => {
                if (paymentMethod === 'instant') {
                  setIsQrModalOpen(true);
                } else {
                  handleCheckout();
                }
              }}
              className={`w-full py-3.5 px-6 rounded-2xl text-white font-extrabold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 shadow-md ${
                paymentMethod === 'instant'
                  ? 'bg-gradient-to-r from-blue-600 via-primary to-indigo-600 hover:shadow-blue-500/30'
                  : paymentMethod === 'cod'
                  ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-teal-700 hover:shadow-emerald-500/30'
                  : 'bg-gradient-to-r from-purple-600 via-indigo-600 to-indigo-700 hover:shadow-purple-500/30'
              }`}
            >
              {isCheckingOut ? (
                <>
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span className="text-sm">Đang xử lý đặt hàng...</span>
                </>
              ) : (
                <>
                  {paymentMethod === 'instant' && <QrCode className="w-4 h-4 text-amber-300 shrink-0" />}
                  {paymentMethod === 'cod' && <Truck className="w-4 h-4 text-emerald-200 shrink-0" />}
                  {paymentMethod === 'debit_card' && <CreditCard className="w-4 h-4 text-purple-200 shrink-0" />}
                  <span>
                    {paymentMethod === 'instant' && `Đặt Mua Ngay • VietQR`}
                    {paymentMethod === 'cod' && `Đặt Mua Ngay • COD`}
                    {paymentMethod === 'debit_card' && `Đặt Mua Ngay • Thẻ Ghi Nợ`}
                  </span>
                  <span className="bg-white/20 px-2 py-0.5 rounded-lg text-xs font-mono font-bold">
                    +{formatVND(summary.totalCashback)}
                  </span>
                </>
              )}
            </button>
            <p className="text-[10px] text-center text-slate-500">
              {paymentMethod === 'instant' && '✓ Quét mã VietQR 24/7 tức thì • Ghi nhận hoàn tiền ngay vào Ví'}
              {paymentMethod === 'cod' && '✓ Đồng kiểm hàng hóa trước khi thanh toán tiền mặt cho bưu tá • Phí COD 0đ'}
              {paymentMethod === 'debit_card' && '✓ Thẻ ghi nợ bảo mật chuẩn PCI-DSS • Xác thực OTP qua SMS ngân hàng'}
            </p>
          </div>
        )}

        {/* Global VietQR Payment Modal for Cart */}
        <VietQRPaymentModal
          isOpen={isQrModalOpen}
          orderInfo={{
            orderId: `ORD-${Date.now().toString().slice(-6)}`,
            amount: finalPayable,
            cashbackAmount: summary.totalCashback,
            merchantName: items[0]?.merchantName || 'Luvio Partners',
            productName: `${items.length} sản phẩm giỏ hàng`,
            quantity: summary.itemCount,
            productImage: items[0]?.image,
            customerNote: transferNote,
            items: items.map((i) => ({
              name: i.productName,
              quantity: i.quantity,
              price: i.price,
              image: i.image,
            })),
          }}
          onClose={() => setIsQrModalOpen(false)}
          onConfirmSuccess={async () => {
            setIsQrModalOpen(false);
            await handleCheckout();
          }}
          onSwitchPaymentMethod={(method) => {
            setIsQrModalOpen(false);
            setPaymentMethod(method);
          }}
        />
      </div>
    </div>
  );
};
