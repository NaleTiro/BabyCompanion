import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Image, 
  TouchableOpacity, 
  TextInput, 
  Alert,
  ActivityIndicator,
  Modal 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../auth/superbase';

export default function Profile({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  // User data state
  const [userData, setUserData] = useState({
    full_name: '',
    email: '',
    phone: '',
    bio: '',
    profile_image_url: '',
    date_of_birth: '',
    address: '',
    city: '',
    country: '',
  });

  const [editedData, setEditedData] = useState({ ...userData });

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        Alert.alert('Error', 'No user found');
        return;
      }

      // Load user profile from database
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .maybeSingle(); // Changed from .single() to .maybeSingle()

      if (error && error.code !== 'PGRST116') {
        console.log('Error loading profile:', error);
        throw error;
      }

      if (!data) {
        // If no profile exists, use auth data
        const defaultData = {
          full_name: user.user_metadata?.full_name || '',
          email: user.email || '',
          phone: '',
          bio: '',
          profile_image_url: '',
          date_of_birth: '',
          address: '',
          city: '',
          country: '',
        };
        setUserData(defaultData);
        setEditedData(defaultData);
      } else {
        setUserData(data);
        setEditedData(data);
      }
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please allow access to your photos to upload a profile picture.');
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        await uploadImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const uploadImage = async (uri) => {
    try {
      setUploading(true);
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        Alert.alert('Error', 'No user found');
        return;
      }

      // Fetch the image as blob
      const response = await fetch(uri);
      const blob = await response.blob();
      
      // Get file extension
      const fileExt = uri.split('.').pop()?.toLowerCase() || 'jpg';
      const fileName = `${user.id}/profile-${Date.now()}.${fileExt}`;
      const contentType = `image/${fileExt === 'jpg' ? 'jpeg' : fileExt}`;

      // Convert blob to ArrayBuffer
      const arrayBuffer = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsArrayBuffer(blob);
      });
      
      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('profiles')
        .upload(fileName, arrayBuffer, {
          contentType,
          upsert: true,
        });

      if (uploadError) {
        throw uploadError;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('profiles')
        .getPublicUrl(fileName);

      // Update state
      setEditedData(prev => ({ ...prev, profile_image_url: publicUrl }));
      
      // If in edit mode, don't save immediately
      if (!editMode) {
        await saveProfileData({ ...userData, profile_image_url: publicUrl });
      }

      Alert.alert('Success', 'Profile picture updated!');
    } catch (error) {
      console.error('Upload error:', error);
      Alert.alert('Error', 'Failed to upload image: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const saveProfileData = async (dataToSave = editedData) => {
    try {
      setSaving(true);
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        Alert.alert('Error', 'No user found');
        return;
      }

      // Check if profile exists first
      const { data: existingProfile } = await supabase
        .from('users')
        .select('id, role')
        .eq('id', user.id)
        .maybeSingle();

      // Prepare data with role
      const profileData = {
        id: user.id,
        ...dataToSave,
        role: existingProfile?.role || 'user', // Use existing role or default to 'user'
        updated_at: new Date().toISOString(),
      };

      // Update or insert user profile
      const { error } = await supabase
        .from('users')
        .upsert(profileData);

      if (error) {
        throw error;
      }

      setUserData(dataToSave);
      setEditMode(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      console.error('Save error:', error);
      Alert.alert('Error', 'Failed to save profile: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEditToggle = () => {
    if (editMode) {
      // Cancel edit
      setEditedData({ ...userData });
      setEditMode(false);
    } else {
      setEditMode(true);
    }
  };

  const handleSave = () => {
    saveProfileData();
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#5C6BC0" />
        <Text style={{ marginTop: 10, color: '#7F8C8D' }}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#5C6BC0', '#7986CB']} style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Profile</Text>
        <TouchableOpacity onPress={handleEditToggle} style={styles.editButton}>
          <MaterialCommunityIcons 
            name={editMode ? "close" : "pencil"} 
            size={24} 
            color="#fff" 
          />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={editMode ? pickImage : null} 
            style={styles.imageContainer}
            disabled={!editMode}
          >
            {editedData.profile_image_url ? (
              <Image
                source={{ uri: editedData.profile_image_url }}
                style={styles.profileImage}
              />
            ) : (
              <View style={[styles.profileImage, styles.placeholderImage]}>
                <MaterialCommunityIcons name="account" size={50} color="#fff" />
              </View>
            )}
            {editMode && (
              <View style={styles.cameraIconContainer}>
                <MaterialCommunityIcons name="camera" size={20} color="#fff" />
              </View>
            )}
            {uploading && (
              <View style={styles.uploadingOverlay}>
                <ActivityIndicator size="small" color="#fff" />
              </View>
            )}
          </TouchableOpacity>
          
          {!editMode && (
            <>
              <Text style={styles.name}>{userData.full_name || 'Your Name'}</Text>
              <Text style={styles.email}>{userData.email}</Text>
            </>
          )}
        </View>

        {/* Profile Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={editedData.full_name}
                onChangeText={(text) => setEditedData(prev => ({ ...prev, full_name: text }))}
                placeholder="Enter your full name"
                placeholderTextColor="#999"
              />
            ) : (
              <Text style={styles.value}>{userData.full_name || 'Not set'}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <Text style={[styles.value, { color: '#7F8C8D' }]}>{userData.email}</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={editedData.phone}
                onChangeText={(text) => setEditedData(prev => ({ ...prev, phone: text }))}
                placeholder="Enter your phone number"
                placeholderTextColor="#999"
                keyboardType="phone-pad"
              />
            ) : (
              <Text style={styles.value}>{userData.phone || 'Not set'}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Date of Birth</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={editedData.date_of_birth}
                onChangeText={(text) => setEditedData(prev => ({ ...prev, date_of_birth: text }))}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#999"
              />
            ) : (
              <Text style={styles.value}>{userData.date_of_birth || 'Not set'}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Bio</Text>
            {editMode ? (
              <TextInput
                style={[styles.input, styles.textArea]}
                value={editedData.bio}
                onChangeText={(text) => setEditedData(prev => ({ ...prev, bio: text }))}
                placeholder="Tell us about yourself"
                placeholderTextColor="#999"
                multiline
                numberOfLines={4}
              />
            ) : (
              <Text style={styles.value}>{userData.bio || 'Not set'}</Text>
            )}
          </View>
        </View>

        {/* Location Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Address</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={editedData.address}
                onChangeText={(text) => setEditedData(prev => ({ ...prev, address: text }))}
                placeholder="Enter your address"
                placeholderTextColor="#999"
              />
            ) : (
              <Text style={styles.value}>{userData.address || 'Not set'}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>City</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={editedData.city}
                onChangeText={(text) => setEditedData(prev => ({ ...prev, city: text }))}
                placeholder="Enter your city"
                placeholderTextColor="#999"
              />
            ) : (
              <Text style={styles.value}>{userData.city || 'Not set'}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Country</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={editedData.country}
                onChangeText={(text) => setEditedData(prev => ({ ...prev, country: text }))}
                placeholder="Enter your country"
                placeholderTextColor="#999"
              />
            ) : (
              <Text style={styles.value}>{userData.country || 'Not set'}</Text>
            )}
          </View>
        </View>

        {/* Save Button */}
        {editMode && (
          <TouchableOpacity 
            style={styles.saveButtonContainer} 
            onPress={handleSave}
            disabled={saving}
          >
            <LinearGradient
              colors={['#5C6BC0', '#7986CB']}
              style={styles.saveButton}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <MaterialCommunityIcons name="check" size={24} color="#fff" />
                  <Text style={styles.saveButtonText}>Save Changes</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        )}

        {/* Settings Section */}
        {!editMode && (
          <View style={styles.menuSection}>
            <TouchableOpacity style={styles.menuItem}>
              <MaterialCommunityIcons name="shield-account" size={24} color="#5C6BC0" />
              <Text style={styles.menuText}>Privacy Settings</Text>
              <MaterialCommunityIcons name="chevron-right" size={24} color="#999" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <MaterialCommunityIcons name="bell-ring" size={24} color="#5C6BC0" />
              <Text style={styles.menuText}>Notifications</Text>
              <MaterialCommunityIcons name="chevron-right" size={24} color="#999" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.logoutButton} 
              onPress={navigation.handleSignOut}
            >
              <MaterialCommunityIcons name="logout" size={24} color="#FFF" />
              <Text style={styles.logoutText}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F7',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingTop: 50,
    paddingBottom: 20,
  },
  backButton: {
    padding: 5,
  },
  topBarTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  editButton: {
    padding: 5,
  },
  content: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    padding: 30,
    backgroundColor: '#FFF',
    marginBottom: 15,
  },
  imageContainer: {
    position: 'relative',
    marginBottom: 15,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#fff',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  placeholderImage: {
    backgroundColor: '#5C6BC0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#5C6BC0',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 5,
  },
  email: {
    fontSize: 16,
    color: '#7F8C8D',
  },
  section: {
    backgroundColor: '#FFF',
    marginHorizontal: 15,
    marginBottom: 15,
    borderRadius: 15,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 15,
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#5C6BC0',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    color: '#2C3E50',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  value: {
    fontSize: 16,
    color: '#2C3E50',
    paddingVertical: 8,
  },
  saveButtonContainer: {
    marginHorizontal: 15,
    marginBottom: 20,
    borderRadius: 15,
    overflow: 'hidden',
    elevation: 3,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    gap: 10,
  },
  saveButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
  },
  menuSection: {
    backgroundColor: '#FFF',
    marginHorizontal: 15,
    borderRadius: 15,
    overflow: 'hidden',
    marginBottom: 20,
    elevation: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    color: '#2C3E50',
    marginLeft: 15,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E91E63',
    padding: 18,
    gap: 10,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
});
