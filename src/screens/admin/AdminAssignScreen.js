import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";

import { db } from "../../services/firebase";
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  updateDoc,
} from "firebase/firestore";

export default function AdminAssignScreen() {
  const [patients, setPatients] = useState([]);
  const [caregivers, setCaregivers] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedCaregiver, setSelectedCaregiver] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  // 🔹 Fetch all users by role
  const fetchUsers = async () => {
    try {
      const usersRef = collection(db, "users");

      const patientSnap = await getDocs(
        query(usersRef, where("role", "==", "Patient"), where("approved", "==", true))
      );

      const caregiverSnap = await getDocs(
        query(usersRef, where("role", "==", "Caregiver"), where("approved", "==", true))
      );

      const doctorSnap = await getDocs(
        query(usersRef, where("role", "==", "Doctor"), where("approved", "==", true))
      );

      setPatients(patientSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setCaregivers(caregiverSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setDoctors(doctorSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

    } catch (error) {
      Alert.alert("Error", error.message);
    }
    setLoading(false);
  };

  // 🔹 Save assignment
  const assignUsers = async () => {
    if (!selectedPatient || !selectedCaregiver || !selectedDoctor) {
      Alert.alert("Error", "Please select patient, caregiver, and doctor");
      return;
    }

    setSaving(true);

    try {
      const patientRef = doc(db, "users", selectedPatient.id);

      await updateDoc(patientRef, {
        caregiverId: selectedCaregiver.id,
        doctorId: selectedDoctor.id,
      });

      Alert.alert("Success", "Caregiver and Doctor assigned successfully");

      setSelectedPatient(null);
      setSelectedCaregiver(null);
      setSelectedDoctor(null);

    } catch (error) {
      Alert.alert("Error", error.message);
    }

    setSaving(false);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Assign Caregiver & Doctor</Text>

      {/* PATIENTS */}
      <Text style={styles.section}>Select Patient</Text>
      <FlatList
        data={patients}
        keyExtractor={(item) => item.id}
        horizontal
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.card,
              selectedPatient?.id === item.id && styles.selected,
            ]}
            onPress={() => setSelectedPatient(item)}
          >
            <Text>{item.fullName}</Text>
          </TouchableOpacity>
        )}
      />

      {/* CAREGIVERS */}
      <Text style={styles.section}>Select Caregiver</Text>
      <FlatList
        data={caregivers}
        keyExtractor={(item) => item.id}
        horizontal
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.card,
              selectedCaregiver?.id === item.id && styles.selected,
            ]}
            onPress={() => setSelectedCaregiver(item)}
          >
            <Text>{item.fullName}</Text>
          </TouchableOpacity>
        )}
      />

      {/* DOCTORS */}
      <Text style={styles.section}>Select Doctor</Text>
      <FlatList
        data={doctors}
        keyExtractor={(item) => item.id}
        horizontal
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.card,
              selectedDoctor?.id === item.id && styles.selected,
            ]}
            onPress={() => setSelectedDoctor(item)}
          >
            <Text>{item.fullName}</Text>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity
        style={styles.assignButton}
        onPress={assignUsers}
        disabled={saving}
      >
        <Text style={styles.assignText}>
          {saving ? "Assigning..." : "Assign"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f7f7f7",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
  },
  section: {
    fontSize: 18,
    fontWeight: "600",
    marginVertical: 10,
  },
  card: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginRight: 10,
    elevation: 2,
  },
  selected: {
    backgroundColor: "#cce5ff",
    borderColor: "#007bff",
    borderWidth: 2,
  },
  assignButton: {
    backgroundColor: "#007bff",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
  },
  assignText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});
