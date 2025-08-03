"use client";

import * as React from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  PrescriptionSchema,
  type Prescription,
  type Patient,
} from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import {
  CalendarIcon,
  PlusCircle,
  Trash2,
  ChevronsUpDown,
  Loader2,
  XCircle,
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  suggestDrugs,
  type SuggestDrugsOutput,
} from "@/ai/flows/suggest-drugs-flow";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface DrugSearchComboboxProps {
  index: number;
  form: any; // React Hook Form's form object
}

function DrugSearchCombobox({ index, form }: DrugSearchComboboxProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [suggestions, setSuggestions] = React.useState<
    SuggestDrugsOutput["suggestions"]
  >([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();

  React.useEffect(() => {
    const fetchSuggestions = async () => {
      if (searchQuery.length < 2) {
        setSuggestions([]);
        return;
      }
      setIsLoading(true);
      try {
        const result = await suggestDrugs({ query: searchQuery });
        setSuggestions(result.suggestions);
      } catch (error) {
        console.error("Failed to fetch drug suggestions:", error);
        toast({
          title: "AI Error",
          description: "Could not fetch drug suggestions.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    const debounceTimeout = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(debounceTimeout);
  }, [searchQuery, toast]);

  const handleSelectSuggestion = (
    suggestion: SuggestDrugsOutput["suggestions"][0]
  ) => {
    form.setValue(`items.${index}.drugName`, suggestion.drugName);
    form.setValue(`items.${index}.dosage`, suggestion.commonDosage);
    form.setValue(`items.${index}.frequency`, suggestion.commonFrequency);
    setSearchQuery("");
    setSuggestions([]);
    setIsOpen(false);
  };

  const currentDrugName = form.watch(`items.${index}.drugName`);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <FormControl>
          <Button
            variant="outline"
            role="combobox"
            className={cn(
              "w-full justify-between",
              !currentDrugName && "text-muted-foreground"
            )}
          >
            {currentDrugName || "Search for a drug..."}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </FormControl>
      </PopoverTrigger>
      <PopoverContent
        className="w-[--radix-popover-trigger-width] p-0"
        align="start"
      >
        <div className="p-2">
          <Input
            placeholder="Type to search drugs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="mb-2"
          />
        </div>
        <div className="max-h-[200px] overflow-y-auto">
          {isLoading && (
            <div className="flex justify-center items-center py-4">
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
          )}
          {!isLoading && suggestions.length === 0 && searchQuery.length > 1 && (
            <p className="p-4 text-sm text-muted-foreground text-center">
              No suggestions found.
            </p>
          )}
          {suggestions.map((suggestion, sIndex) => (
            <Button
              variant="ghost"
              key={sIndex}
              onClick={() => handleSelectSuggestion(suggestion)}
              className="w-full justify-start font-normal h-auto py-2 px-3 flex flex-col items-start"
            >
              <div className="font-semibold">{suggestion.drugName}</div>
              <div className="text-xs text-muted-foreground">
                {suggestion.commonDosage}, {suggestion.commonFrequency}
              </div>
            </Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

interface PrescriptionFormProps {
  onSubmitSuccess: (data: Omit<Prescription, "id">) => void;
  onClose: () => void;
  defaultValues?: Partial<Prescription>;
  patients: Patient[];
  defaultPatientId?: string;
}

const categorizedLabTests = [
  {
    category: "General / Hematology",
    tests: [
      "Complete Blood Count (CBC)",
      "Erythrocyte Sedimentation Rate (ESR)",
      "Blood Grouping & Rh Typing",
      "Peripheral Smear",
    ],
  },
  {
    category: "Biochemistry",
    tests: [
      "Fasting Blood Sugar (FBS)",
      "Post Prandial Blood Sugar (PPBS)",
      "HbA1c (Glycated Hemoglobin)",
      "Lipid Profile",
      "Liver Function Test (LFT)",
      "Kidney Function Test (KFT)",
      "Serum Uric Acid",
      "Serum Electrolytes",
    ],
  },
  {
    category: "Endocrinology",
    tests: [
      "Thyroid Profile (T3, T4, TSH)",
      "Vitamin D (25-Hydroxy)",
      "Vitamin B12",
    ],
  },
  {
    category: "Cardiology",
    tests: [
      "ECG (Electrocardiogram)",
      "Troponin-I",
      "BNP (B-type Natriuretic Peptide)",
    ],
  },
  {
    category: "Microbiology / Serology",
    tests: [
      "Urine Routine & Microscopy",
      "WIDAL Test",
      "Dengue NS1 Antigen",
      "HBsAg (Hepatitis B)",
      "Anti-HCV (Hepatitis C)",
      "HIV I & II Antibody Test",
    ],
  },
  {
    category: "Radiology",
    tests: ["X-Ray Chest PA view", "Ultrasound Abdomen & Pelvis"],
  },
];

export function PrescriptionForm({
  onSubmitSuccess,
  onClose,
  defaultValues,
  patients,
  defaultPatientId,
}: PrescriptionFormProps) {
  const form = useForm<Prescription>({
    resolver: zodResolver(PrescriptionSchema),
    defaultValues: {
      patientId: defaultPatientId,
      items: [{ drugName: "", dosage: "", frequency: "", notes: "" }],
      labTests: [],
      ...defaultValues,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  const watchedLabTests = form.watch("labTests", []);

  const addLabTest = (test: string) => {
    const currentTests = form.getValues("labTests") || [];
    if (!currentTests.includes(test)) {
      form.setValue("labTests", [...currentTests, test]);
    }
  };

  const removeLabTest = (testToRemove: string) => {
    const currentTests = form.getValues("labTests") || [];
    form.setValue(
      "labTests",
      currentTests.filter((test) => test !== testToRemove)
    );
  };

  function onSubmit(data: Prescription) {
    // We only pass Omit<Prescription, 'id'> up, the parent component assigns the ID
    const { id, ...prescriptionData } = data;
    onSubmitSuccess(prescriptionData);
    onClose();
  }

  const currentYear = new Date().getFullYear();

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <ScrollArea className="h-[65vh]">
          <div className="space-y-6 pr-6">
            <FormField
              control={form.control}
              name="patientId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Patient</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    disabled={!!defaultPatientId}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a patient" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {patients.map((patient) => (
                        <SelectItem key={patient.id} value={patient.id!}>
                          {patient.firstName} {patient.lastName} (ID:{" "}
                          {patient.id?.slice(-6)})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="prescriptionDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Prescription Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(new Date(field.value), "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={
                            field.value ? new Date(field.value) : undefined
                          }
                          onSelect={field.onChange}
                          initialFocus
                          captionLayout="dropdown-buttons"
                          fromYear={currentYear - 10}
                          toYear={currentYear}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="prescribingDoctor"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prescribing Doctor</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Dr. Smith" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />

            <div>
              <FormLabel className="text-lg font-medium">Medications</FormLabel>
              <div className="space-y-4 mt-2">
                {fields.map((item, index) => (
                  <div
                    key={item.id}
                    className="p-4 border rounded-md relative space-y-4"
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => remove(index)}
                      disabled={fields.length <= 1}
                      className="absolute top-2 right-2 h-6 w-6 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only">Remove Item</span>
                    </Button>

                    <FormField
                      control={form.control}
                      name={`items.${index}.drugName`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Drug Name (AI Search)</FormLabel>
                          <DrugSearchCombobox index={index} form={form} />
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name={`items.${index}.dosage`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Dosage</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., 500mg" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`items.${index}.frequency`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Frequency</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="e.g., Twice a day for 7 days"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name={`items.${index}.notes`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Notes (Optional)</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., Take with food"
                              {...field}
                              value={field.value || ""}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  append({ drugName: "", dosage: "", frequency: "", notes: "" })
                }
                className="mt-4"
              >
                <PlusCircle className="mr-2 h-4 w-4" /> Add Drug
              </Button>
            </div>

            <Separator />

            <div>
              <FormLabel className="text-lg font-medium">Lab Tests</FormLabel>
              <FormDescription className="text-sm text-muted-foreground">
                Select lab tests to recommend for the patient.
              </FormDescription>

              <div className="my-3">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <PlusCircle className="mr-2 h-4 w-4" /> Add Lab Test
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-64">
                    <DropdownMenuLabel>Test Categories</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {categorizedLabTests.map((category) => (
                      <DropdownMenuSub key={category.category}>
                        <DropdownMenuSubTrigger>
                          <span>{category.category}</span>
                        </DropdownMenuSubTrigger>
                        <DropdownMenuSubContent className="p-0">
                          <ScrollArea className="h-[200px]">
                            {category.tests.map((test) => (
                              <DropdownMenuItem
                                key={test}
                                onSelect={() => addLabTest(test)}
                                disabled={(watchedLabTests ?? []).includes(
                                  test
                                )}
                              >
                                {test}
                              </DropdownMenuItem>
                            ))}
                          </ScrollArea>
                        </DropdownMenuSubContent>
                      </DropdownMenuSub>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <FormField
                control={form.control}
                name="labTests"
                render={() => (
                  <FormItem>
                    {(watchedLabTests ?? []).length > 0 && (
                      <div className="p-3 border rounded-md bg-muted/30">
                        <FormLabel className="text-sm font-medium">
                          Selected Tests:
                        </FormLabel>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {(watchedLabTests ?? []).map((test) => (
                            <Badge
                              key={test}
                              variant="secondary"
                              className="text-sm py-1 pl-3 pr-1"
                            >
                              {test}
                              <button
                                type="button"
                                onClick={() => removeLabTest(test)}
                                className="ml-2 rounded-full hover:bg-background/50 p-0.5"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                <span className="sr-only">Remove {test}</span>
                              </button>
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    General Notes for Prescription (Optional)
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Any additional notes or instructions for the overall prescription."
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </ScrollArea>

        <div className="flex justify-end pt-4 border-t">
          <Button
            type="submit"
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            Add Prescription
          </Button>
        </div>
      </form>
    </Form>
  );
}
