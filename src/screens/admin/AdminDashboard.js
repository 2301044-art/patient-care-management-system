import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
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

import AppHeader from "../../components/AppHeader";

export default function AdminDashboard({ navigation }) {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPendingUsers();
  }, []);

  const fetchPendingUsers = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, "users"),
        where("approved", "==", false),
        where("rejected", "==", false)
      );
      const snapshot = await getDocs(q);
      const users = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setPendingUsers(users);
    } catch (error) {
      Alert.alert("Error", error.message);
    }
    setLoading(false);
  };

  const approveUser = async (userId) => {
    try {
      await updateDoc(doc(db, "users", userId), {
        approved: true,
        rejected: false,
      });
      Alert.alert("Success", "User approved");
      fetchPendingUsers();
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  const rejectUser = async (userId) => {
    try {
      await updateDoc(doc(db, "users", userId), {
        approved: false,
        rejected: true,
      });
      Alert.alert("Success", "User rejected");
      fetchPendingUsers();
    } catch (error) {
      Alert.alert("Error", error.message);
    }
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
      <AppHeader title="Admin Dashboard" navigation={navigation} />

      <View style={styles.container}>
        <Text style={styles.subHeader}>Pending Accounts</Text>

        <TouchableOpacity
          style={styles.assignBtn}
          onPress={() => navigation.navigate("AdminAssignScreen")}
        >
          <Text style={styles.assignText}>Assign Caregiver & Doctor</Text>
        </TouchableOpacity>

        {pendingUsers.length === 0 ? (
          <Text style={styles.mutedText}>No pending accounts</Text>
        ) : (
          <FlatList
            data={pendingUsers}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Text style={styles.name}>{item.fullName}</Text>
                <Text style={styles.mutedText}>{item.email}</Text>
                <Text style={styles.mutedText}>Role: {item.role}</Text>

                <View style={{ flexDirection: "row", marginTop: 12 }}>
                  <TouchableOpacity
                    style={[styles.approveBtn, { backgroundColor: "#16a34a", flex: 1, marginRight: 5 }]}
                    onPress={() => approveUser(item.id)}
                  >
                    <Text style={styles.approveText}>Approve</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.approveBtn, { backgroundColor: "#dc2626", flex: 1, marginLeft: 5 }]}
                    onPress={() => rejectUser(item.id)}
                  >
                    <Text style={styles.approveText}>Reject</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#0f172a",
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
    backgroundColor: "#1e293b",
    padding: 20,
    borderRadius: 18,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: "#38bdf8",
  },

  name: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#f8fafc",
  },

  mutedText: {
    color: "#94a3b8",
    fontStyle: "italic",
    marginTop: 2,
  },

  approveBtn: {
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },

  approveText: {
    color: "#ffffff",
    fontWeight: "bold",
  },

  assignBtn: {
    backgroundColor: "#2563eb",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 20,
  },

  assignText: {
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: 16,
  },
});
