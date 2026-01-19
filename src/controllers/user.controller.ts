import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.service';
import { AppError } from '../middlewares/error.middleware';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  getDetails = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;

      const userDetails = await this.userService.getUserDetails(userId);

      res.status(200).json({
        success: true,
        data: userDetails,
      });
    } catch (error) {
      next(error);
    }
  };

  updateOnboardingStage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const { stage } = req.body;

      if (stage === undefined || stage === null) {
        throw new AppError(400, 'Stage is required');
      }

      if (!Number.isInteger(stage) || stage < 0 || stage > 3) {
        throw new AppError(400, 'Stage must be an integer between 0 and 3');
      }

      const result = await this.userService.updateOnboardingStage(userId, stage);

      res.status(200).json({
        success: true,
        message: 'Onboarding stage updated successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
}