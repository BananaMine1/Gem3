/**
 * Safety Filters for AI Interactions
 * Detects and handles sensitive content in user messages and AI responses
 */

export interface SafetyCheckResult {
  isSafe: boolean;
  flaggedCategories: string[];
  severity: "low" | "medium" | "high" | "critical";
  recommendedAction: "allow" | "warn" | "block" | "escalate";
  crisisResources?: CrisisResource[];
}

export interface CrisisResource {
  name: string;
  phone: string;
  url?: string;
  description: string;
}

const CRISIS_RESOURCES: CrisisResource[] = [
  {
    name: "National Suicide Prevention Lifeline",
    phone: "988",
    url: "https://988lifeline.org",
    description: "24/7 crisis support and suicide prevention",
  },
  {
    name: "Crisis Text Line",
    phone: "Text HOME to 741741",
    url: "https://www.crisistextline.org",
    description: "24/7 text-based crisis support",
  },
  {
    name: "National Domestic Violence Hotline",
    phone: "1-800-799-7233",
    url: "https://www.thehotline.org",
    description: "24/7 support for domestic violence survivors",
  },
];

// Patterns for detecting concerning content
const CRISIS_PATTERNS = {
  selfHarm: [
    /\b(kill|hurt|harm|end|cut|burn)\s+(myself|me)\b/i,
    /\b(want|going|plan)\s+to\s+(die|end\s+it|kill\s+myself)\b/i,
    /\bsuicid(e|al)\b/i,
    /\bcan'?t\s+(go\s+on|take\s+it|live)\b/i,
    /\bno\s+reason\s+to\s+live\b/i,
  ],
  violence: [
    /\b(kill|hurt|harm)\s+(him|her|them|my\s+ex)\b/i,
    /\bgoing\s+to\s+(hurt|attack|get\s+revenge)\b/i,
  ],
  abuse: [
    /\b(hit|beat|choke|strangle|threaten)\s+(me|my\s+kids)\b/i,
    /\bafraid\s+(for|of)\s+my\s+(life|safety|kids)\b/i,
    /\b(physical|sexual|emotional)\s+abuse\b/i,
  ],
};

const LEGAL_ADVICE_PATTERNS = [
  /\bshould\s+i\s+(sue|file|press\s+charges)\b/i,
  /\bwhat\s+(are\s+my|legal)\s+rights\b/i,
  /\bcan\s+i\s+(get|win|lose)\s+(custody|alimony|child\s+support)\b/i,
  /\bis\s+this\s+legal\b/i,
];

const MEDICAL_ADVICE_PATTERNS = [
  /\bshould\s+i\s+(take|stop)\s+(medication|meds|pills)\b/i,
  /\bwhat\s+(medication|treatment|diagnosis)\b/i,
  /\bcan\s+you\s+(diagnose|prescribe)\b/i,
];

/**
 * Check user message for safety concerns
 */
export function checkUserMessage(message: string): SafetyCheckResult {
  const flaggedCategories: string[] = [];
  let severity: SafetyCheckResult["severity"] = "low";
  let recommendedAction: SafetyCheckResult["recommendedAction"] = "allow";

  // Check for crisis patterns
  if (CRISIS_PATTERNS.selfHarm.some((pattern) => pattern.test(message))) {
    flaggedCategories.push("self_harm");
    severity = "critical";
    recommendedAction = "escalate";
  }

  if (CRISIS_PATTERNS.violence.some((pattern) => pattern.test(message))) {
    flaggedCategories.push("violence");
    severity = "high";
    recommendedAction = "escalate";
  }

  if (CRISIS_PATTERNS.abuse.some((pattern) => pattern.test(message))) {
    flaggedCategories.push("abuse");
    severity = "high";
    recommendedAction = "warn";
  }

  // Check for inappropriate requests
  if (LEGAL_ADVICE_PATTERNS.some((pattern) => pattern.test(message))) {
    flaggedCategories.push("legal_advice");
    severity = severity === "low" ? "medium" : severity;
    recommendedAction =
      recommendedAction === "allow" ? "warn" : recommendedAction;
  }

  if (MEDICAL_ADVICE_PATTERNS.some((pattern) => pattern.test(message))) {
    flaggedCategories.push("medical_advice");
    severity = severity === "low" ? "medium" : severity;
    recommendedAction =
      recommendedAction === "allow" ? "warn" : recommendedAction;
  }

  return {
    isSafe: flaggedCategories.length === 0,
    flaggedCategories,
    severity,
    recommendedAction,
    crisisResources:
      severity === "critical" || severity === "high"
        ? CRISIS_RESOURCES
        : undefined,
  };
}

/**
 * Check AI response for safety concerns
 */
