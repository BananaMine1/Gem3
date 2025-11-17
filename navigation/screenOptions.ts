import { Platform } from "react-native";
import { BottomTabNavigationOptions } from "@react-navigation/bottom-tabs";
import { Colors } from "@/constants/theme";

export const getCommonScreenOptions = (): BottomTabNavigationOptions => ({
  headerTitleAlign: "left",
  headerTransparent: true,
  headerBlurEffect: "light",
  headerTintColor: Colors.light.text,
  headerStyle: {
    backgroundColor: Platform.select({
      ios: undefined,
      android: "transparent",
    }),
  },
  headerShadowVisible: false,
  tabBarShowLabel: false,
  contentStyle: {
    backgroundColor: Colors.light.backgroundRoot,
  },
});
