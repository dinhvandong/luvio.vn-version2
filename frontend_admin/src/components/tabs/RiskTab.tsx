import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { RiskCase } from '../../types/admin';
import {
  ShieldAlert,
  Search,
  AlertTriangle,
  Lock,
  Unlock,
  CheckCircle,
  Clock,
  UserCheck,
  FileSpreadsheet,
  X
} from 'lucide-react';

export const RiskTab: React.FC = () => {
  const { riskCases, resolveRiskCase, exportCSV, showToast, currentStaff } = useAdmin();

  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | RiskCase['severity']>('ALL');
  const [selectedCase, setSelectedCase] = useState<RiskCase | null>(null);

  // Resolution modal
  const [actionModal, setActionModal] = useState<{
    open: boolean;
    caseItem: RiskCase | null;
    targetStatus: 'RESOLVED_CLEAN' | 'PENALIZED' | 'INVESTIGATING';
    note: string;
  }>({
    open: false,
    caseItem: null,
    targetStatus: 'RESOLVED_CLEAN',
    note: ''
  });

  const filteredCases = riskCases.filter(c => {
    if (severityFilter !== 'ALL' && c.severity !== severityFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        c.id.toLowerCase().includes(q) ||
        c.entityName.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.signalType.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleOpenResolution = (item: RiskCase, targetStatus: 'RESOLVED_CLEAN' | 'PENALIZED' | 'INVESTIGATING') => {
    if (!currentStaff.permissions.canSuspend && targetStatus === 'PENALIZED') {
      showToast('Vai trò của bạn không có thẩm quyền xử phạt tài khoản rủi ro.', 'error');
      return;
    }
    setActionModal({
      open: true,
      caseItem: item,
      targetStatus,
      note: ''
    });
  };

  const handleConfirmResolution = async () => {
    if (!actionModal.caseItem) return;
    if (!actionModal.note.trim()) {
      showToast('Vui lòng nhập kết luận thẩm định bắt buộc!', 'warning');
      return;
    }

    const ok = await resolveRiskCase(actionModal.caseItem.id, actionModal.targetStatus, actionModal.note);
    if (ok) {
      if (selectedCase && selectedCase.id === actionModal.caseItem.id) {
        setSelectedCase(prev =>
          prev ? { ...prev, status: actionModal.targetStatus, resolutionNote: actionModal.note } : null
        );
      }
      setActionModal({ open: false, caseItem: null, targetStatus: 'RESOLVED_CLEAN', note: '' });
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Trung Tâm Kiểm Soát Rủi Ro & Gian Lận</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Giám sát hành vi bất thường, phát hiện cụm thiết bị ảo, farm referral và bảo vệ quỹ cashback.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportCSV('Risk_Cases_Audit')}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-700 flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Xuất hồ sơ rủi ro</span>
          </button>
        </div>
      </div>

      {/* Principle Callout */}
      <div className="bg-red-50/80 border border-red-200 rounded-xl p-3.5 text-xs flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
        <div>
          <div className="font-semibold text-red-950">
            Nguyên tắc đánh giá rủi ro đa chiều (Multi-signal Fraud Analysis)
          </div>
          <p className="text-slate-600 mt-0.5 leading-relaxed">
            Hệ thống không kết luận gian lận chỉ từ một tín hiệu đơn lẻ (như IP công cộng hoặc mạng Wi-Fi quán cafe). Nhân viên Risk thẩm định kết hợp: Dấu vân tay thiết bị (Fingerprint), phương thức thanh toán, tỷ lệ hủy đơn bất thường và lịch sử đối soát từ sàn thương mại điện tử.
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
              placeholder="Tìm theo mã RSK, đối tượng, loại vi phạm..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={severityFilter}
            onChange={e => setSeverityFilter(e.target.value as any)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 outline-none"
          >
            <option value="ALL">Mọi mức độ rủi ro</option>
            <option value="CRITICAL">CRITICAL (Nghiêm trọng)</option>
            <option value="HIGH">HIGH (Cao)</option>
            <option value="MEDIUM">MEDIUM (Trung bình)</option>
            <option value="LOW">LOW (Thấp)</option>
          </select>
        </div>
      </div>

      {/* Cases Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Mã Hồ Sơ & Mức Độ</th>
                <th className="py-3 px-3">Đối tượng liên quan</th>
                <th className="py-3 px-3">Tín hiệu cảnh báo</th>
                <th className="py-3 px-3 text-right">Số tiền rủi ro</th>
                <th className="py-3 px-3">Chuyên viên phụ trách</th>
                <th className="py-3 px-3">Trạng thái xử lý</th>
                <th className="py-3 px-4 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-normal">
              {filteredCases.map(c => (
                <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-mono font-bold text-slate-900">{c.id}</div>
                    <div className="mt-1">
                      {c.severity === 'CRITICAL' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-red-100 text-red-800 rounded">
                          CRITICAL
                        </span>
                      )}
                      {c.severity === 'HIGH' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-100 text-amber-800 rounded">
                          HIGH
                        </span>
                      )}
                      {c.severity === 'MEDIUM' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-100 text-blue-800 rounded">
                          MEDIUM
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-900">{c.entityName}</div>
                    <span className="font-mono text-[10px] text-slate-600">
                      {c.entityType}: {c.entityId}
                    </span>
                  </td>

                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-800">{c.signalType}</div>
                    <p className="text-[11px] text-slate-600 line-clamp-1 mt-0.5 max-w-sm">
                      {c.description}
                    </p>
                  </td>

                  <td className="py-3 px-3 text-right font-mono font-bold text-red-600 text-sm">
                    {c.relatedAmount.toLocaleString('vi-VN')} đ
                  </td>

                  <td className="py-3 px-3 text-slate-700">
                    <div>{c.assignedTo}</div>
                    <div className="text-[10px] text-slate-600">{c.detectedAt}</div>
                  </td>

                  <td className="py-3 px-3">
                    {c.status === 'FROZEN' && (
                      <span className="text-[11px] font-semibold text-red-700 flex items-center gap-1">
                        <Lock className="w-3 h-3 text-red-500" /> Tạm giữ tiền
                      </span>
                    )}
                    {c.status === 'INVESTIGATING' && (
                      <span className="text-[11px] font-semibold text-amber-700 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-500" /> Đang điều tra
                      </span>
                    )}
                    {c.status === 'PENALIZED' && (
                      <span className="text-[11px] font-semibold text-slate-700 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3 text-red-600" /> Đã xử phạt
                      </span>
                    )}
                    {c.status === 'RESOLVED_CLEAN' && (
                      <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3 text-emerald-500" /> Không vi phạm
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => setSelectedCase(c)}
                      className="px-2.5 py-1 text-[11px] font-medium text-blue-700 hover:bg-blue-50 rounded border border-blue-200 transition-colors"
                    >
                      Hồ sơ bằng chứng
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Risk Case Detail Modal */}
      {selectedCase && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-lg p-5 text-xs space-y-4">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <span className="font-mono text-xs text-red-600 font-bold">{selectedCase.id}</span>
                <h3 className="text-base font-bold text-slate-900">{selectedCase.entityName}</h3>
              </div>
              <button
                onClick={() => setSelectedCase(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-red-50/60 border border-red-200 rounded-lg">
                <div className="font-semibold text-red-950 mb-1">Hành vi nghi vấn được phát hiện:</div>
                <p className="text-[11px] text-red-900 leading-relaxed">
                  {selectedCase.description}
                </p>
                <div className="mt-2 text-[11px] text-red-800 font-semibold font-mono">
                  Số tiền bị ảnh hưởng: {selectedCase.relatedAmount.toLocaleString('vi-VN')} đ
                </div>
              </div>

              {selectedCase.resolutionNote && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-700">
                  <div className="font-semibold text-slate-900 mb-1">Kết luận kiểm tra:</div>
                  <p className="text-[11px] leading-relaxed">{selectedCase.resolutionNote}</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <span className="text-[11px] text-slate-500">
                Trạng thái: <strong>{selectedCase.status}</strong>
              </span>

              <div className="flex items-center gap-2">
                {selectedCase.status !== 'PENALIZED' && selectedCase.status !== 'RESOLVED_CLEAN' && (
                  <>
                    <button
                      onClick={() => handleOpenResolution(selectedCase, 'RESOLVED_CLEAN')}
                      className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded transition-colors"
                    >
                      Giải phóng / Đóng sạch
                    </button>
                    <button
                      onClick={() => handleOpenResolution(selectedCase, 'PENALIZED')}
                      className="px-2.5 py-1.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded transition-colors"
                    >
                      Xử phạt & Thu hồi
                    </button>
                  </>
                )}
                <button
                  onClick={() => setSelectedCase(null)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded hover:bg-slate-200 transition-colors"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Resolution Confirmation Modal */}
      {actionModal.open && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-md p-5 text-xs space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              <span>Ghi nhận kết luận xử lý Risk Case</span>
            </div>

            <p className="text-slate-600">
              Hành động này sẽ cập nhật trạng thái hồ sơ sang{' '}
              <strong className="text-slate-900">{actionModal.targetStatus}</strong>.
            </p>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Kết luận và căn cứ bằng chứng (*Bắt buộc):
              </label>
              <textarea
                rows={3}
                placeholder="Nhập chi tiết căn cứ (ví dụ: Khách hàng cung cấp hóa đơn mua sắm khớp thông tin, hoặc xác nhận đơn hàng bị hoàn trả không phát sinh doanh thu)..."
                value={actionModal.note}
                onChange={e => setActionModal(prev => ({ ...prev, note: e.target.value }))}
                className="w-full p-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:border-blue-500 outline-none text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setActionModal({ open: false, caseItem: null, targetStatus: 'RESOLVED_CLEAN', note: '' })}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handleConfirmResolution}
                className="px-3 py-1.5 font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition-colors"
              >
                Lưu kết luận thẩm định
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
