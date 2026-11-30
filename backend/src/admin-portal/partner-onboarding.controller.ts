import { NextFunction, Request, Response } from 'express';
import { verifyJwtToken, JwtPayload } from '../microservices/identity/jwt.util.ts';
import { tokenRevocationService } from '../core/token-revocation.ts';
import { adminPortalService, AdminServiceError } from './admin-portal.service.ts';

export interface MerchantAuthenticatedRequest extends Request {
  merchantToken?: JwtPayload;
  merchantSession?: {
    account: Awaited<ReturnType<typeof adminPortalService.merchantLogin>>['account'];
    partner: Awaited<ReturnType<typeof adminPortalService.merchantLogin>>['partner'];
  };
}

function extractClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || '127.0.0.1';
}

function handleError(res: Response, err: unknown) {
  if (err instanceof AdminServiceError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
    });
  }
  console.error('[PartnerOnboardingController Error]', err);
  return res.status(500).json({
    success: false,
    error: 'Lỗi hệ thống nội bộ khi xử lý yêu cầu đối tác.',
  });
}

export async function requireMerchantAuth(
  req: MerchantAuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Vui lòng đăng nhập tài khoản doanh nghiệp được Admin phê duyệt.',
      });
    }

    const token = authHeader.slice(7).trim();
    const payload = verifyJwtToken(token);
    if (!payload || !payload.userId || payload.role !== 'merchant_owner') {
      return res.status(401).json({
        success: false,
        error: 'Phiên đăng nhập Merchant Portal không hợp lệ hoặc đã hết hạn.',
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

    const session = await adminPortalService.verifyMerchantAccountForRequest(
      payload.userId,
      payload.partnerId
    );
    if (!session) {
      return res.status(403).json({
        success: false,
        error: 'Tài khoản hoặc hồ sơ đối tác hiện không ở trạng thái hoạt động (ACTIVE).',
      });
    }

    req.merchantToken = payload;
    req.merchantSession = session;
    next();
  } catch (err) {
    handleError(res, err);
  }
}

export const PartnerOnboardingController = {
  async registerApplication(req: Request, res: Response) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await adminPortalService.registerPartnerApplication({
        businessName: body.businessName,
        taxCode: body.taxCode,
        industry: body.industry,
        businessAddress: body.businessAddress,
        contactName: body.contactName,
        position: body.position,
        representativeIdNumber: body.representativeIdNumber,
        email: body.email,
        phone: body.phone,
        website: body.website,
        models: body.models,
        documents: body.documents,
      });
      res.status(201).json({ success: true, data });
    } catch (err) {
      handleError(res, err);
    }
  },

  async getApplicationStatus(req: Request, res: Response) {
    try {
      const code = typeof req.query.code === 'string' ? req.query.code : '';
      const email = typeof req.query.email === 'string' ? req.query.email : '';
      const data = await adminPortalService.getPartnerApplicationStatus(code, email);
      res.json({ success: true, data });
    } catch (err) {
      handleError(res, err);
    }
  },

  async merchantLogin(req: Request, res: Response) {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await adminPortalService.merchantLogin(
        { email: body.email, password: body.password },
        {
          ipAddress: extractClientIp(req),
          userAgent: req.headers['user-agent'],
        }
      );
      res.json({ success: true, data });
    } catch (err) {
      handleError(res, err);
    }
  },

  async getMerchantMe(req: MerchantAuthenticatedRequest, res: Response) {
    res.json({
      success: true,
      data: req.merchantSession,
    });
  },

  async merchantLogout(req: MerchantAuthenticatedRequest, res: Response) {
    try {
      const data = await adminPortalService.merchantLogout(req.merchantToken!);
      res.json({ success: true, data });
    } catch (err) {
      handleError(res, err);
    }
  },
};
