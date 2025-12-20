'use client';
import Link from 'next/link';
import { Edit, Trash2 } from 'lucide-react';
import styles from './HospitalTable.module.css';

interface Hospital {
    id: string;
    name: string;
    city?: string | null;
    destination?: { name: string } | null;
    isPartner?: boolean;
    _count?: {
        treatments?: number;
        quotes?: number;
    };
    averageRating?: number | null;
    reviewCount?: number;
}

interface HospitalTableProps {
    hospitals: Hospital[];
    onDelete: (id: string) => void;
}

export default function HospitalTable({ hospitals, onDelete }: HospitalTableProps) {
    return (
        <div className={styles.container}>
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>City</th>
                        <th>Destination</th>
                        <th>Quality</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {hospitals.map((h) => (
                        <tr key={h.id} className={styles.row}>
                            <td>
                                <Link href={`/admin/hospitals/${h.id}`} className={styles.link}>
                                    {h.name}
                                </Link>
                                {h.isPartner && <span className={styles.partnerBadge}>Partner</span>}
                            </td>
                            <td>{h.city || '-'}</td>
                            <td>{h.destination?.name || '-'}</td>
                            <td>
                                {h.averageRating ? (
                                    <div className={styles.ratingContainer}>
                                        <span className={styles.ratingValue}>
                                            ⭐ {h.averageRating.toFixed(1)}
                                        </span>
                                        <span className={styles.reviewCount}>
                                            ({h.reviewCount} reviews)
                                        </span>
                                    </div>
                                ) : (
                                    <span className={styles.noRating}>No ratings</span>
                                )}
                            </td>
                            <td className={styles.status}>
                                {h._count?.treatments && h._count.treatments > 0 && (
                                    <span className={styles.treatmentBadge}>💊 {h._count.treatments}</span>
                                )}
                                {h._count?.quotes && h._count.quotes > 0 && (
                                    <span className={styles.quoteBadge}>💰 {h._count.quotes}</span>
                                )}
                            </td>
                            <td className={styles.actions}>
                                <Link href={`/admin/hospitals/${h.id}`} className={styles.editBtn}>
                                    <Edit className={styles.icon} /> Edit
                                </Link>
                                <button onClick={() => onDelete(h.id)} className={styles.deleteBtn}>
                                    <Trash2 className={styles.icon} /> Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
