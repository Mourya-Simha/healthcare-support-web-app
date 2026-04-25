"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { ShieldAlert, Users, Zap, ArrowRight, Activity, Globe, Lock, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import Link from "next/link";
import { useRef } from "react";

const STATS = [
  { label: "Patients Served", value: "10,000+", sub: "in 47 cities" },
  { label: "Avg. Response", value: "< 2 min", sub: "AI-powered routing" },
  { label: "Active Volunteers", value: "2,500+", sub: "globally verified" },
  { label: "Resolution Rate", value: "96.4%", sub: "first-contact resolution" },
];

const FEATURES = [
  {
    title: "Instant Triage",
    description: "AI analyzes your situation in real-time, detects urgency keywords, and routes your case to the right volunteer immediately — no human delay.",
    icon: Zap,
    gradient: "from-electric-blue/20 to-transparent",
    iconColor: "text-electric-blue",
    iconBg: "bg-electric-blue/10",
    tag: "Core AI",
  },
  {
    title: "Global Volunteer Network",
    description: "Over 2,500 verified medical professionals, nurses, and support staff available around the clock across 47 countries.",
    icon: Globe,
    gradient: "from-neon-purple/20 to-transparent",
    iconColor: "text-neon-purple",
    iconBg: "bg-neon-purple/10",
    tag: "Network",
  },
  {
    title: "Secure & Compliant",
    description: "End-to-end encrypted transmission. HIPAA-aligned data handling. Your medical information is never stored or shared without explicit consent.",
    icon: Lock,
    gradient: "from-soft-green/20 to-transparent",
    iconColor: "text-soft-green",
    iconBg: "bg-soft-green/10",
    tag: "Security",
  },
];

const TESTIMONIALS = [
  { name: "Dr. Priya Nair", role: "Volunteer, General Medicine", quote: "The triage AI saved us hours of manual sorting. Cases arrive pre-classified. It's the most organized support system I've used.", avatar: "PN" },
  { name: "James Okafor", role: "Patient, Lagos", quote: "Within 3 minutes of submitting my form, a nurse called me back. I was absolutely stunned by the speed.", avatar: "JO" },
  { name: "Sandra Liu", role: "NGO Coordinator, Singapore", quote: "We deployed AuraHealth for our refugee health camps. The volunteer matching feature alone cut response times by 60%.", avatar: "SL" },
];

export default function Home() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <div className="flex flex-col w-full overflow-x-hidden">
      {/* ─── HERO ─── */}
      <section ref={heroRef} className="relative min-h-[100svh] flex flex-col items-center justify-center px-6 text-center overflow-hidden">
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="flex flex-col items-center">
          {/* Status pill */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel mb-8 cursor-default"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-electric-blue opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-electric-blue"></span>
            </span>
            <span className="text-sm font-medium text-gray-300">
              AI Triage Engine <span className="text-electric-blue font-bold">Online</span> · 2,500+ volunteers ready
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="text-5xl sm:text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] mb-6 max-w-5xl"
          >
            Aura Health
            <br />
            <span className="bg-gradient-to-r from-electric-blue via-neon-purple to-soft-green bg-clip-text text-transparent">
              Smart Healthcare
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-base md:text-xl text-gray-400 max-w-2xl leading-relaxed mb-10"
          >
            AuraHealth connects patients with verified medical volunteers in under 2 minutes using AI-powered triage. No bureaucracy. No wait rooms. Just care.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link href="/support">
              <Button size="lg" glow className="w-full sm:w-auto text-base font-bold">
                <ShieldAlert className="w-5 h-5" />
                Get Immediate Help
              </Button>
            </Link>
            <Link href="/volunteer">
              <Button size="lg" variant="outline" className="w-full sm:w-auto text-base">
                <Users className="w-5 h-5" />
                Join as Volunteer
              </Button>
            </Link>
          </motion.div>

          {/* Trust signals */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="mt-8 text-xs text-gray-600 flex items-center gap-2"
          >
            <Lock className="w-3 h-3" /> End-to-end encrypted · HIPAA-aligned · No account required
          </motion.p>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-gray-600"
        >
          <ChevronDown className="w-6 h-6" />
        </motion.div>
      </section>

      {/* ─── STATS ─── */}
      <section className="py-16 px-6 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STATS.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-panel rounded-2xl p-6 text-center group hover:border-electric-blue/30 transition-colors"
            >
              <p className="text-3xl lg:text-4xl font-black text-white mb-1 group-hover:text-electric-blue transition-colors">{s.value}</p>
              <p className="text-sm font-semibold text-gray-300">{s.label}</p>
              <p className="text-xs text-gray-600 mt-1">{s.sub}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── FEATURES ─── */}
      <section className="py-20 px-6 max-w-7xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <span className="text-xs text-electric-blue uppercase tracking-[0.2em] font-bold mb-4 block">Platform Capabilities</span>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight">Built for Real Emergencies</h2>
          <p className="text-gray-400 mt-4 max-w-xl mx-auto">Not a chatbot. Not a directory. A complete operational layer for healthcare support.</p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {FEATURES.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: i * 0.15, duration: 0.6 }}
            >
              <Card hoverTilt className="h-full flex flex-col group cursor-default">
                <div className={`absolute inset-0 bg-gradient-to-br ${f.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl pointer-events-none`} />
                <div className="relative z-10 flex flex-col flex-1">
                  <div className="flex justify-between items-start mb-6">
                    <div className={`w-12 h-12 rounded-xl ${f.iconBg} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <f.icon className={`w-6 h-6 ${f.iconColor}`} />
                    </div>
                    <span className={`text-[10px] uppercase tracking-widest font-bold px-2 py-1 rounded-full border ${f.iconBg} ${f.iconColor} border-current/20`}>{f.tag}</span>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3 group-hover:text-electric-blue transition-colors">{f.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed flex-1">{f.description}</p>
                  <div className="flex items-center gap-2 mt-6 text-sm font-semibold text-electric-blue opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all">
                    Learn more <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── TESTIMONIALS ─── */}
      <section className="py-20 px-6 max-w-7xl mx-auto w-full pb-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <span className="text-xs text-neon-purple uppercase tracking-[0.2em] font-bold mb-4 block">Social Proof</span>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight">Trusted by Patients & Providers</h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12 }}
              className="glass-panel rounded-2xl p-6 flex flex-col gap-5 hover:border-white/20 transition-colors"
            >
              <p className="text-gray-300 text-sm leading-relaxed italic flex-1">"{t.quote}"</p>
              <div className="flex items-center gap-3 pt-4 border-t border-white/10">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-electric-blue to-neon-purple flex items-center justify-center text-sm font-black text-white shrink-0">
                  {t.avatar}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{t.name}</p>
                  <p className="text-xs text-gray-500">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── BOTTOM CTA ─── */}
      <section className="py-24 px-6 max-w-3xl mx-auto w-full text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl p-px bg-gradient-to-r from-electric-blue via-neon-purple to-soft-green"
        >
          <div className="bg-black/80 backdrop-blur-xl rounded-[calc(1.5rem-1px)] px-8 py-14 flex flex-col items-center gap-6">
            <Activity className="w-12 h-12 text-electric-blue" />
            <h2 className="text-3xl md:text-5xl font-black tracking-tight">Need help right now?</h2>
            <p className="text-gray-400 max-w-md">Our AI triage system is online 24/7. Submit a support request and we'll have a volunteer assigned in minutes.</p>
            <Link href="/support">
              <Button size="lg" glow className="text-base font-bold">
                Start Intake — It's Free <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
