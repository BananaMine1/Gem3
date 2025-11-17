import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import HomeScreen from "@/screens/HomeScreen";
import TasksScreen from "@/screens/TasksScreen";
import ChatScreen from "@/screens/ChatScreen";
import JournalScreen from "@/screens/JournalScreen";
import ScriptsScreen from "@/screens/ScriptsScreen";
import FloatingTabBar from "@/navigation/FloatingTabBar";
import { getCommonScreenOptions } from "@/navigation/screenOptions";

export type MainTabParamList = {
  Home: undefined;
  Tasks: undefined;
  Chat: undefined;
  Journal: undefined;
  Scripts: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      tabBar={(props) => <FloatingTabBar {...props} incompleteTasks={3} />}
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
          title: "My Tasks",
        }}
      />
      <Tab.Screen
        name="Chat"
        component={ChatScreen}
        options={{
          title: "AI Companion",
        }}
      />
      <Tab.Screen
        name="Journal"
        component={JournalScreen}
        options={{
          title: "Journal",
        }}
      />
      <Tab.Screen
        name="Scripts"
        component={ScriptsScreen}
        options={{
          title: "Conversation Scripts",
        }}
      />
    </Tab.Navigator>
  );
}
