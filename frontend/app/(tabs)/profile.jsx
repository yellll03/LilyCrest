import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator, Image, Platform, Modal, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { apiService } from '../../src/services/api';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../src/context/ThemeContext';

const validatePhone = (phone) => {
  if (!phone) return { valid: true, error: '' };
  const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
  if (!/^[\d+]+$/.test(cleanPhone)) return { valid: false, error: 'Phone number can only contain numbers' };
  if (cleanPhone.length < 10) return { valid: false, error: 'Phone number must be at least 10 digits' };
  return { valid: true, error: '' };
};

const validateName = (name) => {
  if (!name.trim()) return { valid: false, error: 'Name is required' };
  if (name.trim().length < 2) return { valid: false, error: 'Name must be at least 2 characters' };
  return { valid: true, error: '' };
};

export default function ProfileScreen() {
  const { user, logout, updateUser } = useAuth();
  const router = useRouter();
  const { colors, isDarkMode } = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ name: user?.name || '', phone: user?.phone || '', address: user?.address || '' });
  const [errors, setErrors] = useState({ name: '', phone: '', address: '' });
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const iconTint = '#1E3A5F';

  useEffect(() => {
    if (isEditing) {
      const nameValidation = validateName(formData.name);
      const phoneValidation = validatePhone(formData.phone);
      setErrors({ name: nameValidation.error, phone: phoneValidation.error, address: '' });
    }
  }, [formData, isEditing]);

  const handleLogout = () => setLogoutModalVisible(true);

  const confirmLogout = async () => {
    setLogoutModalVisible(false);
    await logout();
    router.replace('/');
  };

  const handleSave = async () => {
    const nameValidation = validateName(formData.name);
    const phoneValidation = validatePhone(formData.phone);
    if (!nameValidation.valid || !phoneValidation.valid) { Alert.alert('Validation Error', 'Please fix the errors before saving'); return; }
    setIsLoading(true);
    try {
      const response = await apiService.updateProfile(formData);
      updateUser(response.data);
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) { Alert.alert('Permission Required', 'Please allow access to your photo library'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1, 1], quality: 0.5, base64: true });
    if (!result.canceled && result.assets[0].base64) {
      const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
      try {
        setIsLoading(true);
        const response = await apiService.updateProfile({ picture: base64Image });
        updateUser(response.data);
        Alert.alert('Success', 'Profile picture updated');
      } catch (error) {
        Alert.alert('Error', 'Failed to update profile picture');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const menuItems = [
    { icon: 'receipt-outline', label: 'Billing History', onPress: () => router.push({ pathname: '/(tabs)/billing', params: { from: 'profile' } }) },
    { icon: 'folder-outline', label: 'Documents', onPress: () => router.push('/my-documents') },
    { icon: 'settings-outline', label: 'Settings', onPress: () => router.push('/settings') },
    { icon: 'chatbubbles-outline', label: 'Help & Support', onPress: () => router.push('/(tabs)/chatbot') },
    { icon: 'information-circle-outline', label: 'About', onPress: () => router.push('/about') },
  ];
  const accountSettings = [
    { icon: 'home', label: 'Room Details', onPress: () => {}, badge: null },
    { icon: 'people', label: 'Roommates', onPress: () => {}, badge: '2' },
    { icon: 'create', label: 'Edit Profile', onPress: () => setIsEditing(true), badge: null },
  ];

  const isFormValid = !errors.name && !errors.phone && formData.name.trim().length > 0;
  const styles = createStyles(colors, isDarkMode);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Profile</Text>
          <TouchableOpacity style={styles.bellButton}>
            <Ionicons name="notifications-outline" size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {isEditing ? (
          <View style={styles.editForm}>
            <View style={styles.formHeader}><Text style={styles.sectionTitle}>Edit Profile</Text><TouchableOpacity onPress={() => { setIsEditing(false); setFormData({ name: user?.name || '', phone: user?.phone || '', address: user?.address || '' }); }}><Ionicons name="close" size={24} color={colors.textMuted} /></TouchableOpacity></View>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Full Name *</Text>
              <TextInput style={[styles.input, errors.name ? styles.inputError : null]} value={formData.name} onChangeText={(text) => setFormData({ ...formData, name: text })} placeholder="Enter your full name" placeholderTextColor={colors.textMuted} />
              {errors.name ? <View style={styles.errorContainer}><Ionicons name="alert-circle" size={14} color="#EF4444" /><Text style={styles.errorText}>{errors.name}</Text></View> : null}
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Phone Number</Text>
              <TextInput style={[styles.input, errors.phone ? styles.inputError : null]} value={formData.phone} onChangeText={(text) => setFormData({ ...formData, phone: text })} placeholder="Enter your phone" placeholderTextColor={colors.textMuted} keyboardType="numeric" />
              {errors.phone ? <View style={styles.errorContainer}><Ionicons name="alert-circle" size={14} color="#EF4444" /><Text style={styles.errorText}>{errors.phone}</Text></View> : null}
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Address</Text>
              <TextInput style={[styles.input, styles.textArea]} value={formData.address} onChangeText={(text) => setFormData({ ...formData, address: text })} placeholder="Enter your address (optional)" placeholderTextColor={colors.textMuted} multiline numberOfLines={3} />
            </View>
            <TouchableOpacity style={[styles.saveButton, !isFormValid && styles.saveButtonDisabled]} onPress={handleSave} disabled={isLoading || !isFormValid}>
              {isLoading ? <ActivityIndicator color="#FFFFFF" /> : <><Ionicons name="checkmark" size={20} color="#FFFFFF" /><Text style={styles.saveButtonText}>Save Changes</Text></>}
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.profileCard}>
              <View style={styles.profileCover}>
                <View style={styles.coverCircleLarge} />
                <View style={styles.coverCircleSmall} />
                <Text style={styles.coverHint}>user...</Text>
              </View>
              <View style={styles.profileBody}>
                <TouchableOpacity style={styles.avatarContainer} onPress={pickImage}>
                  {user?.picture ? (
                    <Image source={{ uri: user.picture }} style={styles.avatar} />
                  ) : (
                    <View style={styles.avatarPlaceholder}>
                      <Ionicons name="person" size={26} color="#FFFFFF" />
                    </View>
                  )}
                </TouchableOpacity>
                <Text style={styles.userName}>{user?.name || 'John Doe'}</Text>
                <View style={styles.userMetaRow}>
                  <Ionicons name="location-outline" size={12} color="#9CA3AF" />
                  <Text style={styles.userMeta}>Room 8 - 304 • Sunset hall</Text>
                </View>
                <View style={styles.activePill}>
                  <Text style={styles.activeText}>Active</Text>
                </View>
              </View>
            </View>

            <View style={styles.moveCard}>
              <View style={styles.moveItem}>
                <Text style={styles.moveLabel}>Move-in</Text>
                <Text style={styles.moveValue}>Jan 5, 2026</Text>
              </View>
              <View style={styles.moveDivider} />
              <View style={styles.moveItem}>
                <Text style={styles.moveLabel}>Move-out</Text>
                <Text style={styles.moveValue}>June 5, 2026</Text>
              </View>
            </View>

            <Text style={styles.sectionLabelText}>CONTACT INFO</Text>
            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <Ionicons name="mail" size={16} color={iconTint} />
                </View>
                <View style={styles.infoTextWrap}>
                  <Text style={styles.infoLabel}>Email</Text>
                  <Text style={styles.infoValue}>{user?.email || 'john.doe@university.edu'}</Text>
                </View>
              </View>
              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <Ionicons name="call" size={16} color={iconTint} />
                </View>
                <View style={styles.infoTextWrap}>
                  <Text style={styles.infoLabel}>Phone</Text>
                  <Text style={styles.infoValue}>+63 993 569 8499</Text>
                </View>
              </View>
            </View>

            <Text style={styles.sectionLabelText}>EMERGENCY CONTACT</Text>
            <View style={styles.infoCard}>
              <View style={styles.infoRowBetween}>
                <View style={styles.infoIcon}>
                  <Ionicons name="person" size={16} color={iconTint} />
                </View>
                <View style={styles.infoTextWrap}>
                  <Text style={styles.infoLabel}>Contact Name</Text>
                  <Text style={styles.infoValue}>Maria Martinez</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
              </View>
              <View style={styles.infoRowBetween}>
                <View style={styles.infoIcon}>
                  <Ionicons name="call" size={16} color={iconTint} />
                </View>
                <View style={styles.infoTextWrap}>
                  <Text style={styles.infoLabel}>Emergency Phone</Text>
                  <Text style={styles.infoValue}>+63 993 569 8499</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
              </View>
            </View>

            <Text style={styles.sectionLabelText}>ACCOUNT SETTINGS</Text>
            <View style={styles.settingsCard}>
              {accountSettings.map((item, index) => (
                <TouchableOpacity key={item.label} style={[styles.settingsRow, index === accountSettings.length - 1 && styles.settingsRowDivider]} onPress={item.onPress}>
                  <View style={styles.settingsLeft}>
                    <View style={styles.settingsIcon}>
                      <Ionicons name={item.icon} size={16} color={iconTint} />
                    </View>
                    <Text style={styles.settingsText}>{item.label}</Text>
                  </View>
                  {item.badge ? (
                    <View style={styles.badge}><Text style={styles.badgeText}>{item.badge}</Text></View>
                  ) : (
                    <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
                  )}
                </TouchableOpacity>
              ))}
              <View style={[styles.settingsRow, styles.settingsRowLast]}>
                <View style={styles.settingsLeft}>
                  <View style={styles.settingsIcon}>
                    <Ionicons name="notifications" size={16} color={iconTint} />
                  </View>
                  <Text style={styles.settingsText}>Notification</Text>
                </View>
                <Switch
                  value={notificationsEnabled}
                  onValueChange={setNotificationsEnabled}
                  trackColor={{ false: '#E5E7EB', true: '#F97316' }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>

            <Text style={styles.sectionLabelText}>OTHER</Text>
            <View style={styles.menuSection}>
              {menuItems.map((item, index) => (
                <TouchableOpacity key={item.label} style={[styles.menuItem, index === menuItems.length - 1 && styles.menuItemLast]} onPress={item.onPress} activeOpacity={0.7}>
                  <View style={styles.menuItemLeft}>
                    <View style={styles.menuIconContainer}><Ionicons name={item.icon} size={20} color={iconTint} /></View>
                    <Text style={styles.menuItemText}>{item.label}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={18} color="#EF4444" />
              <Text style={styles.logoutText}>Sign Out</Text>
            </TouchableOpacity>
            <View style={styles.bottomSpacer} />
          </>
        )}
      </ScrollView>

      <Modal visible={logoutModalVisible} transparent={true} animationType="fade" onRequestClose={() => setLogoutModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIconContainer}><Ionicons name="log-out-outline" size={32} color="#EF4444" /></View>
            <Text style={styles.modalTitle}>Sign Out?</Text>
            <Text style={styles.modalMessage}>Are you sure you want to sign out?</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalCancelButton} onPress={() => setLogoutModalVisible(false)}><Text style={styles.modalCancelText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirmButton} onPress={confirmLogout}><Text style={styles.modalConfirmText}>Sign Out</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const createStyles = (colors, isDarkMode) => StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: 24 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  headerTitle: { fontSize: 19, fontWeight: '700', color: '#111827' },
  bellButton: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB' },
  profileCard: { marginHorizontal: 20, borderRadius: 22, backgroundColor: '#FFFFFF', overflow: 'hidden', marginTop: 8, ...Platform.select({ ios: { shadowColor: '#111827', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 14 }, android: { elevation: 6 }, web: { boxShadow: '0 6px 18px rgba(17,24,39,0.08)' } }) },
  profileCover: { height: 118, backgroundColor: '#E9EDF5', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  coverCircleLarge: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(30,58,95,0.08)', right: -60, top: -70 },
  coverCircleSmall: { position: 'absolute', width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(30,58,95,0.12)', left: -30, bottom: -40 },
  coverHint: { color: '#9CA3AF', fontSize: 12 },
  profileBody: { alignItems: 'center', padding: 16, paddingTop: 0 },
  avatarContainer: { marginTop: -36, borderRadius: 22, overflow: 'hidden', borderWidth: 4, borderColor: '#FFFFFF' },
  avatar: { width: 74, height: 74, borderRadius: 22 },
  avatarPlaceholder: { width: 74, height: 74, borderRadius: 22, backgroundColor: '#1E3A5F', justifyContent: 'center', alignItems: 'center' },
  userName: { fontSize: 19, fontWeight: '700', color: '#111827', marginTop: 10 },
  userMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  userMeta: { fontSize: 12, color: '#9CA3AF' },
  activePill: { marginTop: 10, backgroundColor: '#16A34A', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999 },
  activeText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
  moveCard: { marginHorizontal: 20, marginTop: 14, backgroundColor: '#FFE8C7', borderRadius: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, borderWidth: 1, borderColor: '#F4C58B' },
  moveItem: { flex: 1, alignItems: 'center' },
  moveLabel: { fontSize: 11, color: '#8B5A2B', marginBottom: 4 },
  moveValue: { fontSize: 13, fontWeight: '700', color: '#7C4A1B' },
  moveDivider: { width: 1, height: 36, backgroundColor: '#F5C895' },
  sectionLabelText: { marginTop: 16, marginBottom: 8, marginHorizontal: 20, fontSize: 11, fontWeight: '700', color: '#9CA3AF', letterSpacing: 0.6 },
  infoCard: { marginHorizontal: 20, backgroundColor: '#FFFFFF', borderRadius: 16, padding: 12, borderWidth: 1, borderColor: '#E5E7EB', gap: 10 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  infoRowBetween: { flexDirection: 'row', alignItems: 'center', gap: 10, justifyContent: 'space-between' },
  infoIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', backgroundColor: '#EEF2FF' },
  infoTextWrap: { flex: 1 },
  infoLabel: { fontSize: 11, color: '#9CA3AF' },
  infoValue: { fontSize: 13, fontWeight: '600', color: '#111827', marginTop: 2 },
  settingsCard: { marginHorizontal: 20, backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#E5E7EB', overflow: 'hidden' },
  settingsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  settingsRowDivider: { borderBottomWidth: 0 },
  settingsRowLast: { borderBottomWidth: 0 },
  settingsLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  settingsIcon: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center', backgroundColor: '#EEF2FF' },
  settingsText: { fontSize: 13, fontWeight: '600', color: '#111827' },
  badge: { backgroundColor: '#F97316', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  menuSection: { backgroundColor: '#FFFFFF', marginHorizontal: 20, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#E5E7EB' },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  menuItemLast: { borderBottomWidth: 0 },
  menuItemLeft: { flexDirection: 'row', alignItems: 'center' },
  menuIconContainer: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12, backgroundColor: '#EEF2FF' },
  menuItemText: { fontSize: 15, color: colors.text, fontWeight: '500' },
  logoutButton: { marginHorizontal: 20, marginTop: 20, borderRadius: 12, borderWidth: 1, borderColor: '#FCA5A5', backgroundColor: '#FEE2E2', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12 },
  logoutText: { fontSize: 14, fontWeight: '700', color: '#EF4444' },
  editForm: { backgroundColor: colors.surface, marginHorizontal: 20, borderRadius: 16, padding: 20, borderWidth: isDarkMode ? 1 : 0, borderColor: colors.border },
  formHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: colors.text },
  inputContainer: { marginBottom: 16 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: colors.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { borderWidth: 1.5, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, color: colors.text, backgroundColor: colors.inputBg },
  inputError: { borderColor: '#EF4444', backgroundColor: isDarkMode ? 'rgba(239,68,68,0.1)' : '#FEF2F2' },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  errorContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 4 },
  errorText: { fontSize: 12, color: '#EF4444' },
  saveButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1E3A5F', paddingVertical: 14, borderRadius: 12, marginTop: 8, gap: 8 },
  saveButtonDisabled: { backgroundColor: colors.textMuted },
  saveButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  bottomSpacer: { height: Platform.OS === 'ios' ? 100 : 80 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { backgroundColor: colors.surface, borderRadius: 20, padding: 24, width: '100%', maxWidth: 320, alignItems: 'center' },
  modalIconContainer: { width: 64, height: 64, borderRadius: 32, backgroundColor: isDarkMode ? 'rgba(239,68,68,0.2)' : '#FEE2E2', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 20, fontWeight: '600', color: colors.text, marginBottom: 8 },
  modalMessage: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  modalButtons: { flexDirection: 'row', gap: 12, width: '100%' },
  modalCancelButton: { flex: 1, paddingVertical: 12, borderRadius: 10, borderWidth: 1.5, borderColor: colors.border, alignItems: 'center' },
  modalCancelText: { fontSize: 15, fontWeight: '600', color: colors.textSecondary },
  modalConfirmButton: { flex: 1, paddingVertical: 12, borderRadius: 10, backgroundColor: '#EF4444', alignItems: 'center' },
  modalConfirmText: { fontSize: 15, fontWeight: '600', color: '#FFFFFF' },
});
