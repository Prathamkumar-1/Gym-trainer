import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  weightHistory: [],
  measurements: [],
  goals: [],
  achievements: [],
};

const progressSlice = createSlice({
  name: 'progress',
  initialState,
  reducers: {
    addWeightEntry: (state, action) => {
      state.weightHistory.push(action.payload);
    },
    addMeasurement: (state, action) => {
      state.measurements.push(action.payload);
    },
    addGoal: (state, action) => {
      state.goals.push(action.payload);
    },
    updateGoal: (state, action) => {
      const index = state.goals.findIndex(g => g.id === action.payload.id);
      if (index !== -1) state.goals[index] = action.payload;
    },
    addAchievement: (state, action) => {
      // Prevent duplicate achievements of the same title on the same date
      const alreadyExists = state.achievements.some(
        a => a.title === action.payload.title && a.date === action.payload.date
      );
      if (!alreadyExists) {
        state.achievements.push(action.payload);
      }
    },
  },
});

export const { addWeightEntry, addMeasurement, addGoal, updateGoal, addAchievement } = progressSlice.actions;
export default progressSlice.reducer;
