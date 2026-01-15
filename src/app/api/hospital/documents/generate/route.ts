import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// Helper function to replace variables in template
function replaceVariables(content: string, variables: any): string {
  let result = content;
  
  for (const [key, value] of Object.entries(variables)) {
    const regex = new RegExp(`{{${key}}}`, 'g');
    result = result.replace(regex, String(value || ''));
  }
  
  return result;
}

// POST /api/hospital/documents/generate - Generate document from template
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get hospital membership
    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
      include: { hospital: true },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    const data = await request.json();
    const { templateId, caseId, variables, bulk } = data;

    // Handle bulk generation
    if (bulk && Array.isArray(bulk)) {
      return await handleBulkGeneration(hospitalUser.hospitalId, session.user.id, bulk);
    }

    // Single document generation
    if (!templateId) {
      return NextResponse.json(
        { error: 'Template ID is required' },
        { status: 400 }
      );
    }

    // Get template
    const template = await prisma.documentTemplate.findFirst({
      where: {
        id: templateId,
        hospitalId: hospitalUser.hospitalId,
        isActive: true,
      },
    });

    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }

    // Get case data if caseId provided
    let caseData = null;
    if (caseId) {
      caseData = await prisma.case.findFirst({
        where: { id: caseId },
        include: {
          patient: true,
          hospitalAssignments: {
            where: { hospitalId: hospitalUser.hospitalId },
          },
        },
      });
    }

    // Build variables object
    const variableData = await buildVariableData(
      variables,
      caseData,
      hospitalUser.hospital,
      session.user
    );

    // Replace variables in content
    let htmlContent = replaceVariables(template.content, variableData);
    
    // Replace in header and footer if they exist
    if (template.header) {
      htmlContent = replaceVariables(template.header, variableData) + htmlContent;
    }
    if (template.footer) {
      htmlContent = htmlContent + replaceVariables(template.footer, variableData);
    }

    // Wrap in HTML document with styles
    htmlContent = wrapInHtml(htmlContent, template);

    // Create generated document record
    const generatedDoc = await prisma.generatedDocument.create({
      data: {
        templateId,
        hospitalId: hospitalUser.hospitalId,
        caseId: caseId || null,
        name: `${template.name} - ${new Date().toISOString().split('T')[0]}`,
        category: template.category,
        language: template.language,
        htmlContent,
        variableData: JSON.stringify(variableData),
        generatedBy: session.user.id,
      },
    });

    // Update template usage
    await prisma.documentTemplate.update({
      where: { id: templateId },
      data: {
        usageCount: { increment: 1 },
        lastUsedAt: new Date(),
      },
    });

    // Create case history if applicable
    if (caseId) {
      await prisma.caseHistory.create({
        data: {
          caseId,
          action: 'DOCUMENT_GENERATED',
          details: `Generated document: ${template.name}`,
          performedBy: session.user.id,
        },
      });
    }

    return NextResponse.json({ document: generatedDoc }, { status: 201 });
  } catch (error) {
    console.error('Error generating document:', error);
    return NextResponse.json(
      { error: 'Failed to generate document' },
      { status: 500 }
    );
  }
}

// Helper function for bulk generation
async function handleBulkGeneration(
  hospitalId: string,
  userId: string,
  bulkItems: any[]
) {
  const generatedDocs = [];
  const errors = [];

  for (const item of bulkItems) {
    try {
      const { templateId, caseId, variables } = item;

      const template = await prisma.documentTemplate.findFirst({
        where: {
          id: templateId,
          hospitalId,
          isActive: true,
        },
      });

      if (!template) {
        errors.push({ templateId, error: 'Template not found' });
        continue;
      }

      let caseData = null;
      if (caseId) {
        caseData = await prisma.case.findFirst({
          where: { id: caseId },
          include: {
            patient: true,
            hospitalAssignments: {
              where: { hospitalId },
            },
          },
        });
      }

      const hospital = await prisma.hospital.findUnique({
        where: { id: hospitalId },
      });

      const variableData = await buildVariableData(variables, caseData, hospital, {
        id: userId,
      });

      let htmlContent = replaceVariables(template.content, variableData);

      if (template.header) {
        htmlContent = replaceVariables(template.header, variableData) + htmlContent;
      }
      if (template.footer) {
        htmlContent = htmlContent + replaceVariables(template.footer, variableData);
      }

      htmlContent = wrapInHtml(htmlContent, template);

      const generatedDoc = await prisma.generatedDocument.create({
        data: {
          templateId,
          hospitalId,
          caseId: caseId || null,
          name: `${template.name} - ${new Date().toISOString().split('T')[0]}`,
          category: template.category,
          language: template.language,
          htmlContent,
          variableData: JSON.stringify(variableData),
          generatedBy: userId,
        },
      });

      generatedDocs.push(generatedDoc);

      await prisma.documentTemplate.update({
        where: { id: templateId },
        data: {
          usageCount: { increment: 1 },
          lastUsedAt: new Date(),
        },
      });

      if (caseId) {
        await prisma.caseHistory.create({
          data: {
            caseId,
            action: 'DOCUMENT_GENERATED',
            details: `Bulk generated: ${template.name}`,
            performedBy: userId,
          },
        });
      }
    } catch (error: any) {
      errors.push({ item, error: error.message });
    }
  }

  return NextResponse.json({
    generated: generatedDocs,
    errors,
    summary: {
      total: bulkItems.length,
      success: generatedDocs.length,
      failed: errors.length,
    },
  });
}

// Helper to build variable data from various sources
async function buildVariableData(
  customVariables: any,
  caseData: any,
  hospital: any,
  user: any
): Promise<any> {
  const variables: any = {
    // Date/Time variables
    currentDate: new Date().toLocaleDateString(),
    currentTime: new Date().toLocaleTimeString(),
    currentDateTime: new Date().toLocaleString(),
    year: new Date().getFullYear(),
    
    // Hospital variables
    hospitalName: hospital?.name || '',
    hospitalCity: hospital?.city || '',
    hospitalAddress: hospital?.address || '',
    
    // User variables
    staffName: user?.name || '',
    staffEmail: user?.email || '',
  };

  // Add case-specific variables if case data available
  if (caseData) {
    variables.patientName = caseData.patient?.name || '';
    variables.patientEmail = caseData.patient?.email || '';
    variables.patientPhone = caseData.patient?.phone || '';
    variables.patientCountry = caseData.patient?.country || '';
    variables.patientCity = caseData.patient?.city || '';
    variables.patientGender = caseData.patient?.gender || '';
    variables.treatmentType = caseData.treatmentType || '';
    variables.destinationCity = caseData.destinationCity || '';
    variables.caseId = caseData.id || '';
    variables.caseStatus = caseData.status || '';
  }

  // Merge with custom variables (custom overrides default)
  return { ...variables, ...customVariables };
}

// Helper to wrap content in HTML document
function wrapInHtml(content: string, template: any): string {
  const styles = template.styles || `
    body {
      font-family: Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }
    h1, h2, h3 { color: #2c3e50; }
    table { border-collapse: collapse; width: 100%; margin: 20px 0; }
    th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
    th { background-color: #f2f2f2; font-weight: bold; }
    .signature-line { border-top: 1px solid #000; width: 200px; margin-top: 50px; }
  `;

  return `
<!DOCTYPE html>
<html lang="${template.language || 'en'}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${template.name}</title>
  <style>
    ${styles}
    @media print {
      @page {
        size: ${template.pageSize} ${template.orientation};
        margin: 20mm;
      }
    }
  </style>
</head>
<body>
  ${content}
</body>
</html>
  `.trim();
}

