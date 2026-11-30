export interface CashbackCalculationParams {
  gmv: number;
  partnerCommissionRate: number; // e.g. 0.08
  customerCashbackRate: number; // e.g. 0.05
  deductions?: number; // D
  referralShareRate?: number; // e.g. 0.10
  variableExpenses?: number; // e.g. 10000 VND
  subsidyFunding?: number; // F (Brand co-funding)
  maxCashbackCapVND?: number; // Max ceiling
  category?: string;
}

export interface CashbackCalculationResult {
  gmv: number;
  partnerCommissionRate: number;
  partnerGrossCommission: number; // C = G * r
  deductions: number; // D
  netCommission: number; // N = C - D
  customerCashbackRate: number;
  cashbackAmount: number; // B = G * c (capped)
  referralShareRate: number;
  referralCommission: number; // R = N * q
  variableExpenses: number; // V
  subsidyFunding: number; // F
  platformNetMargin: number; // P = N + F - B - R - V
  platformMarginPercentOfGmv: number;
  isNegativeMargin: boolean;
  isTightMargin: boolean;
  marginStatus: 'HEALTHY' | 'TIGHT' | 'DEFICIT_RISK';
  waterfall: Array<{
    step: string;
    label: string;
    amount: number;
    deltaType: 'start' | 'subtraction' | 'addition' | 'final';
    percentOfGmv: number;
    description: string;
  }>;
}

export interface ICashbackStrategy {
  strategyName: string;
  canHandle(category?: string, hasSubsidy?: boolean): boolean;
  calculate(params: CashbackCalculationParams): CashbackCalculationResult;
}
