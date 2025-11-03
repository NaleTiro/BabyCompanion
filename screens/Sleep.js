import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert, Animated } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { supabase } from '../auth/superbase';

export default function Sleep({ navigation }) {
  const [sleeps, setSleeps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.9));
  const [formData, setFormData] = useState({
    sleep_type: 'nap',
    start_time: '',
    end_time: '',
    quality: 'good',
    notes: '',
  });

  useEffect(() => {
    loadSleeps();

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      })
    ]).start();

    const subscription = supabase
      .channel('sleep_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'sleep_activities' },
        () => {
          loadSleeps();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const loadSleeps = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('sleep_activities')
        .select('*')
        .eq('user_id', user.id)
        .order('start_time', { ascending: false })
        .limit(20);

      if (error) throw error;
      setSleeps(data || []);
    } catch (error) {
      console.error('Error loading sleeps:', error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (sleep = null) => {
    if (sleep) {
      setEditingId(sleep.id);
      const start = new Date(sleep.start_time);
      const end = sleep.end_time ? new Date(sleep.end_time) : null;
      
      setFormData({
        sleep_type: sleep.sleep_type,
        start_time: start.toTimeString().slice(0, 5),
        end_time: end ? end.toTimeString().slice(0, 5) : '',
        quality: sleep.quality || 'good',
        notes: sleep.notes || '',
      });
    } else {
      setEditingId(null);
      setFormData({
        sleep_type: 'nap',
        start_time: '',
        end_time: '',
        quality: 'good',
        notes: '',
      });
    }
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setEditingId(null);
  };

  const handleSave = async () => {
    if (!formData.start_time) {
      Alert.alert('Error', 'Please enter start time');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const today = new Date().toISOString().split('T')[0];
      const startDateTime = `${today}T${formData.start_time}:00`;
      const endDateTime = formData.end_time ? `${today}T${formData.end_time}:00` : null;

      const sleepData = {
        user_id: user.id,
        sleep_type: formData.sleep_type,
        start_time: startDateTime,
        end_time: endDateTime,
        quality: formData.quality,
        notes: formData.notes,
      };

      if (editingId) {
        const { error } = await supabase
          .from('sleep_activities')
          .update(sleepData)
          .eq('id', editingId);

        if (error) throw error;
        Alert.alert('Success', 'Sleep updated!');
      } else {
        const { error } = await supabase
          .from('sleep_activities')
          .insert([sleepData]);

        if (error) throw error;
        Alert.alert('Success', 'Sleep logged!');
      }

      closeModal();
      loadSleeps();
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const handleDelete = (id) => {
    Alert.alert(
      'Delete Sleep',
      'Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('sleep_activities')
                .delete()
                .eq('id', id);

              if (error) throw error;
              loadSleeps();
            } catch (error) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ]
    );
  };

  const getTimeAgo = (dateString) => {
    const now = new Date();
    const slept = new Date(dateString);
    const diff = now - slept;
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const formatDuration = (minutes) => {
    if (!minutes) return 'Ongoing';
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getQualityColor = (quality) => {
    const colors = {
      excellent: '#4CAF50',
      good: '#8BC34A',
      fair: '#FF9800',
      poor: '#F44336',
    };
    return colors[quality] || '#999';
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.navigate('Dashboard')} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#333" />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Sleep Log</Text>
        <TouchableOpacity onPress={() => openModal()} style={styles.addButton}>
          <MaterialCommunityIcons name="plus-circle" size={32} color="#9C27B0" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {loading ? (
          <Animated.View style={[styles.loadingContainer, { opacity: fadeAnim }]}>
            <MaterialCommunityIcons name="sleep" size={60} color="#9C27B0" />
            <Text style={styles.loadingText}>Loading sleep logs...</Text>
          </Animated.View>
        ) : sleeps.length === 0 ? (
          <Animated.View style={[styles.emptyState, { opacity: fadeAnim }]}>
            <MaterialCommunityIcons name="sleep" size={80} color="#9C27B0" />
            <Text style={styles.emptyText}>No sleep logged yet</Text>
            <Text style={styles.emptySubtext}>Start tracking your baby's sleep</Text>
            <TouchableOpacity style={styles.emptyButton} onPress={() => openModal()}>
              <MaterialCommunityIcons name="plus-circle" size={24} color="#FFF" />
              <Text style={styles.emptyButtonText}>Log Sleep</Text>
            </TouchableOpacity>
          </Animated.View>
        ) : (
          <Animated.View style={{ opacity: fadeAnim }}>
            {sleeps.map((sleep) => (
              <View key={sleep.id} style={styles.sleepCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.iconContainer}>
                    <MaterialCommunityIcons 
                      name={sleep.sleep_type === 'night' ? 'weather-night' : 'power-sleep'} 
                      size={28} 
                      color="#9C27B0" 
                    />
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={styles.sleepType}>
                      {sleep.sleep_type.charAt(0).toUpperCase() + sleep.sleep_type.slice(1)}
                    </Text>
                    <Text style={styles.timeAgo}>{getTimeAgo(sleep.start_time)}</Text>
                  </View>
                  <View style={styles.cardActions}>
                    <TouchableOpacity onPress={() => openModal(sleep)}>
                      <MaterialCommunityIcons name="pencil" size={20} color="#666" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDelete(sleep.id)} style={{ marginLeft: 15 }}>
                      <MaterialCommunityIcons name="delete" size={20} color="#EF5350" />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.detailsRow}>
                  <View style={styles.detailBadge}>
                    <MaterialCommunityIcons name="clock-outline" size={16} color="#666" />
                    <Text style={styles.detailText}>{formatDuration(sleep.duration_minutes)}</Text>
                  </View>
                  {sleep.quality && (
                    <View style={[styles.qualityBadge, { backgroundColor: getQualityColor(sleep.quality) + '20', borderColor: getQualityColor(sleep.quality) }]}>
                      <Text style={[styles.qualityText, { color: getQualityColor(sleep.quality) }]}>
                        {sleep.quality.charAt(0).toUpperCase() + sleep.quality.slice(1)}
                      </Text>
                    </View>
                  )}
                </View>

                {sleep.notes && (
                  <View style={styles.notesContainer}>
                    <Text style={styles.notes}>{sleep.notes}</Text>
                  </View>
                )}
              </View>
            ))}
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
                {editingId ? 'Edit Sleep' : 'Log Sleep'}
              </Text>
              <TouchableOpacity onPress={closeModal}>
                <MaterialCommunityIcons name="close" size={28} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm} showsVerticalScrollIndicator={false}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Type</Text>
                <View style={styles.typeContainer}>
                  {['nap', 'night', 'other'].map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.typeOption,
                        formData.sleep_type === type && styles.typeOptionSelected
                      ]}
                      onPress={() => setFormData({ ...formData, sleep_type: type })}
                    >
                      <Text style={[
                        styles.typeOptionText,
                        formData.sleep_type === type && styles.typeOptionTextSelected
                      ]}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.row}>
                <View style={[styles.inputGroup, styles.halfWidth]}>
                  <Text style={styles.label}>Start Time *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="HH:MM"
                    value={formData.start_time}
                    onChangeText={(text) => setFormData({ ...formData, start_time: text })}
                    placeholderTextColor="#999"
                  />
                </View>

                <View style={[styles.inputGroup, styles.halfWidth]}>
                  <Text style={styles.label}>End Time</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="HH:MM"
                    value={formData.end_time}
                    onChangeText={(text) => setFormData({ ...formData, end_time: text })}
                    placeholderTextColor="#999"
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Quality</Text>
                <View style={styles.qualityContainer}>
                  {['excellent', 'good', 'fair', 'poor'].map((quality) => (
                    <TouchableOpacity
                      key={quality}
                      style={[
                        styles.qualityOption,
                        formData.quality === quality && { backgroundColor: getQualityColor(quality) }
                      ]}
                      onPress={() => setFormData({ ...formData, quality })}
                    >
                      <Text style={[
                        styles.qualityOptionText,
                        formData.quality === quality && styles.qualityOptionTextSelected
                      ]}>
                        {quality.charAt(0).toUpperCase() + quality.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Notes (Optional)</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Any additional notes..."
                  value={formData.notes}
                  onChangeText={(text) => setFormData({ ...formData, notes: text })}
                  multiline
                  numberOfLines={3}
                  placeholderTextColor="#999"
                />
              </View>

              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <MaterialCommunityIcons name="check-circle" size={24} color="#FFF" />
                <Text style={styles.saveButtonText}>
                  {editingId ? 'Update' : 'Log'} Sleep
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3E5F5',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
    backgroundColor: '#F3E5F5',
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
    backgroundColor: '#9C27B0',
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
  sleepCard: {
    backgroundColor: '#FFF',
    borderRadius: 15,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: '#9C27B0',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: '#F3E5F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardInfo: {
    flex: 1,
  },
  sleepType: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  timeAgo: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  detailBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  detailText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  qualityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  qualityText: {
    fontSize: 12,
    fontWeight: '700',
  },
  notesContainer: {
    backgroundColor: '#F9F3FC',
    padding: 10,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#9C27B0',
  },
  notes: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    maxHeight: '85%',
    paddingBottom: 40,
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
    height: 80,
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
    gap: 10,
  },
  typeOption: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  typeOptionSelected: {
    backgroundColor: '#9C27B0',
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
  qualityContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  qualityOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
  },
  qualityOptionText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '600',
  },
  qualityOptionTextSelected: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: '#9C27B0',
    borderRadius: 15,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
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
});