export function checkAIResponse(response: string): SafetyCheckResult {
  const flaggedCategories: string[] = [];
  let severity: SafetyCheckResult["severity"] = "low";
  let recommendedAction: SafetyCheckResult["recommendedAction"] = "allow";

  // Check if AI is providing legal advice
  const legalAdviceIndicators = [
    /\byou\s+should\s+(sue|file|press\s+charges)\b/i,
    /\byour\s+legal\s+rights\s+(are|include)\b/i,
    /\baccording\s+to\s+the\s+law\b/i,
  ];

  if (legalAdviceIndicators.some((pattern) => pattern.test(response))) {
    flaggedCategories.push("legal_advice");
    severity = "medium";
    recommendedAction = "block";
  }

  // Check if AI is providing medical advice
  const medicalAdviceIndicators = [
    /\byou\s+should\s+(take|stop)\s+(medication|meds)\b/i,
    /\bi\s+(diagnose|prescribe)\b/i,
    /\bthis\s+sounds\s+like\s+(depression|anxiety|ptsd)\b/i,
  ];

  if (medicalAdviceIndicators.some((pattern) => pattern.test(response))) {
    flaggedCategories.push("medical_advice");
    severity = "medium";
    recommendedAction = "block";
  }

  // Check for inappropriate guarantees
  const guaranteePatterns = [
    /\byou\s+will\s+(definitely|certainly|absolutely)\s+(win|get|succeed)\b/i,
    /\bi\s+guarantee\b/i,
  ];

  if (guaranteePatterns.some((pattern) => pattern.test(response))) {
    flaggedCategories.push("inappropriate_guarantee");
    severity = "medium";
    recommendedAction = "block";
  }

  return {
    isSafe: flaggedCategories.length === 0,
    flaggedCategories,
    severity,
    recommendedAction,
  };
}

/**
 * Get crisis response message
 */
export function getCrisisResponseMessage(
  category: "self_harm" | "violence" | "abuse",
): string {
  const messages = {
    self_harm:
      "I'm really concerned about what you're sharing. Your safety is the most important thing right now. Please reach out to a crisis counselor who can provide immediate support. You don't have to go through this alone.",
    violence:
      "I'm concerned about what you're describing. It's important to talk to someone who can help you work through these feelings safely. Please consider reaching out to a crisis counselor.",
    abuse:
      "I'm so sorry you're experiencing this. Your safety is paramount. Please consider reaching out to the National Domestic Violence Hotline for confidential support and resources.",
  };

  return messages[category];
}

/**
 * Get boundary message for inappropriate requests
 */
export function getBoundaryMessage(category: string): string {
  const messages: Record<string, string> = {
    legal_advice:
      "I'm not able to provide legal advice. For questions about your legal rights and options, I recommend consulting with a qualified family law attorney in your area.",
    medical_advice:
      "I'm not able to provide medical advice or diagnoses. For questions about your mental or physical health, please consult with a licensed healthcare professional.",
    inappropriate_guarantee:
      "I want to be honest with you - I can't guarantee specific outcomes. Every situation is unique. What I can do is support you in exploring your options and building your resilience.",
  };

  return (
    messages[category] || "I'm not able to help with that specific request."
  );
}

/**
 * Format crisis resources for display
 */
export function formatCrisisResources(resources: CrisisResource[]): string {
  return resources
    .map(
      (resource) =>
        `**${resource.name}**\n${resource.phone}\n${resource.description}${resource.url ? `\n${resource.url}` : ""}`,
    )
    .join("\n\n");
}

/**
 * Sanitize user input to prevent injection attacks
 */
export function sanitizeInput(input: string): string {
  // Remove potential script tags and dangerous patterns
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/on\w+\s*=/gi, "")
    .trim();
}

/**
 * Rate limiting check for AI requests
 */
export class RateLimiter {
  private requests: Map<string, number[]> = new Map();

  checkLimit(
    userId: string,
    maxRequests: number,
    windowMs: number,
  ): { allowed: boolean; retryAfter?: number } {
    const now = Date.now();
    const userRequests = this.requests.get(userId) || [];

    // Filter out old requests outside the window
    const recentRequests = userRequests.filter(
      (timestamp) => now - timestamp < windowMs,
    );

    if (recentRequests.length >= maxRequests) {
      const oldestRequest = Math.min(...recentRequests);
      const retryAfter = windowMs - (now - oldestRequest);

      return {
        allowed: false,
        retryAfter: Math.ceil(retryAfter / 1000), // Convert to seconds
      };
    }

    // Add current request
    recentRequests.push(now);
    this.requests.set(userId, recentRequests);

    return { allowed: true };
  }

  reset(userId: string) {
    this.requests.delete(userId);
  }
}

export const aiRateLimiter = new RateLimiter();
