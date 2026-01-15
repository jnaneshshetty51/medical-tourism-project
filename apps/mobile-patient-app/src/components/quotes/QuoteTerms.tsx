import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface QuoteTermsProps {
    policy: string;
}

export default function QuoteTerms({ policy }: QuoteTermsProps) {
    const [expanded, setExpanded] = useState(false);

    return (
        <View style={styles.container}>
            <TouchableOpacity
                style={styles.header}
                onPress={() => setExpanded(!expanded)}
                activeOpacity={0.7}
            >
                <Ionicons name="shield-checkmark-outline" size={20} color="#666" />
                <Text style={styles.title}>Refund & Cancellation Policy</Text>
                <Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={20} color="#666" />
            </TouchableOpacity>

            {expanded && (
                <View style={styles.content}>
                    <Text style={styles.text}>{policy}</Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#f9fafb',
        borderRadius: 12,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#e5e7eb',
        overflow: 'hidden',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        gap: 12,
    },
    title: {
        flex: 1,
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
    },
    content: {
        padding: 16,
        paddingTop: 0,
        borderTopWidth: 1,
        borderTopColor: '#f3f4f6',
        paddingTop: 12,
    },
    text: {
        fontSize: 14,
        color: '#4b5563',
        lineHeight: 22,
    },
});
