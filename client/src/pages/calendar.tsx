import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CalendarDays, ChevronLeft, ChevronRight, Users, Activity, TrendingUp } from "lucide-react";
import { SiFacebook, SiLinkedin, SiX, SiInstagram } from "react-icons/si";
import { Link } from "wouter";
import type { Campaign } from "@shared/schema";

interface DailyActivity {
  total: number;
  facebook: number;
  linkedin: number;
  twitter: number;
  instagram: number;
}

interface LeadRecommendation {
  leadId: string;
  leadName: string;
  company: string | null;
  grade: string;
  avatarUrl: string | null;
  platformStats: { facebook: number; linkedin: number; twitter: number; instagram: number };
  totalActivity: number;
  bestPlatform: string | null;
  recommendedPlatform: string;
  hasProfile: { facebook: boolean; linkedin: boolean; twitter: boolean; instagram: boolean };
}

interface CalendarData {
  dailyActivity: Record<string, DailyActivity>;
  leadRecommendations: LeadRecommendation[];
  platformTotals: { facebook: number; linkedin: number; twitter: number; instagram: number };
  totalEvents: number;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function getMonthDays(year: number, month: number) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);
  return days;
}

function getActivityLevel(count: number): string {
  if (count === 0) return "bg-muted";
  if (count <= 2) return "bg-emerald-200 dark:bg-emerald-900";
  if (count <= 5) return "bg-emerald-400 dark:bg-emerald-700";
  if (count <= 10) return "bg-emerald-500 dark:bg-emerald-600";
  return "bg-emerald-600 dark:bg-emerald-500";
}

const platformIcon = (platform: string, className?: string) => {
  switch (platform) {
    case "facebook": return <SiFacebook className={className || "w-4 h-4"} />;
    case "linkedin": return <SiLinkedin className={className || "w-4 h-4"} />;
    case "twitter": return <SiX className={className || "w-4 h-4"} />;
    case "instagram": return <SiInstagram className={className || "w-4 h-4"} />;
    default: return null;
  }
};

const platformLabel = (platform: string) => {
  switch (platform) {
    case "facebook": return "Facebook";
    case "linkedin": return "LinkedIn";
    case "twitter": return "X (Twitter)";
    case "instagram": return "Instagram";
    default: return platform;
  }
};

