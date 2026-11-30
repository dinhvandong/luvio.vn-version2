import express from 'express';
import dotenv from 'dotenv';
import { FraudController } from './fraud.controller.ts';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || process.env.FRAUD_SERVICE_PORT || 4009;

// Health check
app.get('/health', (_req, res) => {
  res.json({
    service: 'fraud-service',
    status: 'UP',
    database: 'MongoDB (fraud_evaluations, risk profiles)',
    port: PORT,
    timestamp: new Date().toISOString(),
  });
});

// Fraud detection Routes
app.post('/api/v1/fraud/evaluate', FraudController.evaluate);
app.get('/api/v1/fraud/logs', FraudController.getLogs);

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`[Fraud Detection Service] Running autonomously in Docker container on port ${PORT}`);
});
