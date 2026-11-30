import React, { useState, useEffect } from 'react';
import { X, Shield, Check, RotateCcw, AlertOctagon, TrendingUp, DollarSign, FileText, CheckCircle2 } from 'lucide-react';
import { Transaction, PayoutRequest } from '../types';

interface AdminModalProps {
  onClose: () => void;
  onRefreshAll: () => void;
}

export const AdminModal: React.FC<AdminModalProps> = ({ onClose, onRefreshAll }) => {
  const [activeTab, setActiveTab] = useState<'reconciliation' | 'payouts' | 'audit'>('reconciliation');
  const [data, setData] = useState<{
    metrics: any;
    recentTransactions: Transaction[];
    recentPayouts: PayoutRequest[];
    auditLogs: any[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const formatVND = (num: number | undefined | null) => {
    const safeNum = Number(num);
    return new Intl.NumberFormat('vi-VN').format(Number.isFinite(safeNum) ? safeNum : 0) + 'đ';
  };

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/admin/dashboard');
      if (!res.ok) return;
      const json = await res.json();
      if (json && json.metrics) {
        setData({
          metrics: json.metrics,
          recentTransactions: Array.isArray(json.recentTransactions) ? json.recentTransactions : [],
          recentPayouts: Array.isArray(json.recentPayouts) ? json.recentPayouts : [],
          auditLogs: Array.isArray(json.auditLogs) ? json.auditLogs : [],
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleUpdateTxStatus = async (txId: string, status: string, reason?: string) => {
    try {
      const res = await fetch(`/api/v1/admin/transactions/${txId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, reason: reason || 'Phê duyệt từ Admin Console' })
      });
      if (res.ok) {
        setActionMessage(`Đã cập nhật giao dịch thành trạng thái: ${status}`);
        loadAdminData();
        onRefreshAll();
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
        body: JSON.stringify({ status, reason })
      });
      if (res.ok) {
        setActionMessage(`Đã phê duyệt yêu cầu rút tiền thành: ${status}`);
        loadAdminData();
        onRefreshAll();
        setTimeout(() => setActionMessage(null), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-150 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-600 to-red-700 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Trung Tâm Quản Trị & Đối Soát Luvio</h3>
              <p className="text-xs text-rose-100">
                Admin Console – Kiểm soát nghĩa vụ phải trả, phê duyệt rút tiền & Chống gian lận
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center gap-2 px-6 pt-4 border-b border-slate-200 bg-slate-50/50 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('reconciliation')}
            className={`pb-3 px-3 relative cursor-pointer ${
              activeTab === 'reconciliation' ? 'text-rose-600 font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Hàng đợi đối soát đơn hàng ({data?.recentTransactions?.length || 0})
            {activeTab === 'reconciliation' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-rose-600" />}
          </button>
          <button
            onClick={() => setActiveTab('payouts')}
            className={`pb-3 px-3 relative cursor-pointer ${
              activeTab === 'payouts' ? 'text-rose-600 font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Phê duyệt rút tiền ({data?.metrics?.pendingPayoutsCount || 0} chờ duyệt)
            {activeTab === 'payouts' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-rose-600" />}
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`pb-3 px-3 relative cursor-pointer ${
              activeTab === 'audit' ? 'text-rose-600 font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Nhật ký Audit Log & Rủi ro
            {activeTab === 'audit' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-rose-600" />}
          </button>
        </div>

        {/* Action Message feedback */}
        {actionMessage && (
          <div className="mx-6 mt-4 p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionMessage}</span>
          </div>
        )}

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-700 flex-1">
          {/* Platform Performance Strip */}
          {data?.metrics && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
                <span className="text-slate-500 font-semibold">Tổng GMV hệ thống</span>
                <div className="text-lg font-black text-slate-900 tabular-nums mt-0.5">
                  {formatVND(data.metrics?.totalGmv ?? 0)}
                </div>
              </div>
              <div className="bg-orange-50 border border-orange-200 rounded-2xl p-3.5">
                <span className="text-orange-800 font-semibold">Nghĩa vụ hoàn tiền (B)</span>
                <div className="text-lg font-black text-orange-600 tabular-nums mt-0.5">
                  {formatVND(data.metrics?.totalCashback ?? 0)}
                </div>
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded-2xl p-3.5">
                <span className="text-purple-800 font-semibold">Hoa hồng Referral (R)</span>
                <div className="text-lg font-black text-purple-700 tabular-nums mt-0.5">
                  {formatVND(data.metrics?.totalReferralPaid ?? 0)}
                </div>
              </div>
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5">
                <span className="text-emerald-800 font-semibold">Lợi nhuận ròng nền tảng (P)</span>
                <div className="text-lg font-black text-emerald-700 tabular-nums mt-0.5">
                  {formatVND(data.metrics?.totalPlatformNet ?? 0)}
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: Reconciliation Queue */}
          {activeTab === 'reconciliation' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Danh sách đơn hàng cần đối soát & chuyển trạng thái:</span>
                <span className="font-semibold text-slate-700">Quy tắc: Không xóa bút toán, chỉ dùng bút toán đảo</span>
              </div>

              <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100 text-xs">
                {(data?.recentTransactions || []).map((tx) => (
                  <div key={tx._id} className="p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-slate-50">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{tx.merchantName}</span>
                        <span className="font-mono text-slate-500">#{tx.orderId}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          tx.status === 'CONFIRMED' ? 'bg-blue-100 text-blue-800' :
                          tx.status === 'AVAILABLE' ? 'bg-emerald-100 text-emerald-800' :
                          tx.status === 'REVERSED' ? 'bg-rose-100 text-rose-800' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {tx.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-2">
                        <span>GMV: {formatVND(tx.gmv)}</span>
                        <span>·</span>
                        <span>Cashback: <strong className="text-orange-600">{formatVND(tx.cashbackAmount)}</strong></span>
                        <span>·</span>
                        <span>Người nhận: {tx.userEmail}</span>
                      </div>
                    </div>

                    {/* Operational action buttons */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {tx.status === 'PENDING' && (
                        <button
                          onClick={() => handleUpdateTxStatus(tx._id, 'CONFIRMED')}
                          className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-[11px] transition-colors cursor-pointer"
                        >
                          Xác nhận
                        </button>
                      )}
                      {(tx.status === 'CONFIRMED' || tx.status === 'PENDING') && (
                        <button
                          onClick={() => handleUpdateTxStatus(tx._id, 'AVAILABLE')}
                          className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] transition-colors cursor-pointer"
                        >
                          Mở khả dụng ví
                        </button>
                      )}
                      {tx.status !== 'REVERSED' && (
                        <button
                          onClick={() => handleUpdateTxStatus(tx._id, 'REVERSED', 'Khách hàng đổi trả hàng tại cửa hàng đối tác')}
                          className="px-2.5 py-1.5 bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 rounded-lg font-semibold text-[11px] transition-colors border border-slate-200 cursor-pointer"
                          title="Đảo giao dịch (Hủy / Hoàn tiền)"
                        >
                          Đảo hoàn trả
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: Payout Approvals */}
          {activeTab === 'payouts' && (
            <div className="space-y-4">
              <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100 text-xs">
                {(data?.recentPayouts?.length ?? 0) === 0 ? (
                  <div className="p-8 text-center text-slate-400">Không có yêu cầu rút tiền nào cần xử lý.</div>
                ) : (
                  (data?.recentPayouts || []).map((p) => (
                    <div key={p._id} className="p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-slate-50">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-slate-900 text-sm">{formatVND(p.amount)}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            p.status === 'PAID' ? 'bg-emerald-100 text-emerald-800' :
                            p.status === 'PENDING' ? 'bg-amber-100 text-amber-800' :
                            'bg-slate-100 text-slate-800'
                          }`}>
                            {p.status}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-600 mt-1">
                          Người nhận: <strong>{p.accountName}</strong> · {p.bankName} - <span className="font-mono">{p.accountNumber}</span> ({p.userEmail})
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          Thời gian gửi: {new Date(p.requestedAt).toLocaleString('vi-VN')}
                        </div>
                      </div>

                      {p.status === 'PENDING' && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleReviewPayout(p._id, 'PAID')}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs transition-colors cursor-pointer"
                          >
                            Duyệt & Chi trả
                          </button>
                          <button
                            onClick={() => handleReviewPayout(p._id, 'REJECTED', 'Sai thông tin số tài khoản hoặc nghi vấn gian lận')}
                            className="px-3 py-1.5 bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 font-bold rounded-lg text-xs transition-colors cursor-pointer"
                          >
                            Từ chối
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: Audit Logs */}
          {activeTab === 'audit' && (
            <div className="space-y-3">
              <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100 text-xs">
                {(data?.auditLogs?.length ?? 0) === 0 ? (
                  <div className="p-8 text-center text-slate-400">Chưa có nhật ký audit log.</div>
                ) : (
                  (data?.auditLogs || []).map((log) => (
                    <div key={log._id} className="p-3">
                      <div className="flex items-center justify-between text-slate-500 text-[11px]">
                        <span className="font-mono font-bold text-slate-800">{log.action}</span>
                        <span>{new Date(log.createdAt).toLocaleString('vi-VN')}</span>
                      </div>
                      <div className="text-slate-700 mt-1">{log.details}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Người thực hiện: {log.actor} · IP: {log.ip}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
