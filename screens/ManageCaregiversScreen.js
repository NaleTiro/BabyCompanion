import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

export default function ManageCaregiversScreen({ navigation }) {
  const [caregivers, setCaregivers] = useState([
    { id: 1, name: 'Sarah Johnson', role: 'Primary Caregiver', email: 'sarah@email.com', phone: '+1 234-567-8901', status: 'active' },
    { id: 2, name: 'Michael Smith', role: 'Partner', email: 'michael@email.com', phone: '+1 234-567-8902', status: 'active' },
    { id: 3, name: 'Emma Davis', role: 'Babysitter', email: 'emma@email.com', phone: '+1 234-567-8903', status: 'pending' },
  ]);
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCaregiver, setNewCaregiver] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'Caregiver',
  });

  const roles = ['Primary Caregiver', 'Partner', 'Grandparent', 'Babysitter', 'Nanny', 'Other'];

  const handleAddCaregiver = () => {
    if (newCaregiver.name && newCaregiver.email) {
      setCaregivers([...caregivers, {
        id: Date.now(),
        ...newCaregiver,
        status: 'pending'
      }]);
      setNewCaregiver({ name: '', email: '', phone: '', role: 'Caregiver' });
      setShowAddModal(false);
    }
  };

  const removeCaregiver = (id) => {
    setCaregivers(caregivers.filter(c => c.id !== id));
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
          <Text style={styles.headerTitle}>Manage Caregivers</Text>
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => setShowAddModal(true)}
          >
            <Ionicons name="person-add" size={20} color="#4A4A8A" />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
          {/* Current Caregivers */}
          <BlurView intensity={15} style={styles.section}>
            <Text style={styles.sectionTitle}>Current Caregivers</Text>
            
            {caregivers.map((caregiver) => (
              <BlurView key={caregiver.id} intensity={10} style={styles.caregiverCard}>
                <View style={styles.caregiverHeader}>
                  <View style={styles.caregiverAvatar}>
                    <Text style={styles.avatarText}>
                      {caregiver.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.caregiverInfo}>
                    <Text style={styles.caregiverName}>{caregiver.name}</Text>
                    <Text style={styles.caregiverRole}>{caregiver.role}</Text>
                  </View>
                  <View style={[styles.statusBadge, 
                    { backgroundColor: caregiver.status === 'active' ? '#4CAF50' : '#FFA726' }
                  ]}>
                    <Text style={styles.statusText}>
                      {caregiver.status === 'active' ? 'Active' : 'Pending'}
                    </Text>
                  </View>
                </View>
                
                <View style={styles.caregiverDetails}>
                  <View style={styles.contactItem}>
                    <Ionicons name="mail-outline" size={16} color="#666" />
                    <Text style={styles.contactText}>{caregiver.email}</Text>
                  </View>
                  <View style={styles.contactItem}>
                    <Ionicons name="call-outline" size={16} color="#666" />
                    <Text style={styles.contactText}>{caregiver.phone}</Text>
                  </View>
                </View>

                <View style={styles.caregiverActions}>
                  <TouchableOpacity style={styles.actionButton}>
                    <Ionicons name="create-outline" size={18} color="#4A4A8A" />
                    <Text style={styles.actionText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionButton}>
                    <Ionicons name="settings-outline" size={18} color="#4A4A8A" />
                    <Text style={styles.actionText}>Permissions</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.actionButton, styles.removeButton]}
                    onPress={() => removeCaregiver(caregiver.id)}
                  >
                    <Ionicons name="trash-outline" size={18} color="#FF4757" />
                    <Text style={[styles.actionText, { color: '#FF4757' }]}>Remove</Text>
                  </TouchableOpacity>
                </View>
              </BlurView>
            ))}
          </BlurView>

          {/* Permissions Overview */}
          <BlurView intensity={15} style={styles.section}>
            <Text style={styles.sectionTitle}>Permission Levels</Text>
            <View style={styles.permissionItem}>
              <Ionicons name="eye-outline" size={20} color="#4CAF50" />
              <Text style={styles.permissionText}>View Only - Can see baby's data</Text>
            </View>
            <View style={styles.permissionItem}>
              <Ionicons name="create-outline" size={20} color="#FFA726" />
              <Text style={styles.permissionText}>Edit - Can update baby's information</Text>
            </View>
            <View style={styles.permissionItem}>
              <Ionicons name="settings-outline" size={20} color="#FF4757" />
              <Text style={styles.permissionText}>Admin - Full access to all features</Text>
            </View>
          </BlurView>
          
          <View style={{ height: 20 }} />
        </ScrollView>

        {/* Add Caregiver Modal */}
        <Modal
          visible={showAddModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowAddModal(false)}
        >
          <View style={styles.modalOverlay}>
            <BlurView intensity={20} style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Add Caregiver</Text>
                <TouchableOpacity onPress={() => setShowAddModal(false)}>
                  <Ionicons name="close" size={24} color="#333" />
                </TouchableOpacity>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Full Name</Text>
                <TextInput
                  style={styles.input}
                  value={newCaregiver.name}
                  onChangeText={(text) => setNewCaregiver({...newCaregiver, name: text})}
                  placeholder="Enter full name"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email Address</Text>
                <TextInput
                  style={styles.input}
                  value={newCaregiver.email}
                  onChangeText={(text) => setNewCaregiver({...newCaregiver, email: text})}
                  placeholder="Enter email address"
                  keyboardType="email-address"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Phone Number</Text>
                <TextInput
                  style={styles.input}
                  value={newCaregiver.phone}
                  onChangeText={(text) => setNewCaregiver({...newCaregiver, phone: text})}
                  placeholder="Enter phone number"
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Role</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.roleSelector}>
                  {roles.map((role) => (
                    <TouchableOpacity
                      key={role}
                      style={[styles.roleButton, 
                        newCaregiver.role === role && styles.roleButtonActive
                      ]}
                      onPress={() => setNewCaregiver({...newCaregiver, role})}
                    >
                      <Text style={[styles.roleButtonText,
                        newCaregiver.role === role && styles.roleButtonTextActive
                      ]}>
                        {role}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <TouchableOpacity style={styles.addCaregiverButton} onPress={handleAddCaregiver}>
                <LinearGradient
                  colors={['#8B7FC7', '#B19CD9']}
                  style={styles.addCaregiverGradient}
                >
                  <Text style={styles.addCaregiverText}>Send Invitation</Text>
                </LinearGradient>
              </TouchableOpacity>
            </BlurView>
          </View>
        </Modal>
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
  addButton: {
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
  caregiverCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    overflow: 'hidden',
  },
  caregiverHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  caregiverAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#4A4A8A',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  avatarText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  caregiverInfo: {
    flex: 1,
  },
  caregiverName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  caregiverRole: {
    fontSize: 14,
    color: '#666',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  caregiverDetails: {
    marginBottom: 15,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  contactText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  caregiverActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(74, 74, 138, 0.1)',
  },
  removeButton: {
    backgroundColor: 'rgba(255, 71, 87, 0.1)',
  },
  actionText: {
    fontSize: 12,
    color: '#4A4A8A',
    marginLeft: 4,
    fontWeight: '600',
  },
  permissionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  permissionText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 20,
    padding: 20,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  inputGroup: {
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  roleSelector: {
    marginTop: 5,
  },
  roleButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(74, 74, 138, 0.1)',
    marginRight: 10,
  },
  roleButtonActive: {
    backgroundColor: '#4A4A8A',
  },
  roleButtonText: {
    fontSize: 14,
    color: '#4A4A8A',
    fontWeight: '600',
  },
  roleButtonTextActive: {
    color: '#FFF',
  },
  addCaregiverButton: {
    marginTop: 20,
    borderRadius: 15,
    overflow: 'hidden',
  },
  addCaregiverGradient: {
    paddingVertical: 15,
    alignItems: 'center',
  },
  addCaregiverText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});