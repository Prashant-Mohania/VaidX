
'use server';
/**
 * @fileOverview An AI flow for drafting appointment reminder messages (Email and SMS).
 *
 * - draftReminder - A function that generates reminder message content.
 * - DraftReminderInput - The input type for the draftReminder function.
 * - DraftReminderOutput - The return type for the draftReminder function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DraftReminderInputSchema = z.object({
  patientName: z.string().describe('The full name of the patient.'),
  appointmentDateTime: z.string().describe('The date and time of the appointment (e.g., "July 26, 2024 at 3:00 PM").'),
  reasonForVisit: z.string().optional().describe('The reason for the medical visit or follow-up.'),
  clinicName: z.string().describe('The name of the hospital or clinic.'),
});
export type DraftReminderInput = z.infer<typeof DraftReminderInputSchema>;

const DraftReminderOutputSchema = z.object({
  emailSubject: z.string().describe('A concise and clear subject line for the reminder email.'),
  emailBody: z.string().describe('The full body content for the reminder email. Should be professional, friendly, and include all necessary details like patient name, appointment date/time, clinic name, and reason for visit if provided. Include a polite closing.'),
  smsMessage: z.string().describe('A concise SMS message (typically under 160 characters) for the reminder. Should include patient name (or initial), appointment date/time, and clinic name. Be brief and direct.'),
});
export type DraftReminderOutput = z.infer<typeof DraftReminderOutputSchema>;

export async function draftReminder(input: DraftReminderInput): Promise<DraftReminderOutput> {
  return draftReminderFlow(input);
}

const prompt = ai.definePrompt({
  name: 'draftReminderPrompt',
  input: {schema: DraftReminderInputSchema},
  output: {schema: DraftReminderOutputSchema},
  prompt: `You are an assistant for a medical clinic called {{{clinicName}}}. Your task is to draft friendly and professional appointment reminder messages for a patient.

Patient Name: {{{patientName}}}
Appointment Date and Time: {{{appointmentDateTime}}}
{{#if reasonForVisit}}
Reason for Visit: {{{reasonForVisit}}}
{{/if}}
Clinic Name: {{{clinicName}}}

Generate an email reminder and an SMS reminder.

For the Email:
- Use a clear subject line.
- Address the patient by name.
- Confirm the appointment date, time, and clinic name.
- If a reason for visit is provided, mention it briefly.
- Include a polite closing and mention the clinic name again.
- Ensure the tone is warm and helpful.

For the SMS:
- Keep it very concise (ideally under 160 characters).
- Include the patient's first name, appointment date & time, and clinic name.
- Example: "Hi [Patient First Name], reminder for your appt at {{{clinicName}}} on [Date] at [Time]. See you soon!"

Provide the output in the specified JSON format.
  `,
});

const draftReminderFlow = ai.defineFlow(
  {
    name: 'draftReminderFlow',
    inputSchema: DraftReminderInputSchema,
    outputSchema: DraftReminderOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
