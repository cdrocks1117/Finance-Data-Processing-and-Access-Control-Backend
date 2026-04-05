import { Router } from 'express';
import * as dashboardController from '../controllers/dashboard.controller';
import { protect } from '../middlewares/auth.middleware';

const router = Router();

// All dashboard routes require authentication but are accessible to all roles
router.use(protect);

router.get('/summary', dashboardController.getSummary);
router.get('/recent-activity', dashboardController.getRecentActivity);
router.get('/trends', dashboardController.getMonthlyTrends);

export default router;
