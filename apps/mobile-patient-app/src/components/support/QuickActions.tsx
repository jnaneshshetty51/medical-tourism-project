import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';

interface QuickActionsProps {
    onActionSelect: (message: string) => void;
}

export default function QuickActions({ onActionSelect }: QuickActionsProps) {
    const actions = [
        { label: 'Request Bill', message: 'I would like to request my current bill breakdown.' },
        { label: 'Where is my driver?', message: 'Can you please check the status of my pickup driver?' },
        { label: 'Insurance Query', message: 'I have a question regarding my insurance coverage.' },
        { label: 'Dietary Request', message: 'I have a specific dietary requirement.' },
        { label: 'Appointment Status', message: 'Please confirm the status of my next appointment.' },
    ];

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Quick Actions</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
                {actions.map((action, index) => (
                    <TouchableOpacity
                        key={index}
                        style={styles.chip}
                        onPress={() => onActionSelect(action.message)}
                    >
                        <Text style={styles.chipText}>{action.label}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 8,
    },
    title: {
        fontSize: 12,
        color: '#666',
        marginLeft: 16,
        marginBottom: 8,
        fontWeight: '600',
    },
    scroll: {
        paddingHorizontal: 16,
        gap: 8,
    },
    chip: {
        backgroundColor: '#fff',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#e5e7eb',
    },
    chipText: {
        fontSize: 13,
        color: '#374151',
        fontWeight: '500',
    },
});
