import { MongoCollection } from '../../database/mongodb.ts';
import { UserRole } from '../../core/types.ts';
import { IIdentityService, UserIdentity, LoginResult } from './identity.interfaces.ts';
import { signJwtToken } from './jwt.util.ts';
import { ValidationError, NotFoundError } from '../../core/errors.ts';

export class IdentityService implements IIdentityService {
  private userCollection: MongoCollection<UserIdentity>;
  public currentActiveUserId: string = 'usr_shopper';

  constructor() {
    this.userCollection = new MongoCollection<UserIdentity>('users');
    this.seedRolesIfNeeded();
  }

  private async seedRolesIfNeeded() {
    const count = await this.userCollection.count();
    if (count < 5) {
      const defaultUsers: Partial<UserIdentity>[] = [
        {
          _id: 'usr_shopper',
          email: 'user@luvio.vn',
          fullName: 'Nguyễn Thu Hà',
          phone: '0912345678',
          role: 'customer',
          referralCode: 'HA_LUVIO',
          isActive: true,
          createdAt: '2026-01-15T08:00:00Z',
        },
        {
          _id: 'usr_referrer',
          email: 'referrer@luvio.vn',
          fullName: 'Trần Minh Đức (KOL)',
          phone: '0987654321',
          role: 'affiliate_partner',
          referralCode: 'DUC_KOL',
          isActive: true,
          createdAt: '2025-11-20T10:00:00Z',
        },
        {
          _id: 'usr_merchant',
          email: 'merchant@luvio.vn',
          fullName: 'Lê Hoàng Nam (Chủ Highlands)',
          phone: '0901239876',
          role: 'merchant_owner',
          merchantId: 'm_highlands',
          referralCode: 'HIGHLANDS_VIP',
          isActive: true,
          createdAt: '2025-08-10T09:00:00Z',
        },
        {
          _id: 'usr_merchant_staff',
          email: 'staff@luvio.vn',
          fullName: 'Vũ Thị Mai (Thu ngân Highlands)',
          phone: '0909887766',
          role: 'merchant_staff',
          merchantId: 'm_highlands',
          referralCode: 'STAFF_HL',
          isActive: true,
          createdAt: '2026-02-01T09:00:00Z',
        },
        {
          _id: 'usr_sale',
          email: 'sale@luvio.vn',
          fullName: 'Đặng Quốc Huy (Sales Executive)',
          phone: '0933221100',
          role: 'sale',
          referralCode: 'SALE_HUY',
          isActive: true,
          createdAt: '2026-01-05T09:00:00Z',
        },
        {
          _id: 'usr_admin',
          email: 'admin@luvio.vn',
          fullName: 'Quản Trị Viên Luvio',
          phone: '0999888777',
          role: 'admin',
          referralCode: 'LUVIO_ADMIN',
          isActive: true,
          createdAt: '2025-01-01T00:00:00Z',
        },
        {
          _id: 'usr_super_admin',
          email: 'superadmin@luvio.vn',
          fullName: 'Giám Đốc Hệ Thống Luvio',
          phone: '0999999999',
          role: 'super_admin',
          referralCode: 'SUPER_ADMIN',
          isActive: true,
          createdAt: '2025-01-01T00:00:00Z',
        },
      ];

      for (const u of defaultUsers) {
        const exists = await this.userCollection.findById(u._id!);
        if (!exists) {
          await this.userCollection.insertOne(u as UserIdentity);
        }
      }
    }
  }

