import React from "react";
import { createStackNavigator } from "@react-navigation/stack";

import DoctorDashboard from "../screens/doctor/DoctorDashboard";
import LoginScreen from "../screens/auth/LoginScreen";
import EmergencyHistoryScreen from "../screens/doctor/EmergencyHistoryScreen";

const Stack = createStackNavigator();

export default function DoctorNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false, 
      }}
    >
      {/* Main Dashboard */}
      <Stack.Screen
        name="DoctorDashboard"
        component={DoctorDashboard}
      />
      <Stack.Screen
        name="LoginScreen"
        component={LoginScreen}
      />
      <Stack.Screen
        name="EmergencyHistoryScreen"
        component={EmergencyHistoryScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
    
  );
}
