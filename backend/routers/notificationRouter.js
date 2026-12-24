import express from 'express';
import { authUser } from '../middlewares/authMiddleware.js';
import tenantMiddleware from '../middlewares/tenantMiddleware.js';
import { getNotification, markSingleRead, getUnreadCount } from '../controllers/notificationController.js';

const notificationRouter = express.Router();

// ── Protected Routes (Strictly Tenant Isolated) ──
notificationRouter.use(authUser, tenantMiddleware);

notificationRouter.get('/get-notification', getNotification);
notificationRouter.get('/get-unread-count', getUnreadCount);
notificationRouter.put('/mark-single-read', markSingleRead);

export default notificationRouter;