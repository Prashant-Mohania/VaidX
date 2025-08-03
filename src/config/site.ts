
import type { LucideIcon } from 'lucide-react';
import { LayoutDashboard, UsersRound, ReceiptText, Pill, CalendarClock, BrainCircuit, BarChart3, UserCog, Settings, Wrench, IndianRupee, AreaChart } from 'lucide-react';

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  disabled?: boolean;
};

export type SiteConfig = {
  name: string;
  description: string;
  navItems: NavItem[];
};

export const siteConfig: SiteConfig = {
  name: "VAIDx",
  description: "AI-Powered Hospital Management Software by VAIDx",
  navItems: [
    {
      title: "Dashboard",
      href: "/",
      icon: LayoutDashboard,
    },
    {
      title: "Patient Registration",
      href: "/patients",
      icon: UsersRound,
    },
    {
      title: "Invoicing",
      href: "/invoicing",
      icon: ReceiptText,
    },
    {
      title: "Prescription",
      href: "/pharmacy",
      icon: Pill,
    },
    {
      title: "Follow-ups",
      href: "/follow-ups",
      icon: CalendarClock,
    },
    {
      title: "Suggestive Diagnosis",
      href: "/suggestive-diagnosis",
      icon: BrainCircuit,
    },
    {
      title: "Data Analytics",
      href: "/data-analytics",
      icon: BarChart3,
    },
    {
      title: "Expenses Tracker",
      href: "/expenses",
      icon: IndianRupee,
    },
     {
      title: "Reports",
      href: "/reports",
      icon: AreaChart,
    },
  ],
};

// Items for SidebarFooter or specific sections if navItems is only for main content area
export const utilityNavItems: NavItem[] = [
   {
      title: "Admin",
      href: "/admin",
      icon: UserCog,
    },
   {
      title: "Repair",
      href: "/repair",
      icon: Wrench,
    },
    {
      title: "Settings",
      href: "/settings",
      icon: Settings,
    }
];
