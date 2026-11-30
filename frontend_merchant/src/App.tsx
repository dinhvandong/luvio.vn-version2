import React, { useState } from 'react';
import { 
  Order, 
  StoreBranch, 
  Campaign, 
  CommissionPolicy, 
  ReconciliationCycle, 
  RBACRole, 
  StoreOperatingStatus, 
  OrderStatus,
  StorefrontProfile
} from './types/merchant';
import { 
  STORE_INFO, 
  INITIAL_BRANCHES, 
  INITIAL_ORDERS, 
  INITIAL_CAMPAIGNS, 
  INITIAL_POLICIES, 
  INITIAL_RECONCILIATION_CYCLES,
  INITIAL_STOREFRONT_PROFILE
} from './data/mockData';
import { MerchantHeader } from './components/merchant/MerchantHeader';
import { StoreOverviewTab } from './components/merchant/StoreOverviewTab';
import { WebhookSimulatorTab } from './components/merchant/WebhookSimulatorTab';
import { OrdersManagementTab } from './components/merchant/OrdersManagementTab';
import { CampaignsAndStandeeTab } from './components/merchant/CampaignsAndStandeeTab';
import { SopAndReconciliationTab } from './components/merchant/SopAndReconciliationTab';
import { OrderDetailModal } from './components/merchant/OrderDetailModal';
import { NewBranchModal } from './components/merchant/NewBranchModal';
import { NewCampaignModal } from './components/merchant/NewCampaignModal';
import { StandeeQrModal } from './components/merchant/StandeeQrModal';
import { VietQrModal } from './components/merchant/VietQrModal';
import { CustomerPreviewView } from './components/preview/CustomerPreviewView';
import { StorefrontWebEditor } from './components/merchant/StorefrontWebEditor';
import { MerchantSidebar, NavTabId } from './components/merchant/MerchantSidebar';
import {
  MerchantLogin,
  AuthenticatedMerchantAccount,
  AuthenticatedPartnerProfile,
  MerchantLoginResponseData,
} from './components/merchant/MerchantLogin';
import { 
  CheckCircle2, 
  X,
  ArrowLeft,
  LogOut
} from 'lucide-react';

