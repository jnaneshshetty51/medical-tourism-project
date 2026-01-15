import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface QuoteInclusionsProps {
    inclusions: string[];
    exclusions: string[];
}

export default function QuoteInclusions({ inclusions, exclusions }: QuoteInclusionsProps) {
    return (
        <View style={styles.container}>
            {/* Inclusions */}
            <View style={styles.card}>
                <Text style={[styles.title, styles.greenText]}>Inclusions</Text>
                <View style={styles.list}>
                    {inclusions.map((item, index) => (
                        <View key={index} style={styles.item}>
                            <View style={[styles.iconBox, styles.greenIcon]}>
                                <Ionicons name="checkmark" size={14} color="#16a34a" />
                            </View>
                            <Text style={styles.text}>{item}</Text>
                        </View>
                    ))}
                </View>
            </View>

            {/* Exclusions */}
            <View style={styles.card}>
                <Text style={[styles.title, styles.redText]}>Exclusions</Text>
                <View style={styles.list}>
                    {exclusions.map((item, index) => (
                        <View key={index} style={styles.item}>
                            <View style={[styles.iconBox, styles.redIcon]}>
                                <Ionicons name="close" size={14} color="#dc2626" />
                            </View>
                            <Text style={styles.text}>{item}</Text>
                        </View>
                    ))}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 1,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 16,
    },
    greenText: {
        color: '#16a34a',
    },
    redText: {
        color: '#dc2626',
    },
    list: {
        gap: 12,
    },
    item: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
    },
    iconBox: {
        width: 20,
        height: 20,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 2,
    },
    greenIcon: {
        backgroundColor: '#dcfce7',
    },
    redIcon: {
        backgroundColor: '#fee2e2',
    },
    text: {
        fontSize: 14,
        color: '#374151',
        flex: 1,
        lineHeight: 20,
    },
});
