import { motion } from "framer-motion";
import { Activity, Box, Radio, Truck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { easeOutExpo } from "./motion";
import { Reveal } from "./Reveal";

const baseLogs = [
  { t: "14:02:11", tag: "EPC-9F2A", msg: "Gate A · inbound read · confidence high" },
  { t: "14:02:09", tag: "LANE-04", msg: "Truck pairing confirmed · manifest checksum OK" },
  { t: "14:02:04", tag: "OPS", msg: "Dock 6 pre-advised · RFID staging armed" },
  { t: "14:01:58", tag: "FLEET", msg: "Convoy NC-18 · dwell within SLA window" },
  { t: "14:01:51", tag: "CARGO", msg: "Seal continuity verified · custody unchanged" },
  { t: "14:01:44", tag: "EPC-3C11", msg: "Secondary read · anti-collision resolved" },
  { t: "14:01:39", tag: "GATE", msg: "Automatic authorization issued · lane clear" },
] as const;

export function LandingLiveOps() {
  const [tick, setTick] = useState(0);
  const logs = useMemo(() => {
    const rotated = [...baseLogs.slice(tick % baseLogs.length), ...baseLogs.slice(0, tick % baseLogs.length)];
    return rotated.slice(0, 6);
  }, [tick]);

  useEffect(() => {
    const id = window.setInterval(() => setTick((n) => n + 1), 2600);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section id="operations" className="relative scroll-mt-28 border-t border-line/60 py-20 md:py-28">
      <div className="mx-auto max-w-[1400px] px-4 md:px-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-mist">Live operations preview</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-fog md:text-4xl">
              The control room hum — without the noise
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-mist md:text-lg">
              RFID logs, truck movements, onboarding activity, and cargo flow surface as a single,
              intelligible rhythm. Indicators breathe; events resolve; operators stay ahead of
              exceptions.
            </p>

            <div className="mt-8 flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-mist">
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-panel/60 px-3 py-1.5 text-fog">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal/45 opacity-70" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
                </span>
                Live stream
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5">
                <Activity className="h-3.5 w-3.5 text-beam" />
                Signal health
              </span>
            </div>
          </Reveal>

          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.65, ease: easeOutExpo }}
            className="relative overflow-hidden rounded-[1.65rem] border border-line bg-gradient-to-br from-graphite/95 via-ink to-void shadow-[0_40px_120px_-48px_rgba(0,0,0,0.95)]"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-mist">
                <Radio className="h-4 w-4 text-signal" />
                RFID / fleet fabric
              </div>
              <div className="flex items-center gap-2 text-[11px] text-mist">
                <Truck className="h-3.5 w-3.5 text-beam" />
                Preview mode
              </div>
            </div>

            <div className="grid gap-4 p-5 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
              <div className="rounded-2xl border border-line bg-void/55 p-4">
                <div className="mb-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.16em] text-mist">
                  <span>Event ledger</span>
                  <span className="text-signal">streaming</span>
                </div>
                <div className="space-y-2.5">
                  {logs.map((row, idx) => (
                    <motion.div
                      key={`${row.t}-${idx}`}
                      layout
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.35, ease: easeOutExpo }}
                      className="flex gap-3 rounded-xl border border-line/70 bg-panel/40 px-3 py-2.5"
                    >
                      <span className="w-16 shrink-0 font-mono text-[11px] text-mist">{row.t}</span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-beam">{row.tag}</p>
                        <p className="truncate text-xs text-fog">{row.msg}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl border border-line bg-panel/45 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mist">Onboarding funnel</p>
                  <div className="mt-4 space-y-3">
                    {[
                      { label: "Pre-arrival", pct: 86, tone: "bg-signal/80" },
                      { label: "RFID validation", pct: 72, tone: "bg-beam/80" },
                      { label: "Cargo release", pct: 58, tone: "bg-signal/60" },
                    ].map((row) => (
                      <div key={row.label}>
                        <div className="mb-1 flex items-center justify-between text-[11px] text-mist">
                          <span>{row.label}</span>
                          <span className="font-mono text-fog">{row.pct}%</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-line">
                          <motion.div
                            className={`h-full rounded-full ${row.tone}`}
                            initial={{ width: "0%" }}
                            animate={{ width: `${row.pct}%` }}
                            transition={{ duration: 1.1, ease: easeOutExpo }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-line bg-panel/45 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mist">
                      Cargo flow
                    </p>
                    <Box className="h-4 w-4 text-beam" />
                  </div>
                  <div className="mt-4 flex h-24 items-end gap-1">
                    {[40, 62, 48, 74, 56, 68, 52, 80, 60].map((h, i) => (
                      <motion.div
                        key={i}
                        className="flex-1 rounded-t-md bg-gradient-to-t from-beam/15 to-signal/55"
                        initial={{ height: "8%" }}
                        animate={{ height: `${h}%` }}
                        transition={{ duration: 0.9, ease: easeOutExpo, delay: i * 0.04 }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
