import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { LedgerEntry, LedgerSourceType } from '../../types/admin';
import {
  BookOpenCheck,
  Search,
  Filter,
  ShieldCheck,
  ArrowDownRight,
  ArrowUpRight,
  FileSpreadsheet,
  CheckCircle,
  RotateCcw,
  Hash,
  Lock,
  Layers
} from 'lucide-react';

export const LedgerTab: React.FC = () => {
  const { ledger, exportCSV } = useAdmin();

  const [search, setSearch] = useState('');
  const [sourceTypeFilter, setSourceTypeFilter] = useState<'ALL' | LedgerSourceType>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'POSTED' | 'PENDING' | 'REVERSED'>('ALL');

  const filteredLedger = ledger.filter(entry => {
    if (sourceTypeFilter !== 'ALL' && entry.sourceType !== sourceTypeFilter) return false;
    if (statusFilter !== 'ALL' && entry.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        entry.id.toLowerCase().includes(q) ||
        (entry.transactionId && entry.transactionId.toLowerCase().includes(q)) ||
        (entry.orderId && entry.orderId.toLowerCase().includes(q)) ||
        entry.beneficiaryName.toLowerCase().includes(q) ||
        entry.idempotencyKey.toLowerCase().includes(q) ||
        entry.note.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Sổ Cái Bất Biến (Immutable Financial Ledger)</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Sổ cái kế toán kép lưu trữ toàn bộ bút toán ghi nợ/ghi có, truy vết Idempotency Key và bút toán đảo.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportCSV('Immutable_Ledger')}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-700 flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Kết xuất Sổ Cái CSV</span>
          </button>
        </div>
      </div>

      {/* Strict Accounting Constitution Callout */}
      <div className="bg-slate-900 text-slate-100 rounded-xl p-4 text-xs border border-slate-800 shadow-md">
        <div className="flex items-center gap-2 font-bold text-emerald-400 mb-1">
          <Lock className="w-4 h-4" />
          <span>Nguyên Tắc Bất Biến Của Sổ Cái Tài Chính Luvio</span>
        </div>
        <p className="text-slate-300 leading-relaxed text-[11px]">
          1. Tuyệt đối không xóa hoặc chỉnh sửa đè lên bất kỳ bút toán nào đã ghi sổ (Append-only).<br />
          2. Mọi sai sót hoặc hoàn hủy chỉ được xử lý thông qua <strong>Bút toán đảo (Reversal Entry)</strong> liên kết với mã bút toán gốc.<br />
          3. Cơ chế Idempotency Key bảo vệ chống ghi sổ trùng lặp và ngăn thanh toán hai lần.<br />
          4. Tiền PENDING của người dùng được hạch toán tách biệt với Quỹ thanh khoản khả dụng (AVAILABLE).
        </p>
      </div>

      {/* Filter Row */}
      <div className="bg-white p-3.5 border border-slate-200 rounded-xl shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative w-full max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm mã LED, Transaction ID, người hưởng, Idempotency key..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={sourceTypeFilter}
            onChange={e => setSourceTypeFilter(e.target.value as any)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 outline-none"
          >
            <option value="ALL">Mọi loại bút toán</option>
            <option value="CASHBACK_ALLOCATION">CASHBACK_ALLOCATION (Phân bổ hoàn tiền)</option>
            <option value="REFERRAL_COMMISSION">REFERRAL_COMMISSION (Hoa hồng F1)</option>
            <option value="PAYOUT_DISBURSEMENT">PAYOUT_DISBURSEMENT (Chi trả rút tiền)</option>
            <option value="TRANSACTION_REVERSAL">TRANSACTION_REVERSAL (Bút toán đảo)</option>
          </select>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as any)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 outline-none"
          >
            <option value="ALL">Mọi trạng thái sổ cái</option>
            <option value="POSTED">POSTED (Đã vào sổ chính thức)</option>
            <option value="PENDING">PENDING (Đang chờ ghi nhận)</option>
            <option value="REVERSED">REVERSED (Đã có bút toán đảo)</option>
          </select>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Mã Bút Toán & Thời Gian</th>
                <th className="py-3 px-3">Loại Bút Toán (Source Type)</th>
                <th className="py-3 px-3">Người Hưởng Thụ / Đối tượng</th>
                <th className="py-3 px-3">Tham chiếu TX / Đơn hàng</th>
                <th className="py-3 px-3 text-right">Số tiền ghi sổ</th>
                <th className="py-3 px-3">Idempotency Key & Ghi chú</th>
                <th className="py-3 px-4 text-center">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-normal">
              {filteredLedger.map(entry => {
                const isNegative = entry.amount < 0;

                return (
                  <tr
                    key={entry.id}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      entry.sourceType === 'TRANSACTION_REVERSAL' ? 'bg-red-50/20' : ''
                    }`}
                  >
                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-slate-900">{entry.id}</div>
                      <div className="text-[10px] text-slate-600 mt-0.5">{entry.createdAt}</div>
                    </td>

                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-800 text-[11px]">
                        {entry.sourceType}
                      </div>
                      {entry.reversalOf && (
                        <div className="text-[10px] text-red-600 font-mono mt-0.5 flex items-center gap-1">
                          <RotateCcw className="w-2.5 h-2.5" /> Đảo của: {entry.reversalOf}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-3">
                      <div className="font-medium text-slate-800">{entry.beneficiaryName}</div>
                      {entry.userId && (
                        <span className="font-mono text-[10px] text-slate-600 block">
                          User: {entry.userId}
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-3 font-mono">
                      {entry.transactionId && (
                        <div className="text-blue-700 font-semibold">{entry.transactionId}</div>
                      )}
                      {entry.orderId && (
                        <div className="text-[10px] text-slate-600">Đơn: {entry.orderId}</div>
                      )}
                      {entry.payoutId && (
                        <div className="text-purple-700 font-semibold">{entry.payoutId}</div>
                      )}
                    </td>

                    <td className="py-3 px-3 text-right font-mono font-bold text-sm">
                      <span
                        className={isNegative ? 'text-red-600' : 'text-emerald-700'}
                      >
                        {isNegative
                          ? `${entry.amount.toLocaleString('vi-VN')} đ`
                          : `+${entry.amount.toLocaleString('vi-VN')} đ`}
                      </span>
                    </td>

                    <td className="py-3 px-3">
                      <div className="font-mono text-[10px] text-slate-600 truncate max-w-xs" title={entry.idempotencyKey}>
                        Key: {entry.idempotencyKey}
                      </div>
                      <div className="text-[11px] text-slate-600 line-clamp-1 mt-0.5">
                        {entry.note}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                          entry.status === 'POSTED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {entry.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
