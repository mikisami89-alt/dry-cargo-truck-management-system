import { motion } from "framer-motion";
import {
  BarChart3,
  Fingerprint,
  MapPinned,
  Scan,
  ShieldCheck,
  Waypoints,
} from "lucide-react";

import { easeOutExpo } from "./motion";
import { Reveal } from "./Reveal";

const steps = [
  {
    title: "RFID scan",
    body: "High-fidelity reads at the gate with anti-collision tuned for dense yard traffic.",
    icon: Scan,
  },
  {
    title: "Onboarding flow",
    body: "Truck identity, trailer pairing, and cargo manifests converge in one controlled sequence.",
    icon: Fingerprint,
  },
  {
    title: "Gate automation",
    body: "Authoritative gate decisions driven by live RFID state — fewer exceptions, less friction.",
    icon: ShieldCheck,
  },
  {
    title: "Real-time tracking",
    body: "Fleet posture and cargo milestones stream continuously for operators and stakeholders.",
    icon: MapPinned,
  },
  {
    title: "Cargo verification",
    body: "EPC-level checks align physical movement with digital custody across every handoff.",
    icon: Waypoints,
  },
  {
    title: "Operational analytics",
    body: "Signal-rich histories that explain throughput, dwell, and exceptions — not just counts.",
    icon: BarChart3,
  },
] as const;

export function LandingRfid() {
  return (
    <section id="rfid" className="relative scroll-mt-28 py-20 md:py-28">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_20%_30%,rgba(94,234,212,0.06),transparent_60%)]" />
      <div className="relative mx-auto max-w-[1400px] px-4 md:px-8">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-mist">RFID automation</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-fog md:text-4xl">
              Smart infrastructure that behaves like your yard already thinks
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-mist md:text-lg">
              From first read to final proof-of-delivery, Dry Cargo TMS keeps RFID, fleet, and cargo
              semantics aligned. The outcome is an operational mesh that feels inevitable — because
              every signal has a place.
            </p>

            <div className="relative mt-10 hidden h-[420px] rounded-[1.5rem] border border-line bg-gradient-to-b from-panel/60 to-void/80 p-6 lg:block">
              <div className="absolute left-8 top-10 bottom-10 w-px bg-gradient-to-b from-signal/60 via-beam/30 to-transparent" />
              <motion.div
                className="absolute left-8 top-10 h-24 w-px bg-gradient-to-b from-signal to-beam"
                animate={{ y: [0, 220, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              />
              <div className="relative space-y-8 pl-14">
                {["Ingress", "Validate", "Authorize", "Release"].map((label, idx) => (
                  <div key={label} className="flex items-center gap-4">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-signal/35 bg-signal-soft text-xs font-semibold text-signal">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-fog">{label}</p>
                      <p className="text-xs text-mist">RFID-correlated state transition</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="absolute bottom-6 left-6 right-6 text-[11px] leading-relaxed text-mist">
                Glow paths are illustrative of orchestration logic — your deployment inherits the same
                disciplined sequencing without the theater.
              </p>
            </div>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2">
            {steps.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.55, ease: easeOutExpo, delay: i * 0.05 }}
                whileHover={{ y: -3 }}
                className="group relative overflow-hidden rounded-2xl border border-line bg-graphite/70 p-5 shadow-[0_24px_70px_-50px_rgba(0,0,0,0.9)] transition-[border-color,box-shadow] hover:border-signal/25 hover:shadow-[0_28px_90px_-48px_rgba(94,234,212,0.12)]"
              >
                <div className="pointer-events-none absolute inset-0 opacity-0 transition group-hover:opacity-100">
                  <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-signal/10 blur-3xl" />
                </div>
                <div className="relative flex items-start gap-4">
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-line bg-void/60 text-signal">
                    <step.icon className="h-6 w-6" strokeWidth={1.4} />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-fog">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-mist">{step.body}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
