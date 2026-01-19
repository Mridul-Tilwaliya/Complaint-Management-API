import { ComplaintType } from '../entities/Complaint';
import {
  LiveDemoMetadata,
  TechnicalIssueMetadata,
  BillingIssueMetadata,
  FeedbackMetadata,
} from '../interfaces/complaint.interface';

export class MetadataValidator {
  static validate(type: ComplaintType, metadata: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    switch (type) {
      case ComplaintType.LIVE_DEMO:
        errors.push(...this.validateLiveDemo(metadata));
        break;
      case ComplaintType.TECHNICAL_ISSUE:
        errors.push(...this.validateTechnicalIssue(metadata));
        break;
      case ComplaintType.BILLING_ISSUE:
        errors.push(...this.validateBillingIssue(metadata));
        break;
      case ComplaintType.FEEDBACK:
        errors.push(...this.validateFeedback(metadata));
        break;
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  private static validateLiveDemo(data: Partial<LiveDemoMetadata>): string[] {
    const errors: string[] = [];

    if (!data.preferred_date) {
      errors.push('preferred_date is required for live_demo');
    }
    if (!data.preferred_time) {
      errors.push('preferred_time is required for live_demo');
    }
    if (!data.business_name) {
      errors.push('business_name is required for live_demo');
    }
    if (!data.contact_number) {
      errors.push('contact_number is required for live_demo');
    }
    if (!data.demo_type) {
      errors.push('demo_type is required for live_demo');
    }

    return errors;
  }

  private static validateTechnicalIssue(data: Partial<TechnicalIssueMetadata>): string[] {
    const errors: string[] = [];

    if (!data.issue_description) {
      errors.push('issue_description is required for technical_issue');
    }
    if (!data.module) {
      errors.push('module is required for technical_issue');
    }
    if (!data.platform) {
      errors.push('platform is required for technical_issue');
    }

    return errors;
  }

  private static validateBillingIssue(data: Partial<BillingIssueMetadata>): string[] {
    const errors: string[] = [];

    if (!data.invoice_id) {
      errors.push('invoice_id is required for billing_issue');
    }
    if (!data.transaction_id) {
      errors.push('transaction_id is required for billing_issue');
    }
    if (!data.amount) {
      errors.push('amount is required for billing_issue');
    }
    if (!data.currency) {
      errors.push('currency is required for billing_issue');
    }
    if (!data.issue_reason) {
      errors.push('issue_reason is required for billing_issue');
    }

    return errors;
  }

  private static validateFeedback(data: Partial<FeedbackMetadata>): string[] {
    const errors: string[] = [];

    if (!data.feedback_text) {
      errors.push('feedback_text is required for feedback');
    }

    if (data.rating && (data.rating < 1 || data.rating > 5)) {
      errors.push('rating must be between 1 and 5');
    }

    return errors;
  }
}