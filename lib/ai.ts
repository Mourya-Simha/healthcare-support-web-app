import { UrgencyLevel, ChatbotResult } from "./types";
import { urgencyReasoning } from "./urgency";

/**
 * AI PROCESSING LAYER
 *
 * Architecture: Simulated AI with OpenRouter-compatible interface.
 * To connect a real LLM, replace the simulation blocks with:
 *   const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
 *     method: "POST",
 *     headers: { "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`, "Content-Type": "application/json" },
 *     body: JSON.stringify({ model: "anthropic/claude-3-haiku", messages: [...] })
 *   });
 */

interface SummarizeInput {
  name: string;
  issue: string;
  urgency: UrgencyLevel;
}

interface AISummary {
  caseType: string;
  urgencyReason: string;
  suggestedAction: string;
  fullSummary: string;
}

/**
 * Generates a structured AI case summary.
 * Simulated: Replace body with real LLM call when API key is available.
 */
export async function summarizePatientRequest(
  input: SummarizeInput
): Promise<AISummary> {
  const { name, issue, urgency } = input;

  // Simulated processing delay (mirrors real API latency)
  await new Promise((resolve) =>
    setTimeout(resolve, 600 + Math.random() * 400)
  );

  const caseTypeMap: Record<UrgencyLevel, string> = {
    critical: "Emergency Medical Case",
    high:     "Urgent Medical Referral",
    medium:   "Standard Medical Consultation",
    low:      "Routine Health Inquiry",
  };

  const actionMap: Record<UrgencyLevel, string> = {
    critical: "Dispatch emergency response team immediately. Notify on-call physician.",
    high:     "Assign to available volunteer within 30 minutes. Flag for senior review.",
    medium:   "Queue for next available medical volunteer. Standard response window.",
    low:      "Route to general information queue. Self-help resources applicable.",
  };

  const caseType = caseTypeMap[urgency];
  const urgencyReason = urgencyReasoning(urgency);
  const suggestedAction = actionMap[urgency];

  const fullSummary = `Patient ${name} reports: "${issue.substring(0, 80)}${issue.length > 80 ? "..." : ""}". ${urgencyReason} ${suggestedAction}`;

  return {
    caseType,
    urgencyReason,
    suggestedAction,
    fullSummary,
  };
}

/**
 * AI-powered chatbot response engine.
 * Simulated intent detection with context-aware replies.
 * Replace with OpenRouter call for production LLM responses.
 */
export async function chatbotResponse(
  message: string,
  _history?: { role: "user" | "assistant"; content: string }[]
): Promise<ChatbotResult> {
  const lower = message.toLowerCase();

  // Simulated variable delay for human-like feel
  await new Promise((resolve) =>
    setTimeout(resolve, 800 + Math.random() * 1200)
  );

  // Intent detection tree
  if (lower.match(/(urgent|emergency|chest|pain|critical|breathing|bleed)/)) {
    return {
      reply:
        "⚠️ This sounds like it could be serious. If you are in immediate danger, please call emergency services (911) right away. Otherwise, I'm opening the priority intake form for you — a volunteer will respond within minutes.",
      suggestions: ["Open Priority Form", "Call Emergency Services"],
      actionLink: "/support",
    };
  }

  if (lower.match(/(volunteer|join|apply|help others|contribute)/)) {
    return {
      reply:
        "That's wonderful! Our volunteer network spans 47 cities. We match you based on your skills, availability, and location. The registration takes under 3 minutes — want to get started?",
      suggestions: ["Start Application", "Learn About Requirements"],
      actionLink: "/volunteer",
    };
  }

  if (lower.match(/(how|process|work|step|explain|what)/)) {
    return {
      reply:
        "Here's how AuraHealth works: ① Submit a support request (2 minutes) → ② Our AI triage engine analyzes your case → ③ A matched volunteer responds — typically within 5 minutes. No account required. Completely confidential.",
      suggestions: ["Submit a Request", "View Dashboard"],
      actionLink: "/support",
    };
  }

  if (lower.match(/(secure|privacy|data|hipaa|confidential)/)) {
    return {
      reply:
        "Your data is transmitted end-to-end encrypted and stored in a HIPAA-aligned Supabase database. We never share your information with third parties. You can request deletion of your data at any time.",
      suggestions: ["View Privacy Policy"],
    };
  }

  if (lower.match(/(cost|free|pay|price|charge)/)) {
    return {
      reply:
        "AuraHealth is completely free for patients. Our platform is supported by NGO partnerships and grants. Volunteers donate their time and expertise. There are no hidden fees.",
      suggestions: ["Get Help Now", "Join as Volunteer"],
      actionLink: "/support",
    };
  }

  // Default fallback
  return {
    reply:
      "I understand. Let me connect you with the right resource. You can submit a support request for immediate medical assistance, or I can answer more specific questions about our services.",
    suggestions: ["Submit a Request", "How does it work?", "Volunteer Info"],
    actionLink: "/support",
  };
}
