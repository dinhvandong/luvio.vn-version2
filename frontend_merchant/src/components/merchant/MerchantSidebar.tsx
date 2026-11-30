import React, { useState } from 'react';
import { HighlandsLogo } from '../common/HighlandsLogo';
import { RBACRole } from '../../types/merchant';
import { 
  LayoutDashboard, 
  Terminal, 
  ShoppingBag, 
  Tag, 
  BookOpen, 
  Eye, 
  Store, 
  Phone, 
  ChevronRight,
  ChevronDown,
  Search,
  Globe,
  X
} from 'lucide-react';

export type NavTabId = 'overview' | 'orders' | 'webhook' | 'campaigns' | 'storefront' | 'sop';

interface MerchantSidebarProps {
  activeTab: NavTabId;
  onChangeTab: (tab: NavTabId) => void;
  ordersCount: number;
  cashbackText: string;
  onOpenCustomerPreview: () => void;
  activeRole: RBACRole;
  businessName?: string;
  ownerName?: string;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const MerchantSidebar: React.FC<MerchantSidebarProps> = ({
  activeTab,
  onChangeTab,
  ordersCount,
  cashbackText,
  onOpenCustomerPreview,
  activeRole,
  businessName = 'Doanh nghiệp Đối tác',
  ownerName = 'Quản trị viên',
  isMobileOpen,
  onCloseMobile,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedGroups, setExpandedGroups] = useState<{
    core: boolean;
    modules: boolean;
  }>({
    core: true,
    modules: true,
  });

  const toggleGroup = (key: keyof typeof expandedGroups) => {
    setExpandedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const navItems: {
    id: NavTabId;
    title: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
    group: 'core' | 'modules';
  }[] = [
    {
      id: 'overview',
      title: 'Trang chủ (Trung tâm dữ liệu)',
      icon: LayoutDashboard,
      group: 'core',
    },
    {
      id: 'orders',
      title: 'Quản lý đơn hàng mua sắm',
      icon: ShoppingBag,
      badge: `${ordersCount}`,
      group: 'modules',
    },
    {
      id: 'webhook',
      title: 'Công cụ giả lập Webhook API',
      icon: Terminal,
      badge: '1-Chạm',
      group: 'modules',
    },
    {
      id: 'campaigns',
      title: 'Chiến dịch & Standee QR quầy',
      icon: Tag,
      badge: cashbackText.replace('Hoàn tiền ', ''),
      group: 'modules',
    },
    {
      id: 'storefront',
      title: 'Biên tập Ưu đãi & Web Tổng',
      icon: Globe,
      badge: 'Công khai',
      group: 'modules',
    },
    {
      id: 'sop',
      title: 'Tài liệu SOP & Đối soát T+15',
      icon: BookOpen,
      badge: 'v2.0',
      group: 'modules',
    },
  ];

  const q = searchQuery.trim().toLowerCase();
  const filteredModules = navItems.filter(
    (item) => item.group === 'modules' && (!q || item.title.toLowerCase().includes(q))
  );
  const coreItems = navItems.filter(
    (item) => item.group === 'core' && (!q || item.title.toLowerCase().includes(q))
  );

  const handleSelectTab = (tabId: NavTabId) => {
    onChangeTab(tabId);
    onCloseMobile();
  };

  const handlePreviewCustomer = () => {
    onOpenCustomerPreview();
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop overlay */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden transition-opacity"
        />
      )}

      {/* Main Sidebar Drawer - Neutral Shadow Black */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-[#121212] text-neutral-200 border-r border-[#262626] flex flex-col justify-between transition-transform duration-200 ease-in-out select-none ${
          isMobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top: Brand Header & Search */}
        <div className="p-3.5 border-b border-[#262626] bg-[#0a0a0a] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <HighlandsLogo size={34} className="shrink-0" />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-sm text-white tracking-tight truncate max-w-[165px]">
                    {businessName}
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
                </div>
                <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1">
                  <Store className="w-3 h-3 text-emerald-400" />
                  <span>Cổng Đối Tác B2B</span>
                </div>
              </div>
            </div>

            <button
              onClick={onCloseMobile}
              className="p-1 text-neutral-400 hover:text-white hover:bg-[#222222] rounded lg:hidden cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm phân hệ quản trị..."
              className="w-full bg-[#1a1a1a] border border-[#303030] focus:border-neutral-500 text-neutral-200 placeholder:text-neutral-500 text-xs py-1.5 pl-8 pr-7 rounded-sm focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Center: Clean Navigation Sections (No Server/POS Tree) */}
        <div className="flex-1 overflow-y-auto py-2">
          {/* GROUP 1: TRANG CHÍNH */}
          <div>
            <button
              onClick={() => toggleGroup('core')}
              className="w-full px-3 py-1.5 bg-[#191919] border-y border-[#242424] flex items-center gap-1.5 text-[10px] font-bold text-neutral-300 uppercase tracking-wider cursor-pointer hover:bg-[#202020]"
            >
              {expandedGroups.core ? (
                <ChevronDown className="w-3 h-3 text-neutral-400" />
              ) : (
                <ChevronRight className="w-3 h-3 text-neutral-400" />
              )}
              <span>TRANG CHÍNH</span>
            </button>

            {expandedGroups.core && (
              <div className="py-1">
                {coreItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelectTab(item.id)}
                      className={`w-full text-left px-4 py-2.5 flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-white text-black font-bold'
                          : 'text-neutral-300 hover:text-white hover:bg-[#202020] font-medium'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-black' : 'text-neutral-400'}`} />
                        <span className="truncate">{item.title}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* GROUP 2: PHÂN HỆ QUẢN TRỊ */}
          <div className="mt-1">
            <button
              onClick={() => toggleGroup('modules')}
              className="w-full px-3 py-1.5 bg-[#191919] border-y border-[#242424] flex items-center gap-1.5 text-[10px] font-bold text-neutral-300 uppercase tracking-wider cursor-pointer hover:bg-[#202020]"
            >
              {expandedGroups.modules ? (
                <ChevronDown className="w-3 h-3 text-neutral-400" />
              ) : (
                <ChevronRight className="w-3 h-3 text-neutral-400" />
              )}
              <span>PHÂN HỆ QUẢN TRỊ</span>
            </button>

            {expandedGroups.modules && (
              <div className="py-1">
                {filteredModules.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelectTab(item.id)}
                      className={`w-full text-left px-4 py-2.5 flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-white text-black font-bold'
                          : 'text-neutral-300 hover:text-white hover:bg-[#202020] font-medium'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-black' : 'text-neutral-400'}`} />
                        <span className="truncate">{item.title}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={`px-1.5 py-0.5 rounded-sm text-[10px] font-mono shrink-0 ${
                            isActive
                              ? 'bg-black text-white font-bold'
                              : 'bg-[#222222] text-neutral-300 border border-[#333333]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Bottom: Customer View, Hotline & Account */}
        <div className="p-3 border-t border-[#262626] bg-[#0a0a0a] space-y-2">
          <button
            onClick={handlePreviewCustomer}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-white hover:bg-neutral-200 text-black font-bold text-xs rounded-sm transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Xem Dưới Dạng Khách</span>
          </button>

          <div className="px-2.5 py-1.5 rounded-sm bg-[#161616] border border-[#262626] text-neutral-300 text-[11px] flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Phone className="w-3 h-3 text-emerald-400" />
              <span>Hotline Đối Tác:</span>
            </div>
            <strong className="font-mono text-emerald-400">1900-588-467</strong>
          </div>

          <div className="px-2.5 py-1.5 rounded-sm bg-[#161616] border border-[#262626] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-5 h-5 rounded-sm bg-emerald-700 text-white flex items-center justify-center font-bold text-[10px] shrink-0">
                {(ownerName || 'M').slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-white truncate">{ownerName}</div>
              </div>
            </div>

            <span className="px-1.5 py-0.5 rounded-sm text-[9px] font-mono font-bold bg-[#1e2e22] text-emerald-400 border border-[#284630] uppercase">
              {activeRole}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
};
