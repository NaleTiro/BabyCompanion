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

export default function MyAppointmentsScreen({ navigation }) {
  const [appointments, setAppointments] = useState([
    {
      id: 1,
      title: '6-Month Check-up',
      doctor: 'Dr. Sarah Johnson',
      date: '2024-01-15',
      time: '10:30 AM',
      type: 'Well-child visit',
      status: 'upcoming',
      location: 'Children\'s Medical Center',
      notes: 'Bring vaccination record'
    },
    {
      id: 2,
      title: 'Vaccination - 4 months',
      doctor: 'Dr. Michael Brown',
      date: '2024-01-08',
      time: '2:00 PM',
      type: 'Vaccination',
      status: 'completed',
      location: 'Pediatric Clinic',
      notes: 'DTaP, Hib, PCV13, RV'
    },
    {
      id: 3,
      title: 'Follow-up Visit',
      doctor: 'Dr. Emily Davis',
      date: '2024-02-01',
      time: '11:15 AM',
      type: 'Follow-up',
      status: 'upcoming',
      location: 'Family Health Center',
      notes: 'Check weight gain progress'
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [activeTab, setActiveTab] = useState('upcoming');

  const [newAppointment, setNewAppointment] = useState({
    title: '',
    doctor: '',
    date: '',
    time: '',
    type: 'Well-child visit',
    location: '',
    notes: ''
  });

  const appointmentTypes = [
    'Well-child visit',
    'Vaccination',
    'Sick visit',
    'Follow-up',
    'Specialist consultation',
    'Emergency',
    'Other'
  ];

  const getUpcomingAppointments = () => 
    appointments.filter(apt => apt.status === 'upcoming');

  const getCompletedAppointments = () => 
    appointments.filter(apt => apt.status === 'completed');

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'upcoming': return '#4CAF50';
      case 'completed': return '#2196F3';
      default: return '#666';
    }
  };

  const renderAppointmentCard = (appointment) => (
    <TouchableOpacity 
      key={appointment.id} 
      style={styles.appointmentCard}
      onPress={() => setSelectedAppointment(appointment)}
    >
      <BlurView intensity={10} style={styles.cardContent}>
        <View style={styles.appointmentHeader}>
          <View style={styles.appointmentIcon}>
            <Ionicons name="medical-outline" size={20} color="#4A4A8A" />
          </View>
          <View style={styles.appointmentInfo}>
            <Text style={styles.appointmentTitle}>{appointment.title}</Text>
            <Text style={styles.appointmentDoctor}>{appointment.doctor}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(appointment.status) }]}>
            <Text style={styles.statusText}>{appointment.status}</Text>
          </View>
        </View>

        <View style={styles.appointmentDetails}>
          <View style={styles.detailItem}>
            <Ionicons name="calendar-outline" size={16} color="#666" />
            <Text style={styles.detailText}>{formatDate(appointment.date)}</Text>
          </View>
          <View style={styles.detailItem}>
            <Ionicons name="time-outline" size={16} color="#666" />
            <Text style={styles.detailText}>{appointment.time}</Text>
          </View>
          <View style={styles.detailItem}>
            <Ionicons name="location-outline" size={16} color="#666" />
            <Text style={styles.detailText}>{appointment.location}</Text>
          </View>
        </View>

        <View style={styles.appointmentFooter}>
          <Text style={styles.appointmentType}>{appointment.type}</Text>
          <TouchableOpacity style={styles.moreButton}>
            <Ionicons name="ellipsis-horizontal" size={20} color="#4A4A8A" />
          </TouchableOpacity>
        </View>
      </BlurView>
    </TouchableOpacity>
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
          <Text style={styles.headerTitle}>My Appointments</Text>
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => setShowAddModal(true)}
          >
            <Ionicons name="add" size={24} color="#4A4A8A" />
          </TouchableOpacity>
        </View>

        {/* Tab Navigation */}
        <View style={styles.tabContainer}>
          <BlurView intensity={15} style={styles.tabWrapper}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'upcoming' && styles.activeTab]}
              onPress={() => setActiveTab('upcoming')}
            >
              <Text style={[styles.tabText, activeTab === 'upcoming' && styles.activeTabText]}>
                Upcoming ({getUpcomingAppointments().length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'completed' && styles.activeTab]}
              onPress={() => setActiveTab('completed')}
            >
              <Text style={[styles.tabText, activeTab === 'completed' && styles.activeTabText]}>
                Completed ({getCompletedAppointments().length})
              </Text>
            </TouchableOpacity>
          </BlurView>
        </View>

        {/* Content */}
        <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
          {activeTab === 'upcoming' ? (
            getUpcomingAppointments().length > 0 ? (
              getUpcomingAppointments().map(renderAppointmentCard)
            ) : (
              <BlurView intensity={15} style={styles.emptyState}>
                <Ionicons name="calendar-outline" size={50} color="#ccc" />
                <Text style={styles.emptyText}>No upcoming appointments</Text>
                <Text style={styles.emptySubtext}>Tap + to schedule a new appointment</Text>
              </BlurView>
            )
          ) : (
            getCompletedAppointments().length > 0 ? (
              getCompletedAppointments().map(renderAppointmentCard)
            ) : (
              <BlurView intensity={15} style={styles.emptyState}>
                <Ionicons name="checkmark-circle-outline" size={50} color="#ccc" />
                <Text style={styles.emptyText}>No completed appointments</Text>
                <Text style={styles.emptySubtext}>Your appointment history will appear here</Text>
              </BlurView>
            )
          )}
          
          <View style={{ height: 20 }} />
        </ScrollView>

        {/* Add Appointment Modal */}
        <Modal
          visible={showAddModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowAddModal(false)}
        >
          <View style={styles.modalOverlay}>
            <BlurView intensity={20} style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>New Appointment</Text>
                <TouchableOpacity onPress={() => setShowAddModal(false)}>
                  <Ionicons name="close" size={24} color="#333" />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Appointment Title</Text>
                  <TextInput
                    style={styles.input}
                    value={newAppointment.title}
                    onChangeText={(text) => setNewAppointment({...newAppointment, title: text})}
                    placeholder="e.g., 6-Month Check-up"
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Doctor Name</Text>
                  <TextInput
                    style={styles.input}
                    value={newAppointment.doctor}
                    onChangeText={(text) => setNewAppointment({...newAppointment, doctor: text})}
                    placeholder="e.g., Dr. Smith"
                  />
                </View>

                <View style={styles.inputRow}>
                  <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                    <Text style={styles.inputLabel}>Date</Text>
                    <TextInput
                      style={styles.input}
                      value={newAppointment.date}
                      onChangeText={(text) => setNewAppointment({...newAppointment, date: text})}
                      placeholder="YYYY-MM-DD"
                    />
                  </View>
                  <View style={[styles.inputGroup, { flex: 1, marginLeft: 10 }]}>
                    <Text style={styles.inputLabel}>Time</Text>
                    <TextInput
                      style={styles.input}
                      value={newAppointment.time}
                      onChangeText={(text) => setNewAppointment({...newAppointment, time: text})}
                      placeholder="10:30 AM"
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Appointment Type</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeSelector}>
                    {appointmentTypes.map((type) => (
                      <TouchableOpacity
                        key={type}
                        style={[styles.typeButton, 
                          newAppointment.type === type && styles.typeButtonActive
                        ]}
                        onPress={() => setNewAppointment({...newAppointment, type})}
                      >
                        <Text style={[styles.typeButtonText,
                          newAppointment.type === type && styles.typeButtonTextActive
                        ]}>
                          {type}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Location</Text>
                  <TextInput
                    style={styles.input}
                    value={newAppointment.location}
                    onChangeText={(text) => setNewAppointment({...newAppointment, location: text})}
                    placeholder="e.g., Children's Medical Center"
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Notes</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={newAppointment.notes}
                    onChangeText={(text) => setNewAppointment({...newAppointment, notes: text})}
                    placeholder="Any additional notes..."
                    multiline
                    numberOfLines={3}
                  />
                </View>
              </ScrollView>

              <TouchableOpacity style={styles.saveButton}>
                <LinearGradient
                  colors={['#8B7FC7', '#B19CD9']}
                  style={styles.saveGradient}
                >
                  <Text style={styles.saveText}>Schedule Appointment</Text>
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
  tabContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  tabWrapper: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 15,
    padding: 5,
    overflow: 'hidden',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 10,
  },
  activeTab: {
    backgroundColor: '#4A4A8A',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A4A8A',
  },
  activeTabText: {
    color: '#FFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  appointmentCard: {
    marginBottom: 15,
    borderRadius: 15,
    overflow: 'hidden',
  },
  cardContent: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    padding: 15,
    overflow: 'hidden',
  },
  appointmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  appointmentIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(74, 74, 138, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  appointmentInfo: {
    flex: 1,
  },
  appointmentTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  appointmentDoctor: {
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
    textTransform: 'capitalize',
  },
  appointmentDetails: {
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  appointmentFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  appointmentType: {
    fontSize: 12,
    color: '#4A4A8A',
    backgroundColor: 'rgba(74, 74, 138, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  moreButton: {
    padding: 5,
  },
  emptyState: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 20,
    padding: 40,
    alignItems: 'center',
    overflow: 'hidden',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 15,
    marginBottom: 5,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '95%',
    maxHeight: '90%',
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
  inputRow: {
    flexDirection: 'row',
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
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  typeSelector: {
    marginTop: 5,
  },
  typeButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 15,
    backgroundColor: 'rgba(74, 74, 138, 0.1)',
    marginRight: 8,
  },
  typeButtonActive: {
    backgroundColor: '#4A4A8A',
  },
  typeButtonText: {
    fontSize: 12,
    color: '#4A4A8A',
    fontWeight: '600',
  },
  typeButtonTextActive: {
    color: '#FFF',
  },
  saveButton: {
    marginTop: 20,
    borderRadius: 15,
    overflow: 'hidden',
  },
  saveGradient: {
    paddingVertical: 15,
    alignItems: 'center',
  },
  saveText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});