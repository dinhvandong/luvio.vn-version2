import React, { useState } from 'react';
import { X, Wallet, ArrowDownRight, Clock, CheckCircle2, AlertTriangle, Building, CreditCard, RefreshCw } from 'lucide-react';
import { User, UserBalances, Transaction, LedgerEntry, PayoutRequest } from '../types';
import { handleLogoError } from '../utils/imageUtils';

interface WalletModalProps {
  user: User | null;
  balances: UserBalances | null;
  transactions: Transaction[];
  ledgerEntries: LedgerEntry[];
  payouts: PayoutRequest[];
  onClose: () => void;
  onRequestPayout: (amount: number, bankName: string, accountNumber: string, accountName: string) => Promise<void>;
  onRefresh: () => void;
}

export const WalletModal: React.FC<WalletModalProps> = ({
  user,
  balances,
  transactions,
  ledgerEntries,
  payouts,
  onClose,
  onRequestPayout,
  onRefresh,
}) => {
  const [activeTab, setActiveTab] = useState<'balance' | 'transactions' | 'ledger' | 'payouts'>('balance');
  const [withdrawAmount, setWithdrawAmount] = useState<number>(balances?.availableCashback || 200000);
  const [bankName, setBankName] = useState(user?.bankInfo?.bankName || 'Vietcombank');
  const [accountNumber, setAccountNumber] = useState(user?.bankInfo?.accountNumber || '0071001234567');
  const [accountName, setAccountName] = useState(user?.bankInfo?.accountName || 'NGUYEN THU HA');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num) + 'đ';
  };

  const handlePayoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!balances || withdrawAmount > balances.availableCashback) {
      setFeedback({ type: 'error', msg: 'Số dư khả dụng không đủ để thực hiện yêu cầu này.' });
      return;
    }
    if (withdrawAmount < 50000) {
      setFeedback({ type: 'error', msg: 'Số tiền rút tối thiểu là 50.000 VNĐ.' });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      await onRequestPayout(withdrawAmount, bankName, accountNumber, accountName);
      setFeedback({ type: 'success', msg: 'Yêu cầu rút tiền đã được gửi tới Ban tài chính Luvio để phê duyệt.' });
      onRefresh();
    } catch (err: any) {
      setFeedback({ type: 'error', msg: err?.message || 'Có lỗi xảy ra khi tạo yêu cầu.' });
    } finally {
      setSubmitting(false);
    }
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
        return <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">Khả dụng</span>;
      case 'CONFIRMED':
        return <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">Đã xác nhận</span>;
      case 'PENDING':
        return <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">Chờ xác nhận</span>;
      case 'PAID':
        return <span className="text-[11px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">Đã chi trả</span>;
      case 'REVERSED':
        return <span className="text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">Đã đảo hoàn trả</span>;
      default:
        return <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">{status}</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-150 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Ví Hoàn Tiền & Sổ Cái Luvio</h3>
              <p className="text-xs text-blue-100">
                Chủ tài khoản: <span className="font-semibold">{user?.fullName}</span> ({user?.email})
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onRefresh}
              title="Làm mới dữ liệu"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 px-6 pt-4 border-b border-slate-200 bg-slate-50/50 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('balance')}
            className={`pb-3 px-3 relative cursor-pointer ${
              activeTab === 'balance' ? 'text-blue-600 font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Số dư & Rút tiền
            {activeTab === 'balance' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
          </button>
          <button
            onClick={() => setActiveTab('transactions')}
            className={`pb-3 px-3 relative cursor-pointer ${
              activeTab === 'transactions' ? 'text-blue-600 font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Giao dịch mua sắm ({transactions.length})
            {activeTab === 'transactions' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
          </button>
          <button
            onClick={() => setActiveTab('ledger')}
            className={`pb-3 px-3 relative cursor-pointer ${
              activeTab === 'ledger' ? 'text-blue-600 font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sổ cái minh bạch ({ledgerEntries.length})
            {activeTab === 'ledger' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
          </button>
          <button
            onClick={() => setActiveTab('payouts')}
            className={`pb-3 px-3 relative cursor-pointer ${
              activeTab === 'payouts' ? 'text-blue-600 font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Lịch sử rút tiền ({payouts.length})
            {activeTab === 'payouts' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
          </button>
        </div>

        {/* Body content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-700">
          {/* TAB 1: Balance & Withdrawal */}
          {activeTab === 'balance' && (
            <div className="space-y-6">
              {/* 4 Balances Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3.5">
                  <span className="text-[11px] font-semibold text-emerald-800">Số dư khả dụng</span>
                  <div className="text-xl font-black text-emerald-700 tabular-nums mt-0.5">
                    {formatVND(balances?.availableCashback || 0)}
                  </div>
                  <span className="text-[10px] text-emerald-600">Có thể rút về ngân hàng</span>
                </div>

                <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-3.5">
                  <span className="text-[11px] font-semibold text-blue-800">Đã xác nhận</span>
                  <div className="text-xl font-black text-blue-700 tabular-nums mt-0.5">
                    {formatVND(balances?.confirmedCashback || 0)}
                  </div>
                  <span className="text-[10px] text-blue-600">Đang chờ kỳ quyết toán</span>
                </div>

                <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-3.5">
                  <span className="text-[11px] font-semibold text-amber-800">Chờ đối soát</span>
                  <div className="text-xl font-black text-amber-700 tabular-nums mt-0.5">
                    {formatVND(balances?.pendingCashback || 0)}
                  </div>
                  <span className="text-[10px] text-amber-600">Trong thời hạn đổi trả</span>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
                  <span className="text-[11px] font-semibold text-slate-700">Tổng thu nhập</span>
                  <div className="text-xl font-black text-slate-900 tabular-nums mt-0.5">
                    {formatVND(balances?.totalEarnings || 0)}
                  </div>
                  <span className="text-[10px] text-slate-500">Tích lũy trọn đời</span>
                </div>
              </div>

              {/* Withdrawal Form */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-150 pb-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Yêu cầu rút tiền về tài khoản ngân hàng</h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Xử lý nhanh chóng trong vòng 24 giờ làm việc. Ngưỡng tối thiểu: 50.000 VNĐ.
                    </p>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Building className="w-4 h-4" />
                  </div>
                </div>

                {feedback && (
                  <div
                    className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                      feedback.type === 'success'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-rose-50 text-rose-800 border border-rose-200'
                    }`}
                  >
                    {feedback.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                    )}
                    <span>{feedback.msg}</span>
                  </div>
                )}

                <form onSubmit={handlePayoutSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Số tiền muốn rút (VNĐ)</label>
                      <input
                        type="number"
                        step="10000"
                        min="50000"
                        max={balances?.availableCashback || 10000000}
                        value={withdrawAmount}
                        onChange={(e) => setWithdrawAmount(Number(e.target.value))}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold tabular-nums text-slate-900 focus:outline-hidden focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Ngân hàng thụ hưởng</label>
                      <select
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl font-semibold text-slate-800 bg-white focus:outline-hidden focus:border-blue-500"
                      >
                        <option value="Vietcombank">Vietcombank (Ngoại Thương Việt Nam)</option>
                        <option value="Techcombank">Techcombank (Kỹ Thương Việt Nam)</option>
                        <option value="MB Bank">MB Bank (Quân Đội)</option>
                        <option value="ACB">ACB (Á Châu)</option>
                        <option value="VPBank">VPBank (Việt Nam Thịnh Vượng)</option>
                        <option value="TPBank">TPBank (Tiên Phong)</option>
                        <option value="BIDV">BIDV (Đầu Tư & Phát Triển)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Số tài khoản</label>
                      <input
                        type="text"
                        value={accountNumber}
                        onChange={(e) => setAccountNumber(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold text-slate-900 focus:outline-hidden focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Tên chủ tài khoản (In hoa không dấu)</label>
                      <input
                        type="text"
                        value={accountName}
                        onChange={(e) => setAccountName(e.target.value.toUpperCase())}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold text-slate-900 focus:outline-hidden focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-[11px] text-slate-500">
                      Phí rút tiền: <strong className="text-emerald-600">Miễn phí (0đ)</strong>
                    </span>
                    <button
                      type="submit"
                      disabled={submitting || (balances?.availableCashback || 0) < 50000}
                      className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                    >
                      {submitting ? 'Đang xử lý...' : 'Tạo yêu cầu rút tiền'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* TAB 2: Transactions */}
          {activeTab === 'transactions' && (
            <div className="space-y-3">
              {transactions.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-xs">
                  Chưa có giao dịch mua sắm nào. Nhấn vào một thương hiệu để mua sắm thử nghiệm!
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {transactions.map((tx) => (
                    <div key={tx._id} className="py-3 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-50 p-1.5 border border-slate-200 flex items-center justify-center shrink-0">
                          <img
                            src={tx.merchantLogo}
                            alt={tx.merchantName}
                            referrerPolicy="no-referrer"
                            className="max-h-full max-w-full object-contain"
                            onError={(e) => handleLogoError(e, tx.merchantName)}
                          />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-slate-900">{tx.merchantName}</span>
                            <span className="text-[11px] font-mono text-slate-400">#{tx.orderId}</span>
                            {tx.paymentLabel && (
                              <span className="text-[9px] font-bold text-primary bg-primary/10 border border-primary/20 px-1.5 py-0.2 rounded">
                                {tx.paymentLabel.split('(')[0].trim()}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                            <span>Giá trị: {formatVND(tx.gmv)}</span>
                            <span>·</span>
                            <span>Tỷ lệ: {Math.round(tx.cashbackRate * 100)}%</span>
                            <span>·</span>
                            <span>{new Date(tx.createdAt).toLocaleDateString('vi-VN')}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-sm font-extrabold text-orange-600 tabular-nums">
                          +{formatVND(tx.cashbackAmount)}
                        </div>
                        <div className="mt-0.5">{statusBadge(tx.status)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Ledger */}
          {activeTab === 'ledger' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500">
                Sổ cái nội bộ ghi nhận mọi biến động tài chính theo quy định không xóa bút toán đã ghi nhận.
              </p>
              <div className="divide-y divide-slate-100">
                {ledgerEntries.map((entry) => (
                  <div key={entry._id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-semibold text-slate-800">{entry.description}</div>
                      <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                        Ref: {entry.referenceId} · {new Date(entry.createdAt).toLocaleString('vi-VN')}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-emerald-600 tabular-nums">
                        +{formatVND(entry.amount)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Số dư sau: {formatVND(entry.balanceAfter)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: Payouts */}
          {activeTab === 'payouts' && (
            <div className="space-y-3">
              {payouts.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-xs">
                  Chưa có yêu cầu rút tiền nào được tạo.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {payouts.map((p) => (
                    <div key={p._id} className="py-3 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-bold text-slate-900">{formatVND(p.amount)}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {p.bankName} - {p.accountNumber} ({p.accountName})
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          Gửi lúc: {new Date(p.requestedAt).toLocaleString('vi-VN')}
                        </div>
                      </div>
                      <div className="text-right">
                        {statusBadge(p.status)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Transparency Footer Banner */}
          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs bg-slate-50 p-3 rounded-2xl">
            <span className="text-slate-600 text-[11px] flex items-center gap-1.5">
              <span className="material-symbols-outlined text-primary text-[16px]">account_tree</span>
              <span>Minh bạch dòng tiền theo Đề án V1.0 (Quy trình 7 bước &amp; Sổ cái bất biến)</span>
            </span>
            <button
              onClick={() => {
                onClose();
                window.location.href = '/financial-model';
              }}
              className="text-primary font-bold text-[11px] hover:underline cursor-pointer flex items-center gap-1"
            >
              <span>Xem mô hình dòng tiền</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
