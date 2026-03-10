import React, { useState } from 'react';
import {
    StyleSheet, View, Text, SafeAreaView,
    TouchableOpacity, ScrollView, RefreshControl
} from 'react-native';
import { useLeavePolicies, useLeaveRequestsByEmployee, useCreateLeaveRequest } from './hooks/useLeaveRequests';
import { format } from 'date-fns';

export default function LeaveRequestScreen({ employeeId, onBack }) {
    const { data: policiesRes, isLoading: policiesLoading } = useLeavePolicies();
    const { data: historyRes, isLoading: historyLoading, refetch } = useLeaveRequestsByEmployee(employeeId);
    const createMutation = useCreateLeaveRequest();

    const policies = policiesRes?.data || policiesRes || [];
    const history = historyRes?.data || historyRes || [];

    const [refreshing, setRefreshing] = useState(false);

    const onRefresh = async () => {
        setRefreshing(true);
        await refetch();
        setRefreshing(false);
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack}>
                    <Text style={styles.backBtn}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Leave Management</Text>
            </View>

            <ScrollView
                style={styles.content}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                {/* Balances Section */}
                <Text style={styles.sectionTitle}>Your Balances</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.balanceScroll}>
                    {policies.map(policy => (
                        <View key={policy.id} style={styles.balanceCard}>
                            <Text style={styles.policyName}>{policy.leave_type_name}</Text>
                            <Text style={styles.daysText}>{policy.days_per_year} <Text style={styles.unitText}>Days</Text></Text>
                            <Text style={styles.accrualType}>{policy.accrual_method.replace('_', ' ')}</Text>
                        </View>
                    ))}
                </ScrollView>

                {/* History Section */}
                <Text style={styles.sectionTitle}>Request History</Text>
                {history.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyText}>No leave requests yet.</Text>
                    </View>
                ) : (
                    history.map(req => (
                        <View key={req.id} style={styles.historyCard}>
                            <View style={styles.historyHeader}>
                                <Text style={styles.historyType}>{req.leave_type_name || 'Leave Request'}</Text>
                                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(req.status) }]}>
                                    <Text style={styles.statusText}>{req.status}</Text>
                                </View>
                            </View>
                            <Text style={styles.historyDates}>
                                {format(new Date(req.start_date), 'MMM dd')} - {format(new Date(req.end_date), 'MMM dd, yyyy')}
                            </Text>
                            <Text style={styles.historyReason} numberOfLines={2}>{req.reason}</Text>
                        </View>
                    ))
                )}
            </ScrollView>

            <TouchableOpacity
                style={styles.fab}
                onPress={() => {/* Open New Request Flow */ }}
            >
                <Text style={styles.fabText}>+ New Request</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const getStatusColor = (status) => {
    switch (status) {
        case 'Approved': return '#28A745';
        case 'Rejected': return '#DC3545';
        case 'Pending': return '#FFC107';
        default: return '#6C757D';
    }
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FA' },
    header: { padding: 20, flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#EEE' },
    backBtn: { color: '#007BFF', fontSize: 16, marginRight: 20 },
    title: { fontSize: 20, fontWeight: 'bold', color: '#212529' },
    content: { flex: 1, padding: 15 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#495057', marginTop: 20, marginBottom: 15 },
    balanceScroll: { marginBottom: 20 },
    balanceCard: { backgroundColor: '#FFF', padding: 20, borderRadius: 16, marginRight: 15, width: 160, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
    policyName: { fontSize: 14, color: '#6C757D', marginBottom: 8 },
    daysText: { fontSize: 24, fontWeight: 'bold', color: '#007BFF' },
    unitText: { fontSize: 14, fontWeight: 'normal', color: '#ADB5BD' },
    accrualType: { fontSize: 10, color: '#ADB5BD', marginTop: 10, textTransform: 'uppercase' },
    historyCard: { backgroundColor: '#FFF', padding: 15, borderRadius: 12, marginBottom: 10, borderLeftWidth: 4, borderLeftColor: '#007BFF' },
    historyHeader: { flexDirection: 'row', justifyBetween: 'space-between', alignItems: 'center', marginBottom: 5 },
    historyType: { fontSize: 16, fontWeight: 'bold', color: '#212529', flex: 1 },
    statusBadge: { paddingHorizontal: 8, py: 4, borderRadius: 8 },
    statusText: { color: '#FFF', fontSize: 10, fontWeight: 'bold' },
    historyDates: { fontSize: 13, color: '#6C757D', marginBottom: 5 },
    historyReason: { fontSize: 13, color: '#495057', fontStyle: 'italic' },
    emptyState: { padding: 40, alignItems: 'center' },
    emptyText: { color: '#ADB5BD' },
    fab: { position: 'absolute', bottom: 30, right: 30, backgroundColor: '#007BFF', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 30, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
    fabText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 }
});
