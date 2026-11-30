import React, { useState, useEffect } from 'react';
import {
  X,
  QrCode,
  Copy,
  Check,
  CheckCircle2,
  Clock,
  Sparkles,
  Download,
  AlertCircle,
  ExternalLink,
  RefreshCw,
  Building2,
  ArrowRight,
  Star,
  MessageSquare,
  FileText,
  Edit3
} from 'lucide-react';
import { handleImageError } from '../utils/imageUtils';
import { eventBus, MFE_EVENTS } from '../micro-frontends/shared/event-bus.ts';

export interface VietQROrderInfo {
  orderId: string;
  amount: number;
  cashbackAmount: number;
  merchantName: string;
  productName?: string;
  quantity?: number;
  productImage?: string;
  items?: Array<{
    name: string;
    quantity: number;
    price: number;
    image?: string;
  }>;
  customerNote?: string;
}

interface VietQRPaymentModalProps {
  isOpen: boolean;
  orderInfo: VietQROrderInfo | null;
  onClose: () => void;
  onConfirmSuccess: () => void | Promise<void>;
  onSwitchPaymentMethod?: (method: 'cod' | 'debit_card') => void;
}

const SUPPORTED_BANKS = [
  {
    id: 'MB',
    name: 'MB Bank',
    fullName: 'Ngân hàng TMCP Quân Đội',
    accountNumber: '9988226688',
    accountName: 'CONG TY CP CONG NGHE LUVIO',
    badgeColor: 'bg-blue-600 text-white',
    shortCode: 'MB',
  },
  {
    id: 'VCB',
    name: 'Vietcombank',
    fullName: 'Ngân hàng TMCP Ngoại Thương VN',
    accountNumber: '1028839201',
    accountName: 'CONG TY CP CONG NGHE LUVIO',
    badgeColor: 'bg-emerald-600 text-white',
    shortCode: 'VCB',
  },
  {
    id: 'TCB',
    name: 'Techcombank',
    fullName: 'Ngân hàng TMCP Kỹ Thương VN',
    accountNumber: '19038291029',
    accountName: 'CONG TY CP CONG NGHE LUVIO',
    badgeColor: 'bg-rose-600 text-white',
    shortCode: 'TCB',
  },
];

