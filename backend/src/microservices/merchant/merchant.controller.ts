import { Request, Response } from 'express';
import { merchantService } from './merchant.service.ts';

export class MerchantController {
  // Stores
  static async getStores(req: Request, res: Response) {
    try {
      const { category, search, popular } = req.query;
      const stores = await merchantService.getStores({
        category: category as string,
        search: search as string,
        popular: popular === 'true',
      });
      res.json({ success: true, data: stores });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async getStoreBySlug(req: Request, res: Response) {
    try {
      const store = await merchantService.getStoreBySlug(req.params.slug);
      if (!store) {
        return res.status(404).json({ error: 'Không tìm thấy cửa hàng/thương hiệu' });
      }
      res.json({ success: true, data: store });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async createStore(req: Request, res: Response) {
    try {
      const store = await merchantService.createStore(req.body);
      res.status(201).json({ success: true, data: store, message: 'Đã tạo cửa hàng đối tác mới thành công!' });
    } catch (err: any) {
      res.status(err.statusCode || 400).json({ error: err.message });
    }
  }

  // Brands
  static async getBrands(_req: Request, res: Response) {
    try {
      const brands = await merchantService.getBrands();
      res.json({ success: true, data: brands });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async getBrandBySlug(req: Request, res: Response) {
    try {
      const brand = await merchantService.getBrandBySlug(req.params.slug);
      if (!brand) return res.status(404).json({ error: 'Không tìm thấy thương hiệu' });
      res.json({ success: true, data: brand });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async createBrand(req: Request, res: Response) {
    try {
      const brand = await merchantService.createBrand(req.body);
      res.status(201).json({ success: true, data: brand, message: 'Đã thêm thương hiệu mới thành công!' });
    } catch (err: any) {
      res.status(err.statusCode || 400).json({ error: err.message });
    }
  }

  // Products
  static async getProducts(req: Request, res: Response) {
    try {
      const { merchantId, brandId, category, search } = req.query;
      const products = await merchantService.getProducts({
        merchantId: merchantId as string,
        brandId: brandId as string,
        category: category as string,
        search: search as string,
      });
      res.json({ success: true, data: products });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async getProductById(req: Request, res: Response) {
    try {
      const product = await merchantService.getProductById(req.params.id);
      if (!product) return res.status(404).json({ error: 'Không tìm thấy sản phẩm' });
      res.json({ success: true, data: product });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async createProduct(req: Request, res: Response) {
    try {
      const product = await merchantService.createProduct(req.body);
      res.status(201).json({ success: true, data: product, message: 'Đã thêm sản phẩm mới vào danh mục thành công!' });
    } catch (err: any) {
      res.status(err.statusCode || 400).json({ error: err.message });
    }
  }

  // Contracts
  static async getContract(req: Request, res: Response) {
    try {
      const contract = await merchantService.getCashbackContract(req.params.merchantId);
      res.json({ success: true, data: contract });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  static async upsertContract(req: Request, res: Response) {
    try {
      const contract = await merchantService.upsertCashbackContract(req.body);
      res.json({ success: true, data: contract, message: 'Đã cập nhật hợp đồng cashback đối tác thành công!' });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }
}
