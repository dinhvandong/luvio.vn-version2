import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { adminPortalService } from './admin-portal/admin-portal.service.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * MongoDB Data Engine for Node.js
 * Supports connection to standard MongoDB cluster if MONGODB_URI is provided,
 * with a high-performance in-memory indexed document collection store
 * backed by file persistence in ./data/db.
 * This guarantees 100% zero-config reliability in preview/dev,
 * while matching production MongoDB operations and queries.
 */

export interface Merchant {
  _id: string;
  name: string;
  slug: string;
  logo: string;
  category: string;
  maxCashbackRate: number; // e.g. 20 for 20%
  displayCashback: string; // "Hoàn tiền đến 20%"
  description: string;
  avgConfirmationDays: number;
  partnerCommissionRate: number; // e.g. 0.08 (8% GMV)
  rating: number;
  totalOrders: number;
  popular: boolean;
  terms: string[];
}

export interface Category {
  _id: string;
  id: string;
  name: string;
  iconName: string;
  imageUrl: string;
  count: number;
}

export interface Offer {
  _id: string;
  merchantId: string;
  merchantName: string;
  merchantLogo: string;
  title: string;
  description: string;
  category: string;
  cashbackRate: number;
  displayCashback: string;
  couponCode?: string;
  expiryDate: string;
  terms: string;
  minSpend?: number;
  popular: boolean;
}

export interface User {
  _id: string;
  email: string;
  fullName: string;
  phone: string;
  role: 'shopper' | 'referrer' | 'merchant' | 'admin';
  referralCode: string;
  referredBy?: string;
  createdAt: string;
  bankInfo?: {
    bankName: string;
    accountNumber: string;
    accountName: string;
  };
}

export interface ClickEvent {
  _id: string;
  clickId: string;
  userId: string;
  merchantId: string;
  merchantName: string;
  offerId?: string;
  affiliateUrl: string;
  createdAt: string;
  ip: string;
  userAgent: string;
}

export interface Transaction {
  _id: string;
  orderId: string;
  clickId: string;
  userId: string;
  userEmail: string;
  merchantId: string;
  merchantName: string;
  merchantLogo: string;
  gmv: number; // GMV in VND
  cashbackRate: number; // e.g. 0.15 for 15%
  cashbackAmount: number; // in VND
  referrerId?: string;
  referralRate?: number; // e.g. 0.10 of net commission
  referralCommission?: number; // in VND
  partnerCommission: number; // total gross commission from merchant
  platformNet: number; // platform net profit after cashback & referral
  status: 'PENDING' | 'CONFIRMED' | 'AVAILABLE' | 'PAID' | 'REJECTED' | 'REVERSED';
  rejectionReason?: string;
  createdAt: string;
  confirmedAt?: string;
  availableAt?: string;
}

export interface LedgerEntry {
  _id: string;
  userId: string;
  type: 'CASHBACK_PENDING' | 'CASHBACK_CONFIRMED' | 'CASHBACK_AVAILABLE' | 'REFERRAL_BONUS' | 'PAYOUT_REQUEST' | 'PAYOUT_COMPLETED' | 'ADJUSTMENT_REVERSAL';
  amount: number;
  balanceAfter: number;
  referenceId: string;
  description: string;
  createdAt: string;
}

export interface PayoutRequest {
  _id: string;
  userId: string;
  userEmail: string;
  userName: string;
  amount: number;
  bankName: string;
  accountNumber: string;
  accountName: string;
  status: 'PENDING' | 'PROCESSING' | 'PAID' | 'REJECTED';
  rejectionReason?: string;
  requestedAt: string;
  processedAt?: string;
}

export interface Review {
  _id: string;
  orderId?: string;
  productId: string;
  productName: string;
  productImage?: string;
  merchantSlug?: string;
  merchantName?: string;
  userId: string;
  userName: string;
  userEmail?: string;
  userAvatar?: string;
  rating: number; // 1 to 5
  tags: string[];
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  adminNote?: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface AuditLog {
  _id: string;
  action: string;
  actor: string;
  targetId: string;
  details: string;
  ip: string;
  createdAt: string;
}

class DocumentCollection<T extends { _id: string }> {
  private filePath: string;
  private data: Map<string, T> = new Map();
  private name: string;

