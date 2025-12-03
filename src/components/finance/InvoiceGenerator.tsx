'use client';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FileText } from 'lucide-react';

interface InvoiceProps {
    payment: any;
    caseData: any;
}

export function InvoiceGenerator({ payment, caseData }: InvoiceProps) {
    const generateInvoice = () => {
        const doc = new jsPDF();

        // Add Company Logo/Header
        doc.setFontSize(20);
        doc.text('AstraVeda Global Care', 14, 22);
        doc.setFontSize(10);
        doc.text('Medical Tourism Services', 14, 28);
        doc.text('contact@astraveda.com', 14, 32);

        // Invoice Details
        doc.setFontSize(16);
        doc.text('INVOICE', 140, 22);
        doc.setFontSize(10);
        doc.text(`Invoice No: INV-${payment.id.slice(-6).toUpperCase()}`, 140, 28);
        doc.text(`Date: ${new Date(payment.createdAt).toLocaleDateString()}`, 140, 32);

        // Bill To
        doc.text('Bill To:', 14, 45);
        doc.setFont('helvetica', 'bold');
        doc.text(caseData.patient?.name || 'Patient Name', 14, 50);
        doc.setFont('helvetica', 'normal');
        doc.text(caseData.patient?.email || '', 14, 55);

        // Table
        autoTable(doc, {
            startY: 65,
            head: [['Description', 'Amount']],
            body: [
                [payment.label || 'Medical Service', `${payment.currency} ${payment.amount}`],
            ],
            foot: [['Total', `${payment.currency} ${payment.amount}`]],
        });

        // Footer
        doc.text('Thank you for choosing AstraVeda Global Care!', 14, doc.internal.pageSize.height - 20);

        doc.save(`invoice_${payment.id}.pdf`);
    };

    return (
        <button
            onClick={generateInvoice}
            className="flex items-center px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
        >
            <FileText className="w-4 h-4 mr-2" />
            Download Invoice
        </button>
    );
}
