
'use server';
/**
 * @fileOverview An AI flow for suggesting drug names, dosages, and frequencies based on a search query.
 *
 * - suggestDrugs - A function that returns a list of drug suggestions.
 * - SuggestDrugsInput - The input type for the suggestDrugs function.
 * - SuggestDrugsOutput - The return type for the suggestDrugs function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestDrugsInputSchema = z.object({
  query: z.string().describe("The partial or full name of the drug to search for."),
});
export type SuggestDrugsInput = z.infer<typeof SuggestDrugsInputSchema>;

const DrugSuggestionSchema = z.object({
    drugName: z.string().describe("The full name of the suggested drug."),
    commonDosage: z.string().describe("A common dosage for this drug (e.g., '500mg', '10mg')."),
    commonFrequency: z.string().describe("A common frequency for this drug's administration (e.g., 'Twice a day for 7 days', 'Once daily')."),
});

const SuggestDrugsOutputSchema = z.object({
  suggestions: z.array(DrugSuggestionSchema).describe("A list of drug suggestions matching the query."),
});
export type SuggestDrugsOutput = z.infer<typeof SuggestDrugsOutputSchema>;

export async function suggestDrugs(input: SuggestDrugsInput): Promise<SuggestDrugsOutput> {
  return suggestDrugsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestDrugsPrompt',
  input: {schema: SuggestDrugsInputSchema},
  output: {schema: SuggestDrugsOutputSchema},
  prompt: `
    You are a pharmacy assistant AI. Your task is to provide a list of drug suggestions based on a user's search query.
    For each drug, provide its full name, a common dosage, and a common frequency.
    Keep the list concise and relevant to the query. Provide up to 5 suggestions.

    Search Query: {{{query}}}

    Return the list in the specified JSON format under the "suggestions" key.
  `,
});

const suggestDrugsFlow = ai.defineFlow(
  {
    name: 'suggestDrugsFlow',
    inputSchema: SuggestDrugsInputSchema,
    outputSchema: SuggestDrugsOutputSchema,
  },
  async (input) => {
    // Return empty if query is too short to avoid irrelevant results
    if (input.query.length < 2) {
      return { suggestions: [] };
    }
    const {output} = await prompt(input);
    return output! ;
  }
);

    