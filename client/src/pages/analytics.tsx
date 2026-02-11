import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  BarChart3,
  Users,
  Target,
  TrendingUp,
  MessageSquare,
  Zap,
} from "lucide-react";
import { SiFacebook, SiLinkedin, SiX, SiInstagram } from "react-icons/si";
import type { Campaign, Lead, OutreachMessage } from "@shared/schema";

function MetricCard({
  label,
  value,
  change,
  icon: Icon,
  loading,
}: {
  label: string;
  value: string | number;
  change?: string;
  icon: React.ElementType;
  loading?: boolean;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        {loading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-8 w-16" />
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground mb-1">{label}</p>
              <p className="text-2xl font-bold">{value}</p>
              {change && (
                <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {change}
                </p>
              )}
            </div>
            <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10 shrink-0">
              <Icon className="h-5 w-5 text-primary" />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Analytics() {
  const { data: campaigns, isLoading: cl } = useQuery<Campaign[]>({
    queryKey: ["/api/campaigns"],
  });

  const { data: leads, isLoading: ll } = useQuery<Lead[]>({
    queryKey: ["/api/leads"],
  });

  const { data: outreach, isLoading: ol } = useQuery<OutreachMessage[]>({
    queryKey: ["/api/outreach"],
  });

  const loading = cl || ll || ol;

  const gradeDistribution = ["A+", "A", "B", "C", "D"].map((grade) => ({
    grade,
    count: leads?.filter((l) => l.grade === grade).length || 0,
  }));

  const maxGradeCount = Math.max(...gradeDistribution.map((g) => g.count), 1);

  const platformStats = ["facebook", "linkedin", "twitter", "instagram"].map((platform) => ({
    platform,
    leads:
      leads?.filter(
        (l) =>
          (platform === "facebook" && l.facebookUrl) ||
          (platform === "linkedin" && l.linkedinUrl) ||
          (platform === "twitter" && l.twitterUrl) ||
          (platform === "instagram" && l.instagramUrl)
      ).length || 0,
    outreach: outreach?.filter((o) => o.platform === platform).length || 0,
  }));

  const statusDistribution = ["new", "contacted", "qualified", "converted"].map(
    (status) => ({
      status,
      count: leads?.filter((l) => l.status === status).length || 0,
    })
  );

  const totalLeads = leads?.length || 0;
  const maxStatusCount = Math.max(...statusDistribution.map((s) => s.count), 1);

  const campaignPerformance = campaigns?.map((c) => {
    const campaignLeads = leads?.filter((l) => l.campaignId === c.id) || [];
    const avgScore =
      campaignLeads.length > 0
        ? Math.round(
            campaignLeads.reduce((a, l) => a + l.confidenceScore, 0) / campaignLeads.length
          )
        : 0;
    return {
      ...c,
      leadCount: campaignLeads.length,
      avgScore,
      hotLeads: campaignLeads.filter((l) => l.grade === "A+" || l.grade === "A").length,
    };
  });

  const gradeColors: Record<string, string> = {
    "A+": "bg-emerald-500",
    A: "bg-emerald-400",
    B: "bg-blue-500",
    C: "bg-amber-500",
    D: "bg-orange-500",
  };

  const statusColors: Record<string, string> = {
    new: "bg-blue-500",
    contacted: "bg-amber-500",
    qualified: "bg-purple-500",
    converted: "bg-emerald-500",
  };

  const platformIcons: Record<string, React.ReactNode> = {
    facebook: <SiFacebook className="h-4 w-4" />,
    linkedin: <SiLinkedin className="h-4 w-4" />,
    twitter: <SiX className="h-4 w-4" />,
    instagram: <SiInstagram className="h-4 w-4" />,
  };

  const conversionRate =
    totalLeads > 0
      ? Math.round(
          ((leads?.filter((l) => l.status === "converted").length || 0) / totalLeads) * 100
        )
      : 0;

  const avgConfidence =
    totalLeads > 0
      ? Math.round(leads!.reduce((a, l) => a + l.confidenceScore, 0) / totalLeads)
      : 0;

  return (
    <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-page-title">
          Analytics
        </h1>
        <p className="text-sm text-muted-foreground">
          Performance metrics and insights for your lead generation
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Total Leads"
          value={totalLeads}
          icon={Users}
          loading={loading}
        />
        <MetricCard
          label="Avg Confidence"
          value={`${avgConfidence}%`}
          icon={TrendingUp}
          loading={loading}
        />
        <MetricCard
          label="Conversion Rate"
          value={`${conversionRate}%`}
          icon={Zap}
          loading={loading}
        />
        <MetricCard
          label="Total Outreach"
          value={outreach?.length || 0}
          icon={MessageSquare}
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Lead Grade Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-6 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {gradeDistribution.map(({ grade, count }) => (
                  <div key={grade} className="flex items-center gap-3">
                    <span className="w-6 text-sm font-bold text-center">{grade}</span>
                    <div className="flex-1 h-6 bg-muted rounded-md overflow-hidden">
                      <div
                        className={`h-full rounded-md ${gradeColors[grade] || "bg-muted"} transition-all duration-500`}
                        style={{
                          width: `${(count / maxGradeCount) * 100}%`,
                          minWidth: count > 0 ? "8px" : "0px",
                        }}
                      />
                    </div>
                    <span className="w-8 text-sm text-muted-foreground text-right tabular-nums">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Lead Status Pipeline</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-6 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {statusDistribution.map(({ status, count }) => (
                  <div key={status} className="flex items-center gap-3">
                    <span className="w-20 text-sm capitalize">{status}</span>
                    <div className="flex-1 h-6 bg-muted rounded-md overflow-hidden">
                      <div
                        className={`h-full rounded-md ${statusColors[status] || "bg-muted"} transition-all duration-500`}
                        style={{
                          width: `${(count / maxStatusCount) * 100}%`,
                          minWidth: count > 0 ? "8px" : "0px",
                        }}
                      />
                    </div>
                    <span className="w-8 text-sm text-muted-foreground text-right tabular-nums">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Platform Performance</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {platformStats.map(({ platform, leads: leadCount, outreach: outreachCount }) => (
                  <div
                    key={platform}
                    className="flex items-center gap-4 p-3 rounded-md bg-muted/50"
                  >
                    <span className="text-muted-foreground">
                      {platformIcons[platform]}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium capitalize">{platform === "twitter" ? "X (Twitter)" : platform === "instagram" ? "Instagram" : platform}</p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-muted-foreground">
                          {leadCount} leads
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {outreachCount} messages
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Campaign Performance</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : campaignPerformance && campaignPerformance.length > 0 ? (
              <div className="space-y-3">
                {campaignPerformance
                  .sort((a, b) => b.avgScore - a.avgScore)
                  .map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-md bg-muted/50"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{c.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {c.leadCount} leads | {c.hotLeads} hot
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-bold">{c.avgScore}%</p>
                        <p className="text-xs text-muted-foreground">avg score</p>
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <BarChart3 className="h-8 w-8 text-muted-foreground/30 mb-2" />
                <p className="text-sm text-muted-foreground">No campaign data yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
