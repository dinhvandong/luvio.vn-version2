import { MongoCollection } from '../../database/mongodb.ts';
import { FraudEvaluationParams, FraudEvaluationResult, IFraudRule, IFraudService } from './fraud.interfaces.ts';
import { SelfReferralRule } from './rules/self-referral.rule.ts';
import { velocityEngine } from './pipeline/velocity-engine.ts';
import { identityGraphEngine } from './pipeline/identity-graph.ts';
import { tokenRevocationService } from '../../core/token-revocation.ts';

/**
 * Enterprise Stateful Fraud Detection & Risk Scoring Service
 * Unifies:
 * 1. Pluggable Rule-based engine (Self-referral, suspicious GMV)
 * 2. Real-time Stateful Sliding Window Velocity Engine (Spam burst, multi-account device activity)
 * 3. Identity Graph Analysis (Device farms, shared bank accounts, circular referral rings)
 * 4. Automated Autonomous Incident Response (Emergency Token Revocation & Session Blacklisting)
 */

export class FraudService implements IFraudService {
  private rules: IFraudRule[] = [];
  private logs: MongoCollection<any>;

  constructor() {
    this.logs = new MongoCollection<any>('fraud_evaluations');
    // Register base rules adhering to Open/Closed Principle
    this.rules.push(new SelfReferralRule());
  }

  registerRule(rule: IFraudRule): void {
    this.rules.push(rule);
  }

  async evaluateTransaction(params: FraudEvaluationParams): Promise<FraudEvaluationResult> {
    let riskScore = 5; // Clean baseline
    const triggeredRules: string[] = [];

    // 1. Static Pluggable Rules Check
    for (const rule of this.rules) {
      const result = await rule.evaluate(params);
      if (result.isTriggered) {
        riskScore += result.scoreDelta;
        triggeredRules.push(`[Rule] ${result.ruleName}: ${result.reason}`);
      }
    }

    // 2. Real-time Stateful Sliding Window Velocity Evaluation
    const velocityResult = velocityEngine.recordAndEvaluate({
      userId: params.userId,
      deviceFingerprint: params.deviceFingerprint,
      ip: params.ip,
    });

    if (velocityResult.isAnomalous) {
      riskScore += velocityResult.scoreDelta;
      triggeredRules.push(...velocityResult.reasons.map((r) => `[Velocity] ${r}`));
    }

    // 3. Stateful Identity Graph Cluster & Collusion Analysis
    const graphResult = identityGraphEngine.evaluateAndIngest({
      userId: params.userId,
      referrerId: params.referrerId,
      deviceFingerprint: params.deviceFingerprint,
      bankAccountNumber: params.bankAccountNumber,
    });

    if (graphResult.isCollusionDetected) {
      riskScore += graphResult.scoreDelta;
      triggeredRules.push(...graphResult.anomalies.map((a) => `[Graph] ${a}`));
    }

    // Clamp score within 0 - 100
    riskScore = Math.min(100, Math.max(0, riskScore));
    const isFraud = riskScore >= 70;
    const riskLevel = riskScore >= 70 ? 'HIGH' : riskScore >= 40 ? 'MEDIUM' : 'LOW';

    // 4. Automated Autonomous Defense: Emergency Account & Session Lock
    if (isFraud) {
      try {
        await tokenRevocationService.revokeAllUserTokens(params.userId);
        triggeredRules.push(`[Autonomous Defense] Toàn bộ phiên đăng nhập của người dùng #${params.userId} đã bị vô hiệu hóa tức thì.`);
      } catch (e: any) {
        console.error('[Fraud Autonomous Defense Error]', e);
      }
    }

    const recommendation = isFraud
      ? 'NGĂN CHẶN GIAN LẬN: Khóa phiên làm việc ngay lập tức, tạm giữ PENDING và phong tỏa quyền rút tiền.'
      : riskScore >= 40
      ? 'CẢNH BÁO GIÁM SÁT: Đưa vào danh sách theo dõi gia tăng (Watchlist), đối soát nâng cao.'
      : 'HỢP LỆ: Giao dịch an toàn, người dùng có độ tin cậy cao.';

    const evaluation: FraudEvaluationResult = {
      riskScore,
      riskLevel,
      isFraud,
      triggeredRules: triggeredRules.length > 0 ? triggeredRules : ['Không phát hiện bất thường'],
      recommendation,
      evaluatedAt: new Date().toISOString(),
    };

    await this.logs.insertOne({
      _id: `frd_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId: params.userId,
      orderId: params.orderId,
      ...evaluation,
    });

    return evaluation;
  }

  async getFlaggedLogs(): Promise<any[]> {
    return this.logs.find();
  }
}

export const fraudService = new FraudService();
