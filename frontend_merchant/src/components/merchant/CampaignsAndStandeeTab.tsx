import React, { useState } from 'react';
import { Campaign, CommissionPolicy, StoreBranch } from '../../types/merchant';
import {
  Tag,
  QrCode,
  Plus,
  Pause,
  Play,
  Printer,
  Download,
  Zap,
  Calendar,
  Store,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { HighlandsLogo } from '../common/HighlandsLogo';

interface CampaignsAndStandeeTabProps {
  campaigns: Campaign[];
  policies: CommissionPolicy[];
  branches: StoreBranch[];
  onOpenNewCampaignModal: () => void;
  onToggleCampaignStatus: (campaignId: string) => void;
  onOpenStandeeModal: (branch?: StoreBranch) => void;
}

export const CampaignsAndStandeeTab: React.FC<CampaignsAndStandeeTabProps> = ({
  campaigns,
  policies,
  branches,
  onOpenNewCampaignModal,
  onToggleCampaignStatus,
  onOpenStandeeModal,
}) => {
  const [selectedBranchForStandee, setSelectedBranchForStandee] = useState(branches[0]?.id || 'STR-HL-001');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'PAUSED'>('ALL');
  const [showStandeeKit, setShowStandeeKit] = useState(true);

  const formatVnd = (val: number) => new Intl.NumberFormat('vi-VN').format(val) + '₫';
  const activeBranch = branches.find((b) => b.id === selectedBranchForStandee) || branches[0];

  const getBranchScopeLabel = (targetBranches: string[]) => {
    if (!targetBranches || targetBranches.length === 0 || targetBranches.includes('ALL')) {
      return `Tất cả ${branches.length} chi nhánh`;
    }
    if (targetBranches.length === 1) {
      const b = branches.find((item) => item.id === targetBranches[0]);
      return b ? `1 cửa hàng: ${b.name.replace('Highlands Coffee - ', '')}` : targetBranches[0];
    }
    const names = targetBranches
      .map((id) => branches.find((item) => item.id === id)?.name.replace('Highlands Coffee - ', '') || id)
      .join(', ');
    return `${targetBranches.length} cửa hàng: ${names}`;
  };

  const visibleCampaigns = campaigns.filter((c) => {
    if (statusFilter === 'ACTIVE') return c.status === 'ACTIVE';
    if (statusFilter === 'PAUSED') return c.status === 'PAUSED';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* SECTION 1: Header & Filters */}
      <div className="bg-white rounded-md p-5 border border-slate-300 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="p-2.5 rounded-sm bg-slate-900 text-white shrink-0">
            <Tag className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-lg font-extrabold text-slate-950 tracking-tight">
              Chiến Dịch Khuyến Mãi & Ưu Đãi Tại Quầy
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Tạo mới nhanh trên một bảng menu duy nhất, tùy chỉnh thời gian hiệu lực và chọn áp dụng cho 1, nhiều hoặc toàn bộ cửa hàng.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Simple Status Filter */}
          <div className="inline-flex border border-slate-300 rounded-sm overflow-hidden bg-slate-100 text-xs">
            {[
              { id: 'ALL', label: `Tất cả (${campaigns.length})` },
              { id: 'ACTIVE', label: 'Đang chạy' },
              { id: 'PAUSED', label: 'Tạm dừng' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id as any)}
                className={`px-3 py-1.5 font-semibold transition-colors cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-white text-slate-950 font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            onClick={onOpenNewCampaignModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded-sm transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tạo Chiến Dịch Mới</span>
          </button>
        </div>
      </div>

      {/* SECTION 2: Campaign Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleCampaigns.map((camp) => {
          const spentPercent = Math.min(Math.round((camp.currentSpent / camp.totalBudgetCap) * 100), 100);
          return (
            <div
              key={camp.id}
              className="bg-white rounded-md p-4 border border-slate-300 hover:border-slate-400 transition-colors flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                {/* Top row: Badge + Status toggle */}
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-sm text-[10px] font-mono font-bold bg-slate-100 text-slate-800 border border-slate-300 uppercase">
                    {camp.badge}
                  </span>

                  <button
                    onClick={() => onToggleCampaignStatus(camp.id)}
                    className={`px-2.5 py-1 rounded-sm text-[11px] font-mono font-bold border transition-colors flex items-center gap-1 cursor-pointer ${
                      camp.status === 'ACTIVE'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                        : 'bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200'
                    }`}
                  >
                    {camp.status === 'ACTIVE' ? (
                      <>
                        <Pause className="w-3 h-3" />
                        <span>Đang chạy</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3" />
                        <span>Tạm dừng</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Title */}
                <h3 className="font-extrabold text-slate-950 text-sm sm:text-base leading-snug">
                  {camp.title}
                </h3>

                {/* 2 Flat Rate Cells */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-[#f4f4f5] border border-slate-200 rounded-sm p-2.5">
                    <div className="text-[10px] font-bold text-slate-500 uppercase">Hoàn tiền khách</div>
                    <div className="text-lg font-black font-mono text-slate-950 mt-0.5">
                      {camp.cashbackRate}%
                    </div>
                  </div>
                  <div className="bg-[#f4f4f5] border border-slate-200 rounded-sm p-2.5">
                    <div className="text-[10px] font-bold text-slate-500 uppercase">Phí CPA đối tác</div>
                    <div className="text-lg font-black font-mono text-slate-950 mt-0.5">
                      {camp.commissionRate}%
                    </div>
                  </div>
                </div>

                {/* Key Info Lines */}
                <div className="space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-start gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-slate-500">Thời gian: </span>
                      <strong className="font-mono text-slate-900">
                        {camp.startDate} ➔ {camp.endDate}
                      </strong>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Store className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <span className="text-slate-500">Áp dụng: </span>
                      <span className="font-semibold text-slate-900">
                        {getBranchScopeLabel(camp.targetBranches)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
                    <span>Đơn tối thiểu: <strong className="font-mono text-slate-800">{formatVnd(camp.minOrderValue)}</strong></span>
                    <span>Trần hoàn: <strong className="font-mono text-slate-800">{formatVnd(camp.maxCashbackPerOrder)}</strong></span>
                  </div>

                  {camp.happyHourConfig && (
                    <div className="p-2 bg-amber-50 border border-amber-200 rounded-sm text-[11px] text-amber-900 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>
                        Giờ vàng {camp.happyHourConfig.startTime}–{camp.happyHourConfig.endTime} (hoàn{' '}
                        <strong>{camp.happyHourConfig.boostedRate}%</strong>)
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Budget Footer */}
              <div className="pt-3 border-t border-slate-200">
                <div className="flex items-center justify-between text-[11px] mb-1.5">
                  <span className="text-slate-500">Ngân sách đã dùng</span>
                  <span className="font-mono font-bold text-slate-900">
                    {formatVnd(camp.currentSpent)} / {formatVnd(camp.totalBudgetCap)}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-sm overflow-hidden">
                  <div
                    className={`h-full ${spentPercent > 80 ? 'bg-rose-600' : 'bg-slate-900'}`}
                    style={{ width: `${spentPercent}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* SECTION 3: Compact Commission Rates Strip */}
      <div className="bg-white rounded-md p-4 border border-slate-300 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Biểu phí chiết khấu chuẩn theo nhóm món ({policies[0]?.versionId || 'POL-HL-v2.1'})
          </div>
          <span className="text-[11px] text-slate-500">
            Áp dụng nguyên tắc bất hồi tố · Thông báo trước 07 ngày khi điều chỉnh giảm
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {policies[0]?.categoryRates?.map((item) => (
            <div key={item.category} className="p-3 rounded-sm border border-slate-200 bg-[#fafafa]">
              <div className="text-[11px] text-slate-500 truncate">{item.category}</div>
              <div className="text-lg font-black text-slate-950 font-mono mt-0.5">
                {item.rate}% <span className="text-xs font-sans font-normal text-slate-500">CPA</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 4: Collapsible Standee QR Kit */}
      <div className="bg-white rounded-md border border-slate-300 overflow-hidden">
        <button
          onClick={() => setShowStandeeKit(!showStandeeKit)}
          className="w-full px-5 py-3.5 bg-[#fafafa] hover:bg-slate-100 border-b border-slate-200 flex items-center justify-between text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <QrCode className="w-4 h-4 text-slate-800" />
            <div>
              <h3 className="text-sm font-extrabold text-slate-950">
                Bộ Ấn Phẩm Standee QR Tại Quầy (POS Kit)
              </h3>
              <p className="text-[11px] text-slate-500">
                Chọn chi nhánh để xem trước hoặc tải file in Standee để bàn A5 / Sticker 10x10 cm
              </p>
            </div>
          </div>
          {showStandeeKit ? (
            <ChevronUp className="w-4 h-4 text-slate-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          )}
        </button>

        {showStandeeKit && (
          <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5 flex justify-center">
              <div className="w-[250px] bg-gradient-to-b from-[#b91c1c] via-[#991b1b] to-[#7f1d1d] text-white rounded-xl p-5 shadow-lg border-2 border-slate-200 flex flex-col items-center text-center">
                <HighlandsLogo size={46} className="mb-2" />
                <div className="text-[10px] font-bold tracking-widest uppercase text-amber-300">
                  ƯU ĐÃI ĐỘC QUYỀN LUVIO
                </div>
                <div className="text-base font-extrabold text-white mt-0.5">HOÀN TIỀN TỚI 15%</div>

                <div className="mt-3 p-2.5 bg-white rounded-lg flex flex-col items-center">
                  <div className="w-28 h-28 bg-slate-900 p-1.5 rounded">
                    <div className="w-full h-full bg-white p-1 rounded-xs grid grid-cols-6 grid-rows-6 gap-0.5">
                      <div className="col-span-2 row-span-2 bg-slate-900 p-0.5">
                        <div className="w-full h-full bg-white p-0.5">
                          <div className="w-full h-full bg-slate-900" />
                        </div>
                      </div>
                      <div className="col-span-2 row-span-1 bg-slate-900" />
                      <div className="col-span-2 row-span-2 bg-slate-900 p-0.5">
                        <div className="w-full h-full bg-white p-0.5">
                          <div className="w-full h-full bg-slate-900" />
                        </div>
                      </div>
                      <div className="col-span-1 row-span-2 bg-slate-900" />
                      <div className="col-span-1 row-span-2 bg-slate-900" />
                      <div className="col-span-2 row-span-2 bg-slate-900 p-0.5">
                        <div className="w-full h-full bg-white p-0.5">
                          <div className="w-full h-full bg-slate-900" />
                        </div>
                      </div>
                      <div className="col-span-2 row-span-2 bg-slate-900" />
                      <div className="col-span-2 row-span-2 bg-slate-900" />
                    </div>
                  </div>
                  <div className="mt-1.5 text-[10px] font-mono font-bold text-slate-800">
                    {activeBranch.id}
                  </div>
                </div>
                <div className="mt-2.5 text-[10px] text-red-100 font-medium">
                  {activeBranch.name}
                </div>
              </div>
            </div>

            <div className="md:col-span-7 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Chọn chi nhánh để tạo mã Standee QR:
                </label>
                <select
                  value={selectedBranchForStandee}
                  onChange={(e) => setSelectedBranchForStandee(e.target.value)}
                  className="w-full sm:max-w-md text-xs font-semibold py-2 px-3 rounded-sm border border-slate-300 bg-white focus:outline-none focus:border-slate-900"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() => onOpenStandeeModal(activeBranch)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded-sm transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>In Standee Khổ A5</span>
                </button>

                <button
                  onClick={() => onOpenStandeeModal(activeBranch)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-bold text-xs rounded-sm transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-slate-600" />
                  <span>Tải Sticker 10x10 cm</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
