export interface FundApplication {
  id: string;
  applicantName: string;
  fundName: string;
  email: string;
  phoneNumber: string;
  submissionDate: string;
  status: "pending" | "approved" | "rejected";
  message: string;
  /** When false, confirmation email may need manual follow-up */
  emailSent?: boolean;
}
