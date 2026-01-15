import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export interface HospitalReview {
    id: string;
    patientName: string;
    rating: number;
    comment: string;
    date: string;
    treatmentType?: string;
}

interface HospitalProfileProps {
    name: string;
    location: string;
    description: string;
    accreditations: string[];
    facilities: string[];
    images: string[];
    stats: {
        beds: number;
        founded: number;
        specialties: number;
    };
    rating?: number;
    reviewsCount?: number;
    successRates?: Array<{
        treatmentType: string;
        rate: number;
        casesCount: number;
    }>;
    reviews?: HospitalReview[];
}

const { width } = Dimensions.get('window');

export default function HospitalProfile({
    name,
    location,
    description,
    accreditations,
    facilities,
    images,
    stats,
    rating,
    reviewsCount,
    successRates,
    reviews
}: HospitalProfileProps) {
    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Hero Image */}
            <View style={styles.heroContainer}>
                <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
                    {images.map((img, index) => (
                        <Image key={index} source={{ uri: img }} style={styles.heroImage} />
                    ))}
                </ScrollView>
                <View style={styles.imageOverlay} />
                <View style={styles.heroContent}>
                    <Text style={styles.name}>{name}</Text>
                    <View style={styles.locationTag}>
                        <Ionicons name="location" size={16} color="#fff" />
                        <Text style={styles.locationText}>{location}</Text>
                    </View>
                </View>
            </View>

            <View style={styles.content}>
                {/* Rating & Stats Row */}
                {rating !== undefined && (
                    <View style={styles.ratingSection}>
                        <View style={styles.ratingContainer}>
                            <Text style={styles.ratingValue}>{rating.toFixed(1)}</Text>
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
                            {reviewsCount !== undefined && (
                                <Text style={styles.reviewsCount}>({reviewsCount} reviews)</Text>
                            )}
                        </View>
                    </View>
                )}

                {/* Stats Row */}
                <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{stats.beds}+</Text>
                        <Text style={styles.statLabel}>Beds</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{stats.founded}</Text>
                        <Text style={styles.statLabel}>Est.</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{stats.specialties}+</Text>
                        <Text style={styles.statLabel}>Specialties</Text>
                    </View>
                </View>

                {/* Success Rates */}
                {successRates && successRates.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Success Rates</Text>
                        <View style={styles.successRatesList}>
                            {successRates.map((item, index) => (
                                <View key={index} style={styles.successRateItem}>
                                    <View style={styles.successRateHeader}>
                                        <Text style={styles.successRateTreatment}>{item.treatmentType}</Text>
                                        <Text style={styles.successRateValue}>{item.rate}%</Text>
                                    </View>
                                    <View style={styles.successRateBar}>
                                        <View
                                            style={[
                                                styles.successRateBarFill,
                                                { width: `${item.rate}%` }
                                            ]}
                                        />
                                    </View>
                                    <Text style={styles.successRateCases}>{item.casesCount} cases</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                {/* Accreditations */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Accreditations</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.badgesRow}>
                        {accreditations.map((acc, index) => (
                            <View key={index} style={styles.badge}>
                                <Ionicons name="shield-checkmark" size={16} color="#007AFF" />
                                <Text style={styles.badgeText}>{acc}</Text>
                            </View>
                        ))}
                    </ScrollView>
                </View>

                {/* Description */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>About</Text>
                    <Text style={styles.description}>{description}</Text>
                </View>

                {/* Facilities */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Key Facilities</Text>
                    <View style={styles.facilitiesGrid}>
                        {facilities.map((facility, index) => (
                            <View key={index} style={styles.facilityItem}>
                                <View style={styles.bullet} />
                                <Text style={styles.facilityText}>{facility}</Text>
                            </View>
                        ))}
                    </View>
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

                {/* Privacy Note */}
                <View style={styles.noteBox}>
                    <Ionicons name="information-circle" size={20} color="#666" />
                    <Text style={styles.noteText}>
                        For appointments or questions, please contact your Case Manager directly through the app.
                    </Text>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    heroContainer: {
        height: 250,
        position: 'relative',
    },
    heroImage: {
        width: width,
        height: 250,
        resizeMode: 'cover',
    },
    imageOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    heroContent: {
        position: 'absolute',
        bottom: 20,
        left: 20,
        right: 20,
    },
    name: {
        fontSize: 28,
        fontWeight: '700',
        color: '#fff',
        marginBottom: 8,
    },
    locationTag: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    locationText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '500',
    },
    content: {
        padding: 24,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        backgroundColor: '#fff',
        marginTop: -20,
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 32,
        marginTop: 8,
    },
    statItem: {
        alignItems: 'center',
        flex: 1,
    },
    statValue: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 12,
        color: '#666',
        textTransform: 'uppercase',
    },
    divider: {
        width: 1,
        height: '100%',
        backgroundColor: '#e5e5e5',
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
    badgesRow: {
        gap: 12,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#eff6ff',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 24,
        gap: 8,
        borderWidth: 1,
        borderColor: '#dbeafe',
    },
    badgeText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#007AFF',
    },
    description: {
        fontSize: 16,
        lineHeight: 24,
        color: '#4b5563',
    },
    facilitiesGrid: {
        gap: 12,
    },
    facilityItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    bullet: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#007AFF',
    },
    facilityText: {
        fontSize: 16,
        color: '#333',
    },
    noteBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8fafc',
        padding: 16,
        borderRadius: 12,
        gap: 12,
        marginVertical: 12,
    },
    noteText: {
        flex: 1,
        fontSize: 14,
        color: '#64748b',
        lineHeight: 20,
    },
    ratingSection: {
        marginBottom: 24,
        paddingBottom: 24,
        borderBottomWidth: 1,
        borderBottomColor: '#e5e5e5',
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    ratingValue: {
        fontSize: 32,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    ratingStars: {
        flexDirection: 'row',
        gap: 4,
    },
    reviewsCount: {
        fontSize: 14,
        color: '#666',
        marginLeft: 'auto',
    },
    successRatesList: {
        gap: 16,
    },
    successRateItem: {
        backgroundColor: '#f8fafc',
        padding: 16,
        borderRadius: 12,
    },
    successRateHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    successRateTreatment: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1a1a1a',
    },
    successRateValue: {
        fontSize: 18,
        fontWeight: '700',
        color: '#34C759',
    },
    successRateBar: {
        height: 8,
        backgroundColor: '#e5e5e5',
        borderRadius: 4,
        overflow: 'hidden',
        marginBottom: 6,
    },
    successRateBarFill: {
        height: '100%',
        backgroundColor: '#34C759',
        borderRadius: 4,
    },
    successRateCases: {
        fontSize: 12,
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
