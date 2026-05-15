import { useMemo } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Skeleton } from "~/shared/ui";
import { useGetCategoryDistributionQuery } from "~/entities/campaign";

function CategoryTooltip({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; payload: { color: string } }> }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
      <div className="flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: payload[0].payload.color }} />
        <p className="text-sm font-semibold text-gray-900 dark:text-white">{payload[0].name}</p>
      </div>
      <p className="mt-0.5 text-xs text-gray-500 dark:text-slate-400">{payload[0].value}% of all campaigns</p>
    </div>
  );
}

export function CampaignCategories() {
  const { data, isLoading, isError } = useGetCategoryDistributionQuery();
  const chartData = useMemo(() => data ?? [], [data]);

  return (
    <Card>
      <CardHeader className="pb-1">
        <CardTitle>Campaign Categories</CardTitle>
        <CardDescription className="mt-0.5">Distribution by type</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex flex-col items-center gap-4">
            <Skeleton className="h-[180px] w-[180px] rounded-full" />
            <div className="w-full space-y-2.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-4 w-full" />
              ))}
            </div>
          </div>
        ) : isError ? (
          <div className="flex h-[300px] items-center justify-center text-sm text-red-500">
            Failed to load data
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <ResponsiveContainer width="100%" height={192}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={4}
                  dataKey="value"
                  strokeWidth={0}
                  cornerRadius={3}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CategoryTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-1 grid w-full grid-cols-2 gap-x-8 gap-y-2.5">
              {chartData.map((item) => (
                <div key={item.name} className="flex items-center gap-2.5">
                  <div className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-[13px] text-gray-500 dark:text-slate-400">{item.name}</span>
                  <span className="ml-auto text-[13px] font-semibold text-gray-900 dark:text-white">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
