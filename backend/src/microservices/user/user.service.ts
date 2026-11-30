import { MongoCollection } from '../../database/mongodb.ts';
import { IUserService, UserProfile } from './user.interfaces.ts';
import { BankAccountInfo } from '../../core/types.ts';
import { NotFoundError, ValidationError } from '../../core/errors.ts';

export class UserService implements IUserService {
  private profiles: MongoCollection<UserProfile>;

  constructor() {
    this.profiles = new MongoCollection<UserProfile>('user_profiles');
    this.seedProfilesIfNeeded();
  }

  private async seedProfilesIfNeeded() {
    const count = await this.profiles.count();
    if (count === 0) {
      const defaultProfiles: UserProfile[] = [
        {
          _id: 'usr_shopper',
          email: 'user@luvio.vn',
          fullName: 'Nguyễn Thu Hà',
          phone: '0912345678',
          role: 'customer',
          referralCode: 'HA_LUVIO',
          kycTier: 'tier2_id_card',
          kycDetails: {
            idNumber: '001298012345',
            idType: 'CCCD',
            verifiedAt: '2026-02-01T10:00:00Z',
          },
          bankAccounts: [
            {
              bankCode: 'VCB',
              bankName: 'Vietcombank',
              accountNumber: '0071001234567',
              accountName: 'NGUYEN THU HA',
              isDefault: true,
              verified: true,
            },
          ],
          createdAt: '2026-01-15T08:00:00Z',
          updatedAt: '2026-01-15T08:00:00Z',
        },
        {
          _id: 'usr_referrer',
          email: 'referrer@luvio.vn',
          fullName: 'Trần Minh Đức',
          phone: '0987654321',
          role: 'affiliate_partner',
          referralCode: 'DUC_KOL',
          kycTier: 'tier2_id_card',
          bankAccounts: [
            {
              bankCode: 'TCB',
              bankName: 'Techcombank',
              accountNumber: '19034567891011',
              accountName: 'TRAN MINH DUC',
              isDefault: true,
              verified: true,
            },
          ],
          createdAt: '2025-11-20T10:00:00Z',
          updatedAt: '2025-11-20T10:00:00Z',
        },
        {
          _id: 'usr_merchant',
          email: 'merchant@luvio.vn',
          fullName: 'Lê Hoàng Nam',
          phone: '0901239876',
          role: 'merchant_owner',
          referralCode: 'HIGHLANDS_VIP',
          kycTier: 'tier3_enterprise',
          bankAccounts: [
            {
              bankCode: 'MB',
              bankName: 'MB Bank',
              accountNumber: '888899990000',
              accountName: 'CTY CA PHE HIGHLANDS',
              isDefault: true,
              verified: true,
            },
          ],
          createdAt: '2025-08-10T09:00:00Z',
          updatedAt: '2025-08-10T09:00:00Z',
        },
        {
          _id: 'usr_sale',
          email: 'sale@luvio.vn',
          fullName: 'Đặng Quốc Huy',
          phone: '0933221100',
          role: 'sale',
          referralCode: 'SALE_HUY',
          kycTier: 'tier2_id_card',
          bankAccounts: [
            {
              bankCode: 'ACB',
              bankName: 'ACB Bank',
              accountNumber: '246813579',
              accountName: 'DANG QUOC HUY',
              isDefault: true,
              verified: true,
            },
          ],
          createdAt: '2026-01-05T09:00:00Z',
          updatedAt: '2026-01-05T09:00:00Z',
        },
        {
          _id: 'usr_admin',
          email: 'admin@luvio.vn',
          fullName: 'Quản Trị Viên Luvio',
          phone: '0999888777',
          role: 'admin',
          referralCode: 'LUVIO_ADMIN',
          kycTier: 'tier3_enterprise',
          bankAccounts: [],
          createdAt: '2025-01-01T00:00:00Z',
          updatedAt: '2025-01-01T00:00:00Z',
        },
      ];

      for (const p of defaultProfiles) {
        await this.profiles.insertOne(p);
      }
    }
  }

