import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Plus,
  Zap,
  Play,
  Pause,
  Trash2,
  Loader2,
  Settings2,
  MessageSquare,
  ThumbsUp,
  Share2,
  UserPlus,
  Target,
} from "lucide-react";
import { SiInstagram } from "react-icons/si";
import type { AutomationRule, Campaign } from "@shared/schema";

const ruleFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  campaignId: z.string().min(1, "Campaign is required"),
  triggerType: z.string().min(1, "Trigger is required"),
  triggerThreshold: z.string().optional(),
  actionType: z.string().min(1, "Action is required"),
  platform: z.string().min(1, "Platform is required"),
  messageTemplate: z.string().optional(),
});

type RuleFormData = z.infer<typeof ruleFormSchema>;

const triggerLabels: Record<string, string> = {
  new_lead: "New Lead Discovered",
  grade_threshold: "Lead Reaches Grade",
  post_engagement: "Post Engagement Detected",
  keyword_comment: "Keyword in Comment",
};

const actionLabels: Record<string, string> = {
  auto_dm: "Auto-Send DM",
  auto_comment: "Auto-Comment on Post",
  auto_like: "Auto-Like Posts",
  auto_share: "Auto-Share Content",
  auto_follow: "Auto-Follow Lead",
};

const actionIcons: Record<string, React.ReactNode> = {
  auto_dm: <MessageSquare className="h-3.5 w-3.5" />,
  auto_comment: <MessageSquare className="h-3.5 w-3.5" />,
  auto_like: <ThumbsUp className="h-3.5 w-3.5" />,
  auto_share: <Share2 className="h-3.5 w-3.5" />,
  auto_follow: <UserPlus className="h-3.5 w-3.5" />,
};

