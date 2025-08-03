
"use client";

import * as React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PatientSchema, type Patient } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon, Loader2, Paperclip, XCircle } from "lucide-react";
import { suggestCommonConditions, type CommonConditionsOutput } from "@/ai/flows/suggest-common-conditions-flow";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DateInput } from "@/components/ui/date-input";

interface PatientRegistrationFormProps {
  onSubmitSuccess: (data: Omit<Patient, 'id'>) => void;
  defaultValues?: Partial<Patient>;
}

export function PatientRegistrationForm({ onSubmitSuccess, defaultValues }: PatientRegistrationFormProps) {
  const [commonConditions, setCommonConditions] = React.useState<string[]>([]);
  const [isLoadingConditions, setIsLoadingConditions] = React.useState(false);
  const [conditionSearch, setConditionSearch] = React.useState("");
  const { toast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const form = useForm<Patient>({
    resolver: zodResolver(PatientSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      contactNumber: "",
      address: "",
      email: "",
      gender: "Other",
      preExistingConditions: [],
      insuranceProvider: "",
      insurancePolicyNumber: "",
      medicalHistorySummary: "",
      attachmentName: undefined,
      attachmentType: undefined,
      ...defaultValues,
      appointmentDateTime: defaultValues?.appointmentDateTime ? new Date(defaultValues.appointmentDateTime) : undefined,
      dateOfBirth: defaultValues?.dateOfBirth ? new Date(defaultValues.dateOfBirth) : undefined,
    },
  });

  const currentYear = new Date().getFullYear();

  React.useEffect(() => {
    async function fetchConditions() {
      setIsLoadingConditions(true);
      try {
        const result: CommonConditionsOutput = await suggestCommonConditions();
        // Deduplicate the list to prevent React key errors
        const uniqueConditions = [...new Set(result.conditions || [])];
        setCommonConditions(uniqueConditions);
      } catch (error) {
        console.error("Failed to fetch common conditions:", error);
        toast({
          title: "AI Error",
          description: "Could not load suggestions for pre-existing conditions.",
          variant: "destructive",
        });
        setCommonConditions([]);
      } finally {
        setIsLoadingConditions(false);
      }
    }
    fetchConditions();
  }, [toast]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      form.setValue("attachmentName", file.name);
      form.setValue("attachmentType", file.type);
    } else {
      form.setValue("attachmentName", undefined);
      form.setValue("attachmentType", undefined);
    }
  };

  const clearAttachment = () => {
    form.setValue("attachmentName", undefined);
    form.setValue("attachmentType", undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = ""; // Reset the file input
    }
  };

  function onSubmit(data: Patient) {
    const { id, ...patientData } = data;
    onSubmitSuccess(patientData);
    form.reset({ 
        firstName: "",
        lastName: "",
        contactNumber: "",
        address: "",
        email: "",
        insuranceProvider: "",
        insurancePolicyNumber: "",
        medicalHistorySummary: "",
        gender: "Other", 
        preExistingConditions: [], 
        appointmentDateTime: undefined,
        attachmentName: undefined,
        attachmentType: undefined,
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setCommonConditions([]);
  }
  
  const attachmentName = form.watch("attachmentName");

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <ScrollArea className="h-[calc(100vh-20rem)] pr-6">
        <div className="space-y-4">
        <FormField
          control={form.control}
          name="appointmentDateTime"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Appointment Date</FormLabel>
              <FormControl>
                <Input
                  type="text"
                  readOnly
                  value={field.value ? format(new Date(field.value), "PPP") : "Not set"}
                  className="disabled:opacity-100 disabled:cursor-default"
                  disabled
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>First Name</FormLabel>
                <FormControl>
                  <Input placeholder="John" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Last Name</FormLabel>
                <FormControl>
                  <Input placeholder="Doe" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="dateOfBirth"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Date of Birth</FormLabel>
                 <FormControl>
                    <DateInput 
                        value={field.value}
                        onChange={field.onChange}
                        calendarProps={{
                          disabled: (date) => date > new Date() || date < new Date("1900-01-01")
                        }}
                    />
                 </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="gender"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Gender</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="contactNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contact Number</FormLabel>
                <FormControl>
                  <Input type="tel" placeholder="e.g., (123) 456-7890" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email (Optional)</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="john.doe@example.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Address</FormLabel>
              <FormControl>
                <Textarea placeholder="123 Main St, Anytown, USA" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormItem>
          <FormLabel htmlFor="attachment">Attach Medical Records/Reports (Optional)</FormLabel>
          <FormControl>
            <Input
              id="attachment"
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="block w-full text-sm text-foreground
                         file:mr-4 file:py-2 file:px-4
                         file:rounded-md file:border-0
                         file:text-sm file:font-semibold
                         file:bg-primary/10 file:text-primary
                         hover:file:bg-primary/20"
            />
          </FormControl>
          {attachmentName && (
            <div className="mt-2 flex items-center justify-between text-sm text-muted-foreground p-2 border rounded-md bg-muted/50">
              <div className="flex items-center gap-2">
                <Paperclip className="h-4 w-4" />
                <span>{attachmentName}</span>
              </div>
              <Button type="button" variant="ghost" size="icon" onClick={clearAttachment} className="h-6 w-6 hover:text-destructive">
                <XCircle className="h-4 w-4" />
                <span className="sr-only">Clear attachment</span>
              </Button>
            </div>
          )}
          <FormDescription>
            This is a UI placeholder. Files are not actually uploaded or stored in this prototype.
          </FormDescription>
          <FormMessage />
        </FormItem>


        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="insuranceProvider"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Insurance Provider (Optional)</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., HealthCare Inc." {...field} value={field.value || ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="insurancePolicyNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Insurance Policy Number (Optional)</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., HC123456789" {...field} value={field.value || ''}/>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="medicalHistorySummary"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Medical History Summary (Optional)</FormLabel>
              <FormControl>
                <Textarea placeholder="Brief summary of major conditions, allergies, etc." {...field} value={field.value || ''} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="preExistingConditions"
          render={() => (
            <FormItem>
              <div className="mb-4">
                <FormLabel className="text-base">Pre-existing Conditions (AI Suggested)</FormLabel>
                <FormDescription>
                  Select any relevant conditions from the list below, or search for a condition.
                </FormDescription>
              </div>
              {isLoadingConditions && (
                <div className="flex items-center space-x-2 text-muted-foreground">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Loading AI suggestions...</span>
                </div>
              )}
              {!isLoadingConditions && commonConditions.length === 0 && (
                <p className="text-sm text-muted-foreground">No AI suggestions available or failed to load.</p>
              )}
              {!isLoadingConditions && commonConditions.length > 0 && (
                <>
                  <Input
                    placeholder="Search for a condition..."
                    value={conditionSearch}
                    onChange={(e) => setConditionSearch(e.target.value)}
                    className="mb-2"
                  />
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-2 border rounded-md p-2">
                  {
                    (() => {
                      const selectedConditions = form.watch("preExistingConditions") || [];
                      const filteredAndSortedConditions = [...new Set(commonConditions)]
                          .filter(condition => 
                              selectedConditions.includes(condition) || 
                              condition.toLowerCase().includes(conditionSearch.toLowerCase())
                          )
                          .sort((a, b) => {
                              // Keep selected items at the top
                              const aIsSelected = selectedConditions.includes(a);
                              const bIsSelected = selectedConditions.includes(b);
                              if (aIsSelected && !bIsSelected) return -1;
                              if (!aIsSelected && bIsSelected) return 1;
                              return a.localeCompare(b); // Alphabetical sort for the rest
                          });

                      if (filteredAndSortedConditions.length === 0) {
                        return <p className="text-sm text-muted-foreground col-span-full text-center">No matching conditions found.</p>;
                      }
                      
                      return filteredAndSortedConditions.map((condition) => (
                        <FormField
                          key={condition}
                          control={form.control}
                          name="preExistingConditions"
                          render={({ field }) => {
                            return (
                              <FormItem
                                key={condition}
                                className="flex flex-row items-start space-x-3 space-y-0"
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(condition)}
                                    onCheckedChange={(checked) => {
                                      return checked
                                        ? field.onChange([...(field.value || []), condition])
                                        : field.onChange(
                                            (field.value || []).filter(
                                              (value) => value !== condition
                                            )
                                          );
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="text-sm font-normal">
                                  {condition}
                                </FormLabel>
                              </FormItem>
                            );
                          }}
                        />
                      ));
                    })()
                  }
                  </div>
                </>
              )}
              <FormMessage />
            </FormItem>
          )}
        />
        </div>
        </ScrollArea>
        
        <div className="flex justify-end pt-4 border-t mt-4">
          <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">
            Register Patient
          </Button>
        </div>
      </form>
    </Form>
  );
}
