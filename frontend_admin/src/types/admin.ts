export type AdminRole = 
  | 'SUPER_ADMIN'
  | 'OPERATIONS_ADMIN'
  | 'FINANCE'
  | 'RISK_FRAUD'
  | 'CSKH'
  | 'MARKETING'
  | 'PARTNER_MANAGER'
  | 'AUDITOR';

export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'BANNED';
export type KYCStatus = 'VERIFIED' | 'PENDING' | 'UNVERIFIED' | 'REJECTED';

export interface UserItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  createdAt: string;
  lastActive: string;
  kycStatus: KYCStatus;
  status: UserStatus;
  ordersCount: number;
  totalGmv: number;
  cashbackPending: number;
  cashbackConfirmed: number;
  cashbackAvailable: number;
  cashbackPaid: number;
  referralPending: number;
  referralAvailable: number;
  referralPaid: number;
  referredBy?: {
    id: string;
    name: string;
    code: string;
  };
  f1ReferralsCount: number;
  riskFlag: boolean;
  riskReason?: string;
}

export type PartnerType = 'DIRECT_MERCHANT' | 'AFFILIATE_NETWORK' | 'ECOMMERCE_PLATFORM';
export type PartnerStatus = 'ACTIVE' | 'PENDING_APPROVAL' | 'PAUSED' | 'TERMINATED';

export type PartnerDocumentCategory =
  | 'ENTERPRISE_BUSINESS_LICENSE'
  | 'ENTERPRISE_TAX_CERT'
  | 'ENTERPRISE_CONTRACT'
  | 'REP_ID_FRONT'
  | 'REP_ID_BACK'
  | 'REP_AUTHORIZATION';

export type PartnerDocumentScope = 'ENTERPRISE' | 'REPRESENTATIVE';

export interface PartnerDocumentItem {
  id: string;
  category: PartnerDocumentCategory;
  scope: PartnerDocumentScope;
  title: string;
  fileName: string;
  mimeType: 'application/pdf' | 'image/jpeg' | 'image/png' | 'image/webp';
  sizeBytes: number;
  storageRelPath: string;
  uploadedBy: string;
  uploadedByRole: 'PARTNER' | 'ADMIN';
  uploadedAt: string;
  note?: string;
}

export interface MerchantAccountSummary {
  id: string;
  partnerId: string;
  loginEmail: string;
  ownerName: string;
  status: 'ACTIVE' | 'SUSPENDED';
  createdByStaffName: string;
  createdAt: string;
  updatedAt: string;
  lastLogin?: string;
}

export interface PartnerItem {
  id: string;
  code: string;
  name: string;
  companyName: string;
  taxCode: string;
  representative: string;
  email: string;
  phone: string;
  type: PartnerType;
  contractVersion: string;
  contractEndDate: string;
  defaultCommissionRate: number; // e.g. 0.08 (8%)
  storesCount: number;
  activeCampaignsCount: number;
  totalClicks: number;
  totalOrders: number;
  totalGmv: number;
  totalCommissionPaid: number;
  status: PartnerStatus;
  apiKeyStatus: 'ACTIVE' | 'INACTIVE' | 'ROTATED';
  webhookStatus: 'HEALTHY' | 'DEGRADED' | 'FAILED';
  webhookUrl: string;
  industry?: string;
  businessAddress?: string;
  representativePosition?: string;
  representativeIdNumber?: string;
  website?: string;
  interestedModels?: string[];
  registrationSource?: 'ADMIN_SEED' | 'PUBLIC_PARTNER_PORTAL';
  registeredAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  kybDocuments?: PartnerDocumentItem[];
  merchantAccount?: MerchantAccountSummary | null;
}

export interface CreatePartnerPayload {
  name: string;
  companyName?: string;
  taxCode: string;
  type: PartnerType;
  industry?: string;
  businessAddress?: string;
  representative: string;
  representativePosition?: string;
  representativeIdNumber?: string;
  email: string;
  phone: string;
  website?: string;
  webhookUrl?: string;
  defaultCommissionRate: number;
  storesCount: number;
  contractEndDate?: string;
  status: 'ACTIVE' | 'PENDING_APPROVAL';
  documents?: Array<{
    category: PartnerDocumentCategory;
    fileName: string;
    mimeType: string;
    contentBase64: string;
  }>;
  merchantAccount?: {
    create: boolean;
    loginEmail: string;
    ownerName: string;
    password: string;
  };
}