export default function Automation() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [firingRuleId, setFiringRuleId] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: rules, isLoading } = useQuery<AutomationRule[]>({
    queryKey: ["/api/automation-rules"],
  });

  const { data: campaigns } = useQuery<Campaign[]>({
    queryKey: ["/api/campaigns"],
  });

  const form = useForm<RuleFormData>({
    resolver: zodResolver(ruleFormSchema),
    defaultValues: {
      name: "",
      campaignId: "",
      triggerType: "new_lead",
      triggerThreshold: "",
      actionType: "auto_dm",
      platform: "linkedin",
      messageTemplate: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: RuleFormData) => {
      const res = await apiRequest("POST", "/api/automation-rules", {
        ...data,
        status: "active",
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/automation-rules"] });
      setCreateDialogOpen(false);
      form.reset();
      toast({ title: "Rule created", description: "Automation rule is now active." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await apiRequest("PATCH", `/api/automation-rules/${id}`, { status });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/automation-rules"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/automation-rules/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/automation-rules"] });
      toast({ title: "Rule deleted" });
    },
  });

  const fireMutation = useMutation({
    mutationFn: async (id: string) => {
      setFiringRuleId(id);
      const res = await apiRequest("POST", `/api/automation-rules/${id}/fire`);
      return res.json();
    },
    onSuccess: (data) => {
      setFiringRuleId(null);
      queryClient.invalidateQueries({ queryKey: ["/api/automation-rules"] });
      queryClient.invalidateQueries({ queryKey: ["/api/outreach"] });
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
      toast({
        title: "Rule executed",
        description: `Processed ${data.leadsProcessed} leads for "${data.rule}".`,
      });
    },
    onError: (error: Error) => {
      setFiringRuleId(null);
      toast({ title: "Execution failed", description: error.message, variant: "destructive" });
    },
  });

  const getCampaignName = (id: string) =>
    campaigns?.find((c) => c.id === id)?.name || "Unknown";

  const watchTrigger = form.watch("triggerType");
  const watchAction = form.watch("actionType");

  const activeCount = rules?.filter((r) => r.status === "active").length || 0;
  const totalExecutions = rules?.reduce((sum, r) => sum + (r.executionCount || 0), 0) || 0;

  return (
    <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            Automation
          </h1>
          <p className="text-sm text-muted-foreground">
            Set up rules to automatically engage with leads
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)} data-testid="button-create-rule">
          <Plus className="mr-2 h-4 w-4" /> New Rule
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10">
                <Settings2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-total-rules">{rules?.length || 0}</p>
                <p className="text-xs text-muted-foreground">Total Rules</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-md bg-emerald-500/10">
                <Zap className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-active-rules">{activeCount}</p>
                <p className="text-xs text-muted-foreground">Active Rules</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-md bg-blue-500/10">
                <Target className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-total-executions">{totalExecutions}</p>
                <p className="text-xs text-muted-foreground">Total Executions</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-5 w-5 rounded" />
                  <div className="flex-1 space-y-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-64" />
                  </div>
                  <Skeleton className="h-8 w-20" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : rules && rules.length > 0 ? (
        <Card>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[180px]">Rule</TableHead>
                  <TableHead className="min-w-[120px]">Campaign</TableHead>
                  <TableHead className="min-w-[140px]">Trigger</TableHead>
                  <TableHead className="min-w-[140px]">Action</TableHead>
                  <TableHead className="min-w-[90px]">Platform</TableHead>
                  <TableHead className="min-w-[80px]">Status</TableHead>
                  <TableHead className="min-w-[60px]">Runs</TableHead>
                  <TableHead className="min-w-[200px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rules.map((rule) => (
                  <TableRow key={rule.id} data-testid={`row-rule-${rule.id}`}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {actionIcons[rule.actionType]}
                        <span className="font-medium text-sm">{rule.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">{getCampaignName(rule.campaignId)}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">
                        {triggerLabels[rule.triggerType] || rule.triggerType}
                        {rule.triggerThreshold ? ` (${rule.triggerThreshold})` : ""}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">
                        {actionLabels[rule.actionType] || rule.actionType}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm capitalize">{rule.platform}</span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={rule.status === "active" ? "default" : "secondary"}
                        className="text-xs"
                      >
                        {rule.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm" data-testid={`text-rule-runs-${rule.id}`}>
                        {rule.executionCount || 0}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => fireMutation.mutate(rule.id)}
                          disabled={firingRuleId === rule.id}
                          data-testid={`button-fire-rule-${rule.id}`}
                        >
                          {firingRuleId === rule.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Play className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() =>
                            toggleMutation.mutate({
                              id: rule.id,
                              status: rule.status === "active" ? "paused" : "active",
                            })
                          }
                          data-testid={`button-toggle-rule-${rule.id}`}
                        >
                          {rule.status === "active" ? (
                            <Pause className="h-4 w-4" />
                          ) : (
                            <Zap className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => deleteMutation.mutate(rule.id)}
                          data-testid={`button-delete-rule-${rule.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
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
            <Settings2 className="h-12 w-12 text-muted-foreground/30 mb-4" />
            <h3 className="text-lg font-medium mb-1">No automation rules yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Create rules to automatically engage with your leads
            </p>
            <Button onClick={() => setCreateDialogOpen(true)} data-testid="button-create-first-rule">
              <Plus className="mr-2 h-4 w-4" /> Create First Rule
            </Button>
          </CardContent>
        </Card>
      )}

      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Automation Rule</DialogTitle>
            <DialogDescription>
              Set up automated actions that trigger based on lead activity.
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
                    <FormLabel>Rule Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Welcome new A-grade leads"
                        {...field}
                        data-testid="input-rule-name"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="campaignId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Campaign</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-rule-campaign">
                          <SelectValue placeholder="Select campaign" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {campaigns?.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="triggerType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Trigger</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-rule-trigger">
                            <SelectValue placeholder="Select trigger" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="new_lead">New Lead</SelectItem>
                          <SelectItem value="grade_threshold">Grade Threshold</SelectItem>
                          <SelectItem value="post_engagement">Post Engagement</SelectItem>
                          <SelectItem value="keyword_comment">Keyword Comment</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {watchTrigger === "grade_threshold" && (
                  <FormField
                    control={form.control}
                    name="triggerThreshold"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Min Grade</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-rule-threshold">
                              <SelectValue placeholder="Grade" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="A+">A+</SelectItem>
                            <SelectItem value="A">A</SelectItem>
                            <SelectItem value="B">B</SelectItem>
                            <SelectItem value="C">C</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                {watchTrigger === "keyword_comment" && (
                  <FormField
                    control={form.control}
                    name="triggerThreshold"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Keyword</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., interested"
                            {...field}
                            data-testid="input-rule-keyword"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="actionType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Action</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-rule-action">
                            <SelectValue placeholder="Select action" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="auto_dm">Auto-Send DM</SelectItem>
                          <SelectItem value="auto_comment">Auto-Comment</SelectItem>
                          <SelectItem value="auto_like">Auto-Like Posts</SelectItem>
                          <SelectItem value="auto_share">Auto-Share Content</SelectItem>
                          <SelectItem value="auto_follow">Auto-Follow</SelectItem>
                        </SelectContent>
                      </Select>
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
                          <SelectTrigger data-testid="select-rule-platform">
                            <SelectValue placeholder="Platform" />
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
              </div>

              {(watchAction === "auto_dm" || watchAction === "auto_comment") && (
                <FormField
                  control={form.control}
                  name="messageTemplate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Message Template
                        <span className="text-muted-foreground font-normal ml-1">(optional - AI generates if empty)</span>
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Hi {{name}}, I noticed your work at {{company}}..."
                          className="min-h-[80px]"
                          {...field}
                          data-testid="input-rule-template"
                        />
                      </FormControl>
                      <p className="text-xs text-muted-foreground mt-1">
                        Use {"{{name}}"}, {"{{company}}"}, {"{{title}}"}, {"{{niche}}"} as placeholders
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCreateDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  data-testid="button-submit-rule"
                >
                  {createMutation.isPending ? "Creating..." : "Create Rule"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
