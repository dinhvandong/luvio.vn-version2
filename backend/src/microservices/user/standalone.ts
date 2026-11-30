import express from 'express';
import dotenv from 'dotenv';
import { UserController } from './user.controller.ts';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || process.env.USER_SERVICE_PORT || 4002;

// Health & Metrics
app.get('/health', (_req, res) => {
  res.json({
    service: 'user-service',
    status: 'UP',
    database: 'MongoDB (user_profiles, eKYC, bank_accounts)',
    port: PORT,
    timestamp: new Date().toISOString(),
  });
});

// User Service Routes
app.get('/api/v1/users/profile', UserController.getProfile);
app.patch('/api/v1/users/profile', UserController.updateProfile);
app.post('/api/v1/users/kyc', UserController.submitKYC);
app.post('/api/v1/users/bank-accounts', UserController.addBankAccount);
app.delete('/api/v1/users/bank-accounts/:accountNumber', UserController.removeBankAccount);
app.post('/api/v1/users/bank-accounts/:accountNumber/default', UserController.setDefaultBankAccount);

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`[User Service] Running autonomously in Docker container on port ${PORT}`);
});
