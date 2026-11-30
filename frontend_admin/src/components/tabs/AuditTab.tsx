import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { AuditLogItem } from '../../types/admin';
import {
  FileClock,
  Search,
  Filter,
  ShieldCheck,
  CheckCircle,
  FileSpreadsheet,
  Terminal,
  X
} from 'lucide-react';

export const AuditTab: React.FC = () => {
  const { auditLogs, exportCSV } = useAdmin();

  const [search, setSearch] = useState('');
  const [entityFilter, setEntityFilter] = useState<string>('ALL');
  const [selectedLog, setSelectedLog] = useState<AuditLogItem | null>(null);

  const filteredLogs = auditLogs.filter(log => {
    if (entityFilter !== 'ALL' && log.entityType !== entityFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        log.id.toLowerCase().includes(q) ||
        log.actorName.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.entityId.toLowerCase().includes(q) ||
        log.reason.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Nhật Ký Kiểm Toán Hoạt Động (Audit Log)</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Lưu vết truy nguyên mọi hành động nhạy cảm của nhân sự: Người thực hiện, IP, dữ liệu Trước/Sau và lý do bắt buộc.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportCSV('Audit_Log_Archive')}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-700 flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Xuất toàn bộ Log</span>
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
              placeholder="Tìm theo Actor, Action, Entity ID, Lý do..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={entityFilter}
            onChange={e => setEntityFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 outline-none"
          >
            <option value="ALL">Mọi đối tượng tác động</option>
            <option value="PAYOUT">PAYOUT (Chi trả tiền)</option>
            <option value="TRANSACTION">TRANSACTION (Giao dịch/Bút toán đảo)</option>
            <option value="USER">USER (Khóa/Mở tài khoản)</option>
            <option value="CAMPAIGN">CAMPAIGN (Kích hoạt chiến dịch)</option>
            <option value="RISK_CASE">RISK_CASE (Thẩm định gian lận)</option>
          </select>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Thời gian & IP</th>
                <th className="py-3 px-3">Người thao tác (Actor)</th>
                <th className="py-3 px-3">Hành động ghi nhận</th>
                <th className="py-3 px-3">Đối tượng tác động</th>
                <th className="py-3 px-3">Lý do nghiệp vụ bắt buộc</th>
                <th className="py-3 px-4 text-center">Chi tiết Payload</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-normal">
              {filteredLogs.map(log => (
                <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-mono text-slate-900 font-semibold">{log.timestamp}</div>
                    <div className="font-mono text-[10px] text-slate-500">IP: {log.ipAddress}</div>
                  </td>

                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-900">{log.actorName}</div>
                    <div className="text-[10px] text-blue-700 font-mono">{log.actorRole}</div>
                  </td>

                  <td className="py-3 px-3 font-mono font-bold text-slate-800">
                    {log.action}
                  </td>

                  <td className="py-3 px-3">
                    <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide block">
                      {log.entityType}
                    </span>
                    <span className="font-mono font-medium text-slate-900">{log.entityId}</span>
                  </td>

                  <td className="py-3 px-3 text-slate-700">
                    <p className="line-clamp-2 leading-snug">{log.reason}</p>
                  </td>

                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => setSelectedLog(log)}
                      className="px-2 py-1 text-[11px] font-medium text-blue-700 hover:bg-blue-50 rounded border border-blue-200 transition-colors"
                    >
                      So sánh Diff
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Diff Inspector Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-xl p-5 text-xs space-y-4">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <span className="font-mono text-xs text-blue-700 font-semibold">{selectedLog.id}</span>
                <h3 className="text-base font-bold text-slate-900">{selectedLog.action}</h3>
                <span className="text-[11px] text-slate-500">
                  Thực hiện bởi {selectedLog.actorName} ({selectedLog.actorRole}) lúc {selectedLog.timestamp}
                </span>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800">
              <strong className="block text-slate-900 mb-0.5">Lý do ghi log:</strong>
              {selectedLog.reason}
            </div>

            {/* Before vs After comparison */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="font-bold text-slate-700 block mb-1">Dữ liệu Trước (Before)</span>
                <pre className="p-2.5 bg-slate-900 text-slate-200 font-mono text-[10px] rounded-lg overflow-x-auto max-h-40">
                  {selectedLog.beforeValue || 'None / Khởi tạo'}
                </pre>
              </div>

              <div>
                <span className="font-bold text-emerald-700 block mb-1">Dữ liệu Sau (After)</span>
                <pre className="p-2.5 bg-slate-900 text-emerald-300 font-mono text-[10px] rounded-lg overflow-x-auto max-h-40">
                  {selectedLog.afterValue || 'None'}
                </pre>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-3 py-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg transition-colors font-medium"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
