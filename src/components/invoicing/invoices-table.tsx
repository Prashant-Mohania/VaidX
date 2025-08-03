
"use client";

import type { Invoice, Patient, FacilityDetails } from "@/lib/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Edit, Trash2, FileTextIcon, MoreHorizontal, Printer } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { printInvoice } from "@/lib/print-utils";

interface InvoicesTableProps {
  invoices: Invoice[];
  patients: Patient[]; 
  facilityDetails: FacilityDetails | null;
  onUpdateStatus: (invoiceId: string, status: Invoice['status']) => void;
}

export function InvoicesTable({ invoices, patients, facilityDetails, onUpdateStatus }: InvoicesTableProps) {
  const getPatientInfo = (patientId: string): Patient | null => {
    return patients.find(p => p.id === patientId) || null;
  };

  const calculateTotal = (items: Invoice['items']) => {
    return items.reduce((sum, item) => sum + (Number(item.quantity) * Number(item.unitPrice)), 0);
  };

  const formatCurrencyINR = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
  };

  const getStatusColor = (status: Invoice['status']) => {
    switch (status) {
      case "Paid": return "bg-green-500 hover:bg-green-600";
      case "Sent": return "bg-blue-500 hover:bg-blue-600";
      case "Overdue": return "bg-red-500 hover:bg-red-600";
      case "Draft":
      default:
        return "bg-gray-500 hover:bg-gray-600";
    }
  };

  const handlePrint = (invoice: Invoice) => {
    const patient = getPatientInfo(invoice.patientId);
    if (patient) {
      printInvoice(invoice, patient, facilityDetails);
    }
  };


  if (invoices.length === 0) {
    return <p className="text-muted-foreground text-center py-8">No invoices created yet.</p>;
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice ID</TableHead>
            <TableHead>Patient</TableHead>
            <TableHead>Invoice Date</TableHead>
            <TableHead>Total Amount</TableHead>
            <TableHead>Payment Method</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => {
            const patientName = getPatientInfo(invoice.patientId);
            return (
            <TableRow key={invoice.id}>
              <TableCell className="font-medium">INV-{invoice.id?.slice(-4) ?? 'N/A'}</TableCell>
              <TableCell>{patientName ? `${patientName.firstName} ${patientName.lastName}` : "Unknown Patient"}</TableCell>
              <TableCell>{format(new Date(invoice.invoiceDate), "PPP")}</TableCell>
              <TableCell>{formatCurrencyINR(calculateTotal(invoice.items))}</TableCell>
              <TableCell>{invoice.paymentMethod}</TableCell>
              <TableCell>
                <Badge className={cn(getStatusColor(invoice.status), "text-white")}>
                  {invoice.status}
                </Badge>
              </TableCell>
              <TableCell className="text-right space-x-1">
                <Button variant="ghost" size="icon" className="hover:text-primary" onClick={() => handlePrint(invoice)}>
                  <Printer className="h-4 w-4" />
                  <span className="sr-only">Print</span>
                </Button>
                <Button variant="ghost" size="icon" className="hover:text-primary">
                  <FileTextIcon className="h-4 w-4" />
                  <span className="sr-only">View</span>
                </Button>
                <Button variant="ghost" size="icon" className="hover:text-primary">
                  <Edit className="h-4 w-4" />
                  <span className="sr-only">Edit</span>
                </Button>
                 <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="hover:bg-muted">
                      <MoreHorizontal className="h-4 w-4" />
                      <span className="sr-only">Change Status</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {(["Draft", "Sent", "Paid", "Overdue"] as Invoice['status'][]).map(statusOption => (
                      <DropdownMenuItem 
                        key={statusOption}
                        onClick={() => invoice.id && onUpdateStatus(invoice.id, statusOption)}
                        disabled={invoice.status === statusOption}
                      >
                        Mark as {statusOption}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button variant="ghost" size="icon" className="hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Delete</span>
                </Button>
              </TableCell>
            </TableRow>
          );
        })}
        </TableBody>
      </Table>
    </div>
  );
}
