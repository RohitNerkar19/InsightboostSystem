import { Outlet } from "@tanstack/react-router";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { useAuth } from "@/hooks/useAuth";

export function AppLayout() {
  const { user } = useAuth();

  // If there's no user, we might be on a public page or auth page.
  // In that case, we can just render the Outlet without the sidebar,
  // or we could let individual routes handle it.
  // We'll wrap the whole app in SidebarProvider and show Sidebar only if user exists.
  return (
    <SidebarProvider>
      {user && <AppSidebar />}
      <SidebarInset className="bg-transparent flex flex-col min-h-screen">
        {user && (
          <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-2 border-b border-border/20 glass px-4 lg:hidden">
            <SidebarTrigger className="-ml-1" />
            <div className="flex-1" />
          </header>
        )}
        <div className="flex flex-1 flex-col relative z-0">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
