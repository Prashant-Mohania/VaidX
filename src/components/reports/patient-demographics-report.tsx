
"use client";

import * as React from "react";
import { Printer, Download } from "lucide-react";
import { useSharedPatients } from "@/hooks/use-shared-data";
import type { Patient } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { calculateAge } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface DemographicsData {
    genderData: { name: string; value: number }[];
    ageGroupData: { name: string; value: number }[];
    conditionsData: { name: string; value: number }[];
    totalPatients: number;
}

const processPatientData = (patients: Patient[]): DemographicsData => {
  const totalPatients = patients.length;
  const genderCounts: Record<string, number> = { "Male": 0, "Female": 0, "Other": 0 };
  const ageGroups: Record<string, number> = { "0-17": 0, "18-35": 0, "36-55": 0, "56-75": 0, "76+": 0 };
  const conditionCounts: Record<string, number> = {};

  patients.forEach(patient => {
    genderCounts[patient.gender]++;
    const age = calculateAge(new Date(patient.dateOfBirth));
    if (age <= 17) ageGroups["0-17"]++;
    else if (age <= 35) ageGroups["18-35"]++;
    else if (age <= 55) ageGroups["36-55"]++;
    else if (age <= 75) ageGroups["56-75"]++;
    else ageGroups["76+"]++;
    
    patient.preExistingConditions?.forEach(condition => {
      conditionCounts[condition] = (conditionCounts[condition] || 0) + 1;
    });
  });

  const sortedConditions = Object.entries(conditionCounts).sort(([,a],[,b]) => b - a).slice(0, 10);

  return {
    genderData: Object.entries(genderCounts).map(([name, value]) => ({ name, value })),
    ageGroupData: Object.entries(ageGroups).map(([name, value]) => ({ name, value })),
    conditionsData: sortedConditions.map(([name, value]) => ({ name, value })),
    totalPatients,
  };
};

const escapeCsvCell = (cellData: any): string => {
    const data = String(cellData ?? ""); 
    if (data.includes(",") || data.includes('"') || data.includes("\n")) {
      return `"${data.replace(/"/g, '""')}"`;
    }
    return data;
};

export function PatientDemographicsReport() {
    const [patients] = useSharedPatients();
    const demographics = React.useMemo(() => processPatientData(patients), [patients]);
    const { toast } = useToast();

    const handlePrint = () => {
         const printContent = document.getElementById('patient-demographics-print-area')?.innerHTML;
        if (printContent) {
            const printWindow = window.open('', '_blank');
            if(printWindow) {
                printWindow.document.write(`<html><head><title>Patient Demographics Report</title>`);
                printWindow.document.write('<style>body{font-family: Arial, sans-serif; margin: 20px;} table{width: 100%; border-collapse: collapse; margin-bottom: 20px;} th, td{border: 1px solid #ddd; padding: 8px; text-align: left;} th{background-color: #f2f2f2;} h1, h2, h3{text-align: center;} .grid{display:grid; grid-template-columns: 1fr 1fr; gap: 20px;}</style>');
                printWindow.document.write('</head><body>');
                printWindow.document.write('<h1>Patient Demographics Report</h1>');
                printWindow.document.write(printContent);
                printWindow.document.write('</body></html>');
                printWindow.document.close();
                printWindow.focus();
                printWindow.print();
            }
        }
    };
    
    const handleExportToCsv = () => {
        if (demographics.totalPatients === 0) {
            toast({ title: "No Data", description: "There are no patients to export." });
            return;
        }

        let csvString = "";

        // Gender Data
        csvString += "Gender Distribution\n";
        csvString += "Gender,Count\n";
        demographics.genderData.forEach(row => {
            csvString += `${escapeCsvCell(row.name)},${escapeCsvCell(row.value)}\n`;
        });
        csvString += "\n"; // Add a blank line between sections

        // Age Group Data
        csvString += "Age Group Distribution\n";
        csvString += "Age Group,Count\n";
        demographics.ageGroupData.forEach(row => {
            csvString += `${escapeCsvCell(row.name)},${escapeCsvCell(row.value)}\n`;
        });
        csvString += "\n";

        // Conditions Data
        csvString += "Top 10 Common Conditions\n";
        csvString += "Condition,Occurrences\n";
        demographics.conditionsData.forEach(row => {
            csvString += `${escapeCsvCell(row.name)},${escapeCsvCell(row.value)}\n`;
        });

        const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `Patient_Demographics_Report.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast({ title: "Export Successful", description: "Patient demographics report has been downloaded as CSV." });
    };

    return (
        <Card>
            <CardHeader>
                 <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <CardTitle>Patient Demographics</CardTitle>
                        <CardDescription>A summary of the registered patient population.</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button onClick={handleExportToCsv} variant="outline"><Download className="mr-2 h-4 w-4"/>Export CSV</Button>
                        <Button onClick={handlePrint}><Printer className="mr-2 h-4 w-4"/>Print Report</Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div id="patient-demographics-print-area">
                    <h2 className="text-2xl font-bold text-center mb-4">Total Patients: {demographics.totalPatients}</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <h3 className="font-semibold text-lg mb-2 text-center">Gender Distribution</h3>
                            <Table>
                                <TableHeader><TableRow><TableHead>Gender</TableHead><TableHead className="text-right">Count</TableHead></TableRow></TableHeader>
                                <TableBody>
                                    {demographics.genderData.map(item => <TableRow key={item.name}><TableCell>{item.name}</TableCell><TableCell className="text-right">{item.value}</TableCell></TableRow>)}
                                </TableBody>
                            </Table>
                        </div>
                        <div>
                            <h3 className="font-semibold text-lg mb-2 text-center">Age Groups</h3>
                            <Table>
                                <TableHeader><TableRow><TableHead>Age Group</TableHead><TableHead className="text-right">Count</TableHead></TableRow></TableHeader>
                                <TableBody>
                                    {demographics.ageGroupData.map(item => <TableRow key={item.name}><TableCell>{item.name}</TableCell><TableCell className="text-right">{item.value}</TableCell></TableRow>)}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                    <div className="mt-8">
                        <h3 className="font-semibold text-lg mb-2 text-center">Top 10 Common Conditions</h3>
                        <Table>
                             <TableHeader><TableRow><TableHead>Condition</TableHead><TableHead className="text-right">Occurrences</TableHead></TableRow></TableHeader>
                             <TableBody>
                                {demographics.conditionsData.length > 0 ? (
                                    demographics.conditionsData.map(item => <TableRow key={item.name}><TableCell>{item.name}</TableCell><TableCell className="text-right">{item.value}</TableCell></TableRow>)
                                ) : (
                                    <TableRow><TableCell colSpan={2} className="text-center h-24">No pre-existing conditions recorded.</TableCell></TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
