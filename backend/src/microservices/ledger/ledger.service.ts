import {
  postgresFinancialCore,
  ChartOfAccount,
  LedgerTransactionRecord,
  LedgerEntryRecord,
  CashbackObligation,
  PostgresWallet,
} from '../../database/postgres.ts';

export class LedgerService {
  private engine = postgresFinancialCore;

  async getWallets(): Promise<PostgresWallet[]> {
    const list: PostgresWallet[] = [];
    const accounts = await this.engine.getChartOfAccounts();
    // Fetch all user wallets
    const users = ['usr_shopper', 'usr_referrer', 'usr_merchant', 'usr_sale', 'usr_admin'];
    for (const u of users) {
      list.push(await this.engine.getWallet(u));
    }
    return list;
  }

  async getObligations(userId?: string): Promise<CashbackObligation[]> {
    return this.engine.getObligations(userId);
  }

  async getTransactions(): Promise<LedgerTransactionRecord[]> {
    return this.engine.getLedgerTransactions();
  }

  async getEntries(userId?: string): Promise<LedgerEntryRecord[]> {
    return this.engine.getLedgerEntries(userId);
  }

  async getChartOfAccounts(): Promise<ChartOfAccount[]> {
    return this.engine.getChartOfAccounts();
  }

  async verifyIntegrity() {
    return this.engine.verifyIntegrity();
  }
}

export const ledgerService = new LedgerService();
