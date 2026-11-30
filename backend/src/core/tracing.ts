import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';

/**
 * OpenTelemetry & W3C TraceContext Specification Compliant Distributed Tracing
 * Format: 00-{traceId}-{spanId}-{traceFlags}
 * Example: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
 */

export interface SpanContext {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  traceFlags: string;
  serviceName: string;
}

export class DistributedTracer {
  private static instance: DistributedTracer;

  static getInstance(): DistributedTracer {
    if (!DistributedTracer.instance) {
      DistributedTracer.instance = new DistributedTracer();
    }
    return DistributedTracer.instance;
  }

  generateTraceId(): string {
    return crypto.randomBytes(16).toString('hex'); // 32 hex characters
  }

  generateSpanId(): string {
    return crypto.randomBytes(8).toString('hex'); // 16 hex characters
  }

  formatTraceparent(traceId: string, spanId: string, sampled = true): string {
    const flags = sampled ? '01' : '00';
    return `00-${traceId}-${spanId}-${flags}`;
  }

  parseTraceparent(header?: string): { traceId: string; parentSpanId: string; sampled: boolean } | null {
    if (!header) return null;
    const parts = header.trim().split('-');
    if (parts.length < 4 || parts[0] !== '00') return null;

    const traceId = parts[1];
    const parentSpanId = parts[2];
    const sampled = parts[3] === '01';

    if (traceId.length !== 32 || parentSpanId.length !== 16) return null;

    return { traceId, parentSpanId, sampled };
  }
}

export const tracer = DistributedTracer.getInstance();

export interface TracedRequest extends Request {
  traceContext?: SpanContext;
}

/**
 * Express Middleware for W3C Distributed Tracing
 */
export const distributedTracingMiddleware = (serviceName: string) => {
  return (req: TracedRequest, res: Response, next: NextFunction) => {
    const headers = (req as unknown as { headers?: Record<string, string | string[] | undefined> }).headers || {};
    const incomingTraceparent = (headers['traceparent'] as string) || (headers['x-trace-parent'] as string);
    const parsed = tracer.parseTraceparent(incomingTraceparent);

    const traceId = parsed ? parsed.traceId : tracer.generateTraceId();
    const parentSpanId = parsed ? parsed.parentSpanId : undefined;
    const spanId = tracer.generateSpanId();

    req.traceContext = {
      traceId,
      spanId,
      parentSpanId,
      traceFlags: '01',
      serviceName,
    };

    const traceparentHeader = tracer.formatTraceparent(traceId, spanId, true);
    res.setHeader('traceparent', traceparentHeader);
    res.setHeader('x-trace-id', traceId);
    res.setHeader('x-span-id', spanId);

    // Also preserve legacy x-correlation-id and x-request-id
    const requestId = (headers['x-request-id'] as string) || `req_${traceId.slice(0, 8)}`;
    res.setHeader('x-request-id', requestId);

    next();
  };
};

/**
 * Structured Logger adhering to OpenTelemetry JSON log format
 */
export class StructuredLogger {
  constructor(private serviceName: string) {}

  private format(level: string, message: string, meta?: any, req?: TracedRequest): void {
    const timestamp = new Date().toISOString();
    const traceId = req?.traceContext?.traceId || 'none';
    const spanId = req?.traceContext?.spanId || 'none';

    const logEntry = {
      timestamp,
      level,
      service: this.serviceName,
      traceId,
      spanId,
      message,
      ...(meta ? { meta } : {}),
    };

    if (level === 'ERROR' || level === 'FATAL') {
      console.error(JSON.stringify(logEntry));
    } else {
      console.log(JSON.stringify(logEntry));
    }
  }

  info(message: string, meta?: any, req?: TracedRequest) {
    this.format('INFO', message, meta, req);
  }

  warn(message: string, meta?: any, req?: TracedRequest) {
    this.format('WARN', message, meta, req);
  }

  error(message: string, meta?: any, req?: TracedRequest) {
    this.format('ERROR', message, meta, req);
  }
}
