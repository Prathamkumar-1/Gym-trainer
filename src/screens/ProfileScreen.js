import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, Switch, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { updateProfile, updateSettings } from '../redux/slices/userSlice';

const ProfileScreen = () => {
  const dispatch = useDispatch();
  const { profile, settings } = useSelector(state => state.user);
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(profile.age.toString());
  const [weight, setWeight] = useState(profile.weight.toString());
  const [height, setHeight] = useState(profile.height.toString());
  const [fitnessGoal, setFitnessGoal] = useState(profile.fitnessGoal);

  const saveProfile = () => {
    dispatch(updateProfile({
      name: name.trim() || profile.name,
      age: parseInt(age) || profile.age,
      weight: parseFloat(weight) || profile.weight,
      height: parseFloat(height) || profile.height,
      fitnessGoal: fitnessGoal.trim() || profile.fitnessGoal,
    }));
    Alert.alert('Saved', 'Profile updated successfully.');
  };

  const toggleNotifications = (value) => {
    dispatch(updateSettings({ notifications: value }));
  };

  const toggleDarkMode = (value) => {
    dispatch(updateSettings({ darkMode: value }));
  };

  const toggleUnitSystem = () => {
    dispatch(updateSettings({ unitSystem: settings.unitSystem === 'metric' ? 'imperial' : 'metric' }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{profile.name.charAt(0)}</Text>
          </View>
          <Text style={styles.userName}>{profile.name}</Text>
          <Text style={styles.userGoal}>{profile.fitnessGoal}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Personal Information</Text>
          <TextInput style={styles.input} placeholder="Name" value={name} onChangeText={setName} />
          <TextInput style={styles.input} placeholder="Age" value={age} onChangeText={setAge} keyboardType="numeric" />
          <TextInput style={styles.input} placeholder="Weight" value={weight} onChangeText={setWeight} keyboardType="numeric" />
          <TextInput style={styles.input} placeholder="Height" value={height} onChangeText={setHeight} keyboardType="numeric" />
          <TextInput style={styles.input} placeholder="Fitness Goal" value={fitnessGoal} onChangeText={setFitnessGoal} />
          <TouchableOpacity style={styles.saveButton} onPress={saveProfile}>
            <Ionicons name="save" size={18} color="white" style={{ marginRight: 6 }} />
            <Text style={styles.saveButtonText}>Save Profile</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Settings</Text>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Ionicons name="notifications" size={20} color="#2196F3" />
              <Text style={styles.settingText}>Notifications</Text>
            </View>
            <Switch value={settings.notifications} onValueChange={toggleNotifications} />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Ionicons name="moon" size={20} color="#2196F3" />
              <Text style={styles.settingText}>Dark Mode</Text>
            </View>
            <Switch value={settings.darkMode} onValueChange={toggleDarkMode} />
          </View>

          <TouchableOpacity style={styles.settingRow} onPress={toggleUnitSystem}>
            <View style={styles.settingLeft}>
              <Ionicons name="settings" size={20} color="#2196F3" />
              <Text style={styles.settingText}>Unit System</Text>
            </View>
            <Text style={styles.settingValue}>{settings.unitSystem}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { alignItems: 'center', paddingVertical: 24, backgroundColor: 'white' },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#2196F3', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: 'white', fontSize: 32, fontWeight: 'bold' },
  userName: { marginTop: 10, fontSize: 22, fontWeight: 'bold' },
  userGoal: { marginTop: 4, color: '#666' },
  card: { margin: 15, padding: 15, backgroundColor: 'white', borderRadius: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 10 },
  saveButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#2196F3', padding: 12, borderRadius: 8, marginTop: 4 },
  saveButtonText: { color: 'white', fontWeight: 'bold' },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  settingLeft: { flexDirection: 'row', alignItems: 'center' },
  settingText: { marginLeft: 10, fontSize: 16 },
  settingValue: { color: '#2196F3', fontWeight: 'bold' },
});

export default ProfileScreen;
