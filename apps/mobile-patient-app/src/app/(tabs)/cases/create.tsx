import { View, StyleSheet, ScrollView, Platform, KeyboardAvoidingView, Alert } from 'react-native';
import { Text, TextInput, Button, HelperText, useTheme, Surface, IconButton } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ScreenWrapper } from '../../../components/ScreenWrapper';
import { caseService } from '../../../services/caseService';
import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';

const schema = z.object({
    treatmentType: z.string().min(3, 'Treatment type is required'),
    description: z.string().min(10, 'Please provide more details about your condition'),
});

type FormData = z.infer<typeof schema>;

export default function CreateCaseScreen() {
    const router = useRouter();
    const theme = useTheme();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
        resolver: zodResolver(schema),
        defaultValues: {
            treatmentType: '',
            description: '',
        },
    });

    const onSubmit = async (data: FormData) => {
        setIsSubmitting(true);
        try {
            await caseService.createCase(data);
            router.replace('/(tabs)/cases');
        } catch (error: any) {
            Alert.alert('Error', error?.message || 'Failed to create case. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <ScreenWrapper style={{ padding: 0 }}>
            {/* Header with Title and Back Button */}
            <Surface style={styles.headerContainer} elevation={0}>
                <LinearGradient
                    colors={[theme.colors.primary, '#002E1A']}
                    style={styles.headerGradient}
                >
                    <IconButton
                        icon="arrow-left"
                        iconColor={theme.colors.primary}
                        containerColor="white"
                        onPress={() => router.back()}
                        style={{ alignSelf: 'flex-start', marginLeft: -4 }}
                    />
                    <Text variant="headlineMedium" style={{ color: 'white', fontWeight: 'bold', marginTop: 16 }}>New Case Request</Text>
                    <Text variant="bodyMedium" style={{ color: 'rgba(255,255,255,0.7)', marginTop: 8 }}>
                        Tell us about your medical needs. Our coordinators will review your case and connect you with top specialists.
                    </Text>
                </LinearGradient>
            </Surface>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.form} showsVerticalScrollIndicator={false}>
                    <Surface style={styles.card} elevation={2}>
                        <View style={styles.inputContainer}>
                            <Controller
                                control={control}
                                name="treatmentType"
                                render={({ field: { onChange, onBlur, value } }) => (
                                    <TextInput
                                        label="Treatment Required"
                                        placeholder="e.g. Knee Replacement"
                                        onBlur={onBlur}
                                        onChangeText={onChange}
                                        value={value}
                                        mode="outlined"
                                        error={!!errors.treatmentType}
                                        left={<TextInput.Icon icon="medical-bag" />}
                                    />
                                )}
                            />
                            <HelperText type="error" visible={!!errors.treatmentType}>
                                {errors.treatmentType?.message}
                            </HelperText>
                        </View>

                        <View style={[styles.inputContainer, { marginTop: 0 }]}>
                            <Controller
                                control={control}
                                name="description"
                                render={({ field: { onChange, onBlur, value } }) => (
                                    <TextInput
                                        label="Medical Details"
                                        placeholder="Describe your current condition, symptoms, and any specific requirements..."
                                        onBlur={onBlur}
                                        onChangeText={onChange}
                                        value={value}
                                        mode="outlined"
                                        multiline
                                        numberOfLines={8}
                                        error={!!errors.description}
                                        style={{ minHeight: 120 }}
                                    />
                                )}
                            />
                            <HelperText type="error" visible={!!errors.description}>
                                {errors.description?.message}
                            </HelperText>
                        </View>

                        <Button
                            mode="contained"
                            onPress={handleSubmit(onSubmit)}
                            loading={isSubmitting}
                            disabled={isSubmitting}
                            style={styles.button}
                            contentStyle={{ height: 50 }}
                            icon="send"
                        >
                            Submit Request
                        </Button>
                    </Surface>
                </ScrollView>
            </KeyboardAvoidingView>
        </ScreenWrapper>
    );
}

const styles = StyleSheet.create({
    headerContainer: {
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
        backgroundColor: 'white',
        zIndex: 1,
        marginBottom: -24,
    },
    headerGradient: {
        padding: 24,
        paddingTop: 48,
        paddingBottom: 48,
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
        overflow: 'hidden',
    },
    form: {
        padding: 20,
        paddingTop: 40,
        paddingBottom: 40,
    },
    card: {
        padding: 20,
        backgroundColor: 'white',
        borderRadius: 16,
    },
    inputContainer: {
        marginBottom: 8,
    },
    button: {
        marginTop: 24,
        borderRadius: 12,
    },
});
