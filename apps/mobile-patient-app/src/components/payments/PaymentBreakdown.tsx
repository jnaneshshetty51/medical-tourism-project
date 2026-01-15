import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface PaymentBreakdownProps {
    hospitalCharges: number;
    platformFee: number;
    taxes: number;
    total: number;
    currency: string;
}

export default function PaymentBreakdown({
    hospitalCharges,
    platformFee,
    taxes,
    total,
    currency
}: PaymentBreakdownProps) {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Invoice Breakdown</Text>

            <View style={styles.row}>
                <Text style={styles.label}>Hospital & Treatment Charges</Text>
                <Text style={styles.value}>{currency} {hospitalCharges.toLocaleString()}</Text>
            </View>

            <View style={styles.row}>
                <Text style={styles.label}>Platform Facilitation Fee</Text>
                <Text style={styles.value}>{currency} {platformFee.toLocaleString()}</Text>
            </View>

            <View style={styles.row}>
                <Text style={styles.label}>Taxes & VAT</Text>
                <Text style={styles.value}>{currency} {taxes.toLocaleString()}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total Amount</Text>
                <Text style={styles.totalValue}>{currency} {total.toLocaleString()}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 16,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    label: {
        fontSize: 14,
        color: '#666',
    },
    value: {
        fontSize: 14,
        fontWeight: '500',
        color: '#1a1a1a',
    },
    divider: {
        height: 1,
        backgroundColor: '#e5e7eb',
        marginVertical: 12,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    totalValue: {
        fontSize: 18,
        fontWeight: '700',
        color: '#007AFF',
    },
});
