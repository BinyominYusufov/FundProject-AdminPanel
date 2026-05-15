export interface OrganizationPublic {
  id: number;
  name: string;
  verified: boolean;
  created_at: string;
}

export interface FundOwnerCampaign {
  id: number;
  name: string;
  organization: number;
  organization_name: string;
  created_at: string;
}

export interface FundOwnerDonationRow {
  id: number;
  amount: number;
  donor_username: string;
  donor_email?: string;
  campaign: number;
  campaign_name: string;
  created_at: string;
}
