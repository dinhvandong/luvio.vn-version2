import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import { eventBus, MFE_EVENTS } from '../shared/event-bus.ts';
import { handleImageError } from '../../utils/imageUtils';

interface RegisterMFEProps {
  user: User | null;
  onRegisterSuccess?: (userData: any) => void;
  onNavigateHome: () => void;
  onNavigateLogin: () => void;
}

export const RegisterMFE: React.FC<RegisterMFEProps> = ({
  user,
  onRegisterSuccess,
  onNavigateHome,
  onNavigateLogin,
}) => {
  const [fullName, setFullName] = useState('');
  const [contactInput, setContactInput] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [referralCode, setReferralCode] = useState('');
  const [isReferralOpen, setIsReferralOpen] = useState(false);
  const [referralApplied, setReferralApplied] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);

  // OTP state
  const [otpSent, setOtpSent] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(0);

  // Submission & Toast state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredSuccess, setRegisteredSuccess] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // OTP timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (otpCountdown > 0) {
      timer = setTimeout(() => setOtpCountdown(otpCountdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [otpCountdown]);

  // Password strength calculation
  const getPasswordStrength = () => {
    if (!password) return { score: 0, text: 'Ít nhất 8 ký tự', colorClass: 'text-outline' };
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password) || /[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 1) return { score: 1, text: 'Mật khẩu yếu', colorClass: 'text-error' };
    if (score === 2) return { score: 2, text: 'Mật khẩu trung bình', colorClass: 'text-secondary' };
    return { score: Math.min(score, 4), text: 'Mật khẩu rất mạnh', colorClass: 'text-tertiary font-bold' };
  };

  const strength = getPasswordStrength();
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  const handleSendOtp = () => {
    if (!contactInput.trim()) {
      showToast('Vui lòng nhập Email hoặc Số điện thoại trước');
      return;
    }
    setOtpSent(true);
    setOtpCountdown(60);
    showToast(`Mã xác thực OTP đã được gửi tới ${contactInput}`);
  };

  const handleApplyReferral = () => {
    if (referralCode.trim().length >= 3) {
      setReferralApplied(true);
      showToast('Áp dụng mã giới thiệu thành công! Nhận thêm +20.000₫');
    } else {
      showToast('Vui lòng nhập mã giới thiệu hợp lệ (ít nhất 3 ký tự)');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName.trim()) {
      showToast('Vui lòng nhập Họ và tên');
      return;
    }
    if (!contactInput.trim()) {
      showToast('Vui lòng nhập Email hoặc Số điện thoại');
      return;
    }
    if (password.length < 6) {
      showToast('Mật khẩu cần tối thiểu 6 ký tự');
      return;
    }
    if (password !== confirmPassword) {
      showToast('Mật khẩu xác nhận không khớp');
      return;
    }
    if (!agreeTerms) {
      showToast('Vui lòng đồng ý với Điều khoản dịch vụ và Chính sách bảo mật');
      return;
    }

    setIsSubmitting(true);

    try {
      const email = contactInput.includes('@') ? contactInput : `${contactInput.replace(/\D/g, '')}@luvio.vn`;
      const phone = !contactInput.includes('@') ? contactInput : '0912345678';

      const res = await fetch('/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email,
          phone,
          referralCode: referralApplied ? referralCode.trim() : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Đăng ký thất bại');
      }

      setRegisteredSuccess(true);
      showToast(data.message || 'Đăng ký thành công! +50.000₫ quà chào mừng đã được cộng vào ví Luvio.');

      setTimeout(() => {
        if (onRegisterSuccess) {
          onRegisterSuccess(data.user);
        }
        eventBus.emit(MFE_EVENTS.DATA_REFRESH_REQUESTED);
      }, 1200);
    } catch (err: any) {
      showToast(err.message || 'Đã có lỗi xảy ra khi tạo tài khoản. Vui lòng thử lại!');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-[#f9f9ff] min-h-[calc(100vh-5rem)]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-bounce text-sm font-semibold">
          <span className="material-symbols-outlined text-emerald-400 text-[20px]">
            check_circle
          </span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Container */}
      <div className="relative w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 overflow-hidden">
        {/* Background Decor Blurs */}
        <div className="absolute -top-24 left-1/4 w-96 h-96 bg-blue-200/40 rounded-full blur-3xl pointer-events-none -z-10"></div>
        <div className="absolute bottom-0 right-10 w-80 h-80 bg-orange-200/30 rounded-full blur-3xl pointer-events-none -z-10"></div>

        {/* Breadcrumb / Overline Navigation */}
        <div className="flex items-center gap-2 text-slate-500 mb-6 text-xs sm:text-sm font-semibold">
          <button
            onClick={onNavigateHome}
            className="hover:text-blue-600 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">home</span> Trang chủ
          </button>
          <span className="material-symbols-outlined text-[14px] text-slate-400">chevron_right</span>
          <span className="text-blue-600 font-bold">Đăng ký thành viên mới</span>
        </div>

        {/* Main Dual Panel Showcase Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: MEMBER PRIVILEGES & INCENTIVES SHOWCASE (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Welcome Bonus Gift Hero Card */}
            <div className="relative rounded-3xl p-6 lg:p-8 bg-gradient-to-br from-[#0050cb] via-[#0066ff] to-[#003899] text-white overflow-hidden shadow-xl">
              {/* Decorative Glow & Shapes */}
              <div className="absolute -right-8 -bottom-8 w-44 h-44 rounded-full bg-white/10 blur-xl pointer-events-none"></div>
              <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-white text-[11px] font-bold flex items-center gap-1.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                ƯU ĐÃI GIA HẠN 24H
              </div>

              <div className="relative z-10 flex flex-col gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center shadow-inner">
                  <span
                    className="material-symbols-outlined text-emerald-300 text-[30px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    redeem
                  </span>
                </div>
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-blue-100 font-bold block mb-1">
                    Quà tặng mở tài khoản
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
                    Nhận ngay <span className="text-amber-300">50.000₫</span> vào ví Luvio
                  </h2>
                  <p className="text-xs sm:text-sm text-blue-100 mt-2 leading-relaxed">
                    Kích hoạt tài khoản nhận ngay tiền tươi vào số dư khả dụng. Rút ngay về ngân hàng hoặc mua sắm trực tiếp.
                  </p>
                </div>

                {/* Mini Progress Visual */}
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs text-blue-100">
                    <span>Số lượng quà tặng tuần này</span>
                    <span className="font-bold text-white">8.942 / 10.000 vé</span>
                  </div>
                  <div className="w-full bg-black/20 h-2.5 rounded-full overflow-hidden p-0.5">
                    <div className="bg-gradient-to-r from-emerald-400 to-amber-300 h-full rounded-full w-[89%] transition-all duration-700"></div>
                  </div>
                  <span className="text-xs text-blue-200 flex items-center gap-1 font-medium">
                    <span className="material-symbols-outlined text-[14px] text-amber-300">bolt</span>
                    Chỉ còn 1.058 suất nhận 50.000₫ miễn phí
                  </span>
                </div>
              </div>
            </div>

            {/* 4 Distinct Member Benefits */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col gap-5">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-blue-600 text-[22px]">stars</span>
                Đặc quyền thành viên Luvio
              </h3>

              <div className="flex flex-col gap-3">
                {/* Item 1 */}
                <div className="flex items-start gap-3.5 p-3 rounded-2xl hover:bg-slate-50 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      percent
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <h4 className="text-sm font-bold text-slate-900">Hoàn tiền lên tới 35%</h4>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      Tự động hoàn tiền từ hơn 50.000 thương hiệu hàng đầu: Shopee, Lazada, Tiki, Booking, Agoda,...
                    </p>
                  </div>
                </div>

                {/* Item 2 */}
                <div className="flex items-start gap-3.5 p-3 rounded-2xl hover:bg-slate-50 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      payments
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <h4 className="text-sm font-bold text-slate-900">Rút tiền 24/7 chỉ từ 50.000₫</h4>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      Rút về mọi ngân hàng nội địa (Vietcombank, MB, Techcombank,...) hoàn toàn không mất phí giao dịch.
                    </p>
                  </div>
                </div>

                {/* Item 3 */}
                <div className="flex items-start gap-3.5 p-3 rounded-2xl hover:bg-slate-50 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      local_activity
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <h4 className="text-sm font-bold text-slate-900">Mã giảm giá &amp; Voucher độc quyền</h4>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      Bộ sưu tập mã Freeship, coupon giảm thêm đến 500k cập nhật tự động mỗi giờ.
                    </p>
                  </div>
                </div>

                {/* Item 4 */}
                <div className="flex items-start gap-3.5 p-3 rounded-2xl hover:bg-slate-50 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      group_add
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <h4 className="text-sm font-bold text-slate-900">Hoa hồng trọn đời lên tới 20%</h4>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      Giới thiệu bạn bè và nhận hoa hồng vĩnh viễn trên mọi đơn hàng phát sinh từ mạng lưới của bạn.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Community Proof & Trust Badges */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-2xl font-black text-blue-600">120+ Tỷ VNĐ</span>
                  <span className="text-xs text-slate-500">Tổng số tiền đã hoàn trả cho người dùng</span>
                </div>
                <div className="flex -space-x-3">
                  <img
                    className="w-10 h-10 rounded-full object-cover shadow-md border-2 border-white"
                    alt="Người dùng Luvio 1"
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
                    onError={handleImageError}
                  />
                  <img
                    className="w-10 h-10 rounded-full object-cover shadow-md border-2 border-white"
                    alt="Người dùng Luvio 2"
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
                    onError={handleImageError}
                  />
                  <img
                    className="w-10 h-10 rounded-full object-cover shadow-md border-2 border-white"
                    alt="Người dùng Luvio 3"
                    src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80"
                    onError={handleImageError}
                  />
                  <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-md border-2 border-white">
                    +1M
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                <div className="bg-slate-50 rounded-2xl p-3 flex items-center gap-2.5 border border-slate-100">
                  <span className="material-symbols-outlined text-emerald-600 text-[24px]">verified</span>
                  <div>
                    <span className="text-xs font-bold text-slate-900 block leading-tight">
                      Chứng nhận PCI-DSS
                    </span>
                    <span className="text-[11px] text-slate-500 leading-none">Bảo mật cấp độ ngân hàng</span>
                  </div>
                </div>
                <div className="bg-slate-50 rounded-2xl p-3 flex items-center gap-2.5 border border-slate-100">
                  <span className="material-symbols-outlined text-blue-600 text-[24px]">lock</span>
                  <div>
                    <span className="text-xs font-bold text-slate-900 block leading-tight">Mã hóa SSL 256-bit</span>
                    <span className="text-[11px] text-slate-500 leading-none">Bảo vệ thông tin tuyệt đối</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: REGISTRATION FORM (7 Cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-10 shadow-lg border border-slate-150 flex flex-col gap-6">
            {/* Form Header */}
            <div className="flex flex-col gap-1.5">
              <div className="inline-flex items-center gap-2 self-start bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-bold">
                <span className="material-symbols-outlined text-[16px]">how_to_reg</span>
                ĐĂNG KÝ MIỄN PHÍ TRONG 30 GIÂY
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Tạo tài khoản Luvio
              </h1>
              <p className="text-xs sm:text-sm text-slate-600">
                Bắt đầu mua sắm thông minh và tích lũy tiền thật ngay hôm nay cùng hơn 1.000.000 người tiêu dùng.
              </p>
            </div>

            {/* 1-Click Social Sign-Up Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Google */}
              <button
                type="button"
                onClick={() => {
                  setFullName('Nguyễn Tuấn Dũng');
                  setContactInput('tuandung.shopper@gmail.com');
                  showToast('Đã liên kết tài khoản Google!');
                }}
                className="flex items-center justify-center gap-2.5 py-3 px-4 rounded-2xl bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-semibold transition-all shadow-xs border border-slate-200 cursor-pointer"
              >
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                  <path
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                    fill="#4285F4"
                  ></path>
                  <path
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                    fill="#34A853"
                  ></path>
                  <path
                    d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                    fill="#FBBC05"
                  ></path>
                  <path
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                    fill="#EA4335"
                  ></path>
                </svg>
                <span>Google</span>
              </button>

              {/* Facebook */}
              <button
                type="button"
                onClick={() => {
                  setFullName('Lê Minh Anh');
                  setContactInput('minhanh.facebook@luvio.vn');
                  showToast('Đã liên kết tài khoản Facebook!');
                }}
                className="flex items-center justify-center gap-2.5 py-3 px-4 rounded-2xl bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-semibold transition-all shadow-xs border border-slate-200 cursor-pointer"
              >
                <svg className="w-5 h-5 shrink-0 text-[#1877F2]" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"></path>
                </svg>
                <span>Facebook</span>
              </button>

              {/* Apple */}
              <button
                type="button"
                onClick={() => {
                  setFullName('Trần Bảo Ngọc');
                  setContactInput('baongoc.apple@icloud.com');
                  showToast('Đã liên kết Apple ID!');
                }}
                className="flex items-center justify-center gap-2.5 py-3 px-4 rounded-2xl bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-semibold transition-all shadow-xs border border-slate-200 cursor-pointer"
              >
                <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.61-.74 1.03-1.78.91-2.82-.89.04-1.98.6-2.61 1.34-.56.64-1.05 1.69-.92 2.7.99.08 2.01-.5 2.62-1.22z"></path>
                </svg>
                <span>Apple</span>
              </button>
            </div>

            {/* Separator */}
            <div className="relative flex items-center justify-center my-1">
              <div className="w-full h-px bg-slate-200"></div>
              <span className="absolute bg-white px-4 text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                Hoặc đăng ký bằng tài khoản
              </span>
            </div>

            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {/* Full Name Field */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm text-slate-800 font-semibold flex items-center justify-between">
                  <span>Họ và tên</span>
                  <span className="text-red-600 font-normal text-xs">* Bắt buộc</span>
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-4 text-slate-400 text-[20px] pointer-events-none">
                    person
                  </span>
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    required
                    type="text"
                    className="w-full bg-slate-50 text-slate-900 placeholder:text-slate-400 pl-11 pr-4 py-3 rounded-2xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 border border-slate-200 transition-all outline-hidden"
                  />
                </div>
              </div>

              {/* Email or Phone Number with OTP verification button */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm text-slate-800 font-semibold flex items-center justify-between">
                  <span>Email hoặc Số điện thoại</span>
                  <span className="text-emerald-700 font-bold text-[11px]">
                    Dùng đăng nhập &amp; nhận hoàn tiền
                  </span>
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-4 text-slate-400 text-[20px] pointer-events-none">
                    mail
                  </span>
                  <input
                    value={contactInput}
                    onChange={(e) => setContactInput(e.target.value)}
                    placeholder="vidu@email.com hoặc 0912345678"
                    required
                    type="text"
                    className="w-full bg-slate-50 text-slate-900 placeholder:text-slate-400 pl-11 pr-28 py-3 rounded-2xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 border border-slate-200 transition-all outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={otpCountdown > 0}
                    className={`absolute right-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      otpCountdown > 0
                        ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        : 'bg-blue-100 hover:bg-blue-600 hover:text-white text-blue-700'
                    }`}
                  >
                    {otpCountdown > 0 ? `Gửi lại (${otpCountdown}s)` : 'Gửi mã OTP'}
                  </button>
                </div>
              </div>

              {/* Password Field + Strength Indicator */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs sm:text-sm text-slate-800 font-semibold">Mật khẩu</label>
                  <span className={`text-xs ${strength.colorClass}`}>{strength.text}</span>
                </div>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-4 text-slate-400 text-[20px] pointer-events-none">
                    lock
                  </span>
                  <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Tối thiểu 8 ký tự, có chữ &amp; số"
                    required
                    type={showPassword ? 'text' : 'password'}
                    className="w-full bg-slate-50 text-slate-900 placeholder:text-slate-400 pl-11 pr-11 py-3 rounded-2xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 border border-slate-200 transition-all outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Hiện mật khẩu"
                    className="absolute right-3.5 text-slate-400 hover:text-slate-700 transition-colors p-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>

                {/* Strength Bar Segments */}
                <div className="grid grid-cols-4 gap-1.5 mt-1">
                  {[1, 2, 3, 4].map((step) => {
                    const active = strength.score >= step;
                    let color = 'bg-slate-200';
                    if (active) {
                      if (strength.score <= 1) color = 'bg-red-500';
                      else if (strength.score <= 2) color = 'bg-orange-500';
                      else color = 'bg-emerald-500';
                    }
                    return (
                      <div
                        key={step}
                        className={`h-1.5 rounded-full transition-all duration-300 ${color}`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Confirm Password Field */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm text-slate-800 font-semibold">
                  Nhập lại mật khẩu
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-4 text-slate-400 text-[20px] pointer-events-none">
                    verified_user
                  </span>
                  <input
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Khớp với mật khẩu đã nhập ở trên"
                    required
                    type="password"
                    className="w-full bg-slate-50 text-slate-900 placeholder:text-slate-400 pl-11 pr-11 py-3 rounded-2xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 border border-slate-200 transition-all outline-hidden"
                  />
                  {passwordsMatch && (
                    <span className="material-symbols-outlined absolute right-3.5 text-emerald-600 text-[20px]">
                      check_circle
                    </span>
                  )}
                </div>
              </div>

              {/* Referral Code Input (Bonus 20k) */}
              <div className="bg-slate-50 rounded-2xl p-3.5 flex flex-col gap-2 border border-slate-200">
                <div
                  onClick={() => setIsReferralOpen(!isReferralOpen)}
                  className="flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-orange-600 text-[20px]">
                      card_giftcard
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-slate-800">
                      Bạn có mã giới thiệu từ bạn bè?
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="bg-orange-100 text-orange-800 text-[11px] px-2 py-0.5 rounded-full font-bold">
                      +20.000₫
                    </span>
                    <span className="material-symbols-outlined text-[18px] text-slate-400">
                      {isReferralOpen ? 'expand_less' : 'expand_more'}
                    </span>
                  </div>
                </div>

                {isReferralOpen && (
                  <div className="pt-2 flex flex-col gap-1.5">
                    <div className="relative flex items-center">
                      <input
                        value={referralCode}
                        onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                        placeholder="Nhập mã giới thiệu (ví dụ: LUVIO99)"
                        className="w-full bg-white text-slate-900 placeholder:text-slate-400 pl-4 pr-24 py-2.5 rounded-xl text-xs sm:text-sm uppercase font-bold tracking-wider border border-slate-200 focus:outline-hidden focus:border-blue-500"
                        type="text"
                      />
                      <button
                        type="button"
                        onClick={handleApplyReferral}
                        className={`absolute right-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          referralApplied
                            ? 'bg-emerald-600 text-white'
                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                        }`}
                      >
                        {referralApplied ? 'Đã áp dụng' : 'Áp dụng'}
                      </button>
                    </div>
                    {referralApplied && (
                      <span className="text-emerald-700 text-xs mt-0.5 flex items-center gap-1 font-semibold">
                        <span className="material-symbols-outlined text-[14px]">check</span>
                        Mã hợp lệ! Bạn và người giới thiệu sẽ nhận thêm 20.000₫.
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Terms & Condition Checkbox */}
              <div className="flex items-start gap-3 pt-1">
                <input
                  id="agreeTerms"
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  required
                  className="w-5 h-5 rounded-lg text-blue-600 focus:ring-blue-500/20 accent-blue-600 mt-0.5 cursor-pointer"
                />
                <label
                  htmlFor="agreeTerms"
                  className="text-xs text-slate-600 leading-relaxed cursor-pointer select-none"
                >
                  Tôi đồng ý với{' '}
                  <span className="text-blue-600 font-semibold hover:underline">
                    Điều khoản dịch vụ
                  </span>{' '}
                  và{' '}
                  <span className="text-blue-600 font-semibold hover:underline">
                    Chính sách bảo mật
                  </span>{' '}
                  của Luvio. Đồng thời xác nhận trên 15 tuổi.
                </label>
              </div>

              {/* Main CTA Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-[#0050cb] via-[#0066ff] to-[#0048b3] hover:from-[#0042a8] hover:to-[#0050cb] text-white font-bold py-3.5 sm:py-4 px-6 rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 group mt-2 cursor-pointer disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <span className="material-symbols-outlined animate-spin text-[20px]">
                      progress_activity
                    </span>
                    <span>Đang khởi tạo tài khoản...</span>
                  </>
                ) : (
                  <>
                    <span>Đăng ký &amp; Nhận 50.000₫ ngay</span>
                    <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform text-[20px]">
                      arrow_forward
                    </span>
                  </>
                )}
              </button>

              {/* Form Footer Login Link */}
              <div className="text-center pt-2">
                <span className="text-xs sm:text-sm text-slate-600">Bạn đã có tài khoản Luvio? </span>
                <button
                  type="button"
                  onClick={onNavigateLogin}
                  className="text-xs sm:text-sm text-blue-600 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  Đăng nhập ngay
                  <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                </button>
              </div>
            </form>

            {/* Trust & Security Commitment Footer Inside Form */}
            <div className="pt-2 bg-slate-50 rounded-2xl p-4 flex items-center gap-3 border border-slate-100">
              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]">verified_user</span>
              </div>
              <p className="text-xs text-slate-600 leading-tight">
                <strong className="text-slate-800">Cam kết bảo mật:</strong> Luvio không bao giờ chia sẻ thông tin cá nhân của bạn với bên thứ ba mà không có sự chấp thuận rõ ràng.
              </p>
            </div>
          </div>
        </div>

        {/* Step walkthrough under form */}
        <div className="mt-14 mb-4 bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-slate-150">
          <div className="flex flex-col items-center text-center max-w-xl mx-auto mb-8">
            <span className="text-[11px] uppercase tracking-wider text-blue-600 font-bold bg-blue-50 px-3 py-1 rounded-full mb-2">
              Quy trình đơn giản
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              3 bước để tiền về đầy túi với Luvio
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Đăng ký một lần, tiết kiệm mọi ngày khi mua sắm online và ăn uống.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center p-5 rounded-2xl bg-slate-50 border border-slate-100 relative">
              <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-xl font-bold mb-4 shadow-md">
                1
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-2">Đăng ký &amp; Kích hoạt</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tạo tài khoản trong 30 giây và nhận ngay 50.000₫ tiền thưởng chào mừng vào ví Luvio của bạn.
              </p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center p-5 rounded-2xl bg-slate-50 border border-slate-100 relative">
              <div className="w-14 h-14 rounded-2xl bg-orange-600 text-white flex items-center justify-center text-xl font-bold mb-4 shadow-md">
                2
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-2">Mua sắm từ Luvio</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Chọn thương hiệu yêu thích qua Luvio (Shopee, Lazada, Tiki...), đặt hàng và thanh toán như bình thường.
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center p-5 rounded-2xl bg-slate-50 border border-slate-100 relative">
              <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center text-xl font-bold mb-4 shadow-md">
                3
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-2">Rút tiền về tài khoản</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tiền hoàn tự động cộng vào ví Luvio. Thao tác 1 chạm để rút về tài khoản ngân hàng bất cứ lúc nào.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
