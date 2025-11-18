import React, { useState, useEffect } from "react";
import { StyleSheet, View, Pressable, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  addMonths,
  subMonths,
} from "date-fns";
import { ThemedText } from "@/components/ThemedText";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { GlassCard } from "@/components/GlassCard";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Colors, Spacing, Typography, BorderRadius } from "@/constants/theme";
import { storage } from "@/utils/storage";
import { CoParentingEvent, CoParentingInteraction } from "@/types";

const EVENT_COLORS = {
  exchange: Colors.light.peach400,
  overnight: Colors.light.sage,
  travel: Colors.light.peach200,
  appointment: Colors.light.peach500,
  other: Colors.light.glassBorder,
};

export default function CoParentingScreen({ navigation }: any) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [events, setEvents] = useState<CoParentingEvent[]>([]);
  const [interactions, setInteractions] = useState<CoParentingInteraction[]>(
    [],
  );
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [eventsData, interactionsData] = await Promise.all([
      storage.getCoParentingEvents(),
      storage.getCoParentingInteractions(),
    ]);

    setEvents(eventsData);
    setInteractions(interactionsData);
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

  const handleDatePress = (date: Date) => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedDate(date);
  };

  const handleAddEvent = () => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    // Navigate to add event modal
    navigation.navigate("AddCoParentingEvent", { date: selectedDate });
  };

  const handleLogInteraction = () => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    // Navigate to log interaction modal
    navigation.navigate("LogCoParentingInteraction");
  };

  const getEventsForDate = (date: Date): CoParentingEvent[] => {
    return events.filter((event) => isSameDay(new Date(event.date), date));
  };

  const renderCalendar = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

    // Get day of week for first day (0 = Sunday)
    const firstDayOfWeek = monthStart.getDay();

    // Add empty cells for days before month starts
    const emptyDays = Array(firstDayOfWeek).fill(null);

    return (
      <GlassCard style={styles.calendarCard}>
        {/* Month Navigation */}
        <View style={styles.monthHeader}>
          <Pressable onPress={handlePreviousMonth} style={styles.navButton}>
            <Feather name="chevron-left" size={24} color={Colors.light.text} />
          </Pressable>
          <ThemedText style={styles.monthTitle}>
            {format(currentMonth, "MMMM yyyy")}
          </ThemedText>
          <Pressable onPress={handleNextMonth} style={styles.navButton}>
            <Feather name="chevron-right" size={24} color={Colors.light.text} />
          </Pressable>
        </View>

        {/* Day Headers */}
        <View style={styles.dayHeaders}>
          {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
            <View key={index} style={styles.dayHeader}>
              <ThemedText style={styles.dayHeaderText}>{day}</ThemedText>
            </View>
          ))}
        </View>

        {/* Calendar Grid */}
        <View style={styles.calendarGrid}>
          {emptyDays.map((_, index) => (
            <View key={`empty-${index}`} style={styles.dayCell} />
          ))}
          {days.map((day) => {
            const dayEvents = getEventsForDate(day);
            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const isToday = isSameDay(day, new Date());

            return (
              <Pressable
                key={day.toISOString()}
                onPress={() => handleDatePress(day)}
                style={[
                  styles.dayCell,
                  isSelected && styles.dayCellSelected,
                  isToday && styles.dayCellToday,
                ]}
              >
                <ThemedText
                  style={[
                    styles.dayNumber,
                    isSelected && styles.dayNumberSelected,
                    isToday && styles.dayNumberToday,
                  ]}
                >
                  {format(day, "d")}
                </ThemedText>
                {dayEvents.length > 0 && (
                  <View style={styles.eventDots}>
                    {dayEvents.slice(0, 3).map((event, index) => (
                      <View
                        key={event.id}
                        style={[
                          styles.eventDot,
                          { backgroundColor: EVENT_COLORS[event.type] },
                        ]}
                      />
                    ))}
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </GlassCard>
    );
  };

  const renderSelectedDateEvents = () => {
    if (!selectedDate) return null;

    const dayEvents = getEventsForDate(selectedDate);

    return (
      <GlassCard style={styles.eventsCard}>
        <View style={styles.eventsHeader}>
          <ThemedText style={styles.eventsTitle}>
            {format(selectedDate, "MMMM d, yyyy")}
          </ThemedText>
          <Pressable onPress={handleAddEvent} style={styles.addButton}>
            <Feather name="plus" size={20} color={Colors.light.peach500} />
          </Pressable>
        </View>

        {dayEvents.length === 0 ? (
          <ThemedText style={styles.noEventsText}>
            No events scheduled
          </ThemedText>
        ) : (
          <View style={styles.eventsList}>
            {dayEvents.map((event) => (
              <View key={event.id} style={styles.eventItem}>
                <View
                  style={[
                    styles.eventIndicator,
                    { backgroundColor: EVENT_COLORS[event.type] },
                  ]}
                />
                <View style={styles.eventContent}>
                  <ThemedText style={styles.eventType}>
                    {event.type.charAt(0).toUpperCase() + event.type.slice(1)}
                  </ThemedText>
                  {event.startTime && (
                    <ThemedText style={styles.eventTime}>
                      {event.startTime}
                      {event.endTime && ` - ${event.endTime}`}
                    </ThemedText>
                  )}
                  {event.location && (
                    <ThemedText style={styles.eventLocation}>
                      📍 {event.location}
                    </ThemedText>
                  )}
                  {event.notes && (
                    <ThemedText style={styles.eventNotes}>
                      {event.notes}
                    </ThemedText>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}
      </GlassCard>
    );
  };

  const renderRecentInteractions = () => {
    const recentInteractions = interactions
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);

    const sentimentColors = {
      positive: Colors.light.sage,
      neutral: Colors.light.peach200,
      negative: Colors.light.peach400,
      conflict: Colors.light.red,
    };

    return (
      <GlassCard style={styles.interactionsCard}>
        <View style={styles.interactionsHeader}>
          <ThemedText style={styles.interactionsTitle}>
            Recent Interactions
          </ThemedText>
          <Pressable onPress={handleLogInteraction} style={styles.addButton}>
            <Feather name="plus" size={20} color={Colors.light.peach500} />
          </Pressable>
        </View>

        {recentInteractions.length === 0 ? (
          <ThemedText style={styles.noEventsText}>
            No interactions logged yet
          </ThemedText>
        ) : (
          <View style={styles.interactionsList}>
            {recentInteractions.map((interaction) => (
              <View key={interaction.id} style={styles.interactionItem}>
                <View
                  style={[
                    styles.sentimentIndicator,
                    { backgroundColor: sentimentColors[interaction.sentiment] },
                  ]}
                />
                <View style={styles.interactionContent}>
                  <View style={styles.interactionHeader}>
                    <ThemedText style={styles.interactionType}>
                      {interaction.type.charAt(0).toUpperCase() +
                        interaction.type.slice(1)}
                    </ThemedText>
                    <ThemedText style={styles.interactionDate}>
                      {format(new Date(interaction.date), "MMM d")}
                    </ThemedText>
                  </View>
                  <ThemedText style={styles.interactionTopic}>
                    {interaction.topic}
                  </ThemedText>
                  {interaction.outcome && (
                    <ThemedText style={styles.interactionOutcome}>
                      {interaction.outcome}
                    </ThemedText>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}
      </GlassCard>
    );
  };

  return (
    <ScreenScrollView>
      <View style={styles.content}>
        <View style={styles.header}>
          <ThemedText style={styles.title}>Co-Parenting</ThemedText>
          <ThemedText style={styles.subtitle}>
            Manage schedules and track interactions
          </ThemedText>
        </View>

        {renderCalendar()}
        {renderSelectedDateEvents()}
        {renderRecentInteractions()}

        <View style={styles.quickActions}>
          <PrimaryButton
            title="Add Event"
            onPress={handleAddEvent}
            icon="calendar"
          />
          <PrimaryButton
            title="Log Interaction"
            onPress={handleLogInteraction}
            icon="message-circle"
            style={styles.secondaryButton}
          />
        </View>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.lg,
  },
  header: {
    marginBottom: Spacing.md,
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
  calendarCard: {
    padding: Spacing.md,
  },
  monthHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  navButton: {
    padding: Spacing.sm,
  },
  monthTitle: {
    ...Typography.h3,
    color: Colors.light.text,
  },
  dayHeaders: {
    flexDirection: "row",
    marginBottom: Spacing.sm,
  },
  dayHeader: {
    flex: 1,
    alignItems: "center",
    paddingVertical: Spacing.xs,
  },
  dayHeaderText: {
    ...Typography.caption,
    color: Colors.light.textSecondary,
    fontWeight: "600",
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xs,
  },
  dayCellSelected: {
    backgroundColor: Colors.light.peach50,
    borderRadius: BorderRadius.sm,
  },
  dayCellToday: {
    borderWidth: 1.5,
    borderColor: Colors.light.peach500,
    borderRadius: BorderRadius.sm,
  },
  dayNumber: {
    ...Typography.body,
    color: Colors.light.text,
  },
  dayNumberSelected: {
    fontWeight: "700",
    color: Colors.light.peach500,
  },
  dayNumberToday: {
    fontWeight: "600",
  },
  eventDots: {
    flexDirection: "row",
    gap: 2,
    marginTop: 2,
  },
  eventDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  eventsCard: {
    padding: Spacing.lg,
  },
  eventsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  eventsTitle: {
    ...Typography.h3,
    color: Colors.light.text,
  },
  addButton: {
    padding: Spacing.sm,
  },
  noEventsText: {
    ...Typography.body,
    color: Colors.light.textTertiary,
    textAlign: "center",
    paddingVertical: Spacing.lg,
  },
  eventsList: {
    gap: Spacing.md,
  },
  eventItem: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  eventIndicator: {
    width: 4,
    borderRadius: 2,
  },
  eventContent: {
    flex: 1,
    gap: Spacing.xs,
  },
  eventType: {
    ...Typography.h4,
    color: Colors.light.text,
  },
  eventTime: {
    ...Typography.bodySmall,
    color: Colors.light.textSecondary,
  },
  eventLocation: {
    ...Typography.bodySmall,
    color: Colors.light.textSecondary,
  },
  eventNotes: {
    ...Typography.body,
    color: Colors.light.text,
  },
  interactionsCard: {
    padding: Spacing.lg,
  },
  interactionsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  interactionsTitle: {
    ...Typography.h3,
    color: Colors.light.text,
  },
  interactionsList: {
    gap: Spacing.md,
  },
  interactionItem: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  sentimentIndicator: {
    width: 4,
    borderRadius: 2,
  },
  interactionContent: {
    flex: 1,
    gap: Spacing.xs,
  },
  interactionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  interactionType: {
    ...Typography.h4,
    color: Colors.light.text,
  },
  interactionDate: {
    ...Typography.caption,
    color: Colors.light.textSecondary,
  },
  interactionTopic: {
    ...Typography.body,
    color: Colors.light.text,
  },
  interactionOutcome: {
    ...Typography.bodySmall,
    color: Colors.light.textSecondary,
  },
  quickActions: {
    gap: Spacing.md,
  },
  secondaryButton: {
    backgroundColor: Colors.light.glass,
    borderWidth: 1.5,
    borderColor: Colors.light.glassBorder,
  },
});
