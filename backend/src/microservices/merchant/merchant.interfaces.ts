import { BrandItem, CashbackContract, ProductItem } from '../../core/types.ts';

export interface MerchantStore {
  _id: string;
  name: string;
  slug: string;
  logo: string;
  category: string;
  maxCashbackRate: number;
  displayCashback: string;
  description: string;
  avgConfirmationDays: number;
  partnerCommissionRate: number;
  rating: number;
  totalOrders: number;
  popular: boolean;
  terms: string[];
  ownerUserId?: string;
  taxNumber?: string;
  address?: string;
  hotline?: string;
  contract?: CashbackContract;
}

export interface IMerchantService {
  getStores(filter?: { category?: string; search?: string; popular?: boolean }): Promise<MerchantStore[]>;
  getStoreBySlug(slug: string): Promise<MerchantStore | null>;
  createStore(store: Partial<MerchantStore>): Promise<MerchantStore>;
  updateStore(id: string, updates: Partial<MerchantStore>): Promise<MerchantStore | null>;

  getBrands(): Promise<BrandItem[]>;
  getBrandBySlug(slug: string): Promise<BrandItem | null>;
  createBrand(brand: Partial<BrandItem>): Promise<BrandItem>;

  getProducts(filter?: { merchantId?: string; brandId?: string; category?: string; search?: string }): Promise<ProductItem[]>;
  getProductById(id: string): Promise<ProductItem | null>;
  createProduct(product: Partial<ProductItem>): Promise<ProductItem>;
  updateProduct(id: string, updates: Partial<ProductItem>): Promise<ProductItem | null>;

  getCashbackContract(merchantId: string): Promise<CashbackContract | null>;
  upsertCashbackContract(contract: CashbackContract): Promise<CashbackContract>;
}
