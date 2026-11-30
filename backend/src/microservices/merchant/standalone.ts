import express from 'express';
import dotenv from 'dotenv';
import { MerchantController } from './merchant.controller.ts';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || process.env.MERCHANT_SERVICE_PORT || 4003;

// Health check
app.get('/health', (_req, res) => {
  res.json({
    service: 'merchant-service',
    status: 'UP',
    database: 'MongoDB (merchants, brands, products, cashback_contracts)',
    port: PORT,
    timestamp: new Date().toISOString(),
  });
});

// Merchant, Brands, Products & Contracts
app.get('/api/v1/merchants/stores', MerchantController.getStores);
app.get('/api/v1/merchants/stores/:slug', MerchantController.getStoreBySlug);
app.post('/api/v1/merchants/stores', MerchantController.createStore);

app.get('/api/v1/merchants/brands', MerchantController.getBrands);
app.get('/api/v1/merchants/brands/:slug', MerchantController.getBrandBySlug);
app.post('/api/v1/merchants/brands', MerchantController.createBrand);

app.get('/api/v1/merchants/products', MerchantController.getProducts);
app.get('/api/v1/merchants/products/:id', MerchantController.getProductById);
app.post('/api/v1/merchants/products', MerchantController.createProduct);

app.get('/api/v1/merchants/contracts/:merchantId', MerchantController.getContract);
app.post('/api/v1/merchants/contracts', MerchantController.upsertContract);

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`[Merchant Service] Running autonomously in Docker container on port ${PORT}`);
});
