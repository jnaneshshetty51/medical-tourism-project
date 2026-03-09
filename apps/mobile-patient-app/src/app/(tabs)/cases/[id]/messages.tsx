import { View, StyleSheet, FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, TextInput, IconButton, Surface, useTheme, Avatar } from 'react-native-paper';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { messagingService } from '../../../../services/messagingService';
import { useState, useRef, useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';

export default function MessagesScreen() {
    const { id, coordinator } = useLocalSearchParams();
    const caseId = id as string;
    const coordinatorName = (coordinator as string) || 'Care Coordinator';
    const theme = useTheme();
    const router = useRouter();
    const [text, setText] = useState('');
    const flatListRef = useRef<FlatList>(null);
    const queryClient = useQueryClient();

    const { data: messages } = useQuery({
        queryKey: ['messages', caseId],
        queryFn: () => messagingService.getMessages(caseId),
        refetchInterval: 5000,
    });

    const mutation = useMutation({
        mutationFn: (newText: string) => messagingService.sendMessage(caseId, newText),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['messages', caseId] });
            setText('');
        },
    });

    const handleSend = () => {
        if (text.trim()) {
            mutation.mutate(text);
        }
    };

    useEffect(() => {
        if (messages && messages.length > 0) {
            setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
        }
    }, [messages]);

    const renderMessage = ({ item }: { item: any }) => {
        const isMe = item.sender === 'patient';
        return (
            <View style={[
                styles.messageContainer,
                isMe ? styles.myMessageContainer : styles.theirMessageContainer
            ]}>
                {!isMe && (
                    <Avatar.Icon size={32} icon="account" style={{ marginRight: 8, alignSelf: 'flex-end', backgroundColor: theme.colors.secondaryContainer }} color={theme.colors.secondary} />
                )}
                <Surface style={[
                    styles.messageBubble,
                    isMe ?
                        { backgroundColor: theme.colors.primary, borderBottomRightRadius: 2 } :
                        { backgroundColor: 'white', borderBottomLeftRadius: 2 }
                ]} elevation={1}>
                    <Text style={{ color: isMe ? 'white' : '#333', fontSize: 16 }}>{item.text}</Text>
                    <Text variant="labelSmall" style={{
                        alignSelf: 'flex-end',
                        marginTop: 4,
                        color: isMe ? 'rgba(255,255,255,0.7)' : '#999',
                        fontSize: 10
                    }}>
                        {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                </Surface>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Premium Gradient Header */}
            <Surface style={styles.headerContainer} elevation={4}>
                <LinearGradient
                    colors={[theme.colors.primary, '#002E1A']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.headerGradient}
                >
                    <IconButton icon="arrow-left" iconColor="white" onPress={() => router.back()} style={{ marginLeft: -8 }} />
                    <View style={{ flex: 1, marginLeft: 8 }}>
                        <Text variant="titleMedium" style={{ color: 'white', fontWeight: 'bold' }}>{coordinatorName}</Text>
                        <Text variant="labelMedium" style={{ color: theme.colors.secondaryContainer }}>Case #{caseId}</Text>
                    </View>
                    <IconButton icon="dots-vertical" iconColor="white" />
                </LinearGradient>
            </Surface>

            <FlatList
                ref={flatListRef}
                data={messages}
                keyExtractor={(item) => item.id}
                renderItem={renderMessage}
                contentContainerStyle={styles.list}
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
            >
                <Surface style={styles.inputContainer} elevation={4}>
                    <TextInput
                        mode="outlined"
                        placeholder="Type a message..."
                        value={text}
                        onChangeText={setText}
                        style={styles.input}
                        outlineStyle={{ borderRadius: 24, borderColor: 'transparent' }}
                        right={
                            <TextInput.Icon
                                icon="send"
                                color={theme.colors.primary}
                                onPress={handleSend}
                                disabled={!text.trim() || mutation.isPending}
                            />
                        }
                        onSubmitEditing={handleSend}
                    />
                </Surface>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f2f2f5',
    },
    headerContainer: {
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        backgroundColor: 'white',
        zIndex: 1,
    },
    headerGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: Platform.OS === 'ios' ? 50 : 10,
        paddingBottom: 16,
        paddingHorizontal: 16,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        overflow: 'hidden',
    },
    list: {
        padding: 16,
        paddingBottom: 20,
    },
    messageContainer: {
        flexDirection: 'row',
        marginBottom: 16,
        maxWidth: '85%',
    },
    myMessageContainer: {
        alignSelf: 'flex-end',
        justifyContent: 'flex-end',
    },
    theirMessageContainer: {
        alignSelf: 'flex-start',
    },
    messageBubble: {
        padding: 12,
        paddingHorizontal: 16,
        borderRadius: 20,
        maxWidth: '100%',
    },
    inputContainer: {
        padding: 12,
        paddingBottom: Platform.OS === 'ios' ? 30 : 12,
        backgroundColor: 'white',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
    },
    input: {
        backgroundColor: '#f8f8f8',
        borderRadius: 24,
        maxHeight: 100,
    },
});
