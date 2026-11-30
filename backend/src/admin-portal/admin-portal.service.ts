import crypto from 'crypto';
import { MongoCollection, IMongoDocument } from '../database/mongodb.ts';
import { signJwtToken, JwtPayload } from '../microservices/identity/jwt.util.ts';
import { tokenRevocationService } from '../core/token-revocation.ts';
import { UserRole } from '../core/types.ts';
import {
  AdminCredentialDoc,
  AdminRole,
  AdminSystemConfig,
  AuditLogItem,
  CampaignItem,
  CampaignStatus,
  LedgerEntry,
  MerchantAccountDoc,
  MerchantAccountSummary,
  PartnerDocumentCategory,
  PartnerDocumentItem,
  PartnerDocumentScope,
  PartnerItem,
  PartnerStatus,
  PartnerType,
  PayoutItem,
  ReconciliationBatch,
  ReferralRelationship,
  ReviewItem,
  RiskCase,
  StaffDirectoryItem,
  StaffItem,
  StaffPermissions,
  SystemAlert,
  TicketItem,
  TransactionItem,
  UserItem,
  UserStatus,
} from './admin-portal.types.ts';
import {
  deletePartnerDocFile,
  generateDocId,
  readPartnerDocFile,
  savePartnerDocFile,
} from './partner-doc-storage.ts';
import {
  DEFAULT_ADMIN_STAFF,
  DEFAULT_SYSTEM_CONFIG,
  SEED_ALERTS,
  SEED_AUDIT_LOGS,
  SEED_CAMPAIGNS,
  SEED_LEDGER,
  SEED_PARTNERS,
  SEED_PAYOUTS,
  SEED_RECON_BATCHES,
  SEED_REFERRALS,
  SEED_REVIEWS,
  SEED_RISK_CASES,
  SEED_STAFF,
  SEED_TICKETS,
  SEED_TRANSACTIONS,
  SEED_USERS,
} from './seed-data.ts';

