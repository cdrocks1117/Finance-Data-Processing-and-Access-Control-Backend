import { Router } from 'express';
import * as userController from '../controllers/user.controller';
import { protect } from '../middlewares/auth.middleware';
import { restrict } from '../middlewares/role.middleware';

const router = Router();

// All user management routes require ADMIN role
router.use(protect, restrict('ADMIN'));

router.get('/', userController.getAllUsers);
router.get('/:id', userController.getUserById);
router.put('/:id/role', userController.updateUserRole);
router.put('/:id/status', userController.updateUserStatus);

export default router;
