import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  exercises: [
    { id: 1, name: 'Push-ups', muscleGroup: 'Chest', equipment: 'Bodyweight', difficulty: 'Beginner', instructions: 'Start in plank position, lower body until chest nearly touches floor, push back up' },
    { id: 2, name: 'Squats', muscleGroup: 'Legs', equipment: 'Bodyweight', difficulty: 'Beginner', instructions: 'Stand with feet shoulder-width apart, lower into squat position, return to standing' },
    { id: 3, name: 'Pull-ups', muscleGroup: 'Back', equipment: 'Pull-up bar', difficulty: 'Intermediate', instructions: 'Hang from bar, pull body up until chin clears the bar, lower back down' },
    { id: 4, name: 'Deadlifts', muscleGroup: 'Full Body', equipment: 'Barbell', difficulty: 'Intermediate', instructions: 'Stand with feet hip-width apart, bend at hips and knees to grab bar, stand up straight' },
    { id: 5, name: 'Bench Press', muscleGroup: 'Chest', equipment: 'Barbell', difficulty: 'Intermediate', instructions: 'Lie on bench, grip bar, lower to chest, press back up' },
  ],
};

const exercisesSlice = createSlice({
  name: 'exercises',
  initialState,
  reducers: {
    addExercise: (state, action) => {
      state.exercises.push(action.payload);
    },
    updateExercise: (state, action) => {
      const index = state.exercises.findIndex(e => e.id === action.payload.id);
      if (index !== -1) state.exercises[index] = action.payload;
    },
    deleteExercise: (state, action) => {
      state.exercises = state.exercises.filter(e => e.id !== action.payload);
    },
  },
});

export const { addExercise, updateExercise, deleteExercise } = exercisesSlice.actions;
export default exercisesSlice.reducer;
