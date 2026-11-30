import { NextFunction, Request, Response } from 'express';
import { verifyJwtToken, JwtPayload } from '../microservices/identity/jwt.util.ts';
import { tokenRevocationService } from '../core/token-revocation.ts';
import { adminPortalService, AdminServiceError } from './admin-portal.service.ts';
import { StaffItem } from './admin-portal.types.ts';

export interface AdminAuthenticatedRequest extends Request {
  adminActor?: StaffItem;
  adminToken?: JwtPayload;
}

function extractClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || '127.0.0.1';
}

function handleControllerError(res: Response, err: unknown) {
  if (err instanceof AdminServiceError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
    });
  }
  console.error('[AdminPortalController Error]', err);
  return res.status(500).json({
    success: false,
    error: 'Lỗi hệ thống nội bộ khi xử lý yêu cầu quản trị.',
  });
}

export async function requireAdminAuth(
  req: AdminAuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Yêu cầu xác thực phiên quản trị (Missing Bearer token).',
      });
    }

    const token = authHeader.slice(7).trim();
    const payload = verifyJwtToken(token);
    if (!payload || !payload.userId) {
      return res.status(401).json({
        success: false,
        error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.',
      });
    }

    const isRevoked = await tokenRevocationService.isTokenRevoked(
      payload.jti,
      payload.userId,
      payload.iat,
      payload.sessionId
    );
    if (isRevoked) {
      return res.status(401).json({
        success: false,
        error: 'Phiên đăng nhập đã bị thu hồi. Vui lòng đăng nhập lại.',
      });
    }

    const staff = await adminPortalService.getStaffById(payload.userId);
    if (!staff || staff.status !== 'ACTIVE') {
      return res.status(403).json({
        success: false,
        error: 'Tài khoản quản trị không tồn tại hoặc đã bị tạm khóa.',
      });
    }

    req.adminActor = adminPortalService.applyAdminRolePreset(staff, payload.adminRole);
    req.adminToken = payload;
    next();
  } catch (err) {
    handleControllerError(res, err);
  }
}

