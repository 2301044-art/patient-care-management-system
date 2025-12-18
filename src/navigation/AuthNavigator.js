import React from "react";
import { createStackNavigator } from "@react-navigation/stack";

import LoginScreen from "../screens/auth/LoginScreen";
import RegisterScreen from "../screens/auth/RegisterScreen";
import RoleSelectionScreen from "../screens/auth/RoleSelectionScreen";
import RegisterComplete from "../screens/auth/RegisterComplete";

import PatientDashboard from "../screens/patient/PatientDashboard";
import CaregiverDashboard from "../screens/caregiver/CaregiverDashboard"; 
import DoctorDashboard from "../screens/doctor/DoctorDashboard";

import AdminDashboard from "../screens/admin/AdminDashboard";


const Stack = createStackNavigator();

export default function AuthNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="LoginScreen" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="RoleSelection" component={RoleSelectionScreen} />
      <Stack.Screen name="RegisterComplete" component={RegisterComplete} />

      <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
      <Stack.Screen name="PatientDashboard" component={PatientDashboard} />
      <Stack.Screen name="CaregiverDashboard" component={CaregiverDashboard} />
      <Stack.Screen name="DoctorDashboard" component={DoctorDashboard} />

    </Stack.Navigator>
  );
}
