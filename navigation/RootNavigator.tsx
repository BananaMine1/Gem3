import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabNavigator from "./MainTabNavigator";
import ProgramDetailScreen from "@/screens/ProgramDetailScreen";
import PaywallScreen from "@/screens/PaywallScreen";

export type RootStackParamList = {
  MainTabs: undefined;
  ProgramDetail: { programId: string };
  Paywall: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen 
        name="ProgramDetail" 
        component={ProgramDetailScreen} 
        options={{ presentation: 'card' }}
      />
      <Stack.Screen 
        name="Paywall" 
        component={PaywallScreen} 
        options={{ presentation: 'modal' }}
      />
    </Stack.Navigator>
  );
}