export default function App() {
  // Merchant Portal Authentication (Bearer JWT kept strictly in React memory)
  const [merchantToken, setMerchantToken] = useState<string | null>(null);
  const [merchantAccount, setMerchantAccount] = useState<AuthenticatedMerchantAccount | null>(null);
  const [authenticatedPartner, setAuthenticatedPartner] = useState<AuthenticatedPartnerProfile | null>(null);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  // Active Merchant tab
  const [activeTab, setActiveTab] = useState<NavTabId>('overview');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // RBAC active role
  const [activeRole, setActiveRole] = useState<RBACRole>('OWNER');

  // Branch filter
  const [selectedBranchId, setSelectedBranchId] = useState<string>('ALL');

  // Data states
  const [branches, setBranches] = useState<StoreBranch[]>(INITIAL_BRANCHES);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [campaigns, setCampaigns] = useState<Campaign[]>(INITIAL_CAMPAIGNS);
  const [policies, setPolicies] = useState<CommissionPolicy[]>(INITIAL_POLICIES);
  const [reconciliationCycles, setReconciliationCycles] = useState<ReconciliationCycle[]>(INITIAL_RECONCILIATION_CYCLES);

  // Storefront Profile (Displayed on Luvio Web Tong)
  const [storefrontProfile, setStorefrontProfile] = useState<StorefrontProfile>(INITIAL_STOREFRONT_PROFILE);

  // Sync state
  const [isSyncing, setIsSyncing] = useState(false);

  // Modals state
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isNewBranchModalOpen, setIsNewBranchModalOpen] = useState(false);
  const [isNewCampaignModalOpen, setIsNewCampaignModalOpen] = useState(false);
  const [standeeBranch, setStandeeBranch] = useState<StoreBranch | null>(null);
  const [vietQrCycle, setVietQrCycle] = useState<ReconciliationCycle | null>(null);
  const [isCustomerPreviewOpen, setIsCustomerPreviewOpen] = useState(false);

  // Notification toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'warning' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  const handleMerchantLoginSuccess = (data: MerchantLoginResponseData) => {
    setMerchantToken(data.token);
    setMerchantAccount(data.account);
    setAuthenticatedPartner(data.partner);
    setActiveTab('overview');
    setIsLogoutConfirmOpen(false);

    const commissionPct = Math.max(1, Math.round((data.partner.defaultCommissionRate || 0.08) * 100));
    setStorefrontProfile((prev) => ({
      ...prev,
      brandName: data.partner.name,
      displayName: `${data.partner.companyName} — Đối tác chính thức Luvio`,
      slug: data.partner.code.toLowerCase().replace(/_/g, '-'),
      category: data.partner.industry || prev.category,
      hotline: data.partner.phone || prev.hotline,
      headquartersAddress: data.partner.businessAddress || prev.headquartersAddress,
      website: data.partner.website || prev.website,
      cpaCommissionRate: commissionPct,
    }));

    showToast(`Đăng nhập thành công! Chào mừng ${data.account.ownerName} (${data.partner.name}).`);
  };

  const handleConfirmLogout = async () => {
    if (merchantToken) {
      try {
        await fetch('/api/v1/merchant/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${merchantToken}` },
        });
      } catch {
        // Ignore network errors when clearing client memory
      }
    }
    setMerchantToken(null);
    setMerchantAccount(null);
    setAuthenticatedPartner(null);
    setIsLogoutConfirmOpen(false);
    setIsCustomerPreviewOpen(false);
    setStorefrontProfile(INITIAL_STOREFRONT_PROFILE);
  };

  // Save updated storefront profile (Web Tong)
  const handleSaveStorefrontProfile = (updated: StorefrontProfile) => {
    setStorefrontProfile(updated);
    showToast(`Đã lưu và cập nhật thông tin cửa hàng, ưu đãi (${updated.cashbackRateMin}% - ${updated.cashbackRateMax}%) và ${updated.products.length} món lên Web Tổng!`);
  };

  // Navigate to dedicated storefront editor page
  const handleScrollToStorefrontEditor = () => {
    setActiveTab('storefront');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Sync simulation
  const handleSyncData = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      showToast('Đồng bộ dữ liệu thành công! 5 chi nhánh POS và 642 giao dịch đối soát đã cập nhật.');
    }, 600);
  };

  // Add new order from Webhook Simulator or POS
  const handleTriggerNewOrder = (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);

    // Update branch statistics
    setBranches((prev) =>
      prev.map((b) =>
        b.id === newOrder.storeId
          ? {
              ...b,
              totalOrdersToday: b.totalOrdersToday + 1,
              todayGmv: b.todayGmv + newOrder.gmv,
            }
          : b
      )
    );

    showToast(`Đã nhận Webhook đơn hàng ${newOrder.id} (+${new Intl.NumberFormat('vi-VN').format(newOrder.gmv)}₫ GMV)!`);
  };

  // Order status transition (e.g. Confirm or Reversal)
  const handleUpdateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );

    if (newStatus === 'REVERSED') {
      showToast(`Đã thực hiện bút toán đảo hoàn tiền cho đơn ${orderId} (SOP Mục 6.4). Phí CPA đã được giảm trừ khỏi công nợ.`);
    } else if (newStatus === 'CONFIRMED') {
      showToast(`Đơn ${orderId} đã được duyệt xác nhận hợp lệ.`);
    }
  };

  // Branch operating status change
  const handleChangeBranchStatus = (branchId: string, status: StoreOperatingStatus) => {
    setBranches((prev) =>
      prev.map((b) => (b.id === branchId ? { ...b, status } : b))
    );
    const targetBranch = branches.find((b) => b.id === branchId);
    showToast(`Đã cập nhật trạng thái chi nhánh "${targetBranch?.name}" sang ${status}.`);
  };

  // Add new branch
  const handleAddBranch = (newBranch: StoreBranch) => {
    setBranches((prev) => [...prev, newBranch]);
    showToast(`Đã khởi tạo thành công chi nhánh ${newBranch.name} (${newBranch.id}) kèm mã Standee QR!`);
  };

  // Toggle campaign status (Active/Paused in 60s)
  const handleToggleCampaignStatus = (campaignId: string) => {
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === campaignId
          ? { ...c, status: c.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE' }
          : c
      )
    );
    showToast('Cập nhật trạng thái chiến dịch thành công (hiệu lực ngay lập tức trong 60 giây).');
  };

  // Add new campaign
  const handleAddCampaign = (newCamp: Campaign) => {
    setCampaigns((prev) => [newCamp, ...prev]);
    showToast(`Đã kích hoạt chiến dịch "${newCamp.title}" với hạn mức ${new Intl.NumberFormat('vi-VN').format(newCamp.totalBudgetCap)}₫.`);
  };

  // Confirm reconciliation
  const handleConfirmReconciliation = (cycleId: string) => {
    setReconciliationCycles((prev) =>
      prev.map((c) => (c.id === cycleId ? { ...c, status: 'CONFIRMED' } : c))
    );
    showToast(`Đã xác nhận bảng kê đối soát ${cycleId}. Luvio đã xuất hóa đơn điện tử VAT.`);
  };

  // Payment success
  const handlePaymentSuccess = (cycleId: string) => {
    setReconciliationCycles((prev) =>
      prev.map((c) => (c.id === cycleId ? { ...c, status: 'PAID' } : c))
    );
    showToast('Xác thực thanh toán VietQR thành công! Hệ thống đã gạch nợ đối soát.');
  };

  // Filtered orders for active branch selection
  const visibleOrders = selectedBranchId === 'ALL'
    ? orders
    : orders.filter((o) => o.storeId === selectedBranchId);

  // Dynamic KPI calculations based on current orders state
  const totalGmv = visibleOrders.reduce(
    (sum, o) => sum + (o.status !== 'REJECTED' && o.status !== 'REVERSED' ? o.gmv : 0),
    0
  );
  const totalCpa = visibleOrders.reduce(
    (sum, o) => sum + (o.status !== 'REJECTED' && o.status !== 'REVERSED' ? o.cpaFee : 0),
    0
  );

  // Gate Portal access behind authenticated Merchant session
  if (!merchantToken || !merchantAccount || !authenticatedPartner) {
    return <MerchantLogin onLoginSuccess={handleMerchantLoginSuccess} />;
  }

  // If store owner opened Customer Preview mode
  if (isCustomerPreviewOpen) {
    return (
      <CustomerPreviewView
        storeProfile={storefrontProfile}
        branches={branches}
        onExitPreview={() => setIsCustomerPreviewOpen(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#f3f3f3] text-slate-900 pb-16 selection:bg-emerald-500/20 selection:text-emerald-900">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-md bg-slate-950 text-white p-4 rounded-2xl shadow-2xl border border-slate-800 flex items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="flex items-center gap-2.5 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-medium text-slate-100">{toast.message}</span>
          </div>
          <button
            onClick={() => setToast(null)}
            className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Dedicated Left Sidebar */}
      <MerchantSidebar
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        ordersCount={orders.length}
        cashbackText={`Hoàn tiền ${storefrontProfile.cashbackRateMin}% - ${storefrontProfile.cashbackRateMax}%`}
        onOpenCustomerPreview={() => setIsCustomerPreviewOpen(true)}
        activeRole={activeRole}
        businessName={authenticatedPartner.name}
        ownerName={merchantAccount.ownerName}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Content Area (Offset by 288px sidebar on desktop) */}
      <div className="lg:pl-72 flex flex-col min-h-screen min-w-0 bg-[#f3f3f3]">
        {/* Data Studio Workbench Header */}
        <MerchantHeader
          activeRole={activeRole}
          onChangeRole={setActiveRole}
          activeTab={activeTab}
          selectedBranchName={
            selectedBranchId === 'ALL'
              ? `Toàn bộ ${branches.length} chi nhánh`
              : branches.find((b) => b.id === selectedBranchId)?.name || 'Chi nhánh'
          }
          businessName={authenticatedPartner.name}
          ownerName={merchantAccount.ownerName}
          taxCode={authenticatedPartner.taxCode}
          onRequestLogout={() => setIsLogoutConfirmOpen(true)}
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(true)}
        />

        {/* Main Merchant Portal Body */}
        <main className="max-w-[1440px] w-full mx-auto px-3 sm:px-5 py-4 sm:py-5 space-y-5 flex-1">
          {/* TRANG 1: TRANG CHỦ / TỔNG QUAN CỬA HÀNG (Ô DỮ LIỆU & CHI NHÁNH) */}
          {activeTab === 'overview' && (
            <StoreOverviewTab
              orders={visibleOrders}
              branches={branches}
              selectedBranchId={selectedBranchId}
              onChangeBranch={setSelectedBranchId}
              storefrontProfile={storefrontProfile}
              totalGmv={totalGmv}
              totalOrdersCount={visibleOrders.length}
              totalCpa={totalCpa}
              isSyncing={isSyncing}
              onSyncData={handleSyncData}
              onSaveStorefrontProfile={handleSaveStorefrontProfile}
              onSelectOrder={setSelectedOrder}
              onOpenWebhookModal={() => setActiveTab('webhook')}
              onOpenStandeeModal={(b) => setStandeeBranch(b || branches[0])}
              onOpenNewBranchModal={() => setIsNewBranchModalOpen(true)}
              onChangeBranchStatus={handleChangeBranchStatus}
              onSwitchToTab={(t) => setActiveTab(t as any)}
              onOpenCustomerPreview={() => setIsCustomerPreviewOpen(true)}
            />
          )}

          {/* TRANG 2: TRANG RIÊNG QUẢN LÝ ĐƠN HÀNG */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                    <button
                      onClick={() => setActiveTab('overview')}
                      className="hover:text-emerald-700 hover:underline cursor-pointer font-medium"
                    >
                      Trang chủ
                    </button>
                    <span>/</span>
                    <span className="font-semibold text-slate-800">Quản lý đơn hàng</span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    Sổ Cái & Quản Lý Đơn Hàng Mua Sắm
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Toàn bộ giao dịch quét mã Luvio tại các chi nhánh, tra soát trạng thái và thực hiện bút toán đảo hủy (Reversal) giảm trừ CPA.
                  </p>
                </div>

                <button
                  onClick={() => setActiveTab('overview')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Quay Lại Trang Chủ</span>
                </button>
              </div>

              <OrdersManagementTab
                orders={orders}
                branches={branches}
                initialBranchFilter={selectedBranchId}
                onSelectOrder={setSelectedOrder}
                onUpdateOrderStatus={handleUpdateOrderStatus}
              />
            </div>
          )}

          {/* TRANG 3: TRANG RIÊNG GIẢ LẬP WEBHOOK API */}
          {activeTab === 'webhook' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                    <button
                      onClick={() => setActiveTab('overview')}
                      className="hover:text-emerald-700 hover:underline cursor-pointer font-medium"
                    >
                      Trang chủ
                    </button>
                    <span>/</span>
                    <span className="font-semibold text-slate-800">Công cụ giả lập Webhook API</span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    Môi Trường Giả Lập Webhook API Sandbox
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Mô phỏng đẩy dữ liệu Order Postback từ phần mềm POS tại quầy hoặc ứng dụng gọi món về hệ thống Luvio thời gian thực.
                  </p>
                </div>

                <button
                  onClick={() => setActiveTab('overview')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Quay Lại Trang Chủ</span>
                </button>
              </div>

              <WebhookSimulatorTab
                branches={branches}
                onTriggerOrder={handleTriggerNewOrder}
              />
            </div>
          )}

          {/* TRANG 4: TRANG RIÊNG CHIẾN DỊCH & STANDEE QR */}
          {activeTab === 'campaigns' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                    <button
                      onClick={() => setActiveTab('overview')}
                      className="hover:text-emerald-700 hover:underline cursor-pointer font-medium"
                    >
                      Trang chủ
                    </button>
                    <span>/</span>
                    <span className="font-semibold text-slate-800">Chiến dịch & Standee QR</span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    Cấu Hình Chiến Dịch Hoàn Tiền & Standee QR Quầy
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Thiết lập chương trình Happy Hour, quản lý hạn mức ngân sách CPA và xuất file in ấn bộ Standee QR chuẩn khổ A5/A6.
                  </p>
                </div>

                <button
                  onClick={() => setActiveTab('overview')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Quay Lại Trang Chủ</span>
                </button>
              </div>

              <CampaignsAndStandeeTab
                campaigns={campaigns}
                policies={policies}
                branches={branches}
                onOpenNewCampaignModal={() => setIsNewCampaignModalOpen(true)}
                onToggleCampaignStatus={handleToggleCampaignStatus}
                onOpenStandeeModal={(b) => setStandeeBranch(b || branches[0])}
              />
            </div>
          )}

          {/* TRANG 5: TRANG RIÊNG BIÊN TẬP ƯU ĐÃI & WEB TỔNG */}
          {activeTab === 'storefront' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                    <button
                      onClick={() => setActiveTab('overview')}
                      className="hover:text-emerald-700 hover:underline cursor-pointer font-medium"
                    >
                      Trang chủ
                    </button>
                    <span>/</span>
                    <span className="font-semibold text-slate-800">Biên tập Ưu đãi & Web Tổng</span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    Biên Tập Gian Hàng & Ưu Đãi Hiển Thị Web Tổng Luvio
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Chỉnh sửa mức hoàn tiền/chiết khấu cho khách, hình ảnh đại diện, mô tả giới thiệu và danh mục thực đơn đồ uống bày bán.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsCustomerPreviewOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    <span>Xem Dưới Dạng Khách</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('overview')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Quay Lại Trang Chủ</span>
                  </button>
                </div>
              </div>

              <StorefrontWebEditor
                profile={storefrontProfile}
                onSaveProfile={handleSaveStorefrontProfile}
                onOpenCustomerPreview={() => setIsCustomerPreviewOpen(true)}
              />
            </div>
          )}

          {/* TRANG 6: TRANG RIÊNG TÀI LIỆU SOP & ĐỐI SOÁT */}
          {activeTab === 'sop' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                    <button
                      onClick={() => setActiveTab('overview')}
                      className="hover:text-emerald-700 hover:underline cursor-pointer font-medium"
                    >
                      Trang chủ
                    </button>
                    <span>/</span>
                    <span className="font-semibold text-slate-800">Tài liệu SOP & Đối soát</span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    Tài Liệu Nghiệp Vụ (SOP v2.0) & Bảng Kê Đối Soát Doanh Thu
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Chu kỳ thanh toán đối soát T+15, thanh toán gạch nợ tự động VietQR, hóa đơn điện tử VAT và quy trình xử lý sự cố tại quầy.
                  </p>
                </div>

                <button
                  onClick={() => setActiveTab('overview')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Quay Lại Trang Chủ</span>
                </button>
              </div>

              <SopAndReconciliationTab
                reconciliationCycles={reconciliationCycles}
                onConfirmReconciliation={handleConfirmReconciliation}
                onOpenVietQrModal={(c) => setVietQrCycle(c)}
              />
            </div>
          )}
      </main>
      </div>

      {/* Global Modals */}
      <OrderDetailModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onUpdateStatus={handleUpdateOrderStatus}
      />

      <NewBranchModal
        isOpen={isNewBranchModalOpen}
        onClose={() => setIsNewBranchModalOpen(false)}
        onAddBranch={handleAddBranch}
        currentBranchCount={branches.length}
      />

      <NewCampaignModal
        isOpen={isNewCampaignModalOpen}
        onClose={() => setIsNewCampaignModalOpen(false)}
        onAddCampaign={handleAddCampaign}
        branches={branches}
      />

      <StandeeQrModal
        branch={standeeBranch}
        onClose={() => setStandeeBranch(null)}
      />

      <VietQrModal
        cycle={vietQrCycle}
        onClose={() => setVietQrCycle(null)}
        onPaymentSuccess={handlePaymentSuccess}
      />

      {/* Logout Confirmation Modal */}
      {isLogoutConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-sm shadow-2xl w-full max-w-sm p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-sm bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center shrink-0">
                <LogOut className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Xác nhận đăng xuất</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Bạn sắp đăng xuất khỏi phiên làm việc của <strong>{authenticatedPartner.name}</strong> ({merchantAccount.loginEmail}).
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setIsLogoutConfirmOpen(false)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-sm cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmLogout()}
                className="px-3.5 py-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-sm cursor-pointer"
              >
                Đăng xuất ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
