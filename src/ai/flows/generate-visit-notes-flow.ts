
'use server';
/**
 * @fileOverview An AI flow for generating a draft for the "History of Present Illness" section of a medical note.
 *
 * - generateVisitNotes - A function that generates the notes based on complaints and history.
 * - GenerateVisitNotesInput - The input type for the function.
 * - GenerateVisitNotesOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChiefComplaintSchema = z.object({
  name: z.string(),
  duration: z.string(),
  durationUnit: z.enum(['Days', 'Months', 'Years']),
  severity: z.enum(['Mild', 'Moderate', 'Severe']),
});

const GenerateVisitNotesInputSchema = z.object({
  patientAge: z.number().describe("The patient's age."),
  patientGender: z.string().describe("The patient's gender."),
  chiefComplaints: z.array(ChiefComplaintSchema).describe("A list of the patient's chief complaints, including duration and severity."),
  medicalHistory: z.string().describe("The patient's relevant past medical history."),
});
export type GenerateVisitNotesInput = z.infer<typeof GenerateVisitNotesInputSchema>;

const GenerateVisitNotesOutputSchema = z.object({
  visitNotes: z.string().describe('A narrative paragraph for the "History of Present Illness" section of a medical note.'),
});
export type GenerateVisitNotesOutput = z.infer<typeof GenerateVisitNotesOutputSchema>;

export async function generateVisitNotes(input: GenerateVisitNotesInput): Promise<GenerateVisitNotesOutput> {
  return generateVisitNotesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateVisitNotesPrompt',
  input: {schema: GenerateVisitNotesInputSchema},
  output: {schema: GenerateVisitNotesOutputSchema},
  prompt: `You are a medical scribe AI assistant. Your task is to generate a concise "History of Present Illness" (HPI) narrative based on structured data.

Patient Demographics:
- Age: {{{patientAge}}}
- Gender: {{{patientGender}}}

Chief Complaints:
{{#each chiefComplaints}}
- Complaint: {{{name}}}, Severity: {{{severity}}}, Duration: {{{duration}}} {{{durationUnit}}}
{{/each}}

Past Medical History (for context): {{{medicalHistory}}}

Based on the information above, write a professional HPI narrative. The narrative should be in paragraph form and read like a standard medical note. It should elaborate on the chief complaints, converting the structured data into a flowing text.

Example: If the input is "Fever, Moderate, for 3 Days", the output could be "The patient is a [age]-year-old [gender] presenting with a chief complaint of a moderate fever which started three days ago."

Generate only the narrative for the 'visitNotes' field in the specified JSON output.
  `,
});

const generateVisitNotesFlow = ai.defineFlow(
  {
    name: 'generateVisitNotesFlow',
    inputSchema: GenerateVisitNotesInputSchema,
    outputSchema: GenerateVisitNotesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