export class AdminServiceError extends Error {
  public readonly statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

type Doc<T> = T & IMongoDocument;

const ALL_ADMIN_ROLES: AdminRole[] = [
  'SUPER_ADMIN',
  'OPERATIONS_ADMIN',
  'FINANCE',
  'RISK_FRAUD',
  'CSKH',
  'MARKETING',
  'PARTNER_MANAGER',
  'AUDITOR',
];

const ROLE_PRESETS: Record<
  AdminRole,
  { roleTitle: string; financialApprovalLimit: number; permissions: StaffPermissions }
> = {
  SUPER_ADMIN: {
    roleTitle: 'Chủ quản hệ thống (Super Admin)',
    financialApprovalLimit: 500000000,
    permissions: {
      canView: true,
      canCreate: true,
      canEdit: true,
      canApproveFinancial: true,
      canExport: true,
      canSuspend: true,
      canConfigure: true,
    },
  },
  OPERATIONS_ADMIN: {
    roleTitle: 'Quản trị vận hành (Operations Admin)',
    financialApprovalLimit: 20000000,
    permissions: {
      canView: true,
      canCreate: true,
      canEdit: true,
      canApproveFinancial: false,
      canExport: true,
      canSuspend: true,
      canConfigure: false,
    },
  },
  FINANCE: {
    roleTitle: 'Trưởng phòng Tài chính (Finance Lead)',
    financialApprovalLimit: 100000000,
    permissions: {
      canView: true,
      canCreate: true,
      canEdit: true,
      canApproveFinancial: true,
      canExport: true,
      canSuspend: false,
      canConfigure: false,
    },
  },
  RISK_FRAUD: {
    roleTitle: 'Chuyên viên Kiểm soát Rủi ro (Risk & Fraud)',
    financialApprovalLimit: 0,
    permissions: {
      canView: true,
      canCreate: false,
      canEdit: true,
      canApproveFinancial: false,
      canExport: true,
      canSuspend: true,
      canConfigure: false,
    },
  },
  CSKH: {
    roleTitle: 'Chuyên viên CSKH & Khiếu nại (Support)',
    financialApprovalLimit: 0,
    permissions: {
      canView: true,
      canCreate: true,
      canEdit: true,
      canApproveFinancial: false,
      canExport: false,
      canSuspend: false,
      canConfigure: false,
    },
  },
  MARKETING: {
    roleTitle: 'Trưởng nhóm Marketing & Ưu đãi (Marketing Lead)',
    financialApprovalLimit: 0,
    permissions: {
      canView: true,
      canCreate: true,
      canEdit: true,
      canApproveFinancial: false,
      canExport: true,
      canSuspend: false,
      canConfigure: false,
    },
  },
  PARTNER_MANAGER: {
    roleTitle: 'Quản lý Đối tác & Chiến dịch (Partner Manager)',
    financialApprovalLimit: 0,
    permissions: {
      canView: true,
      canCreate: true,
      canEdit: true,
      canApproveFinancial: false,
      canExport: true,
      canSuspend: false,
      canConfigure: false,
    },
  },
  AUDITOR: {
    roleTitle: 'Kiểm toán viên nội bộ (Auditor - Chỉ xem)',
    financialApprovalLimit: 0,
    permissions: {
      canView: true,
      canCreate: false,
      canEdit: false,
      canApproveFinancial: false,
      canExport: true,
      canSuspend: false,
      canConfigure: false,
    },
  },
};

function stripMongoId<T>(doc: Doc<T>): T {
  const { _id: _omit, ...rest } = doc as Record<string, unknown>;
  return rest as T;
}

function withMongoId<T extends { id: string }>(item: T): Doc<T> {
  return { ...item, _id: item.id } as Doc<T>;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyScryptPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function constantTimeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf-8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf-8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function mapAdminRoleToCoreRole(role: AdminRole): UserRole {
  return role === 'SUPER_ADMIN' ? 'super_admin' : 'admin';
}

function formatViNow(): string {
  return new Date().toLocaleString('vi-VN');
}

function sanitizeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

function buildCsv(headers: string[], rows: unknown[][]): string {
  const lines = [headers.map(sanitizeCsvCell).join(',')];
  for (const row of rows) {
    lines.push(row.map(sanitizeCsvCell).join(','));
  }
  return `\uFEFF${lines.join('\n')}`;
}

const DOC_CATEGORY_META: Record<
  PartnerDocumentCategory,
  { scope: PartnerDocumentScope; title: string }
> = {
  ENTERPRISE_BUSINESS_LICENSE: {
    scope: 'ENTERPRISE',
    title: 'Giấy chứng nhận ĐKKD / GPKD doanh nghiệp',
  },
  ENTERPRISE_TAX_CERT: {
    scope: 'ENTERPRISE',
    title: 'Giấy chứng nhận Mã số thuế doanh nghiệp',
  },
  ENTERPRISE_CONTRACT: {
    scope: 'ENTERPRISE',
    title: 'Hợp đồng / Giấy xác nhận tài khoản doanh nghiệp',
  },
  REP_ID_FRONT: {
    scope: 'REPRESENTATIVE',
    title: 'CCCD / Hộ chiếu người đại diện (Mặt trước)',
  },
  REP_ID_BACK: {
    scope: 'REPRESENTATIVE',
    title: 'CCCD / Hộ chiếu người đại diện (Mặt sau)',
  },
  REP_AUTHORIZATION: {
    scope: 'REPRESENTATIVE',
    title: 'Giấy ủy quyền / Quyết định bổ nhiệm đại diện',
  },
};

function isValidPartnerDocCategory(value: string): value is PartnerDocumentCategory {
  return Object.prototype.hasOwnProperty.call(DOC_CATEGORY_META, value);
}

function toMerchantAccountSummary(doc: MerchantAccountDoc): MerchantAccountSummary {
  return {
    id: doc.id,
    partnerId: doc.partnerId,
    loginEmail: doc.loginEmail,
    ownerName: doc.ownerName,
    status: doc.status,
    createdByStaffName: doc.createdByStaffName,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    lastLogin: doc.lastLogin,
  };
}

function normalizeEmail(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim().toLowerCase() : '';
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

class AdminPortalService {
  private staffCol = new MongoCollection<Doc<StaffItem>>('admin_staff');
  private credCol = new MongoCollection<AdminCredentialDoc>('admin_credentials');
  private usersCol = new MongoCollection<Doc<UserItem>>('admin_users');
  private partnersCol = new MongoCollection<Doc<PartnerItem>>('admin_partners');
  private merchantAccountsCol = new MongoCollection<MerchantAccountDoc>('admin_merchant_accounts');
  private campaignsCol = new MongoCollection<Doc<CampaignItem>>('admin_campaigns');
  private transactionsCol = new MongoCollection<Doc<TransactionItem>>('admin_transactions');
  private ledgerCol = new MongoCollection<Doc<LedgerEntry>>('admin_ledger');
  private payoutsCol = new MongoCollection<Doc<PayoutItem>>('admin_payouts');
  private referralsCol = new MongoCollection<Doc<ReferralRelationship>>('admin_referrals');
  private riskCol = new MongoCollection<Doc<RiskCase>>('admin_risk_cases');
  private ticketsCol = new MongoCollection<Doc<TicketItem>>('admin_tickets');
  private reviewsCol = new MongoCollection<Doc<ReviewItem>>('admin_reviews');
  private auditCol = new MongoCollection<Doc<AuditLogItem>>('admin_audit_logs');
  private alertsCol = new MongoCollection<Doc<SystemAlert>>('admin_alerts');
  private reconCol = new MongoCollection<Doc<ReconciliationBatch>>('admin_recon_batches');
  private configCol = new MongoCollection<Doc<AdminSystemConfig>>('admin_config');

  private seedPromise: Promise<void> | null = null;

  async ensureSeeded(): Promise<void> {
    if (!this.seedPromise) {
      this.seedPromise = this.runSeed().catch((err) => {
        this.seedPromise = null;
        throw err;
      });
    }
    return this.seedPromise;
  }

  private async runSeed(): Promise<void> {
    if ((await this.staffCol.count()) === 0) {
      await this.staffCol.insertMany(SEED_STAFF.map(withMongoId));
    }

    // Ensure default Super Admin (admin@gmail.com) exists in staff & credentials MongoDB collections on initialization
    const defaultAdminEmail = DEFAULT_ADMIN_STAFF.email.toLowerCase();
    let defaultStaffDoc = await this.staffCol.findOne(
      (s) => s.email.toLowerCase() === defaultAdminEmail
    );
    if (!defaultStaffDoc) {
      defaultStaffDoc = await this.staffCol.insertOne(withMongoId(DEFAULT_ADMIN_STAFF));
    }
    const existingDefaultCred = await this.credCol.findOne(
      (c) => c.email.toLowerCase() === defaultAdminEmail || c.staffId === defaultStaffDoc!.id
    );
    if (!existingDefaultCred) {
      const initialPassword = (process.env.DEFAULT_ADMIN_INITIAL_PASSWORD || '123456').trim();
      await this.credCol.insertOne({
        _id: `CRED-${defaultStaffDoc.id}`,
        staffId: defaultStaffDoc.id,
        email: defaultAdminEmail,
        passwordHash: hashPassword(initialPassword),
      });
    }

    if ((await this.usersCol.count()) === 0) {
      await this.usersCol.insertMany(SEED_USERS.map(withMongoId));
    }
    if ((await this.partnersCol.count()) === 0) {
      await this.partnersCol.insertMany(SEED_PARTNERS.map(withMongoId));
    }
    if ((await this.campaignsCol.count()) === 0) {
      await this.campaignsCol.insertMany(SEED_CAMPAIGNS.map(withMongoId));
    }
    if ((await this.transactionsCol.count()) === 0) {
      await this.transactionsCol.insertMany(SEED_TRANSACTIONS.map(withMongoId));
    }
    if ((await this.ledgerCol.count()) === 0) {
      await this.ledgerCol.insertMany(SEED_LEDGER.map(withMongoId));
    }
    if ((await this.payoutsCol.count()) === 0) {
      await this.payoutsCol.insertMany(SEED_PAYOUTS.map(withMongoId));
    }
    if ((await this.referralsCol.count()) === 0) {
      await this.referralsCol.insertMany(SEED_REFERRALS.map(withMongoId));
    }
    if ((await this.riskCol.count()) === 0) {
      await this.riskCol.insertMany(SEED_RISK_CASES.map(withMongoId));
    }
    if ((await this.ticketsCol.count()) === 0) {
      await this.ticketsCol.insertMany(SEED_TICKETS.map(withMongoId));
    }
    if ((await this.reviewsCol.count()) === 0) {
      await this.reviewsCol.insertMany(SEED_REVIEWS.map(withMongoId));
    }
    if ((await this.auditCol.count()) === 0) {
      await this.auditCol.insertMany(SEED_AUDIT_LOGS.map(withMongoId));
    }
    if ((await this.alertsCol.count()) === 0) {
      await this.alertsCol.insertMany(SEED_ALERTS.map(withMongoId));
    }
    if ((await this.reconCol.count()) === 0) {
      await this.reconCol.insertMany(SEED_RECON_BATCHES.map(withMongoId));
    }
    if ((await this.configCol.count()) === 0) {
      await this.configCol.insertOne(withMongoId(DEFAULT_SYSTEM_CONFIG));
    }
  }

  private getEnvAdminPasscode(): string {
    return (process.env.ADMIN_PASSCODE || '').trim();
  }

  private async appendAuditLog(params: {
    actor: StaffItem;
    action: string;
    entityType: string;
    entityId: string;
    reason: string;
    ipAddress?: string;
    beforeValue?: string;
    afterValue?: string;
  }): Promise<AuditLogItem> {
    const id = `AUD-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const entry: AuditLogItem = {
      id,
      actorId: params.actor.id,
      actorName: params.actor.name,
      actorRole: params.actor.role,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      beforeValue: params.beforeValue,
      afterValue: params.afterValue,
      reason: params.reason,
      ipAddress: params.ipAddress || '127.0.0.1',
      timestamp: formatViNow(),
      status: 'SUCCESS',
    };
    await this.auditCol.insertOne(withMongoId(entry));
    return entry;
  }

  private async issueStaffToken(
    staff: StaffItem,
    meta?: { ipAddress?: string; userAgent?: string }
  ): Promise<{ token: string; loginAt: string }> {
    const loginAt = formatViNow();
    const sessionId = await tokenRevocationService.registerSession({
      userId: staff.id,
      deviceId: 'Luvio Admin Web Portal',
      ipAddress: meta?.ipAddress || '127.0.0.1',
      userAgent: meta?.userAgent || 'unknown',
      ttlSeconds: 86400,
    });

    const token = signJwtToken(
      {
        userId: staff.id,
        email: staff.email,
        role: mapAdminRoleToCoreRole(staff.role),
        adminRole: staff.role,
        fullName: staff.name,
        sessionId,
      },
      86400
    );

    await this.staffCol.updateOne(staff.id, { lastLogin: loginAt });
    return { token, loginAt };
  }

  applyAdminRolePreset(baseStaff: StaffItem, tokenAdminRole?: string): StaffItem {
    if (!tokenAdminRole || !ALL_ADMIN_ROLES.includes(tokenAdminRole as AdminRole)) {
      return baseStaff;
    }
    const role = tokenAdminRole as AdminRole;
    if (baseStaff.role === role) return baseStaff;
    const preset = ROLE_PRESETS[role];
    return {
      ...baseStaff,
      role,
      roleTitle: preset.roleTitle,
      financialApprovalLimit: preset.financialApprovalLimit,
      permissions: preset.permissions,
    };
  }

  // ==========================================
  // Authentication & RBAC Session Management
  // ==========================================

  async getAuthStatus(): Promise<{
    isConfigured: boolean;
    hasEnvPasscode: boolean;
    configuredEmails: string[];
    staffDirectory: StaffDirectoryItem[];
  }> {
    await this.ensureSeeded();
    const envPasscode = this.getEnvAdminPasscode();
    const creds = await this.credCol.find();
    const staffList = (await this.staffCol.find()).map(stripMongoId);

    const configuredEmails = creds.map((c) => c.email.toLowerCase());
    const hasEnvPasscode = envPasscode.length > 0;
    const isConfigured = hasEnvPasscode || creds.length > 0;

    return {
      isConfigured,
      hasEnvPasscode,
      configuredEmails,
      staffDirectory: staffList.map((s) => ({
        id: s.id,
        name: s.name,
        email: s.email,
        role: s.role,
        roleTitle: s.roleTitle,
        status: s.status,
      })),
    };
  }

  async setupInitialAdmin(
    input: { email: string; password: string },
    meta?: { ipAddress?: string; userAgent?: string }
  ) {
    await this.ensureSeeded();
    const envPasscode = this.getEnvAdminPasscode();
    const existingCreds = await this.credCol.find();

    if (envPasscode.length > 0 || existingCreds.length > 0) {
      throw new AdminServiceError(
        'Hệ thống đã được thiết lập mật khẩu quản trị. Vui lòng sử dụng màn hình đăng nhập.',
        409
      );
    }

    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input.password === 'string' ? input.password : '';

    if (!email) {
      throw new AdminServiceError('Vui lòng chọn hoặc nhập email quản trị viên.', 400);
    }
    if (password.length < 8 || password.length > 128) {
      throw new AdminServiceError('Mật khẩu quản trị phải từ 8 đến 128 ký tự.', 400);
    }

    const matchedDoc = await this.staffCol.findOne((s) => s.email.toLowerCase() === email);
    if (!matchedDoc) {
      throw new AdminServiceError('Email không thuộc danh sách nhân sự quản trị.', 404);
    }
    const staff = stripMongoId(matchedDoc);
    if (staff.status !== 'ACTIVE') {
      throw new AdminServiceError('Tài khoản nhân sự này hiện đang bị tạm khóa.', 403);
    }

    const passwordHash = hashPassword(password);
    await this.credCol.insertOne({
      _id: `CRED-${staff.id}`,
      staffId: staff.id,
      email: staff.email.toLowerCase(),
      passwordHash,
    });

    const { token, loginAt } = await this.issueStaffToken(staff, meta);
    const updatedStaff = { ...staff, lastLogin: loginAt };

    await this.appendAuditLog({
      actor: updatedStaff,
      action: 'ADMIN_INITIAL_SETUP',
      entityType: 'SESSION',
      entityId: staff.id,
      reason: `Khởi tạo mật khẩu quản trị lần đầu cho ${staff.email}`,
      ipAddress: meta?.ipAddress,
      afterValue: JSON.stringify({ staffId: staff.id, email: staff.email, role: staff.role }),
    });

    const bootstrap = await this.getBootstrap('this_month');
    return {
      token,
      loginAt,
      staff: updatedStaff,
      bootstrap,
    };
  }

  async login(
    input: { email: string; password: string },
    meta?: { ipAddress?: string; userAgent?: string }
  ) {
    await this.ensureSeeded();
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input.password === 'string' ? input.password : '';

    if (!email || !password) {
      throw new AdminServiceError('Vui lòng nhập đầy đủ email và mật khẩu.', 400);
    }

    const envPasscode = this.getEnvAdminPasscode();
    const allCreds = await this.credCol.find();
    if (!envPasscode && allCreds.length === 0) {
      throw new AdminServiceError('Hệ thống chưa thiết lập mật khẩu quản trị lần đầu.', 400);
    }

    const matchedDoc = await this.staffCol.findOne((s) => s.email.toLowerCase() === email);
    if (!matchedDoc) {
      throw new AdminServiceError('Email hoặc mật khẩu không chính xác.', 401);
    }
    const staff = stripMongoId(matchedDoc);
    if (staff.status !== 'ACTIVE') {
      throw new AdminServiceError('Tài khoản nhân sự này hiện đang bị tạm khóa.', 403);
    }

    const staffCred = await this.credCol.findOne((c) => c.staffId === staff.id || c.email.toLowerCase() === email);
    let verified = false;
    if (staffCred && verifyScryptPassword(password, staffCred.passwordHash)) {
      verified = true;
    } else if (envPasscode && constantTimeCompareStrings(password, envPasscode)) {
      verified = true;
    }

    if (!verified) {
      throw new AdminServiceError('Email hoặc mật khẩu không chính xác.', 401);
    }

    const { token, loginAt } = await this.issueStaffToken(staff, meta);
    const updatedStaff = { ...staff, lastLogin: loginAt };

    await this.appendAuditLog({
      actor: updatedStaff,
      action: 'ADMIN_LOGIN',
      entityType: 'SESSION',
      entityId: staff.id,
      reason: `Đăng nhập cổng quản trị với vai trò ${staff.roleTitle}`,
      ipAddress: meta?.ipAddress,
      afterValue: JSON.stringify({ role: staff.role, email: staff.email }),
    });

    const bootstrap = await this.getBootstrap('this_month');
    return {
      token,
      loginAt,
      staff: updatedStaff,
      bootstrap,
    };
  }

  async switchRole(
    actor: StaffItem,
    targetRole: string,
    tokenPayload: JwtPayload,
    meta?: { ipAddress?: string; userAgent?: string }
  ) {
    await this.ensureSeeded();
    if (!ALL_ADMIN_ROLES.includes(targetRole as AdminRole)) {
      throw new AdminServiceError('Vai trò RBAC không hợp lệ.', 400);
    }

    const role = targetRole as AdminRole;
    const matchedDoc = await this.staffCol.findOne((s) => s.role === role && s.status === 'ACTIVE');

    let nextStaff: StaffItem;
    if (matchedDoc) {
      nextStaff = stripMongoId(matchedDoc);
    } else {
      const preset = ROLE_PRESETS[role];
      nextStaff = {
        ...actor,
        role,
        roleTitle: preset.roleTitle,
        financialApprovalLimit: preset.financialApprovalLimit,
        permissions: preset.permissions,
      };
    }

    if (tokenPayload.jti && tokenPayload.exp) {
      await tokenRevocationService.revokeToken(tokenPayload.jti, tokenPayload.exp);
    }
    if (tokenPayload.sessionId) {
      await tokenRevocationService.terminateSession(tokenPayload.sessionId);
    }

    const { token, loginAt } = await this.issueStaffToken(nextStaff, meta);
    const updatedStaff = { ...nextStaff, lastLogin: loginAt };

    const auditLog = await this.appendAuditLog({
      actor,
      action: 'ROLE_SWITCH',
      entityType: 'SESSION',
      entityId: updatedStaff.id,
      reason: `Chuyển đổi phiên làm việc RBAC từ ${actor.role} sang ${role}`,
      ipAddress: meta?.ipAddress,
      beforeValue: JSON.stringify({ role: actor.role }),
      afterValue: JSON.stringify({ role, staffId: updatedStaff.id }),
    });

    const staffList = (await this.staffCol.find()).map(stripMongoId);
    return {
      token,
      loginAt,
      staff: updatedStaff,
      staffList,
      auditLog,
    };
  }

  async logout(actor: StaffItem, tokenPayload: JwtPayload, ipAddress?: string) {
    await this.ensureSeeded();
    if (tokenPayload.jti && tokenPayload.exp) {
      await tokenRevocationService.revokeToken(tokenPayload.jti, tokenPayload.exp);
    }
    if (tokenPayload.sessionId) {
      await tokenRevocationService.terminateSession(tokenPayload.sessionId);
    }

    await this.appendAuditLog({
      actor,
      action: 'ADMIN_LOGOUT',
      entityType: 'SESSION',
      entityId: actor.id,
      reason: 'Nhân sự xác nhận đăng xuất khỏi phiên quản trị',
      ipAddress,
    });

    return { loggedOut: true };
  }

  async getStaffById(id: string): Promise<StaffItem | null> {
    await this.ensureSeeded();
    const doc = await this.staffCol.findById(id);
    return doc ? stripMongoId(doc) : null;
  }

  // ==========================================
  // Bootstrap & Collection Queries
  // ==========================================

  private async enrichPartners(partners: PartnerItem[]): Promise<PartnerItem[]> {
    const accounts = await this.merchantAccountsCol.find();
    const accountByPartnerId = new Map<string, MerchantAccountSummary>();
    for (const acc of accounts) {
      accountByPartnerId.set(acc.partnerId, toMerchantAccountSummary(acc));
    }
    return partners.map((p) => ({
      ...p,
      kybDocuments: Array.isArray(p.kybDocuments) ? p.kybDocuments : [],
      merchantAccount: accountByPartnerId.get(p.id) || null,
    }));
  }

  private async enrichSinglePartner(partner: PartnerItem): Promise<PartnerItem> {
    const acc = await this.merchantAccountsCol.findOne((a) => a.partnerId === partner.id);
    return {
      ...partner,
      kybDocuments: Array.isArray(partner.kybDocuments) ? partner.kybDocuments : [],
      merchantAccount: acc ? toMerchantAccountSummary(acc) : null,
    };
  }

  async getBootstrap(dateFilter = 'this_month') {
    await this.ensureSeeded();
    const [
      staff,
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
      auditLogs,
      alerts,
      reconBatches,
      configs,
    ] = await Promise.all([
      this.staffCol.find(),
      this.usersCol.find(),
      this.partnersCol.find(),
      this.campaignsCol.find(),
      this.transactionsCol.find(),
      this.ledgerCol.find(),
      this.payoutsCol.find(),
      this.referralsCol.find(),
      this.riskCol.find(),
      this.ticketsCol.find(),
      this.reviewsCol.find(),
      this.auditCol.find(),
      this.alertsCol.find(),
      this.reconCol.find(),
      this.configCol.find(),
    ]);

    const enrichedPartners = await this.enrichPartners(partners.map(stripMongoId));

    return {
      dateFilter,
      staff: staff.map(stripMongoId),
      users: users.map(stripMongoId),
      partners: enrichedPartners,
      campaigns: campaigns.map(stripMongoId),
      transactions: transactions.map(stripMongoId),
      ledger: [...ledger.map(stripMongoId)].reverse(),
      payouts: payouts.map(stripMongoId),
      referrals: referrals.map(stripMongoId),
      riskCases: riskCases.map(stripMongoId),
      tickets: tickets.map(stripMongoId),
      reviews: reviews.map(stripMongoId),
      auditLogs: [...auditLogs.map(stripMongoId)].reverse(),
      alerts: alerts.map(stripMongoId),
      reconBatches: reconBatches.map(stripMongoId),
      systemConfig: configs[0] ? stripMongoId(configs[0]) : DEFAULT_SYSTEM_CONFIG,
    };
  }

  async getUsers() {
    await this.ensureSeeded();
    return (await this.usersCol.find()).map(stripMongoId);
  }

  async getPartners() {
    await this.ensureSeeded();
    const list = (await this.partnersCol.find()).map(stripMongoId);
    return this.enrichPartners(list);
  }

  async getCampaigns() {
    await this.ensureSeeded();
    return (await this.campaignsCol.find()).map(stripMongoId);
  }

  async getTransactions() {
    await this.ensureSeeded();
    return (await this.transactionsCol.find()).map(stripMongoId);
  }

  async getLedger() {
    await this.ensureSeeded();
    return [...(await this.ledgerCol.find()).map(stripMongoId)].reverse();
  }

  async getPayouts() {
    await this.ensureSeeded();
    return (await this.payoutsCol.find()).map(stripMongoId);
  }

  async getReferrals() {
    await this.ensureSeeded();
    return (await this.referralsCol.find()).map(stripMongoId);
  }

  async getRiskCases() {
    await this.ensureSeeded();
    return (await this.riskCol.find()).map(stripMongoId);
  }

  async getTickets() {
    await this.ensureSeeded();
    return (await this.ticketsCol.find()).map(stripMongoId);
  }

  async getReviews() {
    await this.ensureSeeded();
    return (await this.reviewsCol.find()).map(stripMongoId);
  }

  async getStaff() {
    await this.ensureSeeded();
    return (await this.staffCol.find()).map(stripMongoId);
  }

  async getAuditLogs() {
    await this.ensureSeeded();
    return [...(await this.auditCol.find()).map(stripMongoId)].reverse();
  }

  async getAlerts() {
    await this.ensureSeeded();
    return (await this.alertsCol.find()).map(stripMongoId);
  }

  async getReconBatches() {
    await this.ensureSeeded();
    return (await this.reconCol.find()).map(stripMongoId);
  }

  async getConfig() {
    await this.ensureSeeded();
    const doc = await this.configCol.findById(DEFAULT_SYSTEM_CONFIG.id);
    return doc ? stripMongoId(doc) : DEFAULT_SYSTEM_CONFIG;
  }

  // ==========================================
  // Mutations with RBAC + Audit Trail
  // ==========================================

  async updateUserStatus(
    actor: StaffItem,
    userId: string,
    newStatus: UserStatus,
    reason: string,
    ipAddress?: string
  ) {
    await this.ensureSeeded();
    if (!actor.permissions.canSuspend) {
      throw new AdminServiceError('Vai trò hiện tại của bạn không có quyền khóa/mở khóa người dùng.', 403);
    }

    const validStatuses: UserStatus[] = ['ACTIVE', 'SUSPENDED', 'BANNED'];
    if (!validStatuses.includes(newStatus)) {
      throw new AdminServiceError('Trạng thái người dùng không hợp lệ.', 400);
    }
    const cleanReason = typeof reason === 'string' ? reason.trim() : '';
    if (!cleanReason) {
      throw new AdminServiceError('Bắt buộc nhập lý do thay đổi trạng thái người dùng.', 400);
    }

    const existingDoc = await this.usersCol.findById(userId);
    if (!existingDoc) {
      throw new AdminServiceError('Không tìm thấy người dùng.', 404);
    }
    const existing = stripMongoId(existingDoc);

    const updatedDoc = await this.usersCol.updateOne(userId, {
      status: newStatus,
      riskFlag: newStatus === 'SUSPENDED' || newStatus === 'BANNED',
      riskReason: cleanReason,
    });

    const auditLog = await this.appendAuditLog({
      actor,
      action: 'USER_STATUS_CHANGE',
      entityType: 'USER',
      entityId: userId,
      reason: cleanReason,
      ipAddress,
      beforeValue: JSON.stringify({ status: existing.status }),
      afterValue: JSON.stringify({ status: newStatus, reason: cleanReason }),
    });

    return {
      user: stripMongoId(updatedDoc!),
      auditLog,
    };
  }

  async createPartner(
    actor: StaffItem,
    input: {
      name: string;
      companyName?: string;
      taxCode: string;
      type?: PartnerType;
      industry?: string;
      businessAddress?: string;
      representative: string;
      representativePosition?: string;
      representativeIdNumber?: string;
      email: string;
      phone: string;
      website?: string;
      webhookUrl?: string;
      defaultCommissionRate?: number;
      storesCount?: number;
      contractEndDate?: string;
      status?: 'ACTIVE' | 'PENDING_APPROVAL';
      documents?: Array<{
        category: string;
        fileName: string;
        mimeType: string;
        contentBase64: string;
        note?: string;
      }>;
      merchantAccount?: {
        create?: boolean;
        loginEmail?: string;
        ownerName?: string;
        password?: string;
      };
    },
    ipAddress?: string
  ) {
    await this.ensureSeeded();
    if (!actor.permissions.canCreate) {
      throw new AdminServiceError(
        'Vai trò hiện tại của bạn không có quyền tạo mới đối tác hoặc cửa hàng.',
        403
      );
    }

    const name = typeof input.name === 'string' ? input.name.trim() : '';
    const companyName =
      typeof input.companyName === 'string' && input.companyName.trim()
        ? input.companyName.trim()
        : name;
    const taxCode = typeof input.taxCode === 'string' ? input.taxCode.trim() : '';
    const validTypes: PartnerType[] = [
      'DIRECT_MERCHANT',
      'AFFILIATE_NETWORK',
      'ECOMMERCE_PLATFORM',
    ];
    const type: PartnerType = validTypes.includes(input.type as PartnerType)
      ? (input.type as PartnerType)
      : 'DIRECT_MERCHANT';
    const industry = typeof input.industry === 'string' ? input.industry.trim() : '';
    const businessAddress =
      typeof input.businessAddress === 'string' ? input.businessAddress.trim() : '';
    const representative =
      typeof input.representative === 'string' ? input.representative.trim() : '';
    const representativePosition =
      typeof input.representativePosition === 'string' && input.representativePosition.trim()
        ? input.representativePosition.trim()
        : 'Đại diện pháp luật / Chủ cửa hàng';
    const representativeIdNumber =
      typeof input.representativeIdNumber === 'string'
        ? input.representativeIdNumber.trim()
        : '';
    const email = normalizeEmail(input.email);
    const phone = typeof input.phone === 'string' ? input.phone.trim() : '';
    const website = typeof input.website === 'string' ? input.website.trim() : '';
    const webhookUrl = typeof input.webhookUrl === 'string' ? input.webhookUrl.trim() : '';
    const defaultCommissionRate =
      input.defaultCommissionRate !== undefined ? Number(input.defaultCommissionRate) : 0.08;
    const storesCount =
      input.storesCount !== undefined ? Math.floor(Number(input.storesCount)) : 1;
    const contractEndDate =
      typeof input.contractEndDate === 'string' && input.contractEndDate.trim()
        ? input.contractEndDate.trim()
        : '31/12/2027';
    const initialStatus: 'ACTIVE' | 'PENDING_APPROVAL' =
      input.status === 'PENDING_APPROVAL' ? 'PENDING_APPROVAL' : 'ACTIVE';

    if (!name || name.length < 2) {
      throw new AdminServiceError('Vui lòng nhập Tên đối tác / cửa hàng hợp lệ.', 400);
    }
    if (!taxCode || !/^[0-9-]{10,14}$/.test(taxCode)) {
      throw new AdminServiceError('Mã số thuế doanh nghiệp phải gồm 10–14 ký tự số.', 400);
    }
    if (!representative || representative.length < 2) {
      throw new AdminServiceError('Vui lòng nhập Họ tên người đại diện hợp lệ.', 400);
    }
    if (!isValidEmail(email)) {
      throw new AdminServiceError('Email liên hệ không đúng định dạng.', 400);
    }
    if (!phone || phone.length < 8) {
      throw new AdminServiceError('Số điện thoại liên hệ không hợp lệ.', 400);
    }
    if (!Number.isFinite(defaultCommissionRate) || defaultCommissionRate <= 0 || defaultCommissionRate > 0.5) {
      throw new AdminServiceError('Tỷ lệ hoa hồng mặc định phải lớn hơn 0% và không quá 50%.', 400);
    }
    if (!Number.isFinite(storesCount) || storesCount < 1 || storesCount > 100000) {
      throw new AdminServiceError('Số lượng cửa hàng phải lớn hơn hoặc bằng 1.', 400);
    }

    const existingWithEmail = await this.partnersCol.findOne(
      (p) => p.email.toLowerCase() === email && p.status !== 'TERMINATED'
    );
    if (existingWithEmail) {
      throw new AdminServiceError(
        `Email ${email} đã tồn tại trên đối tác ${existingWithEmail.name} (${existingWithEmail.code}).`,
        409
      );
    }

    const createMerchantRequested = Boolean(input.merchantAccount?.create);
    let merchantLoginEmail = '';
    let merchantOwnerName = '';
    let merchantPassword = '';
    if (createMerchantRequested) {
      if (initialStatus !== 'ACTIVE') {
        throw new AdminServiceError(
          'Chỉ có thể cấp ngay tài khoản Merchant Portal khi đối tác được kích hoạt ACTIVE.',
          400
        );
      }
      merchantLoginEmail = normalizeEmail(input.merchantAccount?.loginEmail || email);
      merchantOwnerName =
        typeof input.merchantAccount?.ownerName === 'string' && input.merchantAccount.ownerName.trim()
          ? input.merchantAccount.ownerName.trim()
          : representative;
      merchantPassword =
        typeof input.merchantAccount?.password === 'string'
          ? input.merchantAccount.password
          : '';
      if (!isValidEmail(merchantLoginEmail)) {
        throw new AdminServiceError('Email đăng nhập Merchant Portal không hợp lệ.', 400);
      }
      if (merchantPassword.length < 8 || merchantPassword.length > 128) {
        throw new AdminServiceError(
          'Mật khẩu tài khoản Merchant Portal phải từ 8 đến 128 ký tự.',
          400
        );
      }
      const existingAccount = await this.merchantAccountsCol.findOne(
        (a) => a.loginEmail.toLowerCase() === merchantLoginEmail
      );
      if (existingAccount) {
        throw new AdminServiceError(
          `Email đăng nhập ${merchantLoginEmail} đã được gán cho một đối tác khác.`,
          409
        );
      }
    }

    const partnerId = `PRT-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const slugBase = name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .toUpperCase()
      .slice(0, 12);
    const partnerCode = `${slugBase || 'PARTNER'}_${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const docsInput = Array.isArray(input.documents) ? input.documents.slice(0, 6) : [];
    const savedDocs: PartnerDocumentItem[] = [];
    const nowLabel = formatViNow();

    try {
      for (const rawDoc of docsInput) {
        if (!rawDoc || !isValidPartnerDocCategory(String(rawDoc.category || ''))) {
          throw new AdminServiceError('Loại tài liệu KYB đính kèm không hợp lệ.', 400);
        }
        const category = rawDoc.category as PartnerDocumentCategory;
        const docId = generateDocId();
        let stored;
        try {
          stored = savePartnerDocFile({
            partnerId,
            docId,
            fileName: rawDoc.fileName,
            mimeType: rawDoc.mimeType,
            contentBase64: rawDoc.contentBase64,
          });
        } catch (err) {
          throw new AdminServiceError(
            err instanceof Error ? err.message : 'Không thể lưu tệp tài liệu KYB.',
            400
          );
        }
        const meta = DOC_CATEGORY_META[category];
        savedDocs.push({
          id: docId,
          category,
          scope: meta.scope,
          title: meta.title,
          fileName: stored.safeFileName,
          mimeType: stored.mimeType,
          sizeBytes: stored.sizeBytes,
          storageRelPath: stored.storageRelPath,
          uploadedBy: `${actor.name} (${actor.roleTitle})`,
          uploadedByRole: 'ADMIN',
          uploadedAt: nowLabel,
          note:
            typeof rawDoc.note === 'string' && rawDoc.note.trim()
              ? rawDoc.note.trim()
              : undefined,
        });
      }
    } catch (err) {
      for (const doc of savedDocs) {
        deletePartnerDocFile(doc.storageRelPath);
      }
      throw err;
    }

    const newPartner: PartnerItem = {
      id: partnerId,
      code: partnerCode,
      name,
      companyName,
      taxCode,
      representative,
      representativePosition,
      representativeIdNumber: representativeIdNumber || undefined,
      email,
      phone,
      type,
      industry: industry || undefined,
      businessAddress: businessAddress || undefined,
      website: website || undefined,
      interestedModels: ['Cashback', 'VietQR POS'],
      contractVersion:
        initialStatus === 'ACTIVE'
          ? `v1.0 (Tạo ngày ${nowLabel.split(' ')[1] || nowLabel})`
          : 'Chờ thẩm định KYB',
      contractEndDate: initialStatus === 'ACTIVE' ? contractEndDate : 'Chưa hiệu lực',
      defaultCommissionRate,
      storesCount,
      activeCampaignsCount: 0,
      totalClicks: 0,
      totalOrders: 0,
      totalGmv: 0,
      totalCommissionPaid: 0,
      status: initialStatus,
      apiKeyStatus: initialStatus === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE',
      webhookStatus: 'HEALTHY',
      webhookUrl,
      registrationSource: 'ADMIN_SEED',
      registeredAt: nowLabel,
      approvedBy: initialStatus === 'ACTIVE' ? `${actor.name} (${actor.roleTitle})` : undefined,
      approvedAt: initialStatus === 'ACTIVE' ? nowLabel : undefined,
      kybDocuments: savedDocs,
    };

    await this.partnersCol.insertOne(withMongoId(newPartner));

    if (createMerchantRequested) {
      const accountId = `MACC-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      const accountDoc: MerchantAccountDoc = {
        _id: accountId,
        id: accountId,
        partnerId,
        partnerCode,
        partnerName: name,
        loginEmail: merchantLoginEmail,
        ownerName: merchantOwnerName,
        passwordHash: hashPassword(merchantPassword),
        status: 'ACTIVE',
        createdByStaffId: actor.id,
        createdByStaffName: actor.name,
        createdAt: nowLabel,
        updatedAt: nowLabel,
      };
      await this.merchantAccountsCol.insertOne(accountDoc);
    }

    const auditLog = await this.appendAuditLog({
      actor,
      action: 'PARTNER_CREATED',
      entityType: 'PARTNER',
      entityId: partnerId,
      reason: `Admin tạo mới ${type === 'DIRECT_MERCHANT' ? 'cửa hàng / đối tác trực tiếp' : 'đối tác'} ${name} (${partnerCode})`,
      ipAddress,
      afterValue: JSON.stringify({
        code: partnerCode,
        name,
        taxCode,
        type,
        storesCount,
        status: initialStatus,
        merchantAccountCreated: createMerchantRequested,
      }),
    });

    const enrichedPartner = await this.enrichSinglePartner(newPartner);
    return {
      partner: enrichedPartner,
      auditLog,
    };
  }

  async updatePartnerStatus(
    actor: StaffItem,
    partnerId: string,
    newStatus: PartnerStatus,
    reason?: string,
    ipAddress?: string
  ) {
    await this.ensureSeeded();
    if (!actor.permissions.canEdit) {
      throw new AdminServiceError('Vai trò của bạn không có quyền sửa đổi trạng thái đối tác.', 403);
    }

    const validStatuses: PartnerStatus[] = ['ACTIVE', 'PENDING_APPROVAL', 'PAUSED', 'TERMINATED'];
    if (!validStatuses.includes(newStatus)) {
      throw new AdminServiceError('Trạng thái đối tác không hợp lệ.', 400);
    }

    const existingDoc = await this.partnersCol.findById(partnerId);
    if (!existingDoc) {
      throw new AdminServiceError('Không tìm thấy đối tác.', 404);
    }
    const existing = stripMongoId(existingDoc);

    const cleanReason =
      typeof reason === 'string' && reason.trim().length > 0
        ? reason.trim()
        : `Chuyển trạng thái đối tác ${existing.name} sang ${newStatus}`;

    const updatedDoc = await this.partnersCol.updateOne(partnerId, { status: newStatus });

    const auditLog = await this.appendAuditLog({
      actor,
      action: 'PARTNER_STATUS_CHANGE',
      entityType: 'PARTNER',
      entityId: partnerId,
      reason: cleanReason,
      ipAddress,
      beforeValue: JSON.stringify({ status: existing.status }),
      afterValue: JSON.stringify({ status: newStatus }),
    });

    const enrichedPartner = await this.enrichSinglePartner(stripMongoId(updatedDoc!));
    return {
      partner: enrichedPartner,
      auditLog,
    };
  }

  // ==========================================
  // Public Partner Onboarding, KYB Documents & Merchant Account Provisioning
  // ==========================================

  async registerPartnerApplication(input: {
    businessName: string;
    taxCode: string;
    industry: string;
    businessAddress?: string;
    contactName: string;
    position: string;
    representativeIdNumber?: string;
    email: string;
    phone: string;
    website?: string;
    models?: string[];
    documents?: Array<{
      category: string;
      fileName: string;
      mimeType: string;
      contentBase64: string;
      note?: string;
    }>;
  }) {
    await this.ensureSeeded();

    const businessName = typeof input.businessName === 'string' ? input.businessName.trim() : '';
    const taxCode = typeof input.taxCode === 'string' ? input.taxCode.trim() : '';
    const industry = typeof input.industry === 'string' ? input.industry.trim() : '';
    const businessAddress = typeof input.businessAddress === 'string' ? input.businessAddress.trim() : '';
    const contactName = typeof input.contactName === 'string' ? input.contactName.trim() : '';
    const position = typeof input.position === 'string' ? input.position.trim() : '';
    const representativeIdNumber =
      typeof input.representativeIdNumber === 'string' ? input.representativeIdNumber.trim() : '';
    const email = normalizeEmail(input.email);
    const phone = typeof input.phone === 'string' ? input.phone.trim() : '';
    const website = typeof input.website === 'string' ? input.website.trim() : '';
    const models = Array.isArray(input.models)
      ? input.models.filter((m) => typeof m === 'string' && m.trim()).map((m) => m.trim())
      : [];

    if (!businessName || businessName.length < 2) {
      throw new AdminServiceError('Vui lòng nhập Tên Doanh Nghiệp / Thương Hiệu hợp lệ.', 400);
    }
    if (!taxCode || !/^[0-9-]{10,14}$/.test(taxCode)) {
      throw new AdminServiceError('Mã số thuế doanh nghiệp không hợp lệ (10–14 ký tự số).', 400);
    }
    if (!industry) {
      throw new AdminServiceError('Vui lòng chọn lĩnh vực hoạt động.', 400);
    }
    if (!contactName || contactName.length < 2) {
      throw new AdminServiceError('Vui lòng nhập họ tên người đại diện.', 400);
    }
    if (!position) {
      throw new AdminServiceError('Vui lòng nhập chức vụ người đại diện.', 400);
    }
    if (!isValidEmail(email)) {
      throw new AdminServiceError('Email công việc không đúng định dạng.', 400);
    }
    if (!phone || phone.length < 8) {
      throw new AdminServiceError('Số điện thoại liên hệ không hợp lệ.', 400);
    }

    const existingWithEmail = await this.partnersCol.findOne(
      (p) => p.email.toLowerCase() === email && p.status !== 'TERMINATED'
    );
    if (existingWithEmail) {
      throw new AdminServiceError(
        `Email ${email} đã có hồ sơ đối tác (${existingWithEmail.code}) trên hệ thống.`,
        409
      );
    }

    const existingAccount = await this.merchantAccountsCol.findOne(
      (a) => a.loginEmail.toLowerCase() === email
    );
    if (existingAccount) {
      throw new AdminServiceError(
        `Email ${email} đã được sử dụng cho tài khoản Merchant Portal hiện có.`,
        409
      );
    }

    const partnerId = `PRT-APP-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const slugBase = businessName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .toUpperCase()
      .slice(0, 12);
    const partnerCode = `${slugBase || 'PARTNER'}_${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const docsInput = Array.isArray(input.documents) ? input.documents.slice(0, 6) : [];
    const savedDocs: PartnerDocumentItem[] = [];
    const nowLabel = formatViNow();

    try {
      for (const rawDoc of docsInput) {
        if (!rawDoc || !isValidPartnerDocCategory(String(rawDoc.category || ''))) {
          throw new AdminServiceError('Loại tài liệu KYB đính kèm không hợp lệ.', 400);
        }
        const category = rawDoc.category as PartnerDocumentCategory;
        const docId = generateDocId();
        let stored;
        try {
          stored = savePartnerDocFile({
            partnerId,
            docId,
            fileName: rawDoc.fileName,
            mimeType: rawDoc.mimeType,
            contentBase64: rawDoc.contentBase64,
          });
        } catch (err) {
          throw new AdminServiceError(
            err instanceof Error ? err.message : 'Không thể lưu tệp đính kèm.',
            400
          );
        }
        const meta = DOC_CATEGORY_META[category];
        savedDocs.push({
          id: docId,
          category,
          scope: meta.scope,
          title: meta.title,
          fileName: stored.safeFileName,
          mimeType: stored.mimeType,
          sizeBytes: stored.sizeBytes,
          storageRelPath: stored.storageRelPath,
          uploadedBy: `${contactName} (${email})`,
          uploadedByRole: 'PARTNER',
          uploadedAt: nowLabel,
          note: typeof rawDoc.note === 'string' && rawDoc.note.trim() ? rawDoc.note.trim() : undefined,
        });
      }
    } catch (err) {
      for (const doc of savedDocs) {
        deletePartnerDocFile(doc.storageRelPath);
      }
      throw err;
    }

    const newPartner: PartnerItem = {
      id: partnerId,
      code: partnerCode,
      name: businessName,
      companyName: businessName,
      taxCode,
      representative: contactName,
      representativePosition: position,
      representativeIdNumber: representativeIdNumber || undefined,
      email,
      phone,
      type: 'DIRECT_MERCHANT',
      industry,
      businessAddress: businessAddress || undefined,
      website: website || undefined,
      interestedModels: models,
      contractVersion: 'Chờ thẩm định KYB',
      contractEndDate: 'Chưa hiệu lực',
      defaultCommissionRate: 0.08,
      storesCount: 1,
      activeCampaignsCount: 0,
      totalClicks: 0,
      totalOrders: 0,
      totalGmv: 0,
      totalCommissionPaid: 0,
      status: 'PENDING_APPROVAL',
      apiKeyStatus: 'INACTIVE',
      webhookStatus: 'HEALTHY',
      webhookUrl: '',
      registrationSource: 'PUBLIC_PARTNER_PORTAL',
      registeredAt: nowLabel,
      kybDocuments: savedDocs,
    };

    await this.partnersCol.insertOne(withMongoId(newPartner));

    const alert: SystemAlert = {
      id: `ALT-${Date.now().toString().slice(-6)}`,
      type: 'TICKET',
      title: `Hồ sơ đăng ký đối tác mới: ${businessName}`,
      description: `MST ${taxCode} · Đại diện ${contactName} (${email}) vừa đăng ký từ /partner với ${savedDocs.length} tài liệu KYB. Cần kiểm tra giấy tờ, phê duyệt và cấp tài khoản Merchant.`,
      severity: 'INFO',
      timestamp: nowLabel,
      read: false,
      targetTab: 'partners',
    };
    await this.alertsCol.insertOne(withMongoId(alert));

    return {
      partnerId: newPartner.id,
      partnerCode: newPartner.code,
      businessName: newPartner.companyName,
      status: newPartner.status,
      submittedAt: nowLabel,
      docsUploadedCount: savedDocs.length,
    };
  }

  async getPartnerApplicationStatus(code: string, email: string) {
    await this.ensureSeeded();
    const cleanCode = typeof code === 'string' ? code.trim().toUpperCase() : '';
    const cleanEmail = normalizeEmail(email);

    if (!cleanCode || !isValidEmail(cleanEmail)) {
      throw new AdminServiceError('Vui lòng nhập đúng Mã hồ sơ và Email đã đăng ký.', 400);
    }

    const doc = await this.partnersCol.findOne(
      (p) => p.code.toUpperCase() === cleanCode && p.email.toLowerCase() === cleanEmail
    );
    if (!doc) {
      throw new AdminServiceError('Không tìm thấy hồ sơ đối tác khớp với mã hồ sơ và email này.', 404);
    }

    const partner = await this.enrichSinglePartner(stripMongoId(doc));
    return {
      partnerCode: partner.code,
      businessName: partner.companyName,
      status: partner.status,
      registeredAt: partner.registeredAt || null,
      approvedAt: partner.approvedAt || null,
      rejectionReason: partner.rejectionReason || null,
      kybDocsCount: partner.kybDocuments?.length || 0,
      hasMerchantAccount: Boolean(partner.merchantAccount),
      merchantAccountStatus: partner.merchantAccount?.status || null,
      merchantLoginEmail: partner.merchantAccount?.loginEmail || null,
    };
  }

  async uploadPartnerDocument(
    actor: StaffItem,
    partnerId: string,
    input: {
      category: string;
      fileName: string;
      mimeType: string;
      contentBase64: string;
      note?: string;
    },
    ipAddress?: string
  ) {
    await this.ensureSeeded();
    if (!actor.permissions.canEdit) {
      throw new AdminServiceError('Vai trò của bạn không có quyền tải lên hồ sơ pháp lý đối tác.', 403);
    }

    const partnerDoc = await this.partnersCol.findById(partnerId);
    if (!partnerDoc) {
      throw new AdminServiceError('Không tìm thấy hồ sơ đối tác.', 404);
    }
    const partner = stripMongoId(partnerDoc);

    const categoryRaw = String(input.category || '').trim();
    if (!isValidPartnerDocCategory(categoryRaw)) {
      throw new AdminServiceError('Danh mục tài liệu KYB không hợp lệ.', 400);
    }

    const docId = generateDocId();
    let stored;
    try {
      stored = savePartnerDocFile({
        partnerId,
        docId,
        fileName: input.fileName,
        mimeType: input.mimeType,
        contentBase64: input.contentBase64,
      });
    } catch (err) {
      throw new AdminServiceError(
        err instanceof Error ? err.message : 'Không thể lưu tệp tài liệu.',
        400
      );
    }

    const meta = DOC_CATEGORY_META[categoryRaw];
    const newDoc: PartnerDocumentItem = {
      id: docId,
      category: categoryRaw,
      scope: meta.scope,
      title: meta.title,
      fileName: stored.safeFileName,
      mimeType: stored.mimeType,
      sizeBytes: stored.sizeBytes,
      storageRelPath: stored.storageRelPath,
      uploadedBy: `${actor.name} (${actor.roleTitle})`,
      uploadedByRole: 'ADMIN',
      uploadedAt: formatViNow(),
      note: typeof input.note === 'string' && input.note.trim() ? input.note.trim() : undefined,
    };

    const nextDocs = [...(partner.kybDocuments || []), newDoc];
    const updatedDoc = await this.partnersCol.updateOne(partnerId, {
      kybDocuments: nextDocs,
    });

    const auditLog = await this.appendAuditLog({
      actor,
      action: 'PARTNER_KYB_DOCUMENT_UPLOADED',
      entityType: 'PARTNER',
      entityId: partnerId,
      reason: `Tải lên ${meta.title}: ${stored.safeFileName}`,
      ipAddress,
      afterValue: JSON.stringify({ docId: newDoc.id, category: categoryRaw, scope: meta.scope }),
    });

    return {
      partner: await this.enrichSinglePartner(stripMongoId(updatedDoc!)),
      document: newDoc,
      auditLog,
    };
  }

  async deletePartnerDocument(
    actor: StaffItem,
    partnerId: string,
    docId: string,
    ipAddress?: string
  ) {
    await this.ensureSeeded();
    if (!actor.permissions.canEdit) {
      throw new AdminServiceError('Vai trò của bạn không có quyền xóa tài liệu đối tác.', 403);
    }

    const partnerDoc = await this.partnersCol.findById(partnerId);
    if (!partnerDoc) {
      throw new AdminServiceError('Không tìm thấy đối tác.', 404);
    }
    const partner = stripMongoId(partnerDoc);
    const docs = partner.kybDocuments || [];
    const target = docs.find((d) => d.id === docId);
    if (!target) {
      throw new AdminServiceError('Không tìm thấy tài liệu cần xóa.', 404);
    }

    deletePartnerDocFile(target.storageRelPath);
    const nextDocs = docs.filter((d) => d.id !== docId);
    const updatedDoc = await this.partnersCol.updateOne(partnerId, {
      kybDocuments: nextDocs,
    });

    const auditLog = await this.appendAuditLog({
      actor,
      action: 'PARTNER_KYB_DOCUMENT_DELETED',
      entityType: 'PARTNER',
      entityId: partnerId,
      reason: `Gỡ bỏ tài liệu ${target.title} (${target.fileName})`,
      ipAddress,
      beforeValue: JSON.stringify({ docId: target.id, fileName: target.fileName }),
    });

    return {
      partner: await this.enrichSinglePartner(stripMongoId(updatedDoc!)),
      auditLog,
    };
  }

  async getPartnerDocumentContent(partnerId: string, docId: string) {
    await this.ensureSeeded();
    const partnerDoc = await this.partnersCol.findById(partnerId);
    if (!partnerDoc) {
      throw new AdminServiceError('Không tìm thấy đối tác.', 404);
    }
    const partner = stripMongoId(partnerDoc);
    const target = (partner.kybDocuments || []).find((d) => d.id === docId);
    if (!target) {
      throw new AdminServiceError('Không tìm thấy tài liệu KYB được yêu cầu.', 404);
    }

    try {
      const buffer = readPartnerDocFile(target.storageRelPath);
      return {
        buffer,
        mimeType: target.mimeType,
        fileName: target.fileName,
      };
    } catch (err) {
      throw new AdminServiceError(
        err instanceof Error ? err.message : 'Không thể đọc tệp tài liệu.',
        404
      );
    }
  }

  async approvePartnerApplication(
    actor: StaffItem,
    partnerId: string,
    input: { defaultCommissionRate?: number; contractEndDate?: string; note?: string },
    ipAddress?: string
  ) {
    await this.ensureSeeded();
    if (!actor.permissions.canEdit) {
      throw new AdminServiceError('Vai trò của bạn không có quyền phê duyệt hồ sơ đối tác.', 403);
    }

    const partnerDoc = await this.partnersCol.findById(partnerId);
    if (!partnerDoc) {
      throw new AdminServiceError('Không tìm thấy đối tác.', 404);
    }
    const existing = stripMongoId(partnerDoc);
    const docs = existing.kybDocuments || [];

    const hasBusinessLicense = docs.some((d) => d.category === 'ENTERPRISE_BUSINESS_LICENSE');
    const hasRepresentativeId = docs.some(
      (d) => d.category === 'REP_ID_FRONT' || d.category === 'REP_ID_BACK'
    );

    if (!hasBusinessLicense || !hasRepresentativeId) {
      throw new AdminServiceError(
        'Cần tải lên đủ giấy tờ KYB bắt buộc trước khi phê duyệt: Giấy phép ĐKKD doanh nghiệp và CCCD/Hộ chiếu người đại diện.',
        400
      );
    }

    const nextRate =
      input.defaultCommissionRate !== undefined
        ? Number(input.defaultCommissionRate)
        : existing.defaultCommissionRate;
    if (!Number.isFinite(nextRate) || nextRate <= 0 || nextRate > 0.5) {
      throw new AdminServiceError('Tỷ lệ hoa hồng mặc định phải lớn hơn 0% và không vượt quá 50%.', 400);
    }

    const nowLabel = formatViNow();
    const nextEndDate =
      typeof input.contractEndDate === 'string' && input.contractEndDate.trim()
        ? input.contractEndDate.trim()
        : existing.contractEndDate === 'Chưa hiệu lực'
          ? '31/12/2027'
          : existing.contractEndDate;

    const updatedDoc = await this.partnersCol.updateOne(partnerId, {
      status: 'ACTIVE',
      apiKeyStatus: 'ACTIVE',
      defaultCommissionRate: nextRate,
      contractVersion:
        existing.contractVersion === 'Chờ thẩm định KYB'
          ? `v1.0 (Duyệt ${new Date().toLocaleDateString('vi-VN')})`
          : existing.contractVersion,
      contractEndDate: nextEndDate,
      approvedBy: `${actor.name} (${actor.roleTitle})`,
      approvedAt: nowLabel,
      rejectionReason: undefined,
    });

    const cleanNote =
      typeof input.note === 'string' && input.note.trim()
        ? input.note.trim()
        : `Phê duyệt hồ sơ KYB đầy đủ (${docs.length} chứng từ doanh nghiệp & người đại diện)`;

    const auditLog = await this.appendAuditLog({
      actor,
      action: 'PARTNER_APPROVED',
      entityType: 'PARTNER',
      entityId: partnerId,
      reason: cleanNote,
      ipAddress,
      beforeValue: JSON.stringify({ status: existing.status }),
      afterValue: JSON.stringify({ status: 'ACTIVE', approvedAt: nowLabel, docsCount: docs.length }),
    });

    return {
      partner: await this.enrichSinglePartner(stripMongoId(updatedDoc!)),
      auditLog,
    };
  }

  async rejectPartnerApplication(
    actor: StaffItem,
    partnerId: string,
    reason: string,
    ipAddress?: string
  ) {
    await this.ensureSeeded();
    if (!actor.permissions.canEdit) {
      throw new AdminServiceError('Vai trò của bạn không có quyền từ chối hồ sơ đối tác.', 403);
    }

    const cleanReason = typeof reason === 'string' ? reason.trim() : '';
    if (!cleanReason) {
      throw new AdminServiceError('Bắt buộc nhập lý do từ chối hồ sơ đối tác.', 400);
    }

    const partnerDoc = await this.partnersCol.findById(partnerId);
    if (!partnerDoc) {
      throw new AdminServiceError('Không tìm thấy đối tác.', 404);
    }
    const existing = stripMongoId(partnerDoc);

    const updatedDoc = await this.partnersCol.updateOne(partnerId, {
      status: 'TERMINATED',
      apiKeyStatus: 'INACTIVE',
      rejectionReason: cleanReason,
    });

    const linkedAccount = await this.merchantAccountsCol.findOne((a) => a.partnerId === partnerId);
    if (linkedAccount && linkedAccount.status === 'ACTIVE') {
      await this.merchantAccountsCol.updateOne(linkedAccount._id, {
        status: 'SUSPENDED',
        updatedAt: formatViNow(),
      });
      await tokenRevocationService.revokeAllUserTokens(linkedAccount.id);
    }

    const auditLog = await this.appendAuditLog({
      actor,
      action: 'PARTNER_REJECTED',
      entityType: 'PARTNER',
      entityId: partnerId,
      reason: cleanReason,
      ipAddress,
      beforeValue: JSON.stringify({ status: existing.status }),
      afterValue: JSON.stringify({ status: 'TERMINATED', reason: cleanReason }),
    });

    return {
      partner: await this.enrichSinglePartner(stripMongoId(updatedDoc!)),
      auditLog,
    };
  }

  async provisionMerchantAccount(
    actor: StaffItem,
    partnerId: string,
    input: { loginEmail: string; ownerName: string; password: string },
    ipAddress?: string
  ) {
    await this.ensureSeeded();
    if (!actor.permissions.canEdit) {
      throw new AdminServiceError('Vai trò của bạn không có quyền cấp tài khoản doanh nghiệp.', 403);
    }

    const partnerDoc = await this.partnersCol.findById(partnerId);
    if (!partnerDoc) {
      throw new AdminServiceError('Không tìm thấy đối tác.', 404);
    }
    const partner = stripMongoId(partnerDoc);

    if (partner.status !== 'ACTIVE') {
      throw new AdminServiceError(
        'Phải phê duyệt đối tác (trạng thái ACTIVE) trước khi cấp tài khoản đăng nhập Merchant Portal.',
        400
      );
    }

    const loginEmail = normalizeEmail(input.loginEmail);
    const ownerName = typeof input.ownerName === 'string' ? input.ownerName.trim() : '';
    const password = typeof input.password === 'string' ? input.password : '';

    if (!isValidEmail(loginEmail)) {
      throw new AdminServiceError('Email đăng nhập Merchant Portal không hợp lệ.', 400);
    }
    if (!ownerName || ownerName.length < 2) {
      throw new AdminServiceError('Vui lòng nhập tên người đại diện quản trị tài khoản.', 400);
    }
    if (password.length < 8 || password.length > 128) {
      throw new AdminServiceError('Mật khẩu tài khoản doanh nghiệp phải từ 8 đến 128 ký tự.', 400);
    }

    const conflictEmail = await this.merchantAccountsCol.findOne(
      (a) => a.loginEmail.toLowerCase() === loginEmail && a.partnerId !== partnerId
    );
    if (conflictEmail) {
      throw new AdminServiceError(
        `Email ${loginEmail} đã được gán cho một doanh nghiệp khác (${conflictEmail.partnerName}).`,
        409
      );
    }

    const existingAccount = await this.merchantAccountsCol.findOne((a) => a.partnerId === partnerId);
    const nowLabel = formatViNow();
    const passwordHash = hashPassword(password);

    let savedAccount: MerchantAccountDoc;
    let actionName = 'MERCHANT_ACCOUNT_PROVISIONED';

    if (existingAccount) {
      actionName = 'MERCHANT_ACCOUNT_UPDATED';
      const updated = await this.merchantAccountsCol.updateOne(existingAccount._id, {
        loginEmail,
        ownerName,
        passwordHash,
        status: 'ACTIVE',
        updatedAt: nowLabel,
      });
      savedAccount = updated!;
    } else {
      const accountId = `MRC-ACC-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      const newDoc: MerchantAccountDoc = {
        _id: accountId,
        id: accountId,
        partnerId: partner.id,
        partnerCode: partner.code,
        partnerName: partner.name,
        loginEmail,
        ownerName,
        passwordHash,
        status: 'ACTIVE',
        createdByStaffId: actor.id,
        createdByStaffName: actor.name,
        createdAt: nowLabel,
        updatedAt: nowLabel,
      };
      await this.merchantAccountsCol.insertOne(newDoc);
      savedAccount = newDoc;
    }

    const auditLog = await this.appendAuditLog({
      actor,
      action: actionName,
      entityType: 'MERCHANT_ACCOUNT',
      entityId: savedAccount.id,
      reason: `Cấp tài khoản đăng nhập frontend_merchant cho ${partner.name} (${loginEmail})`,
      ipAddress,
      afterValue: JSON.stringify({
        partnerId: partner.id,
        loginEmail,
        ownerName,
        status: 'ACTIVE',
      }),
    });

    return {
      partner: await this.enrichSinglePartner(partner),
      merchantAccount: toMerchantAccountSummary(savedAccount),
      auditLog,
    };
  }

  async updateMerchantAccountStatus(
    actor: StaffItem,
    partnerId: string,
    status: 'ACTIVE' | 'SUSPENDED',
    reason: string,
    ipAddress?: string
  ) {
    await this.ensureSeeded();
    if (!actor.permissions.canEdit && !actor.permissions.canSuspend) {
      throw new AdminServiceError('Vai trò của bạn không có quyền khóa/mở tài khoản doanh nghiệp.', 403);
    }

    if (status !== 'ACTIVE' && status !== 'SUSPENDED') {
      throw new AdminServiceError('Trạng thái tài khoản doanh nghiệp không hợp lệ.', 400);
    }

    const partnerDoc = await this.partnersCol.findById(partnerId);
    if (!partnerDoc) {
      throw new AdminServiceError('Không tìm thấy đối tác.', 404);
    }
    const partner = stripMongoId(partnerDoc);

    const existingAccount = await this.merchantAccountsCol.findOne((a) => a.partnerId === partnerId);
    if (!existingAccount) {
      throw new AdminServiceError('Doanh nghiệp này chưa được cấp tài khoản Merchant Portal.', 404);
    }

    const cleanReason =
      typeof reason === 'string' && reason.trim()
        ? reason.trim()
        : `Chuyển trạng thái tài khoản Merchant (${existingAccount.loginEmail}) sang ${status}`;

    const updated = await this.merchantAccountsCol.updateOne(existingAccount._id, {
      status,
      updatedAt: formatViNow(),
    });

    if (status === 'SUSPENDED') {
      await tokenRevocationService.revokeAllUserTokens(existingAccount.id);
    }

    const auditLog = await this.appendAuditLog({
      actor,
      action: 'MERCHANT_ACCOUNT_STATUS_CHANGE',
      entityType: 'MERCHANT_ACCOUNT',
      entityId: existingAccount.id,
      reason: cleanReason,
      ipAddress,
      beforeValue: JSON.stringify({ status: existingAccount.status }),
      afterValue: JSON.stringify({ status }),
    });

    return {
      partner: await this.enrichSinglePartner(partner),
      merchantAccount: toMerchantAccountSummary(updated!),
      auditLog,
    };
  }

  // ==========================================
  // Merchant Portal Authentication (frontend_merchant)
  // ==========================================

  async merchantLogin(
    input: { email: string; password: string },
    meta?: { ipAddress?: string; userAgent?: string }
  ) {
    await this.ensureSeeded();
    const email = normalizeEmail(input.email);
    const password = typeof input.password === 'string' ? input.password : '';

    if (!isValidEmail(email) || !password) {
      throw new AdminServiceError('Vui lòng nhập đầy đủ Email và Mật khẩu doanh nghiệp.', 400);
    }

    const account = await this.merchantAccountsCol.findOne(
      (a) => a.loginEmail.toLowerCase() === email
    );

    if (!account) {
      const pendingOrUnprovisionedPartner = await this.partnersCol.findOne(
        (p) => p.email.toLowerCase() === email
      );
      if (pendingOrUnprovisionedPartner) {
        if (pendingOrUnprovisionedPartner.status === 'PENDING_APPROVAL') {
          throw new AdminServiceError(
            'Hồ sơ doanh nghiệp đang chờ Admin thẩm định giấy tờ KYB và phê duyệt. Vui lòng thử lại sau khi được cấp tài khoản.',
            403
          );
        }
        if (pendingOrUnprovisionedPartner.status === 'TERMINATED') {
          throw new AdminServiceError(
            'Hồ sơ đối tác đã bị từ chối hoặc chấm dứt hợp tác.',
            403
          );
        }
        throw new AdminServiceError(
          'Doanh nghiệp chưa được Admin cấp tài khoản đăng nhập Merchant Portal.',
          403
        );
      }
      throw new AdminServiceError('Email hoặc mật khẩu tài khoản doanh nghiệp không chính xác.', 401);
    }

    if (!verifyScryptPassword(password, account.passwordHash)) {
      throw new AdminServiceError('Email hoặc mật khẩu tài khoản doanh nghiệp không chính xác.', 401);
    }

    const partnerDoc = await this.partnersCol.findById(account.partnerId);
    if (!partnerDoc) {
      throw new AdminServiceError('Không tìm thấy hồ sơ đối tác liên kết.', 403);
    }
    const partner = stripMongoId(partnerDoc);

    if (partner.status === 'PENDING_APPROVAL') {
      throw new AdminServiceError(
        'Hồ sơ đối tác đang chờ Admin phê duyệt. Chưa được phép đăng nhập.',
        403
      );
    }
    if (partner.status !== 'ACTIVE') {
      throw new AdminServiceError(
        'Hồ sơ đối tác hiện đang bị tạm dừng hoặc chấm dứt hoạt động.',
        403
      );
    }
    if (account.status !== 'ACTIVE') {
      throw new AdminServiceError(
        'Tài khoản đăng nhập doanh nghiệp hiện đang bị Admin tạm khóa.',
        403
      );
    }

    const loginAt = formatViNow();
    const sessionId = await tokenRevocationService.registerSession({
      userId: account.id,
      deviceId: 'Luvio Merchant B2B Portal',
      ipAddress: meta?.ipAddress || '127.0.0.1',
      userAgent: meta?.userAgent || 'unknown',
      ttlSeconds: 86400,
    });

    const token = signJwtToken(
      {
        userId: account.id,
        email: account.loginEmail,
        role: 'merchant_owner',
        fullName: account.ownerName,
        partnerId: partner.id,
        sessionId,
      },
      86400
    );

    const updatedAccount = await this.merchantAccountsCol.updateOne(account._id, {
      lastLogin: loginAt,
      updatedAt: loginAt,
    });

    return {
      token,
      loginAt,
      account: toMerchantAccountSummary(updatedAccount || account),
      partner: {
        id: partner.id,
        code: partner.code,
        name: partner.name,
        companyName: partner.companyName,
        taxCode: partner.taxCode,
        representative: partner.representative,
        email: partner.email,
        phone: partner.phone,
        industry: partner.industry,
        website: partner.website,
        businessAddress: partner.businessAddress,
        defaultCommissionRate: partner.defaultCommissionRate,
        status: partner.status,
        approvedAt: partner.approvedAt,
        kybDocsCount: (partner.kybDocuments || []).length,
      },
    };
  }

  async verifyMerchantAccountForRequest(accountId: string, partnerId?: string) {
    await this.ensureSeeded();
    const account = await this.merchantAccountsCol.findById(accountId);
    if (!account || account.status !== 'ACTIVE') {
      return null;
    }
    if (partnerId && account.partnerId !== partnerId) {
      return null;
    }
    const partnerDoc = await this.partnersCol.findById(account.partnerId);
    if (!partnerDoc) return null;
    const partner = stripMongoId(partnerDoc);
    if (partner.status !== 'ACTIVE') {
      return null;
    }
    return {
      account: toMerchantAccountSummary(account),
      partner: {
        id: partner.id,
        code: partner.code,
        name: partner.name,
        companyName: partner.companyName,
        taxCode: partner.taxCode,
        representative: partner.representative,
        email: partner.email,
        phone: partner.phone,
        industry: partner.industry,
        website: partner.website,
        businessAddress: partner.businessAddress,
        defaultCommissionRate: partner.defaultCommissionRate,
        status: partner.status,
        approvedAt: partner.approvedAt,
        kybDocsCount: (partner.kybDocuments || []).length,
      },
    };
  }

  async merchantLogout(tokenPayload: JwtPayload) {
    await this.ensureSeeded();
    if (tokenPayload.jti && tokenPayload.exp) {
      await tokenRevocationService.revokeToken(tokenPayload.jti, tokenPayload.exp);
    }
    if (tokenPayload.sessionId) {
      await tokenRevocationService.terminateSession(tokenPayload.sessionId);
    }
    return { loggedOut: true };
  }

  async approveCampaign(actor: StaffItem, campaignId: string, ipAddress?: string) {
    return this.updateCampaignStatus(
      actor,
      campaignId,
      'ACTIVE',
      'Đã thẩm định ngân sách và kích hoạt chiến dịch',
      ipAddress,
      'CAMPAIGN_APPROVED'
    );
  }

  async updateCampaignStatus(
    actor: StaffItem,
    campaignId: string,
    newStatus: CampaignStatus,
    reason?: string,
    ipAddress?: string,
    auditAction = 'CAMPAIGN_STATUS_CHANGE'
  ) {
    await this.ensureSeeded();
    if (!actor.permissions.canEdit && !actor.permissions.canApproveFinancial) {
      throw new AdminServiceError('Vai trò của bạn không có quyền cập nhật chiến dịch.', 403);
    }

    const validStatuses: CampaignStatus[] = ['DRAFT', 'PENDING_APPROVAL', 'ACTIVE', 'PAUSED', 'EXPIRED', 'ENDED'];
    if (!validStatuses.includes(newStatus)) {
      throw new AdminServiceError('Trạng thái chiến dịch không hợp lệ.', 400);
    }

    const existingDoc = await this.campaignsCol.findById(campaignId);
    if (!existingDoc) {
      throw new AdminServiceError('Không tìm thấy chiến dịch.', 404);
    }
    const existing = stripMongoId(existingDoc);

    const updatedDoc = await this.campaignsCol.updateOne(campaignId, { status: newStatus });
    const cleanReason =
      typeof reason === 'string' && reason.trim().length > 0
        ? reason.trim()
        : `Chuyển trạng thái chiến dịch ${existing.code} sang ${newStatus}`;

    const auditLog = await this.appendAuditLog({
      actor,
      action: auditAction,
      entityType: 'CAMPAIGN',
      entityId: campaignId,
      reason: cleanReason,
      ipAddress,
      beforeValue: JSON.stringify({ status: existing.status }),
      afterValue: JSON.stringify({ status: newStatus }),
    });

    return {
      campaign: stripMongoId(updatedDoc!),
      auditLog,
    };
  }

  async confirmTransaction(actor: StaffItem, txId: string, ipAddress?: string) {
    await this.ensureSeeded();
    if (!actor.permissions.canEdit && !actor.permissions.canApproveFinancial) {
      throw new AdminServiceError('Vai trò của bạn không có quyền xác nhận giao dịch.', 403);
    }

    const existingDoc = await this.transactionsCol.findById(txId);
    if (!existingDoc) {
      throw new AdminServiceError('Không tìm thấy giao dịch.', 404);
    }
    const tx = stripMongoId(existingDoc);
    if (tx.status === 'CONFIRMED') {
      throw new AdminServiceError('Giao dịch đã ở trạng thái CONFIRMED.', 409);
    }
    if (tx.status === 'REVERSED') {
      throw new AdminServiceError('Không thể xác nhận giao dịch đã bị đảo.', 409);
    }

    const nowLabel = formatViNow();
    const updatedTxDoc = await this.transactionsCol.updateOne(txId, {
      status: 'CONFIRMED',
      updatedAt: nowLabel,
    });

    const newLedgerEntry: LedgerEntry = {
      id: `LED-${Date.now().toString().slice(-6)}`,
      transactionId: tx.id,
      orderId: tx.partnerOrderId,
      userId: tx.userId,
      beneficiaryName: tx.userName,
      sourceType: 'CASHBACK_ALLOCATION',
      amount: tx.cashbackExpected,
      currency: 'VND',
      status: 'POSTED',
      createdAt: nowLabel,
      confirmedAt: nowLabel,
      idempotencyKey: `IDEMP-CONFIRM-${tx.id}-${Date.now().toString().slice(-4)}`,
      note: 'Xác nhận ghi nhận quyền lợi cashback đủ điều kiện',
    };
    await this.ledgerCol.insertOne(withMongoId(newLedgerEntry));

    const auditLog = await this.appendAuditLog({
      actor,
      action: 'TRANSACTION_CONFIRMED',
      entityType: 'TRANSACTION',
      entityId: txId,
      reason: 'Đối soát thủ công xác nhận đơn hàng đủ điều kiện',
      ipAddress,
      beforeValue: JSON.stringify({ status: tx.status }),
      afterValue: JSON.stringify({ status: 'CONFIRMED', ledgerId: newLedgerEntry.id }),
    });

    return {
      transaction: stripMongoId(updatedTxDoc!),
      ledgerEntry: newLedgerEntry,
      auditLog,
    };
  }

  async reverseTransaction(actor: StaffItem, txId: string, reason: string, ipAddress?: string) {
    await this.ensureSeeded();
    if (!actor.permissions.canEdit) {
      throw new AdminServiceError('Vai trò của bạn không có quyền tạo bút toán đảo.', 403);
    }

    const cleanReason = typeof reason === 'string' ? reason.trim() : '';
    if (!cleanReason) {
      throw new AdminServiceError('Bắt buộc nhập lý do tạo bút toán đảo.', 400);
    }

    const existingDoc = await this.transactionsCol.findById(txId);
    if (!existingDoc) {
      throw new AdminServiceError('Không tìm thấy giao dịch.', 404);
    }
    const tx = stripMongoId(existingDoc);
    if (tx.status === 'REVERSED') {
      throw new AdminServiceError('Giao dịch này đã có bút toán đảo trước đó.', 409);
    }

    const nowLabel = formatViNow();
    const updatedTxDoc = await this.transactionsCol.updateOne(txId, {
      status: 'REVERSED',
      disputeReason: cleanReason,
      updatedAt: nowLabel,
    });

    const reversalLedgerEntry: LedgerEntry = {
      id: `LED-${Date.now().toString().slice(-6)}`,
      transactionId: tx.id,
      orderId: tx.partnerOrderId,
      userId: tx.userId,
      beneficiaryName: tx.userName,
      sourceType: 'TRANSACTION_REVERSAL',
      amount: -tx.cashbackExpected,
      currency: 'VND',
      status: 'POSTED',
      createdAt: nowLabel,
      reversalOf: `TX-${tx.id}`,
      idempotencyKey: `IDEMP-REV-${tx.id}-${Date.now().toString().slice(-4)}`,
      note: `Bút toán đảo giao dịch do: ${cleanReason}`,
    };
    await this.ledgerCol.insertOne(withMongoId(reversalLedgerEntry));

    let updatedUser: UserItem | null = null;
    const userDoc = await this.usersCol.findById(tx.userId);
    if (userDoc) {
      const user = stripMongoId(userDoc);
      const savedUser = await this.usersCol.updateOne(tx.userId, {
        cashbackPending: Math.max(0, user.cashbackPending - tx.cashbackExpected),
      });
      if (savedUser) updatedUser = stripMongoId(savedUser);
    }

    const auditLog = await this.appendAuditLog({
      actor,
      action: 'TRANSACTION_REVERSED',
      entityType: 'TRANSACTION',
      entityId: txId,
      reason: cleanReason,
      ipAddress,
      beforeValue: JSON.stringify({ status: tx.status }),
      afterValue: JSON.stringify({ status: 'REVERSED', reversalLedgerId: reversalLedgerEntry.id }),
    });

    return {
      transaction: stripMongoId(updatedTxDoc!),
      ledgerEntry: reversalLedgerEntry,
      user: updatedUser,
      auditLog,
    };
  }

  async reconcileBatch(actor: StaffItem, batchId: string, ipAddress?: string) {
    await this.ensureSeeded();
    if (!actor.permissions.canEdit && !actor.permissions.canApproveFinancial) {
      throw new AdminServiceError('Vai trò của bạn không có quyền chốt đối soát 3 bên.', 403);
    }

    const existingDoc = await this.reconCol.findById(batchId);
    if (!existingDoc) {
      throw new AdminServiceError('Không tìm thấy đợt đối soát.', 404);
    }
    const existing = stripMongoId(existingDoc);
    if (existing.status === 'RECONCILED') {
      throw new AdminServiceError('Đợt đối soát này đã được chốt sổ trước đó.', 409);
    }

    const updatedDoc = await this.reconCol.updateOne(batchId, {
      status: 'RECONCILED',
      discrepancyCount: 0,
      varianceAmount: 0,
    });

    const auditLog = await this.appendAuditLog({
      actor,
      action: 'RECONCILIATION_COMPLETED',
      entityType: 'RECON_BATCH',
      entityId: batchId,
      reason: 'Hoàn tất đối soát 3 bên, không còn sai lệch',
      ipAddress,
      beforeValue: JSON.stringify({ status: existing.status, varianceAmount: existing.varianceAmount }),
      afterValue: JSON.stringify({ status: 'RECONCILED', varianceAmount: 0 }),
    });

    return {
      batch: stripMongoId(updatedDoc!),
      auditLog,
    };
  }

  async approvePayout(actor: StaffItem, payoutId: string, note?: string, ipAddress?: string) {
    await this.ensureSeeded();
    if (!actor.permissions.canApproveFinancial) {
      throw new AdminServiceError(
        'Vai trò của bạn không có quyền phê duyệt tài chính (Maker-Checker violation).',
        403
      );
    }

    const payoutDoc = await this.payoutsCol.findById(payoutId);
    if (!payoutDoc) {
      throw new AdminServiceError('Không tìm thấy yêu cầu chi trả.', 404);
    }
    const target = stripMongoId(payoutDoc);

    if (target.status !== 'PENDING_APPROVAL') {
      throw new AdminServiceError(`Lệnh ${payoutId} không ở trạng thái chờ duyệt.`, 409);
    }

    if (target.amount > actor.financialApprovalLimit) {
      throw new AdminServiceError(
        `Hạn mức tối đa của bạn là ${actor.financialApprovalLimit.toLocaleString('vi-VN')} VNĐ. Không thể duyệt ${target.amount.toLocaleString('vi-VN')} VNĐ!`,
        403
      );
    }

    const providerRef = `NAPAS-${Date.now().toString().slice(-8)}`;
    const nowLabel = formatViNow();

    const updatedPayoutDoc = await this.payoutsCol.updateOne(payoutId, {
      status: 'COMPLETED',
      approvedByStaff: `${actor.name} (${actor.roleTitle})`,
      processedAt: nowLabel,
      providerReferenceCode: providerRef,
    });

    const cleanNote = typeof note === 'string' && note.trim() ? note.trim() : undefined;
    const newLedgerEntry: LedgerEntry = {
      id: `LED-${Date.now().toString().slice(-6)}`,
      payoutId: target.id,
      userId: target.userId,
      beneficiaryName: target.userName,
      sourceType: 'PAYOUT_DISBURSEMENT',
      amount: -target.amount,
      currency: 'VND',
      status: 'POSTED',
      createdAt: nowLabel,
      idempotencyKey: `IDEMP-PAY-${target.id}-${Date.now().toString().slice(-5)}`,
      note: cleanNote || `Đã giải ngân thành công qua ngân hàng ${target.bankName}`,
    };
    await this.ledgerCol.insertOne(withMongoId(newLedgerEntry));

    let updatedUser: UserItem | null = null;
    const userDoc = await this.usersCol.findById(target.userId);
    if (userDoc) {
      const user = stripMongoId(userDoc);
      const savedUser = await this.usersCol.updateOne(target.userId, {
        cashbackAvailable: Math.max(0, user.cashbackAvailable - target.amount),
        cashbackPaid: user.cashbackPaid + target.amount,
      });
      if (savedUser) updatedUser = stripMongoId(savedUser);
    }

    const auditLog = await this.appendAuditLog({
      actor,
      action: 'PAYOUT_APPROVED',
      entityType: 'PAYOUT',
      entityId: payoutId,
      reason: cleanNote || 'Duyệt thành công lệnh chi trả qua quy trình Maker-Checker',
      ipAddress,
      beforeValue: JSON.stringify({ status: target.status }),
      afterValue: JSON.stringify({ status: 'COMPLETED', providerRef }),
    });

    return {
      payout: stripMongoId(updatedPayoutDoc!),
      ledgerEntry: newLedgerEntry,
      user: updatedUser,
      auditLog,
    };
  }

  async rejectPayout(actor: StaffItem, payoutId: string, reason: string, ipAddress?: string) {
    await this.ensureSeeded();
    if (!actor.permissions.canApproveFinancial && !actor.permissions.canEdit) {
      throw new AdminServiceError('Vai trò của bạn không có quyền từ chối lệnh chi trả.', 403);
    }

    const cleanReason = typeof reason === 'string' ? reason.trim() : '';
    if (!cleanReason) {
      throw new AdminServiceError('Bắt buộc nhập lý do từ chối lệnh chi trả.', 400);
    }

    const payoutDoc = await this.payoutsCol.findById(payoutId);
    if (!payoutDoc) {
      throw new AdminServiceError('Không tìm thấy yêu cầu chi trả.', 404);
    }
    const target = stripMongoId(payoutDoc);
    if (target.status !== 'PENDING_APPROVAL') {
      throw new AdminServiceError(`Lệnh ${payoutId} không ở trạng thái chờ duyệt.`, 409);
    }

    const updatedPayoutDoc = await this.payoutsCol.updateOne(payoutId, {
      status: 'REJECTED',
      approvedByStaff: `${actor.name} (${actor.roleTitle})`,
      rejectionReason: cleanReason,
      processedAt: formatViNow(),
    });

    const auditLog = await this.appendAuditLog({
      actor,
      action: 'PAYOUT_REJECTED',
      entityType: 'PAYOUT',
      entityId: payoutId,
      reason: cleanReason,
      ipAddress,
      beforeValue: JSON.stringify({ status: target.status }),
      afterValue: JSON.stringify({ status: 'REJECTED', reason: cleanReason }),
    });

    return {
      payout: stripMongoId(updatedPayoutDoc!),
      auditLog,
    };
  }

  async resolveRiskCase(
    actor: StaffItem,
    caseId: string,
    status: 'RESOLVED_CLEAN' | 'PENALIZED' | 'INVESTIGATING',
    note: string,
    ipAddress?: string
  ) {
    await this.ensureSeeded();
    const validStatuses = ['RESOLVED_CLEAN', 'PENALIZED', 'INVESTIGATING'] as const;
    if (!validStatuses.includes(status)) {
      throw new AdminServiceError('Trạng thái xử lý Risk Case không hợp lệ.', 400);
    }
    if (status === 'PENALIZED' && !actor.permissions.canSuspend) {
      throw new AdminServiceError('Vai trò của bạn không có thẩm quyền xử phạt tài khoản rủi ro.', 403);
    }
    if (!actor.permissions.canEdit && !actor.permissions.canSuspend) {
      throw new AdminServiceError('Vai trò của bạn không có quyền cập nhật hồ sơ rủi ro.', 403);
    }

    const cleanNote = typeof note === 'string' ? note.trim() : '';
    if (!cleanNote) {
      throw new AdminServiceError('Vui lòng nhập kết luận thẩm định bắt buộc.', 400);
    }

    const existingDoc = await this.riskCol.findById(caseId);
    if (!existingDoc) {
      throw new AdminServiceError('Không tìm thấy hồ sơ rủi ro.', 404);
    }
    const existing = stripMongoId(existingDoc);

    const updatedDoc = await this.riskCol.updateOne(caseId, {
      status,
      resolutionNote: cleanNote,
    });

    const auditLog = await this.appendAuditLog({
      actor,
      action: 'RISK_CASE_RESOLVED',
      entityType: 'RISK_CASE',
      entityId: caseId,
      reason: cleanNote,
      ipAddress,
      beforeValue: JSON.stringify({ status: existing.status }),
      afterValue: JSON.stringify({ status, note: cleanNote }),
    });

    return {
      riskCase: stripMongoId(updatedDoc!),
      auditLog,
    };
  }

  async updateTicket(
    actor: StaffItem,
    ticketId: string,
    input: { status: TicketItem['status']; replyText?: string; isInternalNote?: boolean },
    ipAddress?: string
  ) {
    await this.ensureSeeded();
    if (!actor.permissions.canEdit) {
      throw new AdminServiceError('Vai trò của bạn không có quyền cập nhật ticket.', 403);
    }

    const validStatuses: TicketItem['status'][] = [
      'NEW',
      'IN_PROGRESS',
      'WAITING_CUSTOMER',
      'RESOLVED',
      'CLOSED',
    ];
    if (!validStatuses.includes(input.status)) {
      throw new AdminServiceError('Trạng thái ticket không hợp lệ.', 400);
    }

    const existingDoc = await this.ticketsCol.findById(ticketId);
    if (!existingDoc) {
      throw new AdminServiceError('Không tìm thấy ticket.', 404);
    }
    const existing = stripMongoId(existingDoc);

    const msgs = [...existing.messages];
    const cleanReply = typeof input.replyText === 'string' ? input.replyText.trim() : '';
    if (cleanReply) {
      msgs.push({
        sender: `${actor.name} (${actor.roleTitle})`,
        isStaff: true,
        isInternalNote: Boolean(input.isInternalNote),
        text: cleanReply,
        timestamp: formatViNow(),
      });
    }

    const updatedDoc = await this.ticketsCol.updateOne(ticketId, {
      status: input.status,
      messages: msgs,
    });

    const auditLog = await this.appendAuditLog({
      actor,
      action: 'TICKET_UPDATED',
      entityType: 'TICKET',
      entityId: ticketId,
      reason: cleanReply || `Cập nhật trạng thái thành ${input.status}`,
      ipAddress,
      beforeValue: JSON.stringify({ status: existing.status, messagesCount: existing.messages.length }),
      afterValue: JSON.stringify({ status: input.status, messagesCount: msgs.length }),
    });

    return {
      ticket: stripMongoId(updatedDoc!),
      auditLog,
    };
  }

  async updateReviewStatus(
    actor: StaffItem,
    reviewId: string,
    status: ReviewItem['status'],
    note?: string,
    ipAddress?: string
  ) {
    await this.ensureSeeded();
    if (!actor.permissions.canEdit) {
      throw new AdminServiceError('Vai trò của bạn không có quyền kiểm duyệt đánh giá.', 403);
    }

    const validStatuses: ReviewItem['status'][] = ['PENDING', 'APPROVED', 'REJECTED', 'HIDDEN_SPAM'];
    if (!validStatuses.includes(status)) {
      throw new AdminServiceError('Trạng thái kiểm duyệt không hợp lệ.', 400);
    }

    const existingDoc = await this.reviewsCol.findById(reviewId);
    if (!existingDoc) {
      throw new AdminServiceError('Không tìm thấy đánh giá.', 404);
    }
    const existing = stripMongoId(existingDoc);

    const cleanNote = typeof note === 'string' && note.trim() ? note.trim() : undefined;
    const updatedDoc = await this.reviewsCol.updateOne(reviewId, {
      status,
      moderatorNote: cleanNote || existing.moderatorNote,
    });

    const auditLog = await this.appendAuditLog({
      actor,
      action: 'REVIEW_MODERATED',
      entityType: 'REVIEW',
      entityId: reviewId,
      reason: cleanNote || `Kiểm duyệt thành ${status}`,
      ipAddress,
      beforeValue: JSON.stringify({ status: existing.status }),
      afterValue: JSON.stringify({ status }),
    });

    return {
      review: stripMongoId(updatedDoc!),
      auditLog,
    };
  }

  async markAlertRead(alertId: string) {
    await this.ensureSeeded();
    const existing = await this.alertsCol.findById(alertId);
    if (!existing) {
      throw new AdminServiceError('Không tìm thấy cảnh báo.', 404);
    }
    const updated = await this.alertsCol.updateOne(alertId, { read: true });
    return stripMongoId(updated!);
  }

  async markAllAlertsRead() {
    await this.ensureSeeded();
    const alerts = await this.alertsCol.find();
    for (const alert of alerts) {
      if (!alert.read) {
        await this.alertsCol.updateOne(alert._id, { read: true });
      }
    }
    return (await this.alertsCol.find()).map(stripMongoId);
  }

  async updateConfig(
    actor: StaffItem,
    updates: Partial<AdminSystemConfig>,
    ipAddress?: string
  ) {
    await this.ensureSeeded();
    if (!actor.permissions.canConfigure) {
      throw new AdminServiceError('Vai trò của bạn không có quyền cập nhật cấu hình hệ thống.', 403);
    }

    const existing = await this.getConfig();
    const minPayoutThreshold =
      updates.minPayoutThreshold !== undefined
        ? Number(updates.minPayoutThreshold)
        : existing.minPayoutThreshold;
    const holdingPeriodDays =
      updates.holdingPeriodDays !== undefined
        ? Number(updates.holdingPeriodDays)
        : existing.holdingPeriodDays;
    const makerCheckerLimit =
      updates.makerCheckerLimit !== undefined
        ? Number(updates.makerCheckerLimit)
        : existing.makerCheckerLimit;
    const directReferralCommissionPercent =
      updates.directReferralCommissionPercent !== undefined
        ? Number(updates.directReferralCommissionPercent)
        : existing.directReferralCommissionPercent;
    const supportHotline =
      typeof updates.supportHotline === 'string' && updates.supportHotline.trim()
        ? updates.supportHotline.trim()
        : existing.supportHotline;

    if (
      !Number.isFinite(minPayoutThreshold) ||
      minPayoutThreshold < 0 ||
      !Number.isFinite(holdingPeriodDays) ||
      holdingPeriodDays < 0 ||
      !Number.isFinite(makerCheckerLimit) ||
      makerCheckerLimit < 0 ||
      !Number.isFinite(directReferralCommissionPercent) ||
      directReferralCommissionPercent < 0 ||
      directReferralCommissionPercent > 1
    ) {
      throw new AdminServiceError('Tham số cấu hình tài chính không hợp lệ.', 400);
    }

    const nextPolicyVersion =
      typeof updates.policyVersion === 'string' && updates.policyVersion.trim()
        ? updates.policyVersion.trim()
        : existing.policyVersion;

    const updatedDoc = await this.configCol.updateOne(existing.id, {
      minPayoutThreshold,
      holdingPeriodDays,
      makerCheckerLimit,
      directReferralCommissionPercent,
      supportHotline,
      policyVersion: nextPolicyVersion,
      lastReconciledAt: formatViNow(),
    });

    const updatedConfig = stripMongoId(updatedDoc!);

    const auditLog = await this.appendAuditLog({
      actor,
      action: 'SYSTEM_CONFIG_UPDATED',
      entityType: 'SYSTEM_CONFIG',
      entityId: existing.id,
      reason: 'Cập nhật tham số vận hành tài chính & chính sách nền tảng',
      ipAddress,
      beforeValue: JSON.stringify({
        minPayoutThreshold: existing.minPayoutThreshold,
        holdingPeriodDays: existing.holdingPeriodDays,
        makerCheckerLimit: existing.makerCheckerLimit,
        directReferralCommissionPercent: existing.directReferralCommissionPercent,
        supportHotline: existing.supportHotline,
      }),
      afterValue: JSON.stringify({
        minPayoutThreshold: updatedConfig.minPayoutThreshold,
        holdingPeriodDays: updatedConfig.holdingPeriodDays,
        makerCheckerLimit: updatedConfig.makerCheckerLimit,
        directReferralCommissionPercent: updatedConfig.directReferralCommissionPercent,
        supportHotline: updatedConfig.supportHotline,
      }),
    });

    return {
      systemConfig: updatedConfig,
      auditLog,
    };
  }

  async exportDataset(actor: StaffItem, datasetName: string, ipAddress?: string) {
    await this.ensureSeeded();
    if (!actor.permissions.canExport) {
      throw new AdminServiceError('Vai trò hiện tại của bạn không có quyền kết xuất dữ liệu CSV.', 403);
    }

    const cleanName =
      typeof datasetName === 'string' && datasetName.trim()
        ? datasetName.trim().replace(/[^a-zA-Z0-9_-]/g, '_')
        : 'Luvio_Export';
    const filename = `${cleanName}_${new Date().toISOString().slice(0, 10)}.csv`;

    let csvContent = '';
    const lower = cleanName.toLowerCase();

    if (lower.includes('user')) {
      const users = await this.getUsers();
      csvContent = buildCsv(
        ['ID', 'Name', 'Email', 'Phone', 'KYC', 'Status', 'Orders', 'TotalGMV', 'CashbackAvailable', 'CashbackPaid'],
        users.map((u) => [
          u.id,
          u.name,
          u.email,
          u.phone,
          u.kycStatus,
          u.status,
          u.ordersCount,
          u.totalGmv,
          u.cashbackAvailable,
          u.cashbackPaid,
        ])
      );
    } else if (lower.includes('partner')) {
      const partners = await this.getPartners();
      csvContent = buildCsv(
        ['ID', 'Code', 'Name', 'Company', 'TaxCode', 'Type', 'CommissionRate', 'Orders', 'TotalGMV', 'Status'],
        partners.map((p) => [
          p.id,
          p.code,
          p.name,
          p.companyName,
          p.taxCode,
          p.type,
          p.defaultCommissionRate,
          p.totalOrders,
          p.totalGmv,
          p.status,
        ])
      );
    } else if (lower.includes('campaign')) {
      const campaigns = await this.getCampaigns();
      csvContent = buildCsv(
        ['ID', 'Code', 'Name', 'Partner', 'CashbackRate', 'CommissionRate', 'TotalBudget', 'UsedBudget', 'Status'],
        campaigns.map((c) => [
          c.id,
          c.code,
          c.name,
          c.partnerName,
          c.cashbackRate,
          c.partnerCommissionRate,
          c.totalBudget,
          c.usedBudget,
          c.status,
        ])
      );
    } else if (lower.includes('transaction')) {
      const txs = await this.getTransactions();
      csvContent = buildCsv(
        ['ID', 'PartnerOrderID', 'User', 'Partner', 'GMV', 'NetCommission', 'Cashback', 'Referral', 'Status', 'CreatedAt'],
        txs.map((t) => [
          t.id,
          t.partnerOrderId,
          t.userName,
          t.partnerName,
          t.gmv,
          t.netCommission,
          t.cashbackExpected,
          t.referralExpected,
          t.status,
          t.createdAt,
        ])
      );
    } else if (lower.includes('ledger')) {
      const ledger = await this.getLedger();
      csvContent = buildCsv(
        ['ID', 'SourceType', 'Beneficiary', 'Amount', 'Currency', 'Status', 'IdempotencyKey', 'CreatedAt', 'Note'],
        ledger.map((l) => [
          l.id,
          l.sourceType,
          l.beneficiaryName,
          l.amount,
          l.currency,
          l.status,
          l.idempotencyKey,
          l.createdAt,
          l.note,
        ])
      );
    } else if (lower.includes('payout')) {
      const payouts = await this.getPayouts();
      csvContent = buildCsv(
        ['ID', 'User', 'Bank', 'Account', 'Amount', 'Status', 'Maker', 'Checker', 'RequestedAt'],
        payouts.map((p) => [
          p.id,
          p.userName,
          p.bankName,
          p.bankAccountMasked,
          p.amount,
          p.status,
          p.requestedByStaff || '',
          p.approvedByStaff || '',
          p.requestedAt,
        ])
      );
    } else if (lower.includes('referral')) {
      const refs = await this.getReferrals();
      csvContent = buildCsv(
        ['ID', 'Referrer', 'Code', 'Referee', 'Source', 'QualifiedOrders', 'CommissionGenerated', 'Status'],
        refs.map((r) => [
          r.id,
          r.referrerName,
          r.referrerCode,
          r.refereeName,
          r.attributionSource,
          r.totalQualifiedOrders,
          r.totalCommissionGenerated,
          r.status,
        ])
      );
    } else if (lower.includes('risk')) {
      const risks = await this.getRiskCases();
      csvContent = buildCsv(
        ['ID', 'EntityType', 'EntityID', 'EntityName', 'Severity', 'SignalType', 'RelatedAmount', 'Status', 'DetectedAt'],
        risks.map((r) => [
          r.id,
          r.entityType,
          r.entityId,
          r.entityName,
          r.severity,
          r.signalType,
          r.relatedAmount,
          r.status,
          r.detectedAt,
        ])
      );
    } else if (lower.includes('ticket')) {
      const tickets = await this.getTickets();
      csvContent = buildCsv(
        ['ID', 'Code', 'Sender', 'Category', 'Priority', 'Subject', 'Status', 'AssignedStaff', 'CreatedAt'],
        tickets.map((t) => [
          t.id,
          t.code,
          t.senderName,
          t.category,
          t.priority,
          t.subject,
          t.status,
          t.assignedStaff,
          t.createdAt,
        ])
      );
    } else if (lower.includes('review')) {
      const reviews = await this.getReviews();
      csvContent = buildCsv(
        ['ID', 'UserName', 'PartnerName', 'Rating', 'Comment', 'Status', 'OrderValue', 'CreatedAt'],
        reviews.map((r) => [
          r.id,
          r.userName,
          r.partnerName,
          r.rating,
          r.comment,
          r.status,
          r.orderValue,
          r.createdAt,
        ])
      );
    } else if (lower.includes('staff')) {
      const staff = await this.getStaff();
      csvContent = buildCsv(
        ['ID', 'Name', 'Email', 'Role', 'ApprovalLimit', 'CanApproveFinancial', 'CanSuspend', 'CanConfigure', 'Status'],
        staff.map((s) => [
          s.id,
          s.name,
          s.email,
          s.role,
          s.financialApprovalLimit,
          s.permissions.canApproveFinancial,
          s.permissions.canSuspend,
          s.permissions.canConfigure,
          s.status,
        ])
      );
    } else if (lower.includes('audit')) {
      const logs = await this.getAuditLogs();
      csvContent = buildCsv(
        ['ID', 'Actor', 'Role', 'Action', 'EntityType', 'EntityID', 'Reason', 'IP', 'Timestamp'],
        logs.map((l) => [
          l.id,
          l.actorName,
          l.actorRole,
          l.action,
          l.entityType,
          l.entityId,
          l.reason,
          l.ipAddress,
          l.timestamp,
        ])
      );
    } else {
      const txs = await this.getTransactions();
      csvContent = buildCsv(
        ['Dataset', 'TransactionID', 'Partner', 'GMV', 'Cashback', 'Status', 'CreatedAt'],
        txs.map((t) => [cleanName, t.id, t.partnerName, t.gmv, t.cashbackExpected, t.status, t.createdAt])
      );
    }

    const auditLog = await this.appendAuditLog({
      actor,
      action: 'DATA_EXPORT_CSV',
      entityType: 'DATASET',
      entityId: cleanName,
      reason: `Xuất dữ liệu ${cleanName} bởi vai trò ${actor.role}`,
      ipAddress,
    });

    return {
      filename,
      csvContent,
      auditLog,
    };
  }
}

export const adminPortalService = new AdminPortalService();
