import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, StatusBar, SafeAreaView, TouchableOpacity } from 'react-native';
import AttendanceStatusCard from './components/AttendanceStatusCard'; // Reusing logic from web or mobile-specific version

export default function App() {
    const [employee, setEmployee] = useState({ name: 'Employee User' });

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <View style={styles.header}>
                <Text style={styles.welcome}>Welcome back,</Text>
                <Text style={styles.name}>{employee.name}</Text>
            </View>

            <View style={styles.cardContainer}>
                {/* Mobile optimized version of the status card */}
                <AttendanceStatusCard />
            </View>

            <View style={styles.infoBox}>
                <Text style={styles.infoTitle}>Automatic Tracking Active</Text>
                <Text style={styles.infoText}>
                    The system will automatically record your attendance when you enter or leave the office geofence.
                </Text>
            </View>

            <TouchableOpacity style={styles.logoutBtn}>
                <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
        padding: 20,
    },
    header: {
        marginTop: 40,
        marginBottom: 30,
    },
    welcome: {
        fontSize: 16,
        color: '#6C757D',
    },
    name: {
        fontSize: 28,
        fontWeight: '900',
        color: '#212529',
    },
    cardContainer: {
        flex: 1,
    },
    infoBox: {
        backgroundColor: '#E7F1FF',
        padding: 20,
        borderRadius: 16,
        marginBottom: 20,
    },
    infoTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#0D6EFD',
        marginBottom: 4,
    },
    infoText: {
        fontSize: 13,
        color: '#0D6EFD',
        lineHeight: 18,
        opacity: 0.8,
    },
    logoutBtn: {
        padding: 16,
        alignItems: 'center',
    },
    logoutText: {
        color: '#DC3545',
        fontWeight: 'bold',
    }
});
