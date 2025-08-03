
'use client';

import * as React from 'react';
import type { Patient, Invoice, Prescription, FollowUp, Vitals, FacilityDetails, PrescriptionItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose, DialogTrigger } from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { User, Cake, Phone, Mail, Venus, Mars, PersonStanding, PlusCircle, ReceiptText, Pill, CalendarClock, BookHeart, Save, HeartPulse, BrainCircuit, Loader2, AlertTriangle, Stethoscope, Lightbulb, PillBottle, CookingPot, Printer, Share2, MessageCircle, FileQuestion, XCircle, Bot } from 'lucide-react';
import { format, formatDistanceToNow, isToday, isSameDay } from 'date-fns';
import { cn, calculateAge } from '@/lib/utils';
import { InvoiceForm } from '@/components/invoicing/invoice-form';
import { PrescriptionForm } from '@/components/pharmacy/prescription-form';
import { FollowUpForm } from '@/components/follow-ups/follow-up-form';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { suggestDiagnosisAndTreatment, type ComprehensiveAISuggestionsOutput } from '@/ai/flows/suggest-diagnosis';
import { suggestDietChart, type SuggestDietChartInput, type SuggestDietChartOutput } from '@/ai/flows/suggest-diet-chart-flow';
import { generateVisitNotes, type GenerateVisitNotesInput, type GenerateVisitNotesOutput } from '@/ai/flows/generate-visit-notes-flow';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Alert, AlertTitle, AlertDescription as AlertDesc } from '@/components/ui/alert';
import { printVisitSummary, generateVisitSummaryPdf } from '@/lib/print-utils';
import { FACILITY_DETAILS_STORAGE_KEY } from '@/lib/types';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '../ui/calendar';

const getGenderIcon = (gender: Patient['gender']) => {
    switch (gender) {
        case 'Male': return <Mars className="h-4 w-4 text-blue-500" />;
        case 'Female': return <Venus className="h-4 w-4 text-pink-500" />;
        default: return <PersonStanding className="h-4 w-4 text-gray-500" />;
    }
};

const chiefComplaintsList = [
    { category: 'General', items: ['Fever', 'Chills', 'Fatigue / Weakness', 'Malaise (General discomfort)', 'Weight Loss (Unintentional)', 'Weight Gain', 'Body Aches', 'Night Sweats', 'Loss of Appetite', 'Swelling / Edema', 'Lymph Node Swelling'] },
    { category: 'Cardiology / Chest', items: ['Chest Pain / Discomfort', 'Palpitations (Irregular Heartbeat)', 'Shortness of Breath (Dyspnea)', 'Orthopnea (Breathlessness when lying flat)', 'Dizziness / Lightheadedness', 'Leg Swelling (Edema)', 'Syncope (Fainting)', 'High Blood Pressure Reading', 'Low Blood Pressure Reading', 'Intermittent Claudication (Pain on walking)'] },
    { category: 'Pulmonology / Respiratory', items: ['Cough (Dry or Productive)', 'Wheezing', 'Hemoptysis (Coughing blood)', 'Difficulty Breathing', 'Sputum Production (with color/consistency)', 'Stridor (High-pitched breathing sound)', 'Pleuritic Chest Pain'] },
    { category: 'Gastroenterology', items: ['Abdominal Pain (specify location)', 'Nausea', 'Vomiting (with/without blood)', 'Diarrhea', 'Constipation', 'Heartburn / Acidity (GERD)', 'Bloating / Gas', 'Jaundice (Yellowing of skin/eyes)', 'Blood in Stool (Hematochezia)', 'Black, Tarry Stools (Melena)', 'Difficulty Swallowing (Dysphagia)', 'Painful Swallowing (Odynophagia)'] },
    { category: 'Neurology', items: ['Headache / Migraine', 'Seizures / Fits', 'Numbness or Tingling (Paresthesia)', 'Weakness (Focal or Generalized)', 'Memory Loss / Confusion', 'Tremors', 'Vertigo / Dizziness', 'Difficulty Speaking (Aphasia)', 'Difficulty Walking (Ataxia)', 'Involuntary Movements', 'Loss of Consciousness'] },
    { category: 'Dermatology', items: ['Rash', 'Itching (Pruritus)', 'Acne / Pimples', 'Hair Loss (Alopecia)', 'Mole Changes', 'Dry Skin (Xerosis)', 'Hives (Urticaria)', 'Skin Discoloration', 'Blisters', 'Abscess / Boil', 'Eczema / Dermatitis', 'Psoriasis Flare-up', 'Fungal Infection'] },
    { category: 'Dental', items: ['Toothache', 'Tooth Sensitivity', 'Bleeding Gums', 'Swollen Gums', 'Bad Breath (Halitosis)', 'Mouth Sores / Ulcers', 'Jaw Pain / Clicking', 'Loose Tooth', 'Broken or Chipped Tooth', 'Abscessed Tooth', 'Dry Mouth (Xerostomia)'] },
    { category: 'ENT (Ear, Nose, Throat)', items: ['Sore Throat', 'Ear Pain / Earache', 'Hearing Loss', 'Ringing in Ears (Tinnitus)', 'Nasal Congestion / Runny Nose', 'Sinus Pain / Pressure', 'Hoarseness of Voice', 'Vertigo', 'Nosebleed (Epistaxis)', 'Post-nasal Drip'] },
    { category: 'Ophthalmology (Eyes)', items: ['Blurred Vision', 'Eye Pain', 'Double Vision (Diplopia)', 'Floaters or Flashes', 'Dry Eyes', 'Watery Eyes', 'Redness in Eye', 'Eye Discharge', 'Itchy Eyes', 'Foreign Body Sensation', 'Vision Loss (Partial or Complete)'] },
    { category: 'Urology / Nephrology', items: ['Painful Urination (Dysuria)', 'Frequent Urination', 'Urgency to Urinate', 'Blood in Urine (Hematuria)', 'Urinary Incontinence', 'Flank Pain', 'Difficulty Urinating / Weak Stream', 'Nocturia (Waking at night to urinate)', 'Testicular Pain / Swelling'] },
    { category: 'Gynecology & Obstetrics', items: ['Irregular Periods', 'Heavy Menstrual Bleeding', 'Painful Periods (Dysmenorrhea)', 'Pelvic Pain', 'Vaginal Discharge', 'Vaginal Itching / Burning', 'PCOD / PCOS Related Issues', 'Menopausal Symptoms', 'Infertility Concerns', 'Painful Intercourse (Dyspareunia)', 'Lump in Breast'] },
    { category: 'Orthopedics / Musculoskeletal', items: ['Joint Pain (Arthralgia)', 'Back Pain (Low, Mid, Upper)', 'Neck Pain', 'Muscle Weakness', 'Swollen Joints', 'Stiffness', 'Limited Range of Motion', 'Muscle Cramps / Spasms', 'History of Fall / Injury', 'Bone Pain'] },
    { category: 'Endocrinology', items: ['Excessive Thirst (Polydipsia)', 'Excessive Urination (Polyuria)', 'Excessive Hunger (Polyphagia)', 'Heat/Cold Intolerance', 'Thyroid Swelling (Goiter)', 'Diabetes Mellitus related issues', 'Hyperthyroidism symptoms', 'Hypothyroidism symptoms'] },
    { category: 'Psychiatry / Mental Health', items: ['Anxiety / Worry', 'Depressed Mood', 'Mood Swings', 'Insomnia / Sleep Disturbance', 'Panic Attacks', 'Stress / Feeling Overwhelmed', 'Substance Abuse Issues', 'Hallucinations / Delusions', 'Suicidal Thoughts', 'Lack of Interest / Pleasure (Anhedonia)'] },
    { category: 'Pediatrics (Children)', items: ['Poor Feeding', 'Excessive Crying / Irritability', 'Vomiting / Spitting up', 'Lethargy', 'Delayed Milestones', 'Behavioral Issues', 'School Problems', 'Bedwetting (Enuresis)'] },
];


