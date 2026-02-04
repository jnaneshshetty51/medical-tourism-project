import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { Text, Card, Button, useTheme, Surface, IconButton } from 'react-native-paper';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { paymentService } from '../../services/paymentService';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';

export default function PaymentsScreen() {
    const theme = useTheme();
    // Mock case ID
    const caseId = '1';

    const { data: payments } = useQuery({
        queryKey: ['payments', caseId],
        queryFn: () => paymentService.getPayments(caseId),
    });

    const handlePay = (paymentId: string) => {
        // Implement payment flow (e.g. Stripe sheet)
        Alert.alert('Payment Initialization', 'This will launch the secure payment gateway.');
    };

    const RenderPaymentItem = ({ item }: { item: any }) => (
        <Surface style={styles.paymentCard} elevation={1}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Surface style={[styles.iconBox, { backgroundColor: item.status === 'Completed' ? '#E8F5E9' : '#FFF3E0' }]} elevation={0}>
                        <IconButton
                            icon={item.status === 'Completed' ? 'check-circle' : 'clock-outline'}
                            iconColor={item.status === 'Completed' ? theme.colors.success : theme.colors.warning}
                            size={20}
                        />
                    </Surface>
                    <View style={{ marginLeft: 12 }}>
                        <Text variant="titleSmall" style={{ fontWeight: 'bold' }}>{item.description}</Text>
                        <Text variant="bodySmall" style={{ color: theme.colors.outline }}>
                            Invocation Date: {new Date(item.date).toLocaleDateString()}
                        </Text>
                    </View>
                </View>
                <Text variant="titleLarge" style={{ fontWeight: 'bold', color: theme.colors.primary }}>
                    {item.currency}{item.amount}
                </Text>
            </View>

            {item.status === 'Pending' ? (
                <Button
                    mode="contained"
                    onPress={() => handlePay(item.id)}
                    style={{ borderRadius: 8 }}
                    contentStyle={{ height: 40 }}
                >
                    Pay Now
                </Button>
            ) : (
                <Button
                    mode="outlined"
                    onPress={() => Alert.alert('Download', 'Invoice download started...')}
                    icon="download"
                    textColor={theme.colors.secondary}
                    style={{ borderRadius: 8, borderColor: theme.colors.outlineVariant }}
                >
                    Download Invoice
                </Button>
            )}
        </Surface>
    );

    return (
        <ScreenWrapper style={{ padding: 0 }}>
            <Surface style={styles.headerContainer} elevation={4}>
                <LinearGradient
                    colors={[theme.colors.primary, '#002E1A']}
                    style={styles.headerGradient}
                >
                    <Text variant="headlineMedium" style={styles.headerTitle}>Payments</Text>
                    <Text variant="bodyMedium" style={{ color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>
                        Manage your invoices and transaction history.
                    </Text>

                    {/* Total Outstanding Card inside Header */}
                    <Surface style={styles.summaryCard} elevation={2}>
                        <View>
                            <Text variant="labelMedium" style={{ color: '#555' }}>Total Outstanding</Text>
                            <Text variant="headlineMedium" style={{ fontWeight: 'bold', color: theme.colors.error }}>$1,200.00</Text>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                            <Text variant="labelMedium" style={{ color: '#555' }}>Paid to Date</Text>
                            <Text variant="titleMedium" style={{ fontWeight: 'bold', color: theme.colors.success }}>$500.00</Text>
                        </View>
                    </Surface>
                </LinearGradient>
            </Surface>

            <FlatList
                data={payments}
                keyExtractor={(item) => item.id}
                renderItem={RenderPaymentItem}
                contentContainerStyle={styles.list}
                ListHeaderComponent={() => <Text variant="titleMedium" style={styles.sectionTitle}>Recent Transactions</Text>}
            />
        </ScreenWrapper>
    );
}

const styles = StyleSheet.create({
    headerContainer: {
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        backgroundColor: 'white',
        zIndex: 1,
    },
    headerGradient: {
        padding: 24,
        paddingTop: 48,
        paddingBottom: 48,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        overflow: 'hidden',
    },
    headerTitle: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 28,
        letterSpacing: 0.5,
    },
    summaryCard: {
        marginTop: 32,
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 24,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        elevation: 8,
    },
    list: {
        padding: 20,
        paddingTop: 32,
        paddingBottom: 100,
    },
    sectionTitle: {
        fontWeight: '700',
        marginBottom: 16,
        marginLeft: 8,
        color: '#1a1a1a',
        fontSize: 18,
    },
    paymentCard: {
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
    },
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
