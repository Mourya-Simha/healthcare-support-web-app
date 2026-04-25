"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { ActionResult, RegisterVolunteerInput, RegisterVolunteerResult } from "@/lib/types";

// ─── Validation Schema ──────────────────────────────────────────────────────
const volunteerSchema = z.object({
  name:         z.string().min(2, "Name must be at least 2 characters").max(100),
  email:        z.string().email("Invalid email address"),
  location:     z.string().min(2, "Location is required").max(100),
  skills:       z.array(z.string()).min(1, "Select at least one skill"),
  availability: z.array(z.string()).min(1, "Select at least one availability slot"),
});

// ─── Server Action: Register Volunteer ─────────────────────────────────────
export async function registerVolunteer(
  input: RegisterVolunteerInput
): Promise<ActionResult<RegisterVolunteerResult>> {
  // 1. Validate
  const validation = volunteerSchema.safeParse(input);
  if (!validation.success) {
    return { success: false, error: validation.error.issues[0].message };
  }

  const { name, email, location, skills, availability } = validation.data;

  try {
    let volunteerId: string;

    if (isSupabaseConfigured() && supabaseAdmin) {
      // Check for duplicate email
      const { data: existing } = await supabaseAdmin
        .from("volunteers")
        .select("id")
        .eq("email", email)
        .maybeSingle();

      if (existing) {
        return {
          success: false,
          error: "A volunteer with this email already exists. Please contact us to update your profile.",
        };
      }

      // Insert volunteer
      const { data, error } = await supabaseAdmin
        .from("volunteers")
        .insert({ name, email, location, skills, availability })
        .select("id")
        .single();

      if (error) {
        console.error("[registerVolunteer] DB error:", error);
        return { success: false, error: "Failed to register. Please try again." };
      }

      volunteerId = data.id;

      // Log activity (fire-and-forget)
      supabaseAdmin.from("activity_logs").insert({
        action: "volunteer_registered",
        metadata: { volunteerId, name, skills, location },
      }).then(() => {});

      revalidatePath("/admin");
    } else {
      // Mock path — simulates API latency
      await new Promise((r) => setTimeout(r, 800 + Math.random() * 700));
      volunteerId = `vol-${Date.now()}`;
    }

    return {
      success: true,
      data: {
        volunteerId,
        message: `Welcome to the team, ${name}! Your application is under review. We'll match you with cases in your area within 24 hours.`,
      },
    };
  } catch (err) {
    console.error("[registerVolunteer] Unexpected error:", err);
    return { success: false, error: "An unexpected error occurred. Please try again." };
  }
}
