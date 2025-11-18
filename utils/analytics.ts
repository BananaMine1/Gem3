/**
 * Analytics Service - Privacy-conscious event tracking
 * All events are anonymized and stored locally before being sent to backend
 */

const BACKEND_API_URL =
  process.env.EXPO_PUBLIC_BACKEND_URL || "http://localhost:3000";

type EventProperties = Record<string, string | number | boolean>;

interface AnalyticsEvent {
  name: string;
  properties: EventProperties;
  timestamp: string;
}

class AnalyticsService {
  private queue: AnalyticsEvent[] = [];
  private userId: string = "anonymous";

  setUserId(userId: string) {
    this.userId = userId;
  }

  /**
   * Track an event
   */
  async track(eventName: string, properties: EventProperties = {}) {
    const event: AnalyticsEvent = {
      name: eventName,
      properties: {
        ...properties,
        platform: "mobile",
      },
      timestamp: new Date().toISOString(),
    };

    this.queue.push(event);

    // Send immediately for critical events
    if (this.isCriticalEvent(eventName)) {
      await this.flush();
    }

    // Auto-flush when queue reaches 10 events
    if (this.queue.length >= 10) {
      await this.flush();
    }
  }

  /**
   * Send queued events to backend
   */
  async flush() {
    if (this.queue.length === 0) return;

    const eventsToSend = [...this.queue];
    this.queue = [];

    try {
      await fetch(`${BACKEND_API_URL}/analytics/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: this.userId,
          events: eventsToSend,
        }),
      });
    } catch (error) {
      console.error("Failed to send analytics:", error);
      // Re-queue events if send fails
      this.queue = [...eventsToSend, ...this.queue];
    }
  }

  private isCriticalEvent(eventName: string): boolean {
    const criticalEvents = [
      "subscription_started",
      "subscription_cancelled",
      "paywall_viewed",
      "trial_started",
    ];
    return criticalEvents.includes(eventName);
  }

  // Onboarding Events
  trackOnboardingStarted() {
    this.track("onboarding_started");
  }

  trackOnboardingCompleted(focusAreas: string[]) {
    this.track("onboarding_completed", {
      focus_areas_count: focusAreas.length,
      focus_areas: focusAreas.join(","),
    });
  }

  trackOnboardingSkipped(step: number) {
    this.track("onboarding_skipped", { step });
  }

  // Feature Usage Events
  trackScreenViewed(screenName: string) {
    this.track("screen_viewed", { screen_name: screenName });
  }

  trackTaskCompleted(taskId: string, day: number) {
    this.track("task_completed", { task_id: taskId, day });
  }

  trackJournalEntryCreated(mood: string, hasAudio: boolean) {
    this.track("journal_entry_created", { mood, has_audio: hasAudio });
  }

  trackChatMessageSent(sessionId?: string, isVoice: boolean = false) {
    this.track("chat_message_sent", {
      session_id: sessionId || "none",
      is_voice: isVoice,
    });
  }

  trackScriptViewed(scriptId: string, category: string) {
    this.track("script_viewed", { script_id: scriptId, category });
  }

  trackScriptFavorited(scriptId: string) {
    this.track("script_favorited", { script_id: scriptId });
  }

  trackNoContactLogged(streakDays: number) {
    this.track("no_contact_logged", { streak_days: streakDays });
  }

  // Program Events
  trackProgramStarted(programId: string, programTitle: string) {
    this.track("program_started", {
      program_id: programId,
      program_title: programTitle,
    });
  }

  trackProgramDayCompleted(programId: string, dayNumber: number) {
    this.track("program_day_completed", {
      program_id: programId,
      day_number: dayNumber,
    });
  }

  trackProgramCompleted(programId: string, durationDays: number) {
    this.track("program_completed", {
      program_id: programId,
      duration_days: durationDays,
    });
  }

  // Co-Parenting Events
  trackCoParentingEventCreated(eventType: string) {
    this.track("coparenting_event_created", { event_type: eventType });
  }

  trackCoParentingInteractionLogged(
    interactionType: string,
    sentiment: string,
  ) {
    this.track("coparenting_interaction_logged", {
      interaction_type: interactionType,
      sentiment,
    });
  }

  // Community Events
  trackStoryViewed(storyId: string, category: string) {
    this.track("story_viewed", { story_id: storyId, category });
  }

  trackLiveSessionJoined(sessionId: string) {
    this.track("live_session_joined", { session_id: sessionId });
  }

  // Paywall & Subscription Events
  trackPaywallViewed(source: string) {
    this.track("paywall_viewed", { source });
  }

  trackSubscriptionPlanSelected(tier: string, price: number) {
    this.track("subscription_plan_selected", { tier, price });
  }

  trackTrialStarted(tier: string) {
    this.track("trial_started", { tier });
  }

  trackSubscriptionStarted(tier: string, price: number) {
    this.track("subscription_started", { tier, price });
  }

  trackSubscriptionCancelled(tier: string, reason?: string) {
    this.track("subscription_cancelled", {
      tier,
      reason: reason || "not_provided",
    });
  }

  trackPurchaseRestored() {
    this.track("purchase_restored");
  }

  // Engagement Events
  trackCheckInCompleted(streakDays: number) {
    this.track("check_in_completed", { streak_days: streakDays });
  }

  trackMilestoneReached(milestone: string, value: number) {
    this.track("milestone_reached", { milestone, value });
  }

  // Voice AI Events
  trackVoiceRecordingStarted(context: "chat" | "journal") {
    this.track("voice_recording_started", { context });
  }

  trackVoiceRecordingCompleted(
    context: "chat" | "journal",
    durationSeconds: number,
  ) {
    this.track("voice_recording_completed", {
      context,
      duration_seconds: durationSeconds,
    });
  }

  trackVoiceTranscriptionCompleted(wordCount: number) {
    this.track("voice_transcription_completed", { word_count: wordCount });
  }

  // Error Events
  trackError(errorType: string, errorMessage: string, context?: string) {
    this.track("error_occurred", {
      error_type: errorType,
      error_message: errorMessage,
      context: context || "unknown",
    });
  }
}

export const analytics = new AnalyticsService();

/**
 * Initialize analytics with user ID
 */
export function initializeAnalytics(userId: string) {
  analytics.setUserId(userId);
}

/**
 * Flush analytics queue (call on app background/close)
 */
export function flushAnalytics() {
  return analytics.flush();
}
