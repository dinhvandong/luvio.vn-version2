import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { ReviewItem } from '../../types/admin';
import {
  MessageSquare,
  Search,
  Star,
  CheckCircle,
  XCircle,
  AlertTriangle,
  FileSpreadsheet
} from 'lucide-react';

export const ModerationTab: React.FC = () => {
  const { reviews, updateReviewStatus, exportCSV } = useAdmin();
  const [statusFilter, setStatusFilter] = useState<'ALL' | ReviewItem['status']>('ALL');

  const filteredReviews = reviews.filter(r => {
    if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Kiểm Duyệt Nội Dung & Đánh Giá</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Duyệt đánh giá của khách hàng, ngăn chặn spam link độc hại và bảo vệ thương hiệu đối tác.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportCSV('Reviews_Export')}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-700 flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Xuất file</span>
          </button>
        </div>
      </div>

      <div className="bg-white p-3.5 border border-slate-200 rounded-xl shadow-2xs flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as any)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 outline-none"
          >
            <option value="ALL">Mọi trạng thái kiểm duyệt</option>
            <option value="PENDING">PENDING (Chờ duyệt)</option>
            <option value="APPROVED">APPROVED (Đã hiển thị)</option>
            <option value="HIDDEN_SPAM">HIDDEN_SPAM (Đã ẩn vi phạm)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredReviews.map(r => (
          <div
            key={r.id}
            className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between text-xs space-y-3"
          >
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-semibold text-slate-900">{r.userName}</span>
                <div className="flex text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${i < r.rating ? 'fill-amber-400' : 'text-slate-200'}`}
                    />
                  ))}
                </div>
              </div>

              <div className="text-[11px] text-blue-700 font-medium mb-2">
                Đánh giá cửa hàng: {r.partnerName}
              </div>

              <p className="text-slate-700 leading-relaxed bg-slate-50 p-2.5 rounded border border-slate-100">
                &ldquo;{r.comment}&rdquo;
              </p>

              {r.moderatorNote && (
                <div className="mt-2 text-[10px] text-red-600 bg-red-50 p-1.5 rounded">
                  Ghi chú kiểm duyệt: {r.moderatorNote}
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[10px] text-slate-600">{r.createdAt}</span>

              {r.status === 'PENDING' ? (
                <div className="flex gap-1.5">
                  <button
                    onClick={() => updateReviewStatus(r.id, 'APPROVED')}
                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-medium text-[11px] transition-colors"
                  >
                    Duyệt hiển thị
                  </button>
                  <button
                    onClick={() => updateReviewStatus(r.id, 'HIDDEN_SPAM', 'Nội dung vi phạm tiêu chuẩn')}
                    className="px-2.5 py-1 bg-red-50 text-red-700 hover:bg-red-100 rounded font-medium text-[11px] border border-red-200 transition-colors"
                  >
                    Ẩn Spam
                  </button>
                </div>
              ) : (
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                    r.status === 'APPROVED'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {r.status}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
