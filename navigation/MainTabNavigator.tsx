import React, { useState, useEffect } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useFocusEffect } from "@react-navigation/native";
import HomeScreen from "@/screens/HomeScreen";
import TasksScreen from "@/screens/TasksScreen";
import ChatScreen from "@/screens/ChatScreen";
import JournalScreen from "@/screens/JournalScreen";
import ScriptsScreen from "@/screens/ScriptsScreen";
import InsightsScreen from "@/screens/InsightsScreen";
import SettingsScreen from "@/screens/SettingsScreen";
import ProgramsScreen from "@/screens/ProgramsScreen";
import CoParentingScreen from "@/screens/CoParentingScreen";
import CommunityScreen from "@/screens/CommunityScreen";
import { FloatingDock } from "@/components/FloatingDock";
import { getCommonScreenOptions } from "@/navigation/screenOptions";
import { storage } from "@/utils/storage";

export type MainTabParamList = {
  Home: undefined;
  Tasks: undefined;
  Chat: undefined;
  Journal: undefined;
  Scripts: undefined;
  // Hidden screens - accessible from Home
  Programs: undefined;
  CoParenting: undefined;
  Community: undefined;
  Insights: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabNavigator() {
  const [incompleteTaskCount, setIncompleteTaskCount] = useState(0);

  const loadTaskCount = async () => {
    const tasks = await storage.getTasks();
    const incomplete = tasks.filter((task) => !task.completed).length;
    setIncompleteTaskCount(incomplete);
  };

  useEffect(() => {
    loadTaskCount();
    // Refresh every 5 seconds when app is active
    const interval = setInterval(loadTaskCount, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <Tab.Navigator
        initialRouteName="Home"
        tabBar={() => null} // Hide default tab bar
        screenOptions={getCommonScreenOptions()}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            headerShown: false,
          }}
        />
        <Tab.Screen
          name="Tasks"
          component={TasksScreen}
          options={{
            headerShown: false,
          }}
        />
        <Tab.Screen
          name="Chat"
          component={ChatScreen}
          options={{
            headerShown: false,
          }}
        />
        <Tab.Screen
          name="Journal"
          component={JournalScreen}
          options={{
            headerShown: false,
          }}
        />
        <Tab.Screen
          name="Scripts"
          component={ScriptsScreen}
          options={{
            headerShown: false,
          }}
        />
        {/* Hidden screens - accessible from Home */}
        <Tab.Screen
          name="Programs"
          component={ProgramsScreen}
          options={{
            headerShown: false,
            tabBarButton: () => null,
          }}
        />
        <Tab.Screen
          name="CoParenting"
          component={CoParentingScreen}
          options={{
            headerShown: false,
            tabBarButton: () => null,
          }}
        />
        <Tab.Screen
          name="Community"
          component={CommunityScreen}
          options={{
            headerShown: false,
            tabBarButton: () => null,
          }}
        />
        <Tab.Screen
          name="Insights"
          component={InsightsScreen}
          options={{
            headerShown: false,
            tabBarButton: () => null,
          }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{
            headerShown: false,
            tabBarButton: () => null,
          }}
        />
      </Tab.Navigator>
      <FloatingDock />
    </>
  );
}
