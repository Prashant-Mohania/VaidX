
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { useToast } from "@/hooks/use-toast";
import { Wrench, Loader2, ShieldCheck, Info, SearchCheck, AlertCircle, CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { FACILITY_DETAILS_STORAGE_KEY, LOCAL_STORAGE_KEY_INVOICES } from "@/lib/types";

interface DiagnosticResult {
  checkName: string;
  status: "OK" | "Warning" | "Error" | "Info";
  message: string;
}

export default function RepairPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);
  const [scanResults, setScanResults] = React.useState<DiagnosticResult[]>([]);
  const [scanPerformed, setScanPerformed] = React.useState(false);

  const performDiagnosticScan = async () => {
    setIsLoading(true);
    setScanPerformed(true);
    setScanResults([]);
    const results: DiagnosticResult[] = [];

    // Simulate delay for each check
    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    // 1. Check Local Storage for Facility Details
    await delay(500);
    try {
      const facilityDetails = localStorage.getItem(FACILITY_DETAILS_STORAGE_KEY);
      if (facilityDetails) {
        JSON.parse(facilityDetails); // Try parsing
        results.push({ checkName: "Facility Details (localStorage)", status: "OK", message: "Data found and appears valid." });
      } else {
        results.push({ checkName: "Facility Details (localStorage)", status: "Warning", message: "No facility details found in local storage. Please set them in Settings." });
      }
    } catch (e) {
      results.push({ checkName: "Facility Details (localStorage)", status: "Error", message: "Data is corrupted and unparsable." });
    }
    setScanResults([...results]);

    // 2. Check Local Storage for Invoices
    await delay(500);
    try {
      const invoicesData = localStorage.getItem(LOCAL_STORAGE_KEY_INVOICES);
      if (invoicesData) {
        const parsedInvoices = JSON.parse(invoicesData);
        results.push({ checkName: "Invoices Data (localStorage)", status: "OK", message: `${Array.isArray(parsedInvoices) ? parsedInvoices.length : 0} invoices found. Data appears valid.` });
      } else {
        results.push({ checkName: "Invoices Data (localStorage)", status: "Info", message: "No invoice data found in local storage. This is normal if no invoices have been created yet." });
      }
    } catch (e) {
      results.push({ checkName: "Invoices Data (localStorage)", status: "Error", message: "Invoice data is corrupted and unparsable." });
    }
    setScanResults([...results]);
    
    // 3. Simulated AI Service Connectivity Check
    await delay(700);
    results.push({ checkName: "AI Service Connectivity (Simulated)", status: "OK", message: "Simulated connection to AI services successful." });
    setScanResults([...results]);

    // 4. Simulated UI Integrity Check
    await delay(500);
    results.push({ checkName: "UI Integrity Check (Simulated)", status: "OK", message: "Basic UI components render check passed (simulated)." });
    setScanResults([...results]);
    
    // 5. Check for global 'isAuthenticated' flag
    await delay(300);
    if (typeof window !== 'undefined' && localStorage.getItem('isAuthenticated') === 'true') {
        results.push({ checkName: "User Authentication State", status: "OK", message: "User is marked as authenticated in local storage." });
    } else {
        results.push({ checkName: "User Authentication State", status: "Warning", message: "User is not marked as authenticated. If you are logged out, this is normal." });
    }
    setScanResults([...results]);


    setIsLoading(false);
    toast({
      title: "Diagnostic Scan Complete",
      description: "Review the results below.",
      duration: 5000,
    });
  };
  
  const getStatusIcon = (status: DiagnosticResult['status']) => {
    switch(status) {
      case "OK": return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case "Warning": return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      case "Error": return <AlertCircle className="h-5 w-5 text-red-500" />;
      case "Info": return <Info className="h-5 w-5 text-blue-500" />;
      default: return <Info className="h-5 w-5" />;
    }
  };


  return (
    <div className="container mx-auto py-8">
      <PageHeader
        title="System Diagnostics Scan"
        description="Run a series of checks and basic local storage verifications."
        icon={SearchCheck}
      />
      <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <ShieldCheck className="mr-2 h-6 w-6 text-primary" />
              Application Health Scan
            </CardTitle>
            <CardDescription>
              This tool performs basic checks on client-side data and simulates other diagnostic routines.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-center">
              <Button
                onClick={performDiagnosticScan}
                disabled={isLoading}
                size="lg"
                className="w-full max-w-xs bg-accent hover:bg-accent/90 text-accent-foreground"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Scanning System...
                  </>
                ) : (
                  <>
                    <Wrench className="mr-2 h-5 w-5" />
                    Start Diagnostic Scan
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {scanPerformed && !isLoading && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Scan Results</CardTitle>
            </CardHeader>
            <CardContent>
              {scanResults.length === 0 && !isLoading ? (
                <p className="text-muted-foreground">Scan initiated, results will appear here.</p>
              ) : (
                <ul className="space-y-3">
                  {scanResults.map((result, index) => (
                    <li key={index} className="flex items-start p-3 border rounded-md bg-muted/30">
                      <div className="mr-3 flex-shrink-0 pt-0.5">{getStatusIcon(result.status)}</div>
                      <div>
                        <p className="font-semibold">{result.checkName}: <span className="font-normal">{result.status}</span></p>
                        <p className="text-sm text-muted-foreground">{result.message}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
