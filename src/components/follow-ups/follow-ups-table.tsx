
"use client";

import type { FollowUp, Patient, FacilityDetails } from "@/lib/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, MessageSquareText, Printer } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { printFollowUp } from "@/lib/print-utils";

interface FollowUpsTableProps {
  followUps: FollowUp[];
  patients: Patient[]; 
  facilityDetails: FacilityDetails | null;
  onDraftReminder: (followUp: FollowUp) => void;
}

export function FollowUpsTable({ followUps, patients, facilityDetails, onDraftReminder }: FollowUpsTableProps) {
  const getPatientInfo = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    return patient || null;
  };

  const getStatusColor = (status: FollowUp['status']) => {
    switch (status) {
      case "Completed": return "bg-green-500 hover:bg-green-600";
      case "Scheduled": return "bg-blue-500 hover:bg-blue-600";
      case "Cancelled": return "bg-red-500 hover:bg-red-600";
      default:
        return "bg-gray-500 hover:bg-gray-600";
    }
  };

  const handlePrint = (followUp: FollowUp) => {
    const patient = getPatientInfo(followUp.patientId);
    if (patient) {
      printFollowUp(followUp, patient, facilityDetails);
    }
  };

  if (followUps.length === 0) {
    return <p className="text-muted-foreground text-center py-8">No follow-ups scheduled yet.</p>;
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Patient</TableHead>
            <TableHead>Patient Contact</TableHead>
            <TableHead>Appointment Date</TableHead>
            <TableHead>Reason</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {followUps.map((followUp) => {
            const patient = getPatientInfo(followUp.patientId);
            return (
              <TableRow key={followUp.id}>
                <TableCell>{patient ? `${patient.firstName} ${patient.lastName}` : "Unknown Patient"}</TableCell>
                <TableCell>{patient ? patient.contactNumber : "N/A"}</TableCell>
                <TableCell className="font-medium">{format(new Date(followUp.appointmentDate), "PPP p")}</TableCell>
                <TableCell className="max-w-xs truncate">{followUp.reason}</TableCell>
                <TableCell>
                  <Badge className={cn(getStatusColor(followUp.status), "text-white")}>
                    {followUp.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right space-x-1">
                   <Button variant="ghost" size="icon" className="hover:text-primary" onClick={() => handlePrint(followUp)}>
                    <Printer className="h-4 w-4" />
                    <span className="sr-only">Print Follow-up Slip</span>
                  </Button>
                  <Button variant="ghost" size="icon" className="hover:text-primary" onClick={() => onDraftReminder(followUp)}>
                    <MessageSquareText className="h-4 w-4" />
                    <span className="sr-only">Draft Reminder</span>
                  </Button>
                  <Button variant="ghost" size="icon" className="mr-2 hover:text-primary">
                    <Edit className="h-4 w-4" />
                    <span className="sr-only">Edit</span>
                  </Button>
                  <Button variant="ghost" size="icon" className="hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Delete</span>
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
