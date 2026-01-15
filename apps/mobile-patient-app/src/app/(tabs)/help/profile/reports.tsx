/**
 * Patient App - Medical Reports Screen
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import ReportCard from '@components/reports/ReportCard';
import EmptyState from '@components/common/EmptyState';

export default function MedicalReportsScreen() {
    const [filter, setFilter] = useState('All');

    // Mock Reports Data
    const [reports, setReports] = useState([
        { id: '1', name: 'Blood Test Results.pdf', date: 'Jan 10, 2026', type: 'application/pdf', hasConsent: true, category: 'Lab Report' },
        { id: '2', name: 'MRI Scan Knee.jpg', date: 'Dec 15, 2025', type: 'image/jpeg', hasConsent: true, category: 'Scan' },
        { id: '3', name: 'Vaccination History.pdf', date: 'Nov 01, 2025', type: 'application/pdf', hasConsent: false, category: 'Other' },
        { id: '4', name: 'Prescription - Cardiology.pdf', date: 'Oct 20, 2025', type: 'application/pdf', hasConsent: true, category: 'Prescription' },
    ]);

    const handleConsentChange = (id: string, value: boolean) => {
        setReports(reports.map(r => r.id === id ? { ...r, hasConsent: value } : r));
        Alert.alert(
            value ? "Consent Granted" : "Consent Revoked",
            value
                ? "This document is now visible to your medical team."
                : "This document is now private and hidden from your medical team."
        );
    };

    const handleUpload = () => {
        Alert.alert("Upload Request", "This feature will open the document picker.");
    };

    const filteredReports = filter === 'All'
        ? reports
        : reports.filter(r => r.category === filter);

    const filters = ['All', 'Lab Report', 'Scan', 'Prescription'];

    return (
        <View style={styles.container}>
            <Stack.Screen options={{
                title: 'Medical Records',
                headerRight: () => (
                    <TouchableOpacity onPress={handleUpload}>
                        <Ionicons name="add" size={24} color="#007AFF" />
                    </TouchableOpacity>
                )
            }} />

            <View style={styles.filterContainer}>
                <FlatList
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    data={filters}
                    keyExtractor={(item) => item}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={[styles.filterChip, filter === item && styles.activeChip]}
                            onPress={() => setFilter(item)}
                        >
                            <Text style={[styles.filterText, filter === item && styles.activeFilterText]}>
                                {item}
                            </Text>
                        </TouchableOpacity>
                    )}
                    contentContainerStyle={styles.filterContent}
                />
            </View>

            <FlatList
                data={filteredReports}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <ReportCard
                        id={item.id}
                        name={item.name}
                        date={item.date}
                        type={item.type}
                        hasConsent={item.hasConsent}
                        onConsentChange={handleConsentChange}
                        onView={(id) => console.log('View', id)}
                    />
                )}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <EmptyState
                        icon="document-text-outline"
                        title="No Medical Reports"
                        description="Upload your medical reports, test results, and health records to keep them organized"
                        actionLabel="Upload Report"
                        onAction={handleUpload}
                        tips={['Keep your medical history organized', 'Accepted formats: PDF, JPG, PNG']}
                    />
                }
            />

            <TouchableOpacity style={styles.uploadFab} onPress={handleUpload}>
                <Ionicons name="cloud-upload" size={24} color="#fff" />
                <Text style={styles.uploadText}>Upload Report</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    filterContainer: {
        backgroundColor: '#fff',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    filterContent: {
        paddingHorizontal: 16,
        gap: 8,
    },
    filterChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#f5f5f5',
        marginRight: 8,
    },
    activeChip: {
        backgroundColor: '#007AFF',
    },
    filterText: {
        fontSize: 14,
        color: '#666',
        fontWeight: '500',
    },
    activeFilterText: {
        color: '#fff',
    },
    list: {
        padding: 16,
        paddingBottom: 80,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        marginTop: 12,
        fontSize: 16,
        color: '#999',
    },
    uploadFab: {
        position: 'absolute',
        bottom: 24,
        right: 24,
        backgroundColor: '#007AFF',
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 24,
        gap: 8,
        shadowColor: '#007AFF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    uploadText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
