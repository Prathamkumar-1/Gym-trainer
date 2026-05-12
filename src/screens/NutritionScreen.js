import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, Modal, TextInput, TouchableOpacity, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { addMeal, deleteMeal, updateDailyGoals, addWater, resetWater, checkWaterReset } from '../redux/slices/nutritionSlice';
import { addAchievement } from '../redux/slices/progressSlice';

const NutritionScreen = () => {
  const dispatch = useDispatch();
  const { meals, dailyGoals, waterIntake, waterGoal } = useSelector(state => state.nutrition);
  const [modalVisible, setModalVisible] = useState(false);
  const [goalsModalVisible, setGoalsModalVisible] = useState(false);
  const [mealName, setMealName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [goalCalories, setGoalCalories] = useState(dailyGoals.calories.toString());
  const [goalProtein, setGoalProtein] = useState(dailyGoals.protein.toString());
  const [goalCarbs, setGoalCarbs] = useState(dailyGoals.carbs.toString());
  const [goalFat, setGoalFat] = useState(dailyGoals.fat.toString());

  useEffect(() => {
    dispatch(checkWaterReset());
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const todayMeals = meals.filter(meal => meal.date === today);
  const totalCalories = todayMeals.reduce((sum, meal) => sum + meal.calories, 0);
  const totalProtein = todayMeals.reduce((sum, meal) => sum + meal.protein, 0);
  const totalCarbs = todayMeals.reduce((sum, meal) => sum + meal.carbs, 0);
  const totalFat = todayMeals.reduce((sum, meal) => sum + meal.fat, 0);
  const calorieProgress = Math.min(totalCalories / dailyGoals.calories, 1);
  const proteinProgress = Math.min(totalProtein / dailyGoals.protein, 1);
  const carbsProgress = Math.min(totalCarbs / dailyGoals.carbs, 1);
  const fatProgress = Math.min(totalFat / dailyGoals.fat, 1);
  const waterProgress = Math.min(waterIntake / waterGoal, 1);

  // Fix: flex-based progress bar for Android compatibility
  const ProgressBar = ({ progress, color }) => (
    <View style={styles.progressBarTrack}>
      <View style={[styles.progressBarFill, { flex: progress, backgroundColor: color }]} />
      <View style={{ flex: 1 - progress }} />
    </View>
  );

  const handleAddMeal = () => {
    if (!mealName.trim() || !calories.trim()) return Alert.alert('Error', 'Please enter meal name and calories');
    const mealProtein = parseInt(protein) || 0;
    const meal = {
      id: Date.now(),
      name: mealName,
      calories: parseInt(calories) || 0,
      protein: mealProtein,
      carbs: parseInt(carbs) || 0,
      fat: parseInt(fat) || 0,
      date: today,
    };
    dispatch(addMeal(meal));

    // Fix: check achievement using computed totals + new meal values (not stale state)
    if (totalProtein + mealProtein >= dailyGoals.protein) {
      dispatch(addAchievement({
        id: Date.now(),
        title: 'Protein Champion',
        description: 'Met your daily protein goal!',
        date: today,
      }));
    }

    setModalVisible(false);
    setMealName('');
    setCalories('');
    setProtein('');
    setCarbs('');
    setFat('');
  };

  const handleDeleteMeal = (mealId) => {
    Alert.alert('Delete Meal', 'Remove this meal?', [
      { text: 'Cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => dispatch(deleteMeal(mealId)) },
    ]);
  };

  const handleUpdateGoals = () => {
    dispatch(updateDailyGoals({
      calories: parseInt(goalCalories) || 2000,
      protein: parseInt(goalProtein) || 150,
      carbs: parseInt(goalCarbs) || 250,
      fat: parseInt(goalFat) || 65,
    }));
    setGoalsModalVisible(false);
  };

  const handleAddWater = () => {
    const newCount = waterIntake + 1;
    dispatch(addWater());
    if (newCount === waterGoal) {
      dispatch(addAchievement({
        id: Date.now(),
        title: 'Hydration Hero',
        description: 'Met your daily water goal!',
        date: today,
      }));
      Alert.alert('Goal Reached!', "You've hit your water goal for today! 💧");
    }
  };

  const progressColor = (ratio) =>
    ratio < 0.5 ? '#F44336' : ratio < 0.8 ? '#FF9800' : '#4CAF50';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Nutrition Tracker</Text>
      </View>
      <ScrollView>
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Daily Goals Progress</Text>
            <TouchableOpacity onPress={() => setGoalsModalVisible(true)}>
              <Ionicons name="settings" size={24} color="#2196F3" />
            </TouchableOpacity>
          </View>

          {[
            { label: 'Calories', icon: 'flame', color: '#FF5722', current: totalCalories, goal: dailyGoals.calories, unit: '', progress: calorieProgress },
            { label: 'Protein', icon: 'barbell', color: '#2196F3', current: totalProtein, goal: dailyGoals.protein, unit: 'g', progress: proteinProgress },  // Fixed: was 'dumbbell'
            { label: 'Carbs', icon: 'restaurant', color: '#FFC107', current: totalCarbs, goal: dailyGoals.carbs, unit: 'g', progress: carbsProgress },
            { label: 'Fat', icon: 'analytics', color: '#9C27B0', current: totalFat, goal: dailyGoals.fat, unit: 'g', progress: fatProgress },
          ].map(({ label, icon, color, current, goal, unit, progress }) => (
            <View key={label} style={styles.progressItem}>
              <View style={styles.progressHeader}>
                <Ionicons name={icon} size={20} color={color} />
                <Text style={styles.progressLabel}>{label}</Text>
                <Text style={styles.progressValue}>{current}{unit}/{goal}{unit}</Text>
              </View>
              <ProgressBar progress={progress} color={progressColor(current / goal)} />
            </View>
          ))}

          <View style={styles.waterSection}>
            <View style={styles.progressHeader}>
              <Ionicons name="water" size={20} color="#00BCD4" />
              <Text style={styles.progressLabel}>Water</Text>
              <Text style={styles.progressValue}>{waterIntake}/{waterGoal} glasses</Text>
            </View>
            <ProgressBar progress={waterProgress} color="#00BCD4" />
            <View style={styles.waterButtons}>
              <TouchableOpacity style={[styles.waterButton, styles.primaryButton]} onPress={handleAddWater}>
                <Ionicons name="add-circle" size={18} color="white" style={{ marginRight: 5 }} />
                <Text style={styles.waterButtonText}>Add</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.waterButton, styles.secondaryButton]} onPress={() => dispatch(resetWater())}>
                <Ionicons name="refresh" size={18} color="#2196F3" style={{ marginRight: 5 }} />
                <Text style={styles.waterButtonTextSecondary}>Reset</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Today's Meals</Text>
          {todayMeals.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="restaurant" size={50} color="#ccc" />
              <Text style={styles.emptyText}>No meals logged today</Text>
            </View>
          ) : (
            todayMeals.map(meal => (
              <View key={meal.id} style={styles.mealItem}>
                <View style={styles.mealInfo}>
                  <Text style={styles.mealName}>{meal.name}</Text>
                  <View style={styles.macros}>
                    <View style={styles.macroChip}><Ionicons name="flame" size={14} color="#FF5722" /><Text style={styles.macroText}>{meal.calories} cal</Text></View>
                    <View style={styles.macroChip}><Ionicons name="barbell" size={14} color="#2196F3" /><Text style={styles.macroText}>{meal.protein}g P</Text></View>
                    <View style={styles.macroChip}><Ionicons name="restaurant" size={14} color="#FFC107" /><Text style={styles.macroText}>{meal.carbs}g C</Text></View>
                    <View style={styles.macroChip}><Ionicons name="pie-chart" size={14} color="#9C27B0" /><Text style={styles.macroText}>{meal.fat}g F</Text></View>
                  </View>
                </View>
                <TouchableOpacity onPress={() => handleDeleteMeal(meal.id)}>
                  <Ionicons name="trash" size={24} color="#F44336" />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Ionicons name="add" size={30} color="white" />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide">
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>Add Meal</Text>
          <TextInput placeholder="Meal Name *" value={mealName} onChangeText={setMealName} style={styles.input} />
          <TextInput placeholder="Calories *" value={calories} onChangeText={setCalories} style={styles.input} keyboardType="numeric" />
          <TextInput placeholder="Protein (g)" value={protein} onChangeText={setProtein} style={styles.input} keyboardType="numeric" />
          <TextInput placeholder="Carbs (g)" value={carbs} onChangeText={setCarbs} style={styles.input} keyboardType="numeric" />
          <TextInput placeholder="Fat (g)" value={fat} onChangeText={setFat} style={styles.input} keyboardType="numeric" />
          <TouchableOpacity style={styles.modalButton} onPress={handleAddMeal}>
            <Text style={styles.buttonText}>Add Meal</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setModalVisible(false)}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      <Modal visible={goalsModalVisible} animationType="slide">
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>Edit Daily Goals</Text>
          <TextInput placeholder="Calories" value={goalCalories} onChangeText={setGoalCalories} style={styles.input} keyboardType="numeric" />
          <TextInput placeholder="Protein (g)" value={goalProtein} onChangeText={setGoalProtein} style={styles.input} keyboardType="numeric" />
          <TextInput placeholder="Carbs (g)" value={goalCarbs} onChangeText={setGoalCarbs} style={styles.input} keyboardType="numeric" />
          <TextInput placeholder="Fat (g)" value={goalFat} onChangeText={setGoalFat} style={styles.input} keyboardType="numeric" />
          <TouchableOpacity style={styles.modalButton} onPress={handleUpdateGoals}>
            <Text style={styles.buttonText}>Update Goals</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setGoalsModalVisible(false)}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { padding: 20, backgroundColor: 'white' },
  headerTitle: { fontSize: 28, fontWeight: 'bold' },
  card: { margin: 15, padding: 15, backgroundColor: 'white', borderRadius: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  cardTitle: { fontSize: 18, fontWeight: 'bold' },
  progressItem: { marginBottom: 15 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  progressLabel: { fontSize: 14, flex: 1, marginLeft: 8 },
  progressValue: { fontSize: 14, fontWeight: 'bold' },
  progressBarTrack: { flexDirection: 'row', height: 8, backgroundColor: '#e0e0e0', borderRadius: 4, overflow: 'hidden', marginTop: 8 },
  progressBarFill: { height: '100%' },
  waterSection: { marginTop: 10, paddingTop: 15, borderTopWidth: 1, borderTopColor: '#eee' },
  waterButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  waterButton: { flexDirection: 'row', padding: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  primaryButton: { backgroundColor: '#2196F3', flex: 1, marginRight: 5 },
  secondaryButton: { backgroundColor: '#e0e0e0', flex: 1, marginLeft: 5 },
  waterButtonText: { color: 'white', fontWeight: 'bold' },
  waterButtonTextSecondary: { color: '#2196F3', fontWeight: 'bold' },
  empty: { alignItems: 'center', padding: 40 },
  emptyText: { fontSize: 16, fontWeight: 'bold', marginTop: 15 },
  mealItem: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#eee' },
  mealInfo: { flex: 1, marginRight: 10 },
  mealName: { fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
  macros: { flexDirection: 'row', flexWrap: 'wrap' },
  macroChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f9f9f9', padding: 6, borderRadius: 12, marginRight: 8, marginBottom: 8 },
  macroText: { fontSize: 12, marginLeft: 4 },
  fab: { position: 'absolute', right: 20, bottom: 20, backgroundColor: '#2196F3', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 8 },
  modal: { flex: 1, backgroundColor: 'white', padding: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 15 },
  modalButton: { backgroundColor: '#2196F3', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  buttonText: { color: 'white', fontWeight: 'bold' },
  cancelText: { color: '#666', textAlign: 'center', marginTop: 10 },
});

export default NutritionScreen;
