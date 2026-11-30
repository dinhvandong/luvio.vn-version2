export interface ThreeWayReconciliationResult {
  batchId: string;
  period: string;
  reconciliationDate: string;
  partnerReport: {
    source: string;
    totalOrders: number;
    totalGmv: number;
    grossCommission: number;
    deductions: number;
    netPayableToPlatform: number;
    status: 'VERIFIED' | 'DISCREPANCY';
  };
  internalLedger: {
    recordedOrders: number;
    pendingCashback: number;
    confirmedCashback: number;
    referralCommissionAccrued: number;
    reserveAllocated: number;
    platformRetained: number;
    totalAllocated: number;
    status: 'BALANCED' | 'OUT_OF_BALANCE';
  };
  bankPayoutStatement: {
    bankGateway: string;
    totalPayoutCount: number;
    totalDisbursedToUsers: number;
    gatewayFees: number;
    idempotencyPassRate: string;
    status: 'CLEARED' | 'PENDING';
  };
  netDiscrepancy: number; // Chênh lệch thực tế (phải bằng 0)
  isAudited: boolean;
  auditPassedMessage: string;
}

export interface ISettlementService {
  getThreeWayReconciliation(): Promise<ThreeWayReconciliationResult>;
  runBatchSettlement(period: string): Promise<ThreeWayReconciliationResult>;
}
