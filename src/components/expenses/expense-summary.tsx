"use client";

import * as React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import type { Expense } from "@/lib/types";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Cell } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  TrendingDown,
  Coins,
  CheckCircle,
  AlertCircle,
  CalendarDays,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  format,
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  isWithinInterval,
  subMonths,
  addMonths,
} from "date-fns";

interface ExpenseSummaryProps {
  expenses: Expense[]; // These are potentially pre-filtered by the main page's date range picker
}

const formatCurrencyINR = (amount: number): string => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const expenseTypeColors: {
  [key in Expense["expenseType"] | "Default"]: string;
} = {
  Medicines: "hsl(var(--chart-1))",
  Salary: "hsl(var(--chart-2))",
  Rent: "hsl(var(--chart-3))",
  "Electricity Bill": "hsl(var(--chart-4))",
  Miscellaneous: "hsl(var(--chart-5))",
  Default: "hsl(var(--muted))",
};

// Helper function to get expenses for a specific period from a given list
const getExpensesForPeriod = (
  expenseList: Expense[],
  startDate: Date,
  endDate: Date
): Expense[] => {
  return expenseList.filter((exp) => {
    const expenseDate = new Date(exp.expenseDate);
    return isWithinInterval(expenseDate, {
      start: startOfDay(startDate),
      end: endOfDay(endDate),
    });
  });
};

const calculateTotalAmount = (expenseList: Expense[]): number => {
  return expenseList.reduce((sum, exp) => sum + exp.amount, 0);
};