export const AdminPortalController = {
  // Public auth endpoints
  async getAuthStatus(_req: Request, res: Response) {
    try {
      const data = await adminPortalService.getAuthStatus();
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async setupInitialAdmin(req: Request, res: Response) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await adminPortalService.setupInitialAdmin(
        { email: body.email, password: body.password },
        {
          ipAddress: extractClientIp(req),
          userAgent: req.headers['user-agent'],
        }
      );
      res.status(201).json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async login(req: Request, res: Response) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await adminPortalService.login(
        { email: body.email, password: body.password },
        {
          ipAddress: extractClientIp(req),
          userAgent: req.headers['user-agent'],
        }
      );
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  // Authenticated session endpoints
  async getMe(req: AdminAuthenticatedRequest, res: Response) {
    res.json({
      success: true,
      data: {
        staff: req.adminActor,
      },
    });
  },

  async switchRole(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await adminPortalService.switchRole(
        req.adminActor!,
        String(body.role || ''),
        req.adminToken!,
        {
          ipAddress: extractClientIp(req),
          userAgent: req.headers['user-agent'],
        }
      );
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async logout(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const data = await adminPortalService.logout(
        req.adminActor!,
        req.adminToken!,
        extractClientIp(req)
      );
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  // Bootstrap & Read endpoints
  async getBootstrap(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const dateFilter =
        typeof req.query.dateFilter === 'string' ? req.query.dateFilter : 'this_month';
      const data = await adminPortalService.getBootstrap(dateFilter);
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async getUsers(_req: AdminAuthenticatedRequest, res: Response) {
    try {
      res.json({ success: true, data: await adminPortalService.getUsers() });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async updateUserStatus(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await adminPortalService.updateUserStatus(
        req.adminActor!,
        String(req.params.id),
        body.status,
        body.reason,
        extractClientIp(req)
      );
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async getPartners(_req: AdminAuthenticatedRequest, res: Response) {
    try {
      res.json({ success: true, data: await adminPortalService.getPartners() });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async createPartner(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await adminPortalService.createPartner(
        req.adminActor!,
        {
          name: body.name,
          companyName: body.companyName,
          taxCode: body.taxCode,
          type: body.type,
          industry: body.industry,
          businessAddress: body.businessAddress,
          representative: body.representative,
          representativePosition: body.representativePosition,
          representativeIdNumber: body.representativeIdNumber,
          email: body.email,
          phone: body.phone,
          website: body.website,
          webhookUrl: body.webhookUrl,
          defaultCommissionRate: body.defaultCommissionRate,
          storesCount: body.storesCount,
          contractEndDate: body.contractEndDate,
          status: body.status,
          documents: body.documents,
          merchantAccount: body.merchantAccount,
        },
        extractClientIp(req)
      );
      res.status(201).json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async updatePartnerStatus(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await adminPortalService.updatePartnerStatus(
        req.adminActor!,
        String(req.params.id),
        body.status,
        body.reason,
        extractClientIp(req)
      );
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async uploadPartnerDocument(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await adminPortalService.uploadPartnerDocument(
        req.adminActor!,
        String(req.params.id),
        {
          category: body.category,
          fileName: body.fileName,
          mimeType: body.mimeType,
          contentBase64: body.contentBase64,
          note: body.note,
        },
        extractClientIp(req)
      );
      res.status(201).json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async deletePartnerDocument(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const data = await adminPortalService.deletePartnerDocument(
        req.adminActor!,
        String(req.params.id),
        String(req.params.docId),
        extractClientIp(req)
      );
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async getPartnerDocumentContent(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const doc = await adminPortalService.getPartnerDocumentContent(
        String(req.params.id),
        String(req.params.docId)
      );
      res.setHeader('Content-Type', doc.mimeType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'private, no-store');
      res.setHeader(
        'Content-Disposition',
        `inline; filename="${doc.fileName.replace(/"/g, '')}"`
      );
      res.send(doc.buffer);
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async approvePartnerApplication(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await adminPortalService.approvePartnerApplication(
        req.adminActor!,
        String(req.params.id),
        {
          defaultCommissionRate: body.defaultCommissionRate,
          contractEndDate: body.contractEndDate,
          note: body.note,
        },
        extractClientIp(req)
      );
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async rejectPartnerApplication(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await adminPortalService.rejectPartnerApplication(
        req.adminActor!,
        String(req.params.id),
        body.reason,
        extractClientIp(req)
      );
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async provisionMerchantAccount(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await adminPortalService.provisionMerchantAccount(
        req.adminActor!,
        String(req.params.id),
        {
          loginEmail: body.loginEmail,
          ownerName: body.ownerName,
          password: body.password,
        },
        extractClientIp(req)
      );
      res.status(201).json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async updateMerchantAccountStatus(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await adminPortalService.updateMerchantAccountStatus(
        req.adminActor!,
        String(req.params.id),
        body.status,
        body.reason,
        extractClientIp(req)
      );
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async getCampaigns(_req: AdminAuthenticatedRequest, res: Response) {
    try {
      res.json({ success: true, data: await adminPortalService.getCampaigns() });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async approveCampaign(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const data = await adminPortalService.approveCampaign(
        req.adminActor!,
        String(req.params.id),
        extractClientIp(req)
      );
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async updateCampaignStatus(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await adminPortalService.updateCampaignStatus(
        req.adminActor!,
        String(req.params.id),
        body.status,
        body.reason,
        extractClientIp(req)
      );
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async getTransactions(_req: AdminAuthenticatedRequest, res: Response) {
    try {
      res.json({ success: true, data: await adminPortalService.getTransactions() });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async confirmTransaction(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const data = await adminPortalService.confirmTransaction(
        req.adminActor!,
        String(req.params.id),
        extractClientIp(req)
      );
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async reverseTransaction(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await adminPortalService.reverseTransaction(
        req.adminActor!,
        String(req.params.id),
        body.reason,
        extractClientIp(req)
      );
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async getReconBatches(_req: AdminAuthenticatedRequest, res: Response) {
    try {
      res.json({ success: true, data: await adminPortalService.getReconBatches() });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async reconcileBatch(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const data = await adminPortalService.reconcileBatch(
        req.adminActor!,
        String(req.params.id),
        extractClientIp(req)
      );
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async getLedger(_req: AdminAuthenticatedRequest, res: Response) {
    try {
      res.json({ success: true, data: await adminPortalService.getLedger() });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async getPayouts(_req: AdminAuthenticatedRequest, res: Response) {
    try {
      res.json({ success: true, data: await adminPortalService.getPayouts() });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async approvePayout(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await adminPortalService.approvePayout(
        req.adminActor!,
        String(req.params.id),
        body.note,
        extractClientIp(req)
      );
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async rejectPayout(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await adminPortalService.rejectPayout(
        req.adminActor!,
        String(req.params.id),
        body.reason,
        extractClientIp(req)
      );
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async getReferrals(_req: AdminAuthenticatedRequest, res: Response) {
    try {
      res.json({ success: true, data: await adminPortalService.getReferrals() });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async getRiskCases(_req: AdminAuthenticatedRequest, res: Response) {
    try {
      res.json({ success: true, data: await adminPortalService.getRiskCases() });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async resolveRiskCase(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await adminPortalService.resolveRiskCase(
        req.adminActor!,
        String(req.params.id),
        body.status,
        body.note,
        extractClientIp(req)
      );
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async getTickets(_req: AdminAuthenticatedRequest, res: Response) {
    try {
      res.json({ success: true, data: await adminPortalService.getTickets() });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async updateTicket(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await adminPortalService.updateTicket(
        req.adminActor!,
        String(req.params.id),
        {
          status: body.status,
          replyText: body.replyText,
          isInternalNote: body.isInternalNote,
        },
        extractClientIp(req)
      );
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async getReviews(_req: AdminAuthenticatedRequest, res: Response) {
    try {
      res.json({ success: true, data: await adminPortalService.getReviews() });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async updateReviewStatus(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await adminPortalService.updateReviewStatus(
        req.adminActor!,
        String(req.params.id),
        body.status,
        body.note,
        extractClientIp(req)
      );
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async getStaff(_req: AdminAuthenticatedRequest, res: Response) {
    try {
      res.json({ success: true, data: await adminPortalService.getStaff() });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async getAuditLogs(_req: AdminAuthenticatedRequest, res: Response) {
    try {
      res.json({ success: true, data: await adminPortalService.getAuditLogs() });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async getAlerts(_req: AdminAuthenticatedRequest, res: Response) {
    try {
      res.json({ success: true, data: await adminPortalService.getAlerts() });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async markAlertRead(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const alert = await adminPortalService.markAlertRead(String(req.params.id));
      res.json({ success: true, data: { alert } });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async markAllAlertsRead(_req: AdminAuthenticatedRequest, res: Response) {
    try {
      const alerts = await adminPortalService.markAllAlertsRead();
      res.json({ success: true, data: { alerts } });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async getConfig(_req: AdminAuthenticatedRequest, res: Response) {
    try {
      res.json({ success: true, data: await adminPortalService.getConfig() });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async updateConfig(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await adminPortalService.updateConfig(
        req.adminActor!,
        body,
        extractClientIp(req)
      );
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },

  async exportDataset(req: AdminAuthenticatedRequest, res: Response) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await adminPortalService.exportDataset(
        req.adminActor!,
        body.datasetName,
        extractClientIp(req)
      );
      res.json({ success: true, data });
    } catch (err) {
      handleControllerError(res, err);
    }
  },
};
