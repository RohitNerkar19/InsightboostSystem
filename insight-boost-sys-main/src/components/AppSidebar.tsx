import { Link, useLocation } from "@tanstack/react-router";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "@tanstack/react-router";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { LayoutDashboard, Database, UserPen, LogOut } from "lucide-react";

export function AppSidebar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  };

  if (!user) return null;

  return (
    <Sidebar variant="inset">
      <SidebarHeader className="py-4 px-4">
        <Link to="/" className="flex items-center gap-3 group hover:scale-[1.02] transition-transform duration-300">
          <div className="size-8 rounded-xl bg-gradient-to-br from-blueprint to-teal flex items-center justify-center shadow-[0_0_15px_var(--color-blueprint)] shadow-blueprint/30">
            <div className="size-3 bg-white/90 rounded-full shadow-inner" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-heading font-semibold text-base tracking-tight bg-gradient-to-r from-blueprint to-teal bg-clip-text text-transparent drop-shadow-sm">
              InsightBoost
            </span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-ink-secondary/70 annotation">Main Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={location.pathname === "/dashboard"}>
                  <Link to="/dashboard">
                    <LayoutDashboard />
                    <span>Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={location.pathname === "/my-data"}>
                  <Link to="/my-data">
                    <Database />
                    <span>My Data</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={location.pathname === "/profile"}>
                  <Link to="/profile">
                    <UserPen />
                    <span>Edit Profile</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-border/10">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={handleSignOut} className="text-ink-secondary hover:text-destructive hover:bg-destructive/10 transition-colors">
              <LogOut />
              <span>Sign out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
