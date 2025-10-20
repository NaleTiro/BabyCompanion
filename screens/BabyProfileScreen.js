import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

export default function BabyProfileScreen({ navigation }) {
  const [isEditing, setIsEditing] = useState(false);
  const [babyData, setBabyData] = useState({
    name: 'Jayden',
    dateOfBirth: '2024-03-15',
    gender: 'Male',
    weight: '7.2 kg',
    height: '68 cm',
    bloodType: 'O+',
    allergies: 'None',
    doctor: 'Dr. Smith',
    emergencyContact: '+1 234 567 8900',
  });

  const milestones = [
    { title: 'First Smile', date: '2024-04-20', achieved: true },
    { title: 'Holds Head Up', date: '2024-05-10', achieved: true },
    { title: 'Rolls Over', date: '2024-06-15', achieved: true },
    { title: 'Sits Without Support', date: '2024-08-01', achieved: false },
    { title: 'Crawls', date: '2024-09-15', achieved: false },
  ];

  const handleSave = () => {
    setIsEditing(false);
    Alert.alert('Success', 'Baby profile updated successfully!');
  };

  const InfoField = ({ label, value, field, editable = true }) => (
    <View style={styles.infoField}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {isEditing && editable ? (
        <TextInput
          style={styles.fieldInput}
          value={value}
          onChangeText={(text) => setBabyData(prev => ({ ...prev, [field]: text }))}
          placeholderTextColor="#999"
        />
      ) : (
        <Text style={styles.fieldValue}>{value}</Text>
      )}
    </View>
  );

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
          <Text style={styles.headerTitle}>Baby Profile</Text>
          <TouchableOpacity 
            style={styles.editButton}
            onPress={() => isEditing ? handleSave() : setIsEditing(true)}
          >
            <Ionicons 
              name={isEditing ? "checkmark" : "create-outline"} 
              size={24} 
              color="#333" 
            />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
          {/* Profile Header */}
          <BlurView intensity={20} style={styles.profileHeader}>
            <View style={styles.avatarSection}>
              <TouchableOpacity style={styles.avatarContainer}>
                <Image 
                  source={{ uri: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop' }}
                  style={styles.avatar}
                />
                {isEditing && (
                  <View style={styles.cameraIcon}>
                    <Ionicons name="camera" size={20} color="#FFF" />
                  </View>
                )}
              </TouchableOpacity>
              
              <View style={styles.nameSection}>
                <Text style={styles.babyName}>{babyData.name}</Text>
                <Text style={styles.babyAge}>7 months old</Text>
                <View style={styles.genderBadge}>
                  <Text style={styles.genderText}>{babyData.gender}</Text>
                </View>
              </View>
            </View>
          </BlurView>

          {/* Basic Information */}
          <BlurView intensity={15} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="information-circle-outline" size={24} color="#4A4A8A" />
              <Text style={styles.sectionTitle}>Basic Information</Text>
            </View>
            
            <InfoField label="Full Name" value={babyData.name} field="name" />
            <InfoField label="Date of Birth" value={babyData.dateOfBirth} field="dateOfBirth" />
            <InfoField label="Gender" value={babyData.gender} field="gender" />
            <InfoField label="Blood Type" value={babyData.bloodType} field="bloodType" />
            <InfoField label="Allergies" value={babyData.allergies} field="allergies" />
          </BlurView>

          {/* Physical Stats */}
          <BlurView intensity={15} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="fitness-outline" size={24} color="#4A4A8A" />
              <Text style={styles.sectionTitle}>Physical Stats</Text>
            </View>
            
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{babyData.weight}</Text>
                <Text style={styles.statLabel}>Weight</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{babyData.height}</Text>
                <Text style={styles.statLabel}>Height</Text>
              </View>
            </View>
          </BlurView>

          {/* Medical Information */}
          <BlurView intensity={15} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="medical-outline" size={24} color="#4A4A8A" />
              <Text style={styles.sectionTitle}>Medical Information</Text>
            </View>
            
            <InfoField label="Primary Doctor" value={babyData.doctor} field="doctor" />
            <InfoField label="Emergency Contact" value={babyData.emergencyContact} field="emergencyContact" />
          </BlurView>

          {/* Milestones */}
          <BlurView intensity={15} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="trophy-outline" size={24} color="#4A4A8A" />
              <Text style={styles.sectionTitle}>Milestones</Text>
            </View>
            
            {milestones.map((milestone, index) => (
              <View key={index} style={styles.milestoneItem}>
                <View style={[
                  styles.milestoneIcon,
                  { backgroundColor: milestone.achieved ? '#4CAF50' : '#E0E0E0' }
                ]}>
                  <Ionicons 
                    name={milestone.achieved ? "checkmark" : "time-outline"} 
                    size={16} 
                    color={milestone.achieved ? "#FFF" : "#999"} 
                  />
                </View>
                
                <View style={styles.milestoneContent}>
                  <Text style={styles.milestoneTitle}>{milestone.title}</Text>
                  <Text style={styles.milestoneDate}>
                    {milestone.achieved ? `Achieved: ${milestone.date}` : `Expected: ${milestone.date}`}
                  </Text>
                </View>
              </View>
            ))}
          </BlurView>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.actionButton}>
              <LinearGradient
                colors={['#B19CD9', '#8B7FC7']}
                style={styles.actionGradient}
              >
                <Ionicons name="analytics-outline" size={20} color="#FFF" />
                <Text style={styles.actionText}>View Growth Chart</Text>
              </LinearGradient>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton}>
              <LinearGradient
                colors={['#FFB5B5', '#FF9A9A']}
                style={styles.actionGradient}
              >
                <Ionicons name="document-text-outline" size={20} color="#FFF" />
                <Text style={styles.actionText}>Medical Records</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
          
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
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  profileHeader: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    overflow: 'hidden',
  },
  avatarSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 20,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#4A4A8A',
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nameSection: {
    flex: 1,
  },
  babyName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  babyAge: {
    fontSize: 16,
    color: '#666',
    marginBottom: 10,
  },
  genderBadge: {
    backgroundColor: '#E3F2FD',
    borderRadius: 15,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  genderText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1976D2',
  },
  section: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 20,
    padding: 20,
    marginBottom: 15,
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 10,
  },
  infoField: {
    marginBottom: 15,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 5,
  },
  fieldValue: {
    fontSize: 16,
    color: '#333',
    paddingVertical: 8,
  },
  fieldInput: {
    fontSize: 16,
    color: '#333',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    paddingVertical: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statCard: {
    alignItems: 'center',
    backgroundColor: 'rgba(74, 74, 138, 0.1)',
    borderRadius: 15,
    padding: 20,
    minWidth: 100,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4A4A8A',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
  milestoneItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  milestoneIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  milestoneContent: {
    flex: 1,
  },
  milestoneTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  milestoneDate: {
    fontSize: 12,
    color: '#666',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 5,
    borderRadius: 15,
    overflow: 'hidden',
  },
  actionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
    marginLeft: 8,
  },
});