
"use client";

import type { Prescription, Patient, FacilityDetails } from "@/lib/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, FlaskConical, Printer } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { printPrescription } from "@/lib/print-utils";

interface PrescriptionsTableProps {
  prescriptions: Prescription[];
  patients: Patient[]; 
  facilityDetails: FacilityDetails | null;
}

export function PrescriptionsTable({ prescriptions, patients, facilityDetails }: PrescriptionsTableProps) {
  const getPatient = (patientId: string) => {
    return patients.find(p => p.id === patientId) || null;
  };

  const handlePrint = (prescription: Prescription) => {
    const patient = getPatient(prescription.patientId);
    if(patient) {
      printPrescription(prescription, patient, facilityDetails);
    }
  };

  if (prescriptions.length === 0) {
    return <p className="text-muted-foreground text-center py-8">No prescriptions recorded yet.</p>;
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Patient</TableHead>
            <TableHead>Medications / Lab Tests</TableHead>
            <TableHead>Prescription Date</TableHead>
            <TableHead>Doctor</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {prescriptions.map((prescription) => (
            <TableRow key={prescription.id}>
              <TableCell>{getPatient(prescription.patientId)?.firstName} {getPatient(prescription.patientId)?.lastName || "Unknown"}</TableCell>
              <TableCell>
                {prescription.items.map((item, index) => (
                  <div key={index} className={cn(index > 0 && "mt-1.5 pt-1.5 border-t border-border/50")}>
                    <p className="font-medium">{item.drugName}</p>
                    <p className="text-xs text-muted-foreground">{item.dosage} - {item.frequency}</p>
                    {item.notes && <p className="text-xs text-muted-foreground italic">Note: {item.notes}</p>}
                  </div>
                ))}
                 {prescription.labTests && prescription.labTests.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-dashed">
                    <p className="font-medium text-primary flex items-center gap-1.5"><FlaskConical className="h-4 w-4"/>Lab Tests:</p>
                    <ul className="text-xs text-muted-foreground list-disc list-inside pl-1">
                        {prescription.labTests.map(test => <li key={test}>{test}</li>)}
                    </ul>
                  </div>
                )}
              </TableCell>
              <TableCell>{format(new Date(prescription.prescriptionDate), "PPP")}</TableCell>
              <TableCell>{prescription.prescribingDoctor}</TableCell>
              <TableCell className="text-right space-x-1">
                 <Button variant="ghost" size="icon" className="hover:text-primary" onClick={() => handlePrint(prescription)}>
                  <Printer className="h-4 w-4" />
                   <span className="sr-only">Print</span>
                </Button>
                <Button variant="ghost" size="icon" className="hover:text-primary">
                  <Edit className="h-4 w-4" />
                   <span className="sr-only">Edit</span>
                </Button>
                <Button variant="ghost" size="icon" className="hover:text-destructive">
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
