'use client';

import { useEffect, useState } from 'react';
import Sidebar from './Sidebar';
import styles from '../admin/StickySidebar.module.css'; // Reuse admin sticky sidebar styles

export default function StickySidebar() {
    const [isFooterVisible, setIsFooterVisible] = useState(false);

    useEffect(() => {
        let observer: IntersectionObserver | null = null;
        let timeoutId: NodeJS.Timeout | null = null;

        const setupObserver = () => {
            const footer = document.getElementById('main-footer');
            if (!footer) {
                // Retry after a short delay if footer not found
                timeoutId = setTimeout(setupObserver, 100);
                return;
            }

            observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        // Footer is visible when it intersects with the viewport
                        setIsFooterVisible(entry.isIntersecting);
                    });
                },
                {
                    // Trigger when footer enters viewport
                    threshold: 0,
                    rootMargin: '-150px 0px 0px 0px', // Start detecting 150px before footer enters viewport
                }
            );

            observer.observe(footer);
        };

        setupObserver();

        return () => {
            if (observer) {
                observer.disconnect();
            }
            if (timeoutId) {
                clearTimeout(timeoutId);
            }
        };
    }, []);

    return (
        <div className={`${styles.wrapper} ${isFooterVisible ? styles.footerVisible : ''}`}>
            <Sidebar />
        </div>
    );
}
