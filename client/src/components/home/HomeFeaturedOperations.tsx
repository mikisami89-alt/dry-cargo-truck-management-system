import { motion } from "framer-motion";
import { Clock, Star } from "lucide-react";
import { Link } from "react-router-dom";

import { useLanguage } from "@/context/LanguageProvider";
import { ROUTES } from "@/utils/constants";

import { featuredOperations } from "./homeData";

export function HomeFeaturedOperations() {
  const { t } = useLanguage();

  return (
    <section id="featured-operations" className="bg-gray-100 dark:bg-gray-900 py-16 md:py-20">
      <div className="mx-auto max-w-[1400px] px-4 md:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-gray-800 dark:text-gray-100 md:text-3xl">
            {t.operations.title}
          </h2>
          <Link
            to={ROUTES.AUTH_EMPLOYEE}
            className="text-sm font-semibold text-blue-600 no-underline hover:text-red-500"
          >
            {t.operations.viewAll} →
          </Link>
        </div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {featuredOperations.map((op) => (
            <motion.article
              key={op.id}
              variants={{
                hidden: { opacity: 0, y: 24 },
                visible: { opacity: 1, y: 0 },
              }}
              whileHover={{ y: -8 }}
              className="overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-card transition-shadow hover:shadow-card-hover"
            >
              <div
                className={`relative h-36 bg-gradient-to-br ${op.gradient} p-5 brightness-110 saturate-125`}
              >
                <span
                  className={`absolute right-4 top-4 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                    op.status === "active"
                      ? "bg-white/30 text-white"
                      : "bg-red-500 text-white"
                  }`}
                >
                  {op.status === "active" ? t.operations.active : t.operations.busy}
                </span>
                <h3 className="mt-auto font-display text-lg font-bold text-white drop-shadow-sm">
                  {op.name}
                </h3>
              </div>
              <div className="p-5">
                <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                  {op.description}
                </p>
                <div className="mt-4 flex items-center justify-between text-xs font-semibold text-gray-500">
                  <span className="inline-flex items-center gap-1 text-amber-500">
                    <Star className="h-3.5 w-3.5 fill-amber-400" />
                    {op.rating} {t.operations.rating}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {t.operations.processing}: {op.processing}
                  </span>
                </div>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
