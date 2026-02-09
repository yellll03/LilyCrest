import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';

export default function BillingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const isFromProfile = params.from === 'profile';
  const lateFeePerDay = 50;
  const [typeOpen, setTypeOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [selectedType, setSelectedType] = useState('All Types');
  const [selectedStatus, setSelectedStatus] = useState('All Status');

  const typeOptions = ['All Types', 'Rent', 'Water', 'Electricity', 'Late Penalty'];
  const statusOptions = ['All Status', 'Pending', 'Overdue', 'Verification'];

  const parseAmount = (value) => {
    const numeric = Number(String(value).replace(/[^0-9.]/g, ''));
    return Number.isNaN(numeric) ? 0 : numeric;
  };

  const billCards = [
    {
      id: 'BILL-REN-2025-02',
      title: 'Monthly Rent Payment',
      heading: 'Rent',
      headingStyle: { backgroundColor: '#e0e6f9', color: '#1843ba' },
      month: 'February 2025',
      issueDate: 'February 1, 2025',
      amount: '₱12,000',
      dueDate: 'Feb 05, 2025',
      lateDays: 2,
      latePenalty: 2 * lateFeePerDay,
      status: 'overdue',
    },
    {
      id: 'BILL-WAT-2025-02',
      title: 'Water Consumption',
      heading: 'Water',
      headingStyle: { backgroundColor: '#bfeff7', color: '#057589' },
      month: 'February 2025',
      issueDate: 'February 1, 2025',
      amount: '₱450',
      dueDate: 'Feb 05, 2025',
      status: 'pending',
    },
    {
      id: 'BILL-ELE-2025-02',
      title: 'Electricity Consumption',
      heading: 'Electricity',
      headingStyle: { backgroundColor: '#fbf5dd', color: '#766214' },
      month: 'February 2025',
      issueDate: 'February 1, 2025',
      amount: '₱1,380',
      dueDate: 'Feb 05, 2025',
      status: 'verification',
    },
  ];

  const totalLatePenalty = billCards.reduce(
    (sum, bill) => sum + (bill.latePenalty || 0),
    0
  );
  const totalOutstanding = billCards.reduce(
    (sum, bill) => sum + parseAmount(bill.amount),
    0
  );
  const rentBill = billCards.find((bill) => bill.heading === 'Rent');
  const lateDays = rentBill?.lateDays || 0;
  const penaltyMonth = rentBill?.month || 'N/A';
  const penaltyId = 'PEN-2026-01-001';
  const linkedId = 'RENT-2025-12-001';
  const penaltyStatus = 'Pending';
  const handleViewBill = (bill) => {
    const statusLabel = getStatusStyle(bill.status).label;
    router.push({
      pathname: '/bill-details',
      params: {
        title: bill.title,
        billType: bill.heading,
        billId: bill.id,
        billingPeriod: bill.month,
        issueDate: bill.issueDate || '',
        dueDate: bill.dueDate,
        amount: bill.amount,
        status: statusLabel,
      },
    });
  };
  const handleViewPenalty = () => {
    router.push({
      pathname: '/bill-details',
      params: {
        title: 'Late Payment Penalty',
        billType: 'Late Penalty',
        billId: penaltyId,
        linkedId,
        billingPeriod: penaltyMonth,
        issueDate: rentBill?.issueDate || '',
        dueDate: rentBill?.dueDate || '',
        amount: `₱${totalLatePenalty.toLocaleString()}`,
        status: penaltyStatus,
      },
    });
  };
  const handlePayNow = (bill) => {
    router.push({
      pathname: '/bank-transfer',
      params: {
        title: bill.title,
        billingPeriod: bill.month,
        amount: bill.amount,
        dueDate: bill.dueDate,
        billId: bill.id,
      },
    });
  };
  const handlePenaltyPayNow = () => {
    router.push({
      pathname: '/bank-transfer',
      params: {
        title: 'Late Payment Penalty',
        billingPeriod: penaltyMonth,
        amount: `₱${totalLatePenalty.toLocaleString()}`,
        dueDate: rentBill?.dueDate || '',
        billId: penaltyId,
      },
    });
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'overdue':
        return { bg: '#FEE2E2', text: '#B91C1C', label: 'Overdue' };
      case 'verification':
        return { bg: '#DBEAFE', text: '#1D4ED8', label: 'Verification' };
      default:
        return { bg: '#FEF3C7', text: '#92400E', label: 'Pending' };
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* HEADER */}
      <View style={styles.header}>
        {isFromProfile && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#1E3A5F" />
          </TouchableOpacity>
        )}

        <Text
          style={[
            styles.headerTitle,
            !isFromProfile && { marginLeft: 4 },
          ]}
        >
          {isFromProfile ? 'Billing History' : 'Billings & Payments'}
        </Text>

        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.bellButton}>
            <Ionicons
              name="notifications-outline"
              size={25}
              color="#6B7280"
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* TOTAL OUTSTANDING */}
        <View style={styles.summaryContainer}>
          <View style={styles.outstandingCard}>
            <Text style={styles.outstandingLabel}>TOTAL OUTSTANDING</Text>
            <Text style={styles.outstandingAmount}>₱{totalOutstanding.toLocaleString()}</Text>
          </View>
          <View style={styles.requirementsCard}>
            <View style={styles.requirementsAccent} />
            <View style={styles.requirementsContent}>
              <Text style={styles.requirementsTitle}>Payment Requirements</Text>
              <View style={styles.requirementsList}>
                <View style={styles.requirementsItem}>
                  <Text style={styles.requirementsBullet}>•</Text>
                  <Text style={styles.requirementsText}>
                    Bank transfer is the only accepted payment method
                  </Text>
                </View>
                <View style={styles.requirementsItem}>
                  <Text style={styles.requirementsBullet}>•</Text>
                  <Text style={styles.requirementsText}>
                    Proof of payment must be uploaded for verification
                  </Text>
                </View>
                <View style={styles.requirementsItem}>
                  <Text style={styles.requirementsBullet}>•</Text>
                  <Text style={styles.requirementsText}>
                    All payments are subject to admin approval
                  </Text>
                </View>
                <View style={styles.requirementsItem}>
                  <Text style={styles.requirementsBullet}>•</Text>
                  <Text style={styles.requirementsText}>
                    Late payments incur ₱50.00 per day penalty
                  </Text>
                </View>
              </View>
            </View>
          </View>
          <View style={styles.filterWrap}>
            <View style={styles.filterRow}>
              <TouchableOpacity
                style={styles.filterButton}
                onPress={() => {
                  setTypeOpen(!typeOpen);
                  setStatusOpen(false);
                }}
              >
                <Text style={styles.filterText}>{selectedType}</Text>
                <Ionicons name={typeOpen ? 'chevron-up' : 'chevron-down'} size={16} color="#6B7280" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.filterButton}
                onPress={() => {
                  setStatusOpen(!statusOpen);
                  setTypeOpen(false);
                }}
              >
                <Text style={styles.filterText}>{selectedStatus}</Text>
                <Ionicons name={statusOpen ? 'chevron-up' : 'chevron-down'} size={16} color="#6B7280" />
              </TouchableOpacity>
            </View>
            {typeOpen && (
              <View style={[styles.dropdownMenu, styles.dropdownMenuAbsolute]}>
                {typeOptions.map((option) => (
                  <TouchableOpacity
                    key={option}
                    style={styles.dropdownItem}
                    onPress={() => {
                      setSelectedType(option);
                      setTypeOpen(false);
                    }}
                  >
                    <Text style={styles.dropdownItemText}>{option}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
            {statusOpen && (
              <View style={[styles.dropdownMenu, styles.dropdownMenuAbsolute]}>
                {statusOptions.map((option) => (
                  <TouchableOpacity
                    key={option}
                    style={styles.dropdownItem}
                    onPress={() => {
                      setSelectedStatus(option);
                      setStatusOpen(false);
                    }}
                  >
                    <Text style={styles.dropdownItemText}>{option}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
          <View style={styles.latePenaltyCard}>
            <View style={styles.latePenaltyTopRow}>
              <View style={styles.latePenaltyPill}>
                <Text style={styles.latePenaltyPillText}>PENALTY</Text>
              </View>
              <View style={styles.latePenaltyStatus}>
                <Text style={styles.latePenaltyStatusText}>{penaltyStatus}</Text>
              </View>
            </View>
            <Text style={styles.latePenaltyTitle}>Late Payment Penalty</Text>
            <Text style={styles.latePenaltySubtitle}>
              {penaltyMonth} Rent - {lateDays} days overdue
            </Text>
            <Text style={styles.latePenaltyMetaLine}>
              Bill ID: {penaltyId} • Linked: {linkedId}
            </Text>
            <View style={styles.latePenaltyDivider} />
            <View style={styles.latePenaltyGrid}>
              <View style={styles.latePenaltyColumn}>
                <Text style={styles.latePenaltySectionLabel}>PENALTY AMOUNT</Text>
                <Text style={styles.latePenaltySectionValue}>
                  ₱{totalLatePenalty.toLocaleString()}
                </Text>
              </View>
              <View style={styles.latePenaltyColumnRight}>
                <Text style={styles.latePenaltySectionLabel}>CALCULATION</Text>
                <Text style={styles.latePenaltySectionValueSmall}>
                  {lateDays} x ₱{lateFeePerDay}/day
                </Text>
              </View>
            </View>
            <View style={styles.latePenaltyDivider} />
            <View style={styles.latePenaltyActions}>
              <TouchableOpacity style={styles.viewBillButton} onPress={handleViewPenalty}>
                <Text style={styles.viewBillText}>View Bill</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.payNowButton} onPress={handlePenaltyPayNow}>
                <Text style={styles.payNowText}>Pay Now</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* BILL CARDS */}
        <View style={styles.cardsContainer}>
          {billCards.map((bill) => (
            <View key={bill.id} style={styles.billCard}>
              <View style={styles.billTopRow}>
                <View style={[styles.billHeading, bill.headingStyle]}>
                  <Text style={styles.billHeadingText}>{bill.heading}</Text>
                </View>
                <View style={[styles.billStatusPill, { backgroundColor: getStatusStyle(bill.status).bg }]}>
                  <Text style={[styles.billStatusText, { color: getStatusStyle(bill.status).text }]}>
                    {getStatusStyle(bill.status).label}
                  </Text>
                </View>
              </View>
              <Text style={styles.billTitle}>{bill.title}</Text>
              <Text style={styles.billMonth}>{bill.month}</Text>
              <Text style={styles.billId}>Bill ID: {bill.id}</Text>
              <View style={styles.billDivider} />
              <View style={styles.billMetaRow}>
                <View>
                  <Text style={styles.amountLabel}>AMOUNT DUE</Text>
                  <Text style={styles.billAmount}>{bill.amount}</Text>
                </View>
                <View style={styles.dueMeta}>
                  <Text style={styles.dueLabel}>DUE DATE</Text>
                  <Text style={styles.dueDate}>{bill.dueDate}</Text>
                </View>
              </View>
              {bill.latePenalty ? (
                <View style={styles.latePenaltyRow}>
                  <Text style={styles.latePenaltyRowLabel}>
                    Late Penalty ({bill.lateDays} days)
                  </Text>
                  <Text style={styles.latePenaltyRowAmount}>
                    ₱{bill.latePenalty.toLocaleString()}
                  </Text>
                </View>
              ) : null}
              <View style={styles.billDivider} />
              <View style={styles.billActions}>
                <TouchableOpacity style={styles.viewBillButton} onPress={() => handleViewBill(bill)}>
                  <Text style={styles.viewBillText}>View Bill</Text>
                </TouchableOpacity>
                {bill.status !== 'verification' && (
                  <TouchableOpacity style={styles.payNowButton} onPress={() => handlePayNow(bill)}>
                    <Text style={styles.payNowText}>Pay Now</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* BOTTOM NAV / FLOATING BUTTON */}
      {!isFromProfile && (
        <TouchableOpacity
          style={styles.chatbotButton}
          onPress={() => router.push('/(tabs)/chatbot')}
        >
          <Ionicons
            name="chatbubble-ellipses"
            size={28}
            color="#FFFFFF"
          />
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  /* HEADER */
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
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E3A5F',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bellButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* SUMMARY */
  summaryContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 12,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 140,
  },
  outstandingCard: {
    backgroundColor: '#083763',
    borderRadius: 16,
    padding: 20,
  },
  outstandingLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 8,
  },
  outstandingAmount: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  requirementsCard: {
    backgroundColor: '#FFFBEB',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
    flexDirection: 'row',
    overflow: 'hidden',
  },
  requirementsAccent: {
    width: 6,
    backgroundColor: '#F59E0B',
    borderRadius: 999,
    marginRight: 12,
  },
  requirementsContent: {
    flex: 1,
  },
  requirementsTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#B45309',
    marginBottom: 8,
  },
  requirementsList: {
    gap: 6,
  },
  requirementsItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  requirementsBullet: {
    fontSize: 14,
    color: '#B45309',
    marginTop: 1,
  },
  requirementsText: {
    flex: 1,
    fontSize: 13,
    color: '#92400E',
    lineHeight: 18,
  },
  latePenaltyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  latePenaltyTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  latePenaltyPill: {
    backgroundColor: '#FEE2E2',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  latePenaltyPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B91C1C',
    letterSpacing: 0.6,
  },
  latePenaltyStatus: {
    backgroundColor: '#FEE2E2',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  latePenaltyStatusText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B91C1C',
  },
  latePenaltyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  latePenaltySubtitle: {
    fontSize: 13,
    color: '#4B5563',
    marginTop: 4,
  },
  latePenaltyMetaLine: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 8,
  },
  latePenaltyDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 12,
  },
  latePenaltyGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  latePenaltyColumn: {
    flex: 1,
  },
  latePenaltyColumnRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  latePenaltySectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 0.6,
  },
  latePenaltySectionValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginTop: 6,
  },
  latePenaltySectionValueSmall: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginTop: 8,
  },
  latePenaltyActions: {
    flexDirection: 'row',
    gap: 10,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  filterWrap: {
    paddingHorizontal: 16,
    marginTop: 16,
    position: 'relative',
    zIndex: 10,
  },
  filterButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  dropdownMenu: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    
  },
  dropdownMenuAbsolute: {
    position: 'absolute',
    top: 46,
    left: 0,
    right: 0,
    zIndex: 20,
  },
  dropdownItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    
  },
  dropdownItemText: {
    fontSize: 13,
    color: '#111827',
  },

  /* BILL CARDS */
  cardsContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 12,
  },
  billCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    minHeight: 240,
  },
  billTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  billTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E3A5F',
  },
  billHeading: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  billHeadingText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  billStatusPill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  billStatusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  billMonth: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  billId: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 6,
  },
  billDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 12,
  },
  billAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  amountLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 0.6,
  },
  billMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 10,
  },
  dueMeta: {
    alignItems: 'flex-end',
  },
  dueDate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  dueLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 0.6,
  },
  billActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  latePenaltyRow: {
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  latePenaltyRowLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9A3412',
  },
  latePenaltyRowAmount: {
    fontSize: 12,
    fontWeight: '700',
    color: '#030303',
  },
  viewBillButton: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  viewBillText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E3A5F',
  },
  payNowButton: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: '#1E3A5F',
  },
  payNowText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  /* FLOATING CHATBOT BUTTON */
  chatbotButton: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 110 : 90,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F97316',
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#F97316',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0 4px 16px rgba(249, 115, 22, 0.4)',
      },
    }),
  },
});
