/**
 * Server-side PDF generation using Puppeteer (headless Chromium).
 *
 * Development: uses the Chromium bundled with the `puppeteer` npm package.
 * Docker/Production: set PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser
 *   and PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true to use the system Chromium
 *   installed via `apk add chromium` (see Dockerfile).
 */

export interface QuotePDFData {
  patientName: string;
  hospitalName: string;
  treatmentType: string;
  totalAmount: number;
  currency: string;
  validUntil: string;
  inclusions: string[];
  exclusions: string[];
  notes?: string;
  quoteRef: string;
}

export interface ReceiptPDFData {
  patientName: string;
  invoiceNumber: string;
  paymentDate: string;
  amount: number;
  currency: string;
  transactionId: string;
  description: string;
  hospitalName?: string;
}

export function generateQuoteHTML(data: QuotePDFData): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Quote — ${data.quoteRef}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #1f2937; margin: 0; padding: 40px; }
    .header { background: linear-gradient(135deg, #0284C7, #0EA5E9); color: white; padding: 32px; border-radius: 8px; margin-bottom: 24px; }
    .header h1 { margin: 0 0 4px; font-size: 28px; }
    .header p { margin: 0; opacity: 0.9; font-size: 14px; }
    .section { margin-bottom: 24px; }
    .section h2 { font-size: 16px; font-weight: 600; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px; margin-bottom: 12px; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .info-item label { display: block; font-size: 12px; color: #6b7280; margin-bottom: 2px; }
    .info-item span { font-weight: 600; font-size: 15px; }
    .amount-box { background: #f0fdf4; border: 2px solid #10b981; border-radius: 8px; padding: 20px; text-align: center; margin: 24px 0; }
    .amount-box .currency { font-size: 14px; color: #6b7280; }
    .amount-box .value { font-size: 36px; font-weight: 700; color: #059669; }
    ul { margin: 0; padding-left: 20px; }
    li { margin-bottom: 6px; font-size: 14px; }
    .footer { margin-top: 40px; border-top: 1px solid #e5e7eb; padding-top: 16px; font-size: 12px; color: #6b7280; text-align: center; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <div class="header">
    <h1>Treatment Quote</h1>
    <p>Reference: ${data.quoteRef} &nbsp;|&nbsp; Generated: ${new Date().toLocaleDateString()}</p>
  </div>

  <div class="section">
    <h2>Patient & Hospital Details</h2>
    <div class="info-grid">
      <div class="info-item"><label>Patient Name</label><span>${data.patientName}</span></div>
      <div class="info-item"><label>Hospital</label><span>${data.hospitalName}</span></div>
      <div class="info-item"><label>Treatment</label><span>${data.treatmentType}</span></div>
      <div class="info-item"><label>Valid Until</label><span>${data.validUntil}</span></div>
    </div>
  </div>

  <div class="amount-box">
    <div class="currency">Total Estimated Cost (${data.currency})</div>
    <div class="value">${data.currency} ${data.totalAmount.toLocaleString()}</div>
  </div>

  <div class="section">
    <h2>Inclusions</h2>
    <ul>${data.inclusions.map(i => `<li>${i}</li>`).join('')}</ul>
  </div>

  <div class="section">
    <h2>Exclusions</h2>
    <ul>${data.exclusions.map(i => `<li>${i}</li>`).join('')}</ul>
  </div>

  ${data.notes ? `<div class="section"><h2>Notes</h2><p style="font-size:14px;">${data.notes}</p></div>` : ''}

  <div class="footer">
    <p>This quote is valid until ${data.validUntil}. Prices are subject to change based on medical evaluation.</p>
    <p>AstraVeda Global Care | www.astraveda.com</p>
  </div>
</body>
</html>`;
}

/**
 * Renders an HTML string to a PDF buffer using a headless Chromium browser.
 * Returns a Buffer containing the raw PDF bytes suitable for streaming to the client.
 */
export async function generatePDFBuffer(html: string): Promise<Buffer> {
  const puppeteer = await import('puppeteer');

  // In Docker: PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser
  // In dev: falls back to the Chromium bundled with the puppeteer package
  const executablePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    puppeteer.executablePath();

  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--disable-gpu',
      '--no-first-run',
      '--no-zygote',
    ],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '20mm', bottom: '20mm', left: '15mm', right: '15mm' },
    });
    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}

export function generateReceiptHTML(data: ReceiptPDFData): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Invoice — ${data.invoiceNumber}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #1f2937; margin: 0; padding: 40px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; }
    .logo { font-size: 22px; font-weight: 700; color: #0284C7; }
    .invoice-label { text-align: right; }
    .invoice-label h1 { margin: 0; font-size: 28px; color: #1f2937; }
    .invoice-label p { margin: 4px 0 0; color: #6b7280; font-size: 14px; }
    .divider { border: none; border-top: 2px solid #e5e7eb; margin: 24px 0; }
    .info-row { display: flex; justify-content: space-between; margin-bottom: 32px; }
    .info-block label { display: block; font-size: 12px; color: #6b7280; margin-bottom: 4px; }
    .info-block p { margin: 0; font-size: 14px; font-weight: 600; }
    .line-item { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #f3f4f6; }
    .total-row { display: flex; justify-content: space-between; padding: 16px 0; font-size: 18px; font-weight: 700; color: #059669; border-top: 2px solid #059669; margin-top: 8px; }
    .status { display: inline-block; background: #d1fae5; color: #065f46; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
    .footer { margin-top: 48px; border-top: 1px solid #e5e7eb; padding-top: 16px; font-size: 12px; color: #9ca3af; text-align: center; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">AstraVeda Global Care</div>
    <div class="invoice-label">
      <h1>INVOICE</h1>
      <p>${data.invoiceNumber}</p>
    </div>
  </div>
  <hr class="divider">

  <div class="info-row">
    <div class="info-block">
      <label>Billed To</label>
      <p>${data.patientName}</p>
    </div>
    <div class="info-block" style="text-align: right;">
      <label>Payment Date</label>
      <p>${data.paymentDate}</p>
      <label style="margin-top: 8px;">Transaction ID</label>
      <p>${data.transactionId}</p>
    </div>
  </div>

  <div>
    <div class="line-item">
      <span>${data.description}${data.hospitalName ? ` — ${data.hospitalName}` : ''}</span>
      <span>${data.currency} ${data.amount.toFixed(2)}</span>
    </div>
    <div class="total-row">
      <span>Total Paid</span>
      <span>${data.currency} ${data.amount.toFixed(2)}</span>
    </div>
    <div style="text-align: right; margin-top: 8px;">
      <span class="status">PAID</span>
    </div>
  </div>

  <div class="footer">
    <p>Thank you for choosing AstraVeda Global Care for your medical journey.</p>
    <p>AstraVeda Global Care | support@astraveda.com</p>
  </div>
</body>
</html>`;
}
