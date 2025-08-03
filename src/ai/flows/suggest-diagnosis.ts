
'use server';

/**
 * @fileOverview AI-driven tool that analyzes a patient's symptoms and medical history
 * to suggest possible diagnoses along with corresponding treatment options, medications,
 * and important considerations.
 *
 * - suggestDiagnosisAndTreatment - A function that handles the comprehensive suggestion process.
 * - SuggestDiagnosisInput - The input type for the function.
 * - ComprehensiveAISuggestionsOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestDiagnosisInputSchema = z.object({
  symptoms: z
    .string()
    .describe('The symptoms presented by the patient, described in detail.'),
  medicalHistory: z
    .string()
    .describe('The medical history of the patient, including past illnesses, surgeries, medications, and allergies.'),
});
export type SuggestDiagnosisInput = z.infer<typeof SuggestDiagnosisInputSchema>;

const TreatmentOptionSchema = z.object({
  name: z.string().describe('Name of the treatment or intervention (e.g., "Lifestyle Modification", "Metformin Therapy").'),
  description: z.string().describe('Brief description of the treatment approach.'),
  rationale: z.string().optional().describe('Rationale for suggesting this treatment, especially considering any patient context derived from medical history.'),
});

const MedicationSuggestionSchema = z.object({
  name: z.string().describe('Name of the medication (generic name preferred, brand name in parentheses if common).'),
  dosage: z.string().optional().describe('Typical or suggested dosage range (e.g., "500mg once daily", "10-20mg as needed").'),
  frequency: z.string().optional().describe('Typical or suggested frequency (e.g., "daily", "twice a day", "every 4-6 hours").'),
  route: z.string().optional().describe('Route of administration (e.g., "Oral", "Intravenous", "Topical").'),
  notes: z.string().optional().describe('Important notes, common side effects, or considerations for this medication, especially in light of medical history (e.g. allergies).'),
});

const SingleAISuggestionSchema = z.object({
  diagnosis: z.string().describe('A potential diagnosis suggested by the AI.'),
  reasoningForDiagnosis: z.string().describe('The AI reasoning behind suggesting this particular diagnosis, explaining how the symptoms and medical history led to it.'),
  treatmentOptions: z.array(TreatmentOptionSchema).describe('A list of suggested non-pharmacological and pharmacological treatment strategies for this diagnosis.'),
  medicationSuggestions: z.array(MedicationSuggestionSchema).describe('A list of suggested medications for this diagnosis, including potential dosages and frequencies.'),
  importantConsiderations: z.array(z.string()).optional().describe('General important considerations, monitoring advice, or next steps related to managing this diagnosis.'),
});

const ComprehensiveAISuggestionsOutputSchema = z.object({
  aiSuggestions: z.array(SingleAISuggestionSchema).describe('A list of AI-generated suggestions, each containing a diagnosis and associated treatment information.'),
  overallDisclaimer: z.string().describe('A disclaimer stating that these are AI-generated suggestions for informational purposes and not a substitute for professional medical judgment, current clinical guidelines, or individualized patient assessment. Final decisions must be made by a qualified healthcare professional.'),
});
export type ComprehensiveAISuggestionsOutput = z.infer<typeof ComprehensiveAISuggestionsOutputSchema>;


export async function suggestDiagnosisAndTreatment(input: SuggestDiagnosisInput): Promise<ComprehensiveAISuggestionsOutput> {
  return suggestDiagnosisAndTreatmentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestDiagnosisAndTreatmentPrompt',
  input: {schema: SuggestDiagnosisInputSchema},
  output: {schema: ComprehensiveAISuggestionsOutputSchema},
  prompt: `You are an AI clinical decision support assistant. Your role is to analyze a patient's symptoms and medical history to suggest possible diagnoses. For EACH possible diagnosis you identify, you must ALSO provide potential treatment options, medication suggestions, and important considerations. Your suggestions should be evidence-informed where possible and reflect common medical practices, but they are NOT prescriptive medical advice.

Patient Symptoms:
{{{symptoms}}}

Patient Medical History (consider allergies, existing conditions, current medications mentioned here when suggesting treatments/medications):
{{{medicalHistory}}}

For your response, structure it as follows:
1.  **aiSuggestions**: An array where each element focuses on ONE possible diagnosis.
    For EACH element in this array (i.e., for each diagnosis):
    a.  **diagnosis**: The name of the possible diagnosis.
    b.  **reasoningForDiagnosis**: Your detailed reasoning for why this diagnosis is possible based on the symptoms and medical history.
    c.  **treatmentOptions**: A list of general treatment strategies (lifestyle, therapies, etc.). For each, include 'name', 'description', and 'rationale' (especially if medical history influences it).
    d.  **medicationSuggestions**: A list of commonly used medications. For each, include 'name' (generic preferred), 'dosage', 'frequency', 'route', and 'notes' (e.g., side effects, contraindications based on history).
    e.  **importantConsiderations**: General points for a clinician (monitoring, follow-up, red flags).
2.  **overallDisclaimer**: A single, clear disclaimer stating that these are AI-generated suggestions for informational purposes and are not a substitute for professional medical judgment, current clinical guidelines, or an individualized patient assessment. Final treatment decisions must be made by a qualified healthcare professional.

Ensure the output is in the specified JSON format. If no specific diagnoses can be confidently suggested, the 'aiSuggestions' array can be empty, but still provide the 'overallDisclaimer'.
  `,
});

const suggestDiagnosisAndTreatmentFlow = ai.defineFlow(
  {
    name: 'suggestDiagnosisAndTreatmentFlow',
    inputSchema: SuggestDiagnosisInputSchema,
    outputSchema: ComprehensiveAISuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    const finalOutput = output!;

    // Ensure a disclaimer is always present
    if (!finalOutput.overallDisclaimer || finalOutput.overallDisclaimer.trim() === "") {
        finalOutput.overallDisclaimer = "These are AI-generated suggestions for informational purposes and are not a substitute for professional medical judgment, current clinical guidelines, or individualized patient assessment. Final treatment decisions must be made by a qualified healthcare professional.";
    }
    return finalOutput;
  }
);
