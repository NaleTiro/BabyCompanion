import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

export default function NotificationsScreen({ navigation }) {
  const [notifications, setNotifications] = useState({
    feeding: true,
    sleep: true,
    diaper: false,
    appointments: true,
    milestones: true,
    community: false,
    marketing: false,
  });

  const notificationItems = [
    { key: 'feeding', title: 'Feeding Reminders', subtitle: 'Get notified about feeding times', icon: 'restaurant-outline' },
    { key: 'sleep', title: 'Sleep Tracking', subtitle: 'Sleep schedule notifications', icon: 'moon-outline' },
    { key: 'diaper', title: 'Diaper Changes', subtitle: 'Reminders for diaper changes', icon: 'water-outline' },
    { key: 'appointments', title: 'Appointments', subtitle: 'Doctor appointments and check-ups', icon: 'calendar-outline' },
    { key: 'milestones', title: 'Milestones', subtitle: 'Celebrate baby milestones', icon: 'trophy-outline' },
    { key: 'community', title: 'Community Updates', subtitle: 'New posts and discussions', icon: 'people-outline' },
    { key: 'marketing', title: 'Promotional Offers', subtitle: 'Special deals and offers', icon: 'gift-outline' },
  ];

  const toggleNotification = (key) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#f8f9fa', '#e9ecef']}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Notifications</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>1</Text>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
          {/* Notification Settings */}
          <BlurView intensity={15} style={styles.section}>
            <Text style={styles.sectionTitle}>Notification Settings</Text>
            
            {notificationItems.map((item) => (
              <View key={item.key} style={styles.notificationItem}>
                <View style={styles.notificationLeft}>
                  <View style={styles.notificationIcon}>
                    <Ionicons name={item.icon} size={20} color="#4A4A8A" />
                  </View>
                  <View style={styles.notificationContent}>
                    <Text style={styles.notificationTitle}>{item.title}</Text>
                    <Text style={styles.notificationSubtitle}>{item.subtitle}</Text>
                  </View>
                </View>
                <Switch
                  value={notifications[item.key]}
                  onValueChange={() => toggleNotification(item.key)}
                  trackColor={{ false: '#E0E0E0', true: '#B19CD9' }}
                  thumbColor={notifications[item.key] ? '#4A4A8A' : '#f4f3f4'}
                />
              </View>
            ))}
          </BlurView>

          {/* Recent Notifications */}
          <BlurView intensity={15} style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Notifications</Text>
            
            <TouchableOpacity style={styles.recentItem}>
              <View style={[styles.recentIcon, { backgroundColor: '#FFB5B5' }]}>
                <Ionicons name="restaurant" size={20} color="#FFF" />
              </View>
              <View style={styles.recentContent}>
                <Text style={styles.recentTitle}>Feeding Time</Text>
                <Text style={styles.recentSubtitle}>It's time for Jayden's feeding</Text>
                <Text style={styles.recentTime}>5 minutes ago</Text>
              </View>
              <View style={styles.unreadDot} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.recentItem}>
              <View style={[styles.recentIcon, { backgroundColor: '#8B7FC7' }]}>
                <Ionicons name="moon" size={20} color="#FFF" />
              </View>
              <View style={styles.recentContent}>
                <Text style={styles.recentTitle}>Sleep Tracking</Text>
                <Text style={styles.recentSubtitle}>Sleep session ended - 3 hours</Text>
                <Text style={styles.recentTime}>2 hours ago</Text>
              </View>
            </TouchableOpacity>
          </BlurView>
          
          <View style={{ height: 20 }} />
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  gradient: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  badge: {
    backgroundColor: '#FF4757',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 20,
    padding: 20,
    marginBottom: 15,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  notificationLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(74, 74, 138, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  notificationSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
    position: 'relative',
  },
  recentIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  recentContent: {
    flex: 1,
  },
  recentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  recentSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  recentTime: {
    fontSize: 12,
    color: '#999',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF4757',
    position: 'absolute',
    top: 12,
    right: 0,
  },
});