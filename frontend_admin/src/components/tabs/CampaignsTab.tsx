import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { CampaignItem, CampaignStatus } from '../../types/admin';
import {
  Tag,
  Search,
  Plus,
  Clock,
  CheckCircle,
  AlertTriangle,
  Calendar,
  DollarSign,
  ShieldCheck,
  FileSpreadsheet,
  X,
  Play,
  Pause
} from 'lucide-react';

export const CampaignsTab: React.FC = () => {
  const { campaigns, approveCampaign, toggleCampaignStatus, exportCSV, showToast, currentStaff } = useAdmin();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | CampaignStatus>('ALL');
  const [selectedCampaign, setSelectedCampaign] = useState<CampaignItem | null>(null);
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const canManageCampaigns = currentStaff.permissions.canEdit || currentStaff.permissions.canApproveFinancial;

  const handleApproveCampaign = async (campaign: CampaignItem) => {
    if (!canManageCampaigns) {
      showToast('Vai trò của bạn không có quyền phê duyệt hoặc kích hoạt chiến dịch.', 'error');
      return;
    }
    setSubmittingId(campaign.id);
    const ok = await approveCampaign(campaign.id);
    setSubmittingId(null);
    if (ok && selectedCampaign && selectedCampaign.id === campaign.id) {
      setSelectedCampaign(prev => (prev ? { ...prev, status: 'ACTIVE' } : null));
    }
  };

  const handleToggleCampaignStatus = async (campaign: CampaignItem) => {
    if (!canManageCampaigns) {
      showToast('Vai trò của bạn không có quyền thay đổi trạng thái chiến dịch.', 'error');
      return;
    }
    const nextStatus: CampaignStatus = campaign.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    setSubmittingId(campaign.id);
    const ok = await toggleCampaignStatus(campaign.id, nextStatus);
    setSubmittingId(null);
    if (ok && selectedCampaign && selectedCampaign.id === campaign.id) {
      setSelectedCampaign(prev => (prev ? { ...prev, status: nextStatus } : null));
    }
  };

  const filteredCampaigns = campaigns.filter(c => {
    if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.partnerName.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Chiến Dịch & Cơ Chế Ưu Đãi</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Cấu hình tỷ lệ hoàn tiền cashback, hoa hồng đối tác, kiểm soát trần ngân sách và thời gian holding.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportCSV('Campaigns_List')}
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
              placeholder="Tìm theo tên chiến dịch, mã, đối tác..."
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
            <option value="ALL">Mọi trạng thái</option>
            <option value="ACTIVE">Đang chạy</option>
            <option value="PENDING_APPROVAL">Chờ duyệt</option>
            <option value="PAUSED">Tạm dừng</option>
            <option value="EXPIRED">Đã hết hạn</option>
          </select>
        </div>
      </div>

      {/* Mandatory Budget Control Callout */}
      <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3.5 text-xs flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <div className="font-semibold text-blue-950">
            Kiểm soát tài chính bắt buộc trước khi bật chiến dịch (Pre-flight Budget Guard)
          </div>
          <p className="text-slate-600 mt-0.5 leading-relaxed">
            Hệ thống tự động rà soát nguồn tài trợ và ngân sách trần. Nếu tổng nghĩa vụ dự kiến vượt nguồn tiền hợp lệ đã ký kết, chiến dịch sẽ tự động dừng phân bổ mã và kích hoạt trạng thái cảnh báo đến bộ phận Tài chính.
          </p>
        </div>
      </div>

      {/* Campaigns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCampaigns.map(c => {
          const usedPct = Math.round((c.usedBudget / c.totalBudget) * 100);
          const remainingBudget = c.totalBudget - c.usedBudget;

          return (
            <div
              key={c.id}
              className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs hover:border-slate-300 transition-all flex flex-col justify-between text-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className="text-[10px] font-semibold text-blue-700 uppercase tracking-wider block">
                      {c.partnerName} · {c.category}
                    </span>
                    <h3 className="font-bold text-slate-900 text-sm mt-0.5 line-clamp-1">
                      {c.name}
                    </h3>
                  </div>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded shrink-0 ${
                      c.status === 'ACTIVE'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : c.status === 'PAUSED'
                        ? 'bg-slate-100 text-slate-700 border border-slate-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {c.status === 'ACTIVE'
                      ? 'Đang chạy'
                      : c.status === 'PENDING_APPROVAL'
                      ? 'Chờ duyệt'
                      : c.status === 'PAUSED'
                      ? 'Tạm dừng'
                      : c.status === 'EXPIRED'
                      ? 'Đã hết hạn'
                      : c.status}
                  </span>
                </div>

                <p className="text-slate-600 text-[11px] line-clamp-2 mb-3">
                  {c.description}
                </p>

                {/* Key Rates strip */}
                <div className="grid grid-cols-3 gap-2 p-2.5 bg-slate-50 border border-slate-100 rounded-lg mb-3 text-center">
                  <div>
                    <span className="text-[10px] text-slate-600 block">Hoàn tiền (B)</span>
                    <span className="font-bold text-orange-600 text-xs font-mono">
                      {(c.cashbackRate * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-600 block">Hoa hồng (C)</span>
                    <span className="font-bold text-blue-700 text-xs font-mono">
                      {(c.partnerCommissionRate * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-600 block">Holding</span>
                    <span className="font-bold text-slate-800 text-xs font-mono">
                      {c.holdingDays} ngày
                    </span>
                  </div>
                </div>

                {/* Budget Utilization Bar */}
                <div className="space-y-1 mb-3">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Ngân sách đã dùng:</span>
                    <span className="font-mono font-semibold text-slate-800">
                      {usedPct}% ({(c.usedBudget / 1000000).toFixed(0)}Tr / {(c.totalBudget / 1000000).toFixed(0)}Tr)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        usedPct > 90 ? 'bg-red-500' : usedPct > 75 ? 'bg-amber-500' : 'bg-blue-600'
                      }`}
                      style={{ width: `${Math.min(100, usedPct)}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-slate-600 text-right">
                    Còn lại: <span className="font-mono font-medium">{remainingBudget.toLocaleString('vi-VN')} đ</span>
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-slate-600 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {c.startDate} - {c.endDate}
                </span>

                <button
                  onClick={() => setSelectedCampaign(c)}
                  className="px-2.5 py-1 text-[11px] font-medium text-blue-700 hover:bg-blue-50 rounded border border-blue-200 transition-colors"
                >
                  Chi tiết & Quy tắc
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Campaign Detail Modal */}
      {selectedCampaign && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-lg p-5 text-xs space-y-4">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <span className="text-[10px] font-bold text-blue-700 uppercase">
                  {selectedCampaign.partnerName} · {selectedCampaign.code}
                </span>
                <h3 className="text-base font-bold text-slate-900">{selectedCampaign.name}</h3>
              </div>
              <button
                onClick={() => setSelectedCampaign(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Tỷ lệ hoàn tiền Cashback (B):</span>
                  <strong className="text-orange-600 font-mono">{(selectedCampaign.cashbackRate * 100).toFixed(1)}% GMV</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Hoa hồng đối tác tài trợ (C):</span>
                  <strong className="text-blue-700 font-mono">{(selectedCampaign.partnerCommissionRate * 100).toFixed(1)}% GMV</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tỷ lệ trích thưởng Referral F1 (R):</span>
                  <strong className="text-purple-700 font-mono">{(selectedCampaign.referralRate * 100).toFixed(0)}% của Hoa hồng ròng</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Giới hạn hoàn tối đa / đơn:</span>
                  <strong className="font-mono text-slate-900">{selectedCampaign.maxPerOrder.toLocaleString('vi-VN')} đ</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Thời gian giữ an toàn (Holding):</span>
                  <strong className="font-mono text-slate-900">{selectedCampaign.holdingDays} ngày</strong>
                </div>
              </div>

              <div>
                <div className="font-semibold text-slate-800 mb-1">Mô tả và Điều kiện áp dụng:</div>
                <p className="text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded border border-slate-100">
                  {selectedCampaign.description}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
              <span className="text-[11px] text-slate-500">
                Trạng thái: <strong className="text-slate-800">{selectedCampaign.status}</strong>
              </span>
              <div className="flex items-center gap-2">
                {selectedCampaign.status === 'PENDING_APPROVAL' || selectedCampaign.status === 'DRAFT' ? (
                  <button
                    type="button"
                    disabled={submittingId === selectedCampaign.id}
                    onClick={() => void handleApproveCampaign(selectedCampaign)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-medium rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Duyệt & Kích hoạt</span>
                  </button>
                ) : selectedCampaign.status === 'ACTIVE' ? (
                  <button
                    type="button"
                    disabled={submittingId === selectedCampaign.id}
                    onClick={() => void handleToggleCampaignStatus(selectedCampaign)}
                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white font-medium rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Pause className="w-3.5 h-3.5" />
                    <span>Tạm dừng chiến dịch</span>
                  </button>
                ) : selectedCampaign.status === 'PAUSED' ? (
                  <button
                    type="button"
                    disabled={submittingId === selectedCampaign.id}
                    onClick={() => void handleToggleCampaignStatus(selectedCampaign)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-medium rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Tiếp tục chạy</span>
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={() => setSelectedCampaign(null)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
