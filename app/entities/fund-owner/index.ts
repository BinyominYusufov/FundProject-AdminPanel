export type {
  OrganizationPublic,
  FundOwnerCampaign,
  FundOwnerDonationRow,
} from "./model/types";
export {
  useGetFundOwnerProfileQuery,
  useUpdateFundOwnerProfileMutation,
  useGetMyFundsQuery,
  useCreateMyFundMutation,
  useGetFundOwnerDonationsQuery,
  useGetPublicFundOwnersQuery,
  useGetPublicFundOwnerByIdQuery,
} from "./api/fundOwnerApi";