interface ChiefComplaint {
  name: string;
  duration: string;
  durationUnit: 'Days' | 'Months' | 'Years';
  severity: 'Mild' | 'Moderate' | 'Severe';
}

interface AddComplaintDialogProps {
    existingComplaints: ChiefComplaint[];
    onAddComplaint: (complaint: ChiefComplaint) => void;
}

function AddComplaintDialog({ existingComplaints, onAddComplaint }: AddComplaintDialogProps) {
    const [isOpen, setIsOpen] = React.useState(false);
    const [searchQuery, setSearchQuery] = React.useState("");
    const [selectedComplaint, setSelectedComplaint] = React.useState<string | null>(null);
    const [duration, setDuration] = React.useState("");
    const [durationUnit, setDurationUnit] = React.useState<'Days' | 'Months' | 'Years'>('Days');
    const [severity, setSeverity] = React.useState<'Mild' | 'Moderate' | 'Severe'>('Moderate');

    const resetForm = () => {
        setSelectedComplaint(null);
        setDuration("");
        setDurationUnit("Days");
        setSeverity("Moderate");
        setSearchQuery("");
    };

    const handleSelectComplaint = (complaint: string) => {
        setSelectedComplaint(complaint);
    };
    
    const handleConfirmAdd = () => {
        if (selectedComplaint && duration) {
            onAddComplaint({
                name: selectedComplaint,
                duration,
                durationUnit,
                severity
            });
            resetForm();
            setIsOpen(false);
        }
    };
    
    const handleOpenChange = (open: boolean) => {
        setIsOpen(open);
        if (!open) {
            resetForm();
        }
    };
    
    const existingComplaintNames = existingComplaints.map(c => c.name);

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">Add Complaint</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{selectedComplaint ? `Details for ${selectedComplaint}` : 'Add Chief Complaint'}</DialogTitle>
                    <DialogDescription>
                         {selectedComplaint ? 'Add duration and severity for the complaint.' : 'Search for and select a chief complaint from the list.'}
                    </DialogDescription>
                </DialogHeader>
                
                {!selectedComplaint ? (
                    <>
                        <Input placeholder="Search complaints..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                        <ScrollArea className="h-72">
                            <div className="p-2">
                                {chiefComplaintsList.map(category => {
                                    const filteredItems = category.items.filter(item => item.toLowerCase().includes(searchQuery.toLowerCase()));
                                    if (filteredItems.length === 0) return null;
                                    return (
                                        <div key={category.category} className="mb-2">
                                            <h4 className="font-semibold text-sm mb-1 px-2">{category.category}</h4>
                                            {filteredItems.map(item => (
                                                <Button
                                                    key={item}
                                                    variant="ghost"
                                                    className="w-full justify-start"
                                                    onClick={() => handleSelectComplaint(item)}
                                                    disabled={existingComplaintNames.includes(item)}
                                                >
                                                    {item}
                                                </Button>
                                            ))}
                                        </div>
                                    );
                                })}
                            </div>
                        </ScrollArea>
                    </>
                ) : (
                    <div className="space-y-4 pt-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-1">
                                <Label htmlFor="duration">Duration</Label>
                                <Input id="duration" type="number" placeholder="e.g., 5" value={duration} onChange={(e) => setDuration(e.target.value)} />
                            </div>
                            <div className="col-span-1">
                                <Label htmlFor="duration-unit">Unit</Label>
                                <Select value={durationUnit} onValueChange={(val: any) => setDurationUnit(val)}>
                                    <SelectTrigger id="duration-unit">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Days">Days</SelectItem>
                                        <SelectItem value="Months">Months</SelectItem>
                                        <SelectItem value="Years">Years</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                         <div>
                            <Label htmlFor="severity">Severity</Label>
                            <Select value={severity} onValueChange={(val: any) => setSeverity(val)}>
                                <SelectTrigger id="severity">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Mild">Mild</SelectItem>
                                    <SelectItem value="Moderate">Moderate</SelectItem>
                                    <SelectItem value="Severe">Severe</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <DialogFooter className="pt-4">
                            <Button variant="outline" onClick={() => setSelectedComplaint(null)}>Back to List</Button>
                            <Button onClick={handleConfirmAdd} disabled={!duration}>Add Complaint</Button>
                        </DialogFooter>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}

// Define props for the new date selection dialog
interface PrintDateSelectionDialogProps {
    patient: Patient;
    allFollowUps: FollowUp[];
    onPrint: (visitDate: Date) => void;
}

function PrintDateSelectionDialog({ patient, allFollowUps, onPrint }: PrintDateSelectionDialogProps) {
    const [isOpen, setIsOpen] = React.useState(false);
    const [selectedDate, setSelectedDate] = React.useState<Date | undefined>();

    // A "completed visit" is either the registration date or a completed follow-up date.
    const completedVisitDates = React.useMemo(() => {
        const dates = new Set<string>();
        // Add registration date
        if (patient.appointmentDateTime) {
            dates.add(format(new Date(patient.appointmentDateTime), 'yyyy-MM-dd'));
        }
        // Add all completed follow-up dates
        allFollowUps
            .filter(f => f.status === 'Completed')
            .forEach(f => dates.add(format(new Date(f.appointmentDate), 'yyyy-MM-dd')));
        
        return Array.from(dates).map(d => new Date(d));
    }, [patient, allFollowUps]);

    const handlePrintClick = () => {
        if (selectedDate) {
            onPrint(selectedDate);
            setIsOpen(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button className="w-full justify-center" variant="outline"><Printer className="h-4 w-4 mr-2"/>Print Visit Summary</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Select Visit Date to Print</DialogTitle>
                    <DialogDescription>
                        Choose a past visit date to generate a summary for. Only dates of completed visits are shown.
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4 flex justify-center">
                    <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={setSelectedDate}
                        disabled={(date) => !completedVisitDates.some(ad => isSameDay(ad, date))}
                        initialFocus
                    />
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                    <Button onClick={handlePrintClick} disabled={!selectedDate}>
                        Print Selected Date
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}


interface PrintOptions {
    includeVitals: boolean;
    includeVisitNotes: boolean;
    includeDiagnosis: boolean;
    includeDietChart: boolean;
    includePrescriptions: boolean;
    includeFollowUps: boolean;
    includeInvoices: boolean;
}

interface PatientVisitDialogProps {
  patient: Patient | null;
  invoices: Invoice[];
  prescriptions: Prescription[];
  followUps: FollowUp[];
  isOpen: boolean;
  onClose: () => void;
  onUpdatePatient: (patient: Patient) => void;
  onAddInvoice: (invoice: Omit<Invoice, 'id'>) => void;
  onAddPrescription: (prescription: Omit<Prescription, 'id'>) => void;
  onAddFollowUp: (followUp: Omit<FollowUp, 'id' | 'createdAt'>) => void;
  allPatients: Patient[];
}

interface VitalInputProps {
    name: keyof Vitals;
    label: string;
    value: string | undefined;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

function VitalInput({ name, label, value, onChange }: VitalInputProps) {
    return (
        <div>
            <Label htmlFor={name} className="text-sm font-medium">{label}</Label>
            <Input
                id={name}
                name={name}
                value={value || ''}
                onChange={onChange}
                className="mt-1"
            />
        </div>
    );
}


export function PatientVisitDialog({ 
    patient, 
    invoices,
    prescriptions,
    followUps,
    isOpen, 
    onClose, 
    onUpdatePatient, 
    onAddInvoice, 
    onAddPrescription, 
    onAddFollowUp,
    allPatients 
}: PatientVisitDialogProps) {
  const { toast } = useToast();
  const [isInvoiceSheetOpen, setIsInvoiceSheetOpen] = React.useState(false);
  const [isPrescriptionSheetOpen, setIsPrescriptionSheetOpen] = React.useState(false);
  const [isFollowUpSheetOpen, setIsFollowUpSheetOpen] = React.useState(false);
  const [notes, setNotes] = React.useState('');
  const [vitals, setVitals] = React.useState<Vitals>({});
  const [isDiagnosisLoading, setIsDiagnosisLoading] = React.useState(false);
  const [isNotesLoading, setIsNotesLoading] = React.useState(false);
  const [isSharingPdf, setIsSharingPdf] = React.useState(false);
  const [diagnosisResult, setDiagnosisResult] = React.useState<ComprehensiveAISuggestionsOutput | null>(null);
  const [isDietLoading, setIsDietLoading] = React.useState(false);
  const [dietResult, setDietResult] = React.useState<SuggestDietChartOutput | null>(null);
  const [dietaryPreference, setDietaryPreference] = React.useState<"Vegetarian" | "Non-Vegetarian">("Vegetarian");
  const [facilityDetails, setFacilityDetails] = React.useState<FacilityDetails | null>(null);
  const [chiefComplaints, setChiefComplaints] = React.useState<ChiefComplaint[]>([]);
  
  const isNewVisit = React.useMemo(() => {
    if (!patient || !patient.appointmentDateTime) return true; // It's a new visit if no appt time
    return !isToday(new Date(patient.appointmentDateTime)); // It's a new visit if appt wasn't for today
  }, [patient]);


  React.useEffect(() => {
    if (patient && isOpen) {
      setNotes('');
      setChiefComplaints([]); 
      
      const defaultVitals: Vitals = {
          bloodPressure: '',
          heartRate: '',
          temperature: '',
          respiratoryRate: '',
          oxygenSaturation: '',
      };
      setVitals({ ...defaultVitals, ...(patient.vitals || {}) });

      setDiagnosisResult(null); 
      setDietResult(null);
      
      if (typeof window !== 'undefined') {
          const storedDetails = localStorage.getItem(FACILITY_DETAILS_STORAGE_KEY);
          if (storedDetails) {
              try {
                  setFacilityDetails(JSON.parse(storedDetails));
              } catch (e) {
                  console.error("Failed to parse facility details in visit dialog", e);
              }
          }
      }
    }
  }, [patient, isOpen]);
  
  const [printOptions, setPrintOptions] = React.useState<PrintOptions>({
    includeVitals: true,
    includeVisitNotes: true,
    includeDiagnosis: true,
    includeDietChart: true,
    includePrescriptions: true,
    includeFollowUps: true,
    includeInvoices: true,
  });

  const handlePrintOptionChange = (key: keyof PrintOptions, value: boolean) => {
    setPrintOptions(prev => ({ ...prev, [key]: value }));
  };
  
  const latestPrescriptionItems = React.useMemo(() => {
    if (!patient) return [];
    const patientPrescriptions = prescriptions
        .filter(p => p.patientId === patient.id)
        .sort((a,b) => new Date(b.prescriptionDate).getTime() - new Date(a.prescriptionDate).getTime());
    return patientPrescriptions[0]?.items || [];
  }, [prescriptions, patient]);


  const handleAddInvoice = (invoice: Omit<Invoice, 'id'>) => {
    onAddInvoice(invoice);
    setIsInvoiceSheetOpen(false);
  };
  
  const handleAddPrescription = (prescription: Omit<Prescription, 'id'>) => {
    onAddPrescription(prescription);
    setIsPrescriptionSheetOpen(false);
  };

  const handleAddFollowUp = (followUp: Omit<FollowUp, 'id' | 'createdAt'>) => {
    onAddFollowUp(followUp);
    setIsFollowUpSheetOpen(false);
  };

  const addComplaint = (complaint: ChiefComplaint) => {
    if (!chiefComplaints.find(c => c.name === complaint.name)) {
        setChiefComplaints(prev => [...prev, complaint]);
    }
  };

  const removeComplaint = (complaintToRemove: string) => {
    setChiefComplaints(prev => prev.filter(c => c.name !== complaintToRemove));
  };
  
  const getCombinedNotes = () => {
    const complaintText = chiefComplaints.length > 0
        ? `Chief Complaints:\n${chiefComplaints.map(c => `- ${c.name} (${c.severity}) for ${c.duration} ${c.durationUnit}`).join('\n')}\n\nHistory of Present Illness:\n`
        : '';
    return `${complaintText}${notes}`;
  };


  if (!patient) return null;

  const handleSaveVisit = () => {
    const combinedNotes = getCombinedNotes();
    // We update the main patient record's vitals, but the notes are part of the visit, not the core patient record.
    onUpdatePatient({ ...patient, vitals });

    // A "visit" is recorded as a "Completed" follow-up for today's date.
    const newFollowUp: Omit<FollowUp, 'id' | 'createdAt'> = {
      patientId: patient.id!,
      appointmentDate: new Date(), // The visit is happening now
      reason: chiefComplaints.length > 0 ? chiefComplaints.map(c => c.name).join(', ') : 'Ad-hoc Consultation',
      status: "Completed",
      notes: combinedNotes, // Save the detailed notes with the visit record
    };
    onAddFollowUp(newFollowUp);
    toast({ title: 'Success', description: 'Visit has been saved and added to patient history.' });
  };
  
  const handleGetDiagnosis = async () => {
    const combinedNotes = getCombinedNotes();
    if (!combinedNotes.trim()) {
      toast({ title: "Input Required", description: "Please enter symptoms/complaints in the visit notes before getting suggestions.", variant: "destructive" });
      return;
    }
    setIsDiagnosisLoading(true);
    setDiagnosisResult(null);
    try {
      const result = await suggestDiagnosisAndTreatment({ symptoms: combinedNotes, medicalHistory: patient.preExistingConditions?.join(', ') || 'None' });
      setDiagnosisResult(result);
    } catch (error) {
      console.error(error);
      toast({ title: "AI Error", description: "Could not fetch diagnostic suggestions.", variant: "destructive" });
    } finally {
      setIsDiagnosisLoading(false);
    }
  };

  const handleGenerateNotes = async () => {
    if (chiefComplaints.length === 0) {
      toast({ title: "Input Required", description: "Please add at least one chief complaint to generate notes.", variant: "destructive" });
      return;
    }
    setIsNotesLoading(true);
    try {
      const input: GenerateVisitNotesInput = {
        patientAge: calculateAge(new Date(patient.dateOfBirth)),
        patientGender: patient.gender,
        chiefComplaints: chiefComplaints,
        medicalHistory: patient.preExistingConditions?.join(', ') || 'None provided.',
      };
      const result = await generateVisitNotes(input);
      setNotes(prev => `${prev ? prev + '\n\n' : ''}${result.visitNotes}`);
    } catch (error) {
       console.error(error);
      toast({ title: "AI Error", description: "Could not generate visit notes.", variant: "destructive" });
    } finally {
      setIsNotesLoading(false);
    }
  };
  
  const handleGetDietChart = async () => {
    const combinedNotes = getCombinedNotes();
    const patientPrescriptions = prescriptions
        .filter(p => p.patientId === patient.id)
        .flatMap(p => p.items.map(item => ({ drugName: item.drugName, dosage: item.dosage })));
    
    setIsDietLoading(true);
    setDietResult(null);
    try {
      const input: SuggestDietChartInput = {
          patientInfo: {
              dateOfBirth: patient.dateOfBirth.toISOString(),
              gender: patient.gender,
              preExistingConditions: patient.preExistingConditions || [],
              dietaryPreference: dietaryPreference,
          },
          visitNotes: combinedNotes,
          prescriptions: patientPrescriptions,
      };
      const result = await suggestDietChart(input);
      setDietResult(result);
    } catch (error) {
        console.error(error);
        toast({ title: "AI Error", description: "Could not fetch diet chart suggestions.", variant: "destructive" });
    } finally {
        setIsDietLoading(false);
    }
  };
  
  const handlePrintVisit = (visitDate: Date) => {
    // Filter all data for the specific visit date
    const visitInvoices = invoices.filter(i => isSameDay(new Date(i.invoiceDate), visitDate));
    const visitPrescriptions = prescriptions.filter(p => isSameDay(new Date(p.prescriptionDate), visitDate));
    const visitFollowUps = followUps.filter(f => isSameDay(new Date(f.appointmentDate), visitDate));

    // For notes, we find a completed follow-up on that day.
    const visitNoteRecord = followUps.find(f => f.status === 'Completed' && isSameDay(new Date(f.appointmentDate), visitDate));
    const visitNoteText = visitNoteRecord?.notes || (isSameDay(new Date(), visitDate) ? getCombinedNotes() : "No detailed notes recorded for this past visit.");

    // For vitals, we use the patient's current vitals as a stand-in for past vitals (a simplification).
    const visitVitals = patient.vitals || {};

    // AI results are only for the *current* visit, so they are null for past prints.
    const visitDiagnosisResult = isSameDay(new Date(), visitDate) ? diagnosisResult : null;
    const visitDietResult = isSameDay(new Date(), visitDate) ? dietResult : null;
    
    printVisitSummary({
        patient: patient!,
        facilityDetails,
        printOptions,
        visitData: {
            vitals: visitVitals,
            visitNotes: visitNoteText,
            diagnosisResult: visitDiagnosisResult,
            dietResult: visitDietResult,
            prescriptions: visitPrescriptions,
            followUps: visitFollowUps,
            invoices: visitInvoices,
        },
        visitDate,
    });
};

  const handleSharePdf = async () => {
    setIsSharingPdf(true);
    toast({ title: 'Generating PDF...', description: 'Please wait while the summary is being created.' });

    try {
        const visitData = {
            vitals,
            visitNotes: getCombinedNotes(),
            diagnosisResult,
            dietResult,
            prescriptions: prescriptions.filter(p => p.patientId === patient.id),
            followUps: followUps.filter(f => f.patientId === patient.id),
            invoices: invoices.filter(i => i.patientId === patient.id),
        };

        const pdfFile = await generateVisitSummaryPdf({
            patient,
            facilityDetails,
            printOptions,
            visitData,
        });

        if (navigator.share && navigator.canShare({ files: [pdfFile] })) {
            await navigator.share({
                title: `Visit Summary for ${patient.firstName} ${patient.lastName}`,
                text: `Here is the visit summary from ${facilityDetails?.facilityName || 'our clinic'}.`,
                files: [pdfFile],
            });
            toast({ title: 'Success', description: 'Share dialog opened.' });
        } else {
            const link = document.createElement('a');
            link.href = URL.createObjectURL(pdfFile);
            link.download = `Visit_Summary_${patient.lastName}_${patient.firstName}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(link.href);
            toast({ title: 'PDF Downloaded', description: 'Your browser does not support sharing. The PDF has been downloaded.' });
        }
    } catch (error: any) {
        if (error.name === 'AbortError') {
             toast({ title: 'Share Cancelled', description: 'The share action was cancelled.', variant: "default" });
        } else {
            console.error('Error sharing PDF:', error);
            toast({ title: 'Error', description: 'Could not share the PDF. Please try again.', variant: 'destructive' });
        }
    } finally {
        setIsSharingPdf(false);
    }
  };

   const handleSendToWhatsApp = () => {
    if (!patient || !patient.contactNumber) {
      toast({
        title: "Missing Information",
        description: "Patient's contact number is not available.",
        variant: "destructive",
      });
      return;
    }

    const latestPrescription = prescriptions
        .filter(p => p.patientId === patient.id)
        .sort((a,b) => new Date(b.prescriptionDate).getTime() - new Date(a.prescriptionDate).getTime())[0];

    if (!latestPrescription) {
        toast({
            title: "No Prescription Found",
            description: "No prescription has been created for this patient during this visit yet.",
            variant: "destructive",
        });
        return;
    }

    let message = `Hello ${patient.firstName},\n\nThis is a prescription reminder from ${facilityDetails?.facilityName || 'your clinic'}.\n\n`;
    message += `Date: ${format(new Date(latestPrescription.prescriptionDate), "PPP")}\n`;
    message += `Prescribing Doctor: ${latestPrescription.prescribingDoctor}\n\n`;
    
    message += "*Medications:*\n";
    latestPrescription.items.forEach(item => {
        message += `- *${item.drugName}* (${item.dosage})\n  Frequency: ${item.frequency}\n`;
        if (item.notes) {
            message += `  Notes: ${item.notes}\n`;
        }
    });

    if (latestPrescription.labTests && latestPrescription.labTests.length > 0) {
        message += "\n*Recommended Lab Tests:*\n";
        latestPrescription.labTests.forEach(test => {
            message += `- ${test}\n`;
        });
    }

    if (latestPrescription.notes) {
        message += `\n*General Notes:*\n${latestPrescription.notes}\n`;
    }

    message += "\nPlease follow the instructions carefully. Contact us if you have any questions.";
    
    const whatsappUrl = `https://wa.me/${patient.contactNumber.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;

    window.open(whatsappUrl, '_blank');
    
  };


  const SectionHeader = ({ title, icon: Icon, children }: { title: string, icon: React.ElementType, children?: React.ReactNode }) => (
    <div className="flex justify-between items-center">
      <div className="flex items-center gap-2">
        <Icon className="h-5 w-5 text-primary" />
        <CardTitle className="text-lg">{title}</CardTitle>
      </div>
      <div className="flex items-center gap-2">
        {children}
      </div>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-6xl h-[95vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-3">
            <User className="h-7 w-7 text-primary" /> Current Visit: {patient.firstName} {patient.lastName}
            <span className="text-sm font-normal text-muted-foreground ml-2">
              (DOB: {format(new Date(patient.dateOfBirth), "PPP")}, {calculateAge(new Date(patient.dateOfBirth))} years old)
            </span>
            {getGenderIcon(patient.gender)}
          </DialogTitle>
          <DialogDescription>
            Manage the patient's current visit, record notes, generate AI suggestions, and create records.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-grow min-h-0">
          {/* Center Column: Actions and Notes */}
          <div className="md:col-span-2 flex flex-col min-h-0">
            <ScrollArea className="pr-4 -mr-4">
              <div className="space-y-6">

                {/* Vitals Card */}
                <Card>
                  <CardHeader>
                    <SectionHeader title="Vitals" icon={HeartPulse}>
                        <Switch id="print-vitals" checked={printOptions.includeVitals} onCheckedChange={(c) => handlePrintOptionChange('includeVitals', c)} />
                        <Label htmlFor="print-vitals" className="text-xs">Print</Label>
                    </SectionHeader>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                      <VitalInput name="bloodPressure" label="BP (SYS/DIA)" value={vitals.bloodPressure} onChange={(e) => setVitals(prev => ({ ...prev, bloodPressure: e.target.value }))} />
                      <VitalInput name="heartRate" label="Heart Rate (bpm)" value={vitals.heartRate} onChange={(e) => setVitals(prev => ({ ...prev, heartRate: e.target.value }))}/>
                      <VitalInput name="temperature" label="Temp (°F)" value={vitals.temperature} onChange={(e) => setVitals(prev => ({ ...prev, temperature: e.target.value }))}/>
                      <VitalInput name="respiratoryRate" label="Resp. Rate (bpm)" value={vitals.respiratoryRate} onChange={(e) => setVitals(prev => ({ ...prev, respiratoryRate: e.target.value }))}/>
                      <VitalInput name="oxygenSaturation" label="SpO2 (%)" value={vitals.oxygenSaturation} onChange={(e) => setVitals(prev => ({ ...prev, oxygenSaturation: e.target.value }))}/>
                  </CardContent>
                </Card>

                {/* Chief Complaints Card */}
                <Card>
                    <CardHeader>
                        <SectionHeader title="Chief Complaints" icon={FileQuestion}>
                            <AddComplaintDialog existingComplaints={chiefComplaints} onAddComplaint={addComplaint} />
                        </SectionHeader>
                    </CardHeader>
                    <CardContent>
                        {chiefComplaints.length > 0 ? (
                            <div className="flex flex-col gap-2">
                                {chiefComplaints.map(complaint => (
                                    <div key={complaint.name} className="flex items-center justify-between text-sm p-2 bg-muted/50 rounded-md">
                                        <div>
                                            <span className="font-semibold">{complaint.name}</span>
                                            <span className="text-muted-foreground text-xs ml-2">({complaint.severity}, for {complaint.duration} {complaint.durationUnit})</span>
                                        </div>
                                        <button type="button" onClick={() => removeComplaint(complaint.name)} className="rounded-full hover:bg-background/50 p-0.5">
                                            <XCircle className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                                            <span className="sr-only">Remove {complaint.name}</span>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground text-center py-2">No chief complaints added yet.</p>
                        )}
                    </CardContent>
                </Card>

                {/* Visit Notes Card */}
                <Card>
                  <CardHeader>
                    <SectionHeader title="History of Present Illness & Notes" icon={BookHeart}>
                        <Button size="sm" onClick={handleGenerateNotes} disabled={isNotesLoading || chiefComplaints.length === 0} variant="outline" className="text-accent-foreground">
                            {isNotesLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin"/> : <Bot className="h-4 w-4 mr-2"/>}
                            Generate Notes with AI
                        </Button>
                        <Switch id="print-notes" checked={printOptions.includeVisitNotes} onCheckedChange={(c) => handlePrintOptionChange('includeVisitNotes', c)} />
                        <Label htmlFor="print-notes" className="text-xs">Print</Label>
                    </SectionHeader>
                    <CardDescription>Record symptoms, diagnosis, and treatment plan. This updates the patient's medical history summary.</CardDescription>
                  </CardHeader>
                  <CardContent>
                      <Textarea 
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Enter detailed notes on the patient's condition, examination findings, and treatment plan here..."
                            className="h-40"
                        />
                  </CardContent>
                </Card>

                {/* AI Diagnosis Card */}
                <Card>
                    <CardHeader>
                        <SectionHeader title="AI-Powered Diagnosis" icon={BrainCircuit}>
                            <Switch id="print-diagnosis" checked={printOptions.includeDiagnosis} onCheckedChange={(c) => handlePrintOptionChange('includeDiagnosis', c)} />
                            <Label htmlFor="print-diagnosis" className="text-xs">Print</Label>
                            <Button size="sm" onClick={handleGetDiagnosis} disabled={isDiagnosisLoading || !getCombinedNotes().trim()} className="bg-accent text-accent-foreground hover:bg-accent/90">
                                {isDiagnosisLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin"/> : <BrainCircuit className="h-4 w-4 mr-2"/>}
                                Get Suggestions
                            </Button>
                        </SectionHeader>
                    </CardHeader>
                    <CardContent>
                        {isDiagnosisLoading && <div className="text-center p-4"><Loader2 className="h-6 w-6 animate-spin mx-auto"/></div>}
                        {!isDiagnosisLoading && !diagnosisResult && <p className="text-muted-foreground text-center text-sm py-4">Suggestions will appear here after analysis.</p>}
                        {diagnosisResult && (
                             <Accordion type="multiple" className="w-full">
                             {diagnosisResult.aiSuggestions.map((suggestion, index) => (
                               <AccordionItem value={`item-${index}`} key={index}>
                                 <AccordionTrigger className="text-lg hover:no-underline">
                                   <div className="flex items-center gap-2">
                                       <Stethoscope className="h-5 w-5 text-primary" />
                                       <span>{suggestion.diagnosis}</span>
                                   </div>
                                 </AccordionTrigger>
                                 <AccordionContent className="space-y-4 pt-2">
                                    <Alert variant="destructive" className="bg-destructive/10 border-destructive/30 text-destructive-foreground">
                                        <AlertTriangle className="h-5 w-5" />
                                        <AlertTitle className="font-bold">Disclaimer</AlertTitle>
                                        <AlertDesc>{diagnosisResult.overallDisclaimer}</AlertDesc>
                                    </Alert>
                                    <div>
                                     <h4 className="font-semibold text-md mb-1 text-foreground">Reasoning:</h4>
                                     <p className="text-sm text-foreground/80 bg-muted/30 p-3 rounded-md whitespace-pre-wrap">{suggestion.reasoningForDiagnosis}</p>
                                   </div>
                                    {suggestion.treatmentOptions?.length > 0 && <div><h4 className="font-semibold text-md mb-1 flex items-center"><Lightbulb className="mr-2 h-5 w-5 text-primary" />Treatment Options:</h4><ul className="space-y-2">{suggestion.treatmentOptions.map((opt, idx) => (<li key={idx} className="bg-muted/30 p-3 rounded-md"><p className="font-medium text-foreground/90">{opt.name}</p><p className="text-sm text-foreground/80 mt-1">{opt.description}</p></li>))}</ul></div>}
                                    {suggestion.medicationSuggestions?.length > 0 && <div><h4 className="font-semibold text-md mb-1 flex items-center"><PillBottle className="mr-2 h-5 w-5 text-primary" />Medication Suggestions:</h4><ul className="space-y-2">{suggestion.medicationSuggestions.map((med, idx) => (<li key={idx} className="bg-muted/30 p-3 rounded-md"><p className="font-medium text-foreground/90">{med.name}</p>{med.dosage && <p className="text-sm text-foreground/80">Dosage: {med.dosage}</p>}{med.frequency && <p className="text-sm text-foreground/80">Frequency: {med.frequency}</p>}{med.notes && <p className="text-xs text-muted-foreground mt-1 italic">Notes: {med.notes}</p>}</li>))}</ul></div>}
                                 </AccordionContent>
                               </AccordionItem>
                             ))}
                           </Accordion>
                        )}
                    </CardContent>
                </Card>

                {/* AI Diet Planner Card */}
                <Card>
                    <CardHeader>
                        <SectionHeader title="Diet Planner" icon={CookingPot}>
                             <div className="flex items-center gap-4">
                                <RadioGroup defaultValue={dietaryPreference} onValueChange={(value: "Vegetarian" | "Non-Vegetarian") => setDietaryPreference(value)} className="flex gap-4">
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="Vegetarian" id="veg" />
                                        <Label htmlFor="veg">Veg</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="Non-Vegetarian" id="non-veg" />
                                        <Label htmlFor="non-veg">Non-Veg</Label>
                                    </div>
                                </RadioGroup>
                                <Switch id="print-diet" checked={printOptions.includeDietChart} onCheckedChange={(c) => handlePrintOptionChange('includeDietChart', c)} />
                                <Label htmlFor="print-diet" className="text-xs">Print</Label>
                                <Button size="sm" onClick={handleGetDietChart} disabled={isDietLoading} className="bg-accent text-accent-foreground hover:bg-accent/90">
                                    {isDietLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin"/> : <CookingPot className="h-4 w-4 mr-2"/>}
                                    Suggest Diet
                                </Button>
                            </div>
                        </SectionHeader>
                    </CardHeader>
                    <CardContent>
                        {isDietLoading && <div className="text-center p-4"><Loader2 className="h-6 w-6 animate-spin mx-auto"/></div>}
                        {!isDietLoading && !dietResult && <p className="text-muted-foreground text-center text-sm py-4">Diet suggestions will appear here.</p>}
                        {dietResult && (
                             <Accordion type="single" collapsible defaultValue="item-1">
                               <AccordionItem value="item-1">
                                 <AccordionTrigger className="text-lg hover:no-underline">Meal Plan & Recommendations</AccordionTrigger>
                                 <AccordionContent className="space-y-4 pt-2">
                                     <Alert variant="destructive" className="bg-destructive/10 border-destructive/30 text-destructive-foreground">
                                        <AlertTriangle className="h-5 w-5" />
                                        <AlertTitle className="font-bold">Disclaimer</AlertTitle>
                                        <AlertDesc>{dietResult.disclaimer}</AlertDesc>
                                    </Alert>
                                    <div><h4 className="font-semibold">General Recommendations:</h4><ul className="list-disc list-inside text-sm">{dietResult.generalRecommendations.map((rec,i)=><li key={i}>{rec}</li>)}</ul></div>
                                    <div><h4 className="font-semibold">Meal Plan:</h4>
                                        <ul className="text-sm">
                                            <li><strong>Breakfast:</strong> {dietResult.breakfast.join(', ')}</li>
                                            <li><strong>Lunch:</strong> {dietResult.lunch.join(', ')}</li>
                                            <li><strong>Dinner:</strong> {dietResult.dinner.join(', ')}</li>
                                            <li><strong>Snacks:</strong> {dietResult.snacks.join(', ')}</li>
                                        </ul>
                                    </div>
                                 </AccordionContent>
                               </AccordionItem>
                             </Accordion>
                        )}
                    </CardContent>
                </Card>

              </div>
            </ScrollArea>
          </div>

          {/* Right Column: Record Creation */}
          <div className="md:col-span-1 flex flex-col min-h-0">
            <ScrollArea className="pr-4 -mr-4">
              <div className="space-y-6">

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <PlusCircle className="h-5 w-5 text-primary"/> Create New Records
                    </CardTitle>
                    <CardDescription>
                        Generate invoices, prescriptions, and schedule follow-ups for this visit.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <Button onClick={() => setIsInvoiceSheetOpen(true)} className="w-full justify-start" variant="outline"><ReceiptText className="h-4 w-4 mr-2"/>Create New Invoice</Button>
                    <Button onClick={() => setIsPrescriptionSheetOpen(true)} className="w-full justify-start" variant="outline"><Pill className="h-4 w-4 mr-2"/>Create New Prescription</Button>
                    <Button onClick={() => setIsFollowUpSheetOpen(true)} className="w-full justify-start" variant="outline"><CalendarClock className="h-4 w-4 mr-2"/>Schedule Follow-up</Button>
                  </CardContent>
                </Card>
                
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Save className="h-5 w-5 text-primary"/> Visit Actions
                        </CardTitle>
                         <CardDescription>
                            Save, print, or share a summary of the visit.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Button onClick={handleSaveVisit} size="lg" className="w-full"><Save className="mr-2 h-4 w-4"/> Save Visit Details</Button>
                        <div>
                            <Label className="text-sm font-medium">Print/Share Options</Label>
                            <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-2">
                                <div className="flex items-center space-x-2">
                                    <Switch id="print-vitals-toggle" checked={printOptions.includeVitals} onCheckedChange={(c) => handlePrintOptionChange('includeVitals', c)} />
                                    <Label htmlFor="print-vitals-toggle" className="text-xs font-normal">Vitals</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Switch id="print-notes-toggle" checked={printOptions.includeVisitNotes} onCheckedChange={(c) => handlePrintOptionChange('includeVisitNotes', c)} />
                                    <Label htmlFor="print-notes-toggle" className="text-xs font-normal">Visit Notes</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Switch id="print-diagnosis-toggle" checked={printOptions.includeDiagnosis} onCheckedChange={(c) => handlePrintOptionChange('includeDiagnosis', c)} />
                                    <Label htmlFor="print-diagnosis-toggle" className="text-xs font-normal">AI Diagnosis</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Switch id="print-diet-toggle" checked={printOptions.includeDietChart} onCheckedChange={(c) => handlePrintOptionChange('includeDietChart', c)} />
                                    <Label htmlFor="print-diet-toggle" className="text-xs font-normal">Diet Chart</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Switch id="print-prescriptions-toggle" checked={printOptions.includePrescriptions} onCheckedChange={(c) => handlePrintOptionChange('includePrescriptions', c)} />
                                    <Label htmlFor="print-prescriptions-toggle" className="text-xs font-normal">Prescriptions</Label>
                                </div>
                                 <div className="flex items-center space-x-2">
                                    <Switch id="print-followups-toggle" checked={printOptions.includeFollowUps} onCheckedChange={(c) => handlePrintOptionChange('includeFollowUps', c)} />
                                    <Label htmlFor="print-followups-toggle" className="text-xs font-normal">Follow-ups</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Switch id="print-invoices-toggle" checked={printOptions.includeInvoices} onCheckedChange={(c) => handlePrintOptionChange('includeInvoices', c)} />
                                    <Label htmlFor="print-invoices-toggle" className="text-xs font-normal">Invoices</Label>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col space-y-2">
                             <PrintDateSelectionDialog
                                patient={patient}
                                allFollowUps={followUps}
                                onPrint={handlePrintVisit}
                            />
                            <Button onClick={handleSendToWhatsApp} className="w-full justify-center" variant="outline"><MessageCircle className="h-4 w-4 mr-2"/>Send Rx to WhatsApp</Button>
                            <Button onClick={handleSharePdf} disabled={isSharingPdf} className="w-full justify-center" variant="outline">
                               {isSharingPdf ? <Loader2 className="h-4 w-4 mr-2 animate-spin"/> : <Share2 className="h-4 w-4 mr-2"/>}
                               {isSharingPdf ? 'Generating PDF...' : 'Share Visit Summary PDF'}
                            </Button>
                        </div>
                    </CardContent>
                </Card>

              </div>
            </ScrollArea>
          </div>
        </div>
        
        {/* Sheets for adding data */}
        <Sheet open={isInvoiceSheetOpen} onOpenChange={setIsInvoiceSheetOpen}>
          <SheetContent className="sm:max-w-3xl">
              <SheetHeader>
                  <SheetTitle>Create New Invoice for {patient?.firstName} {patient?.lastName}</SheetTitle>
                  <SheetDescription>Fill in the details below to generate a new invoice for this patient.</SheetDescription>
              </SheetHeader>
              <InvoiceForm
                  onAddInvoice={handleAddInvoice}
                  onAddPatient={onAddInvoice as any}
                  patients={allPatients}
                  onClose={() => setIsInvoiceSheetOpen(false)}
                  defaultPatientId={patient?.id}
                  suggestedItems={latestPrescriptionItems}
              />
          </SheetContent>
        </Sheet>

        <Sheet open={isPrescriptionSheetOpen} onOpenChange={setIsPrescriptionSheetOpen}>
            <SheetContent className="sm:max-w-2xl">
                <SheetHeader>
                    <SheetTitle>Create New Prescription for {patient?.firstName} {patient?.lastName}</SheetTitle>
                    <SheetDescription>Fill in the details below to create a new prescription for this patient.</SheetDescription>
                </SheetHeader>
                 <PrescriptionForm 
                    onSubmitSuccess={handleAddPrescription} 
                    patients={allPatients}
                    defaultPatientId={patient?.id}
                    onClose={() => setIsPrescriptionSheetOpen(false)}
                />
            </SheetContent>
        </Sheet>
        
        <Sheet open={isFollowUpSheetOpen} onOpenChange={setIsFollowUpSheetOpen}>
          <SheetContent className="sm:max-w-lg">
              <SheetHeader>
                  <SheetTitle>Schedule Follow-up for {patient?.firstName} {patient?.lastName}</SheetTitle>
                  <SheetDescription>Fill in the details to schedule a new follow-up appointment.</SheetDescription>
              </SheetHeader>
              <FollowUpForm
                  onSubmitSuccess={handleAddFollowUp}
                  patients={allPatients}
                  defaultValues={{ patientId: patient?.id }}
              />
          </SheetContent>
        </Sheet>

      </DialogContent>
    </Dialog>
  );
}
