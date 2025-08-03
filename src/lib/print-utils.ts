

'use client'; // This file contains functions called from client components

import type { Invoice, Prescription, FollowUp, Patient, FacilityDetails, Vitals } from "./types";
import { format, formatDistanceToNow, isSameDay } from "date-fns";
import type { ComprehensiveAISuggestionsOutput } from "@/ai/flows/suggest-diagnosis";
import type { SuggestDietChartOutput } from "@/ai/flows/suggest-diet-chart-flow";
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { calculateAge } from "./utils";


const openPrintWindow = (title: string, content: string) => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
        printWindow.document.write(`<html><head><title>${title}</title><link href="https://fonts.googleapis.com/css2?family=Lato:wght@300;400;700&family=Roboto:wght@400;500;700&display=swap" rel="stylesheet"></head><body>${content}</body></html>`);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
    } else {
        alert("Your browser is blocking pop-ups. Please allow pop-ups for this site to print.");
    }
};

const formatCurrencyINR = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
};

const calculateInvoiceTotal = (items: Invoice['items']) => {
    return items.reduce((sum, item) => sum + (Number(item.quantity) * Number(item.unitPrice)), 0);
};

// --- Invoice Printing ---
export const printInvoice = (invoice: Invoice, patient: Patient, facilityDetails: FacilityDetails | null) => {
    const invoiceIdFormatted = `INV-${invoice.id?.slice(-4) ?? 'N/A'}`;
    const logoImgHtml = facilityDetails?.logoDataUrl ? `<img src="${facilityDetails.logoDataUrl}" alt="Logo" class="logo" />` : '';
    const signatureImgHtml = facilityDetails?.signatureDataUrl
        ? `<img src="${facilityDetails.signatureDataUrl}" alt="Signature" style="max-height: 50px; margin-top: 15px;" />`
        : '<div style="height: 50px; border-bottom: 1px solid #333; width: 200px; margin: 15px 0 5px 0;"></div>';

    const invoiceHtml = `
        <style>
          @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; margin: 0; color: #333; }
          .invoice-container { max-width: 800px; margin: auto; padding: 40px; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; }
          .header .facility-info { text-align: left; }
          .header .facility-name { font-size: 2.2em; font-weight: bold; color: #222; }
          .header .facility-address { font-size: 0.9em; color: #555; margin-top: 4px; line-height: 1.4; }
          .header .logo { max-height: 70px; }
          .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 20px; }
          .details-box { font-size: 0.9em; }
          .details-box h3 { font-size: 1.1em; margin-bottom: 8px; border-bottom: 1px solid #eee; padding-bottom: 4px; color: #555;}
          .details-box p { margin: 4px 0; line-height: 1.4; }
          .items-table { width: 100%; margin-top: 30px; border-collapse: collapse; font-size: 0.95em; }
          .items-table th, .items-table td { border-bottom: 1px solid #ddd; padding: 12px 8px; text-align: left; }
          .items-table th { background-color: #f9f9f9; font-weight: 600; }
          .items-table .text-right { text-align: right; }
          .items-table tr:last-child td { border-bottom: none; }
          .total-section { margin-top: 20px; text-align: right; padding-top: 10px; border-top: 2px solid #333;}
          .total-section p { font-size: 1.2em; font-weight: bold; margin: 0; }
          .footer-content { margin-top: 50px; display: flex; justify-content: space-between; align-items: flex-end; }
          .notes-section { text-align: left; width: 60%; font-size: 0.8em; color: #555; }
          .notes-section h3 { font-size: 1em; margin-bottom: 5px;}
          .signature-section { text-align: center; width: 35%; }
          .signature-section p { border-top: 1px solid #333; padding-top: 8px; margin-top: 5px; font-size: 0.9em; }
          .footer-text { text-align: center; margin-top: 40px; font-size: 0.8em; color: #888; }
          hr { border: 0; border-top: 2px solid #eee; margin: 20px 0; }
        </style>
        <div class="invoice-container">
          <div class="header">
              <div class="facility-info">
                  <div class="facility-name">${facilityDetails?.facilityName || 'Invoice'}</div>
                  <div class="facility-address">${facilityDetails?.address?.replace(/\n/g, '<br>') || ''}</div>
              </div>
              ${logoImgHtml}
          </div>
          <hr/>
          <div class="info-grid">
              <div class="details-box">
                  <h3>Billed To:</h3>
                  <p><strong>${patient.firstName} ${patient.lastName}</strong></p>
                  <p>${patient.address?.replace(/\n/g, '<br>') || 'N/A'}</p>
                  <p>Contact: ${patient.contactNumber || 'N/A'}</p>
              </div>
              <div class="details-box">
                  <h3>Invoice Details</h3>
                  <p><strong>ID:</strong> ${invoiceIdFormatted}</p>
                  <p><strong>Date:</strong> ${format(new Date(invoice.invoiceDate), "PPP")}</p>
                  <p><strong>Due:</strong> ${format(new Date(invoice.dueDate), "PPP")}</p>
                  <p><strong>Status:</strong> ${invoice.status}</p>
                  <p><strong>Contact:</strong> ${facilityDetails?.phoneNumber || 'N/A'}</p>
              </div>
          </div>

          <table class="items-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Description</th>
                <th class="text-right">Quantity</th>
                <th class="text-right">Unit Price</th>
                <th class="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              ${invoice.items.map(item => `
                <tr>
                  <td>${item.category}</td>
                  <td>${item.description}</td>
                  <td class="text-right">${item.quantity}</td>
                  <td class="text-right">${formatCurrencyINR(item.unitPrice)}</td>
                  <td class="text-right">${formatCurrencyINR(item.quantity * item.unitPrice)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="total-section">
            <p>Grand Total: ${formatCurrencyINR(calculateInvoiceTotal(invoice.items))}</p>
          </div>

          <div class="footer-content">
            <div class="notes-section">
                ${invoice.notes ? `<h3>Notes:</h3><p>${invoice.notes.replace(/\n/g, '<br>')}</p>` : ''}
            </div>
            <div class="signature-section">
                ${signatureImgHtml}
                <p>${facilityDetails?.leadDoctorName || 'Authorized Signature'}</p>
            </div>
          </div>

          <div class="footer-text">
            <p>Thank you for your business!</p>
          </div>
        </div>
    `;
    openPrintWindow(`Invoice ${invoiceIdFormatted}`, invoiceHtml);
};

// --- Prescription Printing ---
export const printPrescription = (prescription: Prescription, patient: Patient, facilityDetails: FacilityDetails | null) => {
    const rxIdFormatted = `RX-${prescription.id?.slice(-6) ?? 'N/A'}`;
    const logoImgHtml = facilityDetails?.logoDataUrl ? `<img src="${facilityDetails.logoDataUrl}" alt="Logo" class="logo" />` : '';
    const signatureImgHtml = facilityDetails?.signatureDataUrl
        ? `<img src="${facilityDetails.signatureDataUrl}" alt="Signature" style="max-height: 40px; margin-top: 10px;" />`
        : '<div style="height: 40px; border-bottom: 1px solid #333; width: 180px; margin: 10px 0 5px 0;"></div>';

    const prescriptionHtml = `
      <style>
        @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
        body { font-family: 'Times New Roman', Times, serif; margin: 0; color: #000; }
        .rx-container { max-width: 700px; margin: auto; padding: 30px; border: 1px solid #888; }
        .rx-header { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 15px; border-bottom: 2px solid #000; }
        .rx-header .facility-info { text-align: left; }
        .rx-header .facility-name { font-size: 1.8em; font-weight: bold; }
        .rx-header .facility-address { font-size: 0.9em; margin-top: 2px; line-height: 1.3; }
        .rx-header .logo { max-height: 60px; }
        .patient-info { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #ccc; font-size: 0.9em; }
        .rx-symbol { font-size: 3em; font-weight: bold; margin: 15px 0 10px 15px; }
        .meds-list, .labs-list { margin-left: 20px; margin-bottom: 20px; }
        .meds-list .med-item { margin-bottom: 12px; }
        .meds-list .med-name { font-weight: bold; font-size: 1.1em; }
        .meds-list .med-details { padding-left: 15px; font-size: 0.95em; }
        .labs-list h4, .notes-section h4 { font-size: 1.1em; margin-bottom: 5px; border-bottom: 1px dotted #888; }
        .rx-footer { display: flex; justify-content: flex-end; align-items: flex-end; margin-top: 30px; }
        .signature-section { text-align: center; }
        .signature-section p { border-top: 1px solid #000; padding-top: 5px; margin-top: 5px; font-size: 0.9em; }
      </style>
      <div class="rx-container">
        <div class="rx-header">
          <div class="facility-info">
            <div class="facility-name">${facilityDetails?.leadDoctorName || 'Doctor\'s Office'}</div>
            <div class="facility-address">${facilityDetails?.facilityName || ''}<br/>${facilityDetails?.address?.replace(/\n/g, '<br>') || ''}</div>
          </div>
          ${logoImgHtml}
        </div>
        <div class="patient-info">
            <div><strong>Patient:</strong> ${patient.firstName} ${patient.lastName}</div>
            <div><strong>Age/Sex:</strong> ${calculateAge(new Date(patient.dateOfBirth))}Y / ${patient.gender.charAt(0)}</div>
            <div><strong>Date:</strong> ${format(new Date(prescription.prescriptionDate), "dd-MMM-yyyy")}</div>
        </div>
        <div class="rx-symbol">Rx</div>
        <div class="meds-list">
          ${prescription.items.map(item => `
            <div class="med-item">
                <div class="med-name">${item.drugName}</div>
                <div class="med-details">
                    <p><strong>Dosage:</strong> ${item.dosage}</p>
                    <p><strong>Frequency:</strong> ${item.frequency}</p>
                    ${item.notes ? `<p><strong>Notes:</strong> ${item.notes}</p>` : ''}
                </div>
            </div>
          `).join('')}
        </div>
        ${prescription.labTests && prescription.labTests.length > 0 ? `
            <div class="labs-list">
                <h4>Recommended Lab Tests:</h4>
                <ul>${prescription.labTests.map(test => `<li>${test}</li>`).join('')}</ul>
            </div>
        ` : ''}
        ${prescription.notes ? `
            <div class="notes-section">
                <h4>General Notes:</h4>
                <p>${prescription.notes.replace(/\n/g, '<br>')}</p>
            </div>
        `: ''}
        <div class="rx-footer">
          <div class="signature-section">
            ${signatureImgHtml}
            <p>${prescription.prescribingDoctor}</p>
          </div>
        </div>
      </div>
    `;
    openPrintWindow(`Prescription ${rxIdFormatted}`, prescriptionHtml);
};

// --- Follow-up Printing ---
export const printFollowUp = (followUp: FollowUp, patient: Patient, facilityDetails: FacilityDetails | null) => {
    const slipId = `FU-${followUp.id?.slice(-6) ?? 'N/A'}`;
    const followUpHtml = `
      <style>
        body { font-family: Arial, sans-serif; }
        .slip-container { width: 400px; border: 1px solid #ccc; padding: 20px; margin: auto; }
        .slip-header { text-align: center; margin-bottom: 20px; }
        .slip-header h2 { margin: 0; }
        .slip-header p { margin: 2px 0; font-size: 0.9em; }
        .slip-body { font-size: 1.1em; }
        .slip-body p { margin: 10px 0; }
        .slip-footer { margin-top: 25px; font-size: 0.8em; text-align: center; border-top: 1px dashed #ccc; padding-top: 10px; }
      </style>
      <div class="slip-container">
          <div class="slip-header">
              <h2>Appointment Reminder</h2>
              <p>${facilityDetails?.facilityName || 'Our Clinic'}</p>
              <p>${facilityDetails?.phoneNumber || ''}</p>
          </div>
          <div class="slip-body">
              <p><strong>Patient:</strong> ${patient.firstName} ${patient.lastName}</p>
              <p><strong>Date & Time:</strong> ${format(new Date(followUp.appointmentDate), 'PPPP p')}</p>
              <p><strong>Reason:</strong> ${followUp.reason}</p>
          </div>
          <div class="slip-footer">
              Please arrive 10 minutes early. Thank you.
              <p>ID: ${slipId}</p>
          </div>
      </div>
    `;
    openPrintWindow(`Follow-up Slip for ${patient.firstName} ${patient.lastName}`, followUpHtml);
};


interface PrintOptions {
    includeVitals: boolean;
    includeVisitNotes: boolean;
    includeDiagnosis: boolean;
    includeDietChart: boolean;
    includePrescriptions: boolean;
    includeFollowUps: boolean;
    includeInvoices: boolean;
}

export interface VisitData {
    vitals: Vitals;
    visitNotes: string;
    diagnosisResult: ComprehensiveAISuggestionsOutput | null;
    dietResult: SuggestDietChartOutput | null;
    prescriptions: Prescription[];
    followUps: FollowUp[];
    invoices: Invoice[];
}

interface PrintVisitSummaryParams {
    patient: Patient;
    facilityDetails: FacilityDetails | null;
    printOptions: PrintOptions;
    visitData: VisitData;
    visitDate?: Date;
}

function getVisitSummaryHtml({ patient, facilityDetails, printOptions, visitData, visitDate }: PrintVisitSummaryParams): string {
    const { vitals, visitNotes, diagnosisResult, dietResult, prescriptions, followUps, invoices } = visitData;

    const brandColor = 'hsl(var(--primary))';
    const darkGray = '#333333';

    const logoImgHtml = facilityDetails?.logoDataUrl ? `<img src="${facilityDetails.logoDataUrl}" alt="Logo" class="logo" />` : '';
    const signatureImgHtml = facilityDetails?.signatureDataUrl
        ? `<img src="${facilityDetails.signatureDataUrl}" alt="Signature" style="max-height: 50px; margin-top: 15px;" />`
        : '<div style="height: 50px; border-bottom: 1px solid #333; width: 200px; margin: 15px 0 5px 0;"></div>';

    const renderVitals = () => !printOptions.includeVitals ? '' : `
        <div class="section">
            <h3 class="section-title">Vitals</h3>
            <div class="info-grid">
                <div><strong>Blood Pressure:</strong> ${vitals.bloodPressure || 'N/A'}</div>
                <div><strong>Heart Rate:</strong> ${vitals.heartRate || 'N/A'}</div>
                <div><strong>Temperature:</strong> ${vitals.temperature || 'N/A'}</div>
                <div><strong>Respiratory Rate:</strong> ${vitals.respiratoryRate || 'N/A'}</div>
                <div><strong>O2 Saturation:</strong> ${vitals.oxygenSaturation || 'N/A'}</div>
            </div>
        </div>
    `;

    const renderVisitNotes = () => !printOptions.includeVisitNotes || !visitNotes ? '' : `
        <div class="section">
            <h3 class="section-title">Visit Notes / Chief Complaint</h3>
            <p class="body-text">${visitNotes.replace(/\n/g, '<br>')}</p>
        </div>
    `;
    
    const renderAIDiagnosis = () => !printOptions.includeDiagnosis || !diagnosisResult || diagnosisResult.aiSuggestions.length === 0 ? '' : `
        <div class="section">
            <h3 class="section-title">AI-Powered Diagnostic Suggestions</h3>
            ${diagnosisResult.aiSuggestions.map(s => `
                <div class="sub-section">
                    <h4>${s.diagnosis}</h4>
                    <p class="body-text"><strong>Reasoning:</strong> ${s.reasoningForDiagnosis}</p>
                    ${s.treatmentOptions.length > 0 ? `<h5>Treatment Options</h5><ul>${s.treatmentOptions.map(t => `<li class="body-text"><strong>${t.name}:</strong> ${t.description}</li>`).join('')}</ul>` : ''}
                    ${s.medicationSuggestions.length > 0 ? `<h5>Medication Suggestions</h5><ul>${s.medicationSuggestions.map(m => `<li class="body-text"><strong>${m.name}:</strong> ${m.dosage}, ${m.frequency}</li>`).join('')}</ul>` : ''}
                </div>
            `).join('')}
             <p class="disclaimer"><strong>Disclaimer:</strong> ${diagnosisResult.overallDisclaimer}</p>
        </div>
    `;
    
    const renderAIDietChart = () => !printOptions.includeDietChart || !dietResult ? '' : `
        <div class="section">
            <h3 class="section-title">Suggested Diet Plan</h3>
            <div class="sub-section">
                <h4>General Recommendations</h4>
                <ul>${dietResult.generalRecommendations.map(r => `<li class="body-text">${r}</li>`).join('')}</ul>
                <h4>Meal Plan</h4>
                <ul>
                    <li class="body-text"><strong>Breakfast:</strong> ${dietResult.breakfast.join(', ')}</li>
                    <li class="body-text"><strong>Lunch:</strong> ${dietResult.lunch.join(', ')}</li>
                    <li class="body-text"><strong>Dinner:</strong> ${dietResult.dinner.join(', ')}</li>
                    <li class="body-text"><strong>Snacks:</strong> ${dietResult.snacks.join(', ')}</li>
                </ul>
            </div>
             <p class="disclaimer"><strong>Disclaimer:</strong> ${dietResult.disclaimer}</p>
        </div>
    `;

    const renderPrescriptions = () => !printOptions.includePrescriptions || prescriptions.length === 0 ? '' : `
        <div class="section">
            <h3 class="section-title">Prescriptions</h3>
            <table class="items-table">
                <thead><tr><th>Date</th><th>Doctor</th><th>Medication/Test</th></tr></thead>
                <tbody>
                ${prescriptions.map(p => `
                    <tr>
                        <td>${format(new Date(p.prescriptionDate), 'PPP')}</td>
                        <td>${p.prescribingDoctor}</td>
                        <td>
                            ${p.items.map(i => `<div><strong>${i.drugName}</strong> (${i.dosage}, ${i.frequency})</div>`).join('')}
                            ${p.labTests && p.labTests.length > 0 ? `<div><strong>Tests:</strong> ${p.labTests.join(', ')}</div>` : ''}
                        </td>
                    </tr>
                `).join('')}
                </tbody>
            </table>
        </div>
    `;

    const renderFollowUps = () => !printOptions.includeFollowUps || followUps.length === 0 ? '' : `
        <div class="section">
            <h3 class="section-title">Follow-ups</h3>
            <table class="items-table">
                <thead><tr><th>Date</th><th>Reason</th><th>Status</th></tr></thead>
                <tbody>${followUps.map(f => `<tr><td>${format(new Date(f.appointmentDate), 'PPP p')}</td><td>${f.reason}</td><td>${f.status}</td></tr>`).join('')}</tbody>
            </table>
        </div>
    `;
    
    const renderInvoices = () => !printOptions.includeInvoices || invoices.length === 0 ? '' : `
        <div class="section">
            <h3 class="section-title">Invoices</h3>
            <table class="items-table">
                <thead><tr><th>ID</th><th>Date</th><th>Status</th><th>Amount</th></tr></thead>
                <tbody>${invoices.map(i => `<tr><td>INV-${i.id?.slice(-4)}</td><td>${format(new Date(i.invoiceDate), 'PPP')}</td><td>${i.status}</td><td>${formatCurrencyINR(calculateInvoiceTotal(i.items))}</td></tr>`).join('')}</tbody>
            </table>
        </div>
    `;

    return `
      <style>
          @media print { 
              body { 
                  -webkit-print-color-adjust: exact; 
                  print-color-adjust: exact; 
              }
              .report-container {
                  border: none !important;
                  box-shadow: none !important;
              }
          }
          body { 
              font-family: 'Roboto', 'Lato', sans-serif; 
              margin: 0; 
              color: ${darkGray};
              background-color: #f8f9fa;
          }
          .report-container { 
              max-width: 800px; 
              margin: 1cm auto;
              padding: 1cm;
              background-color: #ffffff; 
              border: 1px solid #dee2e6;
              box-shadow: 0 0 10px rgba(0,0,0,0.1);
              border-top: 5px solid ${brandColor};
          }
          .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; }
          .header .facility-info { text-align: left; }
          .header .facility-name { font-size: 20px; font-weight: 700; color: ${brandColor}; }
          .header .facility-address { font-size: 12px; color: #555; margin-top: 4px; line-height: 1.4; }
          .header .logo { max-height: 60px; }
          .patient-info-header { display: flex; justify-content: space-between; align-items: baseline; }
          .patient-info-header .patient-name { font-size: 18px; font-weight: 600; color: ${darkGray}; }
          .patient-info { padding: 10px; border: 1px solid #eee; border-radius: 5px; margin-bottom: 20px; background-color: #f8f9fa; }
          .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 15px; }
          .section { 
              margin-bottom: 25px; 
              page-break-inside: avoid; 
              padding-left: 15px;
              border-left: 4px solid;
          }
          .section:nth-of-type(4n+1) { border-color: #4dabf7; }
          .section:nth-of-type(4n+2) { border-color: #69db7c; }
          .section:nth-of-type(4n+3) { border-color: #fcc419; }
          .section:nth-of-type(4n+4) { border-color: #ff8787; }

          .section-title { font-size: 16px; font-weight: 700; color: ${brandColor}; margin-bottom: 10px; }
          .sub-section { margin-bottom: 15px; }
          .sub-section h4 { font-size: 1.1em; margin-bottom: 5px; color: ${darkGray}; }
          .sub-section h5 { font-size: 1em; font-weight: 600; margin-top: 10px; margin-bottom: 3px; }
          .disclaimer { font-size: 10px; font-weight: 300; font-style: italic; color: #666666; margin-top: 10px; padding: 8px; background-color: #f8f9fa; border-radius: 4px;}
          ul { padding-left: 20px; margin: 5px 0; }
          p, li, div { line-height: 1.5; text-align: left; }
          .body-text { font-family: 'Lato', sans-serif; font-size: 14px; color: ${darkGray}; font-weight: 400; }
          .items-table { width: 100%; margin-top: 10px; border-collapse: collapse; font-size: 12px; }
          .items-table th, .items-table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          .items-table th { background-color: #f1f3f5; font-weight: 500; }
          .footer { margin-top: 40px; text-align: right; }
          hr { border: 0; border-top: 1px solid #dee2e6; margin: 20px 0; }
      </style>
      <div class="report-container">
          <div class="header">
              <div class="facility-info">
                  <div class="facility-name">${facilityDetails?.facilityName || 'Medical Report'}</div>
                  <div class="facility-address">${facilityDetails?.address?.replace(/\n/g, '<br>') || ''}</div>
              </div>
              ${logoImgHtml}
          </div>
          <hr />
          <div class="patient-info-header">
              <div class="patient-name">${patient.firstName} ${patient.lastName}</div>
              <div class="body-text">Visit Date: ${format(visitDate || new Date(), 'PPP')}</div>
          </div>
          <div class="patient-info">
            <div class="info-grid body-text">
                <div><strong>Patient ID:</strong> ${patient.id?.slice(-8)}</div>
                <div><strong>DoB:</strong> ${format(new Date(patient.dateOfBirth), 'PPP')} (${calculateAge(new Date(patient.dateOfBirth))} years old)</div>
                <div><strong>Gender:</strong> ${patient.gender}</div>
                <div><strong>Contact:</strong> ${patient.contactNumber}</div>
                <div><strong>Email:</strong> ${patient.email || 'N/A'}</div>
            </div>
          </div>
          ${renderVitals()}
          ${renderVisitNotes()}
          ${renderAIDiagnosis()}
          ${renderAIDietChart()}
          ${renderPrescriptions()}
          ${renderFollowUps()}
          ${renderInvoices()}
          <div class="footer">
              ${signatureImgHtml}
              <p style="border-top: 1px solid #333; padding-top: 8px; margin-top: 5px; font-size: 12px; font-weight: 300; color: #666666;">
                ${facilityDetails?.leadDoctorName || 'Authorized Signature'}
              </p>
          </div>
      </div>
    `;
}

export const printVisitSummary = (params: PrintVisitSummaryParams) => {
    const reportHtml = getVisitSummaryHtml(params);
    openPrintWindow(`Visit Summary for ${params.patient.firstName} ${params.patient.lastName}`, reportHtml);
};

export const generateVisitSummaryPdf = async (params: PrintVisitSummaryParams): Promise<File> => {
    const reportHtml = getVisitSummaryHtml(params);
    
    // Create a temporary element to render the HTML for PDF generation
    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.innerHTML = reportHtml;
    document.body.appendChild(container);
    
    const contentToCapture = container.querySelector('.report-container') as HTMLElement;
    
    const canvas = await html2canvas(contentToCapture, {
        scale: 2, // Higher scale for better quality
        useCORS: true,
        logging: false,
    });
    
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4',
    });
    
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const ratio = canvasWidth / canvasHeight;
    
    const imgWidth = pdfWidth;
    const imgHeight = imgWidth / ratio;
    
    let heightLeft = imgHeight;
    let position = 0;
    
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pdfHeight;
    
    while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight;
    }
    
    // Clean up the temporary element
    document.body.removeChild(container);
    
    const pdfBlob = pdf.output('blob');
    return new File([pdfBlob], `Visit_Summary_${params.patient.lastName}.pdf`, { type: 'application/pdf' });
};
