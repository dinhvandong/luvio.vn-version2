import React, { useState } from 'react';
import { Order, StoreBranch, StoreOperatingStatus, StorefrontProfile } from '../../types/merchant';
import { HighlandsLogo } from '../common/HighlandsLogo';
import {
  Plus,
  RefreshCw,
  QrCode,
  FileSpreadsheet,
  MapPin,
  Phone,
  Clock,
  UserCheck,
  ChevronDown,
  ChevronUp,
  Terminal,
  ArrowUpRight,
  SlidersHorizontal,
} from 'lucide-react';

interface StoreOverviewTabProps {
  orders: Order[];
  branches: StoreBranch[];
  selectedBranchId: string;
  onChangeBranch: (branchId: string) => void;
  storefrontProfile: StorefrontProfile;
  totalGmv: number;
  totalOrdersCount: number;
  totalCpa: number;
  isSyncing?: boolean;
  onSyncData?: () => void;
  onSaveStorefrontProfile: (updated: StorefrontProfile) => void;
  onSelectOrder: (order: Order) => void;
  onOpenWebhookModal: () => void;
  onOpenStandeeModal: (branch?: StoreBranch) => void;
  onOpenNewBranchModal: () => void;
  onChangeBranchStatus: (branchId: string, status: StoreOperatingStatus) => void;
  onSwitchToTab: (tabId: string) => void;
  onOpenCustomerPreview?: () => void;
}

