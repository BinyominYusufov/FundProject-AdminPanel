export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "organizer" | "donor";
  verificationStatus: "verified" | "unverified";
  blocked: boolean;
  totalDonated: number;
  campaignCount: number;
  donationCount: number;
  joinedAt: string;
  avatar: string | null;
}

export interface UserStats {
  totalUsers: number;
  verified: number;
  pending: number;
  blocked: number;
}
