import { Router } from 'express';
import { ComplaintController } from '../controllers/complaint.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();
const complaintController = new ComplaintController();

// All complaint routes require authentication
router.post('/', authenticate, complaintController.createComplaint);
router.get('/', authenticate, complaintController.getUserComplaints);
router.patch('/:id/status', authenticate, complaintController.updateComplaintStatus);
router.get('/:id/metrics', authenticate, complaintController.getComplaintMetrics);

export default router;