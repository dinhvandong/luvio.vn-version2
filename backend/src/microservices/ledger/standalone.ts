import express from 'express';
import dotenv from 'dotenv';
import { LedgerController } from './ledger.controller.ts';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || process.env.LEDGER_SERVICE_PORT || 4007;

// Health check
app.get('/health', (_req, res) => {
  res.json({
    service: 'ledger-service',
    status: 'UP',
    database: 'PostgreSQL Financial Core (Double-Entry Debit/Credit Ledger & SHA-256 Hash Chain)',
    port: PORT,
    timestamp: new Date().toISOString(),
  });
});

// Ledger Routes
app.get('/api/v1/ledger/journals', LedgerController.getJournals);
app.get('/api/v1/ledger/obligations', LedgerController.getObligations);
app.get('/api/v1/ledger/accounts', LedgerController.getChartOfAccounts);
app.get('/api/v1/ledger/verify', LedgerController.verifyIntegrity);
app.get('/api/v1/ledger/outbox', LedgerController.getOutboxEvents);

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`[Ledger Service] Running autonomously in Docker container on port ${PORT}`);
});
