
'use server';

/**
 * @fileOverview An AI flow for analyzing hospital data to provide recommendations for optimization.
 *
 * - analyzeHospitalData - A function that analyzes hospital data and provides recommendations.
 * - AnalyzeHospitalDataInput - The input type for the analyzeHospitalData function.
 * - AnalyzeHospitalDataOutput - The return type for the analyzeHospitalData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeHospitalDataInputSchema = z.object({
  admissionsData: z
    .string()
    .describe('Data related to hospital admissions. This may include patient demographics summary (age, gender, pre-existing conditions), admission dates, and admission reasons.'),
  treatmentOutcomesData: z
    .string()
    .describe('Data related to treatment outcomes, potentially including treatment types, success rates, and patient recovery times. This field might also contain notes if direct data is not provided for this specific analysis.'),
  resourceAllocationData: z
    .string()
    .describe('Data related to resource allocation, potentially including staffing levels, equipment usage, and supply inventory. This field might also contain notes if direct data is not provided for this specific analysis.'),
});
export type AnalyzeHospitalDataInput = z.infer<typeof AnalyzeHospitalDataInputSchema>;

const AnalyzeHospitalDataOutputSchema = z.object({
  efficiencyRecommendations: z
    .string()
    .describe('Recommendations for optimizing hospital efficiency, such as streamlining processes or reducing waste, tailored to the provided data (e.g., patient demographics).'),
  patientCareRecommendations: z
    .string()
    .describe('Recommendations for enhancing patient care, such as improving treatment protocols or providing additional support services, based on the provided data (e.g., specific demographic needs).'),
  resourceAllocationRecommendations: z
    .string()
    .describe('Recommendations for better allocating resources, such as adjusting staffing levels or reallocating equipment, informed by the provided data (e.g., needs of prevalent patient groups).'),
});
export type AnalyzeHospitalDataOutput = z.infer<typeof AnalyzeHospitalDataOutputSchema>;

export async function analyzeHospitalData(input: AnalyzeHospitalDataInput): Promise<AnalyzeHospitalDataOutput> {
  return analyzeHospitalDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeHospitalDataPrompt',
  input: {schema: AnalyzeHospitalDataInputSchema},
  output: {schema: AnalyzeHospitalDataOutputSchema},
  prompt: `You are an AI assistant designed to analyze hospital data and provide recommendations for improvement.

The primary data for this analysis is provided in 'Admissions Data', which may contain a summary of registered patient demographics (like age groups, gender distribution, and potentially common pre-existing conditions). The 'Treatment Outcomes Data' and 'Resource Allocation Data' fields may contain contextual notes or indicate that specific detailed data in these areas was not part of this particular input.

Analyze the data, focusing on the patient demographic summary if 'Admissions Data' contains it. Provide actionable recommendations in the following areas:

1.  Efficiency Optimization: Based on the provided data (especially patient demographics if available), what operational efficiencies can be gained? (e.g., tailoring clinic hours for certain age groups, streamlining registration for prevalent conditions, optimizing patient flow based on demographic patterns).
2.  Patient Care Enhancement: What patient care services, protocols, or programs could be enhanced or introduced based on the observed data? (e.g., if many elderly patients, suggest specialized geriatric support; if a high prevalence of a specific condition, recommend targeted patient education or screening programs).
3.  Resource Allocation: How might resources (staffing, equipment, specialized clinics, community outreach) be better allocated or developed to cater to the needs of the patient population described in the data?

Use the following data for your analysis:

Admissions Data / Patient Demographics:
{{{admissionsData}}}

Context or Data on Treatment Outcomes:
{{{treatmentOutcomesData}}}

Context or Data on Resource Allocation:
{{{resourceAllocationData}}}

Provide thoughtful, specific, and actionable recommendations.
  `,
});

const analyzeHospitalDataFlow = ai.defineFlow(
  {
    name: 'analyzeHospitalDataFlow',
    inputSchema: AnalyzeHospitalDataInputSchema,
    outputSchema: AnalyzeHospitalDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

    