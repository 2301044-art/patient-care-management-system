import React from "react";
import { createStackNavigator } from "@react-navigation/stack";
import AdminDashboard from "../screens/admin/AdminDashboard";
import AdminAssignScreen from "../screens/admin/AdminAssignScreen";
import LoginScreen from "../screens/auth/LoginScreen";

const Stack = createStackNavigator();

export default function AdminNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false, 
    
      }}
    >
      {/* MAIN DASHBOARD */}
      <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
      <Stack.Screen name="AdminAssignScreen" component={AdminAssignScreen} />
      <Stack.Screen name="LoginScreen" component={LoginScreen} />
    </Stack.Navigator>
  );
}
