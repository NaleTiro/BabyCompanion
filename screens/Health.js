import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, Modal } from 'react-native';
import { supabase } from '../auth/superbase';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function Health({ navigation }) {
  const [records, setRecords] = useState([]);
  const [selectedBaby, setSelectedBaby] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [recordType, setRecordType] = useState('temperature');
  const [temperature, setTemperature] = useState('');
  const [medicationName, setMedicationName] = useState('');
  const [medicationDosage, setMedicationDosage] = useState('');
  const [symptom, setSymptom] = useState('');
  const [vaccinationName, setVaccinationName] = useState('');
  const [doctorNotes, setDoctorNotes] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    loadSelectedBaby();
  }, []);

  useEffect(() => {
    if (selectedBaby) {
      loadRecords();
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

  const loadRecords = async () => {
    try {
      const { data, error } = await supabase
        .from('health_records')
        .select('*')
        .eq('baby_id', selectedBaby.id)
        .order('record_date', { ascending: false });

      if (error) throw error;
      setRecords(data || []);
    } catch (error) {
      console.log('Error loading records:', error);
    }
  };

  const addRecord = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from('health_records')
        .insert({
          user_id: user.id,
          baby_id: selectedBaby.id,
          record_type: recordType,
          temperature_celsius: temperature ? parseFloat(temperature) : null,
          medication_name: medicationName || null,
          medication_dosage: medicationDosage || null,
          symptom_description: symptom || null,
          vaccination_name: vaccinationName || null,
          doctor_notes: doctorNotes || null,
          notes: notes,
          record_date: new Date().toISOString()
        });

      if (error) throw error;

      Alert.alert('Success', 'Health record added!');
      resetForm();
      loadRecords();
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const resetForm = () => {
    setModalVisible(false);
    setRecordType('temperature');
    setTemperature('');
    setMedicationName('');
    setMedicationDosage('');
    setSymptom('');
    setVaccinationName('');
    setDoctorNotes('');
    setNotes('');
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getRecordIcon = (type) => {
    switch(type) {
      case 'temperature': return 'thermometer';
      case 'medication': return 'medical';
      case 'symptom': return 'alert-circle';
      case 'vaccination': return 'shield-checkmark';
      case 'doctor_visit': return 'fitness';
      default: return 'medkit';
    }
  };

  const getRecordColor = (type) => {
    switch(type) {
      case 'temperature': return '#FF6B6B';
      case 'medication': return '#4ECDC4';
      case 'symptom': return '#FFD93D';
      case 'vaccination': return '#6BCF7F';
      case 'doctor_visit': return '#A29BFE';
      default: return '#F093FB';
    }
  };

  const recordTypes = [
    { value: 'temperature', label: 'Temperature', icon: 'thermometer' },
    { value: 'medication', label: 'Medication', icon: 'medical' },
    { value: 'symptom', label: 'Symptom', icon: 'alert-circle' },
    { value: 'vaccination', label: 'Vaccination', icon: 'shield-checkmark' },
    { value: 'doctor_visit', label: 'Doctor Visit', icon: 'fitness' }
  ];

  const getTemperatureData = () => {
    const tempRecords = records.filter(r => r.record_type === 'temperature' && r.temperature_celsius);
    if (tempRecords.length === 0) {
      return {
        labels: ['No Data'],
        datasets: [{ data: [37] }]
      };
    }

    const last7 = tempRecords.slice(0, 7).reverse();
    return {
      labels: last7.map(r => new Date(r.record_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
      datasets: [{
        data: last7.map(r => parseFloat(r.temperature_celsius))
      }]
    };
  };

  const getHealthStats = () => {
    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30);
    
    const recentRecords = records.filter(r => new Date(r.record_date) >= last30Days);
    
    return {
      medications: recentRecords.filter(r => r.record_type === 'medication').length,
      vaccinations: recentRecords.filter(r => r.record_type === 'vaccination').length,
      visits: recentRecords.filter(r => r.record_type === 'doctor_visit').length
    };
  };

  const stats = getHealthStats();

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#E91E63', '#F06292']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Health Records</Text>
        {selectedBaby && <Text style={styles.subtitle}>{selectedBaby.name}</Text>}
      </LinearGradient>

      <ScrollView style={styles.content}>
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Ionicons name="medical" size={24} color="#4ECDC4" />
            <Text style={styles.statValue}>{stats.medications}</Text>
            <Text style={styles.statLabel}>Medications (30d)</Text>
          </View>
          <View style={styles.statBox}>
            <Ionicons name="shield-checkmark" size={24} color="#6BCF7F" />
            <Text style={styles.statValue}>{stats.vaccinations}</Text>
            <Text style={styles.statLabel}>Vaccinations (30d)</Text>
          </View>
          <View style={styles.statBox}>
            <Ionicons name="fitness" size={24} color="#A29BFE" />
            <Text style={styles.statValue}>{stats.visits}</Text>
            <Text style={styles.statLabel}>Doctor Visits (30d)</Text>
          </View>
        </View>

        {records.filter(r => r.record_type === 'temperature').length > 0 && (
          <View style={styles.tempCard}>
            <Text style={styles.tempTitle}>Temperature Trend (°C)</Text>
            <View style={styles.tempBars}>
              {getTemperatureData().labels.map((label, index) => {
                const temp = getTemperatureData().datasets[0].data[index];
                const minTemp = 35;
                const maxTemp = 40;
                const heightPercent = ((temp - minTemp) / (maxTemp - minTemp)) * 100;
                const isNormal = temp >= 36.5 && temp <= 37.5;
                
                return (
                  <View key={index} style={styles.tempBarContainer}>
                    <View style={styles.tempBarWrapper}>
                      <View style={[styles.tempBar, { height: `${heightPercent}%` }]}>
                        <LinearGradient
                          colors={isNormal ? ['#66BB6A', '#81C784'] : ['#E91E63', '#F06292']}
                          style={styles.tempBarGradient}
                        />
                      </View>
                    </View>
                    <Text style={[styles.tempValue, !isNormal && styles.tempAbnormal]}>{temp.toFixed(1)}</Text>
                    <Text style={styles.tempLabel}>{label}</Text>
                  </View>
                );
              })}
            </View>
            <View style={styles.normalRange}>
              <Text style={styles.normalText}>Normal range: 36.5°C - 37.5°C</Text>
            </View>
          </View>
        )}

        <Text style={styles.sectionTitle}>Health Records</Text>
        {records.map((record) => (
          <View key={record.id} style={styles.recordCard}>
            <View style={styles.recordHeader}>
              <View style={[styles.iconCircle, { backgroundColor: getRecordColor(record.record_type) + '20' }]}>
                <Ionicons name={getRecordIcon(record.record_type)} size={24} color={getRecordColor(record.record_type)} />
              </View>
              <View style={styles.recordInfo}>
                <Text style={styles.recordType}>{record.record_type.replace('_', ' ').toUpperCase()}</Text>
                <Text style={styles.recordDate}>{formatDate(record.record_date)}</Text>
              </View>
            </View>
            <View style={styles.recordDetails}>
              {record.temperature_celsius && (
                <Text style={styles.detailText}>🌡️ Temperature: {record.temperature_celsius}°C</Text>
              )}
              {record.medication_name && (
                <>
                  <Text style={styles.detailText}>💊 {record.medication_name}</Text>
                  {record.medication_dosage && <Text style={styles.detailText}>   Dosage: {record.medication_dosage}</Text>}
                </>
              )}
              {record.symptom_description && (
                <Text style={styles.detailText}>⚠️ {record.symptom_description}</Text>
              )}
              {record.vaccination_name && (
                <Text style={styles.detailText}>💉 {record.vaccination_name}</Text>
              )}
              {record.doctor_notes && (
                <Text style={styles.detailText}>👨‍⚕️ Doctor: {record.doctor_notes}</Text>
              )}
              {record.notes && <Text style={styles.notesText}>{record.notes}</Text>}
            </View>
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <LinearGradient colors={['#F093FB', '#F5576C']} style={styles.fabGradient}>
          <Ionicons name="add" size={30} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <ScrollView>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Add Health Record</Text>

              <Text style={styles.label}>Record Type:</Text>
              <View style={styles.typeGrid}>
                {recordTypes.map((type) => (
                  <TouchableOpacity
                    key={type.value}
                    style={[styles.typeButton, recordType === type.value && styles.typeButtonActive]}
                    onPress={() => setRecordType(type.value)}
                  >
                    <Ionicons name={type.icon} size={24} color={recordType === type.value ? '#fff' : '#7F8C8D'} />
                    <Text style={[styles.typeLabel, recordType === type.value && styles.typeLabelActive]}>
                      {type.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {recordType === 'temperature' && (
                <TextInput
                  style={styles.input}
                  placeholder="Temperature (°C)"
                  keyboardType="decimal-pad"
                  value={temperature}
                  onChangeText={setTemperature}
                />
              )}

              {recordType === 'medication' && (
                <>
                  <TextInput
                    style={styles.input}
                    placeholder="Medication Name"
                    value={medicationName}
                    onChangeText={setMedicationName}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Dosage"
                    value={medicationDosage}
                    onChangeText={setMedicationDosage}
                  />
                </>
              )}

              {recordType === 'symptom' && (
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Describe the symptom"
                  multiline
                  value={symptom}
                  onChangeText={setSymptom}
                />
              )}

              {recordType === 'vaccination' && (
                <TextInput
                  style={styles.input}
                  placeholder="Vaccination Name"
                  value={vaccinationName}
                  onChangeText={setVaccinationName}
                />
              )}

              {recordType === 'doctor_visit' && (
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Doctor's Notes"
                  multiline
                  value={doctorNotes}
                  onChangeText={setDoctorNotes}
                />
              )}

              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Additional Notes (optional)"
                multiline
                value={notes}
                onChangeText={setNotes}
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity style={styles.cancelButton} onPress={resetForm}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveButton} onPress={addRecord}>
                  <LinearGradient colors={['#F093FB', '#F5576C']} style={styles.saveButtonGradient}>
                    <Text style={styles.saveButtonText}>Save</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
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
  statsRow: { flexDirection: 'row', marginBottom: 20 },
  statBox: { flex: 1, backgroundColor: '#fff', borderRadius: 15, padding: 12, marginHorizontal: 3, alignItems: 'center', elevation: 2 },
  statValue: { fontSize: 20, fontWeight: 'bold', color: '#2C3E50', marginVertical: 5 },
  statLabel: { fontSize: 11, color: '#7F8C8D', textAlign: 'center' },
  tempCard: { backgroundColor: '#fff', borderRadius: 15, padding: 15, marginBottom: 20, elevation: 2 },
  tempTitle: { fontSize: 18, fontWeight: 'bold', color: '#2C3E50', marginBottom: 15 },
  tempBars: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', height: 150 },
  tempBarContainer: { alignItems: 'center', flex: 1 },
  tempBarWrapper: { height: 100, justifyContent: 'flex-end', width: '80%' },
  tempBar: { width: '100%', borderRadius: 8, overflow: 'hidden', minHeight: 8 },
  tempBarGradient: { width: '100%', height: '100%' },
  tempValue: { fontSize: 10, fontWeight: 'bold', color: '#66BB6A', marginTop: 5 },
  tempAbnormal: { color: '#E91E63' },
  tempLabel: { fontSize: 9, color: '#7F8C8D', marginTop: 2 },
  normalRange: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#E0E0E0' },
  normalText: { fontSize: 12, color: '#7F8C8D', textAlign: 'center', fontStyle: 'italic' },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#2C3E50', marginBottom: 15 },
  recordCard: { backgroundColor: '#fff', borderRadius: 15, padding: 15, marginBottom: 15, elevation: 2 },
  recordHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  iconCircle: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  recordInfo: { flex: 1 },
  recordType: { fontSize: 16, fontWeight: '600', color: '#2C3E50', textTransform: 'capitalize' },
  recordDate: { fontSize: 14, color: '#7F8C8D', marginTop: 2 },
  recordDetails: { marginTop: 5 },
  detailText: { fontSize: 14, color: '#7F8C8D', marginBottom: 5 },
  notesText: { fontSize: 14, color: '#95A5A6', fontStyle: 'italic', marginTop: 5, paddingLeft: 10 },
  fab: { position: 'absolute', bottom: 20, right: 20, borderRadius: 30, elevation: 5 },
  fabGradient: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center' },
  modalContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', padding: 20, paddingTop: 60 },
  modalContent: { backgroundColor: '#fff', borderRadius: 20, padding: 20 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#2C3E50', marginBottom: 20 },
  label: { fontSize: 16, fontWeight: '600', color: '#2C3E50', marginBottom: 10 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 15 },
  typeButton: { width: '31%', padding: 10, borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 10, marginRight: '2%', marginBottom: 10, alignItems: 'center' },
  typeButtonActive: { backgroundColor: '#E91E63', borderColor: '#E91E63' },
  typeLabel: { fontSize: 11, color: '#7F8C8D', marginTop: 5, textAlign: 'center' },
  typeLabelActive: { color: '#fff', fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 10, padding: 12, marginBottom: 15, fontSize: 16 },
  textArea: { height: 80, textAlignVertical: 'top' },
  modalButtons: { flexDirection: 'row', marginTop: 10 },
  cancelButton: { flex: 1, padding: 15, borderRadius: 10, marginRight: 10, backgroundColor: '#E0E0E0', alignItems: 'center' },
  cancelButtonText: { fontSize: 16, color: '#7F8C8D', fontWeight: '600' },
  saveButton: { flex: 1, borderRadius: 10, overflow: 'hidden' },
  saveButtonGradient: { padding: 15, alignItems: 'center' },
  saveButtonText: { fontSize: 16, color: '#fff', fontWeight: '600' },
});
