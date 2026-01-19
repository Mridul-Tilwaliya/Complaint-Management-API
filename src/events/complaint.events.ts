import { EventEmitter } from 'events';
import { ComplaintStatus } from '../entities/Complaint';
import { NotificationService } from '../services/notification.service';
import { ComplaintStatusNotification } from '../interfaces/notification.interface';

class ComplaintEventEmitter extends EventEmitter {
  constructor() {
    super();
    this.setupListeners();
  }

  private setupListeners() {
    // Listen for status changes and create notifications
    this.on('statusChanged', async (event: ComplaintStatusNotification) => {
      const { complaintId, userId, oldStatus, newStatus } = event;

      // Only send notifications for specific status changes
      if (newStatus === ComplaintStatus.IN_PROGRESS || newStatus === ComplaintStatus.RESOLVED) {
        const notificationService = new NotificationService();
        await notificationService.createComplaintNotification(
          userId,
          complaintId,
          oldStatus,
          newStatus
        );
      }
    });
  }
}

export const complaintEventEmitter = new ComplaintEventEmitter();