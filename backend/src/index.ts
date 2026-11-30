/**
 * Luvio Microservices Architecture Index
 * Exports core services, engines, repositories, and domain types
 */

export * from './core/types.ts';
export * from './core/errors.ts';
export * from './core/event-bus.ts';

// Database Engines
export { MongoCollection } from './database/mongodb.ts';
export { postgresFinancialCore, PostgresFinancialCoreEngine } from './database/postgres.ts';
export { transactionalOutboxManager, TransactionalOutboxManager } from './database/outbox.ts';

// Microservices
export { identityService, IdentityService } from './microservices/identity/identity.service.ts';
export { userService, UserService } from './microservices/user/user.service.ts';
export { merchantService, MerchantService } from './microservices/merchant/merchant.service.ts';
export { transactionService, TransactionService } from './microservices/transaction/transaction.service.ts';
export { cashbackEngineService, CashbackEngineService } from './microservices/cashback-engine/cashback-engine.service.ts';
export { walletService, WalletService } from './microservices/wallet/wallet.service.ts';
export { ledgerService, LedgerService } from './microservices/ledger/ledger.service.ts';
export { withdrawalService, WithdrawalService } from './microservices/withdrawal/withdrawal.service.ts';
export { fraudService, FraudService } from './microservices/fraud/fraud.service.ts';
export { settlementService, SettlementService } from './microservices/settlement/settlement.service.ts';
export { notificationService, NotificationService } from './microservices/notification/notification.service.ts';