  async login(email?: string, role?: string): Promise<LoginResult> {
    let targetUser: UserIdentity | null = null;

    if (role) {
      const allUsers = await this.userCollection.find();
      targetUser = allUsers.find((u) => u.role === role) || null;
    }

    if (!targetUser && email) {
      const lower = email.toLowerCase().trim();
      if (lower.includes('super')) {
        targetUser = (await this.userCollection.find()).find((u) => u.role === 'super_admin') || null;
      } else if (lower.includes('admin')) {
        targetUser = (await this.userCollection.find()).find((u) => u.role === 'admin') || null;
      } else if (lower.includes('staff')) {
        targetUser = (await this.userCollection.find()).find((u) => u.role === 'merchant_staff') || null;
      } else if (lower.includes('merchant') || lower.includes('highland') || lower.includes('chucuahang')) {
        targetUser = (await this.userCollection.find()).find((u) => u.role === 'merchant_owner') || null;
      } else if (lower.includes('sale') || lower.includes('sales')) {
        targetUser = (await this.userCollection.find()).find((u) => u.role === 'sale') || null;
      } else if (lower.includes('referrer') || lower.includes('kol') || lower.includes('affiliate')) {
        targetUser = (await this.userCollection.find()).find((u) => u.role === 'affiliate_partner') || null;
      } else {
        targetUser = await this.userCollection.findOne({ email: lower });
      }
    }

    if (!targetUser) {
      targetUser = (await this.userCollection.find())[0];
    }

    if (!targetUser) {
      throw new NotFoundError('Tài khoản không tồn tại trên hệ thống');
    }

    this.currentActiveUserId = targetUser._id;

    // Register active session
    const { tokenRevocationService } = await import('../../core/token-revocation.ts');
    const sessionId = await tokenRevocationService.registerSession({
      userId: targetUser._id,
      deviceId: 'web_desktop',
      ipAddress: '127.0.0.1',
    });

    const jti = `jti_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const token = signJwtToken({
      jti,
      sessionId,
      userId: targetUser._id,
      email: targetUser.email,
      role: targetUser.role,
      fullName: targetUser.fullName,
    });

    return {
      user: targetUser,
      token,
      expiresIn: 86400 * 7,
    };
  }

  async logout(jti?: string, exp?: number, sessionId?: string): Promise<void> {
    const { tokenRevocationService } = await import('../../core/token-revocation.ts');
    if (jti && exp) {
      await tokenRevocationService.revokeToken(jti, exp);
    }
    if (sessionId) {
      await tokenRevocationService.terminateSession(sessionId);
    }
  }

  async revokeAllSessions(userId: string): Promise<void> {
    const { tokenRevocationService } = await import('../../core/token-revocation.ts');
    await tokenRevocationService.revokeAllUserTokens(userId);
  }

  async getSessions(userId: string) {
    const { tokenRevocationService } = await import('../../core/token-revocation.ts');
    return tokenRevocationService.getUserSessions(userId);
  }

  async register(params: {
    fullName: string;
    email: string;
    phone?: string;
    role?: UserRole;
    referralCode?: string;
    merchantId?: string;
  }): Promise<LoginResult> {
    if (!params.fullName || !params.email) {
      throw new ValidationError('Họ tên và Email là thông tin bắt buộc');
    }

    const cleanEmail = params.email.toLowerCase().trim();
    const existing = await this.userCollection.findOne({ email: cleanEmail });
    if (existing) {
      return this.login(existing.email);
    }

    const newUserId = `usr_${Date.now()}`;
    const namePart = params.fullName.replace(/\s+/g, '').substring(0, 4).toUpperCase();
    const generatedRefCode = `REF-${namePart}-${Math.floor(100 + Math.random() * 900)}`;

    const newUser: UserIdentity = {
      _id: newUserId,
      email: cleanEmail,
      fullName: params.fullName.trim(),
      phone: params.phone || '0912345678',
      role: params.role || 'customer',
      referralCode: generatedRefCode,
      referredBy: params.referralCode,
      merchantId: params.merchantId,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await this.userCollection.insertOne(newUser);
    this.currentActiveUserId = newUserId;

    const token = signJwtToken({
      userId: newUser._id,
      email: newUser.email,
      role: newUser.role,
      fullName: newUser.fullName,
    });

    return {
      user: newUser,
      token,
      expiresIn: 86400 * 7,
    };
  }

  async switchRole(targetRole: UserRole): Promise<UserIdentity> {
    const all = await this.userCollection.find();
    let target = all.find((u) => u.role === targetRole);
    if (!target) {
      // Map legacy synonyms
      const roleStr = String(targetRole);
      if (roleStr === 'shopper') target = all.find((u) => u.role === 'customer');
      if (roleStr === 'referrer') target = all.find((u) => u.role === 'affiliate_partner');
      if (roleStr === 'merchant') target = all.find((u) => u.role === 'merchant_owner');
    }

    if (!target) {
      throw new NotFoundError(`Không tìm thấy tài khoản với vai trò ${targetRole}`);
    }

    this.currentActiveUserId = target._id;
    return target;
  }

  async getTestAccounts() {
    const users = await this.userCollection.find();
    return users.map((u) => ({
      _id: u._id,
      email: u.email,
      fullName: u.fullName,
      role: u.role,
      roleTag:
        u.role === 'super_admin'
          ? 'Giám đốc / Super Admin'
          : u.role === 'admin'
          ? 'Quản trị viên sàn'
          : u.role === 'merchant_owner'
          ? 'Chủ cửa hàng đối tác'
          : u.role === 'merchant_staff'
          ? 'Nhân viên thu ngân / quầy'
          : u.role === 'sale'
          ? 'Chuyên viên Sales & BD'
          : u.role === 'affiliate_partner' || u.role === 'referrer'
          ? 'Đại sứ / KOL hoa hồng'
          : 'Người mua sắm Luvio',
      description:
        u.role === 'super_admin'
          ? 'Toàn quyền cấu hình ngân hàng, sổ cái PostgreSQL và tỷ lệ sàn'
          : u.role === 'admin'
          ? 'Kiểm duyệt đơn đối soát, xét duyệt lệnh rút tiền và đánh giá sản phẩm'
          : u.role === 'merchant_owner'
          ? 'Quản lý cửa hàng, thương hiệu, danh mục sản phẩm và hợp đồng cashback'
          : u.role === 'merchant_staff'
          ? 'Quét mã VietQR tại điểm bán, kiểm tra đơn hàng trực tiếp'
          : u.role === 'sale'
          ? 'Quản lý đối tác doanh nghiệp, ký kết hợp đồng thương hiệu mới'
          : u.role === 'affiliate_partner' || u.role === 'referrer'
          ? 'Hưởng 10% hoa hồng trọn đời từ bạn bè chia sẻ link mua sắm'
          : 'Tích lũy hoàn tiền mọi chi tiêu, rút về thẻ ngân hàng 24/7',
    }));
  }
}

export const identityService = new IdentityService();
