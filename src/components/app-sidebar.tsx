"use client";

import Link from "next/link";
import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { siteConfig, utilityNavItems, type NavItem } from "@/config/site";
import { cn } from "@/lib/utils";
import {
  FACILITY_DETAILS_STORAGE_KEY,
  type FacilityDetails,
} from "@/lib/types";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Hospital, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

// Helper component to manage active state client-side
const ClientAwareSidebarMenuItem: React.FC<{
  item: NavItem;
  currentPathname: string;
  onClick: (href: string) => void;
}> = ({ item, currentPathname, onClick }) => {
  const [isActive, setIsActive] = React.useState(false);

  React.useEffect(() => {
    setIsActive(
      currentPathname === item.href ||
        (item.href !== "/" && currentPathname.startsWith(item.href))
    );
  }, [currentPathname, item.href]);

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        onClick={() => onClick(item.href)}
        isActive={isActive}
        tooltip={{
          children: item.title,
          className: "group-data-[collapsible=icon]:block hidden",
        }}
      >
        <item.icon />
        <span>{item.title}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
};

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [facilityName, setFacilityName] = React.useState<string | null>(null);

  const updateFacilityNameFromStorage = React.useCallback(() => {
    if (typeof window !== "undefined") {
      const storedDetails = localStorage.getItem(FACILITY_DETAILS_STORAGE_KEY);
      if (storedDetails) {
        try {
          const details: FacilityDetails = JSON.parse(storedDetails);
          setFacilityName(details.facilityName || null);
        } catch (e) {
          console.error("Failed to parse facility details from storage:", e);
          setFacilityName(null);
        }
      } else {
        setFacilityName(null);
      }
    }
  }, []);

  React.useEffect(() => {
    updateFacilityNameFromStorage();

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === FACILITY_DETAILS_STORAGE_KEY) {
        updateFacilityNameFromStorage();
      }
    };

    if (typeof window !== "undefined") {
      window.addEventListener("storage", handleStorageChange);
    }

    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("storage", handleStorageChange);
      }
    };
  }, [updateFacilityNameFromStorage]);

  const handleNavigation = (href: string) => {
    router.push(href);
  };

  return (
    <Sidebar collapsible="icon" variant="sidebar" side="left">
      <SidebarHeader className="h-16 items-center justify-center p-2 group-data-[collapsible=icon]:justify-center">
        <div
          onClick={() => handleNavigation("/")}
          className="flex items-center gap-2 group-data-[collapsible=icon]:justify-center cursor-pointer"
        >
          <Hospital className="h-8 w-8 text-primary" />
          <div className="flex flex-col items-start group-data-[collapsible=icon]:hidden">
            <span className="text-xl font-semibold">
              VAID<span className="text-accent">x</span>
            </span>
            {facilityName && (
              <span className="text-xs text-primary/80 -mt-1">
                {facilityName}
              </span>
            )}
          </div>
        </div>
      </SidebarHeader>
      <Separator />

      <SidebarContent className="p-2">
        <SidebarMenu>
          {siteConfig.navItems.map((item) => (
            <ClientAwareSidebarMenuItem
              key={item.href}
              item={item}
              currentPathname={pathname}
              onClick={handleNavigation}
            />
          ))}
        </SidebarMenu>
      </SidebarContent>
      {/* Toggle button above the admin divider */}
      <SidebarToggleButton />
      <Separator />
      <SidebarFooter className="p-2">
        <SidebarMenu>
          {utilityNavItems.map((item) => (
            <ClientAwareSidebarMenuItem
              key={item.href}
              item={item}
              currentPathname={pathname}
              onClick={handleNavigation}
            />
          ))}
        </SidebarMenu>
        <div className="mt-4 flex items-center gap-3 group-data-[collapsible=icon]:justify-center">
          <Avatar className="h-9 w-9">
            <AvatarImage
              src="https://placehold.co/100x100.png"
              alt="User"
              data-ai-hint="user avatar"
            />
            <AvatarFallback>DR</AvatarFallback>
          </Avatar>
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-medium">Dr. Remedy</span>
            <span className="text-xs text-muted-foreground">
              doctor@vaidx.com
            </span>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

// Button to hide/show sidebar at the bottom
import { Menu, ChevronLeft } from "lucide-react";
function SidebarToggleButton() {
  const { state, setOpen } = useSidebar();
  const handleToggle = () => setOpen(state === "collapsed");
  return (
    <div className="flex justify-end my-2">
      <Button
        size={state === "collapsed" ? "icon" : "sm"}
        variant="ghost"
        onClick={handleToggle}
        aria-label={state === "collapsed" ? "Show sidebar" : "Hide sidebar"}
        className="flex items-center"
      >
        {state === "collapsed" ? (
          <Menu className="h-5 w-5" />
        ) : (
          <>
            <ChevronLeft className="h-5 w-5 mr-1" /> <span>Hide Sidebar</span>
          </>
        )}
      </Button>
    </div>
  );
}
