import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, Modal, TextInput, TouchableOpacity, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { addWorkout, updateWorkout, deleteWorkout, setCurrentWorkout, completeWorkout } from '../redux/slices/workoutsSlice';

const WorkoutsScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { workouts, currentWorkout, history } = useSelector(state => state.workouts);
  const { exercises } = useSelector(state => state.exercises);
  const [modalVisible, setModalVisible] = useState(false);
  const [workoutName, setWorkoutName] = useState('');
  const [selectedExercises, setSelectedExercises] = useState([]);
  const [editingWorkout, setEditingWorkout] = useState(null);

  const handleCreateWorkout = () => {
    if (!workoutName.trim()) return Alert.alert('Error', 'Please enter a workout name');
    if (selectedExercises.length === 0) return Alert.alert('Error', 'Please select at least one exercise');

    // Fix: filter out any undefined in case an exercise was deleted
    const resolvedExercises = selectedExercises
      .map(id => exercises.find(e => e.id === id))
      .filter(Boolean);

    if (resolvedExercises.length === 0) return Alert.alert('Error', 'Selected exercises no longer exist. Please select again.');

    const workout = {
      id: editingWorkout ? editingWorkout.id : Date.now(),
      name: workoutName,
      exercises: resolvedExercises,
      date: new Date().toISOString().split('T')[0],
      duration: 0,
      completed: false,
    };
    editingWorkout ? dispatch(updateWorkout(workout)) : dispatch(addWorkout(workout));
    setModalVisible(false);
    setWorkoutName('');
    setSelectedExercises([]);
    setEditingWorkout(null);
  };

  const handleStartWorkout = (workout) => {
    dispatch(setCurrentWorkout(workout));
    Alert.alert('Workout Started', `"${workout.name}" is now active!`);
  };

  const handleCompleteWorkout = () => {
    Alert.alert(
      'Complete Workout',
      'Mark this workout as done?',
      [
        { text: 'Cancel' },
        {
          text: 'Complete',
          onPress: () => {
            dispatch(completeWorkout({ duration: 0 }));
            Alert.alert('Great job!', 'Workout completed and saved to history! 💪');
          },
        },
      ]
    );
  };

  const handleEditWorkout = (workout) => {
    setEditingWorkout(workout);
    setWorkoutName(workout.name);
    setSelectedExercises(workout.exercises.map(e => e.id));
    setModalVisible(true);
  };

  const handleDeleteWorkout = (workoutId) => {
    Alert.alert('Delete Workout', 'Are you sure?', [
      { text: 'Cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => dispatch(deleteWorkout(workoutId)) },
    ]);
  };

  const toggleExercise = (id) => {
    setSelectedExercises(prev =>
      prev.includes(id) ? prev.filter(eid => eid !== id) : [...prev, id]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Workouts</Text>
      </View>
      <ScrollView>
        {currentWorkout && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Active Workout</Text>
            <Text style={styles.workoutName}>{currentWorkout.name}</Text>
            <Text style={styles.workoutDetails}>{currentWorkout.exercises.length} exercises</Text>
            <View style={styles.actionButtons}>
              <TouchableOpacity style={[styles.actionButton, styles.primaryButton]} onPress={handleCompleteWorkout}>
                <Text style={styles.buttonText}>✓ Complete</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionButton, styles.cancelButton]} onPress={() => dispatch(setCurrentWorkout(null))}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.section}><Text style={styles.sectionTitle}>Your Workouts</Text></View>
        {workouts.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="barbell" size={50} color="#ccc" />
            <Text style={styles.emptyText}>No workouts yet</Text>
            <Text style={styles.emptySubtext}>Tap + to create your first workout</Text>
          </View>
        ) : (
          workouts.map(workout => (
            <View key={workout.id} style={styles.card}>
              <Text style={styles.workoutName}>{workout.name}</Text>
              <Text style={styles.workoutDetails}>{workout.exercises.length} exercises</Text>
              <View style={styles.actionButtons}>
                <TouchableOpacity style={[styles.actionButton, styles.primaryButton]} onPress={() => handleStartWorkout(workout)}>
                  <Text style={styles.buttonText}>Start</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionButton, styles.editButton]} onPress={() => handleEditWorkout(workout)}>
                  <Text style={styles.editButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDeleteWorkout(workout.id)}>
                  <Ionicons name="trash" size={20} color="#F44336" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        {history.length > 0 && (
          <>
            <View style={styles.section}><Text style={styles.sectionTitle}>History</Text></View>
            {/* Fix: reverse first then slice to get the most recent 5 */}
            {history.slice().reverse().slice(0, 5).map(workout => (
              <View key={workout.historyId ?? workout.id} style={styles.card}>
                <Text style={styles.workoutName}>{workout.name}</Text>
                <Text style={styles.workoutDetails}>
                  {workout.exercises.length} exercises
                  {workout.duration > 0 ? ` • ${workout.duration} mins` : ''}
                  {workout.completedDate ? ` • ${workout.completedDate}` : ''}
                </Text>
              </View>
            ))}
          </>
        )}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => { setEditingWorkout(null); setWorkoutName(''); setSelectedExercises([]); setModalVisible(true); }}>
        <Ionicons name="add" size={30} color="white" />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide">
        <SafeAreaView style={styles.modal}>
          <Text style={styles.modalTitle}>{editingWorkout ? 'Edit' : 'Create'} Workout</Text>
          <TextInput placeholder="Workout Name" value={workoutName} onChangeText={setWorkoutName} style={styles.input} />
          <Text style={styles.label}>Select Exercises ({selectedExercises.length} selected):</Text>
          {exercises.length === 0 ? (
            <Text style={styles.noExercisesText}>No exercises in library yet. Add some in the Exercises tab first.</Text>
          ) : (
            <ScrollView style={styles.exerciseList}>
              {exercises.map(exercise => (
                <TouchableOpacity
                  key={exercise.id}
                  style={[styles.exerciseChip, selectedExercises.includes(exercise.id) && styles.exerciseChipActive]}
                  onPress={() => toggleExercise(exercise.id)}
                >
                  <Text style={[styles.exerciseChipText, selectedExercises.includes(exercise.id) && styles.exerciseChipTextActive]}>
                    {exercise.name}
                  </Text>
                  <Text style={[styles.exerciseChipSub, selectedExercises.includes(exercise.id) && { color: '#cce5ff' }]}>
                    {exercise.muscleGroup}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
          <TouchableOpacity style={styles.modalButton} onPress={handleCreateWorkout}>
            <Text style={styles.buttonText}>{editingWorkout ? 'Update' : 'Create'} Workout</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setModalVisible(false)}>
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
  card: { margin: 15, padding: 15, backgroundColor: 'white', borderRadius: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  workoutName: { fontSize: 18, fontWeight: 'bold', marginBottom: 5 },
  workoutDetails: { fontSize: 14, color: '#666', marginBottom: 10 },
  section: { padding: 15, paddingTop: 20 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold' },
  empty: { alignItems: 'center', padding: 40 },
  emptyText: { fontSize: 16, fontWeight: 'bold', marginTop: 15 },
  emptySubtext: { fontSize: 14, color: '#999', marginTop: 5 },
  actionButtons: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, gap: 8 },
  actionButton: { padding: 10, borderRadius: 8, alignItems: 'center', flex: 1 },
  primaryButton: { backgroundColor: '#2196F3' },
  editButton: { backgroundColor: '#e0e0e0' },
  cancelButton: { backgroundColor: '#f5f5f5', borderWidth: 1, borderColor: '#ccc' },
  buttonText: { color: 'white', fontWeight: 'bold' },
  editButtonText: { color: '#2196F3', fontWeight: 'bold' },
  cancelButtonText: { color: '#666', fontWeight: 'bold' },
  fab: { position: 'absolute', right: 20, bottom: 20, backgroundColor: '#2196F3', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 8 },
  modal: { flex: 1, backgroundColor: 'white', padding: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 15 },
  label: { fontSize: 16, marginBottom: 10 },
  noExercisesText: { color: '#999', fontStyle: 'italic', marginBottom: 15 },
  exerciseList: { marginBottom: 20, maxHeight: 350 },
  exerciseChip: { padding: 12, borderRadius: 8, marginBottom: 8, backgroundColor: '#f0f0f0' },
  exerciseChipActive: { backgroundColor: '#2196F3' },
  exerciseChipText: { fontSize: 14, fontWeight: '500' },
  exerciseChipTextActive: { color: 'white' },
  exerciseChipSub: { fontSize: 12, color: '#888', marginTop: 2 },
  modalButton: { backgroundColor: '#2196F3', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  cancelText: { color: '#666', textAlign: 'center', marginTop: 10 },
});

export default WorkoutsScreen;
