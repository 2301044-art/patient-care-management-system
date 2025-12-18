import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  SafeAreaView,
} from "react-native";

import { db } from "../../services/firebase";
import {
  collection,
  onSnapshot,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";

export default function AdminManageAssignments() {
  const [loading, setLoading] = useState(true);

  // Pending approval users
  const [pendingUsers, setPendingUsers] = useState([]);

  // For assignment view
  const [patients, setPatients] = useState([]);
  const [caregivers, setCaregivers] = useState([]);

  // Modal state for selecting caregiver for a specific patient
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);

  // Load pending users (real-time)
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "users"), (snapshot) => {
      const docs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setPendingUsers(docs.filter((u) => u.approved === false));
      setLoading(false);
    });

    return () => unsub();
  }, []);

  // Load patients and caregivers (one-time, refreshable)
  const loadPatientsAndCaregivers = async () => {
    setLoading(true);
    try {
      // Patients: role == "Patient"
      const usersRef = collection(db, "users");
      const patientsQ = query(usersRef, where("role", "==", "Patient"), orderBy("fullName", "asc"));
      const caregiversQ = query(usersRef, where("role", "==", "Caregiver"), orderBy("fullName", "asc"));

      const [patientsSnap, caregiversSnap] = await Promise.all([
        getDocs(patientsQ),
        getDocs(caregiversQ),
      ]);

      const patientsList = patientsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      const caregiversList = caregiversSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

      setPatients(patientsList);
      setCaregivers(caregiversList);
    } catch (err) {
      alert("Error loading lists: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatientsAndCaregivers();
  }, []);

  // Approve user (same as earlier)
  const approveUser = async (userId) => {
    try {
      await updateDoc(doc(db, "users", userId), {
        approved: true,
      });
      alert("User approved");
    } catch (err) {
      alert(err.message);
    }
  };

  // Reject user (delete)
  const rejectUser = async (userId) => {
    try {
      await deleteDoc(doc(db, "users", userId));
      alert("User rejected and deleted");
    } catch (err) {
      alert(err.message);
    }
  };

  // Open modal to assign caregiver to a patient
  const openAssignModal = (patient) => {
    setSelectedPatient(patient);
    setModalVisible(true);
  };

  // Assign caregiver to patient
  const assignCaregiver = async (caregiver) => {
    if (!selectedPatient) return;
    try {
      await updateDoc(doc(db, "users", selectedPatient.id), {
        caregiverId: caregiver.id,
        caregiverName: caregiver.fullName || caregiver.name || "",
        assignedAt: serverTimestamp(),
      });

      // Update local list quickly
      setPatients((prev) =>
        prev.map((p) => (p.id === selectedPatient.id ? { ...p, caregiverId: caregiver.id, caregiverName: caregiver.fullName || caregiver.name } : p))
      );

      alert(`Assigned ${caregiver.fullName || caregiver.name} to ${selectedPatient.fullName || selectedPatient.name}`);
    } catch (err) {
      alert("Error assigning caregiver: " + err.message);
    } finally {
      setModalVisible(false);
      setSelectedPatient(null);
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
    <SafeAreaView style={styles.container}>
      {/* PENDING APPROVALS */}
      <Text style={styles.header}>Admin • Pending Approvals</Text>
      {pendingUsers.length === 0 ? (
        <Text style={styles.emptyText}>No pending accounts.</Text>
      ) : (
        <FlatList
          data={pendingUsers}
          keyExtractor={(item) => item.id}
          style={styles.list}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.title}>{item.fullName || item.name || "No name"}</Text>
              <Text style={styles.sub}>Email: {item.email}</Text>
              <Text style={styles.sub}>Role: {item.role}</Text>

              <View style={styles.row}>
                <TouchableOpacity style={[styles.actionBtn, styles.approve]} onPress={() => approveUser(item.id)}>
                  <Text style={styles.actionText}>Approve</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.actionBtn, styles.reject]} onPress={() => rejectUser(item.id)}>
                  <Text style={styles.actionText}>Reject</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}

      {/* ASSIGNMENT SECTION */}
      <Text style={[styles.header, { marginTop: 12 }]}>Assign Caregivers to Patients</Text>

      {patients.length === 0 ? (
        <Text style={styles.emptyText}>No patients found.</Text>
      ) : caregivers.length === 0 ? (
        <Text style={styles.emptyText}>No caregivers found (create caregiver accounts first).</Text>
      ) : (
        <FlatList
          data={patients}
          keyExtractor={(item) => item.id}
          style={styles.list}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.title}>{item.fullName || item.name || "Unnamed Patient"}</Text>
              <Text style={styles.sub}>Email: {item.email}</Text>
              <Text style={styles.sub}>Current Caregiver: {item.caregiverName || "Not assigned"}</Text>

              <View style={styles.row}>
                <TouchableOpacity style={[styles.actionBtn, styles.assign]} onPress={() => openAssignModal(item)}>
                  <Text style={styles.actionText}>Assign Caregiver</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}

      {/* MODAL: Select a caregiver */}
      <Modal visible={modalVisible} animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <SafeAreaView style={styles.modalContainer}>
          <Text style={styles.modalHeader}>Select Caregiver for {selectedPatient?.fullName || selectedPatient?.name || ""}</Text>

          <FlatList
            data={caregivers}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.caregiverRow} onPress={() => assignCaregiver(item)}>
                <Text style={styles.caregiverName}>{item.fullName || item.name}</Text>
                <Text style={styles.caregiverEmail}>{item.email}</Text>
              </TouchableOpacity>
            )}
          />

          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: "#888", marginTop: 12 }]} onPress={() => setModalVisible(false)}>
            <Text style={styles.actionText}>Cancel</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

// ------------------- Styles -------------------
const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  header: { fontSize: 20, fontWeight: "700", marginBottom: 8 },
  list: { marginBottom: 16 },
  card: { backgroundColor: "#f9f9f9", padding: 12, borderRadius: 8, marginBottom: 10 },
  title: { fontSize: 16, fontWeight: "700" },
  sub: { fontSize: 13, color: "#444", marginTop: 4 },
  row: { flexDirection: "row", marginTop: 8, justifyContent: "flex-start" },
  actionBtn: { padding: 10, borderRadius: 8, marginRight: 8 },
  approve: { backgroundColor: "#28a745" },
  reject: { backgroundColor: "#dc3545" },
  assign: { backgroundColor: "#007bff" },
  actionText: { color: "#fff", fontWeight: "700" },
  emptyText: { color: "#666", marginVertical: 8 },

  modalContainer: { flex: 1, padding: 16, backgroundColor: "#fff" },
  modalHeader: { fontSize: 18, fontWeight: "700", marginBottom: 12 },
  caregiverRow: { padding: 12, borderBottomWidth: 1, borderBottomColor: "#eee" },
  caregiverName: { fontSize: 16, fontWeight: "600" },
  caregiverEmail: { fontSize: 13, color: "#666", marginTop: 4 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
});
