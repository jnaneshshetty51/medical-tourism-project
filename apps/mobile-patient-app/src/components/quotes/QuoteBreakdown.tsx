import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface CostItem {
    label: string;
    amount: number;
}

interface QuoteBreakdownProps {
    items: CostItem[];
    totalMin: number;
    totalMax: number;
    currency: string;
}

export default function QuoteBreakdown({ items, totalMin, totalMax, currency }: QuoteBreakdownProps) {
    const [expanded, setExpanded] = useState(true);

    return (
        <View style={styles.card}>
            <TouchableOpacity
                style={styles.header}
                onPress={() => setExpanded(!expanded)}
                activeOpacity={0.7}
            >
                <View>
                    <Text style={styles.title}>Estimated Cost</Text>
                    <Text style={styles.totalRange}>
                        {currency} {totalMin.toLocaleString()} - {totalMax.toLocaleString()}
                    </Text>
                </View>
                <Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={24} color="#666" />
            </TouchableOpacity>

            {expanded && (
                <View style={styles.content}>
                    <View style={styles.divider} />
                    {items.map((item, index) => (
                        <View key={index} style={styles.row}>
                            <Text style={styles.label}>{item.label}</Text>
                            <Text style={styles.amount}>{currency} {item.amount.toLocaleString()}</Text>
                        </View>
                    ))}
                    <View style={styles.hintContainer}>
                        <Ionicons name="information-circle-outline" size={16} color="#666" />
                        <Text style={styles.hintText}>Final bill may vary based on actual complications or extra stay.</Text>
                    </View>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: {
        fontSize: 14,
        color: '#666',
        marginBottom: 4,
        fontWeight: '500',
    },
    totalRange: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    content: {
        marginTop: 8,
    },
    divider: {
        height: 1,
        backgroundColor: '#f0f0f0',
        marginVertical: 12,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    label: {
        fontSize: 15,
        color: '#4b5563',
    },
    amount: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1f2937',
    },
    hintContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 12,
        padding: 12,
        backgroundColor: '#f8fafc',
        borderRadius: 8,
        gap: 8,
    },
    hintText: {
        fontSize: 12,
        color: '#64748b',
        flex: 1,
    },
});
