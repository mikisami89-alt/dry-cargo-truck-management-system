import { motion } from "framer-motion";
import { Headset, Package, Radio, Route, ScanLine, Shield } from "lucide-react";
import { Link } from "react-router-dom";

import { ROUTES } from "@/utils/constants";

import { easeOutExpo } from "./motion";
import { Reveal } from "./Reveal";

const roles = [
  {
    title: "Customers",
    eyebrow: "Shipper & receiver access",
    description:
      "Register, authenticate, and follow cargo with the same operational language your yard uses — bookings, milestones, and integrity signals without noise.",
    bullets: ["Register", "Login", "Track cargo", "View shipments"],
    cta: { label: "Customer access", to: ROUTES.AUTH_CUSTOMER_LOGIN },
    secondary: { label: "Create account", to: ROUTES.AUTH_REGISTER },
    icon: Package,
    accent: "from-beam/15 via-signal/10 to-transparent",
  },
  {
    title: "Drivers",
    eyebrow: "Convoy execution",
    description:
      "Purpose-built for route discipline, RFID verification moments, and delivery workflows that stay synchronized with gate and dock reality.",
    bullets: ["Driver login", "Route operations", "RFID verification", "Delivery workflows"],
    cta: { label: "Driver login", to: ROUTES.AUTH_DRIVER },
    icon: Route,
    accent: "from-signal/15 via-beam/10 to-transparent",
  },
  {
    title: "Employees",
    eyebrow: "Yard & control operations",
    description:
      "RFID operations, gate scanning, cargo onboarding, and monitoring dashboards converge for teams who own throughput and exceptions.",
    bullets: ["RFID operations", "Gate scanning", "Cargo onboarding", "Monitoring dashboard"],
    cta: { label: "Employee login", to: ROUTES.AUTH_EMPLOYEE },
    icon: ScanLine,
    accent: "from-mist/10 via-signal/10 to-transparent",
  },
] as const;

export function LandingRoles() {
  return (
    <section className="relative py-20 md:py-28">
      <div className="pointer-events-none absolute inset-x-0 top-24 h-64 bg-[radial-gradient(ellipse_at_center,rgba(94,234,212,0.07),transparent_65%)]" />
      <div className="relative mx-auto max-w-[1400px] px-4 md:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-mist">Role-based access</p>
          <h2 className="mt-3 font-display text-3xl font-semibold text-fog md:text-4xl">
            One platform — three operational personas, each with premium clarity
          </h2>
          <p className="mt-4 text-base leading-relaxed text-mist md:text-lg">
            Customers see cargo truth. Drivers see execution. Employees see the full RFID-backed
            operational surface — without compromising enterprise boundaries.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {roles.map((role, i) => (
            <motion.div
              key={role.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.55, ease: easeOutExpo, delay: i * 0.08 }}
              whileHover={{ y: -5 }}
              className="relative flex h-full flex-col overflow-hidden rounded-[1.65rem] border border-line bg-gradient-to-b from-panel/70 to-void/90 p-6 shadow-[0_36px_120px_-56px_rgba(0,0,0,0.95)]"
            >
              <div
                className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${role.accent} opacity-80`}
              />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-mist">
                    {role.eyebrow}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-fog">{role.title}</h3>
                </div>
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-void/60 text-signal shadow-[0_0_28px_-10px_rgba(94,234,212,0.45)]">
                  <role.icon className="h-6 w-6" strokeWidth={1.35} />
                </span>
              </div>

              <p className="relative mt-4 text-sm leading-relaxed text-mist">{role.description}</p>

              <ul className="relative mt-6 space-y-2.5 text-sm text-fog">
                {role.bullets.map((b) => (
                  <li key={b} className="flex items-center gap-2.5 text-mist">
                    <Shield className="h-4 w-4 shrink-0 text-signal" />
                    <span className="text-fog">{b}</span>
                  </li>
                ))}
              </ul>

              <div className="relative mt-8 flex flex-wrap gap-2">
                <Link
                  to={role.cta.to}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-signal/35 bg-signal-soft px-4 py-3 text-sm font-semibold text-fog no-underline shadow-[0_0_28px_-12px_rgba(94,234,212,0.45)] transition hover:border-signal/55 min-[360px]:flex-none"
                >
                  <Radio className="h-4 w-4" />
                  {role.cta.label}
                </Link>
                {"secondary" in role && role.secondary ? (
                  <Link
                    to={role.secondary.to}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-panel/50 px-4 py-3 text-sm font-semibold text-fog no-underline transition hover:border-white/15 min-[360px]:flex-none"
                  >
                    {role.secondary.label}
                  </Link>
                ) : null}
              </div>

              <div className="relative mt-6 flex items-center gap-2 border-t border-line/80 pt-4 text-[11px] text-mist">
                <Headset className="h-3.5 w-3.5 text-beam" />
                Enterprise support paths mirror these roles — no accidental privilege bleed.
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
