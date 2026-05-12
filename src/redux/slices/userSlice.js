import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  profile: {
    name: 'Pratham Kumar',
    age: 25,
    weight: 75,
    height: 175,
    fitnessGoal: 'Muscle Gain',
  },
  settings: {
    notifications: true,
    darkMode: false,
    unitSystem: 'metric',
  },
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    updateProfile: (state, action) => {
      state.profile = { ...state.profile, ...action.payload };
    },
    updateSettings: (state, action) => {
      state.settings = { ...state.settings, ...action.payload };
    },
  },
});

export const { updateProfile, updateSettings } = userSlice.actions;
export default userSlice.reducer;
