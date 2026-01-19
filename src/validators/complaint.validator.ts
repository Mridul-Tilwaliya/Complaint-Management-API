import { ComplaintStatus } from '../entities/Complaint';

export class ComplaintValidator {
  // Define valid status transitions
  private static readonly VALID_TRANSITIONS: Record<ComplaintStatus, ComplaintStatus[]> = {
    [ComplaintStatus.RAISED]: [ComplaintStatus.IN_PROGRESS],
    [ComplaintStatus.IN_PROGRESS]: [ComplaintStatus.WAITING_ON_USER, ComplaintStatus.RESOLVED],
    [ComplaintStatus.WAITING_ON_USER]: [ComplaintStatus.IN_PROGRESS],
    [ComplaintStatus.RESOLVED]: [ComplaintStatus.CLOSED],
    [ComplaintStatus.CLOSED]: [], // Terminal state
  };

  static isValidTransition(from: ComplaintStatus, to: ComplaintStatus): boolean {
    const allowedTransitions = this.VALID_TRANSITIONS[from];
    return allowedTransitions.includes(to);
  }

  static getValidTransitions(currentStatus: ComplaintStatus): ComplaintStatus[] {
    return this.VALID_TRANSITIONS[currentStatus];
  }
}