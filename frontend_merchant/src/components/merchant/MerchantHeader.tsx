import React from 'react';
import { LuvioLogo } from '../common/HighlandsLogo';
import { RBACRole } from '../../types/merchant';
import { NavTabId } from './MerchantSidebar';
import { 
  Menu,
  ChevronDown,
  ChevronRight,
  Database,
  FileSpreadsheet,
  Terminal,
  Tag,
  Globe,
  BookOpen,
  LayoutDashboard,
  LogOut
} from 'lucide-react';

interface MerchantHeaderProps {
  activeRole: RBACRole;
  onChangeRole: (role: RBACRole) => void;
  activeTab?: NavTabId;
  selectedBranchName?: string;
  businessName?: string;
  ownerName?: string;
  taxCode?: string;
  onRequestLogout?: () => void;
  onToggleMobileSidebar?: () => void;
}

export const MerchantHeader: React.FC<MerchantHeaderProps> = ({
  activeRole,
  onChangeRole,
  activeTab = 'overview',
  selectedBranchName = 'Toàn bộ chi nhánh',
  businessName = 'Doanh nghiệp Đối tác',
  ownerName = 'Quản trị viên',
  taxCode,
  onRequestLogout,
  onToggleMobileSidebar,
}) => {
  const tabMeta: Record<NavTabId, { docName: string; pathLabel: string; icon: React.ComponentType<{ className?: string }> }> = {
    overview: {
      docName: 'Trung_Tam_Du_Lieu',
      pathLabel: 'Trang chủ (Ô dữ liệu & Chi nhánh)',
      icon: LayoutDashboard,
    },
    orders: {
      docName: 'So_Cai_Don_Hang.xlsx',
      pathLabel: 'Quản lý đơn hàng mua sắm',
      icon: FileSpreadsheet,
    },
    webhook: {
      docName: 'Webhook_Postback.json',
      pathLabel: 'Công cụ giả lập Webhook API',
      icon: Terminal,
    },
    campaigns: {
      docName: 'Chien_Dich_Standee_QR',
      pathLabel: 'Chiến dịch & Standee QR quầy',
      icon: Tag,
    },
    storefront: {
      docName: 'Gian_Hang_Web_Tong',
      pathLabel: 'Biên tập Ưu đãi & Web Tổng',
      icon: Globe,
    },
    sop: {
      docName: 'SOP_Doi_Soat_v2.md',
      pathLabel: 'Tài liệu SOP & Đối soát T+15',
      icon: BookOpen,
    },
  };

  const currentMeta = tabMeta[activeTab] ?? tabMeta.overview;
  const DocIcon = currentMeta.icon;

  return (
    <header className="sticky top-0 z-40 bg-[#f3f3f3] border-b border-slate-300 select-none">
      {/* Row 1: Data Studio Workbench Document Tab Bar */}
      <div className="h-10 flex items-center justify-between border-b border-slate-200/80 px-2 sm:px-4">
        <div className="flex items-center gap-2 min-w-0 h-full">
          {onToggleMobileSidebar && (
            <button
              onClick={onToggleMobileSidebar}
              className="p-1.5 text-slate-600 hover:text-slate-900 rounded hover:bg-slate-200/70 lg:hidden cursor-pointer"
              title="Mở Menu"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}

          {/* Active Document Tab */}
          <div className="h-full bg-white border-x border-t-2 border-t-slate-900 border-x-slate-300 px-3.5 flex items-center gap-2 text-xs font-semibold text-slate-900">
            <DocIcon className="w-3.5 h-3.5 text-slate-800 shrink-0" />
            <span className="font-mono text-[11px] truncate">{currentMeta.docName}</span>
          </div>

          <div className="hidden md:flex items-center gap-1.5 px-2 text-[11px] text-slate-500">
            <Database className="w-3 h-3 text-slate-400" />
            <span className="truncate font-medium">{selectedBranchName}</span>
          </div>
        </div>

        {/* Right: Minimal Role Selector */}
        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-500">
            <LuvioLogo subtitle={false} />
          </div>

          <div className="relative">
            <select
              value={activeRole}
              onChange={(e) => onChangeRole(e.target.value as RBACRole)}
              className="appearance-none bg-white border border-slate-300 hover:border-slate-400 text-slate-800 text-[11px] font-semibold py-1 pl-2.5 pr-6 rounded-sm focus:outline-none cursor-pointer"
            >
              <option value="OWNER">Chủ thương hiệu (Owner)</option>
              <option value="STORE_MANAGER">Cửa hàng trưởng</option>
              <option value="CASHIER">Thu ngân quầy</option>
              <option value="ACCOUNTANT">Kế toán đối soát</option>
            </select>
            <ChevronDown className="w-3 h-3 text-slate-500 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {onRequestLogout && (
            <button
              type="button"
              onClick={onRequestLogout}
              className="inline-flex items-center gap-1 bg-white hover:bg-rose-50 border border-slate-300 hover:border-rose-300 text-slate-700 hover:text-rose-700 text-[11px] font-semibold py-1 px-2.5 rounded-sm transition-colors cursor-pointer"
              title="Đăng xuất phiên làm việc"
            >
              <LogOut className="w-3 h-3" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          )}
        </div>
      </div>

      {/* Row 2: Data Studio Breadcrumb Strip */}
      <div className="bg-white px-4 py-1.5 flex items-center justify-between text-[11px] text-slate-500">
        <div className="flex items-center gap-1.5 min-w-0 truncate">
          <span className="text-slate-500 font-medium">Trang chủ</span>
          <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
          <span className="text-slate-700 font-semibold shrink-0">{businessName}</span>
          <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
          <span className="text-slate-900 font-bold truncate">{currentMeta.pathLabel}</span>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-500 font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          <span>
            {ownerName}
            {taxCode ? ` · MST ${taxCode}` : ''} · KYB Verified
          </span>
        </div>
      </div>
    </header>
  );
};
