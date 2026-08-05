import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  Radio,
  UserCircle2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "@/hooks/useAuth";
import { ROLES, ROUTES } from "@/utils/constants";
import { getDashboardPathForRole } from "@/utils/roleRoutes";

const navItems = [
  { label: "Platform", href: "#platform" },
  { label: "Features", href: "#features" },
  { label: "RFID Automation", href: "#rfid" },
  { label: "Operations", href: "#operations" },
  { label: "Contact", href: "#contact" },
] as const;

function scrollToHash(href: string) {
  if (!href.startsWith("#")) return;
  const id = href.slice(1);
  const el = document.getElementById(id);
  el?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function LandingNav() {
  const { isAuthenticated, user, logout, authReady } = useAuth();
  const showAuth = authReady;
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate(ROUTES.HOME, { replace: true });
    setOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const shellClass = scrolled
    ? "border-line/80 bg-graphite/75 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.65)] backdrop-blur-2xl"
    : "border-line/50 bg-ink/45 backdrop-blur-xl";

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-4 pt-5 md:px-8">
      <div className={`pointer-events-auto mx-auto max-w-[1400px] ${shellClass} rounded-2xl border px-4 py-3 transition-[background,box-shadow,border-color,backdrop-filter] duration-500 md:px-6`}>
        <div className="flex items-center justify-between gap-4">
          <Link
            to={ROUTES.HOME}
            className="group flex min-w-0 items-center gap-3 text-fog no-underline hover:no-underline"
          >
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-signal/25 bg-signal-soft shadow-[0_0_24px_-4px_rgba(94,234,212,0.35)]">
              <Radio className="h-5 w-5 text-signal" strokeWidth={1.75} />
              <span className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/5" />
            </span>
            <span className="min-w-0">
              <span className="font-display text-lg font-semibold tracking-wide text-fog md:text-xl">
                Dry Cargo TMS
              </span>
              <span className="mt-0.5 hidden text-[11px] font-medium uppercase tracking-[0.22em] text-mist sm:block">
                RFID logistics core
              </span>
            </span>
          </Link>

          <nav
            className="hidden items-center gap-8 text-sm font-medium text-mist lg:flex"
            aria-label="Primary"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="relative text-mist no-underline transition-colors hover:text-fog"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToHash(item.href);
                }}
              >
                {item.label}
                <span className="pointer-events-none absolute -bottom-1 left-0 h-px w-0 bg-gradient-to-r from-signal/80 to-beam/60 transition-[width] duration-300 group-hover:w-full" />
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex lg:flex-wrap lg:justify-end">
            {showAuth && isAuthenticated && user ? (
              <>
                <Link
                  to={getDashboardPathForRole(user.role)}
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-panel/60 px-3 py-2 text-sm font-medium text-fog no-underline shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition hover:border-signal/30 hover:text-fog"
                >
                  <LayoutDashboard className="h-4 w-4 text-signal" />
                  Dashboard
                </Link>
                {user.role === ROLES.CUSTOMER ? (
                  <Link
                    to={ROUTES.CUSTOMER_BOOKINGS}
                    className="inline-flex items-center gap-2 rounded-xl border border-transparent px-3 py-2 text-sm font-medium text-mist no-underline transition hover:text-fog"
                  >
                    Shipments
                  </Link>
                ) : null}
                <span className="max-w-[120px] truncate text-xs text-mist xl:max-w-[160px]" title={user.name}>
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-sm font-medium text-mist transition hover:border-white/15 hover:text-fog"
                >
                  <LogOut className="h-4 w-4" />
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  to={ROUTES.AUTH_LOGIN}
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-panel/40 px-3 py-2 text-sm font-medium text-fog no-underline transition hover:border-white/12"
                >
                  <UserCircle2 className="h-4 w-4 text-beam" />
                  Sign in
                </Link>
                <Link
                  to={ROUTES.AUTH_REGISTER}
                  className="inline-flex items-center gap-2 rounded-xl border border-signal/35 bg-gradient-to-b from-signal-soft to-beam-soft px-4 py-2.5 text-sm font-semibold text-fog no-underline shadow-[0_0_32px_-8px_rgba(94,234,212,0.55),inset_0_1px_0_rgba(255,255,255,0.08)] transition hover:border-signal/55 hover:shadow-[0_0_40px_-6px_rgba(94,234,212,0.65)]"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-panel/50 text-fog lg:hidden"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-auto fixed inset-0 z-40 bg-void/70 backdrop-blur-sm lg:hidden"
            onClick={() => setOpen(false)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="absolute right-0 top-0 flex h-full w-[min(100%,380px)] flex-col border-l border-line bg-graphite/92 p-6 pt-24 shadow-[-24px_0_80px_rgba(0,0,0,0.55)] backdrop-blur-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <nav className="flex flex-col gap-1 text-sm font-medium" aria-label="Mobile">
                {navItems.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="rounded-xl px-3 py-3 text-fog no-underline hover:bg-panel/80"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToHash(item.href);
                      setOpen(false);
                    }}
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
              <div className="mt-8 flex flex-col gap-2 border-t border-line pt-6">
                {!showAuth || !isAuthenticated ? (
                  <>
                    <Link
                      to={ROUTES.AUTH_REGISTER}
                      className="rounded-xl border border-signal/35 bg-signal-soft px-4 py-3 text-center text-sm font-semibold text-fog no-underline shadow-[0_0_28px_-10px_rgba(94,234,212,0.55)]"
                    >
                      Register
                    </Link>
                    <Link
                      to={ROUTES.AUTH_LOGIN}
                      className="rounded-xl border border-line bg-panel/60 px-4 py-3 text-center text-sm font-medium text-fog no-underline"
                    >
                      Sign in
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to={getDashboardPathForRole(user?.role)}
                      className="rounded-xl border border-line bg-panel/70 px-4 py-3 text-center text-sm font-medium text-fog no-underline"
                    >
                      Open dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="rounded-xl border border-line px-4 py-3 text-sm font-medium text-mist"
                    >
                      Log out
                    </button>
                  </>
                )}
              </div>
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
