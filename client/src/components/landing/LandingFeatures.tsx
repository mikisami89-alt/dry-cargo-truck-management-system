import { motion } from "framer-motion";
import {
  Activity,
  BarChart3,
  Boxes,
  Cpu,
  Map,
  Radio,
  Shield,
  Truck,
  Users,
} from "lucide-react";

import { easeOutExpo } from "./motion";
import { Reveal } from "./Reveal";

const features = [
  {
    title: "RFID truck onboarding",
    body: "Authoritative vehicle and trailer pairing with scan windows tuned for your yard topology.",
    icon: Radio,
  },
  {
    title: "Driver management",
    body: "Credential-aware access with route-ready assignments and exception-aware checklists.",
    icon: Users,
  },
  {
    title: "Cargo coordination",
    body: "Manifest intelligence that keeps bookings, seals, and custody events in continuous sync.",
    icon: Boxes,
  },
  {
    title: "Fleet tracking",
    body: "Operational posture across convoys, dwell, and handoffs — not just dots on a map.",
    icon: Map,
  },
  {
    title: "Employee operations",
    body: "Gate, dock, and control-room workflows aligned to the same RFID substrate customers see.",
    icon: Cpu,
  },
  {
    title: "Real-time monitoring",
    body: "Live signals for scans, gate decisions, and cargo state with operational-grade latency.",
    icon: Activity,
  },
  {
    title: "Analytics dashboard",
    body: "Throughput, SLA risk, and exception narratives grounded in RFID-backed evidence.",
    icon: BarChart3,
  },
  {
    title: "Secure enterprise infrastructure",
    body: "Hardened roles, auditable actions, and least-privilege paths across the logistics mesh.",
    icon: Shield,
  },
] as const;

export function LandingFeatures() {
  return (
    <section id="features" className="relative scroll-mt-28 border-t border-line/60 bg-ink/35 py-20 md:py-28">
      <div className="mx-auto max-w-[1400px] px-4 md:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-mist">Platform capabilities</p>
          <h2 className="mt-3 font-display text-3xl font-semibold text-fog md:text-4xl">
            Everything your logistics control plane expects — in one disciplined stack
          </h2>
          <p className="mt-4 text-base leading-relaxed text-mist md:text-lg">
            Each capability is built to feel operational first: precise language, tight visual rhythm,
            and interactions that respect how enterprise teams actually move freight.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {features.map((f, i) => (
            <motion.article
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, ease: easeOutExpo, delay: (i % 4) * 0.04 }}
              whileHover={{ y: -4 }}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-gradient-to-b from-panel/65 to-graphite/90 p-5 shadow-[0_26px_80px_-52px_rgba(0,0,0,0.95)] transition-[border-color,box-shadow] hover:border-beam/25 hover:shadow-[0_32px_100px_-50px_rgba(125,211,252,0.12)]"
            >
              <div className="pointer-events-none absolute -right-12 top-0 h-36 w-36 rounded-full bg-beam/10 opacity-0 blur-3xl transition group-hover:opacity-100" />
              <div className="relative mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-void/55 text-beam">
                <f.icon className="h-6 w-6" strokeWidth={1.35} />
              </div>
              <h3 className="relative font-display text-lg font-semibold text-fog">{f.title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-mist">{f.body}</p>
              <div className="relative mt-5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-mist">
                <Truck className="h-3.5 w-3.5 text-signal" />
                Operational layer
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