export const VietQRPaymentModal: React.FC<VietQRPaymentModalProps> = ({
  isOpen,
  orderInfo,
  onClose,
  onConfirmSuccess,
  onSwitchPaymentMethod,
}) => {
  const [selectedBankIndex, setSelectedBankIndex] = useState(0);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [timeLeft, setTimeLeft] = useState(900); // 15 minutes
  const [qrLoadFailed, setQrLoadFailed] = useState(false);
  const [transferNote, setTransferNote] = useState<string>(orderInfo?.customerNote || '');

  useEffect(() => {
    if (orderInfo?.customerNote) {
      setTransferNote(orderInfo.customerNote);
    }
  }, [orderInfo?.customerNote]);

  const selectedBank = SUPPORTED_BANKS[selectedBankIndex];

  // 15-minute countdown timer
  useEffect(() => {
    if (!isOpen) {
      setTimeLeft(900);
      setIsVerifying(false);
      setIsVerified(false);
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen || !orderInfo) return null;

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(Math.round(num)) + '₫';
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeFormatted = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  const cleanOrderId = orderInfo.orderId.replace(/[^A-Za-z0-9]/g, '').slice(-8).toUpperCase();
  const baseMemo = `LUVIO ${cleanOrderId}`;
  const sanitizedNote = transferNote.trim().replace(/[^a-zA-Z0-9\s\u00C0-\u024F\u1EA0-\u1EF9]/g, '');
  const transferMemo = sanitizedNote ? `${baseMemo} ${sanitizedNote}` : baseMemo;

  // VietQR standard image endpoint
  const vietQrUrl = `https://img.vietqr.io/image/${selectedBank.id}-${selectedBank.accountNumber}-compact2.png?amount=${orderInfo.amount}&addInfo=${encodeURIComponent(
    transferMemo
  )}&accountName=${encodeURIComponent(selectedBank.accountName)}`;

  const handleCopyText = (text: string, field: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedField(field);
    setTimeout(() => {
      setCopiedField((curr) => (curr === field ? null : curr));
    }, 2000);
  };

  const handleConfirmPaid = async () => {
    setIsVerifying(true);
    // Simulate smart webhook / Napas 247 auto-reconciliation check
    setTimeout(async () => {
      setIsVerifying(false);
      setIsVerified(true);
      try {
        await onConfirmSuccess();
      } catch (err) {
        console.error('Error in onConfirmSuccess:', err);
      }
    }, 1200);
  };

  const handleDownloadQR = () => {
    const link = document.createElement('a');
    link.href = vietQrUrl;
    link.download = `VietQR-Luvio-${cleanOrderId}.png`;
    link.target = '_blank';
    link.click();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div className="fixed inset-0 cursor-pointer" onClick={onClose}></div>

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden z-10 border border-slate-200 animate-in zoom-in-95 duration-200 my-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-900 text-white p-4 sm:p-5 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center text-white shadow-inner">
              <QrCode className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm sm:text-base font-extrabold tracking-tight">Thanh Toán Quét Mã VietQR 24/7</h3>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-400 text-emerald-950">
                  Tức thì
                </span>
              </div>
              <p className="text-[11px] text-blue-100 flex items-center gap-1.5 mt-0.5">
                <span>Khớp lệnh Napas 24/7 tự động</span>
                <span>•</span>
                <span className="flex items-center gap-1 font-mono text-amber-300 font-bold">
                  <Clock className="w-3 h-3" />
                  {timeFormatted}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Đóng cửa sổ thanh toán"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-4 sm:p-5 space-y-4 max-h-[82vh] overflow-y-auto">
          {isVerified ? (
            /* Successful Payment View */
            <div className="py-6 px-3 text-center space-y-4 animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center shadow-sm">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  Thanh toán thành công
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-2">
                  Đã Khớp Lệnh Chuyển Khoản VietQR!
                </h3>
                <p className="text-xs text-slate-600 max-w-sm mx-auto">
                  Đơn hàng <strong className="font-mono text-slate-800">#{orderInfo.orderId}</strong> đã được đối soát tự động qua Napas 24/7.
                </p>
              </div>

              {/* Cashback credited pill */}
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-orange-200 rounded-2xl p-4 text-left space-y-1.5 shadow-2xs">
                <div className="flex items-center justify-between text-xs text-orange-900 font-bold">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-orange-600" />
                    <span>Hoàn tiền đã ghi nhận vào ví:</span>
                  </span>
                  <span className="text-base text-orange-600 font-black tabular-nums">
                    +{formatVND(orderInfo.cashbackAmount)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Khoản hoàn tiền được lưu trữ trong sổ cái kế toán kép Luvio và sẽ tự động chuyển thành khả dụng khi nhận hàng.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    eventBus.emit(MFE_EVENTS.OPEN_REVIEW_MODAL, {
                      orderId: orderInfo.orderId,
                      productName: orderInfo.productName || 'Sản phẩm mua sắm Luvio',
                      productImage: orderInfo.productImage,
                      merchantName: orderInfo.merchantName,
                    });
                  }}
                  className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-extrabold transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
                >
                  <Star className="w-4 h-4 fill-white" />
                  <span>Đánh Giá &amp; Nhận Xét Sản Phẩm Ngay</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
                >
                  Để sau
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Order Quick Summary Bar */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  {orderInfo.productImage ? (
                    <img
                      src={orderInfo.productImage}
                      alt={orderInfo.productName || 'Sản phẩm'}
                      className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                      onError={handleImageError}
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 font-bold">
                      <Building2 className="w-5 h-5" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-primary truncate">
                      {orderInfo.merchantName}
                    </div>
                    <div className="text-xs font-bold text-slate-800 truncate">
                      {orderInfo.productName || `${orderInfo.items?.length || 1} sản phẩm Luvio`}
                      {orderInfo.quantity && orderInfo.quantity > 1 ? ` (x${orderInfo.quantity})` : ''}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] text-slate-500 block">Số tiền cần thanh toán</span>
                  <span className="text-sm sm:text-base font-black text-rose-600 font-mono">
                    {formatVND(orderInfo.amount)}
                  </span>
                </div>
              </div>

              {/* Bank Selector Chips */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1.5">
                  Chọn ngân hàng nhận chuyển khoản VietQR:
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {SUPPORTED_BANKS.map((bank, index) => {
                    const isSelected = selectedBankIndex === index;
                    return (
                      <button
                        key={bank.id}
                        type="button"
                        onClick={() => {
                          setSelectedBankIndex(index);
                          setQrLoadFailed(false);
                        }}
                        className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50/80 border-blue-600 ring-2 ring-blue-500 shadow-2xs font-bold text-blue-900'
                            : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                        }`}
                      >
                        <div className="text-xs font-black">{bank.shortCode}</div>
                        <div className="text-[10px] text-slate-500 truncate mt-0.5">{bank.name}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* VietQR Code Visual & Guide */}
              <div className="bg-gradient-to-b from-slate-50 to-blue-50/50 p-4 rounded-2xl border border-blue-150 flex flex-col items-center justify-center text-center relative">
                {/* Brand Logo Header on Top of QR */}
                <div className="flex items-center justify-between w-full mb-3 px-1">
                  <span className="text-[11px] font-extrabold text-blue-900 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>Quét mã bằng app ngân hàng bất kỳ</span>
                  </span>
                  <span className="text-[10px] font-mono font-bold bg-white px-2 py-0.5 rounded border border-blue-200 text-blue-700">
                    NAPAS 24/7
                  </span>
                </div>

                {/* QR Container */}
                <div className="relative bg-white p-3 rounded-2xl border-2 border-blue-200 shadow-md">
                  {!qrLoadFailed ? (
                    <img
                      src={vietQrUrl}
                      alt="VietQR Payment Code"
                      className="w-48 h-48 sm:w-56 sm:h-56 object-contain rounded-lg"
                      onError={() => setQrLoadFailed(true)}
                    />
                  ) : (
                    /* High-contrast SVG Vector Fallback QR */
                    <div className="w-48 h-48 sm:w-56 sm:h-56 bg-slate-950 rounded-lg p-3 flex flex-col items-center justify-center text-white relative">
                      <QrCode className="w-28 h-28 text-white mb-1" />
                      <div className="text-[10px] font-mono font-black text-amber-300">VIETQR • {selectedBank.id}</div>
                      <div className="text-[9px] text-slate-300 font-mono mt-0.5">{selectedBank.accountNumber}</div>
                    </div>
                  )}

                  {/* Corner Accent Marks */}
                  <div className="absolute top-1 left-1 w-3 h-3 border-t-2 border-l-2 border-blue-600 rounded-tl-sm pointer-events-none"></div>
                  <div className="absolute top-1 right-1 w-3 h-3 border-t-2 border-r-2 border-blue-600 rounded-tr-sm pointer-events-none"></div>
                  <div className="absolute bottom-1 left-1 w-3 h-3 border-b-2 border-l-2 border-blue-600 rounded-bl-sm pointer-events-none"></div>
                  <div className="absolute bottom-1 right-1 w-3 h-3 border-b-2 border-r-2 border-blue-600 rounded-br-sm pointer-events-none"></div>
                </div>

                <div className="flex items-center gap-3 mt-3">
                  <button
                    type="button"
                    onClick={handleDownloadQR}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 bg-white hover:bg-blue-50 px-3 py-1.5 rounded-xl border border-blue-200 shadow-2xs transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Lưu mã QR vào thư viện ảnh</span>
                  </button>
                </div>
              </div>

              {/* Beneficiary Details & 1-Click Copy Cards */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2.5 text-xs">
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-200">
                  <span className="text-slate-500 font-semibold">Ngân hàng thụ hưởng:</span>
                  <span className="font-bold text-slate-900">{selectedBank.fullName}</span>
                </div>

                {/* Account Number */}
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-200">
                  <span className="text-slate-500 font-semibold">Số tài khoản:</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-black text-blue-700 text-sm">{selectedBank.accountNumber}</span>
                    <button
                      type="button"
                      onClick={() => handleCopyText(selectedBank.accountNumber, 'stk')}
                      className="px-2 py-1 bg-white hover:bg-blue-50 border border-slate-200 text-blue-600 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                      title="Sao chép số tài khoản"
                    >
                      {copiedField === 'stk' ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-600">Đã chép</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Sao chép</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Account Name */}
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-200">
                  <span className="text-slate-500 font-semibold">Chủ tài khoản:</span>
                  <span className="font-bold text-slate-800 text-[11px]">{selectedBank.accountName}</span>
                </div>

                {/* Amount */}
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-200">
                  <span className="text-slate-500 font-semibold">Số tiền chuyển chính xác:</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-black text-rose-600 text-sm sm:text-base">
                      {formatVND(orderInfo.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyText(String(Math.round(orderInfo.amount)), 'amount')}
                      className="px-2 py-1 bg-white hover:bg-blue-50 border border-slate-200 text-blue-600 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                      title="Sao chép số tiền"
                    >
                      {copiedField === 'amount' ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-600">Đã chép</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Sao chép</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Transfer Content / Memo */}
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <div>
                    <span className="text-slate-500 font-semibold block">Nội dung chuyển khoản (Memo):</span>
                    <span className="text-[10px] text-amber-700 font-medium">Bắt buộc để tự động cộng hoàn tiền</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-black text-slate-900 bg-amber-100 text-amber-900 px-2 py-1 rounded-md text-xs sm:text-sm">
                      {transferMemo}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyText(transferMemo, 'memo')}
                      className="px-2 py-1 bg-white hover:bg-blue-50 border border-slate-200 text-blue-600 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                      title="Sao chép nội dung"
                    >
                      {copiedField === 'memo' ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-600">Đã chép</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Sao chép</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Transfer Note / Ghi chú chuyển khoản */}
                <div className="pt-1 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-blue-600" />
                      <span>Ghi chú chuyển khoản:</span>
                    </label>
                    {transferNote && (
                      <button
                        type="button"
                        onClick={() => handleCopyText(transferNote, 'custom_note')}
                        className="text-[10px] text-blue-600 hover:underline font-bold flex items-center gap-0.5 cursor-pointer"
                      >
                        {copiedField === 'custom_note' ? (
                          <span className="text-emerald-600 flex items-center gap-0.5">
                            <Check className="w-3 h-3" /> Đã chép ghi chú
                          </span>
                        ) : (
                          <span className="flex items-center gap-0.5">
                            <Copy className="w-3 h-3" /> Chép riêng ghi chú
                          </span>
                        )}
                      </button>
                    )}
                  </div>

                  <input
                    type="text"
                    value={transferNote}
                    onChange={(e) => setTransferNote(e.target.value)}
                    placeholder="Nhập ghi chú chuyển khoản (vd: Giao giờ hành chính, gọi trước khi giao...)"
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-800 placeholder:text-slate-400"
                  />

                  {/* Suggestion pills */}
                  <div className="flex flex-wrap gap-1 items-center text-[10px]">
                    <span className="text-slate-400">Gợi ý:</span>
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
                    {transferNote && (
                      <button
                        type="button"
                        onClick={() => setTransferNote('')}
                        className="text-rose-500 hover:underline ml-1 cursor-pointer"
                      >
                        Xóa ghi chú
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Highlight Cashback Benefit */}
              <div className="p-3 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl flex items-center justify-between text-xs text-amber-900">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-orange-600 shrink-0" />
                  <span className="font-semibold">Hoàn tiền mặt nhận lại vào Ví:</span>
                </div>
                <strong className="text-sm font-black text-orange-700">+{formatVND(orderInfo.cashbackAmount)}</strong>
              </div>

              {/* Supported Banking Apps Strip */}
              <div className="text-center space-y-1">
                <span className="text-[10px] text-slate-400 font-medium">
                  Hỗ trợ quét qua tất cả ứng dụng ngân hàng &amp; ví điện tử:
                </span>
                <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-slate-600">
                  <span className="bg-slate-100 px-2 py-0.5 rounded">Vietcombank</span>
                  <span className="bg-slate-100 px-2 py-0.5 rounded">MB Bank</span>
                  <span className="bg-slate-100 px-2 py-0.5 rounded">Techcombank</span>
                  <span className="bg-slate-100 px-2 py-0.5 rounded">MoMo</span>
                  <span className="bg-slate-100 px-2 py-0.5 rounded">VNPay</span>
                </div>
              </div>

              {/* Bottom CTAs */}
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <button
                  type="button"
                  disabled={isVerifying}
                  onClick={handleConfirmPaid}
                  className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all cursor-pointer active:scale-98 disabled:opacity-60"
                >
                  {isVerifying ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Đang kiểm tra giao dịch Napas 24/7...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                      <span>Tôi Đã Chuyển Khoản Thành Công</span>
                      <span className="font-mono text-emerald-100 font-bold">({formatVND(orderInfo.amount)})</span>
                    </>
                  )}
                </button>

                {onSwitchPaymentMethod && (
                  <div className="flex items-center justify-center gap-3 text-[11px] pt-1">
                    <span className="text-slate-400">Hoặc thanh toán bằng:</span>
                    <button
                      type="button"
                      onClick={() => onSwitchPaymentMethod('cod')}
                      className="text-primary hover:underline font-bold cursor-pointer"
                    >
                      Tiền mặt khi nhận (COD)
                    </button>
                    <span className="text-slate-300">•</span>
                    <button
                      type="button"
                      onClick={() => onSwitchPaymentMethod('debit_card')}
                      className="text-purple-600 hover:underline font-bold cursor-pointer"
                    >
                      Thẻ ghi nợ
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
