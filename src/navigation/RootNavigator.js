import React, { useState, useEffect } from "react";
import { View, ActivityIndicator, Text, StyleSheet } from "react-native";

import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../services/firebase";

import AuthNavigator from "./AuthNavigator";
import AdminNavigator from "./AdminNavigator";
import CaregiverNavigator from "./CaregiverNavigator";
import DoctorNavigator from "./DoctorNavigator";

import PatientNavigator from "./PatientNavigator";

function PendingApproval() {
  return (
    <View style={styles.center}>
      <Text style={{ fontSize: 18, textAlign: "center" }}>
        Your account is pending admin approval. Please wait.
      </Text>
    </View>
  );
}

export default function RootNavigator() {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        const docRef = doc(db, "users", currentUser.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setUserData(docSnap.data());
        } else {
          setUserData(null);
        }
      } else {
        setUserData(null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
<ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  if (!user) {
    return <AuthNavigator />;
  }

  if (!userData) {
    return <AuthNavigator />;
  }

  if (!userData.approved) {
    return <PendingApproval />;
  }

  // Route based on role
  switch (userData.role) {
    case "Admin":
      return <AdminNavigator />;
    case "Patient":
      return <PatientNavigator />;
    case "Caregiver":
      return <CaregiverNavigator />;
    case "Doctor":
      return <DoctorNavigator />;
    default:
      return <AuthNavigator />;
  }
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
});

