import React, { useEffect, useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { LogOut, ShieldAlert, X, CheckSquare } from 'lucide-react';

export const LogoutConfirmModal: React.FC = () => {
  const {
    logoutModalOpen,
    closeLogoutModal,
    confirmLogout,
    currentStaff,
    loginAt,
    payouts,
    riskCases
  } = useAdmin();

  const [verifiedChecked, setVerifiedChecked] = useState(true);

  useEffect(() => {
    if (!logoutModalOpen) return;
    setVerifiedChecked(true);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeLogoutModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [logoutModalOpen, closeLogoutModal]);

  if (!logoutModalOpen) return null;

  const pendingPayoutsCount = payouts.filter(p => p.status === 'PENDING_APPROVAL').length;
  const openRiskCount = riskCases.filter(r => r.status === 'NEW' || r.status === 'FROZEN').length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-[2px]"
      onClick={closeLogoutModal}
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-modal-title"
    >
      <div
        className="bg-white border border-slate-200 rounded-xl shadow-xl max-w-md w-full overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-red-50 border border-red-100 text-red-600 flex items-center justify-center shrink-0">
              <LogOut className="w-4 h-4" />
            </div>
            <div>
              <h3 id="logout-modal-title" className="text-base font-bold text-slate-900">
                Xác nhận đăng xuất
              </h3>
              <p className="text-xs text-slate-500">Xác minh kết thúc phiên quản trị hiện tại</p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeLogoutModal}
            aria-label="Đóng hộp thoại xác nhận đăng xuất"
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 text-xs">
          <p className="text-sm text-slate-700 leading-relaxed">
            Bạn có chắc chắn muốn đăng xuất khỏi tài khoản <strong className="text-slate-900">{currentStaff.name}</strong>?
          </p>

          {/* Session Summary */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Tài khoản</span>
              <span className="font-medium text-slate-900">{currentStaff.email}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Vai trò RBAC</span>
              <span className="font-mono font-semibold text-blue-700">{currentStaff.role}</span>
            </div>
            {loginAt && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Thời điểm đăng nhập</span>
                <span className="font-mono text-slate-700 tabular-nums">{loginAt}</span>
              </div>
            )}
          </div>

          {(pendingPayoutsCount > 0 || openRiskCount > 0) && (
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                Hệ thống hiện có <strong className="font-mono tabular-nums">{pendingPayoutsCount}</strong> lệnh payout chờ duyệt và{' '}
                <strong className="font-mono tabular-nums">{openRiskCount}</strong> hồ sơ rủi ro đang mở. Phiên làm việc sẽ được ghi nhận vào Audit Log khi đăng xuất.
              </div>
            </div>
          )}

          {/* Verification Checkbox */}
          <label className="flex items-start gap-2.5 p-3 rounded-lg border border-slate-200 hover:border-slate-300 cursor-pointer select-none transition-colors">
            <input
              type="checkbox"
              checked={verifiedChecked}
              onChange={e => setVerifiedChecked(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 text-red-600 focus:ring-red-600"
            />
            <span className="text-slate-700 leading-snug">
              Tôi xác nhận kết thúc phiên quản trị và xóa thông tin đăng nhập khỏi trình duyệt này.
            </span>
          </label>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={closeLogoutModal}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Hủy bỏ
          </button>
          <button
            type="button"
            disabled={!verifiedChecked}
            onClick={confirmLogout}
            className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-45 disabled:cursor-not-allowed rounded-lg flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>Xác nhận đăng xuất</span>
          </button>
        </div>
      </div>
    </div>
  );
};
