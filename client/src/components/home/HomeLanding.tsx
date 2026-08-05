import { useCallback, useEffect, useState } from "react";

import { getFeaturedFleet } from "@/services/home.service";

import { HomeCategories } from "./HomeCategories";
import { HomeCta } from "./HomeCta";
import { HomeFeatures } from "./HomeFeatures";
import { HomeFeaturedFleet, type FleetUnit } from "./HomeFeaturedFleet";
import { HomeFeaturedOperations } from "./HomeFeaturedOperations";
import { HomeFooter } from "./HomeFooter";
import { HomeHero } from "./HomeHero";
import { HomeNavbar } from "./HomeNavbar";

export function HomeLanding() {
  const [searchQuery, setSearchQuery] = useState("");
  const [fleet, setFleet] = useState<FleetUnit[]>([]);
  const [fleetLoading, setFleetLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setFleetLoading(true);
      const data = await getFeaturedFleet(12);
      if (!cancelled) {
        setFleet(data);
        setFleetLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const scrollToFleet = useCallback(() => {
    document.getElementById("featured-fleet")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-gray-800 antialiased dark:bg-gray-950 dark:text-gray-100">
      <HomeNavbar
        onHeroSearch={(q) => {
          setSearchQuery(q);
          scrollToFleet();
        }}
      />
      <main>
        <HomeHero
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchSubmit={scrollToFleet}
        />
        <HomeFeatures />
        <HomeCategories />
        <HomeFeaturedOperations />
        <HomeFeaturedFleet
          fleet={fleet}
          loading={fleetLoading}
          searchQuery={searchQuery}
        />
        <HomeCta />
      </main>
      <HomeFooter />
    </div>
  );
}
