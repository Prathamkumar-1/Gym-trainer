import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, Modal, TextInput, TouchableOpacity, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { addWeightEntry, addMeasurement, addGoal, updateGoal, addAchievement } from '../redux/slices/progressSlice';

const ProgressScreen = () => {
  const dispatch = useDispatch();
  const { weightHistory, measurements, goals, achievements } = useSelector(state => state.progress);
  const { profile } = useSelector(state => state.user);
  const [activeTab, setActiveTab] = useState('weight');
  const [weightModalVisible, setWeightModalVisible] = useState(false);
  const [measurementModalVisible, setMeasurementModalVisible] = useState(false);
  const [goalModalVisible, setGoalModalVisible] = useState(false);
  const [weight, setWeight] = useState(profile.weight.toString());
  const [notes, setNotes] = useState('');
  const [measurementType, setMeasurementType] = useState('Chest');
  const [measurementValue, setMeasurementValue] = useState('');
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalDeadline, setGoalDeadline] = useState('');
  const [editingGoal, setEditingGoal] = useState(null);
  const measurementTypes = ['Chest', 'Waist', 'Hips', 'Arms', 'Thighs', 'Shoulders'];
  const tabs = [
    { id: 'weight', icon: 'scale', label: 'Weight' },
    { id: 'measurements', icon: 'resize', label: 'Measurements' },
    { id: 'goals', icon: 'flag', label: 'Goals' },
    { id: 'achievements', icon: 'star', label: 'Awards' },
  ];

  const today = new Date().toISOString().split('T')[0];

  const handleAddWeight = () => {
    if (!weight.trim()) return Alert.alert('Error', 'Please enter your weight');
    const entry = { id: Date.now(), weight: parseFloat(weight), date: today, notes };
    dispatch(addWeightEntry(entry));
    setWeightModalVisible(false);
    setNotes('');
  };

  const handleAddMeasurement = () => {
    if (!measurementValue.trim()) return Alert.alert('Error', 'Please enter measurement value');
    const measurement = { id: Date.now(), type: measurementType, value: parseFloat(measurementValue), date: today };
    dispatch(addMeasurement(measurement));
    setMeasurementModalVisible(false);
    setMeasurementValue('');
  };

  const handleAddGoal = () => {
    if (!goalTitle.trim() || !goalTarget.trim()) return Alert.alert('Error', 'Please fill in all required fields');
    const goal = {
      id: editingGoal ? editingGoal.id : Date.now(),
      title: goalTitle,
      target: goalTarget,
      deadline: goalDeadline || null,
      completed: false,
      createdAt: editingGoal ? editingGoal.createdAt : today,
    };
    editingGoal ? dispatch(updateGoal(goal)) : dispatch(addGoal(goal));
    setGoalModalVisible(false);
    setGoalTitle('');
    setGoalTarget('');
    setGoalDeadline('');
    setEditingGoal(null);
  };

  const handleCompleteGoal = (goal) => {
    Alert.alert('Complete Goal', `Have you achieved: ${goal.title}?`, [
      { text: 'Cancel' },
      {
        text: 'Complete',
        onPress: () => {
          dispatch(updateGoal({ ...goal, completed: true, completedDate: today }));
          dispatch(addAchievement({
            id: Date.now(),
            title: 'Goal Achieved!',
            description: `Completed: ${goal.title}`,
            date: today,
          }));
          Alert.alert('Congratulations! 🎉', `You achieved: ${goal.title}`);
        },
      },
    ]);
  };

  const handleEditGoal = (goal) => {
    setEditingGoal(goal);
    setGoalTitle(goal.title);
    setGoalTarget(goal.target);
    setGoalDeadline(goal.deadline || '');
    setGoalModalVisible(true);
  };

  // Fix: flex-based progress bar for Android compatibility
  const ProgressBar = ({ progress, color }) => (
    <View style={styles.progressBarTrack}>
      <View style={[styles.progressBarFill, { flex: Math.max(progress, 0), backgroundColor: color }]} />
      <View style={{ flex: Math.max(1 - progress, 0) }} />
    </View>
  );

  const renderWeightTab = () => (
    <View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Weight Tracking</Text>
        {weightHistory.length > 0 ? (
          <>
            <View style={styles.weightDisplay}>
              <Text style={styles.currentWeight}>{weightHistory[weightHistory.length - 1].weight} kg</Text>
              <Text style={styles.weightLabel}>Latest Entry</Text>
            </View>
            {weightHistory.length >= 2 && (() => {
              const diff = (weightHistory[weightHistory.length - 1].weight - weightHistory[weightHistory.length - 2].weight).toFixed(1);
              const up = parseFloat(diff) > 0;
              return <Text style={[styles.weightDiff, { color: up ? '#F44336' : '#4CAF50' }]}>{up ? '▲' : '▼'} {Math.abs(diff)} kg since last entry</Text>;
            })()}
          </>
        ) : (
          <View style={styles.empty}>
            <Ionicons name="scale" size={50} color="#ccc" />
            <Text style={styles.emptyText}>No weight entries yet</Text>
          </View>
        )}
        <TouchableOpacity style={styles.button} onPress={() => setWeightModalVisible(true)}>
          <Ionicons name="add-circle" size={18} color="white" style={{ marginRight: 5 }} />
          <Text style={styles.buttonText}>Log Weight</Text>
        </TouchableOpacity>
      </View>
      {weightHistory.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Weight History</Text>
          {/* Fix: correct reverse+slice order for recent-first */}
          {weightHistory.slice().reverse().slice(0, 10).map(entry => (
            <View key={entry.id} style={styles.historyItem}>
              <Text style={styles.historyDate}>{entry.date}</Text>
              <Text style={styles.historyValue}>{entry.weight} kg</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );

  const renderMeasurementsTab = () => (
    <View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Body Measurements</Text>
        <TouchableOpacity style={styles.button} onPress={() => setMeasurementModalVisible(true)}>
          <Ionicons name="add-circle" size={18} color="white" style={{ marginRight: 5 }} />
          <Text style={styles.buttonText}>Add Measurement</Text>
        </TouchableOpacity>
      </View>
      {measurements.length === 0 ? (
        <View style={[styles.card, styles.empty]}>
          <Ionicons name="resize" size={50} color="#ccc" />
          <Text style={styles.emptyText}>No measurements yet</Text>
        </View>
      ) : (
        measurementTypes.map(type => {
          const typeMeasurements = measurements.filter(m => m.type === type);
          if (typeMeasurements.length === 0) return null;
          return (
            <View key={type} style={styles.card}>
              <Text style={styles.measurementType}>{type}</Text>
              {typeMeasurements.slice().reverse().slice(0, 5).map(m => (
                <View key={m.id} style={styles.measurementItem}>
                  <Text style={styles.measurementDate}>{m.date}</Text>
                  <Text style={styles.measurementValue}>{m.value} cm</Text>
                </View>
              ))}
            </View>
          );
        })
      )}
    </View>
  );

  const renderGoalsTab = () => {
    const activeGoals = goals.filter(g => !g.completed);
    const completedGoals = goals.filter(g => g.completed);
    return (
      <View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Fitness Goals</Text>
          <TouchableOpacity style={styles.button} onPress={() => { setEditingGoal(null); setGoalTitle(''); setGoalTarget(''); setGoalDeadline(''); setGoalModalVisible(true); }}>
            <Ionicons name="add-circle" size={18} color="white" style={{ marginRight: 5 }} />
            <Text style={styles.buttonText}>Add New Goal</Text>
          </TouchableOpacity>
        </View>
        {activeGoals.length === 0 ? (
          <View style={[styles.card, styles.empty]}>
            <Ionicons name="flag" size={50} color="#ccc" />
            <Text style={styles.emptyText}>No active goals</Text>
          </View>
        ) : (
          activeGoals.map(goal => (
            <View key={goal.id} style={styles.card}>
              <Text style={styles.goalTitle}>{goal.title}</Text>
              <Text style={styles.goalTarget}>Target: {goal.target}</Text>
              {goal.deadline && <Text style={styles.goalDeadline}>Deadline: {goal.deadline}</Text>}
              <View style={styles.goalActions}>
                <TouchableOpacity style={[styles.actionButton, styles.completeButton]} onPress={() => handleCompleteGoal(goal)}>
                  <Text style={styles.buttonText}>✓ Complete</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionButton, styles.editGoalButton]} onPress={() => handleEditGoal(goal)}>
                  <Text style={styles.editButtonText}>Edit</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
        {completedGoals.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Completed Goals</Text>
            {completedGoals.map(goal => (
              <View key={goal.id} style={styles.completedGoalItem}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                <Text style={styles.completedGoalTitle}>{goal.title}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  const renderAchievementsTab = () => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Achievements</Text>
      {achievements.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="trophy" size={50} color="#ccc" />
          <Text style={styles.emptyText}>No achievements yet</Text>
          <Text style={styles.emptySubtext}>Keep working out to earn achievements!</Text>
        </View>
      ) : (
        achievements.slice().reverse().map(achievement => (
          <View key={achievement.id} style={styles.achievementItem}>
            <View style={styles.achievementIcon}>
              <Ionicons name="trophy" size={28} color="#FFD700" />
            </View>
            <View style={styles.achievementContent}>
              <Text style={styles.achievementTitle}>{achievement.title}</Text>
              <Text style={styles.achievementDescription}>{achievement.description}</Text>
              <Text style={styles.achievementDate}>{achievement.date}</Text>
            </View>
          </View>
        ))
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Progress & Goals</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabContainer}>
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, activeTab === tab.id && styles.activeTab]}
            onPress={() => setActiveTab(tab.id)}
          >
            <Ionicons name={tab.icon} size={20} color={activeTab === tab.id ? 'white' : '#2196F3'} />
            <Text style={[styles.tabText, activeTab === tab.id && styles.activeTabText]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <ScrollView>
        {activeTab === 'weight' && renderWeightTab()}
        {activeTab === 'measurements' && renderMeasurementsTab()}
        {activeTab === 'goals' && renderGoalsTab()}
        {activeTab === 'achievements' && renderAchievementsTab()}
      </ScrollView>

      <Modal visible={weightModalVisible} animationType="slide">
        <SafeAreaView style={styles.modal}>
          <Text style={styles.modalTitle}>Log Weight</Text>
          <TextInput placeholder="Weight (kg)" value={weight} onChangeText={setWeight} style={styles.input} keyboardType="numeric" />
          <TextInput placeholder="Notes (optional)" value={notes} onChangeText={setNotes} style={styles.input} />
          <TouchableOpacity style={styles.modalButton} onPress={handleAddWeight}>
            <Text style={styles.buttonText}>Save Weight</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setWeightModalVisible(false)}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </Modal>

      <Modal visible={measurementModalVisible} animationType="slide">
        <SafeAreaView style={styles.modal}>
          <Text style={styles.modalTitle}>Add Measurement</Text>
          <Text style={styles.label}>Measurement Type:</Text>
          <ScrollView horizontal style={styles.chipList} showsHorizontalScrollIndicator={false}>
            {measurementTypes.map(type => (
              <TouchableOpacity
                key={type}
                style={[styles.chip, measurementType === type && styles.activeChip]}
                onPress={() => setMeasurementType(type)}
              >
                <Text style={[styles.chipText, measurementType === type && styles.activeChipText]}>{type}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TextInput placeholder="Value (cm)" value={measurementValue} onChangeText={setMeasurementValue} style={styles.input} keyboardType="numeric" />
          <TouchableOpacity style={styles.modalButton} onPress={handleAddMeasurement}>
            <Text style={styles.buttonText}>Save Measurement</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setMeasurementModalVisible(false)}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </Modal>

      <Modal visible={goalModalVisible} animationType="slide">
        <SafeAreaView style={styles.modal}>
          <Text style={styles.modalTitle}>{editingGoal ? 'Edit' : 'Add'} Goal</Text>
          <TextInput placeholder="Goal Title *" value={goalTitle} onChangeText={setGoalTitle} style={styles.input} />
          <TextInput placeholder="Target *" value={goalTarget} onChangeText={setGoalTarget} style={styles.input} />
          <TextInput placeholder="Deadline (YYYY-MM-DD, optional)" value={goalDeadline} onChangeText={setGoalDeadline} style={styles.input} />
          <TouchableOpacity style={styles.modalButton} onPress={handleAddGoal}>
            <Text style={styles.buttonText}>{editingGoal ? 'Update' : 'Add'} Goal</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setGoalModalVisible(false)}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { padding: 20, backgroundColor: 'white' },
  headerTitle: { fontSize: 28, fontWeight: 'bold' },
  tabContainer: { flexDirection: 'row', backgroundColor: 'white', paddingHorizontal: 10, paddingVertical: 8, marginBottom: 5 },
  tab: { flexDirection: 'row', alignItems: 'center', padding: 10, borderRadius: 10, marginRight: 6 },
  activeTab: { backgroundColor: '#2196F3' },
  tabText: { fontSize: 12, marginLeft: 5, fontWeight: '500', color: '#2196F3' },
  activeTabText: { color: 'white' },
  card: { margin: 15, marginBottom: 0, padding: 15, backgroundColor: 'white', borderRadius: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2, marginBottom: 15 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  weightDisplay: { alignItems: 'center', paddingVertical: 15 },
  currentWeight: { fontSize: 42, fontWeight: 'bold', color: '#2196F3' },
  weightLabel: { fontSize: 14, color: '#666', marginTop: 4 },
  weightDiff: { textAlign: 'center', fontSize: 14, marginTop: 4, marginBottom: 8 },
  progressBarTrack: { flexDirection: 'row', height: 8, backgroundColor: '#e0e0e0', borderRadius: 4, overflow: 'hidden', marginTop: 8 },
  progressBarFill: { height: '100%' },
  empty: { alignItems: 'center', padding: 30 },
  emptyText: { fontSize: 16, fontWeight: 'bold', marginTop: 15, color: '#999' },
  emptySubtext: { fontSize: 14, color: '#bbb', textAlign: 'center', marginTop: 5 },
  button: { flexDirection: 'row', backgroundColor: '#2196F3', padding: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  buttonText: { color: 'white', fontWeight: 'bold' },
  editButtonText: { color: '#2196F3', fontWeight: 'bold' },
  noData: { fontSize: 14, color: '#999', textAlign: 'center', padding: 20 },
  historyItem: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  historyDate: { fontSize: 14, color: '#666' },
  historyValue: { fontSize: 16, fontWeight: 'bold' },
  measurementType: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  measurementItem: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#eee' },
  measurementDate: { fontSize: 12, color: '#666' },
  measurementValue: { fontSize: 16, fontWeight: 'bold' },
  goalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 5 },
  goalTarget: { fontSize: 14, color: '#666', marginBottom: 5 },
  goalDeadline: { fontSize: 12, color: '#999', marginBottom: 10 },
  goalActions: { flexDirection: 'row', marginTop: 10, gap: 8 },
  actionButton: { flex: 1, padding: 10, borderRadius: 8, alignItems: 'center' },
  completeButton: { backgroundColor: '#4CAF50' },
  editGoalButton: { backgroundColor: '#e0e0e0' },
  completedGoalItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  completedGoalTitle: { fontSize: 16, fontWeight: 'bold', color: '#4CAF50', marginLeft: 10 },
  achievementItem: { flexDirection: 'row', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#eee', alignItems: 'center' },
  achievementIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#FFF8E1', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  achievementContent: { flex: 1 },
  achievementTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 3 },
  achievementDescription: { fontSize: 14, color: '#666', marginBottom: 3 },
  achievementDate: { fontSize: 12, color: '#999' },
  modal: { flex: 1, backgroundColor: 'white', padding: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 15 },
  label: { fontSize: 16, marginBottom: 10 },
  chipList: { marginBottom: 15 },
  chip: { padding: 10, paddingHorizontal: 16, borderRadius: 20, backgroundColor: '#f0f0f0', marginRight: 8 },
  activeChip: { backgroundColor: '#2196F3' },
  chipText: { fontSize: 14 },
  activeChipText: { color: 'white' },
  modalButton: { backgroundColor: '#2196F3', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  cancelText: { color: '#666', textAlign: 'center', marginTop: 10 },
});

export default ProgressScreen;
