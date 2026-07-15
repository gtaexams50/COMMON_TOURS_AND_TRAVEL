import { Router } from 'express';
import authRoutes from './auth.routes.js';
import healthRoutes from './health.routes.js';
import searchRoutes from './search.routes.js';
import notificationRoutes from './notification.routes.js';
import whatsappRoutes from './whatsapp.routes.js';
import adminRoutes from './admin.routes.js';
import leadRoutes from './lead.routes.js';
import packageRoutes from './package.routes.js';
import vendorRoutes from './vendor.routes.js';
import uiSettingRoutes from './ui-setting.routes.js';
import employeeRoutes from './employee.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/search', searchRoutes);
router.use('/notifications', notificationRoutes);
router.use('/whatsapp', whatsappRoutes);
router.use('/admins', adminRoutes);
router.use('/leads', leadRoutes);
router.use('/packages', packageRoutes);
router.use('/vendors', vendorRoutes);
router.use('/ui-settings', uiSettingRoutes);
router.use('/employees', employeeRoutes);

export default router;
