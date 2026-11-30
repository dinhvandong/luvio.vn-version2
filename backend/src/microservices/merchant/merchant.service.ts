import { MongoCollection } from '../../database/mongodb.ts';
import { BrandItem, CashbackContract, ProductItem } from '../../core/types.ts';
import { IMerchantService, MerchantStore } from './merchant.interfaces.ts';
import { NotFoundError, ValidationError } from '../../core/errors.ts';

export class MerchantService implements IMerchantService {
  private stores: MongoCollection<MerchantStore>;
  private brands: MongoCollection<BrandItem>;
  private products: MongoCollection<ProductItem>;
  private contracts: MongoCollection<CashbackContract & { _id: string }>;

  constructor() {
    this.stores = new MongoCollection<MerchantStore>('merchants');
    this.brands = new MongoCollection<BrandItem>('brands');
    this.products = new MongoCollection<ProductItem>('products');
    this.contracts = new MongoCollection<CashbackContract & { _id: string }>('cashback_contracts');
    this.seedInitialCatalog();
  }

  private async seedInitialCatalog() {
    // 1. Seed Brands if empty
    const brandCount = await this.brands.count();
    if (brandCount === 0) {
      const initialBrands: BrandItem[] = [
        {
          _id: 'brand_apple',
          slug: 'apple',
          name: 'Apple',
          logo: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=120&auto=format&fit=crop&q=80',
          country: 'Mỹ',
          category: 'Điện tử',
          isVerified: true,
          productCount: 145,
          description: 'Hãng công nghệ hàng đầu thế giới với iPhone, MacBook, iPad và phụ kiện chính hãng.',
          createdAt: '2026-01-01T00:00:00Z',
        },
        {
          _id: 'brand_nike',
          slug: 'nike',
          name: 'Nike',
          logo: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=120&auto=format&fit=crop&q=80',
          country: 'Mỹ',
          category: 'Thời trang',
          isVerified: true,
          productCount: 220,
          description: 'Thương hiệu giày và trang phục thể thao đỉnh cao toàn cầu.',
          createdAt: '2026-01-01T00:00:00Z',
        },
        {
          _id: 'brand_highlands',
          slug: 'highlands-coffee',
          name: 'Highlands Coffee',
          logo: 'https://www.highlandscoffee.com.vn/vnt_upload/weblink/logo_highlands.png',
          country: 'Việt Nam',
          category: 'Ăn uống',
          isVerified: true,
          productCount: 65,
          description: 'Chuỗi cà phê danh tiếng Việt Nam, đậm đà vị truyền thống.',
          createdAt: '2026-01-01T00:00:00Z',
        },
        {
          _id: 'brand_phuclong',
          slug: 'phuc-long',
          name: 'Phúc Long Coffee & Tea',
          logo: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=120&auto=format&fit=crop&q=80',
          country: 'Việt Nam',
          category: 'Ăn uống',
          isVerified: true,
          productCount: 48,
          description: 'Thương hiệu trà và cà phê thượng hạng với hương vị đậm đà nguyên bản.',
          createdAt: '2026-01-01T00:00:00Z',
        },
        {
          _id: 'brand_samsung',
          slug: 'samsung',
          name: 'Samsung',
          logo: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=120&auto=format&fit=crop&q=80',
          country: 'Hàn Quốc',
          category: 'Điện tử',
          isVerified: true,
          productCount: 180,
          description: 'Tập đoàn công nghệ điện tử hàng đầu thế giới với dòng Galaxy và TV màn hình lớn.',
          createdAt: '2026-01-01T00:00:00Z',
        },
        {
          _id: 'brand_lotte',
          slug: 'lotte',
          name: 'LOTTE Mart',
          logo: 'https://lottemart.vn/media/wysiwyg/logo.png',
          country: 'Hàn Quốc',
          category: 'Siêu thị',
          isVerified: true,
          productCount: 950,
          description: 'Đại siêu thị Hàn Quốc với hàng hóa tiêu dùng chuẩn chất lượng.',
          createdAt: '2026-01-01T00:00:00Z',
        },
      ];
      await this.brands.insertMany(initialBrands);
    }

    // 2. Seed Products if empty
    const productCount = await this.products.count();
    if (productCount === 0) {
      const initialProducts: ProductItem[] = [
        {
          _id: 'prod_macbook_pro',
          sku: 'APL-MBP-M3-16',
          barcode: '885909988221',
          name: 'MacBook Pro M3 Max 16-inch 36GB / 1TB SSD',
          brandId: 'brand_apple',
          brandName: 'Apple',
          merchantId: 'm_shopee',
          merchantName: 'Shopee Mall (Apple Authorized)',
          category: 'Điện tử',
          price: 74990000,
          originalPrice: 79990000,
          cashbackRate: 0.05,
          cashbackAmountVND: 3749500,
          stock: 45,
          imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop&q=80',
          description: 'Chip M3 Max đột phá sức mạnh đồ họa, màn hình Liquid Retina XDR sáng 1600 nits đỉnh cao.',
          rating: 4.9,
          reviewCount: 312,
          isPopular: true,
          isActive: true,
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
        {
          _id: 'prod_iphone_16_promax',
          sku: 'APL-IP16-PM-256',
          barcode: '885909988332',
          name: 'iPhone 16 Pro Max 256GB Titan Tự Nhiên',
          brandId: 'brand_apple',
          brandName: 'Apple',
          merchantId: 'm_shopee',
          merchantName: 'Shopee Mall',
          category: 'Điện tử',
          price: 34990000,
          originalPrice: 36990000,
          cashbackRate: 0.04,
          cashbackAmountVND: 1399600,
          stock: 120,
          imageUrl: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500&auto=format&fit=crop&q=80',
          description: 'Nút Camera Control thông minh, chip A18 Pro hỗ trợ Apple Intelligence.',
          rating: 4.9,
          reviewCount: 450,
          isPopular: true,
          isActive: true,
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
        {
          _id: 'prod_nike_pegasus',
          sku: 'NK-PEG-40-M',
          barcode: '196154889912',
          name: 'Giày Chạy Bộ Nam Nike Air Zoom Pegasus 40',
          brandId: 'brand_nike',
          brandName: 'Nike',
          merchantId: 'm_lazada',
          merchantName: 'Lazada LazMall (Nike Official)',
          category: 'Thời trang',
          price: 3290000,
          originalPrice: 3890000,
          cashbackRate: 0.10,
          cashbackAmountVND: 329000,
          stock: 80,
          imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=80',
          description: 'Công nghệ đệm Nike React đàn hồi, túi khí Zoom Air kép ở bàn chân trước và gót.',
          rating: 4.8,
          reviewCount: 198,
          isPopular: true,
          isActive: true,
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
        {
          _id: 'prod_highlands_freeze',
          sku: 'HL-FRZ-TRAXANH-L',
          name: 'Freeze Trà Xanh Highlands Coffee Cỡ Lớn',
          brandId: 'brand_highlands',
          brandName: 'Highlands Coffee',
          merchantId: 'm_highlands',
          merchantName: 'Highlands Coffee',
          category: 'Ăn uống',
          price: 69000,
          cashbackRate: 0.15,
          cashbackAmountVND: 10350,
          stock: 9999,
          imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=500&auto=format&fit=crop&q=80',
          description: 'Thức uống đá xay trà xanh thơm nồng cùng thạch trà xanh giòn dai mát lạnh.',
          rating: 4.9,
          reviewCount: 520,
          isPopular: true,
          isActive: true,
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
        {
          _id: 'prod_phuclong_milktea',
          sku: 'PL-MILKTEA-L',
          name: 'Trà Sữa Phúc Long Truyền Thống Đậm Vị (Size L)',
          brandId: 'brand_phuclong',
          brandName: 'Phúc Long Coffee & Tea',
          merchantId: 'm_grab',
          merchantName: 'GrabFood (Phúc Long)',
          category: 'Ăn uống',
          price: 55000,
          cashbackRate: 0.10,
          cashbackAmountVND: 5500,
          stock: 9999,
          imageUrl: 'https://images.unsplash.com/photo-1558857563-b37cf05d8a58?w=500&auto=format&fit=crop&q=80',
          description: 'Vị trà đậm đà khó quên quyện cùng sữa béo thơm sánh mịn.',
          rating: 4.9,
          reviewCount: 380,
          isPopular: true,
          isActive: true,
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
      ];
      await this.products.insertMany(initialProducts);
    }

    // 3. Seed Cashback Contracts if empty
    const contractCount = await this.contracts.count();
    if (contractCount === 0) {
      const sampleContracts: (CashbackContract & { _id: string })[] = [
        {
          _id: 'ctr_shopee',
          contractId: 'CTR-SHP-2026',
          merchantId: 'm_shopee',
          effectiveFrom: '2026-01-01',
          effectiveTo: '2026-12-31',
          partnerGrossRate: 0.10,
          customerCashbackRate: 0.05,
          referralShareRate: 0.10,
          platformMarginRate: 0.04,
          variableFeeReserve: 10000,
          settlementPeriodDays: 30,
          maxCashbackCapVND: 500000,
          status: 'ACTIVE',
        },
        {
          _id: 'ctr_lazada',
          contractId: 'CTR-LZD-2026',
          merchantId: 'm_lazada',
          effectiveFrom: '2026-01-01',
          effectiveTo: '2026-12-31',
          partnerGrossRate: 0.08,
          customerCashbackRate: 0.05,
          referralShareRate: 0.10,
          platformMarginRate: 0.022,
          variableFeeReserve: 8000,
          settlementPeriodDays: 25,
          maxCashbackCapVND: 300000,
          status: 'ACTIVE',
        },
        {
          _id: 'ctr_highlands',
          contractId: 'CTR-HL-2026',
          merchantId: 'm_highlands',
          effectiveFrom: '2026-01-01',
          effectiveTo: '2026-12-31',
          partnerGrossRate: 0.20,
          customerCashbackRate: 0.15,
          referralShareRate: 0.10,
          platformMarginRate: 0.035,
          variableFeeReserve: 5000,
          settlementPeriodDays: 7,
          maxCashbackCapVND: 100000,
          status: 'ACTIVE',
        },
      ];
      await this.contracts.insertMany(sampleContracts);
    }
  }

  // Stores implementation
  async getStores(filter?: { category?: string; search?: string; popular?: boolean }): Promise<MerchantStore[]> {
    let list = await this.stores.find();
    if (filter?.category && filter.category !== 'all') {
      const cat = filter.category.toLowerCase();
      list = list.filter((s) => s.category.toLowerCase() === cat);
    }
    if (filter?.popular) {
      list = list.filter((s) => s.popular);
    }
    if (filter?.search) {
      const term = filter.search.toLowerCase();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(term) ||
          s.category.toLowerCase().includes(term) ||
          s.description.toLowerCase().includes(term)
      );
    }
    return list;
  }

  async getStoreBySlug(slug: string): Promise<MerchantStore | null> {
    const list = await this.stores.find();
    return list.find((s) => s.slug === slug || s._id === slug) || null;
  }

  async createStore(store: Partial<MerchantStore>): Promise<MerchantStore> {
    if (!store.name || !store.slug) {
      throw new ValidationError('Tên cửa hàng và đường dẫn slug là bắt buộc');
    }
    const newStore: MerchantStore = {
      _id: `m_${store.slug.replace(/[^a-z0-9]/g, '_')}_${Date.now().toString().slice(-4)}`,
      name: store.name,
      slug: store.slug,
      logo: store.logo || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=120&auto=format&fit=crop&q=80',
      category: store.category || 'Mua sắm',
      maxCashbackRate: store.maxCashbackRate || 10,
      displayCashback: store.displayCashback || `Hoàn tiền đến ${store.maxCashbackRate || 10}%`,
      description: store.description || 'Đối tác chính hãng Luvio Cashback',
      avgConfirmationDays: store.avgConfirmationDays || 14,
      partnerCommissionRate: store.partnerCommissionRate || 0.08,
      rating: store.rating || 4.8,
      totalOrders: store.totalOrders || 0,
      popular: store.popular || false,
      terms: store.terms || ['Cashback ghi nhận tự động sau thanh toán'],
      ownerUserId: store.ownerUserId,
      taxNumber: store.taxNumber,
      address: store.address,
      hotline: store.hotline,
    };
    return this.stores.insertOne(newStore);
  }

  async updateStore(id: string, updates: Partial<MerchantStore>): Promise<MerchantStore | null> {
    return this.stores.updateOne(id, updates);
  }

  // Brands implementation
  async getBrands(): Promise<BrandItem[]> {
    return this.brands.find();
  }

  async getBrandBySlug(slug: string): Promise<BrandItem | null> {
    return this.brands.findOne((b) => b.slug === slug);
  }

  async createBrand(brand: Partial<BrandItem>): Promise<BrandItem> {
    if (!brand.name || !brand.slug) {
      throw new ValidationError('Tên thương hiệu và slug là bắt buộc');
    }
    const newBrand: BrandItem = {
      _id: `brand_${Date.now()}`,
      slug: brand.slug,
      name: brand.name,
      logo: brand.logo || '',
      country: brand.country || 'Việt Nam',
      category: brand.category || 'Chung',
      isVerified: brand.isVerified !== undefined ? brand.isVerified : true,
      productCount: 0,
      description: brand.description || '',
      createdAt: new Date().toISOString(),
    };
    return this.brands.insertOne(newBrand);
  }

  // Products implementation
  async getProducts(filter?: { merchantId?: string; brandId?: string; category?: string; search?: string }): Promise<ProductItem[]> {
    let list = await this.products.find();
    if (filter?.merchantId) {
      list = list.filter((p) => p.merchantId === filter.merchantId);
    }
    if (filter?.brandId) {
      list = list.filter((p) => p.brandId === filter.brandId);
    }
    if (filter?.category && filter.category !== 'all') {
      list = list.filter((p) => p.category.toLowerCase() === filter.category!.toLowerCase());
    }
    if (filter?.search) {
      const term = filter.search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.brandName.toLowerCase().includes(term) ||
          p.sku.toLowerCase().includes(term)
      );
    }
    return list;
  }

  async getProductById(id: string): Promise<ProductItem | null> {
    return this.products.findById(id);
  }

  async createProduct(product: Partial<ProductItem>): Promise<ProductItem> {
    if (!product.name || !product.price) {
      throw new ValidationError('Tên sản phẩm và giá tiền là bắt buộc');
    }
    const newProd: ProductItem = {
      _id: `prod_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      sku: product.sku || `SKU-${Date.now().toString().slice(-6)}`,
      barcode: product.barcode,
      name: product.name,
      brandId: product.brandId || 'brand_general',
      brandName: product.brandName || 'Thương hiệu đối tác',
      merchantId: product.merchantId || 'm_shopee',
      merchantName: product.merchantName || 'Cửa hàng chính hãng',
      category: product.category || 'Mua sắm',
      price: product.price,
      originalPrice: product.originalPrice || product.price,
      cashbackRate: product.cashbackRate || 0.05,
      cashbackAmountVND: Math.round(product.price * (product.cashbackRate || 0.05)),
      stock: product.stock !== undefined ? product.stock : 100,
      imageUrl: product.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=80',
      description: product.description || '',
      rating: 5.0,
      reviewCount: 0,
      isPopular: product.isPopular || false,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return this.products.insertOne(newProd);
  }

  async updateProduct(id: string, updates: Partial<ProductItem>): Promise<ProductItem | null> {
    return this.products.updateOne(id, updates);
  }

  // Contracts
  async getCashbackContract(merchantId: string): Promise<CashbackContract | null> {
    return this.contracts.findOne((c) => c.merchantId === merchantId);
  }

  async upsertCashbackContract(contract: CashbackContract): Promise<CashbackContract> {
    const existing = await this.contracts.findOne((c) => c.merchantId === contract.merchantId);
    if (existing) {
      const updated = await this.contracts.updateOne(existing._id, contract);
      return updated!;
    }
    const created = await this.contracts.insertOne({
      ...contract,
      _id: `ctr_${contract.merchantId}_${Date.now()}`,
    });
    return created;
  }
}

export const merchantService = new MerchantService();
