import React, { useState } from 'react';
import {
  X,
  Star,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  ShieldCheck,
  Building2,
  Sparkles,
  Send,
  Lock,
  ThumbsUp
} from 'lucide-react';
import { handleImageError } from '../utils/imageUtils';
import { eventBus, MFE_EVENTS } from '../micro-frontends/shared/event-bus.ts';

export interface ReviewTargetInfo {
  orderId?: string;
  productId?: string;
  productName: string;
  productImage?: string;
  merchantSlug?: string;
  merchantName?: string;
}

interface ProductReviewModalProps {
  isOpen: boolean;
  target: ReviewTargetInfo | null;
  onClose: () => void;
  onSuccess?: () => void;
}

const DEFAULT_TAGS = [
  'Giao hàng siêu nhanh',
  'Đóng gói cẩn thận',
  'Đúng mô tả sản phẩm',
  'Chất lượng vượt trội',
  'Nhân viên nhiệt tình',
  'Hoàn tiền tức thì 24/7',
  'Mức giá rất tốt',
];

const RATING_LABELS: Record<number, { text: string; color: string; desc: string }> = {
  1: { text: 'Rất tệ', color: 'text-rose-600', desc: 'Sản phẩm hoặc dịch vụ không đạt yêu cầu' },
  2: { text: 'Chưa hài lòng', color: 'text-orange-600', desc: 'Có nhiều điểm cần cải thiện' },
  3: { text: 'Bình thường', color: 'text-amber-600', desc: 'Tạm ổn, đúng như mức giá' },
  4: { text: 'Hài lòng', color: 'text-blue-600', desc: 'Sản phẩm tốt, giao hàng đúng hẹn' },
  5: { text: 'Tuyệt vời!', color: 'text-emerald-600', desc: 'Chất lượng xuất sắc, dịch vụ hoàn hảo' },
};

