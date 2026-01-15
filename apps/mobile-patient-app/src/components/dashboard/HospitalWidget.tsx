import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { theme, colors } from '@theme';

interface HospitalProps {
    caseId?: string;
    hospitalName: string;
    hospitalImage?: string;
    location?: string;
    rating?: number;
    doctorName?: string;
    specialty?: string;
}

export default function HospitalWidget({
    caseId,
    hospitalName,
    hospitalImage,
    location,
    rating,
    doctorName = 'Dr. Not Assigned',
    specialty = 'General',
}: HospitalProps) {
    const router = useRouter();

    const handleHospitalPress = () => {
        if (caseId) {
            router.push(`/(tabs)/journey/case/${caseId}/hospital`);
        }
    };

    const handleDoctorPress = () => {
        if (caseId) {
            router.push(`/(tabs)/journey/case/${caseId}/doctor`);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.heading}>Selected Facility</Text>

            <TouchableOpacity style={styles.card} onPress={handleHospitalPress} activeOpacity={0.9}>
                <View style={styles.imageContainer}>
                    {hospitalImage ? (
                        <Image source={{ uri: hospitalImage }} style={styles.image} />
                    ) : (
                        <View style={[styles.image, styles.placeholderImage]}>
                            <Ionicons name="business" size={48} color="#9CA3AF" />
                        </View>
                    )}
                    {rating !== undefined && (
                        <View style={styles.ratingBadge}>
                            <Ionicons name="star" size={12} color="#FBBF24" />
                            <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
                        </View>
                    )}
                </View>

                <View style={styles.content}>
                    <Text style={styles.hospitalName} numberOfLines={1}>{hospitalName}</Text>
                    {location && (
                        <View style={styles.row}>
                            <Ionicons name="location" size={14} color="#666" />
                            <Text style={styles.locationText}>{location}</Text>
                        </View>
                    )}

                    <TouchableOpacity style={styles.doctorInfo} onPress={handleDoctorPress}>
                        {/* Wrap doctor info in Touchable for Doctor Profile */}
                        <View style={styles.doctorIcon}>
                            <Ionicons name="medkit" size={14} color="#007AFF" />
                        </View>
                        <View>
                            <Text style={styles.doctorLabel}>Treating Physician</Text>
                            <Text style={styles.doctorName}>{doctorName}</Text>
                            <Text style={styles.specialty}>{specialty}</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={16} color="#ccc" style={{ marginLeft: 'auto' }} />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.detailsButton} onPress={handleHospitalPress}>
                        <Text style={[styles.detailsButtonText, { color: theme.colors.primary }]}>View Details</Text>
                        <Ionicons name="chevron-forward" size={14} color={theme.colors.primary} />
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
    },
    heading: {
        fontSize: 20,
        fontWeight: '700',
        color: theme.colors.text.primary,
        marginBottom: 12,
        marginLeft: 4,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 3,
        borderWidth: 1,
        borderColor: theme.colors.elevation.level2,
    },
    imageContainer: {
        height: 140,
        position: 'relative',
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    placeholderImage: {
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
    },
    ratingBadge: {
        position: 'absolute',
        top: 12,
        right: 12,
        backgroundColor: '#fff',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    ratingText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    content: {
        padding: 16,
    },
    hospitalName: {
        fontSize: 19,
        fontWeight: '700',
        color: theme.colors.text.primary,
        marginBottom: 4,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 16,
    },
    locationText: {
        fontSize: 14,
        color: theme.colors.text.secondary,
        fontWeight: '500',
    },
    doctorInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8fafc',
        padding: 12,
        borderRadius: 12,
        gap: 12,
        marginBottom: 12,
    },
    doctorIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#eff6ff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    doctorLabel: {
        fontSize: 11,
        color: '#64748b',
        textTransform: 'uppercase',
        fontWeight: '600',
    },
    doctorName: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    specialty: {
        fontSize: 12,
        color: '#666',
    },
    detailsButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 4,
    },
    detailsButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#007AFF',
        marginRight: 4,
    }
});
