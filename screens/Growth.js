import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, Modal } from 'react-native';
import { supabase } from '../auth/superbase';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function Growth({ navigation }) {
  const [measurements, setMeasurements] = useState([]);
  const [selectedBaby, setSelectedBaby] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [headCirc, setHeadCirc] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    loadSelectedBaby();
  }, []);

  useEffect(() => {
    if (selectedBaby) {
      loadMeasurements();
    }
  }, [selectedBaby]);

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

  const loadMeasurements = async () => {
    try {
      const { data, error } = await supabase
        .from('growth_tracking')
        .select('*')
        .eq('baby_id', selectedBaby.id)
        .order('measurement_date', { ascending: false });

      if (error) throw error;
      setMeasurements(data || []);
    } catch (error) {
      console.log('Error loading measurements:', error);
    }
  };

  const addMeasurement = async () => {
    if (!weight && !height && !headCirc) {
      Alert.alert('Error', 'Please enter at least one measurement');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from('growth_tracking')
        .insert({
          user_id: user.id,
          baby_id: selectedBaby.id,
          weight_kg: weight ? parseFloat(weight) : null,
          height_cm: height ? parseFloat(height) : null,
          head_circumference_cm: headCirc ? parseFloat(headCirc) : null,
          notes: notes,
          measurement_date: new Date().toISOString()
        });

      if (error) throw error;

      Alert.alert('Success', 'Growth measurement added!');
      setModalVisible(false);
      setWeight('');
      setHeight('');
      setHeadCirc('');
      setNotes('');
      loadMeasurements();
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const getLatestMeasurement = () => {
    return measurements.length > 0 ? measurements[0] : null;
  };

  const getGrowthChartData = () => {
    if (measurements.length === 0) {
      return {
        labels: ['No Data'],
        datasets: [{ data: [0] }]
      };
    }

    const last6 = measurements.slice(0, 6).reverse();
    const labels = last6.map(m => new Date(m.measurement_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    
    return {
      labels,
      datasets: [
        {
          data: last6.map(m => m.weight_kg || 0),
          color: (opacity = 1) => `rgba(255, 179, 71, ${opacity})`,
          strokeWidth: 3
        }
      ],
      legend: ['Weight (kg)']
    };
  };

  const getHeightChartData = () => {
    if (measurements.length === 0) {
      return {
        labels: ['No Data'],
        datasets: [{ data: [0] }]
      };
    }

    const last6 = measurements.slice(0, 6).reverse();
    const labels = last6.map(m => new Date(m.measurement_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    
    return {
      labels,
      datasets: [
        {
          data: last6.map(m => m.height_cm || 0),
          color: (opacity = 1) => `rgba(255, 217, 155, ${opacity})`,
          strokeWidth: 3
        }
      ],
      legend: ['Height (cm)']
    };
  };

  const latest = getLatestMeasurement();

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#FF9800', '#FFB74D']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Growth Tracking</Text>
        {selectedBaby && <Text style={styles.subtitle}>{selectedBaby.name}</Text>}
      </LinearGradient>

      <ScrollView style={styles.content}>
        {latest && (
          <View style={styles.latestCard}>
            <Text style={styles.latestTitle}>Latest Measurements</Text>
            <View style={styles.measurementRow}>
              {latest.weight_kg && (
                <View style={styles.measurementBox}>
                  <Ionicons name="scale" size={24} color="#FFB347" />
                  <Text style={styles.measurementValue}>{latest.weight_kg} kg</Text>
                  <Text style={styles.measurementLabel}>Weight</Text>
                </View>
              )}
              {latest.height_cm && (
                <View style={styles.measurementBox}>
                  <Ionicons name="resize" size={24} color="#FFB347" />
                  <Text style={styles.measurementValue}>{latest.height_cm} cm</Text>
                  <Text style={styles.measurementLabel}>Height</Text>
                </View>
              )}
              {latest.head_circumference_cm && (
                <View style={styles.measurementBox}>
                  <Ionicons name="ellipse-outline" size={24} color="#FFB347" />
                  <Text style={styles.measurementValue}>{latest.head_circumference_cm} cm</Text>
                  <Text style={styles.measurementLabel}>Head</Text>
                </View>
              )}
            </View>
            <Text style={styles.latestDate}>{formatDate(latest.measurement_date)}</Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>Measurement History</Text>

        {measurements.map((measurement) => (
          <View key={measurement.id} style={styles.measurementCard}>
            <View style={styles.cardHeader}>
              <Ionicons name="trending-up" size={24} color="#FFB347" />
              <Text style={styles.cardDate}>{formatDate(measurement.measurement_date)}</Text>
            </View>
            <View style={styles.cardDetails}>
              {measurement.weight_kg && (
                <Text style={styles.detailText}>⚖️ Weight: {measurement.weight_kg} kg</Text>
              )}
              {measurement.height_cm && (
                <Text style={styles.detailText}>📏 Height: {measurement.height_cm} cm</Text>
              )}
              {measurement.head_circumference_cm && (
                <Text style={styles.detailText}>⭕ Head: {measurement.head_circumference_cm} cm</Text>
              )}
              {measurement.notes && <Text style={styles.notesText}>{measurement.notes}</Text>}
            </View>
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <LinearGradient colors={['#FFD89B', '#FFB347']} style={styles.fabGradient}>
          <Ionicons name="add" size={30} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Growth Measurement</Text>

            <TextInput
              style={styles.input}
              placeholder="Weight (kg)"
              keyboardType="decimal-pad"
              value={weight}
              onChangeText={setWeight}
            />

            <TextInput
              style={styles.input}
              placeholder="Height (cm)"
              keyboardType="decimal-pad"
              value={height}
              onChangeText={setHeight}
            />

            <TextInput
              style={styles.input}
              placeholder="Head Circumference (cm)"
              keyboardType="decimal-pad"
              value={headCirc}
              onChangeText={setHeadCirc}
            />

            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Notes (optional)"
              multiline
              value={notes}
              onChangeText={setNotes}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={addMeasurement}>
                <LinearGradient colors={['#FFD89B', '#FFB347']} style={styles.saveButtonGradient}>
                  <Text style={styles.saveButtonText}>Save</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF5F5' },
  header: { paddingTop: 60, paddingBottom: 20, paddingHorizontal: 20 },
  backButton: { marginBottom: 10 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
  subtitle: { fontSize: 16, color: '#fff', marginTop: 5, opacity: 0.9 },
  content: { flex: 1, padding: 20 },
  latestCard: { backgroundColor: '#fff', borderRadius: 15, padding: 20, marginBottom: 20, elevation: 3 },
  latestTitle: { fontSize: 18, fontWeight: 'bold', color: '#2C3E50', marginBottom: 15, textAlign: 'center' },
  measurementRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 10 },
  measurementBox: { alignItems: 'center' },
  measurementValue: { fontSize: 20, fontWeight: 'bold', color: '#FFB347', marginTop: 5 },
  measurementLabel: { fontSize: 12, color: '#7F8C8D', marginTop: 3 },
  latestDate: { fontSize: 14, color: '#95A5A6', textAlign: 'center', marginTop: 10 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#2C3E50', marginBottom: 15 },
  measurementCard: { backgroundColor: '#fff', borderRadius: 15, padding: 15, marginBottom: 15, elevation: 2 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  cardDate: { fontSize: 16, fontWeight: '600', color: '#2C3E50', marginLeft: 10 },
  cardDetails: { marginTop: 5 },
  detailText: { fontSize: 14, color: '#7F8C8D', marginBottom: 5 },
  notesText: { fontSize: 14, color: '#95A5A6', fontStyle: 'italic', marginTop: 5 },
  fab: { position: 'absolute', bottom: 20, right: 20, borderRadius: 30, elevation: 5 },
  fabGradient: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center' },
  modalContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 20, padding: 20, maxHeight: '80%' },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#2C3E50', marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 10, padding: 12, marginBottom: 15, fontSize: 16 },
  textArea: { height: 80, textAlignVertical: 'top' },
  modalButtons: { flexDirection: 'row', marginTop: 10 },
  cancelButton: { flex: 1, padding: 15, borderRadius: 10, marginRight: 10, backgroundColor: '#E0E0E0', alignItems: 'center' },
  cancelButtonText: { fontSize: 16, color: '#7F8C8D', fontWeight: '600' },
  saveButton: { flex: 1, borderRadius: 10, overflow: 'hidden' },
  saveButtonGradient: { padding: 15, alignItems: 'center' },
  saveButtonText: { fontSize: 16, color: '#fff', fontWeight: '600' },
});
