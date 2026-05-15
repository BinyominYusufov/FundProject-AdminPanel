import { KpiCards } from "~/widgets/kpi-cards";
import { DonationsChart } from "~/widgets/donations-chart";
import { CampaignCategories } from "~/widgets/campaign-categories";
import { RecentActivity } from "~/widgets/recent-activity";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <KpiCards />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <DonationsChart />
        <CampaignCategories />
      </div>

      <RecentActivity />
    </div>
  );
}
