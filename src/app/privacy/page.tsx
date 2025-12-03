import Link from 'next/link';

export default function PrivacyPage() {
    return (
        <>
            <div className="section" style={{ background: 'var(--color-gray-50)', padding: '4rem 0' }}>
                <div className="container">
                    <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>Privacy Policy</h1>
                    <p style={{ color: 'var(--color-gray-500)' }}>Last Updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                </div>
            </div>

            <div className="container section">
                <div style={{ maxWidth: '800px', margin: '0 auto', color: 'var(--color-gray-800)', lineHeight: '1.8' }}>

                    <section style={{ marginBottom: '2.5rem' }}>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-gray-900)' }}>1. Introduction</h2>
                        <p>
                            Welcome to AstraVeda Global Care ("we," "our," or "us"). We are committed to protecting your privacy and ensuring the security of your personal information.
                            This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website [astraveda.io] and use our services.
                        </p>
                    </section>

                    <section style={{ marginBottom: '2.5rem' }}>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-gray-900)' }}>2. Information We Collect</h2>
                        <p style={{ marginBottom: '1rem' }}>We may collect information about you in a variety of ways. The information we may collect includes:</p>
                        <ul style={{ listStyleType: 'disc', paddingLeft: '1.5rem', marginBottom: '1rem' }}>
                            <li style={{ marginBottom: '0.5rem' }}><strong>Personal Data:</strong> Personally identifiable information, such as your name, shipping address, email address, and telephone number, that you voluntarily give to us when you register with the Site or when you choose to participate in various activities related to the Site.</li>
                            <li style={{ marginBottom: '0.5rem' }}><strong>Medical Data:</strong> Health-related information, medical reports, and treatment history that you provide for the purpose of obtaining a treatment plan. This data is handled with strict confidentiality and in compliance with HIPAA and other relevant regulations.</li>
                            <li style={{ marginBottom: '0.5rem' }}><strong>Derivative Data:</strong> Information our servers automatically collect when you access the Site, such as your IP address, your browser type, your operating system, your access times, and the pages you have viewed directly before and after accessing the Site.</li>
                        </ul>
                    </section>

                    <section style={{ marginBottom: '2.5rem' }}>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-gray-900)' }}>3. Use of Your Information</h2>
                        <p style={{ marginBottom: '1rem' }}>Having accurate information about you permits us to provide you with a smooth, efficient, and customized experience. Specifically, we may use information collected about you via the Site to:</p>
                        <ul style={{ listStyleType: 'disc', paddingLeft: '1.5rem' }}>
                            <li style={{ marginBottom: '0.5rem' }}>Facilitate medical consultations and treatment plans.</li>
                            <li style={{ marginBottom: '0.5rem' }}>Coordinate travel, accommodation, and visa assistance.</li>
                            <li style={{ marginBottom: '0.5rem' }}>Send you administrative information, such as updates on your case.</li>
                            <li style={{ marginBottom: '0.5rem' }}>Respond to customer service requests.</li>
                        </ul>
                    </section>

                    <section style={{ marginBottom: '2.5rem' }}>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-gray-900)' }}>4. Disclosure of Your Information</h2>
                        <p>
                            We may share information we have collected about you in certain situations. Your information may be disclosed as follows:
                        </p>
                        <ul style={{ listStyleType: 'disc', paddingLeft: '1.5rem', marginTop: '1rem' }}>
                            <li style={{ marginBottom: '0.5rem' }}><strong>Healthcare Providers:</strong> We share your medical information with partner hospitals and doctors solely for the purpose of providing medical opinions and treatment plans.</li>
                            <li style={{ marginBottom: '0.5rem' }}><strong>Service Providers:</strong> We may share your information with third parties that perform services for us or on our behalf, including payment processing, data analysis, email delivery, hosting services, customer service, and marketing assistance.</li>
                        </ul>
                    </section>

                    <section style={{ marginBottom: '2.5rem' }}>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-gray-900)' }}>5. Security of Your Information</h2>
                        <p>
                            We use administrative, technical, and physical security measures to help protect your personal information. While we have taken reasonable steps to secure the personal information you provide to us, please be aware that despite our efforts, no security measures are perfect or impenetrable, and no method of data transmission can be guaranteed against any interception or other type of misuse.
                        </p>
                    </section>

                    <section style={{ marginBottom: '2.5rem' }}>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-gray-900)' }}>6. Contact Us</h2>
                        <p>
                            If you have questions or comments about this Privacy Policy, please contact us at:
                        </p>
                        <p style={{ marginTop: '1rem', fontWeight: '500' }}>
                            AstraVeda Global Care Medical Tourism<br />
                            Email: <a href="mailto:privacy@astraveda.io" style={{ color: 'var(--color-primary)' }}>privacy@astraveda.io</a>
                        </p>
                    </section>

                </div>
            </div>
        </>
    );
}
