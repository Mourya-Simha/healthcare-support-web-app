"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { detectUrgency } from "@/lib/urgency";
import { summarizePatientRequest } from "@/lib/ai";
import {
  ActionResult,
  SubmitPatientRequestInput,
  SubmitPatientRequestResult,
  UrgencyLevel,
} from "@/lib/types";

// ─── Validation Schema ──────────────────────────────────────────────────────
const patientRequestSchema = z.object({
  name:  z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(7, "Phone number is too short").max(20),
  issue: z.string().min(10, "Please describe your issue in more detail").max(2000),
});

// ─── Mock IDs for when Supabase is not configured ──────────────────────────
function mockUUID(): string {
  return `mock-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
}

// ─── Server Action: Submit Patient Request ──────────────────────────────────
export async function submitPatientRequest(
  input: SubmitPatientRequestInput
): Promise<ActionResult<SubmitPatientRequestResult>> {
  // 1. Validate input
  const validation = patientRequestSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0].message,
    };
  }

  const { name, email, phone, issue } = validation.data;

  try {
    // 2. Keyword-based urgency detection (fast, synchronous)
    const urgency: UrgencyLevel = detectUrgency(issue);

    // 3. AI summarization (async, may be slow — run concurrently with DB insert)
    const aiSummaryPromise = summarizePatientRequest({ name, issue, urgency });

    // 4. Insert into database (or simulate if Supabase not configured)
    let caseId: string;

    if (isSupabaseConfigured() && supabaseAdmin) {
      // Wait for AI summary so we can store it atomically
      const aiSummary = await aiSummaryPromise;

      const { data, error } = await supabaseAdmin
        .from("patient_requests")
        .insert({
          name,
          email,
          phone,
          issue,
          urgency,
          ai_summary: aiSummary.fullSummary,
          status: "pending",
        })
        .select("id")
        .single();

      if (error) {
        console.error("[submitPatientRequest] DB error:", error);
        return { success: false, error: "Failed to save request. Please try again." };
      }

      caseId = data.id;

      // 5. Log activity (non-blocking)
      supabaseAdmin.from("activity_logs").insert({
        action: "patient_request_submitted",
        metadata: { caseId, name, urgency, hasEmail: Boolean(email) },
      }).then(() => {
        // Fire-and-forget
      });

      // 6. Revalidate dashboard
      revalidatePath("/admin");
    } else {
      // Graceful degradation — full flow works, just uses in-memory IDs
      await aiSummaryPromise; // still runs the AI simulation
      caseId = mockUUID();
      await new Promise((r) => setTimeout(r, 300)); // simulate network
    }

    // 7. Resolve AI summary (already awaited above, re-resolve for mock path)
    const finalSummary = await aiSummaryPromise;

    const nextStepMap: Record<UrgencyLevel, string> = {
      critical: "Emergency team alerted. Expected response: < 2 minutes.",
      high:     "Volunteer matching in progress. Expected response: < 5 minutes.",
      medium:   "Routed to available volunteers. Expected response: < 30 minutes.",
      low:      "Added to general queue. Expected response: < 2 hours.",
    };

    return {
      success: true,
      data: {
        caseId,
        urgency,
        summary: finalSummary.fullSummary,
        nextStep: nextStepMap[urgency],
      },
    };
  } catch (err) {
    console.error("[submitPatientRequest] Unexpected error:", err);
    return {
      success: false,
      error: "An unexpected error occurred. Please try again or call emergency services.",
    };
  }
}
