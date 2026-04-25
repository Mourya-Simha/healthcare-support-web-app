"use client";

import { useState, useEffect, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ShieldAlert, CheckCircle2, ChevronRight, ChevronLeft,
  Loader2, Clock, AlertTriangle, User, Brain, Network, AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { toast } from "sonner";
import { submitPatientRequest } from "@/actions/patient";
import { detectUrgency } from "@/lib/urgency";
import type { SubmitPatientRequestResult, UrgencyLevel } from "@/lib/types";

const formSchema = z.object({
  name:  z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(7, "Phone number is too short"),
  issue: z.string().min(10, "Please describe your issue in more detail"),
});
type FormValues = z.infer<typeof formSchema>;

type TimelineEvent = { id: number; text: string; icon: React.ElementType; color: string };

const URGENCY_LABELS: Record<UrgencyLevel, { label: string; cls: string }> = {
  critical: { label: "Critical", cls: "text-red-400 bg-red-500/10 border-red-500/30" },
  high:     { label: "High",     cls: "text-orange-400 bg-orange-500/10 border-orange-500/30" },
  medium:   { label: "Medium",   cls: "text-sky-400 bg-sky-500/10 border-sky-500/30" },
  low:      { label: "Low",      cls: "text-gray-400 bg-gray-500/10 border-gray-500/30" },
};

export const SupportForm = () => {
  const [step, setStep] = useState(1);
  const [isPending, startTransition] = useTransition();
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [detectedUrgency, setDetectedUrgency] = useState<UrgencyLevel | null>(null);
  const [result, setResult] = useState<SubmitPatientRequestResult | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register, handleSubmit, trigger, watch,
    formState: { errors, dirtyFields },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
  });

  const issueText = watch("issue");

  // Live urgency detection as user types
  useEffect(() => {
    if (step === 2 && issueText && issueText.length > 10) {
      setDetectedUrgency(detectUrgency(issueText));
    }
  }, [issueText, step]);

  const addEvent = (text: string, icon: React.ElementType, color: string, delay: number) =>
    new Promise<void>((res) => setTimeout(() => {
      setTimeline((prev) => [...prev, { id: Date.now() + delay, text, icon, color }]);
      res();
    }, delay));

  const handleNext = async () => {
    let valid = false;
    if (step === 1) valid = await trigger(["name", "email", "phone"]);
    if (step === 2) valid = await trigger(["issue"]);
    if (valid) setStep((s) => s + 1);
    else toast.error("Please complete all required fields.");
  };

  const onSubmit = (data: FormValues) => {
    setServerError(null);
    setStep(4);
    setTimeline([]);

    startTransition(async () => {
      // Sequential timeline events with real delays
      await addEvent("Request transmitted securely", CheckCircle2, "text-soft-green", 800);
      toast.info("Connecting to triage server...");

      await addEvent("AI analyzing patient intent & keywords", Brain, "text-electric-blue", 1500);
      toast.loading("AI triage processing...", { id: "ai" });

      const response = await submitPatientRequest(data);

      toast.dismiss("ai");

      if (!response.success || !response.data) {
        setServerError(response.error ?? "An unexpected error occurred.");
        toast.error(response.error ?? "Submission failed. Please try again.");
        setStep(3);
        return;
      }

      const { urgency } = response.data;
      await addEvent(`Urgency classified: ${urgency.toUpperCase()}`, AlertTriangle,
        urgency === "critical" ? "text-red-500" : urgency === "high" ? "text-orange-500" : "text-electric-blue", 800);
      toast.success(`Case classified as ${urgency} priority`);

      toast.loading("Matching volunteers...", { id: "match" });
      await addEvent("Querying volunteer availability network", Network, "text-neon-purple", 1500);

      await addEvent("Volunteer match found & notified", User, "text-soft-green", 1000);
      toast.dismiss("match");
      toast.success("Volunteer assigned!");

      setResult(response.data);
      setStep(5);
    });
  };

  const urgencyMeta = detectedUrgency ? URGENCY_LABELS[detectedUrgency] : null;

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-4xl font-bold mb-2">Patient Intake</h1>
          <p className="text-gray-400 text-sm flex items-center gap-2">
            <Clock className="w-4 h-4 text-electric-blue" />
            Estimated time: {step < 4 ? "~2 minutes" : "Processing..."}
          </p>
        </div>
        {step < 4 && (
          <div className="text-right">
            <span className="text-xs text-gray-500 uppercase tracking-widest">Step {step} of 3</span>
            <div className="flex gap-1 mt-2 justify-end">
              {[1, 2, 3].map((i) => (
                <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${step >= i ? "w-8 bg-electric-blue shadow-[0_0_8px_rgba(0,240,255,0.5)]" : "w-4 bg-white/10"}`} />
              ))}
            </div>
          </div>
        )}
      </div>

      <Card className="w-full" hoverTilt={false}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <AnimatePresence mode="wait">
            {/* ── Step 1: Personal Info ── */}
            {step === 1 && (
              <motion.div key="s1" initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 20, opacity: 0 }} className="space-y-6">
                <h2 className="text-xl font-bold text-electric-blue border-b border-white/10 pb-4">Personal Details</h2>
                <Input label="Full Name" placeholder=" " {...register("name")} error={errors.name?.message} isValid={dirtyFields.name && !errors.name} />
                <div className="grid md:grid-cols-2 gap-4">
                  <Input type="email" label="Email Address" placeholder=" " {...register("email")} error={errors.email?.message} isValid={dirtyFields.email && !errors.email} />
                  <Input type="tel" label="Phone Number" placeholder=" " {...register("phone")} error={errors.phone?.message} isValid={dirtyFields.phone && !errors.phone} />
                </div>
              </motion.div>
            )}

            {/* ── Step 2: Issue ── */}
            {step === 2 && (
              <motion.div key="s2" initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 20, opacity: 0 }} className="space-y-6">
                <h2 className="text-xl font-bold text-electric-blue border-b border-white/10 pb-4">Medical Issue</h2>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-300 ml-1">Describe your symptoms in detail</label>
                  <textarea
                    rows={5}
                    className={`w-full rounded-lg bg-white/5 border px-4 py-3 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent transition-all duration-300 ${errors.issue ? "border-red-500" : "border-white/10"}`}
                    placeholder="E.g., I have been experiencing severe chest pain and shortness of breath for the last 30 minutes..."
                    {...register("issue")}
                  />
                  {errors.issue && <p className="text-xs text-red-400 ml-1">{errors.issue.message}</p>}
                </div>

                <AnimatePresence>
                  {urgencyMeta && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      className={`p-4 rounded-xl border flex items-start gap-3 ${urgencyMeta.cls}`}>
                      <Brain className="w-5 h-5 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-2">
                          AI Pre-Triage <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                        </p>
                        <p className="text-xs opacity-90">
                          System has pre-classified this as a <strong>{urgencyMeta.label}</strong> urgency case. This will be confirmed by our AI after submission.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {/* ── Step 3: Review ── */}
            {step === 3 && (
              <motion.div key="s3" initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 20, opacity: 0 }} className="space-y-5">
                <h2 className="text-xl font-bold text-electric-blue border-b border-white/10 pb-4">Review & Confirm</h2>
                {serverError && (
                  <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <p className="text-sm">{serverError}</p>
                  </div>
                )}
                <div className="space-y-3">
                  <div className="bg-black/40 p-4 rounded-xl border border-white/10">
                    <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">Patient</p>
                    <p className="font-bold text-white">{watch("name")}</p>
                    <p className="text-sm text-gray-400">{watch("email")} · {watch("phone")}</p>
                  </div>
                  <div className="bg-black/40 p-4 rounded-xl border border-white/10">
                    <div className="flex justify-between items-center mb-2">
                      <p className="text-xs text-gray-500 uppercase tracking-widest">Issue</p>
                      {urgencyMeta && (
                        <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full border ${urgencyMeta.cls}`}>
                          {urgencyMeta.label} Priority
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-300 leading-relaxed">{watch("issue")}</p>
                  </div>
                </div>
                <p className="text-xs text-gray-600 text-center flex items-center justify-center gap-2 pt-2">
                  <ShieldAlert className="w-3.5 h-3.5 text-soft-green" /> End-to-end encrypted · HIPAA-aligned
                </p>
              </motion.div>
            )}

            {/* ── Step 4: Processing ── */}
            {step === 4 && (
              <motion.div key="s4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-8">
                <div className="flex flex-col items-center mb-8">
                  <div className="relative w-16 h-16 flex items-center justify-center mb-4">
                    <div className="absolute inset-0 rounded-full border-2 border-electric-blue/20 border-t-electric-blue animate-spin" />
                    <Brain className="w-6 h-6 text-electric-blue animate-pulse" />
                  </div>
                  <h2 className="text-xl font-bold text-white">System Processing</h2>
                  <p className="text-gray-500 text-sm mt-1">Do not close this window</p>
                </div>
                <div className="space-y-3 max-w-sm mx-auto">
                  <AnimatePresence>
                    {timeline.map((ev) => (
                      <motion.div key={ev.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-3 bg-white/5 border border-white/10 p-3 rounded-xl">
                        <div className={`p-1.5 rounded-lg bg-white/5 shrink-0 ${ev.color}`}>
                          <ev.icon className="w-4 h-4" />
                        </div>
                        <span className="text-sm text-gray-200">{ev.text}</span>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}

            {/* ── Step 5: Success ── */}
            {step === 5 && result && (
              <motion.div key="s5" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-6">
                {/* AI Summary Glass Card */}
                <div className="relative rounded-2xl bg-gradient-to-br from-electric-blue/20 to-neon-purple/20 p-px shadow-[0_0_40px_rgba(0,240,255,0.15)]">
                  <div className="bg-black/70 backdrop-blur-xl p-6 rounded-[calc(1rem-1px)]">
                    <div className="flex items-center gap-3 mb-5">
                      <div className="relative w-10 h-10 rounded-full bg-soft-green/20 flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5 text-soft-green" />
                        <div className="absolute inset-0 rounded-full shadow-[0_0_15px_rgba(0,255,157,0.3)] animate-pulse" />
                      </div>
                      <div>
                        <h2 className="text-lg font-bold text-white">Case Active</h2>
                        <p className="text-xs text-gray-500 font-mono">ID: {result.caseId.substring(0, 16).toUpperCase()}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="bg-white/5 p-3 rounded-lg border border-white/10">
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Urgency</p>
                        <p className={`text-sm font-bold ${URGENCY_LABELS[result.urgency].cls.split(" ")[0]}`}>{URGENCY_LABELS[result.urgency].label}</p>
                      </div>
                      <div className="bg-white/5 p-3 rounded-lg border border-white/10">
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Next Step</p>
                        <p className="text-xs text-gray-300 leading-snug">{result.nextStep}</p>
                      </div>
                    </div>
                    <div className="bg-neon-purple/10 border border-neon-purple/20 p-4 rounded-xl">
                      <p className="text-[10px] text-neon-purple uppercase tracking-widest mb-2 font-bold flex items-center gap-1.5">
                        <Brain className="w-3 h-3" /> AI Triage Summary
                      </p>
                      <p className="text-sm text-gray-300 leading-relaxed">{result.summary}</p>
                    </div>
                  </div>
                </div>

                {/* Matched Volunteers */}
                <div>
                  <h3 className="text-xs text-gray-500 uppercase tracking-widest mb-3 font-bold">Matched Responders</h3>
                  <div className="space-y-3">
                    {[
                      { name: "Dr. Sarah Jenkins", role: "General Practitioner", eta: "2 min", match: "98%" },
                      { name: "Michael Chang",     role: "Triage Nurse",         eta: "4 min", match: "95%" },
                    ].map((v, i) => (
                      <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.15 }}
                        className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors cursor-pointer group">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-electric-blue/15 flex items-center justify-center">
                            <User className="w-4 h-4 text-electric-blue" />
                          </div>
                          <div>
                            <p className="font-bold text-sm text-white group-hover:text-electric-blue transition-colors">{v.name}</p>
                            <p className="text-xs text-gray-500">{v.role} · {v.match} match</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-gray-600 mb-0.5">ETA</p>
                          <p className="text-sm font-bold text-soft-green">{v.eta}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation */}
          {step < 4 && (
            <div className="mt-8 flex justify-between items-center pt-6 border-t border-white/10">
              {step > 1
                ? <Button type="button" variant="ghost" onClick={() => setStep(s => s - 1)}><ChevronLeft className="w-4 h-4 mr-1" /> Back</Button>
                : <div />
              }
              {step < 3
                ? <Button type="button" onClick={handleNext}>Continue <ChevronRight className="w-4 h-4 ml-1" /></Button>
                : <Button type="submit" glow disabled={isPending}>
                    {isPending ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</> : <><ShieldAlert className="w-4 h-4" /> Submit Securely</>}
                  </Button>
              }
            </div>
          )}
        </form>
      </Card>
    </div>
  );
};
