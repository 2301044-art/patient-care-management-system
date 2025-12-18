import React from "react";
import { createStackNavigator } from "@react-navigation/stack";

import CaregiverDashboard from "../screens/caregiver/CaregiverDashboard";
import PatientDetails from "../screens/caregiver/PatientDetails";
import LoginScreen from "../screens/auth/LoginScreen";

const Stack = createStackNavigator();

export default function CaregiverNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="CaregiverDashboard"
        component={CaregiverDashboard}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PatientDetails"
        component={PatientDetails}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="LoginScreen"
        component={LoginScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}
