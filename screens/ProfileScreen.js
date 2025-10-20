import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';

export default function ProfileScreen({ navigation }) {
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            const result = await signOut();
            if (!result.success) {
              Alert.alert('Error', result.error);
            }
          },
        },
      ]
    );
  };

  const menuItems = [
    {
      icon: 'bar-chart-outline',
      title: 'Stats and charts',
      color: '#87CEEB',
      hasNotification: false,
      screen: 'Stats',
    },
    {
      icon: 'bag-outline',
      title: 'Shop',
      color: '#98FB98',
      hasNotification: false,
      screen: 'Shop',
    },
    {
      icon: 'person-outline',
      title: 'Baby profile',
      color: '#FFD700',
      hasNotification: false,
      screen: 'BabyProfile',
    },
    {
      icon: 'person-add-outline',
      title: 'Add Baby',
      color: '#DDA0DD',
      hasNotification: false,
      screen: 'AddBaby',
    },
    {
      icon: 'notifications-outline',
      title: 'Notifications',
      color: '#87CEEB',
      hasNotification: true,
      screen: 'Notifications',
    },
    {
      icon: 'people-outline',
      title: 'Manage Caregivers',
      color: '#8B7FC7',
      hasNotification: false,
      screen: 'ManageCaregivers',
    },
    {
      icon: 'settings-outline',
      title: 'Settings and Help',
      color: '#6B73C4',
      hasNotification: false,
      screen: 'SettingsHelp',
    },
    {
      icon: 'heart',
      title: 'Favorites',
      color: '#FF6B6B',
      hasNotification: false,
      screen: 'Favorites',
    },
    {
      icon: 'calendar',
      title: 'My Appointments',
      color: '#4ECDC4',
      hasNotification: false,
      screen: 'MyAppointments',
    },
    {
      icon: 'log-out',
      title: 'Sign Out',
      color: '#FD79A8',
      hasNotification: false,
      action: 'signOut',
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.profileInfo}>
            <View style={styles.profileImage}>
              <Ionicons name="image" size={24} color="#999" />
            </View>
            <Text style={styles.profileName}>
              {user?.user_metadata?.full_name || 'Aphilile Bilitane'}
            </Text>
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.menuContainer}>
          {menuItems.map((item, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.menuItem}
              onPress={() => {
                if (item.action === 'signOut') {
                  handleSignOut();
                } else if (item.screen) {
                  navigation.navigate(item.screen);
                } else {
                  console.log(`Tapped on ${item.title}`);
                }
              }}
            >
              <View style={[styles.menuIcon, { backgroundColor: item.color }]}>
                <Ionicons name={item.icon} size={24} color="white" />
              </View>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <View style={styles.menuRight}>
                {item.hasNotification && (
                  <View style={styles.notificationBadge}>
                    <Text style={styles.notificationText}>{item.notificationCount}</Text>
                  </View>
                )}
                <Ionicons name="chevron-forward" size={20} color="#999" />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  profileInfo: {
    alignItems: 'center',
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 3,
    borderColor: '#B19CD9',
  },
  profileName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  menuContainer: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginBottom: 2,
    borderRadius: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  menuTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#2C3E50',
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  notificationBadge: {
    backgroundColor: '#4A4A8A',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  notificationText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
});