import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, Modal } from 'react-native';
import { supabase } from '../auth/superbase';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function BottleFeeding({ navigation }) {
  const [feedings, setFeedings] = useState([]);
  const [selectedBaby, setSelectedBaby] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [amount, setAmount] = useState('');
  const [formulaType, setFormulaType] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    loadSelectedBaby();
  }, []);

  useEffect(() => {
    if (selectedBaby) {
      loadFeedings();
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

  const loadFeedings = async () => {
    try {
      const { data, error } = await supabase
        .from('bottle_feeding')
        .select('*')
        .eq('baby_id', selectedBaby.id)
        .order('feeding_date', { ascending: false });

      if (error) throw error;
      setFeedings(data || []);
    } catch (error) {
      console.log('Error loading feedings:', error);
    }
  };

  const addFeeding = async () => {
    if (!amount) {
      Alert.alert('Error', 'Please enter amount');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from('bottle_feeding')
        .insert({
          user_id: user.id,
          baby_id: selectedBaby.id,
          amount_ml: parseInt(amount),
          formula_type: formulaType,
          notes: notes,
          feeding_date: new Date().toISOString()
        });

      if (error) throw error;

      Alert.alert('Success', 'Bottle feeding recorded!');
      setModalVisible(false);
      setAmount('');
      setFormulaType('');
      setNotes('');
      loadFeedings();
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
    return feedings
      .filter(f => new Date(f.feeding_date).toDateString() === today)
      .reduce((sum, f) => sum + f.amount_ml, 0);
  };

  const getWeeklyData = () => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toISOString().split('T')[0];
    });

    const dailyAmounts = last7Days.map(day => {
      const dayFeedings = feedings.filter(f => f.feeding_date.startsWith(day));
      return dayFeedings.reduce((sum, f) => sum + f.amount_ml, 0);
    });

    return {
      labels: last7Days.map(d => new Date(d).toLocaleDateString('en-US', { weekday: 'short' })),
      datasets: [{
        data: dailyAmounts.length > 0 ? dailyAmounts : [0, 0, 0, 0, 0, 0, 0]
      }]
    };
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#FFC107', '#FFD54F']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Bottle Feeding</Text>
        {selectedBaby && <Text style={styles.subtitle}>{selectedBaby.name}</Text>}
      </LinearGradient>

      <ScrollView style={styles.content}>
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>Today's Total</Text>
          <Text style={styles.statsCount}>{getTodayTotal()} ml</Text>
        </View>

        <View style={styles.weeklyCard}>
          <Text style={styles.weeklyTitle}>Weekly Feeding (ml)</Text>
          <View style={styles.weeklyBars}>
            {getWeeklyData().labels.map((day, index) => {
              const amount = getWeeklyData().datasets[0].data[index];
              const maxAmount = Math.max(...getWeeklyData().datasets[0].data);
              const heightPercent = maxAmount > 0 ? (amount / maxAmount) * 100 : 0;
              
              return (
                <View key={index} style={styles.barContainer}>
                  <View style={styles.barWrapper}>
                    <View style={[styles.bar, { height: `${heightPercent}%` }]}>
                      <LinearGradient
                        colors={['#FFC107', '#FFD54F']}
                        style={styles.barGradient}
                      />
                    </View>
                  </View>
                  <Text style={styles.barValue}>{amount}</Text>
                  <Text style={styles.barLabel}>{day}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <Text style={styles.sectionTitle}>Recent Feedings</Text>

        {feedings.map((feeding) => (
          <View key={feeding.id} style={styles.feedingCard}>
            <View style={styles.feedingHeader}>
              <Ionicons name="nutrition" size={24} color="#FFA000" />
              <Text style={styles.feedingDate}>{formatDate(feeding.feeding_date)}</Text>
            </View>
            <View style={styles.feedingDetails}>
              <Text style={styles.amountText}>🍼 {feeding.amount_ml} ml</Text>
              {feeding.formula_type && <Text style={styles.detailText}>Formula: {feeding.formula_type}</Text>}
              {feeding.notes && <Text style={styles.notesText}>{feeding.notes}</Text>}
            </View>
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <LinearGradient colors={['#FFA000', '#FFD54F']} style={styles.fabGradient}>
          <Ionicons name="add" size={30} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Record Bottle Feeding</Text>

            <TextInput
              style={styles.input}
              placeholder="Amount (ml) *"
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
            />

            <TextInput
              style={styles.input}
              placeholder="Formula Type (optional)"
              value={formulaType}
              onChangeText={setFormulaType}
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
              <TouchableOpacity style={styles.saveButton} onPress={addFeeding}>
                <LinearGradient colors={['#FFA000', '#FFD54F']} style={styles.saveButtonGradient}>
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
  statsCount: { fontSize: 32, fontWeight: 'bold', color: '#FFC107' },
  weeklyCard: { backgroundColor: '#fff', borderRadius: 15, padding: 15, marginBottom: 20, elevation: 2 },
  weeklyTitle: { fontSize: 18, fontWeight: 'bold', color: '#2C3E50', marginBottom: 15 },
  weeklyBars: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', height: 150 },
  barContainer: { alignItems: 'center', flex: 1 },
  barWrapper: { height: 100, justifyContent: 'flex-end', width: '80%' },
  bar: { width: '100%', borderRadius: 8, overflow: 'hidden', minHeight: 4 },
  barGradient: { width: '100%', height: '100%' },
  barValue: { fontSize: 10, fontWeight: 'bold', color: '#FFC107', marginTop: 5 },
  barLabel: { fontSize: 10, color: '#7F8C8D', marginTop: 2 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#2C3E50', marginBottom: 15 },
  feedingCard: { backgroundColor: '#fff', borderRadius: 15, padding: 15, marginBottom: 15, elevation: 2 },
  feedingHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  feedingDate: { fontSize: 16, fontWeight: '600', color: '#2C3E50', marginLeft: 10 },
  feedingDetails: { marginTop: 5 },
  amountText: { fontSize: 18, fontWeight: 'bold', color: '#2C3E50', marginBottom: 5 },
  detailText: { fontSize: 14, color: '#7F8C8D', marginBottom: 3 },
  notesText: { fontSize: 14, color: '#95A5A6', fontStyle: 'italic', marginTop: 5 },
  fab: { position: 'absolute', bottom: 20, right: 20, borderRadius: 30, elevation: 5 },
  fabGradient: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center' },
  modalContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 20, padding: 20 },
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
