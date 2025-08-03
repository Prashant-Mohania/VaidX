
"use client";

import * as React from "react";
import { IndianRupee, PlusCircle, Calendar as CalendarIcon, X } from "lucide-react"; 
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { ExpenseForm } from "@/components/expenses/expense-form";
import { ExpensesTable } from "@/components/expenses/expenses-table";
import { ExpenseSummary } from "@/components/expenses/expense-summary";
import type { Expense } from "@/lib/types";
import { LOCAL_STORAGE_KEY_EXPENSES } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format, isWithinInterval, startOfDay, endOfDay } from "date-fns";
import type { DateRange } from "react-day-picker";
import { cn } from "@/lib/utils";

export default function ExpensesPage() {
  const [expenses, setExpenses] = React.useState<Expense[]>([]);
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [selectedDateRange, setSelectedDateRange] = React.useState<DateRange | undefined>(undefined);
  const { toast } = useToast();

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

  React.useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_EXPENSES, JSON.stringify(expenses));
  }, [expenses]);

  const addExpense = (expense: Expense) => {
    const newExpense = { ...expense, id: String(Date.now()) + Math.random().toString(36).substring(2,7) };
    setExpenses(prev => [...prev, newExpense].sort((a, b) => new Date(b.expenseDate).getTime() - new Date(a.expenseDate).getTime()));
    toast({
      title: "Expense Added",
      description: `${newExpense.expenseType} expense of ${newExpense.amount} for ${newExpense.expenseDetails || 'N/A'} has been recorded.`,
    });
    setIsFormOpen(false); 
  };
  
  const updateExpenseStatus = (expenseId: string, status: Expense['status']) => {
    setExpenses(prevExpenses => 
      prevExpenses.map(exp => 
        exp.id === expenseId ? { ...exp, status } : exp
      )
    );
     toast({
        title: "Expense Updated",
        description: `Expense status changed to ${status}.`,
    });
  };

  const deleteExpense = (expenseId: string) => {
    setExpenses(prevExpenses => prevExpenses.filter(exp => exp.id !== expenseId));
    toast({
      title: "Expense Deleted",
      description: "The expense has been removed.",
      variant: "destructive" 
    });
  };

  const filteredExpenses = React.useMemo(() => {
    if (!selectedDateRange || (!selectedDateRange.from && !selectedDateRange.to)) {
      return expenses;
    }
    return expenses.filter(expense => {
      const expenseDate = new Date(expense.expenseDate);
      if (selectedDateRange.from && selectedDateRange.to) {
        return isWithinInterval(expenseDate, { start: startOfDay(selectedDateRange.from), end: endOfDay(selectedDateRange.to) });
      }
      if (selectedDateRange.from) {
        return expenseDate >= startOfDay(selectedDateRange.from);
      }
      if (selectedDateRange.to) {
        return expenseDate <= endOfDay(selectedDateRange.to);
      }
      return true;
    });
  }, [expenses, selectedDateRange]);

  return (
    <div className="container mx-auto py-8">
      <PageHeader
        title="Expenses Tracker"
        description="Manage and track hospital operational expenses. View summary below."
        icon={IndianRupee}
        actions={
          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" /> Add New Expense
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Add New Expense</DialogTitle>
                <DialogDescription>
                  Fill in the details below to record an expense.
                </DialogDescription>
              </DialogHeader>
              <ExpenseForm onSubmitSuccess={addExpense} />
            </DialogContent>
          </Dialog>
        }
      />

      <div className="space-y-6">
        <Card> 
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <CardTitle>Expense List</CardTitle>
                    <CardDescription>A list of recorded expenses. Filter by date range using the picker.</CardDescription>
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
                            <span>Pick a date range</span>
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
            <ExpensesTable 
              expenses={filteredExpenses} 
              onUpdateStatus={updateExpenseStatus} 
              onDeleteExpense={deleteExpense}
            />
          </CardContent>
        </Card>

        <ExpenseSummary expenses={filteredExpenses} />
      </div>
    </div>
  );
}
