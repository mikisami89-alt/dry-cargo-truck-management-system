import { AnimatePresence, motion } from "framer-motion";
import {
  Menu,
  Moon,
  Search,
  Sun,
  Truck,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/context/ThemeProvider";
import { ROUTES } from "@/utils/constants";
import { getDashboardPathForRole } from "@/utils/roleRoutes";
import { LanguageSelector } from "@/components/common/LanguageSelector";

type HomeNavbarProps = {
  onHeroSearch?: (query: string) => void;
};

export function HomeNavbar({ onHeroSearch }: HomeNavbarProps) {
  const { t } = useTranslation("home");
  const { t: tCommon } = useTranslation("common");
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, user, authReady } = useAuth();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [navQuery, setNavQuery] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function submitNavSearch(e: React.FormEvent) {
    e.preventDefault();
    onHeroSearch?.(navQuery.trim());
    document.getElementById("featured-fleet")?.scrollIntoView({ behavior: "smooth" });
    setMobileOpen(false);
  }

  const navClass = scrolled
    ? "border-white/10 bg-black/40 shadow-lg shadow-black/30 backdrop-blur-xl"
    : "border-transparent bg-black/20 backdrop-blur-md";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${navClass}`}
    >
      <motion.div
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45 }}
        className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-3 md:gap-4 md:px-6 lg:px-8"
      >
        <Link
          to={ROUTES.HOME}
          className="flex min-w-0 shrink-0 items-center gap-2.5 no-underline"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#1E40AF] to-[#14B8A6] text-sm font-bold text-white shadow-md">
            <Truck className="h-5 w-5" strokeWidth={2} />
          </span>
          <span className="hidden min-w-0 flex-col sm:flex">
            <span className="truncate font-display text-sm font-bold leading-tight text-white lg:text-[15px]">
              Dry Cargo TMS
            </span>
            <span className="hidden truncate text-[10px] font-medium text-white/70 xl:block">
              {t("platformName")}
            </span>
          </span>
        </Link>

        <nav
          className="hidden flex-1 items-center justify-center gap-6 text-sm font-semibold text-white/85 lg:flex"
          aria-label="Primary"
        >
          <a
            href="#"
            className="rounded-lg bg-white/20 px-3 py-1.5 text-white no-underline"
          >
            {t("nav.home")}
          </a>
          <a
            href="#featured-operations"
            className="rounded-lg px-3 py-1.5 no-underline transition hover:bg-white/15 hover:text-white"
          >
            {t("nav.fleet")}
          </a>
          <a
            href="#featured-fleet"
            className="rounded-lg px-3 py-1.5 no-underline transition hover:bg-white/15 hover:text-white"
          >
            {t("nav.cargo")}
          </a>
        </nav>

        <form
          onSubmit={submitNavSearch}
          className="hidden max-w-xs flex-1 items-center lg:flex xl:max-w-sm"
        >
          <div className="flex w-full items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 py-2 backdrop-blur-sm">
            <Search className="h-4 w-4 shrink-0 text-white/70" />
            <input
              type="search"
              value={navQuery}
              onChange={(e) => setNavQuery(e.target.value)}
              placeholder={t("nav.searchPlaceholder")}
              className="w-full min-w-0 border-0 bg-transparent text-sm text-white outline-none placeholder:text-white/60"
            />
          </div>
        </form>

        <motion.div className="ml-auto flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-full text-white/85 transition hover:bg-white/15 hover:text-white"
            aria-label="Toggle theme"
          >
            {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </button>

          <div className="hidden sm:block">
            <LanguageSelector variant="transparent" />
          </div>

          {authReady && isAuthenticated && user ? (
            <Link
              to={getDashboardPathForRole(user.role)}
              className="hidden rounded-lg bg-white/20 px-4 py-2 text-sm font-semibold text-white no-underline shadow-sm backdrop-blur-sm transition hover:bg-white/30 sm:inline-flex"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                to={ROUTES.AUTH_LOGIN}
                className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-white/95 no-underline transition hover:bg-white/15 hover:text-white sm:inline-flex"
              >
                {tCommon("nav.login")}
              </Link>
              <Link
                to={ROUTES.AUTH_REGISTER}
                className="hidden rounded-lg bg-gradient-to-r from-[#1E40AF] to-[#14B8A6] px-4 py-2 text-sm font-bold text-white no-underline shadow-md transition hover:scale-105 sm:inline-flex"
              >
                {tCommon("nav.register")}
              </Link>
            </>
          )}

          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full text-white/85 transition hover:bg-white/15 hover:text-white lg:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-white/10 bg-black/50 backdrop-blur-xl lg:hidden"
          >
            <nav className="flex flex-col gap-1 px-4 py-4 text-sm font-semibold">
              <a href="#" className="rounded-lg bg-white/20 px-3 py-2 text-white no-underline">
                {t("nav.home")}
              </a>
              <a href="#featured-operations" className="rounded-lg px-3 py-2 text-white/85 no-underline transition hover:bg-white/15 hover:text-white">
                {t("nav.fleet")}
              </a>
              <a href="#featured-fleet" className="rounded-lg px-3 py-2 text-white/85 no-underline transition hover:bg-white/15 hover:text-white">
                {t("nav.cargo")}
              </a>
              <form onSubmit={submitNavSearch} className="mt-2 flex gap-2 px-3">
                <input
                  type="search"
                  value={navQuery}
                  onChange={(e) => setNavQuery(e.target.value)}
                  placeholder={t("nav.searchPlaceholder")}
                  className="flex-1 rounded-full border border-white/25 bg-white/15 px-4 py-2 text-sm text-white placeholder:text-white/60"
                />
              </form>
              <div className="mt-3 flex flex-col gap-2 px-3">
                <Link
                  to={ROUTES.AUTH_LOGIN}
                  className="rounded-lg border border-white/30 py-2.5 text-center font-semibold text-white no-underline transition hover:bg-white/10"
                >
                  {tCommon("nav.login")}
                </Link>
                <Link
                  to={ROUTES.AUTH_REGISTER}
                  className="rounded-lg bg-gradient-to-r from-[#1E40AF] to-[#14B8A6] py-2.5 text-center font-bold text-white no-underline"
                >
                  {tCommon("nav.register")}
                </Link>
              </div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
