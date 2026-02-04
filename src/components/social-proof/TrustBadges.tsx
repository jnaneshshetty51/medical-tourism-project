'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Shield, Award, CheckCircle, Star } from 'lucide-react';
import styles from './TrustBadges.module.css';

interface TrustBadge {
    id: string;
    name: string;
    type: string;
    description?: string;
    icon?: string;
    badgeUrl?: string;
    color?: string;
    isVerified: boolean;
    verifiedBy?: string;
}

interface TrustBadgesProps {
    resourceType?: string;
    resourceId?: string;
    layout?: 'horizontal' | 'vertical' | 'grid';
    showDescription?: boolean;
    className?: string;
}

export default function TrustBadges({
    resourceType = 'GLOBAL',
    resourceId,
    layout = 'horizontal',
    showDescription = false,
    className = ''
}: TrustBadgesProps) {
    const [badges, setBadges] = useState<TrustBadge[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBadges = async () => {
            try {
                const params = new URLSearchParams();
                params.append('resourceType', resourceType);
                if (resourceId) params.append('resourceId', resourceId);

                const response = await fetch(`/api/social-proof/trust-badges?${params}`);
                if (response.ok) {
                    const data = await response.json();
                    setBadges(data);
                }
            } catch (error) {
                console.error('Error fetching trust badges:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchBadges();
    }, [resourceType, resourceId]);

    const getIconComponent = (type: string) => {
        switch (type) {
            case 'CERTIFICATION':
                return Award;
            case 'VERIFICATION':
                return CheckCircle;
            case 'AWARD':
                return Star;
            default:
                return Shield;
        }
    };

    if (loading) {
        return (
            <div className={`${styles.badges} ${styles[layout]} ${className}`}>
                <div className={styles.loading}>Loading certifications...</div>
            </div>
        );
    }

    if (badges.length === 0) return null;

    return (
        <div className={`${styles.badges} ${styles[layout]} ${className}`}>
            <div className={styles.header}>
                <Shield className={styles.headerIcon} />
                <h3 className={styles.title}>Trusted & Certified</h3>
            </div>
            <div className={styles.badgeList}>
                {badges.map((badge) => {
                    const IconComponent = getIconComponent(badge.type);
                    return (
                        <div
                            key={badge.id}
                            className={styles.badge}
                            title={badge.description}
                            style={badge.color ? { borderColor: badge.color } : undefined}
                        >
                            {badge.badgeUrl ? (
                                <Image
                                    src={badge.badgeUrl}
                                    alt={badge.name}
                                    className={styles.badgeImage}
                                    width={48}
                                    height={48}
                                    style={{ objectFit: 'contain' }}
                                />
                            ) : (
                                <div
                                    className={styles.badgeIcon}
                                    style={badge.color ? { background: badge.color } : undefined}
                                >
                                    {badge.icon ? (
                                        <span className={styles.emoji}>{badge.icon}</span>
                                    ) : (
                                        <IconComponent className={styles.icon} />
                                    )}
                                </div>
                            )}
                            <div className={styles.badgeContent}>
                                <div className={styles.badgeName}>
                                    {badge.name}
                                    {badge.isVerified && (
                                        <CheckCircle className={styles.verified} />
                                    )}
                                </div>
                                {showDescription && badge.description && (
                                    <div className={styles.badgeDescription}>
                                        {badge.description}
                                    </div>
                                )}
                                {badge.verifiedBy && (
                                    <div className={styles.verifiedBy}>
                                        Verified by {badge.verifiedBy}
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}












