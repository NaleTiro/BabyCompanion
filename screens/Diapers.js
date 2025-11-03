import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, Modal } from 'react-native';
import { supabase } from '../auth/superbase';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function Diapers({ navigation }) {
  const [changes, setChanges] = useState([]);
  const [selectedBaby, setSelectedBaby] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [diaperType, setDiaperType] = useState('wet');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    loadSelectedBaby();
  }, []);

  useEffect(() => {
    if (selectedBaby) {
      loadChanges();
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

  const loadChanges = async () => {
    try {
      const { data, error } = await supabase
        .from('diaper_changes')
        .select('*')
        .eq('baby_id', selectedBaby.id)
        .order('change_date', { ascending: false });

      if (error) throw error;
      setChanges(data || []);
    } catch (error) {
      console.log('Error loading changes:', error);
    }
  };

  const addChange = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from('diaper_changes')
        .insert({
          user_id: user.id,
          baby_id: selectedBaby.id,
          diaper_type: diaperType,
          notes: notes,
          change_date: new Date().toISOString()
        });

      if (error) throw error;

      Alert.alert('Success', 'Diaper change recorded!');
      setModalVisible(false);
      setDiaperType('wet');
      setNotes('');
      loadChanges();
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getDiaperIcon = (type) => {
    switch(type) {
      case 'wet': return '💧';
      case 'dirty': return '💩';
      case 'both': return '💧💩';
      case 'dry': return '✨';
      default: return '🩱';
    }
  };

  const getWeeklyData = () => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toISOString().split('T')[0];
    });

    const dailyCounts = last7Days.map(day => {
      return changes.filter(c => c.change_date.startsWith(day)).length;
    });

    return {
      labels: last7Days.map(d => new Date(d).toLocaleDateString('en-US', { weekday: 'short' })),
      datasets: [{
        data: dailyCounts.length > 0 ? dailyCounts : [0, 0, 0, 0, 0, 0, 0]
      }]
    };
  };

  const getTypeBreakdown = () => {
    const today = new Date().toDateString();
    const todayChanges = changes.filter(c => new Date(c.change_date).toDateString() === today);
    return {
      wet: todayChanges.filter(c => c.diaper_type === 'wet').length,
      dirty: todayChanges.filter(c => c.diaper_type === 'dirty').length,
      both: todayChanges.filter(c => c.diaper_type === 'both').length,
      dry: todayChanges.filter(c => c.diaper_type === 'dry').length
    };
  };

  const breakdown = getTypeBreakdown();

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#42A5F5', '#64B5F6']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Diaper Changes</Text>
        {selectedBaby && <Text style={styles.subtitle}>{selectedBaby.name}</Text>}
      </LinearGradient>

      <ScrollView style={styles.content}>
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>Today's Summary</Text>
          <Text style={styles.statsCount}>{changes.filter(c => new Date(c.change_date).toDateString() === new Date().toDateString()).length} changes</Text>
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownText}>💧 {breakdown.wet}</Text>
            <Text style={styles.breakdownText}>💩 {breakdown.dirty}</Text>
            <Text style={styles.breakdownText}>💧💩 {breakdown.both}</Text>
            <Text style={styles.breakdownText}>✨ {breakdown.dry}</Text>
          </View>
        </View>

        <View style={styles.weeklyCard}>
          <Text style={styles.weeklyTitle}>Weekly Overview</Text>
          <View style={styles.weeklyBars}>
            {getWeeklyData().labels.map((day, index) => {
              const count = getWeeklyData().datasets[0].data[index];
              const maxCount = Math.max(...getWeeklyData().datasets[0].data);
              const heightPercent = maxCount > 0 ? (count / maxCount) * 100 : 0;
              
              return (
                <View key={index} style={styles.barContainer}>
                  <View style={styles.barWrapper}>
                    <View style={[styles.bar, { height: `${heightPercent}%` }]}>
                      <LinearGradient
                        colors={['#42A5F5', '#64B5F6']}
                        style={styles.barGradient}
                      />
                    </View>
                  </View>
                  <Text style={styles.barValue}>{count}</Text>
                  <Text style={styles.barLabel}>{day}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <Text style={styles.sectionTitle}>Recent Changes</Text>

        {changes.map((change) => (
          <View key={change.id} style={styles.changeCard}>
            <View style={styles.changeHeader}>
              <Text style={styles.diaperEmoji}>{getDiaperIcon(change.diaper_type)}</Text>
              <View style={styles.changeInfo}>
                <Text style={styles.changeType}>{change.diaper_type.toUpperCase()}</Text>
                <Text style={styles.changeDate}>{formatDate(change.change_date)}</Text>
              </View>
            </View>
            {change.notes && <Text style={styles.notesText}>{change.notes}</Text>}
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <LinearGradient colors={['#4FACFE', '#00F2FE']} style={styles.fabGradient}>
          <Ionicons name="add" size={30} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Record Diaper Change</Text>

            <Text style={styles.label}>Diaper Type:</Text>
            <View style={styles.typeGrid}>
              {[
                { type: 'wet', emoji: '💧', label: 'Wet' },
                { type: 'dirty', emoji: '💩', label: 'Dirty' },
                { type: 'both', emoji: '💧💩', label: 'Both' },
                { type: 'dry', emoji: '✨', label: 'Dry' }
              ].map((item) => (
                <TouchableOpacity
                  key={item.type}
                  style={[styles.typeButton, diaperType === item.type && styles.typeButtonActive]}
                  onPress={() => setDiaperType(item.type)}
                >
                  <Text style={styles.typeEmoji}>{item.emoji}</Text>
                  <Text style={[styles.typeLabel, diaperType === item.type && styles.typeLabelActive]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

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
              <TouchableOpacity style={styles.saveButton} onPress={addChange}>
                <LinearGradient colors={['#4FACFE', '#00F2FE']} style={styles.saveButtonGradient}>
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
  statsCard: { backgroundColor: '#fff', borderRadius: 15, padding: 20, marginBottom: 20, alignItems: 'center', elevation: 2 },
  statsTitle: { fontSize: 16, color: '#7F8C8D', marginBottom: 5 },
  statsCount: { fontSize: 32, fontWeight: 'bold', color: '#42A5F5', marginBottom: 10 },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginTop: 10 },
  breakdownText: { fontSize: 16, color: '#2C3E50', fontWeight: '600' },
  weeklyCard: { backgroundColor: '#fff', borderRadius: 15, padding: 15, marginBottom: 20, elevation: 2 },
  weeklyTitle: { fontSize: 18, fontWeight: 'bold', color: '#2C3E50', marginBottom: 15 },
  weeklyBars: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', height: 150 },
  barContainer: { alignItems: 'center', flex: 1 },
  barWrapper: { height: 100, justifyContent: 'flex-end', width: '80%' },
  bar: { width: '100%', borderRadius: 8, overflow: 'hidden', minHeight: 4 },
  barGradient: { width: '100%', height: '100%' },
  barValue: { fontSize: 10, fontWeight: 'bold', color: '#42A5F5', marginTop: 5 },
  barLabel: { fontSize: 10, color: '#7F8C8D', marginTop: 2 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#2C3E50', marginBottom: 15 },
  changeCard: { backgroundColor: '#fff', borderRadius: 15, padding: 15, marginBottom: 15, elevation: 2 },
  changeHeader: { flexDirection: 'row', alignItems: 'center' },
  diaperEmoji: { fontSize: 32, marginRight: 15 },
  changeInfo: { flex: 1 },
  changeType: { fontSize: 18, fontWeight: '600', color: '#2C3E50', textTransform: 'capitalize' },
  changeDate: { fontSize: 14, color: '#7F8C8D', marginTop: 3 },
  notesText: { fontSize: 14, color: '#95A5A6', fontStyle: 'italic', marginTop: 10, paddingLeft: 47 },
  fab: { position: 'absolute', bottom: 20, right: 20, borderRadius: 30, elevation: 5 },
  fabGradient: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center' },
  modalContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 20, padding: 20 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#2C3E50', marginBottom: 20 },
  label: { fontSize: 16, fontWeight: '600', color: '#2C3E50', marginBottom: 10 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 15 },
  typeButton: { width: '48%', padding: 15, borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 10, marginRight: '2%', marginBottom: 10, alignItems: 'center' },
  typeButtonActive: { backgroundColor: '#42A5F5', borderColor: '#42A5F5' },
  typeEmoji: { fontSize: 28, marginBottom: 5 },
  typeLabel: { fontSize: 14, color: '#7F8C8D' },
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
