import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme, colors } from '@theme';

interface ActionWidgetProps {
    title: string;
    description: string;
    actionLabel: string;
    onPress: () => void;
    type?: 'urgent' | 'info' | 'success';
}

export default function ActionWidget({
    title,
    description,
    actionLabel,
    onPress,
    type = 'urgent'
}: ActionWidgetProps) {
    const getColors = () => {
        switch (type) {
            case 'urgent':
                return {
                    bg: '#fff',
                    border: theme.colors.error,
                    icon: theme.colors.error,
                    btn: theme.colors.error,
                    iconBg: theme.colors.error + '15',
                };
            case 'success':
                return {
                    bg: '#fff',
                    border: theme.colors.status.success,
                    icon: theme.colors.status.success,
                    btn: theme.colors.status.success,
                    iconBg: theme.colors.status.success + '15',
                };
            case 'info':
            default:
                return {
                    bg: '#fff',
                    border: theme.colors.primary,
                    icon: theme.colors.primary,
                    btn: theme.colors.primary,
                    iconBg: colors.primary.subtle,
                };
        }
    };

    const actionColors = getColors();

    return (
        <View style={[styles.container, { borderLeftColor: actionColors.border }]}>
            <View style={styles.header}>
                <View style={[styles.iconBox, { backgroundColor: actionColors.iconBg }]}>
                    <Ionicons
                        name={type === 'urgent' ? 'alert-circle' : type === 'success' ? 'checkmark-circle' : 'information-circle'}
                        size={26}
                        color={actionColors.icon}
                    />
                </View>
                <View style={styles.content}>
                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.description}>{description}</Text>
                </View>
            </View>

            <TouchableOpacity
                style={[styles.button, { backgroundColor: actionColors.btn }]}
                onPress={onPress}
                activeOpacity={0.8}
            >
                <Text style={styles.buttonText}>{actionLabel}</Text>
                <Ionicons name="arrow-forward" size={18} color="#fff" />
            </TouchableOpacity>
        </View >
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        borderLeftWidth: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 3,
        borderWidth: 1,
        borderRightWidth: 1,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: theme.colors.elevation.level2,
    },
    header: {
        flexDirection: 'row',
        marginBottom: 18,
        gap: 14,
    },
    iconBox: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        flex: 1,
    },
    title: {
        fontSize: 17,
        fontWeight: '700',
        color: theme.colors.text.primary,
        marginBottom: 6,
        lineHeight: 22,
    },
    description: {
        fontSize: 14,
        color: theme.colors.text.secondary,
        lineHeight: 20,
    },
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        borderRadius: 12,
        gap: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    buttonText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '700',
        letterSpacing: 0.3,
    },
});
