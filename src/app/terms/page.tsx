import Link from 'next/link';

export default function TermsPage() {
    return (
        <>
            <div className="section" style={{ background: 'var(--color-gray-50)', padding: '4rem 0' }}>
                <div className="container">
                    <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>Terms of Service</h1>
                    <p style={{ color: 'var(--color-gray-500)' }}>Last Updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                </div>
            </div>

            <div className="container section">
                <div style={{ maxWidth: '800px', margin: '0 auto', color: 'var(--color-gray-800)', lineHeight: '1.8' }}>

                    <section style={{ marginBottom: '2.5rem' }}>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-gray-900)' }}>1. Agreement to Terms</h2>
                        <p>
                            These Terms of Service constitute a legally binding agreement made between you, whether personally or on behalf of an entity ("you") and AstraVeda Global Care ("we," "us," or "our"), concerning your access to and use of the astraveda.io website as well as any other media form, media channel, mobile website or mobile application related, linked, or otherwise connected thereto (collectively, the "Site").
                        </p>
                    </section>

                    <section style={{ marginBottom: '2.5rem' }}>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-gray-900)' }}>2. Medical Disclaimer</h2>
                        <p style={{ marginBottom: '1rem', fontWeight: '500', color: 'var(--color-red-600)' }}>
                            AstraVeda Global Care is a medical tourism facilitator, not a medical provider.
                        </p>
                        <p>
                            The content on our Site is for informational purposes only and is not intended to be a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition. We do not provide medical services or render medical advice.
                        </p>
                    </section>

                    <section style={{ marginBottom: '2.5rem' }}>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-gray-900)' }}>3. User Representations</h2>
                        <p style={{ marginBottom: '1rem' }}>By using the Site, you represent and warrant that:</p>
                        <ul style={{ listStyleType: 'disc', paddingLeft: '1.5rem' }}>
                            <li style={{ marginBottom: '0.5rem' }}>All registration information you submit will be true, accurate, current, and complete.</li>
                            <li style={{ marginBottom: '0.5rem' }}>You will maintain the accuracy of such information and promptly update such registration information as necessary.</li>
                            <li style={{ marginBottom: '0.5rem' }}>You have the legal capacity and you agree to comply with these Terms of Service.</li>
                            <li style={{ marginBottom: '0.5rem' }}>You are not a minor in the jurisdiction in which you reside.</li>
                        </ul>
                    </section>

                    <section style={{ marginBottom: '2.5rem' }}>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-gray-900)' }}>4. Limitation of Liability</h2>
                        <p>
                            In no event will we or our directors, employees, or agents be liable to you or any third party for any direct, indirect, consequential, exemplary, incidental, special, or punitive damages, including lost profit, lost revenue, loss of data, or other damages arising from your use of the site, even if we have been advised of the possibility of such damages.
                        </p>
                    </section>

                    <section style={{ marginBottom: '2.5rem' }}>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-gray-900)' }}>5. Governing Law</h2>
                        <p>
                            These Terms shall be governed by and defined following the laws of India. AstraVeda Global Care and yourself irrevocably consent that the courts of Bangalore, India shall have exclusive jurisdiction to resolve any dispute which may arise in connection with these terms.
                        </p>
                    </section>

                    <section style={{ marginBottom: '2.5rem' }}>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-gray-900)' }}>6. Contact Us</h2>
                        <p>
                            In order to resolve a complaint regarding the Site or to receive further information regarding use of the Site, please contact us at:
                        </p>
                        <p style={{ marginTop: '1rem', fontWeight: '500' }}>
                            AstraVeda Global Care Medical Tourism<br />
                            Email: <a href="mailto:legal@astraveda.io" style={{ color: 'var(--color-primary)' }}>legal@astraveda.io</a>
                        </p>
                    </section>

                </div>
            </div>
        </>
    );
}
