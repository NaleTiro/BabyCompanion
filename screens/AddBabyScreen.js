import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

export default function AddBabyScreen({ navigation }) {
  const [babyData, setBabyData] = useState({
    name: '',
    dateOfBirth: '',
    gender: '',
    weight: '',
    height: '',
    bloodType: '',
  });

  const handleSave = () => {
    if (!babyData.name || !babyData.dateOfBirth) {
      Alert.alert('Missing Information', 'Please fill in at least the name and date of birth');
      return;
    }
    
    Alert.alert(
      'Success!',
      'Baby profile created successfully!',
      [{ text: 'OK', onPress: () => navigation.goBack() }]
    );
  };

  const InputField = ({ label, field, placeholder, keyboardType = 'default' }) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <BlurView intensity={10} style={styles.inputBlur}>
        <TextInput
          style={styles.textInput}
          placeholder={placeholder}
          placeholderTextColor="rgba(255, 255, 255, 0.6)"
          value={babyData[field]}
          onChangeText={(value) => setBabyData(prev => ({ ...prev, [field]: value }))}
          keyboardType={keyboardType}
        />
      </BlurView>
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
          <Text style={styles.headerTitle}>Add Baby</Text>
          <TouchableOpacity 
            style={styles.saveButton}
            onPress={handleSave}
          >
            <Ionicons name="checkmark" size={24} color="#333" />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
          {/* Profile Photo Section */}
          <BlurView intensity={20} style={styles.photoSection}>
            <TouchableOpacity style={styles.photoContainer}>
              <Ionicons name="camera-outline" size={40} color="#666" />
              <Text style={styles.photoText}>Add Photo</Text>
            </TouchableOpacity>
          </BlurView>

          {/* Basic Information */}
          <BlurView intensity={15} style={styles.section}>
            <Text style={styles.sectionTitle}>Basic Information</Text>
            
            <InputField
              label="Baby's Name *"
              field="name"
              placeholder="Enter baby's name"
            />
            
            <InputField
              label="Date of Birth *"
              field="dateOfBirth"
              placeholder="YYYY-MM-DD"
            />
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Gender</Text>
              <View style={styles.genderOptions}>
                {['Male', 'Female', 'Other'].map((gender) => (
                  <TouchableOpacity
                    key={gender}
                    style={[
                      styles.genderButton,
                      babyData.gender === gender && styles.genderButtonActive
                    ]}
                    onPress={() => setBabyData(prev => ({ ...prev, gender }))}
                  >
                    <Text style={[
                      styles.genderText,
                      babyData.gender === gender && styles.genderTextActive
                    ]}>
                      {gender}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </BlurView>

          {/* Physical Stats */}
          <BlurView intensity={15} style={styles.section}>
            <Text style={styles.sectionTitle}>Physical Stats</Text>
            
            <InputField
              label="Birth Weight"
              field="weight"
              placeholder="e.g., 3.2 kg"
            />
            
            <InputField
              label="Birth Height"
              field="height"
              placeholder="e.g., 52 cm"
              keyboardType="numeric"
            />
            
            <InputField
              label="Blood Type"
              field="bloodType"
              placeholder="e.g., O+"
            />
          </BlurView>

          {/* Save Button */}
          <TouchableOpacity style={styles.saveButtonLarge} onPress={handleSave}>
            <LinearGradient
              colors={['#B19CD9', '#8B7FC7']}
              style={styles.saveGradient}
            >
              <Ionicons name="person-add" size={20} color="#FFF" />
              <Text style={styles.saveText}>Create Baby Profile</Text>
            </LinearGradient>
          </TouchableOpacity>
          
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
  saveButton: {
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
  photoSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
    overflow: 'hidden',
  },
  photoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(102, 102, 102, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(102, 102, 102, 0.2)',
    borderStyle: 'dashed',
  },
  photoText: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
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
  inputGroup: {
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  inputBlur: {
    backgroundColor: 'rgba(74, 74, 138, 0.1)',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 15,
    overflow: 'hidden',
  },
  textInput: {
    fontSize: 16,
    color: '#333',
  },
  genderOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  genderButton: {
    flex: 1,
    backgroundColor: 'rgba(74, 74, 138, 0.1)',
    borderRadius: 12,
    paddingVertical: 12,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  genderButtonActive: {
    backgroundColor: '#4A4A8A',
  },
  genderText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  genderTextActive: {
    color: '#FFF',
  },
  saveButtonLarge: {
    marginTop: 20,
    borderRadius: 15,
    overflow: 'hidden',
  },
  saveGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 30,
  },
  saveText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
    marginLeft: 10,
  },
});