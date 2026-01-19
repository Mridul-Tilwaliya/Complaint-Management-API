import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();
const userController = new UserController();

// All user routes require authentication
router.get('/details', authenticate, userController.getDetails);
router.patch('/onboarding-stage', authenticate, userController.updateOnboardingStage);

export default router;