  async getProfile(userId: string): Promise<UserProfile> {
    let profile = await this.profiles.findById(userId);
    if (!profile) {
      // Auto-provision profile from base user document
      const usersCol = new MongoCollection<any>('users');
      const baseUser = await usersCol.findById(userId);
      profile = {
        _id: userId,
        email: baseUser?.email || 'user@luvio.vn',
        fullName: baseUser?.fullName || 'Khách hàng Luvio',
        phone: baseUser?.phone || '0912345678',
        role: baseUser?.role || 'customer',
        referralCode: baseUser?.referralCode || `REF-${userId.slice(-4).toUpperCase()}`,
        referredBy: baseUser?.referredBy,
        kycTier: 'tier1_basic',
        bankAccounts: [
          {
            bankCode: 'VCB',
            bankName: 'Vietcombank',
            accountNumber: '0071009988776',
            accountName: (baseUser?.fullName || 'LUVIOCUSTOMER').toUpperCase(),
            isDefault: true,
            verified: true,
          },
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await this.profiles.insertOne(profile);
    }
    return profile;
  }

  async updateProfile(userId: string, updates: Partial<UserProfile>): Promise<UserProfile> {
    const updated = await this.profiles.updateOne(userId, updates);
    if (!updated) {
      throw new NotFoundError('Hồ sơ người dùng không tồn tại');
    }
    return updated;
  }

  async submitKYC(userId: string, data: { idNumber: string; idType: 'CCCD' | 'PASSPORT' | 'TAX_CODE'; fullName: string }): Promise<UserProfile> {
    if (!data.idNumber || !data.fullName) {
      throw new ValidationError('Số giấy tờ định danh và họ tên không được để trống');
    }

    const updated = await this.profiles.updateOne(userId, {
      fullName: data.fullName,
      kycTier: 'tier2_id_card',
      kycDetails: {
        idNumber: data.idNumber,
        idType: data.idType,
        verifiedAt: new Date().toISOString(),
      },
    });

    if (!updated) throw new NotFoundError('Không tìm thấy người dùng');
    return updated;
  }

  async addBankAccount(userId: string, bank: BankAccountInfo): Promise<UserProfile> {
    const profile = await this.getProfile(userId);
    const existing = profile.bankAccounts.find((b) => b.accountNumber === bank.accountNumber);
    if (existing) {
      throw new ValidationError('Số tài khoản ngân hàng này đã được liên kết');
    }

    const isFirst = profile.bankAccounts.length === 0;
    const newAccounts = [
      ...profile.bankAccounts.map((b) => ({ ...b, isDefault: isFirst ? false : b.isDefault })),
      { ...bank, isDefault: bank.isDefault || isFirst, verified: true },
    ];

    const updated = await this.profiles.updateOne(userId, { bankAccounts: newAccounts });
    return updated!;
  }

  async removeBankAccount(userId: string, accountNumber: string): Promise<UserProfile> {
    const profile = await this.getProfile(userId);
    const filtered = profile.bankAccounts.filter((b) => b.accountNumber !== accountNumber);
    if (filtered.length > 0 && !filtered.some((b) => b.isDefault)) {
      filtered[0].isDefault = true;
    }
    const updated = await this.profiles.updateOne(userId, { bankAccounts: filtered });
    return updated!;
  }

  async setDefaultBankAccount(userId: string, accountNumber: string): Promise<UserProfile> {
    const profile = await this.getProfile(userId);
    const updatedAccounts = profile.bankAccounts.map((b) => ({
      ...b,
      isDefault: b.accountNumber === accountNumber,
    }));
    const updated = await this.profiles.updateOne(userId, { bankAccounts: updatedAccounts });
    return updated!;
  }
}

export const userService = new UserService();
