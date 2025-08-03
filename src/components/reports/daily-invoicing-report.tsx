
"use client";

import * as React from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Printer, Download } from "lucide-react";

import { useSharedInvoices, useSharedPatients } from "@/hooks/use-shared-data";
import type { Invoice, Patient } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const calculateTotal = (items: Invoice['items']) => items.reduce((sum, item) => sum + (Number(item.quantity) * Number(item.unitPrice)), 0);
const formatCurrencyINR = (amount: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

const getStatusColor = (status: Invoice['status']) => {
    switch (status) {
        case "Paid": return "bg-green-500 hover:bg-green-600";
        case "Sent": return "bg-blue-500 hover:bg-blue-600";
        case "Overdue": return "bg-red-500 hover:bg-red-600";
        case "Draft":
        default: return "bg-gray-500 hover:bg-gray-600";
    }
};

const escapeCsvCell = (cellData: any): string => {
    const data = String(cellData ?? ""); 
    if (data.includes(",") || data.includes('"') || data.includes("\n")) {
      return `"${data.replace(/"/g, '""')}"`;
    }
    return data;
};

export function DailyInvoicingReport() {
    const [invoices] = useSharedInvoices();
    const [patients] = useSharedPatients();
    const [selectedDate, setSelectedDate] = React.useState<Date>(new Date());
    const { toast } = useToast();

    const dailyInvoices = React.useMemo(() => {
        return invoices.filter(invoice => 
            format(new Date(invoice.invoiceDate), 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd')
        );
    }, [invoices, selectedDate]);

    const totalRevenue = React.useMemo(() => 
        dailyInvoices.reduce((sum, inv) => sum + calculateTotal(inv.items), 0),
        [dailyInvoices]
    );

    const handlePrint = () => {
        const printContent = document.getElementById('daybook-print-area')?.innerHTML;
        if (printContent) {
            const printWindow = window.open('', '_blank');
            if(printWindow) {
                printWindow.document.write(`<html><head><title>Day Book Report for ${format(selectedDate, "PPP")}</title>`);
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
        if (dailyInvoices.length === 0) {
            toast({ title: "No Data", description: "There are no invoices to export for this date." });
            return;
        }

        const csvRows = [];
        const headers = ["Invoice ID", "Patient Name", "Status", "Total Amount"];
        csvRows.push(headers.join(","));

        for (const invoice of dailyInvoices) {
            const patient = patients.find(p => p.id === invoice.patientId);
            const patientName = patient ? `${patient.firstName} ${patient.lastName}` : "Unknown";
            const row = [
                `INV-${invoice.id?.slice(-4)}`,
                patientName,
                invoice.status,
                calculateTotal(invoice.items)
            ].map(escapeCsvCell).join(",");
            csvRows.push(row);
        }

        const csvString = csvRows.join("\n");
        const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `DayBook_Report_${format(selectedDate, "yyyy-MM-dd")}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast({ title: "Export Successful", description: "Day Book report has been downloaded as CSV." });
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <CardTitle>Invoicing Day Book</CardTitle>
                        <CardDescription>A detailed list of all invoices generated on a specific day.</CardDescription>
                    </div>
                     <div className="flex items-center gap-2">
                        <Popover>
                            <PopoverTrigger asChild>
                            <Button
                                variant={"outline"}
                                className={cn("w-[280px] justify-start text-left font-normal", !selectedDate && "text-muted-foreground")}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                            </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                            <Calendar
                                mode="single"
                                selected={selectedDate}
                                onSelect={(date) => date && setSelectedDate(date)}
                                initialFocus
                            />
                            </PopoverContent>
                        </Popover>
                        <Button onClick={handleExportToCsv} disabled={dailyInvoices.length === 0} variant="outline"><Download className="mr-2 h-4 w-4"/>Export CSV</Button>
                        <Button onClick={handlePrint} disabled={dailyInvoices.length === 0}><Printer className="mr-2 h-4 w-4"/>Print Report</Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div id="daybook-print-area">
                    <h1 style={{ display: 'none' }}>Day Book Report</h1>
                    <h2 style={{ display: 'none' }}>{format(selectedDate, "PPP")}</h2>
                    <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                        <TableRow>
                            <TableHead>Invoice ID</TableHead>
                            <TableHead>Patient Name</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Total Amount</TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
                        {dailyInvoices.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} className="h-24 text-center">
                                    No invoices found for this date.
                                </TableCell>
                            </TableRow>
                        ) : (
                            dailyInvoices.map(invoice => {
                                const patient = patients.find(p => p.id === invoice.patientId);
                                return (
                                    <TableRow key={invoice.id}>
                                        <TableCell className="font-medium">INV-{invoice.id?.slice(-4)}</TableCell>
                                        <TableCell>{patient ? `${patient.firstName} ${patient.lastName}` : 'Unknown'}</TableCell>
                                        <TableCell>
                                            <Badge className={cn(getStatusColor(invoice.status), "text-white")}>{invoice.status}</Badge>
                                        </TableCell>
                                        <TableCell className="text-right">{formatCurrencyINR(calculateTotal(invoice.items))}</TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                        </TableBody>
                        <TableFooter>
                            <TableRow className="total-row">
                                <TableCell colSpan={3} className="text-right font-bold">Total Revenue</TableCell>
                                <TableCell className="text-right font-bold">{formatCurrencyINR(totalRevenue)}</TableCell>
                            </TableRow>
                        </TableFooter>
                    </Table>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
