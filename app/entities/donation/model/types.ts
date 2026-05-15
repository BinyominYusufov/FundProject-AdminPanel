export interface Donation {
  id: string;
  transactionId: string;
  donorName: string;
  campaignName: string;
  amount: number;
  date: string;
  status: "completed" | "pending" | "failed";
  method: "Credit Card" | "PayPal" | "Bank Transfer" | "Apple Pay" | "Google Pay";
}

export interface DonationActivity {
  id: string;
  type: "donation" | "campaign_created" | "campaign_submitted";
  userName: string;
  campaignName: string;
  amount?: number;
  timestamp: string;
  status?: "approved" | "pending" | "rejected";
}

export interface DonationChartPoint {
  month: string;
  amount: number;
}

export interface DonationStats {
  today: { amount: number; count: number; change: number };
  week: { amount: number; count: number; change: number };
  month: { amount: number; count: number; change: number };
}

export interface KpiData {
  totalDonations: number;
  totalDonationsChange: number;
  activeCampaigns: number;
  activeCampaignsNew: number;
  totalUsers: number;
  totalUsersChange: number;
  pendingVerifications: number;
  pendingVerificationsChange: number;
}
