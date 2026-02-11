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
  Search,
  Trash2,
  Loader2,
  FileText,
  MessageCircle,
  Share2,
  ThumbsUp,
  ExternalLink,
  Scan,
  Tag,
} from "lucide-react";
import { SiFacebook, SiLinkedin, SiX, SiInstagram } from "react-icons/si";
import type { SocialPost, Campaign } from "@shared/schema";

const postFormSchema = z.object({
  campaignId: z.string().min(1, "Campaign is required"),
  platform: z.string().min(1, "Platform is required"),
  postUrl: z.string().url("Must be a valid URL"),
  authorName: z.string().optional(),
  postContent: z.string().optional(),
  keywordsStr: z.string().optional(),
});

type PostFormData = z.infer<typeof postFormSchema>;

const platformIcons: Record<string, React.ReactNode> = {
  facebook: <SiFacebook className="h-3.5 w-3.5" />,
  linkedin: <SiLinkedin className="h-3.5 w-3.5" />,
  twitter: <SiX className="h-3.5 w-3.5" />,
  instagram: <SiInstagram className="h-3.5 w-3.5" />,
};

export default function SocialPosts() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [scanningPostId, setScanningPostId] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: posts, isLoading } = useQuery<SocialPost[]>({
    queryKey: ["/api/social-posts"],
  });

  const { data: campaigns } = useQuery<Campaign[]>({
    queryKey: ["/api/campaigns"],
  });

  const form = useForm<PostFormData>({
    resolver: zodResolver(postFormSchema),
    defaultValues: {
      campaignId: "",
      platform: "linkedin",
      postUrl: "",
      authorName: "",
      postContent: "",
      keywordsStr: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: PostFormData) => {
      const keywords = (data.keywordsStr || "")
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean);
      const { keywordsStr, ...rest } = data;
      const res = await apiRequest("POST", "/api/social-posts", {
        ...rest,
        keywords,
        status: "active",
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts"] });
      setCreateDialogOpen(false);
      form.reset();
      toast({ title: "Post added", description: "Social post is now being monitored." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/social-posts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts"] });
      toast({ title: "Post removed" });
    },
  });

  const scanMutation = useMutation({
    mutationFn: async (id: string) => {
      setScanningPostId(id);
      const res = await apiRequest("POST", `/api/social-posts/${id}/scan`);
      return res.json();
    },
    onSuccess: (data) => {
      setScanningPostId(null);
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
      queryClient.invalidateQueries({ queryKey: ["/api/engagement-events"] });
      toast({
        title: "Post scanned",
        description: `Discovered ${data.leadsFound} leads from post engagement.`,
      });
    },
    onError: (error: Error) => {
      setScanningPostId(null);
      toast({ title: "Scan failed", description: error.message, variant: "destructive" });
    },
  });

  const getCampaignName = (id: string) =>
    campaigns?.find((c) => c.id === id)?.name || "Unknown";

  const totalLeads = posts?.reduce((sum, p) => sum + (p.leadsFound || 0), 0) || 0;
  const activePosts = posts?.filter((p) => p.status === "active").length || 0;

  return (
    <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            Social Posts
          </h1>
          <p className="text-sm text-muted-foreground">
            Monitor social media posts to discover leads from comments, shares, and engagement
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)} data-testid="button-add-post">
          <Plus className="mr-2 h-4 w-4" /> Monitor Post
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-total-posts">{posts?.length || 0}</p>
                <p className="text-xs text-muted-foreground">Monitored Posts</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-md bg-emerald-500/10">
                <Scan className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-active-posts">{activePosts}</p>
                <p className="text-xs text-muted-foreground">Active Monitoring</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-md bg-blue-500/10">
                <MessageCircle className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-total-leads-found">{totalLeads}</p>
                <p className="text-xs text-muted-foreground">Leads Discovered</p>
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
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-72" />
                  </div>
                  <Skeleton className="h-8 w-20" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : posts && posts.length > 0 ? (
        <Card>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[60px]">Platform</TableHead>
                  <TableHead className="min-w-[200px]">Post</TableHead>
                  <TableHead className="min-w-[120px]">Campaign</TableHead>
                  <TableHead className="min-w-[140px]">Keywords</TableHead>
                  <TableHead className="min-w-[80px]">Leads</TableHead>
                  <TableHead className="min-w-[80px]">Status</TableHead>
                  <TableHead className="min-w-[160px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {posts.map((post) => (
                  <TableRow key={post.id} data-testid={`row-post-${post.id}`}>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        {platformIcons[post.platform]}
                        <span className="text-sm capitalize">{post.platform === "twitter" ? "X" : post.platform}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-0.5">
                        {post.authorName && (
                          <p className="text-sm font-medium">{post.authorName}</p>
                        )}
                        {post.postContent ? (
                          <p className="text-xs text-muted-foreground line-clamp-2 max-w-[280px]">
                            {post.postContent}
                          </p>
                        ) : (
                          <a
                            href={post.postUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-muted-foreground underline flex items-center gap-1"
                          >
                            View Post <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">{getCampaignName(post.campaignId)}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {(post.keywords || []).length > 0 ? (
                          (post.keywords || []).slice(0, 3).map((kw, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {kw}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-muted-foreground">All engagement</span>
                        )}
                        {(post.keywords || []).length > 3 && (
                          <Badge variant="secondary" className="text-xs">
                            +{(post.keywords || []).length - 3}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-medium" data-testid={`text-post-leads-${post.id}`}>
                        {post.leadsFound || 0}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={post.status === "active" ? "default" : "secondary"}
                        className="text-xs"
                      >
                        {post.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => scanMutation.mutate(post.id)}
                          disabled={scanningPostId === post.id}
                          data-testid={`button-scan-post-${post.id}`}
                        >
                          {scanningPostId === post.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Search className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => deleteMutation.mutate(post.id)}
                          data-testid={`button-delete-post-${post.id}`}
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
            <FileText className="h-12 w-12 text-muted-foreground/30 mb-4" />
            <h3 className="text-lg font-medium mb-1">No posts being monitored</h3>
            <p className="text-sm text-muted-foreground mb-4 max-w-md">
              Add social media posts to monitor. We'll scan comments, shares, and engagement to discover potential leads for your campaigns.
            </p>
            <Button onClick={() => setCreateDialogOpen(true)} data-testid="button-add-first-post">
              <Plus className="mr-2 h-4 w-4" /> Monitor Your First Post
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">How It Works</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-start gap-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10 shrink-0">
                <FileText className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">Add Posts</p>
                <p className="text-xs text-muted-foreground">
                  Paste links to social media posts in your niche. Add keywords to filter engagement by topic.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-md bg-emerald-500/10 shrink-0">
                <Scan className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-sm font-medium">Scan Engagement</p>
                <p className="text-xs text-muted-foreground">
                  Scan posts to discover who commented, shared, or liked. Each person becomes a qualified lead.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-md bg-blue-500/10 shrink-0">
                <Tag className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-medium">Keyword Filtering</p>
                <p className="text-xs text-muted-foreground">
                  Use keywords to focus on people who mention specific topics. Great for finding high-intent leads.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Monitor Social Post</DialogTitle>
            <DialogDescription>
              Add a social media post to monitor for lead-generating engagement like comments, shares, and reactions.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit((data) => createMutation.mutate(data))}
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="campaignId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Campaign</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-post-campaign">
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
                  name="platform"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Platform</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-post-platform">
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

                <FormField
                  control={form.control}
                  name="authorName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Author Name <span className="text-muted-foreground font-normal">(optional)</span></FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Gary Vee" {...field} data-testid="input-post-author" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="postUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Post URL</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="https://linkedin.com/posts/..."
                        {...field}
                        data-testid="input-post-url"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="postContent"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Post Content <span className="text-muted-foreground font-normal">(optional)</span></FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Paste the post text to help identify relevant engagement..."
                        className="min-h-[60px]"
                        {...field}
                        data-testid="input-post-content"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="keywordsStr"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Keywords <span className="text-muted-foreground font-normal">(comma-separated, optional)</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., interested, sign me up, pricing, demo"
                        {...field}
                        data-testid="input-post-keywords"
                      />
                    </FormControl>
                    <p className="text-xs text-muted-foreground mt-1">
                      Filter leads by specific words in their comments. Leave empty to capture all engagement.
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />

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
                  data-testid="button-submit-post"
                >
                  {createMutation.isPending ? "Adding..." : "Monitor Post"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
