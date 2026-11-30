import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  AdminAuthStatus,
  AdminRole,
  AdminSystemConfig,
  UserItem,
  PartnerItem,
  PartnerDocumentCategory,
  CreatePartnerPayload,
  CampaignItem,
  CampaignStatus,
  PartnerStatus,
  TransactionItem,
  LedgerEntry,
  PayoutItem,
  ReferralRelationship,
  RiskCase,
  TicketItem,
  ReviewItem,
  StaffItem,
  AuditLogItem,
  SystemAlert,
  ReconciliationBatch,
  UserStatus
} from '../types/admin';
import { adminApi, AdminApiError, AuthSessionResponse, BootstrapResponse } from '../services/adminApi';

export type TabKey =
  | 'overview'
  | 'users'
  | 'partners'
  | 'campaigns'
  | 'reconciliation'
  | 'ledger'
  | 'payouts'
  | 'referral'
  | 'risk'
  | 'tickets'
  | 'moderation'
  | 'reports'
  | 'staff'
  | 'audit'
  | 'settings';

export type DateFilterType = 'today' | '7days' | '30days' | 'this_month' | 'last_month';

interface ToastInfo {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

const DEFAULT_STAFF_PLACEHOLDER: StaffItem = {
  id: '',
  name: 'Admin',
  email: '',
  role: 'AUDITOR',
  roleTitle: 'Chưa đăng nhập',
  financialApprovalLimit: 0,
  permissions: {
    canView: false,
    canCreate: false,
    canEdit: false,
    canApproveFinancial: false,
    canExport: false,
    canSuspend: false,
    canConfigure: false
  },
  status: 'ACTIVE',
  lastLogin: ''
};

const DEFAULT_CONFIG_PLACEHOLDER: AdminSystemConfig = {
  id: 'SYS-CFG-01',
  platformName: 'Luvio Platform',
  version: '1.0.4-PROD',
  environment: 'Production Cloud VPC',
  lastReconciledAt: '',
  holdingPeriodDays: 30,
  minPayoutThreshold: 50000,
  payoutFeeFixed: 0,
  makerCheckerLimit: 1000000,
  directReferralCommissionPercent: 0.2,
  policyVersion: 'Chính sách Tài chính v1.4',
  supportHotline: '1900 8822',
  auditRetentionDays: 365
};

interface AdminContextType {
  // Auth & Session
  isAuthenticated: boolean;
  authStatus: AdminAuthStatus | null;
  isLoadingAuthStatus: boolean;
  refreshAuthStatus: () => Promise<void>;
  loginAt: string | null;
  logoutModalOpen: boolean;
  openLogoutModal: () => void;
  closeLogoutModal: () => void;
  setupInitialAdmin: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  confirmLogout: () => Promise<void>;

  // Navigation & Layout
  activeTab: TabKey;
  setActiveTab: (tab: TabKey) => void;
  activeRole: AdminRole;
  setActiveRole: (role: AdminRole) => Promise<boolean>;
  currentStaff: StaffItem;
  dateFilter: DateFilterType;
  setDateFilter: (filter: DateFilterType) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  toggleSidebar: () => void;
  isSyncing: boolean;
  refreshData: () => Promise<boolean>;

  // Data
  users: UserItem[];
  partners: PartnerItem[];
  campaigns: CampaignItem[];
  transactions: TransactionItem[];
  ledger: LedgerEntry[];
  payouts: PayoutItem[];
  referrals: ReferralRelationship[];
  riskCases: RiskCase[];
  tickets: TicketItem[];
  reviews: ReviewItem[];
  staff: StaffItem[];
  auditLogs: AuditLogItem[];
  alerts: SystemAlert[];
  reconBatches: ReconciliationBatch[];
  systemConfig: AdminSystemConfig;