export type CampaignStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'ACTIVE' | 'PAUSED' | 'EXPIRED' | 'ENDED';

export interface CampaignItem {
  id: string;
  code: string;
  name: string;
  partnerId: string;
  partnerName: string;
  category: string;
  cashbackRate: number; // e.g. 0.05 (5%)
  partnerCommissionRate: number; // e.g. 0.08 (8%)
  referralRate: number; // e.g. 0.20 (20% of net commission)
  holdingDays: number; // e.g. 30 days
  totalBudget: number;
  usedBudget: number;
  startDate: string;
  endDate: string;
  status: CampaignStatus;
  maxPerOrder: number;
  minOrderValue: number;
  description: string;
}

export type TransactionStatus = 
  | 'PENDING'
  | 'CONFIRMED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'RETURNED'
  | 'REVERSED'
  | 'NEEDS_REVIEW'
  | 'DISPUTED';

export interface TransactionItem {
  id: string;
  partnerOrderId: string;
  clickTrackingId: string;
  userId: string;
  userName: string;
  partnerId: string;
  partnerName: string;
  campaignId: string;
  campaignName: string;
  gmv: number;
  grossCommission: number; // C = G * r
  deductions: number; // D
  netCommission: number; // N = C - D
  cashbackExpected: number; // B
  referralExpected: number; // R = N * q
  createdAt: string;
  updatedAt: string;
  status: TransactionStatus;
  dataSource: 'API_WEBHOOK' | 'FILE_IMPORT' | 'MANUAL';
  reconciliationStatus: 'MATCHED' | 'DISCREPANCY' | 'UNMATCHED';
  reversalOf?: string;
  disputeReason?: string;
}

export type LedgerSourceType = 
  | 'CASHBACK_ALLOCATION'
  | 'REFERRAL_COMMISSION'
  | 'PARTNER_COMMISSION_RECEIVABLE'
  | 'PAYOUT_DISBURSEMENT'
  | 'TRANSACTION_REVERSAL'
  | 'RECONCILIATION_ADJUSTMENT'
  | 'FEE_DEDUCTION';

export interface LedgerEntry {
  id: string;
  transactionId?: string;
  orderId?: string;
  userId?: string;
  beneficiaryName: string;
  sourceType: LedgerSourceType;
  amount: number;
  currency: 'VND';
  status: 'POSTED' | 'PENDING' | 'REVERSED';
  createdAt: string;
  confirmedAt?: string;
  payoutId?: string;
  reversalOf?: string;
  idempotencyKey: string;
  note: string;
}

export type PayoutStatus = 
  | 'PENDING_APPROVAL'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'FAILED'
  | 'REJECTED'
  | 'CANCELLED';

export interface PayoutItem {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  amount: number;
  availableBalanceAtRequest: number;
  fee: number;
  netPayout: number;
  bankName: string;
  bankAccountMasked: string;
  bankAccountHolder: string;
  requestedAt: string;
  processedAt?: string;
  status: PayoutStatus;
  requestedByStaff?: string;
  approvedByStaff?: string;
  rejectionReason?: string;
  providerReferenceCode?: string;
  idempotencyKey: string;
}

export interface ReferralRelationship {
  id: string;
  referrerId: string;
  referrerName: string;
  referrerCode: string;
  refereeId: string;
  refereeName: string;
  refereeEmail: string;
  attributionSource: string;
  boundAt: string;
  firstOrderDate?: string;
  totalQualifiedOrders: number;
  totalCommissionGenerated: number;
  status: 'ACTIVE' | 'FLAGGED_SELF_REFERRAL' | 'DISPUTED';
}

