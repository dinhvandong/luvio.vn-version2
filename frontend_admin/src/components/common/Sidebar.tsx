import React from 'react';
import { useAdmin, TabKey } from '../../context/AdminContext';
import {
  LayoutDashboard,
  Users,
  Store,
  Tag,
  ArrowLeftRight,
  BookOpenCheck,
  CreditCard,
  Share2,
  ShieldAlert,
  Headphones,
  MessageSquare,
  BarChart3,
  UserCog,
  FileClock,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  X
} from 'lucide-react';

interface NavItemDef {
  key: TabKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeCount?: number;
  badgeStyle?: string;
}

interface NavGroupDef {
  title: string;
  items: NavItemDef[];
}

export const Sidebar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    sidebarCollapsed,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    toggleSidebar,
    payouts,
    riskCases,
    tickets,
    transactions,
    currentStaff,
    openLogoutModal
  } = useAdmin();

  const pendingPayouts = payouts.filter(p => p.status === 'PENDING_APPROVAL').length;
  const criticalRisks = riskCases.filter(r => r.status === 'NEW' || r.status === 'FROZEN').length;
  const openTickets = tickets.filter(t => t.status === 'NEW' || t.status === 'IN_PROGRESS').length;
  const reviewTxs = transactions.filter(t => t.status === 'NEEDS_REVIEW').length;

  const navGroups: NavGroupDef[] = [
    {
      title: 'Tổng quan',
      items: [
        {
          key: 'overview',
          label: 'Tổng quan Dashboard',
          icon: LayoutDashboard
        }
      ]
    },
    {
      title: 'Kinh doanh & Đối tác',
      items: [
        {
          key: 'users',
          label: 'Người dùng',
          icon: Users
        },
        {
          key: 'partners',
          label: 'Đối tác & Cửa hàng',
          icon: Store
        },
        {
          key: 'campaigns',
          label: 'Chiến dịch & Ưu đãi',
          icon: Tag
        }
      ]
    },
    {
      title: 'Giao dịch & Tài chính',
      items: [
        {
          key: 'reconciliation',
          label: 'Giao dịch & Đối soát',
          icon: ArrowLeftRight,
          badgeCount: reviewTxs > 0 ? reviewTxs : undefined,
          badgeStyle: 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
        },
        {
          key: 'ledger',
          label: 'Tài chính & Sổ cái',
          icon: BookOpenCheck
        },
        {
          key: 'payouts',
          label: 'Yêu cầu thanh toán',
          icon: CreditCard,
          badgeCount: pendingPayouts > 0 ? pendingPayouts : undefined,
          badgeStyle: 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
        },
        {
          key: 'referral',
          label: 'Referral & Hoa hồng',
          icon: Share2
        }
      ]
    },
    {
      title: 'Vận hành & Kiểm soát',
      items: [
        {
          key: 'risk',
          label: 'Kiểm soát rủi ro',
          icon: ShieldAlert,
          badgeCount: criticalRisks > 0 ? criticalRisks : undefined,
          badgeStyle: 'bg-red-500/20 text-red-300 border border-red-500/30'
        },
        {
          key: 'tickets',
          label: 'Hỗ trợ & Khiếu nại',
          icon: Headphones,
          badgeCount: openTickets > 0 ? openTickets : undefined,
          badgeStyle: 'bg-slate-700 text-slate-200 border border-slate-600'
        },
        {
          key: 'moderation',
          label: 'Đánh giá & Nội dung',
          icon: MessageSquare
        },
        {
          key: 'reports',
          label: 'Báo cáo số liệu',
          icon: BarChart3
        }
      ]
    },
    {
      title: 'Hệ thống & Bảo mật',
      items: [
        {
          key: 'staff',
          label: 'Nhân viên & Quyền',
          icon: UserCog
        },
        {
          key: 'audit',
          label: 'Nhật ký Audit Log',
          icon: FileClock
        },
        {
          key: 'settings',
          label: 'Cấu hình hệ thống',
          icon: Settings
        }
      ]
    }
  ];

  const initials = currentStaff.name
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map(part => part[0])
    .join('')
    .toUpperCase();

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/60 md:hidden"
          onClick={() => setMobileSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed md:sticky top-0 left-0 z-40 h-screen bg-slate-950 text-slate-300 flex flex-col transition-all duration-200 ease-out border-r border-slate-800/90 shrink-0 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } ${sidebarCollapsed ? 'md:w-16 w-64' : 'w-64'}`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800/80 shrink-0">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shrink-0 text-sm">
              L
            </div>
            {(!sidebarCollapsed || mobileSidebarOpen) && (
              <div className="min-w-0">
                <div className="font-bold tracking-tight text-white text-sm whitespace-nowrap">
                  Luvio Admin
                </div>
                <div className="text-[11px] text-slate-400 truncate">Quản trị trung tâm</div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? 'Mở rộng thanh điều hướng' : 'Thu gọn thanh điều hướng'}
            className="hidden md:flex p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Đóng thanh điều hướng"
            className="md:hidden p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav aria-label="Điều hướng chính" className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5">
          {navGroups.map((group, gIdx) => (
            <div key={gIdx}>
              {(!sidebarCollapsed || mobileSidebarOpen) && (
                <div className="px-2.5 mb-1.5 text-[11px] font-semibold text-slate-500 tracking-wide">
                  {group.title}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map(item => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.key;
                  const showFull = !sidebarCollapsed || mobileSidebarOpen;
                  return (
                    <button
                      type="button"
                      key={item.key}
                      onClick={() => setActiveTab(item.key)}
                      title={!showFull ? item.label : undefined}
                      className={`relative w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors group cursor-pointer ${
                        isActive
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-300 hover:text-white hover:bg-slate-900'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                        }`}
                      />
                      {showFull && (
                        <span className="truncate flex-1 text-left whitespace-nowrap">{item.label}</span>
                      )}
                      {showFull && item.badgeCount !== undefined && (
                        <span
                          className={`text-[11px] font-semibold font-mono tabular-nums px-1.5 py-0.5 rounded-md shrink-0 leading-none ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : item.badgeStyle || 'bg-slate-800 text-slate-200'
                          }`}
                        >
                          {item.badgeCount}
                        </span>
                      )}
                      {!showFull && item.badgeCount !== undefined && (
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 absolute top-1.5 right-1.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Staff Session & Logout Action */}
        <div className="p-3 border-t border-slate-800/90 shrink-0 bg-slate-950">
          {!sidebarCollapsed || mobileSidebarOpen ? (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 px-1">
                <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 flex items-center justify-center font-semibold text-xs shrink-0">
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-slate-100 truncate">{currentStaff.name}</div>
                  <div className="text-[11px] text-slate-400 truncate">{currentStaff.role}</div>
                </div>
              </div>

              <button
                type="button"
                onClick={openLogoutModal}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-red-300 bg-red-950/40 hover:bg-red-950/80 border border-red-900/60 hover:text-red-200 transition-colors whitespace-nowrap cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span>Đăng xuất</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={openLogoutModal}
              title="Đăng xuất"
              aria-label="Đăng xuất"
              className="w-full flex items-center justify-center p-2 rounded-lg text-red-300 hover:bg-red-950/60 hover:text-red-200 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>
    </>
  );
};
