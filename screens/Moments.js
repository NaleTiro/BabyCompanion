import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert, Animated, Image } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../auth/superbase';

export default function Moments({ navigation }) {
  const [moments, setMoments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    photo_url: '',
    milestone_type: 'everyday',
  });

  useEffect(() => {
    loadMoments();

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    const subscription = supabase
      .channel('moments_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'moments' },
        () => {
          loadMoments();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const loadMoments = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('moments')
        .select('*')
        .eq('user_id', user.id)
        .order('captured_at', { ascending: false });

      if (error) throw error;
      setMoments(data || []);
    } catch (error) {
      console.error('Error loading moments:', error);
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    try {
      // Request permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Please grant photo library permissions to upload photos.');
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImagePickerAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setFormData({ ...formData, photo_url: result.assets[0].uri });
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const takePicture = async () => {
    try {
      // Request camera permissions
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Please grant camera permissions to take photos.');
        return;
      }

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setFormData({ ...formData, photo_url: result.assets[0].uri });
      }
    } catch (error) {
      console.error('Error taking picture:', error);
      Alert.alert('Error', 'Failed to take picture. Please try again.');
    }
  };

  const showImagePickerOptions = () => {
    Alert.alert(
      'Add Photo',
      'Choose how you want to add a photo',
      [
        {
          text: 'Take Photo',
          onPress: takePicture,
        },
        {
          text: 'Choose from Gallery',
          onPress: pickImage,
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  const uploadImage = async (uri) => {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      const arrayBuffer = await new Response(blob).arrayBuffer();

      const fileExt = uri.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `moments/${fileName}`;

      const { data, error } = await supabase.storage
        .from('Baby-Companion')
        .upload(filePath, arrayBuffer, {
          contentType: `image/${fileExt}`,
          upsert: false
        });

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('Baby-Companion')
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  };

  const openModal = (moment = null) => {
    if (moment) {
      setEditingId(moment.id);
      setFormData({
        title: moment.title || '',
        description: moment.description || '',
        photo_url: moment.photo_url,
        milestone_type: moment.milestone_type || 'everyday',
      });
    } else {
      setEditingId(null);
      setFormData({
        title: '',
        description: '',
        photo_url: '',
        milestone_type: 'everyday',
      });
    }
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setEditingId(null);
  };

  const handleSave = async () => {
    if (!formData.photo_url) {
      Alert.alert('Error', 'Please select a photo');
      return;
    }

    setUploading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      let photoUrl = formData.photo_url;

      // Upload new image if it's a local URI
      if (formData.photo_url.startsWith('file://')) {
        photoUrl = await uploadImage(formData.photo_url);
      }

      const momentData = {
        user_id: user.id,
        title: formData.title,
        description: formData.description,
        photo_url: photoUrl,
        milestone_type: formData.milestone_type,
        captured_at: new Date().toISOString(),
      };

      if (editingId) {
        const { error } = await supabase
          .from('moments')
          .update(momentData)
          .eq('id', editingId);

        if (error) throw error;
        Alert.alert('Success', 'Moment updated!');
      } else {
        const { error } = await supabase
          .from('moments')
          .insert([momentData]);

        if (error) throw error;
        Alert.alert('Success', 'Moment saved!');
      }

      closeModal();
      loadMoments();
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = (id) => {
    Alert.alert(
      'Delete Moment',
      'Are you sure you want to delete this precious memory?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('moments')
                .delete()
                .eq('id', id);

              if (error) throw error;
              loadMoments();
            } catch (error) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ]
    );
  };

  const getMilestoneIcon = (type) => {
    const icons = {
      first_smile: 'emoticon-happy',
      first_word: 'message-text',
      first_step: 'walk',
      first_tooth: 'tooth',
      first_food: 'food-apple',
      birthday: 'cake-variant',
      holiday: 'gift',
      everyday: 'camera',
      other: 'star',
    };
    return icons[type] || 'camera';
  };

  const getMilestoneColor = (type) => {
    const colors = {
      first_smile: '#FFD700',
      first_word: '#FF69B4',
      first_step: '#00CED1',
      first_tooth: '#FFFFFF',
      first_food: '#32CD32',
      birthday: '#FF1493',
      holiday: '#FF6347',
      everyday: '#87CEEB',
      other: '#DDA0DD',
    };
    return colors[type] || '#87CEEB';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric'
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.navigate('Dashboard')} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#333" />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Moments</Text>
        <TouchableOpacity onPress={() => openModal()} style={styles.addButton}>
          <MaterialCommunityIcons name="camera-plus" size={32} color="#FF69B4" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {loading ? (
          <Animated.View style={[styles.loadingContainer, { opacity: fadeAnim }]}>
            <MaterialCommunityIcons name="image-multiple" size={60} color="#FF69B4" />
            <Text style={styles.loadingText}>Loading memories...</Text>
          </Animated.View>
        ) : moments.length === 0 ? (
          <Animated.View style={[styles.emptyState, { opacity: fadeAnim }]}>
            <MaterialCommunityIcons name="camera-outline" size={80} color="#FF69B4" />
            <Text style={styles.emptyText}>No moments yet</Text>
            <Text style={styles.emptySubtext}>Capture your baby's precious memories</Text>
            <TouchableOpacity style={styles.emptyButton} onPress={() => openModal()}>
              <MaterialCommunityIcons name="camera-plus" size={24} color="#FFF" />
              <Text style={styles.emptyButtonText}>Add Moment</Text>
            </TouchableOpacity>
          </Animated.View>
        ) : (
          <Animated.View style={{ opacity: fadeAnim }}>
            <View style={styles.grid}>
              {moments.map((moment) => (
                <TouchableOpacity 
                  key={moment.id} 
                  style={styles.momentCard}
                  onPress={() => openModal(moment)}
                  activeOpacity={0.9}
                >
                  <Image source={{ uri: moment.photo_url }} style={styles.momentImage} />
                  <View style={styles.momentOverlay}>
                    <View style={[styles.milestoneBadge, { backgroundColor: getMilestoneColor(moment.milestone_type) }]}>
                      <MaterialCommunityIcons 
                        name={getMilestoneIcon(moment.milestone_type)} 
                        size={16} 
                        color="#333" 
                      />
                    </View>
                    <TouchableOpacity 
                      style={styles.deleteButton}
                      onPress={() => handleDelete(moment.id)}
                    >
                      <MaterialCommunityIcons name="delete" size={18} color="#FFF" />
                    </TouchableOpacity>
                  </View>
                  {moment.title && (
                    <View style={styles.momentInfo}>
                      <Text style={styles.momentTitle} numberOfLines={1}>{moment.title}</Text>
                      <Text style={styles.momentDate}>{formatDate(moment.captured_at)}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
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
                {editingId ? 'Edit Moment' : 'Add Moment'}
              </Text>
              <TouchableOpacity onPress={closeModal}>
                <MaterialCommunityIcons name="close" size={28} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm} showsVerticalScrollIndicator={false}>
              {/* Photo Selection Section */}
              <View style={styles.photoSection}>
                <Text style={styles.label}>Photo *</Text>
                <TouchableOpacity 
                  style={styles.imagePickerButton} 
                  onPress={showImagePickerOptions}
                  activeOpacity={0.7}
                >
                  {formData.photo_url ? (
                    <View style={styles.imagePreviewContainer}>
                      <Image source={{ uri: formData.photo_url }} style={styles.previewImage} />
                      <View style={styles.changePhotoOverlay}>
                        <MaterialCommunityIcons name="camera-retake" size={24} color="#FFF" />
                        <Text style={styles.changePhotoText}>Change Photo</Text>
                      </View>
                    </View>
                  ) : (
                    <LinearGradient
                      colors={['#E8B17F', '#D4A574', '#E8B17F']}
                      style={styles.imagePickerPlaceholder}
                    >
                      <MaterialCommunityIcons name="camera-plus-outline" size={70} color="#FFF" />
                      <Text style={styles.imagePickerText}>Upload Photo</Text>
                      <Text style={styles.imagePickerSubtext}>Tap to take or select photo</Text>
                    </LinearGradient>
                  )}
                </TouchableOpacity>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Title (Optional)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., First smile!"
                  value={formData.title}
                  onChangeText={(text) => setFormData({ ...formData, title: text })}
                  placeholderTextColor="#999"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Milestone Type</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.milestoneContainer}>
                  {['first_smile', 'first_word', 'first_step', 'first_tooth', 'first_food', 'birthday', 'holiday', 'everyday', 'other'].map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.milestoneOption,
                        formData.milestone_type === type && { backgroundColor: getMilestoneColor(type) }
                      ]}
                      onPress={() => setFormData({ ...formData, milestone_type: type })}
                    >
                      <MaterialCommunityIcons 
                        name={getMilestoneIcon(type)} 
                        size={24} 
                        color={formData.milestone_type === type ? '#333' : '#666'} 
                      />
                      <Text style={[
                        styles.milestoneText,
                        formData.milestone_type === type && styles.milestoneTextSelected
                      ]}>
                        {type.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Description (Optional)</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Write about this special moment..."
                  value={formData.description}
                  onChangeText={(text) => setFormData({ ...formData, description: text })}
                  multiline
                  numberOfLines={4}
                  placeholderTextColor="#999"
                />
              </View>

              <TouchableOpacity 
                style={[styles.saveButton, uploading && styles.saveButtonDisabled]} 
                onPress={handleSave}
                disabled={uploading}
              >
                {uploading ? (
                  <>
                    <MaterialCommunityIcons name="loading" size={24} color="#FFF" />
                    <Text style={styles.saveButtonText}>Uploading...</Text>
                  </>
                ) : (
                  <>
                    <MaterialCommunityIcons name="check-circle" size={24} color="#FFF" />
                    <Text style={styles.saveButtonText}>
                      {editingId ? 'Update' : 'Save'} Moment
                    </Text>
                  </>
                )}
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
    backgroundColor: '#FFF0F5',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
    backgroundColor: '#FFF0F5',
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
    paddingHorizontal: 15,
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
    backgroundColor: '#FF69B4',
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: 20,
  },
  momentCard: {
    width: '48%',
    backgroundColor: '#FFF',
    borderRadius: 15,
    marginBottom: 15,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  momentImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#F0F0F0',
  },
  momentOverlay: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  milestoneBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  momentInfo: {
    padding: 12,
  },
  momentTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  momentDate: {
    fontSize: 12,
    color: '#999',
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
    maxHeight: '90%',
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
  photoSection: {
    marginBottom: 25,
  },
  imagePickerButton: {
    width: '100%',
    height: 280,
    borderRadius: 20,
    overflow: 'hidden',
    marginTop: 10,
    shadowColor: '#E8B17F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 3,
    borderColor: '#E8B17F',
  },
  imagePreviewContainer: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  changePhotoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(232, 177, 127, 0.95)',
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  changePhotoText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  imagePickerPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePickerText: {
    marginTop: 15,
    fontSize: 22,
    fontWeight: '700',
    color: '#FFF',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  imagePickerSubtext: {
    marginTop: 8,
    fontSize: 15,
    color: '#FFF',
    fontWeight: '500',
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
  milestoneContainer: {
    flexDirection: 'row',
  },
  milestoneOption: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#F0F0F0',
    marginRight: 10,
    minWidth: 100,
  },
  milestoneText: {
    fontSize: 11,
    color: '#666',
    marginTop: 6,
    fontWeight: '600',
    textAlign: 'center',
  },
  milestoneTextSelected: {
    color: '#333',
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: '#FF69B4',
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
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    marginLeft: 8,
  },
});
