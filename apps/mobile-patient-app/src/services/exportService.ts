/**
 * Export Service
 * Handles PDF and CSV export functionality
 */

// import jsPDF from 'jspdf';
// import autoTable from 'jspdf-autotable';
const jsPDF: any = null;
const autoTable: any = null;
import * as FileSystem from 'expo-file-system';
const FS: any = FileSystem;
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

export interface ExportOptions {
  format: 'pdf' | 'csv';
  filename?: string;
}

export interface CaseExportData {
  id: string;
  treatmentType: string;
  status: string;
  caseReference: string;
  destinationCity?: string;
  createdAt: string;
  hospital?: {
    name: string;
  };
}

export interface AppointmentExportData {
  id: string;
  type: string;
  date: string;
  time: string;
  status: string;
  doctor?: {
    name: string;
  };
  location?: string;
}

export interface DocumentExportData {
  id: string;
  title: string;
  documentType: string;
  status: string;
  createdAt: string;
}

class ExportService {
  /**
   * Stub for PDF check
   */
  private checkPDFSupport() {
    if (!jsPDF) {
      throw new Error('PDF export is currently unavailable on this platform.');
    }
  }

  /**
   * Export cases to PDF
   */
  async exportCasesToPDF(cases: CaseExportData[], options?: ExportOptions): Promise<string> {
    this.checkPDFSupport();
    const doc = new jsPDF();
    const filename = options?.filename || `cases-export-${Date.now()}.pdf`;

    // Add title
    doc.setFontSize(18);
    doc.text('Cases Export', 14, 20);

    // Add date
    doc.setFontSize(10);
    doc.text(`Exported on: ${new Date().toLocaleDateString()}`, 14, 30);

    // Create table
    autoTable(doc, {
      startY: 40,
      head: [['Reference', 'Treatment Type', 'Status', 'Destination', 'Created Date']],
      body: cases.map((caseItem) => [
        caseItem.caseReference,
        caseItem.treatmentType,
        caseItem.status,
        caseItem.destinationCity || 'N/A',
        new Date(caseItem.createdAt).toLocaleDateString(),
      ]),
      theme: 'striped',
      headStyles: { fillColor: [13, 79, 110] }, // Theme color
    });

    // Save to file
    const pdfUri = `${FS.documentDirectory}${filename}`;
    const pdfBase64 = doc.output('datauristring').split(',')[1];
    await FS.writeAsStringAsync(pdfUri, pdfBase64, {
      encoding: FS.EncodingType.Base64,
    });

    return pdfUri;
  }

  /**
   * Export cases to CSV
   */
  async exportCasesToCSV(cases: CaseExportData[], options?: ExportOptions): Promise<string> {
    const filename = options?.filename || `cases-export-${Date.now()}.csv`;
    const headers = ['Reference', 'Treatment Type', 'Status', 'Destination', 'Created Date'];

    const csvRows = [
      headers.join(','),
      ...cases.map((caseItem) =>
        [
          `"${caseItem.caseReference}"`,
          `"${caseItem.treatmentType}"`,
          `"${caseItem.status}"`,
          `"${caseItem.destinationCity || 'N/A'}"`,
          `"${new Date(caseItem.createdAt).toLocaleDateString()}"`,
        ].join(',')
      ),
    ];

    const csvContent = csvRows.join('\n');
    const csvUri = `${FS.documentDirectory}${filename}`;
    await FS.writeAsStringAsync(csvUri, csvContent);

    return csvUri;
  }

  /**
   * Export appointments to PDF
   */
  async exportAppointmentsToPDF(
    appointments: AppointmentExportData[],
    options?: ExportOptions
  ): Promise<string> {
    this.checkPDFSupport();
    const doc = new jsPDF();
    const filename = options?.filename || `appointments-export-${Date.now()}.pdf`;

    doc.setFontSize(18);
    doc.text('Appointments Export', 14, 20);

    doc.setFontSize(10);
    doc.text(`Exported on: ${new Date().toLocaleDateString()}`, 14, 30);

    autoTable(doc, {
      startY: 40,
      head: [['Type', 'Date', 'Time', 'Doctor', 'Status', 'Location']],
      body: appointments.map((apt) => [
        apt.type,
        new Date(apt.date).toLocaleDateString(),
        apt.time,
        apt.doctor?.name || 'N/A',
        apt.status,
        apt.location || 'N/A',
      ]),
      theme: 'striped',
      headStyles: { fillColor: [13, 79, 110] },
    });

    const pdfUri = `${FS.documentDirectory}${filename}`;
    const pdfBase64 = doc.output('datauristring').split(',')[1];
    await FS.writeAsStringAsync(pdfUri, pdfBase64, {
      encoding: FS.EncodingType.Base64,
    });

    return pdfUri;
  }

  /**
   * Export appointments to CSV
   */
  async exportAppointmentsToCSV(
    appointments: AppointmentExportData[],
    options?: ExportOptions
  ): Promise<string> {
    const filename = options?.filename || `appointments-export-${Date.now()}.csv`;
    const headers = ['Type', 'Date', 'Time', 'Doctor', 'Status', 'Location'];

    const csvRows = [
      headers.join(','),
      ...appointments.map((apt) =>
        [
          `"${apt.type}"`,
          `"${new Date(apt.date).toLocaleDateString()}"`,
          `"${apt.time}"`,
          `"${apt.doctor?.name || 'N/A'}"`,
          `"${apt.status}"`,
          `"${apt.location || 'N/A'}"`,
        ].join(',')
      ),
    ];

    const csvContent = csvRows.join('\n');
    const csvUri = `${FS.documentDirectory}${filename}`;
    await FS.writeAsStringAsync(csvUri, csvContent);

    return csvUri;
  }

  /**
   * Share exported file
   */
  async shareFile(fileUri: string, filename: string): Promise<void> {
    if (Platform.OS === 'web') {
      // For web, create download link
      const link = document.createElement('a');
      link.href = fileUri;
      link.download = filename;
      link.click();
    } else {
      // For mobile, use sharing
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(fileUri, {
          mimeType: fileUri.endsWith('.pdf') ? 'application/pdf' : 'text/csv',
          dialogTitle: `Share ${filename}`,
        });
      }
    }
  }
}

export const exportService = new ExportService();
