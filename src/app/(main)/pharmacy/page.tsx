
"use client";

import * as React from "react";
import { PlusCircle, Pill, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { PrescriptionForm } from "@/components/pharmacy/prescription-form";
import { PrescriptionsTable } from "@/components/pharmacy/prescriptions-table";
import type { Prescription, Patient, FacilityDetails } from "@/lib/types";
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
import { useSharedPrescriptions, useSharedPatients } from "@/hooks/use-shared-data";

export default function PharmacyPage() {
  const [prescriptions, setPrescriptions] = useSharedPrescriptions();
  const [patients, setPatients] = useSharedPatients();
  
  const [facilityDetails, setFacilityDetails] = React.useState<FacilityDetails | null>(null);
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const { toast } = useToast();

  React.useEffect(() => {
    // Load facility details from localStorage (this is not shared state)
    if (typeof window !== "undefined") {
      const storedFacilityDetails = localStorage.getItem(FACILITY_DETAILS_STORAGE_KEY);
      if (storedFacilityDetails) {
          try {
              setFacilityDetails(JSON.parse(storedFacilityDetails));
          } catch (error) {
              console.error("Failed to parse facility details from localStorage for pharmacy", error);
          }
      }
    }
  }, []);

  const addPrescription = (prescription: Omit<Prescription, 'id'>) => {
    const newPrescription = { ...prescription, id: String(Date.now()) + Math.random().toString(36).substring(2,7) };
    setPrescriptions([...prescriptions, newPrescription]);
    setIsFormOpen(false);
    toast({
      title: "Prescription Added",
      description: `A new prescription with ${newPrescription.items.length} item(s) has been recorded.`,
    });
  };

  return (
    <div className="container mx-auto py-8">
      <PageHeader
        title="Prescription Management"
        description="Manage patient prescriptions and medication records."
        icon={Pill}
        actions={
          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add New Prescription
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add New Prescription</DialogTitle>
                <DialogDescription>
                  Fill in the details below to add a new prescription. You can add multiple drugs to a single prescription.
                </DialogDescription>
              </DialogHeader>
              <PrescriptionForm 
                onSubmitSuccess={addPrescription} 
                patients={patients} 
                onClose={() => setIsFormOpen(false)}
              />
            </DialogContent>
          </Dialog>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Prescription List</CardTitle>
          <CardDescription>A list of all recorded prescriptions.</CardDescription>
        </CardHeader>
        <CardContent>
          <PrescriptionsTable 
            prescriptions={prescriptions} 
            patients={patients} 
            facilityDetails={facilityDetails}
          />
        </CardContent>
      </Card>
    </div>
  );
}
