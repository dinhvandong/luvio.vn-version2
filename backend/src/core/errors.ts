/**
 * Standardized Application & Domain Errors
 * Single Responsibility: Clean Error Contract
 */

export class AppError extends Error {
  statusCode: number;
  code: string;
  details?: any;

  constructor(message: string, statusCode: number = 500, code: string = 'INTERNAL_ERROR', details?: any) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Tài nguyên không tìm thấy') {
    super(message, 404, 'NOT_FOUND');
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: any) {
    super(message, 400, 'VALIDATION_FAILED', details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Yêu cầu xác thực tài khoản hợp lệ') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Bạn không có quyền thực hiện thao tác này') {
    super(message, 403, 'FORBIDDEN');
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409, 'CONFLICT');
  }
}

export class LedgerImbalanceError extends AppError {
  constructor(totalDebit: number, totalCredit: number) {
    super(
      `Lỗi cân bằng sổ cái PostgreSQL: Tổng nợ (${totalDebit}) khác tổng có (${totalCredit})`,
      500,
      'LEDGER_IMBALANCE'
    );
  }
}
