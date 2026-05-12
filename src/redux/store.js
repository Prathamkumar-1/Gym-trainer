import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers } from 'redux';
import workoutsReducer from './slices/workoutsSlice';
import exercisesReducer from './slices/exercisesSlice';
import nutritionReducer from './slices/nutritionSlice';
import progressReducer from './slices/progressSlice';
import userReducer from './slices/userSlice';

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['workouts', 'exercises', 'nutrition', 'progress', 'user'],
};

const rootReducer = combineReducers({
  workouts: workoutsReducer,
  exercises: exercisesReducer,
  nutrition: nutritionReducer,
  progress: progressReducer,
  user: userReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);
