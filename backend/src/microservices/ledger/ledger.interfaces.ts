import {
  ChartOfAccount,
  LedgerTransactionRecord,
  LedgerEntryRecord,
  CashbackObligation,
  PostgresWallet,
} from '../../database/postgres.ts';

export interface ILedgerService {
  getWallets(): Promise<PostgresWallet[]>;
  getObligations(userId?: string): Promise<CashbackObligation[]>;
  getTransactions(): Promise<LedgerTransactionRecord[]>;
  getEntries(userId?: string): Promise<LedgerEntryRecord[]>;
  getChartOfAccounts(): Promise<ChartOfAccount[]>;
  verifyIntegrity(): Promise<{
    isValid: boolean;
    totalTransactions: number;
    totalEntries: number;
    discrepancies: string[];
  }>;
}
