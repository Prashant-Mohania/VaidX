"use client";

import * as React from "react";
import {
  UsersRound,
  PlusCircle,
  List,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  BookUser,
} from "lucide-react";
import {
  isSameDay,
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
} from "date-fns";
import { useSearchParams } from "next/navigation";

import { PageHeader } from "@/components/page-header";
import { PatientRegistrationForm } from "@/components/patients/patient-registration-form";
import { PatientVisitDialog } from "@/components/patients/patient-visit-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import type { Patient, Invoice, Prescription, FollowUp } from "@/lib/types";
import {
  useSharedPatients,
  useSharedInvoices,
  useSharedPrescriptions,
  useSharedFollowUps,
} from "@/hooks/use-shared-data";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TimeSlots } from "@/components/patients/time-slots";
import { PatientsTable } from "@/components/patients/patients-table";
import { PatientHistoryDialog } from "@/components/patients/patient-history-dialog";

function PatientsPage() {
  const [patients, setPatients] = useSharedPatients();
  const [invoices, setInvoices] = useSharedInvoices();
  const [prescriptions, setPrescriptions] = useSharedPrescriptions();
  const [followUps, setFollowUps] = useSharedFollowUps();

  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = React.useState("scheduler");
  const [selectedDate, setSelectedDate] = React.useState<Date>(new Date());
  const [currentMonth, setCurrentMonth] = React.useState(new Date());
  const [visitDialogOpen, setVisitDialogOpen] = React.useState(false);
  const [selectedPatientForVisit, setSelectedPatientForVisit] =
    React.useState<Patient | null>(null);
  const [historyDialogOpen, setHistoryDialogOpen] = React.useState(false);
  const [selectedPatientForHistory, setSelectedPatientForHistory] =
    React.useState<Patient | null>(null);
  const [registrationFormOpen, setRegistrationFormOpen] = React.useState(false);
  const [selectedTime, setSelectedTime] = React.useState<string | null>(null);

  const { toast } = useToast();

  // Effect to handle navigation from global search
  React.useEffect(() => {
    const patientId = searchParams.get("id");
    const patient = patients.find((p) => p.id === patientId);
    if (patient) {
      handleViewHistory(patient);
    }
  }, [searchParams, patients]);

  const addPatient = (patientData: Omit<Patient, "id">) => {
    let finalAppointmentDateTime =
      patientData.appointmentDateTime || selectedDate;
    if (selectedTime) {
      const [hours, minutes] = selectedTime.split(":").map(Number);
      finalAppointmentDateTime.setHours(hours, minutes, 0, 0);
    }

    const newPatient: Patient = {
      ...patientData,
      id: String(Date.now()) + Math.random().toString(36).substring(2, 7),
      appointmentDateTime: finalAppointmentDateTime,
    };
    const updatedPatients = [...patients, newPatient];
    setPatients(updatedPatients);

    setRegistrationFormOpen(false);
    toast({
      title: "Patient Registered",
      description: `${newPatient.firstName} ${
        newPatient.lastName
      } has been added to the queue for ${format(
        newPatient.appointmentDateTime!,
        "PPP p"
      )}.`,
    });
    setSelectedTime(null);
  };

  const handleStartVisit = (patient: Patient) => {
    setSelectedPatientForVisit(patient);
    setVisitDialogOpen(true);
  };

  const handleViewHistory = (patient: Patient) => {
    setSelectedPatientForHistory(patient);
    setHistoryDialogOpen(true);
  };

  const handleUpdatePatient = (updatedPatient: Patient) => {
    setPatients(
      patients.map((p) => (p.id === updatedPatient.id ? updatedPatient : p))
    );
  };

  const addFollowUp = (followUp: Omit<FollowUp, "id" | "createdAt">) => {
    const newFollowUp: FollowUp = {
      ...followUp,
      id: String(Date.now()) + Math.random().toString(36).substring(2, 7),
      createdAt: new Date(),
    };
    setFollowUps([...followUps, newFollowUp]);
    toast({
      title: "Follow-up Scheduled",
      description: `A new follow-up has been scheduled for ${format(
        newFollowUp.appointmentDate,
        "PPP"
      )}.`,
    });
  };

  const addPrescription = (prescription: Omit<Prescription, "id">) => {
    const newPrescription = { ...prescription, id: String(Date.now()) };
    setPrescriptions([...prescriptions, newPrescription]);
    toast({
      title: "Prescription Added",
      description: `A new prescription with ${newPrescription.items.length} item(s) has been recorded.`,
    });
  };

  const addInvoice = (invoice: Omit<Invoice, "id">) => {
    const newInvoice = { ...invoice, id: String(Date.now()) };
    setInvoices([...invoices, newInvoice]);
    const patient = patients.find((p) => p.id === newInvoice.patientId);
    toast({
      title: "Invoice Created",
      description: `Invoice for ${
        patient ? `${patient.firstName} ${patient.lastName}` : "the patient"
      } has been created.`,
    });
  };

  const patientsForSelectedDate = React.useMemo(() => {
    return patients
      .filter(
        (p) =>
          p.appointmentDateTime &&
          isSameDay(new Date(p.appointmentDateTime), selectedDate)
      )
      .sort(
        (a, b) =>
          new Date(a.appointmentDateTime!).getTime() -
          new Date(b.appointmentDateTime!).getTime()
      );
  }, [patients, selectedDate]);

  const appointmentsByDay = React.useMemo(() => {
    const counts: Record<string, number> = {};
    patients.forEach((p) => {
      if (p.appointmentDateTime) {
        const dayKey = format(new Date(p.appointmentDateTime), "yyyy-MM-dd");
        counts[dayKey] = (counts[dayKey] || 0) + 1;
      }
    });
    return counts;
  }, [patients]);

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    setSelectedTime(null);
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setRegistrationFormOpen(true);
  };

  return (
    <div className="container mx-auto py-8">
      {/* ...existing code... */}
      <PageHeader
        title="Patient Management"
        description="Schedule new appointments, manage the daily queue, and view patient records."
        icon={UsersRound}
        actions={
          <Dialog
            open={registrationFormOpen}
            onOpenChange={setRegistrationFormOpen}
          >
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" /> Register New Patient
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-3xl">
              <DialogHeader>
                <DialogTitle>New Patient Registration</DialogTitle>
                <DialogDescription>
                  {selectedTime
                    ? `Scheduling a new patient for ${format(
                        selectedDate,
                        "PPP"
                      )} at ${selectedTime}.`
                    : `Fill in patient details. An appointment will be scheduled for ${format(
                        selectedDate,
                        "PPP"
                      )}.`}
                </DialogDescription>
              </DialogHeader>
              <PatientRegistrationForm
                onSubmitSuccess={addPatient}
                defaultValues={{ appointmentDateTime: selectedDate }}
              />
            </DialogContent>
          </Dialog>
        }
      />
      {/* ...existing code... */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        {/* ...existing code... */}
      </Tabs>
      {/* ...existing code... */}
      <PatientVisitDialog
        patient={selectedPatientForVisit}
        invoices={invoices.filter(
          (i) => i.patientId === selectedPatientForVisit?.id
        )}
        prescriptions={prescriptions.filter(
          (p) => p.patientId === selectedPatientForVisit?.id
        )}
        followUps={followUps.filter(
          (f) => f.patientId === selectedPatientForVisit?.id
        )}
        isOpen={visitDialogOpen}
        onClose={() => setVisitDialogOpen(false)}
        onUpdatePatient={handleUpdatePatient}
        onAddInvoice={addInvoice}
        onAddPrescription={addPrescription}
        onAddFollowUp={addFollowUp}
        allPatients={patients}
      />
      <PatientHistoryDialog
        patient={selectedPatientForHistory}
        invoices={invoices.filter(
          (i) => i.patientId === selectedPatientForHistory?.id
        )}
        prescriptions={prescriptions.filter(
          (p) => p.patientId === selectedPatientForHistory?.id
        )}
        followUps={followUps.filter(
          (f) => f.patientId === selectedPatientForHistory?.id
        )}
        isOpen={historyDialogOpen}
        onClose={() => setHistoryDialogOpen(false)}
        onStartVisit={handleStartVisit}
      />
    </div>
  );
}

export default function PatientsPageWrapper() {
  return (
    <React.Suspense fallback={<div>Loading...</div>}>
      <PatientsPage />
    </React.Suspense>
  );
}
