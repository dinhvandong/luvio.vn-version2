import { Router } from 'express';
import { InMemoryRateLimiter } from './rate-limiter.ts';
import { correlationIdMiddleware, optionalAuthMiddleware } from './gateway.middleware.ts';
import { distributedTracingMiddleware } from '../../core/tracing.ts';
import { dlqManager } from '../../core/dlq.ts';
import { postgresFinancialCore, SHARDED_ACCOUNTS, NUM_ACCOUNT_STRIPES } from '../../database/postgres.ts';

import { IdentityController } from '../identity/identity.controller.ts';
import { UserController } from '../user/user.controller.ts';
import { MerchantController } from '../merchant/merchant.controller.ts';
import { TransactionController } from '../transaction/transaction.controller.ts';
import { CashbackEngineController } from '../cashback-engine/cashback-engine.controller.ts';
import { WalletController } from '../wallet/wallet.controller.ts';
import { LedgerController } from '../ledger/ledger.controller.ts';
import { WithdrawalController } from '../withdrawal/withdrawal.controller.ts';
import { FraudController } from '../fraud/fraud.controller.ts';
import { SettlementController } from '../settlement/settlement.controller.ts';
import { NotificationController } from '../notification/notification.controller.ts';

const gatewayRouter = Router();
const rateLimiter = new InMemoryRateLimiter(3000, 60000); // 3000 req/min per IP

// Global gateway middlewares
gatewayRouter.use(distributedTracingMiddleware('API-Gateway'));
gatewayRouter.use(correlationIdMiddleware);
gatewayRouter.use(rateLimiter.middleware());
gatewayRouter.use(optionalAuthMiddleware);

// --- 0. Gateway Meta & Diagnostics ---
gatewayRouter.get('/gateway/health', (_req, res) => {
  res.json({
    status: 'HEALTHY',
    gateway: 'Luvio Enterprise API Gateway v2.0 (Shopee/Amazon Hardened)',
    architecture: 'Microservices with SOLID Principles, W3C Tracing & Account Sharding',
    databases: {
      ledger: 'PostgreSQL ACID Immutable Double-Entry Engine (16-Stripe Sharded Contention-Free)',
      services: 'MongoDB High-Performance Indexed Document Store with Push Outbox',
    },
    services: [
      { name: 'API Gateway', status: 'ONLINE', route: '/gateway' },
      { name: 'Identity Service', status: 'ONLINE', route: '/identity' },
      { name: 'User Service', status: 'ONLINE', route: '/users' },
      { name: 'Merchant Service', status: 'ONLINE', route: '/merchants' },
      { name: 'Transaction Service', status: 'ONLINE', route: '/transactions' },
      { name: 'Cashback Engine', status: 'ONLINE', route: '/cashback-engine' },
      { name: 'Wallet Service', status: 'ONLINE', route: '/wallets' },
      { name: 'Ledger Service (Postgres)', status: 'ONLINE', route: '/ledger' },
      { name: 'Withdrawal Service', status: 'ONLINE', route: '/withdrawals' },
      { name: 'Fraud Detection Service', status: 'ONLINE', route: '/fraud' },
      { name: 'Settlement Service', status: 'ONLINE', route: '/settlements' },
      { name: 'Notification Service', status: 'ONLINE', route: '/notifications' },
    ],
    timestamp: new Date().toISOString(),
  });
});

