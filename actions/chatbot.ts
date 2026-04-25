"use server";

import { chatbotResponse } from "@/lib/ai";
import { ActionResult, ChatbotMessage, ChatbotResult } from "@/lib/types";

// ─── Server Action: Chatbot Handler ────────────────────────────────────────
export async function chatbotHandler(
  message: string,
  history: ChatbotMessage[] = []
): Promise<ActionResult<ChatbotResult>> {
  if (!message || message.trim().length === 0) {
    return { success: false, error: "Message cannot be empty." };
  }

  if (message.trim().length > 500) {
    return { success: false, error: "Message is too long. Please keep it under 500 characters." };
  }

  try {
    const result = await chatbotResponse(message, history);
    return { success: true, data: result };
  } catch (err) {
    console.error("[chatbotHandler] Error:", err);
    return {
      success: false,
      error: "The AI assistant is temporarily unavailable. Please try again.",
    };
  }
}
