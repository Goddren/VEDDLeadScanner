import { useLocation, Link } from "wouter";
import {
  LayoutDashboard,
  Target,
  Users,
  MessageSquare,
  BarChart3,
  GraduationCap,
  Settings2,
  FileText,
  CalendarDays,
} from "lucide-react";
import veddLogo from "@assets/IMG_3645_1770768111566.png";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarSeparator,
} from "@/components/ui/sidebar";

const mainNavItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Campaigns", url: "/campaigns", icon: Target },
  { title: "Leads", url: "/leads", icon: Users },
  { title: "Outreach", url: "/outreach", icon: MessageSquare },
  { title: "Analytics", url: "/analytics", icon: BarChart3 },
  { title: "Scoring", url: "/scoring", icon: GraduationCap },
  { title: "Social Posts", url: "/social-posts", icon: FileText },
  { title: "Calendar", url: "/calendar", icon: CalendarDays },
  { title: "Automation", url: "/automation", icon: Settings2 },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <Link href="/" className="flex items-center gap-2" data-testid="link-home">
          <img src={veddLogo} alt="VEDD" className="h-8 w-auto" data-testid="img-logo" />
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-sidebar-foreground leading-tight">
              VEDD
            </span>
            <span className="text-xs text-muted-foreground leading-tight">
              Lead Scanner
            </span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={
                      item.url === "/"
                        ? location === "/"
                        : location.startsWith(item.url)
                    }
                    tooltip={item.title}
                  >
                    <Link href={item.url} data-testid={`link-nav-${item.title.toLowerCase()}`}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3">
        <div className="flex items-center gap-2 px-2 py-1.5">
          <div className="flex items-center justify-center w-6 h-6 rounded-full bg-muted">
            <span className="text-xs font-medium text-muted-foreground">VD</span>
          </div>
          <span className="text-xs text-muted-foreground truncate">
            v1.0 Beta
          </span>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
