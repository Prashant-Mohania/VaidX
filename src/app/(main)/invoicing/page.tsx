
"use client";

import * as React from "react";
import { PlusCircle, ReceiptText, Calendar as CalendarIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { InvoiceForm } from "@/components/invoicing/invoice-form";
import { InvoicesTable } from "@/components/invoicing/invoices-table";
import type { Invoice, Patient, FacilityDetails } from "@/lib/types";
import { FACILITY_DETAILS_STORAGE_KEY } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format, isWithinInterval, startOfDay, endOfDay } from "date-fns";
import type { DateRange } from "react-day-picker";
import { cn } from "@/lib/utils";
import { useSharedInvoices, useSharedPatients } from "@/hooks/use-shared-data";

export default function InvoicingPage() {
  const [invoices, setInvoices] = useSharedInvoices();
  const [patients, setPatients] = useSharedPatients();
  
  const [facilityDetails, setFacilityDetails] = React.useState<FacilityDetails | null>(null);
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const { toast } = useToast();
  const [selectedDateRange, setSelectedDateRange] = React.useState<DateRange | undefined>(undefined);

  React.useEffect(() => {
    // Load facility details from localStorage (this is not shared state)
    if (typeof window !== "undefined") {
      const storedFacilityDetails = localStorage.getItem(FACILITY_DETAILS_STORAGE_KEY);
      if (storedFacilityDetails) {
          try {
              setFacilityDetails(JSON.parse(storedFacilityDetails));
          } catch (error) {
              console.error("Failed to parse facility details from localStorage for invoicing", error);
          }
      }
    }
  }, []);

  const addInvoice = (invoice: Omit<Invoice, 'id'>) => {
    const newInvoice = { ...invoice, id: String(Date.now()) + Math.random().toString(36).substring(2,7) };
    const newInvoices = [...invoices, newInvoice].sort((a, b) => new Date(b.invoiceDate).getTime() - new Date(a.invoiceDate).getTime());
    setInvoices(newInvoices);
    setIsFormOpen(false);
    
    const patient = patients.find(p => p.id === newInvoice.patientId);
    toast({
        title: "Invoice Created",
        description: `Invoice INV-${newInvoice.id.slice(-4)} for ${patient ? `${patient.firstName} ${patient.lastName}` : 'the patient'} has been created.`,
    });
  };

  const addPatient = (patientData: Omit<Patient, 'id'>): Patient => {
    const newPatient: Patient = {
      ...patientData,
      id: String(Date.now()) + Math.random().toString(36).substring(2,7),
    };
    const updatedPatients = [...patients, newPatient];
    setPatients(updatedPatients);
    toast({
        title: "Patient Added",
        description: `${newPatient.firstName} ${newPatient.lastName} has been added to the patient list.`,
    });
    return newPatient;
  };
  
  const updateInvoiceStatus = (invoiceId: string, status: Invoice['status']) => {
    const updatedInvoices = invoices.map(inv => inv.id === invoiceId ? { ...inv, status } : inv);
    setInvoices(updatedInvoices);
    toast({
        title: "Invoice Updated",
        description: `Invoice INV-${invoiceId.slice(-4)} status changed to ${status}.`,
    });
  };

  const filteredInvoices = React.useMemo(() => {
    if (!selectedDateRange || (!selectedDateRange.from && !selectedDateRange.to)) {
      return invoices.sort((a,b) => new Date(b.invoiceDate).getTime() - new Date(a.invoiceDate).getTime());
    }
    return invoices.filter(invoice => {
      const invoiceDate = new Date(invoice.invoiceDate);
      if (selectedDateRange.from && selectedDateRange.to) {
        return isWithinInterval(invoiceDate, { start: startOfDay(selectedDateRange.from), end: endOfDay(selectedDateRange.to) });
      }
      if (selectedDateRange.from) {
        return invoiceDate >= startOfDay(selectedDateRange.from);
      }
      if (selectedDateRange.to) {
        return invoiceDate <= endOfDay(selectedDateRange.to);
      }
      return true;
    }).sort((a,b) => new Date(b.invoiceDate).getTime() - new Date(a.invoiceDate).getTime());
  }, [invoices, selectedDateRange]);


  return (
    <div className="container mx-auto py-8">
      <PageHeader
        title="Invoicing Management"
        description="Generate and manage patient invoices for services rendered."
        icon={ReceiptText}
        actions={
          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Create New Invoice
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-3xl">
              <DialogHeader>
                <DialogTitle>Create New Invoice</DialogTitle>
                <DialogDescription>
                  Select an existing patient or add a new one, then fill in the invoice details.
                </DialogDescription>
              </DialogHeader>
              <InvoiceForm 
                onAddInvoice={addInvoice} 
                onAddPatient={addPatient}
                patients={patients} 
                onClose={() => setIsFormOpen(false)}
              />
            </DialogContent>
          </Dialog>
        }
      />

      <Card>
        <CardHeader>
           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <CardTitle>Invoice List</CardTitle>
                    <CardDescription>A list of all generated invoices. Filter by date range using the picker.</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                    <Popover>
                        <PopoverTrigger asChild>
                        <Button
                            id="date"
                            variant={"outline"}
                            className={cn(
                            "w-full sm:w-[260px] justify-start text-left font-normal",
                            !selectedDateRange && "text-muted-foreground"
                            )}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {selectedDateRange?.from ? (
                            selectedDateRange.to ? (
                                <>
                                {format(selectedDateRange.from, "LLL dd, y")} -{" "}
                                {format(selectedDateRange.to, "LLL dd, y")}
                                </>
                            ) : (
                                format(selectedDateRange.from, "LLL dd, y")
                            )
                            ) : (
                            <span>Pick an invoice date range</span>
                            )}
                        </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="end">
                        <Calendar
                            initialFocus
                            mode="range"
                            defaultMonth={selectedDateRange?.from}
                            selected={selectedDateRange}
                            onSelect={setSelectedDateRange}
                            numberOfMonths={2}
                        />
                        </PopoverContent>
                    </Popover>
                    {selectedDateRange && (selectedDateRange.from || selectedDateRange.to) && (
                        <Button variant="ghost" size="icon" onClick={() => setSelectedDateRange(undefined)} className="h-9 w-9">
                            <X className="h-4 w-4" />
                            <span className="sr-only">Clear date range</span>
                        </Button>
                    )}
                </div>
            </div>
        </CardHeader>
        <CardContent>
          <InvoicesTable 
            invoices={filteredInvoices} 
            patients={patients} 
            facilityDetails={facilityDetails}
            onUpdateStatus={updateInvoiceStatus} 
          />
        </CardContent>
      </Card>
    </div>
  );
}
