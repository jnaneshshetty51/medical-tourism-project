import { View, StyleSheet, FlatList, Alert, Linking, TouchableOpacity } from 'react-native';
import { Text, Button, useTheme, Surface, IconButton, ActivityIndicator } from 'react-native-paper';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { paymentService, Payment } from '../../services/paymentService';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';

export default function PaymentsScreen() {
    const theme = useTheme();

    const { data: payments, isLoading: isLoadingPayments, error: paymentsError, refetch: refetchPayments } = useQuery({
        queryKey: ['payments'],
        queryFn: () => paymentService.getPayments(),
    });

    const { data: stats } = useQuery({
        queryKey: ['paymentStats'],
        queryFn: () => paymentService.getPaymentStats(),
    });

    const handlePay = async (payment: Payment) => {
        try {
            const { orderId } = await paymentService.createPaymentIntent(
                payment.amount ?? 0,
                payment.currency,
                payment.case?.id,
            );
            // Open Razorpay checkout or a WebView — for now inform user
            Alert.alert(
                'Payment Ready',
                `Order #${orderId} created. Proceed to complete payment.`,
                [{ text: 'OK' }]
            );
        } catch {
            Alert.alert('Error', 'Could not initiate payment. Please try again.');
        }
    };

    const handleDownloadInvoice = async (payment: Payment) => {
        const url = payment.invoiceUrl || payment.invoice?.url;
        if (url) {
            await Linking.openURL(url);
        } else {
            Alert.alert('Invoice', 'Invoice is not available yet.');
        }
    };

    const isCompleted = (status: string) =>
        status === 'SUCCESS' || status === 'COMPLETED';

    const isPending = (status: string) =>
        status === 'PENDING';

    const RenderPaymentItem = ({ item }: { item: Payment }) => (
        <Surface style={styles.paymentCard} elevation={1}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8 }}>
                    <Surface style={[styles.iconBox, { backgroundColor: isCompleted(item.status) ? '#E8F5E9' : '#FFF3E0' }]} elevation={0}>
                        <IconButton
                            icon={isCompleted(item.status) ? 'check-circle' : 'clock-outline'}
                            iconColor={isCompleted(item.status) ? theme.colors.tertiary : '#F59E0B'}
                            size={20}
                        />
                    </Surface>
                    <View style={{ marginLeft: 12, flex: 1 }}>
                        <Text variant="titleSmall" style={{ fontWeight: 'bold' }} numberOfLines={1}>
                            {item.description || item.case?.treatmentType || 'Payment'}
                        </Text>
                        <Text variant="bodySmall" style={{ color: theme.colors.outline }}>
                            {new Date(item.createdAt || item.date || Date.now()).toLocaleDateString()}
                        </Text>
                    </View>
                </View>
                <Text variant="titleMedium" style={{ fontWeight: 'bold', color: theme.colors.primary }}>
                    {item.currency} {item.amount?.toLocaleString() ?? '—'}
                </Text>
            </View>

            {isPending(item.status) ? (
                <Button
                    mode="contained"
                    onPress={() => handlePay(item)}
                    style={{ borderRadius: 8 }}
                    contentStyle={{ height: 40 }}
                >
                    Pay Now
                </Button>
            ) : (
                <Button
                    mode="outlined"
                    onPress={() => handleDownloadInvoice(item)}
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
                            <Text variant="headlineMedium" style={{ fontWeight: 'bold', color: theme.colors.error }}>
                                ${(stats?.pendingAmount ?? 0).toLocaleString()}
                            </Text>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                            <Text variant="labelMedium" style={{ color: '#555' }}>Paid to Date</Text>
                            <Text variant="titleMedium" style={{ fontWeight: 'bold', color: theme.colors.tertiary }}>
                                ${(stats?.totalPaid ?? 0).toLocaleString()}
                            </Text>
                        </View>
                    </Surface>
                </LinearGradient>
            </Surface>

            {isLoadingPayments ? (
                <ActivityIndicator style={{ marginTop: 48 }} />
            ) : paymentsError ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
                    <Text style={{ color: '#666', marginBottom: 16, textAlign: 'center' }}>Failed to load payments</Text>
                    <TouchableOpacity onPress={() => refetchPayments()} style={{ backgroundColor: theme.colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 }}>
                        <Text style={{ color: '#fff', fontWeight: '600' }}>Retry</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={payments}
                    keyExtractor={(item) => item.id}
                    renderItem={RenderPaymentItem}
                    contentContainerStyle={styles.list}
                    ListHeaderComponent={() => <Text variant="titleMedium" style={styles.sectionTitle}>Recent Transactions</Text>}
                    ListEmptyComponent={
                        <View style={{ alignItems: 'center', marginTop: 48 }}>
                            <IconButton icon="credit-card-outline" size={48} iconColor={theme.colors.outline} />
                            <Text style={{ color: theme.colors.outline }}>No transactions yet</Text>
                        </View>
                    }
                />
            )}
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
