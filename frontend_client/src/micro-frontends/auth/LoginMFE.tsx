import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import { eventBus, MFE_EVENTS } from '../shared/event-bus.ts';
import { handleImageError } from '../../utils/imageUtils';

interface LoginMFEProps {
  user: User | null;
  onLoginSuccess: (email?: string) => void;
  onNavigateHome: () => void;
  onSwitchToRegister?: () => void;
}

export const LoginMFE: React.FC<LoginMFEProps> = ({
  user,
  onLoginSuccess,
  onNavigateHome,
  onSwitchToRegister,
}) => {
  const [loginMode, setLoginMode] = useState<'password' | 'otp' | 'qr'>('password');
  const [accountInput, setAccountInput] = useState('user@luvio.vn');
  const [passwordInput, setPasswordInput] = useState('123456');
  const [otpInput, setOtpInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // OTP Countdown
  const [otpCountdown, setOtpCountdown] = useState<number>(0);

  // QR refresh ticker
  const [qrCountdown, setQrCountdown] = useState<number>(58);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (otpCountdown > 0) {
      timer = setTimeout(() => setOtpCountdown(otpCountdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [otpCountdown]);

  useEffect(() => {
    const timer = setInterval(() => {
      setQrCountdown((prev) => (prev <= 1 ? 60 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleQuickDemoLogin = async (role: 'shopper' | 'referrer' | 'merchant' | 'admin', email: string) => {
    setAccountInput(email);
    setPasswordInput('123456');
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role }),
      });
      const data = await res.json();
      setSubmitSuccess(true);
      showToast(`Đăng nhập thành công với vai trò: ${data.user?.fullName || role}!`);
      setTimeout(() => {
        setIsSubmitting(false);
        onLoginSuccess(data.user?.role || role);
      }, 700);
    } catch (err) {
      setIsSubmitting(false);
      onLoginSuccess(role);
    }
  };

  const handleFillDemo = () => {
    handleQuickDemoLogin('shopper', 'user@luvio.vn');
  };

  const handleSendOtp = () => {
    setOtpCountdown(59);
    showToast('Mã OTP 6 chữ số đã được gửi qua tin nhắn SMS!');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: accountInput, password: passwordInput }),
      });
      const data = await res.json();

      setSubmitSuccess(true);
      showToast(`Đăng nhập thành công! Xin chào ${data.user?.fullName || 'bạn'}`);

      setTimeout(() => {
        setIsSubmitting(false);
        onLoginSuccess(data.user?.role || 'shopper');
      }, 700);
    } catch (err) {
      setTimeout(() => {
        setIsSubmitting(false);
        setSubmitSuccess(true);
        showToast('Đăng nhập thành công!');
        onLoginSuccess('shopper');
      }, 600);
    }
  };

  const handleSocialLogin = (provider: string) => {
    showToast(`Đang xác thực bảo mật với ${provider}...`);
    setTimeout(() => {
      onLoginSuccess(`${provider.toLowerCase()}@luvio.vn`);
    }, 1000);
  };

  return (
    <div className="w-full bg-[#f9f9ff] font-body-md text-slate-800 antialiased min-h-screen flex flex-col pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-in fade-in slide-in-from-bottom-5">
          <span className="material-symbols-outlined text-emerald-400 text-[20px]">check_circle</span>
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Interactive Auth Split Screen Section */}
      <section className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Breadcrumb / Context Marker */}
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={onNavigateHome}
            className="text-slate-500 hover:text-blue-600 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
            type="button"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Quay lại trang chủ</span>
          </button>
          <span className="text-slate-300 text-[12px]">•</span>
          <span className="text-[11px] text-blue-600 uppercase tracking-wider font-bold">
            Tài khoản an toàn &amp; Bảo mật SSL
          </span>
        </div>

        {/* Main Auth Master Frame */}
        <div className="w-full bg-white rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[760px]">
          {/* LEFT COLUMN: Brand Showcase & Value Proposition (5 Cols) */}
          <div className="lg:col-span-5 bg-gradient-to-br from-blue-700 via-blue-600 to-[#002d80] text-white p-8 sm:p-10 lg:p-12 flex flex-col justify-between relative overflow-hidden">
            {/* Ambient Decorative Glows */}
            <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-blue-400/20 blur-3xl pointer-events-none"></div>
            <div className="absolute -bottom-20 -right-20 w-96 h-96 rounded-full bg-orange-500/25 blur-3xl pointer-events-none"></div>

            {/* Header Info */}
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md mb-6 border border-white/20">
                <span className="material-symbols-outlined text-orange-300 text-[18px]">verified</span>
                <span className="text-xs text-white font-bold tracking-wide">
                  CHÀO MỪNG BẠN QUAY LẠI LUVIO
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-tight mb-4">
                Mở cửa kho ưu đãi,<br />hoàn tiền mọi chi tiêu.
              </h1>

              <p className="text-sm text-blue-100 max-w-md leading-relaxed">
                Đăng nhập để theo dõi tiến độ số dư, kích hoạt voucher độc quyền từ 50.000+ thương hiệu liên kết và rút tiền về tài khoản ngân hàng chỉ trong 3 phút.
              </p>

              {/* Top Brand Logos Pills */}
              <div className="mt-6 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-blue-200 font-medium mr-1">Đối tác hàng đầu:</span>
                <span className="px-2.5 py-1 rounded-lg bg-white/10 backdrop-blur-xs text-white font-bold border border-white/10">
                  Shopee 20%
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white/10 backdrop-blur-xs text-white font-bold border border-white/10">
                  Lazada 15%
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white/10 backdrop-blur-xs text-white font-bold border border-white/10">
                  Tiki 12%
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white/10 backdrop-blur-xs text-white font-bold border border-white/10">
                  Agoda 8%
                </span>
              </div>
            </div>

            {/* Visual Hero Showcase & Live Stat Tile */}
            <div className="relative z-10 my-8">
              {/* Realistic Cash Balance Floating Card */}
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-5 shadow-2xl relative border border-white/20">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white shadow-xs">
                      <span className="material-symbols-outlined text-[24px]">account_balance_wallet</span>
                    </div>
                    <div>
                      <span className="text-xs text-blue-200 block font-medium">Ví tích lũy cá nhân</span>
                      <span className="text-xl sm:text-2xl text-white font-black">2.480.000₫</span>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-emerald-500/30 text-emerald-200 border border-emerald-400/30 font-bold">
                    <span className="material-symbols-outlined text-[14px]">trending_up</span> +35% T3
                  </span>
                </div>

                {/* Mini Sparkline inline SVG Chart */}
                <div className="w-full h-10 mb-3">
                  <svg className="w-full h-full text-emerald-300 overflow-visible" fill="none" viewBox="0 0 280 40">
                    <path
                      d="M 0 35 Q 35 30 70 24 T 140 18 T 210 12 T 280 4"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="3"
                    />
                    <path
                      d="M 0 35 Q 35 30 70 24 T 140 18 T 210 12 T 280 4 L 280 40 L 0 40 Z"
                      fill="rgba(99, 252, 192, 0.15)"
                    />
                    <circle cx="280" cy="4" fill="#ffffff" r="4" />
                  </svg>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/10 text-blue-100 text-xs">
                  <span className="flex items-center gap-1.5 font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Tự động ghi nhận
                  </span>
                  <span className="font-medium">Rút tiền 24/7 tức thì</span>
                </div>
              </div>

              {/* Real Member Quote Box */}
              <div className="mt-4 bg-white/10 backdrop-blur-md rounded-2xl p-4 flex items-center gap-3 border border-white/15">
                <img
                  className="w-11 h-11 rounded-full object-cover shrink-0 ring-2 ring-white/30"
                  alt="Chân dung người dùng trẻ trung"
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80"
                  onError={handleImageError}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1 text-amber-300">
                    <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                      star
                    </span>
                    <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                      star
                    </span>
                    <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                      star
                    </span>
                    <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                      star
                    </span>
                    <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                      star
                    </span>
                  </div>
                  <p className="text-xs text-white italic truncate">
                    "Tháng trước mình vừa rút hơn 1.8 triệu tiền hoàn từ Shopee &amp; Agoda!"
                  </p>
                  <span className="text-[11px] text-blue-200 block">— Minh Thư, Thành viên Luvio Diamond</span>
                </div>
              </div>
            </div>

            {/* Trust Badges Footer inside Showcase */}
            <div className="relative z-10 pt-4 flex items-center justify-between text-blue-100 text-xs border-t border-white/10">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-white">lock</span>
                <span>Mã hóa TLS 1.3 &amp; 256-bit</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-white">shield_person</span>
                <span>Chuẩn PCI-DSS Level 1</span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Authentication Form (7 Cols) */}
          <div className="lg:col-span-7 bg-white p-8 sm:p-10 lg:p-14 flex flex-col justify-between">
            <div>
              {/* Header Area with QR / Form Toggle */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-ping"></span>
                    <span className="text-xs text-blue-600 font-extrabold uppercase tracking-wider">
                      Cổng đăng nhập bảo mật
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                    Đăng nhập tài khoản
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Tiếp tục hành trình tích lũy và kiểm tra hoàn tiền của bạn.
                  </p>
                </div>

                {/* Login Mode Switcher Pills */}
                <div className="inline-flex bg-slate-100 p-1 rounded-xl self-start sm:self-center border border-slate-200/80">
                  <button
                    onClick={() => setLoginMode('password')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      loginMode === 'password'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                    type="button"
                  >
                    Mật khẩu
                  </button>
                  <button
                    onClick={() => setLoginMode('otp')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                      loginMode === 'otp'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[16px]">sms</span> Mã OTP
                  </button>
                  <button
                    onClick={() => setLoginMode('qr')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                      loginMode === 'qr'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[16px]">qr_code_2</span> App QR
                  </button>
                </div>
              </div>

              {/* Social Quick Login Action Buttons */}
              {loginMode !== 'qr' && (
                <>
                  <div className="grid grid-cols-3 gap-3 mb-6">
                    {/* Google */}
                    <button
                      onClick={() => handleSocialLogin('Google')}
                      className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-all border border-slate-200 shadow-xs text-slate-800 cursor-pointer"
                      title="Đăng nhập với Google"
                      type="button"
                    >
                      <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                        <path
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                          fill="#4285F4"
                        />
                        <path
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                          fill="#34A853"
                        />
                        <path
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                          fill="#FBBC05"
                        />
                        <path
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                          fill="#EA4335"
                        />
                      </svg>
                      <span className="text-xs font-bold">Google</span>
                    </button>

                    {/* Facebook */}
                    <button
                      onClick={() => handleSocialLogin('Facebook')}
                      className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-all border border-slate-200 shadow-xs text-slate-800 cursor-pointer"
                      title="Đăng nhập với Facebook"
                      type="button"
                    >
                      <svg className="w-5 h-5 fill-[#1877F2] shrink-0" viewBox="0 0 24 24">
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                      </svg>
                      <span className="text-xs font-bold">Facebook</span>
                    </button>

                    {/* Apple */}
                    <button
                      onClick={() => handleSocialLogin('Apple')}
                      className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-all border border-slate-200 shadow-xs text-slate-800 cursor-pointer"
                      title="Đăng nhập với Apple ID"
                      type="button"
                    >
                      <svg className="w-5 h-5 fill-current shrink-0 text-slate-900" viewBox="0 0 24 24">
                        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.61-.75 1.04-1.8 0.92-2.85-.9.04-2 .61-2.65 1.37-.58.67-1.09 1.74-.96 2.77 1.01.08 2.08-.54 2.69-1.29z" />
                      </svg>
                      <span className="text-xs font-bold">Apple</span>
                    </button>
                  </div>

                  {/* Subtle Divider */}
                  <div className="relative flex items-center justify-center mb-5">
                    <div className="w-full h-px bg-slate-200"></div>
                    <span className="absolute bg-white px-4 text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                      Hoặc chọn tài khoản test mẫu bên dưới
                    </span>
                  </div>

                  {/* Test Accounts 1-Click Showcase */}
                  <div className="mb-6 p-4 rounded-2xl bg-gradient-to-br from-blue-50/80 via-indigo-50/40 to-slate-50 border border-blue-200/80 shadow-xs">
                    <div className="flex items-center justify-between mb-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900">
                        <span className="material-symbols-outlined text-blue-600 text-[18px]">badge</span>
                        <span>Tài khoản thử nghiệm 1-click (Test Accounts)</span>
                      </div>
                      <span className="text-[10px] text-blue-700 bg-blue-100/80 px-2 py-0.5 rounded-full font-bold">
                        Mật khẩu: 123456
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {/* Shopper */}
                      <button
                        type="button"
                        onClick={() => handleQuickDemoLogin('shopper', 'user@luvio.vn')}
                        className="p-3 rounded-xl bg-white hover:bg-blue-50/70 border border-slate-200 hover:border-blue-300 transition-all text-left flex flex-col justify-between cursor-pointer group shadow-2xs"
                      >
                        <div className="flex items-center justify-between w-full mb-1">
                          <span className="font-bold text-slate-900 group-hover:text-blue-700 truncate">1. Người Mua Sắm VIP</span>
                          <span className="text-[9px] bg-blue-100 text-blue-800 font-extrabold px-1.5 py-0.2 rounded">Shopper</span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono truncate">user@luvio.vn</div>
                        <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                          <span>Vào Ví &amp; Mời bạn bè</span>
                        </div>
                      </button>

                      {/* Merchant */}
                      <button
                        type="button"
                        onClick={() => handleQuickDemoLogin('merchant', 'merchant@luvio.vn')}
                        className="p-3 rounded-xl bg-white hover:bg-emerald-50/70 border border-slate-200 hover:border-emerald-300 transition-all text-left flex flex-col justify-between cursor-pointer group shadow-2xs"
                      >
                        <div className="flex items-center justify-between w-full mb-1">
                          <span className="font-bold text-slate-900 group-hover:text-emerald-700 truncate">2. Chủ Cửa Hàng</span>
                          <span className="text-[9px] bg-emerald-100 text-emerald-800 font-extrabold px-1.5 py-0.2 rounded">Highlands</span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono truncate">merchant@luvio.vn</div>
                        <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          <span>Vào Cổng Cửa Hàng &amp; Webhook</span>
                        </div>
                      </button>

                      {/* Admin */}
                      <button
                        type="button"
                        onClick={() => handleQuickDemoLogin('admin', 'admin@luvio.vn')}
                        className="p-3 rounded-xl bg-white hover:bg-rose-50/70 border border-slate-200 hover:border-rose-300 transition-all text-left flex flex-col justify-between cursor-pointer group shadow-2xs"
                      >
                        <div className="flex items-center justify-between w-full mb-1">
                          <span className="font-bold text-slate-900 group-hover:text-rose-700 truncate">3. Quản Trị Viên</span>
                          <span className="text-[9px] bg-rose-100 text-rose-800 font-extrabold px-1.5 py-0.2 rounded">Admin</span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono truncate">admin@luvio.vn</div>
                        <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                          <span>Đối soát &amp; Duyệt rút tiền</span>
                        </div>
                      </button>

                      {/* Referrer */}
                      <button
                        type="button"
                        onClick={() => handleQuickDemoLogin('referrer', 'referrer@luvio.vn')}
                        className="p-3 rounded-xl bg-white hover:bg-purple-50/70 border border-slate-200 hover:border-purple-300 transition-all text-left flex flex-col justify-between cursor-pointer group shadow-2xs"
                      >
                        <div className="flex items-center justify-between w-full mb-1">
                          <span className="font-bold text-slate-900 group-hover:text-purple-700 truncate">4. Đại Sứ Hoa Hồng</span>
                          <span className="text-[9px] bg-purple-100 text-purple-800 font-extrabold px-1.5 py-0.2 rounded">Referrer</span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono truncate">referrer@luvio.vn</div>
                        <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                          <span>Hoa hồng 10% trọn đời</span>
                        </div>
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* PRIMARY FORM: EMAIL & PASSWORD MODE */}
              {loginMode === 'password' && (
                <form className="flex flex-col gap-4" onSubmit={handleLoginSubmit}>
                  {/* Account Identifier Input */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-slate-800 font-bold flex items-center justify-between" htmlFor="accountInput">
                      <span>Email hoặc Số điện thoại</span>
                      <button
                        type="button"
                        onClick={handleFillDemo}
                        className="text-xs text-blue-600 font-bold hover:underline cursor-pointer"
                      >
                        Dùng thử tài khoản mẫu
                      </button>
                    </label>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-4 text-slate-400 text-[20px] pointer-events-none">
                        mail
                      </span>
                      <input
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 placeholder:text-slate-400 pl-12 pr-4 py-3.5 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-hidden font-medium"
                        id="accountInput"
                        placeholder="Ví dụ: ban@domain.com hoặc 0912345678"
                        required
                        type="text"
                        value={accountInput}
                        onChange={(e) => setAccountInput(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Password Input */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs text-slate-800 font-bold" htmlFor="passwordInput">
                        Mật khẩu
                      </label>
                      <a
                        className="text-xs text-blue-600 hover:text-blue-800 font-bold transition-colors cursor-pointer"
                        href="#forgot"
                        onClick={(e) => {
                          e.preventDefault();
                          showToast('Vui lòng kiểm tra email để đặt lại mật khẩu của bạn.');
                        }}
                      >
                        Quên mật khẩu?
                      </a>
                    </div>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-4 text-slate-400 text-[20px] pointer-events-none">
                        lock
                      </span>
                      <input
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 placeholder:text-slate-400 pl-12 pr-12 py-3.5 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-hidden font-medium"
                        id="passwordInput"
                        placeholder="Nhập mật khẩu an toàn của bạn"
                        required
                        type={showPassword ? 'text' : 'password'}
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                      />
                      <button
                        aria-label="Hiện mật khẩu"
                        className="absolute right-3.5 p-1.5 text-slate-400 hover:text-slate-700 transition-colors rounded-lg cursor-pointer"
                        onClick={() => setShowPassword(!showPassword)}
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          {showPassword ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Remember & Quick Options */}
                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2.5 cursor-pointer select-none">
                      <input
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500/20 accent-blue-600 cursor-pointer"
                        type="checkbox"
                      />
                      <span className="text-xs text-slate-700 font-medium">Ghi nhớ đăng nhập trong 30 ngày</span>
                    </label>
                    <div className="flex items-center gap-1 text-emerald-700 text-xs font-bold">
                      <span className="material-symbols-outlined text-[16px]">verified_user</span>
                      <span>Bảo vệ 2 lớp 2FA</span>
                    </div>
                  </div>

                  {/* Submit CTA */}
                  <button
                    disabled={isSubmitting}
                    className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white py-3.5 px-6 rounded-xl text-base font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    id="submitLoginBtn"
                    type="submit"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="material-symbols-outlined animate-spin text-[20px]">progress_activity</span>
                        <span>Đang xác thực an toàn...</span>
                      </>
                    ) : submitSuccess ? (
                      <>
                        <span className="material-symbols-outlined text-[20px] text-emerald-300">check_circle</span>
                        <span>Đăng nhập thành công!</span>
                      </>
                    ) : (
                      <>
                        <span>Đăng nhập ngay</span>
                        <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* OTP FORM MODE */}
              {loginMode === 'otp' && (
                <form className="flex flex-col gap-4" onSubmit={handleLoginSubmit}>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-slate-800 font-bold" htmlFor="accountInputOtp">
                      Số điện thoại nhận mã OTP
                    </label>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-4 text-slate-400 text-[20px] pointer-events-none">
                        phone_iphone
                      </span>
                      <input
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 pl-12 pr-4 py-3.5 rounded-xl text-sm font-medium focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-hidden"
                        id="accountInputOtp"
                        type="text"
                        value="0912 345 678"
                        readOnly
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs text-slate-800 font-bold" htmlFor="otpInput">
                        Mã xác thực OTP (6 chữ số)
                      </label>
                      <button
                        className="text-xs text-blue-600 hover:underline font-bold cursor-pointer disabled:opacity-40"
                        disabled={otpCountdown > 0}
                        onClick={handleSendOtp}
                        type="button"
                      >
                        {otpCountdown > 0 ? `Gửi lại mã (${otpCountdown}s)` : 'Gửi mã OTP'}
                      </button>
                    </div>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-4 text-slate-400 text-[20px] pointer-events-none">
                        pin
                      </span>
                      <input
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 placeholder:text-slate-400 tracking-[0.5em] text-center pr-4 py-3.5 rounded-xl text-lg font-black focus:bg-white focus:ring-2 focus:ring-blue-500/20 outline-hidden"
                        id="otpInput"
                        maxLength={6}
                        placeholder="000000"
                        type="text"
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value)}
                        required
                      />
                    </div>
                    <span className="text-[11px] text-slate-500">
                      Mã một lần đã được gửi qua SMS đến số điện thoại đã đăng ký.
                    </span>
                  </div>

                  <button
                    disabled={isSubmitting}
                    className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white py-3.5 px-6 rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    type="submit"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="material-symbols-outlined animate-spin text-[20px]">progress_activity</span>
                        <span>Đang xác thực OTP...</span>
                      </>
                    ) : (
                      <>
                        <span>Xác thực &amp; Đăng nhập OTP</span>
                        <span className="material-symbols-outlined text-[20px]">check</span>
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* QR SCAN MODE */}
              {loginMode === 'qr' && (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <div className="bg-slate-50 p-5 rounded-3xl shadow-inner border border-slate-200 relative flex flex-col items-center mb-4">
                    {/* Mock QR Code visually */}
                    <div className="w-52 h-52 bg-white p-3 rounded-2xl shadow-sm flex flex-col justify-between relative overflow-hidden border border-slate-100">
                      <div className="absolute inset-0 bg-blue-600/5 flex items-center justify-center pointer-events-none">
                        <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-lg shadow-md">
                          L
                        </div>
                      </div>
                      {/* Stylized QR blocks */}
                      <div className="flex justify-between w-full h-14">
                        <div className="w-14 h-14 bg-slate-900 rounded-md p-1.5">
                          <div className="w-full h-full bg-white rounded-xs p-1">
                            <div className="w-full h-full bg-slate-900"></div>
                          </div>
                        </div>
                        <div className="w-14 h-14 bg-slate-900 rounded-md p-1.5">
                          <div className="w-full h-full bg-white rounded-xs p-1">
                            <div className="w-full h-full bg-slate-900"></div>
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-between w-full h-14">
                        <div className="w-14 h-14 bg-slate-900 rounded-md p-1.5">
                          <div className="w-full h-full bg-white rounded-xs p-1">
                            <div className="w-full h-full bg-slate-900"></div>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-1 w-14 h-14 p-1">
                          <span className="bg-slate-900 rounded-xs"></span>
                          <span className="bg-transparent"></span>
                          <span className="bg-slate-900 rounded-xs"></span>
                          <span className="bg-transparent"></span>
                          <span className="bg-blue-600 rounded-xs"></span>
                          <span className="bg-transparent"></span>
                          <span className="bg-slate-900 rounded-xs"></span>
                          <span className="bg-slate-900 rounded-xs"></span>
                          <span className="bg-slate-900 rounded-xs"></span>
                        </div>
                      </div>
                    </div>
                    <span className="text-xs text-slate-500 mt-3 flex items-center gap-1 font-medium">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      Mã tự làm mới sau {qrCountdown}s
                    </span>
                  </div>

                  <p className="text-base font-bold text-slate-900 mb-1">Mở ứng dụng Luvio trên điện thoại</p>
                  <p className="text-xs text-slate-500 max-w-sm mb-4 leading-relaxed">
                    Nhấn vào biểu tượng quét mã QR tại góc trên thanh tìm kiếm để xác thực và đăng nhập tức thì không cần mật khẩu.
                  </p>

                  <button
                    className="text-xs text-blue-600 hover:underline font-bold cursor-pointer"
                    onClick={() => setLoginMode('password')}
                    type="button"
                  >
                    ← Sử dụng email / mật khẩu thông thường
                  </button>
                </div>
              )}
            </div>

            {/* Footnote: Registration Offer Banner & Security Assurance */}
            <div className="pt-8 mt-6 border-t border-slate-150">
              {/* Register Teaser Card */}
              <div className="bg-slate-50 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 mb-6 border border-slate-200">
                <div className="flex items-center gap-3 text-center sm:text-left">
                  <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[22px]">redeem</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-900 font-bold block">Bạn mới biết đến Luvio?</span>
                    <span className="text-[11px] text-slate-500">
                      Tặng ngay <strong className="text-orange-600">50.000₫</strong> vào ví khi mở tài khoản hôm nay.
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (onSwitchToRegister) onSwitchToRegister();
                    else eventBus.emit(MFE_EVENTS.OPEN_AUTH, 'register');
                  }}
                  className="px-4 py-2 rounded-xl bg-orange-600 text-white hover:bg-orange-700 transition-all text-xs font-bold whitespace-nowrap shadow-xs cursor-pointer"
                  type="button"
                >
                  Đăng ký ngay
                </button>
              </div>

              {/* Bottom Micro Security Compliance */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-slate-400 text-xs pt-1">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px] text-emerald-600">lock</span> SSL 256-bit
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px] text-blue-600">security</span> Chống gian lận AI
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <a className="hover:text-blue-600 transition-colors" href="#terms">
                    Điều khoản sử dụng
                  </a>
                  <span>•</span>
                  <a className="hover:text-blue-600 transition-colors" href="#privacy">
                    Chính sách riêng tư
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Benefits & FAQ Quick Accordion Strip */}
      <section className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-50 rounded-2xl p-6 flex items-start gap-4 border border-slate-200">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[28px]">payments</span>
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 mb-1">Rút tiền thật về 50+ Ngân hàng</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tiền hoàn tích lũy là tiền mặt thực tế. Bạn có thể rút trực tiếp về Vietcombank, Techcombank, MB, Momo 24/7 hoàn toàn miễn phí.
              </p>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-6 flex items-start gap-4 border border-slate-200">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[28px]">speed</span>
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 mb-1">Ghi nhận hoàn tiền trong 24h</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Hệ thống thuật toán tự động bắt đơn hàng mua sắm thành công và cập nhật trạng thái số dư tạm giữ nhanh nhất thị trường.
              </p>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-6 flex items-start gap-4 border border-slate-200">
            <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[28px]">support_agent</span>
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 mb-1">Hỗ trợ tra cứu đơn tận tình</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Đơn hàng không được ghi nhận? Đội ngũ chuyên viên CSKH túc trực hỗ trợ đối soát thủ công và hoàn tất khiếu nại trong 48 giờ.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
