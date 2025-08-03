
"use client";

import * as React from "react";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { Calendar as CalendarIcon, Printer, Download } from "lucide-react";

import { useSharedInvoices } from "@/hooks/use-shared-data";
import type { Invoice } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { ChartContainer, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { useToast } from "@/hooks/use-toast";

const calculateTotal = (items: Invoice['items']) => items.reduce((sum, item) => sum + (Number(item.quantity) * Number(item.unitPrice)), 0);
const formatCurrencyINR = (amount: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

const escapeCsvCell = (cellData: any): string => {
    const data = String(cellData ?? ""); 
    if (data.includes(",") || data.includes('"') || data.includes("\n")) {
      return `"${data.replace(/"/g, '""')}"`;
    }
    return data;
};

export function MonthlyRevenueReport() {
    const [invoices] = useSharedInvoices();
    const [selectedMonth, setSelectedMonth] = React.useState<Date>(new Date());
    const { toast } = useToast();

    const monthlyData = React.useMemo(() => {
        const start = startOfMonth(selectedMonth);
        const end = endOfMonth(selectedMonth);
        const daysInMonth = end.getDate();
        const dailyRevenue: { date: string, revenue: number }[] = Array.from({ length: daysInMonth }, (_, i) => ({
            date: format(new Date(start.getFullYear(), start.getMonth(), i + 1), "yyyy-MM-dd"),
            revenue: 0,
        }));

        const paidInvoices = invoices.filter(inv => inv.status === 'Paid');

        paidInvoices.forEach(invoice => {
            const invoiceDate = new Date(invoice.invoiceDate);
            if (invoiceDate >= start && invoiceDate <= end) {
                const dayOfMonth = invoiceDate.getDate() - 1;
                dailyRevenue[dayOfMonth].revenue += calculateTotal(invoice.items);
            }
        });

        return dailyRevenue.map(d => ({ ...d, date: format(new Date(d.date), "d") }));
    }, [invoices, selectedMonth]);

    const totalMonthRevenue = React.useMemo(() => monthlyData.reduce((sum, day) => sum + day.revenue, 0), [monthlyData]);

    const handlePrint = () => {
         const printContent = document.getElementById('monthly-revenue-print-area')?.innerHTML;
        if (printContent) {
            const printWindow = window.open('', '_blank');
            if(printWindow) {
                printWindow.document.write(`<html><head><title>Monthly Revenue Report for ${format(selectedMonth, "MMMM yyyy")}</title>`);
                printWindow.document.write('<style>body{font-family: Arial, sans-serif; margin: 20px;} h1, h2{text-align: center;} .recharts-wrapper{margin: 0 auto;}</style>');
                printWindow.document.write('</head><body>');
                printWindow.document.write(`<h1>Monthly Revenue Report</h1><h2>${format(selectedMonth, "MMMM yyyy")}</h2>`);
                printWindow.document.write(printContent);
                printWindow.document.write(`<h2>Total Revenue: ${formatCurrencyINR(totalMonthRevenue)}</h2>`);
                printWindow.document.write('</body></html>');
                printWindow.document.close();
                printWindow.focus();
                printWindow.print();
            }
        }
    };
    
    const handleExportToCsv = () => {
        if (monthlyData.length === 0) {
            toast({ title: "No Data", description: "There is no revenue data to export for this month." });
            return;
        }

        const csvRows = [];
        const headers = ["Date", "Revenue"];
        csvRows.push(headers.join(","));

        for (const day of monthlyData) {
            const fullDate = `${format(selectedMonth, 'yyyy-MM')}-${String(day.date).padStart(2, '0')}`;
            const row = [
                fullDate,
                day.revenue
            ].map(escapeCsvCell).join(",");
            csvRows.push(row);
        }

        const csvString = csvRows.join("\n");
        const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `Monthly_Revenue_${format(selectedMonth, "yyyy-MM")}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast({ title: "Export Successful", description: "Monthly revenue report has been downloaded as CSV." });
    };

    const chartConfig = {
        revenue: { label: "Revenue", color: "hsl(var(--primary))" },
    } satisfies ChartConfig;

    return (
        <Card>
            <CardHeader>
                 <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <CardTitle>Monthly Revenue Report</CardTitle>
                        <CardDescription>A summary of daily revenue for the selected month.</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                        <Popover>
                            <PopoverTrigger asChild>
                            <Button variant="outline">
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {format(selectedMonth, "MMMM yyyy")}
                            </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                            <Calendar
                                mode="single"
                                selected={selectedMonth}
                                onSelect={(date) => date && setSelectedMonth(date)}
                                onMonthChange={setSelectedMonth}
                                initialFocus
                                captionLayout="dropdown-buttons"
                                fromYear={new Date().getFullYear() - 5}
                                toYear={new Date().getFullYear()}
                            />
                            </PopoverContent>
                        </Popover>
                        <Button onClick={handleExportToCsv} disabled={totalMonthRevenue === 0} variant="outline"><Download className="mr-2 h-4 w-4"/>Export CSV</Button>
                        <Button onClick={handlePrint}><Printer className="mr-2 h-4 w-4"/>Print Report</Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="text-center mb-4">
                    <p className="text-muted-foreground">Total Revenue for {format(selectedMonth, "MMMM yyyy")}</p>
                    <p className="text-3xl font-bold">{formatCurrencyINR(totalMonthRevenue)}</p>
                </div>
                <div id="monthly-revenue-print-area">
                    <div className="h-[400px] w-full">
                        <ChartContainer config={chartConfig}>
                            <BarChart data={monthlyData}>
                                <CartesianGrid vertical={false} />
                                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                                <YAxis tickFormatter={(value) => formatCurrencyINR(Number(value))} />
                                <Tooltip cursor={{ fill: 'hsl(var(--muted)/0.3)' }} content={<ChartTooltipContent formatter={(value) => formatCurrencyINR(Number(value))} />} />
                                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={4} />
                            </BarChart>
                        </ChartContainer>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
