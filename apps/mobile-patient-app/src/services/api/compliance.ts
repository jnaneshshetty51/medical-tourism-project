/**
 * Patient App - Compliance & Legal API Service
 */

import apiClient from './client';

export interface LegalDocument {
    id: string;
    title: string;
    type: 'DISCLAIMER' | 'PRIVACY' | 'RISK' | 'TERMS' | 'GUARANTEE';
    content: string;
    required: boolean;
    version: string;
    signedAt?: string; // ISO Date if signed
}

// Mock Data Store
const MOCK_DOCUMENTS: LegalDocument[] = [
    {
        id: '1',
        title: 'Medical Disclaimer',
        type: 'DISCLAIMER',
        content: `
      **Medical Disclaimer**

      The content provided in this application is for informational purposes only and does not constitute professional medical advice, diagnosis, or treatment.

      1. **No Doctor-Patient Relationship**: Use of this app does not establish a doctor-patient relationship until a formal consultation is confirmed.
      2. **Emergency Situations**: In case of a medical emergency, do not rely on this app; contact local emergency services immediately.
      3. **Accuracy of Information**: While we strive for accuracy, medical information changes rapidly. We do not guarantee that all content is completely current.
    `,
        required: true,
        version: '1.0',
        signedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString() // Signed 30 days ago
    },
    {
        id: '2',
        title: 'No Outcome Guarantee',
        type: 'GUARANTEE',
        content: `
      **No Guarantee of Results**

      Medical procedures carry inherent risks and outcomes vary by individual.

      1. **Individual Results**: Hospenz and its partner hospitals cannot guarantee specific results for any treatment or procedure.
      2. **Success Rates**: Listed success rates are statistical averages and do not predict your individual outcome.
      3. **Complications**: Unforeseen complications may arise during or after treatment which may affect the final result.
    `,
        required: true,
        version: '1.0',
    },
    {
        id: '3',
        title: 'Data Privacy Consent',
        type: 'PRIVACY',
        content: `
      **Data Privacy & Sharing Consent**

      By using this service, you consent to the processing of your detailed medical data.

      1. **Data Sharing**: We share your medical records with partner hospitals and doctors specifically for the purpose of obtaining treatment quotes and providing care.
      2. **International Transfer**: Your data may be transferred across borders to the country of treatment.
      3. **Security**: We use enterprise-grade encryption for all data at rest and in transit.
    `,
        required: true,
        version: '2.1',
    },
    {
        id: '4',
        title: 'Treatment Risk Acknowledgment',
        type: 'RISK',
        content: `
      **Acknowledgment of Treatment Risks**

      I acknowledge that I have been informed of the general risks associated with medical travel and treatment.

      1. **Travel Risks**: Air travel after surgery carries specific risks (e.g., DVT) which have been explained to me.
      2. **Infection**: Hospitals follow strict protocols, but the risk of infection cannot be eliminated entirely.
      3. **Language Barriers**: While case managers assist, potential communication challenges may exist.
    `,
        required: true,
        version: '1.0',
    }
];

export const complianceService = {
    /**
     * Get all compliance documents
     */
    getDocuments: async (): Promise<{ documents: LegalDocument[] }> => {
        await new Promise(resolve => setTimeout(resolve, 600)); // Simulate latency
        return { documents: [...MOCK_DOCUMENTS] };
    },

    /**
     * Get formatted document content
     */
    getDocument: async (id: string): Promise<{ document: LegalDocument | undefined }> => {
        await new Promise(resolve => setTimeout(resolve, 400));
        return { document: MOCK_DOCUMENTS.find(d => d.id === id) };
    },

    /**
     * Sign a document (Immutable Log)
     */
    signDocument: async (id: string): Promise<{ success: boolean; signedAt: string }> => {
        await new Promise(resolve => setTimeout(resolve, 800)); // Simulate signing process
        const doc = MOCK_DOCUMENTS.find(d => d.id === id);
        if (doc) {
            if (!doc.signedAt) {
                doc.signedAt = new Date().toISOString();
            }
            return { success: true, signedAt: doc.signedAt };
        }
        throw new Error('Document not found');
    }
};
