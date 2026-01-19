import { Request, Response, NextFunction } from 'express';
import { ComplaintService } from '../services/complaint.service';
import { ComplaintType, ComplaintStatus } from '../entities/Complaint';
import { AppError } from '../middlewares/error.middleware';

export class ComplaintController {
  private complaintService: ComplaintService;

  constructor() {
    this.complaintService = new ComplaintService();
  }

  createComplaint = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const { complaint_type, metadata } = req.body;

      // Validation
      if (!complaint_type) {
        throw new AppError(400, 'complaint_type is required');
      }

      if (!Object.values(ComplaintType).includes(complaint_type)) {
        throw new AppError(400, `Invalid complaint_type. Must be one of: ${Object.values(ComplaintType).join(', ')}`);
      }

      if (!metadata || typeof metadata !== 'object') {
        throw new AppError(400, 'metadata is required and must be an object');
      }

      const complaint = await this.complaintService.createComplaint(
        userId,
        complaint_type as ComplaintType,
        metadata
      );

      res.status(201).json({
        success: true,
        message: 'Complaint created successfully',
        data: complaint,
      });
    } catch (error) {
      next(error);
    }
  };

  updateComplaintStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const complaintId = parseInt(req.params.id, 10);
      
      if (isNaN(complaintId)) {
        throw new AppError(400, 'Invalid complaint ID');
      }
      
      const { status } = req.body;

      if (!status) {
        throw new AppError(400, 'status is required');
      }

      if (!Object.values(ComplaintStatus).includes(status)) {
        throw new AppError(400, `Invalid status. Must be one of: ${Object.values(ComplaintStatus).join(', ')}`);
      }

      const complaint = await this.complaintService.updateComplaintStatus(
        complaintId,
        userId,
        status as ComplaintStatus
      );

      res.status(200).json({
        success: true,
        message: 'Complaint status updated successfully',
        data: complaint,
      });
    } catch (error) {
      next(error);
    }
  };

  getComplaintMetrics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const complaintId = parseInt(req.params.id, 10);

      if (isNaN(complaintId)) {
        throw new AppError(400, 'Invalid complaint ID');
      }

      const metrics = await this.complaintService.getComplaintMetrics(complaintId, userId);

      res.status(200).json({
        success: true,
        data: metrics,
      });
    } catch (error) {
      next(error);
    }
  };

  getUserComplaints = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;

      const complaints = await this.complaintService.getUserComplaints(userId);

      res.status(200).json({
        success: true,
        data: complaints,
      });
    } catch (error) {
      next(error);
    }
  };
}