import express from 'express';
import dotenv from 'dotenv';
import { CashbackEngineController } from './cashback-engine.controller.ts';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || process.env.CASHBACK_ENGINE_PORT || 4005;

// Health check
app.get('/health', (_req, res) => {
  res.json({
    service: 'cashback-engine',
    status: 'UP',
    type: 'Stateless High-Throughput Calculation Engine (Strategy Pattern)',
    port: PORT,
    timestamp: new Date().toISOString(),
  });
});

// Cashback Calculation Routes
app.post('/api/v1/cashback-engine/calculate', CashbackEngineController.calculate);
app.get('/api/v1/cashback-engine/presets', CashbackEngineController.getPresets);

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`[Cashback Engine] Running autonomously in Docker container on port ${PORT}`);
});
