/**
 * Patient App - Edit Profile Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Image } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { profileService } from '@services/api/profile';
import { Input, Button } from '@medical-tourism-project/mobile-shared';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { useAuthStore } from '@store/authStore';
import apiClient from '@services/api/client';

export default function EditProfileScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['patient-profile'],
    queryFn: () => profileService.get(),
  });

  const { token } = useAuthStore();
  const [profilePhoto, setProfilePhoto] = useState<string | null>(data?.user?.profilePhoto || null);
  const [formData, setFormData] = useState({
    name: data?.user?.name || '',
    phone: data?.user?.phone || '',
    dateOfBirth: data?.user?.dateOfBirth || '',
    gender: data?.user?.gender || '',
    country: data?.user?.country || '',
    city: data?.user?.city || '',
    address: data?.user?.address || '',
    emergencyContact: data?.user?.emergencyContact || '',
    emergencyPhone: data?.user?.emergencyPhone || '',
  });

  useEffect(() => {
    if (data?.user) {
      setFormData({
        name: data.user.name || '',
        phone: data.user.phone || '',
        dateOfBirth: data.user.dateOfBirth || '',
        gender: data.user.gender || '',
        country: data.user.country || '',
        city: data.user.city || '',
        address: data.user.address || '',
        emergencyContact: data.user.emergencyContact || '',
        emergencyPhone: data.user.emergencyPhone || '',
      });
      setProfilePhoto(data.user.profilePhoto || null);
    }
  }, [data]);

  const updateMutation = useMutation({
    mutationFn: (data: any) => profileService.update(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-profile'] });
      Alert.alert('Success', 'Profile updated successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update profile');
    },
  });

  const handlePickImage = async () => {
    try {
      // Request permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please grant permission to access your photos');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
        aspect: [1, 1],
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const asset = result.assets[0];
        
        // Create FormData for file upload
        const formData = new FormData();
        formData.append('file', {
          uri: asset.uri,
          type: 'image/jpeg',
          name: 'profile-photo.jpg',
        } as any);
        formData.append('bucket', 'avatars');

        // Upload image to storage using API client
        const uploadResponse = await apiClient.post('/api/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        if (uploadResponse.data && uploadResponse.data.url) {
          const imageUrl = uploadResponse.data.url;
          setProfilePhoto(imageUrl);
          // Update profile with the image URL
          updateMutation.mutate({ profilePhoto: imageUrl });
        } else {
          throw new Error('Failed to get image URL from upload response');
        }
      }
    } catch (error: any) {
      console.error('Image upload error:', error);
      Alert.alert('Error', error.message || 'Failed to upload image');
    }
  };

  const handleSubmit = () => {
    updateMutation.mutate(formData);
  };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <Text>Loading profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Edit Profile</Text>
      </View>

      <View style={styles.avatarSection}>
        <TouchableOpacity onPress={handlePickImage}>
          <View style={styles.avatar}>
            {profilePhoto ? (
              <Image source={{ uri: profilePhoto }} style={styles.avatarImage} />
            ) : (
              <Ionicons name="person" size={48} color="#007AFF" />
            )}
          </View>
          <View style={styles.editAvatarButton}>
            <Ionicons name="camera" size={16} color="#fff" />
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Personal Information</Text>
        <Input
          label="Full Name"
          value={formData.name}
          onChangeText={(text: string) => setFormData({ ...formData, name: text })}
          placeholder="Enter your full name"
        />
        <Input
          label="Phone"
          value={formData.phone}
          onChangeText={(text: string) => setFormData({ ...formData, phone: text })}
          keyboardType="phone-pad"
          placeholder="Enter your phone number"
        />
        <Input
          label="Date of Birth"
          value={formData.dateOfBirth}
          onChangeText={(text: string) => setFormData({ ...formData, dateOfBirth: text })}
          placeholder="YYYY-MM-DD"
        />
        <Input
          label="Gender"
          value={formData.gender}
          onChangeText={(text: string) => setFormData({ ...formData, gender: text })}
          placeholder="Enter your gender"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Address</Text>
        <Input
          label="Country"
          value={formData.country}
          onChangeText={(text: string) => setFormData({ ...formData, country: text })}
          placeholder="Enter your country"
        />
        <Input
          label="City"
          value={formData.city}
          onChangeText={(text: string) => setFormData({ ...formData, city: text })}
          placeholder="Enter your city"
        />
        <Input
          label="Address"
          value={formData.address}
          onChangeText={(text: string) => setFormData({ ...formData, address: text })}
          placeholder="Enter your address"
          multiline
          numberOfLines={3}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Emergency Contact</Text>
        <Input
          label="Contact Name"
          value={formData.emergencyContact}
          onChangeText={(text: string) => setFormData({ ...formData, emergencyContact: text })}
          placeholder="Enter emergency contact name"
        />
        <Input
          label="Contact Phone"
          value={formData.emergencyPhone}
          onChangeText={(text: string) => setFormData({ ...formData, emergencyPhone: text })}
          keyboardType="phone-pad"
          placeholder="Enter emergency contact phone"
        />
      </View>

      <View style={styles.actions}>
        <Button
          title={updateMutation.isPending ? 'Saving...' : 'Save Changes'}
          onPress={handleSubmit}
          disabled={updateMutation.isPending}
          loading={updateMutation.isPending}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  avatarSection: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    marginTop: 12,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 12,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#333',
  },
  actions: {
    padding: 20,
  },
});
