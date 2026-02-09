import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';

export default function AppHeader({ showProfile = true }) {
  const router = useRouter();
  const { user } = useAuth();
  const displayName = user?.displayName || user?.name || user?.email || 'Account';

  return (
    <View style={styles.header}>
      <View style={styles.titleContainer}>
        <Text style={styles.greeting}>Welcome</Text>
        <Text style={styles.title} numberOfLines={1}>{displayName}</Text>
      </View>

      {showProfile && (
        <TouchableOpacity 
          style={styles.notificationButton} 
          onPress={() => router.push('/(tabs)/notifications')}
        >
          <Ionicons name="notifications-outline" size={26} color="#FFFFFF" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    backgroundColor: '#1E3A5F',
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingTop: Platform.OS === 'ios' ? 56 : 16,
    position: 'relative',
  },
  titleContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  greeting: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '600',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 2,
  },
  notificationButton: {
    position: 'absolute',
    right: 16,
    top: Platform.OS === 'ios' ? 52 : 20,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
});
