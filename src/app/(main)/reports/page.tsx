
"use client";

import * as React from "react";
import { AreaChart } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DailyInvoicingReport } from "@/components/reports/daily-invoicing-report";
import { MonthlyRevenueReport } from "@/components/reports/monthly-revenue-report";
import { PatientDemographicsReport } from "@/components/reports/patient-demographics-report";
import { ExpensesSummaryReport } from "@/components/reports/expenses-summary-report";
import { VisitSummaryReport } from "@/components/reports/visit-summary-report";

export default function ReportsPage() {
  return (
    <div className="container mx-auto py-8">
      <PageHeader
        title="Comprehensive Reports"
        description="Generate and view detailed reports for various hospital functions."
        icon={AreaChart}
      />

      <Tabs defaultValue="invoicing" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-5">
          <TabsTrigger value="invoicing">Day Book (Invoicing)</TabsTrigger>
          <TabsTrigger value="revenue">Monthly Revenue</TabsTrigger>
          <TabsTrigger value="patients">Patient Breakdown</TabsTrigger>
          <TabsTrigger value="expenses">Expenses Report</TabsTrigger>
          <TabsTrigger value="visits">Visit Summary</TabsTrigger>
        </TabsList>
        
        <TabsContent value="invoicing" className="mt-6">
          <DailyInvoicingReport />
        </TabsContent>
        
        <TabsContent value="revenue" className="mt-6">
          <MonthlyRevenueReport />
        </TabsContent>
        
        <TabsContent value="patients" className="mt-6">
          <PatientDemographicsReport />
        </TabsContent>
        
        <TabsContent value="expenses" className="mt-6">
          <ExpensesSummaryReport />
        </TabsContent>

        <TabsContent value="visits" className="mt-6">
          <VisitSummaryReport />
        </TabsContent>
      </Tabs>
    </div>
  );
}
