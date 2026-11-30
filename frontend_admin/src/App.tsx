import React from 'react';
import { AdminProvider, useAdmin } from './context/AdminContext';
import { Header } from './components/common/Header';
import { Sidebar } from './components/common/Sidebar';
import { LogoutConfirmModal } from './components/common/LogoutConfirmModal';
import { AdminLogin } from './components/auth/AdminLogin';

// Tab components
import { OverviewTab } from './components/tabs/OverviewTab';
import { UsersTab } from './components/tabs/UsersTab';
import { PartnersTab } from './components/tabs/PartnersTab';
import { CampaignsTab } from './components/tabs/CampaignsTab';
import { TransactionsTab } from './components/tabs/TransactionsTab';
import { LedgerTab } from './components/tabs/LedgerTab';
import { PayoutsTab } from './components/tabs/PayoutsTab';
import { ReferralTab } from './components/tabs/ReferralTab';
import { RiskTab } from './components/tabs/RiskTab';
import { TicketsTab } from './components/tabs/TicketsTab';
import { ModerationTab } from './components/tabs/ModerationTab';
import { ReportsTab } from './components/tabs/ReportsTab';
import { StaffTab } from './components/tabs/StaffTab';
import { AuditTab } from './components/tabs/AuditTab';
import { SettingsTab } from './components/tabs/SettingsTab';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';

const AdminShell: React.FC = () => {
  const { isAuthenticated, activeTab, toasts, dismissToast } = useAdmin();

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab />;
      case 'users':
        return <UsersTab />;
      case 'partners':
        return <PartnersTab />;
      case 'campaigns':
        return <CampaignsTab />;
      case 'reconciliation':
        return <TransactionsTab />;
      case 'ledger':
        return <LedgerTab />;
      case 'payouts':
        return <PayoutsTab />;
      case 'referral':
        return <ReferralTab />;
      case 'risk':
        return <RiskTab />;
      case 'tickets':
        return <TicketsTab />;
      case 'moderation':
        return <ModerationTab />;
      case 'reports':
        return <ReportsTab />;
      case 'staff':
        return <StaffTab />;
      case 'audit':
        return <AuditTab />;
      case 'settings':
        return <SettingsTab />;
      default:
        return <OverviewTab />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 antialiased selection:bg-blue-600 selection:text-white">
      {!isAuthenticated ? (
        <AdminLogin />
      ) : (
        <div className="min-h-screen flex flex-col md:flex-row">
          <Sidebar />

          <div className="flex-1 flex flex-col min-w-0">
            <Header />

            <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
              {renderActiveTab()}
            </main>
          </div>

          <LogoutConfirmModal />
        </div>
      )}

      {/* Floating Toast Notification Container */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
          {toasts.map(toast => (
            <div
              key={toast.id}
              className={`p-3 rounded-xl shadow-lg border flex items-start gap-2.5 text-xs font-medium pointer-events-auto transition-all ${
                toast.type === 'success'
                  ? 'bg-emerald-950 text-emerald-50 border-emerald-800'
                  : toast.type === 'error'
                  ? 'bg-red-950 text-red-50 border-red-800'
                  : toast.type === 'warning'
                  ? 'bg-amber-950 text-amber-50 border-amber-800'
                  : 'bg-slate-900 text-slate-50 border-slate-700'
              }`}
            >
              {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />}
              {toast.type === 'error' && <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />}
              {toast.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />}
              {toast.type === 'info' && <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />}

              <div className="flex-1 leading-snug">{toast.message}</div>

              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Đóng thông báo"
                className="text-white/60 hover:text-white shrink-0 p-0.5 rounded cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AdminProvider>
      <AdminShell />
    </AdminProvider>
  );
}
