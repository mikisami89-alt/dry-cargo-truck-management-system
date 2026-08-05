import { motion } from "framer-motion";
import { Eye, Radio, ShieldCheck } from "lucide-react";

import { useLanguage } from "@/context/LanguageProvider";

const icons = [Radio, ShieldCheck, Eye];

export function HomeFeatures() {
  const { t } = useLanguage();
  const items = [t.features.rfid, t.features.secure, t.features.live];

  return (
    <section className="bg-gray-100 dark:bg-gray-900 py-14 md:py-20">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={{
          visible: { transition: { staggerChildren: 0.12 } },
        }}
        className="mx-auto grid max-w-[1400px] gap-8 px-4 md:grid-cols-3 md:px-8"
      >
        {items.map((item, i) => {
          const Icon = icons[i];
          return (
            <motion.article
              key={item.title}
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 },
              }}
              whileHover={{ y: -4, scale: 1.02 }}
              className="flex flex-col items-center rounded-2xl bg-white dark:bg-gray-800 px-6 py-8 text-center shadow-card transition-shadow hover:shadow-card-hover"
            >
              <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
                <Icon className="h-7 w-7" strokeWidth={1.5} />
              </span>
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">{item.title}</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                {item.desc}
              </p>
            </motion.article>
          );
        })}
      </motion.div>
    </section>
  );
}