  // Actions (Backend-backed)
  approvePayout: (payoutId: string, note?: string) => Promise<boolean>;
  rejectPayout: (payoutId: string, reason: string) => Promise<boolean>;
  reverseTransaction: (txId: string, reason: string) => Promise<boolean>;
  confirmTransaction: (txId: string) => Promise<boolean>;
  toggleUserStatus: (userId: string, newStatus: UserStatus, reason: string) => Promise<boolean>;
  createPartner: (payload: CreatePartnerPayload) => Promise<PartnerItem | null>;
  togglePartnerStatus: (partnerId: string, newStatus: PartnerStatus, reason?: string) => Promise<boolean>;
  uploadPartnerDocument: (
    partnerId: string,
    payload: {
      category: PartnerDocumentCategory;
      fileName: string;
      mimeType: string;
      contentBase64: string;
      note?: string;
    }
  ) => Promise<PartnerItem | null>;
  deletePartnerDocument: (partnerId: string, docId: string) => Promise<PartnerItem | null>;
  downloadPartnerDocument: (partnerId: string, docId: string, fileName: string) => Promise<void>;
  approvePartnerApplication: (
    partnerId: string,
    payload: { defaultCommissionRate?: number; contractEndDate?: string; note?: string }
  ) => Promise<PartnerItem | null>;
  rejectPartnerApplication: (partnerId: string, reason: string) => Promise<PartnerItem | null>;
  provisionMerchantAccount: (
    partnerId: string,
    payload: { loginEmail: string; ownerName: string; password: string }
  ) => Promise<PartnerItem | null>;
  updateMerchantAccountStatus: (
    partnerId: string,
    status: 'ACTIVE' | 'SUSPENDED',
    reason: string
  ) => Promise<PartnerItem | null>;
  approveCampaign: (campaignId: string) => Promise<boolean>;
  toggleCampaignStatus: (campaignId: string, newStatus: CampaignStatus, reason?: string) => Promise<boolean>;
  resolveRiskCase: (
    caseId: string,
    status: 'RESOLVED_CLEAN' | 'PENALIZED' | 'INVESTIGATING',
    note: string
  ) => Promise<boolean>;
  updateTicketStatus: (
    ticketId: string,
    status: TicketItem['status'],
    replyText?: string,
    isInternalNote?: boolean
  ) => Promise<boolean>;
  updateReviewStatus: (reviewId: string, status: ReviewItem['status'], note?: string) => Promise<boolean>;
  reconcileBatch: (batchId: string) => Promise<boolean>;
  markAlertAsRead: (alertId: string) => Promise<void>;
  markAllAlertsAsRead: () => Promise<void>;
  updateSystemConfig: (updates: Partial<AdminSystemConfig>) => Promise<boolean>;
  exportCSV: (datasetName: string) => Promise<void>;

