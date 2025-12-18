import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";

import { auth, db } from "../../services/firebase";
import {
  doc,
  getDoc,
  collection,
  getDocs,
  query,
  orderBy,
  where,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

import AppHeader from "../../components/AppHeader";

export default function PatientDashboard({ navigation }) {
  const patientId = auth.currentUser?.uid;
  if (!patientId) return null;

  const [caregiver, setCaregiver] = useState(null);
  const [doctor, setDoctor] = useState(null);
  const [vitals, setVitals] = useState([]);
  const [notes, setNotes] = useState([]);
  const [instructions, setInstructions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasActiveEmergency, setHasActiveEmergency] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const patientSnap = await getDoc(doc(db, "users", patientId));
      if (!patientSnap.exists()) return;

      const patient = patientSnap.data();

      if (patient.caregiverId) {
        const cg = await getDoc(doc(db, "users", patient.caregiverId));
        cg.exists() && setCaregiver(cg.data());
      }

      if (patient.doctorId) {
        const dr = await getDoc(doc(db, "users", patient.doctorId));
        dr.exists() && setDoctor(dr.data());
      }

      const vitalsSnap = await getDocs(
        query(
          collection(db, "users", patientId, "vitals"),
          orderBy("createdAt", "desc")
        )
      );
      setVitals(vitalsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

      const notesSnap = await getDocs(
        query(
          collection(db, "users", patientId, "notes"),
          orderBy("createdAt", "desc")
        )
      );
      setNotes(notesSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

      const instrSnap = await getDocs(
        query(
          collection(db, "users", patientId, "instructions"),
          orderBy("createdAt", "desc")
        )
      );
      setInstructions(instrSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

      const emergencySnap = await getDocs(
        query(
          collection(db, "emergencies"),
          where("patientId", "==", patientId),
          where("status", "==", "Active")
        )
      );
      setHasActiveEmergency(!emergencySnap.empty);
    } catch (e) {
      console.log(e);
    }

    setLoading(false);
  };

  const triggerEmergency = async () => {
    Alert.alert(
      "Emergency Alert",
      "Are you sure you want to trigger an emergency?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          style: "destructive",
          onPress: async () => {
            await addDoc(collection(db, "emergencies"), {
              patientId,
              caregiverId: null,
              doctorId: null,
              triggeredBy: "Patient",
              status: "Active",
              createdAt: serverTimestamp(),
              resolvedAt: null,
            });

            Alert.alert("Emergency Sent", "Help is on the way.");
            setHasActiveEmergency(true);
          },
        },
      ]
    );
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
      <AppHeader title="Patient Dashboard" navigation={navigation} />

      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* EMERGENCY BUTTON */}
        <TouchableOpacity
          disabled={hasActiveEmergency}
          onPress={triggerEmergency}
          style={[
            styles.emergencyBtn,
            hasActiveEmergency && styles.emergencyDisabled,
          ]}
        >
          <Text style={styles.emergencyText}>
            {hasActiveEmergency ? "🚨 EMERGENCY ACTIVE" : "🚨 EMERGENCY"}
          </Text>
        </TouchableOpacity>

        {/* CAREGIVER */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Assigned Caregiver</Text>
          {caregiver ? (
            <>
              <Text style={styles.name}>{caregiver.fullName}</Text>
              <Text style={styles.mutedText}>{caregiver.email}</Text>
            </>
          ) : (
            <Text style={styles.mutedText}>Not assigned</Text>
          )}
        </View>

        {/* DOCTOR */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Assigned Doctor</Text>
          {doctor ? (
            <>
              <Text style={styles.name}>{doctor.fullName}</Text>
              <Text style={styles.mutedText}>{doctor.email}</Text>
            </>
          ) : (
            <Text style={styles.mutedText}>Not assigned</Text>
          )}
        </View>

        {/* INSTRUCTIONS */}
        <Text style={styles.subHeader}>Doctor Instructions</Text>
        {instructions.length === 0 ? (
          <Text style={styles.mutedText}>No instructions yet</Text>
        ) : (
          instructions.map((item) => (
            <View key={item.id} style={styles.card}>
              <Text style={styles.instructionText}>{item.instruction}</Text>
              <Text style={styles.statusText}>
                Status:{" "}
                <Text
                  style={{
                    color:
                      item.status === "Completed" ? "#16a34a" : "#f59e0b",
                    fontWeight: "bold",
                  }}
                >
                  {item.status || "Pending"}
                </Text>
              </Text>
            </View>
          ))
        )}

        {/* VITALS */}
        <Text style={styles.subHeader}>Vitals History</Text>
        {vitals.length === 0 ? (
          <Text style={styles.mutedText}>No vitals recorded</Text>
        ) : (
          vitals.map((item) => (
            <View key={item.id} style={styles.card}>
              <Text style={styles.mutedText}>
                {item.createdAt?.toDate
                  ? item.createdAt.toDate().toLocaleString()
                  : ""}
              </Text>
              <View style={styles.vitalsBox}>
                <Text style={styles.vitalsText}>❤️ HR: {item.heartRate}</Text>
                <Text style={styles.vitalsText}>🩸 BP: {item.bloodPressure}</Text>
                <Text style={styles.vitalsText}>🌡 Temp: {item.temperature}</Text>
              </View>
            </View>
          ))
        )}

        {/* NOTES */}
        <Text style={styles.subHeader}>Caregiver Notes</Text>
        {notes.length === 0 ? (
          <Text style={styles.mutedText}>No notes yet</Text>
        ) : (
          notes.map((n) => (
            <View key={n.id} style={styles.card}>
              <Text style={styles.instructionText}>{n.note}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: "#e3e3e3b6",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  subHeader: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#e5e7eb",
    marginVertical: 10,
  },

  card: {
    backgroundColor: "#6c6a6a75",
    padding: 20,
    borderRadius: 30,
    marginBottom: 5,
    borderWidth: 2,
    borderColor: "#000000ff",
  },

  cardTitle: {
    fontSize: 17, 
    fontWeight: "bold",
    color: "#000000ff",
    marginBottom: 6,
  },

  name: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#000000ff",
  },

  mutedText: {
    color: "#4c4b4bff",
    fontStyle: "italic",
  },

  vitalsBox: {
    backgroundColor: "#6c6a6a75",
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
  },

  vitalsText: {
    color: "#000000",
    fontSize: 18,
    fontWeight: "600",
  },

  emergencyBtn: {
    backgroundColor: "#dc2626",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 20,
  },

  emergencyDisabled: {
    backgroundColor: "#7f1d1d",
  },

  emergencyText: {
    color: "#fecaca",
    fontWeight: "bold",
    fontSize: 18,
  },

  instructionText: {
    color: "#333232ff",
    fontSize: 18,
    fontWeight: "bold",
  },

  statusText: {
    marginTop: 4,
    fontSize: 16,
    color: "#000000ff",
  },
});
