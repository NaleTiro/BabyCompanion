import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, Modal } from 'react-native';
import { supabase } from '../auth/superbase';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function Nursing({ navigation }) {
  const [sessions, setSessions] = useState([]);
  const [selectedBaby, setSelectedBaby] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [duration, setDuration] = useState('');
  const [breastSide, setBreastSide] = useState('left');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    loadSelectedBaby();
  }, []);

  useEffect(() => {
    if (selectedBaby) {
      loadSessions();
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

  const loadSessions = async () => {
    try {
      const { data, error } = await supabase
        .from('nursing_sessions')
        .select('*')
        .eq('baby_id', selectedBaby.id)
        .order('session_date', { ascending: false });

      if (error) throw error;
      setSessions(data || []);
    } catch (error) {
      console.log('Error loading sessions:', error);
    }
  };

  const addSession = async () => {
    if (!duration) {
      Alert.alert('Error', 'Please enter duration');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from('nursing_sessions')
        .insert({
          user_id: user.id,
          baby_id: selectedBaby.id,
          duration_minutes: parseInt(duration),
          breast_side: breastSide,
          notes: notes,
          session_date: new Date().toISOString()
        });

      if (error) throw error;

      Alert.alert('Success', 'Nursing session added!');
      setModalVisible(false);
      setDuration('');
      setBreastSide('left');
      setNotes('');
      loadSessions();
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getTodayTotal = () => {
    const today = new Date().toDateString();
    return sessions
      .filter(s => new Date(s.session_date).toDateString() === today)
      .reduce((sum, s) => sum + s.duration_minutes, 0);
  };

  const getWeeklyData = () => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toISOString().split('T')[0];
    });

    const dailyTotals = last7Days.map(day => {
      const daySessions = sessions.filter(s => s.session_date.startsWith(day));
      return daySessions.reduce((sum, s) => sum + s.duration_minutes, 0);
    });

    return {
      labels: last7Days.map(d => new Date(d).toLocaleDateString('en-US', { weekday: 'short' })),
      datasets: [{
        data: dailyTotals.length > 0 ? dailyTotals : [0, 0, 0, 0, 0, 0, 0]
      }]
    };
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#9C27B0', '#BA68C8']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Nursing Sessions</Text>
        {selectedBaby && <Text style={styles.subtitle}>{selectedBaby.name}</Text>}
      </LinearGradient>

      <ScrollView style={styles.content}>
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>Today's Total</Text>
          <Text style={styles.statsCount}>{getTodayTotal()} minutes</Text>
        </View>

        <View style={styles.weeklyCard}>
          <Text style={styles.weeklyTitle}>Weekly Nursing Time (minutes)</Text>
          <View style={styles.weeklyBars}>
            {getWeeklyData().labels.map((day, index) => {
              const minutes = getWeeklyData().datasets[0].data[index];
              const maxMinutes = Math.max(...getWeeklyData().datasets[0].data);
              const heightPercent = maxMinutes > 0 ? (minutes / maxMinutes) * 100 : 0;
              
              return (
                <View key={index} style={styles.barContainer}>
                  <View style={styles.barWrapper}>
                    <View style={[styles.bar, { height: `${heightPercent}%` }]}>
                      <LinearGradient
                        colors={['#9C27B0', '#BA68C8']}
                        style={styles.barGradient}
                      />
                    </View>
                  </View>
                  <Text style={styles.barValue}>{minutes}</Text>
                  <Text style={styles.barLabel}>{day}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <Text style={styles.sectionTitle}>Recent Sessions</Text>

        {sessions.map((session) => (
          <View key={session.id} style={styles.sessionCard}>
            <View style={styles.sessionHeader}>
              <Ionicons name="heart" size={24} color="#A18CD1" />
              <Text style={styles.sessionDate}>{formatDate(session.session_date)}</Text>
            </View>
            <View style={styles.sessionDetails}>
              <View style={styles.detailRow}>
                <Ionicons name="time" size={18} color="#7F8C8D" />
                <Text style={styles.detailText}>{session.duration_minutes} minutes</Text>
              </View>
              <View style={styles.detailRow}>
                <Ionicons name="radio-button-on" size={18} color="#7F8C8D" />
                <Text style={styles.detailText}>{session.breast_side} side</Text>
              </View>
              {session.notes && <Text style={styles.notesText}>{session.notes}</Text>}
            </View>
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <LinearGradient colors={['#A18CD1', '#FBC2EB']} style={styles.fabGradient}>
          <Ionicons name="add" size={30} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Nursing Session</Text>

            <TextInput
              style={styles.input}
              placeholder="Duration (minutes) *"
              keyboardType="numeric"
              value={duration}
              onChangeText={setDuration}
            />

            <Text style={styles.label}>Breast Side:</Text>
            <View style={styles.buttonGroup}>
              {['left', 'right', 'both'].map((side) => (
                <TouchableOpacity
                  key={side}
                  style={[styles.sideButton, breastSide === side && styles.sideButtonActive]}
                  onPress={() => setBreastSide(side)}
                >
                  <Text style={[styles.sideButtonText, breastSide === side && styles.sideButtonTextActive]}>
                    {side.charAt(0).toUpperCase() + side.slice(1)}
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
              <TouchableOpacity style={styles.saveButton} onPress={addSession}>
                <LinearGradient colors={['#A18CD1', '#FBC2EB']} style={styles.saveButtonGradient}>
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
  statsCount: { fontSize: 32, fontWeight: 'bold', color: '#9C27B0' },
  weeklyCard: { backgroundColor: '#fff', borderRadius: 15, padding: 15, marginBottom: 20, elevation: 2 },
  weeklyTitle: { fontSize: 18, fontWeight: 'bold', color: '#2C3E50', marginBottom: 15 },
  weeklyBars: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', height: 150 },
  barContainer: { alignItems: 'center', flex: 1 },
  barWrapper: { height: 100, justifyContent: 'flex-end', width: '80%' },
  bar: { width: '100%', borderRadius: 8, overflow: 'hidden', minHeight: 4 },
  barGradient: { width: '100%', height: '100%' },
  barValue: { fontSize: 10, fontWeight: 'bold', color: '#9C27B0', marginTop: 5 },
  barLabel: { fontSize: 10, color: '#7F8C8D', marginTop: 2 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#2C3E50', marginBottom: 15 },
  sessionCard: { backgroundColor: '#fff', borderRadius: 15, padding: 15, marginBottom: 15, elevation: 2 },
  sessionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  sessionDate: { fontSize: 16, fontWeight: '600', color: '#2C3E50', marginLeft: 10 },
  sessionDetails: { marginTop: 5 },
  detailRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 5 },
  detailText: { fontSize: 14, color: '#7F8C8D', marginLeft: 8, textTransform: 'capitalize' },
  notesText: { fontSize: 14, color: '#95A5A6', fontStyle: 'italic', marginTop: 5 },
  fab: { position: 'absolute', bottom: 20, right: 20, borderRadius: 30, elevation: 5 },
  fabGradient: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center' },
  modalContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 20, padding: 20 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#2C3E50', marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 10, padding: 12, marginBottom: 15, fontSize: 16 },
  textArea: { height: 80, textAlignVertical: 'top' },
  label: { fontSize: 16, fontWeight: '600', color: '#2C3E50', marginBottom: 10 },
  buttonGroup: { flexDirection: 'row', marginBottom: 15 },
  sideButton: { flex: 1, padding: 12, borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 10, marginHorizontal: 5, alignItems: 'center' },
  sideButtonActive: { backgroundColor: '#9C27B0', borderColor: '#9C27B0' },
  sideButtonText: { fontSize: 14, color: '#7F8C8D' },
  sideButtonTextActive: { color: '#fff', fontWeight: '600' },
  modalButtons: { flexDirection: 'row', marginTop: 10 },
  cancelButton: { flex: 1, padding: 15, borderRadius: 10, marginRight: 10, backgroundColor: '#E0E0E0', alignItems: 'center' },
  cancelButtonText: { fontSize: 16, color: '#7F8C8D', fontWeight: '600' },
  saveButton: { flex: 1, borderRadius: 10, overflow: 'hidden' },
  saveButtonGradient: { padding: 15, alignItems: 'center' },
  saveButtonText: { fontSize: 16, color: '#fff', fontWeight: '600' },
});
