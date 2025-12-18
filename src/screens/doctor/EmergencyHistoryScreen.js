import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from "react-native";
import { collection, getDocs, query, where, orderBy } from "firebase/firestore";
import { db } from "../../services/firebase";

export default function EmergencyHistoryScreen({ route, navigation }) {
  const { patientId } = route.params || {};
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEmergencyHistory();
  }, []);

  const fetchEmergencyHistory = async () => {
    setLoading(true);
    try {
      let q;
      if (patientId) {
        // Fetch emergencies for a specific patient
        q = query(
          collection(db, "emergencies"),
          where("patientId", "==", patientId),
          orderBy("createdAt", "desc")
        );
      } else {
        // Fetch all emergencies
        q = query(collection(db, "emergencies"), orderBy("createdAt", "desc"));
      }

      const snapshot = await getDocs(q);
      const list = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));

      setEmergencies(list);
    } catch (error) {
      Alert.alert("Error", error.message);
      console.log(error);
    }
    setLoading(false);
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
      {/* Back Button */}
      <TouchableOpacity
        style={styles.backBtn}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backBtnText}>← Back to Dashboard</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Emergency History</Text>

      {emergencies.length === 0 ? (
        <Text style={{ textAlign: "center", marginTop: 20 }}>
          No emergencies found
        </Text>
      ) : (
        <FlatList
          data={emergencies}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={{ fontWeight: "bold" }}>Patient ID: {item.patientId}</Text>
              <Text>Triggered By: {item.triggeredBy}</Text>
              <Text>Status: {item.status}</Text>
              {item.createdAt?.toDate && (
                <Text>Created At: {item.createdAt.toDate().toLocaleString()}</Text>
              )}
              {item.resolvedAt?.toDate && (
                <Text>Resolved At: {item.resolvedAt.toDate().toLocaleString()}</Text>
              )}
            </View>
          )}
        />
      )}
    </View>
  );
}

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
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginVertical: 10,
    textAlign: "center",
  },
  card: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },
  backBtn: {
    padding: 8,
    marginBottom: 10,
    alignSelf: "flex-start",
    backgroundColor: "#007bff",
    borderRadius: 6,
  },
  backBtnText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
