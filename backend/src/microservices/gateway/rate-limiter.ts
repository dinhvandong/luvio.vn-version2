import { Request, Response, NextFunction } from 'express';

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

export class InMemoryRateLimiter {
  private records = new Map<string, RateLimitRecord>();
  private maxRequests: number;
  private windowMs: number;

  constructor(maxRequests: number = 300, windowMs: number = 60000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  middleware() {
    return (req: Request, res: Response, next: NextFunction) => {
      const forwardedFor = req.headers['x-forwarded-for'];
      const rawIp = Array.isArray(forwardedFor)
        ? forwardedFor[0]
        : typeof forwardedFor === 'string'
        ? forwardedFor.split(',')[0].trim()
        : '';
      const ip = rawIp || req.ip || '127.0.0.1';

      // Skip rate limiting for direct loopback requests (local dev & internal health checks)
      if (!rawIp && (ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1')) {
        return next();
      }

      const now = Date.now();
      if (this.records.size > 10000) {
        for (const [key, record] of this.records.entries()) {
          if (now > record.resetTime) {
            this.records.delete(key);
          }
        }
      }

      const clientRecord = this.records.get(ip);

      if (!clientRecord || now > clientRecord.resetTime) {
        this.records.set(ip, {
          count: 1,
          resetTime: now + this.windowMs,
        });
        return next();
      }

      clientRecord.count++;

      if (clientRecord.count > this.maxRequests) {
        res.setHeader('Retry-After', Math.ceil((clientRecord.resetTime - now) / 1000));
        return res.status(429).json({
          error: 'Vượt quá giới hạn yêu cầu (Rate Limit Exceeded). Vui lòng thử lại sau giây lát.',
          code: 'RATE_LIMIT_EXCEEDED',
        });
      }

      next();
    };
  }
}
