import React, { useState, useEffect, useRef } from 'react';
import { useAdmin } from '../../context/AdminContext';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  BookOpenCheck,
  Scale,
  UserCheck,
  KeyRound
} from 'lucide-react';

export const AdminLogin: React.FC = () => {
  const { authStatus, isLoadingAuthStatus, login, setupInitialAdmin } = useAdmin();

  const [email, setEmail] = useState('admin@gmail.com');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordInputRef = useRef<HTMLInputElement>(null);

  const directory = authStatus?.staffDirectory || [];
  const isSetupMode = Boolean(authStatus && !authStatus.isConfigured);

  useEffect(() => {
    if (!authStatus) return;
    if (authStatus.isConfigured && !authStatus.hasEnvPasscode && authStatus.configuredEmails.length > 0) {
      if (!authStatus.configuredEmails.includes(email.toLowerCase())) {
        const preferred = authStatus.configuredEmails.includes('admin@gmail.com')
          ? 'admin@gmail.com'
          : authStatus.configuredEmails[0];
        setEmail(preferred);
      }
    }
  }, [authStatus, email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (isSetupMode) {
      if (password.length < 8) {
        setErrorMsg('Mật khẩu quản trị lần đầu phải có ít nhất 8 ký tự.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Mật khẩu xác nhận không khớp.');
        return;
      }
      setIsSubmitting(true);
      const result = await setupInitialAdmin(email, password);
      if (!result.success) {
        setErrorMsg(result.error || 'Không thể khởi tạo mật khẩu quản trị.');
      }
      setIsSubmitting(false);
      return;
    }

    setIsSubmitting(true);
    const result = await login(email, password);
    if (!result.success) {
      setErrorMsg(result.error || 'Không thể đăng nhập. Vui lòng kiểm tra lại thông tin.');
    }
    setIsSubmitting(false);
  };

  const handleSelectDirectoryEmail = (staffEmail: string) => {
    setEmail(staffEmail);
    setErrorMsg(null);
    passwordInputRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Left Executive Brand & Governance Panel */}
      <div className="lg:w-[44%] xl:w-[42%] bg-slate-950 text-slate-100 px-8 py-10 lg:px-14 lg:py-14 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white text-base">
              L
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-white">Luvio Admin</div>
              <div className="text-xs text-slate-400">Cổng Quản Trị Trung Tâm</div>
            </div>
          </div>

          <div className="mt-12 lg:mt-16 max-w-md">
            <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight leading-snug text-balance">
              Kiểm soát tài chính, đối soát 3 bên và vận hành nền tảng
            </h1>
            <p className="mt-4 text-sm text-slate-400 leading-relaxed">
              Môi trường quản trị nội bộ dành cho đội ngũ vận hành, tài chính, kiểm soát rủi ro và chăm sóc đối tác Luvio.
            </p>
          </div>

          <div className="mt-10 border-t border-slate-800/80 divide-y divide-slate-800/80 max-w-md">
            <div className="py-4 flex items-start gap-3.5">
              <Scale className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-slate-100">Phê duyệt Payout Maker-Checker</div>
                <div className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                  Tách biệt vai trò khởi tạo và ký duyệt giải ngân theo hạn mức từng cấp nhân sự.
                </div>
              </div>
            </div>

            <div className="py-4 flex items-start gap-3.5">
              <BookOpenCheck className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-slate-100">Sổ cái bút toán kép bất biến</div>
                <div className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                  Mọi biến động số dư, đảo giao dịch và đối soát 3 bên đều lưu vết kiểm toán đầy đủ.
                </div>
              </div>
            </div>

            <div className="py-4 flex items-start gap-3.5">
              <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-slate-100">Xác thực Backend JWT & RBAC</div>
                <div className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                  Mọi thao tác quản trị đều xác thực token phía máy chủ và ghi nhận Audit Log tức thì.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
          <span>© 2026 Luvio Platform</span>
          <span>Hệ thống quản trị nội bộ</span>
        </div>
      </div>

      {/* Right Authentication Form Workspace */}
      <div className="flex-1 flex items-center justify-center px-6 py-10 sm:px-10 lg:px-16">
        <div className="w-full max-w-md space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              {isSetupMode ? 'Thiết lập mật khẩu quản trị' : 'Đăng nhập quản trị'}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {isSetupMode
                ? 'Khởi tạo mật khẩu bảo mật lần đầu cho tài khoản quản trị viên trên hệ thống.'
                : 'Đăng nhập qua Backend API bằng tài khoản nhân sự nội bộ được cấp quyền.'}
            </p>
          </div>

          {isLoadingAuthStatus ? (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3 text-xs text-slate-500">
              <div className="h-4 bg-slate-100 rounded w-1/2 animate-pulse" />
              <div className="h-10 bg-slate-100 rounded animate-pulse" />
              <div className="h-10 bg-slate-100 rounded animate-pulse" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              {isSetupMode && (
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-900">
                  <KeyRound className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>
                    Chưa có mật khẩu quản trị nào được kích hoạt. Chọn tài khoản nhân sự và đặt mật khẩu (tối thiểu 8 ký tự) để khởi tạo.
                  </span>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
                >
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label htmlFor="admin-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email công việc
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="ten.nhanvien@luvio.vn"
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 rounded-lg text-slate-900 placeholder:text-slate-400 outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isSetupMode ? 'Mật khẩu mới (tối thiểu 8 ký tự)' : 'Mật khẩu'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    ref={passwordInputRef}
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={isSetupMode ? 8 : 1}
                    autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder={isSetupMode ? 'Tạo mật khẩu bảo mật' : 'Nhập mật khẩu tài khoản'}
                    className="w-full pl-9 pr-10 py-2.5 text-sm bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 rounded-lg text-slate-900 placeholder:text-slate-400 outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {isSetupMode && (
                <div>
                  <label htmlFor="admin-confirm-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Xác nhận mật khẩu
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="admin-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      placeholder="Nhập lại mật khẩu"
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 rounded-lg text-slate-900 placeholder:text-slate-400 outline-none transition-colors"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>
                  {isSubmitting
                    ? 'Đang xác thực với máy chủ...'
                    : isSetupMode
                    ? 'Lưu mật khẩu & Đăng nhập'
                    : 'Đăng nhập vào hệ thống'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Staff Directory for Email Selection */}
          {directory.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                  <UserCheck className="w-4 h-4 text-blue-600" />
                  <span>Danh bạ nhân sự quản trị</span>
                </div>
                <span className="text-[11px] text-slate-500">{directory.length} tài khoản</span>
              </div>

              <div className="divide-y divide-slate-100">
                {directory.map(member => {
                  const isSelected = email.trim().toLowerCase() === member.email.toLowerCase();
                  const hasCred =
                    authStatus?.hasEnvPasscode ||
                    authStatus?.configuredEmails.includes(member.email.toLowerCase());

                  return (
                    <button
                      type="button"
                      key={member.id}
                      onClick={() => handleSelectDirectoryEmail(member.email)}
                      className={`w-full py-2 px-2 rounded-lg flex items-center justify-between gap-3 text-xs text-left transition-colors cursor-pointer ${
                        isSelected ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-slate-900 truncate">{member.name}</div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {member.email} · {member.role}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 text-[11px] font-medium rounded whitespace-nowrap shrink-0 ${
                          isSetupMode
                            ? isSelected
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 text-slate-600'
                            : hasCred
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {isSetupMode
                          ? isSelected
                            ? 'Đang chọn'
                            : 'Chọn tài khoản'
                          : hasCred
                          ? 'Đã kích hoạt'
                          : 'Dùng chuyển vai trò'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
