
"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";
import { UsersRound, ReceiptText, Pill, CalendarClock, BrainCircuit, BarChart3, ArrowRight, Hospital } from "lucide-react";
import type { Invoice, FacilityDetails } from "@/lib/types";
import { RevenueOverview } from "@/components/dashboard/revenue-overview";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import { LOCAL_STORAGE_KEY_INVOICES, FACILITY_DETAILS_STORAGE_KEY } from "@/lib/types";


const quickAccessItems = [
  { title: "Register New Patient", href: "/patients", icon: UsersRound, description: "Quickly add new patient details." },
  { title: "Create Invoice", href: "/invoicing", icon: ReceiptText, description: "Generate and manage patient bills." },
  { title: "Manage Prescriptions", href: "/pharmacy", icon: Pill, description: "Oversee prescriptions and stock." },
  { title: "Schedule Follow-up", href: "/follow-ups", icon: CalendarClock, description: "Plan and track appointments." },
];

const aiTools = [
  { title: "Suggestive Diagnosis", href: "/suggestive-diagnosis", icon: BrainCircuit, description: "AI-powered diagnostic assistance." },
  { title: "Hospital Data Analytics", href: "/data-analytics", icon: BarChart3, description: "Optimize operations with AI insights." },
];


interface QuickStatItemProps {
  href: string;
  label: string;
  value: string | number;
  valueClassName?: string;
}

const QuickStatItem: React.FC<QuickStatItemProps> = ({ href, label, value, valueClassName }) => (
  <Link href={href} className="block p-3 -m-3 rounded-lg hover:bg-muted/50 transition-colors">
    <div className="flex justify-between items-center">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("font-bold text-lg", valueClassName)}>{value}</span>
    </div>
  </Link>
);

export default function DashboardPage() {
  const [invoices, setInvoices] = React.useState<Invoice[]>([]);
  const { toast } = useToast();
  const [isInitializing, setIsInitializing] = React.useState(true);
  const [facilityDetails, setFacilityDetails] = React.useState<FacilityDetails | null>(null);

  React.useEffect(() => {
    const initTimer = setTimeout(() => {
      setIsInitializing(false);
    }, 500); 

    if (typeof window !== 'undefined') {
      const storedDetails = localStorage.getItem(FACILITY_DETAILS_STORAGE_KEY);
      if (storedDetails) {
        try {
          setFacilityDetails(JSON.parse(storedDetails));
        } catch (e) {
          console.error("Failed to parse facility details on dashboard", e);
        }
      }
      
      const handleStorageChange = (event: StorageEvent) => {
        if (event.key === FACILITY_DETAILS_STORAGE_KEY) {
           const newDetails = event.newValue;
           if(newDetails) {
              setFacilityDetails(JSON.parse(newDetails));
           } else {
              setFacilityDetails(null);
           }
        }
      };
      
      window.addEventListener('storage', handleStorageChange);
      
      return () => {
        clearTimeout(initTimer);
        window.removeEventListener('storage', handleStorageChange);
      }
    }
  }, []);

  const loadInvoicesFromStorageStable = React.useCallback(() => {
    if (typeof window === 'undefined') return;
    const storedInvoices = localStorage.getItem(LOCAL_STORAGE_KEY_INVOICES);
    if (storedInvoices) {
      try {
        const parsedInvoices = JSON.parse(storedInvoices).map((inv: any) => ({
          ...inv,
          invoiceDate: new Date(inv.invoiceDate),
          dueDate: new Date(inv.dueDate),
          items: inv.items.map((item: any) => ({
            ...item,
            quantity: Number(item.quantity),
            unitPrice: Number(item.unitPrice),
          })),
        }));
        setInvoices(parsedInvoices);
      } catch (error) {
        console.error("Failed to parse invoices from localStorage on dashboard", error);
        toast({
          title: "Data Load Error",
          description: "Could not load invoice data for the dashboard. It might be corrupted.",
          variant: "destructive",
        });
      }
    }
  }, [toast]);


  React.useEffect(() => {
    loadInvoicesFromStorageStable();
    if (typeof window === 'undefined') return;

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === LOCAL_STORAGE_KEY_INVOICES) {
        loadInvoicesFromStorageStable();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [loadInvoicesFromStorageStable]);

  const pendingInvoicesCount = invoices.filter(inv => inv.status === "Sent" || inv.status === "Overdue" || inv.status === "Draft").length;
  const activePatientsCount = 1234; 
  const appointmentsTodayCount = 56;
  const prescriptionsFilledCount = 340;

  if (isInitializing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)]">
        <Hospital className="h-24 w-24 text-primary animate-logo-entry" />
        <p className="mt-4 text-lg text-muted-foreground">
          Loading VAID<span className="text-accent">x</span> Dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8 text-foreground font-headline">
        {facilityDetails?.facilityName || 'VAIDx'} Dashboard
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        <Card className="lg:col-span-2 bg-primary/10 border-primary/30 shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-semibold text-primary font-headline">
              Welcome to {facilityDetails?.facilityName || 'VAIDx'}!
            </CardTitle>
            <CardDescription className="text-primary/80">
              {siteConfig.description}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col md:flex-row items-center gap-6">
            <div className="flex-1">
               <p className="text-lg text-foreground/80 mb-6">
                  Access tools and insights to streamline your workflow and enhance patient care.
                </p>
              <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <Link href="/patients">
                  Manage Patients <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
            <div className="flex-shrink-0">
              <Image 
                src={facilityDetails?.logoDataUrl || "https://placehold.co/300x200.png"} 
                alt={facilityDetails?.facilityName || "Doctor with tablet"} 
                width={300} 
                height={200} 
                className="rounded-lg shadow-md object-contain bg-white p-2"
                data-ai-hint="doctor professional" 
              />
            </div>
          </CardContent>
        </Card>
         <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-semibold font-headline">Quick Stats</CardTitle>
            <CardDescription>Overview of hospital activity. Click to navigate.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1">
            <QuickStatItem href="/patients" label="Active Patients" value={activePatientsCount.toLocaleString()} />
            <QuickStatItem href="/follow-ups" label="Appointments Today" value={appointmentsTodayCount} valueClassName="text-accent" />
            <QuickStatItem href="/invoicing" label="Pending Invoices" value={pendingInvoicesCount} />
            <QuickStatItem href="/pharmacy" label="Prescriptions Filled" value={prescriptionsFilledCount} />
          </CardContent>
        </Card>
      </div>
      
      <div className="mb-12">
         <RevenueOverview invoices={invoices} />
      </div>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold mb-6 text-foreground font-headline">Quick Access</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickAccessItems.map((item) => (
            <Card key={item.title} className="hover:shadow-xl transition-shadow duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-lg font-medium font-headline">{item.title}</CardTitle>
                <item.icon className="h-6 w-6 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground mb-4">{item.description}</p>
                <Button variant="outline" size="sm" asChild className="w-full">
                  <Link href={item.href}>Go to {item.title.split(" ")[0]}</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-6 text-foreground font-headline">AI-Powered Tools</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {aiTools.map((tool) => (
            <Card key={tool.title} className="bg-card hover:shadow-xl transition-shadow duration-300">
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <tool.icon className="h-8 w-8 text-accent" />
                  <CardTitle className="text-xl font-medium font-headline">{tool.title}</CardTitle>
                </div>
                <CardDescription>{tool.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                  <Link href={tool.href}>
                    Access {tool.title.split(" ")[0]} Tool <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
