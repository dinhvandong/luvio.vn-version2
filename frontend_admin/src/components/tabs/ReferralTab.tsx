import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import {
  Share2,
  Search,
  Users,
  ShieldAlert,
  CheckCircle,
  Clock,
  ArrowRight,
  FileSpreadsheet,
  AlertTriangle
} from 'lucide-react';

export const ReferralTab: React.FC = () => {
  const { referrals, exportCSV, showToast } = useAdmin();
  const [search, setSearch] = useState('');

  const filteredReferrals = referrals.filter(r => {
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        r.referrerName.toLowerCase().includes(q) ||
        r.refereeName.toLowerCase().includes(q) ||
        r.referrerCode.toLowerCase().includes(q) ||
        r.attributionSource.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Referral & Hoa Hồng Giới Thiệu (F1 Trực Tiếp)</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Quản trị mạng lưới liên kết 1 cấp, cơ chế phân bổ 20% Net Commission và phòng chống gian lận tự giới thiệu.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportCSV('Referral_Attribution_Data')}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-700 flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Xuất dữ liệu referral</span>
          </button>
        </div>
      </div>

      {/* MVP 1-Tier Constitution Banner */}
      <div className="bg-purple-50/70 border border-purple-200 rounded-xl p-4 text-xs">
        <div className="flex items-center gap-2 font-bold text-purple-950 mb-1">
          <Share2 className="w-4 h-4 text-purple-600" />
          <span>Chính sách Referral Luvio: Giới thiệu trực tiếp 1 cấp (Không đa cấp / Tuyển dụng)</span>
        </div>
        <p className="text-slate-600 leading-relaxed text-[11px]">
          Luvio chỉ phát sinh hoa hồng khi người được giới thiệu (F1) phát sinh <strong>giao dịch tiêu dùng hợp lệ</strong> có hoa hồng ròng thực tế từ đối tác. Tuyệt đối không phát sinh tiền chỉ vì đăng ký tài khoản hoặc lôi kéo người tham gia. Quyền lợi Lifetime là có điều kiện, gắn liền với tính hợp lệ của đơn hàng.
        </p>
      </div>

      {/* Filter Row */}
      <div className="bg-white p-3.5 border border-slate-200 rounded-xl shadow-2xs flex items-center justify-between gap-3 text-xs">
        <div className="relative w-full max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm theo người giới thiệu, mã REF, người được mời..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 outline-none"
          />
        </div>
      </div>

      {/* Referrals Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Người giới thiệu (F0)</th>
                <th className="py-3 px-3">Mã Referral</th>
                <th className="py-3 px-3">Người được mời (F1)</th>
                <th className="py-3 px-3">Nguồn gán (Attribution)</th>
                <th className="py-3 px-3 text-right">Số đơn hợp lệ</th>
                <th className="py-3 px-3 text-right">Hoa hồng tích lũy</th>
                <th className="py-3 px-4 text-center">Trạng thái gắn kết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-normal">
              {filteredReferrals.map(r => (
                <tr
                  key={r.id}
                  className={`hover:bg-slate-50/80 transition-colors ${
                    r.status === 'FLAGGED_SELF_REFERRAL' ? 'bg-red-50/25' : ''
                  }`}
                >
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900">{r.referrerName}</div>
                    <div className="font-mono text-[11px] text-slate-600">{r.referrerId}</div>
                  </td>

                  <td className="py-3 px-3 font-mono font-bold text-blue-700">
                    {r.referrerCode}
                  </td>

                  <td className="py-3 px-3">
                    <div className="font-medium text-slate-800">{r.refereeName}</div>
                    <div className="text-[10px] text-slate-600">{r.refereeEmail}</div>
                  </td>

                  <td className="py-3 px-3 text-slate-700">
                    <div>{r.attributionSource}</div>
                    <div className="text-[10px] text-slate-600">Gắn ngày: {r.boundAt}</div>
                  </td>

                  <td className="py-3 px-3 text-right font-mono font-semibold text-slate-900">
                    {r.totalQualifiedOrders} đơn
                  </td>

                  <td className="py-3 px-3 text-right font-mono font-bold text-purple-700 text-sm">
                    +{r.totalCommissionGenerated.toLocaleString('vi-VN')} đ
                  </td>

                  <td className="py-3 px-4 text-center">
                    {r.status === 'ACTIVE' ? (
                      <span className="text-[11px] font-semibold text-emerald-700 flex items-center justify-center gap-1">
                        <CheckCircle className="w-3 h-3 text-emerald-500" /> Hợp lệ
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-red-700 flex items-center justify-center gap-1">
                        <AlertTriangle className="w-3 h-3 text-red-500" /> Cảnh báo tự giới thiệu
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
