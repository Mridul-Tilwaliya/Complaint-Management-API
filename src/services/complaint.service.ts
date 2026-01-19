import { AppDataSource } from '../config/database';
import { Complaint, ComplaintType, ComplaintStatus } from '../entities/Complaint';
import { AppError } from '../middlewares/error.middleware';
import { MetadataValidator } from '../validators/metadata.validator';
import { ComplaintValidator } from '../validators/complaint.validator';
import { DateUtil } from '../utils/date.util';
import { complaintEventEmitter } from '../events/complaint.events';

export class ComplaintService {
  private complaintRepository = AppDataSource.getRepository(Complaint);

  async createComplaint(userId: number, type: ComplaintType, metadata: any) {
    // Validate metadata based on complaint type
    const validation = MetadataValidator.validate(type, metadata);
    if (!validation.valid) {
      throw new AppError(400, validation.errors.join(', '));
    }

    // Create complaint
    const complaint = this.complaintRepository.create({
      user_id: userId,
      complaint_type: type,
      status: ComplaintStatus.RAISED,
      metadata,
      status_updated_at: new Date(),
    });

    // Special case: live_demo goes directly to in_progress when created
    if (type === ComplaintType.LIVE_DEMO) {
      complaint.status = ComplaintStatus.IN_PROGRESS;
    }

    const savedComplaint = await this.complaintRepository.save(complaint);

    // Emit event if status is in_progress
    if (savedComplaint.status === ComplaintStatus.IN_PROGRESS) {
      complaintEventEmitter.emit('statusChanged', {
        complaintId: savedComplaint.id,
        userId: savedComplaint.user_id,
        oldStatus: ComplaintStatus.RAISED,
        newStatus: savedComplaint.status,
      });
    }

    return savedComplaint;
  }

  async updateComplaintStatus(complaintId: number, userId: number, newStatus: ComplaintStatus) {
    const complaint = await this.complaintRepository.findOne({
      where: { id: complaintId },
    });

    if (!complaint) {
      throw new AppError(404, 'Complaint not found');
    }

    // Verify ownership
    if (complaint.user_id !== userId) {
      throw new AppError(403, 'You do not have permission to update this complaint');
    }

    // Validate status transition
    const isValidTransition = ComplaintValidator.isValidTransition(complaint.status, newStatus);
    if (!isValidTransition) {
      const validTransitions = ComplaintValidator.getValidTransitions(complaint.status);
      throw new AppError(
        400,
        `Invalid status transition from ${complaint.status} to ${newStatus}. Valid transitions: ${validTransitions.join(', ')}`
      );
    }

    const oldStatus = complaint.status;

    // Update status
    complaint.status = newStatus;
    complaint.status_updated_at = new Date();

    await this.complaintRepository.save(complaint);

    // Emit status change event for notifications
    complaintEventEmitter.emit('statusChanged', {
      complaintId: complaint.id,
      userId: complaint.user_id,
      oldStatus,
      newStatus,
    });

    return complaint;
  }

  async getComplaintMetrics(complaintId: number, userId: number) {
    const complaint = await this.complaintRepository.findOne({
      where: { id: complaintId },
    });

    if (!complaint) {
      throw new AppError(404, 'Complaint not found');
    }

    // Verify ownership
    if (complaint.user_id !== userId) {
      throw new AppError(403, 'You do not have permission to view this complaint');
    }

    // Calculate time metrics
    const totalMinutes = DateUtil.getMinutesDifference(complaint.created_at);
    const timeInCurrentStatus = DateUtil.getMinutesDifference(complaint.status_updated_at);

    return {
      complaint_id: complaint.id,
      current_status: complaint.status,
      time_in_current_status_minutes: timeInCurrentStatus,
      total_time_minutes: totalMinutes,
    };
  }

  async getUserComplaints(userId: number) {
    return this.complaintRepository.find({
      where: { user_id: userId },
      order: { created_at: 'DESC' },
    });
  }
}