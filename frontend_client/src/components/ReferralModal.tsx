import React, { useEffect, useRef, useState } from 'react';
import { X, Copy, Check, Gift, Sparkles } from 'lucide-react';
import { User, Transaction } from '../types';

interface ReferralModalProps {
  user: User | null;
  onClose: () => void;
  referralHistory: Transaction[];
}

export const ReferralModal: React.FC<ReferralModalProps> = ({
  user,
  onClose,
  referralHistory
}) => {
  const [copied, setCopied] = useState(false);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const referralCode = user?.referralCode || 'LUVIO_VIP88';
  const referralLink = `https://luvio.deepcode.vn/r/${referralCode}`;

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num) + 'đ';
  };

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(referralLink);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = referralLink;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const totalReferralCommission = referralHistory.reduce(
    (sum, t) => sum + (t.referralCommission || 0),
    0
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Gift className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Chương Trình Giới Thiệu Bạn Bè</h3>
              <p className="text-xs text-orange-100">
                Direct Lifetime Referral Commission – Nhận 10% hoa hồng trọn đời
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-700">
          {/* Share Box */}
          <div className="bg-orange-50/70 border border-orange-200 rounded-2xl p-5 space-y-3">
            <span className="text-xs font-bold text-orange-900 uppercase tracking-wider block">
              Mã & Liên kết giới thiệu của bạn
            </span>
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="flex-1 w-full bg-white border border-orange-200 rounded-xl px-4 py-2.5 flex items-center justify-between shadow-2xs">
                <span className="font-mono font-bold text-slate-900 text-sm truncate">
                  {referralLink}
                </span>
                <span className="text-xs bg-orange-100 text-orange-800 font-bold px-2 py-0.5 rounded-md ml-2 shrink-0">
                  {referralCode}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="w-full sm:w-auto px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Đã sao chép!' : 'Sao chép liên kết'}</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              Bạn bè đăng ký qua liên kết này sẽ tự động gắn mã giới thiệu của bạn trọn đời.
            </p>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
              <span className="text-[11px] font-semibold text-slate-500">Bạn bè đã tham gia</span>
              <div className="text-2xl font-black text-slate-900 tabular-nums mt-0.5">
                {user?.role === 'referrer' ? 54 : 3}
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
              <span className="text-[11px] font-semibold text-slate-500">Tỷ lệ hoa hồng</span>
              <div className="text-2xl font-black text-orange-600 tabular-nums mt-0.5">
                10%
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
              <span className="text-[11px] font-semibold text-slate-500">Tổng hoa hồng nhận</span>
              <div className="text-2xl font-black text-emerald-600 tabular-nums mt-0.5">
                {formatVND(totalReferralCommission || 36500)}
              </div>
            </div>
          </div>

          {/* Commission Formula & Policy */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-900">Quy tắc &amp; Mô hình dòng tiền minh bạch (V1.0)</h4>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  window.location.href = '/financial-model';
                }}
                className="text-[11px] font-bold text-primary hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Mở công cụ mô phỏng</span>
                <Sparkles className="w-3 h-3" />
              </button>
            </div>
            <div className="font-mono text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200 text-[11px] flex items-center justify-between">
              <span>Hoa hồng R = Hoa hồng ròng (N) × 10% (q)</span>
              <span className="text-[10px] text-purple-700 font-bold bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200">
                Mục 3 &amp; 9
              </span>
            </div>
            <ul className="space-y-1 text-slate-600 text-[11px]">
              <li>• Áp dụng mô hình 1 cấp trực tiếp (Single-tier Direct) theo chuẩn pháp lý tiếp thị liên kết.</li>
              <li>• Tính trên hoa hồng ròng (N = C − D) thực tế nền tảng thu được, không tính trên GMV.</li>
              <li>• Không trả thưởng chỉ vì mời người đăng ký; chỉ phát sinh khi có giao dịch mua sắm đủ điều kiện.</li>
              <li>• Tự động đảo bút toán nếu đơn hàng bị hoàn/hủy để bảo vệ tính toàn vẹn hệ thống sổ cái.</li>
            </ul>
          </div>

          {/* Recent Attributed Orders */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Giao dịch phát sinh từ bạn bè ({referralHistory.length})
            </h4>
            {referralHistory.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-xs">
                Chưa có đơn hàng nào từ bạn bè được ghi nhận.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {referralHistory.map((t) => (
                  <div key={t._id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-semibold text-slate-900">
                        {t.merchantName} - Đơn #{t.orderId}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Giá trị đơn: {formatVND(t.gmv)} · {new Date(t.createdAt).toLocaleDateString('vi-VN')}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-emerald-600 tabular-nums">
                        +{formatVND(t.referralCommission || 0)}
                      </div>
                      <div className="text-[10px] text-slate-400">Hoa hồng 10%</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
