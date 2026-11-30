import {
  AdminAuthStatus,
  AdminRole,
  AdminSystemConfig,
  AuditLogItem,
  CampaignItem,
  CampaignStatus,
  CreatePartnerPayload,
  LedgerEntry,
  MerchantAccountSummary,
  PartnerDocumentCategory,
  PartnerDocumentItem,
  PartnerItem,
  PartnerStatus,
  PayoutItem,
  ReconciliationBatch,
  ReferralRelationship,
  ReviewItem,
  RiskCase,
  StaffItem,
  SystemAlert,
  TicketItem,
  TransactionItem,
  UserItem,
  UserStatus,
} from '../types/admin';

export class AdminApiError extends Error {
  public readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export interface BootstrapResponse {
  dateFilter: string;
  staff: StaffItem[];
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
  auditLogs: AuditLogItem[];
  alerts: SystemAlert[];
  reconBatches: ReconciliationBatch[];
  systemConfig: AdminSystemConfig;
}

export interface AuthSessionResponse {
  token: string;
  loginAt: string;
  staff: StaffItem;
  bootstrap: BootstrapResponse;
}

const BASE_URL = '/api/v1/admin/portal';

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.body) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      ...headers,
      ...(options.headers as Record<string, string> | undefined),
    },
  });

  let payload: { success?: boolean; data?: T; error?: string } | null = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok || !payload?.success) {
    throw new AdminApiError(
      payload?.error || `Yêu cầu máy chủ thất bại (HTTP ${res.status}).`,
      res.status
    );
  }

  return payload.data as T;
}

