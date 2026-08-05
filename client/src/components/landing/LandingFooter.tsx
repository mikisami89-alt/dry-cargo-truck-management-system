import { motion } from "framer-motion";
import { Mail, MapPin, Radio } from "lucide-react";
import { Link } from "react-router-dom";

import { ROUTES } from "@/utils/constants";

import { easeOutExpo } from "./motion";

const quick = [
  { label: "Platform overview", href: "#platform" },
  { label: "Capabilities", href: "#features" },
  { label: "RFID automation", href: "#rfid" },
  { label: "Operations preview", href: "#operations" },
] as const;

const access = [
  { label: "Customer login", to: ROUTES.AUTH_CUSTOMER_LOGIN },
  { label: "Customer registration", to: ROUTES.AUTH_REGISTER },
  { label: "Driver login", to: ROUTES.AUTH_DRIVER },
  { label: "Employee login", to: ROUTES.AUTH_EMPLOYEE },
] as const;

const legal = [
  { label: "Operational notices", href: "#contact" },
  { label: "Data handling", href: "#contact" },
  { label: "Service integrity", href: "#contact" },
] as const;

function scrollToHash(href: string) {
  if (!href.startsWith("#")) return;
  document.getElementById(href.slice(1))?.scrollIntoView({ behavior: "smooth" });
}

export function LandingFooter() {
  return (
    <footer id="contact" className="relative scroll-mt-28 border-t border-line/70 bg-void/80 pb-12 pt-16">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-beam/30 to-transparent" />
      <div className="mx-auto max-w-[1400px] px-4 md:px-8">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.55, ease: easeOutExpo }}
          >
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-signal/30 bg-signal-soft shadow-[0_0_28px_-8px_rgba(94,234,212,0.45)]">
                <Radio className="h-5 w-5 text-signal" strokeWidth={1.6} />
              </span>
              <div>
                <p className="font-display text-xl font-semibold text-fog">Dry Cargo TMS</p>
                <p className="text-xs uppercase tracking-[0.22em] text-mist">RFID logistics infrastructure</p>
              </div>
            </div>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-mist">
              A premium operational surface for RFID-powered cargo management — connecting customers,
              drivers, and employees to the same intelligent logistics core.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm text-mist">
              <span className="inline-flex items-center gap-2 rounded-xl border border-line bg-panel/50 px-3 py-2">
                <MapPin className="h-4 w-4 text-beam" />
                Global deployments, regional compliance
              </span>
              <a
                href="mailto:operations@drycargotms.com"
                className="inline-flex items-center gap-2 rounded-xl border border-line bg-panel/50 px-3 py-2 text-fog no-underline transition hover:border-signal/35"
              >
                <Mail className="h-4 w-4 text-signal" />
                operations@drycargotms.com
              </a>
            </div>
          </motion.div>

          <div className="grid gap-10 sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-mist">Quick links</p>
              <ul className="mt-4 space-y-2.5 text-sm text-fog">
                {quick.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      className="text-mist no-underline transition hover:text-fog"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToHash(item.href);
                      }}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-mist">Role access</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {access.map((item) => (
                  <li key={item.label}>
                    <Link to={item.to} className="text-mist no-underline transition hover:text-fog">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-mist">Operational</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {legal.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      className="text-mist no-underline transition hover:text-fog"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToHash(item.href);
                      }}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line/80 pt-6 text-xs text-mist md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Dry Cargo TMS. Enterprise logistics intelligence.</p>
          <p className="text-[11px] leading-relaxed md:text-right">
            RFID integrations, APIs, and role routing remain unchanged — this experience is the public
            operational façade only.
          </p>
        </div>
      </div>
    </footer>
  );
}
