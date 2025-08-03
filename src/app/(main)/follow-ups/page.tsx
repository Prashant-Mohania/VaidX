
"use client";

import * as React from "react";
import { PlusCircle, CalendarClock, Download, Loader2, MessageSquareText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { FollowUpForm } from "@/components/follow-ups/follow-up-form";
import { FollowUpsTable } from "@/components/follow-ups/follow-ups-table";
import type { FollowUp, Patient, FacilityDetails } from "@/lib/types";
import { FACILITY_DETAILS_STORAGE_KEY } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { draftReminder, type DraftReminderInput, type DraftReminderOutput } from "@/ai/flows/draft-reminder-flow";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { siteConfig } from "@/config/site";
import { useSharedFollowUps, useSharedPatients } from "@/hooks/use-shared-data";

export default function FollowUpsPage() {
  const [followUps, setFollowUps] = useSharedFollowUps();
  const [patients, setPatients] = useSharedPatients();

  const [facilityDetails, setFacilityDetails] = React.useState<FacilityDetails | null>(null);
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [isReminderDrafting, setIsReminderDrafting] = React.useState(false);
  const [reminderDraft, setReminderDraft] = React.useState<DraftReminderOutput | null>(null);
  const [selectedFollowUpForReminder, setSelectedFollowUpForReminder] = React.useState<FollowUp | null>(null);
  const [isReminderDialogOpen, setIsReminderDialogOpen] = React.useState(false);
  const { toast } = useToast();

  React.useEffect(() => {
    // Load facility details from localStorage
    if (typeof window !== "undefined") {
      const storedFacilityDetails = localStorage.getItem(FACILITY_DETAILS_STORAGE_KEY);
      if (storedFacilityDetails) {
          try {
              setFacilityDetails(JSON.parse(storedFacilityDetails));
          } catch (error) {
              console.error("Failed to parse facility details from localStorage for follow-ups", error);
          }
      }
    }
  }, []);

  const addFollowUp = (followUp: Omit<FollowUp, 'id' | 'createdAt'>) => {
    const newFollowUp: FollowUp = { 
        ...followUp, 
        id: String(Date.now()) + Math.random().toString(36).substring(2,7),
        createdAt: new Date() // Set creation date
    };
    setFollowUps([...followUps, newFollowUp]);
    setIsFormOpen(false);
    toast({
        title: "Follow-up Scheduled",
        description: `A new follow-up has been scheduled for ${format(newFollowUp.appointmentDate, "PPP")}.`,
    });
  };

  const escapeCsvCell = (cellData: any): string => {
    const data = String(cellData ?? ""); 
    if (data.includes(",") || data.includes('"') || data.includes("\n")) {
      return `"${data.replace(/"/g, '""')}"`;
    }
    return data;
  };

  const handleExportToCsv = () => {
    if (followUps.length === 0) {
      toast({
        title: "No Data",
        description: "There are no follow-ups to export.",
      });
      return;
    }

    const csvRows = [];
    const headers = [
      "Follow-up ID",
      "Patient Name",
      "Patient Contact",
      "Appointment Date",
      "Reason",
      "Status",
      "Notes",
    ];
    csvRows.push(headers.map(escapeCsvCell).join(","));

    for (const followUp of followUps) {
      const patient = patients.find(p => p.id === followUp.patientId);
      const patientName = patient ? `${patient.firstName} ${patient.lastName}` : "N/A";
      const patientContact = patient ? patient.contactNumber : "N/A";
      const appointmentDate = format(new Date(followUp.appointmentDate), "yyyy-MM-dd HH:mm");

      const row = [
        followUp.id,
        patientName,
        patientContact,
        appointmentDate,
        followUp.reason,
        followUp.status,
        followUp.notes,
      ].map(escapeCsvCell).join(",");
      csvRows.push(row);
    }

    const csvString = csvRows.join("\n");
    const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", "follow-ups.csv");
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast({
        title: "Export Successful",
        description: "Follow-ups exported to follow-ups.csv",
      });
    } else {
      toast({
        title: "Export Failed",
        description: "Your browser does not support this export method.",
        variant: "destructive",
      });
    }
  };

  const handleDraftReminder = async (followUp: FollowUp) => {
    setSelectedFollowUpForReminder(followUp);
    setIsReminderDrafting(true);
    setReminderDraft(null);
    setIsReminderDialogOpen(true);

    const patient = patients.find(p => p.id === followUp.patientId);
    if (!patient) {
      toast({ title: "Error", description: "Patient not found.", variant: "destructive" });
      setIsReminderDrafting(false);
      return;
    }

    try {
      const input: DraftReminderInput = {
        patientName: `${patient.firstName} ${patient.lastName}`,
        appointmentDateTime: format(new Date(followUp.appointmentDate), "PPPp"),
        reasonForVisit: followUp.reason,
        clinicName: `${siteConfig.name} Clinic`,
      };
      const result = await draftReminder(input);
      setReminderDraft(result);
    } catch (error) {
      console.error("Error drafting reminder:", error);
      toast({
        title: "AI Error",
        description: "Failed to draft reminder. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsReminderDrafting(false);
    }
  };

  return (
    <div className="container mx-auto py-8">
      <PageHeader
        title="Follow-up Management"
        description="Schedule and track patient follow-up appointments. Draft AI-powered reminders."
        icon={CalendarClock}
        actions={
          <div className="flex gap-2">
            <Button onClick={handleExportToCsv} variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export to CSV
            </Button>
            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
              <DialogTrigger asChild>
                <Button>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Schedule Follow-up
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>Schedule New Follow-up</DialogTitle>
                  <DialogDescription>
                    Fill in the details below to schedule a new follow-up appointment.
                  </DialogDescription>
                </DialogHeader>
                <FollowUpForm onSubmitSuccess={addFollowUp} patients={patients} />
              </DialogContent>
            </Dialog>
          </div>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Follow-up List</CardTitle>
          <CardDescription>A list of all scheduled follow-up appointments. Click <MessageSquareText className="inline h-4 w-4 align-text-bottom" /> to draft a reminder.</CardDescription>
        </CardHeader>
        <CardContent>
          <FollowUpsTable 
            followUps={followUps} 
            patients={patients} 
            facilityDetails={facilityDetails}
            onDraftReminder={handleDraftReminder} 
          />
        </CardContent>
      </Card>

      <Dialog open={isReminderDialogOpen} onOpenChange={setIsReminderDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Draft Reminder for {selectedFollowUpForReminder && patients.find(p=>p.id === selectedFollowUpForReminder.patientId)?.firstName} {selectedFollowUpForReminder && patients.find(p=>p.id === selectedFollowUpForReminder.patientId)?.lastName}</DialogTitle>
            <DialogDescription>
              AI-generated reminder drafts. Review and copy the content. Actual sending needs separate integration.
            </DialogDescription>
          </DialogHeader>
          {isReminderDrafting && (
            <div className="flex flex-col items-center justify-center h-48">
              <Loader2 className="mr-2 h-8 w-8 animate-spin text-primary" />
              <p className="text-muted-foreground mt-2">AI is drafting reminders...</p>
            </div>
          )}
          {reminderDraft && !isReminderDrafting && (
            <ScrollArea className="max-h-[60vh] p-1">
              <div className="space-y-6 my-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2 text-primary">Email Reminder</h3>
                  <div className="space-y-1 bg-muted/30 p-3 rounded-md">
                    <p className="font-medium">Subject: {reminderDraft.emailSubject}</p>
                    <Separator />
                    <p className="text-sm text-foreground/90 whitespace-pre-wrap">{reminderDraft.emailBody}</p>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2 text-primary">SMS Reminder</h3>
                  <div className="space-y-1 bg-muted/30 p-3 rounded-md">
                    <p className="text-sm text-foreground/90 whitespace-pre-wrap">{reminderDraft.smsMessage}</p>
                  </div>
                </div>
              </div>
            </ScrollArea>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsReminderDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
