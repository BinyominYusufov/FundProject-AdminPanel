export interface Verification {
  id: string;
  name: string;
  email: string;
  phone: string;
  fund_name: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

export interface VerificationStats {
  pending: number;
  approved: number;
  rejected: number;
  highPriority: number;
}
