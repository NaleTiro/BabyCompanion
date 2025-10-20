import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Switch,
  Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

export default function SettingsHelpScreen({ navigation }) {
  const [settings, setSettings] = useState({
    notifications: true,
    dataSync: true,
    analytics: false,
    locationServices: true,
    biometricAuth: false,
    darkMode: false,
  });

  const toggleSetting = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const settingsItems = [
    { key: 'notifications', title: 'Push Notifications', subtitle: 'Receive app notifications', icon: 'notifications-outline' },
    { key: 'dataSync', title: 'Cloud Sync', subtitle: 'Sync data across devices', icon: 'cloud-outline' },
    { key: 'analytics', title: 'Analytics', subtitle: 'Help improve the app', icon: 'analytics-outline' },
    { key: 'locationServices', title: 'Location Services', subtitle: 'For location-based features', icon: 'location-outline' },
    { key: 'biometricAuth', title: 'Biometric Login', subtitle: 'Use fingerprint or face ID', icon: 'finger-print-outline' },
    { key: 'darkMode', title: 'Dark Mode', subtitle: 'Switch to dark theme', icon: 'moon-outline' },
  ];

  const helpItems = [
    { title: 'Getting Started', subtitle: 'Learn the basics', icon: 'rocket-outline' },
    { title: 'Feeding Tracking', subtitle: 'How to log feedings', icon: 'restaurant-outline' },
    { title: 'Sleep Monitoring', subtitle: 'Track sleep patterns', icon: 'moon-outline' },
    { title: 'Growth Charts', subtitle: 'Understanding measurements', icon: 'trending-up-outline' },
    { title: 'Milestones', subtitle: 'Developmental tracking', icon: 'trophy-outline' },
    { title: 'Data Export', subtitle: 'Export your baby\'s data', icon: 'download-outline' },
  ];

  const supportItems = [
    { title: 'Contact Support', subtitle: 'Get help from our team', icon: 'headset-outline', action: () => Linking.openURL('mailto:support@babycompanion.com') },
    { title: 'Community Forum', subtitle: 'Connect with other parents', icon: 'people-outline', action: () => {} },
    { title: 'Video Tutorials', subtitle: 'Watch how-to guides', icon: 'play-circle-outline', action: () => {} },
    { title: 'FAQ', subtitle: 'Frequently asked questions', icon: 'help-circle-outline', action: () => {} },
    { title: 'Privacy Policy', subtitle: 'How we protect your data', icon: 'shield-outline', action: () => {} },
    { title: 'Terms of Service', subtitle: 'Usage terms and conditions', icon: 'document-text-outline', action: () => {} },
  ];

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
          <Text style={styles.headerTitle}>Settings & Help</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
          {/* App Settings */}
          <BlurView intensity={15} style={styles.section}>
            <Text style={styles.sectionTitle}>App Settings</Text>
            
            {settingsItems.map((item) => (
              <View key={item.key} style={styles.settingItem}>
                <View style={styles.settingLeft}>
                  <View style={styles.settingIcon}>
                    <Ionicons name={item.icon} size={20} color="#4A4A8A" />
                  </View>
                  <View style={styles.settingContent}>
                    <Text style={styles.settingTitle}>{item.title}</Text>
                    <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
                  </View>
                </View>
                <Switch
                  value={settings[item.key]}
                  onValueChange={() => toggleSetting(item.key)}
                  trackColor={{ false: '#E0E0E0', true: '#B19CD9' }}
                  thumbColor={settings[item.key] ? '#4A4A8A' : '#f4f3f4'}
                />
              </View>
            ))}
          </BlurView>

          {/* Help & Tutorials */}
          <BlurView intensity={15} style={styles.section}>
            <Text style={styles.sectionTitle}>Help & Tutorials</Text>
            
            {helpItems.map((item, index) => (
              <TouchableOpacity key={index} style={styles.helpItem}>
                <View style={styles.helpIcon}>
                  <Ionicons name={item.icon} size={20} color="#4A4A8A" />
                </View>
                <View style={styles.helpContent}>
                  <Text style={styles.helpTitle}>{item.title}</Text>
                  <Text style={styles.helpSubtitle}>{item.subtitle}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#999" />
              </TouchableOpacity>
            ))}
          </BlurView>

          {/* Support & Legal */}
          <BlurView intensity={15} style={styles.section}>
            <Text style={styles.sectionTitle}>Support & Legal</Text>
            
            {supportItems.map((item, index) => (
              <TouchableOpacity key={index} style={styles.supportItem} onPress={item.action}>
                <View style={styles.supportIcon}>
                  <Ionicons name={item.icon} size={20} color="#4A4A8A" />
                </View>
                <View style={styles.supportContent}>
                  <Text style={styles.supportTitle}>{item.title}</Text>
                  <Text style={styles.supportSubtitle}>{item.subtitle}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#999" />
              </TouchableOpacity>
            ))}
          </BlurView>

          {/* App Info */}
          <BlurView intensity={15} style={styles.section}>
            <Text style={styles.sectionTitle}>App Information</Text>
            
            <View style={styles.appInfo}>
              <View style={styles.appIcon}>
                <Ionicons name="baby-outline" size={30} color="#4A4A8A" />
              </View>
              <View style={styles.appDetails}>
                <Text style={styles.appName}>BabyCompanion</Text>
                <Text style={styles.appVersion}>Version 1.0.0</Text>
                <Text style={styles.appBuild}>Build 100</Text>
              </View>
            </View>

            <View style={styles.quickActions}>
              <TouchableOpacity style={styles.quickAction}>
                <Ionicons name="star-outline" size={20} color="#4A4A8A" />
                <Text style={styles.quickActionText}>Rate App</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickAction}>
                <Ionicons name="share-outline" size={20} color="#4A4A8A" />
                <Text style={styles.quickActionText}>Share App</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickAction}>
                <Ionicons name="refresh-outline" size={20} color="#4A4A8A" />
                <Text style={styles.quickActionText}>Check Updates</Text>
              </TouchableOpacity>
            </View>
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
  placeholder: {
    width: 40,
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
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(74, 74, 138, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  helpItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  helpIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(74, 74, 138, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  helpContent: {
    flex: 1,
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  helpSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  supportItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  supportIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(74, 74, 138, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  supportContent: {
    flex: 1,
  },
  supportTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  supportSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  appInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  appIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(74, 74, 138, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  appDetails: {
    flex: 1,
  },
  appName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  appVersion: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  appBuild: {
    fontSize: 12,
    color: '#999',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  quickAction: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  quickActionText: {
    fontSize: 12,
    color: '#4A4A8A',
    marginTop: 5,
    fontWeight: '600',
  },
});