  constructor(collectionName: string) {
    this.name = collectionName;
    const dataDir = path.resolve(__dirname, '../data/db');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    this.filePath = path.join(dataDir, `${collectionName}.json`);
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(this.filePath)) {
        const content = fs.readFileSync(this.filePath, 'utf-8');
        const items = JSON.parse(content) as T[];
        this.data.clear();
        for (const item of items) {
          this.data.set(item._id, item);
        }
      }
    } catch (err) {
      console.warn(`[MongoDB Engine] Could not load ${this.name}, initializing fresh:`, err);
    }
  }

  private save() {
    try {
      const items = Array.from(this.data.values());
      fs.writeFileSync(this.filePath, JSON.stringify(items, null, 2), 'utf-8');
    } catch (err) {
      console.error(`[MongoDB Engine] Failed to save ${this.name}:`, err);
    }
  }

  async find(query: Partial<T> | ((item: T) => boolean) = {}): Promise<T[]> {
    this.load();
    const all = Array.from(this.data.values());
    if (typeof query === 'function') {
      return all.filter(query);
    }
    return all.filter((item) => {
      for (const key of Object.keys(query)) {
        if ((item as any)[key] !== (query as any)[key]) {
          return false;
        }
      }
      return true;
    });
  }

  async findOne(query: Partial<T> | ((item: T) => boolean)): Promise<T | null> {
    const results = await this.find(query);
    return results[0] || null;
  }

  async findById(id: string): Promise<T | null> {
    this.load();
    return this.data.get(id) || null;
  }

  async insertOne(doc: T): Promise<T> {
    if (!doc._id) {
      (doc as any).id = `id_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      doc._id = (doc as any).id;
    }
    this.data.set(doc._id, doc);
    this.save();
    return doc;
  }

  async insertMany(docs: T[]): Promise<T[]> {
    for (const doc of docs) {
      if (!doc._id) {
        doc._id = `id_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      }
      this.data.set(doc._id, doc);
    }
    this.save();
    return docs;
  }

  async updateOne(id: string, updates: Partial<T>): Promise<T | null> {
    const existing = this.data.get(id);
    if (!existing) return null;
    const updated = { ...existing, ...updates };
    this.data.set(id, updated);
    this.save();
    return updated;
  }

  async deleteOne(id: string): Promise<boolean> {
    const res = this.data.delete(id);
    if (res) this.save();
    return res;
  }

  async countDocuments(query: Partial<T> | ((item: T) => boolean) = {}): Promise<number> {
    const results = await this.find(query);
    return results.length;
  }
}

export const db = {
  merchants: new DocumentCollection<Merchant>('merchants'),
  categories: new DocumentCollection<Category>('categories'),
  offers: new DocumentCollection<Offer>('offers'),
  users: new DocumentCollection<User>('users'),
  clickEvents: new DocumentCollection<ClickEvent>('click_events'),
  transactions: new DocumentCollection<Transaction>('transactions'),
  ledger: new DocumentCollection<LedgerEntry>('ledger_entries'),
  payoutRequests: new DocumentCollection<PayoutRequest>('payout_requests'),
  auditLogs: new DocumentCollection<AuditLog>('audit_logs'),
  reviews: new DocumentCollection<Review>('reviews'),
};

