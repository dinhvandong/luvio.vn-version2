import { FraudRiskLevel } from '../../core/types.ts';

export interface FraudEvaluationParams {
  userId: string;
  referrerId?: string;
  orderId?: string;
  gmv?: number;
  ip?: string;
  userAgent?: string;
  deviceFingerprint?: string;
  bankAccountNumber?: string;
}

export interface FraudRuleResult {
  ruleName: string;
  isTriggered: boolean;
  scoreDelta: number;
  reason?: string;
}

export interface IFraudRule {
  name: string;
  evaluate(params: FraudEvaluationParams): Promise<FraudRuleResult>;
}

export interface FraudEvaluationResult {
  riskScore: number; // 0 - 100
  riskLevel: FraudRiskLevel;
  isFraud: boolean;
  triggeredRules: string[];
  recommendation: string;
  evaluatedAt: string;
}

export interface IFraudService {
  evaluateTransaction(params: FraudEvaluationParams): Promise<FraudEvaluationResult>;
  getFlaggedLogs(): Promise<any[]>;
}
