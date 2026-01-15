import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface PaymentMethodSelectorProps {
    selectedMethod: string;
    onSelect: (method: string) => void;
}

export default function PaymentMethodSelector({ selectedMethod, onSelect }: PaymentMethodSelectorProps) {
    const methods = [
        { id: 'card', name: 'Credit / Debit Card', icon: 'card-outline' },
        { id: 'bank', name: 'Bank Transfer', icon: 'business-outline' },
        { id: 'insurance', name: 'Insurance Provider', icon: 'shield-checkmark-outline' },
    ];

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Payment Method</Text>

            {methods.map((method) => (
                <TouchableOpacity
                    key={method.id}
                    style={[
                        styles.methodItem,
                        selectedMethod === method.id && styles.selectedItem
                    ]}
                    onPress={() => onSelect(method.id)}
                    activeOpacity={0.8}
                >
                    <View style={styles.iconBox}>
                        <Ionicons name={method.icon as any} size={20} color={selectedMethod === method.id ? '#007AFF' : '#666'} />
                    </View>
                    <Text style={[
                        styles.methodName,
                        selectedMethod === method.id && styles.selectedText
                    ]}>
                        {method.name}
                    </Text>
                    {selectedMethod === method.id && (
                        <Ionicons name="checkmark-circle" size={20} color="#007AFF" />
                    )}
                </TouchableOpacity>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 24,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 12,
    },
    methodItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#eee',
    },
    selectedItem: {
        borderColor: '#007AFF',
        backgroundColor: '#eff6ff',
    },
    iconBox: {
        marginRight: 12,
    },
    methodName: {
        flex: 1,
        fontSize: 15,
        color: '#333',
        fontWeight: '500',
    },
    selectedText: {
        color: '#007AFF',
        fontWeight: '600',
    },
});
