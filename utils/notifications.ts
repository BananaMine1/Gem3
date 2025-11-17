import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function registerForPushNotificationsAsync(): Promise<
  string | undefined
> {
  let token;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF8552",
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.log("Failed to get push token for push notification!");
    return;
  }

  return token;
}

export async function scheduleDailyCheckInReminder() {
  await Notifications.cancelAllScheduledNotificationsAsync();

  // Schedule daily check-in at 9 AM
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Good morning! 🌅",
      body: "Take a moment for your daily check-in. How are you feeling today?",
      sound: true,
    },
    trigger: {
      hour: 9,
      minute: 0,
      repeats: true,
    },
  });
}

export async function scheduleEveningJournalReminder() {
  // Schedule evening journal prompt at 8 PM
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Evening reflection 🌙",
      body: "Take a few minutes to journal about your day. What went well?",
      sound: true,
    },
    trigger: {
      hour: 20,
      minute: 0,
      repeats: true,
    },
  });
}

export async function scheduleMilestoneNotification(
  milestone: number,
  type: "checkin" | "nocontact",
) {
  const messages = {
    checkin: {
      7: {
        title: "7-Day Streak! 🌱",
        body: "You've checked in for 7 days straight. You're building a powerful habit!",
      },
      30: {
        title: "30-Day Streak! 🌿",
        body: "One month of daily check-ins! Your consistency is inspiring.",
      },
      90: {
        title: "90-Day Streak! 🌳",
        body: "Three months of dedication! You've come so far on your healing journey.",
      },
    },
    nocontact: {
      7: {
        title: "7 Days No Contact! 🌱",
        body: "One week of maintaining healthy boundaries. You're doing great!",
      },
      30: {
        title: "30 Days No Contact! 🌿",
        body: "One month strong! Your commitment to healing is remarkable.",
      },
      90: {
        title: "90 Days No Contact! 🌳",
        body: "Three months of no contact! This is a major milestone in your journey.",
      },
    },
  };

  const message = messages[type][milestone as keyof typeof messages.checkin];
  if (!message) return;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: message.title,
      body: message.body,
      sound: true,
    },
    trigger: null, // Send immediately
  });
}

export async function cancelAllNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function getScheduledNotifications() {
  return await Notifications.getAllScheduledNotificationsAsync();
}
