
"use client";

import * as React from "react";
import type { Patient } from "@/lib/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { Button } from "../ui/button";
import { calculateAge } from "@/lib/utils";

interface PatientsTableProps {
  patients: Patient[];
  onPatientSelect: (patient: Patient) => void;
}

export function PatientsTable({ patients, onPatientSelect }: PatientsTableProps) {
  const [searchQuery, setSearchQuery] = React.useState('');

  const uniquePatients = React.useMemo(() => {
    const patientMap = new Map<string, Patient>();
    patients.forEach(p => {
      // Normalize DOB to a string for a consistent key.
      const dobString = p.dateOfBirth ? new Date(p.dateOfBirth).toISOString().split('T')[0] : '';
      const key = `${p.firstName.toLowerCase()}|${p.lastName.toLowerCase()}|${dobString}|${p.contactNumber}`;
      
      if (!patientMap.has(key)) {
        patientMap.set(key, p);
      } else {
        // Optional: logic to merge or select the most recent record if needed
        // For now, we just keep the first one we encounter as the 'master' for display
      }
    });
    return Array.from(patientMap.values());
  }, [patients]);


  const filteredPatients = React.useMemo(() => {
    if (!searchQuery.trim()) {
      return uniquePatients.sort((a, b) => a.firstName.localeCompare(b.firstName));
    }
    
    return uniquePatients.filter(p =>
      `${p.firstName} ${p.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.contactNumber?.includes(searchQuery) ||
      p.id?.includes(searchQuery)
    ).sort((a, b) => a.firstName.localeCompare(b.firstName));
  }, [uniquePatients, searchQuery]);


  if (patients.length === 0) {
    return <p className="text-muted-foreground">No patients registered yet.</p>;
  }

  return (
    <div className="space-y-4">
        <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
            placeholder="Search by name, phone, or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 max-w-sm"
            />
        </div>
        <div className="rounded-md border">
        <Table>
            <TableHeader>
            <TableRow>
                <TableHead className="w-[80px]">Avatar</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Last Appointment</TableHead>
                <TableHead className="text-right">Action</TableHead>
            </TableRow>
            </TableHeader>
            <TableBody>
            {filteredPatients.map((patient) => (
                <TableRow
                key={patient.id}
                className="cursor-pointer"
                >
                <TableCell onClick={() => onPatientSelect(patient)}>
                    <Avatar>
                    <AvatarImage src={`https://placehold.co/100x100.png`} />
                    <AvatarFallback>{patient.firstName.charAt(0)}{patient.lastName.charAt(0)}</AvatarFallback>
                    </Avatar>
                </TableCell>
                <TableCell onClick={() => onPatientSelect(patient)} className="font-medium">{patient.firstName} {patient.lastName}</TableCell>
                <TableCell onClick={() => onPatientSelect(patient)}>{calculateAge(new Date(patient.dateOfBirth))}</TableCell>
                <TableCell onClick={() => onPatientSelect(patient)}>{patient.contactNumber}</TableCell>
                <TableCell onClick={() => onPatientSelect(patient)}>
                    {patient.appointmentDateTime ? (
                        <Badge variant="outline">{format(new Date(patient.appointmentDateTime), "dd MMM, yyyy")}</Badge>
                    ): (
                        <span className="text-muted-foreground">None</span>
                    )}
                </TableCell>
                <TableCell className="text-right">
                    <Button variant="outline" size="sm" onClick={() => onPatientSelect(patient)}>View History</Button>
                </TableCell>
                </TableRow>
            ))}
            </TableBody>
        </Table>
        </div>
        {filteredPatients.length === 0 && (
            <p className="text-center text-muted-foreground py-8">No patients found for your search.</p>
        )}
    </div>
  );
}
