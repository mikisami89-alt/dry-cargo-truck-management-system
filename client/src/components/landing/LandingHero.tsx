import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Box,
  Cpu,
  MapPin,
  Radio,
  ScanLine,
  ShieldCheck,
  Signal,
} from "lucide-react";
import { Link } from "react-router-dom";

import { ROUTES } from "@/utils/constants";

import { easeOutExpo } from "./motion";

function scrollToOperations() {
  document.getElementById("operations")?.scrollIntoView({ behavior: "smooth" });
}

export function LandingHero() {
  return (
    <section className="relative overflow-hidden pb-20 pt-28 md:pb-28 md:pt-36">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_55%_at_50%_-10%,rgba(94,234,212,0.09),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_85%_40%,rgba(125,211,252,0.06),transparent_50%)]" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: `linear-gradient(rgba(148,163,184,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.05) 1px, transparent 1px)`,
            backgroundSize: "64px 64px",
            maskImage: "radial-gradient(ellipse 70% 60% at 50% 40%, black 10%, transparent 75%)",
          }}
        />
      </div>

      <div className="relative mx-auto grid max-w-[1400px] gap-14 px-4 md:px-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-12">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: easeOutExpo }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-panel/50 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-mist shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal/50 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
            </span>
            Live infrastructure
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: easeOutExpo, delay: 0.05 }}
            className="font-display text-4xl font-semibold leading-[1.05] tracking-tight text-fog sm:text-5xl lg:text-[3.35rem] xl:text-6xl"
          >
            Enterprise logistics intelligence,{" "}
            <span className="bg-gradient-to-r from-signal via-fog to-beam bg-clip-text text-transparent">
              powered by RFID automation
            </span>
            .
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: easeOutExpo, delay: 0.12 }}
            className="mt-6 max-w-xl text-lg leading-relaxed text-mist md:text-xl"
          >
            Orchestrate truck onboarding, yard RFID scanning, fleet coordination, and cargo
            operations from one controlled surface — with live operational signals your teams can
            trust at the gate, on the road, and in the yard.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: easeOutExpo, delay: 0.2 }}
            className="mt-10 flex flex-wrap items-center gap-3"
          >
            <Link
              to={ROUTES.AUTH_REGISTER}
              className="group inline-flex items-center gap-2 rounded-2xl border border-signal/40 bg-gradient-to-b from-signal-soft to-beam-soft px-6 py-3.5 text-sm font-semibold text-fog no-underline shadow-[0_0_40px_-10px_rgba(94,234,212,0.55),inset_0_1px_0_rgba(255,255,255,0.08)] transition hover:border-signal/60 hover:shadow-[0_0_48px_-8px_rgba(94,234,212,0.65)]"
            >
              Get Started
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
            <button
              type="button"
              onClick={scrollToOperations}
              className="inline-flex items-center gap-2 rounded-2xl border border-line bg-panel/50 px-6 py-3.5 text-sm font-semibold text-fog shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition hover:border-white/12"
            >
              <Activity className="h-4 w-4 text-beam" />
              View Operations
            </button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: easeOutExpo, delay: 0.15 }}
          className="relative"
        >
          <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-signal/10 via-transparent to-beam/10 blur-3xl" />
          <div className="relative overflow-hidden rounded-[1.75rem] border border-line bg-gradient-to-br from-graphite/95 via-ink to-void shadow-[0_40px_120px_-40px_rgba(0,0,0,0.85)]">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-mist">
                <Cpu className="h-4 w-4 text-signal" />
                Operations mesh
              </div>
              <div className="flex items-center gap-2 text-[11px] font-medium text-mist">
                <Signal className="h-3.5 w-3.5 text-signal" />
                RFID uplink stable
              </div>
            </div>

            <div className="grid gap-4 p-5 md:grid-cols-2">
              <div className="rounded-2xl border border-line bg-panel/55 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-mist">
                    Gate scan
                  </span>
                  <ScanLine className="h-4 w-4 text-signal" />
                </div>
                <div className="relative mb-4 flex h-28 items-center justify-center rounded-xl border border-signal/20 bg-void/80">
                  <motion.div
                    className="absolute inset-x-8 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-signal/70 to-transparent"
                    animate={{ opacity: [0.45, 1, 0.45] }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                  />
                  <Radio className="relative h-10 w-10 text-signal" strokeWidth={1.25} />
                  <motion.span
                    className="pointer-events-none absolute inset-6 rounded-lg border border-signal/25"
                    animate={{ opacity: [0.2, 0.55, 0.2] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-mist">
                  <span className="inline-flex items-center gap-1.5 text-fog">
                    <span className="h-1.5 w-1.5 rounded-full bg-signal shadow-[0_0_10px_rgba(94,234,212,0.8)]" />
                    EPC verified
                  </span>
                  <span>42 ms</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="rounded-2xl border border-line bg-panel/40 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-medium text-mist">Active convoy</span>
                    <MapPin className="h-4 w-4 text-beam" />
                  </div>
                  <p className="font-display text-lg font-semibold text-fog">North yard · Lane 4</p>
                  <p className="mt-1 text-xs text-mist">RFID handoff · staging complete</p>
                </div>
                <div className="rounded-2xl border border-line bg-panel/40 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-medium text-mist">Cargo integrity</span>
                    <ShieldCheck className="h-4 w-4 text-signal" />
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-beam/25 bg-beam-soft">
                      <Box className="h-5 w-5 text-beam" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-fog">Sealed load manifest</p>
                      <p className="text-xs text-mist">Checksum aligned · chain-of-custody</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-line bg-void/60 px-5 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-mist">
                <span className="inline-flex items-center gap-2">
                  <Activity className="h-3.5 w-3.5 text-signal" />
                  Live coordination layer
                </span>
                <span className="rounded-full border border-line px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-fog">
                  Operational
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