export default function CalendarPage() {
  const now = new Date();
  const [currentMonth, setCurrentMonth] = useState(now.getMonth());
  const [currentYear, setCurrentYear] = useState(now.getFullYear());
  const [campaignFilter, setCampaignFilter] = useState<string>("all");

  const { data: campaigns } = useQuery<Campaign[]>({
    queryKey: ["/api/campaigns"],
  });

  const calendarUrl = campaignFilter !== "all"
    ? `/api/calendar-activity?campaignId=${campaignFilter}`
    : "/api/calendar-activity";
  const { data: calendarData, isLoading } = useQuery<CalendarData>({
    queryKey: [calendarUrl],
  });

  const days = useMemo(() => getMonthDays(currentYear, currentMonth), [currentYear, currentMonth]);

  const getDateKey = (day: number) => {
    const m = String(currentMonth + 1).padStart(2, "0");
    const d = String(day).padStart(2, "0");
    return `${currentYear}-${m}-${d}`;
  };

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(y => y - 1); }
    else setCurrentMonth(m => m - 1);
  };

  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(y => y + 1); }
    else setCurrentMonth(m => m + 1);
  };

  const monthActivityTotal = useMemo(() => {
    if (!calendarData?.dailyActivity) return 0;
    return Object.entries(calendarData.dailyActivity)
      .filter(([key]) => key.startsWith(`${currentYear}-${String(currentMonth + 1).padStart(2, "0")}`))
      .reduce((sum, [, val]) => sum + val.total, 0);
  }, [calendarData, currentYear, currentMonth]);

  const topPlatform = useMemo(() => {
    if (!calendarData?.platformTotals) return null;
    const { facebook, linkedin, twitter, instagram } = calendarData.platformTotals;
    if (facebook === 0 && linkedin === 0 && twitter === 0 && instagram === 0) return null;
    const entries = [
      { name: "facebook", count: facebook },
      { name: "linkedin", count: linkedin },
      { name: "twitter", count: twitter },
      { name: "instagram", count: instagram },
    ];
    return entries.sort((a, b) => b.count - a.count)[0].name;
  }, [calendarData]);

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Activity Calendar</h1>
          <p className="text-sm text-muted-foreground">
            Track engagement activity and find which platforms your leads prefer
          </p>
        </div>
        <Select value={campaignFilter} onValueChange={setCampaignFilter}>
          <SelectTrigger className="w-[200px]" data-testid="select-campaign-filter">
            <SelectValue placeholder="All Campaigns" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Campaigns</SelectItem>
            {campaigns?.map(c => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Total Activities</p>
                <p className="text-2xl font-bold" data-testid="text-total-activities">
                  {calendarData?.totalEvents || 0}
                </p>
              </div>
              <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10 shrink-0">
                <Activity className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Leads Analyzed</p>
                <p className="text-2xl font-bold" data-testid="text-leads-analyzed">
                  {calendarData?.leadRecommendations?.length || 0}
                </p>
              </div>
              <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10 shrink-0">
                <Users className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Top Platform</p>
                <div className="flex items-center gap-2">
                  <p className="text-2xl font-bold" data-testid="text-top-platform">
                    {topPlatform ? platformLabel(topPlatform) : "N/A"}
                  </p>
                  {topPlatform && platformIcon(topPlatform, "w-5 h-5 text-muted-foreground")}
                </div>
              </div>
              <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10 shrink-0">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5" />
              {MONTHS[currentMonth]} {currentYear}
            </CardTitle>
            <div className="flex items-center gap-1">
              <Button size="icon" variant="ghost" onClick={prevMonth} data-testid="button-prev-month">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button size="icon" variant="ghost" onClick={nextMonth} data-testid="button-next-month">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1 mb-2">
              {DAYS.map(day => (
                <div key={day} className="text-center text-xs font-medium text-muted-foreground py-1">
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1" data-testid="calendar-grid">
              {days.map((day, idx) => {
                if (day === null) {
                  return <div key={`empty-${idx}`} className="aspect-square" />;
                }
                const dateKey = getDateKey(day);
                const activity = calendarData?.dailyActivity[dateKey];
                const count = activity?.total || 0;
                const isToday = day === now.getDate() && currentMonth === now.getMonth() && currentYear === now.getFullYear();

                return (
                  <Tooltip key={dateKey}>
                    <TooltipTrigger asChild>
                      <div
                        className={`aspect-square rounded-md flex items-center justify-center text-xs relative cursor-default transition-colors ${getActivityLevel(count)} ${isToday ? "ring-2 ring-primary" : ""}`}
                        data-testid={`calendar-day-${day}`}
                      >
                        <span className={count > 0 ? "font-semibold text-foreground" : "text-muted-foreground"}>
                          {day}
                        </span>
                        {count > 0 && (
                          <span className="absolute bottom-0.5 right-1 text-[9px] font-bold text-foreground/70">
                            {count}
                          </span>
                        )}
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <div className="text-xs space-y-1">
                        <p className="font-medium">{MONTHS[currentMonth]} {day}, {currentYear}</p>
                        {count === 0 ? (
                          <p className="text-muted-foreground">No activity</p>
                        ) : (
                          <>
                            <p>{count} total activities</p>
                            {activity!.facebook > 0 && <p>Facebook: {activity!.facebook}</p>}
                            {activity!.linkedin > 0 && <p>LinkedIn: {activity!.linkedin}</p>}
                            {activity!.twitter > 0 && <p>X: {activity!.twitter}</p>}
                            {activity!.instagram > 0 && <p>Instagram: {activity!.instagram}</p>}
                          </>
                        )}
                      </div>
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
            <div className="flex items-center justify-between gap-3 mt-4 pt-3 border-t flex-wrap">
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">Less</span>
                <div className="flex gap-1">
                  <div className="w-4 h-4 rounded-sm bg-muted" />
                  <div className="w-4 h-4 rounded-sm bg-emerald-200 dark:bg-emerald-900" />
                  <div className="w-4 h-4 rounded-sm bg-emerald-400 dark:bg-emerald-700" />
                  <div className="w-4 h-4 rounded-sm bg-emerald-500 dark:bg-emerald-600" />
                  <div className="w-4 h-4 rounded-sm bg-emerald-600 dark:bg-emerald-500" />
                </div>
                <span className="text-xs text-muted-foreground">More</span>
              </div>
              <p className="text-xs text-muted-foreground" data-testid="text-month-total">
                {monthActivityTotal} activities this month
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Platform Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {(["facebook", "linkedin", "twitter", "instagram"] as const).map(platform => {
              const count = calendarData?.platformTotals[platform] || 0;
              const total = calendarData?.totalEvents || 1;
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;

              return (
                <div key={platform} className="space-y-1.5" data-testid={`platform-stat-${platform}`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {platformIcon(platform, "w-4 h-4 text-muted-foreground")}
                      <span className="text-sm font-medium">{platformLabel(platform)}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{count} ({pct}%)</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        platform === "facebook" ? "bg-blue-500" :
                        platform === "linkedin" ? "bg-sky-600" :
                        platform === "instagram" ? "bg-pink-500" :
                        "bg-neutral-700 dark:bg-neutral-300"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {calendarData?.totalEvents === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No activity data yet. Scan some leaders or social posts to generate engagement events.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Lead Platform Recommendations
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Best platform to reach each lead based on their past engagement activity
          </p>
        </CardHeader>
        <CardContent>
          {(!calendarData?.leadRecommendations || calendarData.leadRecommendations.length === 0) ? (
            <div className="text-center py-8">
              <Users className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground">
                No lead activity data yet. Run some scans or fire automation rules to build activity history.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Lead</TableHead>
                    <TableHead className="text-center">
                      <div className="flex items-center justify-center gap-1"><SiFacebook className="w-3.5 h-3.5" /> FB</div>
                    </TableHead>
                    <TableHead className="text-center">
                      <div className="flex items-center justify-center gap-1"><SiLinkedin className="w-3.5 h-3.5" /> LI</div>
                    </TableHead>
                    <TableHead className="text-center">
                      <div className="flex items-center justify-center gap-1"><SiX className="w-3.5 h-3.5" /> X</div>
                    </TableHead>
                    <TableHead className="text-center">
                      <div className="flex items-center justify-center gap-1"><SiInstagram className="w-3.5 h-3.5" /> IG</div>
                    </TableHead>
                    <TableHead>Most Active</TableHead>
                    <TableHead>Recommended</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {calendarData.leadRecommendations.slice(0, 20).map((rec) => (
                    <TableRow key={rec.leadId} data-testid={`row-lead-${rec.leadId}`}>
                      <TableCell>
                        <Link href={`/leads/${rec.leadId}`}>
                          <div className="flex items-center gap-2" data-testid={`link-lead-${rec.leadId}`}>
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted shrink-0">
                              <span className="text-xs font-medium text-muted-foreground">
                                {rec.leadName.split(" ").map(n => n[0]).join("").slice(0, 2)}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate">{rec.leadName}</p>
                              {rec.company && (
                                <p className="text-xs text-muted-foreground truncate">{rec.company}</p>
                              )}
                            </div>
                            <Badge variant="outline" className="ml-1 shrink-0">{rec.grade}</Badge>
                          </div>
                        </Link>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={`text-sm font-medium ${rec.bestPlatform === "facebook" ? "text-blue-600 dark:text-blue-400 font-bold" : "text-muted-foreground"}`}>
                          {rec.platformStats.facebook}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={`text-sm font-medium ${rec.bestPlatform === "linkedin" ? "text-sky-600 dark:text-sky-400 font-bold" : "text-muted-foreground"}`}>
                          {rec.platformStats.linkedin}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={`text-sm font-medium ${rec.bestPlatform === "twitter" ? "text-foreground font-bold" : "text-muted-foreground"}`}>
                          {rec.platformStats.twitter}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={`text-sm font-medium ${rec.bestPlatform === "instagram" ? "text-pink-600 dark:text-pink-400 font-bold" : "text-muted-foreground"}`}>
                          {rec.platformStats.instagram}
                        </span>
                      </TableCell>
                      <TableCell>
                        {rec.bestPlatform ? (
                          <div className="flex items-center gap-1.5">
                            {platformIcon(rec.bestPlatform, "w-4 h-4")}
                            <span className="text-sm">{platformLabel(rec.bestPlatform)}</span>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">--</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="gap-1" data-testid={`badge-recommended-${rec.leadId}`}>
                          {platformIcon(rec.recommendedPlatform, "w-3 h-3")}
                          {platformLabel(rec.recommendedPlatform)}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
