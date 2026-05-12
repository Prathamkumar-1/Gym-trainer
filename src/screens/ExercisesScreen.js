import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, Modal, TextInput, TouchableOpacity, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { addExercise, updateExercise, deleteExercise } from '../redux/slices/exercisesSlice';

const ExercisesScreen = () => {
  const dispatch = useDispatch();
  const { exercises } = useSelector(state => state.exercises);
  const [searchQuery, setSearchQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedMuscleGroup, setSelectedMuscleGroup] = useState(null);
  const [editingExercise, setEditingExercise] = useState(null);
  const [exerciseName, setExerciseName] = useState('');
  const [muscleGroup, setMuscleGroup] = useState('');
  const [equipment, setEquipment] = useState('');
  const [difficulty, setDifficulty] = useState('Beginner');
  const [instructions, setInstructions] = useState('');
  const muscleGroups = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core', 'Full Body'];

  const filteredExercises = exercises.filter(exercise => {
    const matchesSearch =
      exercise.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exercise.muscleGroup.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch && (!selectedMuscleGroup || exercise.muscleGroup === selectedMuscleGroup);
  });

  const handleCreateExercise = () => {
    if (!exerciseName.trim() || !muscleGroup.trim() || !equipment.trim())
      return Alert.alert('Error', 'Please fill in all required fields');
    const exercise = {
      id: editingExercise ? editingExercise.id : Date.now(),
      name: exerciseName,
      muscleGroup,
      equipment,
      difficulty,
      instructions,
    };
    editingExercise ? dispatch(updateExercise(exercise)) : dispatch(addExercise(exercise));
    closeModal();
  };

  const handleEditExercise = (exercise) => {
    setEditingExercise(exercise);
    setExerciseName(exercise.name);
    setMuscleGroup(exercise.muscleGroup);
    setEquipment(exercise.equipment);
    setDifficulty(exercise.difficulty);
    setInstructions(exercise.instructions || '');
    setModalVisible(true);
  };

  const handleDeleteExercise = (exerciseId) => {
    Alert.alert('Delete Exercise', 'Are you sure?', [
      { text: 'Cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => dispatch(deleteExercise(exerciseId)) },
    ]);
  };

  const openCreateModal = () => {
    setEditingExercise(null);
    setExerciseName('');
    setMuscleGroup('');
    setEquipment('');
    setDifficulty('Beginner');
    setInstructions('');
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setExerciseName('');
    setMuscleGroup('');
    setEquipment('');
    setDifficulty('Beginner');
    setInstructions('');
    setEditingExercise(null);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Exercise Library</Text>
      </View>
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#666" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search exercises..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
        {/* Fix: corrected typo activeFilterChip (was activeFilterChio) */}
        <TouchableOpacity
          style={[styles.filterChip, !selectedMuscleGroup && styles.activeFilterChip]}
          onPress={() => setSelectedMuscleGroup(null)}
        >
          <Text style={[styles.filterChipText, !selectedMuscleGroup && styles.activeFilterChipText]}>All</Text>
        </TouchableOpacity>
        {muscleGroups.map(group => (
          <TouchableOpacity
            key={group}
            style={[styles.filterChip, selectedMuscleGroup === group && styles.activeFilterChip]}
            onPress={() => setSelectedMuscleGroup(group)}
          >
            <Text style={[styles.filterChipText, selectedMuscleGroup === group && styles.activeFilterChipText]}>{group}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView>
        {filteredExercises.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="barbell" size={60} color="#ccc" />
            <Text style={styles.emptyText}>No exercises found</Text>
          </View>
        ) : (
          filteredExercises.map(exercise => (
            <View key={exercise.id} style={styles.card}>
              <View style={styles.exerciseHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.exerciseName}>{exercise.name}</Text>
                  <Text style={styles.exerciseDetails}>{exercise.muscleGroup} • {exercise.equipment} • {exercise.difficulty}</Text>
                </View>
                <TouchableOpacity onPress={() => handleDeleteExercise(exercise.id)}>
                  <Ionicons name="trash" size={24} color="#F44336" />
                </TouchableOpacity>
              </View>
              {exercise.instructions ? (
                <Text style={styles.instructions}>{exercise.instructions}</Text>
              ) : null}
              <TouchableOpacity style={styles.editButton} onPress={() => handleEditExercise(exercise)}>
                <Text style={styles.editButtonText}>Edit Exercise</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={openCreateModal}>
        <Ionicons name="add" size={30} color="white" />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide">
        <SafeAreaView style={styles.modal}>
          <Text style={styles.modalTitle}>{editingExercise ? 'Edit' : 'Add'} Exercise</Text>
          <TextInput placeholder="Exercise Name *" value={exerciseName} onChangeText={setExerciseName} style={styles.input} />
          <Text style={styles.label}>Muscle Group:</Text>
          <ScrollView horizontal style={styles.chipRow} showsHorizontalScrollIndicator={false}>
            {muscleGroups.map(group => (
              <TouchableOpacity
                key={group}
                style={[styles.chip, muscleGroup === group && styles.activeChip]}
                onPress={() => setMuscleGroup(group)}
              >
                <Text style={[styles.chipText, muscleGroup === group && styles.activeChipText]}>{group}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TextInput placeholder="Equipment *" value={equipment} onChangeText={setEquipment} style={styles.input} />
          <Text style={styles.label}>Difficulty:</Text>
          <ScrollView horizontal style={styles.chipRow} showsHorizontalScrollIndicator={false}>
            {['Beginner', 'Intermediate', 'Advanced'].map(level => (
              <TouchableOpacity
                key={level}
                style={[styles.chip, difficulty === level && styles.activeChip]}
                onPress={() => setDifficulty(level)}
              >
                <Text style={[styles.chipText, difficulty === level && styles.activeChipText]}>{level}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TextInput
            placeholder="Instructions"
            value={instructions}
            onChangeText={setInstructions}
            style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
            multiline
            numberOfLines={4}
          />
          <TouchableOpacity style={styles.modalButton} onPress={handleCreateExercise}>
            <Text style={styles.buttonText}>{editingExercise ? 'Update' : 'Add'} Exercise</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={closeModal}>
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
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', margin: 15, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#e0e0e0' },
  searchInput: { marginLeft: 10, flex: 1 },
  filterContainer: { paddingHorizontal: 15, paddingBottom: 10 },
  filterChip: { padding: 8, paddingHorizontal: 16, borderRadius: 20, backgroundColor: 'white', marginRight: 8, borderWidth: 1, borderColor: '#e0e0e0' },
  activeFilterChip: { backgroundColor: '#2196F3', borderColor: '#2196F3' }, // Fix: was activeFilterChio (typo)
  filterChipText: { fontSize: 14 },
  activeFilterChipText: { color: 'white' },
  card: { margin: 15, marginTop: 0, marginBottom: 15, padding: 15, backgroundColor: 'white', borderRadius: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  exerciseHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  exerciseName: { fontSize: 18, fontWeight: 'bold' },
  exerciseDetails: { fontSize: 14, color: '#666', marginTop: 4 },
  instructions: { fontSize: 14, color: '#444', lineHeight: 20, marginBottom: 10, padding: 10, backgroundColor: '#f9f9f9', borderRadius: 8 },
  editButton: { backgroundColor: '#e8f4fd', padding: 10, borderRadius: 8, alignItems: 'center', marginTop: 5 },
  editButtonText: { color: '#2196F3', fontWeight: 'bold' },
  empty: { alignItems: 'center', padding: 40 },
  emptyText: { fontSize: 16, fontWeight: 'bold', marginTop: 15, color: '#999' },
  fab: { position: 'absolute', right: 20, bottom: 20, backgroundColor: '#2196F3', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 8 },
  modal: { flex: 1, backgroundColor: 'white', padding: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 15 },
  label: { fontSize: 16, marginBottom: 8 },
  chipRow: { marginBottom: 15 },
  chip: { padding: 10, paddingHorizontal: 16, borderRadius: 20, backgroundColor: '#f0f0f0', marginRight: 8 },
  activeChip: { backgroundColor: '#2196F3' },
  chipText: { fontSize: 14 },
  activeChipText: { color: 'white' },
  modalButton: { backgroundColor: '#2196F3', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  buttonText: { color: 'white', fontWeight: 'bold' },
  cancelText: { color: '#666', textAlign: 'center', marginTop: 10 },
});

export default ExercisesScreen;
