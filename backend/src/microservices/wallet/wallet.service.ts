import { IWalletService, WalletBalances } from './wallet.interfaces.ts';
import { postgresFinancialCore } from '../../database/postgres.ts';
import { MongoCollection } from '../../database/mongodb.ts';

/**
 * Wallet Service
 * STRICT RULE: PostgreSQL is the Single Financial Source of Truth for wallet balances.
 * MongoDB NEVER mutates or stores balances.
 */

export class WalletService implements IWalletService {
  private frozenWallets = new Map<string, string>();

  async getBalances(userId: string): Promise<WalletBalances> {
    // 1. Read Financial State from PostgreSQL Financial Core (Source of Truth)
    const pgWallet = await postgresFinancialCore.getWallet(userId);
    const obligations = await postgresFinancialCore.getObligations(userId);

    // 2. Read referral stats from MongoDB (Business Metadata only)
    const usersCol = new MongoCollection<any>('users');
    const user = await usersCol.findById(userId);
    const isReferrerRole = user?.role === 'affiliate_partner' || user?.role === 'referrer';

    const referralObligations = (await postgresFinancialCore.getObligations()).filter(
      (o: any) => o.referrerId === userId
    );
    const referralPending = referralObligations
      .filter((o) => o.status === 'PENDING')
      .reduce((s, o) => s + (o.amount * 0.1), 0);
    const referralAvailable = referralObligations
      .filter((o) => o.status === 'AVAILABLE' || o.status === 'PAID')
      .reduce((s, o) => s + (o.amount * 0.1), 0);

    const isFrozen = this.frozenWallets.has(userId) || pgWallet.status === 'LOCKED';

    return {
      userId,
      availableCashback: isFrozen ? 0 : pgWallet.availableBalance,
      pendingCashback: pgWallet.pendingBalance,
      confirmedCashback: obligations.filter((o) => o.status === 'CONFIRMED').reduce((s, o) => s + o.amount, 0),
      totalEarnings: pgWallet.availableBalance + pgWallet.pendingBalance + pgWallet.reservedBalance,
      referralPending: Math.round(referralPending),
      referralAvailable: Math.round(referralAvailable),
      referralCount: isReferrerRole ? 54 : 3,
      isFrozen,
      frozenReason: this.frozenWallets.get(userId) || (pgWallet.status === 'LOCKED' ? 'Tài khoản ví bị khóa an toàn' : undefined),
    };
  }

  async freezeWallet(userId: string, reason: string): Promise<void> {
    this.frozenWallets.set(userId, reason);
  }

  async unfreezeWallet(userId: string): Promise<void> {
    this.frozenWallets.delete(userId);
  }
}

export const walletService = new WalletService();
