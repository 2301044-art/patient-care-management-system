import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";

import { db, auth } from "../../services/firebase";
import {
  doc,
  getDoc,
  collection,
  getDocs,
  addDoc,
  serverTimestamp,
  orderBy,
  query,
} from "firebase/firestore";

export default function PatientDetails({ route, navigation }) {
  const { patientId } = route.params;

  const [patient, setPatient] = useState(null);
  const [vitals, setVitals] = useState([]);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadPatientData();
  }, []);

  const loadPatientData = async () => {
    try {
      // Patient info
      const patientRef = doc(db, "users", patientId);
      const patientSnap = await getDoc(patientRef);

      if (!patientSnap.exists()) {
        Alert.alert("Error", "Patient not found");
        return;
      }

      setPatient(patientSnap.data());

      // Vitals
      const vitalsRef = collection(db, "users", patientId, "vitals");
      const vitalsQuery = query(vitalsRef, orderBy("createdAt", "desc"));
      const vitalsSnap = await getDocs(vitalsQuery);

      const vitalsList = vitalsSnap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setVitals(vitalsList);

      // Notes
      const notesRef = collection(db, "users", patientId, "notes");
      const notesQuery = query(notesRef, orderBy("createdAt", "desc"));
      const notesSnap = await getDocs(notesQuery);

      const notesList = notesSnap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setNotes(notesList);
    } catch (error) {
      Alert.alert("Error", error.message);
    }

    setLoading(false);
  };

  const addNote = async () => {
    if (!note.trim()) {
      Alert.alert("Error", "Note cannot be empty");
      return;
    }

    setSubmitting(true);

    try {
      await addDoc(collection(db, "users", patientId, "notes"), {
        caregiverId: auth.currentUser.uid,
        note: note.trim(),
        createdAt: serverTimestamp(),
      });

      setNote("");
      loadPatientData();
    } catch (error) {
      Alert.alert("Error", error.message);
    }

    setSubmitting(false);
  };

  const renderVital = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.date}>
        {item.createdAt
          ? item.createdAt.toDate
            ? item.createdAt.toDate().toLocaleString()
            : new Date(item.createdAt).toLocaleString()
          : "No date"}
      </Text>
      <Text>❤️ Heart Rate: {item.heartRate}</Text>
      <Text>🩸 BP: {item.bloodPressure}</Text>
      <Text>🌡 Temperature: {item.temperature}</Text>
    </View>
  );

  const renderNote = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.date}>
        {item.createdAt?.toDate
          ? item.createdAt.toDate().toLocaleString()
          : "No date"}
      </Text>
      <Text>{item.note}</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Patient Details</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* PATIENT INFO */}
      <View style={styles.card}>
        <Text style={styles.name}>{patient.fullName}</Text>
        <Text>Email: {patient.email}</Text>
      </View>

      {/* VITALS */}
      <Text style={styles.section}>Vitals History</Text>
      {vitals.length === 0 ? (
        <Text>No vitals recorded</Text>
      ) : (
        <FlatList
          data={vitals}
          keyExtractor={(item) => item.id}
          renderItem={renderVital}
        />
      )}

      {/* NOTES */}
      <Text style={styles.section}>Caregiver Notes</Text>
      {notes.length === 0 ? (
        <Text>No notes yet</Text>
      ) : (
        <FlatList
          data={notes}
          keyExtractor={(item) => item.id}
          renderItem={renderNote}
        />
      )}

      {/* ADD NOTE */}
      <Text style={styles.section}>Add Note</Text>
      <TextInput
        style={styles.input}
        placeholder="Write a note..."
        value={note}
        onChangeText={setNote}
        multiline
      />

      <TouchableOpacity style={styles.btn} onPress={addNote}>
        <Text style={styles.btnText}>
          {submitting ? "Saving..." : "Save Note"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: "#f7f7f7",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  back: {
    color: "#007bff",
    fontWeight: "bold",
    width: 60,
  },
  title: {
    flex: 1,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "bold",
  },
  name: {
    fontSize: 18,
    fontWeight: "bold",
  },
  section: {
    fontSize: 16,
    fontWeight: "bold",
    marginVertical: 10,
  },
  card: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },
  date: {
    fontWeight: "bold",
    marginBottom: 5,
  },
  input: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    height: 90,
    marginBottom: 10,
  },
  btn: {
    backgroundColor: "#007bff",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  btnText: {
    color: "#fff",
    fontWeight: "bold",
  },
}); 
``