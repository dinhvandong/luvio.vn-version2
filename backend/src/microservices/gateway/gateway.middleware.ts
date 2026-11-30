import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../../core/types.ts';
import { verifyJwtToken } from '../identity/jwt.util.ts';
import { tokenRevocationService } from '../../core/token-revocation.ts';
import { SpanContext } from '../../core/tracing.ts';

export interface AuthenticatedRequest extends Request {
  user?: {
    jti?: string;
    sessionId?: string;
    userId: string;
    email: string;
    role: UserRole;
    fullName?: string;
    iat?: number;
    exp?: number;
  };
  correlationId?: string;
  traceContext?: SpanContext;
}

const getRequestHeaders = (req: AuthenticatedRequest): Record<string, string | string[] | undefined> => {
  return (req as unknown as { headers?: Record<string, string | string[] | undefined> }).headers || {};
};

export const correlationIdMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const headers = getRequestHeaders(req);
  const correlationId = (headers['x-correlation-id'] as string) || `req_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  req.correlationId = correlationId;
  res.setHeader('X-Correlation-ID', correlationId);
  next();
};

export const optionalAuthMiddleware = async (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
  const authHeader = getRequestHeaders(req).authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    const decoded = verifyJwtToken(token);
    if (decoded) {
      // Real-time Revocation Check (< 1ms)
      const isRevoked = await tokenRevocationService.isTokenRevoked(decoded.jti, decoded.userId, decoded.iat);
      if (!isRevoked) {
        req.user = decoded;
      }
    }
  }
  next();
};

export const requireAuth = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = getRequestHeaders(req).authorization;
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Yêu cầu đăng nhập để truy cập tài nguyên này' });
  }

  const token = authHeader.substring(7);
  const decoded = verifyJwtToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn' });
  }

  const isRevoked = await tokenRevocationService.isTokenRevoked(decoded.jti, decoded.userId, decoded.iat);
  if (isRevoked) {
    return res.status(401).json({ error: 'Phiên làm việc đã bị thu hồi hoặc đăng xuất trên thiết bị này.' });
  }

  req.user = decoded;
  next();
};

export const requireRoles = (allowedRoles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Yêu cầu đăng nhập để truy cập tài nguyên này' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Truy cập bị từ chối. Vai trò ${req.user.role} không có thẩm quyền. Yêu cầu: [${allowedRoles.join(', ')}]`,
      });
    }
    next();
  };
};
