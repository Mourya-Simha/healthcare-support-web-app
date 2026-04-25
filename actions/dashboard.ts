"use server";

import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { ActionResult, DashboardStats, PatientRequest, ActivityLog } from "@/lib/types";

// ─── Mock Data (fallback when Supabase is not configured) ──────────────────
const MOCK_REQUESTS: PatientRequest[] = [
  { id: "C-8821", name: "Sarah M.",  email: "sarah@example.com", issue: "Chest pain, labored breathing",     urgency: "critical", status: "active",   ai_summary: "Critical cardiac symptom. Immediate attention required.", created_at: new Date(Date.now() - 2  * 60000).toISOString() },
  { id: "C-8819", name: "James L.",  email: "james@example.com", issue: "High fever, persistent since 3 days", urgency: "high",   status: "matched",  ai_summary: "High fever requiring urgent evaluation.",                created_at: new Date(Date.now() - 15 * 60000).toISOString() },
  { id: "C-8817", name: "Ananya R.", email: "ananya@example.com", issue: "Fracture follow-up, pain management", urgency: "medium", status: "active",  ai_summary: "Post-fracture pain management consultation needed.",      created_at: new Date(Date.now() - 45 * 60000).toISOString() },
  { id: "C-8812", name: "David K.",  email: "david@example.com", issue: "Prescription renewal, routine check",  urgency: "low",   status: "resolved", ai_summary: "Routine prescription renewal. Low urgency.",             created_at: new Date(Date.now() - 3  * 3600000).toISOString() },
  { id: "C-8808", name: "Maria S.",  email: "maria@example.com", issue: "Mental health support, anxiety",       urgency: "medium", status: "resolved", ai_summary: "Anxiety management support. Therapy referral recommended.", created_at: new Date(Date.now() - 4  * 3600000).toISOString() },
];

const MOCK_ACTIVITY: ActivityLog[] = [
  { id: "1", action: "patient_request_submitted", metadata: { patient: "Sarah M.", urgency: "critical" }, created_at: new Date(Date.now() - 2   * 60000).toISOString() },
  { id: "2", action: "ai_triage_complete",         metadata: { caseId: "C-8821",   urgency: "critical" }, created_at: new Date(Date.now() - 2   * 60000).toISOString() },
  { id: "3", action: "volunteer_matched",          metadata: { volunteer: "Dr. Sarah Jenkins", caseId: "C-8821" }, created_at: new Date(Date.now() - 2 * 60000).toISOString() },
  { id: "4", action: "volunteer_registered",       metadata: { volunteer: "Michael Chang" },              created_at: new Date(Date.now() - 15  * 60000).toISOString() },
  { id: "5", action: "patient_request_submitted",  metadata: { patient: "James L.",  urgency: "high" },  created_at: new Date(Date.now() - 15  * 60000).toISOString() },
];

// ─── Server Action: Get Dashboard Stats ────────────────────────────────────
export async function getDashboardStats(): Promise<ActionResult<DashboardStats>> {
  try {
    if (isSupabaseConfigured() && supabaseAdmin) {
      // Run all queries concurrently for performance
      const [requestsRes, urgentRes, volunteersRes, resolvedRes, recentReqRes, activityRes] =
        await Promise.all([
          supabaseAdmin.from("patient_requests").select("id", { count: "exact", head: true }),
          supabaseAdmin.from("patient_requests").select("id", { count: "exact", head: true }).in("urgency", ["high", "critical"]).eq("status", "active"),
          supabaseAdmin.from("volunteers").select("id", { count: "exact", head: true }),
          supabaseAdmin.from("patient_requests").select("id", { count: "exact", head: true }).eq("status", "resolved"),
          supabaseAdmin.from("patient_requests").select("*").order("created_at", { ascending: false }).limit(10),
          supabaseAdmin.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(10),
        ]);

      const total     = requestsRes.count ?? 0;
      const resolved  = resolvedRes.count ?? 0;
      const resRate   = total > 0 ? Math.round((resolved / total) * 100 * 10) / 10 : 0;

      return {
        success: true,
        data: {
          totalRequests:   total,
          urgentCases:     urgentRes.count ?? 0,
          activeVolunteers: volunteersRes.count ?? 0,
          resolutionRate:  resRate,
          recentRequests:  (recentReqRes.data ?? []) as PatientRequest[],
          recentActivity:  (activityRes.data ?? []) as ActivityLog[],
        },
      };
    }

    // Mock fallback
    await new Promise((r) => setTimeout(r, 200)); // simulate network

    const total    = MOCK_REQUESTS.length;
    const resolved = MOCK_REQUESTS.filter((r) => r.status === "resolved").length;

    return {
      success: true,
      data: {
        totalRequests:   1248,
        urgentCases:     24,
        activeVolunteers: 892,
        resolutionRate:  96.4,
        recentRequests:  MOCK_REQUESTS,
        recentActivity:  MOCK_ACTIVITY,
      },
    };
  } catch (err) {
    console.error("[getDashboardStats] Error:", err);
    return { success: false, error: "Failed to load dashboard data." };
  }
}

// ─── Server Action: Get Recent Activities ──────────────────────────────────
export async function getRecentActivities(limit = 20): Promise<ActionResult<ActivityLog[]>> {
  try {
    if (isSupabaseConfigured() && supabaseAdmin) {
      const { data, error } = await supabaseAdmin
        .from("activity_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);

      if (error) return { success: false, error: "Failed to fetch activity logs." };
      return { success: true, data: (data ?? []) as ActivityLog[] };
    }

    return { success: true, data: MOCK_ACTIVITY };
  } catch (err) {
    console.error("[getRecentActivities] Error:", err);
    return { success: false, error: "Failed to fetch activities." };
  }
}
