import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  Image, 
  Alert,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../auth/superbase';

export default function CreatePost({ navigation }) {
  const [caption, setCaption] = useState('');
  const [image, setImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    getUser();
    requestPermissions();
  }, []);

  const getUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
  };

  const requestPermissions = async () => {
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    const { status: libraryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (cameraStatus !== 'granted' || libraryStatus !== 'granted') {
      Alert.alert('Permission needed', 'We need camera and library permissions to let you add photos');
    }
  };

  const pickImage = () => {
    Alert.alert(
      'Add Photo',
      'Choose an option',
      [
        {
          text: 'Camera',
          onPress: () => openCamera(),
        },
        {
          text: 'Gallery',
          onPress: () => openGallery(),
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  const openCamera = async () => {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const openGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const uploadImage = async () => {
    if (!image) return null;

    try {
      // Get file extension from URI
      const fileExt = image.split('.').pop().split('?')[0] || 'jpg';
      const fileName = `community/${user.id}-${Date.now()}.${fileExt}`;
      
      // For Expo/React Native, we need to use FormData
      const photo = {
        uri: image,
        type: `image/${fileExt}`,
        name: fileName,
      };

      const formData = new FormData();
      formData.append('file', photo);

      // Upload using fetch directly to Supabase storage
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await fetch(
        `https://uwysjzlowydatulhqjzg.supabase.co/storage/v1/object/Baby-Companion/${fileName}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error);
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('Baby-Companion')
        .getPublicUrl(fileName);

      return publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  };

  const createPost = async () => {
    if (!caption.trim() && !image) {
      Alert.alert('Empty Post', 'Please add a caption or photo');
      return;
    }

    if (!user) {
      Alert.alert('Not Logged In', 'Please log in to create a post');
      return;
    }

    setUploading(true);

    try {
      // Upload image if exists
      let imageUrl = null;
      if (image) {
        imageUrl = await uploadImage();
      }

      // Get user's full name from metadata
      const userName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'User';

      // Create post
      const { error } = await supabase
        .from('community_posts')
        .insert({
          user_id: user.id,
          user_name: userName,
          user_avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.id}`,
          caption: caption.trim(),
          image_url: imageUrl,
        });

      if (error) throw error;

      Alert.alert('Success!', 'Your post has been shared with the community', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
      
      setCaption('');
      setImage(null);
    } catch (error) {
      console.error('Error creating post:', error);
      Alert.alert('Error', 'Failed to create post. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <LinearGradient
        colors={['#E8B17F', '#D4A574']}
        style={styles.header}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="close" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Post</Text>
        <TouchableOpacity 
          onPress={createPost}
          disabled={uploading || (!caption.trim() && !image)}
        >
          <Text style={[
            styles.postButton,
            (uploading || (!caption.trim() && !image)) && styles.postButtonDisabled
          ]}>
            {uploading ? 'Posting...' : 'Post'}
          </Text>
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView style={styles.content}>
        {/* User Info */}
        <View style={styles.userSection}>
          <Image 
            source={{ uri: user ? `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.id}` : 'https://api.dicebear.com/7.x/avataaars/svg?seed=default' }}
            style={styles.avatar}
          />
          <Text style={styles.userName}>
            {user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'}
          </Text>
        </View>

        {/* Caption Input */}
        <TextInput
          style={styles.captionInput}
          placeholder="What's on your mind? Share your parenting journey..."
          placeholderTextColor="#999"
          multiline
          value={caption}
          onChangeText={setCaption}
          maxLength={1000}
        />

        {/* Image Preview */}
        {image && (
          <View style={styles.imagePreviewContainer}>
            <Image source={{ uri: image }} style={styles.imagePreview} />
            <TouchableOpacity
              style={styles.removeImageButton}
              onPress={() => setImage(null)}
            >
              <MaterialCommunityIcons name="close-circle" size={32} color="#fff" />
            </TouchableOpacity>
          </View>
        )}

        {/* Add Photo Button */}
        {!image && (
          <TouchableOpacity style={styles.addPhotoButton} onPress={pickImage}>
            <LinearGradient
              colors={['#E8B17F', '#D4A574']}
              style={styles.addPhotoGradient}
            >
              <MaterialCommunityIcons name="camera-plus" size={40} color="#fff" />
              <Text style={styles.addPhotoText}>Add Photo</Text>
              <Text style={styles.addPhotoSubtext}>Share a special moment</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}

        {/* Tips Section */}
        <View style={styles.tipsSection}>
          <Text style={styles.tipsTitle}>💡 Tips for great posts:</Text>
          <Text style={styles.tipText}>• Share your real experiences and feelings</Text>
          <Text style={styles.tipText}>• Be supportive and kind to other parents</Text>
          <Text style={styles.tipText}>• Use photos to capture special moments</Text>
          <Text style={styles.tipText}>• Ask questions and engage with the community</Text>
        </View>

        {/* Loading Indicator */}
        {uploading && (
          <View style={styles.uploadingContainer}>
            <ActivityIndicator size="large" color="#E8B17F" />
            <Text style={styles.uploadingText}>Creating your post...</Text>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 15,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  postButton: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  postButtonDisabled: {
    opacity: 0.5,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E8B17F',
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 12,
  },
  captionInput: {
    fontSize: 16,
    color: '#333',
    minHeight: 120,
    textAlignVertical: 'top',
    marginBottom: 20,
    lineHeight: 24,
  },
  imagePreviewContainer: {
    position: 'relative',
    marginBottom: 20,
  },
  imagePreview: {
    width: '100%',
    height: 400,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
  },
  removeImageButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 16,
  },
  addPhotoButton: {
    marginBottom: 30,
  },
  addPhotoGradient: {
    padding: 40,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E8B17F',
    borderStyle: 'dashed',
  },
  addPhotoText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 12,
  },
  addPhotoSubtext: {
    fontSize: 14,
    color: '#fff',
    marginTop: 4,
    opacity: 0.9,
  },
  tipsSection: {
    backgroundColor: '#FFF9F0',
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#E8B17F',
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  tipText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  uploadingContainer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  uploadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
});
