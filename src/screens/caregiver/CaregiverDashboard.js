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

import { auth, db } from "../../services/firebase";
import {
  collection,
  getDocs,
  updateDoc,
  doc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  addDoc,
} from "firebase/firestore";

import AppHeader from "../../components/AppHeader";

export default function CaregiverDashboard({ navigation }) {
  const caregiverId = auth.currentUser?.uid;
  if (!caregiverId) return null;

  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCaregiverData();
  }, []);

  const fetchCaregiverData = async () => {
    setLoading(true);
    try {
      const patientsSnap = await getDocs(
        query(collection(db, "users"), where("caregiverId", "==", caregiverId))
      );

      let patientList = [];

      for (let patientDoc of patientsSnap.docs) {
        const patientId = patientDoc.id;
        const patientData = patientDoc.data();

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

        const instructionsSnap = await getDocs(
          query(
            collection(db, "users", patientId, "instructions"),
            orderBy("createdAt", "desc")
          )
        );

        const instructions = instructionsSnap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));

        const emergencySnap = await getDocs(
          query(
            collection(db, "emergencies"),
            where("patientId", "==", patientId),
            where("status", "==", "Active")
          )
        );

        patientList.push({
          patientId,
          patientName: patientData.fullName,
          latestVitals,
          instructions,
          hasActiveEmergency: !emergencySnap.empty,
          activeEmergencyId: emergencySnap.empty
            ? null
            : emergencySnap.docs[0].id,
        });
      }

      setPatients(patientList);
    } catch (error) {
      Alert.alert("Error", error.message);
    }
    setLoading(false);
  };

  const triggerEmergency = async (patientId, patientName) => {
    Alert.alert("Emergency", `Trigger emergency for ${patientName}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Confirm",
        style: "destructive",
        onPress: async () => {
          await addDoc(collection(db, "emergencies"), {
            patientId,
            caregiverId,
            triggeredBy: "Caregiver",
            status: "Active",
            createdAt: serverTimestamp(),
          });
          fetchCaregiverData();
        },
      },
    ]);
  };

  const resolveEmergency = async (emergencyId) => {
    await updateDoc(doc(db, "emergencies", emergencyId), {
      status: "Resolved",
      resolvedAt: serverTimestamp(),
    });
    fetchCaregiverData();
  };

  const markCompleted = async (patientId, instructionId) => {
    await updateDoc(
      doc(db, "users", patientId, "instructions", instructionId),
      {
        status: "Completed",
        completedAt: serverTimestamp(),
      }
    );
    fetchCaregiverData();
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <>
      <AppHeader title="Caregiver Dashboard" navigation={navigation} />

      <View style={styles.container}>
        <Text style={styles.subHeader}>Assigned Patients</Text>

        <FlatList
          data={patients}
          keyExtractor={(item) => item.patientId}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.name}>{item.patientName}</Text>

              {item.hasActiveEmergency && (
                <Text style={styles.emergencyText}>
                  🚨 ACTIVE EMERGENCY
                </Text>
              )}

              {item.latestVitals ? (
                <View style={styles.vitalsBox}>
                  <Text style={styles.vitalsText}>❤️ HR: {item.latestVitals.heartRate}</Text>
                  <Text style={styles.vitalsText}>🩸 BP: {item.latestVitals.bloodPressure}</Text>
                  <Text style={styles.vitalsText}>🌡 Temp: {item.latestVitals.temperature}</Text>
                </View>
              ) : (
                <Text style={styles.mutedText}>No vitals recorded yet</Text>
              )}

              {item.instructions.length === 0 ? (
                <Text style={styles.mutedText}>No instructions from doctor</Text>
              ) : (
                item.instructions.map((instr) => (
                  <View key={instr.id} style={styles.instructionBox}>
                    <Text style={styles.instructionText}>
                      {instr.instruction}
                    </Text>

                    <Text style={styles.statusText}>
                      Status:{" "}
                      <Text
                        style={{
                          color:
                            instr.status === "Completed"
                              ? "#16a34a"
                              : "#f59e0b",
                          fontWeight: "bold",
                        }}
                      >
                        {instr.status || "Pending"}
                      </Text>
                    </Text>

                    {instr.status !== "Completed" && (
                      <TouchableOpacity
                        style={styles.btn}
                        onPress={() =>
                          markCompleted(item.patientId, instr.id)
                        }
                      >
                        <Text style={styles.btnText}>Mark Completed</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                ))
              )}

              {!item.hasActiveEmergency ? (
                <TouchableOpacity
                  style={[styles.btn, styles.emergencyBtn]}
                  onPress={() =>
                    triggerEmergency(item.patientId, item.patientName)
                  }
                >
                  <Text style={styles.btnText}>Trigger Emergency</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[styles.btn, styles.resolveBtn]}
                  onPress={() => resolveEmergency(item.activeEmergencyId)}
                >
                  <Text style={styles.btnText}>Resolve Emergency</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#6c6a6a75", 
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  subHeader: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#353535ff",
    textAlign: "left",
    marginBottom: 10,
  },
  card: {
    backgroundColor: "#1e293b",
    padding: 20,
    borderRadius: 18,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: "#38bdf8",
  },
  name: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#f8fafc",
    alignSelf: "center",
    marginBottom: 6,
  },
  emergencyText: {
    backgroundColor: "#7f1d1d",
    color: "#fecaca",
    padding: 10,
    borderRadius: 10,
    fontWeight: "bold",
    marginVertical: 10,
  },
  vitalsBox: {
    backgroundColor: "#b6b6b6ff",
    padding: 12,
    borderRadius: 12,
    marginVertical: 10,
  },
  vitalsText: {
    color: "#000000ff",
    fontSize: 18,
    fontWeight: "600",
  },
  instructionBox: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#334155",
  },
  instructionText: {
    color: "#ffffffff",
    fontSize: 20,
    marginBottom: 4,
  },
  statusText: {
    color: "#cbd5f5",
    fontSize: 16,
  },
  mutedText: {
    color: "#94a3b8",
    fontStyle: "italic",
  },
  btn: {
    backgroundColor: "#2563eb",
    padding: 12,
    borderRadius: 10,
    marginTop: 10,
    alignItems: "center",
  },
  emergencyBtn: {
    backgroundColor: "#dc2626",
  },
  resolveBtn: {
    backgroundColor: "#16a34a",
  },
  btnText: {
    color: "#ffffff",
    fontWeight: "bold",
  },
});
