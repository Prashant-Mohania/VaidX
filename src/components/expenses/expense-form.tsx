
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ExpenseSchema, type Expense } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { cn } from "@/lib/utils";
import { CalendarIcon } from "lucide-react";
import { DateInput } from "@/components/ui/date-input";

interface ExpenseFormProps {
  onSubmitSuccess: (data: Expense) => void;
  defaultValues?: Partial<Expense>;
}

const expenseTypes = ["Medicines", "Salary", "Rent", "Electricity Bill", "Miscellaneous"] as const;
const expenseStatuses = ["Paid", "Due", "Discarded"] as const;

export function ExpenseForm({ onSubmitSuccess, defaultValues }: ExpenseFormProps) {
  const form = useForm<Expense>({
    resolver: zodResolver(ExpenseSchema),
    defaultValues: {
      status: "Due", 
      expenseDate: new Date(),
      dueDate: new Date(),
      amount: undefined,
      expenseDetails: "",
      medicineQuantity: undefined,
      medicineCategory: "",
      notes: "",
      ...defaultValues,
    },
  });

  const watchedExpenseType = form.watch("expenseType");

  function onSubmit(data: Expense) {
    onSubmitSuccess(data);
    form.reset({
        expenseType: undefined,
        expenseDetails: "",
        medicineQuantity: undefined,
        medicineCategory: "",
        expenseDate: new Date(),
        dueDate: new Date(),
        amount: undefined, 
        status: "Due",
        notes: "",
    });
  }

  const getDetailsLabel = () => {
    if (watchedExpenseType === "Medicines") return "Medicine Name";
    if (watchedExpenseType === "Salary") return "Employee Name";
    return "Details";
  };

  const getDetailsPlaceholder = () => {
    if (watchedExpenseType === "Medicines") return "Enter medicine name";
    if (watchedExpenseType === "Salary") return "Enter employee name";
    return "Enter details";
  };
  
  const currentYear = new Date().getFullYear();

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="expenseType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Expense Type</FormLabel>
              <Select onValueChange={(value) => {
                field.onChange(value);
                form.setValue("expenseDetails", ""); 
                form.setValue("medicineQuantity", undefined);
                form.setValue("medicineCategory", "");
              }} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select expense type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {expenseTypes.map(type => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {(watchedExpenseType === "Medicines" || watchedExpenseType === "Salary") && (
           <FormField
            control={form.control}
            name="expenseDetails"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{getDetailsLabel()}</FormLabel>
                <FormControl>
                  <Input placeholder={getDetailsPlaceholder()} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {watchedExpenseType === "Medicines" && (
          <>
            <FormField
              control={form.control}
              name="medicineQuantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quantity</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder="e.g., 100" 
                      {...field} 
                      value={field.value === undefined ? '' : String(field.value)}
                      onChange={e => field.onChange(e.target.value === '' ? undefined : parseInt(e.target.value, 10))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="medicineCategory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Antibiotic, Painkiller" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </>
        )}


        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="expenseDate"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Expense Date</FormLabel>
                <FormControl>
                    <DateInput 
                        value={field.value}
                        onChange={field.onChange}
                    />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="dueDate"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Due Date</FormLabel>
                <FormControl>
                    <DateInput 
                        value={field.value}
                        onChange={field.onChange}
                    />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Amount</FormLabel>
              <FormControl>
                <Input 
                  type="number" 
                  placeholder="0.00" 
                  {...field} 
                  value={field.value === undefined ? '' : String(field.value)}
                  onChange={e => field.onChange(e.target.value === '' ? undefined : parseFloat(e.target.value))}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Status</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {expenseStatuses.map(status => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes (Optional)</FormLabel>
              <FormControl>
                <Textarea placeholder="Any additional notes for this expense." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="flex justify-end pt-2">
          <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">
            Add Expense
          </Button>
        </div>
      </form>
    </Form>
  );
}
