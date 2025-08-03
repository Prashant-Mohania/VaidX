
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { Invoice, InvoiceItem } from "@/lib/types";
import { TrendingUp, CalendarDays, IndianRupee } from "lucide-react";
import { format, startOfDay, endOfDay, startOfMonth, endOfMonth, startOfYear, endOfYear, isWithinInterval } from "date-fns";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

interface RevenueOverviewProps {
  invoices: Invoice[];
}

const calculateInvoiceTotal = (items: InvoiceItem[]): number => {
  return items.reduce((sum, item) => sum + (Number(item.quantity) * Number(item.unitPrice)), 0);
};

export function RevenueOverview({ invoices }: RevenueOverviewProps) {
  const [currentTime, setCurrentTime] = React.useState<Date | null>(null);

  React.useEffect(() => {
    setCurrentTime(new Date()); // Set initial time on client mount
    const timer = setInterval(() => setCurrentTime(new Date()), 60000); // Update every minute
    return () => clearInterval(timer);
  }, []);
  
  const paidInvoices = invoices.filter(inv => inv.status === "Paid");

  const getRevenueForPeriod = (startDate: Date, endDate: Date): number => {
    return paidInvoices
      .filter(inv => {
        const invoiceDate = new Date(inv.invoiceDate);
        return isWithinInterval(invoiceDate, { start: startDate, end: endDate });
      })
      .reduce((sum, inv) => sum + calculateInvoiceTotal(inv.items), 0);
  };

  const todayForCalc = new Date(); // Use a stable date for calculations within this render
  const todaysRevenue = getRevenueForPeriod(startOfDay(todayForCalc), endOfDay(todayForCalc));
  const thisMonthRevenue = getRevenueForPeriod(startOfMonth(todayForCalc), endOfMonth(todayForCalc));
  const thisYearRevenue = getRevenueForPeriod(startOfYear(todayForCalc), endOfYear(todayForCalc));

  const chartData = [
    { period: "Today", revenue: todaysRevenue },
    { period: "This Month", revenue: thisMonthRevenue },
    { period: "This Year", revenue: thisYearRevenue },
  ];

  const chartConfig = {
    revenue: {
      label: "Revenue (INR)",
      color: "hsl(var(--primary))",
    },
  } satisfies ChartConfig;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <Card className="shadow-lg col-span-1 lg:col-span-3">
      <CardHeader>
        <CardTitle className="text-xl font-semibold font-headline flex items-center">
          <TrendingUp className="mr-2 h-6 w-6 text-primary" />
          Revenue Overview
        </CardTitle>
        <CardDescription>
          Track financial performance based on paid invoices. 
          {currentTime ? ` Updated: ${format(currentTime, "PPpp")}` : " Loading update time..."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <RevenueStat
            title="Today's Revenue"
            value={formatCurrency(todaysRevenue)}
            period={format(todayForCalc, "PPP")}
            icon={IndianRupee}
          />
          <RevenueStat
            title="This Month's Revenue"
            value={formatCurrency(thisMonthRevenue)}
            period={format(todayForCalc, "MMMM yyyy")}
            icon={CalendarDays}
          />
          <RevenueStat
            title="This Year's Revenue"
            value={formatCurrency(thisYearRevenue)}
            period={format(todayForCalc, "yyyy")}
            icon={TrendingUp}
          />
        </div>

        {invoices.length === 0 && (
            <p className="mt-6 text-center text-muted-foreground">
                No invoicing data available yet. Create some invoices and mark them as paid to see revenue figures.
            </p>
        )}

        {invoices.length > 0 && (
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-4 text-center font-headline">Revenue Comparison</h3>
            <div className="h-[250px] w-full">
              <ChartContainer config={chartConfig}>
                <BarChart accessibilityLayer data={chartData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="period"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    stroke="hsl(var(--foreground))"
                  />
                  <YAxis
                    tickFormatter={(value) => formatCurrency(Number(value))}
                    tickLine={false}
                    axisLine={false}
                    stroke="hsl(var(--foreground))"
                    width={100}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={
                      <ChartTooltipContent
                        indicator="dot"
                        formatter={(value, name, item) => [formatCurrency(Number(value)), item.payload.period]}
                        labelClassName="font-semibold"
                      />
                    }
                  />
                  <Bar dataKey="revenue" fill="var(--color-revenue)" radius={4} />
                </BarChart>
              </ChartContainer>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface RevenueStatProps {
  title: string;
  value: string;
  period: string;
  icon: React.ElementType;
}

function RevenueStat({ title, value, period, icon: Icon }: RevenueStatProps) {
  return (
    <Card className="bg-card/50">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-5 w-5 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-primary">{value}</div>
        <p className="text-xs text-muted-foreground">{period}</p>
      </CardContent>
    </Card>
  );
}
