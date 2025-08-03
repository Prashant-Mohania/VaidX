
"use client";

import * as React from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { InvoiceSchema, PatientSchema, type Invoice, type Patient, type InvoiceItem, type Service, type PrescriptionItem } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { z } from "zod";
import { CalendarIcon, PlusCircle, Trash2, ChevronsUpDown, Check, Phone, Mail, Sparkles, Syringe } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSharedServices } from "@/hooks/use-shared-data";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DateInput } from "@/components/ui/date-input";

const itemCategories: InvoiceItem['category'][] = ["Consultation", "Medicines", "Regular Check-up", "Procedure", "Other"];

// Schema for the quick-add patient form fields
const NewPatientQuickSchema = PatientSchema.pick({
  firstName: true,
  lastName: true,
  dateOfBirth: true,
  gender: true,
  contactNumber: true,
  email: true,
  address: true,
});

// A new schema for the entire invoice form, handling the two patient modes
const InvoiceFormValidationSchema = InvoiceSchema.extend({
  patientSelectionType: z.enum(['existing', 'new']),
  newPatient: NewPatientQuickSchema.optional(),
  patientId: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.patientSelectionType === 'existing' && !data.patientId) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['patientId'],
      message: 'You must select an existing patient.',
    });
  }
  if (data.patientSelectionType === 'new') {
    const result = NewPatientQuickSchema.safeParse(data.newPatient);
    if (!result.success) {
      result.error.errors.forEach(err => {
        ctx.addIssue({
          ...err,
          path: ['newPatient', ...err.path],
        });
      });
    }
  }
});
type InvoiceFormData = z.infer<typeof InvoiceFormValidationSchema>;

interface InvoiceFormProps {
  onAddInvoice: (data: Omit<Invoice, 'id'>) => void;
  onAddPatient?: (data: Omit<Patient, 'id'>) => Patient;
  patients: Patient[];
  onClose: () => void;
  defaultPatientId?: string;
  suggestedItems?: PrescriptionItem[];
}

const getDescriptionLabel = (category?: InvoiceItem['category']) => {
  switch (category) {
    case 'Medicines': return 'Medicine Name';
    case 'Procedure': return 'Procedure Name';
    case 'Consultation': return 'Consultation For';
    case 'Regular Check-up': return 'Check-up Type';
    default: return 'Description / Details';
  }
};

