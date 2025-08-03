
"use client";

import * as React from "react";
import { format, isSameDay } from "date-fns";
import { Calendar as CalendarIcon, Printer, Download, User, Pill, ReceiptText } from "lucide-react";

import { useSharedInvoices, useSharedPatients, useSharedFollowUps, useSharedPrescriptions } from "@/hooks/use-shared-data";
import type { Invoice, Patient, FollowUp, Prescription } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { calculateAge } from "@/lib/utils";

interface DailyVisit {
    patient: Patient;
    visit: FollowUp;
    prescriptions: Prescription[];
    invoices: Invoice[];
}

const escapeCsvCell = (cellData: any): string => {
    const data = String(cellData ?? "");
    if (data.includes(",") || data.includes('"') || data.includes("\n")) {
        return `"${data.replace(/"/g, '""')}"`;
    }
    return data;
};

export function VisitSummaryReport() {
    const [patients] = useSharedPatients();
    const [followUps] = useSharedFollowUps();
    const [prescriptions] = useSharedPrescriptions();
    const [invoices] = useSharedInvoices();
    const [selectedDate, setSelectedDate] = React.useState<Date>(new Date());
    const { toast } = useToast();

    const dailyVisits: DailyVisit[] = React.useMemo(() => {
        const completedVisits = followUps.filter(f =>
            f.status === 'Completed' && isSameDay(new Date(f.appointmentDate), selectedDate)
        );

        return completedVisits.map(visit => {
            const patient = patients.find(p => p.id === visit.patientId);
            if (!patient) return null;

            const visitPrescriptions = prescriptions.filter(p => p.patientId === patient.id && isSameDay(new Date(p.prescriptionDate), selectedDate));
            const visitInvoices = invoices.filter(i => i.patientId === patient.id && isSameDay(new Date(i.invoiceDate), selectedDate));

            return {
                patient,
                visit,
                prescriptions: visitPrescriptions,
                invoices: visitInvoices,
            };
        }).filter((v): v is DailyVisit => v !== null);

    }, [followUps, patients, prescriptions, invoices, selectedDate]);


    const handlePrint = () => {
        const printContent = document.getElementById('visit-summary-print-area')?.innerHTML;
        if (printContent) {
            const printWindow = window.open('', '_blank');
            if (printWindow) {
                printWindow.document.write(`<html><head><title>Visit Summary for ${format(selectedDate, "PPP")}</title>`);
                printWindow.document.write('<style>body{font-family: Arial, sans-serif; margin: 20px;} table{width: 100%; border-collapse: collapse;} th, td{border: 1px solid #ddd; padding: 8px; text-align: left; vertical-align: top;} th{background-color: #f2f2f2;} h1, h2{text-align: center;} ul{padding-left: 20px; margin: 0;}</style>');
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
        if (dailyVisits.length === 0) {
            toast({ title: "No Data", description: "There are no completed visits to export for this date." });
            return;
        }

        const csvRows = [];
        const headers = ["Patient Name", "Age", "Gender", "Reason for Visit", "Notes", "Prescribed Drugs", "Lab Tests", "Invoices Count"];
        csvRows.push(headers.join(","));

        for (const { patient, visit, prescriptions, invoices } of dailyVisits) {
            const drugs = prescriptions.flatMap(p => p.items.map(i => `${i.drugName} (${i.dosage})`)).join('; ');
            const tests = prescriptions.flatMap(p => p.labTests || []).join('; ');
            const row = [
                `${patient.firstName} ${patient.lastName}`,
                calculateAge(new Date(patient.dateOfBirth)),
                patient.gender,
                visit.reason,
                visit.notes,
                drugs,
                tests,
                invoices.length
            ].map(escapeCsvCell).join(",");
            csvRows.push(row);
        }

        const csvString = csvRows.join("\n");
        const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `Visit_Summary_${format(selectedDate, "yyyy-MM-dd")}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast({ title: "Export Successful", description: "Visit summary report has been downloaded as CSV." });
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <CardTitle>Daily Visit Summary</CardTitle>
                        <CardDescription>A summary of all completed patient visits on a specific day.</CardDescription>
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
                        <Button onClick={handleExportToCsv} disabled={dailyVisits.length === 0} variant="outline"><Download className="mr-2 h-4 w-4" />Export CSV</Button>
                        <Button onClick={handlePrint} disabled={dailyVisits.length === 0}><Printer className="mr-2 h-4 w-4" />Print Report</Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div id="visit-summary-print-area">
                    <h1 style={{ display: 'none' }}>Visit Summary Report</h1>
                    <h2 style={{ display: 'none' }}>{format(selectedDate, "PPP")}</h2>
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Patient Details</TableHead>
                                    <TableHead>Visit Details</TableHead>
                                    <TableHead>Actions Taken</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {dailyVisits.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={3} className="h-24 text-center">
                                            No completed visits found for this date.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    dailyVisits.map(({ patient, visit, prescriptions, invoices }) => (
                                        <TableRow key={visit.id}>
                                            <TableCell className="align-top">
                                                <div className="font-bold">{patient.firstName} {patient.lastName}</div>
                                                <div className="text-sm text-muted-foreground">
                                                    {calculateAge(new Date(patient.dateOfBirth))} / {patient.gender.charAt(0)}
                                                </div>
                                                <div className="text-xs">{patient.contactNumber}</div>
                                            </TableCell>
                                            <TableCell className="align-top max-w-sm">
                                                <p className="font-semibold">{visit.reason}</p>
                                                <p className="text-xs text-muted-foreground whitespace-pre-wrap">{visit.notes}</p>
                                            </TableCell>
                                            <TableCell className="align-top">
                                                <div className="space-y-2">
                                                    {prescriptions.length > 0 && (
                                                        <div>
                                                            <div className="flex items-center gap-1.5 font-semibold text-sm">
                                                                <Pill className="h-4 w-4 text-primary" /> Prescriptions ({prescriptions.length})
                                                            </div>
                                                            <ul className="list-disc list-inside text-xs pl-2">
                                                                {prescriptions.flatMap(p => p.items).map(item => <li key={item.drugName}>{item.drugName}</li>)}
                                                                {prescriptions.flatMap(p => p.labTests || []).map(test => <li key={test}>Test: {test}</li>)}
                                                            </ul>
                                                        </div>
                                                    )}
                                                     {invoices.length > 0 && (
                                                        <div>
                                                            <div className="flex items-center gap-1.5 font-semibold text-sm">
                                                                <ReceiptText className="h-4 w-4 text-primary" /> Invoices ({invoices.length})
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
