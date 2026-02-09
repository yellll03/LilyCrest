import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function BillDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const getParam = (key, fallback) => {
    const value = params[key];
    if (Array.isArray(value)) {
      return value[0] || fallback;
    }
    return value ?? fallback;
  };

  const title = getParam('title', 'Monthly Rent Payment');
  const billId = getParam('billId', 'RENT-2026-01-001');
  const linkedId = getParam('linkedId', '');
  const billingPeriod = getParam('billingPeriod', 'January 2026');
  const issueDate = getParam('issueDate', 'January 1, 2026');
  const dueDate = getParam('dueDate', 'January 15, 2026');
  const amount = getParam('amount', '₱5,000.00');
  const status = getParam('status', 'Pending Payment');
  const handleProceed = () => {
    router.push({
      pathname: '/bank-transfer',
      params: {
        title,
        billingPeriod,
        amount,
        dueDate,
        billId,
      },
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Bill Details</Text>
        <TouchableOpacity>
          <Text style={styles.downloadText}>Download</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.hero}>
            
            <Text style={styles.heroTitle}>Lilycrest Management System</Text>
            <Text style={styles.heroSubtitle}>Buendia Makati Branch</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Billing Statement</Text>
            <Text style={styles.sectionSubtitle}>{title}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>TENANT INFORMATION</Text>
            <View style={styles.infoRow}>
              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>Name</Text>
                <Text style={styles.infoValue}>Juan Dela Cruz</Text>
              </View>
              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>Room Number</Text>
                <Text style={styles.infoValue}>205B</Text>
              </View>
            </View>
            <View style={styles.infoBlockFull}>
              <Text style={styles.infoLabel}>Branch Location</Text>
              <Text style={styles.infoValue}>Buendia Makati Branch</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>BILLING DETAILS</Text>
            <View style={styles.detailCard}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Bill ID</Text>
                <Text style={styles.detailValue}>{billId}</Text>
              </View>
              {linkedId ? (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Linked Bill</Text>
                  <Text style={styles.detailValue}>{linkedId}</Text>
                </View>
              ) : null}
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Billing Period</Text>
                <Text style={styles.detailValue}>{billingPeriod}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Issue Date</Text>
                <Text style={styles.detailValue}>{issueDate}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Due Date</Text>
                <Text style={styles.detailValue}>{dueDate}</Text>
              </View>
              <View style={styles.detailDivider} />
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Amount Due</Text>
                <Text style={styles.detailAmount}>{amount}</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>PAYMENT INSTRUCTIONS</Text>
            <View style={styles.instructionsCard}>
              <View style={styles.instructionRow}>
                <Text style={styles.instructionNumber}>1</Text>
                <Text style={styles.instructionText}>Transfer the amount to the bank account below</Text>
              </View>
              <View style={styles.instructionRow}>
                <Text style={styles.instructionNumber}>2</Text>
                <Text style={styles.instructionText}>Upload your proof of payment through the mobile app</Text>
              </View>
              <View style={styles.instructionRow}>
                <Text style={styles.instructionNumber}>3</Text>
                <Text style={styles.instructionText}>Wait for admin verification within 24-48 hours</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>BANK TRANSFER DETAILS</Text>
            <View style={styles.bankCard}>
              <View style={styles.bankRow}>
                <Text style={styles.bankLabel}>Bank Name</Text>
                <Text style={styles.bankValue}>BDO Unibank</Text>
              </View>
              <View style={styles.bankRow}>
                <Text style={styles.bankLabel}>Account Name</Text>
                <Text style={styles.bankValue}>Dormitory Corporation</Text>
              </View>
              <View style={styles.bankRow}>
                <Text style={styles.bankLabel}>Account Number</Text>
                <Text style={styles.bankValue}>1234-5678-9012</Text>
              </View>
            </View>
          </View>

          <View style={styles.noticeCard}>
            <Text style={styles.noticeTitle}>Important Notice</Text>
            <Text style={styles.noticeText}>
              Late payments will incur a penalty of ₱100.00 per day starting from the day after the due date.
            </Text>
          </View>

          <View style={styles.statusPill}>
            <Text style={styles.statusText}>Status: {status}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.primaryButton} onPress={handleProceed}>
          <Text style={styles.primaryButtonText}>Proceed to Payment</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginRight: 36,
  },
  downloadText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2563EB',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 120,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  hero: {
    backgroundColor: '#111827',
    paddingVertical: 22,
    alignItems: 'center',
  },
  logoBox: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  logoText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  heroTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  heroSubtitle: {
    fontSize: 12,
    color: '#D1D5DB',
    marginTop: 4,
  },
  section: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 4,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 0.6,
    marginBottom: 10,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginTop: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  infoBlock: {
    flex: 1,
  },
  infoBlockFull: {
    marginTop: 12,
  },
  infoLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
    marginTop: 4,
  },
  detailCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 14,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111827',
  },
  detailDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 10,
  },
  detailAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  instructionsCard: {
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    padding: 12,
  },
  instructionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 10,
  },
  instructionNumber: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#2563EB',
    color: '#FFFFFF',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
    lineHeight: Platform.OS === 'ios' ? 22 : 20,
  },
  instructionText: {
    flex: 1,
    fontSize: 12,
    color: '#1F2937',
    lineHeight: 18,
  },
  bankCard: {
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    padding: 12,
  },
  bankRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  bankLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  bankValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111827',
  },
  noticeCard: {
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FECACA',
    padding: 12,
    margin: 16,
  },
  noticeTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B91C1C',
    marginBottom: 6,
  },
  noticeText: {
    fontSize: 12,
    color: '#7F1D1D',
    lineHeight: 18,
  },
  statusPill: {
    alignSelf: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginBottom: 16,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  primaryButton: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
