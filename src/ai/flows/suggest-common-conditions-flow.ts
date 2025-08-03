
'use server';
/**
 * @fileOverview An AI flow for suggesting common pre-existing medical conditions.
 *
 * - suggestCommonConditions - A function that returns a list of common conditions.
 * - CommonConditionsOutput - The return type for the suggestCommonConditions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// No specific input is needed for this general request, but defining for consistency.
const SuggestCommonConditionsInputSchema = z.object({
  context: z.string().optional().describe("Optional context, e.g., for a general population or specific demographic if tailoring is needed in the future."),
});
export type SuggestCommonConditionsInput = z.infer<typeof SuggestCommonConditionsInputSchema>;


const CommonConditionsOutputSchema = z.object({
  conditions: z.array(z.string().describe("A common pre-existing medical condition.")).describe("A list of common pre-existing medical conditions."),
});
export type CommonConditionsOutput = z.infer<typeof CommonConditionsOutputSchema>;

export async function suggestCommonConditions(input?: SuggestCommonConditionsInput): Promise<CommonConditionsOutput> {
  return suggestCommonConditionsFlow(input || {});
}

const prompt = ai.definePrompt({
  name: 'suggestCommonConditionsPrompt',
  input: {schema: SuggestCommonConditionsInputSchema},
  output: {schema: CommonConditionsOutputSchema},
  prompt: `
    You are an AI assistant. Your task is to list common pre-existing medical conditions for a patient registration form.
    Provide a comprehensive and diverse list of at least 30 common conditions.
    Examples: Hypertension, Diabetes Mellitus (Type 1 & 2), Asthma, Arthritis (Osteoarthritis, Rheumatoid), Chronic Kidney Disease (CKD), Depression, Anxiety Disorder, COPD, Coronary Artery Disease, Hyperlipidemia, Hypothyroidism, Osteoporosis, Migraine, Obstructive Sleep Apnea, Gastroesophageal Reflux Disease (GERD), Irritable Bowel Syndrome (IBS), Chronic Liver Disease, Cancer (History of), Stroke (History of), Dementia, Atrial Fibrillation, Heart Failure.
    Focus on conditions that are typically chronic or long-term.
    {{#if context}}
    Consider the following context if provided, but prioritize general common conditions: {{{context}}}
    {{/if}}
    Return the list in the specified JSON format under the "conditions" key.
  `,
});

const suggestCommonConditionsFlow = ai.defineFlow(
  {
    name: 'suggestCommonConditionsFlow',
    inputSchema: SuggestCommonConditionsInputSchema,
    outputSchema: CommonConditionsOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output! ;
  }
);
