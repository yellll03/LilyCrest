import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, Modal, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function BankTransferScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [showUpload, setShowUpload] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [notes, setNotes] = useState('');
  const [proofSubmitted, setProofSubmitted] = useState(false);
  const getParam = (key, fallback) => {
    const value = params[key];
    if (Array.isArray(value)) {
      return value[0] || fallback;
    }
    return value ?? fallback;
  };

  const title = getParam('title', 'Monthly Rent Payment');
  const billingPeriod = getParam('billingPeriod', 'January 2026');
  const amount = getParam('amount', '₱5,000.00');
  const dueDate = getParam('dueDate', 'January 15, 2026');
  const billId = getParam('billId', 'RENT-2026-01-001');

  const handleCopy = () => {
    Alert.alert('Copied', 'Account number copied.');
  };

  const handleSelectFile = (type) => {
    const options = {
      camera: { name: 'camera_capture.jpg', size: '2.1 MB' },
      gallery: { name: 'gallery_upload.png', size: '1.4 MB' },
      pdf: { name: 'payment_receipt.pdf', size: '410 KB' },
    };
    setUploadedFile(options[type]);
  };

  const handleSubmitProof = () => {
    if (!uploadedFile) {
      Alert.alert('Missing file', 'Please upload your payment receipt first.');
      return;
    }
    setProofSubmitted(true);
  };

  const handleReturnToBilling = () => {
    setProofSubmitted(false);
    setShowUpload(false);
    router.push('/(tabs)/billing');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Bank Transfer</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <Text style={styles.heroLabel}>Paying for</Text>
          <Text style={styles.heroTitle}>{title} - {billingPeriod}</Text>
          <Text style={styles.heroSubLabel}>Amount Due</Text>
          <Text style={styles.heroAmount}>{amount}</Text>
          <View style={styles.heroDivider} />
          <Text style={styles.heroDue}>Due Date: {dueDate}</Text>
          <Text style={styles.heroBillId}>Bill ID: {billId}</Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>Bank Transfer Details</Text>
          <View style={styles.detailBlock}>
            <Text style={styles.detailLabel}>Bank Name</Text>
            <Text style={styles.detailValue}>BDO Unibank</Text>
          </View>
          <View style={styles.detailBlock}>
            <Text style={styles.detailLabel}>Account Name</Text>
            <Text style={styles.detailValue}>Dormitory Corporation</Text>
          </View>
          <View style={styles.detailBlock}>
            <Text style={styles.detailLabel}>Account Number</Text>
            <View style={styles.accountRow}>
              <Text style={styles.accountNumber}>1234-5678-9012</Text>
              <TouchableOpacity style={styles.copyButton} onPress={handleCopy}>
                <Text style={styles.copyText}>Copy</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>QR Code for Payment</Text>
          <View style={styles.qrBox}>
            {Array.from({ length: 144 }).map((_, index) => (
              <View key={index} style={styles.qrCell} />
            ))}
          </View>
          <Text style={styles.qrHint}>Scan this code with your banking app</Text>
        </View>

        <View style={styles.nextStepsCard}>
          <View style={styles.nextStepsAccent} />
          <View style={styles.nextStepsContent}>
            <Text style={styles.nextStepsTitle}>Next Steps</Text>
            <View style={styles.nextStepsItem}>
              <Text style={styles.nextStepsBullet}>•</Text>
              <Text style={styles.nextStepsText}>Complete the transfer using your banking app</Text>
            </View>
            <View style={styles.nextStepsItem}>
              <Text style={styles.nextStepsBullet}>•</Text>
              <Text style={styles.nextStepsText}>Take a screenshot or save the transaction receipt</Text>
            </View>
            <View style={styles.nextStepsItem}>
              <Text style={styles.nextStepsBullet}>•</Text>
              <Text style={styles.nextStepsText}>Upload your proof of payment in the next step</Text>
            </View>
            <View style={styles.nextStepsItem}>
              <Text style={styles.nextStepsBullet}>•</Text>
              <Text style={styles.nextStepsText}>Wait for admin verification (24-48 hours)</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.uploadButton} onPress={() => setShowUpload(true)}>
          <Text style={styles.uploadText}>Upload Proof of Payment</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal transparent animationType="fade" visible={showUpload} onRequestClose={() => setShowUpload(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <TouchableOpacity style={styles.modalBack} onPress={() => setShowUpload(false)}>
                <Ionicons name="chevron-back" size={22} color="#111827" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Upload Proof</Text>
              <View style={styles.modalSpacer} />
            </View>

            <ScrollView contentContainerStyle={styles.modalContent} showsVerticalScrollIndicator={false}>
              {proofSubmitted ? (
                <View style={styles.successCard}>
                  <View style={styles.successIcon}>
                    <Ionicons name="checkmark" size={26} color="#16A34A" />
                  </View>
                  <Text style={styles.successTitle}>Proof Submitted</Text>
                  <Text style={styles.successText}>
                    Your payment proof has been successfully submitted to the admin for verification.
                  </Text>
                  <View style={styles.successMetaCard}>
                    <View>
                      <Text style={styles.successMetaLabel}>Status</Text>
                      <Text style={styles.successMetaValue}>Pending Verification</Text>
                    </View>
                    <View>
                      <Text style={styles.successMetaLabel}>Submitted</Text>
                      <Text style={styles.successMetaValue}>Feb 10, 2026, 12:00 AM</Text>
                    </View>
                  </View>
                  <Text style={styles.successNote}>
                    You will receive a notification once your payment has been verified. This typically takes 24-48 hours.
                  </Text>
                  <TouchableOpacity style={styles.returnButton} onPress={handleReturnToBilling}>
                    <Text style={styles.returnText}>Return to Billing</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  <View style={styles.summaryCard}>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Bill Reference</Text>
                      <Text style={styles.summaryValue}>{billId}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Description</Text>
                      <Text style={styles.summaryValue}>{title} - {billingPeriod}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Amount</Text>
                      <Text style={styles.summaryValue}>{amount}</Text>
                    </View>
                  </View>

                  {!uploadedFile ? (
                    <View style={styles.uploadCard}>
                      <View style={styles.uploadIconCircle}>
                        <Ionicons name="cloud-upload-outline" size={26} color="#6B7280" />
                      </View>
                      <Text style={styles.uploadTitle}>Upload Payment Receipt</Text>
                      <Text style={styles.uploadHint}>Choose how you want to upload your proof</Text>
                      <TouchableOpacity style={styles.uploadOption} onPress={() => handleSelectFile('camera')}>
                        <Text style={styles.uploadOptionText}>Take Photo</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.uploadOption} onPress={() => handleSelectFile('gallery')}>
                        <Text style={styles.uploadOptionText}>Choose from Gallery</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.uploadOption} onPress={() => handleSelectFile('pdf')}>
                        <Text style={styles.uploadOptionText}>Upload Document (PDF)</Text>
                      </TouchableOpacity>
                      <Text style={styles.uploadNote}>Accepted formats: JPG, PNG, PDF • Maximum size: 5MB</Text>
                    </View>
                  ) : (
                    <View style={styles.fileCard}>
                      <Text style={styles.fileTitle}>File Uploaded</Text>
                      <View style={styles.fileRow}>
                        <View style={styles.fileIcon}>
                          <Ionicons name="document-text-outline" size={20} color="#6B7280" />
                        </View>
                        <View style={styles.fileInfo}>
                          <Text style={styles.fileName}>{uploadedFile.name}</Text>
                          <Text style={styles.fileSize}>{uploadedFile.size}</Text>
                        </View>
                      </View>
                      <View style={styles.fileActions}>
                        <TouchableOpacity style={styles.fileButton} onPress={() => setUploadedFile(null)}>
                          <Text style={styles.fileButtonText}>Remove</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.fileButton} onPress={() => setUploadedFile(null)}>
                          <Text style={styles.fileButtonText}>Replace</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}

                  <View style={styles.notesBlock}>
                    <Text style={styles.notesLabel}>Additional Notes (Optional)</Text>
                    <TextInput
                      style={styles.notesInput}
                      placeholder="Add any reference numbers, transaction time, or other relevant details..."
                      placeholderTextColor="#9CA3AF"
                      multiline
                      value={notes}
                      onChangeText={setNotes}
                    />
                  </View>

                  <TouchableOpacity style={styles.submitButton} onPress={handleSubmitProof}>
                    <Text style={styles.submitText}>Submit for Verification</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.cancelButton} onPress={() => setShowUpload(false)}>
                    <Text style={styles.cancelText}>Cancel</Text>
                  </TouchableOpacity>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  },
  headerSpacer: {
    width: 36,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 28,
  },
  heroCard: {
    backgroundColor: '#111827',
    borderRadius: 18,
    padding: 18,
  },
  heroLabel: {
    fontSize: 12,
    color: '#D1D5DB',
  },
  heroTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 4,
  },
  heroSubLabel: {
    fontSize: 12,
    color: '#D1D5DB',
    marginTop: 16,
  },
  heroAmount: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 6,
  },
  heroDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.15)',
    marginVertical: 16,
  },
  heroDue: {
    fontSize: 12,
    color: '#D1D5DB',
  },
  heroBillId: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 6,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 16,
    marginTop: 14,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  detailBlock: {
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  accountNumber: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    letterSpacing: 0.6,
  },
  copyButton: {
    backgroundColor: '#2563EB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  copyText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  qrBox: {
    width: 170,
    height: 170,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F3F4F6',
    alignSelf: 'center',
    padding: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  qrCell: {
    width: 10,
    height: 10,
    borderWidth: 0.5,
    borderColor: '#D1D5DB',
  },
  qrHint: {
    textAlign: 'center',
    fontSize: 12,
    color: '#6B7280',
  },
  nextStepsCard: {
    backgroundColor: '#FFFBEB',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginTop: 16,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  nextStepsAccent: {
    width: 6,
    backgroundColor: '#F59E0B',
    borderRadius: 999,
    marginRight: 12,
  },
  nextStepsContent: {
    flex: 1,
  },
  nextStepsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#B45309',
    marginBottom: 8,
  },
  nextStepsItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  nextStepsBullet: {
    fontSize: 14,
    color: '#B45309',
    marginRight: 8,
  },
  nextStepsText: {
    flex: 1,
    fontSize: 12,
    color: '#92400E',
    lineHeight: 18,
  },
  uploadButton: {
    backgroundColor: '#16A34A',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 18,
  },
  uploadText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.35)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '92%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalBack: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
  },
  modalTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  modalSpacer: {
    width: 36,
  },
  modalContent: {
    padding: 16,
    paddingBottom: 24,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 16,
  },
  summaryRow: {
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
    marginTop: 4,
  },
  uploadCard: {
    marginTop: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#2563EB',
    borderStyle: 'dashed',
    backgroundColor: '#EFF6FF',
    padding: 16,
    alignItems: 'center',
  },
  uploadIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 10,
  },
  uploadTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  uploadHint: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 6,
    marginBottom: 12,
  },
  uploadOption: {
    width: '100%',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginBottom: 10,
  },
  uploadOptionText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
  },
  uploadNote: {
    fontSize: 11,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 6,
  },
  fileCard: {
    marginTop: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#16A34A',
    padding: 16,
  },
  fileTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#15803D',
    marginBottom: 10,
  },
  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  fileIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
  },
  fileSize: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  fileActions: {
    flexDirection: 'row',
    gap: 10,
  },
  fileButton: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  fileButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
  },
  notesBlock: {
    marginTop: 16,
  },
  notesLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 12,
    minHeight: 90,
    fontSize: 12,
    color: '#111827',
    textAlignVertical: 'top',
    backgroundColor: '#FFFFFF',
  },
  submitButton: {
    backgroundColor: '#16A34A',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 18,
  },
  submitText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cancelButton: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  successCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#16A34A',
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  successIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#ECFDF3',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  successTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  successText: {
    fontSize: 13,
    color: '#4B5563',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 16,
    lineHeight: 18,
  },
  successMetaCard: {
    width: '100%',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  successMetaLabel: {
    fontSize: 11,
    color: '#6B7280',
    marginBottom: 4,
  },
  successMetaValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111827',
  },
  successNote: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 18,
  },
  returnButton: {
    width: '100%',
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  returnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
