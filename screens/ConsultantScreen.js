import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ConsultantScreen() {
  const consultants = [
    {
      id: 1,
      name: 'Rebecca Whitestone',
      type: 'Lactation Consultant',
      price: '$100 / Hour',
      image: 'https://images.unsplash.com/photo-1594824720347-1b85a0a4ab2b?w=300&h=300&fit=crop&crop=face',
    },
    {
      id: 2,
      name: 'Lauren Gordon',
      type: 'Career and Life Consultant',
      price: '$250 / Hour',
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300&h=300&fit=crop&crop=face',
    },
    {
      id: 3,
      name: 'Amy Vespa',
      type: 'Nutritionist Consultant',
      price: '$175 / Hour',
      image: 'https://images.unsplash.com/photo-1607990281513-2c110a25bd8c?w=300&h=300&fit=crop&crop=face',
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        
        <View style={styles.header}>
          <TouchableOpacity>
            <Ionicons name="menu" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Find Your Consultant</Text>
          <View style={{ width: 24 }} />
        </View>

     
        <View style={styles.consultantsContainer}>
          {consultants.map((consultant) => (
            <View key={consultant.id} style={styles.consultantCard}>
              <Image
                source={{ uri: consultant.image }}
                style={styles.consultantImage}
              />
              <View style={styles.consultantInfo}>
                <Text style={styles.consultantName}>{consultant.name}</Text>
                <Text style={styles.consultantType}>{consultant.type}</Text>
                
                <View style={styles.buttonContainer}>
                  <TouchableOpacity style={styles.learnMoreButton}>
                    <Text style={styles.learnMoreText}>Learn More</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity style={styles.scheduleButton}>
                    <Text style={styles.scheduleText}>Schedule Video Call</Text>
                  </TouchableOpacity>
                </View>
                
                <Text style={styles.consultantPrice}>{consultant.price}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  consultantsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  consultantCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  consultantImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignSelf: 'center',
    marginBottom: 15,
  },
  consultantInfo: {
    alignItems: 'center',
  },
  consultantName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 5,
  },
  consultantType: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  buttonContainer: {
    width: '100%',
    marginBottom: 15,
  },
  learnMoreButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#4A4A8A',
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 30,
    marginBottom: 10,
    alignItems: 'center',
  },
  learnMoreText: {
    color: '#4A4A8A',
    fontSize: 16,
    fontWeight: '600',
  },
  scheduleButton: {
    backgroundColor: '#4A4A8A',
    borderRadius: 25,
    paddingVertical: 15,
    paddingHorizontal: 30,
    alignItems: 'center',
  },
  scheduleText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  consultantPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
});