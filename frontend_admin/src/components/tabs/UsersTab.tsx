import React, { useState, useMemo } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { UserItem, UserStatus, KYCStatus } from '../../types/admin';
import {
  Search,
  Filter,
  ShieldAlert,
  CheckCircle,
  Clock,
  XCircle,
  Lock,
  Unlock,
  ChevronRight,
  ExternalLink,
  User,
  AlertTriangle,
  FileSpreadsheet,
  X
} from 'lucide-react';

export const UsersTab: React.FC = () => {
  const { users, toggleUserStatus, currentStaff, exportCSV, showToast } = useAdmin();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | UserStatus>('ALL');
  const [kycFilter, setKycFilter] = useState<'ALL' | KYCStatus>('ALL');
  const [riskOnly, setRiskOnly] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [activeUserDetailTab, setActiveUserDetailTab] = useState<'overview' | 'balances' | 'referrals' | 'actions'>('overview');

  // Reason modal for lock/unlock
  const [actionModal, setActionModal] = useState<{
    open: boolean;
    user: UserItem | null;
    targetStatus: UserStatus;
    reason: string;
  }>({
    open: false,
    user: null,
    targetStatus: 'SUSPENDED',
    reason: ''
  });

  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      if (statusFilter !== 'ALL' && u.status !== statusFilter) return false;
      if (kycFilter !== 'ALL' && u.kycStatus !== kycFilter) return false;
      if (riskOnly && !u.riskFlag) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          u.name.toLowerCase().includes(q) ||
          u.id.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.phone.includes(q)
        );
      }
      return true;
    });
  }, [users, search, statusFilter, kycFilter, riskOnly]);

  const handleOpenStatusModal = (user: UserItem, targetStatus: UserStatus) => {
    // Check permission
    if (!currentStaff.permissions.canSuspend) {
      showToast('Vai trò hiện tại của bạn không có quyền khóa/mở khóa người dùng.', 'error');
      return;
    }
    setActionModal({
      open: true,
      user,
      targetStatus,
      reason: ''
    });
  };

  const handleConfirmStatusChange = async () => {
    if (!actionModal.user) return;
    if (!actionModal.reason.trim()) {
      showToast('Vui lòng nhập lý do điều chỉnh trạng thái tài khoản bắt buộc!', 'warning');
      return;
    }

    const ok = await toggleUserStatus(actionModal.user.id, actionModal.targetStatus, actionModal.reason);
    if (ok) {
      if (selectedUser && selectedUser.id === actionModal.user.id) {
        setSelectedUser(prev => (prev ? { ...prev, status: actionModal.targetStatus } : null));
      }
      setActionModal({ open: false, user: null, targetStatus: 'SUSPENDED', reason: '' });
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Header & Search bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Quản Lý Người Dùng & Tài Khoản</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Tra cứu thông tin, hạn mức cashback, mạng lưới F1 và kiểm soát an toàn tài khoản.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportCSV('Users_List')}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-700 flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Xuất danh sách</span>
          </button>
        </div>
      </div>

      {/* Filter Row */}
      <div className="bg-white p-3.5 border border-slate-200 rounded-xl shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative w-full max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm theo Tên, User ID, Email, SĐT..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as any)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 outline-none"
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="ACTIVE">Đang hoạt động</option>
            <option value="SUSPENDED">Tạm khóa</option>
            <option value="BANNED">Đã cấm vĩnh viễn</option>
          </select>

          <select
            value={kycFilter}
            onChange={e => setKycFilter(e.target.value as any)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 outline-none"
          >
            <option value="ALL">Mọi trạng thái KYC</option>
            <option value="VERIFIED">Đã xác minh KYC</option>
            <option value="PENDING">Chờ duyệt KYC</option>
            <option value="UNVERIFIED">Chưa xác minh</option>
          </select>

          <button
            onClick={() => setRiskOnly(prev => !prev)}
            className={`px-2.5 py-1.5 rounded-lg border flex items-center gap-1.5 font-medium transition-colors ${
              riskOnly
                ? 'bg-red-50 border-red-300 text-red-700'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
            <span>Có cờ rủi ro</span>
          </button>
        </div>
      </div>

      {/* Main Users Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Người dùng</th>
                <th className="py-3 px-3">Liên hệ</th>
                <th className="py-3 px-3">Xác minh / Trạng thái</th>
                <th className="py-3 px-3 text-right">Đơn hàng / GMV</th>
                <th className="py-3 px-3 text-right">Cashback Khả dụng</th>
                <th className="py-3 px-3 text-right">Hoa hồng F1</th>
                <th className="py-3 px-3">Người giới thiệu</th>
                <th className="py-3 px-4 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-normal">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    Không tìm thấy người dùng nào phù hợp với bộ lọc.
                  </td>
                </tr>
              ) : (
                filteredUsers.map(user => (
                  <tr
                    key={user.id}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      user.riskFlag ? 'bg-red-50/20' : ''
                    }`}
                  >
                    {/* User Identity */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700 shrink-0">
                          {user.name.slice(0, 1)}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                            <span>{user.name}</span>
                            {user.riskFlag && (
                              <span title={user.riskReason} className="cursor-help">
                                <ShieldAlert className="w-3.5 h-3.5 text-red-600 inline" />
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-[11px] text-slate-600">{user.id}</span>
                        </div>
                      </div>
                    </td>

                    {/* Contact (masked according to RBAC principles) */}
                    <td className="py-3 px-3">
                      <div className="text-slate-800">{user.email}</div>
                      <div className="font-mono text-[11px] text-slate-600">{user.phone}</div>
                    </td>

                    {/* KYC and Account Status */}
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        {user.kycStatus === 'VERIFIED' ? (
                          <span className="text-[11px] font-medium text-emerald-700 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3 text-emerald-500" /> KYC chuẩn
                          </span>
                        ) : user.kycStatus === 'PENDING' ? (
                          <span className="text-[11px] font-medium text-amber-700 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-amber-500" /> Chờ KYC
                          </span>
                        ) : (
                          <span className="text-[11px] font-medium text-slate-600 flex items-center gap-1">
                            <XCircle className="w-3 h-3 text-slate-400" /> Chưa KYC
                          </span>
                        )}

                        <span className="text-slate-300">·</span>

                        {user.status === 'ACTIVE' ? (
                          <span className="text-[11px] font-medium text-emerald-700">Hoạt động</span>
                        ) : (
                          <span className="text-[11px] font-medium text-red-700">Tạm khóa</span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-600 mt-0.5">
                        Đăng ký: {user.createdAt}
                      </div>
                    </td>

                    {/* Orders & GMV */}
                    <td className="py-3 px-3 text-right">
                      <div className="font-semibold text-slate-900">{user.ordersCount} đơn</div>
                      <div className="font-mono text-[11px] text-slate-600">
                        {user.totalGmv.toLocaleString('vi-VN')} đ
                      </div>
                    </td>

                    {/* Available Cashback */}
                    <td className="py-3 px-3 text-right">
                      <div className="font-mono font-bold text-emerald-700">
                        {user.cashbackAvailable.toLocaleString('vi-VN')} đ
                      </div>
                      <div className="text-[10px] text-slate-600 font-mono">
                        Chờ: {user.cashbackPending.toLocaleString('vi-VN')} đ
                      </div>
                    </td>

                    {/* Referral Commission */}
                    <td className="py-3 px-3 text-right">
                      <div className="font-mono font-medium text-purple-700">
                        {user.referralAvailable.toLocaleString('vi-VN')} đ
                      </div>
                      <div className="text-[10px] text-slate-600">
                        {user.f1ReferralsCount} người F1
                      </div>
                    </td>

                    {/* Referrer */}
                    <td className="py-3 px-3">
                      {user.referredBy ? (
                        <div>
                          <div className="font-medium text-slate-800 truncate max-w-[120px]">
                            {user.referredBy.name}
                          </div>
                          <span className="font-mono text-[10px] text-slate-600">
                            {user.referredBy.code}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-600 italic">Trực tiếp</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setActiveUserDetailTab('overview');
                          }}
                          className="px-2 py-1 text-[11px] font-medium text-blue-700 hover:bg-blue-50 rounded border border-blue-200 transition-colors"
                        >
                          Chi tiết
                        </button>

                        {user.status === 'ACTIVE' ? (
                          <button
                            onClick={() => handleOpenStatusModal(user, 'SUSPENDED')}
                            title="Khóa tài khoản (yêu cầu lý do)"
                            className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                          >
                            <Lock className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleOpenStatusModal(user, 'ACTIVE')}
                            title="Mở khóa tài khoản (yêu cầu lý do)"
                            className="p-1 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded transition-colors"
                          >
                            <Unlock className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Detail Modal / Drawer */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden text-xs">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-sm border border-blue-200">
                  {selectedUser.name.slice(0, 1)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{selectedUser.name}</h3>
                    <span className="font-mono text-xs text-slate-500">({selectedUser.id})</span>
                    {selectedUser.riskFlag && (
                      <span className="text-[10px] bg-red-100 text-red-800 px-2 py-0.5 rounded font-semibold flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Cờ rủi ro
                      </span>
                    )}
                  </div>
                  <div className="text-slate-500 text-[11px] mt-0.5">
                    Đăng ký: {selectedUser.createdAt} · Hoạt động: {selectedUser.lastActive}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedUser(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Subnav */}
            <div className="flex border-b border-slate-200 px-4 bg-white text-xs font-medium">
              <button
                onClick={() => setActiveUserDetailTab('overview')}
                className={`py-2.5 px-3 border-b-2 transition-colors ${
                  activeUserDetailTab === 'overview'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                Hồ sơ & KYC
              </button>
              <button
                onClick={() => setActiveUserDetailTab('balances')}
                className={`py-2.5 px-3 border-b-2 transition-colors ${
                  activeUserDetailTab === 'balances'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                Sổ dư Cashback & Referral
              </button>
              <button
                onClick={() => setActiveUserDetailTab('referrals')}
                className={`py-2.5 px-3 border-b-2 transition-colors ${
                  activeUserDetailTab === 'referrals'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                Mạng lưới F1 ({selectedUser.f1ReferralsCount})
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 overflow-y-auto flex-1 space-y-4">
              {activeUserDetailTab === 'overview' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                    <div>
                      <span className="text-slate-500 block text-[11px]">Email liên hệ</span>
                      <span className="font-semibold text-slate-800">{selectedUser.email}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Số điện thoại</span>
                      <span className="font-semibold text-slate-800 font-mono">{selectedUser.phone}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Trạng thái KYC</span>
                      <span className="font-semibold text-emerald-700">{selectedUser.kycStatus}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Trạng thái tài khoản</span>
                      <span className="font-semibold text-slate-800">{selectedUser.status}</span>
                    </div>
                  </div>

                  {selectedUser.riskFlag && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-900">
                      <div className="font-semibold flex items-center gap-1.5 mb-1">
                        <AlertTriangle className="w-4 h-4 text-red-600" />
                        Lý do cảnh báo rủi ro từ Risk Engine
                      </div>
                      <p className="text-[11px] text-red-800 leading-relaxed">
                        {selectedUser.riskReason}
                      </p>
                    </div>
                  )}

                  <div className="border border-slate-200 rounded-lg p-3">
                    <div className="font-semibold text-slate-900 mb-2">Thống kê mua sắm tích lũy</div>
                    <div className="grid grid-cols-2 gap-2 text-slate-600">
                      <div>Tổng số đơn hợp lệ: <strong className="text-slate-900">{selectedUser.ordersCount}</strong></div>
                      <div>Tổng GMV đã mua: <strong className="font-mono text-slate-900">{selectedUser.totalGmv.toLocaleString('vi-VN')} đ</strong></div>
                      <div>Mã giới thiệu của tôi: <strong className="font-mono text-blue-700">LUVIO-{selectedUser.id.slice(-4)}</strong></div>
                      <div>Người bảo trợ F0: <strong className="text-slate-900">{selectedUser.referredBy?.name || 'Trực tiếp'}</strong></div>
                    </div>
                  </div>
                </div>
              )}

              {activeUserDetailTab === 'balances' && (
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-700">
                    Phân tách 4 trạng thái quyền lợi tài chính (Financial Tranches)
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-lg">
                      <span className="text-[11px] text-amber-800 font-medium block">Cashback PENDING</span>
                      <div className="text-base font-bold font-mono text-amber-900 mt-0.5">
                        {selectedUser.cashbackPending.toLocaleString('vi-VN')} đ
                      </div>
                      <span className="text-[10px] text-amber-700">Đơn mới phát sinh, đang đợi đối tác chốt</span>
                    </div>

                    <div className="p-3 bg-blue-50/60 border border-blue-200 rounded-lg">
                      <span className="text-[11px] text-blue-800 font-medium block">Cashback CONFIRMED</span>
                      <div className="text-base font-bold font-mono text-blue-900 mt-0.5">
                        {selectedUser.cashbackConfirmed.toLocaleString('vi-VN')} đ
                      </div>
                      <span className="text-[10px] text-blue-700">Đã chốt, giữ an toàn chu kỳ holding 30 ngày</span>
                    </div>

                    <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-lg">
                      <span className="text-[11px] text-emerald-900 font-bold block">Cashback AVAILABLE (Có thể rút)</span>
                      <div className="text-base font-bold font-mono text-emerald-800 mt-0.5">
                        {selectedUser.cashbackAvailable.toLocaleString('vi-VN')} đ
                      </div>
                      <span className="text-[10px] text-emerald-700">Đủ điều kiện tạo lệnh Payout</span>
                    </div>

                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                      <span className="text-[11px] text-slate-600 font-medium block">Cashback ĐÃ CHI TRẢ (PAID)</span>
                      <div className="text-base font-bold font-mono text-slate-900 mt-0.5">
                        {selectedUser.cashbackPaid.toLocaleString('vi-VN')} đ
                      </div>
                      <span className="text-[10px] text-slate-500">Đã thanh toán về STK ngân hàng</span>
                    </div>
                  </div>

                  <div className="p-3 bg-purple-50/50 border border-purple-200 rounded-lg">
                    <div className="font-semibold text-purple-900 mb-1">Hoa hồng Referral 1 Cấp (F1)</div>
                    <div className="flex items-center justify-between text-xs">
                      <span>Khả dụng rút: <strong className="font-mono text-purple-900">{selectedUser.referralAvailable.toLocaleString('vi-VN')} đ</strong></span>
                      <span>Đã chi trả: <strong className="font-mono text-slate-800">{selectedUser.referralPaid.toLocaleString('vi-VN')} đ</strong></span>
                      <span>Đang chờ: <strong className="font-mono text-amber-800">{selectedUser.referralPending.toLocaleString('vi-VN')} đ</strong></span>
                    </div>
                  </div>
                </div>
              )}

              {activeUserDetailTab === 'referrals' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Mô hình Luvio: Chỉ hỗ trợ giới thiệu trực tiếp 1 cấp (F1).</span>
                    <span className="font-semibold text-slate-800">{selectedUser.f1ReferralsCount} bạn bè</span>
                  </div>

                  <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
                    <div className="p-2.5 bg-slate-50 font-semibold text-slate-600 flex justify-between">
                      <span>Thành viên F1</span>
                      <span>Hoa hồng tạo ra</span>
                    </div>
                    {selectedUser.f1ReferralsCount === 0 ? (
                      <div className="p-4 text-center text-slate-500">Chưa có người được giới thiệu trực tiếp.</div>
                    ) : (
                      <div className="p-3 space-y-2">
                        <div className="flex justify-between items-center text-slate-800">
                          <div>
                            <span className="font-medium">Trần Thị Bích Ngọc (USR-88202)</span>
                            <span className="text-[11px] text-slate-500 block">28 đơn hợp lệ · Kênh Zalo</span>
                          </div>
                          <span className="font-mono font-bold text-purple-700">+1.400.000 đ</span>
                        </div>
                        <div className="flex justify-between items-center text-slate-800">
                          <div>
                            <span className="font-medium">Phạm Minh Quân (USR-88204)</span>
                            <span className="text-[11px] text-slate-500 block">19 đơn hợp lệ · Link trực tiếp</span>
                          </div>
                          <span className="font-mono font-bold text-purple-700">+450.000 đ</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
              <span className="text-[11px] text-slate-600">
                Ghi chú: Mọi thao tác đều được kiểm soát bởi Audit Log.
              </span>
              <div className="flex items-center gap-2">
                {selectedUser.status === 'ACTIVE' ? (
                  <button
                    onClick={() => {
                      handleOpenStatusModal(selectedUser, 'SUSPENDED');
                      setSelectedUser(null);
                    }}
                    className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Khóa tài khoản</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      handleOpenStatusModal(selectedUser, 'ACTIVE');
                      setSelectedUser(null);
                    }}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <Unlock className="w-3.5 h-3.5" />
                    <span>Mở khóa tài khoản</span>
                  </button>
                )}
                <button
                  onClick={() => setSelectedUser(null)}
                  className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mandatory Reason Modal for Status Change */}
      {actionModal.open && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-md p-5 text-xs space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span>Xác nhận thay đổi trạng thái tài khoản</span>
            </div>

            <p className="text-slate-600 leading-normal">
              Bạn đang thực hiện chuyển trạng thái người dùng{' '}
              <strong className="text-slate-900">{actionModal.user?.name}</strong> sang{' '}
              <strong className={actionModal.targetStatus === 'SUSPENDED' ? 'text-red-600' : 'text-emerald-600'}>
                {actionModal.targetStatus === 'SUSPENDED' ? 'TẠM KHÓA' : 'HOẠT ĐỘNG'}
              </strong>
              . Hành động này yêu cầu nhập lý do bắt buộc để phục vụ công tác kiểm toán (Audit Trail).
            </p>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Lý do thực hiện (*Bắt buộc):
              </label>
              <textarea
                rows={3}
                placeholder="Nhập lý do chi tiết (ví dụ: Nghi vấn farm referral, yêu cầu giải trình KYC, hoặc đã xác minh chứng từ xong)..."
                value={actionModal.reason}
                onChange={e => setActionModal(prev => ({ ...prev, reason: e.target.value }))}
                className="w-full p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:border-blue-500 outline-none text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setActionModal({ open: false, user: null, targetStatus: 'SUSPENDED', reason: '' })}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleConfirmStatusChange}
                className={`px-3 py-1.5 font-medium rounded-lg text-white transition-colors ${
                  actionModal.targetStatus === 'SUSPENDED'
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                Xác nhận lưu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
