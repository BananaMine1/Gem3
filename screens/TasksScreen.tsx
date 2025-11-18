import React, { useState, useEffect } from "react";
import { StyleSheet, View, Pressable, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  FadeInDown,
} from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { ThemedText } from "@/components/ThemedText";
import { Spacing, Colors, Typography, BorderRadius } from "@/constants/theme";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { GlassCard } from "@/components/GlassCard";
import { storage } from "@/utils/storage";
import { calculateCurrentDay, getTasksForDay } from "@/utils/dateHelpers";
import { Task } from "@/types";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function TaskItem({
  task,
  onToggle,
  onDelete,
}: {
  task: Task;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);
  const checkScale = useSharedValue(task.completed ? 1 : 0);

  const pan = Gesture.Pan()
    .onUpdate((event) => {
      if (event.translationX < 0) {
        translateX.value = Math.max(event.translationX, -100);
      }
    })
    .onEnd((event) => {
      if (event.translationX < -70 || event.velocityX < -500) {
        translateX.value = withTiming(-400);
        opacity.value = withTiming(0, {}, () => {
          runOnJS(onDelete)();
        });
        if (Platform.OS === "ios") {
          runOnJS(Haptics.notificationAsync)(
            Haptics.NotificationFeedbackType.Warning,
          );
        }
      } else {
        translateX.value = withSpring(0);
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: opacity.value,
  }));

  const checkAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
    opacity: checkScale.value,
  }));

  const handleToggle = () => {
    if (Platform.OS === "ios") {
      runOnJS(Haptics.notificationAsync)(
        Haptics.NotificationFeedbackType.Success,
      );
    }

    if (!task.completed) {
      checkScale.value = withSpring(1.2, { damping: 10, stiffness: 200 });
      setTimeout(() => {
        checkScale.value = withSpring(1);
      }, 150);
    } else {
      checkScale.value = withTiming(0, { duration: 150 });
    }

    onToggle();
  };

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.taskContainer, animatedStyle]}>
        <AnimatedPressable
          onPress={handleToggle}
          style={({ pressed }) => [
            styles.taskContent,
            pressed && styles.taskPressed,
          ]}
        >
          <View
            style={[styles.checkbox, task.completed && styles.checkboxChecked]}
          >
            <Animated.View style={checkAnimatedStyle}>
              <Feather
                name="check"
                size={18}
                color={Colors.light.textOnPeach}
              />
            </Animated.View>
          </View>

          <View style={styles.taskInfo}>
            <ThemedText
              style={[
                styles.taskTitle,
                task.completed && styles.taskTitleCompleted,
              ]}
            >
              {task.title}
            </ThemedText>
            {task.description && (
              <ThemedText style={styles.taskDescription}>
                {task.description}
              </ThemedText>
            )}
          </View>
        </AnimatedPressable>
      </Animated.View>
    </GestureDetector>
  );
}