export const adminApi = {
  getAuthStatus(): Promise<AdminAuthStatus> {
    return request<AdminAuthStatus>('/auth/status', { method: 'GET' });
  },

  setupInitialAdmin(email: string, password: string): Promise<AuthSessionResponse> {
    return request<AuthSessionResponse>('/auth/setup', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  login(email: string, password: string): Promise<AuthSessionResponse> {
    return request<AuthSessionResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  switchRole(
    token: string,
    role: AdminRole
  ): Promise<{
    token: string;
    loginAt: string;
    staff: StaffItem;
    staffList: StaffItem[];
    auditLog: AuditLogItem;
  }> {
    return request(
      '/auth/switch-role',
      {
        method: 'POST',
        body: JSON.stringify({ role }),
      },
      token
    );
  },

  logout(token: string): Promise<{ loggedOut: boolean }> {
    return request('/auth/logout', { method: 'POST' }, token);
  },

  getBootstrap(token: string, dateFilter = 'this_month'): Promise<BootstrapResponse> {
    return request<BootstrapResponse>(
      `/bootstrap?dateFilter=${encodeURIComponent(dateFilter)}`,
      { method: 'GET' },
      token
    );
  },

  updateUserStatus(
    token: string,
    userId: string,
    status: UserStatus,
    reason: string
  ): Promise<{ user: UserItem; auditLog: AuditLogItem }> {
    return request(
      `/users/${encodeURIComponent(userId)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status, reason }),
      },
      token
    );
  },

  createPartner(
    token: string,
    payload: CreatePartnerPayload
  ): Promise<{ partner: PartnerItem; auditLog: AuditLogItem }> {
    return request(
      '/partners',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    );
  },

  updatePartnerStatus(
    token: string,
    partnerId: string,
    status: PartnerStatus,
    reason?: string
  ): Promise<{ partner: PartnerItem; auditLog: AuditLogItem }> {
    return request(
      `/partners/${encodeURIComponent(partnerId)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status, reason }),
      },
      token
    );
  },

  uploadPartnerDocument(
    token: string,
    partnerId: string,
    payload: {
      category: PartnerDocumentCategory;
      fileName: string;
      mimeType: string;
      contentBase64: string;
      note?: string;
    }
  ): Promise<{ partner: PartnerItem; document: PartnerDocumentItem; auditLog: AuditLogItem }> {
    return request(
      `/partners/${encodeURIComponent(partnerId)}/documents`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    );
  },

  deletePartnerDocument(
    token: string,
    partnerId: string,
    docId: string
  ): Promise<{ partner: PartnerItem; auditLog: AuditLogItem }> {
    return request(
      `/partners/${encodeURIComponent(partnerId)}/documents/${encodeURIComponent(docId)}`,
      { method: 'DELETE' },
      token
    );
  },

  async fetchPartnerDocumentBlob(
    token: string,
    partnerId: string,
    docId: string
  ): Promise<Blob> {
    const res = await fetch(
      `${BASE_URL}/partners/${encodeURIComponent(partnerId)}/documents/${encodeURIComponent(docId)}/content`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    if (!res.ok) {
      throw new AdminApiError('Không thể tải tệp hồ sơ KYB.', res.status);
    }
    return res.blob();
  },

  approvePartnerApplication(
    token: string,
    partnerId: string,
    payload: { defaultCommissionRate?: number; contractEndDate?: string; note?: string }
  ): Promise<{ partner: PartnerItem; auditLog: AuditLogItem }> {
    return request(
      `/partners/${encodeURIComponent(partnerId)}/approve`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    );
  },

  rejectPartnerApplication(
    token: string,
    partnerId: string,
    reason: string
  ): Promise<{ partner: PartnerItem; auditLog: AuditLogItem }> {
    return request(
      `/partners/${encodeURIComponent(partnerId)}/reject`,
      {
        method: 'POST',
        body: JSON.stringify({ reason }),
      },
      token
    );
  },

  provisionMerchantAccount(
    token: string,
    partnerId: string,
    payload: { loginEmail: string; ownerName: string; password: string }
  ): Promise<{
    partner: PartnerItem;
    merchantAccount: MerchantAccountSummary;
    auditLog: AuditLogItem;
  }> {
    return request(
      `/partners/${encodeURIComponent(partnerId)}/merchant-account`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    );
  },

  updateMerchantAccountStatus(
    token: string,
    partnerId: string,
    status: 'ACTIVE' | 'SUSPENDED',
    reason: string
  ): Promise<{
    partner: PartnerItem;
    merchantAccount: MerchantAccountSummary;
    auditLog: AuditLogItem;
  }> {
    return request(
      `/partners/${encodeURIComponent(partnerId)}/merchant-account/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status, reason }),
      },
      token
    );
  },

  approveCampaign(
    token: string,
    campaignId: string
  ): Promise<{ campaign: CampaignItem; auditLog: AuditLogItem }> {
    return request(
      `/campaigns/${encodeURIComponent(campaignId)}/approve`,
      { method: 'POST' },
      token
    );
  },

  updateCampaignStatus(
    token: string,
    campaignId: string,
    status: CampaignStatus,
    reason?: string
  ): Promise<{ campaign: CampaignItem; auditLog: AuditLogItem }> {
    return request(
      `/campaigns/${encodeURIComponent(campaignId)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status, reason }),
      },
      token
    );
  },

  confirmTransaction(
    token: string,
    txId: string
  ): Promise<{ transaction: TransactionItem; ledgerEntry: LedgerEntry; auditLog: AuditLogItem }> {
    return request(
      `/transactions/${encodeURIComponent(txId)}/confirm`,
      { method: 'POST' },
      token
    );
  },

  reverseTransaction(
    token: string,
    txId: string,
    reason: string
  ): Promise<{
    transaction: TransactionItem;
    ledgerEntry: LedgerEntry;
    user: UserItem | null;
    auditLog: AuditLogItem;
  }> {
    return request(
      `/transactions/${encodeURIComponent(txId)}/reverse`,
      {
        method: 'POST',
        body: JSON.stringify({ reason }),
      },
      token
    );
  },

  reconcileBatch(
    token: string,
    batchId: string
  ): Promise<{ batch: ReconciliationBatch; auditLog: AuditLogItem }> {
    return request(
      `/reconciliation/batches/${encodeURIComponent(batchId)}/reconcile`,
      { method: 'POST' },
      token
    );
  },

  approvePayout(
    token: string,
    payoutId: string,
    note?: string
  ): Promise<{
    payout: PayoutItem;
    ledgerEntry: LedgerEntry;
    user: UserItem | null;
    auditLog: AuditLogItem;
  }> {
    return request(
      `/payouts/${encodeURIComponent(payoutId)}/approve`,
      {
        method: 'POST',
        body: JSON.stringify({ note }),
      },
      token
    );
  },

  rejectPayout(
    token: string,
    payoutId: string,
    reason: string
  ): Promise<{ payout: PayoutItem; auditLog: AuditLogItem }> {
    return request(
      `/payouts/${encodeURIComponent(payoutId)}/reject`,
      {
        method: 'POST',
        body: JSON.stringify({ reason }),
      },
      token
    );
  },

  resolveRiskCase(
    token: string,
    caseId: string,
    status: 'RESOLVED_CLEAN' | 'PENALIZED' | 'INVESTIGATING',
    note: string
  ): Promise<{ riskCase: RiskCase; auditLog: AuditLogItem }> {
    return request(
      `/risk-cases/${encodeURIComponent(caseId)}/resolve`,
      {
        method: 'POST',
        body: JSON.stringify({ status, note }),
      },
      token
    );
  },

  updateTicket(
    token: string,
    ticketId: string,
    status: TicketItem['status'],
    replyText?: string,
    isInternalNote = false
  ): Promise<{ ticket: TicketItem; auditLog: AuditLogItem }> {
    return request(
      `/tickets/${encodeURIComponent(ticketId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status, replyText, isInternalNote }),
      },
      token
    );
  },

  updateReviewStatus(
    token: string,
    reviewId: string,
    status: ReviewItem['status'],
    note?: string
  ): Promise<{ review: ReviewItem; auditLog: AuditLogItem }> {
    return request(
      `/reviews/${encodeURIComponent(reviewId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status, note }),
      },
      token
    );
  },

  markAlertRead(token: string, alertId: string): Promise<{ alert: SystemAlert }> {
    return request(
      `/alerts/${encodeURIComponent(alertId)}/read`,
      { method: 'PATCH' },
      token
    );
  },

  markAllAlertsRead(token: string): Promise<{ alerts: SystemAlert[] }> {
    return request('/alerts/read-all', { method: 'POST' }, token);
  },

  updateConfig(
    token: string,
    updates: Partial<AdminSystemConfig>
  ): Promise<{ systemConfig: AdminSystemConfig; auditLog: AuditLogItem }> {
    return request(
      '/config',
      {
        method: 'PATCH',
        body: JSON.stringify(updates),
      },
      token
    );
  },

  exportDataset(
    token: string,
    datasetName: string
  ): Promise<{ filename: string; csvContent: string; auditLog: AuditLogItem }> {
    return request(
      '/export',
      {
        method: 'POST',
        body: JSON.stringify({ datasetName }),
      },
      token
    );
  },
};
