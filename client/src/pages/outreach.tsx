import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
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
  Search,
  MessageSquare,
  CheckCircle2,
  Clock,
  Send,
  FileText,
} from "lucide-react";
import { SiFacebook, SiLinkedin, SiX, SiInstagram } from "react-icons/si";
import type { OutreachMessage, Lead } from "@shared/schema";

export default function Outreach() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [platformFilter, setPlatformFilter] = useState("all");

  const { data: outreach, isLoading: outreachLoading } = useQuery<OutreachMessage[]>({
    queryKey: ["/api/outreach"],
  });

  const { data: leads } = useQuery<Lead[]>({
    queryKey: ["/api/leads"],
  });

  const getLeadName = (leadId: string) =>
    leads?.find((l) => l.id === leadId)?.fullName || "Unknown";

  const platformIcons: Record<string, React.ReactNode> = {
    facebook: <SiFacebook className="h-3.5 w-3.5" />,
    linkedin: <SiLinkedin className="h-3.5 w-3.5" />,
    twitter: <SiX className="h-3.5 w-3.5" />,
    instagram: <SiInstagram className="h-3.5 w-3.5" />,
  };

  const statusIcons: Record<string, React.ReactNode> = {
    sent: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />,
    draft: <FileText className="h-3.5 w-3.5 text-muted-foreground" />,
    pending: <Clock className="h-3.5 w-3.5 text-amber-500" />,
    failed: <Clock className="h-3.5 w-3.5 text-red-500" />,
  };

  const filteredOutreach = outreach?.filter((msg) => {
    const leadName = getLeadName(msg.leadId);
    const matchesSearch =
      leadName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      msg.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || msg.status === statusFilter;
    const matchesPlatform = platformFilter === "all" || msg.platform === platformFilter;
    return matchesSearch && matchesStatus && matchesPlatform;
  });

  const sentCount = outreach?.filter((o) => o.status === "sent").length || 0;
  const draftCount = outreach?.filter((o) => o.status === "draft").length || 0;
  const totalCount = outreach?.length || 0;

  return (
    <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-page-title">
          Outreach
        </h1>
        <p className="text-sm text-muted-foreground">
          Track all your outreach messages across platforms
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10">
                <Send className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-total-messages">{totalCount}</p>
                <p className="text-xs text-muted-foreground">Total Messages</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-md bg-emerald-500/10">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{sentCount}</p>
                <p className="text-xs text-muted-foreground">Sent</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-md bg-amber-500/10">
                <FileText className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{draftCount}</p>
                <p className="text-xs text-muted-foreground">Drafts</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search messages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search-outreach"
          />
        </div>
        <Select value={platformFilter} onValueChange={setPlatformFilter}>
          <SelectTrigger className="w-full sm:w-36" data-testid="select-platform-filter">
            <SelectValue placeholder="Platform" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Platforms</SelectItem>
            <SelectItem value="facebook">Facebook</SelectItem>
            <SelectItem value="linkedin">LinkedIn</SelectItem>
            <SelectItem value="twitter">X (Twitter)</SelectItem>
            <SelectItem value="instagram">Instagram</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-32" data-testid="select-outreach-status-filter">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="sent">Sent</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {outreachLoading ? (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-5 w-5 rounded" />
                  <div className="flex-1 space-y-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-64" />
                  </div>
                  <Skeleton className="h-5 w-16" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : filteredOutreach && filteredOutreach.length > 0 ? (
        <Card>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[150px]">Lead</TableHead>
                  <TableHead className="min-w-[90px]">Platform</TableHead>
                  <TableHead className="min-w-[80px]">Type</TableHead>
                  <TableHead className="min-w-[250px]">Message</TableHead>
                  <TableHead className="min-w-[80px]">Status</TableHead>
                  <TableHead className="min-w-[120px]">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOutreach.map((msg) => (
                  <TableRow key={msg.id} data-testid={`row-outreach-${msg.id}`}>
                    <TableCell>
                      <Link
                        href={`/leads/${msg.leadId}`}
                        className="text-sm font-medium hover:underline"
                        data-testid={`link-outreach-lead-${msg.leadId}`}
                      >
                        {getLeadName(msg.leadId)}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        {platformIcons[msg.platform]}
                        <span className="text-sm capitalize">{msg.platform}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">
                        {msg.messageType}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-muted-foreground truncate max-w-[300px]">
                        {msg.content}
                      </p>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        {statusIcons[msg.status]}
                        <span className="text-xs capitalize">{msg.status}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs text-muted-foreground">
                        {msg.sentAt
                          ? new Date(msg.sentAt).toLocaleDateString()
                          : new Date(msg.createdAt).toLocaleDateString()}
                      </span>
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
            <MessageSquare className="h-12 w-12 text-muted-foreground/30 mb-4" />
            <h3 className="text-lg font-medium mb-1">No messages found</h3>
            <p className="text-sm text-muted-foreground">
              {searchQuery || statusFilter !== "all" || platformFilter !== "all"
                ? "Try adjusting your filters"
                : "Send your first outreach message from a lead's profile"}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
