import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const { treatments } = await request.json();

    if (!treatments || !Array.isArray(treatments)) {
      return NextResponse.json(
        { error: 'Invalid treatment IDs' },
        { status: 400 }
      );
    }

    // Fetch treatment details
    const treatmentData = await prisma.treatment.findMany({
      where: {
        id: {
          in: treatments
        }
      },
      select: {
        id: true,
        name: true,
        tagline: true,
        priceRange: true,
        duration: true,
        recoveryTime: true,
        successRate: true,
        category: true,
        benefits: true,
        risks: true,
        eligibility: true,
      }
    });

    // Generate HTML for PDF
    const html = generatePDFHTML(treatmentData);

    // In a production environment, you would use a library like puppeteer or playwright
    // to generate actual PDFs. For now, we'll return HTML that can be printed.
    
    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html',
        'Content-Disposition': `attachment; filename="treatment-comparison-${Date.now()}.html"`,
      },
    });
  } catch (error) {
    console.error('Error generating PDF:', error);
    return NextResponse.json(
      { error: 'Failed to generate comparison PDF' },
      { status: 500 }
    );
  }
}

function generatePDFHTML(treatments: any[]): string {
  const parseList = (text: any): string[] => {
    if (!text) return [];
    try {
      const parsed = JSON.parse(text);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return typeof text === 'string' ? text.split('\n').filter(item => item.trim()) : [];
    }
  };

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Treatment Comparison</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
      padding: 40px;
      background: #ffffff;
      color: #1f2937;
    }
    
    .header {
      text-align: center;
      margin-bottom: 40px;
      border-bottom: 3px solid #11766e;
      padding-bottom: 20px;
    }
    
    .logo {
      font-size: 28px;
      font-weight: bold;
      color: #11766e;
      margin-bottom: 10px;
    }
    
    h1 {
      font-size: 32px;
      color: #11766e;
      margin-bottom: 10px;
    }
    
    .date {
      color: #6b7280;
      font-size: 14px;
    }
    
    .comparison-table {
      width: 100%;
      border-collapse: collapse;
      margin: 30px 0;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    
    .comparison-table th {
      background: linear-gradient(135deg, #11766e 0%, #14b8a6 100%);
      color: white;
      padding: 15px;
      text-align: left;
      font-weight: 600;
    }
    
    .comparison-table td {
      padding: 12px 15px;
      border-bottom: 1px solid #e5e7eb;
    }
    
    .comparison-table tr:nth-child(even) {
      background: #f9fafb;
    }
    
    .label-cell {
      font-weight: 600;
      color: #11766e;
      background: #f0fdfa !important;
      width: 200px;
    }
    
    .value-cell {
      color: #4b5563;
    }
    
    .price {
      color: #11766e;
      font-weight: 600;
      font-size: 16px;
    }
    
    .success-rate {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    
    .progress-bar {
      flex: 1;
      height: 8px;
      background: #e5e7eb;
      border-radius: 4px;
      overflow: hidden;
    }
    
    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #11766e 0%, #14b8a6 100%);
    }
    
    .rate-value {
      font-weight: 600;
      color: #11766e;
    }
    
    .feature-list {
      list-style: none;
      padding: 0;
    }
    
    .feature-list li {
      padding: 5px 0;
      padding-left: 20px;
      position: relative;
    }
    
    .feature-list li::before {
      content: "✓";
      position: absolute;
      left: 0;
      color: #10b981;
      font-weight: bold;
    }
    
    .category-badge {
      display: inline-block;
      padding: 6px 12px;
      background: #f0fdfa;
      color: #11766e;
      border-radius: 20px;
      font-size: 14px;
      font-weight: 600;
    }
    
    .footer {
      margin-top: 50px;
      padding-top: 20px;
      border-top: 2px solid #e5e7eb;
      text-align: center;
      color: #6b7280;
      font-size: 12px;
    }
    
    .footer strong {
      color: #11766e;
    }
    
    @media print {
      body {
        padding: 20px;
      }
      
      .comparison-table {
        page-break-inside: avoid;
      }
      
      * {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">AstraVeda Global Care</div>
    <h1>Treatment Comparison Report</h1>
    <div class="date">Generated on ${new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })}</div>
  </div>

  <table class="comparison-table">
    <thead>
      <tr>
        <th class="label-cell">Comparison Criteria</th>
        ${treatments.map(t => `<th>${t.name}</th>`).join('')}
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="label-cell">Tagline</td>
        ${treatments.map(t => `<td class="value-cell">${t.tagline || '—'}</td>`).join('')}
      </tr>
      <tr>
        <td class="label-cell">💰 Price Range</td>
        ${treatments.map(t => `<td class="value-cell"><span class="price">${t.priceRange || 'Contact for pricing'}</span></td>`).join('')}
      </tr>
      <tr>
        <td class="label-cell">⏱️ Procedure Duration</td>
        ${treatments.map(t => `<td class="value-cell">${t.duration || '—'}</td>`).join('')}
      </tr>
      <tr>
        <td class="label-cell">🏥 Recovery Time</td>
        ${treatments.map(t => `<td class="value-cell">${t.recoveryTime || '—'}</td>`).join('')}
      </tr>
      <tr>
        <td class="label-cell">📊 Success Rate</td>
        ${treatments.map(t => `
          <td class="value-cell">
            ${t.successRate ? `
              <div class="success-rate">
                <div class="progress-bar">
                  <div class="progress-fill" style="width: ${t.successRate}%"></div>
                </div>
                <span class="rate-value">${t.successRate}%</span>
              </div>
            ` : '—'}
          </td>
        `).join('')}
      </tr>
      <tr>
        <td class="label-cell">🏷️ Category</td>
        ${treatments.map(t => `<td class="value-cell"><span class="category-badge">${t.category || 'General'}</span></td>`).join('')}
      </tr>
      <tr>
        <td class="label-cell">✨ Key Benefits</td>
        ${treatments.map(t => {
          const benefits = parseList(t.benefits);
          return `
            <td class="value-cell">
              ${benefits.length > 0 ? `
                <ul class="feature-list">
                  ${benefits.slice(0, 5).map(b => `<li>${b}</li>`).join('')}
                </ul>
              ` : '—'}
            </td>
          `;
        }).join('')}
      </tr>
      <tr>
        <td class="label-cell">⚠️ Considerations</td>
        ${treatments.map(t => {
          const risks = parseList(t.risks);
          return `
            <td class="value-cell">
              ${risks.length > 0 ? `
                <ul class="feature-list">
                  ${risks.slice(0, 5).map(r => `<li>${r}</li>`).join('')}
                </ul>
              ` : '—'}
            </td>
          `;
        }).join('')}
      </tr>
      <tr>
        <td class="label-cell">✅ Eligibility</td>
        ${treatments.map(t => {
          const eligibility = parseList(t.eligibility);
          return `
            <td class="value-cell">
              ${eligibility.length > 0 ? `
                <ul class="feature-list">
                  ${eligibility.slice(0, 5).map(e => `<li>${e}</li>`).join('')}
                </ul>
              ` : '—'}
            </td>
          `;
        }).join('')}
      </tr>
    </tbody>
  </table>

  <div class="footer">
    <p><strong>AstraVeda Global Care</strong> - Your Partner in Medical Tourism Excellence</p>
    <p>For detailed information and personalized quotes, visit <strong>astraveda.in</strong></p>
    <p style="margin-top: 10px; font-size: 10px;">
      This comparison is for informational purposes only. Actual prices and details may vary.
      Please consult with our medical team for accurate, personalized information.
    </p>
  </div>
</body>
</html>
  `;
}

