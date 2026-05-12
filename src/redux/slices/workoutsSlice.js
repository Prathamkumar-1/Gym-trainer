import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  workouts: [],
  currentWorkout: null,
  history: [],
};

const workoutsSlice = createSlice({
  name: 'workouts',
  initialState,
  reducers: {
    addWorkout: (state, action) => {
      state.workouts.push(action.payload);
    },
    updateWorkout: (state, action) => {
      const index = state.workouts.findIndex(w => w.id === action.payload.id);
      if (index !== -1) state.workouts[index] = action.payload;
    },
    deleteWorkout: (state, action) => {
      state.workouts = state.workouts.filter(w => w.id !== action.payload);
      // Clear currentWorkout if it was deleted
      if (state.currentWorkout && state.currentWorkout.id === action.payload) {
        state.currentWorkout = null;
      }
    },
    setCurrentWorkout: (state, action) => {
      state.currentWorkout = action.payload;
    },
    completeWorkout: (state, action) => {
      // action.payload: { duration in minutes }
      if (state.currentWorkout) {
        const completedEntry = {
          ...state.currentWorkout,
          // Use a unique history id so it doesn't clash with workout list ids
          historyId: Date.now(),
          duration: action.payload?.duration ?? 0,
          completedDate: new Date().toISOString().split('T')[0],
        };
        state.history.push(completedEntry);
        state.currentWorkout = null;
      }
    },
  },
});

export const { addWorkout, updateWorkout, deleteWorkout, setCurrentWorkout, completeWorkout } = workoutsSlice.actions;
export default workoutsSlice.reducer;
