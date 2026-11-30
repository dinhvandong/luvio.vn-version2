import { BankAccountInfo, KYCTier, UserRole } from '../../core/types.ts';

export interface UserProfile {
  _id: string;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
  referralCode: string;
  referredBy?: string;
  avatarUrl?: string;
  kycTier: KYCTier;
  kycDetails?: {
    idNumber?: string;
    idType?: 'CCCD' | 'PASSPORT' | 'TAX_CODE';
    issuedDate?: string;
    verifiedAt?: string;
  };
  bankAccounts: BankAccountInfo[];
  createdAt: string;
  updatedAt: string;
}

export interface IUserService {
  getProfile(userId: string): Promise<UserProfile>;
  updateProfile(userId: string, updates: Partial<UserProfile>): Promise<UserProfile>;
  submitKYC(userId: string, data: { idNumber: string; idType: 'CCCD' | 'PASSPORT' | 'TAX_CODE'; fullName: string }): Promise<UserProfile>;
  addBankAccount(userId: string, bank: BankAccountInfo): Promise<UserProfile>;
  removeBankAccount(userId: string, accountNumber: string): Promise<UserProfile>;
  setDefaultBankAccount(userId: string, accountNumber: string): Promise<UserProfile>;
}
