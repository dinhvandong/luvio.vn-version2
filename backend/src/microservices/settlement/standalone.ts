import express from 'express';
import dotenv from 'dotenv';
import { SettlementController } from './settlement.controller.ts';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || process.env.SETTLEMENT_SERVICE_PORT || 4010;

// Health check
app.get('/health', (_req, res) => {
  res.json({
    service: 'settlement-service',
    status: 'UP',
    database: 'PostgreSQL Financial Core + MongoDB Partner Reports',
    port: PORT,
    timestamp: new Date().toISOString(),
  });
});

// Settlement Routes
app.get('/api/v1/settlements/three-way-recon', SettlementController.getThreeWayRecon);
app.post('/api/v1/settlements/reconcile-batch', SettlementController.runBatchSettlement);

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`[Settlement Service] Running autonomously in Docker container on port ${PORT}`);
});
