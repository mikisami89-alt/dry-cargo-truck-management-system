import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { useLanguage } from "@/context/LanguageProvider";
import { ROUTES } from "@/utils/constants";

export function HomeCta() {
  const { t } = useLanguage();

  return (
    <section className="bg-gray-100 dark:bg-gray-900 py-16 md:py-20">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mx-auto max-w-[1400px] px-4 md:px-8"
      >
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#1E40AF] to-[#14B8A6] px-8 py-14 text-center shadow-xl md:px-16 md:py-18">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.25),transparent_50%)]"
            aria-hidden
          />
          <h2 className="relative font-display text-2xl font-extrabold text-white md:text-4xl">
            {t.cta.title}
          </h2>
          <p className="relative mx-auto mt-4 max-w-2xl text-base text-white/95 md:text-lg">
            {t.cta.subtitle}
          </p>
          <div className="relative mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to={ROUTES.AUTH_REGISTER}
              className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-bold text-[#1E40AF] no-underline shadow-md transition hover:scale-[1.03] hover:bg-gray-50"
            >
              {t.cta.register}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#featured-operations"
              className="inline-flex items-center gap-2 rounded-full border-2 border-white/90 bg-white/15 px-8 py-3.5 text-sm font-bold text-white no-underline backdrop-blur transition hover:bg-white/25"
            >
              {t.cta.browse}
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
