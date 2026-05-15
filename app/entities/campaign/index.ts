export type { Campaign, CampaignDonor, CampaignUpdate, CategoryData } from "./model/types";
export {
  useGetCampaignsQuery,
  useGetCampaignByIdQuery,
  useGetCategoryDistributionQuery,
  useUpdateCampaignStatusMutation,
  useDeleteCampaignMutation,
} from "./api/campaignApi";
