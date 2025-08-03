
"use client";

import * as React from "react";
import { BrainCircuit, Loader2, Lightbulb, Stethoscope, PillBottle, AlertTriangle, MessageCircleQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { suggestDiagnosisAndTreatment, type SuggestDiagnosisInput, type ComprehensiveAISuggestionsOutput } from "@/ai/flows/suggest-diagnosis";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";


const categorizedSymptoms = [
  {
    category: 'General',
    symptoms: [
      { name: 'Fever', periods: ['for < 24 hours', 'for 1-3 days', 'for 3-7 days', 'for > 1 week'] },
      { name: 'Fatigue', periods: ['which is mild', 'which is moderate', 'which is severe', 'for several weeks'] },
      { name: 'Body Aches', periods: ['which are mild', 'which are severe', 'in the joints', 'in the muscles'] },
      { name: 'Chills', periods: ['which are intermittent', 'which are constant'] },
      { name: 'Weight Loss', periods: ['which was unintentional', 'over the last month', 'over the last 6 months'] },
      { name: 'Night Sweats', periods: ['which are drenching', 'occurring nightly'] },
    ],
  },
  {
    category: 'Head & Throat',
    symptoms: [
      { name: 'Headache', periods: ['with sudden onset', 'for a few hours', 'for several days', 'which is intermittent'] },
      { name: 'Sore Throat', periods: ['for < 2 days', 'for 2-5 days', 'for > 5 days'] },
      { name: 'Dizziness', periods: ['in brief episodes', 'which is persistent', 'with position change'] },
      { name: 'Runny/Stuffy Nose', periods: ['for < 1 week', 'for > 1 week', 'with clear discharge', 'with colored discharge'] },
      { name: 'Ear Pain', periods: ['in the left ear', 'in the right ear', 'in both ears', 'which is sharp'] },
    ],
  },
  {
    category: 'Respiratory',
    symptoms: [
      { name: 'Cough', periods: ['which is dry', 'with phlegm', 'for 3-7 days', 'for > 2 weeks'] },
      { name: 'Shortness of Breath', periods: ['on exertion', 'at rest', 'which is intermittent'] },
      { name: 'Chest Pain', periods: ['which is sharp', 'which is dull', 'with breathing'] },
      { name: 'Wheezing', periods: ['during exhale', 'during inhale', 'which is constant'] },
    ],
  },
  {
    category: 'Gastrointestinal',
    symptoms: [
      { name: 'Nausea', periods: ['which is intermittent', 'which is persistent', 'occurring after meals'] },
      { name: 'Vomiting', periods: ['once', 'several times today', 'for > 24 hours'] },
      { name: 'Diarrhea', periods: ['for < 24 hours', 'for 1-3 days', 'for > 3 days'] },
      { name: 'Abdominal Pain', periods: ['which is cramping', 'which is dull and persistent', 'in the upper abdomen', 'in the lower abdomen'] },
      { name: 'Constipation', periods: ['for the last few days', 'for over a week'] },
      { name: 'Bloating', periods: ['after eating', 'which is constant'] },
      { name: 'Loss of Appetite', periods: ['for a few days', 'for over a week'] },
    ],
  },
  {
    category: 'Dermatology (Skin & Hair)',
    symptoms: [
        { name: 'Rash', periods: ['on the face', 'on the arms/legs', 'on the torso', 'that is itchy', 'that is not itchy'] },
        { name: 'Hair Loss', periods: ['in patches', 'with gradual thinning', 'all over the scalp'] },
        { name: 'Itching (Pruritus)', periods: ['which is localized', 'which is generalized (all over)', 'without a visible rash'] },
        { name: 'Acne', periods: ['which is cystic', 'which is comedonal (blackheads/whiteheads)', 'on the face', 'on the back/chest'] },
        { name: 'Hives (Urticaria)', periods: ['that appear and disappear', 'that are persistent'] },
        { name: 'Dry Skin (Xerosis)', periods: ['on the hands and feet', 'which is generalized'] },
        { name: 'Nail Changes', periods: ['with pitting', 'with discoloration', 'with thickening'] },
    ]
  }
];


export default function SuggestiveDiagnosisPage() {
  const [symptoms, setSymptoms] = React.useState("");
  const [medicalHistory, setMedicalHistory] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [aiResult, setAiResult] = React.useState<ComprehensiveAISuggestionsOutput | null>(null);
  const { toast } = useToast();

  const addSymptom = (symptom: string, period: string) => {
    const newSymptomText = `${symptom} ${period}.`;
    setSymptoms(prev => prev.trim() ? `${prev.trim()} ${newSymptomText}` : newSymptomText);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!symptoms.trim()) {
      toast({
        title: "Validation Error",
        description: "Symptoms field cannot be empty.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setAiResult(null);

    try {
      const input: SuggestDiagnosisInput = { 
        symptoms, 
        medicalHistory: medicalHistory.trim() || "Not provided." 
      };
      const result = await suggestDiagnosisAndTreatment(input);
      setAiResult(result);
    } catch (error) {
      console.error("Error fetching AI suggestions:", error);
      toast({
        title: "AI Error",
        description: "Failed to get AI suggestions. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto py-8">
      <PageHeader
        title="AI Clinical Assistant"
        description="Enter patient symptoms and medical history for AI-powered diagnostic and treatment suggestions."
        icon={BrainCircuit}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Patient Information</CardTitle>
            <CardDescription>Provide details for AI analysis.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="symptoms" className="text-base font-medium">Symptoms</Label>
                <Textarea
                  id="symptoms"
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="Describe the patient's symptoms in detail (e.g., high fever, persistent cough, headache for 3 days)..."
                  rows={6}
                  className="mt-2"
                  required
                />
                <div className="mt-4">
                  <Label className="text-sm font-medium text-muted-foreground">Or add common symptoms quickly:</Label>
                   <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="w-full mt-2">Add Common Symptom...</Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-64">
                      <DropdownMenuLabel>Symptom Categories</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {categorizedSymptoms.map(category => (
                        <DropdownMenuSub key={category.category}>
                          <DropdownMenuSubTrigger>
                            <span>{category.category}</span>
                          </DropdownMenuSubTrigger>
                          <DropdownMenuSubContent>
                             {category.symptoms.map(symptom => (
                               <DropdownMenuSub key={symptom.name}>
                                 <DropdownMenuSubTrigger>{symptom.name}</DropdownMenuSubTrigger>
                                 <DropdownMenuSubContent>
                                   {symptom.periods.map(period => (
                                     <DropdownMenuItem key={period} onSelect={() => addSymptom(symptom.name, period)}>
                                       {period}
                                     </DropdownMenuItem>
                                   ))}
                                 </DropdownMenuSubContent>
                               </DropdownMenuSub>
                             ))}
                          </DropdownMenuSubContent>
                        </DropdownMenuSub>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <div>
                <Label htmlFor="medicalHistory" className="text-base font-medium">Medical History (Optional)</Label>
                <Textarea
                  id="medicalHistory"
                  value={medicalHistory}
                  onChange={(e) => setMedicalHistory(e.target.value)}
                  placeholder="Enter relevant medical history (e.g., past illnesses, surgeries, allergies, current medications)..."
                  rows={8}
                  className="mt-2"
                />
              </div>
              <Button type="submit" disabled={isLoading} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  "Get AI Suggestions"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 min-h-[400px]">
          <CardHeader>
            <CardTitle>AI Diagnostic & Treatment Insights</CardTitle>
            <CardDescription>Suggestions based on the provided information will appear here.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="flex flex-col items-center justify-center h-full py-10">
                <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                <p className="text-muted-foreground">AI is processing information...</p>
              </div>
            )}
            {!isLoading && !aiResult && (
              <div className="flex flex-col items-center justify-center h-full py-10 text-center">
                 <MessageCircleQuestion className="h-16 w-16 text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">Enter patient details and submit to see AI suggestions.</p>
              </div>
            )}
            {aiResult && (
              <ScrollArea className="h-[calc(100vh-18rem)] pr-2"> {/* Adjusted height */}
                <div className="space-y-6">
                  {aiResult.overallDisclaimer && (
                    <Alert variant="destructive" className="bg-destructive/10 border-destructive/30 text-destructive-foreground">
                      <AlertTriangle className="h-5 w-5" />
                      <AlertTitle className="font-bold">Important Overall Disclaimer</AlertTitle>
                      <AlertDescription>{aiResult.overallDisclaimer}</AlertDescription>
                    </Alert>
                  )}

                  {aiResult.aiSuggestions && aiResult.aiSuggestions.length > 0 ? (
                    <Accordion type="multiple" className="w-full">
                      {aiResult.aiSuggestions.map((suggestion, index) => (
                        <AccordionItem value={`item-${index}`} key={index}>
                          <AccordionTrigger className="text-lg hover:no-underline">
                            <div className="flex items-center gap-2">
                                <Stethoscope className="h-5 w-5 text-primary" />
                                <span>Possible Diagnosis: {suggestion.diagnosis}</span>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="space-y-4 pt-2">
                            <div>
                              <h4 className="font-semibold text-md mb-1 text-foreground">Reasoning for Diagnosis:</h4>
                              <p className="text-sm text-foreground/80 bg-muted/30 p-3 rounded-md whitespace-pre-wrap">{suggestion.reasoningForDiagnosis}</p>
                            </div>

                            {suggestion.treatmentOptions && suggestion.treatmentOptions.length > 0 && (
                              <div>
                                <h4 className="font-semibold text-md mb-1 flex items-center"><Lightbulb className="mr-2 h-5 w-5 text-primary" />Treatment Options:</h4>
                                <ul className="space-y-2">
                                  {suggestion.treatmentOptions.map((opt, idx) => (
                                    <li key={idx} className="bg-muted/30 p-3 rounded-md">
                                      <p className="font-medium text-foreground/90">{opt.name}</p>
                                      <p className="text-sm text-foreground/80 mt-1">{opt.description}</p>
                                      {opt.rationale && <p className="text-xs text-muted-foreground mt-1 italic">Rationale: {opt.rationale}</p>}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {suggestion.medicationSuggestions && suggestion.medicationSuggestions.length > 0 && (
                              <div>
                                <h4 className="font-semibold text-md mb-1 flex items-center"><PillBottle className="mr-2 h-5 w-5 text-primary" />Medication Suggestions:</h4>
                                <ul className="space-y-2">
                                  {suggestion.medicationSuggestions.map((med, idx) => (
                                    <li key={idx} className="bg-muted/30 p-3 rounded-md">
                                      <p className="font-medium text-foreground/90">{med.name}</p>
                                      {med.dosage && <p className="text-sm text-foreground/80">Dosage: {med.dosage}</p>}
                                      {med.frequency && <p className="text-sm text-foreground/80">Frequency: {med.frequency}</p>}
                                      {med.route && <p className="text-sm text-foreground/80">Route: {med.route}</p>}
                                      {med.notes && <p className="text-xs text-muted-foreground mt-1 italic">Notes: {med.notes}</p>}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            
                            {suggestion.importantConsiderations && suggestion.importantConsiderations.length > 0 && (
                               <div>
                                <h4 className="font-semibold text-md mb-1 flex items-center"><AlertTriangle className="mr-2 h-5 w-5 text-amber-600" />Important Considerations:</h4>
                                <ul className="list-disc list-inside space-y-1 pl-2 bg-muted/30 p-3 rounded-md">
                                    {suggestion.importantConsiderations.map((con, idx) => (
                                        <li key={idx} className="text-sm text-foreground/80">{con}</li>
                                    ))}
                                </ul>
                               </div>
                            )}
                             {!suggestion.treatmentOptions?.length && !suggestion.medicationSuggestions?.length && (
                                <p className="text-muted-foreground text-center py-3">No specific treatment or medication suggestions were generated for this diagnosis by the AI.</p>
                             )}
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  ) : (
                    <div className="text-center py-10">
                      <p className="text-muted-foreground">No specific diagnostic suggestions could be made based on the provided information.</p>
                      <p className="text-muted-foreground text-sm">Please ensure symptoms are detailed and accurate.</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
