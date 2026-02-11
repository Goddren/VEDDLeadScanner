import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Plus,
  Search,
  Target,
  Users,
  Calendar,
  MoreHorizontal,
} from "lucide-react";
import { SiFacebook, SiLinkedin, SiX, SiInstagram } from "react-icons/si";
import type { Campaign, Lead } from "@shared/schema";

const campaignFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  niche: z.string().min(1, "Niche is required"),
  description: z.string().optional(),
  platforms: z.array(z.string()).min(1, "Select at least one platform"),
  targetLeadCount: z.number().min(1).max(10000).default(100),
  status: z.string().default("active"),
});

type CampaignFormData = z.infer<typeof campaignFormSchema>;

function CampaignCard({ campaign, leadCount }: { campaign: Campaign; leadCount: number }) {
  const statusColors: Record<string, string> = {
    active: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
    paused: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    completed: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
    archived: "bg-muted text-muted-foreground",
  };

  const platformIcons: Record<string, React.ReactNode> = {
    facebook: <SiFacebook className="h-3.5 w-3.5" />,
    linkedin: <SiLinkedin className="h-3.5 w-3.5" />,
    twitter: <SiX className="h-3.5 w-3.5" />,
    instagram: <SiInstagram className="h-3.5 w-3.5" />,
  };

  return (
    <Link href={`/campaigns/${campaign.id}`} data-testid={`card-campaign-${campaign.id}`}>
      <Card className="hover-elevate cursor-pointer h-full">
        <CardHeader className="flex flex-row items-start justify-between gap-2 pb-3">
          <div className="min-w-0 flex-1">
            <CardTitle className="text-base truncate">{campaign.name}</CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">{campaign.niche}</p>
          </div>
          <Badge
            variant="secondary"
            className={`shrink-0 text-xs ${statusColors[campaign.status] || ""}`}
          >
            {campaign.status}
          </Badge>
        </CardHeader>
        <CardContent>
          {campaign.description && (
            <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
              {campaign.description}
            </p>
          )}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              {campaign.platforms?.map((p) => (
                <span key={p} className="text-muted-foreground">
                  {platformIcons[p] || p}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Users className="h-3 w-3" />
                {leadCount} leads
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {new Date(campaign.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export default function Campaigns() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(location.split("?")[1] || "");
  const [dialogOpen, setDialogOpen] = useState(searchParams.get("new") === "true");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { toast } = useToast();

  const { data: campaigns, isLoading } = useQuery<Campaign[]>({
    queryKey: ["/api/campaigns"],
  });

  const { data: leads } = useQuery<Lead[]>({
    queryKey: ["/api/leads"],
  });

  const form = useForm<CampaignFormData>({
    resolver: zodResolver(campaignFormSchema),
    defaultValues: {
      name: "",
      niche: "",
      description: "",
      platforms: ["facebook", "linkedin", "twitter", "instagram"],
      targetLeadCount: 100,
      status: "active",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: CampaignFormData) => {
      const res = await apiRequest("POST", "/api/campaigns", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/campaigns"] });
      setDialogOpen(false);
      form.reset();
      toast({ title: "Campaign created", description: "Your new campaign is ready." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const filteredCampaigns = campaigns?.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.niche.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getLeadCount = (campaignId: string) =>
    leads?.filter((l) => l.campaignId === campaignId).length || 0;

  const platforms = [
    { id: "facebook", label: "Facebook", icon: <SiFacebook className="h-3.5 w-3.5" /> },
    { id: "linkedin", label: "LinkedIn", icon: <SiLinkedin className="h-3.5 w-3.5" /> },
    { id: "twitter", label: "X (Twitter)", icon: <SiX className="h-3.5 w-3.5" /> },
    { id: "instagram", label: "Instagram", icon: <SiInstagram className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            Campaigns
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your niche-based lead generation campaigns
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)} data-testid="button-new-campaign">
          <Plus className="mr-2 h-4 w-4" /> New Campaign
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search campaigns..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search-campaigns"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40" data-testid="select-status-filter">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="paused">Paused</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-3 w-20 mt-1" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full mb-3" />
                <Skeleton className="h-3 w-24" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredCampaigns && filteredCampaigns.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCampaigns.map((campaign) => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              leadCount={getLeadCount(campaign.id)}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Target className="h-12 w-12 text-muted-foreground/30 mb-4" />
            <h3 className="text-lg font-medium mb-1">No campaigns found</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {searchQuery || statusFilter !== "all"
                ? "Try adjusting your filters"
                : "Create your first campaign to start generating leads"}
            </p>
            {!searchQuery && statusFilter === "all" && (
              <Button onClick={() => setDialogOpen(true)} data-testid="button-new-campaign-empty">
                <Plus className="mr-2 h-4 w-4" /> Create Campaign
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create New Campaign</DialogTitle>
            <DialogDescription>
              Set up a campaign to scan social networks and generate leads for your niche.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit((data) => createMutation.mutate(data))}
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Campaign Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., SaaS Founders Q1" {...field} data-testid="input-campaign-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="niche"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Niche</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., AI Startups, Real Estate" {...field} data-testid="input-campaign-niche" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe the campaign goals..."
                        {...field}
                        data-testid="input-campaign-description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="platforms"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Platforms</FormLabel>
                    <div className="flex flex-wrap gap-3">
                      {platforms.map((platform) => (
                        <label
                          key={platform.id}
                          className="flex items-center gap-2 cursor-pointer"
                        >
                          <Checkbox
                            checked={field.value.includes(platform.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                field.onChange([...field.value, platform.id]);
                              } else {
                                field.onChange(
                                  field.value.filter((v) => v !== platform.id)
                                );
                              }
                            }}
                            data-testid={`checkbox-platform-${platform.id}`}
                          />
                          <span className="flex items-center gap-1.5 text-sm">
                            {platform.icon} {platform.label}
                          </span>
                        </label>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="targetLeadCount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Lead Count</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        max={10000}
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 100)}
                        data-testid="input-target-leads"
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
                  onClick={() => setDialogOpen(false)}
                  data-testid="button-cancel-campaign"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  data-testid="button-submit-campaign"
                >
                  {createMutation.isPending ? "Creating..." : "Create Campaign"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
