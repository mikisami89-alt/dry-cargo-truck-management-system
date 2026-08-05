import { motion } from "framer-motion";
import { Box, Radio, Search, Truck } from "lucide-react";
import { useState } from "react";

import { useLanguage } from "@/context/LanguageProvider";

type HomeHeroProps = {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: () => void;
};

export function HomeHero({ searchQuery, onSearchChange, onSearchSubmit }: HomeHeroProps) {
  const { t } = useLanguage();
  const [focused, setFocused] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSearchSubmit();
  }

  return (
    <section className="relative min-h-screen overflow-hidden">
      {/* ═══ VIDEO BACKGROUND LAYER ═══ */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 h-full w-full object-cover z-0"
      >
        <source src="/hero-video.mp4" type="video/mp4" />
      </video>

      {/* ═══ DARK NAVY OVERLAY ═══ */}
      <div
        className="absolute inset-0 z-10"
        style={{ background: "rgba(4, 10, 22, 0.65)" }}
      />

      {/* ═══ ROYAL BLUE GRADIENT OVERLAY ═══ */}
      <div
        className="absolute inset-0 z-10"
        style={{
          background:
            "linear-gradient(135deg, rgba(30,64,175,0.45) 0%, rgba(8,18,32,0.3) 50%, rgba(20,184,166,0.25) 100%)",
        }}
      />

      {/* ═══ ANIMATED MOVING GLOW ═══ */}
      <motion.div
        className="absolute inset-0 z-10 opacity-40"
        animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 30%, rgba(255,255,255,0.12), transparent 50%), radial-gradient(circle at 80% 70%, rgba(255,255,255,0.08), transparent 45%)",
          backgroundSize: "200% 200%",
        }}
      />

      {/* ═══ SUBTLE GRID PATTERN ═══ */}
      <div
        className="absolute inset-0 z-10 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "50px 50px",
        }}
      />

      {/* ═══ BOTTOM FADE TO BLEND WITH PAGE ═══ */}
      <div
        className="absolute bottom-0 inset-x-0 h-48 z-10"
        style={{
          background: "linear-gradient(to bottom, transparent, rgba(8,18,32,0.85))",
        }}
      />

      {/* ═══ HERO CONTENT (ABOVE VIDEO) ═══ */}
      <div className="relative z-20 flex min-h-screen flex-col items-center justify-center px-4 py-24 md:py-32">
        {/* Floating decorative icons */}
        <motion.div
          className="pointer-events-none absolute left-[8%] top-[32%] hidden text-white/15 lg:block"
          animate={{ y: [0, -12, 0] }}
          transition={{ duration: 5, repeat: Infinity }}
        >
          <Truck className="h-24 w-24" strokeWidth={1} />
        </motion.div>
        <motion.div
          className="pointer-events-none absolute right-[10%] top-[26%] hidden text-white/12 lg:block"
          animate={{ y: [0, 14, 0] }}
          transition={{ duration: 6, repeat: Infinity, delay: 0.5 }}
        >
          <Radio className="h-20 w-20" strokeWidth={1} />
        </motion.div>
        <motion.div
          className="pointer-events-none absolute bottom-[22%] right-[22%] hidden text-white/10 md:block"
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 7, repeat: Infinity, delay: 1 }}
        >
          <Box className="h-16 w-16" strokeWidth={1} />
        </motion.div>

        {/* Hero content */}
        <div className="relative mx-auto max-w-4xl text-center">
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl md:text-5xl lg:text-[3.25rem]"
            style={{ textShadow: "0 2px 32px rgba(0,0,0,0.7)" }}
          >
            {t.hero.title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="mx-auto mt-5 max-w-2xl text-base text-white/95 md:text-lg"
            style={{ textShadow: "0 1px 16px rgba(0,0,0,0.6)" }}
          >
            {t.hero.subtitle}
          </motion.p>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2 }}
            onSubmit={handleSubmit}
            className={`mx-auto mt-10 flex max-w-2xl flex-col gap-2 rounded-full bg-white/98 p-2 shadow-2xl shadow-black/50 backdrop-blur-sm transition sm:flex-row sm:items-center ${focused ? "ring-4 ring-white/40" : ""
              }`}
          >
            <div className="flex flex-1 items-center gap-3 px-5 py-2">
              <Search className="h-5 w-5 shrink-0 text-gray-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                placeholder={t.hero.searchPlaceholder}
                className="w-full border-0 bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400 md:text-base"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-gradient-to-r from-[#1E40AF] to-[#14B8A6] px-8 py-3.5 text-sm font-bold text-white shadow-md shadow-[#14B8A6]/30 transition hover:scale-[1.02] active:scale-[0.98]"
            >
              {t.hero.search}
            </button>
          </motion.form>
        </div>
      </div>
    </section>
  );
}
