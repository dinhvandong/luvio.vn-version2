import express from 'express';
import dotenv from 'dotenv';
import { IdentityController } from './identity.controller.ts';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || process.env.IDENTITY_SERVICE_PORT || 4001;

// Health & Metrics
app.get('/health', (_req, res) => {
  res.json({
    service: 'identity-service',
    status: 'UP',
    database: 'PostgreSQL Identity & RBAC / MongoDB Profiles',
    port: PORT,
    timestamp: new Date().toISOString(),
  });
});

// Identity Service Routes
app.post('/api/v1/identity/login', IdentityController.login);
app.post('/api/v1/identity/register', IdentityController.register);
app.get('/api/v1/identity/test-accounts', IdentityController.getTestAccounts);
app.post('/api/v1/identity/switch-role', IdentityController.switchRole);
app.get('/api/v1/identity/me', IdentityController.getMe);

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`[Identity Service] Running autonomously in Docker container on port ${PORT}`);
});
