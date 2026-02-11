import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
import { Search, Users, Filter, ArrowUpDown, Mail, Phone } from "lucide-react";
import { SiFacebook, SiLinkedin, SiX, SiInstagram } from "react-icons/si";
import type { Lead, Campaign } from "@shared/schema";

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
    >
      {grade}
    </span>
  );
}

function ConfidenceBar({ score }: { score: number }) {
  const getColor = () => {
    if (score >= 80) return "bg-emerald-500";
    if (score >= 60) return "bg-blue-500";
    if (score >= 40) return "bg-amber-500";
    return "bg-red-500";
  };

  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full rounded-full ${getColor()}`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className="text-xs text-muted-foreground tabular-nums w-8">{score}%</span>
    </div>
  );
}

export default function Leads() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(location.split("?")[1] || "");
  const campaignIdFilter = searchParams.get("campaignId") || "all";

  const [searchQuery, setSearchQuery] = useState("");
  const [gradeFilter, setGradeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [campaignFilter, setCampaignFilter] = useState(campaignIdFilter);
  const [sortBy, setSortBy] = useState<"confidence" | "name" | "date">("confidence");

  const { data: leads, isLoading: leadsLoading } = useQuery<Lead[]>({
    queryKey: ["/api/leads"],
  });

  const { data: campaigns } = useQuery<Campaign[]>({
    queryKey: ["/api/campaigns"],
  });

  const filteredLeads = leads
    ?.filter((lead) => {
      const matchesSearch =
        lead.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (lead.email && lead.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (lead.company && lead.company.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesGrade = gradeFilter === "all" || lead.grade === gradeFilter;
      const matchesStatus = statusFilter === "all" || lead.status === statusFilter;
      const matchesCampaign = campaignFilter === "all" || lead.campaignId === campaignFilter;
      return matchesSearch && matchesGrade && matchesStatus && matchesCampaign;
    })
    .sort((a, b) => {
      if (sortBy === "confidence") return b.confidenceScore - a.confidenceScore;
      if (sortBy === "name") return a.fullName.localeCompare(b.fullName);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const getCampaignName = (id: string) =>
    campaigns?.find((c) => c.id === id)?.name || "Unknown";

  return (
    <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-page-title">
          Leads
        </h1>
        <p className="text-sm text-muted-foreground">
          Browse and manage your generated leads across all campaigns
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, email, or company..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search-leads"
          />
        </div>
        <Select value={campaignFilter} onValueChange={setCampaignFilter}>
          <SelectTrigger className="w-full sm:w-44" data-testid="select-campaign-filter">
            <SelectValue placeholder="Campaign" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Campaigns</SelectItem>
            {campaigns?.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={gradeFilter} onValueChange={setGradeFilter}>
          <SelectTrigger className="w-full sm:w-32" data-testid="select-grade-filter">
            <SelectValue placeholder="Grade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Grades</SelectItem>
            <SelectItem value="A+">A+</SelectItem>
            <SelectItem value="A">A</SelectItem>
            <SelectItem value="B">B</SelectItem>
            <SelectItem value="C">C</SelectItem>
            <SelectItem value="D">D</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-36" data-testid="select-lead-status-filter">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="contacted">Contacted</SelectItem>
            <SelectItem value="qualified">Qualified</SelectItem>
            <SelectItem value="converted">Converted</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {leadsLoading ? (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-9 w-9 rounded-full" />
                  <div className="flex-1 space-y-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                  <Skeleton className="h-6 w-16" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : filteredLeads && filteredLeads.length > 0 ? (
        <Card>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[200px]">Lead</TableHead>
                  <TableHead className="min-w-[150px]">Company</TableHead>
                  <TableHead className="min-w-[120px]">Campaign</TableHead>
                  <TableHead className="min-w-[80px]">Grade</TableHead>
                  <TableHead className="min-w-[120px]">Confidence</TableHead>
                  <TableHead className="min-w-[80px]">Platforms</TableHead>
                  <TableHead className="min-w-[90px]">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLeads.map((lead) => (
                  <TableRow
                    key={lead.id}
                    className="cursor-pointer"
                    data-testid={`row-lead-${lead.id}`}
                  >
                    <TableCell>
                      <Link
                        href={`/leads/${lead.id}`}
                        className="flex items-center gap-3"
                        data-testid={`link-lead-${lead.id}`}
                      >
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted text-xs font-medium text-muted-foreground shrink-0">
                          {lead.fullName
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{lead.fullName}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {lead.email || lead.jobTitle || ""}
                          </p>
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground truncate">
                        {lead.company || "-"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs truncate max-w-[120px]">
                        {getCampaignName(lead.campaignId)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <GradeIndicator grade={lead.grade} />
                    </TableCell>
                    <TableCell>
                      <ConfidenceBar score={lead.confidenceScore} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {lead.facebookUrl && (
                          <SiFacebook className="h-3.5 w-3.5 text-muted-foreground" />
                        )}
                        {lead.linkedinUrl && (
                          <SiLinkedin className="h-3.5 w-3.5 text-muted-foreground" />
                        )}
                        {lead.twitterUrl && (
                          <SiX className="h-3.5 w-3.5 text-muted-foreground" />
                        )}
                        {lead.instagramUrl && (
                          <SiInstagram className="h-3.5 w-3.5 text-muted-foreground" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={`text-xs ${
                          lead.status === "converted"
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                            : lead.status === "qualified"
                              ? "bg-blue-500/15 text-blue-700 dark:text-blue-400"
                              : lead.status === "contacted"
                                ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                                : ""
                        }`}
                      >
                        {lead.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Users className="h-12 w-12 text-muted-foreground/30 mb-4" />
            <h3 className="text-lg font-medium mb-1">No leads found</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {searchQuery || gradeFilter !== "all" || statusFilter !== "all"
                ? "Try adjusting your filters"
                : "Create a campaign and scan niche leaders to generate leads"}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
