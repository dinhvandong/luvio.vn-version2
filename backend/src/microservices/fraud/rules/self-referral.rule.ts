import { FraudEvaluationParams, FraudRuleResult, IFraudRule } from '../fraud.interfaces.ts';

export class SelfReferralRule implements IFraudRule {
  name = 'SelfReferralRule';

  async evaluate(params: FraudEvaluationParams): Promise<FraudRuleResult> {
    if (params.userId && params.referrerId && params.userId === params.referrerId) {
      return {
        ruleName: this.name,
        isTriggered: true,
        scoreDelta: 85,
        reason: 'Tài khoản người mua và người giới thiệu trùng khớp (Tự giới thiệu bị nghiêm cấm)',
      };
    }

    if (params.ip && (params.ip.includes('proxy-fraud') || params.ip.includes('tor-exit') || params.ip.includes('botnet'))) {
      return {
        ruleName: this.name,
        isTriggered: true,
        scoreDelta: 40,
        reason: 'Phát hiện địa chỉ IP proxy nặc danh hoặc botnet nghi vấn',
      };
    }

    return {
      ruleName: this.name,
      isTriggered: false,
      scoreDelta: 0,
    };
  }
}
