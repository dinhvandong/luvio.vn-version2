import React, { useState, useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { TicketItem } from '../../types/admin';
import {
  Search,
  Clock,
  CheckCircle,
  Send,
  Lock,
  FileSpreadsheet,
  X
} from 'lucide-react';

export const TicketsTab: React.FC = () => {
  const { tickets, updateTicketStatus, exportCSV, showToast } = useAdmin();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | TicketItem['status']>('ALL');
  const [selectedTicket, setSelectedTicket] = useState<TicketItem | null>(null);

  // Reply state
  const [replyText, setReplyText] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);

  useEffect(() => {
    if (!selectedTicket) return;
    const latest = tickets.find(t => t.id === selectedTicket.id);
    if (latest) {
      setSelectedTicket(latest);
    }
  }, [tickets, selectedTicket?.id]);

  const filteredTickets = tickets.filter(t => {
    if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        t.code.toLowerCase().includes(q) ||
        t.senderName.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        (t.relatedOrderId && t.relatedOrderId.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleSendReply = async () => {
    if (!selectedTicket) return;
    if (!replyText.trim()) {
      showToast('Vui lòng nhập nội dung phản hồi!', 'warning');
      return;
    }

    const nextStatus = isInternalNote ? selectedTicket.status : 'WAITING_CUSTOMER';
    const ok = await updateTicketStatus(selectedTicket.id, nextStatus, replyText, isInternalNote);
    if (ok) {
      setReplyText('');
    }
  };

  const handleResolveTicket = async (ticket: TicketItem) => {
    await updateTicketStatus(ticket.id, 'RESOLVED', 'Đã xử lý xong khiếu nại của khách hàng.', true);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Hỗ Trợ & Xử Lý Khiếu Nại (Tickets CSKH)</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Tiếp nhận khiếu nại sai lệch cashback, đơn hàng thất lạc, giám sát SLA và ghi chú nội bộ bảo mật.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportCSV('Support_Tickets_Log')}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-700 flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Xuất file</span>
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
              placeholder="Tìm theo mã ticket, tên khách, đơn hàng..."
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
            <option value="ALL">Mọi trạng thái ticket</option>
            <option value="NEW">Mới tiếp nhận</option>
            <option value="IN_PROGRESS">Đang xử lý</option>
            <option value="WAITING_CUSTOMER">Chờ khách phản hồi</option>
            <option value="RESOLVED">Đã giải quyết</option>
          </select>
        </div>
      </div>

      {/* Tickets List */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Mã Ticket & Ưu tiên</th>
                <th className="py-3 px-3">Người gửi</th>
                <th className="py-3 px-3">Chủ đề khiếu nại</th>
                <th className="py-3 px-3">Đơn hàng liên quan</th>
                <th className="py-3 px-3">SLA Cam kết</th>
                <th className="py-3 px-3">Trạng thái</th>
                <th className="py-3 px-4 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-normal">
              {filteredTickets.map(t => (
                <tr key={t.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-mono font-bold text-slate-900">{t.code}</div>
                    <div className="mt-1">
                      {t.priority === 'HIGH' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-red-100 text-red-800 rounded">
                          HIGH
                        </span>
                      )}
                      {t.priority === 'MEDIUM' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-100 text-blue-800 rounded">
                          MEDIUM
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-900">{t.senderName}</div>
                    <div className="text-[10px] text-slate-600">{t.senderType}</div>
                  </td>

                  <td className="py-3 px-3">
                    <div className="font-medium text-slate-800 line-clamp-1">{t.subject}</div>
                    <div className="text-[10px] text-slate-600 font-mono mt-0.5">Nhóm: {t.category}</div>
                  </td>

                  <td className="py-3 px-3 font-mono text-blue-700">
                    {t.relatedOrderId || '—'}
                  </td>

                  <td className="py-3 px-3">
                    <span className="text-amber-800 font-medium flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-500" /> Còn {t.slaHoursLeft}h
                    </span>
                  </td>

                  <td className="py-3 px-3">
                    {t.status === 'IN_PROGRESS' && (
                      <span className="text-[11px] font-semibold text-blue-700">Đang xử lý</span>
                    )}
                    {t.status === 'NEW' && (
                      <span className="text-[11px] font-semibold text-amber-700">Mới tiếp nhận</span>
                    )}
                    {t.status === 'RESOLVED' && (
                      <span className="text-[11px] font-semibold text-emerald-700">Đã giải quyết</span>
                    )}
                  </td>

                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => setSelectedTicket(t)}
                      className="px-2.5 py-1 text-[11px] font-medium text-blue-700 hover:bg-blue-50 rounded border border-blue-200 transition-colors"
                    >
                      Mở xử lý
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ticket Details Drawer / Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden text-xs">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <span className="font-mono text-xs text-blue-700 font-semibold">{selectedTicket.code}</span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">{selectedTicket.subject}</h3>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Khách hàng: {selectedTicket.senderName} · Phụ trách: {selectedTicket.assignedStaff}
                </div>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Conversation Thread */}
            <div className="p-4 overflow-y-auto flex-1 space-y-3 bg-slate-50/50">
              {selectedTicket.messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-lg border text-xs ${
                    m.isInternalNote
                      ? 'bg-amber-50 border-amber-200 text-amber-950 ml-4'
                      : m.isStaff
                      ? 'bg-blue-50 border-blue-200 text-blue-950 ml-4'
                      : 'bg-white border-slate-200 text-slate-800 mr-4'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1 pb-1 border-b border-slate-200/50">
                    <span className="font-bold flex items-center gap-1.5">
                      {m.isInternalNote && <Lock className="w-3 h-3 text-amber-600" />}
                      {m.sender}
                      {m.isInternalNote && <span className="text-[10px] text-amber-700 font-normal">(Ghi chú nội bộ - Khách không thấy)</span>}
                    </span>
                    <span className="text-[10px] text-slate-600">{m.timestamp}</span>
                  </div>
                  <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>
                </div>
              ))}
            </div>

            {/* Reply Composer */}
            <div className="p-3 border-t border-slate-200 bg-white space-y-2">
              <div className="flex items-center gap-3 text-[11px]">
                <label className="flex items-center gap-1.5 cursor-pointer font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={isInternalNote}
                    onChange={e => setIsInternalNote(e.target.checked)}
                    className="rounded text-blue-600"
                  />
                  <span>Đăng dưới dạng Ghi chú nội bộ (Staff Internal Note)</span>
                </label>
              </div>

              <div className="flex gap-2">
                <textarea
                  rows={2}
                  placeholder={
                    isInternalNote
                      ? 'Nhập ghi chú kỹ thuật trao đổi giữa các nhân viên Luvio...'
                      : 'Nhập nội dung phản hồi chính thức gửi cho khách hàng...'
                  }
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  className={`flex-1 p-2 border rounded-lg outline-none text-xs ${
                    isInternalNote ? 'bg-amber-50/40 border-amber-300' : 'bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500'
                  }`}
                />
                <button
                  onClick={handleSendReply}
                  className="px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center gap-1.5 transition-colors shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Gửi</span>
                </button>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={() => handleResolveTicket(selectedTicket)}
                  className="text-[11px] font-medium text-emerald-700 hover:underline flex items-center gap-1"
                >
                  <CheckCircle className="w-3.5 h-3.5" /> Đánh dấu đã giải quyết (Resolve)
                </button>
                <button
                  onClick={() => setSelectedTicket(null)}
                  className="text-[11px] text-slate-500 hover:underline"
                >
                  Đóng cửa sổ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
