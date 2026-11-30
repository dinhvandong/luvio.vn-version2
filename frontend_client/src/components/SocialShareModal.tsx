import React, { useState } from 'react';
import { CategoryProduct } from '../micro-frontends/catalog/category-products.data';

interface SocialShareModalProps {
  product: CategoryProduct;
  isOpen: boolean;
  onClose: () => void;
}

export const SocialShareModal: React.FC<SocialShareModalProps> = ({
  product,
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num) + '₫';
  };

  const shareUrl = `${window.location.origin}/category/${product.category}?product=${product.slug}&ref=LUVIO_VIP`;
  const shareTitle = `🔥 Mua ${product.name} tại ${product.brandName} nhận ngay hoàn tiền ${formatVND(product.cashbackAmount)} (${product.cashbackRate}%) qua Luvio!`;
  const promoMessage = `🎉 Deal hot trên Luvio: "${product.name}" từ ${product.brandName} đang được hoàn tiền ${product.cashbackRate}% (tiết kiệm ngay ${formatVND(product.cashbackAmount)}). Giá sau hoàn chỉ còn ${formatVND(product.effectivePrice)}!\n\n👉 Xem chi tiết & đặt ngay tại: ${shareUrl}`;

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCopyPromoMessage = () => {
    navigator.clipboard?.writeText(promoMessage);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2500);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: promoMessage,
          url: shareUrl,
        });
      } catch {
        // User cancelled share
      }
    } else {
      handleCopyLink();
    }
  };

  const socialChannels = [
    {
      id: 'facebook',
      name: 'Facebook',
      icon: (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      ),
      color: 'bg-[#1877F2] text-white hover:bg-[#166fe5]',
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareTitle)}`,
    },
    {
      id: 'zalo',
      name: 'Zalo',
      icon: (
        <span className="font-black text-xs tracking-tighter">Zalo</span>
      ),
      color: 'bg-[#0068FF] text-white hover:bg-[#005cd6]',
      url: `https://zalo.me/share?url=${encodeURIComponent(shareUrl)}`,
    },
    {
      id: 'telegram',
      name: 'Telegram',
      icon: (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
          <path d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0zm5.56 8.16l-1.97 9.28c-.15.65-.53.81-1.08.5l-3-2.21-1.45 1.4c-.16.16-.3.3-.61.3l.22-3.05 5.56-5.02c.24-.22-.05-.34-.38-.13l-6.87 4.33-2.95-.92c-.64-.2-.66-.64.14-.95l11.53-4.44c.54-.2 1.01.13.86.89z" />
        </svg>
      ),
      color: 'bg-[#229ED9] text-white hover:bg-[#1e8ec3]',
      url: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareTitle)}`,
    },
    {
      id: 'twitter',
      name: 'X (Twitter)',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
      color: 'bg-black text-white hover:bg-neutral-800',
      url: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareTitle)}`,
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      icon: (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
          <path d="M12.031 0C5.385 0 0 5.385 0 12.031c0 2.124.553 4.195 1.603 6.014L.069 23.931l6.059-1.589a11.967 11.967 0 005.903 1.547h.005c6.645 0 12.03-5.385 12.03-12.03C24.066 5.385 18.676 0 12.031 0zm0 22.031c-1.802 0-3.568-.484-5.113-1.401l-.367-.218-3.799.996 1.014-3.703-.239-.38a9.988 9.988 0 01-1.536-5.294C2.001 6.51 6.5 2.012 12.031 2.012c2.678 0 5.195 1.042 7.089 2.936a9.967 9.967 0 012.936 7.083c0 5.532-4.499 10-10.025 10z" />
        </svg>
      ),
      color: 'bg-[#25D366] text-white hover:bg-[#20ba5a]',
      url: `https://api.whatsapp.com/send?text=${encodeURIComponent(shareTitle + '\n' + shareUrl)}`,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-60 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden p-6 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[22px]">share</span>
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                Chia sẻ ưu đãi & nhận hoa hồng
              </h3>
              <p className="text-xs text-slate-500">
                Nhận 10% hoa hồng trọn đời khi bạn bè mua sắm qua liên kết của bạn
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Product Card Preview */}
        <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200/80 mb-5 flex items-center gap-3">
          <img
            src={product.image}
            alt={product.name}
            className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200"
          />
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-extrabold text-primary uppercase tracking-wider flex items-center gap-1">
              <span>{product.brandName}</span>
              <span className="text-slate-300">•</span>
              <span className="text-emerald-700 font-black">Hoàn {product.cashbackRate}%</span>
            </div>
            <h4 className="text-xs font-bold text-slate-900 truncate">{product.name}</h4>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-sm font-black text-slate-900">{formatVND(product.salePrice)}</span>
              <span className="text-[11px] text-emerald-700 font-bold bg-emerald-100/80 px-1.5 py-0.2 rounded">
                Hoàn +{formatVND(product.cashbackAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Social Media 1-Click Buttons */}
        <div className="mb-5">
          <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-2.5">
            Chia sẻ 1 chạm tới mạng xã hội:
          </label>
          <div className="grid grid-cols-5 gap-2">
            {socialChannels.map((c) => (
              <a
                key={c.id}
                href={c.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`py-3 px-2 rounded-2xl flex flex-col items-center justify-center gap-1.5 text-xs font-bold transition-all shadow-2xs hover:scale-105 active:scale-95 cursor-pointer ${c.color}`}
              >
                {c.icon}
                <span className="text-[11px] leading-tight truncate">{c.name}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Native Web Share for Mobile Devices */}
        {typeof navigator !== 'undefined' && 'share' in navigator && (
          <div className="mb-4">
            <button
              type="button"
              onClick={handleNativeShare}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer active:scale-98 transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">share</span>
              <span>Chia sẻ nhanh qua các ứng dụng khác (Zalo, Messenger, Instagram...)</span>
            </button>
          </div>
        )}

        {/* Copy Share Link Field */}
        <div className="space-y-3">
          <div>
            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">
              Liên kết giới thiệu độc quyền:
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 font-mono focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                  copiedLink
                    ? 'bg-emerald-600 text-white'
                    : 'bg-primary hover:bg-primary-container text-white shadow-xs'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">
                  {copiedLink ? 'check' : 'content_copy'}
                </span>
                <span>{copiedLink ? 'Đã sao chép!' : 'Sao chép link'}</span>
              </button>
            </div>
          </div>

          {/* Copy Message with Promo Pitch */}
          <div className="p-3 bg-purple-50/70 rounded-2xl border border-purple-150 flex items-center justify-between gap-3">
            <div className="text-xs text-purple-900 leading-relaxed min-w-0">
              <div className="font-bold flex items-center gap-1">
                <span className="material-symbols-outlined text-[15px] text-purple-700">stars</span>
                <span>Lời nhắn giới thiệu hấp dẫn:</span>
              </div>
              <p className="text-[11px] text-purple-700 line-clamp-1 mt-0.5">
                "{product.name} tại {product.brandName} hoàn {product.cashbackRate}%..."
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyPromoMessage}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold shrink-0 transition-all cursor-pointer ${
                copiedText
                  ? 'bg-emerald-600 text-white'
                  : 'bg-purple-600 hover:bg-purple-700 text-white'
              }`}
            >
              {copiedText ? 'Đã chép lời nhắn!' : 'Sao chép lời nhắn'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
