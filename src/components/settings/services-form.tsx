
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ServiceSchema, type Service } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle, Trash2, Tag } from "lucide-react";
import { useSharedServices } from "@/hooks/use-shared-data";
import { z } from "zod";

const AddServiceSchema = ServiceSchema.omit({ id: true });
type AddServiceData = z.infer<typeof AddServiceSchema>;

export function ServicesForm() {
  const [services, setServices] = useSharedServices();
  const { toast } = useToast();

  const form = useForm<AddServiceData>({
    resolver: zodResolver(AddServiceSchema),
    defaultValues: {
      name: "",
      price: 0,
    },
  });

  function onSubmit(data: AddServiceData) {
    const newService: Service = {
      ...data,
      id: crypto.randomUUID(),
    };
    const updatedServices = [...services, newService];
    setServices(updatedServices);
    toast({
      title: "Service Added",
      description: `Service "${newService.name}" has been added.`,
    });
    form.reset();
  }

  const deleteService = (serviceId: string) => {
    const updatedServices = services.filter(service => service.id !== serviceId);
    setServices(updatedServices);
    toast({
      title: "Service Deleted",
      description: "The service has been removed from the list.",
      variant: "destructive"
    });
  };
  
  const formatCurrencyINR = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
            <Tag className="mr-2 h-5 w-5" /> Service Management
        </CardTitle>
        <CardDescription>
          Add, view, and manage the billable services offered by your facility. These will be available when creating invoices.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1">
            <h3 className="text-lg font-medium mb-4">Add New Service</h3>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Service Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., General Consultation" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price (INR)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="0.00" 
                          {...field} 
                          onChange={e => field.onChange(parseFloat(e.target.value) || 0)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full">
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Service
                </Button>
              </form>
            </Form>
          </div>
          <div className="md:col-span-2">
            <h3 className="text-lg font-medium mb-4">Current Services List</h3>
            <div className="rounded-md border h-72 overflow-y-auto">
              {services.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <p className="text-muted-foreground">No services added yet.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Service Name</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {services.map((service) => (
                      <TableRow key={service.id}>
                        <TableCell className="font-medium">{service.name}</TableCell>
                        <TableCell>{formatCurrencyINR(service.price)}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" className="hover:text-destructive" onClick={() => deleteService(service.id)}>
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete</span>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
