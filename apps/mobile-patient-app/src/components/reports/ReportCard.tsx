import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ReportCardProps {
    id: string;
    name: string;
    date: string;
    type: string;
    hasConsent: boolean;
    onConsentChange: (id: string, value: boolean) => void;
    onView: (id: string) => void;
}

export default function ReportCard({
    id,
    name,
    date,
    type,
    hasConsent: initialConsent,
    onConsentChange,
    onView
}: ReportCardProps) {
    const [hasConsent, setHasConsent] = useState(initialConsent);

    const handleConsentToggle = (value: boolean) => {
        setHasConsent(value);
        onConsentChange(id, value);
    };

    const getIcon = (itemType: string) => {
        if (itemType.includes('pdf')) return 'document-text';
        if (itemType.includes('image')) return 'image';
        return 'document';
    };

    return (
        <View style={styles.container}>
            <TouchableOpacity style={styles.mainInfo} onPress={() => onView(id)}>
                <View style={styles.iconContainer}>
                    <Ionicons name={getIcon(type)} size={24} color="#007AFF" />
                </View>
                <View style={styles.textInfo}>
                    <Text style={styles.name} numberOfLines={1}>{name}</Text>
                    <Text style={styles.date}>{date}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </TouchableOpacity>

            <View style={styles.footer}>
                <View style={styles.consentInfo}>
                    <Ionicons
                        name={hasConsent ? "lock-open" : "lock-closed"}
                        size={16}
                        color={hasConsent ? "#34C759" : "#666"}
                    />
                    <Text style={styles.consentText}>
                        {hasConsent ? "Visible to Medical Team" : "Private - Only Me"}
                    </Text>
                </View>
                <Switch
                    value={hasConsent}
                    onValueChange={handleConsentToggle}
                    trackColor={{ false: '#e9e9ea', true: '#34C759' }}
                    ios_backgroundColor="#e9e9ea"
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
        borderRadius: 12,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    mainInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        gap: 12,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: '#eff6ff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    textInfo: {
        flex: 1,
    },
    name: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1a1a1a',
        marginBottom: 4,
    },
    date: {
        fontSize: 12,
        color: '#666',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#f8fafc',
        borderBottomLeftRadius: 12,
        borderBottomRightRadius: 12,
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
    },
    consentInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    consentText: {
        fontSize: 12,
        fontWeight: '500',
        color: '#666',
    },
});
