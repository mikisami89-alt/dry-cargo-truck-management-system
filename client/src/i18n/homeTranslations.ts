export type HomeLocale = "en" | "am";

export const homeTranslations = {
  en: {
    platformName: "Dry Cargo Onboarding Management System",
    nav: {
      home: "Home",
      fleet: "Fleet Operations",
      cargo: "Cargo Tracking",
      searchPlaceholder: "Search platform…",
      notifications: "Notifications",
      theme: "Theme",
      language: "Language",
      login: "Login",
      register: "Register",
    },
    hero: {
      title: "Dry Cargo Onboarding Management Platform",
      subtitle:
        "RFID-powered onboarding, cargo tracking, and logistics coordination",
      searchPlaceholder:
        "Search truck IDs, RFID tags, cargo manifests, onboarding requests",
      search: "Search",
    },
    features: {
      rfid: { title: "RFID Automation", desc: "Gate-level scan verification and instant fleet status updates." },
      secure: { title: "Secure Cargo Operations", desc: "Role-based access with auditable manifests and bookings." },
      live: { title: "Live Fleet Visibility", desc: "Real-time truck availability and operational dashboards." },
    },
    categories: {
      title: "Operations Categories",
      viewAll: "View all categories",
      items: [
        { title: "Truck Onboarding", desc: "Register and verify fleet units" },
        { title: "RFID Verification", desc: "Automated gate scan workflows" },
        { title: "Cargo Tracking", desc: "End-to-end shipment visibility" },
        { title: "Fleet Monitoring", desc: "Capacity and status oversight" },
        { title: "Driver Management", desc: "Assignments and performance" },
        { title: "Analytics Dashboard", desc: "KPIs and operational insights" },
      ],
    },
    operations: {
      title: "Featured Operations",
      viewAll: "View all",
      processing: "Avg. processing",
      rating: "Activity",
      active: "Active",
      busy: "High load",
    },
    fleet: {
      title: "Featured Fleet",
      viewAll: "View all fleet",
      capacity: "Capacity",
      verified: "RFID Verified",
      tons: "tons",
      loading: "Loading fleet data…",
      empty: "No fleet units available right now.",
    },
    cta: {
      title: "Ready to modernize your dry cargo operations?",
      subtitle: "Register fleet, begin onboarding, and monitor cargo from one enterprise platform.",
      register: "Register",
      browse: "Browse Operations",
    },
    footer: {
      tagline: "Enterprise RFID logistics for dry cargo onboarding.",
      rights: "All rights reserved.",
    },
  },
  am: {
    platformName: "ደረቅ ካርጎ ማስገቢያ አስተዳደር ስርዓት",
    nav: {
      home: "መነሻ",
      fleet: "የመኪና ስራዎች",
      cargo: "የካርጎ ክትትል",
      searchPlaceholder: "መድረኩን ይፈልጉ…",
      notifications: "ማሳወቂያዎች",
      theme: "ገጽታ",
      language: "ቋንቋ",
      login: "ግባ",
      register: "ተመዝገብ",
    },
    hero: {
      title: "ደረቅ ካርጎ ማስገቢያ አስተዳደር መድረክ",
      subtitle: "በአርኤፍአይዲ የሚመራ ማስገቢያ፣ የካርጎ ክትትል እና ሎጂስቲክስ ቀጣይነት",
      searchPlaceholder:
        "የመኪና መለያ፣ የአርኤፍአይዲ መለያ፣ የካርጎ ዝርዝር፣ የማስገቢያ ጥያቄዎችን ይፈልጉ",
      search: "ፈልግ",
    },
    features: {
      rfid: { title: "አርኤፍአይዲ አውቶሜሽን", desc: "የበር ደረጃ ስካን ማረጋገጥ እና ፈጣን የመኪና ሁኔታ ዝመና።" },
      secure: { title: "ደህንነቱ የተጠበቀ ካርጎ ስራ", desc: "በሚና ላይ የተመሰረተ መዳረሻ እና የሚታመን ማኔፌስቶች።" },
      live: { title: "ቀጥታ የመኪና ታይነት", desc: "በቀጥታ የመኪና ተገኝነት እና የስራ ዳሽቦርዶች።" },
    },
    categories: {
      title: "የስራ ምድቦች",
      viewAll: "ሁሉንም ምድቦች ይመልከቱ",
      items: [
        { title: "የመኪና ማስገቢያ", desc: "የመኪና ክፍሎችን ይመዝግቡ እና ያረጋግጡ" },
        { title: "አርኤፍአይዲ ማረጋገጥ", desc: "አውቶማቲክ የበር ስካን ሂደቶች" },
        { title: "የካርጎ ክትትል", desc: "ከመነሻ እስከ መድረሻ ድረስ ታይነት" },
        { title: "የመኪና ክትትል", desc: "አቅም እና ሁኔታ ክትትል" },
        { title: "አሽከርካሪ አስተዳደር", desc: "ምደባዎች እና አፈጻጸም" },
        { title: "የትንታኔ ዳሽቦርድ", desc: "ዋና አመልካቾች እና ግንዛቤዎች" },
      ],
    },
    operations: {
      title: "የተመረጡ ስራዎች",
      viewAll: "ሁሉንም ይመልከቱ",
      processing: "አማካይ ሂደት",
      rating: "እንቅስቃሴ",
      active: "ንቁ",
      busy: "ከፍተኛ ጫን",
    },
    fleet: {
      title: "የተመረጡ መኪናዎች",
      viewAll: "ሁሉንም መኪናዎች",
      capacity: "አቅም",
      verified: "አርኤፍአይዲ የተረጋገጠ",
      tons: "ቶን",
      loading: "የመኪና መረጃ በመጫን ላይ…",
      empty: "አሁን የሚገኙ መኪናዎች የሉም።",
    },
    cta: {
      title: "የደረቅ ካርጎ ስራዎችዎን ለማዘመን ዝግጁ ነዎት?",
      subtitle: "መኪናዎችን ይመዝግቡ፣ ማስገቢያ ይጀምሩ እና ካርጎን ከአንድ መድረክ ይከታተሉ።",
      register: "ተመዝገብ",
      browse: "ስራዎችን ይመልከቱ",
    },
    footer: {
      tagline: "ለደረቅ ካርጎ ማስገቢያ የኢንተርፕራይዝ አርኤፍአይዲ ሎጂስቲክስ።",
      rights: "ሁሉም መብቶች የተጠበቁ ናቸው።",
    },
  },
} as const;

export type HomeTranslation = (typeof homeTranslations)["en"];
