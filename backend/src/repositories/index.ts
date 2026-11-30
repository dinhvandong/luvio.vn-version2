import { BaseMongoRepository } from './base.repository.ts';
import {
  MerchantEntity,
  CategoryEntity,
  OfferEntity,
  UserEntity,
  ClickEventEntity,
  TransactionEntity,
  LedgerEntryEntity,
  PayoutRequestEntity,
  AuditLogEntity,
} from '../models/index.ts';

export class MerchantRepository extends BaseMongoRepository<MerchantEntity> {
  constructor() {
    super('merchants');
  }

  async findPopular(): Promise<MerchantEntity[]> {
    return this.find((m) => m.popular);
  }

  async findByCategory(category: string): Promise<MerchantEntity[]> {
    return this.find((m) => m.category.toLowerCase() === category.toLowerCase());
  }

  async findBySlug(slug: string): Promise<MerchantEntity | null> {
    return this.findOne({ slug });
  }
}

export class CategoryRepository extends BaseMongoRepository<CategoryEntity> {
  constructor() {
    super('categories');
  }
}

export class OfferRepository extends BaseMongoRepository<OfferEntity> {
  constructor() {
    super('offers');
  }

  async findByMerchantId(merchantId: string): Promise<OfferEntity[]> {
    return this.find({ merchantId });
  }
}

export class UserRepository extends BaseMongoRepository<UserEntity> {
  constructor() {
    super('users');
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    return this.findOne({ email });
  }

  async findByReferralCode(code: string): Promise<UserEntity | null> {
    return this.findOne({ referralCode: code });
  }

  async findByRole(role: string): Promise<UserEntity | null> {
    return this.findOne((u) => u.role === role);
  }
}

export class ClickEventRepository extends BaseMongoRepository<ClickEventEntity> {
  constructor() {
    super('click_events');
  }

  async findByClickId(clickId: string): Promise<ClickEventEntity | null> {
    return this.findOne({ clickId });
  }
}

export class TransactionRepository extends BaseMongoRepository<TransactionEntity> {
  constructor() {
    super('transactions');
  }

  async findByUserId(userId: string): Promise<TransactionEntity[]> {
    return this.find((t) => t.userId === userId || t.referrerId === userId);
  }

  async findByOrderId(orderId: string): Promise<TransactionEntity | null> {
    return this.findOne({ orderId });
  }

  async findByReferrer(referrerId: string): Promise<TransactionEntity[]> {
    return this.find({ referrerId });
  }
}

export class LedgerRepository extends BaseMongoRepository<LedgerEntryEntity> {
  constructor() {
    super('ledger_entries');
  }

  async findByUserId(userId: string): Promise<LedgerEntryEntity[]> {
    return this.find({ userId });
  }
}

export class PayoutRepository extends BaseMongoRepository<PayoutRequestEntity> {
  constructor() {
    super('payout_requests');
  }

  async findByUserId(userId: string): Promise<PayoutRequestEntity[]> {
    return this.find({ userId });
  }

  async findPending(): Promise<PayoutRequestEntity[]> {
    return this.find({ status: 'PENDING' });
  }
}

export class AuditLogRepository extends BaseMongoRepository<AuditLogEntity> {
  constructor() {
    super('audit_logs');
  }
}

// Instantiate singleton repositories (Dependency Inversion Container)
export const repositories = {
  merchant: new MerchantRepository(),
  category: new CategoryRepository(),
  offer: new OfferRepository(),
  user: new UserRepository(),
  clickEvent: new ClickEventRepository(),
  transaction: new TransactionRepository(),
  ledger: new LedgerRepository(),
  payout: new PayoutRepository(),
  auditLog: new AuditLogRepository(),
};
