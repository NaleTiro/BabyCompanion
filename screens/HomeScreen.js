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
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
       
        <View style={styles.header}>
          <TouchableOpacity>
            <Ionicons name="menu" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.welcomeText}>Welcome, Aphilile Bilitane</Text>
          <TouchableOpacity>
            <View style={styles.emojiIcon}>
              <Text style={styles.emoji}>😊</Text>
            </View>
          </TouchableOpacity>
        </View>

        
        <LinearGradient
          colors={['#FFE4B5', '#FFE4B5']}
          style={styles.trackingCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.levaLogo}>
            <View style={styles.babyLogo}>
              <View style={styles.babyHead}>
                <View style={styles.babyHair} />
                <View style={styles.babyEyeLeft} />
                <View style={styles.babyEyeRight} />
                <View style={styles.babyMouth} />
              </View>
              <View style={styles.babyBody} />
            </View>
          </View>
          <Text style={styles.trackingTitle}>Jayden's Daily Care 👶💕</Text>
          
          <View style={styles.trackingIcons}>
            <TouchableOpacity style={styles.iconContainer}>
              <View style={[styles.iconCircle, { backgroundColor: '#FFB5B5' }]}>
                <Ionicons name="person" size={24} color="#FFF" />
              </View>
              <Text style={styles.iconLabel}>Nursing</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.iconContainer}>
              <View style={[styles.iconCircle, { backgroundColor: '#FFD700' }]}>
                <Ionicons name="water" size={24} color="#FFF" />
              </View>
              <Text style={styles.iconLabel}>Pumping</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.iconContainer}>
              <View style={[styles.iconCircle, { backgroundColor: '#87CEEB' }]}>
                <Ionicons name="clipboard" size={24} color="#FFF" />
              </View>
              <Text style={styles.iconLabel}>Bottle</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.iconContainer}>
              <View style={[styles.iconCircle, { backgroundColor: '#DDA0DD' }]}>
                <Ionicons name="shield" size={24} color="#FFF" />
              </View>
              <Text style={styles.iconLabel}>Diaper</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

       
        <View style={styles.articlesSection}>
          <Text style={styles.sectionTitle}>Articles</Text>
          
          <View style={styles.articlesGrid}>
            <TouchableOpacity style={styles.articleCard}>
              <Image
                source={{ uri: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=300&h=200&fit=crop' }}
                style={styles.articleImage}
              />
              <Text style={styles.articleTitle}>Ana Vega, Parenting and Life Coach</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.articleCard}>
              <Image
                source={{ uri: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&h=200&fit=crop' }}
                style={styles.articleImage}
              />
              <Text style={styles.articleTitle}>10 Tips to Survive the Holidays with a Newborn</Text>
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity style={styles.seeAllButton}>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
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
  welcomeText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  emojiIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 20,
  },
  trackingCard: {
    margin: 20,
    padding: 25,
    borderRadius: 20,
    alignItems: 'center',
  },
  levaLogo: {
    backgroundColor: '#4A4A8A',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  levaText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  trackingTitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 25,
  },
  trackingIcons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  iconContainer: {
    alignItems: 'center',
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconLabel: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  articlesSection: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  sectionTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 20,
  },
  articlesGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  articleCard: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 15,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  articleImage: {
    width: '100%',
    height: 120,
  },
  articleTitle: {
    padding: 15,
    fontSize: 14,
    fontWeight: '600',
    color: '#2C3E50',
    lineHeight: 20,
  },
  seeAllButton: {
    backgroundColor: 'white',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  seeAllText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4A4A8A',
  },
  // Baby Logo Styles
  babyLogo: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  babyHead: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFE5D4',
    position: 'relative',
    marginBottom: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  babyHair: {
    position: 'absolute',
    top: -3,
    left: 10,
    width: 20,
    height: 10,
    borderRadius: 10,
    backgroundColor: '#D4A574',
  },
  babyEyeLeft: {
    position: 'absolute',
    top: 12,
    left: 10,
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#2C2C2C',
  },
  babyEyeRight: {
    position: 'absolute',
    top: 12,
    right: 10,
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#2C2C2C',
  },
  babyMouth: {
    position: 'absolute',
    bottom: 10,
    width: 8,
    height: 4,
    borderRadius: 4,
    backgroundColor: '#FF69B4',
  },
  babyBody: {
    width: 25,
    height: 15,
    borderRadius: 12,
    backgroundColor: '#FFE5D4',
  },
});