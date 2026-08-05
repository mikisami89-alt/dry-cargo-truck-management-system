import { motion } from "framer-motion";
import { Cpu, Radio, Shield, Truck, Users } from "lucide-react";

import { staggerContainer } from "./motion";
import { Reveal } from "./Reveal";

const stats = [
  {
    label: "Trucks managed",
    value: "480+",
    hint: "Fleet-linked assets",
    icon: Truck,
  },
  {
    label: "RFID scans processed",
    value: "12.4M",
    hint: "Yard & gate throughput",
    icon: Radio,
  },
  {
    label: "Active cargo operations",
    value: "1.2k",
    hint: "Concurrent workflows",
    icon: Cpu,
  },
  {
    label: "Fleet activity",
    value: "Live",
    hint: "Signal-aware routing",
    icon: Shield,
  },
  {
    label: "Verified drivers",
    value: "3.8k",
    hint: "Credential integrity",
    icon: Users,
  },
] as const;

export function LandingStats() {
  return (
    <section id="platform" className="relative scroll-mt-28 border-t border-line/60 bg-void/40 py-20 md:py-24">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-signal/35 to-transparent" />
      <div className="mx-auto max-w-[1400px] px-4 md:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-mist">Platform depth</p>
          <h2 className="mt-3 font-display text-3xl font-semibold text-fog md:text-4xl">
            Operational scale you can read at a glance
          </h2>
          <p className="mt-4 text-base leading-relaxed text-mist md:text-lg">
            Enterprise logistics is measured in signals, not slogans. Dry Cargo TMS unifies RFID
            telemetry with fleet and cargo workflows so leadership and operators share one truth.
          </p>
        </Reveal>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          className="mt-14 grid gap-4 sm:grid-cols-2 xl:grid-cols-5"
        >
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              variants={{
                hidden: { opacity: 0, y: 22 },
                show: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: i * 0.06 },
                },
              }}
              whileHover={{ y: -4 }}
              className="group relative overflow-hidden rounded-2xl border border-line bg-gradient-to-b from-panel/80 to-graphite/90 p-5 shadow-[0_28px_80px_-48px_rgba(0,0,0,0.85)]"
            >
              <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-signal/10 blur-3xl transition group-hover:bg-signal/15" />
              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-mist">{s.label}</p>
                  <p className="mt-3 font-display text-3xl font-semibold text-fog">{s.value}</p>
                  <p className="mt-2 text-xs text-mist">{s.hint}</p>
                </div>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-void/50 text-signal shadow-[0_0_24px_-8px_rgba(94,234,212,0.45)]">
                  <s.icon className="h-5 w-5" strokeWidth={1.5} />
                </span>
              </div>
              <div className="relative mt-5 h-px w-full overflow-hidden rounded-full bg-line">
                <motion.span
                  className="absolute inset-y-0 left-0 w-1/3 rounded-full bg-gradient-to-r from-signal/80 to-beam/40"
                  initial={{ x: "-100%" }}
                  animate={{ x: "320%" }}
                  transition={{ duration: 3.2, repeat: Infinity, ease: "linear", delay: i * 0.2 }}
                />
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
