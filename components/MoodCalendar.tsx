import React, { useState } from "react";
import { View, StyleSheet, Pressable, FlatList, Platform } from "react-native";
import {
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  format,
  isSameDay,
  isAfter,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
} from "date-fns";
import * as Haptics from "expo-haptics";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { GlassCard } from "@/components/GlassCard";
import { JournalEntry } from "@/types";
import {
  Colors,
  MoodColors,
  Spacing,
  Typography,
  BorderRadius,
} from "@/constants/theme";

interface MoodCalendarProps {
  entries: JournalEntry[];
  onDatePress: (date: Date, entry?: JournalEntry) => void;
}

const DAYS_OF_WEEK = ["S", "M", "T", "W", "T", "F", "S"];

export function MoodCalendar({ entries, onDatePress }: MoodCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({
    start: calendarStart,
    end: calendarEnd,
  });

  const getEntryForDate = (date: Date): JournalEntry | undefined => {
    return entries.find((entry) => isSameDay(new Date(entry.date), date));
  };

  const handlePreviousMonth = () => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const handleNextMonth = () => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const handleDayPress = (date: Date) => {
    const entry = getEntryForDate(date);
    const today = new Date();
    const isFuture = isAfter(date, today);

    if (isFuture) return;

    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    onDatePress(date, entry);
  };

  const renderDay = ({ item: date }: { item: Date }) => {
    const entry = getEntryForDate(date);
    const today = new Date();
    const isToday = isSameDay(date, today);
    const isFuture = isAfter(date, today);
    const isCurrentMonth = date.getMonth() === currentMonth.getMonth();

    const backgroundColor = entry ? MoodColors[entry.mood] : Colors.light.glass;

    return (
      <Pressable
        onPress={() => handleDayPress(date)}
        disabled={isFuture}
        style={[
          styles.dayCell,
          isToday && styles.todayCell,
          isFuture && styles.futureCell,
        ]}
      >
        <View
          style={[
            styles.dayContent,
            { backgroundColor },
            !isCurrentMonth && styles.otherMonthDay,
          ]}
        >
          <ThemedText
            style={[
              styles.dayText,
              !isCurrentMonth && styles.otherMonthText,
              isFuture && styles.futureText,
            ]}
          >
            {format(date, "d")}
          </ThemedText>
        </View>
      </Pressable>
    );
  };

  return (
    <GlassCard intensity="medium">
      <View style={styles.header}>
        <Pressable onPress={handlePreviousMonth} style={styles.navButton}>
          <Feather
            name="chevron-left"
            size={24}
            color={Colors.light.peach500}
          />
        </Pressable>

        <ThemedText style={styles.monthTitle}>
          {format(currentMonth, "MMMM yyyy")}
        </ThemedText>

        <Pressable onPress={handleNextMonth} style={styles.navButton}>
          <Feather
            name="chevron-right"
            size={24}
            color={Colors.light.peach500}
          />
        </Pressable>
      </View>

      <View style={styles.weekDaysRow}>
        {DAYS_OF_WEEK.map((day, index) => (
          <View key={index} style={styles.weekDayCell}>
            <ThemedText style={styles.weekDayText}>{day}</ThemedText>
          </View>
        ))}
      </View>

      <FlatList
        data={calendarDays}
        renderItem={renderDay}
        keyExtractor={(item) => item.toISOString()}
        numColumns={7}
        scrollEnabled={false}
        columnWrapperStyle={styles.row}
      />
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.lg,
  },
  navButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: BorderRadius.sm,
  },
  monthTitle: {
    ...Typography.h3,
    color: Colors.light.text,
  },
  weekDaysRow: {
    flexDirection: "row",
    marginBottom: Spacing.sm,
  },
  weekDayCell: {
    flex: 1,
    alignItems: "center",
    paddingVertical: Spacing.xs,
  },
  weekDayText: {
    ...Typography.caption,
    color: Colors.light.textSecondary,
    fontSize: 10,
  },
  row: {
    marginBottom: Spacing.xs,
  },
  dayCell: {
    flex: 1,
    aspectRatio: 1,
    padding: 2,
  },
  dayContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
    borderColor: Colors.light.glassBorder,
  },
  todayCell: {
    borderWidth: 2,
    borderColor: Colors.light.peach500,
    borderRadius: BorderRadius.xs,
  },
  futureCell: {
    opacity: 0.3,
  },
  otherMonthDay: {
    opacity: 0.4,
  },
  dayText: {
    ...Typography.body,
    fontSize: 14,
    color: Colors.light.text,
    fontWeight: "500",
  },
  otherMonthText: {
    color: Colors.light.textTertiary,
  },
  futureText: {
    color: Colors.light.textDisabled,
  },
});
