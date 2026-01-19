import { AppDataSource } from '../config/database';
import { Notification, NotificationType } from '../entities/Notification';
import { ComplaintStatus } from '../entities/Complaint';
import { NotificationMessage } from '../interfaces/notification.interface';

export class NotificationService {
  private notificationRepository = AppDataSource.getRepository(Notification);

  // Create notification for complaint status change
  async createComplaintNotification(
    userId: number,
    complaintId: number,
    oldStatus: ComplaintStatus,
    newStatus: ComplaintStatus
  ) {
    const { title, body } = this.getComplaintStatusMessage(newStatus, complaintId);

    const notification = this.notificationRepository.create({
      user_id: userId,
      type: NotificationType.COMPLAINT_STATUS,
      title,
      body,
      metadata: {
        complaint_id: complaintId,
        old_status: oldStatus,
        new_status: newStatus,
      },
      is_sent: false,
    });

    await this.notificationRepository.save(notification);

    // Mock email sending (console output as per requirements)
    this.sendNotification(notification);

    return notification;
  }

  // Create notification for onboarding reminder
  async createOnboardingReminder(
    userId: number,
    stage: number,
    reminderNumber: number
  ) {
    // Check if this exact reminder was already sent
    const existingReminder = await this.notificationRepository.findOne({
      where: {
        user_id: userId,
        type: NotificationType.ONBOARDING_REMINDER,
        metadata: {
          onboarding_stage: stage,
          reminder_number: reminderNumber,
        } as any,
      },
    });

    if (existingReminder) {
      // Already sent, skip
      return null;
    }

    const { title, body } = this.getOnboardingReminderMessage(stage, reminderNumber);

    const notification = this.notificationRepository.create({
      user_id: userId,
      type: NotificationType.ONBOARDING_REMINDER,
      title,
      body,
      metadata: {
        onboarding_stage: stage,
        reminder_number: reminderNumber,
      },
      is_sent: false,
    });

    await this.notificationRepository.save(notification);

    // Mock email sending
    this.sendNotification(notification);

    return notification;
  }

  // Mock email sending - logs to console
  private sendNotification(notification: Notification): void {
    console.log('\n📧 ===== EMAIL NOTIFICATION =====');
    console.log(`To User ID: ${notification.user_id}`);
    console.log(`Type: ${notification.type}`);
    console.log(`Subject: ${notification.title}`);
    console.log(`Body: ${notification.body}`);
    console.log(`Sent At: ${new Date().toISOString()}`);
    console.log('================================\n');

    // Mark as sent
    notification.is_sent = true;
    this.notificationRepository.save(notification);
  }

  // Generate message content for complaint status changes
  private getComplaintStatusMessage(status: ComplaintStatus, complaintId: number): NotificationMessage {
    const messages = {
      [ComplaintStatus.IN_PROGRESS]: {
        title: 'Your complaint is now being processed',
        body: `Great news! Your complaint #${complaintId} has been picked up by our support team and is now being actively worked on. We'll keep you updated on the progress.`,
      },
      [ComplaintStatus.WAITING_ON_USER]: {
        title: 'We need more information',
        body: `Our team needs additional information to resolve complaint #${complaintId}. Please check the complaint details and provide the requested information.`,
      },
      [ComplaintStatus.RESOLVED]: {
        title: 'Your complaint has been resolved',
        body: `Good news! Complaint #${complaintId} has been resolved. Please review the resolution and let us know if you need any further assistance.`,
      },
      [ComplaintStatus.CLOSED]: {
        title: 'Complaint closed',
        body: `Complaint #${complaintId} has been closed. Thank you for your patience. If you have any other issues, feel free to create a new complaint.`,
      },
      [ComplaintStatus.RAISED]: {
        title: 'Complaint received',
        body: `We've received your complaint #${complaintId}. Our team will review it shortly.`,
      },
    };

    return messages[status];
  }

  // Generate message content for onboarding reminders
  private getOnboardingReminderMessage(stage: number, reminderNumber: number): NotificationMessage {
    const messages: Record<number, Record<number, { title: string; body: string }>> = {
      0: {
        1: {
          title: 'Welcome to ZocialOne! Let\'s get started',
          body: 'Hi! We noticed you created an account 24 hours ago. ZocialOne helps you manage your social media marketing effortlessly. Complete your profile to unlock all features!',
        },
        2: {
          title: 'Your marketing journey awaits',
          body: 'It\'s been 3 days since you joined us. Don\'t let your marketing potential go unused! Complete the onboarding to start creating amazing content for your business.',
        },
        3: {
          title: 'Still here to help you succeed',
          body: 'We\'ve been waiting 5 days to see you unlock ZocialOne\'s full potential. Our AI-powered platform is ready to transform your social media presence. Let\'s finish onboarding!',
        },
      },
      1: {
        1: {
          title: 'Almost there! Complete your setup',
          body: 'You\'re halfway through onboarding! Just 12 hours ago you took the next step. Let\'s continue and connect your social media accounts to start publishing.',
        },
        2: {
          title: 'One more step to go live',
          body: 'It\'s been a day since your last onboarding step. You\'re so close! Complete the final steps and start scheduling posts across all your platforms.',
        },
      },
      2: {
        1: {
          title: 'Final step! You\'re almost ready',
          body: 'You\'ve made great progress! 24 hours ago you reached the final stage. Complete this last step and unlock the full power of ZocialOne\'s AI marketing tools.',
        },
        2: {
          title: 'Don\'t stop now - finish strong!',
          body: 'It\'s been 3 days at the final onboarding stage. You\'re just one click away from transforming how you do marketing. Let\'s get you started!',
        },
        3: {
          title: 'We\'re still here to help you launch',
          body: 'You\'ve been at the final step for 5 days. Our team is ready to support you. Complete onboarding now and join thousands of businesses succeeding with ZocialOne!',
        },
      },
    };

    return messages[stage]?.[reminderNumber] || {
      title: 'Onboarding reminder',
      body: `Please complete your onboarding at stage ${stage}.`,
    };
  }
}