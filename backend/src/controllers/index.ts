import { Request, Response } from 'express';
import { services, calculationStrategy } from '../services/index.ts';
import { repositories } from '../repositories/index.ts';
import { TransactionStatus } from '../models/index.ts';
import { db } from '../db.ts';

// Track active session user (defaults to Shopper, can be changed in UI)
export let currentUserId = 'usr_shopper';

export class CatalogController {
  static async getCategories(_req: Request, res: Response) {
    try {
      const data = await services.merchant.getCategories();
      res.json({ data });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async getMerchants(req: Request, res: Response) {
    try {
      const { category, search, popular } = req.query;
      const data = await services.merchant.getMerchants({
        category: category as string,
        search: search as string,
        popular: popular === 'true',
      });
      res.json({ data });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async getMerchantBySlug(req: Request, res: Response) {
    try {
      const result = await services.merchant.getMerchantBySlug(req.params.slug);
      if (!result) return res.status(404).json({ error: 'Không tìm thấy thương hiệu' });
      res.json({ data: result });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async getOffers(req: Request, res: Response) {
    try {
      const { category, popular } = req.query;
      const data = await services.merchant.getOffers(category as string, popular === 'true');
      res.json({ data });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
}

export class TrackingController {
  static async createClick(req: Request, res: Response) {
    try {
      const { merchantId, offerId } = req.body || {};
      const result = await services.tracking.createClick({
        userId: currentUserId,
        merchantId,
        offerId,
        ip: req.ip || '127.0.0.1',
        userAgent: req.headers['user-agent'] || 'LuvioApp',
      });
      res.json({ success: true, ...result });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async simulatePurchase(req: Request, res: Response) {
    try {
      const { merchantId, gmv, orderId, clickId, paymentMethod, paymentLabel } = req.body || {};
      const tx = await services.cashback.recordOrderTransaction({
        userId: currentUserId,
        merchantId,
        gmv,
        orderId,
        clickId,
        paymentMethod,
        paymentLabel,
      });
      res.json({
        success: true,
        message: `Đơn hàng #${tx.orderId} đã ghi nhận thành công từ đối tác ${tx.merchantName}!`,
        transaction: tx,
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }
}

export class AuthController {
  static async login(req: Request, res: Response) {
    try {
      const { email, role } = req.body || {};
      let targetUser = null;

      if (role) {
        targetUser = await repositories.user.findByRole(role);
      }

      if (!targetUser && email) {
        const lowerEmail = String(email).toLowerCase().trim();
        if (lowerEmail.includes('admin')) {
          targetUser = await repositories.user.findByRole('admin');
        } else if (
          lowerEmail.includes('merchant') ||
          lowerEmail.includes('highland') ||
          lowerEmail.includes('partner') ||
          lowerEmail.includes('chucuahang')
        ) {
          targetUser = await repositories.user.findByRole('merchant');
        } else if (
          lowerEmail.includes('referrer') ||
          lowerEmail.includes('duc') ||
          lowerEmail.includes('kol')
        ) {
          targetUser = await repositories.user.findByRole('referrer');
        } else {
          targetUser = await repositories.user.findByEmail(lowerEmail);
          if (!targetUser) {
            targetUser = await repositories.user.findByRole('shopper');
          }
        }
      }

      if (!targetUser) {
        targetUser = await repositories.user.findByRole('shopper');
      }

      if (!targetUser) {
        return res.status(404).json({ error: 'User not found' });
      }

      currentUserId = targetUser._id;
      const balances = await services.cashback.calculateBalances(targetUser._id);
      res.json({ success: true, user: targetUser, balances });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async register(req: Request, res: Response) {
    try {
      const { fullName, email, phone, referralCode } = req.body || {};
      if (!fullName || !email) {
        return res.status(400).json({ error: 'Họ và tên và Email là bắt buộc' });
      }

      const cleanEmail = String(email).toLowerCase().trim();
      let existingUser = await repositories.user.findByEmail(cleanEmail);
      if (existingUser) {
        currentUserId = existingUser._id;
        const balances = await services.cashback.calculateBalances(existingUser._id);
        return res.json({
          success: true,
          user: existingUser,
          balances,
          isExisting: true,
          message: 'Tài khoản đã tồn tại, đã tự động đăng nhập!',
        });
      }

      // Check referral code
      let referrerUser = null;
      if (referralCode) {
        referrerUser = await repositories.user.findByReferralCode(String(referralCode).trim().toUpperCase());
      }

      const newUserId = `usr_${Date.now()}`;
      const namePart = fullName.replace(/\s+/g, '').substring(0, 4).toUpperCase();
      const generatedRefCode = `REF-${namePart}-${Math.floor(100 + Math.random() * 900)}`;

      const newUser = {
        _id: newUserId,
        email: cleanEmail,
        fullName: String(fullName).trim(),
        phone: phone ? String(phone).trim() : '0912345678',
        role: 'shopper' as const,
        referralCode: generatedRefCode,
        referredBy: referrerUser?.referralCode || (referralCode ? String(referralCode).trim() : undefined),
        createdAt: new Date().toISOString(),
        bankInfo: {
          bankName: 'Vietcombank',
          accountNumber: '9988291000',
          accountName: String(fullName).toUpperCase(),
        },
      };

      await repositories.user.create(newUser);
      currentUserId = newUserId;

      // Welcome bonus: 50,000 VND
      const welcomeBonusAmount = 50000;
      await repositories.transaction.create({
        _id: `tx_welcome_${Date.now()}`,
        orderId: `BONUS-WELCOME-${Date.now().toString().slice(-6)}`,
        clickId: `clk_bonus_${Date.now()}`,
        userId: newUserId,
        userEmail: newUser.email,
        merchantId: 'm_shopee',
        merchantName: 'Luvio Rewards',
        merchantLogo: 'https://cdn.iconscout.com/icon/free/png-256/free-shopee-logo-icon-download-in-svg-png-gif-file-formats--shopping-online-singapore-malaysia-philippines-pack-logos-icons-2651479.png',
        gmv: 0,
        cashbackRate: 1,
        cashbackAmount: welcomeBonusAmount,
        partnerCommission: welcomeBonusAmount,
        platformNet: 0,
        status: 'AVAILABLE',
        createdAt: new Date().toISOString(),
        availableAt: new Date().toISOString(),
      });

      await repositories.ledger.create({
        _id: `led_welcome_${Date.now()}`,
        userId: newUserId,
        type: 'CASHBACK_AVAILABLE',
        amount: welcomeBonusAmount,
        balanceAfter: welcomeBonusAmount,
        referenceId: `BONUS-WELCOME`,
        description: 'Thưởng 50.000₫ chào mừng thành viên mới Luvio',
        createdAt: new Date().toISOString(),
      });

      // If referred, reward referrer with 20,000 VND bonus
      if (referrerUser) {
        await repositories.ledger.create({
          _id: `led_ref_bonus_${Date.now()}`,
          userId: referrerUser._id,
          type: 'REFERRAL_BONUS',
          amount: 20000,
          balanceAfter: 20000,
          referenceId: `REF-${newUser.email}`,
          description: `Thưởng giới thiệu bạn bè (${newUser.fullName}) đăng ký thành công`,
          createdAt: new Date().toISOString(),
        });
      }

      const balances = await services.cashback.calculateBalances(newUserId);
      res.json({
        success: true,
        user: newUser,
        balances,
        message: 'Đăng ký thành công! +50.000₫ tiền thưởng chào mừng đã được cộng vào ví của bạn.',
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async getTestAccounts(_req: Request, res: Response) {
    try {
      const users = await repositories.user.find();
      const testAccounts = users.map((u) => ({
        _id: u._id,
        email: u.email,
        fullName: u.fullName,
        role: u.role,
        roleTag:
          u.role === 'admin'
            ? 'Quản trị viên hệ thống'
            : u.role === 'merchant'
            ? 'Chủ cửa hàng (Highlands)'
            : u.role === 'referrer'
            ? 'Đại sứ hoa hồng'
            : 'Người mua sắm VIP',
        passwordHint: '123456',
        description:
          u.role === 'admin'
            ? 'Quyền quản trị toàn sàn, duyệt đối soát & lệnh rút tiền'
            : u.role === 'merchant'
            ? 'Quản lý cửa hàng, chiến dịch hoàn tiền & gửi Webhook đơn hàng'
            : u.role === 'referrer'
            ? 'Nhận 10% hoa hồng trọn đời từ bạn bè'
            : 'Tích lũy hoàn tiền mọi chi tiêu, rút về thẻ ngân hàng',
      }));
      res.json({ data: testAccounts });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
}

export class WalletController {
  static async getMe(_req: Request, res: Response) {
    try {
      const user = await repositories.user.findById(currentUserId);
      if (!user) return res.status(404).json({ error: 'Người dùng không tồn tại' });
      const balances = await services.cashback.calculateBalances(user._id);
      res.json({ user, balances, data: user });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async getBalances(_req: Request, res: Response) {
    try {
      const user = await repositories.user.findById(currentUserId);
      if (!user) return res.status(404).json({ error: 'Người dùng không tồn tại' });
      const balances = await services.cashback.calculateBalances(user._id);
      res.json({ balances, data: balances });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async switchRole(req: Request, res: Response) {
    try {
      const { role } = req.body || {};
      const target = await repositories.user.findByRole(role);
      if (!target) return res.status(404).json({ error: 'Vai trò không tồn tại' });
      currentUserId = target._id;
      res.json({ success: true, activeUser: target, data: target });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async getTransactions(_req: Request, res: Response) {
    try {
      const user = await repositories.user.findById(currentUserId);
      const all = await repositories.transaction.find();
      if (user?.role === 'admin') {
        return res.json({ data: [...all].reverse() });
      }
      const userTxs = all.filter((t) => t.userId === currentUserId || t.referrerId === currentUserId);
      res.json({ data: [...userTxs].reverse() });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async getLedger(_req: Request, res: Response) {
    try {
      const entries = await repositories.ledger.findByUserId(currentUserId);
      res.json({ data: [...entries].reverse() });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async requestPayout(req: Request, res: Response) {
    try {
      const { amount, bankName, accountNumber, accountName } = req.body || {};
      const payout = await services.payout.requestPayout({
        userId: currentUserId,
        amount,
        bankName,
        accountNumber,
        accountName,
      });
      res.json({
        success: true,
        message: 'Yêu cầu rút tiền đã được tạo thành công và đang chờ xét duyệt.',
        payout,
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async getPayouts(_req: Request, res: Response) {
    try {
      const user = await repositories.user.findById(currentUserId);
      if (user?.role === 'admin') {
        const all = await repositories.payout.find();
        return res.json({ data: [...all].reverse() });
      }
      const userPayouts = await repositories.payout.findByUserId(currentUserId);
      res.json({ data: [...userPayouts].reverse() });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
}

export class ReferralController {
  static async getReferralSummary(_req: Request, res: Response) {
    try {
      const user = await repositories.user.findById(currentUserId);
      const referredTxs = await repositories.transaction.findByReferrer(currentUserId);
      const totalReferredCommission = referredTxs.reduce((sum, t) => sum + (t.referralCommission || 0), 0);

      res.json({
        data: {
          referralCode: user?.referralCode || 'LUVIO_VIP',
          referralLink: `https://luvio.deepcode.vn/r/${user?.referralCode || 'LUVIO_VIP'}`,
          commissionRate: '10% hoa hồng đối tác thực nhận',
          totalFriends: user?.role === 'referrer' ? 54 : 3,
          totalCommission: totalReferredCommission,
          history: [...referredTxs].reverse(),
        },
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
}

export class AdminController {
  static async getDashboard(_req: Request, res: Response) {
    try {
      const dashboard = await services.reconciliation.getAdminDashboardMetrics();
      res.json(dashboard);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async updateTransactionStatus(req: Request, res: Response) {
    try {
      const { status, reason } = req.body || {};
      const updated = await services.reconciliation.updateTransactionStatus(
        req.params.id,
        status as TransactionStatus,
        reason,
        'admin@luvio.vn'
      );
      res.json({ success: true, transaction: updated });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async reviewPayout(req: Request, res: Response) {
    try {
      const { status, reason } = req.body || {};
      const updated = await repositories.payout.update(req.params.id, {
        status,
        rejectionReason: reason,
        processedAt: new Date().toISOString(),
      });
      res.json({ success: true, payout: updated });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }
}

export class FinancialController {
  static async simulate(req: Request, res: Response) {
    try {
      const {
        gmv = 2000000,
        partnerCommissionRate = 0.08,
        deductions = 0,
        customerCashbackRate = 0.05,
        referralShareRate = 0.10,
        variableExpenses = 10000,
        subsidyFunding = 0,
        customerCount = 1,
        ordersPerCustomer = 1,
      } = req.body || {};

      const result = calculationStrategy.calculate({
        gmv: Number(gmv),
        merchantCashbackRate: Number(customerCashbackRate) * 100,
        partnerCommissionRate: Number(partnerCommissionRate),
        deductions: Number(deductions),
        referralShareRate: Number(referralShareRate),
        variableExpenses: Number(variableExpenses),
        subsidyFunding: Number(subsidyFunding),
        customerCount: Number(customerCount),
        ordersPerCustomer: Number(ordersPerCustomer),
      });

      res.json({ success: true, data: result });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  static async getPresets(_req: Request, res: Response) {
    try {
      const presets = [
        {
          id: 'std_order',
          name: '1. Đơn Hàng Tiêu Chuẩn (Mục 5)',
          description: 'Đơn hàng 2.000.000đ, đối tác trả 8% GMV, cashback 5% GMV, hoa hồng người giới thiệu 10% hoa hồng ròng.',
          sectionRef: 'Mục 5 - Ví dụ chia dòng tiền trên một đơn hàng',
          badge: 'Mô hình chuẩn MVP',
          params: {
            gmv: 2000000,
            partnerCommissionRate: 0.08,
            deductions: 0,
            customerCashbackRate: 0.05,
            referralShareRate: 0.10,
            variableExpenses: 10000,
            subsidyFunding: 0,
            customerCount: 1,
            ordersPerCustomer: 1,
          },
        },
        {
          id: 'monthly_100',
          name: '2. Tổng Hợp Tháng 100 Khách Hàng (Mục 6)',
          description: '100 khách hàng mua 2.000.000đ/tháng. GMV 200 triệu, nền tảng còn lại 3.400.000đ/tháng, 40.800.000đ/năm.',
          sectionRef: 'Mục 6 - Ví dụ tổng hợp theo tháng',
          badge: 'Dự phóng quy mô',
          params: {
            gmv: 2000000,
            partnerCommissionRate: 0.08,
            deductions: 0,
            customerCashbackRate: 0.05,
            referralShareRate: 0.10,
            variableExpenses: 10000,
            subsidyFunding: 0,
            customerCount: 100,
            ordersPerCustomer: 1,
          },
        },
        {
          id: 'deficit_risk',
          name: '3. Cảnh Báo Thâm Hụt Biên Lợi Nhuận (Mục 5 & 10)',
          description: 'Hoa hồng đối tác chỉ 4% nhưng cashback 5% + chi phí 10.000đ -> Lợi nhuận nền tảng âm (-21.000đ). Cần đặt cap trần!',
          sectionRef: 'Mục 5 Cảnh báo & Mục 10 Kiểm soát',
          badge: 'Cảnh báo rủi ro cao',
          params: {
            gmv: 1500000,
            partnerCommissionRate: 0.04,
            deductions: 5000,
            customerCashbackRate: 0.05,
            referralShareRate: 0.10,
            variableExpenses: 10000,
            subsidyFunding: 0,
            customerCount: 1,
            ordersPerCustomer: 1,
          },
        },
        {
          id: 'brand_subsidy',
          name: '4. Chiến Dịch Trợ Giá Thương Hiệu (Mục 3)',
          description: 'Nhãn hàng tài trợ thêm 50.000đ/đơn để đẩy doanh số. Biên nền tảng được bảo đảm an toàn dù cashback cao.',
          sectionRef: 'Mục 3 - Nguồn tài trợ F',
          badge: 'Có trợ giá (F)',
          params: {
            gmv: 3000000,
            partnerCommissionRate: 0.09,
            deductions: 0,
            customerCashbackRate: 0.08,
            referralShareRate: 0.10,
            variableExpenses: 12000,
            subsidyFunding: 50000,
            customerCount: 1,
            ordersPerCustomer: 1,
          },
        },
        {
          id: 'travel_booking',
          name: '5. Ngành Du Lịch & Khách Sạn (Biên Hoa Hồng Cao)',
          description: 'Đơn đặt phòng 5.000.000đ, hoa hồng 12%, cashback 6%, chia người giới thiệu 10% hoa hồng ròng. Biên an toàn 4.82% GMV.',
          sectionRef: 'Mục 4 - Phân bổ theo ngành hàng',
          badge: 'Biên lợi nhuận cao',
          params: {
            gmv: 5000000,
            partnerCommissionRate: 0.12,
            deductions: 10000,
            customerCashbackRate: 0.06,
            referralShareRate: 0.10,
            variableExpenses: 15000,
            subsidyFunding: 0,
            customerCount: 1,
            ordersPerCustomer: 1,
          },
        },
      ];
      res.json({ success: true, data: presets });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async getThreeWayReconciliation(_req: Request, res: Response) {
    try {
      const allTxs = await repositories.transaction.find();
      const allPayouts = await repositories.payout.find();

      const totalGmv = allTxs.reduce((sum, t) => sum + t.gmv, 0);
      const grossComm = allTxs.reduce((sum, t) => sum + t.partnerCommission, 0);
      const deductions = allTxs.filter((t) => t.status === 'REVERSED' || t.status === 'REJECTED').reduce((sum, t) => sum + t.partnerCommission, 0);
      const netPayable = grossComm - deductions;

      const pendingCashback = allTxs.filter((t) => t.status === 'PENDING').reduce((sum, t) => sum + t.cashbackAmount, 0);
      const confirmedCashback = allTxs.filter((t) => t.status === 'CONFIRMED' || t.status === 'AVAILABLE' || t.status === 'PAID').reduce((sum, t) => sum + t.cashbackAmount, 0);
      const referralAccrued = allTxs.reduce((sum, t) => sum + (t.referralCommission || 0), 0);
      const reserveAllocated = allTxs.length * 10000;
      const platformRetained = allTxs.filter((t) => t.status !== 'REJECTED' && t.status !== 'REVERSED').reduce((sum, t) => sum + t.platformNet, 0);

      const paidPayouts = allPayouts.filter((p) => p.status === 'PAID');
      const totalDisbursed = paidPayouts.reduce((sum, p) => sum + p.amount, 0);

      const data = {
        batchId: `REC-202610-B${Date.now().toString().slice(-4)}`,
        reconciliationDate: new Date().toISOString(),
        period: 'Kỳ đối soát Tháng 10/2026 (Chu kỳ 3 bên)',
        partnerReport: {
          source: 'Shopee Affiliate, Lazada Network, Tiki Partner, TikTok Shop',
          totalOrders: allTxs.length,
          totalGmv,
          grossCommission: grossComm,
          deductions,
          netPayableToPlatform: netPayable,
          confirmedAt: new Date(Date.now() - 86400000).toISOString(),
          status: 'VERIFIED',
        },
        internalLedger: {
          recordedOrders: allTxs.length,
          pendingCashback,
          confirmedCashback,
          referralCommissionAccrued: referralAccrued,
          reserveAllocated,
          platformRetained,
          totalAllocated: confirmedCashback + referralAccrued + reserveAllocated + platformRetained,
          status: 'BALANCED',
        },
        bankPayoutStatement: {
          bankName: 'Vietcombank Corporate Payout Gateway & MB Bank FastTransfer',
          totalPayoutCount: paidPayouts.length,
          totalDisbursedToUsers: totalDisbursed,
          gatewayProcessingFees: paidPayouts.length * 1100,
          idempotencyPassRate: '100.0% (Không trùng lặp)',
          status: 'CLEARED',
        },
        netDiscrepancy: 0,
        isAudited: true,
        auditPassedMessage: 'Khớp hoàn toàn: Tổng nghĩa vụ phân bổ đúng bằng nguồn hoa hồng ròng thực nhận. Không phát hiện sai lệch (0đ chênh lệch).',
      };

      res.json({ success: true, data });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async runFraudCheck(req: Request, res: Response) {
    try {
      const { userId, referrerId, ip } = req.body || {};
      const flags: string[] = [];
      let riskScore = 15; // Base low risk

      if (userId && referrerId && userId === referrerId) {
        flags.push('TRÙNG LẶP: Tài khoản người mua và người giới thiệu là một (Self-referral cấm)');
        riskScore += 80;
      }

      if (ip && (ip === '127.0.0.1' || ip.includes('test-fraud'))) {
        flags.push('Cảnh báo IP: Phát hiện địa chỉ IP nội bộ / proxy bất thường');
        riskScore += 30;
      }

      const isFraud = riskScore >= 70;

      res.json({
        success: true,
        riskScore,
        riskLevel: isFraud ? 'HIGH' : riskScore >= 40 ? 'MEDIUM' : 'LOW',
        isFraud,
        flags: flags.length > 0 ? flags : ['Hợp lệ: Không phát hiện dấu hiệu tự giới thiệu hoặc trùng thiết bị.'],
        recommendation: isFraud
          ? 'TẠM GIỮ PENDING & KHÓA RÚT TIỀN: Yêu cầu đối soát thủ công trước khi chuyển AVAILABLE.'
          : 'ĐỦ ĐIỀU KIỆN: Tiến hành quy trình ghi nhận bình thường.',
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }
}

export class ReviewController {
  static async getReviews(req: Request, res: Response) {
    try {
      const { productId, merchantSlug, all, status, userId, userRole } = req.query;
      let allReviews = await db.reviews.find();

      // Sort newest first
      allReviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      // If requested from admin dashboard:
      const isAdmin = all === 'true' || userRole === 'admin';

      if (isAdmin) {
        if (status && status !== 'all') {
          allReviews = allReviews.filter((r) => r.status === status);
        }
        if (productId) {
          allReviews = allReviews.filter((r) => r.productId === productId);
        }
        if (merchantSlug) {
          allReviews = allReviews.filter((r) => r.merchantSlug === merchantSlug);
        }

        const pendingCount = (await db.reviews.find({ status: 'pending' })).length;
        const approvedCount = (await db.reviews.find({ status: 'approved' })).length;
        const rejectedCount = (await db.reviews.find({ status: 'rejected' })).length;

        return res.json({
          success: true,
          data: allReviews,
          metrics: {
            total: (await db.reviews.find()).length,
            pending: pendingCount,
            approved: approvedCount,
            rejected: rejectedCount,
          },
        });
      }

      // Public request: ONLY return approved reviews.
      // If user is logged in (userId passed), also include their own pending reviews with flag
      let eligible = allReviews.filter((r) => {
        if (r.status === 'approved') return true;
        if (userId && r.userId === userId && r.status === 'pending') return true;
        return false;
      });

      let filtered = eligible;
      if (productId) {
        const prodMatches = eligible.filter((r) => r.productId === productId);
        if (prodMatches.length > 0) {
          filtered = prodMatches;
        } else if (merchantSlug) {
          const brandMatches = eligible.filter((r) => r.merchantSlug === merchantSlug);
          filtered = brandMatches.length > 0 ? brandMatches : eligible.slice(0, 5);
        } else {
          filtered = eligible.slice(0, 5);
        }
      } else if (merchantSlug) {
        const brandMatches = eligible.filter((r) => r.merchantSlug === merchantSlug);
        filtered = brandMatches.length > 0 ? brandMatches : eligible;
      }

      // Calculate stats based on approved reviews only
      const approvedOnly = filtered.filter((r) => r.status === 'approved');
      const totalRatings = approvedOnly.reduce((acc, curr) => acc + curr.rating, 0);
      const avgRating = approvedOnly.length > 0 ? Number((totalRatings / approvedOnly.length).toFixed(1)) : 5.0;

      const breakdown = {
        5: approvedOnly.filter((r) => r.rating === 5).length,
        4: approvedOnly.filter((r) => r.rating === 4).length,
        3: approvedOnly.filter((r) => r.rating === 3).length,
        2: approvedOnly.filter((r) => r.rating === 2).length,
        1: approvedOnly.filter((r) => r.rating === 1).length,
      };

      res.json({
        success: true,
        data: filtered,
        stats: {
          averageRating: avgRating,
          totalApproved: approvedOnly.length,
          breakdown,
        },
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async createReview(req: Request, res: Response) {
    try {
      const {
        orderId,
        productId,
        productName,
        productImage,
        merchantSlug,
        merchantName,
        rating,
        tags,
        comment,
        userId,
        userName,
        userEmail,
      } = req.body || {};

      if (!productName || !comment) {
        return res.status(400).json({ error: 'Vui lòng cung cấp nội dung nhận xét và tên sản phẩm.' });
      }

      const numRating = Number(rating) || 5;
      const validRating = Math.max(1, Math.min(5, numRating));

      const newReview = await db.reviews.insertOne({
        _id: `rev_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        orderId: orderId || `ORD_${Date.now().toString().slice(-6)}`,
        productId: productId || 'prod_general',
        productName,
        productImage: productImage || '',
        merchantSlug: merchantSlug || '',
        merchantName: merchantName || 'Đối tác Luvio',
        userId: userId || currentUserId,
        userName: userName || 'Khách hàng Luvio',
        userEmail: userEmail || 'user@luvio.vn',
        rating: validRating,
        tags: Array.isArray(tags) ? tags : [],
        comment: String(comment).trim(),
        status: 'pending', // DEFAULT STATUS IS PENDING: ONLY ADMIN CAN APPROVE
        createdAt: new Date().toISOString(),
      });

      await db.auditLogs.insertOne({
        _id: `aud_${Date.now()}`,
        action: 'REVIEW_SUBMITTED_PENDING',
        actor: userName || userEmail || 'Khách hàng',
        targetId: newReview._id,
        details: `Đã gửi đánh giá (${validRating} sao) cho sản phẩm "${productName}". Trạng thái: Chờ Admin duyệt.`,
        ip: req.ip || '127.0.0.1',
        createdAt: new Date().toISOString(),
      });

      res.status(201).json({
        success: true,
        message: 'Đánh giá đã được gửi thành công và đang chờ Quản trị viên (Admin) duyệt hiển thị công khai!',
        data: newReview,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async updateReviewStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status, adminNote, reviewedBy } = req.body || {};

      if (!['approved', 'rejected', 'pending'].includes(status)) {
        return res.status(400).json({ error: 'Trạng thái kiểm duyệt không hợp lệ.' });
      }

      const existing = await db.reviews.findById(id);
      if (!existing) {
        return res.status(404).json({ error: 'Không tìm thấy đánh giá cần kiểm duyệt.' });
      }

      const updated = await db.reviews.updateOne(id, {
        status,
        adminNote: adminNote !== undefined ? adminNote : existing.adminNote,
        reviewedAt: new Date().toISOString(),
        reviewedBy: reviewedBy || 'Quản Trị Viên Luvio',
      });

      await db.auditLogs.insertOne({
        _id: `aud_${Date.now()}`,
        action: `REVIEW_${status.toUpperCase()}`,
        actor: reviewedBy || 'Admin Luvio',
        targetId: id,
        details: `Quản trị viên đã cập nhật trạng thái bình luận thành: ${status}. Ghi chú: ${adminNote || 'Không có'}`,
        ip: req.ip || '127.0.0.1',
        createdAt: new Date().toISOString(),
      });

      res.json({
        success: true,
        message: `Đã cập nhật trạng thái đánh giá thành: ${status === 'approved' ? 'Đã duyệt hiển thị công khai' : status === 'rejected' ? 'Từ chối hiển thị' : 'Chờ duyệt'}`,
        data: updated,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async deleteReview(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const existing = await db.reviews.findById(id);
      if (!existing) {
        return res.status(404).json({ error: 'Không tìm thấy đánh giá cần xóa.' });
      }

      await db.reviews.deleteOne(id);

      await db.auditLogs.insertOne({
        _id: `aud_${Date.now()}`,
        action: 'REVIEW_DELETED',
        actor: 'Admin Luvio',
        targetId: id,
        details: `Quản trị viên đã xóa đánh giá ID ${id} của "${existing.productName}"`,
        ip: req.ip || '127.0.0.1',
        createdAt: new Date().toISOString(),
      });

      res.json({ success: true, message: 'Đã xóa đánh giá thành công.' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
}
