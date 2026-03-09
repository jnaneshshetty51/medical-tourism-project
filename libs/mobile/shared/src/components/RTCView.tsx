/**
 * Safe RTCView Wrapper
 * Handles missing native modules gracefully for Expo Go
 */

import React from 'react';
// @ts-ignore
import { View, Text, StyleSheet } from 'react-native';

let RTCView: any = null;
try {
    // Use require to avoid top-level import crash
    const WebRTC = require('react-native-webrtc');
    RTCView = WebRTC.RTCView;
} catch (e) {
    // Graceful fallback is handled in the component
}

export interface SafeRTCViewProps {
    streamURL: string;
    style?: any;
    objectFit?: 'cover' | 'contain';
    mirror?: boolean;
}

export const SafeRTCView: React.FC<SafeRTCViewProps> = (props) => {
    if (!RTCView) {
        return (
            <View style={[styles.fallback, props.style]}>
                <Text style={styles.fallbackText}>Video Preview</Text>
                <Text style={styles.subText}>(Native WebRTC not available)</Text>
            </View>
        );
    }

    return <RTCView {...props} />;
};

const styles = StyleSheet.create({
    fallback: {
        backgroundColor: '#2a2a2a',
        justifyContent: 'center',
        alignItems: 'center',
    },
    fallbackText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    subText: {
        color: '#666',
        fontSize: 10,
        marginTop: 4,
    },
});
