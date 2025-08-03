
"use client";

import * as React from "react";
import { BarChart3, Loader2, Info, PieChart as PieChartIcon, Users, Activity } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { type Patient, LOCAL_STORAGE_KEY_PATIENTS } from "@/lib/types";
import { Bar, BarChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend, Cell } from "recharts";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

interface DemographicsData {
  genderData: { name: string; value: number }[];
  ageGroupData: { name: string; value: number }[];
  conditionsData: { name: string; value: number }[];
  totalPatients: number;
}

const calculateAge = (dateOfBirth: Date | string): number => {
  const birthDate = typeof dateOfBirth === 'string' ? new Date(dateOfBirth) : dateOfBirth;
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

const processPatientData = (patients: Patient[]): DemographicsData => {
  const totalPatients = patients.length;
  let maleCount = 0;
  let femaleCount = 0;
  let otherCount = 0;

  const ageGroups = { "0-17": 0, "18-35": 0, "36-55": 0, "56+": 0 };
  const conditionCounts: Record<string, number> = {};

  patients.forEach(patient => {
    if (patient.gender === "Male") maleCount++;
    else if (patient.gender === "Female") femaleCount++;
    else otherCount++;

    const age = calculateAge(patient.dateOfBirth);
    if (age <= 17) ageGroups["0-17"]++;
    else if (age <= 35) ageGroups["18-35"]++;
    else if (age <= 55) ageGroups["36-55"]++;
    else ageGroups["56+"]++;
    
    patient.preExistingConditions?.forEach(condition => {
      conditionCounts[condition] = (conditionCounts[condition] || 0) + 1;
    });
  });

  const sortedConditions = Object.entries(conditionCounts).sort(([,a],[,b]) => b - a).slice(0, 5);

  return {
    genderData: [
      { name: "Male", value: maleCount },
      { name: "Female", value: femaleCount },
      { name: "Other", value: otherCount },
    ],
    ageGroupData: Object.entries(ageGroups).map(([name, value]) => ({ name, value })),
    conditionsData: sortedConditions.map(([name, value]) => ({ name, value })),
    totalPatients,
  };
};

export default function DataAnalyticsPage() {
  const [demographics, setDemographics] = React.useState<DemographicsData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const { toast } = useToast();

  React.useEffect(() => {
    setIsLoading(true);
    let processedData: DemographicsData | null = null;
    if (typeof window !== "undefined") {
      const storedPatients = localStorage.getItem(LOCAL_STORAGE_KEY_PATIENTS);
      if (storedPatients) {
        try {
          const patients: Patient[] = JSON.parse(storedPatients).map((p: any) => ({
            ...p,
            dateOfBirth: new Date(p.dateOfBirth),
          }));

          if (patients.length > 0) {
            processedData = processPatientData(patients);
          }
        } catch (error) {
          console.error("Failed to parse patient data from localStorage", error);
          toast({
            title: "Data Error",
            description: "Could not load or parse patient data for analysis.",
            variant: "destructive",
          });
        }
      }
    }
    setDemographics(processedData);
    setIsLoading(false);
  }, [toast]);
  
  const genderChartConfig = {
      value: { label: "Patients" },
      Male: { label: "Male", color: "hsl(var(--chart-1))" },
      Female: { label: "Female", color: "hsl(var(--chart-2))" },
      Other: { label: "Other", color: "hsl(var(--chart-3))" },
  } satisfies ChartConfig;
  
  const ageChartConfig = {
      value: { label: "Patients", color: "hsl(var(--chart-1))" },
  } satisfies ChartConfig;

  const conditionsChartConfig = {
      value: { label: "Occurrences", color: "hsl(var(--chart-2))" },
  } satisfies ChartConfig;

  return (
    <div className="demographics-container">
      <PageHeader
        title="Patient Demographics"
        description="A visual summary of registered patient demographics based on local data."
        icon={BarChart3}
      />

      <Card>
        <CardHeader>
            <CardTitle>Demographic Visuals</CardTitle>
            <CardDescription>
                {isLoading
                    ? "Loading patient data..."
                    : `Summary of ${demographics?.totalPatients || 0} registered patients.`}
            </CardDescription>
        </CardHeader>
        <CardContent>
            {isLoading && (
                <div className="flex items-center justify-center h-48 space-x-2 text-muted-foreground">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Processing patient data...</span>
                </div>
            )}
            {!isLoading && !demographics && (
                <Alert>
                    <Info className="h-4 w-4" />
                    <AlertTitle>No Patient Data</AlertTitle>
                    <AlertDescription>
                        No data found. Please register patients in the "Patient Management" section to enable analysis.
                    </AlertDescription>
                </Alert>
            )}
            {demographics && (
                <div className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                        <Card className="p-4 chart-container">
                            <h3 className="font-semibold text-center mb-2 flex items-center justify-center gap-2"><PieChartIcon className="h-5 w-5 text-primary"/>Gender Distribution</h3>
                             <div className="mx-auto aspect-square h-[250px]">
                                <ChartContainer config={genderChartConfig}>
                                    <PieChart>
                                        <ChartTooltip content={<ChartTooltipContent nameKey="name" hideLabel />} />
                                        <Pie data={demographics.genderData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                                            {demographics.genderData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Legend />
                                    </PieChart>
                                </ChartContainer>
                             </div>
                        </Card>
                        <Card className="p-4 chart-container">
                             <h3 className="font-semibold text-center mb-2 flex items-center justify-center gap-2"><Users className="h-5 w-5 text-primary"/>Age Groups</h3>
                              <div className="w-full h-[250px]">
                                <ChartContainer config={ageChartConfig}>
                                    <BarChart data={demographics.ageGroupData} layout="vertical" margin={{ left: 10 }}>
                                        <XAxis type="number" hide />
                                        <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} />
                                        <Tooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                                        <Bar dataKey="value" layout="vertical" radius={5}>
                                        {demographics.ageGroupData.map((_, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                        </Bar>
                                    </BarChart>
                                </ChartContainer>
                              </div>
                        </Card>
                    </div>
                     <div>
                        <Card className="p-4 chart-container">
                            <h3 className="font-semibold text-center mb-2 flex items-center justify-center gap-2"><Activity className="h-5 w-5 text-primary"/>Top 5 Common Conditions</h3>
                            <div className="w-full h-[300px]">
                                <ChartContainer config={conditionsChartConfig}>
                                    <BarChart data={demographics.conditionsData} margin={{ top: 20 }}>
                                        <XAxis dataKey="name" tickLine={false} axisLine={false} />
                                        <YAxis tickLine={false} axisLine={false} />
                                        <Tooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                                        <Bar dataKey="value" radius={8}>
                                        {demographics.conditionsData.map((_, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                        </Bar>
                                    </BarChart>
                                </ChartContainer>
                            </div>
                        </Card>
                    </div>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
