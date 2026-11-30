/**
 * Stateful Identity Graph Analysis Engine for Fraud Detection
 * Discovers complex collusion patterns, device farm clustering, shared payout destinations,
 * and circular multi-hop referral rings.
 */

export interface GraphEvaluationResult {
  isCollusionDetected: boolean;
  scoreDelta: number;
  anomalies: string[];
  associatedAccountsCount: number;
}

export class IdentityGraphEngine {
  // Device Fingerprint -> Set of User IDs
  private deviceToUsers = new Map<string, Set<string>>();

  // Bank Account Number -> Set of User IDs
  private bankToUsers = new Map<string, Set<string>>();

  // Referral Graph: Child UserId -> Parent ReferrerId
  private referralAdjacency = new Map<string, string>();

  evaluateAndIngest(params: {
    userId: string;
    referrerId?: string;
    deviceFingerprint?: string;
    bankAccountNumber?: string;
  }): GraphEvaluationResult {
    const anomalies: string[] = [];
    let scoreDelta = 0;
    let maxAssociatedAccounts = 1;

    // 1. Device Farm / Sybil Cluster Analysis
    if (params.deviceFingerprint) {
      let usersOnDevice = this.deviceToUsers.get(params.deviceFingerprint);
      if (!usersOnDevice) {
        usersOnDevice = new Set<string>();
        this.deviceToUsers.set(params.deviceFingerprint, usersOnDevice);
      }
      usersOnDevice.add(params.userId);
      maxAssociatedAccounts = Math.max(maxAssociatedAccounts, usersOnDevice.size);

      if (usersOnDevice.size >= 4) {
        scoreDelta += 65;
        anomalies.push(
          `Cụm thiết bị bất thường (Sybil/Device Farm): Có ${usersOnDevice.size} tài khoản khác nhau dùng chung 1 phần cứng thiết bị.`
        );
      } else if (usersOnDevice.size >= 2) {
        scoreDelta += 20;
        anomalies.push(`Cảnh báo: Thiết bị đang dùng chung bởi ${usersOnDevice.size} tài khoản.`);
      }
    }

    // 2. Shared Payout Destination Detection
    if (params.bankAccountNumber) {
      let usersOnBank = this.bankToUsers.get(params.bankAccountNumber);
      if (!usersOnBank) {
        usersOnBank = new Set<string>();
        this.bankToUsers.set(params.bankAccountNumber, usersOnBank);
      }
      usersOnBank.add(params.userId);
      maxAssociatedAccounts = Math.max(maxAssociatedAccounts, usersOnBank.size);

      if (usersOnBank.size >= 3) {
        scoreDelta += 75;
        anomalies.push(
          `Trục lợi tài khoản ngân hàng (Shared Bank Destination): ${usersOnBank.size} tài khoản Luvio khác nhau đăng ký rút tiền về cùng 1 số tài khoản ngân hàng.`
        );
      } else if (usersOnBank.size >= 2) {
        scoreDelta += 25;
        anomalies.push(`Lưu ý: Tài khoản ngân hàng này đã liên kết với 2 người dùng.`);
      }
    }

    // 3. Multi-hop Circular Referral Ring Detection (A -> B -> C -> A)
    if (params.referrerId) {
      this.referralAdjacency.set(params.userId, params.referrerId);

      // Check for cycles up to 10 hops
      const visited = new Set<string>();
      let curr: string | undefined = params.referrerId;
      let hasCycle = false;

      while (curr && visited.size < 10) {
        if (curr === params.userId) {
          hasCycle = true;
          break;
        }
        if (visited.has(curr)) {
          break;
        }
        visited.add(curr);
        curr = this.referralAdjacency.get(curr);
      }

      if (hasCycle) {
        scoreDelta += 85;
        anomalies.push(`Vòng tròn giới thiệu gian lận (Circular Referral Loop): Phát hiện chu trình khép kín đa cấp.`);
      }
    }

    return {
      isCollusionDetected: scoreDelta > 0,
      scoreDelta,
      anomalies,
      associatedAccountsCount: maxAssociatedAccounts,
    };
  }

  reset() {
    this.deviceToUsers.clear();
    this.bankToUsers.clear();
    this.referralAdjacency.clear();
  }
}

export const identityGraphEngine = new IdentityGraphEngine();
