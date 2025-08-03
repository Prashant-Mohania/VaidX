
import { config } from 'dotenv';
config();

import '@/ai/flows/hospital-data-analytics.ts';
import '@/ai/flows/suggest-diagnosis.ts';
import '@/ai/flows/draft-reminder-flow.ts';
import '@/ai/flows/suggest-common-conditions-flow.ts';
import '@/ai/flows/suggest-drugs-flow.ts';
import '@/ai/flows/suggest-diet-chart-flow.ts';
import '@/ai/flows/generate-visit-notes-flow.ts';
// suggest-treatment-flow.ts is removed as its functionality is merged into suggest-diagnosis.ts
    
