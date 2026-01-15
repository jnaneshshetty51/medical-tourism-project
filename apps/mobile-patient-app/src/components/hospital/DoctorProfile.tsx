import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export interface DoctorReview {
    id: string;
    patientName: string;
    rating: number;
    comment: string;
    date: string;
    treatmentType?: string;
}

interface DoctorProfileProps {
    name: string;
    specialty: string;
    hospital: string;
    experience: number;
    languages: string[];
    bio: string;
    imageUrl?: string;
    expertise: string[];
    rating?: number;
    reviewsCount?: number;
    reviews?: DoctorReview[];
}

export default function DoctorProfile({
    name,
    specialty,
    hospital,
    experience,
    languages,
    bio,
    imageUrl,
    expertise,
    rating,
    reviewsCount,
    reviews
}: DoctorProfileProps) {
    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Header Profile */}
            <View style={styles.header}>
                <View style={styles.imageContainer}>
                    {imageUrl ? (
                        <Image source={{ uri: imageUrl }} style={styles.image} />
                    ) : (
                        <View style={[styles.image, styles.placeholder]}>
                            <Ionicons name="person" size={48} color="#9CA3AF" />
                        </View>
                    )}
                </View>
                <Text style={styles.name}>{name}</Text>
                <Text style={styles.specialty}>{specialty}</Text>
                <Text style={styles.hospital}>{hospital}</Text>
                
                {rating !== undefined && (
                    <View style={styles.ratingContainer}>
                        <View style={styles.ratingStars}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <Ionicons
                                    key={star}
                                    name={star <= Math.round(rating) ? 'star' : 'star-outline'}
                                    size={20}
                                    color="#FFB800"
                                />
                            ))}
                        </View>
                        <Text style={styles.ratingValue}>{rating.toFixed(1)}</Text>
                        {reviewsCount !== undefined && (
                            <Text style={styles.reviewsCount}>({reviewsCount} reviews)</Text>
                        )}
                    </View>
                )}
            </View>

            <View style={styles.statsCard}>
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>{experience} Yrs</Text>
                    <Text style={styles.statLabel}>Experiance</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>{languages.length}</Text>
                    <Text style={styles.statLabel}>Languages</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>1000+</Text>
                    <Text style={styles.statLabel}>Patients</Text>
                </View>
            </View>

            <View style={styles.content}>
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>About</Text>
                    <Text style={styles.bio}>{bio}</Text>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Areas of Expertise</Text>
                    <View style={styles.chipsRow}>
                        {expertise.map((item, index) => (
                            <View key={index} style={styles.chip}>
                                <Text style={styles.chipText}>{item}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Languages Spoken</Text>
                    <Text style={styles.languages}>{languages.join(', ')}</Text>
                </View>

                {/* Reviews */}
                {reviews && reviews.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Patient Reviews</Text>
                        <View style={styles.reviewsList}>
                            {reviews.map((review) => (
                                <View key={review.id} style={styles.reviewItem}>
                                    <View style={styles.reviewHeader}>
                                        <View style={styles.reviewHeaderLeft}>
                                            <Text style={styles.reviewPatientName}>{review.patientName}</Text>
                                            {review.treatmentType && (
                                                <Text style={styles.reviewTreatment}>{review.treatmentType}</Text>
                                            )}
                                        </View>
                                        <View style={styles.reviewRating}>
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <Ionicons
                                                    key={star}
                                                    name={star <= review.rating ? 'star' : 'star-outline'}
                                                    size={14}
                                                    color="#FFB800"
                                                />
                                            ))}
                                        </View>
                                    </View>
                                    <Text style={styles.reviewComment}>{review.comment}</Text>
                                    <Text style={styles.reviewDate}>{review.date}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        backgroundColor: '#fff',
        alignItems: 'center',
        paddingVertical: 32,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 4,
        zIndex: 1,
    },
    imageContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        overflow: 'hidden',
        marginBottom: 16,
        borderWidth: 4,
        borderColor: '#f0f9ff',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    placeholder: {
        backgroundColor: '#E5E7EB',
        justifyContent: 'center',
        alignItems: 'center',
    },
    name: {
        fontSize: 24,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 4,
        textAlign: 'center',
    },
    specialty: {
        fontSize: 16,
        color: '#007AFF',
        fontWeight: '500',
        marginBottom: 4,
        textAlign: 'center',
    },
    hospital: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
    },
    statsCard: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        marginHorizontal: 20,
        marginTop: -24,
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 4,
        zIndex: 2,
        justifyContent: 'space-between',
    },
    statItem: {
        alignItems: 'center',
        flex: 1,
    },
    statValue: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 2,
    },
    statLabel: {
        fontSize: 12,
        color: '#666',
        textTransform: 'uppercase',
        fontWeight: '500',
    },
    divider: {
        width: 1,
        height: '100%',
        backgroundColor: '#f0f0f0',
    },
    content: {
        padding: 20,
        paddingTop: 32,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 12,
    },
    bio: {
        fontSize: 16,
        lineHeight: 24,
        color: '#4b5563',
    },
    chipsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    chip: {
        backgroundColor: '#e0f2fe',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    chipText: {
        color: '#0284c7',
        fontSize: 14,
        fontWeight: '500',
    },
    languages: {
        fontSize: 16,
        color: '#333',
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 12,
    },
    ratingStars: {
        flexDirection: 'row',
        gap: 4,
    },
    ratingValue: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    reviewsCount: {
        fontSize: 14,
        color: '#666',
    },
    reviewsList: {
        gap: 16,
    },
    reviewItem: {
        backgroundColor: '#f8fafc',
        padding: 16,
        borderRadius: 12,
    },
    reviewHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    reviewHeaderLeft: {
        flex: 1,
    },
    reviewPatientName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1a1a1a',
        marginBottom: 4,
    },
    reviewTreatment: {
        fontSize: 12,
        color: '#666',
    },
    reviewRating: {
        flexDirection: 'row',
        gap: 2,
    },
    reviewComment: {
        fontSize: 14,
        color: '#4b5563',
        lineHeight: 20,
        marginBottom: 8,
    },
    reviewDate: {
        fontSize: 12,
        color: '#999',
    },
});
