
"use client";

import type { Expense } from "@/lib/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface ExpensesTableProps {
  expenses: Expense[];
  onUpdateStatus: (expenseId: string, status: Expense['status']) => void;
  onDeleteExpense: (expenseId: string) => void;
}

export function ExpensesTable({ expenses, onUpdateStatus, onDeleteExpense }: ExpensesTableProps) {

  const formatCurrencyINR = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
  };

  const getStatusColor = (status: Expense['status']) => {
    switch (status) {
      case "Paid": return "bg-green-500 hover:bg-green-600";
      case "Due": return "bg-amber-500 hover:bg-amber-600";
      case "Discarded": return "bg-red-500 hover:bg-red-600";
      default:
        return "bg-gray-500 hover:bg-gray-600";
    }
  };

  if (expenses.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[150px] w-full border-2 border-dashed border-border rounded-md p-4">
        <p className="text-muted-foreground text-center">No expenses recorded yet for the selected period.</p>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Type / Details</TableHead>
            <TableHead>Expense Date</TableHead>
            <TableHead>Due Date</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {expenses.map((expense) => (
            <TableRow key={expense.id}>
              <TableCell>
                <div className="font-medium">{expense.expenseType}</div>
                {expense.expenseDetails && (
                  <div className="text-xs text-muted-foreground">{expense.expenseDetails}</div>
                )}
                {expense.expenseType === "Medicines" && expense.medicineQuantity && (
                  <div className="text-xs text-muted-foreground">Qty: {expense.medicineQuantity}</div>
                )}
                {expense.expenseType === "Medicines" && expense.medicineCategory && (
                  <div className="text-xs text-muted-foreground">Category: {expense.medicineCategory}</div>
                )}
              </TableCell>
              <TableCell>{format(new Date(expense.expenseDate), "PPP")}</TableCell>
              <TableCell>{format(new Date(expense.dueDate), "PPP")}</TableCell>
              <TableCell>{formatCurrencyINR(expense.amount)}</TableCell>
              <TableCell>
                <Badge className={cn(getStatusColor(expense.status), "text-white")}>
                  {expense.status}
                </Badge>
              </TableCell>
              <TableCell className="text-right space-x-1">
                 <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="hover:bg-muted">
                      <MoreHorizontal className="h-4 w-4" />
                      <span className="sr-only">Change Status</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {(["Paid", "Due", "Discarded"] as Expense['status'][]).map(statusOption => (
                      <DropdownMenuItem
                        key={statusOption}
                        onClick={() => expense.id && onUpdateStatus(expense.id, statusOption)}
                        disabled={expense.status === statusOption}
                      >
                        Mark as {statusOption}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button variant="ghost" size="icon" className="hover:text-destructive" onClick={() => expense.id && onDeleteExpense(expense.id)}>
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Delete</span>
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
