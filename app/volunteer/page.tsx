"use client";

import { useState, useTransition } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { HeartHandshake, Loader2, CheckCircle2, MapPin, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { toast } from "sonner";
import { registerVolunteer } from "@/actions/volunteer";
import Link from "next/link";

const formSchema = z.object({
  name:         z.string().min(2, "Name is required"),
  email:        z.string().email("Invalid email"),
  location:     z.string().min(2, "Location is required"),
  skills:       z.array(z.string()).min(1, "Select at least one skill"),
  availability: z.array(z.string()).min(1, "Select at least one availability slot"),
});

type FormValues = z.infer<typeof formSchema>;

const SKILLS = [
  "General Medicine", "Nursing", "Therapy", "Psychology",
  "Logistics", "Translation", "IT Support", "Administration",
];

const AVAILABILITY = [
  "Weekdays AM", "Weekdays PM", "Weekends", "On-Call Emergency",
];

export default function VolunteerPage() {
  const [isPending, startTransition] = useTransition();
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register, handleSubmit, setValue, watch,
    formState: { errors, dirtyFields },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { skills: [], availability: [] },
  });

  const selectedSkills       = watch("skills");
  const selectedAvailability = watch("availability");

  const toggle = (field: "skills" | "availability", value: string) => {
    const current = watch(field);
    setValue(
      field,
      current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value]
    );
  };

  const onSubmit = (data: FormValues) => {
    setServerError(null);
    startTransition(async () => {
      toast.loading("Submitting application...", { id: "vol" });
      const res = await registerVolunteer(data);
      toast.dismiss("vol");

      if (!res.success || !res.data) {
        setServerError(res.error ?? "Submission failed. Please try again.");
        toast.error(res.error ?? "Submission failed.");
        return;
      }

      toast.success("Application received!");
      setSuccessMsg(res.data.message);
    });
  };

  // ── Success Screen ───────────────────────────────────────────────────────
  if (successMsg) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] px-6">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex flex-col items-center text-center max-w-md"
        >
          <div className="w-24 h-24 rounded-full bg-neon-purple/20 flex items-center justify-center mb-6 relative">
            <HeartHandshake className="w-12 h-12 text-neon-purple z-10" />
            <div className="absolute inset-0 rounded-full shadow-[0_0_30px_rgba(181,0,255,0.4)] animate-pulse" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">Welcome to the Team!</h2>
          <p className="text-gray-400 leading-relaxed mb-8">{successMsg}</p>
          <Link href="/">
            <Button glow>Return Home</Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  // ── Registration Form ────────────────────────────────────────────────────
  return (
    <div className="flex flex-col items-center w-full max-w-4xl mx-auto px-6 py-12">
      {/* Header */}
      <div className="w-full mb-8 text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-neon-purple/10 border border-neon-purple/30 text-neon-purple text-sm font-semibold mb-6">
          <HeartHandshake className="w-4 h-4" /> Global Volunteer Network
        </div>
        <h1 className="text-4xl font-bold mb-4">Join Our Mission</h1>
        <p className="text-gray-400 max-w-lg text-sm leading-relaxed">
          Use your skills to make a real difference. Register below to become part of our verified remote healthcare assistance network.
        </p>
      </div>

      <Card className="w-full" hoverTilt={false}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">

          {/* Server Error */}
          {serverError && (
            <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              {serverError}
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-8">
            {/* ── Column 1: Basic Info + Availability ── */}
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-white mb-4 border-b border-white/10 pb-2">Basic Information</h3>
                <div className="space-y-4">
                  <Input
                    label="Full Name"
                    placeholder=" "
                    {...register("name")}
                    error={errors.name?.message}
                    isValid={dirtyFields.name && !errors.name}
                  />
                  <Input
                    type="email"
                    label="Email Address"
                    placeholder=" "
                    {...register("email")}
                    error={errors.email?.message}
                    isValid={dirtyFields.email && !errors.email}
                  />
                  <div className="relative">
                    <Input
                      label="Location / Timezone"
                      placeholder=" "
                      {...register("location")}
                      error={errors.location?.message}
                      isValid={dirtyFields.location && !errors.location}
                    />
                    <MapPin className="absolute right-4 bottom-3 w-4 h-4 text-gray-500 pointer-events-none" />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-white mb-4 border-b border-white/10 pb-2">Availability</h3>
                <div className="grid grid-cols-2 gap-3">
                  {AVAILABILITY.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => toggle("availability", slot)}
                      className={`px-3 py-2.5 text-sm rounded-lg border font-medium transition-all ${
                        selectedAvailability.includes(slot)
                          ? "bg-neon-purple/20 border-neon-purple text-white shadow-[0_0_10px_rgba(181,0,255,0.2)]"
                          : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
                {errors.availability && (
                  <p className="text-xs text-red-400 mt-2">{errors.availability.message}</p>
                )}
              </div>
            </div>

            {/* ── Column 2: Skills ── */}
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-white mb-4 border-b border-white/10 pb-2">Medical & Support Skills</h3>
                <div className="flex flex-wrap gap-2.5">
                  {SKILLS.map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggle("skills", skill)}
                      className={`px-4 py-2 text-sm rounded-full border font-medium transition-all ${
                        selectedSkills.includes(skill)
                          ? "bg-electric-blue text-black border-electric-blue shadow-[0_0_12px_rgba(0,240,255,0.3)]"
                          : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
                {errors.skills && (
                  <p className="text-xs text-red-400 mt-2">{errors.skills.message}</p>
                )}
              </div>

              {/* Trust badge */}
              <div className="p-4 bg-white/5 border border-white/10 rounded-xl">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-soft-green shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-white mb-1">Trust & Verification</h4>
                    <p className="text-xs text-gray-500 leading-relaxed">
                      By submitting, you agree to a rapid identity and credential verification process powered by our secure AI backend. Your data is handled in accordance with our privacy policy.
                    </p>
                  </div>
                </div>
              </div>

              {/* Selected summary */}
              {(selectedSkills.length > 0 || selectedAvailability.length > 0) && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 bg-electric-blue/5 border border-electric-blue/20 rounded-xl"
                >
                  <p className="text-[10px] text-electric-blue uppercase tracking-widest font-bold mb-2">Your Profile Summary</p>
                  {selectedSkills.length > 0 && (
                    <p className="text-xs text-gray-400 mb-1">
                      <span className="text-white font-medium">Skills: </span>
                      {selectedSkills.join(", ")}
                    </p>
                  )}
                  {selectedAvailability.length > 0 && (
                    <p className="text-xs text-gray-400">
                      <span className="text-white font-medium">Available: </span>
                      {selectedAvailability.join(", ")}
                    </p>
                  )}
                </motion.div>
              )}
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end pt-6 border-t border-white/10">
            <Button
              type="submit"
              size="lg"
              disabled={isPending}
              className="w-full md:w-auto min-w-[200px]"
              glow
            >
              {isPending ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Submitting...</>
              ) : (
                <><HeartHandshake className="w-5 h-5" /> Submit Application</>
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
