import { useEffect } from "react";
import { View, Text, ActivityIndicator, StyleSheet, TouchableOpacity } from "react-native";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../../services/firebase";

export default function RegisterComplete({ route, navigation }) {
  const { fullName, email, password, role } = route.params;

  useEffect(() => {
    const createAccount = async () => {
      try {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

        const uid = userCredential.user.uid;

        await setDoc(doc(db, "users", uid), {
          fullName,
          email,
          role,
          approved: false,
          rejected: false,
          createdAt: new Date(),
        });

        await auth.signOut();

      } catch (error) {
        alert(error.message);
        navigation.replace("Register");
      }
    };

    createAccount();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.success}>Account created successfully!</Text>
      <Text style={styles.message}>
        Please wait for admin approval before logging in.
      </Text>

      <ActivityIndicator size="large" color="#007bff" />

      <TouchableOpacity
        style={styles.backBtn}
        onPress={() => navigation.replace("LoginScreen")}
      >
        <Text style={styles.backText}>← Back to Login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  success: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
  },
  message: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 30,
    color: "#555",
  },
  backBtn: {
    marginTop: 30,
  },
  backText: {
    color: "#007bff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
