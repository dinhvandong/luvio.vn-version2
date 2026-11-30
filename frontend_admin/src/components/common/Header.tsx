import React, { useState, useRef, useEffect } from 'react';
import { useAdmin, TabKey } from '../../context/AdminContext';
import {
  Search,
  Bell,
  RefreshCw,
  Shield,
  ChevronDown,
  CheckCircle2,
  AlertTriangle,
  X,
  ExternalLink,
  Menu,
  LogOut,
  UserCog
} from 'lucide-react';
import { AdminRole } from '../../types/admin';

const TAB_TITLES: Record<TabKey, string> = {
  overview: 'Tổng quan hệ thống',
  users: 'Quản lý người dùng',
  partners: 'Đối tác & Cửa hàng',
  campaigns: 'Chiến dịch & Ưu đãi',
  reconciliation: 'Giao dịch & Đối soát 3 bên',
  ledger: 'Tài chính & Sổ cái bất biến',
  payouts: 'Yêu cầu thanh toán',
  referral: 'Referral & Hoa hồng giới thiệu',
  risk: 'Kiểm soát rủi ro & Chống gian lận',
  tickets: 'Hỗ trợ & Xử lý khiếu nại',
  moderation: 'Kiểm duyệt đánh giá & Nội dung',
  reports: 'Báo cáo & Xuất dữ liệu',
  staff: 'Nhân viên & Ma trận phân quyền',
  audit: 'Nhật ký hoạt động (Audit Log)',
  settings: 'Cấu hình hệ thống & Chính sách'
};

const ROLE_LABELS: Record<AdminRole, string> = {
  SUPER_ADMIN: 'Super Admin',
  OPERATIONS_ADMIN: 'Admin Vận hành',
  FINANCE: 'Finance Lead',
  RISK_FRAUD: 'Risk & Fraud',
  CSKH: 'CSKH & Khiếu nại',
  MARKETING: 'Marketing Lead',
  PARTNER_MANAGER: 'Partner Manager',
  AUDITOR: 'Auditor (Chỉ xem)'
};

