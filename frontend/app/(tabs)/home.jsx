import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Image,
  TextInput,
  Platform,
  Modal,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { apiService } from '../../src/services/api';
import { format } from 'date-fns';
import { useRouter } from 'expo-router';
import AppHeader from '../../src/components/AppHeader';
import { HOUSE_RULES } from '../house-rules';

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [maintenanceRequests, setMaintenanceRequests] = useState([]);
  const pollingRef = useRef(null);

  const fetchDashboard = async () => {
    try {
      const [dashboardResult, maintenanceResult] = await Promise.allSettled([
        apiService.getDashboard(),
        apiService.getMyMaintenance(),
      ]);

      if (dashboardResult.status === 'fulfilled') {
        setDashboardData(dashboardResult.value.data);
      }

      if (maintenanceResult.status === 'fulfilled') {
        setMaintenanceRequests(maintenanceResult.value.data || []);
      }
    } catch (error) {
      console.error('Dashboard fetch error:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
    apiService.seedData().catch(() => {});
  }, []);

  useEffect(() => {
    pollingRef.current = setInterval(() => fetchDashboard(), 30000);
    return () => { if (pollingRef.current) clearInterval(pollingRef.current); };
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchDashboard();
  }, []);

  const openMap = () => {
    const address = '#7 Gil Puyat Ave. cor Marconi St. Brgy Palanan, Makati City';
    const url = Platform.select({
      ios: `maps:0,0?q=${encodeURIComponent(address)}`,
      android: `geo:0,0?q=${encodeURIComponent(address)}`,
      web: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
    });
    if (url) Linking.openURL(url);
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1E3A5F" />
      </View>
    );
  }

  const activeMaintenance = maintenanceRequests.filter((request) => request.status !== 'completed');
  const latestMaintenance = activeMaintenance
    .slice()
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];

  return (
    <View style={styles.container}>
      <AppHeader />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#1E3A5F']} />
        }
        showsVerticalScrollIndicator={false}
  >

        {/* Location Card */}
        <TouchableOpacity style={styles.locationCard} onPress={openMap}>
          <View style={styles.locationIconContainer}>
            <Ionicons name="location" size={24} color="#1E3A5F" />
          </View>
          <View style={styles.locationInfo}>
            <Text style={styles.branchName}>LilyCrest Gil Puyat</Text>
            <Text style={styles.addressText}>
              #7 Gil Puyat Ave. cor Marconi St., Brgy Palanan, Makati City
            </Text>
          </View>
          <View style={styles.mapButton}>
            <Ionicons name="navigate" size={18} color="#F97316" />
          </View>
        </TouchableOpacity>

        {/* Tenancy Status Card */}
        <View style={styles.tenancyCard}>
          <View style={styles.tenancyHeader}>
            <Text style={styles.cardTitle}>Your Room</Text>
            <View style={styles.activeStatusBadge}>
              <View style={styles.activeStatusDot} />
              <Text style={styles.activeStatusText}>Active Tenant</Text>
            </View>
          </View>
          
          <View style={styles.tenancyContent}>
            <View style={styles.roomImageContainer}>
              <Image
                source={{ uri: dashboardData?.room?.images?.[0] || 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=400' }}
                style={styles.roomImage}
              />
              <View style={styles.roomTypeBadge}>
                <Text style={styles.roomTypeText}>
                  {dashboardData?.room?.room_type || 'Standard'}
                </Text>
              </View>
            </View>
            
            <View style={styles.roomDetails}>
              <Text style={styles.roomNumber}>
                Room {dashboardData?.room?.room_number || '---'}
              </Text>
              <View style={styles.roomInfoGrid}>
                <View style={styles.roomInfoItem}>
                  <Ionicons name="bed-outline" size={16} color="#6B7280" />
                  <Text style={styles.roomInfoText}>{dashboardData?.room?.bed_type || 'N/A'}</Text>
                </View>
                <View style={styles.roomInfoItem}>
                  <Ionicons name="people-outline" size={16} color="#6B7280" />
                  <Text style={styles.roomInfoText}>{dashboardData?.room?.capacity || 0} pax</Text>
                </View>
                <View style={styles.roomInfoItem}>
                  <Ionicons name="layers-outline" size={16} color="#6B7280" />
                  <Text style={styles.roomInfoText}>Floor {dashboardData?.room?.floor || 1}</Text>
                </View>
              </View>
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Monthly Rate</Text>
                <Text style={styles.priceValue}>₱{(dashboardData?.room?.price || 0).toLocaleString()}</Text>
              </View>
            </View>
          </View>

          {/* Tenancy Dates */}
          <View style={styles.tenancyDates}>
            <View style={styles.dateItem}>
              <View style={[styles.dateItemIcon, { backgroundColor: '#DCFCE7' }]}>
                <Ionicons name="enter-outline" size={18} color="#22C55E" />
              </View>
              <View>
                <Text style={styles.dateLabel}>Move-in</Text>
                <Text style={styles.dateValue}>
                  {dashboardData?.assignment?.move_in_date 
                    ? format(new Date(dashboardData.assignment.move_in_date), 'MMM dd, yyyy')
                    : 'Not assigned'}
                </Text>
              </View>
            </View>
            <View style={styles.dateDivider} />
            <View style={styles.dateItem}>
              <View style={[styles.dateItemIcon, { backgroundColor: '#FEE2E2' }]}>
                <Ionicons name="exit-outline" size={18} color="#EF4444" />
              </View>
              <View>
                <Text style={styles.dateLabel}>Contract End</Text>
                <Text style={styles.dateValue}>
                  {dashboardData?.assignment?.move_out_date 
                    ? format(new Date(dashboardData.assignment.move_out_date), 'MMM dd, yyyy')
                    : 'Not assigned'}
                </Text>
              </View>
            </View>
          </View>
          <View style={styles.tenancyActions}>
            <TouchableOpacity
              style={styles.viewDetailsButton}
              onPress={() => setDetailsVisible(true)}
            >
              <Text style={styles.viewDetailsText}>View Details</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Bills and Payments */}
        <View style={styles.billingCard}>
          <Text style={styles.cardTitle}>Bills and Payments</Text>
          <View style={styles.billingRow}>
            <Text style={styles.billingLabel}>Next Due Date</Text>
            <Text style={styles.billingValue}>
              {dashboardData?.latest_bill?.due_date
                ? format(new Date(dashboardData.latest_bill.due_date), 'MMM dd, yyyy')
                : 'Not available'}
            </Text>
          </View>
          <View style={styles.billingRow}>
            <Text style={styles.billingLabel}>Amount Due</Text>
            <Text style={styles.billingAmount}>
              {dashboardData?.latest_bill?.amount != null
                ? `₱${dashboardData.latest_bill.amount.toLocaleString()}`
                : 'Not available'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.billingButton}
            onPress={() => router.push('/(tabs)/billing')}
          >
            <Text style={styles.billingButtonText}>View Details</Text>
          </TouchableOpacity>
        </View>

        {/* Maintenance */}
        <View style={styles.billingCard}>
          <Text style={styles.cardTitle}>Maintenance</Text>
          {latestMaintenance ? (
            <>
              <View style={styles.maintenanceRow}>
                <Text style={styles.maintenanceLabel}>Status</Text>
                <Text style={styles.maintenanceValue}>
                  {latestMaintenance.status === 'in_progress'
                    ? 'In Progress'
                    : latestMaintenance.status.charAt(0).toUpperCase() + latestMaintenance.status.slice(1)}
                </Text>
              </View>
              <View style={styles.maintenanceRow}>
                <Text style={styles.maintenanceLabel}>Type</Text>
                <Text style={styles.maintenanceValue}>{latestMaintenance.request_type}</Text>
              </View>
              <View style={styles.maintenanceRow}>
                <Text style={styles.maintenanceLabel}>Requested</Text>
                <Text style={styles.maintenanceValue}>
                  {latestMaintenance.created_at
                    ? format(new Date(latestMaintenance.created_at), 'MMM dd, yyyy')
                    : 'Not available'}
                </Text>
              </View>
              <Text style={styles.maintenanceDescription} numberOfLines={2}>
                {latestMaintenance.description}
              </Text>
            </>
          ) : (
            <Text style={styles.maintenanceEmpty}>No Active Request</Text>
          )}
          <TouchableOpacity
            style={styles.billingButton}
            onPress={() => router.push('/(tabs)/services')}
          >
            <Text style={styles.billingButtonText}>View Details</Text>
          </TouchableOpacity>
        </View>

        {/* Spacer for tab bar */}
        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Floating Chatbot Button */}
      <TouchableOpacity 
        style={styles.chatbotButton}
        onPress={() => router.push('/(tabs)/chatbot')}
      >
        <Ionicons name="chatbubble-ellipses" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      <Modal
        animationType="fade"
        transparent
        visible={detailsVisible}
        onRequestClose={() => setDetailsVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Room Details</Text>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setDetailsVisible(false)}
              >
                <Ionicons name="close" size={20} color="#1E3A5F" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Image
                source={{ uri: dashboardData?.room?.images?.[0] || 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800' }}
                style={styles.modalImage}
              />

              <View style={styles.modalSection}>
                <Text style={styles.modalRoomTitle}>
                  Room {dashboardData?.room?.room_number || '---'}
                </Text>
                <Text style={styles.modalRoomType}>
                  {dashboardData?.room?.room_type || 'Standard'}
                </Text>
              </View>

              <View style={styles.modalInfoGrid}>
                <View style={styles.modalInfoItem}>
                  <Text style={styles.modalInfoLabel}>Floor</Text>
                  <Text style={styles.modalInfoValue}>{dashboardData?.room?.floor || 1}</Text>
                </View>
                <View style={styles.modalInfoItem}>
                  <Text style={styles.modalInfoLabel}>Bed Type</Text>
                  <Text style={styles.modalInfoValue}>{dashboardData?.room?.bed_type || 'N/A'}</Text>
                </View>
                <View style={styles.modalInfoItem}>
                  <Text style={styles.modalInfoLabel}>Capacity</Text>
                  <Text style={styles.modalInfoValue}>{dashboardData?.room?.capacity || 0} pax</Text>
                </View>
                <View style={styles.modalInfoItem}>
                  <Text style={styles.modalInfoLabel}>Monthly Rate</Text>
                  <Text style={styles.modalInfoValue}>
                    ₱{(dashboardData?.room?.price || 0).toLocaleString()}
                  </Text>
                </View>
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Tenancy Dates</Text>
                <View style={styles.modalDateRow}>
                  <Text style={styles.modalDateLabel}>Move-in</Text>
                  <Text style={styles.modalDateValue}>
                    {dashboardData?.assignment?.move_in_date
                      ? format(new Date(dashboardData.assignment.move_in_date), 'MMM dd, yyyy')
                      : 'Not assigned'}
                  </Text>
                </View>
                <View style={styles.modalDateRow}>
                  <Text style={styles.modalDateLabel}>Contract End</Text>
                  <Text style={styles.modalDateValue}>
                    {dashboardData?.assignment?.move_out_date
                      ? format(new Date(dashboardData.assignment.move_out_date), 'MMM dd, yyyy')
                      : 'Not assigned'}
                  </Text>
                </View>
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Amenities</Text>
                <View style={styles.modalAmenities}>
                  {(dashboardData?.room?.amenities || ['WiFi', 'Air Conditioning', 'Shared Bathroom']).map((amenity, index) => (
                    <View key={index} style={styles.modalAmenityChip}>
                      <Text style={styles.modalAmenityText}>{amenity}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>House Rules</Text>
                {HOUSE_RULES.map((section, index) => (
                  <View key={index} style={styles.modalRulesSection}>
                    <Text style={styles.modalRuleTitle}>{section.title}</Text>
                    <Text style={styles.modalRuleParagraph}>
                      {section.rules.join('. ')}.
                    </Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5F5F5' },
  scrollView: { flex: 1 },
  scrollContent: { padding: 16 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    borderRadius: 14,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    ...Platform.select({
      web: { boxShadow: '0 2px 4px rgba(0,0,0,0.05)' },
      default: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
    }),
  },
  searchContainerFocused: { borderColor: '#F97316' },
  searchInput: { flex: 1, paddingVertical: 14, paddingHorizontal: 12, fontSize: 16, color: '#1F2937' },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    ...Platform.select({
      web: { boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
      default: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
    }),
  },
  locationIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  locationInfo: { flex: 1 },
  branchName: { fontSize: 16, fontWeight: '600', color: '#1E3A5F', marginBottom: 4 },
  addressText: { fontSize: 13, color: '#6B7280', lineHeight: 18 },
  mapButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFF7ED', justifyContent: 'center', alignItems: 'center' },
  tenancyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    ...Platform.select({
      web: { boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
      default: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
    }),
  },
  tenancyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  cardTitle: { fontSize: 17, fontWeight: 'bold', color: '#1E3A5F' },
  activeStatusBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#DCFCE7', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20, gap: 6 },
  activeStatusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#22C55E' },
  activeStatusText: { fontSize: 12, fontWeight: '600', color: '#22C55E' },
  tenancyContent: { flexDirection: 'row', marginBottom: 16 },
  roomImageContainer: { width: 110, height: 110, borderRadius: 12, overflow: 'hidden', marginRight: 14, position: 'relative' },
  roomImage: { width: '100%', height: '100%' },
  roomTypeBadge: { position: 'absolute', bottom: 8, left: 8, backgroundColor: 'rgba(30, 58, 95, 0.9)', paddingVertical: 4, paddingHorizontal: 8, borderRadius: 6 },
  roomTypeText: { fontSize: 10, fontWeight: '600', color: '#FFFFFF' },
  roomDetails: { flex: 1, justifyContent: 'center' },
  roomNumber: { fontSize: 22, fontWeight: '700', color: '#1E3A5F', marginBottom: 8 },
  roomInfoGrid: { gap: 6 },
  roomInfoItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  roomInfoText: { fontSize: 13, color: '#6B7280' },
  priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#E5E7EB' },
  priceLabel: { fontSize: 12, color: '#6B7280' },
  priceValue: { fontSize: 18, fontWeight: '700', color: '#F97316' },
  tenancyDates: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9FAFB', borderRadius: 12, padding: 14 },
  tenancyActions: { marginTop: 12, alignItems: 'flex-start' },
  viewDetailsButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 325,
    height: 50,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#FF6900',
  },
  viewDetailsText: { fontSize: 15, fontWeight: '600', color: '#ffffff' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    padding: 20,
    justifyContent: 'center',
    textAlign: 'center',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    maxHeight: '85%',
    ...Platform.select({
      web: { boxShadow: '0 16px 40px rgba(15, 23, 42, 0.25)' },
      default: { shadowColor: '#0F172A', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 16, elevation: 10 },
    }),
  },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#1E3A5F' },
  modalCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E9EEF5',
  },
  modalImage: { width: '100%', height: 180, borderRadius: 12, marginBottom: 12 },
  modalSection: { marginBottom: 16 },
  modalRoomTitle: { fontSize: 20, fontWeight: '700', color: '#1E3A5F' },
  modalRoomType: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  modalInfoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 12 },
  modalInfoItem: { width: '47%', backgroundColor: '#F8FAFC', borderRadius: 12, padding: 10 },
  modalInfoLabel: { fontSize: 11, color: '#9CA3AF', marginBottom: 4 },
  modalInfoValue: { fontSize: 14, fontWeight: '600', color: '#1E3A5F' },
  modalSectionTitle: { fontSize: 14, fontWeight: '600', color: '#1E3A5F', marginBottom: 8 },
  modalDateRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  modalDateLabel: { fontSize: 12, color: '#6B7280' },
  modalDateValue: { fontSize: 12, fontWeight: '600', color: '#1E3A5F' },
  modalAmenities: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  modalAmenityChip: { backgroundColor: '#E9EEF5', borderRadius: 16, paddingVertical: 6, paddingHorizontal: 10 },
  modalAmenityText: { fontSize: 11, color: '#1E3A5F', fontWeight: '600' },
  modalRulesSection: { marginBottom: 12 },
  modalRuleTitle: { fontSize: 13, fontWeight: '700', color: '#1E3A5F', marginBottom: 6 },
  modalRuleParagraph: { fontSize: 12, color: '#6B7280', lineHeight: 18 },
  dateItem: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  dateItemIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  dateDivider: { width: 1, height: 40, backgroundColor: '#E5E7EB', marginHorizontal: 12 },
  dateLabel: { fontSize: 11, color: '#9CA3AF' },
  dateValue: { fontSize: 13, fontWeight: '600', color: '#1E3A5F' },
  billingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 25,
    marginBottom: 16,
    ...Platform.select({
      web: { boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
      default: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
    }),
  },
  billingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  billingLabel: { fontSize: 12, color: '#6B7280' },
  billingValue: { fontSize: 14, fontWeight: '600', color: '#1E3A5F', marginBottom: 8 },
  billingAmount: { fontSize: 20, fontWeight: '700', color: '#FF6900' },
  billingButton: {
    marginTop: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#FF6900',
  },
  billingButtonText: { fontSize: 14, fontWeight: '600', color: '#FFFFFF' },
  maintenanceRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  maintenanceLabel: { fontSize: 12, color: '#6B7280' },
  maintenanceValue: { fontSize: 13, fontWeight: '600', color: '#1E3A5F' },
  maintenanceDescription: { marginTop: 10, fontSize: 12, color: '#6B7280', lineHeight: 18 },
  maintenanceEmpty: { marginTop: 20, fontSize: 15, color: '#9CA3AF', textAlign: 'center', marginBottom: 10, fontStyle: 'italic', },
  bottomSpacer: { height: Platform.OS === 'ios' ? 120 : 100 },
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
      ios: { shadowColor: '#F97316', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8 },
      android: { elevation: 8 },
      web: { boxShadow: '0 4px 16px rgba(249, 115, 22, 0.4)' },
    }),
  },
});