export const ProductReviewModal: React.FC<ProductReviewModalProps> = ({
  isOpen,
  target,
  onClose,
  onSuccess,
}) => {
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [selectedTags, setSelectedTags] = useState<string[]>(['Đúng mô tả sản phẩm', 'Hoàn tiền tức thì 24/7']);
  const [comment, setComment] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen || !target) return null;

  const currentDisplayRating = hoverRating || rating;
  const ratingInfo = RATING_LABELS[currentDisplayRating] || RATING_LABELS[5];

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!comment.trim()) {
      setSubmitError('Vui lòng nhập vài dòng cảm nhận hoặc nhận xét của bạn về sản phẩm.');
      return;
    }

    if (comment.trim().length < 6) {
      setSubmitError('Nhận xét quá ngắn. Vui lòng chia sẻ ít nhất 6 ký tự để cộng đồng có thêm thông tin hữu ích.');
      return;
    }

    setIsSubmitting(true);
    try {
      // Get current logged-in user info if stored in localStorage or fallback
      let userName = 'Khách hàng Luvio';
      let userEmail = 'user@luvio.vn';
      let userId = 'usr_shopper';

      try {
        const storedUser = localStorage.getItem('luvio_user');
        if (storedUser) {
          const parsed = JSON.parse(storedUser);
          if (parsed.fullName) userName = parsed.fullName;
          if (parsed.email) userEmail = parsed.email;
          if (parsed._id) userId = parsed._id;
        }
      } catch {
        // use default
      }

      const res = await fetch('/api/v1/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: target.orderId || `ORD_${Date.now().toString().slice(-6)}`,
          productId: target.productId || 'prod_general',
          productName: target.productName,
          productImage: target.productImage || '',
          merchantSlug: target.merchantSlug || '',
          merchantName: target.merchantName || 'Đối tác Luvio',
          rating,
          tags: selectedTags,
          comment: comment.trim(),
          userId,
          userName,
          userEmail,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Không thể gửi đánh giá.');
      }

      setIsSubmitted(true);
      eventBus.emit(MFE_EVENTS.DATA_REFRESH_REQUESTED);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setSubmitError(err.message || 'Lỗi khi gửi đánh giá.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setRating(5);
    setHoverRating(0);
    setComment('');
    setSelectedTags(['Đúng mô tả sản phẩm', 'Hoàn tiền tức thì 24/7']);
    setIsSubmitted(false);
    setSubmitError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div className="fixed inset-0 cursor-pointer" onClick={handleResetAndClose}></div>

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden z-10 border border-slate-200 animate-in zoom-in-95 duration-200 my-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 via-primary to-indigo-800 text-white p-4 sm:p-5 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center text-white shadow-inner">
              <Star className="w-5 h-5 text-amber-300 fill-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm sm:text-base font-extrabold tracking-tight">
                  Đánh Giá &amp; Nhận Xét Đơn Hàng
                </h3>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400 text-slate-900">
                  Hoàn tất mua sắm
                </span>
              </div>
              <p className="text-[11px] text-blue-100 flex items-center gap-1 mt-0.5">
                <span>Nhận xét có kiểm duyệt bảo vệ người tiêu dùng</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetAndClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Đóng cửa sổ đánh giá"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          {isSubmitted ? (
            /* Submission Success State with Moderation Badge */
            <div className="py-6 px-2 text-center space-y-4 animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center shadow-sm">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                  ⏳ Đang chờ Admin duyệt
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-2">
                  Đã Gửi Nhận Xét Tới Ban Quản Trị!
                </h3>
                <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                  Cảm ơn bạn đã đóng góp đánh giá <strong>{rating} sao</strong> cho sản phẩm{' '}
                  <strong className="text-slate-900">"{target.productName}"</strong>.
                </p>
              </div>

              {/* Moderation Explanation Box */}
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-4 text-left space-y-2 text-xs">
                <div className="flex items-center gap-2 font-bold text-amber-900">
                  <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Quy trình kiểm duyệt bình luận của Luvio:</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Để đảm bảo các nhận xét đều là trải nghiệm mua sắm thực tế, trung thực và không vi phạm quy tắc cộng
                  đồng, <strong>chỉ Quản Trị Viên (Admin)</strong> mới có quyền duyệt cho phép bình luận được hiển thị
                  công khai tới mọi người.
                </p>
                <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-700 bg-white/70 p-2 rounded-xl border border-emerald-150">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Bạn vẫn có thể xem lại đánh giá đang chờ duyệt của mình trên trang sản phẩm.</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetAndClose}
                className="w-full py-3 px-4 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-bold transition-all shadow-md cursor-pointer"
              >
                Hoàn tất &amp; Tiếp tục trải nghiệm
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Product Brief Strip */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center gap-3 text-xs">
                {target.productImage ? (
                  <img
                    src={target.productImage}
                    alt={target.productName}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                    onError={handleImageError}
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 font-bold">
                    <Building2 className="w-6 h-6" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  {target.merchantName && (
                    <span className="text-[10px] font-extrabold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                      {target.merchantName}
                    </span>
                  )}
                  <h4 className="text-xs font-extrabold text-slate-900 truncate mt-0.5">
                    {target.productName}
                  </h4>
                  {target.orderId && (
                    <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                      Mã đơn: #{target.orderId}
                    </span>
                  )}
                </div>
              </div>

              {/* 5-Star Rating Selector */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center space-y-2">
                <span className="text-xs font-bold text-slate-700 block">
                  Đánh giá mức độ hài lòng của bạn:
                </span>

                <div className="flex items-center justify-center gap-1.5 py-1">
                  {[1, 2, 3, 4, 5].map((starValue) => {
                    const isFilled = starValue <= currentDisplayRating;
                    return (
                      <button
                        key={starValue}
                        type="button"
                        aria-label={`${starValue} sao`}
                        onClick={() => setRating(starValue)}
                        onMouseEnter={() => setHoverRating(starValue)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1 transition-transform hover:scale-125 cursor-pointer focus:outline-hidden"
                      >
                        <Star
                          className={`w-8 h-8 sm:w-9 sm:h-9 transition-colors ${
                            isFilled
                              ? 'text-amber-400 fill-amber-400 drop-shadow-xs'
                              : 'text-slate-300 hover:text-amber-200'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-0.5">
                  <div className={`text-sm font-extrabold ${ratingInfo.color}`}>
                    {ratingInfo.text} ({currentDisplayRating}/5 sao)
                  </div>
                  <div className="text-[11px] text-slate-500">{ratingInfo.desc}</div>
                </div>
              </div>

              {/* Quick Impression Tags Chips */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-700 flex items-center gap-1">
                  <ThumbsUp className="w-3.5 h-3.5 text-primary" />
                  <span>Điểm bạn thích nhất ở đơn hàng này:</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {DEFAULT_TAGS.map((tag) => {
                    const isSelected = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className={`text-xs px-2.5 py-1 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50 border-blue-600 text-blue-900 font-bold shadow-2xs'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {isSelected ? '✓ ' : '+ '}
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Comment Textarea */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-slate-700 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5 text-primary" />
                    <span>Chi tiết cảm nhận của bạn (Comment):</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {comment.length}/500 ký tự
                  </span>
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value.slice(0, 500))}
                  rows={4}
                  placeholder="Hãy chia sẻ trải nghiệm thực tế của bạn về sản phẩm, tốc độ giao hàng, đóng gói hoặc hoàn tiền Luvio..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-hidden transition-all"
                />
              </div>

              {/* Admin Moderation Notice */}
              <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-2xl flex items-start gap-2.5 text-xs text-blue-900">
                <Lock className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                <div className="text-[11px] leading-relaxed">
                  <strong>Chính sách bảo vệ cộng đồng:</strong> Bình luận được gửi sẽ ở trạng thái{' '}
                  <span className="font-bold text-amber-800 bg-amber-100 px-1 py-0.2 rounded">Chờ duyệt</span>. Chỉ
                  Quản Trị Viên (Admin) mới có quyền đọc và duyệt cho phép hiển thị công khai nhằm ngăn chặn spam.
                </div>
              </div>

              {/* Submit Error Toast */}
              {submitError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* Submit Action Button */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Bỏ qua
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-primary hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      <span>Đang gửi đánh giá...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Gửi Đánh Giá Cho Admin Duyệt</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
