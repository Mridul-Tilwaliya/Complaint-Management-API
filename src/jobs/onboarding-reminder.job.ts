import cron from 'node-cron';
import { AppDataSource } from '../config/database';
import { User } from '../entities/User';
import { NotificationService } from '../services/notification.service';
import { DateUtil } from '../utils/date.util';
import { config } from '../config/env';
import { LessThan } from 'typeorm';

// Reminder schedule configuration
// Each stage has specific time intervals (in hours) for reminders
const REMINDER_SCHEDULES: Record<number, number[]> = {
  0: [24, 72, 120],    // Stage 0: 24h, 3 days, 5 days
  1: [12, 24],         // Stage 1: 12h, 24h
  2: [24, 72, 120],    // Stage 2: 24h, 3 days, 5 days
};

export class OnboardingReminderJob {
  private notificationService: NotificationService;

  constructor() {
    this.notificationService = new NotificationService();
  }

  // Main cron job function
  async processReminders() {
    console.log('🔄 Running onboarding reminder job...');

    try {
      const userRepository = AppDataSource.getRepository(User);

      // Process each stage
      for (const stage of [0, 1, 2]) {
        const schedule = REMINDER_SCHEDULES[stage];

        // Get users in this stage who haven't completed onboarding
        const users = await userRepository.find({
          where: {
            onboarding_stage: stage,
            onboarding_complete: false,
          },
        });

        for (const user of users) {
          await this.processUserReminders(user, schedule);
        }
      }

      console.log('✅ Onboarding reminder job completed');
    } catch (error) {
      console.error('❌ Error in onboarding reminder job:', error);
    }
  }

  // Process reminders for a specific user
  private async processUserReminders(user: User, schedule: number[]) {
    const hoursSinceStageEntry = DateUtil.getHoursDifference(user.stage_entered_at);

    // Check each reminder in the schedule
    schedule.forEach(async (hours, index) => {
      const reminderNumber = index + 1;

      // Check if it's time for this reminder
      if (hoursSinceStageEntry >= hours) {
        // Try to create reminder (will be skipped if already sent)
        await this.notificationService.createOnboardingReminder(
          user.id,
          user.onboarding_stage,
          reminderNumber
        );
      }
    });
  }

  // Start the cron job
  start() {
    // Schedule based on config (default: every 10 minutes)
    const schedule = config.cron.schedule;
    
    console.log(`⏰ Onboarding reminder cron job scheduled: ${schedule}`);

    cron.schedule(schedule, async () => {
      await this.processReminders();
    });

    // Run immediately on startup for testing
    this.processReminders();
  }
}

export const onboardingReminderJob = new OnboardingReminderJob();