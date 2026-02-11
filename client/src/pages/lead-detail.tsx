import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState } from "react";
import {
  ArrowLeft,
  Mail,
  Phone,
  Building,
  MapPin,
  ExternalLink,
  Send,
  MessageSquare,
  Clock,
  CheckCircle2,
  Star,
  Sparkles,
  Loader2,
  ThumbsUp,
  MessageCircle,
  Share2,
  UserPlus,
} from "lucide-react";
import { SiFacebook, SiLinkedin, SiX, SiInstagram } from "react-icons/si";
import type { Lead, Campaign, OutreachMessage, ScoreBreakdown } from "@shared/schema";

const outreachFormSchema = z.object({
  platform: z.string().min(1, "Platform is required"),
  messageType: z.string().min(1, "Message type is required"),
  content: z.string().min(1, "Message content is required"),
});

type OutreachFormData = z.infer<typeof outreachFormSchema>;

function GradeBadge({ grade, score }: { grade: string; score: number }) {
  const colors: Record<string, string> = {
    "A+": "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
    A: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
    B: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/20",
    C: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/20",
    D: "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/20",
    F: "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/20",
  };

  const labels: Record<string, string> = {
    "A+": "Excellent Match",
    A: "Strong Match",
    B: "Good Match",
    C: "Average Match",
    D: "Weak Match",
    F: "Poor Match",
  };

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 rounded-md border ${colors[grade] || colors.C}`}
      data-testid="text-lead-grade-info"
    >
      <span className="text-3xl font-bold">{grade}</span>
      <div>
        <p className="text-sm font-medium">{labels[grade] || "Unknown"}</p>
        <p className="text-xs opacity-70">{score}% confidence score</p>
      </div>
    </div>
  );
}

export default function LeadDetail() {
  const params = useParams<{ id: string }>();
  const [outreachDialogOpen, setOutreachDialogOpen] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const { toast } = useToast();

  const { data: lead, isLoading: leadLoading } = useQuery<Lead>({
    queryKey: ["/api/leads", params.id],
  });

  const { data: campaign } = useQuery<Campaign>({
    queryKey: ["/api/campaigns", lead?.campaignId],
    enabled: !!lead?.campaignId,
  });

  const { data: outreach, isLoading: outreachLoading } = useQuery<OutreachMessage[]>({
    queryKey: ["/api/outreach", `?leadId=${params.id}`],
  });

  const { data: engagementSummary } = useQuery<{ likes: number; comments: number; shares: number; follows: number }>({
    queryKey: ["/api/leads", params.id, "engagement-summary"],
    enabled: !!params.id,
  });

  const form = useForm<OutreachFormData>({
    resolver: zodResolver(outreachFormSchema),
    defaultValues: {
      platform: "linkedin",
      messageType: "dm",
      content: "",
    },
  });

  const sendOutreachMutation = useMutation({
    mutationFn: async (data: OutreachFormData) => {
      const res = await apiRequest("POST", "/api/outreach", {
        ...data,
        leadId: params.id,
        campaignId: lead?.campaignId,
        status: "sent",
        sentAt: new Date().toISOString(),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/outreach"] });
      queryClient.invalidateQueries({ queryKey: ["/api/leads", params.id] });
      setOutreachDialogOpen(false);
      form.reset();
      toast({ title: "Message sent", description: "Outreach message has been sent." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async (status: string) => {
      const res = await apiRequest("PATCH", `/api/leads/${params.id}`, { status });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads", params.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
      toast({ title: "Status updated" });
    },
  });

  if (leadLoading) {
    return (
      <div className="flex flex-col gap-6 p-6 max-w-5xl mx-auto w-full">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <Skeleton className="h-40" />
            <Skeleton className="h-60" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-32" />
            <Skeleton className="h-48" />
          </div>
        </div>
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="flex flex-col items-center justify-center p-6 gap-4">
        <Star className="h-12 w-12 text-muted-foreground/30" />
        <p className="text-muted-foreground">Lead not found</p>
        <Button variant="outline" asChild>
          <Link href="/leads">Back to Leads</Link>
        </Button>
      </div>
    );
  }

  const leadOutreach = outreach || [];

  return (
    <div className="flex flex-col gap-6 p-6 max-w-5xl mx-auto w-full">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/leads" data-testid="button-back-leads">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold truncate" data-testid="text-lead-name">
            {lead.fullName}
          </h1>
          <p className="text-sm text-muted-foreground">
            {lead.jobTitle}
            {lead.company ? ` at ${lead.company}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Select
            value={lead.status}
            onValueChange={(val) => updateStatusMutation.mutate(val)}
          >
            <SelectTrigger className="w-36" data-testid="select-lead-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="contacted">Contacted</SelectItem>
              <SelectItem value="qualified">Qualified</SelectItem>
              <SelectItem value="converted">Converted</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={() => setOutreachDialogOpen(true)} data-testid="button-send-outreach">
            <Send className="mr-2 h-4 w-4" /> Send Message
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-base">Lead Score</CardTitle>
              <Link href="/scoring" data-testid="link-scoring-info">
                <Badge variant="secondary" className="text-xs cursor-pointer">
                  How it works
                </Badge>
              </Link>
            </CardHeader>
            <CardContent>
              <GradeBadge grade={lead.grade} score={lead.confidenceScore} />
              {lead.scoreBreakdown && (
                <div className="mt-4 space-y-2" data-testid="score-breakdown">
                  {(lead.scoreBreakdown as ScoreBreakdown).factors.map((factor) => {
                    const pct = factor.maxScore > 0 ? (factor.score / factor.maxScore) * 100 : 0;
                    return (
                      <div key={factor.key} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-medium truncate">{factor.name}</span>
                          <span className="text-muted-foreground shrink-0">
                            {factor.score}/{factor.maxScore}
                          </span>
                        </div>
                        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              pct >= 80 ? "bg-emerald-500" :
                              pct >= 60 ? "bg-blue-500" :
                              pct >= 40 ? "bg-amber-500" :
                              "bg-orange-500"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">{factor.description}</p>
                      </div>
                    );
                  })}
                </div>
              )}
              {!lead.scoreBreakdown && (
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: "Email", present: !!lead.email },
                    { label: "Phone", present: !!lead.phone },
                    { label: "Company", present: !!lead.company },
                    { label: "Social", present: !!(lead.facebookUrl || lead.linkedinUrl || lead.twitterUrl || lead.instagramUrl) },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className={`flex items-center gap-2 text-xs px-3 py-2 rounded-md ${
                        item.present
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {item.present ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <div className="w-3 h-3 rounded-full border border-current" />
                      )}
                      {item.label}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {lead.email && (
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="text-sm" data-testid="text-lead-email">{lead.email}</span>
                </div>
              )}
              {lead.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="text-sm" data-testid="text-lead-phone">{lead.phone}</span>
                </div>
              )}
              {lead.company && (
                <div className="flex items-center gap-3">
                  <Building className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="text-sm" data-testid="text-lead-company">{lead.company}</span>
                </div>
              )}
              {lead.location && (
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="text-sm" data-testid="text-lead-location">{lead.location}</span>
                </div>
              )}
              {lead.bio && (
                <div className="pt-2 border-t">
                  <p className="text-sm text-muted-foreground" data-testid="text-lead-bio">{lead.bio}</p>
                </div>
              )}
              {!lead.email && !lead.phone && !lead.company && !lead.location && (
                <p className="text-sm text-muted-foreground">No contact information available</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-base">Outreach History</CardTitle>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setOutreachDialogOpen(true)}
                data-testid="button-new-message"
              >
                <MessageSquare className="mr-1 h-3.5 w-3.5" /> New Message
              </Button>
            </CardHeader>
            <CardContent>
              {outreachLoading ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : leadOutreach.length > 0 ? (
                <div className="space-y-3">
                  {leadOutreach.map((msg) => (
                    <div
                      key={msg.id}
                      className="p-3 rounded-md bg-muted/50"
                      data-testid={`card-outreach-${msg.id}`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs">
                            {msg.platform}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {msg.messageType}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          {msg.status === "sent" ? (
                            <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                          ) : (
                            <Clock className="h-3 w-3" />
                          )}
                          {msg.status}
                        </div>
                      </div>
                      <p className="text-sm">{msg.content}</p>
                      {msg.sentAt && (
                        <p className="text-xs text-muted-foreground mt-2">
                          Sent {new Date(msg.sentAt).toLocaleString()}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <MessageSquare className="h-8 w-8 text-muted-foreground/30 mb-2" />
                  <p className="text-sm text-muted-foreground">No outreach messages yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Social Profiles</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {lead.facebookUrl ? (
                <a
                  href={lead.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-2 rounded-md hover-elevate"
                  data-testid="link-facebook-profile"
                >
                  <SiFacebook className="h-4 w-4 text-blue-600" />
                  <span className="text-sm flex-1">Facebook</span>
                  <ExternalLink className="h-3 w-3 text-muted-foreground" />
                </a>
              ) : (
                <div className="flex items-center gap-3 p-2 opacity-40">
                  <SiFacebook className="h-4 w-4" />
                  <span className="text-sm flex-1">Facebook</span>
                  <span className="text-xs text-muted-foreground">Not found</span>
                </div>
              )}
              {lead.linkedinUrl ? (
                <a
                  href={lead.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-2 rounded-md hover-elevate"
                  data-testid="link-linkedin-profile"
                >
                  <SiLinkedin className="h-4 w-4 text-blue-700" />
                  <span className="text-sm flex-1">LinkedIn</span>
                  <ExternalLink className="h-3 w-3 text-muted-foreground" />
                </a>
              ) : (
                <div className="flex items-center gap-3 p-2 opacity-40">
                  <SiLinkedin className="h-4 w-4" />
                  <span className="text-sm flex-1">LinkedIn</span>
                  <span className="text-xs text-muted-foreground">Not found</span>
                </div>
              )}
              {lead.twitterUrl ? (
                <a
                  href={lead.twitterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-2 rounded-md hover-elevate"
                  data-testid="link-twitter-profile"
                >
                  <SiX className="h-4 w-4" />
                  <span className="text-sm flex-1">X (Twitter)</span>
                  <ExternalLink className="h-3 w-3 text-muted-foreground" />
                </a>
              ) : (
                <div className="flex items-center gap-3 p-2 opacity-40">
                  <SiX className="h-4 w-4" />
                  <span className="text-sm flex-1">X (Twitter)</span>
                  <span className="text-xs text-muted-foreground">Not found</span>
                </div>
              )}
              {lead.instagramUrl ? (
                <a
                  href={lead.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-2 rounded-md hover-elevate"
                  data-testid="link-instagram-profile"
                >
                  <SiInstagram className="h-4 w-4 text-pink-600" />
                  <span className="text-sm flex-1">Instagram</span>
                  <ExternalLink className="h-3 w-3 text-muted-foreground" />
                </a>
              ) : (
                <div className="flex items-center gap-3 p-2 opacity-40">
                  <SiInstagram className="h-4 w-4" />
                  <span className="text-sm flex-1">Instagram</span>
                  <span className="text-xs text-muted-foreground">Not found</span>
                </div>
              )}
            </CardContent>
          </Card>

          {campaign && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Campaign</CardTitle>
              </CardHeader>
              <CardContent>
                <Link
                  href={`/campaigns/${campaign.id}`}
                  className="block p-2 rounded-md hover-elevate"
                  data-testid="link-lead-campaign"
                >
                  <p className="text-sm font-medium">{campaign.name}</p>
                  <p className="text-xs text-muted-foreground">{campaign.niche}</p>
                </Link>
              </CardContent>
            </Card>
          )}

          {lead.tags && lead.tags.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Tags</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {lead.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {lead.notes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground" data-testid="text-lead-notes">{lead.notes}</p>
              </CardContent>
            </Card>
          )}

          {engagementSummary && (engagementSummary.likes > 0 || engagementSummary.comments > 0 || engagementSummary.shares > 0 || engagementSummary.follows > 0) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Engagement Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3" data-testid="engagement-summary">
                  <div className="flex items-center gap-2 text-sm">
                    <ThumbsUp className="h-4 w-4 text-blue-500" />
                    <span className="text-muted-foreground">Likes</span>
                    <span className="font-medium ml-auto" data-testid="text-engagement-likes">{engagementSummary.likes}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <MessageCircle className="h-4 w-4 text-emerald-500" />
                    <span className="text-muted-foreground">Comments</span>
                    <span className="font-medium ml-auto" data-testid="text-engagement-comments">{engagementSummary.comments}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Share2 className="h-4 w-4 text-purple-500" />
                    <span className="text-muted-foreground">Shares</span>
                    <span className="font-medium ml-auto" data-testid="text-engagement-shares">{engagementSummary.shares}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <UserPlus className="h-4 w-4 text-amber-500" />
                    <span className="text-muted-foreground">Follows</span>
                    <span className="font-medium ml-auto" data-testid="text-engagement-follows">{engagementSummary.follows}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Dialog open={outreachDialogOpen} onOpenChange={setOutreachDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Send Outreach Message</DialogTitle>
            <DialogDescription>
              Compose a message to send to {lead.fullName} via social media.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit((data) => sendOutreachMutation.mutate(data))}
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="platform"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Platform</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-outreach-platform">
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
                name="messageType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Message Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-outreach-type">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="dm">Direct Message</SelectItem>
                        <SelectItem value="comment">Post Comment</SelectItem>
                        <SelectItem value="connection">Connection Request</SelectItem>
                        <SelectItem value="follow">Follow + Engage</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between gap-2">
                      <FormLabel>Message</FormLabel>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isGeneratingAI}
                        onClick={async () => {
                          setIsGeneratingAI(true);
                          try {
                            const platform = form.getValues("platform");
                            const messageType = form.getValues("messageType");
                            const res = await apiRequest("POST", "/api/ai/generate-outreach", {
                              leadId: params.id,
                              platform,
                              messageType,
                            });
                            const data = await res.json();
                            if (data.message) {
                              form.setValue("content", data.message);
                              toast({ title: "Message generated", description: "AI drafted a personalized message for you." });
                            }
                          } catch {
                            toast({ title: "Generation failed", description: "Could not generate message. Try again.", variant: "destructive" });
                          } finally {
                            setIsGeneratingAI(false);
                          }
                        }}
                        data-testid="button-ai-generate"
                      >
                        {isGeneratingAI ? (
                          <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="mr-1 h-3.5 w-3.5" />
                        )}
                        {isGeneratingAI ? "Generating..." : "Generate with AI"}
                      </Button>
                    </div>
                    <FormControl>
                      <Textarea
                        placeholder="Write your outreach message or generate one with AI..."
                        className="min-h-[100px]"
                        {...field}
                        data-testid="input-outreach-content"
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
                  onClick={() => setOutreachDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={sendOutreachMutation.isPending}
                  data-testid="button-submit-outreach"
                >
                  {sendOutreachMutation.isPending ? "Sending..." : "Send Message"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
