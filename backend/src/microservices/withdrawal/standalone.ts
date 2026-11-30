import express from 'express';
import dotenv from 'dotenv';
import { WithdrawalController } from './withdrawal.controller.ts';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || process.env.WITHDRAWAL_SERVICE_PORT || 4008;

// Health check
app.get('/health', (_req, res) => {
  res.json({
    service: 'withdrawal-service',
    status: 'UP',
    database: 'PostgreSQL Financial Core (payout disbursement) + MongoDB (payout_requests)',
    port: PORT,
    timestamp: new Date().toISOString(),
  });
});

// Withdrawal Routes
app.post('/api/v1/withdrawals/request', WithdrawalController.requestPayout);
app.get('/api/v1/withdrawals', WithdrawalController.getPayouts);
app.post('/api/v1/withdrawals/:id/review', WithdrawalController.reviewPayout);

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`[Withdrawal Service] Running autonomously in Docker container on port ${PORT}`);
});
