import { type RouteConfig, route, layout, index } from "@react-router/dev/routes";

export default [
  route("login", "pages/login/ui/LoginPage.tsx"),

  layout("widgets/dashboard-layout/ui/DashboardLayout.tsx", [
    index("pages/dashboard/ui/DashboardPage.tsx"),
    route("dashboard", "pages/dashboard/ui/DashboardPage.tsx", { id: "dashboard" }),
    route("campaigns", "pages/campaigns/ui/CampaignsPage.tsx"),
    route("campaigns/:id", "pages/campaigns/ui/CampaignDetailPage.tsx"),
    route("donations", "pages/donations/ui/DonationsPage.tsx"),
    route("users", "pages/users/ui/UsersPage.tsx"),
    route("users/:id/donations", "pages/admin/user-donations/AdminUserDonationsPage.tsx"),
    route("applications", "pages/verification/ui/VerificationPage.tsx", { id: "applications" }),
    route("applications/:id", "pages/verification/ui/FundApplicationDetailPage.tsx", { id: "applications-detail" }),
    route("help-applications", "pages/help-applications/ui/HelpApplicationsPage.tsx"),
    route("fund-applications", "pages/verification/ui/VerificationPage.tsx"),
    route("fund-applications/:id", "pages/verification/ui/FundApplicationDetailPage.tsx"),
    route("reports", "pages/reports/ui/ReportsPage.tsx"),
    route("settings", "pages/settings/ui/SettingsPage.tsx"),
  ]),

  layout("widgets/fund-owner-layout/ui/FundOwnerLayout.tsx", [
    route("fund-owner/dashboard", "pages/fo-dashboard/FundOwnerDashboardPage.tsx"),
    route("fund-owner/funds", "pages/fo-funds/FundsListPage.tsx"),
    route("fund-owner/funds/new", "pages/fo-funds/NewFundPage.tsx"),
    route("fund-owner/funds/:id", "pages/fo-funds/FundDetailPage.tsx"),
    route("fund-owner/funds/:id/edit", "pages/fo-funds/EditFundPage.tsx"),
    route("fund-owner/donations", "pages/fo-donations/FundOwnerDonationsPage.tsx"),
    route("fund-owner/profile", "pages/fo-profile/FundOwnerProfilePage.tsx"),
  ]),

  route("*", "pages/not-found/ui/NotFoundPage.tsx"),
] satisfies RouteConfig;
