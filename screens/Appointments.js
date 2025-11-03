import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert, Animated, Image, FlatList } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { supabase } from '../auth/superbase';

export default function Appointments({ navigation }) {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [showDoctorList, setShowDoctorList] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(50));
  const [scaleAnim] = useState(new Animated.Value(0.9));
  const [floatAnim] = useState(new Animated.Value(0));
  const [formData, setFormData] = useState({
    title: '',
    appointment_type: 'checkup',
    appointment_date: '',
    appointment_time: '',
    location: '',
    doctor_name: '',
    doctor_id: null,
    notes: '',
  });

  useEffect(() => {
    loadAppointments();
    loadDoctors();
    
    // Update time every second for countdown
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    // Fade in and slide up animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      })
    ]).start();

    // Floating animation for decorative elements
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -10,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        })
      ])
    ).start();
    
    const subscription = supabase
      .channel('appointments_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'appointments' },
        () => {
          loadAppointments();
        }
      )
      .subscribe();

    return () => {
      clearInterval(timeInterval);
      subscription.unsubscribe();
    };
  }, []);

  const loadAppointments = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('appointments')
        .select(`
          *,
          doctors (
            full_name,
            specialization,
            hospital_name,
            consultation_fee,
            profile_image_url
          )
        `)
        .eq('user_id', user.id)
        .order('appointment_date', { ascending: true });

      if (error) throw error;
      setAppointments(data || []);
    } catch (error) {
      console.error('Error loading appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadDoctors = async () => {
    try {
      console.log('Loading doctors...');
      const { data, error } = await supabase
        .from('doctors')
        .select('*')
        .eq('is_available', true)
        .order('hospital_name', { ascending: true })
        .order('full_name', { ascending: true });

      if (error) {
        console.error('Error loading doctors:', error);
        throw error;
      }
      
      console.log('Doctors loaded:', data?.length || 0, 'doctors');
      console.log('Doctor data:', JSON.stringify(data, null, 2));
      setDoctors(data || []);
      setFilteredDoctors(data || []);
    } catch (error) {
      console.error('Error loading doctors:', error.message || error);
      Alert.alert('Error', 'Failed to load doctors. Please check your connection and try again.');
    }
  };

  const handleDoctorSearch = (query) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setFilteredDoctors(doctors);
      return;
    }

    const filtered = doctors.filter(doctor => 
      doctor.full_name.toLowerCase().includes(query.toLowerCase()) ||
      doctor.specialization.toLowerCase().includes(query.toLowerCase()) ||
      doctor.hospital_name.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredDoctors(filtered);
  };

  const selectDoctor = (doctor) => {
    setSelectedDoctor(doctor);
    setFormData({
      ...formData,
      doctor_id: doctor.id,
      doctor_name: doctor.full_name,
      location: doctor.hospital_name,
    });
    setShowDoctorList(false);
  };

  const openModal = (appointment = null) => {
    if (appointment) {
      const date = new Date(appointment.appointment_date);
      setEditingId(appointment.id);
      
      // Find the doctor if appointment has doctor_id
      if (appointment.doctor_id) {
        const doctor = doctors.find(d => d.id === appointment.doctor_id);
        setSelectedDoctor(doctor || null);
      }
      
      setFormData({
        title: appointment.title,
        appointment_type: appointment.appointment_type,
        appointment_date: date.toISOString().split('T')[0],
        appointment_time: date.toTimeString().slice(0, 5),
        location: appointment.location || '',
        doctor_name: appointment.doctor_name || '',
        doctor_id: appointment.doctor_id || null,
        notes: appointment.notes || '',
      });
    } else {
      setEditingId(null);
      // Pre-fill with selected doctor if one was chosen
      if (selectedDoctor) {
        setFormData({
          title: '',
          appointment_type: 'checkup',
          appointment_date: '',
          appointment_time: '',
          location: selectedDoctor.hospital_name,
          doctor_name: selectedDoctor.full_name,
          doctor_id: selectedDoctor.id,
          notes: '',
        });
      } else {
        setSelectedDoctor(null);
        setFormData({
          title: '',
          appointment_type: 'checkup',
          appointment_date: '',
          appointment_time: '',
          location: '',
          doctor_name: '',
          doctor_id: null,
          notes: '',
        });
      }
    }
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setEditingId(null);
  };

  const handleSave = async () => {
    if (!formData.title || !formData.appointment_date || !formData.appointment_time) {
      Alert.alert('Error', 'Please fill in title, date and time');
      return;
    }

    if (!formData.doctor_id) {
      Alert.alert('Error', 'Please select a doctor');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const appointmentDateTime = `${formData.appointment_date}T${formData.appointment_time}:00`;

      const appointmentData = {
        user_id: user.id,
        title: formData.title,
        appointment_type: formData.appointment_type,
        appointment_date: appointmentDateTime,
        location: formData.location,
        doctor_name: formData.doctor_name,
        doctor_id: formData.doctor_id,
        notes: formData.notes,
      };

      if (editingId) {
        const { error } = await supabase
          .from('appointments')
          .update(appointmentData)
          .eq('id', editingId);

        if (error) throw error;
        Alert.alert('Success', 'Appointment updated!');
      } else {
        const { error } = await supabase
          .from('appointments')
          .insert([appointmentData]);

        if (error) throw error;
        Alert.alert('Success', 'Appointment booked!');
      }

      closeModal();
      loadAppointments();
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const handleDelete = (id) => {
    Alert.alert(
      'Delete Appointment',
      'Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('appointments')
                .delete()
                .eq('id', id);

              if (error) throw error;
              loadAppointments();
            } catch (error) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ]
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getTypeIcon = (type) => {
    const icons = {
      checkup: 'stethoscope',
      vaccination: 'needle',
      specialist: 'doctor',
      emergency: 'hospital-box',
      other: 'calendar-check',
    };
    return icons[type] || 'calendar';
  };

  const getTimeUntil = (appointmentDate) => {
    const now = currentTime;
    const appointment = new Date(appointmentDate);
    const diff = appointment - now;

    if (diff < 0) {
      return { text: 'Past', color: '#999', isPast: true };
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    if (days > 0) {
      return { 
        text: `${days}d ${hours}h`, 
        color: '#5C6BC0',
        isPast: false,
        breakdown: `${days} days, ${hours} hours`
      };
    } else if (hours > 0) {
      return { 
        text: `${hours}h ${minutes}m`, 
        color: '#FF9800',
        isPast: false,
        breakdown: `${hours} hours, ${minutes} minutes`
      };
    } else if (minutes > 0) {
      return { 
        text: `${minutes}m ${seconds}s`, 
        color: '#EF5350',
        isPast: false,
        breakdown: `${minutes} minutes, ${seconds} seconds`
      };
    } else {
      return { 
        text: `${seconds}s`, 
        color: '#EF5350',
        isPast: false,
        breakdown: `${seconds} seconds`
      };
    }
  };

  return (
    <View style={styles.container}>
     
      <Animated.View style={[styles.decorCircle1, { transform: [{ translateY: floatAnim }] }]} />
      <Animated.View style={[styles.decorCircle2, { transform: [{ translateY: floatAnim }] }]} />
      <Animated.View style={[styles.decorCircle3, { transform: [{ translateY: Animated.multiply(floatAnim, -1) }] }]} />
      
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.navigate('Dashboard')} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#333" />
        </TouchableOpacity>
        <Animated.Text style={[styles.topBarTitle, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
          Appointments
        </Animated.Text>
        <TouchableOpacity onPress={() => openModal()} style={styles.addButton}>
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <MaterialCommunityIcons name="plus-circle" size={32} color="#E8B17F" />
          </Animated.View>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Available Doctors Section */}
        <Animated.View style={[styles.doctorsSection, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="doctor" size={24} color="#E8B17F" />
            <Text style={styles.sectionTitle}>Available Doctors</Text>
          </View>
          
          <View style={styles.searchContainer}>
            <MaterialCommunityIcons name="magnify" size={20} color="#999" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search doctors..."
              value={searchQuery}
              onChangeText={handleDoctorSearch}
              placeholderTextColor="#999"
            />
          </View>

          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.doctorsScrollContent}
          >
            {filteredDoctors.map((doctor) => (
              <TouchableOpacity
                key={doctor.id}
                style={[
                  styles.doctorCard,
                  selectedDoctor?.id === doctor.id && styles.doctorCardSelected
                ]}
                onPress={() => {
                  setSelectedDoctor(doctor);
                  openModal();
                }}
              >
                {doctor.profile_image_url ? (
                  <Image 
                    source={{ uri: doctor.profile_image_url }} 
                    style={styles.doctorCardAvatar}
                  />
                ) : (
                  <View style={[styles.doctorCardAvatar, styles.doctorCardAvatarPlaceholder]}>
                    <MaterialCommunityIcons name="doctor" size={32} color="#E8B17F" />
                  </View>
                )}
                <View style={styles.doctorCardInfo}>
                  <Text style={styles.doctorCardName} numberOfLines={1}>{doctor.full_name}</Text>
                  <Text style={styles.doctorCardSpec} numberOfLines={1}>{doctor.specialization}</Text>
                  <Text style={styles.doctorCardHospital} numberOfLines={1}>{doctor.hospital_name}</Text>
                  <View style={styles.doctorCardFooter}>
                    <View style={styles.doctorCardRating}>
                      <MaterialCommunityIcons name="star" size={12} color="#FFB800" />
                      <Text style={styles.doctorCardRatingText}>{doctor.rating || '4.5'}</Text>
                    </View>
                    <Text style={styles.doctorCardFee}>R{doctor.consultation_fee}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>

        {/* Divider */}
        <View style={styles.sectionDivider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>Your Appointments</Text>
          <View style={styles.dividerLine} />
        </View>

        {loading ? (
          <Animated.View style={[styles.loadingContainer, { opacity: fadeAnim }]}>
            <Animated.View style={{ transform: [{ rotate: '360deg' }] }}>
              <MaterialCommunityIcons name="calendar-clock" size={60} color="#E8B17F" />
            </Animated.View>
            <Text style={styles.loadingText}>Loading appointments...</Text>
          </Animated.View>
        ) : appointments.length === 0 ? (
          <Animated.View style={[styles.emptyState, { 
            opacity: fadeAnim, 
            transform: [{ translateY: slideAnim }, { scale: scaleAnim }] 
          }]}>
            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
              <View style={styles.emptyIconContainer}>
                <MaterialCommunityIcons name="calendar-heart" size={80} color="#E8B17F" />
                <View style={styles.sparkle1}>
                  <MaterialCommunityIcons name="star-four-points" size={20} color="#FFD700" />
                </View>
                <View style={styles.sparkle2}>
                  <MaterialCommunityIcons name="star-four-points" size={16} color="#FFB347" />
                </View>
              </View>
            </Animated.View>
            <Text style={styles.emptyText}>No appointments yet</Text>
            <Text style={styles.emptySubtext}>Schedule your baby's next visit</Text>
            <TouchableOpacity style={styles.emptyButton} onPress={() => openModal()}>
              <MaterialCommunityIcons name="plus-circle" size={24} color="#FFF" />
              <Text style={styles.emptyButtonText}>Add Appointment</Text>
            </TouchableOpacity>
          </Animated.View>
        ) : (
          <Animated.View style={{ 
            opacity: fadeAnim, 
            transform: [{ translateY: slideAnim }] 
          }}>
            {appointments.map((appointment, index) => {
              const timeUntil = getTimeUntil(appointment.appointment_date);

              return (
                <View 
                  key={appointment.id} 
                  style={[
                    styles.appointmentCard,
                    timeUntil.isPast && styles.pastAppointmentCard
                  ]}
                >
                  <View style={styles.appointmentHeader}>
                    <View style={styles.appointmentTitleRow}>
                      <View style={styles.iconContainer}>
                        <MaterialCommunityIcons 
                          name={getTypeIcon(appointment.appointment_type)} 
                          size={28} 
                          color="#E8B17F" 
                        />
                      </View>
                      <View style={styles.titleContainer}>
                        <Text style={styles.appointmentTitle}>{appointment.title}</Text>
                        <Text style={styles.appointmentType}>
                          {appointment.appointment_type.charAt(0).toUpperCase() + appointment.appointment_type.slice(1)}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {!timeUntil.isPast && (
                    <View style={[styles.countdownContainer, { backgroundColor: timeUntil.color + '15' }]}>
                      <MaterialCommunityIcons name="timer-outline" size={24} color={timeUntil.color} />
                      <View style={styles.countdownTextContainer}>
                        <Text style={[styles.countdownText, { color: timeUntil.color }]}>
                          {timeUntil.text}
                        </Text>
                        <Text style={styles.countdownSubtext}>{timeUntil.breakdown}</Text>
                      </View>
                      <MaterialCommunityIcons name="clock-outline" size={20} color={timeUntil.color} />
                    </View>
                  )}

                  <View style={styles.detailsContainer}>
                    <View style={styles.appointmentDetail}>
                      <MaterialCommunityIcons name="calendar" size={18} color="#666" />
                      <Text style={styles.detailText}>{formatDate(appointment.appointment_date)}</Text>
                    </View>

                    {appointment.location && (
                      <View style={styles.appointmentDetail}>
                        <MaterialCommunityIcons name="map-marker" size={18} color="#666" />
                        <Text style={styles.detailText}>{appointment.location}</Text>
                      </View>
                    )}

                    {appointment.doctor_name && (
                      <View style={styles.appointmentDetail}>
                        <MaterialCommunityIcons name="doctor" size={18} color="#666" />
                        <Text style={styles.detailText}>Dr. {appointment.doctor_name}</Text>
                      </View>
                    )}
                  </View>

                  {appointment.notes && (
                    <View style={styles.notesContainer}>
                      <MaterialCommunityIcons name="note-text" size={16} color="#E8B17F" />
                      <Text style={styles.notes}>{appointment.notes}</Text>
                    </View>
                  )}

                  <View style={styles.appointmentActions}>
                    <TouchableOpacity 
                      style={[styles.actionButton, styles.editButton]}
                      onPress={() => openModal(appointment)}
                    >
                      <MaterialCommunityIcons name="pencil" size={18} color="#FFF" />
                      <Text style={styles.actionButtonText}>Edit</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                      style={[styles.actionButton, styles.deleteButton]}
                      onPress={() => handleDelete(appointment.id)}
                    >
                      <MaterialCommunityIcons name="delete" size={18} color="#FFF" />
                      <Text style={styles.actionButtonText}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </Animated.View>
        )}
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingId ? 'Edit Appointment' : 'New Appointment'}
              </Text>
              <TouchableOpacity onPress={closeModal}>
                <MaterialCommunityIcons name="close" size={28} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm} showsVerticalScrollIndicator={false}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Title *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., 6-Month Checkup"
                  value={formData.title}
                  onChangeText={(text) => setFormData({ ...formData, title: text })}
                  placeholderTextColor="#999"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Type</Text>
                <View style={styles.typeContainer}>
                  {['checkup', 'vaccination', 'specialist', 'emergency', 'other'].map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.typeOption,
                        formData.appointment_type === type && styles.typeOptionSelected
                      ]}
                      onPress={() => setFormData({ ...formData, appointment_type: type })}
                    >
                      <Text style={[
                        styles.typeOptionText,
                        formData.appointment_type === type && styles.typeOptionTextSelected
                      ]}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.row}>
                <View style={[styles.inputGroup, styles.halfWidth]}>
                  <Text style={styles.label}>Date *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="YYYY-MM-DD"
                    value={formData.appointment_date}
                    onChangeText={(text) => setFormData({ ...formData, appointment_date: text })}
                    placeholderTextColor="#999"
                  />
                </View>

                <View style={[styles.inputGroup, styles.halfWidth]}>
                  <Text style={styles.label}>Time *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="HH:MM"
                    value={formData.appointment_time}
                    onChangeText={(text) => setFormData({ ...formData, appointment_time: text })}
                    placeholderTextColor="#999"
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Location</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Hospital or clinic name"
                  value={formData.location}
                  onChangeText={(text) => setFormData({ ...formData, location: text })}
                  placeholderTextColor="#999"
                />
              </View>

              {/* Selected Doctor Display (Read-Only) */}
              {selectedDoctor && (
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Doctor</Text>
                  <View style={styles.selectedDoctorDisplay}>
                    {selectedDoctor.profile_image_url ? (
                      <Image 
                        source={{ uri: selectedDoctor.profile_image_url }} 
                        style={styles.doctorDisplayAvatar}
                      />
                    ) : (
                      <View style={[styles.doctorDisplayAvatar, styles.doctorAvatarPlaceholder]}>
                        <MaterialCommunityIcons name="doctor" size={28} color="#E8B17F" />
                      </View>
                    )}
                    <View style={styles.doctorDisplayInfo}>
                      <Text style={styles.doctorDisplayName}>{selectedDoctor.full_name}</Text>
                      <Text style={styles.doctorDisplaySpec}>{selectedDoctor.specialization}</Text>
                      <Text style={styles.doctorDisplayHospital}>{selectedDoctor.hospital_name}</Text>
                      <Text style={styles.doctorDisplayFee}>Consultation Fee: R{selectedDoctor.consultation_fee}</Text>
                    </View>
                    <MaterialCommunityIcons name="check-circle" size={24} color="#4CAF50" />
                  </View>
                </View>
              )}

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Notes</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Additional notes..."
                  value={formData.notes}
                  onChangeText={(text) => setFormData({ ...formData, notes: text })}
                  multiline
                  numberOfLines={4}
                  placeholderTextColor="#999"
                />
              </View>

              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <MaterialCommunityIcons name="check-circle" size={24} color="#FFF" />
                <Text style={styles.saveButtonText}>
                  {editingId ? 'Update' : 'Create'} Appointment
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Doctor Selection Modal */}
      {showDoctorList && (
        <Modal
          visible={true}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowDoctorList(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.doctorListModal}>
              <View style={styles.doctorListHeader}>
                <Text style={styles.doctorListTitle}>Select a Doctor</Text>
                <TouchableOpacity onPress={() => setShowDoctorList(false)}>
                  <MaterialCommunityIcons name="close" size={28} color="#333" />
                </TouchableOpacity>
              </View>

              <Text style={{ padding: 10, color: '#333' }}>
                Total Doctors: {doctors.length} | Filtered: {filteredDoctors.length}
              </Text>

              <View style={styles.searchContainer}>
                <MaterialCommunityIcons name="magnify" size={20} color="#999" />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search by name, specialization, or hospital..."
                  value={searchQuery}
                  onChangeText={handleDoctorSearch}
                  placeholderTextColor="#999"
                />
              </View>

              <FlatList
                data={filteredDoctors}
                keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={styles.doctorListItem}
                  onPress={() => selectDoctor(item)}
                >
                  {item.profile_image_url ? (
                    <Image 
                      source={{ uri: item.profile_image_url }} 
                      style={styles.doctorListAvatar}
                    />
                  ) : (
                    <View style={[styles.doctorListAvatar, styles.doctorAvatarPlaceholder]}>
                      <MaterialCommunityIcons name="doctor" size={32} color="#E8B17F" />
                    </View>
                  )}
                  <View style={styles.doctorListInfo}>
                    <Text style={styles.doctorListName}>{item.full_name}</Text>
                    <Text style={styles.doctorListSpec}>{item.specialization}</Text>
                    <Text style={styles.doctorListHospital}>{item.hospital_name}</Text>
                    <View style={styles.doctorListFooter}>
                      <View style={styles.ratingContainer}>
                        <MaterialCommunityIcons name="star" size={14} color="#FFB800" />
                        <Text style={styles.ratingText}>{item.rating || '4.5'}</Text>
                      </View>
                      <Text style={styles.doctorListFee}>R{item.consultation_fee}</Text>
                    </View>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={24} color="#999" />
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <View style={styles.emptyDoctorList}>
                  <MaterialCommunityIcons name="doctor" size={64} color="#ccc" />
                  <Text style={styles.emptyDoctorText}>
                    {searchQuery ? 'No doctors found matching your search' : 'No doctors available'}
                  </Text>
                  <Text style={styles.emptyDoctorSubtext}>
                    {!searchQuery && doctors.length === 0 ? 'Please check your database' : 'Try a different search'}
                  </Text>
                </View>
              }
              contentContainerStyle={filteredDoctors.length === 0 ? styles.emptyListContainer : styles.doctorListContent}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EDD4B8',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
    backgroundColor: '#EDD4B8',
  },
  backButton: {
    padding: 8,
  },
  topBarTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  doctorsSection: {
    marginTop: 10,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginLeft: 10,
  },
  doctorsScrollContent: {
    paddingRight: 20,
  },
  doctorCard: {
    width: 180,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 12,
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  doctorCardSelected: {
    borderColor: '#E8B17F',
    backgroundColor: '#FFF9F0',
    transform: [{ scale: 1.02 }],
  },
  doctorCardAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    marginBottom: 10,
    alignSelf: 'center',
  },
  doctorCardAvatarPlaceholder: {
    backgroundColor: '#F5E6D3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  doctorCardInfo: {
    flex: 1,
  },
  doctorCardName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  doctorCardSpec: {
    fontSize: 12,
    color: '#E8B17F',
    marginBottom: 4,
    fontWeight: '600',
  },
  doctorCardHospital: {
    fontSize: 11,
    color: '#666',
    marginBottom: 8,
  },
  doctorCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  doctorCardRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  doctorCardRatingText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
    fontWeight: '600',
  },
  doctorCardFee: {
    fontSize: 14,
    fontWeight: '700',
    color: '#E8B17F',
  },
  sectionDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#D0D0D0',
  },
  dividerText: {
    marginHorizontal: 15,
    fontSize: 14,
    fontWeight: '600',
    color: '#999',
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#666',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 80,
    paddingHorizontal: 20,
  },
  emptyIconContainer: {
    position: 'relative',
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8B17F',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 25,
    marginTop: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  emptyButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  appointmentCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    borderLeftWidth: 5,
    borderLeftColor: '#E8B17F',
  },
  pastAppointmentCard: {
    opacity: 0.6,
    borderLeftColor: '#999',
  },
  appointmentHeader: {
    marginBottom: 15,
  },
  appointmentTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFF5E6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  titleContainer: {
    flex: 1,
  },
  appointmentTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  appointmentType: {
    fontSize: 13,
    color: '#E8B17F',
    marginTop: 2,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  countdownContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 15,
    marginBottom: 15,
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  countdownTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  countdownText: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  countdownSubtext: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  detailsContainer: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  appointmentDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  detailText: {
    fontSize: 15,
    color: '#666',
    marginLeft: 8,
    flex: 1,
  },
  notesContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFF5E6',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#E8B17F',
  },
  notes: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
    fontStyle: 'italic',
  },
  appointmentActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
    gap: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  editButton: {
    backgroundColor: '#5C6BC0',
  },
  deleteButton: {
    backgroundColor: '#EF5350',
  },
  actionButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    maxHeight: '90%',
    paddingBottom: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#F0F0F0',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  modalForm: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 14,
    fontSize: 16,
    color: '#333',
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    width: '48%',
  },
  typeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  typeOption: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  typeOptionSelected: {
    backgroundColor: '#E8B17F',
    borderColor: '#D69F6E',
  },
  typeOptionText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  typeOptionTextSelected: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: '#E8B17F',
    borderRadius: 15,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  saveButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    marginLeft: 8,
  },
  decorCircle1: {
    position: 'absolute',
    top: 100,
    right: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(232, 177, 127, 0.15)',
  },
  decorCircle2: {
    position: 'absolute',
    bottom: 150,
    left: -40,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(232, 177, 127, 0.1)',
  },
  decorCircle3: {
    position: 'absolute',
    top: '40%',
    right: -50,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(232, 177, 127, 0.12)',
  },
  sparkle1: {
    position: 'absolute',
    top: -10,
    right: -5,
  },
  sparkle2: {
    position: 'absolute',
    bottom: -5,
    left: -10,
  },
  selectedDoctorCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 2,
    borderColor: '#E8B17F',
    alignItems: 'center',
  },
  selectedDoctorDisplay: {
    flexDirection: 'row',
    backgroundColor: '#F0F8FF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 2,
    borderColor: '#4CAF50',
    alignItems: 'center',
  },
  doctorDisplayAvatar: {
    width: 55,
    height: 55,
    borderRadius: 27.5,
    backgroundColor: '#F0F0F0',
  },
  doctorDisplayInfo: {
    flex: 1,
    marginLeft: 12,
  },
  doctorDisplayName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  doctorDisplaySpec: {
    fontSize: 13,
    color: '#E8B17F',
    marginTop: 2,
    fontWeight: '600',
  },
  doctorDisplayHospital: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  doctorDisplayFee: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4CAF50',
    marginTop: 4,
  },
  doctorAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F0F0F0',
  },
  doctorInfo: {
    flex: 1,
    marginLeft: 12,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  doctorSpec: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  doctorHospital: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  doctorFee: {
    fontSize: 14,
    fontWeight: '600',
    color: '#E8B17F',
    marginTop: 4,
  },
  changeButton: {
    padding: 8,
  },
  selectDoctorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#E8B17F',
  },
  selectDoctorText: {
    flex: 1,
    fontSize: 16,
    color: '#666',
    marginLeft: 12,
  },
  doctorListModal: {
    flex: 1,
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: 60,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  doctorListHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  doctorListTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    margin: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    marginLeft: 8,
  },
  doctorListContent: {
    paddingBottom: 20,
  },
  emptyListContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyDoctorList: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 30,
  },
  emptyDoctorText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 20,
    textAlign: 'center',
  },
  emptyDoctorSubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  doctorAvatarPlaceholder: {
    backgroundColor: '#F5E6D3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  doctorListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  doctorListAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#F0F0F0',
  },
  doctorListInfo: {
    flex: 1,
    marginLeft: 12,
  },
  doctorListName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  doctorListSpec: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  doctorListHospital: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
  doctorListFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 13,
    color: '#666',
    marginLeft: 4,
    fontWeight: '600',
  },
  doctorListFee: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#E8B17F',
  },
});
