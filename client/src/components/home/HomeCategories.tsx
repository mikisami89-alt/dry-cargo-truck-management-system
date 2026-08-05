import { motion } from "framer-motion";
import {
  BarChart3,
  ClipboardList,
  MapPin,
  Radio,
  Truck,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useLanguage } from "@/context/LanguageProvider";
import { ROUTES } from "@/utils/constants";

const categoryIcons = [Truck, Radio, MapPin, ClipboardList, Users, BarChart3];

export function HomeCategories() {
  const { t } = useLanguage();

  return (
    <section className="bg-white dark:bg-gray-950 py-16 md:py-20">
      <div className="mx-auto max-w-[1400px] px-4 md:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-gray-800 dark:text-gray-100 md:text-3xl">
            {t.categories.title}
          </h2>
          <Link
            to={ROUTES.AUTH_REGISTER}
            className="text-sm font-semibold text-blue-600 no-underline hover:text-red-500"
          >
            {t.categories.viewAll} →
          </Link>
        </div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
          className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-6"
        >
          {t.categories.items.map((cat, i) => {
            const Icon = categoryIcons[i];
            return (
              <motion.div
                key={cat.title}
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  visible: { opacity: 1, y: 0 },
                }}
                whileHover={{ y: -6, scale: 1.02 }}
                className="group cursor-pointer rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 shadow-card transition hover:border-blue-200 dark:hover:border-gray-700 hover:shadow-card-hover"
              >
                <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 dark:bg-red-500/10 text-red-500 transition group-hover:bg-red-200 dark:group-hover:bg-red-500/20">
                  <Icon className="h-6 w-6" strokeWidth={1.75} />
                </span>
                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">{cat.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                  {cat.desc}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
