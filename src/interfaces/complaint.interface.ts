// Type-specific metadata interfaces for different complaint types

export interface LiveDemoMetadata {
  preferred_date: string;
  preferred_time: string;
  business_name: string;
  contact_number: string;
  demo_type: string;
}

export interface TechnicalIssueMetadata {
  module: string;
  platform: string;
  error_code?: string;
  issue_description: string;
  attachments?: string[];
}

export interface BillingIssueMetadata {
  invoice_id: string;
  transaction_id: string;
  amount: number;
  currency: string;
  issue_reason: string;
}

export interface FeedbackMetadata {
  feedback_text: string;
  rating?: number; // 1-5
  category?: string; // feature_request, bug, general
}

export type ComplaintMetadata =
  | LiveDemoMetadata
  | TechnicalIssueMetadata
  | BillingIssueMetadata
  | FeedbackMetadata;