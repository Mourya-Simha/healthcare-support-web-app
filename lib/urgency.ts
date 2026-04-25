import { UrgencyLevel } from "./types";

// Keyword maps for deterministic urgency classification
const URGENCY_KEYWORDS: Record<UrgencyLevel, string[]> = {
  critical: ["chest pain", "heart attack", "stroke", "not breathing", "unconscious", "severe bleeding", "anaphylaxis", "overdose"],
  high:     ["emergency", "pain", "bleeding", "accident", "broken", "breathing", "cannot walk", "high fever", "severe"],
  medium:   ["fever", "infection", "ache", "discomfort", "vomiting", "nausea", "rash", "swelling", "moderate"],
  low:      ["checkup", "advice", "prescription", "renewal", "routine", "follow-up", "consultation", "mild"],
};

/**
 * Detects urgency level from free-text issue description.
 * Scans in order of severity (critical → low), returns first match.
 * Defaults to 'medium' if no keywords match.
 */
export function detectUrgency(issueText: string): UrgencyLevel {
  const lower = issueText.toLowerCase();

  for (const level of ["critical", "high", "medium", "low"] as UrgencyLevel[]) {
    for (const keyword of URGENCY_KEYWORDS[level]) {
      if (lower.includes(keyword)) {
        return level;
      }
    }
  }

  return "medium";
}

/**
 * Returns human-readable urgency reasoning for AI summaries.
 */
export function urgencyReasoning(urgency: UrgencyLevel): string {
  const map: Record<UrgencyLevel, string> = {
    critical: "Life-threatening symptoms detected. Immediate emergency response required.",
    high:     "High severity indicators present. Urgent medical evaluation recommended within 1 hour.",
    medium:   "Moderate symptoms reported. Medical attention recommended within 24 hours.",
    low:      "Non-urgent inquiry. Routine medical consultation appropriate.",
  };
  return map[urgency];
}
