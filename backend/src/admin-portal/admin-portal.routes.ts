import { Router } from 'express';
import { AdminPortalController, requireAdminAuth } from './admin-portal.controller.ts';

const adminPortalRouter = Router();

// Public auth status & initial setup/login routes
adminPortalRouter.get('/auth/status', AdminPortalController.getAuthStatus);
adminPortalRouter.post('/auth/setup', AdminPortalController.setupInitialAdmin);
adminPortalRouter.post('/auth/login', AdminPortalController.login);

// Authenticated routes (Bearer JWT + active session + RBAC enforcement)
adminPortalRouter.use(requireAdminAuth);

adminPortalRouter.get('/auth/me', AdminPortalController.getMe);
adminPortalRouter.post('/auth/switch-role', AdminPortalController.switchRole);
adminPortalRouter.post('/auth/logout', AdminPortalController.logout);

adminPortalRouter.get('/bootstrap', AdminPortalController.getBootstrap);

adminPortalRouter.get('/users', AdminPortalController.getUsers);
adminPortalRouter.patch('/users/:id/status', AdminPortalController.updateUserStatus);

adminPortalRouter.get('/partners', AdminPortalController.getPartners);
adminPortalRouter.post('/partners', AdminPortalController.createPartner);
adminPortalRouter.patch('/partners/:id/status', AdminPortalController.updatePartnerStatus);
adminPortalRouter.post('/partners/:id/documents', AdminPortalController.uploadPartnerDocument);
adminPortalRouter.delete('/partners/:id/documents/:docId', AdminPortalController.deletePartnerDocument);
adminPortalRouter.get('/partners/:id/documents/:docId/content', AdminPortalController.getPartnerDocumentContent);
adminPortalRouter.post('/partners/:id/approve', AdminPortalController.approvePartnerApplication);
adminPortalRouter.post('/partners/:id/reject', AdminPortalController.rejectPartnerApplication);
adminPortalRouter.post('/partners/:id/merchant-account', AdminPortalController.provisionMerchantAccount);
adminPortalRouter.patch('/partners/:id/merchant-account/status', AdminPortalController.updateMerchantAccountStatus);

adminPortalRouter.get('/campaigns', AdminPortalController.getCampaigns);
adminPortalRouter.post('/campaigns/:id/approve', AdminPortalController.approveCampaign);
adminPortalRouter.patch('/campaigns/:id/status', AdminPortalController.updateCampaignStatus);

adminPortalRouter.get('/transactions', AdminPortalController.getTransactions);
adminPortalRouter.post('/transactions/:id/confirm', AdminPortalController.confirmTransaction);
adminPortalRouter.post('/transactions/:id/reverse', AdminPortalController.reverseTransaction);

adminPortalRouter.get('/reconciliation/batches', AdminPortalController.getReconBatches);
adminPortalRouter.post('/reconciliation/batches/:id/reconcile', AdminPortalController.reconcileBatch);

adminPortalRouter.get('/ledger', AdminPortalController.getLedger);

adminPortalRouter.get('/payouts', AdminPortalController.getPayouts);
adminPortalRouter.post('/payouts/:id/approve', AdminPortalController.approvePayout);
adminPortalRouter.post('/payouts/:id/reject', AdminPortalController.rejectPayout);

adminPortalRouter.get('/referrals', AdminPortalController.getReferrals);

adminPortalRouter.get('/risk-cases', AdminPortalController.getRiskCases);
adminPortalRouter.post('/risk-cases/:id/resolve', AdminPortalController.resolveRiskCase);

adminPortalRouter.get('/tickets', AdminPortalController.getTickets);
adminPortalRouter.patch('/tickets/:id', AdminPortalController.updateTicket);

adminPortalRouter.get('/reviews', AdminPortalController.getReviews);
adminPortalRouter.patch('/reviews/:id', AdminPortalController.updateReviewStatus);

adminPortalRouter.get('/staff', AdminPortalController.getStaff);
adminPortalRouter.get('/audit-logs', AdminPortalController.getAuditLogs);

adminPortalRouter.get('/alerts', AdminPortalController.getAlerts);
adminPortalRouter.patch('/alerts/:id/read', AdminPortalController.markAlertRead);
adminPortalRouter.post('/alerts/read-all', AdminPortalController.markAllAlertsRead);

adminPortalRouter.get('/config', AdminPortalController.getConfig);
adminPortalRouter.patch('/config', AdminPortalController.updateConfig);

adminPortalRouter.post('/export', AdminPortalController.exportDataset);

export default adminPortalRouter;
