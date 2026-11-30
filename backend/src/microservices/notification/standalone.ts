import express from 'express';
import dotenv from 'dotenv';
import { NotificationController } from './notification.controller.ts';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || process.env.NOTIFICATION_SERVICE_PORT || 4011;

// Health check
app.get('/health', (_req, res) => {
  res.json({
    service: 'notification-service',
    status: 'UP',
    database: 'MongoDB (notifications history & delivery status)',
    port: PORT,
    timestamp: new Date().toISOString(),
  });
});

// Notification Routes
app.get('/api/v1/notifications', NotificationController.getNotifications);
app.post('/api/v1/notifications/send', NotificationController.sendNotification);
app.patch('/api/v1/notifications/:id/read', NotificationController.markAsRead);

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`[Notification Service] Running autonomously in Docker container on port ${PORT}`);
});
