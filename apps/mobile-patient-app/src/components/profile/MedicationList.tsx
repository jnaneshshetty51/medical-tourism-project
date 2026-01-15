import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface MedicationListProps {
    type: 'medication' | 'allergy';
    items: string[];
    onUpdate: (items: string[]) => void;
}

export default function MedicationList({ type, items: initialItems, onUpdate }: MedicationListProps) {
    const [items, setItems] = useState<string[]>(initialItems);
    const [newItem, setNewItem] = useState('');
    const [isAdding, setIsAdding] = useState(false);

    const handleAdd = () => {
        if (newItem.trim()) {
            const updated = [...items, newItem.trim()];
            setItems(updated);
            onUpdate(updated);
            setNewItem('');
            setIsAdding(false);
        }
    };

    const handleRemove = (index: number) => {
        const updated = items.filter((_, i) => i !== index);
        setItems(updated);
        onUpdate(updated);
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>
                    {type === 'medication' ? 'Current Medications' : 'Allergies'}
                </Text>
                <TouchableOpacity onPress={() => setIsAdding(!isAdding)}>
                    <Ionicons name={isAdding ? "close-circle" : "add-circle"} size={24} color="#007AFF" />
                </TouchableOpacity>
            </View>

            {isAdding && (
                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.input}
                        placeholder={`Add ${type === 'medication' ? 'medication' : 'allergy'}...`}
                        value={newItem}
                        onChangeText={setNewItem}
                        autoFocus
                    />
                    <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
                        <Text style={styles.addButtonText}>Add</Text>
                    </TouchableOpacity>
                </View>
            )}

            {items.length === 0 ? (
                <Text style={styles.emptyText}>No {type === 'medication' ? 'medications' : 'allergies'} listed</Text>
            ) : (
                <View style={styles.list}>
                    {items.map((item, index) => (
                        <View key={index} style={styles.item}>
                            <View style={styles.itemContent}>
                                <Ionicons
                                    name={type === 'medication' ? "medkit-outline" : "alert-circle-outline"}
                                    size={20}
                                    color={type === 'medication' ? "#34C759" : "#FF3B30"}
                                />
                                <Text style={styles.itemText}>{item}</Text>
                            </View>
                            <TouchableOpacity onPress={() => handleRemove(index)}>
                                <Ionicons name="trash-outline" size={18} color="#999" />
                            </TouchableOpacity>
                        </View>
                    ))}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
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
        marginBottom: 12,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    inputContainer: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 16,
    },
    input: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        padding: 10,
        borderRadius: 8,
        fontSize: 14,
    },
    addButton: {
        backgroundColor: '#007AFF',
        justifyContent: 'center',
        paddingHorizontal: 16,
        borderRadius: 8,
    },
    addButtonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 14,
    },
    emptyText: {
        color: '#999',
        fontSize: 14,
        fontStyle: 'italic',
        textAlign: 'center',
        paddingVertical: 8,
    },
    list: {
        gap: 8,
    },
    item: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
        paddingHorizontal: 12,
        backgroundColor: '#f8fafc',
        borderRadius: 8,
    },
    itemContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    itemText: {
        fontSize: 14,
        color: '#333',
        fontWeight: '500',
    },
});
