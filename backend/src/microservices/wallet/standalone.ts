import express from 'express';
import dotenv from 'dotenv';
import { WalletController } from './wallet.controller.ts';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || process.env.WALLET_SERVICE_PORT || 4006;

// Health check
app.get('/health', (_req, res) => {
  res.json({
    service: 'wallet-service',
    status: 'UP',
    database: 'PostgreSQL Financial Source of Truth (wallets table with optimistic lock version)',
    port: PORT,
    timestamp: new Date().toISOString(),
  });
});

// Wallet Routes
app.get('/api/v1/wallets/balances', WalletController.getBalances);
app.post('/api/v1/wallets/freeze', WalletController.freezeWallet);
app.post('/api/v1/wallets/unfreeze', WalletController.unfreezeWallet);

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`[Wallet Service] Running autonomously in Docker container on port ${PORT}`);
});
