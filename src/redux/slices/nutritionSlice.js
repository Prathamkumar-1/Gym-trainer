import { createSlice } from '@reduxjs/toolkit';

const todayDate = () => new Date().toISOString().split('T')[0];

const initialState = {
  meals: [],
  dailyGoals: {
    calories: 2000,
    protein: 150,
    carbs: 250,
    fat: 65,
  },
  waterIntake: 0,
  waterGoal: 8,
  waterDate: todayDate(), // Track which day the water count belongs to
};

const nutritionSlice = createSlice({
  name: 'nutrition',
  initialState,
  reducers: {
    addMeal: (state, action) => {
      state.meals.push(action.payload);
    },
    deleteMeal: (state, action) => {
      state.meals = state.meals.filter(m => m.id !== action.payload);
    },
    updateDailyGoals: (state, action) => {
      state.dailyGoals = { ...state.dailyGoals, ...action.payload };
    },
    addWater: (state) => {
      const today = todayDate();
      // Auto-reset water count if it's a new day
      if (state.waterDate !== today) {
        state.waterIntake = 0;
        state.waterDate = today;
      }
      state.waterIntake += 1;
    },
    resetWater: (state) => {
      state.waterIntake = 0;
      state.waterDate = todayDate();
    },
    // Called on app load to auto-reset stale water data
    checkWaterReset: (state) => {
      const today = todayDate();
      if (state.waterDate !== today) {
        state.waterIntake = 0;
        state.waterDate = today;
      }
    },
  },
});

export const { addMeal, deleteMeal, updateDailyGoals, addWater, resetWater, checkWaterReset } = nutritionSlice.actions;
export default nutritionSlice.reducer;