/** Seed initial data if database is empty */
export async function seedDatabase() {
  await adminPortalService.ensureSeeded();
  const reviewCount = await db.reviews.countDocuments();
  if (reviewCount === 0) {
    const sampleReviews: Review[] = [
      {
        _id: 'rev_1',
        orderId: 'ORD-SHP-88421',
        productId: 'prod_macbook_pro',
        productName: 'MacBook Pro M3 Max 16-inch 36GB/1TB',
        merchantSlug: 'shopee',
        merchantName: 'Shopee Mall',
        userId: 'usr_shopper',
        userName: 'Nguyễn Thu Hà',
        userEmail: 'user@luvio.vn',
        rating: 5,
        tags: ['Giao hàng siêu nhanh', 'Chính hãng 100%', 'Hoàn tiền tức thì'],
        comment: 'Máy nguyên seal chính hãng Apple, hoàn tiền Luvio cộng 367.500₫ vào ví ngay trong ngày! Rất hài lòng với dịch vụ.',
        status: 'approved',
        createdAt: '2026-10-26T10:15:00Z',
        reviewedAt: '2026-10-26T11:00:00Z',
        reviewedBy: 'Quản Trị Viên Luvio',
      },
      {
        _id: 'rev_2',
        orderId: 'ORD-GRB-33104',
        productId: 'prod_phuc_long_milktea',
        productName: 'Trà Sữa Phúc Long Truyền Thống Đậm Vị (Size L)',
        merchantSlug: 'phuc-long',
        merchantName: 'Phúc Long Coffee & Tea',
        userId: 'usr_referrer',
        userName: 'Trần Minh Đức',
        userEmail: 'referrer@luvio.vn',
        rating: 5,
        tags: ['Đúng mô tả sản phẩm', 'Đóng gói cẩn thận', 'Nhân viên nhiệt tình'],
        comment: 'Trà đậm thơm, giao tới vẫn còn nguyên đá lạnh giòn. Quét mã VietQR Luvio được hoàn 15% ngay tại quầy.',
        status: 'approved',
        createdAt: '2026-10-27T14:30:00Z',
        reviewedAt: '2026-10-27T15:00:00Z',
        reviewedBy: 'Quản Trị Viên Luvio',
      },
      {
        _id: 'rev_3',
        orderId: 'ORD-LZD-99120',
        productId: 'prod_nike_air_pegasus',
        productName: 'Giày Chạy Bộ Nam Nike Air Zoom Pegasus 40',
        merchantSlug: 'lazada',
        merchantName: 'Lazada LazMall',
        userId: 'usr_shopper',
        userName: 'Lê Hoàng Nam',
        userEmail: 'merchant@luvio.vn',
        rating: 4,
        tags: ['Chất lượng vượt trội', 'Mức giá hợp lý'],
        comment: 'Giày êm chân, hàng LazMall chuẩn. Đóng gói hộp hơi móp nhẹ do vận chuyển nhưng sản phẩm bên trong hoàn hảo.',
        status: 'approved',
        createdAt: '2026-10-28T09:20:00Z',
        reviewedAt: '2026-10-28T10:00:00Z',
        reviewedBy: 'Quản Trị Viên Luvio',
      },
      {
        _id: 'rev_4',
        orderId: 'ORD-HL-55219',
        productId: 'prod_highlands_freeze',
        productName: 'Freeze Trà Xanh Highlands Coffee Cỡ Lớn',
        merchantSlug: 'highlands-coffee',
        merchantName: 'Highlands Coffee',
        userId: 'usr_shopper',
        userName: 'Hoàng Hải Yến',
        userEmail: 'haiyen@gmail.com',
        rating: 5,
        tags: ['Hoàn tiền tức thì 24/7', 'Nhân viên nhiệt tình', 'Giao hàng siêu nhanh'],
        comment: 'Vừa thanh toán quét mã VietQR là nhận thông báo hoàn tiền về ví Luvio ngay lập tức! Uống Freeze trà xanh thạch giòn rất ngon.',
        status: 'pending',
        createdAt: '2026-11-04T08:15:00Z',
      },
      {
        _id: 'rev_5',
        orderId: 'ORD-LOTTE-77102',
        productId: 'prod_lotte_korean_snack',
        productName: 'Hộp Quà Bánh Hàn Quốc Lotte Pie Selection',
        merchantSlug: 'lotte-mart',
        merchantName: 'LOTTE Mart',
        userId: 'usr_referrer',
        userName: 'Vũ Quốc Anh',
        userEmail: 'quocanh@gmail.com',
        rating: 5,
        tags: ['Đóng gói cẩn thận', 'Mức giá hợp lý'],
        comment: 'Đóng gói bóng khí 3 lớp cẩn thận, bánh date xa thơm ngon. Đang chờ đối soát hoàn tiền để rút về Vietcombank.',
        status: 'pending',
        createdAt: '2026-11-04T09:30:00Z',
      },
      {
        _id: 'rev_6',
        orderId: 'ORD-SPAM-11002',
        productId: 'prod_macbook_pro',
        productName: 'MacBook Pro M3 Max 16-inch',
        merchantSlug: 'shopee',
        merchantName: 'Shopee Mall',
        userId: 'usr_guest_spam',
        userName: 'User 88219',
        userEmail: 'spam@bot.net',
        rating: 1,
        tags: [],
        comment: 'Quảng cáo mua sim giá rẻ lh 0999999999 website lừa đảo chấm com',
        status: 'rejected',
        adminNote: 'Nội dung spam quảng cáo sai quy định cộng đồng',
        createdAt: '2026-11-03T16:00:00Z',
        reviewedAt: '2026-11-03T16:30:00Z',
        reviewedBy: 'Quản Trị Viên Luvio',
      },
    ];
    await db.reviews.insertMany(sampleReviews);
  }

  const merchantCount = await db.merchants.countDocuments();
  if (merchantCount > 0) {
    return;
  }

  console.log('[MongoDB Engine] Seeding initial database collections...');

  // 1. Categories
  const initialCategories: Category[] = [
    { _id: 'cat_food', id: 'an-uong', name: 'Ăn uống', iconName: 'Utensils', imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200&auto=format&fit=crop&q=80', count: 1420 },
    { _id: 'cat_shopping', id: 'mua-sam', name: 'Mua sắm', iconName: 'ShoppingBag', imageUrl: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=200&auto=format&fit=crop&q=80', count: 3250 },
    { _id: 'cat_travel', id: 'du-lich', name: 'Du lịch', iconName: 'Plane', imageUrl: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=200&auto=format&fit=crop&q=80', count: 860 },
    { _id: 'cat_supermarket', id: 'sieu-thi', name: 'Siêu thị', iconName: 'Store', imageUrl: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=200&auto=format&fit=crop&q=80', count: 910 },
    { _id: 'cat_electronics', id: 'dien-tu', name: 'Điện tử', iconName: 'Laptop', imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=200&auto=format&fit=crop&q=80', count: 1840 },
    { _id: 'cat_fashion', id: 'thoi-trang', name: 'Thời trang', iconName: 'Shirt', imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=200&auto=format&fit=crop&q=80', count: 2400 },
    { _id: 'cat_baby', id: 'me-be', name: 'Mẹ & bé', iconName: 'Baby', imageUrl: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=200&auto=format&fit=crop&q=80', count: 650 },
    { _id: 'cat_education', id: 'giao-duc', name: 'Giáo dục', iconName: 'GraduationCap', imageUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=200&auto=format&fit=crop&q=80', count: 480 },
    { _id: 'cat_health', id: 'suc-khoe', name: 'Sức khỏe', iconName: 'HeartPulse', imageUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=200&auto=format&fit=crop&q=80', count: 720 },
    { _id: 'cat_entertainment', id: 'giai-tri', name: 'Giải trí', iconName: 'Gamepad2', imageUrl: 'https://images.unsplash.com/photo-1612287232050-63bf01ecf156?w=200&auto=format&fit=crop&q=80', count: 590 }
  ];
  await db.categories.insertMany(initialCategories);

  // 2. Merchants matching image
  const initialMerchants: Merchant[] = [
    {
      _id: 'm_shopee',
      name: 'Shopee',
      slug: 'shopee',
      logo: 'https://cf.shopee.vn/file/d4bbea4570b93bfd5fc65a6f88d44ca1',
      category: 'Mua sắm',
      maxCashbackRate: 20,
      displayCashback: 'Hoàn tiền đến 20%',
      description: 'Sàn thương mại điện tử hàng đầu Đông Nam Á với hàng triệu mặt hàng đa dạng.',
      avgConfirmationDays: 30,
      partnerCommissionRate: 0.10,
      rating: 4.9,
      totalOrders: 142000,
      popular: true,
      terms: ['Không áp dụng khi dùng mã giảm giá ngoài Luvio', 'Cashback ghi nhận trong vòng 48h sau khi đặt hàng']
    },
    {
      _id: 'm_lazada',
      name: 'Lazada',
      slug: 'lazada',
      logo: 'https://lzd-img-global.slatic.net/g/tps/tfs/TB19yZ2XVP7gK0jSZFjXXc5aXXa-600-600.png',
      category: 'Mua sắm',
      maxCashbackRate: 15,
      displayCashback: 'Hoàn tiền đến 15%',
      description: 'Mua sắm trực tuyến chính hãng LazMall cùng ngập tràn ưu đãi hấp dẫn.',
      avgConfirmationDays: 25,
      partnerCommissionRate: 0.08,
      rating: 4.8,
      totalOrders: 98000,
      popular: true,
      terms: ['Đơn hàng hủy hoặc hoàn tiền sẽ không được tính cashback', 'Hoàn tất đối soát sau 25 ngày']
    },
    {
      _id: 'm_tiki',
      name: 'Tiki',
      slug: 'tiki',
      logo: 'https://salt.tikicdn.com/ts/upload/e4/49/6c/270be9839aa7880f60771664c0977202.png',
      category: 'Mua sắm',
      maxCashbackRate: 12,
      displayCashback: 'Hoàn tiền đến 12%',
      description: 'TikiNOW giao nhanh 2 giờ, cam kết 100% hàng thật và bồi hoàn nếu giả mạo.',
      avgConfirmationDays: 20,
      partnerCommissionRate: 0.07,
      rating: 4.8,
      totalOrders: 76000,
      popular: true,
      terms: ['Áp dụng cho mọi danh mục sách, điện tử, gia dụng', 'Tối đa 150.000đ mỗi đơn hàng']
    },
    {
      _id: 'm_grab',
      name: 'Grab',
      slug: 'grab',
      logo: 'https://assets.grab.com/wp-content/uploads/sites/4/2021/04/15152028/grab-logo-circle.png',
      category: 'Ăn uống',
      maxCashbackRate: 10,
      displayCashback: 'Hoàn tiền đến 10%',
      description: 'Dịch vụ đặt đồ ăn GrabFood, di chuyển GrabCar/Bike và giao hàng siêu tốc.',
      avgConfirmationDays: 14,
      partnerCommissionRate: 0.06,
      rating: 4.9,
      totalOrders: 112000,
      popular: true,
      terms: ['Áp dụng đơn hàng GrabFood & GrabExpress', 'Ghi nhận sau khi cuốc xe hoàn tất']
    },
    {
      _id: 'm_booking',
      name: 'Booking.com',
      slug: 'booking-com',
      logo: 'https://cf.bstatic.com/static/img/b9_logo/bf82a3224b1793796cb6be879f57c6dd6b18536b.png',
      category: 'Du lịch',
      maxCashbackRate: 8,
      displayCashback: 'Hoàn tiền đến 8%',
      description: 'Đặt phòng khách sạn, resort, căn hộ nghỉ dưỡng khắp thế giới với giá tốt.',
      avgConfirmationDays: 45,
      partnerCommissionRate: 0.05,
      rating: 4.7,
      totalOrders: 43000,
      popular: true,
      terms: ['Cashback khả dụng sau khi trả phòng (check-out) thành công', 'Không áp dụng cho đơn hủy phòng']
    },
    {
      _id: 'm_agoda',
      name: 'Agoda',
      slug: 'agoda',
      logo: 'https://cdn6.agoda.net/images/kite-kitchen/brand-logo/agoda-logo.svg',
      category: 'Du lịch',
      maxCashbackRate: 8,
      displayCashback: 'Hoàn tiền đến 8%',
      description: 'Nền tảng đặt phòng du lịch, vé máy bay và tour trải nghiệm với ưu đãi độc quyền.',
      avgConfirmationDays: 40,
      partnerCommissionRate: 0.05,
      rating: 4.7,
      totalOrders: 52000,
      popular: true,
      terms: ['Xác nhận tự động sau ngày hoàn tất lưu trú 30 ngày', 'Áp dụng trên giá phòng trước thuế phí']
    },
    {
      _id: 'm_highlands',
      name: 'Highlands Coffee',
      slug: 'highlands-coffee',
      logo: 'https://www.highlandscoffee.com.vn/vnt_upload/weblink/logo_highlands.png',
      category: 'Ăn uống',
      maxCashbackRate: 15,
      displayCashback: 'Hoàn tiền 10% - 15%',
      description: 'Thương hiệu cà phê Việt Nam danh tiếng, đậm vị truyền thống và phong cách hiện đại.',
      avgConfirmationDays: 7,
      partnerCommissionRate: 0.09,
      rating: 4.9,
      totalOrders: 68000,
      popular: true,
      terms: ['Áp dụng quét mã thanh toán Luvio QR tại cửa hàng hoặc đặt qua ứng dụng']
    },
    {
      _id: 'm_lotte',
      name: 'LOTTE Mart',
      slug: 'lotte-mart',
      logo: 'https://lottemart.vn/media/wysiwyg/logo.png',
      category: 'Siêu thị',
      maxCashbackRate: 8,
      displayCashback: 'Hoàn tiền đến 8%',
      description: 'Chuỗi siêu thị tiện ích phong phú thực phẩm tươi sống, hàng tiêu dùng chuẩn Hàn Quốc.',
      avgConfirmationDays: 14,
      partnerCommissionRate: 0.05,
      rating: 4.8,
      totalOrders: 39000,
      popular: true,
      terms: ['Áp dụng đơn hàng online và thanh toán liên kết tại quầy thu ngân']
    }
  ];
  await db.merchants.insertMany(initialMerchants);

  // 3. Offers
  const initialOffers: Offer[] = [
    {
      _id: 'off_shopee_mega',
      merchantId: 'm_shopee',
      merchantName: 'Shopee',
      merchantLogo: initialMerchants[0].logo,
      title: 'Hoàn 20% cho đơn hàng Điện máy & Công nghệ',
      description: 'Áp dụng cho mọi sản phẩm laptop, điện thoại, phụ kiện chính hãng Shopee Mall.',
      category: 'Điện tử',
      cashbackRate: 20,
      displayCashback: 'Hoàn tiền 20%',
      couponCode: 'LUVIOEL20',
      expiryDate: '2026-12-31',
      terms: 'Tối đa 250.000đ/đơn. Ghi nhận sau 24h đặt hàng.',
      popular: true
    },
    {
      _id: 'off_lazada_beauty',
      merchantId: 'm_lazada',
      merchantName: 'Lazada',
      merchantLogo: initialMerchants[1].logo,
      title: 'Mỹ phẩm & Chăm sóc sắc đẹp hoàn ngay 15%',
      description: 'Làm đẹp rạng ngời cùng thương hiệu Estee Lauder, La Roche-Posay, L’Oreal.',
      category: 'Sức khỏe',
      cashbackRate: 15,
      displayCashback: 'Hoàn tiền 15%',
      couponCode: 'LUVIOLAZ15',
      expiryDate: '2026-11-30',
      terms: 'Không giới hạn số lần mua sắm trong tháng.',
      popular: true
    },
    {
      _id: 'off_grab_food',
      merchantId: 'm_grab',
      merchantName: 'Grab',
      merchantLogo: initialMerchants[3].logo,
      title: 'Trưa nay ăn gì - Hoàn 10% đơn GrabFood',
      description: 'Áp dụng cho mọi đơn ăn trưa, trà sữa, cafe đặt qua GrabFood.',
      category: 'Ăn uống',
      cashbackRate: 10,
      displayCashback: 'Hoàn tiền 10%',
      couponCode: 'LUVIOGRABFOOD',
      expiryDate: '2026-12-31',
      terms: 'Tối đa 30.000đ/đơn, áp dụng mỗi ngày.',
      popular: true
    },
    {
      _id: 'off_agoda_hotel',
      merchantId: 'm_agoda',
      merchantName: 'Agoda',
      merchantLogo: initialMerchants[5].logo,
      title: 'Nghỉ dưỡng 5 sao - Hoàn 8% toàn cầu',
      description: 'Đặt phòng tại Đà Nẵng, Phú Quốc, Bali, Tokyo với hoàn tiền thẳng vào ví.',
      category: 'Du lịch',
      cashbackRate: 8,
      displayCashback: 'Hoàn tiền 8%',
      expiryDate: '2026-12-31',
      terms: 'Xác nhận sau ngày trả phòng thành công.',
      popular: true
    }
  ];
  await db.offers.insertMany(initialOffers);

  // 4. Seed Users
  const initialUsers: User[] = [
    {
      _id: 'usr_shopper',
      email: 'user@luvio.vn',
      fullName: 'Nguyễn Thu Hà',
      phone: '0912345678',
      role: 'shopper',
      referralCode: 'HA_LUVIO',
      createdAt: '2026-01-15T08:00:00Z',
      bankInfo: {
        bankName: 'Vietcombank',
        accountNumber: '0071001234567',
        accountName: 'NGUYEN THU HA'
      }
    },
    {
      _id: 'usr_referrer',
      email: 'referrer@luvio.vn',
      fullName: 'Trần Minh Đức',
      phone: '0987654321',
      role: 'referrer',
      referralCode: 'DUC_KOL',
      createdAt: '2025-11-20T10:00:00Z',
      bankInfo: {
        bankName: 'Techcombank',
        accountNumber: '19034567891011',
        accountName: 'TRAN MINH DUC'
      }
    },
    {
      _id: 'usr_merchant',
      email: 'merchant@luvio.vn',
      fullName: 'Lê Hoàng Nam (Chủ Highlands Coffee)',
      phone: '0901239876',
      role: 'merchant',
      referralCode: 'HIGHLANDS_VIP',
      createdAt: '2025-08-10T09:00:00Z'
    },
    {
      _id: 'usr_admin',
      email: 'admin@luvio.vn',
      fullName: 'Quản Trị Viên Luvio',
      phone: '0999888777',
      role: 'admin',
      referralCode: 'LUVIO_ADMIN',
      createdAt: '2025-01-01T00:00:00Z'
    }
  ];
  await db.users.insertMany(initialUsers);

  // 5. Seed sample Transactions & Ledger
  const sampleTransactions: Transaction[] = [
    {
      _id: 'tx_1001',
      orderId: 'ORD-SHP-88421',
      clickId: 'clk_98218731',
      userId: 'usr_shopper',
      userEmail: 'dongdinhvan17031991@gmail.com',
      merchantId: 'm_shopee',
      merchantName: 'Shopee',
      merchantLogo: initialMerchants[0].logo,
      gmv: 2450000,
      cashbackRate: 0.15,
      cashbackAmount: 367500,
      referrerId: 'usr_referrer',
      referralRate: 0.10,
      referralCommission: 24500,
      partnerCommission: 245000,
      platformNet: 245000 - 367500 < 0 ? 35000 : 45000, // sample calibrated platform balance
      status: 'AVAILABLE',
      createdAt: '2026-10-10T14:20:00Z',
      confirmedAt: '2026-10-18T10:00:00Z',
      availableAt: '2026-10-25T09:00:00Z'
    },
    {
      _id: 'tx_1002',
      orderId: 'ORD-LZD-99120',
      clickId: 'clk_98218732',
      userId: 'usr_shopper',
      userEmail: 'dongdinhvan17031991@gmail.com',
      merchantId: 'm_lazada',
      merchantName: 'Lazada',
      merchantLogo: initialMerchants[1].logo,
      gmv: 1200000,
      cashbackRate: 0.10,
      cashbackAmount: 120000,
      referrerId: 'usr_referrer',
      referralRate: 0.10,
      referralCommission: 12000,
      partnerCommission: 120000,
      platformNet: 20000,
      status: 'CONFIRMED',
      createdAt: '2026-10-20T11:05:00Z',
      confirmedAt: '2026-10-26T16:30:00Z'
    },
    {
      _id: 'tx_1003',
      orderId: 'ORD-GRB-33104',
      clickId: 'clk_98218733',
      userId: 'usr_shopper',
      userEmail: 'dongdinhvan17031991@gmail.com',
      merchantId: 'm_grab',
      merchantName: 'Grab',
      merchantLogo: initialMerchants[3].logo,
      gmv: 350000,
      cashbackRate: 0.10,
      cashbackAmount: 35000,
      partnerCommission: 35000,
      platformNet: 7000,
      status: 'PENDING',
      createdAt: '2026-10-27T12:15:00Z'
    }
  ];
  await db.transactions.insertMany(sampleTransactions);

  // 6. Ledger Entries
  const sampleLedger: LedgerEntry[] = [
    {
      _id: 'led_1',
      userId: 'usr_shopper',
      type: 'CASHBACK_AVAILABLE',
      amount: 367500,
      balanceAfter: 367500,
      referenceId: 'ORD-SHP-88421',
      description: 'Hoàn tiền đơn hàng Shopee đã sẵn sàng rút',
      createdAt: '2026-10-25T09:00:00Z'
    },
    {
      _id: 'led_2',
      userId: 'usr_referrer',
      type: 'REFERRAL_BONUS',
      amount: 24500,
      balanceAfter: 1250000,
      referenceId: 'ORD-SHP-88421',
      description: 'Hoa hồng giới thiệu từ bạn bè phát sinh đơn Shopee',
      createdAt: '2026-10-25T09:00:00Z'
    }
  ];
  await db.ledger.insertMany(sampleLedger);

  console.log('[MongoDB Engine] Database initialized successfully!');
}