export function ExpenseSummary({
  expenses: filteredExpensesFromPage,
}: ExpenseSummaryProps) {
  const [summaryFocusDate, setSummaryFocusDate] = React.useState<Date>(
    new Date()
  );
  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false);

  // Overall stats based on the (potentially pre-filtered) expenses passed from the page
  const totalExpensesFiltered = calculateTotalAmount(filteredExpensesFromPage);
  const totalPaidFiltered = calculateTotalAmount(
    filteredExpensesFromPage.filter((exp) => exp.status === "Paid")
  );
  const totalDueFiltered = calculateTotalAmount(
    filteredExpensesFromPage.filter((exp) => exp.status === "Due")
  );

  // Quick stats for current day/week/month, calculated from the filteredExpensesFromPage
  const today = new Date();
  const expensesToday = getExpensesForPeriod(
    filteredExpensesFromPage,
    startOfDay(today),
    endOfDay(today)
  );
  const totalToday = calculateTotalAmount(expensesToday);

  const expensesThisWeek = getExpensesForPeriod(
    filteredExpensesFromPage,
    startOfWeek(today),
    endOfWeek(today)
  );
  const totalThisWeek = calculateTotalAmount(expensesThisWeek);

  const expensesThisCurrentMonth = getExpensesForPeriod(
    filteredExpensesFromPage,
    startOfMonth(today),
    endOfMonth(today)
  );
  const totalThisCurrentMonth = calculateTotalAmount(expensesThisCurrentMonth);

  // For the monthly deep-dive chart:
  const expensesForChartMonth = getExpensesForPeriod(
    filteredExpensesFromPage,
    startOfMonth(summaryFocusDate),
    endOfMonth(summaryFocusDate)
  );

  const expensesByTypeForChart = expensesForChartMonth.reduce(
    (acc, expense) => {
      const type = expense.expenseType;
      if (!acc[type]) {
        acc[type] = {
          type,
          total: 0,
          fill: expenseTypeColors[type] || expenseTypeColors.Default,
        };
      }
      acc[type].total += expense.amount;
      return acc;
    },
    {} as Record<string, { type: string; total: number; fill: string }>
  );

  const chartDataForSelectedMonth = Object.values(expensesByTypeForChart).sort(
    (a, b) => b.total - a.total
  );

  const chartConfigForSelectedMonth = React.useMemo(() => {
    const config = {} as ChartConfig;
    chartDataForSelectedMonth.forEach((item) => {
      config[item.type] = {
        label: item.type,
        color: item.fill,
      };
    });
    // Add a default for "total" if it's used as dataKey without specific type mapping
    if (!config.total && chartDataForSelectedMonth.length > 0) {
      config.total = { label: "Total", color: "hsl(var(--primary))" };
    }
    return config;
  }, [chartDataForSelectedMonth]);

  const handlePrevMonthForSummary = () => {
    setSummaryFocusDate((prev) => subMonths(prev, 1));
  };

  const handleNextMonthForSummary = () => {
    setSummaryFocusDate((prev) => addMonths(prev, 1));
  };

  const handleMonthSelectForSummary = (date: Date | undefined) => {
    if (date) {
      setSummaryFocusDate(date);
      setIsCalendarOpen(false); // Close popover on selection
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex-grow">
            <CardTitle className="flex items-center">
              <TrendingDown className="mr-2 h-6 w-6 text-primary" />
              Expense Summary
            </CardTitle>
            <CardDescription className="mt-1">
              Overview of expenses. Stats below are based on the main date
              filter (if active). Chart focuses on selected month.
            </CardDescription>
          </div>

          <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full sm:w-auto text-sm">
                <CalendarDays className="mr-2 h-4 w-4" />
                Chart Focus: {format(summaryFocusDate, "MMMM yyyy")}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="single"
                selected={summaryFocusDate}
                onSelect={handleMonthSelectForSummary}
                defaultMonth={summaryFocusDate}
                captionLayout="dropdown-buttons"
                fromYear={new Date().getFullYear() - 5} // Example: 5 years back
                toYear={new Date().getFullYear() + 5} // Example: 5 years forward
              />
              <div className="flex justify-between p-2 border-t">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handlePrevMonthForSummary}
                >
                  Prev Month
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSummaryFocusDate(new Date())}
                >
                  Current Month
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleNextMonthForSummary}
                >
                  Next Month
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </CardHeader>
      <CardContent className="space-y-8 pt-4">
        <div>
          <h3 className="text-md font-semibold mb-3 text-muted-foreground">
            Filtered Period Overview
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard
              title="Total Expenses"
              value={formatCurrencyINR(totalExpensesFiltered)}
              icon={Coins}
            />
            <StatCard
              title="Total Paid"
              value={formatCurrencyINR(totalPaidFiltered)}
              icon={CheckCircle}
              iconColor="text-green-500"
            />
            <StatCard
              title="Total Due"
              value={formatCurrencyINR(totalDueFiltered)}
              icon={AlertCircle}
              iconColor="text-amber-500"
            />
          </div>
        </div>

        <div>
          <h3 className="text-md font-semibold mb-3 text-muted-foreground">
            Quick Period Stats (within filtered range)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard
              title="Today's Expenses"
              value={formatCurrencyINR(totalToday)}
              icon={CalendarDays}
              period={format(today, "PPP")}
            />
            <StatCard
              title="This Week's Expenses"
              value={formatCurrencyINR(totalThisWeek)}
              icon={CalendarDays}
              period={`${format(startOfWeek(today), "MMM d")} - ${format(
                endOfWeek(today),
                "MMM d, yyyy"
              )}`}
            />
            <StatCard
              title="This Current Month's Expenses"
              value={formatCurrencyINR(totalThisCurrentMonth)}
              icon={CalendarDays}
              period={format(today, "MMMM yyyy")}
            />
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-1 text-center">
            Expenses by Type for {format(summaryFocusDate, "MMMM yyyy")}
          </h3>
          <p className="text-xs text-muted-foreground text-center mb-4">
            (Data reflects expenses within the main filter, focused on{" "}
            {format(summaryFocusDate, "MMMM yyyy")})
          </p>
          {chartDataForSelectedMonth.length > 0 ? (
            <div className="h-[350px] w-full">
              <ChartContainer config={chartConfigForSelectedMonth}>
                <BarChart
                  data={chartDataForSelectedMonth}
                  layout="vertical"
                  margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
                >
                  <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                  <XAxis
                    type="number"
                    tickFormatter={(value) => formatCurrencyINR(Number(value))}
                    stroke="hsl(var(--foreground))"
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    dataKey="type"
                    type="category"
                    tickLine={false}
                    axisLine={false}
                    stroke="hsl(var(--foreground))"
                    width={110} // Adjusted width for potentially longer labels
                    interval={0}
                  />
                  <ChartTooltip
                    cursor={{ fill: "hsl(var(--muted)/0.3)" }}
                    content={
                      <ChartTooltipContent
                        formatter={(value, name) => [
                          formatCurrencyINR(Number(value)),
                          name as string,
                        ]}
                      />
                    }
                  />
                  <Bar dataKey="total" radius={[0, 4, 4, 0]}>
                    {chartDataForSelectedMonth.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-6">
              No expense data to display in chart for{" "}
              {format(summaryFocusDate, "MMMM yyyy")} (based on current main
              filter).
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ElementType;
  iconColor?: string;
  period?: string;
}

function StatCard({
  title,
  value,
  icon: Icon,
  iconColor = "text-primary",
  period,
}: StatCardProps) {
  return (
    <Card className="bg-card/60 p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center space-x-3 mb-1">
        <div
          className={`p-2 rounded-full bg-primary/10 ${
            iconColor === "text-primary"
              ? ""
              : iconColor.replace("text-", "bg-") + "/10"
          }`}
        >
          <Icon className={`h-5 w-5 ${iconColor}`} />
        </div>
        <div>
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <p className="text-xl font-bold">{value}</p>
        </div>
      </div>
      {period && (
        <p className="text-xs text-muted-foreground mt-1 text-right">
          {period}
        </p>
      )}
    </Card>
  );
}
