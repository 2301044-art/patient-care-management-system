import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";

import { auth, db } from "../../services/firebase";
import {
  collection,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

import AppHeader from "../../components/AppHeader";

export default function DoctorDashboard({ navigation }) {
  const doctorId = auth.currentUser?.uid;
  if (!doctorId) return null;

  const [patients, setPatients] = useState([]);
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [heartRate, setHeartRate] = useState("");
  const [bloodPressure, setBloodPressure] = useState("");
  const [temperature, setTemperature] = useState("");
  const [instruction, setInstruction] = useState("");

  useEffect(() => {
    fetchPatients();
    fetchEmergencies();
  }, []);

  /* ========================= FETCH PATIENTS ========================= */
  const fetchPatients = async () => {
    setLoading(true);
    try {
      const snapshot = await getDocs(
        query(collection(db, "users"), where("doctorId", "==", doctorId))
      );

      let list = [];

      for (let docSnap of snapshot.docs) {
        const patientId = docSnap.id;
        const patientData = docSnap.data();

        const vitalsSnap = await getDocs(
          query(
            collection(db, "users", patientId, "vitals"),
            orderBy("createdAt", "desc"),
            limit(1)
          )
        );

        const latestVitals = vitalsSnap.empty
          ? null
          : vitalsSnap.docs[0].data();

        const instrSnap = await getDocs(
          query(
            collection(db, "users", patientId, "instructions"),
            orderBy("createdAt", "desc")
          )
        );

        const instructions = instrSnap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));

        list.push({
          id: patientId,
          fullName: patientData.fullName,
          latestVitals,
          instructions,
        });
      }

      setPatients(list);
    } catch (error) {
      Alert.alert("Error", error.message);
    }
    setLoading(false);
  };

  /* ========================= FETCH ACTIVE EMERGENCIES ========================= */
const fetchEmergencies = async () => {
  try {
    const q = query(
      collection(db, "emergencies"),
      where("status", "==", "Active"), 
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);
    const list = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));
    setEmergencies(list);
  } catch (error) {
    console.log("Error fetching emergencies:", error);
  }
};
  /* ========================= SUBMIT VITALS ========================= */
  const submitVitals = async (patientId) => {
    if (!heartRate || !bloodPressure || !temperature) {
      Alert.alert("Error", "Fill all fields");
      return;
    }

    try {
      await addDoc(collection(db, "users", patientId, "vitals"), {
        heartRate,
        bloodPressure,
        temperature,
        createdAt: serverTimestamp(),
      });

      Alert.alert("Success", "Vitals added");
      setHeartRate("");
      setBloodPressure("");
      setTemperature("");
      setSelectedPatientId(null);
      fetchPatients();
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  /* ========================= SUBMIT INSTRUCTION ========================= */
  const submitInstruction = async (patientId) => {
    if (!instruction.trim()) {
      Alert.alert("Error", "Instruction cannot be empty");
      return;
    }

    try {
      await addDoc(collection(db, "users", patientId, "instructions"), {
        doctorId,
        instruction: instruction.trim(),
        status: "Pending",
        createdAt: serverTimestamp(),
      });

      Alert.alert("Success", "Instruction sent");
      setInstruction("");
      fetchPatients();
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  /* ========================= RESOLVE EMERGENCY (FIXED) ========================= */
  const resolveEmergency = async (id) => {
    try {
      // 🔥 INSTANT UI UPDATE
      setEmergencies((prev) => prev.filter((e) => e.id !== id));

      await updateDoc(doc(db, "emergencies", id), {
        doctorId,
        status: "Resolved",
        resolvedAt: serverTimestamp(),
      });
    } catch (error) {
      Alert.alert("Error", error.message);
      fetchEmergencies(); 
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <>
      <AppHeader title="Doctor Dashboard" navigation={navigation} />

      <FlatList
        data={patients}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.container}
        ListHeaderComponent={
          <>
            {/* ===== ACTIVE EMERGENCIES ===== */}
            <Text style={styles.subHeader}>Active Emergencies</Text>

            {emergencies.length === 0 ? (
              <Text style={{ textAlign: "center" }}>
                No active emergencies
              </Text>
            ) : (
              emergencies.map((item) => (
                <View
                  key={item.id}
                  style={[styles.card, { backgroundColor: "#ffe6e6" }]}
                >
                  <Text style={{ fontWeight: "bold" }}>
                    Patient ID: {item.patientId}
                  </Text>
                  <Text>Triggered By: {item.triggeredBy}</Text>

                  <TouchableOpacity
                    style={[styles.button, { backgroundColor: "green" }]}
                    onPress={() => resolveEmergency(item.id)}
                  >
                    <Text style={styles.btnText}>Mark Resolved</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}

            <TouchableOpacity
              style={[styles.button, { marginBottom: 20 }]}
              onPress={() => navigation.navigate("EmergencyHistoryScreen")}
            >
              <Text style={styles.btnText}>View Emergency History</Text>
            </TouchableOpacity>

            <Text style={styles.subHeader}>Assigned Patients</Text>
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.fullName}</Text>

            {item.latestVitals ? (
              <>
                <Text>❤️ HR: {item.latestVitals.heartRate}</Text>
                <Text>🩸 BP: {item.latestVitals.bloodPressure}</Text>
                <Text>🌡 Temp: {item.latestVitals.temperature}</Text>
              </>
            ) : (
              <Text style={{ fontStyle: "italic" }}>No vitals yet</Text>
            )}

            {selectedPatientId === item.id ? (
              <>
                <TextInput
                  placeholder="Heart Rate"
                  style={styles.input}
                  keyboardType="numeric"
                  value={heartRate}
                  onChangeText={setHeartRate}
                />
                <TextInput
                  placeholder="Blood Pressure"
                  style={styles.input}
                  value={bloodPressure}
                  onChangeText={setBloodPressure}
                />
                <TextInput
                  placeholder="Temperature"
                  style={styles.input}
                  keyboardType="numeric"
                  value={temperature}
                  onChangeText={setTemperature}
                />

                <TouchableOpacity
                  style={styles.button}
                  onPress={() => submitVitals(item.id)}
                >
                  <Text style={styles.btnText}>Submit Vitals</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => setSelectedPatientId(null)}>
                  <Text style={{ color: "red", textAlign: "center" }}>
                    Cancel
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                style={styles.button}
                onPress={() => setSelectedPatientId(item.id)}
              >
                <Text style={styles.btnText}>Add Vitals</Text>
              </TouchableOpacity>
            )}

            <Text style={styles.section}>Instructions</Text>

            {item.instructions.map((instr) => (
              <View key={instr.id} style={styles.instructionBox}>
                <Text>{instr.instruction}</Text>
                <Text>Status: {instr.status}</Text>
              </View>
            ))}

            <TextInput
              placeholder="Instruction for caregiver"
              style={styles.input}
              value={instruction}
              onChangeText={setInstruction}
            />
            <TouchableOpacity
              style={styles.button}
              onPress={() => submitInstruction(item.id)}
            >
              <Text style={styles.btnText}>Send Instruction</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </>
  );
}

/* ========================= STYLES ========================= */
const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#e3e3e3b6",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  subHeader: {
    fontSize: 18,
    marginVertical: 10,
    textAlign: "center",
  },
  card: {
    backgroundColor: "#6c6a6a75",
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
    borderColor: "#000000",
    borderWidth: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: "bold",
  },
  section: {
    marginTop: 10,
    fontWeight: "bold",
  },
  instructionBox: {
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginTop: 8,
  },
  button: {
    backgroundColor: "#007bff",
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: "center",
  },
  btnText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
