/**
 * Core interfaces and abstractions for Domain Entities & Repositories
 * Adheres to Interface Segregation Principle (ISP) & Dependency Inversion Principle (DIP)
 */

export interface IEntity {
  _id: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface IReadRepository<T extends IEntity> {
  findById(id: string): Promise<T | null>;
  findOne(predicate: Partial<T> | ((item: T) => boolean)): Promise<T | null>;
  find(predicate?: Partial<T> | ((item: T) => boolean)): Promise<T[]>;
  count(predicate?: Partial<T> | ((item: T) => boolean)): Promise<number>;
}

export interface IWriteRepository<T extends IEntity> {
  create(entity: T): Promise<T>;
  createMany(entities: T[]): Promise<T[]>;
  update(id: string, updates: Partial<T>): Promise<T | null>;
  delete(id: string): Promise<boolean>;
}

export interface IRepository<T extends IEntity> extends IReadRepository<T>, IWriteRepository<T> {}

export interface ICommissionCalculationResult {
  gmv: number; // G
  partnerCommissionRate: number; // r
  partnerGrossCommission: number; // C = G * r
  deductions: number; // D
  netCommission: number; // N = C - D
  cashbackRate: number; // c
  cashbackAmount: number; // B = G * c
  referralShareRate: number; // q
  referralCommission: number; // R = N * q
  variableExpenses: number; // V
  subsidyFunding: number; // F
  platformNetMargin: number; // P = N + F - B - R - V
  platformMarginPercentOfGmv: number;
  platformShareOfNetCommission: number;
  isNegativeMargin: boolean;
  isTightMargin: boolean;
  marginStatus: 'HEALTHY' | 'TIGHT' | 'DEFICIT_RISK';
  recommendedMaxCashback: number;
  waterfall?: Array<{
    step: string;
    label: string;
    amount: number;
    deltaType: 'start' | 'subtraction' | 'addition' | 'final';
    percentOfGmv: number;
    formula: string;
    description: string;
  }>;
  monthlyProjection?: {
    customers: number;
    ordersPerMonth: number;
    totalGmv: number;
    totalPartnerGross: number;
    totalDeductions: number;
    totalNetCommission: number;
    totalCashback: number;
    totalReferral: number;
    totalReserve: number;
    totalPlatformNet: number;
    yearlyPlatformNet: number;
    yearlyReferralEarnings: number;
  };
}

/** Strategy Pattern for Commission & Cashback Calculation (Open/Closed Principle) */
export interface ICashbackCalculationStrategy {
  calculate(params: {
    gmv: number;
    merchantCashbackRate: number;
    partnerCommissionRate: number;
    deductions?: number;
    referralShareRate?: number;
    variableExpenses?: number;
    subsidyFunding?: number;
    customerCount?: number;
    ordersPerCustomer?: number;
  }): ICommissionCalculationResult;
}
