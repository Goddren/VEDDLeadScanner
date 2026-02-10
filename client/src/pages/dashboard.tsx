import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  Target,
  Users,
  MessageSquare,
  TrendingUp,
  ArrowRight,
  Star,
  Clock,
} from "lucide-react";
import type { Campaign, Lead, OutreachMessage } from "@shared/schema";

function StatCard({
  title,
  value,
  icon: Icon,
  subtitle,
  loading,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
  subtitle?: string;
  loading?: boolean;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10">
          <Icon className="h-4 w-4 text-primary" />
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <>
            <div className="text-2xl font-bold" data-testid={`text-stat-${title.toLowerCase().replace(/\s/g, "-")}`}>
              {value}
            </div>
            {subtitle && (
              <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

function GradeIndicator({ grade }: { grade: string }) {
  const colors: Record<string, string> = {
    "A+": "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
    A: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
    B: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
    C: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    D: "bg-orange-500/15 text-orange-700 dark:text-orange-400",
    F: "bg-red-500/15 text-red-700 dark:text-red-400",
  };
  return (
    <span
      className={`inline-flex items-center justify-center w-7 h-7 rounded-md text-xs font-bold ${colors[grade] || colors.C}`}
      data-testid={`text-grade-${grade}`}
    >
      {grade}
    </span>
  );
}

export default function Dashboard() {
  const { data: campaigns, isLoading: campaignsLoading } = useQuery<Campaign[]>({
    queryKey: ["/api/campaigns"],
  });

  const { data: leads, isLoading: leadsLoading } = useQuery<Lead[]>({
    queryKey: ["/api/leads"],
  });

  const { data: outreach, isLoading: outreachLoading } = useQuery<OutreachMessage[]>({
    queryKey: ["/api/outreach"],
  });

  const loading = campaignsLoading || leadsLoading || outreachLoading;

  const activeCampaigns = campaigns?.filter((c) => c.status === "active").length || 0;
  const totalLeads = leads?.length || 0;
  const hotLeads = leads?.filter((l) => l.grade === "A+" || l.grade === "A").length || 0;
  const sentMessages = outreach?.filter((o) => o.status === "sent").length || 0;

  const recentLeads = leads?.slice(0, 5) || [];
  const recentCampaigns = campaigns?.slice(0, 3) || [];

  return (
    <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold" data-testid="text-page-title">
          Dashboard
        </h1>
        <p className="text-sm text-muted-foreground">
          Overview of your lead generation pipeline
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Campaigns"
          value={activeCampaigns}
          icon={Target}
          subtitle={`${campaigns?.length || 0} total campaigns`}
          loading={loading}
        />
        <StatCard
          title="Total Leads"
          value={totalLeads}
          icon={Users}
          subtitle={`${hotLeads} hot leads`}
          loading={loading}
        />
        <StatCard
          title="Messages Sent"
          value={sentMessages}
          icon={MessageSquare}
          subtitle={`${outreach?.length || 0} total outreach`}
          loading={loading}
        />
        <StatCard
          title="Avg Confidence"
          value={
            leads && leads.length > 0
              ? `${Math.round(leads.reduce((a, l) => a + l.confidenceScore, 0) / leads.length)}%`
              : "0%"
          }
          icon={TrendingUp}
          subtitle="Lead quality score"
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-base">Recent Leads</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/leads" data-testid="link-view-all-leads">
                  View All <ArrowRight className="ml-1 h-3 w-3" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-3">
                      <Skeleton className="h-9 w-9 rounded-full" />
                      <div className="flex-1 space-y-1.5">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-48" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : recentLeads.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Users className="h-10 w-10 text-muted-foreground/40 mb-3" />
                  <p className="text-sm text-muted-foreground">
                    No leads yet. Create a campaign to start generating leads.
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  {recentLeads.map((lead) => (
                    <Link
                      key={lead.id}
                      href={`/leads/${lead.id}`}
                      className="flex items-center gap-3 p-2 rounded-md hover-elevate cursor-pointer"
                      data-testid={`link-lead-${lead.id}`}
                    >
                      <div className="flex items-center justify-center w-9 h-9 rounded-full bg-muted text-xs font-medium text-muted-foreground shrink-0">
                        {lead.fullName
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {lead.fullName}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {lead.jobTitle
                            ? `${lead.jobTitle}${lead.company ? ` at ${lead.company}` : ""}`
                            : lead.email || "No details"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <GradeIndicator grade={lead.grade} />
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {lead.confidenceScore}%
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-base">Active Campaigns</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/campaigns" data-testid="link-view-all-campaigns">
                  View All <ArrowRight className="ml-1 h-3 w-3" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <div key={i} className="space-y-1.5">
                      <Skeleton className="h-4 w-28" />
                      <Skeleton className="h-3 w-40" />
                    </div>
                  ))}
                </div>
              ) : recentCampaigns.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <Target className="h-8 w-8 text-muted-foreground/40 mb-2" />
                  <p className="text-sm text-muted-foreground">
                    No campaigns yet
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentCampaigns.map((campaign) => (
                    <Link
                      key={campaign.id}
                      href={`/campaigns/${campaign.id}`}
                      className="block p-2 rounded-md hover-elevate cursor-pointer"
                      data-testid={`link-campaign-${campaign.id}`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <p className="text-sm font-medium truncate">
                          {campaign.name}
                        </p>
                        <Badge variant="secondary" className="text-xs shrink-0">
                          {campaign.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {campaign.niche}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href="/campaigns?new=true" data-testid="button-new-campaign-quick">
                  <Target className="mr-2 h-4 w-4" /> New Campaign
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href="/leads" data-testid="button-view-leads-quick">
                  <Star className="mr-2 h-4 w-4" /> View Hot Leads
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href="/outreach" data-testid="button-outreach-quick">
                  <Clock className="mr-2 h-4 w-4" /> Pending Outreach
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
