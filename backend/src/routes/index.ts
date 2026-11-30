import { Router } from 'express';
import gatewayRouter from '../microservices/gateway/gateway.routes.ts';
import {
  CatalogController,
  TrackingController,
  WalletController,
  ReferralController,
  AdminController,
  AuthController,
  FinancialController,
  ReviewController,
} from '../controllers/index.ts';
import { repositories } from '../repositories/index.ts';
import { merchantService } from '../microservices/merchant/merchant.service.ts';
import { ledgerService } from '../microservices/ledger/ledger.service.ts';
import adminPortalRouter from '../admin-portal/admin-portal.routes.ts';
import {
  PartnerOnboardingController,
  requireMerchantAuth,
} from '../admin-portal/partner-onboarding.controller.ts';

const router = Router();

// ==========================================
// 1. Mount 12 Microservices through API Gateway
// ==========================================
router.use(gatewayRouter);

// ==========================================
// 2. Client-Facing Backward Compatible Endpoints
// (Maintains 100% interoperability with React Micro Frontends)
// ==========================================

// 2.0 Auth & Test Accounts
router.post('/auth/login', AuthController.login);
router.post('/auth/register', AuthController.register);
router.get('/auth/test-accounts', AuthController.getTestAccounts);

// 2.1 Health & Meta Diagnostics
router.get('/health', async (_req, res) => {
  const ledgerIntegrity = await ledgerService.verifyIntegrity();
  res.json({
    status: 'ok',
    architecture: 'Microservices with SOLID Principles',
    databases: {
      ledger: 'PostgreSQL ACID Immutable Double-Entry Engine',
      businessData: 'MongoDB High-Performance Document Store',
    },
    ledgerStatus: {
      integrityVerified: ledgerIntegrity.isValid,
      totalTransactions: ledgerIntegrity.totalTransactions,
      totalEntries: ledgerIntegrity.totalEntries,
    },
    timestamp: new Date().toISOString(),
  });
});

router.get('/meta', async (_req, res) => {
  const merchantCount = await repositories.merchant.count();
  const offerCount = await repositories.offer.count();
  const userCount = await repositories.user.count();
  const txCount = await repositories.transaction.count();
  const brandCount = (await merchantService.getBrands()).length;
  const productCount = (await merchantService.getProducts()).length;

  res.json({
    metrics: {
      partnerStores: '50.000+',
      activeUsers: '1.000.000+',
      maxCashback: '30%',
      topBrands: `${brandCount}+`,
      support: '24/7',
      catalogProducts: `${productCount}+`,
    },
    counts: {
      merchants: merchantCount,
      brands: brandCount,
      products: productCount,
      offers: offerCount,
      users: userCount,
      transactions: txCount,
    },
  });
});

// 2.2 Catalog & Stores
router.get('/categories', CatalogController.getCategories);
router.get('/merchants', CatalogController.getMerchants);
router.get('/merchants/:slug', CatalogController.getMerchantBySlug);
router.get('/offers', CatalogController.getOffers);

// Catalog Brands & Products (Exposed to Frontend)
router.get('/brands', async (_req, res) => {
  const brands = await merchantService.getBrands();
  res.json({ success: true, data: brands });
});

router.get('/products', async (req, res) => {
  const { merchantId, brandId, category, search } = req.query;
  const products = await merchantService.getProducts({
    merchantId: merchantId as string,
    brandId: brandId as string,
    category: category as string,
    search: search as string,
  });
  res.json({ success: true, data: products });
});

router.get('/products/:id', async (req, res) => {
  const product = await merchantService.getProductById(req.params.id);
  if (!product) return res.status(404).json({ error: 'Không tìm thấy sản phẩm' });
  res.json({ success: true, data: product });
});

// 2.3 Tracking & Simulating Purchases
router.post('/tracking/click', TrackingController.createClick);
router.post('/tracking/simulate-purchase', TrackingController.simulatePurchase);

// 2.4 Wallet, Balances & Payouts
router.get('/me', WalletController.getMe);
router.get('/users/me', WalletController.getMe);
router.get('/wallet/balances', WalletController.getBalances);
router.get('/balances', WalletController.getBalances);
router.post('/users/switch', WalletController.switchRole);
router.get('/transactions', WalletController.getTransactions);
router.get('/ledger', WalletController.getLedger);
router.get('/payouts', WalletController.getPayouts);
router.post('/payouts', WalletController.requestPayout);

// 2.5 Lifetime Referral
router.get('/referrals', ReferralController.getReferralSummary);

// 2.6 Admin Dashboard & Reconciliation
router.use('/admin/portal', adminPortalRouter);
router.post('/partner-onboarding/register', PartnerOnboardingController.registerApplication);
router.get('/partner-onboarding/status', PartnerOnboardingController.getApplicationStatus);
router.post('/merchant/auth/login', PartnerOnboardingController.merchantLogin);
router.get('/merchant/auth/me', requireMerchantAuth, PartnerOnboardingController.getMerchantMe);
router.post('/merchant/auth/logout', requireMerchantAuth, PartnerOnboardingController.merchantLogout);

router.get('/admin/dashboard', AdminController.getDashboard);
router.post('/admin/transactions/:id/status', AdminController.updateTransactionStatus);
router.post('/admin/payouts/:id/review', AdminController.reviewPayout);

// 2.7 Financial Model Simulation
router.post('/financial/simulate', FinancialController.simulate);
router.get('/financial/presets', FinancialController.getPresets);
router.get('/financial/three-way-recon', FinancialController.getThreeWayReconciliation);
router.post('/financial/fraud-check', FinancialController.runFraudCheck);

// 2.8 Product Reviews & Comments
router.get('/reviews', ReviewController.getReviews);
router.post('/reviews', ReviewController.createReview);
router.patch('/reviews/:id/status', ReviewController.updateReviewStatus);
router.patch('/admin/reviews/:id/status', ReviewController.updateReviewStatus);
router.delete('/reviews/:id', ReviewController.deleteReview);
router.delete('/admin/reviews/:id', ReviewController.deleteReview);

export default router;
