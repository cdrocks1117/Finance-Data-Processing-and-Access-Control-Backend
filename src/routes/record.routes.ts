import { Router } from 'express';
import * as recordController from '../controllers/record.controller';
import { protect } from '../middlewares/auth.middleware';
import { restrict } from '../middlewares/role.middleware';

const router = Router();

// All record routes require authentication
router.use(protect);

// Read operations: ADMIN and ANALYST can view records
router.get('/', restrict('ADMIN', 'ANALYST'), recordController.getRecords);
router.get('/:id', restrict('ADMIN', 'ANALYST'), recordController.getRecordById);

// Write operations: ADMIN only
router.post('/', restrict('ADMIN'), recordController.createRecord);
router.put('/:id', restrict('ADMIN'), recordController.updateRecord);
router.delete('/:id', restrict('ADMIN'), recordController.deleteRecord);

export default router;
