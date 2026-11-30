import { UserRole } from '../../core/types.ts';

export interface UserIdentity {
  _id: string;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
  referralCode: string;
  referredBy?: string;
  merchantId?: string; // If merchant_owner or merchant_staff
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LoginResult {
  user: UserIdentity;
  token: string;
  expiresIn: number;
}

export interface IIdentityService {
  login(email: string, role?: string): Promise<LoginResult>;
  register(params: {
    fullName: string;
    email: string;
    phone?: string;
    role?: UserRole;
    referralCode?: string;
    merchantId?: string;
  }): Promise<LoginResult>;
  switchRole(targetRole: UserRole): Promise<UserIdentity>;
  getTestAccounts(): Promise<Array<{
    _id: string;
    email: string;
    fullName: string;
    role: UserRole;
    roleTag: string;
    description: string;
  }>>;
}
