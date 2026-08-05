import { motion } from "framer-motion";
import { Loader2, Radio, Truck } from "lucide-react";
import { Link } from "react-router-dom";

import { useLanguage } from "@/context/LanguageProvider";
import { ROUTES } from "@/utils/constants";

export type FleetUnit = {
  _id: string;
  truckNumber?: string;
  capacity?: number;
  status?: string;
  truckType?: string;
  ownershipType?: string;
};

type HomeFeaturedFleetProps = {
  fleet: FleetUnit[];
  loading: boolean;
  searchQuery: string;
};

export function HomeFeaturedFleet({ fleet, loading, searchQuery }: HomeFeaturedFleetProps) {
  const { t } = useLanguage();

  const q = searchQuery.trim().toLowerCase();
  const filtered = q
    ? fleet.filter((truck) =>
        String(truck.truckNumber || "")
          .toLowerCase()
          .includes(q),
      )
    : fleet;

  return (
    <section id="featured-fleet" className="bg-white dark:bg-gray-950 py-16 md:py-20">
      <div className="mx-auto max-w-[1400px] px-4 md:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-gray-800 dark:text-gray-100 md:text-3xl">
            {t.fleet.title}
          </h2>
          <Link
            to={ROUTES.AUTH_CUSTOMER_LOGIN}
            className="text-sm font-semibold text-[#1E40AF] dark:text-[#14B8A6] no-underline hover:text-[#14B8A6] dark:hover:text-[#1E40AF]"
          >
            {t.fleet.viewAll} →
          </Link>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20 text-gray-500">
            <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
            <p className="text-sm font-medium">{t.fleet.loading}</p>
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-16 text-center text-gray-500">{t.fleet.empty}</p>
        ) : (
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
            variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {filtered.map((truck) => (
              <motion.article
                key={truck._id}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0 },
                }}
                whileHover={{ y: -6, scale: 1.01 }}
                className="overflow-hidden rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-card transition hover:border-gray-200 dark:hover:border-gray-700 hover:shadow-card-hover"
              >
                <div className="relative flex h-40 items-center justify-center bg-gradient-to-br from-[#1E40AF]/10 to-[#14B8A6]/10 dark:from-[#1E40AF]/20 dark:to-[#14B8A6]/5">
                  <Truck className="h-16 w-16 text-[#1E40AF]/50 dark:text-[#14B8A6]/50" strokeWidth={1.25} />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#14B8A6] px-2.5 py-1 text-[10px] font-bold text-white">
                    <Radio className="h-3 w-3" />
                    {t.fleet.verified}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-bold text-gray-800 dark:text-gray-100">
                    {truck.truckNumber || "—"}
                  </h3>
                  <p className="mt-1 text-sm capitalize text-gray-500 dark:text-gray-400">
                    {truck.truckType || "Standard"} · {truck.status || "available"}
                  </p>
                  <p className="mt-3 text-sm font-semibold text-blue-600">
                    {t.fleet.capacity}: {truck.capacity ?? "—"} {t.fleet.tons}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    {truck.ownershipType === "driver" ? "Driver-owned" : "Company fleet"}
                  </p>
                </div>
              </motion.article>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}
