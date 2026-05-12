import React, { useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { addWater, checkWaterReset } from '../redux/slices/nutritionSlice';
import { addAchievement } from '../redux/slices/progressSlice';

const HomeScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { profile } = useSelector(state => state.user);
  const { currentWorkout } = useSelector(state => state.workouts);
  const { dailyGoals, waterIntake, waterGoal, meals } = useSelector(state => state.nutrition);
  const { achievements } = useSelector(state => state.progress);

  // Auto-reset water if it's a new day
  useEffect(() => {
    dispatch(checkWaterReset());
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const todayMeals = meals.filter(meal => meal.date === today);
  const totalCalories = todayMeals.reduce((sum, meal) => sum + meal.calories, 0);
  const calorieProgress = Math.min(totalCalories / dailyGoals.calories, 1);
  const waterProgress = Math.min(waterIntake / waterGoal, 1);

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
      Alert.alert('Achievement Unlocked!', "You've met your daily water goal! 💧");
    }
  };

  const quickActions = [
    { icon: 'barbell', label: 'Start Workout', screen: 'Workouts' },
    { icon: 'restaurant', label: 'Log Meal', screen: 'Nutrition' },
    { icon: 'fitness', label: 'Exercises', screen: 'Exercises' },  // Fixed: was 'dumbbell'
    { icon: 'bar-chart', label: 'Progress', screen: 'Progress' },
  ];

  // Fix: use flex-based progress bar instead of string percentage (Android compat)
  const ProgressBar = ({ progress, color }) => (
    <View style={styles.progressBarContainer}>
      <View style={styles.progressBarTrack}>
        <View style={[styles.progressBarFill, { flex: progress, backgroundColor: color }]} />
        <View style={{ flex: 1 - progress }} />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{profile.name.charAt(0)}</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.welcomeText}>Welcome, {profile.name.split(' ')[0]}!</Text>
            <Text style={styles.goalText}>Goal: {profile.fitnessGoal}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Today's Stats</Text>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Calories</Text>
            <Text style={styles.statValue}>{totalCalories}/{dailyGoals.calories}</Text>
          </View>
          <ProgressBar progress={calorieProgress} color="#2196F3" />
          <View style={[styles.statRow, styles.statRowMargin]}>
            <Text style={styles.statLabel}>Water</Text>
            <Text style={styles.statValue}>{waterIntake}/{waterGoal} glasses</Text>
          </View>
          <ProgressBar progress={waterProgress} color="#00BCD4" />
          <TouchableOpacity style={styles.waterButton} onPress={handleAddWater}>
            <Ionicons name="water" size={18} color="white" style={{ marginRight: 5 }} />
            <Text style={styles.waterButtonText}>Add Water</Text>
          </TouchableOpacity>
        </View>

        {currentWorkout && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Current Workout</Text>
            <Text style={styles.workoutName}>{currentWorkout.name}</Text>
            <Text style={styles.workoutDetails}>{currentWorkout.exercises.length} exercises</Text>
            <TouchableOpacity style={styles.continueButton} onPress={() => navigation.navigate('Workouts')}>
              <Text style={styles.continueButtonText}>Continue Workout</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            {quickActions.map((action, index) => (
              <TouchableOpacity key={index} style={styles.quickAction} onPress={() => navigation.navigate(action.screen)}>
                <Ionicons name={action.icon} size={30} color="#2196F3" />
                <Text style={styles.quickActionText}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {achievements.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Recent Achievements</Text>
            {achievements.slice().reverse().slice(0, 3).map(achievement => (
              <View key={achievement.id} style={styles.achievementItem}>
                <Text style={styles.achievementTitle}>🏆 {achievement.title}</Text>
                <Text style={styles.achievementDescription}>{achievement.description}</Text>
                <Text style={styles.achievementDate}>{achievement.date}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scrollView: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, backgroundColor: 'white' },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#2196F3', justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 24, fontWeight: 'bold', color: 'white' },
  userInfo: { marginLeft: 15, flex: 1 },
  welcomeText: { fontSize: 20, fontWeight: 'bold' },
  goalText: { fontSize: 14, color: '#666' },
  card: { margin: 15, padding: 15, backgroundColor: 'white', borderRadius: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  statRowMargin: { marginTop: 15 },
  statLabel: { fontSize: 16 },
  statValue: { fontSize: 16, fontWeight: 'bold' },
  progressBarContainer: { marginBottom: 15 },
  progressBarTrack: { flexDirection: 'row', height: 8, backgroundColor: '#e0e0e0', borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 4 },
  waterButton: { flexDirection: 'row', backgroundColor: '#2196F3', padding: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginTop: 5 },
  waterButtonText: { color: 'white', fontWeight: 'bold' },
  workoutName: { fontSize: 16, fontWeight: 'bold', marginBottom: 5 },
  workoutDetails: { fontSize: 14, color: '#666', marginBottom: 15 },
  continueButton: { backgroundColor: '#2196F3', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 5 },
  continueButtonText: { color: 'white', fontWeight: 'bold' },
  quickActions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  quickAction: { width: '48%', backgroundColor: '#f0f0f0', padding: 15, borderRadius: 10, alignItems: 'center', marginBottom: 10 },
  quickActionText: { fontSize: 12, marginTop: 8, textAlign: 'center', fontWeight: '500' },
  achievementItem: { marginBottom: 15, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: '#eee' },
  achievementTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 3 },
  achievementDescription: { fontSize: 14, color: '#666', marginBottom: 3 },
  achievementDate: { fontSize: 12, color: '#999' },
});

export default HomeScreen;
