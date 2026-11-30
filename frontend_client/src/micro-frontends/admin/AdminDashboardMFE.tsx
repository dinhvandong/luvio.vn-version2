import React, { useState, useEffect } from 'react';
import { User, Transaction, PayoutRequest } from '../../types';
import { eventBus, MFE_EVENTS } from '../shared/event-bus.ts';

interface AdminDashboardMFEProps {
  user: User | null;
  onRefreshAll: () => void;
  onNavigateHome: () => void;
  onSwitchRole: (role: 'shopper' | 'referrer' | 'merchant' | 'admin') => void;
}

export const AdminDashboardMFE: React.FC<AdminDashboardMFEProps> = ({
  user,
  onRefreshAll,
  onNavigateHome,
  onSwitchRole,
}) => {
  const [activeTab, setActiveTab] = useState<'reconciliation' | 'payouts' | 'reviews' | 'users' | 'sre' | 'audit'>('reconciliation');
  const [data, setData] = useState<{
    metrics: any;
    recentTransactions: Transaction[];
    recentPayouts: PayoutRequest[];
    auditLogs: any[];
  } | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewMetrics, setReviewMetrics] = useState<{ total: number; pending: number; approved: number; rejected: number }>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [reviewFilter, setReviewFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [reviewSearch, setReviewSearch] = useState<string>('');
  const [testAccounts, setTestAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // SRE & Microservices State
  const [sreHealth, setSreHealth] = useState<any>(null);
  const [shardingData, setShardingData] = useState<any>(null);
  const [dlqData, setDlqData] = useState<{ stats: any; data: any[] } | null>(null);
  const [sessionsData, setSessionsData] = useState<{ metrics: any; data: any[] } | null>(null);
  const [selectedDlqItem, setSelectedDlqItem] = useState<any | null>(null);
  const [isReplayingId, setIsReplayingId] = useState<string | null>(null);
  const [sreLoading, setSreLoading] = useState<boolean>(false);

  const formatVND = (num: number | undefined | null) => {
    const safeNum = Number(num);
    return new Intl.NumberFormat('vi-VN').format(Number.isFinite(safeNum) ? safeNum : 0) + '₫';
  };

  const safeFetchJson = async (url: string) => {
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const contentType = res.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) return null;
      return await res.json();
    } catch {
      return null;
    }
  };

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [dashRes, accRes, revRes] = await Promise.all([
        safeFetchJson('/api/v1/admin/dashboard'),
        safeFetchJson('/api/v1/auth/test-accounts'),
        safeFetchJson('/api/v1/reviews?all=true'),
      ]);

      if (dashRes && dashRes.metrics) {
        setData({
          metrics: dashRes.metrics,
          recentTransactions: Array.isArray(dashRes.recentTransactions) ? dashRes.recentTransactions : [],
          recentPayouts: Array.isArray(dashRes.recentPayouts) ? dashRes.recentPayouts : [],
          auditLogs: Array.isArray(dashRes.auditLogs) ? dashRes.auditLogs : [],
        });
      }
      if (Array.isArray(accRes?.data)) setTestAccounts(accRes.data);
      if (Array.isArray(revRes?.data)) setReviews(revRes.data);
      if (revRes?.metrics) setReviewMetrics(revRes.metrics);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadSreData = async () => {
    setSreLoading(true);
    try {
      const [hRes, shRes, dlqRes, sesRes] = await Promise.all([
        fetch('/api/v1/gateway/health').then((r) => r.json()).catch(() => null),
        fetch('/api/v1/gateway/sharding-metrics').then((r) => r.json()).catch(() => null),
        fetch('/api/v1/gateway/dlq').then((r) => r.json()).catch(() => null),
        fetch('/api/v1/identity/sessions?userId=all').then((r) => r.json()).catch(() => null),
      ]);

      if (hRes) setSreHealth(hRes);
      if (shRes) setShardingData(shRes);
      if (dlqRes) setDlqData(dlqRes);
      if (sesRes) setSessionsData(sesRes);
    } catch (err) {
      console.error('Error loading SRE data:', err);
    } finally {
      setSreLoading(false);
    }
  };

  const handleReplayDlq = async (dlqId: string) => {
    setIsReplayingId(dlqId);
    try {
      const res = await fetch(`/api/v1/gateway/dlq/${dlqId}/replay`, { method: 'POST' });
      const json = await res.json();
      if (res.ok) {
        setActionMessage(json.message || 'Đã re-play sự kiện tài chính thành công!');
        loadSreData();
        loadAdminData();
        onRefreshAll();
        eventBus.emit(MFE_EVENTS.DATA_REFRESH_REQUESTED);
        setTimeout(() => setActionMessage(null), 4000);
      } else {
        setActionMessage(`Replay thất bại: ${json.error || 'Lỗi server'}`);
        setTimeout(() => setActionMessage(null), 4000);
      }
    } catch (err: any) {
      setActionMessage(`Lỗi mạng khi replay: ${err.message}`);
      setTimeout(() => setActionMessage(null), 4000);
    } finally {
      setIsReplayingId(null);
    }
  };

  const handleDiscardDlq = async (dlqId: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn loại bỏ bản ghi lỗi này khỏi DLQ?')) return;
    try {
      const res = await fetch(`/api/v1/gateway/dlq/${dlqId}/discard`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Admin đã kiểm tra và loại bỏ' }),
      });
      if (res.ok) {
        setActionMessage(`Đã loại bỏ bản ghi DLQ ${dlqId}`);
        loadSreData();
        setTimeout(() => setActionMessage(null), 3000);
      }
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleSimulateDlqFailure = async () => {
    try {
      const res = await fetch('/api/v1/gateway/dlq/simulate-failure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service: 'transaction-service',
          eventType: 'PURCHASE_TRANSACTION_RECORDED',
          reason: 'Mô phỏng đứt gãy mạng: Upstream Shopee Webhook 504 Gateway Timeout (Retry 3/3)',
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setActionMessage('Đã tạo sự kiện thất bại vào DLQ thành công! Bạn có thể bấm Re-play để kiểm tra phục hồi.');
        loadSreData();
        setTimeout(() => setActionMessage(null), 4000);
      }
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleRevokeAllUserSessions = async (targetUserId: string) => {
    if (!window.confirm(`Bạn có chắc muốn thu hồi toàn bộ token đăng nhập của người dùng ${targetUserId}? Tất cả phiên trên mọi thiết bị sẽ bị hủy ngay lập tức (< 1ms).`)) return;
    try {
      const res = await fetch('/api/v1/identity/revoke-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: targetUserId }),
      });
      const json = await res.json();
      if (res.ok) {
        setActionMessage(json.message || `Đã thu hồi toàn bộ phiên của ${targetUserId}`);
        loadSreData();
        setTimeout(() => setActionMessage(null), 4000);
      }
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleReviewStatus = async (reviewId: string, status: 'approved' | 'rejected') => {
    try {
      const res = await fetch(`/api/v1/reviews/${reviewId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, reviewedBy: user?.fullName || 'Quản Trị Viên Luvio' }),
      });
      if (res.ok) {
        setActionMessage(
          status === 'approved'
            ? 'Đã duyệt cho phép bình luận hiển thị công khai trên ứng dụng!'
            : 'Đã từ chối hiển thị bình luận.'
        );
        loadAdminData();
        onRefreshAll();
        eventBus.emit(MFE_EVENTS.DATA_REFRESH_REQUESTED);
        setTimeout(() => setActionMessage(null), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa đánh giá này khỏi cơ sở dữ liệu?')) return;
    try {
      const res = await fetch(`/api/v1/reviews/${reviewId}`, { method: 'DELETE' });
      if (res.ok) {
        setActionMessage('Đã xóa nhận xét thành công.');
        loadAdminData();
        onRefreshAll();
        eventBus.emit(MFE_EVENTS.DATA_REFRESH_REQUESTED);
        setTimeout(() => setActionMessage(null), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateTxStatus = async (txId: string, status: string, reason?: string) => {
    try {
      const res = await fetch(`/api/v1/admin/transactions/${txId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, reason: reason || 'Phê duyệt từ Admin Console' }),
      });
      if (res.ok) {
        setActionMessage(`Đã cập nhật trạng thái đơn hàng thành: ${status}`);
        loadAdminData();
        onRefreshAll();
        eventBus.emit(MFE_EVENTS.DATA_REFRESH_REQUESTED);
        setTimeout(() => setActionMessage(null), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReviewPayout = async (payoutId: string, status: 'PAID' | 'REJECTED', reason?: string) => {
    try {
      const res = await fetch(`/api/v1/admin/payouts/${payoutId}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, reason: reason || 'Phê duyệt chuyển khoản ngân hàng' }),
      });
      if (res.ok) {
        setActionMessage(`Đã duyệt yêu cầu rút tiền thành: ${status}`);
        loadAdminData();
        onRefreshAll();
        eventBus.emit(MFE_EVENTS.DATA_REFRESH_REQUESTED);
        setTimeout(() => setActionMessage(null), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full animate-in fade-in duration-150">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={onNavigateHome}
            className="text-slate-500 hover:text-rose-700 font-semibold flex items-center gap-1 cursor-pointer transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Về trang chủ</span>
          </button>
          <span className="text-slate-300">/</span>
          <span className="text-rose-700 font-bold uppercase tracking-wider">Trung Tâm Quản Trị Hệ Thống Luvio</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 bg-rose-100 text-rose-800 px-3 py-1 rounded-full text-xs font-bold border border-rose-300">
            <span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse"></span>
            <span>Quản Trị Viên: {user?.fullName || 'Admin'}</span>
          </span>
        </div>
      </div>

      {/* Admin Master Header Banner */}
      <div className="bg-gradient-to-r from-rose-900 via-red-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden mb-8 border border-rose-800/40">
        <div className="absolute top-0 right-0 w-96 h-96 bg-rose-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-white/10 text-white flex items-center justify-center shadow-lg border border-white/20 shrink-0">
              <span className="material-symbols-outlined text-[34px]">admin_panel_settings</span>
            </div>
            <div>
              <div className="inline-flex items-center gap-2 bg-rose-950/80 text-rose-300 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-rose-500/30 mb-1.5">
                <span className="material-symbols-outlined text-[14px]">shield</span>
                <span>TOÀN QUYỀN ĐỐI SOÁT &amp; DUYỆT TÀI CHÍNH</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Bảng Điều Khiển Quản Trị Viên Toàn Hệ Thống
              </h1>
              <p className="text-xs sm:text-sm text-rose-100 mt-1 max-w-2xl leading-relaxed">
                Kiểm soát nghĩa vụ phải trả, phê duyệt đối soát đơn hàng affiliate, xét duyệt lệnh rút tiền và giám sát nhật ký audit log.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => {
                eventBus.emit(MFE_EVENTS.NAVIGATE_TAB, 'financial-model');
              }}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">account_tree</span>
              <span>Mô hình dòng tiền &amp; Đối soát 3 bên</span>
            </button>
            <button
              onClick={() => {
                loadAdminData();
                onRefreshAll();
              }}
              className="bg-white/10 hover:bg-white/20 text-white font-semibold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 border border-white/20 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">refresh</span>
              <span>Làm mới số liệu</span>
            </button>
          </div>
        </div>
      </div>

      {/* Action Notification */}
      {actionMessage && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs font-semibold text-emerald-800 flex items-center gap-2 animate-in fade-in">
          <span className="material-symbols-outlined text-emerald-600 text-[20px]">check_circle</span>
          <span>{actionMessage}</span>
        </div>
      )}

      {/* 4 Core Financial Metrics (Công thức chuẩn SRS Luvio: P = N + F - B - R - V) */}
      {data?.metrics && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* GMV */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-2 font-bold uppercase tracking-wider">
              <span>Tổng GMV Hệ Thống (G)</span>
              <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]">query_stats</span>
              </div>
            </div>
            <div className="text-2xl font-black text-slate-900 tabular-nums">
              {formatVND(data.metrics?.totalGmv ?? 0)}
            </div>
            <div className="text-[11px] text-slate-500 font-medium mt-1.5">
              Từ {data.metrics?.totalOrders ?? 0} đơn hàng ghi nhận
            </div>
          </div>

          {/* Cashback Obligations */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-2 font-bold uppercase tracking-wider">
              <span>Nghĩa vụ hoàn tiền (B)</span>
              <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]">savings</span>
              </div>
            </div>
            <div className="text-2xl font-black text-orange-600 tabular-nums">
              {formatVND(data.metrics?.totalCashback ?? 0)}
            </div>
            <div className="text-[11px] text-orange-700 font-bold mt-1.5 flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">lock_clock</span>
              <span>Cam kết trả cho người tiêu dùng</span>
            </div>
          </div>

          {/* Referral Commission */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-2 font-bold uppercase tracking-wider">
              <span>Hoa hồng Referral (R)</span>
              <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]">group</span>
              </div>
            </div>
            <div className="text-2xl font-black text-purple-700 tabular-nums">
              {formatVND(data.metrics?.totalReferralPaid ?? 0)}
            </div>
            <div className="text-[11px] text-purple-700 font-bold mt-1.5">
              Chi trả 10% hoa hồng trọn đời
            </div>
          </div>

          {/* Platform Net Profit */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-2 font-bold uppercase tracking-wider">
              <span>Lợi nhuận ròng sàn (P)</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]">account_balance</span>
              </div>
            </div>
            <div className="text-2xl font-black text-emerald-700 tabular-nums">
              {formatVND(data.metrics?.totalPlatformNet ?? 0)}
            </div>
            <div className="text-[11px] text-emerald-700 font-bold mt-1.5 flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">trending_up</span>
              <span>Dòng tiền ròng sau hoàn &amp; referral</span>
            </div>
          </div>
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 mb-6 bg-slate-50 p-1.5 rounded-2xl overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('reconciliation')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
            activeTab === 'reconciliation'
              ? 'bg-white text-rose-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span className="material-symbols-outlined text-[17px]">fact_check</span>
          <span>Đối soát đơn hàng ({data?.recentTransactions?.length || 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('payouts')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'payouts'
              ? 'bg-white text-rose-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span className="material-symbols-outlined text-[17px]">payments</span>
          <span>Duyệt lệnh rút tiền ({data?.metrics?.pendingPayoutsCount || 0} chờ duyệt)</span>
        </button>

        <button
          onClick={() => setActiveTab('reviews')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'reviews'
              ? 'bg-white text-rose-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span className="material-symbols-outlined text-[17px]">rate_review</span>
          <span>Kiểm duyệt Đánh giá ({reviewMetrics.pending > 0 ? `${reviewMetrics.pending} chờ duyệt` : reviews.length})</span>
          {reviewMetrics.pending > 0 && (
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse ml-0.5"></span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'users'
              ? 'bg-white text-rose-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span className="material-symbols-outlined text-[17px]">manage_accounts</span>
          <span>Tài khoản Test &amp; Phân quyền (4 vai trò)</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('sre');
            loadSreData();
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'sre'
              ? 'bg-slate-900 text-white shadow-sm ring-2 ring-rose-400'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span className="material-symbols-outlined text-[17px] text-amber-400">hub</span>
          <span>Hạ Tầng SRE &amp; Microservices</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-600 border border-emerald-400/30">
            12 Pods
          </span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'audit'
              ? 'bg-white text-rose-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span className="material-symbols-outlined text-[17px]">history_edu</span>
          <span>Nhật ký Audit Log</span>
        </button>
      </div>

      {/* TAB 1: RECONCILIATION QUEUE */}
      {activeTab === 'reconciliation' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 mb-6">
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">
                Hàng Đợi Đối Soát Giao Dịch &amp; Xác Nhận Hoàn Tiền
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Quy tắc bất biến: Không xóa vật lý dữ liệu tài chính, sử dụng bút toán đảo tự động.
              </p>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              Tổng số giao dịch: {data?.recentTransactions?.length || 0}
            </span>
          </div>

          <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100 text-xs">
            {(data?.recentTransactions || []).map((tx) => (
              <div key={tx._id} className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="font-extrabold text-slate-900 text-sm">{tx.merchantName}</span>
                    <span className="font-mono text-slate-500">#{tx.orderId}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        tx.status === 'CONFIRMED'
                          ? 'bg-blue-100 text-blue-800'
                          : tx.status === 'AVAILABLE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : tx.status === 'REVERSED' || tx.status === 'REJECTED'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {tx.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-slate-500 text-[11px]">
                    <span>Khách hàng: <strong>{tx.userEmail}</strong></span>
                    <span>·</span>
                    <span>GMV: <strong className="text-slate-800">{formatVND(tx.gmv)}</strong></span>
                    <span>·</span>
                    <span>Hoàn tiền: <strong className="text-orange-600">{formatVND(tx.cashbackAmount)}</strong></span>
                    <span>·</span>
                    <span>Lợi nhuận sàn: <strong className="text-emerald-700">{formatVND(tx.platformNet)}</strong></span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {tx.status === 'PENDING' && (
                    <>
                      <button
                        onClick={() => handleUpdateTxStatus(tx._id, 'CONFIRMED')}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs cursor-pointer transition-colors"
                      >
                        Duyệt đơn
                      </button>
                      <button
                        onClick={() => handleUpdateTxStatus(tx._id, 'AVAILABLE')}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs cursor-pointer transition-colors"
                      >
                        Khả dụng ví
                      </button>
                      <button
                        onClick={() => handleUpdateTxStatus(tx._id, 'REJECTED', 'Đơn bị hủy trên sàn')}
                        className="px-3 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-700 rounded-lg font-bold text-xs cursor-pointer transition-colors"
                      >
                        Từ chối
                      </button>
                    </>
                  )}

                  {tx.status === 'CONFIRMED' && (
                    <>
                      <button
                        onClick={() => handleUpdateTxStatus(tx._id, 'AVAILABLE')}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs cursor-pointer transition-colors"
                      >
                        Cộng ví khả dụng
                      </button>
                      <button
                        onClick={() => handleUpdateTxStatus(tx._id, 'REVERSED', 'Khách trả hàng (Bút toán đảo)')}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-xs cursor-pointer transition-colors"
                      >
                        Đảo hoàn tiền (Reversed)
                      </button>
                    </>
                  )}

                  {tx.status === 'AVAILABLE' && (
                    <button
                      onClick={() => handleUpdateTxStatus(tx._id, 'REVERSED', 'Khiếu nại gian lận hậu kỳ')}
                      className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg font-bold text-xs cursor-pointer transition-colors"
                    >
                      Bút toán đảo trừ ví
                    </button>
                  )}

                  {(tx.status === 'REVERSED' || tx.status === 'REJECTED') && (
                    <span className="text-[11px] text-slate-400 italic">Đã chốt sổ đối soát</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: PAYOUT APPROVAL QUEUE */}
      {activeTab === 'payouts' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 mb-6">
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">
                Hàng Đợi Phê Duyệt Rút Tiền Về Ngân Hàng
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Kiểm tra đối chiếu số dư khả dụng và tài khoản thụ hưởng trước khi chuyển tiền.
              </p>
            </div>
            <span className="text-xs font-bold text-rose-700 bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
              {(data?.recentPayouts || []).filter((p) => p.status === 'PENDING').length} lệnh đang chờ duyệt
            </span>
          </div>

          <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100 text-xs">
            {(data?.recentPayouts || []).map((payout) => (
              <div key={payout._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="font-extrabold text-slate-900 text-base tabular-nums">
                      {formatVND(payout.amount)}
                    </span>
                    <span className="text-xs text-slate-500">qua {payout.bankName}</span>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        payout.status === 'PAID'
                          ? 'bg-emerald-100 text-emerald-800'
                          : payout.status === 'REJECTED'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {payout.status === 'PAID' ? 'ĐÃ CHUYỂN KHOẢN' : payout.status === 'REJECTED' ? 'TỪ CHỐI' : 'CHỜ DUYỆT'}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-600">
                    Người nhận: <strong>{payout.accountName}</strong> — STK: <strong>{payout.accountNumber}</strong> ({payout.bankName})
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {payout.status === 'PENDING' ? (
                    <>
                      <button
                        onClick={() => handleReviewPayout(payout._id, 'PAID')}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs cursor-pointer shadow-sm transition-colors"
                      >
                        Phê duyệt &amp; Chuyển tiền
                      </button>
                      <button
                        onClick={() => handleReviewPayout(payout._id, 'REJECTED', 'Sai số tài khoản ngân hàng')}
                        className="px-3 py-2 bg-rose-100 hover:bg-rose-200 text-rose-700 rounded-xl font-bold text-xs cursor-pointer transition-colors"
                      >
                        Từ chối
                      </button>
                    </>
                  ) : (
                    <span className="text-xs text-slate-400">
                      {payout.processedAt ? `Xử lý lúc ${new Date(payout.processedAt).toLocaleTimeString('vi-VN')}` : 'Đã đóng lệnh'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: REVIEWS MODERATION (QUYỀN KIỂM DUYỆT ĐỘC QUYỀN ADMIN) */}
      {activeTab === 'reviews' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm mb-8">
          {/* Header */}
          <div className="pb-4 border-b border-slate-100 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-900 border border-amber-200 px-2.5 py-0.5 rounded-full text-[11px] font-bold mb-1.5">
                <span className="material-symbols-outlined text-[14px] text-amber-700">lock</span>
                <span>QUYỀN KIỂM DUYỆT ĐỘC QUYỀN CỦA QUẢN TRỊ VIÊN (ADMIN)</span>
              </div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">
                Kiểm Duyệt Đánh Giá &amp; Bình Luận Sản Phẩm
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Chỉ Admin mới có quyền đọc các bình luận chờ duyệt và bấm duyệt cho phép bình luận nào được hiển thị công khai.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-200 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-600 animate-pulse"></span>
                <span>{reviewMetrics.pending} đánh giá chờ duyệt</span>
              </span>
            </div>
          </div>

          {/* KPI Overview Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 text-xs">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
              <span className="text-slate-500 font-semibold block">Tổng đánh giá</span>
              <div className="text-xl font-black text-slate-900 mt-0.5">{reviewMetrics.total}</div>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5">
              <span className="text-amber-800 font-semibold block flex items-center gap-1">
                <span>Chờ duyệt</span>
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
              </span>
              <div className="text-xl font-black text-amber-700 mt-0.5">{reviewMetrics.pending}</div>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5">
              <span className="text-emerald-800 font-semibold block">Đã duyệt công khai</span>
              <div className="text-xl font-black text-emerald-700 mt-0.5">{reviewMetrics.approved}</div>
            </div>
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3.5">
              <span className="text-rose-800 font-semibold block">Đã từ chối</span>
              <div className="text-xl font-black text-rose-700 mt-0.5">{reviewMetrics.rejected}</div>
            </div>
          </div>

          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setReviewFilter('all')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  reviewFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tất cả ({reviews.length})
              </button>
              <button
                type="button"
                onClick={() => setReviewFilter('pending')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  reviewFilter === 'pending'
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'text-amber-700 hover:text-amber-900'
                }`}
              >
                <span>Chờ duyệt</span>
                <span className="px-1.5 py-0.2 rounded-full bg-amber-200 text-amber-900 text-[10px]">
                  {reviewMetrics.pending}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setReviewFilter('approved')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  reviewFilter === 'approved'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-emerald-700 hover:text-emerald-900'
                }`}
              >
                Đã duyệt ({reviewMetrics.approved})
              </button>
              <button
                type="button"
                onClick={() => setReviewFilter('rejected')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  reviewFilter === 'rejected'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-rose-700 hover:text-rose-900'
                }`}
              >
                Đã từ chối ({reviewMetrics.rejected})
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <span className="material-symbols-outlined text-[18px] text-slate-400 absolute left-3 top-1/2 -translate-y-1/2">
                search
              </span>
              <input
                type="text"
                value={reviewSearch}
                onChange={(e) => setReviewSearch(e.target.value)}
                placeholder="Tìm sản phẩm, người dùng..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-rose-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Reviews List */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100 text-xs">
            {reviews
              .filter((r) => {
                if (reviewFilter !== 'all' && r.status !== reviewFilter) return false;
                if (reviewSearch.trim()) {
                  const q = reviewSearch.toLowerCase();
                  const matchProduct = r.productName?.toLowerCase().includes(q);
                  const matchUser = r.userName?.toLowerCase().includes(q) || r.userEmail?.toLowerCase().includes(q);
                  const matchComment = r.comment?.toLowerCase().includes(q);
                  if (!matchProduct && !matchUser && !matchComment) return false;
                }
                return true;
              })
              .map((r) => (
                <div key={r._id} className="p-4 flex flex-col lg:flex-row lg:items-start justify-between gap-4 hover:bg-slate-50/80 transition-colors">
                  <div className="space-y-2 flex-1">
                    {/* Top Row: User & Product Info */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-slate-900 text-sm">{r.userName}</span>
                      <span className="text-slate-400">({r.userEmail})</span>
                      <span className="text-slate-300">•</span>
                      <span className="font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                        {r.productName}
                      </span>
                      {r.merchantName && (
                        <span className="text-slate-500 text-[11px]">tại {r.merchantName}</span>
                      )}
                      <span
                        className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ml-auto ${
                          r.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : r.status === 'rejected'
                            ? 'bg-rose-100 text-rose-800 border border-rose-200'
                            : 'bg-amber-100 text-amber-800 border border-amber-300 animate-pulse'
                        }`}
                      >
                        {r.status === 'approved'
                          ? '✓ ĐÃ DUYỆT CÔNG KHAI'
                          : r.status === 'rejected'
                          ? '✗ TỪ CHỐI HIỂN THỊ'
                          : '⏳ CHỜ ADMIN DUYỆT'}
                      </span>
                    </div>

                    {/* Rating & Date */}
                    <div className="flex items-center gap-2 text-xs">
                      <div className="flex items-center text-amber-500 font-bold">
                        {Array.from({ length: r.rating }).map((_, idx) => (
                          <span key={idx} className="material-symbols-outlined text-[15px]">
                            star
                          </span>
                        ))}
                        <span className="ml-1 text-slate-700">({r.rating}/5 sao)</span>
                      </div>
                      <span className="text-slate-300">•</span>
                      <span className="text-slate-400 text-[11px]">
                        Gửi lúc {new Date(r.createdAt).toLocaleString('vi-VN')}
                      </span>
                      {r.orderId && (
                        <>
                          <span className="text-slate-300">•</span>
                          <span className="font-mono text-slate-400 text-[11px]">#{r.orderId}</span>
                        </>
                      )}
                    </div>

                    {/* Tags */}
                    {r.tags && r.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {r.tags.map((t: string, idx: number) => (
                          <span key={idx} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.2 rounded-md font-semibold">
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Comment Content */}
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 text-slate-800 text-xs leading-relaxed">
                      "{r.comment}"
                    </div>

                    {/* Admin notes if present */}
                    {r.adminNote && (
                      <div className="text-[11px] text-rose-700 bg-rose-50 p-2 rounded-lg border border-rose-200">
                        <strong>Ghi chú Admin:</strong> {r.adminNote}
                      </div>
                    )}
                  </div>

                  {/* Operational Action Buttons */}
                  <div className="flex flex-wrap lg:flex-col items-end gap-1.5 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    {r.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleReviewStatus(r._id, 'approved')}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs cursor-pointer shadow-xs transition-colors flex items-center gap-1"
                        >
                          <span className="material-symbols-outlined text-[16px]">check_circle</span>
                          <span>Duyệt hiển thị</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReviewStatus(r._id, 'rejected')}
                          className="px-3 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-700 rounded-xl font-bold text-xs cursor-pointer transition-colors flex items-center gap-1"
                        >
                          <span className="material-symbols-outlined text-[16px]">cancel</span>
                          <span>Từ chối</span>
                        </button>
                      </>
                    )}

                    {r.status === 'approved' && (
                      <button
                        type="button"
                        onClick={() => handleReviewStatus(r._id, 'rejected')}
                        className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-xl font-bold text-xs cursor-pointer transition-colors flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[16px]">visibility_off</span>
                        <span>Ẩn / Thu hồi</span>
                      </button>
                    )}

                    {r.status === 'rejected' && (
                      <button
                        type="button"
                        onClick={() => handleReviewStatus(r._id, 'approved')}
                        className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl font-bold text-xs cursor-pointer transition-colors flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                        <span>Duyệt lại</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDeleteReview(r._id)}
                      className="px-2.5 py-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                      title="Xóa vĩnh viễn"
                    >
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                  </div>
                </div>
              ))}

            {reviews.length === 0 && (
              <div className="p-8 text-center text-slate-400 text-xs">
                Chưa có đánh giá nào trong hệ thống.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: TEST ACCOUNTS & ROLES (4 VAI TRÒ CHUẨN) */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm mb-8">
          <div className="pb-4 border-b border-slate-100 mb-6">
            <h2 className="text-lg font-black text-slate-900 tracking-tight">
              Danh Sách Tài Khoản Thử Nghiệm Chuẩn Hệ Thống (Test Accounts)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Tài khoản mẫu được tích hợp sẵn với đầy đủ dữ liệu giả lập cho từng vai trò trong tài liệu SRS Luvio.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {testAccounts.map((acc) => (
              <div
                key={acc._id}
                className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                  acc.role === user?.role
                    ? 'border-rose-400 bg-rose-50/40 ring-2 ring-rose-200'
                    : 'border-slate-200 bg-slate-50/50 hover:bg-white hover:shadow-md'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                      acc.role === 'admin' ? 'bg-rose-100 text-rose-700' :
                      acc.role === 'merchant' ? 'bg-emerald-100 text-emerald-800' :
                      acc.role === 'referrer' ? 'bg-purple-100 text-purple-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {acc.roleTag}
                    </span>
                    {acc.role === user?.role && (
                      <span className="text-xs font-bold text-rose-600 flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                        Đang chọn
                      </span>
                    )}
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-base">{acc.fullName}</h3>
                  <div className="text-xs text-slate-500 font-mono mt-0.5">Email: {acc.email}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Mật khẩu mẫu: <strong>{acc.passwordHint}</strong></div>
                  <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">{acc.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 font-mono">ID: {acc._id}</span>
                  <button
                    onClick={() => {
                      onSwitchRole(acc.role);
                      onRefreshAll();
                      setActionMessage(`Đã chuyển sang vai trò: ${acc.fullName}`);
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      acc.role === user?.role
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'bg-white hover:bg-slate-200 text-slate-800 border border-slate-300'
                    }`}
                  >
                    {acc.role === user?.role ? 'Tài khoản hiện tại' : 'Chuyển sang tài khoản này'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: AUDIT LOGS */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm mb-8">
          <div className="pb-4 border-b border-slate-100 mb-6">
            <h2 className="text-lg font-black text-slate-900 tracking-tight">
              Nhật Ký Kiểm Toán Hệ Thống &amp; Cảnh Báo Rủi Ro (Audit Logs)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Ghi nhận toàn bộ thao tác đối soát, duyệt tiền, và thay đổi trạng thái giao dịch theo chuẩn kế toán.
            </p>
          </div>

          <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100 text-xs">
            {data?.auditLogs && data.auditLogs.length > 0 ? (
              data.auditLogs.map((log: any) => (
                <div key={log._id} className="p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[18px]">verified</span>
                    </div>
                    <div>
                      <div className="font-bold text-slate-800">{log.action || log.message || 'Thao tác tài chính'}</div>
                      <div className="text-[11px] text-slate-400">
                        Actor: {log.actor || 'admin@luvio.vn'} · Mục tiêu: {log.targetId || 'tx_reconciliation'}
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {new Date(log.createdAt || Date.now()).toLocaleTimeString('vi-VN')}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-slate-400 text-xs">
                Chưa có nhật ký kiểm toán mới.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: SRE & ENTERPRISE DEVOPS ARCHITECTURE */}
      {activeTab === 'sre' && (
        <div className="space-y-8 animate-in fade-in duration-150">
          {/* Top Banner SRE */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-rose-600/20 text-rose-400 border border-rose-500/30 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[32px]">hub</span>
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 mb-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                    <span>CHUẨN MỰC HẠ TẦNG ENTERPRISE (SHOPEE &amp; AMAZON PAY HARDENED)</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                    Trung Tâm Vận Hành SRE, 12 Microservices &amp; An Toàn Tài Chính
                  </h2>
                  <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                    Giám sát phân đoạn sổ cái PostgreSQL (16 Stripes), cơ chế bù trừ Dead Letter Queue (DLQ), thu hồi token JWT tức thì (&lt; 1ms) và đồ thị chống gian lận.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  onClick={handleSimulateDlqFailure}
                  className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Mô phỏng sự cố mạng để kiểm tra Dead Letter Queue"
                >
                  <span className="material-symbols-outlined text-[16px]">bug_report</span>
                  <span>Mô phỏng lỗi vào DLQ</span>
                </button>
                <button
                  onClick={loadSreData}
                  disabled={sreLoading}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-colors cursor-pointer disabled:opacity-50"
                >
                  <span className={`material-symbols-outlined text-[16px] ${sreLoading ? 'animate-spin' : ''}`}>
                    refresh
                  </span>
                  <span>{sreLoading ? 'Đang kiểm tra...' : 'Quét sức khỏe cụm'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* SRE Key Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">
                <span>Microservices Cluster</span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>
              <div className="text-2xl font-black text-slate-900">
                12 / 12 Online
              </div>
              <div className="text-[11px] text-emerald-700 font-semibold mt-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">check_circle</span>
                <span>W3C Distributed Tracing Active</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">
                <span>Postgres Sharding</span>
                <span className="px-1.5 py-0.2 bg-blue-100 text-blue-700 text-[10px] font-extrabold rounded">16 Stripes</span>
              </div>
              <div className="text-2xl font-black text-blue-700">
                -93.75%
              </div>
              <div className="text-[11px] text-slate-500 font-semibold mt-1">
                Triệt tiêu nghẽn khóa dòng (Row Locks)
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">
                <span>Dead Letter Queue (DLQ)</span>
                <span className={`px-1.5 py-0.2 text-[10px] font-extrabold rounded ${
                  (dlqData?.stats?.unresolved || 0) > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                }`}>
                  {dlqData?.stats?.unresolved || 0} Chờ xử lý
                </span>
              </div>
              <div className="text-2xl font-black text-amber-600">
                {dlqData?.stats?.total || 0} Bản ghi
              </div>
              <div className="text-[11px] text-slate-500 font-semibold mt-1">
                Đã re-play thành công: {dlqData?.stats?.replayed || 0}
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">
                <span>Token Revocation</span>
                <span className="px-1.5 py-0.2 bg-purple-100 text-purple-700 text-[10px] font-extrabold rounded">&lt; 1ms</span>
              </div>
              <div className="text-2xl font-black text-purple-700">
                {sessionsData?.data?.length || 0} Phiên hoạt động
              </div>
              <div className="text-[11px] text-slate-500 font-semibold mt-1">
                Blacklist JTI: {sessionsData?.metrics?.revokedTokensCount || 0} tokens
              </div>
            </div>
          </div>

          {/* Section 1: 12 Microservices Live Health Grid */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 mb-6">
              <div>
                <h3 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <span className="material-symbols-outlined text-blue-600 text-[20px]">dns</span>
                  <span>Danh Mục 12 Dịch Vụ Microservices Độc Lập</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Kiến trúc SRP &amp; SOLID: Từng service chạy port riêng biệt (4001 - 4011), giao tiếp qua Gateway và Outbox Event Broker.
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200">
                ● Cụm Gateway: Port 3000 (Active)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {[
                { name: 'API Gateway Ingress', port: 3000, route: '/api/v1/gateway', desc: 'Rate limiting 600 req/min, W3C Tracing, Token Blacklist filter', status: 'ONLINE', icon: 'shield_person' },
                { name: 'Identity Service', port: 4001, route: '/api/v1/identity', desc: 'Xác thực JWT, JTI revocation, quản lý phiên đăng nhập', status: 'ONLINE', icon: 'badge' },
                { name: 'User Service', port: 4002, route: '/api/v1/users', desc: 'Hồ sơ người dùng, KYC, xác thực STK ngân hàng nhận tiền', status: 'ONLINE', icon: 'person' },
                { name: 'Merchant Service', port: 4003, route: '/api/v1/merchants', desc: 'Catalog cửa hàng, thương hiệu, hợp đồng chiết khấu đối tác', status: 'ONLINE', icon: 'storefront' },
                { name: 'Transaction Service', port: 4004, route: '/api/v1/transactions', desc: 'Ghi nhận click, đơn hàng, outbox push events nguyên tử', status: 'ONLINE', icon: 'receipt_long' },
                { name: 'Cashback Engine', port: 4005, route: '/api/v1/cashback-engine', desc: 'Chiến lược Standard & Subsidized Campaign, tính toán cashback', status: 'ONLINE', icon: 'percent' },
                { name: 'Wallet Service', port: 4006, route: '/api/v1/wallets', desc: 'Tổng hợp số dư ví, đóng băng ví khẩn cấp khi nghi vấn fraud', status: 'ONLINE', icon: 'account_balance_wallet' },
                { name: 'Ledger Service (PostgreSQL)', port: 4007, route: '/api/v1/ledger', desc: 'Sổ cái bút toán kép bất biến, 16-stripe sharded accounts', status: 'ONLINE', icon: 'menu_book' },
                { name: 'Withdrawal Service', port: 4008, route: '/api/v1/withdrawals', desc: 'Rút tiền ngân hàng VietQR/Napas, Saga payout coordinator', status: 'ONLINE', icon: 'payments' },
                { name: 'Fraud Detection Service', port: 4009, route: '/api/v1/fraud', desc: 'Sliding window velocity, Identity graph, chống cheat referral', status: 'ONLINE', icon: 'security' },
                { name: 'Settlement Service', port: 4010, route: '/api/v1/settlements', desc: 'Đối soát 3 bên (Sàn - Merchant - Ngân hàng), batch settlement', status: 'ONLINE', icon: 'compare_arrows' },
                { name: 'Notification Service', port: 4011, route: '/api/v1/notifications', desc: 'Thông báo biến động hoàn tiền, cảnh báo rủi ro, email OTP', status: 'ONLINE', icon: 'notifications_active' },
              ].map((svc) => (
                <div key={svc.name} className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-blue-300 hover:shadow-xs transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                          <span className="material-symbols-outlined text-[16px]">{svc.icon}</span>
                        </div>
                        <span className="font-extrabold text-slate-900 text-xs">{svc.name}</span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
                        <span>{svc.status}</span>
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed mb-2.5">{svc.desc}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>Port: <strong className="text-slate-700">{svc.port}</strong></span>
                    <span className="text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">{svc.route}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: PostgreSQL 16-Stripe Account Sharding Monitor */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-100 text-blue-800 border border-blue-200 mb-1">
                  <span className="material-symbols-outlined text-[13px]">view_column</span>
                  <span>POSTGRESQL FINANCIAL SOURCE OF TRUTH (ACID)</span>
                </div>
                <h3 className="text-base font-black text-slate-900 tracking-tight">
                  Phân Đoạn Sổ Cái Bút Toán Kép (16-Stripe Account Sharding)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Giải pháp khắc phục lỗ hổng 3.1: Phân tán ghi đồng thời bằng hàm băm <code className="text-blue-700 font-mono">hash(shardKey) % 16</code>, giảm 93.75% rủi ro nghẽn khóa dòng trong các đợt Flash Sale.
                </p>
              </div>

              <span className="text-xs font-bold px-3 py-1 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-200">
                Hệ số giảm tranh chấp: 93.75%
              </span>
            </div>

            {shardingData?.accounts && shardingData.accounts.length > 0 ? (
              <div className="space-y-6">
                {shardingData.accounts.map((acc: any) => (
                  <div key={acc.baseAccount} className="border border-slate-200 rounded-2xl p-4 sm:p-5 bg-slate-50/50">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-black bg-slate-900 text-white px-2 py-0.5 rounded">
                            Tài khoản gốc #{acc.baseAccount}
                          </span>
                          <span className="font-bold text-slate-900 text-xs sm:text-sm">{acc.name}</span>
                        </div>
                      </div>
                      <div className="text-xs sm:text-sm font-black text-slate-900">
                        Tổng số dư tích lũy: <span className="text-blue-700">{formatVND(acc.totalBalance || 0)}</span>
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-500 mb-2 font-medium">
                      Phân bổ trên 16 Sub-accounts Sharded:
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                      {acc.stripes?.map((str: any) => (
                        <div
                          key={str.accountNumber}
                          className="p-2 rounded-xl bg-white border border-slate-200 text-center hover:border-blue-400 hover:shadow-xs transition-all"
                        >
                          <div className="font-mono text-[10px] text-slate-400 font-bold">
                            {str.accountNumber.split('_')[1] ? `_${str.accountNumber.split('_')[1]}` : str.accountNumber}
                          </div>
                          <div className="text-[11px] font-black text-slate-800 truncate mt-0.5">
                            {formatVND(str.balance)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-slate-400 text-xs">
                Đang tải dữ liệu phân đoạn PostgreSQL...
              </div>
            )}
          </div>

          {/* Section 3: Dead Letter Queue (DLQ) Management Console */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-900 border border-amber-200 mb-1">
                  <span className="material-symbols-outlined text-[13px]">published_with_changes</span>
                  <span>CHỐNG MẤT MÁT DỮ LIỆU TÀI CHÍNH &amp; AUDIT TRAIL</span>
                </div>
                <h3 className="text-base font-black text-slate-900 tracking-tight">
                  Trung Tâm Xử Lý Dead Letter Queue (DLQ &amp; Manual Replay)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Giải pháp khắc phục lỗ hổng 3.3: Sự kiện giao dịch lỗi sau 3 lần retry được đưa vào DLQ kèm snapshot đầy đủ và có thể Re-play tức thì.
                </p>
              </div>

              <button
                onClick={handleSimulateDlqFailure}
                className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]">add_circle</span>
                <span>Tạo lỗi giả lập vào DLQ</span>
              </button>
            </div>

            {dlqData?.data && dlqData.data.length > 0 ? (
              <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100 text-xs">
                {dlqData.data.map((item: any) => (
                  <div key={item._id} className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          item.status === 'UNRESOLVED'
                            ? 'bg-rose-100 text-rose-800 border border-rose-300'
                            : item.status === 'REPLAYED'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-slate-100 text-slate-700 border border-slate-300'
                        }`}>
                          {item.status === 'UNRESOLVED' ? 'Chưa giải quyết' : item.status === 'REPLAYED' ? 'Đã Re-play' : 'Đã loại bỏ'}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-slate-900">
                          ID: {item.eventId || item._id}
                        </span>
                        <span className="text-[11px] text-slate-400">· {item.service}</span>
                      </div>

                      <div className="text-slate-800 font-semibold text-xs">
                        Loại sự kiện: <span className="font-mono text-blue-700">{item.eventType}</span>
                      </div>

                      <div className="text-rose-700 text-xs font-medium">
                        Lý do lỗi: {item.failureReason}
                      </div>

                      <div className="text-[11px] text-slate-400 font-mono">
                        Trace ID: {item.traceId || 'N/A'} · Lần thử: {item.retryCount}/3 · Thời điểm: {new Date(item.failedAt).toLocaleString('vi-VN')}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setSelectedDlqItem(item)}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
                      >
                        Chi tiết Payload
                      </button>

                      {item.status === 'UNRESOLVED' && (
                        <>
                          <button
                            onClick={() => handleReplayDlq(item._id)}
                            disabled={isReplayingId === item._id}
                            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            <span className="material-symbols-outlined text-[15px]">replay</span>
                            <span>{isReplayingId === item._id ? 'Đang Re-play...' : 'Re-play sự kiện'}</span>
                          </button>

                          <button
                            onClick={() => handleDiscardDlq(item._id)}
                            className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition-colors cursor-pointer border border-rose-200"
                            title="Loại bỏ bản ghi"
                          >
                            Loại bỏ
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-slate-400 text-xs border border-dashed border-slate-200 rounded-2xl">
                Không có sự kiện lỗi nào trong Dead Letter Queue. Bấm "Tạo lỗi giả lập" ở góc trên để thử nghiệm quy trình khôi phục.
              </div>
            )}
          </div>

          {/* Section 4: Real-time Session & Token Revocation Layer */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-100 text-purple-900 border border-purple-200 mb-1">
                  <span className="material-symbols-outlined text-[13px]">lock_reset</span>
                  <span>REDIS &amp; MEMORY HYBRID TOKEN BLACKLIST (&lt; 1MS)</span>
                </div>
                <h3 className="text-base font-black text-slate-900 tracking-tight">
                  Quản Lý Phiên Đăng Nhập &amp; Thu Hồi Token Tức Thì (Token Revocation)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Giải pháp khắc phục lỗ hổng 3.4: Khi tài khoản bị phát hiện gian lận hoặc người dùng đổi mật khẩu, toàn bộ token JWT (với mã JTI) bị vô hiệu hóa ngay tại Gateway.
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="px-3 py-1 bg-purple-50 text-purple-700 font-bold rounded-xl border border-purple-200">
                  Tokens trong Blacklist: {sessionsData?.metrics?.revokedTokensCount || 0}
                </span>
              </div>
            </div>

            {sessionsData?.data && sessionsData.data.length > 0 ? (
              <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100 text-xs">
                {sessionsData.data.map((ses: any) => (
                  <div key={ses.sessionId} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-900">{ses.sessionId}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-100 text-blue-800">
                          User ID: {ses.userId}
                        </span>
                      </div>
                      <div className="text-xs text-slate-700 mt-1">
                        Thiết bị: <strong>{ses.deviceId || 'Web Client'}</strong> · IP: {ses.ipAddress || '127.0.0.1'}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Tạo lúc: {new Date(ses.createdAt).toLocaleString('vi-VN')} · Hết hạn: {new Date(ses.expiresAt).toLocaleString('vi-VN')}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleRevokeAllUserSessions(ses.userId)}
                        className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs border border-rose-200 transition-colors cursor-pointer flex items-center gap-1"
                        title="Vô hiệu hóa toàn bộ phiên của tài khoản này"
                      >
                        <span className="material-symbols-outlined text-[15px]">power_settings_new</span>
                        <span>Thu hồi tất cả phiên</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-slate-400 text-xs">
                Chưa có danh sách phiên hoạt động.
              </div>
            )}
          </div>

          {/* Section 5: Kubernetes Manifests & Container Hardening Matrix */}
          <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 sm:p-8 text-white shadow-xl">
            <div className="pb-4 border-b border-slate-800 mb-6">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500/20 text-rose-300 border border-rose-500/30 mb-1">
                <span className="material-symbols-outlined text-[13px]">layers</span>
                <span>KUBERNETES EKS / GKE &amp; DOCKER HARDENING</span>
              </div>
              <h3 className="text-base font-black text-white tracking-tight">
                Giới Hạn Tài Nguyên Container &amp; Tự Động Co Giãn (Resource Quota &amp; HPA)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Giải pháp khắc phục lỗ hổng 3.6: Thiết lập ngưỡng cứng memory/CPU limit chống OOM Killer làm sập database, kèm cấu hình HPA tự động scale từ 3 đến 20 Pods khi QPS tăng vọt.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700 space-y-2">
                <div className="font-extrabold text-blue-400 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">cloud_queue</span>
                  <span>Kubernetes Production Cluster</span>
                </div>
                <div className="text-slate-300 space-y-1 text-[11px]">
                  <div>• Namespace: <span className="font-mono text-white">luvio-prod</span></div>
                  <div>• Horizontal Pod Autoscaler (HPA): <span className="text-emerald-400 font-bold">3 - 20 Pods</span></div>
                  <div>• Target CPU Utilization: <span className="text-amber-400 font-bold">70%</span></div>
                  <div>• Target Memory Utilization: <span className="text-amber-400 font-bold">80%</span></div>
                </div>
              </div>

              <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700 space-y-2">
                <div className="font-extrabold text-emerald-400 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">memory</span>
                  <span>Container Resource Limits</span>
                </div>
                <div className="text-slate-300 space-y-1 text-[11px]">
                  <div>• Gateway Pod: <span className="font-mono text-white">CPU 2.0 / RAM 1024Mi</span></div>
                  <div>• Transaction Pod: <span className="font-mono text-white">CPU 1.5 / RAM 512Mi</span></div>
                  <div>• Cashback Engine: <span className="font-mono text-white">CPU 1.5 / RAM 512Mi</span></div>
                  <div>• Ledger Service: <span className="font-mono text-white">CPU 2.0 / RAM 1024Mi</span></div>
                </div>
              </div>

              <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700 space-y-2">
                <div className="font-extrabold text-purple-400 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">database</span>
                  <span>Polyglot Persistence Topology</span>
                </div>
                <div className="text-slate-300 space-y-1 text-[11px]">
                  <div>• PostgreSQL 16 ACID: <span className="text-blue-300">Port 5432 (Financial Ledger)</span></div>
                  <div>• MongoDB 7 Replicated: <span className="text-emerald-300">Port 27017 (Business Store)</span></div>
                  <div>• Redis 7 In-Memory: <span className="text-rose-300">Port 6379 (Token Blacklist &amp; Cache)</span></div>
                  <div>• RabbitMQ Broker: <span className="text-orange-300">Port 5672 (Event Mesh)</span></div>
                </div>
              </div>
            </div>
          </div>

          {/* DLQ Detail Modal */}
          {selectedDlqItem && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
              <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
                      <span className="material-symbols-outlined text-[18px]">bug_report</span>
                    </div>
                    <div>
                      <h4 className="font-black text-slate-900 text-base">Chi Tiết Bản Ghi Dead Letter Queue</h4>
                      <p className="text-[11px] text-slate-400 font-mono">ID: {selectedDlqItem.eventId || selectedDlqItem._id}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedDlqItem(null)}
                    className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <span className="font-bold text-slate-500">Lý do thất bại:</span>
                    <div className="mt-1 p-3 rounded-xl bg-rose-50 text-rose-800 font-medium border border-rose-200">
                      {selectedDlqItem.failureReason}
                    </div>
                  </div>

                  <div>
                    <span className="font-bold text-slate-500">Stack Trace ghi nhận:</span>
                    <pre className="mt-1 p-3 rounded-xl bg-slate-900 text-slate-200 font-mono text-[11px] overflow-x-auto">
                      {selectedDlqItem.stackTrace || 'Không có stack trace chi tiết'}
                    </pre>
                  </div>

                  <div>
                    <span className="font-bold text-slate-500">Payload sự kiện (JSON Snapshot):</span>
                    <pre className="mt-1 p-3 rounded-xl bg-slate-900 text-emerald-400 font-mono text-[11px] overflow-x-auto max-h-48">
                      {JSON.stringify(selectedDlqItem.payload, null, 2)}
                    </pre>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    onClick={() => setSelectedDlqItem(null)}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
                  >
                    Đóng
                  </button>
                  {selectedDlqItem.status === 'UNRESOLVED' && (
                    <button
                      onClick={() => {
                        const id = selectedDlqItem._id;
                        setSelectedDlqItem(null);
                        handleReplayDlq(id);
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer shadow-sm flex items-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-[16px]">replay</span>
                      <span>Re-play sự kiện ngay</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
