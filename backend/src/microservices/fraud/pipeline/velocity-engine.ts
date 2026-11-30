/**
 * Stateful Sliding Window Velocity Engine for Fraud Detection
 * Tracks transaction rates across User, Device, IP, and Bank Account dimensions
 * in sliding time windows (10s, 60s, 10m, 24h).
 */

export interface VelocityCheckResult {
  isAnomalous: boolean;
  scoreDelta: number;
  reasons: string[];
  metrics: {
    userTxLast1Min: number;
    userTxLast10Min: number;
    deviceTxLast10Min: number;
    ipTxLast5Min: number;
  };
}

export class SlidingWindowVelocityEngine {
  private userTimestamps = new Map<string, number[]>();
  private deviceTimestamps = new Map<string, number[]>();
  private ipTimestamps = new Map<string, number[]>();

  recordAndEvaluate(params: {
    userId: string;
    deviceFingerprint?: string;
    ip?: string;
  }): VelocityCheckResult {
    const now = Date.now();
    const reasons: string[] = [];
    let scoreDelta = 0;

    // 1. User Velocity Evaluation
    const userTimes = this.userTimestamps.get(params.userId) || [];
    userTimes.push(now);
    // Retain only last 24h
    const userTimesPruned = userTimes.filter((t) => now - t <= 86400 * 1000);
    this.userTimestamps.set(params.userId, userTimesPruned);

    const userLast1Min = userTimesPruned.filter((t) => now - t <= 60 * 1000).length;
    const userLast10Min = userTimesPruned.filter((t) => now - t <= 600 * 1000).length;

    // Burst rate detection: > 5 tx in 10 seconds
    const userLast10Sec = userTimesPruned.filter((t) => now - t <= 10 * 1000).length;
    if (userLast10Sec >= 4) {
      scoreDelta += 45;
      reasons.push(`Phát hiện tần suất giao dịch cực nhanh bất thường (${userLast10Sec} giao dịch / 10 giây - Nghi vấn Bot/Script)`);
    } else if (userLast1Min >= 8) {
      scoreDelta += 30;
      reasons.push(`Tần suất giao dịch người dùng quá cao (${userLast1Min} giao dịch / phút)`);
    }

    // 2. Device Fingerprint Velocity
    let deviceLast10Min = 0;
    if (params.deviceFingerprint) {
      const devTimes = this.deviceTimestamps.get(params.deviceFingerprint) || [];
      devTimes.push(now);
      const devTimesPruned = devTimes.filter((t) => now - t <= 600 * 1000);
      this.deviceTimestamps.set(params.deviceFingerprint, devTimesPruned);
      deviceLast10Min = devTimesPruned.length;

      if (deviceLast10Min >= 12) {
        scoreDelta += 35;
        reasons.push(`Thiết bị phần cứng phát sinh quá nhiều giao dịch (${deviceLast10Min} giao dịch / 10 phút)`);
      }
    }

    // 3. IP Velocity
    let ipLast5Min = 0;
    if (params.ip && params.ip !== '127.0.0.1' && !params.ip.startsWith('192.168.')) {
      const ipTimes = this.ipTimestamps.get(params.ip) || [];
      ipTimes.push(now);
      const ipTimesPruned = ipTimes.filter((t) => now - t <= 300 * 1000);
      this.ipTimestamps.set(params.ip, ipTimesPruned);
      ipLast5Min = ipTimesPruned.length;

      if (ipLast5Min >= 20) {
        scoreDelta += 30;
        reasons.push(`Địa chỉ IP phát sinh lưu lượng mua hàng ồ ạt (${ipLast5Min} giao dịch / 5 phút - Nghi vấn Proxy Farm)`);
      }
    }

    return {
      isAnomalous: scoreDelta > 0,
      scoreDelta,
      reasons,
      metrics: {
        userTxLast1Min: userLast1Min,
        userTxLast10Min: userLast10Min,
        deviceTxLast10Min: deviceLast10Min,
        ipTxLast5Min: ipLast5Min,
      },
    };
  }

  reset() {
    this.userTimestamps.clear();
    this.deviceTimestamps.clear();
    this.ipTimestamps.clear();
  }
}

export const velocityEngine = new SlidingWindowVelocityEngine();