export function InvoiceForm({ onAddInvoice, onAddPatient, patients, onClose, defaultPatientId, suggestedItems }: InvoiceFormProps) {
  const [isPatientSelectorOpen, setIsPatientSelectorOpen] = React.useState(false);
  const [patientSearchQuery, setPatientSearchQuery] = React.useState("");
  const [services] = useSharedServices();
  const currentYear = new Date().getFullYear();

  const form = useForm<InvoiceFormData>({
    resolver: zodResolver(InvoiceFormValidationSchema),
    defaultValues: {
      patientSelectionType: defaultPatientId ? 'existing' : 'existing',
      patientId: defaultPatientId,
      status: "Draft",
      paymentMethod: "Not Specified",
      items: [{ category: "Consultation", description: "", quantity: 1, unitPrice: 0 }],
      invoiceDate: new Date(),
      dueDate: new Date(),
    },
  });

  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: "items",
  });

  const watchedItems = form.watch("items");
  const patientSelectionType = form.watch("patientSelectionType");

  async function onSubmit(data: InvoiceFormData) {
    let finalPatientId = data.patientId;

    if (data.patientSelectionType === 'new' && data.newPatient && onAddPatient) {
      // Create a full patient object satisfying the main PatientSchema
      const fullNewPatientData: Omit<Patient, 'id'> = {
        ...data.newPatient,
        // Fill in defaults for fields not in the quick-add form
        insuranceProvider: '',
        insurancePolicyNumber: '',
        medicalHistorySummary: '',
        preExistingConditions: [],
      };
      const createdPatient = onAddPatient(fullNewPatientData);
      finalPatientId = createdPatient.id;
    }

    if (!finalPatientId) {
      // This should be caught by validation, but as a safeguard:
      form.setError("patientId", { type: "manual", message: "A patient must be selected or created." });
      return;
    }

    // Construct the final Invoice object
    const finalInvoice: Omit<Invoice, 'id'> = {
      patientId: finalPatientId,
      invoiceDate: data.invoiceDate,
      dueDate: data.dueDate,
      items: data.items,
      paymentMethod: data.paymentMethod,
      status: data.status,
      notes: data.notes,
    };
    
    onAddInvoice(finalInvoice);
    onClose();
  }
  
  const handleServiceSelect = (service: Service) => {
    append({
        category: "Procedure", // Default category, can be changed
        description: service.name,
        quantity: 1,
        unitPrice: service.price
    });
  };

  const handleAddCustomItem = () => {
    append({ category: "Other", description: "", quantity: 1, unitPrice: 0 });
  };
  
  const handleAddFromPrescription = () => {
    if (suggestedItems) {
      suggestedItems.forEach(item => {
        append({
          category: "Medicines",
          description: item.drugName,
          quantity: 1, // Default quantity, can be changed by user
          unitPrice: 0, // Price to be filled in by user
        });
      });
    }
  };


  const selectedPatientId = form.watch("patientId");
  const selectedPatient = patients.find(p => p.id === selectedPatientId);

  const filteredPatients = patients.filter(patient =>
    `${patient.firstName} ${patient.lastName}`
      .toLowerCase()
      .includes(patientSearchQuery.toLowerCase())
  );

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-0">
        <ScrollArea className="h-[calc(100vh-20rem)] pr-6">
          <div className="space-y-6">
            
            {!defaultPatientId ? (
              <>
                <FormField
                  control={form.control}
                  name="patientSelectionType"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Patient</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex space-x-4"
                        >
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="existing" />
                            </FormControl>
                            <FormLabel className="font-normal">Select Existing Patient</FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="new" />
                            </FormControl>
                            <FormLabel className="font-normal">Add New Patient</FormLabel>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {patientSelectionType === 'existing' && (
                  <FormField
                    control={form.control}
                    name="patientId"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Select Patient</FormLabel>
                        <Popover open={isPatientSelectorOpen} onOpenChange={setIsPatientSelectorOpen}>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button variant="outline" role="combobox" className={cn("w-full justify-between", !field.value && "text-muted-foreground")}>
                                {selectedPatient ? `${selectedPatient.firstName} ${selectedPatient.lastName}` : "Select patient..."}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                            <div className="p-2"><Input placeholder="Search patient..." value={patientSearchQuery} onChange={(e) => setPatientSearchQuery(e.target.value)} className="mb-2"/></div>
                            <ScrollArea className="h-[200px]">
                              {filteredPatients.length === 0 && <p className="p-4 text-sm text-muted-foreground text-center">No patient found.</p>}
                              {filteredPatients.map((patient) => (
                                <Button variant="ghost" key={patient.id} onClick={() => { form.setValue("patientId", patient.id!); setIsPatientSelectorOpen(false); setPatientSearchQuery(""); }} className="w-full justify-start font-normal h-auto py-2 px-3">
                                  <Check className={cn("mr-2 h-4 w-4", patient.id === field.value ? "opacity-100" : "opacity-0")}/>
                                  {patient.firstName} {patient.lastName}
                                </Button>
                              ))}
                            </ScrollArea>
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                        {selectedPatient && (
                          <div className="mt-2 space-y-1 text-xs text-muted-foreground border p-2 rounded-md bg-muted/50">
                            <div className="flex items-center gap-1.5"><Phone className="h-3 w-3" /><span>{selectedPatient.contactNumber || "N/A"}</span></div>
                            <div className="flex items-center gap-1.5"><Mail className="h-3 w-3" /><span>{selectedPatient.email || "N/A"}</span></div>
                          </div>
                        )}
                      </FormItem>
                    )}
                  />
                )}

                {patientSelectionType === 'new' && (
                  <div className="p-4 border rounded-lg space-y-4 bg-muted/30">
                    <h3 className="text-md font-semibold text-foreground">New Patient Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField control={form.control} name="newPatient.firstName" render={({ field }) => (<FormItem><FormLabel>First Name</FormLabel><FormControl><Input placeholder="John" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                      <FormField control={form.control} name="newPatient.lastName" render={({ field }) => (<FormItem><FormLabel>Last Name</FormLabel><FormControl><Input placeholder="Doe" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <FormField control={form.control} name="newPatient.dateOfBirth" render={({ field }) => (
                         <FormItem className="flex flex-col"><FormLabel>Date of Birth</FormLabel><FormControl><DateInput value={field.value} onChange={field.onChange} calendarProps={{ disabled: (date) => date > new Date() || date < new Date("1900-01-01")}} /></FormControl><FormMessage /></FormItem>
                      )}/>
                      <FormField control={form.control} name="newPatient.gender" render={({ field }) => (
                        <FormItem><FormLabel>Gender</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Male">Male</SelectItem><SelectItem value="Female">Female</SelectItem><SelectItem value="Other">Other</SelectItem></SelectContent></Select><FormMessage /></FormItem>
                      )}/>
                    </div>
                    <FormField control={form.control} name="newPatient.contactNumber" render={({ field }) => (<FormItem><FormLabel>Contact Number</FormLabel><FormControl><Input type="tel" placeholder="(123) 456-7890" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                    <FormField control={form.control} name="newPatient.email" render={({ field }) => (<FormItem><FormLabel>Email (Optional)</FormLabel><FormControl><Input type="email" placeholder="john.doe@example.com" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                    <FormField control={form.control} name="newPatient.address" render={({ field }) => (<FormItem><FormLabel>Address</FormLabel><FormControl><Textarea placeholder="123 Main St, Anytown, USA" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                  </div>
                )}
              </>
            ) : null}


            <Separator />
            <h3 className="text-lg font-medium">Invoice Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField control={form.control} name="invoiceDate" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Invoice Date</FormLabel><FormControl><DateInput value={field.value} onChange={field.onChange} /></FormControl><FormMessage /></FormItem>)}/>
              <FormField control={form.control} name="dueDate" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Due Date</FormLabel><FormControl><DateInput value={field.value} onChange={field.onChange} /></FormControl><FormMessage /></FormItem>)}/>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField control={form.control} name="paymentMethod" render={({ field }) => (<FormItem><FormLabel>Payment Method</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select payment method" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Not Specified">Not Specified</SelectItem><SelectItem value="Cash">Cash</SelectItem><SelectItem value="UPI">UPI</SelectItem><SelectItem value="Credit Card">Credit Card</SelectItem></SelectContent></Select><FormMessage /></FormItem>)}/>
              <FormField control={form.control} name="status" render={({ field }) => (<FormItem><FormLabel>Status</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Draft">Draft</SelectItem><SelectItem value="Sent">Sent</SelectItem><SelectItem value="Paid">Paid</SelectItem><SelectItem value="Overdue">Overdue</SelectItem></SelectContent></Select><FormMessage /></FormItem>)}/>
            </div>

            <div>
              <FormLabel className="text-lg font-medium">Invoice Items</FormLabel>
              <Separator className="my-2" />
              {fields.map((item, index) => (
                <div key={item.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end mb-4 p-4 border rounded-md">
                  <div className="md:col-span-3"><FormField control={form.control} name={`items.${index}.category`} render={({ field }) => (<FormItem><FormLabel className={cn(index !== 0 && "sr-only")}>Category</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger></FormControl><SelectContent>{itemCategories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)}/></div>
                  <div className="md:col-span-4"><FormField control={form.control} name={`items.${index}.description`} render={({ field }) => (<FormItem><FormLabel className={cn(index !== 0 && "sr-only")}>{getDescriptionLabel(watchedItems[index]?.category)}</FormLabel><FormControl><Input placeholder={getDescriptionLabel(watchedItems[index]?.category)} {...field} /></FormControl><FormMessage /></FormItem>)}/></div>
                  <div className="md:col-span-2"><FormField control={form.control} name={`items.${index}.quantity`} render={({ field }) => (<FormItem><FormLabel className={cn(index !== 0 && "sr-only")}>Qty</FormLabel><FormControl><Input type="number" placeholder="1" {...field} onChange={e => field.onChange(parseFloat(e.target.value))} /></FormControl><FormMessage /></FormItem>)}/></div>
                  <div className="md:col-span-2"><FormField control={form.control} name={`items.${index}.unitPrice`} render={({ field }) => (<FormItem><FormLabel className={cn(index !== 0 && "sr-only")}>Price</FormLabel><FormControl><Input type="number" placeholder="0.00" {...field} onChange={e => field.onChange(parseFloat(e.target.value))} /></FormControl><FormMessage /></FormItem>)}/></div>
                  <div className="md:col-span-1"><Button type="button" variant="destructive" size="icon" onClick={() => remove(index)} disabled={fields.length <= 1}><Trash2 className="h-4 w-4" /><span className="sr-only">Remove Item</span></Button></div>
                </div>
              ))}
              
              <div className="flex gap-2">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button type="button" variant="outline" size="sm">
                            <PlusCircle className="mr-2 h-4 w-4" /> Add Item
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                        <DropdownMenuItem onSelect={handleAddCustomItem}>
                            <PlusCircle className="mr-2 h-4 w-4" /> Custom Item
                        </DropdownMenuItem>
                        {services.length > 0 && <DropdownMenuSeparator />}
                        {services.map(service => (
                            <DropdownMenuItem key={service.id} onSelect={() => handleServiceSelect(service)}>
                               <Sparkles className="mr-2 h-4 w-4 text-accent" />
                               {service.name}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>

                {suggestedItems && suggestedItems.length > 0 && (
                  <Button type="button" variant="outline" size="sm" onClick={handleAddFromPrescription} className="text-accent-foreground">
                      <Syringe className="mr-2 h-4 w-4 text-accent" /> Add from Latest Prescription
                  </Button>
                )}
              </div>

            </div>

            <FormField control={form.control} name="notes" render={({ field }) => (<FormItem><FormLabel>Notes (Optional)</FormLabel><FormControl><Textarea placeholder="Any additional notes for this invoice." {...field} /></FormControl><FormMessage /></FormItem>)}/>
          </div>
        </ScrollArea>
        
        <div className="flex justify-end pt-4 mt-4 border-t">
          <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Processing..." : "Create Invoice"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