export interface RiskCase {
  id: string;
  entityType: 'USER' | 'TRANSACTION' | 'PAYOUT' | 'PARTNER';
  entityId: string;
  entityName: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  signalType: 
    | 'SELF_REFERRAL'
    | 'DEVICE_CLUSTER'
    | 'SUSPICIOUS_CLICK_BURST'
    | 'DUPLICATE_ORDER'
    | 'COUPON_ABUSE'
    | 'PAYOUT_IRREGULARITY';
  description: string;
  relatedAmount: number;
  assignedTo: string;
  status: 'NEW' | 'INVESTIGATING' | 'FROZEN' | 'RESOLVED_CLEAN' | 'PENALIZED';
  detectedAt: string;
  resolutionNote?: string;
}

export interface TicketItem {
  id: string;
  code: string;
  senderType: 'USER' | 'PARTNER';
  senderId: string;
  senderName: string;
  category: 
    | 'MISSING_ORDER'
    | 'WRONG_CASHBACK'
    | 'REJECTED_TRANSACTION'
    | 'PAYOUT_DELAY'
    | 'ACCOUNT_SUSPENSION'
    | 'REFERRAL_DISPUTE'
    | 'OTHER';
  priority: 'URGENT' | 'HIGH' | 'MEDIUM' | 'LOW';
  subject: string;
  status: 'NEW' | 'IN_PROGRESS' | 'WAITING_CUSTOMER' | 'RESOLVED' | 'CLOSED';
  slaHoursLeft: number;
  createdAt: string;
  assignedStaff: string;
  relatedOrderId?: string;
  messages: {
    sender: string;
    isStaff: boolean;
    isInternalNote: boolean;
    text: string;
    timestamp: string;
  }[];
}

export interface ReviewItem {
  id: string;
  userName: string;
  partnerName: string;
  rating: number; // 1-5
  comment: string;
  createdAt: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'HIDDEN_SPAM';
  orderValue: number;
  moderatorNote?: string;
}

export interface StaffItem {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  roleTitle: string;
  financialApprovalLimit: number; // VNĐ
  permissions: {
    canView: boolean;
    canCreate: boolean;
    canEdit: boolean;
    canApproveFinancial: boolean;
    canExport: boolean;
    canSuspend: boolean;
    canConfigure: boolean;
  };
  status: 'ACTIVE' | 'INACTIVE';
  lastLogin: string;
}

export interface AuditLogItem {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: AdminRole;
  action: string;
  entityType: string;
  entityId: string;
  beforeValue?: string;
  afterValue?: string;
  reason: string;
  ipAddress: string;
  timestamp: string;
  status: 'SUCCESS' | 'FAILED';
}

export interface SystemAlert {
  id: string;
  type: 'PAYOUT' | 'RECONCILIATION' | 'RISK' | 'TICKET' | 'WEBHOOK';
  title: string;
  description: string;
  severity: 'WARNING' | 'DANGER' | 'INFO';
  timestamp: string;
  read: boolean;
  targetTab: string;
}

export interface ReconciliationBatch {
  id: string;
  batchCode: string;
  partnerName: string;
  period: string;
  totalRecords: number;
  matchedCount: number;
  discrepancyCount: number;
  unmatchedCount: number;
  totalPartnerReportedGmv: number;
  totalLuvioTrackedGmv: number;
  varianceAmount: number;
  status: 'IN_REVIEW' | 'RECONCILED' | 'ADJUSTMENT_REQUIRED';
  createdAt: string;
}

export interface AdminSystemConfig {
  id: string;
  platformName: string;
  version: string;
  environment: string;
  lastReconciledAt: string;
  holdingPeriodDays: number;
  minPayoutThreshold: number;
  payoutFeeFixed: number;
  makerCheckerLimit: number;
  directReferralCommissionPercent: number;
  policyVersion: string;
  supportHotline: string;
  auditRetentionDays: number;
}

export interface StaffDirectoryItem {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  roleTitle: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface AdminAuthStatus {
  isConfigured: boolean;
  hasEnvPasscode: boolean;
  configuredEmails: string[];
  staffDirectory: StaffDirectoryItem[];
}

