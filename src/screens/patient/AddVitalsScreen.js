import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";

import { auth, db } from "../../services/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export default function AddVitalsScreen({ navigation }) {
  const user = auth.currentUser;

  const [heartRate, setHeartRate] = useState("");
  const [bloodPressure, setBloodPressure] = useState("");
  const [temperature, setTemperature] = useState("");

  const handleSave = async () => {
    if (!heartRate || !bloodPressure || !temperature) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    try {
      await addDoc(collection(db, "users", user.uid, "vitals"), {
        heartRate,
        bloodPressure,
        temperature,
        createdAt: Date.now(),
      });

      Alert.alert("Success", "Vitals saved successfully");
      navigation.goBack();
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Failed to save vitals");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add Vitals</Text>

      <TextInput
        placeholder="Heart Rate (bpm)"
        style={styles.input}
        keyboardType="numeric"
        value={heartRate}
        onChangeText={setHeartRate}
      />

      <TextInput
        placeholder="Blood Pressure (e.g. 120/80)"
        style={styles.input}
        value={bloodPressure}
        onChangeText={setBloodPressure}
      />

      <TextInput
        placeholder="Temperature (°C)"
        style={styles.input}
        keyboardType="numeric"
        value={temperature}
        onChangeText={setTemperature}
      />

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveText}>Save Vitals</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },
  saveBtn: {
    backgroundColor: "#007bff",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  saveText: {
    color: "#fff",
    fontWeight: "bold",
  },
});