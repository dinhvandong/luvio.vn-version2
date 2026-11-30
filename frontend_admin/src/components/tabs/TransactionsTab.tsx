import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { TransactionItem, TransactionStatus } from '../../types/admin';
import {
  Search,
  Filter,
  CheckCircle,
  Clock,
  XCircle,
  RotateCcw,
  AlertTriangle,
  FileSpreadsheet,
  ArrowRight,
  Database,
  UploadCloud,
  FileCheck2,
  ExternalLink,
  X,
  Layers
} from 'lucide-react';

export const TransactionsTab: React.FC = () => {
  const {
    transactions,
    reconBatches,
    reverseTransaction,
    confirmTransaction,
    reconcileBatch,
    exportCSV,
    showToast,
    currentStaff
  } = useAdmin();

  const [activeSubTab, setActiveSubTab] = useState<'transactions' | 'tripartite'>('transactions');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | TransactionStatus>('ALL');
  const [selectedTx, setSelectedTx] = useState<TransactionItem | null>(null);

  // Reversal Modal
  const [reversalModal, setReversalModal] = useState<{
    open: boolean;
    tx: TransactionItem | null;
    reason: string;
  }>({
    open: false,
    tx: null,
    reason: ''
  });

  const filteredTransactions = transactions.filter(t => {
    if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        t.id.toLowerCase().includes(q) ||
        t.partnerOrderId.toLowerCase().includes(q) ||
        t.userName.toLowerCase().includes(q) ||
        t.partnerName.toLowerCase().includes(q) ||
        t.clickTrackingId.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleOpenReversal = (tx: TransactionItem) => {
    if (!currentStaff.permissions.canEdit) {
      showToast('Vai trò của bạn không có quyền tạo bút toán đảo.', 'error');
      return;
    }
    setReversalModal({
      open: true,
      tx,
      reason: ''
    });
  };

  const handleConfirmReversal = async () => {
    if (!reversalModal.tx) return;
    if (!reversalModal.reason.trim()) {
      showToast('Bắt buộc nhập lý do tạo bút toán đảo cho giao dịch!', 'warning');
      return;
    }

    const ok = await reverseTransaction(reversalModal.tx.id, reversalModal.reason);
    if (ok) {
      if (selectedTx && selectedTx.id === reversalModal.tx.id) {
        setSelectedTx(prev => (prev ? { ...prev, status: 'REVERSED', disputeReason: reversalModal.reason } : null));
      }
      setReversalModal({ open: false, tx: null, reason: '' });
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Giao Dịch Đơn Hàng & Đối Soát 3 Bên
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Quản lý vòng đời giao dịch 8 trạng thái, kiểm tra sai lệch tracking và lập bút toán đảo bất biến.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportCSV('Transactions_Export')}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-700 flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Xuất file đối soát</span>
          </button>
        </div>
      </div>

      {/* Segmented Controls: Giao Dịch vs Đối Soát 3 Bên */}
      <div className="flex items-center gap-2 border-b border-slate-200 text-xs font-semibold">
        <button
          onClick={() => setActiveSubTab('transactions')}
          className={`py-2 px-3 border-b-2 flex items-center gap-1.5 transition-colors ${
            activeSubTab === 'transactions'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Danh sách Giao dịch Luvio ({transactions.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('tripartite')}
          className={`py-2 px-3 border-b-2 flex items-center gap-1.5 transition-colors ${
            activeSubTab === 'tripartite'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Hệ thống Đối soát Ba bên (Tripartite Recon)</span>
          <span className="w-2 h-2 rounded-full bg-amber-500"></span>
        </button>
      </div>

      {activeSubTab === 'transactions' ? (
        <>
          {/* Search & Filter Bar */}
          <div className="bg-white p-3.5 border border-slate-200 rounded-xl shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 flex-1 min-w-[240px]">
              <div className="relative w-full max-w-sm">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Tìm mã TX, mã đơn sàn, User, Click ID..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value as any)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 outline-none"
              >
                <option value="ALL">8 Trạng thái giao dịch</option>
                <option value="PENDING">PENDING (Chờ xác nhận)</option>
                <option value="CONFIRMED">CONFIRMED (Đã xác nhận)</option>
                <option value="NEEDS_REVIEW">NEEDS_REVIEW (Cần kiểm tra)</option>
                <option value="DISPUTED">DISPUTED (Khiếu nại)</option>
                <option value="REVERSED">REVERSED (Bị đảo)</option>
                <option value="RETURNED">RETURNED (Hoàn hàng)</option>
                <option value="CANCELLED">CANCELLED (Hủy đơn)</option>
                <option value="REJECTED">REJECTED (Từ chối)</option>
              </select>
            </div>
          </div>

          {/* Transactions Table */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Mã Giao Dịch & Đơn Sàn</th>
                    <th className="py-3 px-3">Người mua / Đối tác</th>
                    <th className="py-3 px-3 text-right">GMV Đơn hàng</th>
                    <th className="py-3 px-3 text-right">Hoa hồng ròng (N)</th>
                    <th className="py-3 px-3 text-right">Cashback (B)</th>
                    <th className="py-3 px-3 text-right">Referral (R)</th>
                    <th className="py-3 px-3">Trạng thái & Nguồn</th>
                    <th className="py-3 px-4 text-center">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-normal">
                  {filteredTransactions.map(tx => (
                    <tr
                      key={tx.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        tx.status === 'NEEDS_REVIEW' || tx.status === 'DISPUTED'
                          ? 'bg-amber-50/30'
                          : tx.status === 'REVERSED'
                          ? 'bg-slate-50/50 opacity-80'
                          : ''
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="font-mono font-bold text-slate-900">{tx.id}</div>
                        <div className="font-mono text-[11px] text-blue-700">{tx.partnerOrderId}</div>
                        <div className="text-[10px] text-slate-600 font-mono">{tx.clickTrackingId}</div>
                      </td>

                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-800">{tx.userName}</div>
                        <div className="text-[11px] text-slate-600">{tx.partnerName}</div>
                        <div className="text-[10px] text-slate-600">{tx.createdAt}</div>
                      </td>

                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                        {tx.gmv.toLocaleString('vi-VN')} đ
                      </td>

                      <td className="py-3 px-3 text-right font-mono font-medium text-blue-700">
                        {tx.netCommission.toLocaleString('vi-VN')} đ
                      </td>

                      <td className="py-3 px-3 text-right font-mono font-bold text-emerald-700">
                        +{tx.cashbackExpected.toLocaleString('vi-VN')} đ
                      </td>

                      <td className="py-3 px-3 text-right font-mono font-medium text-purple-700">
                        {tx.referralExpected > 0 ? `+${tx.referralExpected.toLocaleString('vi-VN')} đ` : '—'}
                      </td>

                      <td className="py-3 px-3">
                        <div>
                          {tx.status === 'CONFIRMED' && (
                            <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                              <CheckCircle className="w-3 h-3 text-emerald-500" /> CONFIRMED
                            </span>
                          )}
                          {tx.status === 'PENDING' && (
                            <span className="text-[11px] font-semibold text-amber-700 flex items-center gap-1">
                              <Clock className="w-3 h-3 text-amber-500" /> PENDING
                            </span>
                          )}
                          {tx.status === 'NEEDS_REVIEW' && (
                            <span className="text-[11px] font-semibold text-amber-800 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3 text-amber-600" /> NEEDS_REVIEW
                            </span>
                          )}
                          {tx.status === 'REVERSED' && (
                            <span className="text-[11px] font-semibold text-red-700 flex items-center gap-1">
                              <RotateCcw className="w-3 h-3 text-red-500" /> REVERSED
                            </span>
                          )}
                          {tx.status === 'RETURNED' && (
                            <span className="text-[11px] font-semibold text-slate-600 flex items-center gap-1">
                              <XCircle className="w-3 h-3 text-slate-500" /> RETURNED
                            </span>
                          )}
                          {tx.status === 'DISPUTED' && (
                            <span className="text-[11px] font-semibold text-orange-700 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3 text-orange-500" /> DISPUTED
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-600 block mt-0.5">
                          Nguồn: {tx.dataSource}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setSelectedTx(tx)}
                            className="px-2 py-1 text-[11px] font-medium text-blue-700 hover:bg-blue-50 rounded border border-blue-200 transition-colors"
                          >
                            Xem chi tiết
                          </button>

                          {tx.status === 'NEEDS_REVIEW' && (
                            <button
                              onClick={() => confirmTransaction(tx.id)}
                              title="Xác nhận đủ điều kiện"
                              className="px-2 py-1 text-[11px] font-medium bg-emerald-600 text-white rounded hover:bg-emerald-700 transition-colors"
                            >
                              Duyệt
                            </button>
                          )}

                          {tx.status !== 'REVERSED' && tx.status !== 'RETURNED' && (
                            <button
                              onClick={() => handleOpenReversal(tx)}
                              title="Tạo bút toán đảo (Reversal)"
                              className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* Tripartite Reconciliation System (Section 4.5) */
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Cơ Chế Đối Soát Ba Bên (Tripartite Reconciliation)
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Đối chiếu chéo 3 nguồn độc lập: 1. Đơn đối tác/Affiliate - 2. Sổ cái Luvio - 3. Sao kê ngân hàng/Napas.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => showToast('Mở trình import file CSV/Excel từ sàn Shopee / TikTok Shop...', 'info')}
                  className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg flex items-center gap-1.5 shadow-xs"
                >
                  <UploadCloud className="w-3.5 h-3.5 text-blue-600" />
                  <span>Import File Đối Tác</span>
                </button>
              </div>
            </div>

            {/* Reconciliation Concept Explanation */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5 text-xs">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="font-semibold text-slate-900 block mb-1">
                  Nguồn 1: Báo cáo đối tác sàn
                </span>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  Dữ liệu phát sinh từ affiliate network hoặc API webhook sàn (trạng thái hoàn tất, hủy đơn, hoàn hàng).
                </p>
              </div>

              <div className="p-3 bg-blue-50/60 border border-blue-200 rounded-lg">
                <span className="font-semibold text-blue-950 block mb-1">
                  Nguồn 2: Sổ cái nội bộ Luvio
                </span>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  Các bút toán ghi nợ/có bất biến, tracking clicks, ước tính cashback & referral đã phân bổ cho người dùng.
                </p>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="font-semibold text-slate-900 block mb-1">
                  Nguồn 3: Sao kê tiền thực nhận
                </span>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  Chứng từ thanh toán thực tế vào tài khoản ngân hàng của Luvio từ đối tác để đảm bảo nguồn tiền thanh khoản.
                </p>
              </div>
            </div>

            {/* Reconciliation Batches Table */}
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-3 bg-slate-50/80 border-b border-slate-200 font-semibold text-xs text-slate-700">
                Các đợt đối soát gần đây
              </div>

              <table className="w-full text-left text-xs">
                <thead className="bg-white border-b border-slate-100 text-slate-500 font-semibold">
                  <tr>
                    <th className="py-2.5 px-4">Mã Đợt & Đối Tác</th>
                    <th className="py-2.5 px-3">Kỳ Đối Soát</th>
                    <th className="py-2.5 px-3 text-right">Tổng bản ghi</th>
                    <th className="py-2.5 px-3 text-right">Khớp 100%</th>
                    <th className="py-2.5 px-3 text-right">Sai lệch</th>
                    <th className="py-2.5 px-3 text-right">Chênh lệch GMV</th>
                    <th className="py-2.5 px-3">Trạng thái</th>
                    <th className="py-2.5 px-4 text-center">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reconBatches.map(batch => (
                    <tr key={batch.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <div className="font-mono font-bold text-slate-900">{batch.batchCode}</div>
                        <div className="text-[11px] text-slate-600">{batch.partnerName}</div>
                      </td>

                      <td className="py-3 px-3 text-slate-700">{batch.period}</td>

                      <td className="py-3 px-3 text-right font-mono font-medium">
                        {batch.totalRecords.toLocaleString('vi-VN')}
                      </td>

                      <td className="py-3 px-3 text-right font-mono text-emerald-700 font-semibold">
                        {batch.matchedCount.toLocaleString('vi-VN')}
                      </td>

                      <td className="py-3 px-3 text-right font-mono font-bold">
                        {batch.discrepancyCount > 0 ? (
                          <span className="text-amber-700">{batch.discrepancyCount} đơn lệch</span>
                        ) : (
                          <span className="text-slate-600">0</span>
                        )}
                      </td>

                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                        {batch.varianceAmount > 0 ? (
                          <span className="text-red-700">+{batch.varianceAmount.toLocaleString('vi-VN')} đ</span>
                        ) : (
                          <span className="text-emerald-700">0 đ</span>
                        )}
                      </td>

                      <td className="py-3 px-3">
                        {batch.status === 'RECONCILED' ? (
                          <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3 text-emerald-500" /> Đã hoàn tất
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold text-amber-700 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 text-amber-500" /> Có sai lệch
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-center">
                        {batch.status !== 'RECONCILED' ? (
                          <button
                            onClick={() => reconcileBatch(batch.id)}
                            className="px-2.5 py-1 text-[11px] font-medium bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
                          >
                            Xử lý sai lệch
                          </button>
                        ) : (
                          <span className="text-slate-600 font-medium text-[11px]">Đã chốt sổ</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Transaction Detail Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden text-xs">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <span className="font-mono text-xs text-blue-700 font-semibold">{selectedTx.id}</span>
                <h3 className="text-base font-bold text-slate-900">Chi tiết giao dịch {selectedTx.partnerOrderId}</h3>
              </div>
              <button
                onClick={() => setSelectedTx(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Khách hàng:</span>
                  <strong className="text-slate-900">{selectedTx.userName} ({selectedTx.userId})</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Đối tác:</span>
                  <strong className="text-slate-900">{selectedTx.partnerName}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Chiến dịch áp dụng:</span>
                  <strong className="text-blue-700">{selectedTx.campaignName}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Click Tracking ID:</span>
                  <strong className="font-mono text-slate-800">{selectedTx.clickTrackingId}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Nguồn tiếp nhận:</span>
                  <strong className="font-mono text-slate-800">{selectedTx.dataSource}</strong>
                </div>
              </div>

              {/* Financial Calculation Breakdown */}
              <div className="border border-slate-200 rounded-lg p-3 space-y-2">
                <div className="font-semibold text-slate-900 mb-1">Bóc tách công thức quyền lợi</div>
                <div className="flex justify-between text-slate-600">
                  <span>Tổng GMV đơn hàng:</span>
                  <strong className="font-mono text-slate-900">{selectedTx.gmv.toLocaleString('vi-VN')} đ</strong>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Hoa hồng đối tác gộp (C):</span>
                  <strong className="font-mono text-slate-900">{selectedTx.grossCommission.toLocaleString('vi-VN')} đ</strong>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Hoa hồng ròng thực nhận (N):</span>
                  <strong className="font-mono text-blue-700">{selectedTx.netCommission.toLocaleString('vi-VN')} đ</strong>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Cashback phân bổ người mua (B):</span>
                  <strong className="font-mono text-emerald-700">+{selectedTx.cashbackExpected.toLocaleString('vi-VN')} đ</strong>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Hoa hồng trích thưởng Referral F1 (R):</span>
                  <strong className="font-mono text-purple-700">+{selectedTx.referralExpected.toLocaleString('vi-VN')} đ</strong>
                </div>
              </div>

              {selectedTx.disputeReason && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-900">
                  <div className="font-semibold mb-1 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-red-600" />
                    Lý do tranh chấp / Ghi chú đối soát
                  </div>
                  <p className="text-[11px] text-red-800 leading-relaxed">
                    {selectedTx.disputeReason}
                  </p>
                </div>
              )}
            </div>

            <div className="p-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
              <span className="text-[11px] text-slate-500 font-mono">
                Trạng thái: {selectedTx.status}
              </span>

              <div className="flex items-center gap-2">
                {selectedTx.status !== 'REVERSED' && (
                  <button
                    onClick={() => {
                      handleOpenReversal(selectedTx);
                      setSelectedTx(null);
                    }}
                    className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center gap-1.5 font-medium"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Tạo bút toán đảo</span>
                  </button>
                )}
                <button
                  onClick={() => setSelectedTx(null)}
                  className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mandatory Reason Modal for Transaction Reversal */}
      {reversalModal.open && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-md p-5 text-xs space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <RotateCcw className="w-4 h-4 text-red-600" />
              <span>Tạo bút toán đảo giao dịch (Transaction Reversal)</span>
            </div>

            <p className="text-slate-600 leading-normal">
              Quy tắc bất biến: Hệ thống không bao giờ xóa giao dịch gốc trong quá khứ. Thay vào đó, hệ thống sẽ tạo một bút toán đối ứng âm (Reversal Entry) trên sổ cái (Ledger) để cân bằng tài chính.
            </p>

            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700">
              <div>Giao dịch: <strong className="font-mono text-slate-900">{reversalModal.tx?.id}</strong></div>
              <div>Số tiền hoàn tiền sẽ đảo: <strong className="font-mono text-red-600">-{reversalModal.tx?.cashbackExpected.toLocaleString('vi-VN')} đ</strong></div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Lý do tạo bút toán đảo (*Bắt buộc kiểm toán):
              </label>
              <textarea
                rows={3}
                placeholder="Nhập lý do chi tiết (ví dụ: Đối tác sàn xác nhận đơn hàng bị trả hàng, chargeback, hoặc phát hiện gian lận hoàn tiền)..."
                value={reversalModal.reason}
                onChange={e => setReversalModal(prev => ({ ...prev, reason: e.target.value }))}
                className="w-full p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:border-blue-500 outline-none text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setReversalModal({ open: false, tx: null, reason: '' })}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleConfirmReversal}
                className="px-3 py-1.5 font-medium rounded-lg text-white bg-red-600 hover:bg-red-700 transition-colors"
              >
                Ghi sổ cái bút toán đảo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
