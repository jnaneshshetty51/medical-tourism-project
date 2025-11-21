import Link from 'next/link';
import styles from './Footer.module.css';

export default function Footer() {
    return (
        <footer className={styles.footer}>
            <div className="container">
                <div className={styles.grid}>
                    <div className={styles.brand}>
                        <h3>astraveda.io</h3>
                        <p>
                            Connecting you with world-class medical treatment in India.
                            Transparent pricing, accredited hospitals, and end-to-end support.
                        </p>
                    </div>

                    <div className={styles.column}>
                        <h4>Platform</h4>
                        <ul>
                            <li><Link href="/treatments">Treatments</Link></li>
                            <li><Link href="/destinations">Destinations</Link></li>
                            <li><Link href="/hospitals">Hospitals</Link></li>
                            <li><Link href="/get-treatment-plan">Get a Quote</Link></li>
                        </ul>
                    </div>

                    <div className={styles.column}>
                        <h4>Company</h4>
                        <ul>
                            <li><Link href="/about">About Us</Link></li>
                            <li><Link href="/blog">Blog</Link></li>
                            <li><Link href="/contact">Contact</Link></li>
                            <li><Link href="/careers">Careers</Link></li>
                        </ul>
                    </div>

                    <div className={styles.column}>
                        <h4>Support</h4>
                        <ul>
                            <li><Link href="/faq">FAQs</Link></li>
                            <li><Link href="/privacy">Privacy Policy</Link></li>
                            <li><Link href="/terms">Terms of Service</Link></li>
                            <li><a href="mailto:care@astraveda.io">care@astraveda.io</a></li>
                        </ul>
                    </div>
                </div>

                <div className={styles.bottom}>
                    <p>&copy; {new Date().getFullYear()} AstraVeda. All rights reserved.</p>
                    <p>Designed for Medical Excellence.</p>
                </div>
            </div>
        </footer>
    );
}
