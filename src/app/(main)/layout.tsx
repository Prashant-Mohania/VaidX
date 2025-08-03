"use client";

import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { GlobalSearchInput } from "@/components/global-search-input"; // Added import

export default function MainAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("isAuthenticated");
      // Potentially clear other session-related storage if any
    }
    router.push("/login");
  };

  return (
    <SidebarProvider defaultOpen>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <SidebarInset className="flex flex-1 flex-col">
          <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
            {/* Left side of the header */}
            <div className="flex items-center gap-2">
              <SidebarTrigger className="lg:hidden" />
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                aria-label="Logout"
                className="text-muted-foreground hover:text-foreground"
              >
                <LogOut className="h-5 w-5" />
              </Button>
            </div>

            {/* Middle part of the header: Search Bar */}
            <div className="flex-1 flex justify-center px-4">
              <GlobalSearchInput />
            </div>

            {/* Right side of the header (can be used for other controls like user menu, notifications) */}
            <div className="w-auto">
              {/* Placeholder for future elements, ensures balance if search is centered */}
            </div>
          </header>
          <main className="flex-1 overflow-y-auto">{children}</main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
