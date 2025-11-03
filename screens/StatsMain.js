import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { supabase } from '../auth/superbase';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function StatsMain({ navigation }) {
  const [selectedBaby, setSelectedBaby] = useState(null);

  useEffect(() => {
    loadSelectedBaby();
  }, []);

  const loadSelectedBaby = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('babies')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_selected', true)
        .single();

      if (data) setSelectedBaby(data);
    } catch (error) {
      console.log('Error loading baby:', error);
    }
  };

  const statsCategories = [
    {
      id: 'pumping',
      title: 'Pumping',
      screen: 'Pumping',
      icon: 'water',
      gradient: ['#FF69B4', '#FF8DC7']
    },
    {
      id: 'diapers',
      title: 'Diapers',
      screen: 'Diapers',
      icon: 'shirt',
      gradient: ['#42A5F5', '#64B5F6']
    },
    {
      id: 'nursing',
      title: 'Nursing',
      screen: 'Nursing',
      icon: 'heart',
      gradient: ['#9C27B0', '#BA68C8']
    },
    {
      id: 'growth',
      title: 'Growth',
      screen: 'Growth',
      icon: 'trending-up',
      gradient: ['#FF9800', '#FFB74D']
    },
    {
      id: 'feeding',
      title: 'Feeding',
      screen: 'BottleFeeding',
      icon: 'nutrition',
      gradient: ['#FFC107', '#FFD54F']
    },
    {
      id: 'health',
      title: 'Health',
      screen: 'Health',
      icon: 'medkit',
      gradient: ['#E91E63', '#F06292']
    }
  ];

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#5C6BC0', '#7986CB']} style={styles.header}>
        <Text style={styles.title}>Stats And Charts</Text>
        {selectedBaby && (
          <Text style={styles.subtitle}>Tracking for {selectedBaby.name}</Text>
        )}
      </LinearGradient>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.grid}>
          {statsCategories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={styles.card}
              onPress={() => navigation.navigate(category.screen)}
            >
              <LinearGradient
                colors={category.gradient}
                style={styles.cardGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Ionicons name={category.icon} size={48} color="#fff" style={styles.cardIcon} />
                <Text style={styles.cardTitle}>{category.title}</Text>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F7',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  babyName: {
    fontSize: 16,
    color: '#fff',
    marginTop: 5,
    opacity: 0.95,
  },
  scrollView: {
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 10,
    justifyContent: 'space-between',
  },
  card: {
    width: '48%',
    height: 200,
    marginBottom: 15,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  cardGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
  },
  cardIcon: {
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
});