  // Toasts
  toasts: ToastInfo[];
  dismissToast: (id: string) => void;
  showToast: (message: string, type?: ToastInfo['type']) => void;
}

const AdminContext = createContext<AdminContextType | null>(null);

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Hold Bearer JWT strictly in React memory (never persisted in localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [isLoadingAuthStatus, setIsLoadingAuthStatus] = useState<boolean>(true);
  const [currentStaffState, setCurrentStaffState] = useState<StaffItem>(DEFAULT_STAFF_PLACEHOLDER);
  const [loginAt, setLoginAt] = useState<string | null>(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [activeRole, setActiveRoleState] = useState<AdminRole>('SUPER_ADMIN');
  const [dateFilter, setDateFilter] = useState<DateFilterType>('this_month');
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const [users, setUsers] = useState<UserItem[]>([]);
  const [partners, setPartners] = useState<PartnerItem[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignItem[]>([]);
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [payouts, setPayouts] = useState<PayoutItem[]>([]);
  const [referrals, setReferrals] = useState<ReferralRelationship[]>([]);
  const [riskCases, setRiskCases] = useState<RiskCase[]>([]);
  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [staff, setStaff] = useState<StaffItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [alerts, setAlerts] = useState<SystemAlert[]>([]);
  const [reconBatches, setReconBatches] = useState<ReconciliationBatch[]>([]);
  const [systemConfig, setSystemConfig] = useState<AdminSystemConfig>(DEFAULT_CONFIG_PLACEHOLDER);
  const [toasts, setToasts] = useState<ToastInfo[]>([]);

  const isAuthenticated = Boolean(authToken && currentStaffState.id);

  const showToast = useCallback((message: string, type: ToastInfo['type'] = 'success') => {
    const id = 'toast_' + Date.now() + Math.random().toString(36).substring(2, 5);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const clearClientSession = useCallback(() => {
    setAuthToken(null);
    setCurrentStaffState(DEFAULT_STAFF_PLACEHOLDER);
    setLoginAt(null);
    setLogoutModalOpen(false);
    setActiveTab('overview');
    setSearchQuery('');
    setUsers([]);
    setPartners([]);
    setCampaigns([]);
    setTransactions([]);
    setLedger([]);
    setPayouts([]);
    setReferrals([]);
    setRiskCases([]);
    setTickets([]);
    setReviews([]);
    setStaff([]);
    setAuditLogs([]);
    setAlerts([]);
    setReconBatches([]);
    setSystemConfig(DEFAULT_CONFIG_PLACEHOLDER);
  }, []);

  const applyBootstrap = useCallback((data: BootstrapResponse) => {
    setStaff(data.staff);
    setUsers(data.users);
    setPartners(data.partners);
    setCampaigns(data.campaigns);
    setTransactions(data.transactions);
    setLedger(data.ledger);
    setPayouts(data.payouts);
    setReferrals(data.referrals);
    setRiskCases(data.riskCases);
    setTickets(data.tickets);
    setReviews(data.reviews);
    setAuditLogs(data.auditLogs);
    setAlerts(data.alerts);
    setReconBatches(data.reconBatches);
    setSystemConfig(data.systemConfig);
  }, []);

  const refreshAuthStatus = useCallback(async () => {
    setIsLoadingAuthStatus(true);
    try {
      const status = await adminApi.getAuthStatus();
      setAuthStatus(status);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Không thể kiểm tra trạng thái xác thực máy chủ.';
      showToast(message, 'error');
    } finally {
      setIsLoadingAuthStatus(false);
    }
  }, [showToast]);

  useEffect(() => {
    void refreshAuthStatus();
  }, [refreshAuthStatus]);

  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [activeTab]);

  const handleApiError = useCallback(
    (err: unknown, fallbackMessage: string) => {
      if (err instanceof AdminApiError && err.status === 401) {
        clearClientSession();
        void refreshAuthStatus();
        showToast('Phiên làm việc đã hết hạn hoặc bị thu hồi. Vui lòng đăng nhập lại.', 'warning');
        return;
      }
      const message = err instanceof Error ? err.message : fallbackMessage;
      showToast(message, 'error');
    },
    [clearClientSession, refreshAuthStatus, showToast]
  );

  const applyAuthenticatedSession = useCallback(
    (res: AuthSessionResponse) => {
      setAuthToken(res.token);
      setCurrentStaffState(res.staff);
      setActiveRoleState(res.staff.role);
      setLoginAt(res.loginAt);
      setActiveTab('overview');
      setLogoutModalOpen(false);
      applyBootstrap(res.bootstrap);
    },
    [applyBootstrap]
  );

  const setupInitialAdmin = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await adminApi.setupInitialAdmin(email, password);
      applyAuthenticatedSession(res);
      await refreshAuthStatus();
      showToast(`Đã thiết lập mật khẩu quản trị và đăng nhập thành công (${res.staff.name})!`, 'success');
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Không thể thiết lập mật khẩu quản trị.'
      };
    }
  };

  const login = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await adminApi.login(email, password);
      applyAuthenticatedSession(res);
      showToast(`Đăng nhập thành công. Chào mừng ${res.staff.name}!`, 'success');
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Đăng nhập thất bại.'
      };
    }
  };

  const openLogoutModal = () => setLogoutModalOpen(true);
  const closeLogoutModal = () => setLogoutModalOpen(false);

  const confirmLogout = async () => {
    if (authToken) {
      try {
        await adminApi.logout(authToken);
      } catch {
        // Proceed with client memory purge even if token already expired
      }
    }
    clearClientSession();
    await refreshAuthStatus();
    showToast('Đã đăng xuất an toàn và thu hồi token phiên làm việc.', 'info');
  };

  const refreshData = useCallback(
    async (silent = false): Promise<boolean> => {
      if (!authToken) return false;
      setIsSyncing(true);
      try {
        const data = await adminApi.getBootstrap(authToken, dateFilter);
        applyBootstrap(data);
        if (!silent) {
          showToast('Dữ liệu đã được đồng bộ từ Backend & Sổ cái.', 'info');
        }
        return true;
      } catch (err) {
        handleApiError(err, 'Không thể đồng bộ dữ liệu từ máy chủ.');
        return false;
      } finally {
        setIsSyncing(false);
      }
    },
    [authToken, dateFilter, applyBootstrap, handleApiError, showToast]
  );

  useEffect(() => {
    if (authToken) {
      void refreshData(true);
    }
  }, [dateFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const setActiveRole = async (role: AdminRole): Promise<boolean> => {
    if (!authToken) return false;
    try {
      const res = await adminApi.switchRole(authToken, role);
      setAuthToken(res.token);
      setCurrentStaffState(res.staff);
      setActiveRoleState(res.staff.role);
      setLoginAt(res.loginAt);
      setStaff(res.staffList);
      setAuditLogs(prev => [res.auditLog, ...prev]);
      showToast(`Đã chuyển phiên làm việc RBAC sang vai trò: ${res.staff.roleTitle}`, 'info');
      return true;
    } catch (err) {
      handleApiError(err, 'Không thể chuyển đổi vai trò RBAC.');
      return false;
    }
  };

  const toggleSidebar = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setMobileSidebarOpen(prev => !prev);
    } else {
      setSidebarCollapsed(prev => !prev);
    }
  };

  const approvePayout = async (payoutId: string, note?: string): Promise<boolean> => {
    if (!authToken) return false;
    try {
      const res = await adminApi.approvePayout(authToken, payoutId, note);
      setPayouts(prev => prev.map(p => (p.id === payoutId ? res.payout : p)));
      setLedger(prev => [res.ledgerEntry, ...prev]);
      if (res.user) {
        setUsers(prev => prev.map(u => (u.id === res.user!.id ? res.user! : u)));
      }
      setAuditLogs(prev => [res.auditLog, ...prev]);
      showToast(
        `Đã duyệt chi trả lệnh ${payoutId} số tiền ${res.payout.amount.toLocaleString('vi-VN')} VNĐ thành công!`,
        'success'
      );
      return true;
    } catch (err) {
      handleApiError(err, 'Không thể duyệt lệnh chi trả.');
      return false;
    }
  };

  const rejectPayout = async (payoutId: string, reason: string): Promise<boolean> => {
    if (!authToken) return false;
    try {
      const res = await adminApi.rejectPayout(authToken, payoutId, reason);
      setPayouts(prev => prev.map(p => (p.id === payoutId ? res.payout : p)));
      setAuditLogs(prev => [res.auditLog, ...prev]);
      showToast(`Đã từ chối lệnh rút tiền ${payoutId}. Lý do: ${reason}`, 'warning');
      return true;
    } catch (err) {
      handleApiError(err, 'Không thể từ chối lệnh chi trả.');
      return false;
    }
  };

  const reverseTransaction = async (txId: string, reason: string): Promise<boolean> => {
    if (!authToken) return false;
    try {
      const res = await adminApi.reverseTransaction(authToken, txId, reason);
      setTransactions(prev => prev.map(t => (t.id === txId ? res.transaction : t)));
      setLedger(prev => [res.ledgerEntry, ...prev]);
      if (res.user) {
        setUsers(prev => prev.map(u => (u.id === res.user!.id ? res.user! : u)));
      }
      setAuditLogs(prev => [res.auditLog, ...prev]);
      showToast(`Đã tạo bút toán đảo cho giao dịch ${txId} và ghi sổ cái bất biến thành công!`, 'success');
      return true;
    } catch (err) {
      handleApiError(err, 'Không thể tạo bút toán đảo giao dịch.');
      return false;
    }
  };

  const confirmTransaction = async (txId: string): Promise<boolean> => {
    if (!authToken) return false;
    try {
      const res = await adminApi.confirmTransaction(authToken, txId);
      setTransactions(prev => prev.map(t => (t.id === txId ? res.transaction : t)));
      setLedger(prev => [res.ledgerEntry, ...prev]);
      setAuditLogs(prev => [res.auditLog, ...prev]);
      showToast(`Đã xác nhận giao dịch ${txId} thành công!`, 'success');
      return true;
    } catch (err) {
      handleApiError(err, 'Không thể xác nhận giao dịch.');
      return false;
    }
  };

  const toggleUserStatus = async (
    userId: string,
    newStatus: UserStatus,
    reason: string
  ): Promise<boolean> => {
    if (!authToken) return false;
    try {
      const res = await adminApi.updateUserStatus(authToken, userId, newStatus, reason);
      setUsers(prev => prev.map(u => (u.id === userId ? res.user : u)));
      setAuditLogs(prev => [res.auditLog, ...prev]);
      showToast(`Đã cập nhật trạng thái người dùng ${userId} sang ${newStatus}!`, 'info');
      return true;
    } catch (err) {
      handleApiError(err, 'Không thể cập nhật trạng thái người dùng.');
      return false;
    }
  };

  const createPartner = async (
    payload: CreatePartnerPayload
  ): Promise<PartnerItem | null> => {
    if (!authToken) return null;
    try {
      const res = await adminApi.createPartner(authToken, payload);
      setPartners(prev => [res.partner, ...prev]);
      setAuditLogs(prev => [res.auditLog, ...prev]);
      showToast(
        `Đã tạo mới đối tác / cửa hàng ${res.partner.name} (${res.partner.code}) thành công!`,
        'success'
      );
      return res.partner;
    } catch (err) {
      handleApiError(err, 'Không thể tạo mới đối tác hoặc cửa hàng.');
      return null;
    }
  };

  const togglePartnerStatus = async (
    partnerId: string,
    newStatus: PartnerStatus,
    reason?: string
  ): Promise<boolean> => {
    if (!authToken) return false;
    try {
      const res = await adminApi.updatePartnerStatus(authToken, partnerId, newStatus, reason);
      setPartners(prev => prev.map(p => (p.id === partnerId ? res.partner : p)));
      setAuditLogs(prev => [res.auditLog, ...prev]);
      showToast(`Đã chuyển trạng thái đối tác ${res.partner.name} sang ${res.partner.status}!`, 'info');
      return true;
    } catch (err) {
      handleApiError(err, 'Không thể cập nhật trạng thái đối tác.');
      return false;
    }
  };

  const uploadPartnerDocument = async (
    partnerId: string,
    payload: {
      category: PartnerDocumentCategory;
      fileName: string;
      mimeType: string;
      contentBase64: string;
      note?: string;
    }
  ): Promise<PartnerItem | null> => {
    if (!authToken) return null;
    try {
      const res = await adminApi.uploadPartnerDocument(authToken, partnerId, payload);
      setPartners(prev => prev.map(p => (p.id === partnerId ? res.partner : p)));
      setAuditLogs(prev => [res.auditLog, ...prev]);
      showToast(`Đã tải lên ${res.document.title} (${res.document.fileName})!`, 'success');
      return res.partner;
    } catch (err) {
      handleApiError(err, 'Không thể tải lên giấy tờ KYB.');
      return null;
    }
  };

  const deletePartnerDocument = async (
    partnerId: string,
    docId: string
  ): Promise<PartnerItem | null> => {
    if (!authToken) return null;
    try {
      const res = await adminApi.deletePartnerDocument(authToken, partnerId, docId);
      setPartners(prev => prev.map(p => (p.id === partnerId ? res.partner : p)));
      setAuditLogs(prev => [res.auditLog, ...prev]);
      showToast('Đã gỡ bỏ tài liệu KYB khỏi hồ sơ đối tác.', 'info');
      return res.partner;
    } catch (err) {
      handleApiError(err, 'Không thể xóa tài liệu KYB.');
      return null;
    }
  };

  const downloadPartnerDocument = async (
    partnerId: string,
    docId: string,
    fileName: string
  ): Promise<void> => {
    if (!authToken) return;
    try {
      const blob = await adminApi.fetchPartnerDocumentBlob(authToken, partnerId, docId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (err) {
      handleApiError(err, 'Không thể tải xuống tệp hồ sơ.');
    }
  };

  const approvePartnerApplication = async (
    partnerId: string,
    payload: { defaultCommissionRate?: number; contractEndDate?: string; note?: string }
  ): Promise<PartnerItem | null> => {
    if (!authToken) return null;
    try {
      const res = await adminApi.approvePartnerApplication(authToken, partnerId, payload);
      setPartners(prev => prev.map(p => (p.id === partnerId ? res.partner : p)));
      setAuditLogs(prev => [res.auditLog, ...prev]);
      showToast(`Đã phê duyệt đối tác ${res.partner.name} (ACTIVE)!`, 'success');
      return res.partner;
    } catch (err) {
      handleApiError(err, 'Không thể phê duyệt đối tác.');
      return null;
    }
  };

  const rejectPartnerApplication = async (
    partnerId: string,
    reason: string
  ): Promise<PartnerItem | null> => {
    if (!authToken) return null;
    try {
      const res = await adminApi.rejectPartnerApplication(authToken, partnerId, reason);
      setPartners(prev => prev.map(p => (p.id === partnerId ? res.partner : p)));
      setAuditLogs(prev => [res.auditLog, ...prev]);
      showToast(`Đã từ chối hồ sơ đối tác ${res.partner.name}.`, 'warning');
      return res.partner;
    } catch (err) {
      handleApiError(err, 'Không thể từ chối hồ sơ đối tác.');
      return null;
    }
  };

  const provisionMerchantAccount = async (
    partnerId: string,
    payload: { loginEmail: string; ownerName: string; password: string }
  ): Promise<PartnerItem | null> => {
    if (!authToken) return null;
    try {
      const res = await adminApi.provisionMerchantAccount(authToken, partnerId, payload);
      setPartners(prev => prev.map(p => (p.id === partnerId ? res.partner : p)));
      setAuditLogs(prev => [res.auditLog, ...prev]);
      showToast(
        `Đã cấp tài khoản đăng nhập Merchant (${res.merchantAccount.loginEmail}) cho ${res.partner.name}!`,
        'success'
      );
      return res.partner;
    } catch (err) {
      handleApiError(err, 'Không thể cấp tài khoản đăng nhập doanh nghiệp.');
      return null;
    }
  };

  const updateMerchantAccountStatus = async (
    partnerId: string,
    status: 'ACTIVE' | 'SUSPENDED',
    reason: string
  ): Promise<PartnerItem | null> => {
    if (!authToken) return null;
    try {
      const res = await adminApi.updateMerchantAccountStatus(authToken, partnerId, status, reason);
      setPartners(prev => prev.map(p => (p.id === partnerId ? res.partner : p)));
      setAuditLogs(prev => [res.auditLog, ...prev]);
      showToast(
        `Đã chuyển trạng thái tài khoản Merchant sang ${status}.`,
        status === 'ACTIVE' ? 'success' : 'warning'
      );
      return res.partner;
    } catch (err) {
      handleApiError(err, 'Không thể cập nhật trạng thái tài khoản doanh nghiệp.');
      return null;
    }
  };

  const approveCampaign = async (campaignId: string): Promise<boolean> => {
    if (!authToken) return false;
    try {
      const res = await adminApi.approveCampaign(authToken, campaignId);
      setCampaigns(prev => prev.map(c => (c.id === campaignId ? res.campaign : c)));
      setAuditLogs(prev => [res.auditLog, ...prev]);
      showToast(`Đã kích hoạt chiến dịch ${campaignId}!`, 'success');
      return true;
    } catch (err) {
      handleApiError(err, 'Không thể kích hoạt chiến dịch.');
      return false;
    }
  };

  const toggleCampaignStatus = async (
    campaignId: string,
    newStatus: CampaignStatus,
    reason?: string
  ): Promise<boolean> => {
    if (!authToken) return false;
    try {
      const res = await adminApi.updateCampaignStatus(authToken, campaignId, newStatus, reason);
      setCampaigns(prev => prev.map(c => (c.id === campaignId ? res.campaign : c)));
      setAuditLogs(prev => [res.auditLog, ...prev]);
      showToast(`Đã chuyển trạng thái chiến dịch ${res.campaign.code} sang ${res.campaign.status}!`, 'info');
      return true;
    } catch (err) {
      handleApiError(err, 'Không thể cập nhật trạng thái chiến dịch.');
      return false;
    }
  };

  const resolveRiskCase = async (
    caseId: string,
    status: 'RESOLVED_CLEAN' | 'PENALIZED' | 'INVESTIGATING',
    note: string
  ): Promise<boolean> => {
    if (!authToken) return false;
    try {
      const res = await adminApi.resolveRiskCase(authToken, caseId, status, note);
      setRiskCases(prev => prev.map(c => (c.id === caseId ? res.riskCase : c)));
      setAuditLogs(prev => [res.auditLog, ...prev]);
      showToast(`Đã xử lý Risk Case ${caseId}: ${status}!`, 'success');
      return true;
    } catch (err) {
      handleApiError(err, 'Không thể xử lý hồ sơ rủi ro.');
      return false;
    }
  };

  const updateTicketStatus = async (
    ticketId: string,
    status: TicketItem['status'],
    replyText?: string,
    isInternalNote = false
  ): Promise<boolean> => {
    if (!authToken) return false;
    try {
      const res = await adminApi.updateTicket(authToken, ticketId, status, replyText, isInternalNote);
      setTickets(prev => prev.map(t => (t.id === ticketId ? res.ticket : t)));
      setAuditLogs(prev => [res.auditLog, ...prev]);
      showToast(`Đã cập nhật ticket ${ticketId}!`, 'success');
      return true;
    } catch (err) {
      handleApiError(err, 'Không thể cập nhật ticket.');
      return false;
    }
  };

  const updateReviewStatus = async (
    reviewId: string,
    status: ReviewItem['status'],
    note?: string
  ): Promise<boolean> => {
    if (!authToken) return false;
    try {
      const res = await adminApi.updateReviewStatus(authToken, reviewId, status, note);
      setReviews(prev => prev.map(r => (r.id === reviewId ? res.review : r)));
      setAuditLogs(prev => [res.auditLog, ...prev]);
      showToast(`Đã cập nhật kiểm duyệt đánh giá ${reviewId}!`, 'success');
      return true;
    } catch (err) {
      handleApiError(err, 'Không thể kiểm duyệt đánh giá.');
      return false;
    }
  };

  const reconcileBatch = async (batchId: string): Promise<boolean> => {
    if (!authToken) return false;
    try {
      const res = await adminApi.reconcileBatch(authToken, batchId);
      setReconBatches(prev => prev.map(b => (b.id === batchId ? res.batch : b)));
      setAuditLogs(prev => [res.auditLog, ...prev]);
      showToast(`Đã hoàn tất đối soát 3 bên đợt ${batchId}!`, 'success');
      return true;
    } catch (err) {
      handleApiError(err, 'Không thể hoàn tất đối soát 3 bên.');
      return false;
    }
  };

  const markAlertAsRead = async (alertId: string): Promise<void> => {
    if (!authToken) return;
    try {
      const res = await adminApi.markAlertRead(authToken, alertId);
      setAlerts(prev => prev.map(a => (a.id === alertId ? res.alert : a)));
    } catch (err) {
      handleApiError(err, 'Không thể cập nhật trạng thái cảnh báo.');
    }
  };

  const markAllAlertsAsRead = async (): Promise<void> => {
    if (!authToken) return;
    try {
      const res = await adminApi.markAllAlertsRead(authToken);
      setAlerts(res.alerts);
    } catch (err) {
      handleApiError(err, 'Không thể cập nhật cảnh báo.');
    }
  };

  const updateSystemConfig = async (updates: Partial<AdminSystemConfig>): Promise<boolean> => {
    if (!authToken) return false;
    try {
      const res = await adminApi.updateConfig(authToken, updates);
      setSystemConfig(res.systemConfig);
      setAuditLogs(prev => [res.auditLog, ...prev]);
      showToast('Đã lưu cấu hình tham số vận hành hệ thống lên máy chủ!', 'success');
      return true;
    } catch (err) {
      handleApiError(err, 'Không thể cập nhật cấu hình hệ thống.');
      return false;
    }
  };

  const exportCSV = async (datasetName: string): Promise<void> => {
    if (!authToken) return;
    try {
      const res = await adminApi.exportDataset(authToken, datasetName);
      setAuditLogs(prev => [res.auditLog, ...prev]);

      if (typeof window !== 'undefined' && typeof Blob !== 'undefined') {
        const blob = new Blob([res.csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', res.filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }

      showToast(`Đã kết xuất tập tin ${res.filename} và ghi nhận Audit Log.`, 'info');
    } catch (err) {
      handleApiError(err, 'Không thể xuất tập tin CSV.');
    }
  };

  return (
    <AdminContext.Provider
      value={{
        isAuthenticated,
        authStatus,
        isLoadingAuthStatus,
        refreshAuthStatus,
        loginAt,
        logoutModalOpen,
        openLogoutModal,
        closeLogoutModal,
        setupInitialAdmin,
        login,
        confirmLogout,
        activeTab,
        setActiveTab,
        activeRole,
        setActiveRole,
        currentStaff: currentStaffState,
        dateFilter,
        setDateFilter,
        searchQuery,
        setSearchQuery,
        sidebarCollapsed,
        setSidebarCollapsed,
        mobileSidebarOpen,
        setMobileSidebarOpen,
        toggleSidebar,
        isSyncing,
        refreshData: () => refreshData(false),
        users,
        partners,
        campaigns,
        transactions,
        ledger,
        payouts,
        referrals,
        riskCases,
        tickets,
        reviews,
        staff,
        auditLogs,
        alerts,
        reconBatches,
        systemConfig,
        approvePayout,
        rejectPayout,
        reverseTransaction,
        confirmTransaction,
        toggleUserStatus,
        createPartner,
        togglePartnerStatus,
        uploadPartnerDocument,
        deletePartnerDocument,
        downloadPartnerDocument,
        approvePartnerApplication,
        rejectPartnerApplication,
        provisionMerchantAccount,
        updateMerchantAccountStatus,
        approveCampaign,
        toggleCampaignStatus,
        resolveRiskCase,
        updateTicketStatus,
        updateReviewStatus,
        reconcileBatch,
        markAlertAsRead,
        markAllAlertsAsRead,
        updateSystemConfig,
        exportCSV,
        toasts,
        dismissToast,
        showToast
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};
