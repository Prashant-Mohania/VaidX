
"use client";

import * as React from "react";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { Calendar as CalendarIcon, Printer, Download } from "lucide-react";

import { useToast } from "@/hooks/use-toast";
import { type Expense, LOCAL_STORAGE_KEY_EXPENSES } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Pie, PieChart, Cell } from "recharts";
import { ChartContainer, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

const formatCurrencyINR = (amount: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

const escapeCsvCell = (cellData: any): string => {
    const data = String(cellData ?? ""); 
    if (data.includes(",") || data.includes('"') || data.includes("\n")) {
      return `"${data.replace(/"/g, '""')}"`;
    }
    return data;
};

export function ExpensesSummaryReport() {
    const { toast } = useToast();
    const [expenses, setExpenses] = React.useState<Expense[]>([]);
    const [selectedMonth, setSelectedMonth] = React.useState<Date>(new Date());
    
    React.useEffect(() => {
        const storedExpenses = localStorage.getItem(LOCAL_STORAGE_KEY_EXPENSES);
        if (storedExpenses) {
            try {
                const parsedExpenses = JSON.parse(storedExpenses).map((exp: any) => ({
                ...exp,
                expenseDate: new Date(exp.expenseDate),
                dueDate: new Date(exp.dueDate),
                amount: Number(exp.amount),
                }));
                setExpenses(parsedExpenses);
            } catch (error) {
                console.error("Failed to parse expenses from localStorage", error);
                toast({
                title: "Error",
                description: "Could not load saved expenses. Data might be corrupted.",
                variant: "destructive",
                });
            }
        }
    }, [toast]);

    const monthlyExpenses = React.useMemo(() => {
        const start = startOfMonth(selectedMonth);
        const end = endOfMonth(selectedMonth);
        return expenses.filter(expense => {
            const expenseDate = new Date(expense.expenseDate);
            return expenseDate >= start && expenseDate <= end;
        });
    }, [expenses, selectedMonth]);

    const totalMonthExpense = React.useMemo(() => monthlyExpenses.reduce((sum, exp) => sum + exp.amount, 0), [monthlyExpenses]);

    const expensesByType = React.useMemo(() => {
        const typeMap: Record<string, number> = {};
        monthlyExpenses.forEach(exp => {
            typeMap[exp.expenseType] = (typeMap[exp.expenseType] || 0) + exp.amount;
        });
        return Object.entries(typeMap).map(([name, value]) => ({ name, value })).sort((a,b) => b.value - a.value);
    }, [monthlyExpenses]);

    const handlePrint = () => {
        const printContent = document.getElementById('expenses-print-area')?.innerHTML;
        if (printContent) {
            const printWindow = window.open('', '_blank');
            if(printWindow) {
                printWindow.document.write(`<html><head><title>Expenses Report for ${format(selectedMonth, "MMMM yyyy")}</title>`);
                printWindow.document.write('<style>body{font-family: Arial, sans-serif; margin: 20px;} table{width: 100%; border-collapse: collapse;} th, td{border: 1px solid #ddd; padding: 8px; text-align: left;} th{background-color: #f2f2f2;} h1, h2{text-align: center;} .total-row{font-weight: bold;}</style>');
                printWindow.document.write('</head><body>');
                printWindow.document.write(printContent);
                printWindow.document.write('</body></html>');
                printWindow.document.close();
                printWindow.focus();
                printWindow.print();
            }
        }
    };
    
    const handleExportToCsv = () => {
        if (expensesByType.length === 0) {
            toast({ title: "No Data", description: "There are no expenses to export for this month." });
            return;
        }

        const csvRows = [];
        const headers = ["Expense Type", "Amount"];
        csvRows.push(headers.join(","));

        for (const item of expensesByType) {
            const row = [
                item.name,
                item.value
            ].map(escapeCsvCell).join(",");
            csvRows.push(row);
        }
        
        csvRows.push("");
        csvRows.push(`Total,${escapeCsvCell(totalMonthExpense)}`);

        const csvString = csvRows.join("\n");
        const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `Expenses_Report_${format(selectedMonth, "yyyy-MM")}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast({ title: "Export Successful", description: "Expenses report has been downloaded as CSV." });
    };

    const chartConfig = {
        value: { label: "Amount" },
    } satisfies ChartConfig;

    return (
        <Card>
             <CardHeader>
                 <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <CardTitle>Monthly Expenses Report</CardTitle>
                        <CardDescription>A summary of all expenses for the selected month.</CardDescription>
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
                        <Button onClick={handleExportToCsv} disabled={expensesByType.length === 0} variant="outline"><Download className="mr-2 h-4 w-4"/>Export CSV</Button>
                        <Button onClick={handlePrint}><Printer className="mr-2 h-4 w-4"/>Print Report</Button>
                    </div>
                </div>
            </CardHeader>
             <CardContent>
                <div id="expenses-print-area">
                    <h1 style={{display: 'none'}}>Expenses Report for {format(selectedMonth, "MMMM yyyy")}</h1>
                    <div className="text-center mb-6">
                        <p className="text-muted-foreground">Total Expenses for {format(selectedMonth, "MMMM yyyy")}</p>
                        <p className="text-3xl font-bold">{formatCurrencyINR(totalMonthExpense)}</p>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div>
                             <h3 className="font-semibold text-lg mb-2 text-center">Expense Breakdown by Type</h3>
                             <Table>
                                 <TableHeader>
                                     <TableRow>
                                         <TableHead>Type</TableHead>
                                         <TableHead className="text-right">Amount</TableHead>
                                     </TableRow>
                                 </TableHeader>
                                 <TableBody>
                                    {expensesByType.length === 0 ? (
                                        <TableRow><TableCell colSpan={2} className="h-24 text-center">No expenses for this month.</TableCell></TableRow>
                                    ) : (
                                        expensesByType.map(item => (
                                            <TableRow key={item.name}><TableCell>{item.name}</TableCell><TableCell className="text-right">{formatCurrencyINR(item.value)}</TableCell></TableRow>
                                        ))
                                    )}
                                 </TableBody>
                                 <TableFooter>
                                     <TableRow className="total-row">
                                        <TableCell className="font-bold">Total</TableCell>
                                        <TableCell className="text-right font-bold">{formatCurrencyINR(totalMonthExpense)}</TableCell>
                                     </TableRow>
                                 </TableFooter>
                             </Table>
                        </div>
                        <div className="flex flex-col items-center">
                             <h3 className="font-semibold text-lg mb-2 text-center">Visual Distribution</h3>
                             <div className="h-[300px] w-full">
                                <ChartContainer config={chartConfig}>
                                    <PieChart>
                                        <Tooltip content={<ChartTooltipContent nameKey="name" hideLabel />} />
                                        <Pie data={expensesByType} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={120} labelLine={false} label={({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }) => {
                                            const RADIAN = Math.PI / 180;
                                            const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                                            const x = cx + radius * Math.cos(-midAngle * RADIAN);
                                            const y = cy + radius * Math.sin(-midAngle * RADIAN);
                                            return (percent > 0.05) ? (
                                                <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize="12">
                                                {`$ { (percent * 100).toFixed(0)}%`}
                                                </text>
                                            ) : null;
                                        }}>
                                            {expensesByType.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                    </PieChart>
                                </ChartContainer>
                             </div>
                        </div>
                    </div>
                </div>
             </CardContent>
        </Card>
    );
}