export const StoreOverviewTab: React.FC<StoreOverviewTabProps> = ({
  orders,
  branches,
  selectedBranchId,
  onChangeBranch,
  storefrontProfile,
  isSyncing = false,
  onSyncData,
  onOpenWebhookModal,
  onOpenStandeeModal,
  onOpenNewBranchModal,
  onChangeBranchStatus,
  onSwitchToTab,
}) => {
  const [expandedInfoBranchId, setExpandedInfoBranchId] = useState<string | null>(null);

  const formatVnd = (value: number) => {
    return new Intl.NumberFormat('vi-VN').format(value) + '₫';
  };

  const formatNum = (value: number) => {
    return new Intl.NumberFormat('vi-VN').format(value);
  };

  const selectedBranch =
    selectedBranchId === 'ALL' ? null : branches.find((b) => b.id === selectedBranchId) || null;

  const openBranchesCount = branches.filter((b) => b.status === 'OPEN').length;
  const sortedBranches = [...branches].sort((a, b) => b.totalOrdersToday - a.totalOrdersToday);

  // Live metrics synchronized with selected branch or entire chain
  const displayedGmv = selectedBranch
    ? selectedBranch.todayGmv
    : branches.reduce((acc, b) => acc + b.todayGmv, 0);

  const displayedSettledOrders = selectedBranch
    ? selectedBranch.totalOrdersToday
    : branches.reduce((acc, b) => acc + b.totalOrdersToday, 0);

  const displayedCpa = Math.round(displayedGmv * 0.09);
  const avgOrderValue =
    displayedSettledOrders > 0 ? Math.round(displayedGmv / displayedSettledOrders) : 0;

  const displayedLedgerOrders = orders.length;
  const confirmedRate =
    orders.length > 0
      ? Math.round(
          (orders.filter((o) => o.status === 'CONFIRMED').length / orders.length) * 1000
        ) / 10
      : 98.2;

  return (
    <div className="space-y-5">
      {/* 1. Banner Lớn Màu Tối: Logo Thương Hiệu + Nút Điều Hành Chung */}
      <div className="bg-[#111318] border border-slate-800 rounded-md text-white p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* Logo & Brand */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-md bg-white p-1.5 flex items-center justify-center shrink-0 border border-slate-700">
              <HighlandsLogo size={54} />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-sm border border-emerald-800/70">
                  TRUNG TÂM DỮ LIỆU
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {openBranchesCount}/{branches.length} chi nhánh đang mở
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                Highlands Coffee
              </h1>

              <p className="text-xs text-slate-400 mt-0.5">
                {selectedBranch
                  ? `Đang lọc dữ liệu tại: ${selectedBranch.name}`
                  : `Đang hiển thị số liệu tổng hợp toàn chuỗi (${branches.length} chi nhánh)`}
              </p>
            </div>
          </div>

          {/* Global Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onSyncData}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-[#1c2029] hover:bg-[#252a36] border border-slate-700 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Đang đồng bộ...' : 'Đồng bộ dữ liệu'}</span>
            </button>

            <button
              onClick={onOpenNewBranchModal}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-white hover:bg-neutral-200 text-black text-xs font-bold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm chi nhánh</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Khu Vực Riêng: Các Ô Tên Chi Nhánh (Nằm riêng biệt, dồn toàn bộ thao tác tại đây) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Các chi nhánh ({branches.length}) · Bấm chọn để lọc dữ liệu hoặc thao tác trực tiếp
            </h2>
          </div>

          <button
            onClick={() => onChangeBranch('ALL')}
            className={`px-3 py-1.5 rounded-sm text-xs font-semibold border transition-colors cursor-pointer ${
              selectedBranchId === 'ALL'
                ? 'bg-white text-slate-950 border-slate-900 shadow-2xs font-bold'
                : 'bg-slate-200/70 text-slate-700 border-slate-300 hover:bg-white'
            }`}
          >
            Xem tất cả chi nhánh ({branches.length})
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {sortedBranches.map((branch, idx) => {
            const isSelected = selectedBranchId === branch.id;
            const isInfoExpanded = expandedInfoBranchId === branch.id;
            const shortName = branch.name
              .replace('Highlands Coffee - ', '')
              .replace('Highlands Coffee ', '');

            return (
              <div
                key={branch.id}
                onClick={() => onChangeBranch(isSelected ? 'ALL' : branch.id)}
                className={`rounded-md p-4 transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'bg-white border-2 border-slate-900 shadow-sm'
                    : 'bg-[#fafafa] hover:bg-white border border-slate-300 hover:border-slate-400'
                }`}
              >
                {/* Row 1: Tên chi nhánh + Công tắc Trạng thái */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500">
                      <span className="font-bold text-slate-700">#{idx + 1}</span>
                      <span>·</span>
                      <span>{branch.id}</span>
                      {isSelected && (
                        <span className="px-1.5 py-0.5 bg-slate-900 text-white text-[9px] font-bold rounded-sm uppercase">
                          Đang chọn
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-extrabold text-slate-950 mt-0.5 truncate">
                      {shortName}
                    </h3>

                    <p className="text-xs text-slate-500 truncate mt-0.5" title={branch.address}>
                      {branch.address}
                    </p>
                  </div>

                  {/* Quick Status Switch inside Card */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onChangeBranchStatus(branch.id, branch.status === 'OPEN' ? 'TEMP_CLOSED' : 'OPEN');
                    }}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-[11px] font-mono font-bold border transition-colors cursor-pointer ${
                      branch.status === 'OPEN'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                        : 'bg-slate-200 text-slate-700 border-slate-300 hover:bg-slate-300'
                    }`}
                    title="Bấm để chuyển trạng thái Mở / Tạm đóng"
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        branch.status === 'OPEN' ? 'bg-emerald-500' : 'bg-slate-500'
                      }`}
                    />
                    <span>{branch.status === 'OPEN' ? 'ĐANG MỞ' : 'TẠM ĐÓNG'}</span>
                  </button>
                </div>

                {/* Row 2: 2 Ô Dữ Liệu Chính Của Chi Nhánh */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-[#f4f4f5] border border-slate-200 rounded-sm p-2.5">
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Đơn quyết toán hôm nay
                    </div>
                    <div className="text-xl font-black font-mono text-slate-950 mt-0.5 tabular-nums">
                      {branch.totalOrdersToday}
                    </div>
                  </div>

                  <div className="bg-[#f4f4f5] border border-slate-200 rounded-sm p-2.5">
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Doanh thu hôm nay
                    </div>
                    <div className="text-base sm:text-lg font-black font-mono text-slate-950 mt-1 tabular-nums truncate">
                      {formatVnd(branch.todayGmv)}
                    </div>
                  </div>
                </div>

                {/* Expandable Info Drawer Inside Card */}
                {isInfoExpanded && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="bg-[#f8fafc] border border-slate-200 rounded-sm p-3 grid grid-cols-2 gap-2.5 text-[11px]"
                  >
                    <div className="flex items-start gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-slate-400">Quản lý</div>
                        <div className="font-semibold text-slate-800">{branch.managerName}</div>
                      </div>
                    </div>

                    <div className="flex items-start gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-slate-400">Hotline</div>
                        <div className="font-mono font-semibold text-slate-800">{branch.hotline}</div>
                      </div>
                    </div>

                    <div className="flex items-start gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-slate-400">Giờ mở cửa</div>
                        <div className="font-mono font-semibold text-slate-800">{branch.operatingHours}</div>
                      </div>
                    </div>

                    <div className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-slate-400">Bán kính GPS</div>
                        <div className="font-mono font-semibold text-slate-800">{branch.geoRadiusKm} km</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Row 3: Toàn bộ thao tác chi nhánh dồn gọn trong ô */}
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-1.5"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      onClick={() => onOpenStandeeModal(branch)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm bg-white hover:bg-slate-100 border border-slate-300 text-[11px] font-semibold text-slate-800 transition-colors cursor-pointer"
                    >
                      <QrCode className="w-3.5 h-3.5 text-slate-700" />
                      <span>Standee QR</span>
                    </button>

                    <button
                      onClick={() => {
                        onChangeBranch(branch.id);
                        onSwitchToTab('orders');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm bg-white hover:bg-slate-100 border border-slate-300 text-[11px] font-semibold text-slate-800 transition-colors cursor-pointer"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Đơn hàng</span>
                    </button>

                    <button
                      onClick={() =>
                        setExpandedInfoBranchId(isInfoExpanded ? null : branch.id)
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm bg-white hover:bg-slate-100 border border-slate-300 text-[11px] font-semibold text-slate-700 transition-colors cursor-pointer"
                    >
                      <span>{isInfoExpanded ? 'Thu gọn' : 'Chi tiết'}</span>
                      {isInfoExpanded ? (
                        <ChevronUp className="w-3 h-3" />
                      ) : (
                        <ChevronDown className="w-3 h-3" />
                      )}
                    </button>
                  </div>

                  <button
                    onClick={() => onChangeBranch(isSelected ? 'ALL' : branch.id)}
                    className={`px-2.5 py-1.5 rounded-sm text-[11px] font-bold border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                    }`}
                  >
                    {isSelected ? 'Bỏ lọc' : 'Lọc số liệu'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Các Ô Dữ Liệu Tổng Hợp (Thay thế hoàn toàn các bảng và mục rườm rà) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            {selectedBranch
              ? `Ô dữ liệu chi nhánh: ${selectedBranch.name.replace('Highlands Coffee - ', '')}`
              : 'Ô dữ liệu tổng quan hệ thống'}
          </h2>
          {selectedBranch && (
            <button
              onClick={() => onChangeBranch('ALL')}
              className="text-xs font-semibold text-slate-600 hover:text-slate-950 underline cursor-pointer"
            >
              Quay về số liệu toàn chuỗi
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Ô dữ liệu 1: Doanh thu GMV */}
          <div className="bg-white border border-slate-300 rounded-md p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Doanh thu hôm nay (GMV)
            </div>
            <div className="text-2xl font-black font-mono text-slate-950 mt-1.5 tabular-nums">
              {formatVnd(displayedGmv)}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {selectedBranch ? selectedBranch.id : `Tổng cộng ${branches.length} chi nhánh`}
            </div>
          </div>

          {/* Ô dữ liệu 2: Đơn quyết toán */}
          <div className="bg-white border border-slate-300 rounded-md p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Đơn quyết toán hôm nay
            </div>
            <div className="text-2xl font-black font-mono text-slate-950 mt-1.5 tabular-nums">
              {formatNum(displayedSettledOrders)}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Tỷ lệ hợp lệ đạt <strong className="text-emerald-700">{confirmedRate}%</strong>
            </div>
          </div>

          {/* Ô dữ liệu 3: Giá trị đơn trung bình */}
          <div className="bg-white border border-slate-300 rounded-md p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Giá trị đơn trung bình (AOV)
            </div>
            <div className="text-2xl font-black font-mono text-slate-950 mt-1.5 tabular-nums">
              {formatVnd(avgOrderValue)}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Trên mỗi hóa đơn quét mã Luvio
            </div>
          </div>

          {/* Ô dữ liệu 4: Chi phí CPA đối soát */}
          <div
            onClick={() => onSwitchToTab('sop')}
            className="bg-white hover:bg-[#fafafa] border border-slate-300 hover:border-slate-400 rounded-md p-4 transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <span>Chi phí CPA dự kiến (9.0%)</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900" />
            </div>
            <div className="text-2xl font-black font-mono text-slate-950 mt-1.5 tabular-nums">
              {formatVnd(displayedCpa)}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Xem đối soát chu kỳ T+15
            </div>
          </div>

          {/* Ô dữ liệu 5: Sổ cái đơn hàng */}
          <div
            onClick={() => onSwitchToTab('orders')}
            className="bg-white hover:bg-[#fafafa] border border-slate-300 hover:border-slate-400 rounded-md p-4 transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <span>Giao dịch trên sổ cái Excel</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900" />
            </div>
            <div className="text-2xl font-black font-mono text-slate-950 mt-1.5 tabular-nums">
              {displayedLedgerOrders}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Mở bảng tra soát & đảo hoàn tiền
            </div>
          </div>

          {/* Ô dữ liệu 6: Mức hoàn tiền đang áp dụng */}
          <div
            onClick={() => onSwitchToTab('storefront')}
            className="bg-white hover:bg-[#fafafa] border border-slate-300 hover:border-slate-400 rounded-md p-4 transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <span>Hoàn tiền trên Web Tổng</span>
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900" />
            </div>
            <div className="text-2xl font-black font-mono text-slate-950 mt-1.5 tabular-nums">
              {storefrontProfile.cashbackRateMin}% – {storefrontProfile.cashbackRateMax}%
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {storefrontProfile.products.length} món đang hiển thị
            </div>
          </div>

          {/* Ô dữ liệu 7: Trạng thái chi nhánh mở cửa */}
          <div className="bg-white border border-slate-300 rounded-md p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Tình trạng điểm bán
            </div>
            <div className="text-2xl font-black font-mono text-slate-950 mt-1.5 tabular-nums">
              {openBranchesCount} / {branches.length}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {branches.length - openBranchesCount === 0
                ? 'Tất cả chi nhánh đang mở cửa'
                : `${branches.length - openBranchesCount} chi nhánh đang tạm đóng`}
            </div>
          </div>

          {/* Ô dữ liệu 8: Công cụ giả lập Webhook */}
          <div
            onClick={onOpenWebhookModal}
            className="bg-white hover:bg-[#fafafa] border border-slate-300 hover:border-slate-400 rounded-md p-4 transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <span>Webhook API Sandbox</span>
              <Terminal className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900" />
            </div>
            <div className="text-2xl font-black font-mono text-emerald-700 mt-1.5">
              1-Chạm
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Bấm để phát thử đơn hàng tức thì
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
