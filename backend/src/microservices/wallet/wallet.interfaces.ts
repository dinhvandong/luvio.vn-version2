export interface WalletBalances {
  userId: string;
  availableCashback: number; // Tiền khả dụng rút về ngân hàng
  pendingCashback: number; // Tiền chờ xác nhận từ đơn hàng
  confirmedCashback: number; // Tiền đã xác nhận đang chờ đối soát
  totalEarnings: number; // Tổng tiền tích lũy trọn đời
  referralPending: number; // Hoa hồng giới thiệu chờ đối soát
  referralAvailable: number; // Hoa hồng giới thiệu khả dụng
  referralCount: number; // Số bạn bè đã giới thiệu
  isFrozen: boolean;
  frozenReason?: string;
}

export interface IWalletService {
  getBalances(userId: string): Promise<WalletBalances>;
  freezeWallet(userId: string, reason: string): Promise<void>;
  unfreezeWallet(userId: string): Promise<void>;
}
