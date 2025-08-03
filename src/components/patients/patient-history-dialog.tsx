
"use client";

import * as React from 'react';
import type { Patient, Invoice, Prescription, FollowUp, Vitals, FacilityDetails } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { User, Eye, FolderClock, Pill, FlaskConical, Stethoscope, Printer } from 'lucide-react';
import { format, isSameDay } from 'date-fns';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { printVisitSummary } from '@/lib/print-utils';
import { FACILITY_DETAILS_STORAGE_KEY } from '@/lib/types';
import { useSharedPatients } from '@/hooks/use-shared-data';

interface PatientHistoryDialogProps {
  patient: Patient | null; // This is the 'master' patient selected from the unique list
  invoices: Invoice[];
  prescriptions: Prescription[];
  followUps: FollowUp[];
  isOpen: boolean;
  onClose: () => void;
  onStartVisit: (patient: Patient) => void;
}

interface VisitRecord {
    type: 'Registration' | 'Follow-up';
    date: Date;
    id: string;
    details: string;
    vitals?: Vitals;
    invoices: Invoice[];
    prescriptions: Prescription[];
    scheduledFollowUps: FollowUp[];
}

export function PatientHistoryDialog({ patient: masterPatient, invoices, prescriptions, followUps, isOpen, onClose, onStartVisit }: PatientHistoryDialogProps) {
  const [facilityDetails, setFacilityDetails] = React.useState<FacilityDetails | null>(null);
  const [allPatients] = useSharedPatients(); // Get all patients for finding duplicates

  React.useEffect(() => {
    if (isOpen && typeof window !== 'undefined') {
        const storedDetails = localStorage.getItem(FACILITY_DETAILS_STORAGE_KEY);
        if (storedDetails) {
            try {
                setFacilityDetails(JSON.parse(storedDetails));
            } catch (e) {
                console.error("Failed to parse facility details in history dialog", e);
            }
        }
    }
  }, [isOpen]);

  const allVisitsForSelectedPatient: VisitRecord[] = React.useMemo(() => {
    if (!masterPatient) return [];

    // Find all patient records that are duplicates of the master patient
    const masterDobString = masterPatient.dateOfBirth ? new Date(masterPatient.dateOfBirth).toISOString().split('T')[0] : '';
    const duplicatePatients = allPatients.filter(p => {
        const pDobString = p.dateOfBirth ? new Date(p.dateOfBirth).toISOString().split('T')[0] : '';
        return p.firstName.toLowerCase() === masterPatient.firstName.toLowerCase() &&
               p.lastName.toLowerCase() === masterPatient.lastName.toLowerCase() &&
               pDobString === masterDobString &&
               p.contactNumber === masterPatient.contactNumber;
    });

    const duplicatePatientIds = duplicatePatients.map(p => p.id);
    
    // Aggregate visits from all duplicate patient records
    const allAggregatedVisits: Omit<VisitRecord, 'invoices' | 'prescriptions' | 'scheduledFollowUps'>[] = [];

    duplicatePatients.forEach(p => {
        // Registration visit
        if (p.appointmentDateTime) {
            allAggregatedVisits.push({
                type: 'Registration' as const,
                date: new Date(p.appointmentDateTime),
                id: `reg-${p.id}`,
                details: p.medicalHistorySummary || `Patient registered on ${format(new Date(p.appointmentDateTime), 'PPP')}.`,
                vitals: p.vitals,
            });
        }
    });

    const completedFollowUpVisits = followUps
      .filter(f => duplicatePatientIds.includes(f.patientId) && f.status === 'Completed')
      .map(f => ({
        type: 'Follow-up' as const,
        date: new Date(f.appointmentDate),
        id: f.id!,
        details: f.reason,
        vitals: allAggregatedVisits.find(v => v.id.includes(f.patientId))?.vitals // Simplification
      }));
      
    const combinedVisits = [...allAggregatedVisits, ...completedFollowUpVisits]
        .filter((value, index, self) => index === self.findIndex((t) => (t.id === value.id))) // De-duplicate visits
        .sort((a, b) => b.date.getTime() - a.date.getTime());

    return combinedVisits.map(visit => {
        const visitInvoices = invoices.filter(i => duplicatePatientIds.includes(i.patientId) && isSameDay(new Date(i.invoiceDate), visit.date));
        const visitPrescriptions = prescriptions.filter(p => duplicatePatientIds.includes(p.patientId) && isSameDay(new Date(p.prescriptionDate), visit.date));
        const scheduledFollowUps = followUps.filter(f => f.createdAt && isSameDay(new Date(f.createdAt), visit.date) && f.status === 'Scheduled');
        
        return {
            ...visit,
            invoices: visitInvoices,
            prescriptions: visitPrescriptions,
            scheduledFollowUps,
        };
    });

  }, [masterPatient, allPatients, followUps, invoices, prescriptions]);
  
  const handlePrintVisit = (visit: VisitRecord) => {
    if (!masterPatient) return;
    
    // For past visits, AI results are not available.
    const visitData = {
        vitals: visit.vitals || masterPatient.vitals || {},
        visitNotes: visit.details,
        diagnosisResult: null,
        dietResult: null,
        prescriptions: visit.prescriptions,
        followUps: visit.scheduledFollowUps,
        invoices: visit.invoices,
    };

    printVisitSummary({
        patient: masterPatient,
        facilityDetails,
        printOptions: { // Default to printing all sections for a past summary
            includeVitals: true,
            includeVisitNotes: true,
            includeDiagnosis: true,
            includeDietChart: true,
            includePrescriptions: true,
            includeFollowUps: true,
            includeInvoices: true,
        },
        visitData,
        visitDate: visit.date,
    });
  };

  const historyRows = [
    { key: 'cc', label: 'CC (Chief Complaint)' },
    { key: 'pmh', label: 'PMH (Past Medical History)' },
    { key: 'vitals.bloodPressure', label: 'Systolic/Diastolic BP (mmHg)' },
    { key: 'vitals.heartRate', label: 'Heart Rate (bpm)' },
    { key: 'vitals.temperature', label: 'Temperature (°F)' },
    { key: 'vitals.respiratoryRate', label: 'Respiratory Rate (bpm)' },
    { key: 'vitals.oxygenSaturation', label: 'SpO2 (%)' },
    { key: 'investigations', label: 'Investigations' },
    { key: 'rx', label: 'Rx (Prescription)' },
    { key: 'followups', label: 'Follow-ups Scheduled' },
  ];

  const getCellData = (visit: any, rowKey: string) => {
    if (!masterPatient) return '-';
    switch (rowKey) {
        case 'cc': return visit.details;
        case 'pmh': return masterPatient.preExistingConditions?.join(', ') || 'N/A';
        case 'vitals.bloodPressure': return visit.vitals?.bloodPressure || '-';
        case 'vitals.heartRate': return visit.vitals?.heartRate || '-';
        case 'vitals.temperature': return visit.vitals?.temperature || '-';
        case 'vitals.respiratoryRate': return visit.vitals?.respiratoryRate || '-';
        case 'vitals.oxygenSaturation': return visit.vitals?.oxygenSaturation || '-';
        case 'investigations':
            const tests = visit.prescriptions.flatMap((p: Prescription) => p.labTests || []);
            return tests.length > 0 ? <ul>{tests.map((t: string) => <li key={t}>{t}</li>)}</ul> : '-';
        case 'rx':
            const drugs = visit.prescriptions.flatMap((p: Prescription) => p.items || []);
            return drugs.length > 0 ? <ul className="list-none p-0">{drugs.map((d: any) => <li key={d.drugName}>{d.drugName} ({d.dosage}, {d.frequency})</li>)}</ul> : '-';
        case 'followups':
            return visit.scheduledFollowUps.length > 0 ? <ul className="list-none p-0">{visit.scheduledFollowUps.map((f: FollowUp) => <li key={f.id}>{f.reason} on {format(new Date(f.appointmentDate), 'dd-MMM-yy')}</li>)}</ul> : '-';
        default: return '-';
    }
  }
  
  const handleStartAndClose = () => {
    if (masterPatient) {
      onStartVisit(masterPatient);
    }
    onClose();
  }

  if (!masterPatient) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-7xl h-[90vh] flex flex-col">
            <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-xl">
                    <User className="h-6 w-6 text-primary"/>
                    Visit History for {masterPatient.firstName} {masterPatient.lastName}
                </DialogTitle>
                <DialogDescription>
                    A comparative timeline of all recorded visits. Click the print icon to get a summary for that specific visit.
                </DialogDescription>
            </DialogHeader>
            <div className="flex-grow min-h-0">
                {allVisitsForSelectedPatient.length > 0 ? (
                    <ScrollArea className="h-full">
                        <Table className="border">
                            <TableHeader className="sticky top-0 bg-background z-10">
                                <TableRow>
                                    <TableHead className="min-w-[200px] font-bold text-primary sticky left-0 bg-card z-20">Details</TableHead>
                                    {allVisitsForSelectedPatient.map(visit => (
                                        <TableHead key={visit.id} className="text-center min-w-[200px] border-l">
                                            {format(visit.date, 'dd-MMM-yy')}
                                        </TableHead>
                                    ))}
                                </TableRow>
                                <TableRow>
                                    <TableHead className="font-bold sticky left-0 bg-card z-20">Actions</TableHead>
                                    {allVisitsForSelectedPatient.map(visit => (
                                        <TableHead key={`action-${visit.id}`} className="text-center border-l">
                                            <Button variant="ghost" size="icon" onClick={() => handlePrintVisit(visit)}>
                                                <Printer className="h-4 w-4" />
                                                <span className="sr-only">Print Visit on {format(visit.date, 'dd-MMM-yy')}</span>
                                            </Button>
                                        </TableHead>
                                    ))}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {historyRows.map(row => (
                                    <TableRow key={row.key}>
                                        <TableCell className="font-semibold text-primary/90 sticky left-0 bg-card z-20">{row.label}</TableCell>
                                        {allVisitsForSelectedPatient.map(visit => (
                                            <TableCell key={visit.id} className="align-top border-l">
                                                {getCellData(visit, row.key)}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </ScrollArea>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground p-4 border-2 border-dashed rounded-md">
                        <FolderClock className="h-10 w-10 mb-2"/>
                        <p>No completed visit history found for this patient.</p>
                         <p className="text-sm">Register a visit or mark a follow-up as 'Completed' to see it here.</p>
                    </div>
                )}
            </div>
             <DialogFooter className="mt-4">
                 <Button variant="outline" onClick={onClose}>Close</Button>
                 <Button onClick={handleStartAndClose}><Eye className="mr-2 h-4 w-4" />Start a New Visit</Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
  );
}
