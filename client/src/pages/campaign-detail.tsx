import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState } from "react";
import {
  ArrowLeft,
  Users,
  UserPlus,
  BarChart3,
  Globe,
  Target,
} from "lucide-react";
import { SiFacebook, SiLinkedin, SiX, SiInstagram } from "react-icons/si";
import type { Campaign, Lead, NicheLeader } from "@shared/schema";

const leaderFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  platform: z.string().min(1, "Platform is required"),
  profileUrl: z.string().url("Must be a valid URL"),
  followerCount: z.number().min(0).default(0),
});

type LeaderFormData = z.infer<typeof leaderFormSchema>;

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

export default function CampaignDetail() {
  const params = useParams<{ id: string }>();
  const [leaderDialogOpen, setLeaderDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: campaign, isLoading: campaignLoading } = useQuery<Campaign>({
    queryKey: ["/api/campaigns", params.id],
  });

  const { data: leads, isLoading: leadsLoading } = useQuery<Lead[]>({
    queryKey: ["/api/leads", `?campaignId=${params.id}`],
  });

  const { data: leaders, isLoading: leadersLoading } = useQuery<NicheLeader[]>({
    queryKey: ["/api/niche-leaders", `?campaignId=${params.id}`],
  });

  const form = useForm<LeaderFormData>({
    resolver: zodResolver(leaderFormSchema),
    defaultValues: {
      name: "",
      platform: "facebook",
      profileUrl: "",
      followerCount: 0,
    },
  });

  const addLeaderMutation = useMutation({
    mutationFn: async (data: LeaderFormData) => {
      const res = await apiRequest("POST", "/api/niche-leaders", {
        ...data,
        campaignId: params.id,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/niche-leaders"] });
      setLeaderDialogOpen(false);
      form.reset();
      toast({ title: "Leader added", description: "Niche leader has been added for scanning." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const scanMutation = useMutation({
    mutationFn: async (leaderId: string) => {
      const res = await apiRequest("POST", `/api/niche-leaders/${leaderId}/scan`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/niche-leaders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
      toast({ title: "Scan complete", description: "New leads have been discovered." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const platformIcons: Record<string, React.ReactNode> = {
    facebook: <SiFacebook className="h-4 w-4" />,
    linkedin: <SiLinkedin className="h-4 w-4" />,
    twitter: <SiX className="h-4 w-4" />,
    instagram: <SiInstagram className="h-4 w-4" />,
  };

  if (campaignLoading) {
    return (
      <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <Skeleton className="h-6 w-20" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="flex flex-col items-center justify-center p-6 gap-4">
        <Target className="h-12 w-12 text-muted-foreground/30" />
        <p className="text-muted-foreground">Campaign not found</p>
        <Button variant="outline" asChild>
          <Link href="/campaigns">Back to Campaigns</Link>
        </Button>
      </div>
    );
  }

  const campaignLeads = leads || [];
  const hotLeads = campaignLeads.filter((l) => l.grade === "A+" || l.grade === "A").length;
  const avgConfidence =
    campaignLeads.length > 0
      ? Math.round(
          campaignLeads.reduce((a, l) => a + l.confidenceScore, 0) / campaignLeads.length
        )
      : 0;

  return (
    <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/campaigns" data-testid="button-back-campaigns">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold truncate" data-testid="text-campaign-name">
              {campaign.name}
            </h1>
            <Badge variant="secondary">{campaign.status}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">{campaign.niche}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-lead-count">{campaignLeads.length}</p>
                <p className="text-xs text-muted-foreground">Total Leads</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-md bg-emerald-500/10">
                <Target className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{hotLeads}</p>
                <p className="text-xs text-muted-foreground">Hot Leads (A/A+)</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-md bg-blue-500/10">
                <BarChart3 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{avgConfidence}%</p>
                <p className="text-xs text-muted-foreground">Avg Confidence</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-base">Niche Leaders</CardTitle>
            <Button
              size="sm"
              onClick={() => setLeaderDialogOpen(true)}
              data-testid="button-add-leader"
            >
              <UserPlus className="mr-1 h-3.5 w-3.5" /> Add Leader
            </Button>
          </CardHeader>
          <CardContent>
            {leadersLoading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : leaders && leaders.length > 0 ? (
              <div className="space-y-2">
                {leaders.map((leader) => (
                  <div
                    key={leader.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-md bg-muted/50"
                    data-testid={`card-leader-${leader.id}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-muted-foreground">
                        {platformIcons[leader.platform]}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{leader.name}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {leader.followerCount?.toLocaleString()} followers
                          {leader.leadsFound ? ` | ${leader.leadsFound} leads found` : ""}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => scanMutation.mutate(leader.id)}
                      disabled={scanMutation.isPending}
                      data-testid={`button-scan-${leader.id}`}
                    >
                      Scan
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Globe className="h-8 w-8 text-muted-foreground/30 mb-2" />
                <p className="text-sm text-muted-foreground">
                  Add niche leaders to scan their followers
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-base">Top Leads</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/leads?campaignId=${params.id}`} data-testid="link-view-campaign-leads">
                View All
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {leadsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : campaignLeads.length > 0 ? (
              <div className="space-y-1">
                {campaignLeads
                  .sort((a, b) => b.confidenceScore - a.confidenceScore)
                  .slice(0, 5)
                  .map((lead) => (
                    <Link
                      key={lead.id}
                      href={`/leads/${lead.id}`}
                      className="flex items-center gap-3 p-2 rounded-md hover-elevate cursor-pointer"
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
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{lead.fullName}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {lead.jobTitle || lead.email || "No details"}
                        </p>
                      </div>
                      <GradeIndicator grade={lead.grade} />
                    </Link>
                  ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Users className="h-8 w-8 text-muted-foreground/30 mb-2" />
                <p className="text-sm text-muted-foreground">
                  No leads yet. Scan niche leaders to discover leads.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={leaderDialogOpen} onOpenChange={setLeaderDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Niche Leader</DialogTitle>
            <DialogDescription>
              Add a social media influencer or leader in the {campaign.niche} niche to scan their followers.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit((data) => addLeaderMutation.mutate(data))}
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Leader Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Gary Vaynerchuk" {...field} data-testid="input-leader-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="platform"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Platform</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-leader-platform">
                          <SelectValue placeholder="Select platform" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="facebook">Facebook</SelectItem>
                        <SelectItem value="linkedin">LinkedIn</SelectItem>
                        <SelectItem value="twitter">X (Twitter)</SelectItem>
                        <SelectItem value="instagram">Instagram</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="profileUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Profile URL</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="https://facebook.com/username"
                        {...field}
                        data-testid="input-leader-url"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="followerCount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Follower Count (approx)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        data-testid="input-leader-followers"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLeaderDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={addLeaderMutation.isPending}
                  data-testid="button-submit-leader"
                >
                  {addLeaderMutation.isPending ? "Adding..." : "Add Leader"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
