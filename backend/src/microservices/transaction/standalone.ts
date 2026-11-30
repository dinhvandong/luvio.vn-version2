import express from 'express';
import dotenv from 'dotenv';
import { TransactionController } from './transaction.controller.ts';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || process.env.TRANSACTION_SERVICE_PORT || 4004;

// Health check
app.get('/health', (_req, res) => {
  res.json({
    service: 'transaction-service',
    status: 'UP',
    database: 'MongoDB Business Source of Truth + Transactional Outbox',
    port: PORT,
    timestamp: new Date().toISOString(),
  });
});

// Transaction Routes
app.post('/api/v1/transactions/click', TransactionController.createClick);
app.post('/api/v1/transactions/simulate-purchase', TransactionController.simulatePurchase);
app.get('/api/v1/transactions', TransactionController.getTransactions);
app.patch('/api/v1/transactions/:id/status', TransactionController.updateStatus);

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`[Transaction Service] Running autonomously in Docker container on port ${PORT}`);
});
