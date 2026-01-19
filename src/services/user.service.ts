import { AppDataSource } from '../config/database';
import { User } from '../entities/User';
import { Complaint } from '../entities/Complaint';
import { AppError } from '../middlewares/error.middleware';

export class UserService {
  private userRepository = AppDataSource.getRepository(User);
  private complaintRepository = AppDataSource.getRepository(Complaint);

  async getUserDetails(userId: number) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    // Count user's complaints
    const complaintsCount = await this.complaintRepository.count({
      where: { user_id: userId },
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      created_at: user.created_at,
      onboarding_stage: user.onboarding_stage,
      complaints_count: complaintsCount,
      onboarding_complete: user.onboarding_complete,
    };
  }

  async updateOnboardingStage(userId: number, newStage: number) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    // Update stage and reset stage_entered_at for new reminder calculations
    user.onboarding_stage = newStage;
    user.stage_entered_at = new Date();
    
    // Mark onboarding complete if stage >= 3
    user.onboarding_complete = newStage >= 3;

    await this.userRepository.save(user);

    return {
      id: user.id,
      onboarding_stage: user.onboarding_stage,
      onboarding_complete: user.onboarding_complete,
      stage_entered_at: user.stage_entered_at,
    };
  }
}