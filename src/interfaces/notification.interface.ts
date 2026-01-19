 import { ComplaintStatus } from '../entities/Complaint';

// Notification related interfaces

export interface NotificationMetadata {
  complaint_id?: number;
  old_status?: string;
  new_status?: string;
  onboarding_stage?: number;
  reminder_number?: number;
}

export interface ComplaintStatusNotification {
  userId: number;
  complaintId: number;
  oldStatus: ComplaintStatus;
  newStatus: ComplaintStatus;
}

export interface OnboardingReminderNotification {
  userId: number;
  stage: number;
  reminderNumber: number;
}

export interface NotificationMessage {
  title: string;
  body: string;
}