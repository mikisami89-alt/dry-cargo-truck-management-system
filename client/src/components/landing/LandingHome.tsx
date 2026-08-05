import { LandingFeatures } from "./LandingFeatures";
import { LandingFooter } from "./LandingFooter";
import { LandingHero } from "./LandingHero";
import { LandingLiveOps } from "./LandingLiveOps";
import { LandingNav } from "./LandingNav";
import { LandingRfid } from "./LandingRfid";
import { LandingRoles } from "./LandingRoles";
import { LandingStats } from "./LandingStats";

export function LandingHome() {
  return (
    <div className="min-h-screen bg-void font-sans text-fog antialiased">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_120%_80%_at_50%_-20%,rgba(30,58,138,0.18),transparent_55%),radial-gradient(ellipse_80%_50%_at_100%_0%,rgba(94,234,212,0.06),transparent_45%),linear-gradient(180deg,#0a0c10,#0d1018_40%,#0a0c10)]" />
      </div>

      <LandingNav />
      <LandingHero />
      <LandingStats />
      <LandingRfid />
      <LandingFeatures />
      <LandingRoles />
      <LandingLiveOps />
      <LandingFooter />
    </div>
  );
}
