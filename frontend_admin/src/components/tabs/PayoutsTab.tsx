import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { PayoutItem, PayoutStatus } from '../../types/admin';
import {
  CreditCard,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Building,
  UserCheck,
  ShieldCheck,
  FileSpreadsheet,
  X
} from 'lucide-react';

export const PayoutsTab: React.FC = () => {
  const { payouts, approvePayout, rejectPayout, currentStaff, exportCSV, showToast } = useAdmin();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | PayoutStatus>('ALL');

  // Maker-Checker approval modal
  const [approvalModal, setApprovalModal] = useState<{
    open: boolean;
    payout: PayoutItem | null;
    actionType: 'APPROVE' | 'REJECT';
    reason: string;
  }>({
    open: false,
    payout: null,
    actionType: 'APPROVE',
    reason: ''
  });

  const filteredPayouts = payouts.filter(p => {
    if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        p.id.toLowerCase().includes(q) ||
        p.userName.toLowerCase().includes(q) ||
        p.userPhone.includes(q) ||
        p.bankName.toLowerCase().includes(q) ||
        p.bankAccountHolder.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleOpenAction = (payout: PayoutItem, actionType: 'APPROVE' | 'REJECT') => {
    setApprovalModal({
      open: true,
      payout,
      actionType,
      reason: ''
    });
  };

  const handleConfirmAction = async () => {
    if (!approvalModal.payout) return;

    if (approvalModal.actionType === 'APPROVE') {
      const success = await approvePayout(approvalModal.payout.id, approvalModal.reason);
      if (success) {
        setApprovalModal({ open: false, payout: null, actionType: 'APPROVE', reason: '' });
      }
    } else {
      if (!approvalModal.reason.trim()) {
        showToast('Bắt buộc nhập lý do từ chối lệnh chi trả!', 'warning');
        return;
      }
      const success = await rejectPayout(approvalModal.payout.id, approvalModal.reason);
      if (success) {
        setApprovalModal({ open: false, payout: null, actionType: 'APPROVE', reason: '' });
      }
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Hàng Đợi Thanh Toán & Rút Tiền (Payouts)</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Cơ chế Maker-Checker 2 cấp: Kiểm tra số dư AVAILABLE, đối chiếu tài khoản thụ hưởng và giải ngân ngân hàng.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportCSV('Payout_Disbursement_Report')}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-700 flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Xuất bảng kê chi trả</span>
          </button>
        </div>
      </div>

      {/* Maker-Checker Rule Callout */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3.5 text-xs flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <div className="font-semibold text-amber-950">
            Quy tắc kiểm soát độc lập Maker-Checker (Tách người lập và người duyệt)
          </div>
          <p className="text-slate-600 mt-0.5 leading-relaxed">
            Nhân viên CSKH/Vận hành lập đề xuất lệnh rút tiền (Maker). Chỉ có <strong>Super Admin</strong> hoặc <strong>Finance Lead</strong> có hạn mức tài chính mới được quyền ký duyệt độc lập (Checker). Tuyệt đối không thể chi trả hai lần nhờ khóa Idempotency.
          </p>
        </div>
      </div>

      {/* Filter Row */}
      <div className="bg-white p-3.5 border border-slate-200 rounded-xl shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative w-full max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm mã PAY, tên người nhận, STK..."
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
            <option value="ALL">Mọi trạng thái Payout</option>
            <option value="PENDING_APPROVAL">PENDING_APPROVAL (Chờ duyệt)</option>
            <option value="PROCESSING">PROCESSING (Đang giải ngân)</option>
            <option value="COMPLETED">COMPLETED (Thành công)</option>
            <option value="REJECTED">REJECTED (Bị từ chối)</option>
          </select>
        </div>
      </div>

      {/* Payouts Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Mã Lệnh Payout</th>
                <th className="py-3 px-3">Người thụ hưởng</th>
                <th className="py-3 px-3">Tài khoản nhận tiền</th>
                <th className="py-3 px-3 text-right">Số tiền rút</th>
                <th className="py-3 px-3 text-right">Số dư AVAILABLE</th>
                <th className="py-3 px-3">Maker (Người lập)</th>
                <th className="py-3 px-3">Trạng thái & Ref Code</th>
                <th className="py-3 px-4 text-center">Thao tác Maker-Checker</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-normal">
              {filteredPayouts.map(p => (
                <tr
                  key={p.id}
                  className={`hover:bg-slate-50/80 transition-colors ${
                    p.status === 'PENDING_APPROVAL' ? 'bg-amber-50/30' : ''
                  }`}
                >
                  <td className="py-3 px-4">
                    <div className="font-mono font-bold text-slate-900">{p.id}</div>
                    <div className="text-[10px] text-slate-600">{p.requestedAt}</div>
                  </td>

                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-800">{p.userName}</div>
                    <div className="font-mono text-[11px] text-slate-600">{p.userPhone}</div>
                  </td>

                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 text-blue-600" />
                      <span>{p.bankName}</span>
                    </div>
                    <div className="font-mono text-[11px] text-slate-700">
                      STK: {p.bankAccountMasked}
                    </div>
                    <div className="text-[10px] text-slate-600 font-medium">
                      Chủ TK: {p.bankAccountHolder}
                    </div>
                  </td>

                  <td className="py-3 px-3 text-right font-mono font-bold text-sm text-slate-900">
                    {p.amount.toLocaleString('vi-VN')} đ
                  </td>

                  <td className="py-3 px-3 text-right font-mono text-emerald-700 font-medium">
                    {p.availableBalanceAtRequest.toLocaleString('vi-VN')} đ
                  </td>

                  <td className="py-3 px-3 text-slate-700">
                    <div>{p.requestedByStaff}</div>
                    {p.approvedByStaff && (
                      <div className="text-[10px] text-blue-700 font-medium mt-0.5">
                        Duyệt: {p.approvedByStaff}
                      </div>
                    )}
                  </td>

                  <td className="py-3 px-3">
                    <div>
                      {p.status === 'PENDING_APPROVAL' && (
                        <span className="text-[11px] font-semibold text-amber-700 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-amber-500" /> Chờ duyệt
                        </span>
                      )}
                      {p.status === 'PROCESSING' && (
                        <span className="text-[11px] font-semibold text-blue-700 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-blue-500" /> Đang chuyển khoản
                        </span>
                      )}
                      {p.status === 'COMPLETED' && (
                        <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Thành công
                        </span>
                      )}
                      {p.status === 'REJECTED' && (
                        <span className="text-[11px] font-semibold text-red-700 flex items-center gap-1">
                          <XCircle className="w-3 h-3 text-red-500" /> Từ chối
                        </span>
                      )}
                    </div>
                    {p.providerReferenceCode && (
                      <span className="font-mono text-[10px] text-slate-600 block mt-0.5">
                        Ref: {p.providerReferenceCode}
                      </span>
                    )}
                    {p.rejectionReason && (
                      <span className="text-[10px] text-red-600 block line-clamp-1" title={p.rejectionReason}>
                        Lý do: {p.rejectionReason}
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-4 text-center">
                    {p.status === 'PENDING_APPROVAL' ? (
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleOpenAction(p, 'APPROVE')}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-medium text-[11px] transition-colors"
                        >
                          Phê duyệt
                        </button>
                        <button
                          onClick={() => handleOpenAction(p, 'REJECT')}
                          className="px-2.5 py-1 bg-red-50 text-red-700 hover:bg-red-100 rounded font-medium text-[11px] border border-red-200 transition-colors"
                        >
                          Từ chối
                        </button>
                      </div>
                    ) : (
                      <span className="text-slate-600 font-medium text-[11px]">Đã hoàn tất</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Maker-Checker Action Modal */}
      {approvalModal.open && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-md p-5 text-xs space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span>
                {approvalModal.actionType === 'APPROVE'
                  ? 'Phê duyệt lệnh chi trả (Maker-Checker Check)'
                  : 'Từ chối lệnh chi trả'}
              </span>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5 text-slate-700">
              <div className="flex justify-between">
                <span>Mã yêu cầu:</span>
                <strong className="font-mono text-slate-900">{approvalModal.payout?.id}</strong>
              </div>
              <div className="flex justify-between">
                <span>Người nhận tiền:</span>
                <strong className="text-slate-900">{approvalModal.payout?.userName}</strong>
              </div>
              <div className="flex justify-between">
                <span>Ngân hàng thụ hưởng:</span>
                <strong className="text-slate-900">{approvalModal.payout?.bankName} ({approvalModal.payout?.bankAccountMasked})</strong>
              </div>
              <div className="flex justify-between">
                <span>Số tiền chi trả:</span>
                <strong className="font-mono text-emerald-700 text-sm">{approvalModal.payout?.amount.toLocaleString('vi-VN')} đ</strong>
              </div>
              <div className="flex justify-between">
                <span>Số dư khả dụng (AVAILABLE):</span>
                <strong className="font-mono text-slate-800">{approvalModal.payout?.availableBalanceAtRequest.toLocaleString('vi-VN')} đ</strong>
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                {approvalModal.actionType === 'APPROVE'
                  ? 'Ghi chú phê duyệt (Tùy chọn):'
                  : 'Lý do từ chối (*Bắt buộc):'}
              </label>
              <textarea
                rows={2}
                placeholder={
                  approvalModal.actionType === 'APPROVE'
                    ? 'Ví dụ: Đã kiểm tra số dư và thông tin chủ tài khoản khớp với CMND/CCCD...'
                    : 'Ví dụ: Sai tên chủ tài khoản ngân hàng, hoặc tài khoản đang bị nghi ngờ rủi ro...'
                }
                value={approvalModal.reason}
                onChange={e => setApprovalModal(prev => ({ ...prev, reason: e.target.value }))}
                className="w-full p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:border-blue-500 outline-none text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setApprovalModal({ open: false, payout: null, actionType: 'APPROVE', reason: '' })}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handleConfirmAction}
                className={`px-3 py-1.5 font-medium rounded-lg text-white transition-colors ${
                  approvalModal.actionType === 'APPROVE'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {approvalModal.actionType === 'APPROVE' ? 'Xác nhận duyệt & Giải ngân' : 'Từ chối lệnh'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