export default function TasksScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [showAllTasks, setShowAllTasks] = useState(false);
  const [currentDay, setCurrentDay] = useState(1);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    const loadedTasks = await storage.getTasks();
    const progress = await storage.getUserProgress();
    const day = calculateCurrentDay(progress.startDate);
    setCurrentDay(day);
    setAllTasks(loadedTasks);

    const todaysTasks = getTasksForDay(loadedTasks, day);
    setTasks(todaysTasks);
  };

  const handleToggleTask = async (taskId: string) => {
    const updatedAllTasks = allTasks.map((task) =>
      task.id === taskId ? { ...task, completed: !task.completed } : task,
    );
    setAllTasks(updatedAllTasks);
    await storage.saveTasks(updatedAllTasks);

    const todaysTasks = getTasksForDay(updatedAllTasks, currentDay);
    setTasks(todaysTasks);

    const progress = await storage.getUserProgress();
    const completedIds = updatedAllTasks
      .filter((t) => t.completed)
      .map((t) => t.id);
    await storage.saveUserProgress({
      ...progress,
      completedTasks: completedIds,
    });
  };

  const handleDeleteTask = async (taskId: string) => {
    const updatedAllTasks = allTasks.filter((task) => task.id !== taskId);
    setAllTasks(updatedAllTasks);
    await storage.saveTasks(updatedAllTasks);

    const todaysTasks = getTasksForDay(updatedAllTasks, currentDay);
    setTasks(todaysTasks);
  };

  const displayTasks = showAllTasks ? allTasks : tasks;
  const incompleteTasks = displayTasks.filter((t) => !t.completed);
  const completedTasks = displayTasks.filter((t) => t.completed);

  return (
    <ScreenScrollView>
      <View style={styles.content}>
        <View style={styles.header}>
          <ThemedText style={styles.title}>My Tasks</ThemedText>
          <ThemedText style={styles.subtitle}>
            {showAllTasks
              ? `${incompleteTasks.length} of ${allTasks.length} tasks remaining`
              : `${incompleteTasks.length} tasks for today`}
          </ThemedText>
        </View>

        {!showAllTasks && allTasks.length > tasks.length && (
          <Pressable
            onPress={() => {
              if (Platform.OS === "ios") {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
              setShowAllTasks(true);
            }}
            style={styles.expandButton}
          >
            <ThemedText style={styles.expandText}>See All Tasks</ThemedText>
            <Feather
              name="chevron-down"
              size={20}
              color={Colors.light.peach500}
            />
          </Pressable>
        )}

        {showAllTasks && (
          <Pressable
            onPress={() => {
              if (Platform.OS === "ios") {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
              setShowAllTasks(false);
            }}
            style={styles.expandButton}
          >
            <ThemedText style={styles.expandText}>
              Show Today's Tasks
            </ThemedText>
            <Feather
              name="chevron-up"
              size={20}
              color={Colors.light.peach500}
            />
          </Pressable>
        )}

        {incompleteTasks.length > 0 && (
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Today</ThemedText>
            {incompleteTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={() => handleToggleTask(task.id)}
                onDelete={() => handleDeleteTask(task.id)}
              />
            ))}
          </View>
        )}

        {completedTasks.length > 0 && (
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Completed</ThemedText>
            {completedTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={() => handleToggleTask(task.id)}
                onDelete={() => handleDeleteTask(task.id)}
              />
            ))}
          </View>
        )}

        {tasks.length === 0 && (
          <GlassCard>
            <ThemedText style={styles.emptyText}>
              You're all caught up! New daily tasks will appear here tomorrow to
              support your journey.
            </ThemedText>
          </GlassCard>
        )}
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.md,
  },
  header: {
    marginBottom: Spacing.md,
    alignItems: "center",
  },
  title: {
    ...Typography.h1,
    color: Colors.light.text,
    textAlign: "center",
  },
  subtitle: {
    ...Typography.bodyLarge,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xs,
    textAlign: "center",
  },
  section: {
    gap: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.light.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  taskContainer: {
    marginBottom: Spacing.sm,
  },
  taskContent: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.glass,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.light.glassBorder,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  taskPressed: {
    transform: [{ scale: 0.98 }],
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Colors.light.peach300,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: Colors.light.peach500,
    borderColor: Colors.light.peach500,
  },
  taskInfo: {
    flex: 1,
  },
  taskTitle: {
    ...Typography.body,
    color: Colors.light.text,
    fontWeight: "600",
  },
  taskTitleCompleted: {
    textDecorationLine: "line-through",
    color: Colors.light.textTertiary,
  },
  taskDescription: {
    ...Typography.bodySmall,
    color: Colors.light.textSecondary,
    marginTop: Spacing.xs,
  },
  emptyText: {
    ...Typography.body,
    color: Colors.light.textSecondary,
    textAlign: "center",
  },
  expandButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
    padding: Spacing.md,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.light.glass,
    borderWidth: 1.5,
    borderColor: Colors.light.glassBorder,
    marginBottom: Spacing.md,
  },
  expandText: {
    ...Typography.button,
    fontSize: 14,
    color: Colors.light.peach500,
  },
});
