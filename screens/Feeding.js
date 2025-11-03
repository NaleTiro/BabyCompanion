import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert, Animated } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { supabase } from '../auth/superbase';

export default function Feeding({ navigation }) {
  const [feedings, setFeedings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.9));
  const [formData, setFormData] = useState({
    feeding_type: 'bottle',
    amount_ml: '',
    duration_minutes: '',
    notes: '',
  });

  useEffect(() => {
    loadFeedings();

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
      .channel('feeding_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'feeding_activities' },
        () => {
          loadFeedings();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const loadFeedings = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('feeding_activities')
        .select('*')
        .eq('user_id', user.id)
        .order('fed_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      setFeedings(data || []);
    } catch (error) {
      console.error('Error loading feedings:', error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (feeding = null) => {
    if (feeding) {
      setEditingId(feeding.id);
      setFormData({
        feeding_type: feeding.feeding_type,
        amount_ml: feeding.amount_ml?.toString() || '',
        duration_minutes: feeding.duration_minutes?.toString() || '',
        notes: feeding.notes || '',
      });
    } else {
      setEditingId(null);
      setFormData({
        feeding_type: 'bottle',
        amount_ml: '',
        duration_minutes: '',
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
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const feedingData = {
        user_id: user.id,
        feeding_type: formData.feeding_type,
        amount_ml: formData.amount_ml ? parseFloat(formData.amount_ml) : null,
        duration_minutes: formData.duration_minutes ? parseInt(formData.duration_minutes) : null,
        notes: formData.notes,
        fed_at: new Date().toISOString(),
      };

      if (editingId) {
        const { error } = await supabase
          .from('feeding_activities')
          .update(feedingData)
          .eq('id', editingId);

        if (error) throw error;
        Alert.alert('Success', 'Feeding updated!');
      } else {
        const { error } = await supabase
          .from('feeding_activities')
          .insert([feedingData]);

        if (error) throw error;
        Alert.alert('Success', 'Feeding logged!');
      }

      closeModal();
      loadFeedings();
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const handleDelete = (id) => {
    Alert.alert(
      'Delete Feeding',
      'Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('feeding_activities')
                .delete()
                .eq('id', id);

              if (error) throw error;
              loadFeedings();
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
    const fed = new Date(dateString);
    const diff = now - fed;
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const getTypeIcon = (type) => {
    const icons = {
      breast: 'mother-nurse',
      bottle: 'baby-bottle',
      solid: 'food-apple',
    };
    return icons[type] || 'silverware';
  };

  const getTypeColor = (type) => {
    const colors = {
      breast: '#E91E63',
      bottle: '#2196F3',
      solid: '#4CAF50',
    };
    return colors[type] || '#999';
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#FFF9E6', '#FFF3CD', '#FFFAF0']}
        style={styles.gradientBackground}
      >
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => navigation.navigate('Dashboard')} style={styles.backButton}>
            <MaterialCommunityIcons name="arrow-left" size={28} color="#333" />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <MaterialCommunityIcons name="baby-bottle" size={28} color="#FFA000" />
            <Text style={styles.topBarTitle}>Feeding Log</Text>
          </View>
          <TouchableOpacity onPress={() => openModal()} style={styles.addButton}>
            <LinearGradient colors={['#FFC107', '#FFA000']} style={styles.addButtonGradient}>
              <MaterialCommunityIcons name="plus" size={28} color="#FFF" />
            </LinearGradient>
          </TouchableOpacity>
        </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {loading ? (
          <Animated.View style={[styles.loadingContainer, { opacity: fadeAnim }]}>
            <MaterialCommunityIcons name="baby-bottle" size={60} color="#FFC107" />
            <Text style={styles.loadingText}>Loading feedings...</Text>
          </Animated.View>
        ) : feedings.length === 0 ? (
          <Animated.View style={[styles.emptyState, { opacity: fadeAnim }]}>
            <MaterialCommunityIcons name="baby-bottle-outline" size={80} color="#FFC107" />
            <Text style={styles.emptyText}>No feedings logged yet</Text>
            <Text style={styles.emptySubtext}>Start tracking your baby's feeding</Text>
            <TouchableOpacity style={styles.emptyButton} onPress={() => openModal()}>
              <MaterialCommunityIcons name="plus-circle" size={24} color="#FFF" />
              <Text style={styles.emptyButtonText}>Log Feeding</Text>
            </TouchableOpacity>
          </Animated.View>
        ) : (
          <Animated.View style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }] }}>
            {feedings.map((feeding, index) => (
              <Animated.View
                key={feeding.id}
                style={[
                  styles.feedingCard,
                  { 
                    borderLeftColor: getTypeColor(feeding.feeding_type),
                    opacity: fadeAnim,
                    transform: [{
                      translateY: fadeAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [20 * index, 0]
                      })
                    }]
                  }
                ]}
              >
                <LinearGradient
                  colors={['#FFFFFF', '#FFFEF8']}
                  style={styles.cardGradient}
                >
                  <View style={styles.cardHeader}>
                    <View style={[styles.iconContainer, { backgroundColor: getTypeColor(feeding.feeding_type) + '15' }]}>
                      <MaterialCommunityIcons 
                        name={getTypeIcon(feeding.feeding_type)} 
                        size={28} 
                        color={getTypeColor(feeding.feeding_type)} 
                      />
                    </View>
                    <View style={styles.cardInfo}>
                      <Text style={styles.feedingType}>
                        {feeding.feeding_type.charAt(0).toUpperCase() + feeding.feeding_type.slice(1)}
                      </Text>
                      <Text style={styles.timeAgo}>{getTimeAgo(feeding.fed_at)}</Text>
                    </View>
                    <View style={styles.cardActions}>
                      <TouchableOpacity onPress={() => openModal(feeding)} style={styles.actionButton}>
                        <MaterialCommunityIcons name="pencil" size={20} color="#FFA000" />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => handleDelete(feeding.id)} style={styles.actionButton}>
                        <MaterialCommunityIcons name="delete" size={20} color="#EF5350" />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.detailsRow}>
                    {feeding.amount_ml && (
                      <View style={[styles.detailBadge, { backgroundColor: getTypeColor(feeding.feeding_type) + '15' }]}>
                        <MaterialCommunityIcons name="water" size={16} color={getTypeColor(feeding.feeding_type)} />
                        <Text style={[styles.detailValue, { color: getTypeColor(feeding.feeding_type) }]}>{feeding.amount_ml}</Text>
                        <Text style={styles.detailLabel}>ml</Text>
                      </View>
                    )}
                    {feeding.duration_minutes && (
                      <View style={[styles.detailBadge, { backgroundColor: getTypeColor(feeding.feeding_type) + '15' }]}>
                        <MaterialCommunityIcons name="clock-outline" size={16} color={getTypeColor(feeding.feeding_type)} />
                        <Text style={[styles.detailValue, { color: getTypeColor(feeding.feeding_type) }]}>{feeding.duration_minutes}</Text>
                        <Text style={styles.detailLabel}>min</Text>
                      </View>
                    )}
                  </View>

                  {feeding.notes && (
                    <View style={styles.notesContainer}>
                      <MaterialCommunityIcons name="note-text-outline" size={16} color="#999" />
                      <Text style={styles.notes}>{feeding.notes}</Text>
                    </View>
                  )}
                </LinearGradient>
              </Animated.View>
            ))}
          </Animated.View>
        )}
      </ScrollView>
      </LinearGradient>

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
                {editingId ? 'Edit Feeding' : 'Log Feeding'}
              </Text>
              <TouchableOpacity onPress={closeModal}>
                <MaterialCommunityIcons name="close" size={28} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm} showsVerticalScrollIndicator={false}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Type</Text>
                <View style={styles.typeContainer}>
                  {['breast', 'bottle', 'solid'].map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.typeOption,
                        formData.feeding_type === type && styles.typeOptionSelected,
                        { borderColor: getTypeColor(type) }
                      ]}
                      onPress={() => setFormData({ ...formData, feeding_type: type })}
                    >
                      <MaterialCommunityIcons 
                        name={getTypeIcon(type)} 
                        size={24} 
                        color={formData.feeding_type === type ? '#FFF' : getTypeColor(type)} 
                      />
                      <Text style={[
                        styles.typeOptionText,
                        formData.feeding_type === type && styles.typeOptionTextSelected
                      ]}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {(formData.feeding_type === 'bottle' || formData.feeding_type === 'solid') && (
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Amount (ml)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g., 150"
                    value={formData.amount_ml}
                    onChangeText={(text) => setFormData({ ...formData, amount_ml: text })}
                    keyboardType="numeric"
                    placeholderTextColor="#999"
                  />
                </View>
              )}

              {formData.feeding_type === 'breast' && (
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Duration (minutes)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g., 20"
                    value={formData.duration_minutes}
                    onChangeText={(text) => setFormData({ ...formData, duration_minutes: text })}
                    keyboardType="numeric"
                    placeholderTextColor="#999"
                  />
                </View>
              )}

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
                  {editingId ? 'Update' : 'Log'} Feeding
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
    backgroundColor: '#FFF8E1',
  },
  gradientBackground: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  topBarTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#FFA000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  addButtonGradient: {
    padding: 10,
    borderRadius: 25,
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
    backgroundColor: '#FFC107',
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
  feedingCard: {
    borderRadius: 16,
    marginBottom: 14,
    shadowColor: '#FFA000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
    borderLeftWidth: 5,
    overflow: 'hidden',
  },
  cardGradient: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardInfo: {
    flex: 1,
  },
  feedingType: {
    fontSize: 18,
    fontWeight: '700',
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
    gap: 12,
  },
  actionButton: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.03)',
  },
  detailsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  detailBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  detailLabel: {
    fontSize: 12,
    color: '#666',
  },
  notesContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: '#FFFBF0',
    padding: 12,
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#FFC107',
  },
  notes: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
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
  typeContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  typeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#F0F0F0',
    borderWidth: 2,
  },
  typeOptionSelected: {
    backgroundColor: '#FFC107',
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
    backgroundColor: '#FFC107',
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
