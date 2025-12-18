import React from "react";
import { createStackNavigator } from "@react-navigation/stack";

import PatientDashboard from "../screens/patient/PatientDashboard";
import AddVitalsScreen from "../screens/patient/AddVitalsScreen";
import LoginScreen from "../screens/auth/LoginScreen";

const Stack = createStackNavigator();

export default function PatientNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="PatientDashboard"
      screenOptions={{ headerShown: false }}
    >
      {/* Patient Dashboard */}
      <Stack.Screen
        name="PatientDashboard"
        component={PatientDashboard}
      />
      {/* Add Vitals Screen */}
      <Stack.Screen
        name="AddVitals"
        component={AddVitalsScreen}
      />
      <Stack.Screen
        name="LoginScreen"
        component={LoginScreen}
      />
    </Stack.Navigator>
  );
}
