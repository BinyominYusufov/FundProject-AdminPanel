export interface Campaign {
  id: string;
  name: string;
  category: string;
  status: "active" | "pending" | "completed" | "rejected";
  goal: number;
  raised: number;
  donorCount: number;
  createdAt: string;
  createdBy: string;
  description?: string;
  location?: string;
}

export interface CampaignDonor {
  id: string;
  name: string;
  initials: string;
  amount: number;
  timestamp: string;
  message?: string;
}

export interface CampaignUpdate {
  id: string;
  title: string;
  description: string;
  timestamp: string;
}

export interface CategoryData {
  name: string;
  value: number;
  color: string;
}
