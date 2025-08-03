
'use server';
/**
 * @fileOverview An AI flow for generating a personalized diet chart for a patient.
 *
 * - suggestDietChart - A function that suggests a diet plan.
 * - SuggestDietChartInput - The input type for the suggestDietChart function.
 * - SuggestDietChartOutput - The return type for the suggestDietChart function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestDietChartInputSchema = z.object({
  patientInfo: z.object({
    dateOfBirth: z.string().describe("The patient's date of birth in ISO format."),
    gender: z.string().describe("The patient's gender (e.g., Male, Female, Other)."),
    preExistingConditions: z.array(z.string()).describe("A list of the patient's pre-existing medical conditions (e.g., 'Diabetes', 'Hypertension')."),
    dietaryPreference: z.enum(["Vegetarian", "Non-Vegetarian"]).optional().describe("The patient's dietary preference, e.g., Vegetarian."),
  }),
  visitNotes: z.string().describe("The doctor's notes from the current visit, detailing symptoms and diagnosis."),
  prescriptions: z.array(z.object({
      drugName: z.string(),
      dosage: z.string(),
    })).describe("A list of medications prescribed to the patient."),
});
export type SuggestDietChartInput = z.infer<typeof SuggestDietChartInputSchema>;

const MealPlanSchema = z.array(z.string().describe("A food item or meal suggestion."));

const SuggestDietChartOutputSchema = z.object({
  breakfast: MealPlanSchema.describe("Suggestions for breakfast."),
  lunch: MealPlanSchema.describe("Suggestions for lunch."),
  dinner: MealPlanSchema.describe("Suggestions for dinner."),
  snacks: MealPlanSchema.describe("Suggestions for snacks between meals."),
  generalRecommendations: z.array(z.string()).describe("General dietary advice, restrictions, or important considerations."),
  disclaimer: z.string().describe("A clear disclaimer stating this is a suggestion and not a replacement for professional nutritionist advice."),
});
export type SuggestDietChartOutput = z.infer<typeof SuggestDietChartOutputSchema>;

export async function suggestDietChart(input: SuggestDietChartInput): Promise<SuggestDietChartOutput> {
  return suggestDietChartFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestDietChartPrompt',
  input: {schema: SuggestDietChartInputSchema},
  output: {schema: SuggestDietChartOutputSchema},
  prompt: `You are an expert hospital dietician. Your task is to create a personalized, one-day sample diet chart for a patient based on their details, current health issues, and medications. The diet should be suitable for an Indian context unless otherwise specified.

Analyze the following patient data:
- Patient Information:
  - Date of Birth: {{{patientInfo.dateOfBirth}}}
  - Gender: {{{patientInfo.gender}}}
  - Pre-existing Conditions: {{#if patientInfo.preExistingConditions}}{{#each patientInfo.preExistingConditions}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}{{else}}None specified{{/if}}
  - Dietary Preference: {{#if patientInfo.dietaryPreference}}{{{patientInfo.dietaryPreference}}}{{else}}Not specified{{/if}}

- Current Visit Notes (Symptoms & Diagnosis):
  {{{visitNotes}}}

- Current Prescriptions:
  {{#if prescriptions}}{{#each prescriptions}}- {{{drugName}}} ({{{dosage}}}){{/each}}{{else}}None specified{{/if}}

Based on this data, generate a diet plan. Consider the following:
- The patient's age and gender.
- Dietary needs related to their pre-existing conditions (e.g., low-sugar for diabetes, low-salt for hypertension).
- Dietary adjustments for current symptoms (e.g., bland diet for stomach issues, liquids for fever).
- Potential food-drug interactions based on the prescribed medications.
- Provide healthy, balanced, and practical meal suggestions.
- {{#if patientInfo.dietaryPreference}}Adhere strictly to the {{{patientInfo.dietaryPreference}}} preference.{{/if}}

Structure your output in the specified JSON format with suggestions for breakfast, lunch, dinner, snacks, and general recommendations. Also include a clear disclaimer.
  `,
});

const suggestDietChartFlow = ai.defineFlow(
  {
    name: 'suggestDietChartFlow',
    inputSchema: SuggestDietChartInputSchema,
    outputSchema: SuggestDietChartOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    const finalOutput = output!;

    // Ensure a disclaimer is always present
    if (!finalOutput.disclaimer || finalOutput.disclaimer.trim() === "") {
        finalOutput.disclaimer = "This diet chart is an AI-generated suggestion based on the provided data. It is not a substitute for professional medical or nutritional advice. Consult a qualified dietitian for a comprehensive and personalized plan.";
    }
    return finalOutput;
  }
);