export const Header: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    activeRole,
    setActiveRole,
    currentStaff,
    dateFilter,
    setDateFilter,
    alerts,
    markAlertAsRead,
    markAllAlertsAsRead,
    searchQuery,
    setSearchQuery,
    toggleSidebar,
    users,
    transactions,
    partners,
    isSyncing,
    refreshData,
    openLogoutModal
  } = useAdmin();

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const unreadAlerts = alerts.filter(a => !a.read);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
      if (roleRef.current && !roleRef.current.contains(e.target as Node)) {
        setRoleMenuOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRefresh = async () => {
    await refreshData();
  };

  const searchResults = React.useMemo(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) return null;
    const q = searchQuery.toLowerCase();

    const matchedUsers = users
      .filter(u => u.name.toLowerCase().includes(q) || u.id.toLowerCase().includes(q) || u.phone.includes(q))
      .slice(0, 3);

    const matchedTxs = transactions
      .filter(t => t.id.toLowerCase().includes(q) || t.partnerOrderId.toLowerCase().includes(q))
      .slice(0, 3);

    const matchedPartners = partners
      .filter(p => p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q))
      .slice(0, 3);

    return { users: matchedUsers, txs: matchedTxs, partners: matchedPartners };
  }, [searchQuery, users, transactions, partners]);

  const initials = currentStaff.name
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map(part => part[0])
    .join('')
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 md:px-6 flex items-center justify-between gap-4">
      {/* Zone 1: Sidebar Toggle & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0 shrink-0">
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Mở hoặc thu gọn thanh điều hướng"
          className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
          <span className="font-semibold text-slate-500 hidden sm:inline whitespace-nowrap">Luvio Admin</span>
          <span className="text-slate-300 hidden sm:inline" aria-hidden="true">/</span>
          <h1 className="font-semibold text-slate-900 truncate max-w-[180px] sm:max-w-xs md:max-w-md">
            {TAB_TITLES[activeTab]}
          </h1>
        </nav>
      </div>

      {/* Zone 2: Live Search & Period Selector */}
      <div className="flex items-center gap-2.5 flex-1 max-w-lg justify-center">
        <div ref={searchRef} className="relative w-full max-w-xs md:max-w-sm">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm mã đơn, User ID, đối tác..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              className="w-full pl-9 pr-8 py-1.5 text-xs md:text-sm bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 rounded-lg text-slate-900 placeholder:text-slate-400 transition-colors outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {searchFocused && searchResults && (
            <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg p-2 z-50 text-xs">
              <div className="text-[11px] font-semibold text-slate-500 px-2 py-1">
                Kết quả tìm kiếm nhanh
              </div>

              {searchResults.txs.length > 0 && (
                <div className="mb-2">
                  <div className="text-[11px] text-slate-500 font-medium px-2 py-0.5">
                    Giao dịch ({searchResults.txs.length})
                  </div>
                  {searchResults.txs.map(tx => (
                    <button
                      type="button"
                      key={tx.id}
                      onClick={() => {
                        setActiveTab('reconciliation');
                        setSearchFocused(false);
                      }}
                      className="w-full text-left px-2 py-1.5 hover:bg-slate-50 rounded-md flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span className="font-mono font-medium text-blue-700">
                        {tx.id} ({tx.partnerOrderId})
                      </span>
                      <span className="text-slate-500 font-mono tabular-nums">
                        {tx.gmv.toLocaleString('vi-VN')} đ · {tx.status}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {searchResults.users.length > 0 && (
                <div className="mb-2">
                  <div className="text-[11px] text-slate-500 font-medium px-2 py-0.5">
                    Người dùng ({searchResults.users.length})
                  </div>
                  {searchResults.users.map(u => (
                    <button
                      type="button"
                      key={u.id}
                      onClick={() => {
                        setActiveTab('users');
                        setSearchFocused(false);
                      }}
                      className="w-full text-left px-2 py-1.5 hover:bg-slate-50 rounded-md flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span className="font-medium text-slate-800">
                        {u.name} ({u.id})
                      </span>
                      <span className="text-slate-500 font-mono tabular-nums">
                        {u.cashbackAvailable.toLocaleString('vi-VN')} đ
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {searchResults.partners.length > 0 && (
                <div>
                  <div className="text-[11px] text-slate-500 font-medium px-2 py-0.5">
                    Đối tác ({searchResults.partners.length})
                  </div>
                  {searchResults.partners.map(p => (
                    <button
                      type="button"
                      key={p.id}
                      onClick={() => {
                        setActiveTab('partners');
                        setSearchFocused(false);
                      }}
                      className="w-full text-left px-2 py-1.5 hover:bg-slate-50 rounded-md flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span className="font-medium text-slate-800">
                        {p.name} ({p.code})
                      </span>
                      <span className="text-emerald-700 font-medium">{p.status}</span>
                    </button>
                  ))}
                </div>
              )}

              {searchResults.txs.length === 0 && searchResults.users.length === 0 && searchResults.partners.length === 0 && (
                <div className="py-4 text-center text-slate-500">
                  Không tìm thấy bản ghi khớp với &quot;{searchQuery}&quot;
                </div>
              )}
            </div>
          )}
        </div>

        <select
          value={dateFilter}
          onChange={e => setDateFilter(e.target.value as any)}
          aria-label="Khoảng thời gian báo cáo"
          className="hidden lg:block text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-2 focus:border-blue-600 outline-none cursor-pointer"
        >
          <option value="today">Hôm nay (06/11)</option>
          <option value="7days">7 ngày qua</option>
          <option value="30days">30 ngày qua</option>
          <option value="this_month">Tháng này (T11/2026)</option>
          <option value="last_month">Tháng trước (T10/2026)</option>
        </select>
      </div>

      {/* Zone 3: Utilities, Role Switcher, Staff Profile & Logout */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={handleRefresh}
          disabled={isSyncing}
          title="Đồng bộ dữ liệu từ sổ cái"
          aria-label="Đồng bộ dữ liệu"
          className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-blue-600' : ''}`} />
        </button>

        {/* Notifications Popover */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotificationsOpen(prev => !prev)}
            aria-label="Xem cảnh báo hệ thống"
            className="relative p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadAlerts.length > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-red-600 text-white text-[10px] font-bold font-mono tabular-nums flex items-center justify-center">
                {unreadAlerts.length}
              </span>
            )}
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 md:w-96 bg-white border border-slate-200 rounded-xl shadow-xl p-3 z-50 text-xs">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 mb-2">
                <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Cảnh báo hệ thống ({unreadAlerts.length})</span>
                </span>
                {unreadAlerts.length > 0 && (
                  <button
                    type="button"
                    onClick={markAllAlertsAsRead}
                    className="text-[11px] font-medium text-blue-600 hover:underline cursor-pointer"
                  >
                    Đánh dấu đã đọc
                  </button>
                )}
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {alerts.map(alt => (
                  <button
                    type="button"
                    key={alt.id}
                    onClick={() => {
                      void markAlertAsRead(alt.id);
                      setActiveTab(alt.targetTab as TabKey);
                      setNotificationsOpen(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                      alt.read
                        ? 'bg-slate-50/70 border-slate-100 text-slate-500'
                        : alt.severity === 'DANGER'
                        ? 'bg-red-50/70 border-red-200 text-red-950'
                        : 'bg-amber-50/70 border-amber-200 text-amber-950'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-semibold">{alt.title}</div>
                      <span className="text-[11px] font-mono tabular-nums text-slate-500 shrink-0">
                        {alt.timestamp.slice(11, 16)}
                      </span>
                    </div>
                    <p className="text-[11px] mt-1 text-slate-600 leading-snug">{alt.description}</p>
                    <div className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-blue-600">
                      <span>Xử lý ngay</span>
                      <ExternalLink className="w-3 h-3" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RBAC Role Switcher */}
        <div ref={roleRef} className="relative">
          <button
            type="button"
            onClick={() => setRoleMenuOpen(prev => !prev)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 transition-colors text-xs whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5 text-blue-700 shrink-0" />
            <span className="hidden sm:inline font-semibold text-slate-900">
              {ROLE_LABELS[activeRole]}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>

          {roleMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-xl p-2 z-50 text-xs">
              <div className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-500 border-b border-slate-100 mb-1">
                Chuyển đổi vai trò RBAC
              </div>
              {(Object.keys(ROLE_LABELS) as AdminRole[]).map(r => (
                <button
                  type="button"
                  key={r}
                  onClick={async () => {
                    setRoleMenuOpen(false);
                    await setActiveRole(r);
                  }}
                  className={`w-full text-left px-2.5 py-2 rounded-lg flex items-center justify-between transition-colors cursor-pointer ${
                    activeRole === r
                      ? 'bg-blue-50 text-blue-900 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <div>{ROLE_LABELS[r]}</div>
                    <div className="text-[11px] text-slate-500 font-normal">
                      {r === 'SUPER_ADMIN'
                        ? 'Toàn quyền cấu hình & tài chính'
                        : r === 'FINANCE'
                        ? 'Duyệt Payout & Sổ cái'
                        : r === 'RISK_FRAUD'
                        ? 'Kiểm tra gian lận & Khóa user'
                        : r === 'CSKH'
                        ? 'Xử lý ticket & tra cứu'
                        : 'Quyền tác vụ theo phân cấp'}
                    </div>
                  </div>
                  {activeRole === r && <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Staff Profile Menu & Direct Logout */}
        <div ref={profileRef} className="relative pl-2 border-l border-slate-200 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setProfileMenuOpen(prev => !prev)}
            className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-semibold text-xs shrink-0">
              {initials}
            </div>
            <div className="hidden xl:block text-left text-xs">
              <div className="font-semibold text-slate-900 leading-tight whitespace-nowrap">
                {currentStaff.name}
              </div>
              <div className="text-[11px] text-slate-500 leading-tight whitespace-nowrap">
                {currentStaff.email}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block shrink-0" />
          </button>

          <button
            type="button"
            onClick={openLogoutModal}
            title="Đăng xuất khỏi hệ thống"
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-red-200 hover:bg-red-50 text-slate-600 hover:text-red-700 text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden md:inline">Đăng xuất</span>
          </button>

          {profileMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-xl p-2 z-50 text-xs">
              <div className="px-3 py-2 border-b border-slate-100 mb-1">
                <div className="font-semibold text-slate-900">{currentStaff.name}</div>
                <div className="text-[11px] text-slate-500">{currentStaff.email}</div>
                <div className="text-[11px] text-blue-700 font-medium mt-1">
                  {currentStaff.roleTitle}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('staff');
                  setProfileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors cursor-pointer"
              >
                <UserCog className="w-4 h-4 text-slate-500" />
                <span>Nhân viên & Phân quyền RBAC</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  openLogoutModal();
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 flex items-center gap-2 font-medium transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Đăng xuất tài khoản</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