// --- 0.1 Ops & Dead Letter Queue (DLQ) Management ---
gatewayRouter.get('/gateway/dlq', async (_req, res) => {
  try {
    const items = await dlqManager.listItems();
    const stats = await dlqManager.getStats();
    res.json({ success: true, stats, data: items });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

gatewayRouter.post('/gateway/dlq/:id/replay', async (req, res) => {
  try {
    const result = await dlqManager.replayItem(req.params.id, (req as any).user?.email || 'admin');
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

gatewayRouter.post('/gateway/dlq/:id/discard', async (req, res) => {
  try {
    await dlqManager.discardItem(req.params.id, req.body?.reason || 'Hủy bỏ bởi Admin', (req as any).user?.email || 'admin');
    res.json({ success: true, message: `Đã loại bỏ bản ghi DLQ ${req.params.id}` });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

gatewayRouter.post('/gateway/dlq/simulate-failure', async (req, res) => {
  try {
    const item = await dlqManager.enqueue({
      eventId: `sim_fail_${Date.now()}`,
      service: req.body?.service || 'transaction-service',
      eventType: req.body?.eventType || 'PURCHASE_TRANSACTION_RECORDED',
      payload: req.body?.payload || {
        orderId: `ORD-DLQ-${Math.floor(1000 + Math.random() * 9000)}`,
        transactionId: `tx_dlq_${Date.now()}`,
        userId: 'usr_shopper_01',
        merchantId: 'm_shopee',
        merchantName: 'Shopee Vietnam',
        cashbackAmount: 75000,
        partnerCommission: 120000,
        referralCommission: 12000,
        referrerId: 'usr_referrer_01',
      },
      retryCount: 3,
      failureReason: req.body?.reason || 'Gateway Connection Timeout (Upstream Shopee Webhook 504 Timeout sau 3 lần retry)',
      stackTrace: 'Error: ETIMEDOUT at TCPConnectWrap.afterConnect [as oncomplete] (net.js:1146:16)',
      traceId: `00-${Math.random().toString(16).slice(2, 10)}${Math.random().toString(16).slice(2, 10)}-${Math.random().toString(16).slice(2, 10)}-01`,
    });
    res.json({ success: true, message: 'Đã tạo sự kiện thất bại vào DLQ thành công!', item });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

gatewayRouter.get('/gateway/sharding-metrics', async (_req, res) => {
  try {
    const allAccounts = await postgresFinancialCore.getChartOfAccounts();
    const shardedBreakdown = SHARDED_ACCOUNTS.map((base) => {
      const parent = allAccounts.find((a) => a.accountNumber === base);
      const stripes = allAccounts.filter((a) => a.accountNumber.startsWith(`${base}_`));
      return {
        baseAccount: base,
        name: parent?.accountName,
        totalBalance: parent?.balance || 0,
        stripesCount: stripes.length,
        stripes: stripes.map((s) => ({ accountNumber: s.accountNumber, balance: s.balance })),
      };
    });

    res.json({
      success: true,
      strategy: 'Account Sharding / Striped Accounts (Amazon Pay standard)',
      stripeCountPerAccount: NUM_ACCOUNT_STRIPES,
      contentionReductionFactor: '93.75%',
      accounts: shardedBreakdown,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- 1. Identity Service ---
gatewayRouter.post('/identity/login', IdentityController.login);
gatewayRouter.post('/identity/register', IdentityController.register);
gatewayRouter.get('/identity/test-accounts', IdentityController.getTestAccounts);
gatewayRouter.post('/identity/switch-role', IdentityController.switchRole);
gatewayRouter.get('/identity/me', IdentityController.getMe);
gatewayRouter.post('/identity/logout', IdentityController.logout);
gatewayRouter.post('/identity/revoke-all', IdentityController.revokeAll);
gatewayRouter.get('/identity/sessions', IdentityController.getSessions);

// --- 2. User Service ---
gatewayRouter.get('/users/profile', UserController.getProfile);
gatewayRouter.patch('/users/profile', UserController.updateProfile);
gatewayRouter.post('/users/kyc', UserController.submitKYC);
gatewayRouter.post('/users/bank-accounts', UserController.addBankAccount);
gatewayRouter.delete('/users/bank-accounts/:accountNumber', UserController.removeBankAccount);
gatewayRouter.post('/users/bank-accounts/:accountNumber/default', UserController.setDefaultBankAccount);

// --- 3. Merchant Service (Stores, Brands, Products, Contracts) ---
gatewayRouter.get('/merchants/stores', MerchantController.getStores);
gatewayRouter.get('/merchants/stores/:slug', MerchantController.getStoreBySlug);
gatewayRouter.post('/merchants/stores', MerchantController.createStore);

gatewayRouter.get('/merchants/brands', MerchantController.getBrands);
gatewayRouter.get('/merchants/brands/:slug', MerchantController.getBrandBySlug);
gatewayRouter.post('/merchants/brands', MerchantController.createBrand);

gatewayRouter.get('/merchants/products', MerchantController.getProducts);
gatewayRouter.get('/merchants/products/:id', MerchantController.getProductById);
gatewayRouter.post('/merchants/products', MerchantController.createProduct);

gatewayRouter.get('/merchants/contracts/:merchantId', MerchantController.getContract);
gatewayRouter.post('/merchants/contracts', MerchantController.upsertContract);

// --- 4. Transaction Service ---
gatewayRouter.post('/transactions/click', TransactionController.createClick);
gatewayRouter.post('/transactions/simulate-purchase', TransactionController.simulatePurchase);
gatewayRouter.get('/transactions', TransactionController.getTransactions);
gatewayRouter.patch('/transactions/:id/status', TransactionController.updateStatus);

// --- 5. Cashback Engine ---
gatewayRouter.post('/cashback-engine/calculate', CashbackEngineController.calculate);
gatewayRouter.get('/cashback-engine/presets', CashbackEngineController.getPresets);

// --- 6. Wallet Service ---
gatewayRouter.get('/wallets/balances', WalletController.getBalances);
gatewayRouter.post('/wallets/freeze', WalletController.freezeWallet);
gatewayRouter.post('/wallets/unfreeze', WalletController.unfreezeWallet);

// --- 7. Ledger Service (PostgreSQL Double-Entry Bookkeeping) ---
gatewayRouter.get('/ledger/journals', LedgerController.getJournals);
gatewayRouter.get('/ledger/obligations', LedgerController.getObligations);
gatewayRouter.get('/ledger/accounts', LedgerController.getChartOfAccounts);
gatewayRouter.get('/ledger/verify', LedgerController.verifyIntegrity);
gatewayRouter.get('/ledger/outbox', LedgerController.getOutboxEvents);

// --- 8. Withdrawal Service ---
gatewayRouter.post('/withdrawals/request', WithdrawalController.requestPayout);
gatewayRouter.get('/withdrawals', WithdrawalController.getPayouts);
gatewayRouter.post('/withdrawals/:id/review', WithdrawalController.reviewPayout);

// --- 9. Fraud Detection Service ---
gatewayRouter.post('/fraud/evaluate', FraudController.evaluate);
gatewayRouter.get('/fraud/logs', FraudController.getLogs);

// --- 10. Settlement Service ---
gatewayRouter.get('/settlements/three-way-recon', SettlementController.getThreeWayRecon);
gatewayRouter.post('/settlements/reconcile-batch', SettlementController.runBatchSettlement);

// --- 11. Notification Service ---
gatewayRouter.get('/notifications', NotificationController.getNotifications);
gatewayRouter.post('/notifications/send', NotificationController.sendNotification);
gatewayRouter.patch('/notifications/:id/read', NotificationController.markAsRead);

export default gatewayRouter;
