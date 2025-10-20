import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');

export default function StatsScreen({ navigation }) {
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [selectedBaby, setSelectedBaby] = useState('Jayden');

  const periods = ['Day', 'Week', 'Month', 'Year'];
  const babies = ['Jayden', 'Emma'];

  const statsData = [
    { icon: 'restaurant-outline', label: 'Feedings', value: '8', unit: 'today', color: '#FFB5B5' },
    { icon: 'moon-outline', label: 'Sleep', value: '12.5', unit: 'hours', color: '#8B7FC7' },
    { icon: 'water-outline', label: 'Diapers', value: '6', unit: 'changes', color: '#87CEEB' },
    { icon: 'happy-outline', label: 'Mood', value: 'Happy', unit: 'avg', color: '#FFD700' },
  ];

  const chartData = [
    { day: 'Mon', feedings: 8, sleep: 12, diapers: 6 },
    { day: 'Tue', feedings: 7, sleep: 11.5, diapers: 5 },
    { day: 'Wed', feedings: 9, sleep: 13, diapers: 7 },
    { day: 'Thu', feedings: 8, sleep: 12.5, diapers: 6 },
    { day: 'Fri', feedings: 7, sleep: 11, diapers: 5 },
    { day: 'Sat', feedings: 8, sleep: 12, diapers: 6 },
    { day: 'Sun', feedings: 9, sleep: 13.5, diapers: 7 },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#f8f9fa', '#e9ecef']}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Stats and Charts</Text>
          <TouchableOpacity style={styles.headerButton}>
            <Ionicons name="share-outline" size={24} color="#333" />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
          {/* Baby Selector */}
          <View style={styles.selectorContainer}>
            <Text style={styles.selectorLabel}>Baby Profile</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {babies.map((baby) => (
                <TouchableOpacity
                  key={baby}
                  style={[
                    styles.babySelector,
                    selectedBaby === baby && styles.babySelectorActive
                  ]}
                  onPress={() => setSelectedBaby(baby)}
                >
                  <BlurView intensity={20} style={styles.babySelectorBlur}>
                    <Text style={[
                      styles.babySelectorText,
                      selectedBaby === baby && styles.babySelectorTextActive
                    ]}>
                      {baby}
                    </Text>
                  </BlurView>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Period Selector */}
          <View style={styles.periodContainer}>
            {periods.map((period) => (
              <TouchableOpacity
                key={period}
                style={[
                  styles.periodButton,
                  selectedPeriod === period.toLowerCase() && styles.periodButtonActive
                ]}
                onPress={() => setSelectedPeriod(period.toLowerCase())}
              >
                <Text style={[
                  styles.periodButtonText,
                  selectedPeriod === period.toLowerCase() && styles.periodButtonTextActive
                ]}>
                  {period}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Stats Cards */}
          <View style={styles.statsGrid}>
            {statsData.map((stat, index) => (
              <BlurView key={index} intensity={20} style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: stat.color }]}>
                  <Ionicons name={stat.icon} size={24} color="#FFF" />
                </View>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statUnit}>{stat.unit}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </BlurView>
            ))}
          </View>

          {/* Charts Section */}
          <BlurView intensity={15} style={styles.chartContainer}>
            <Text style={styles.chartTitle}>Weekly Overview</Text>
            
            {/* Simple Bar Chart */}
            <View style={styles.chartArea}>
              <View style={styles.chart}>
                {chartData.map((data, index) => (
                  <View key={index} style={styles.chartBar}>
                    <View style={[styles.bar, styles.feedingBar, { height: data.feedings * 8 }]} />
                    <View style={[styles.bar, styles.sleepBar, { height: data.sleep * 6 }]} />
                    <View style={[styles.bar, styles.diaperBar, { height: data.diapers * 10 }]} />
                    <Text style={styles.chartLabel}>{data.day}</Text>
                  </View>
                ))}
              </View>
              
              {/* Legend */}
              <View style={styles.legend}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: '#FFB5B5' }]} />
                  <Text style={styles.legendText}>Feedings</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: '#8B7FC7' }]} />
                  <Text style={styles.legendText}>Sleep (hrs)</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: '#87CEEB' }]} />
                  <Text style={styles.legendText}>Diapers</Text>
                </View>
              </View>
            </View>
          </BlurView>

          {/* Growth Tracking */}
          <BlurView intensity={15} style={styles.growthContainer}>
            <Text style={styles.chartTitle}>Growth Tracking</Text>
            <View style={styles.growthStats}>
              <View style={styles.growthItem}>
                <Text style={styles.growthLabel}>Weight</Text>
                <Text style={styles.growthValue}>7.2 kg</Text>
                <Text style={styles.growthChange}>+0.3 kg this week</Text>
              </View>
              <View style={styles.growthItem}>
                <Text style={styles.growthLabel}>Height</Text>
                <Text style={styles.growthValue}>68 cm</Text>
                <Text style={styles.growthChange}>+1 cm this week</Text>
              </View>
              <View style={styles.growthItem}>
                <Text style={styles.growthLabel}>Head</Text>
                <Text style={styles.growthValue}>42 cm</Text>
                <Text style={styles.growthChange}>+0.5 cm this week</Text>
              </View>
            </View>
          </BlurView>

          <View style={{ height: 20 }} />
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  gradient: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  selectorContainer: {
    marginBottom: 20,
  },
  selectorLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  babySelector: {
    marginRight: 10,
    borderRadius: 20,
    overflow: 'hidden',
  },
  babySelectorActive: {
    transform: [{ scale: 1.05 }],
  },
  babySelectorBlur: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  babySelectorText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  babySelectorTextActive: {
    color: '#4A4A8A',
    fontWeight: 'bold',
  },
  periodContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 25,
    padding: 4,
    marginBottom: 20,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 20,
  },
  periodButtonActive: {
    backgroundColor: '#4A4A8A',
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  periodButtonTextActive: {
    color: '#FFF',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    width: (width - 50) / 2,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    marginBottom: 10,
    overflow: 'hidden',
  },
  statIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  statUnit: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A4A8A',
  },
  chartContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    overflow: 'hidden',
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  chartArea: {
    alignItems: 'center',
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    width: '100%',
    height: 150,
    marginBottom: 20,
  },
  chartBar: {
    alignItems: 'center',
    width: 30,
  },
  bar: {
    width: 6,
    borderRadius: 3,
    marginHorizontal: 1,
  },
  feedingBar: {
    backgroundColor: '#FFB5B5',
  },
  sleepBar: {
    backgroundColor: '#8B7FC7',
  },
  diaperBar: {
    backgroundColor: '#87CEEB',
  },
  chartLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
  growthContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    overflow: 'hidden',
  },
  growthStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  growthItem: {
    alignItems: 'center',
  },
  growthLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  growthValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  growthChange: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '500',
  },
});