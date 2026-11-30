import React, { useState } from 'react';
import { Lock, Mail, Eye, EyeOff, ShieldCheck, AlertCircle, Store, ArrowRight } from 'lucide-react';

export interface AuthenticatedMerchantAccount {
  id: string;
  partnerId: string;
  loginEmail: string;
  ownerName: string;
  status: 'ACTIVE' | 'SUSPENDED';
  createdByStaffName: string;
  createdAt: string;
  updatedAt: string;
  lastLogin?: string;
}

export interface AuthenticatedPartnerProfile {
  id: string;
  code: string;
  name: string;
  companyName: string;
  taxCode: string;
  representative: string;
  email: string;
  phone: string;
  industry?: string;
  website?: string;
  businessAddress?: string;
  defaultCommissionRate: number;
  status: string;
  approvedAt?: string;
  kybDocsCount: number;
}

export interface MerchantLoginResponseData {
  token: string;
  loginAt: string;
  account: AuthenticatedMerchantAccount;
  partner: AuthenticatedPartnerProfile;
}

interface MerchantLoginProps {
  onLoginSuccess: (data: MerchantLoginResponseData) => void;
}

export const MerchantLogin: React.FC<MerchantLoginProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/v1/merchant/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success || !payload?.data?.token) {
        throw new Error(
          payload?.error || 'Không thể đăng nhập vào Cổng Đối Tác B2B. Vui lòng kiểm tra lại thông tin.'
        );
      }

      onLoginSuccess(payload.data as MerchantLoginResponseData);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Lỗi kết nối máy chủ xác thực Merchant.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f3f3] flex flex-col justify-center items-center p-4 sm:p-6 selection:bg-emerald-500/20 selection:text-emerald-900">
      <div className="w-full max-w-4xl bg-white border border-slate-300 shadow-xl rounded-sm overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Charcoal Panel */}
        <div className="md:col-span-5 bg-[#121212] text-white p-7 sm:p-8 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#262626]">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-sm bg-emerald-600 flex items-center justify-center shadow-xs">
                <Store className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-base font-black tracking-tight text-white">LUVIO MERCHANT</div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">
                  B2B Partner Workbench
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <h1 className="text-xl font-bold leading-snug text-white">
                Cổng Vận Hành &amp; Đối Soát Dành Riêng Cho Đối Tác Được Phê Duyệt
              </h1>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Quản lý đơn hàng cashback thời gian thực, webhook postback POS, chiến dịch Standee QR và bảng kê đối soát T+15.
              </p>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-[#262626] text-xs">
              <div className="flex items-start gap-2.5 text-neutral-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  Chỉ doanh nghiệp đã nộp hồ sơ KYB tại <strong className="text-white">/partner</strong>, được Luvio Admin phê duyệt và cấp tài khoản mới được phép truy cập.
                </span>
              </div>
            </div>
          </div>

          <div className="pt-6 mt-6 border-t border-[#262626] text-[11px] text-neutral-500 font-mono flex items-center justify-between">
            <span>KYB GATED ACCESS</span>
            <span className="text-emerald-400">● TLS / JWT</span>
          </div>
        </div>

        {/* Right Login Form */}
        <div className="md:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
              Đăng nhập tài khoản doanh nghiệp
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Sử dụng Email và Mật khẩu do Quản trị viên Luvio cấp sau khi hoàn tất thẩm định KYB.
            </p>
          </div>

          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-sm bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed font-medium">{errorMessage}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Email đăng nhập doanh nghiệp
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="partner@doanhnghiep.vn"
                  className="w-full bg-slate-50 border border-slate-300 focus:border-slate-900 focus:bg-white rounded-sm pl-9 pr-3 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-300 focus:border-slate-900 focus:bg-white rounded-sm pl-9 pr-10 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#121212] hover:bg-black text-white font-bold text-xs py-3 px-4 rounded-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              <span>{isSubmitting ? 'Đang xác thực hồ sơ & tài khoản...' : 'Đăng nhập Merchant Portal'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-200 text-[11px] text-slate-500 leading-relaxed">
            Doanh nghiệp chưa có tài khoản? Vui lòng đăng ký hợp tác tại cổng{' '}
            <span className="font-semibold text-slate-800">/partner</span> để Admin Luvio xét duyệt giấy tờ doanh nghiệp &amp; người đại diện và cấp thông tin đăng nhập.
          </div>
        </div>
      </div>
    </div>
  );
};
