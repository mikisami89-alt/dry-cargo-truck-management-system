import i18n from "i18next";
import { initReactI18next } from "react-i18next";

// Import translation files
import commonEN from "./locales/en/common.json";
import commonAM from "./locales/am/common.json";
import authEN from "./locales/en/auth.json";
import authAM from "./locales/am/auth.json";
import customerEN from "./locales/en/customer.json";
import customerAM from "./locales/am/customer.json";
import driverEN from "./locales/en/driver.json";
import driverAM from "./locales/am/driver.json";
import employeeEN from "./locales/en/employee.json";
import employeeAM from "./locales/am/employee.json";
import adminEN from "./locales/en/admin.json";
import adminAM from "./locales/am/admin.json";
import homeEN from "./locales/en/home.json";
import homeAM from "./locales/am/home.json";

const STORAGE_KEY = "drycargo_locale";

// Get stored language or default to English
const getStoredLanguage = (): string => {
    if (typeof window !== "undefined") {
        return localStorage.getItem(STORAGE_KEY) || "en";
    }
    return "en";
};

i18n
    .use(initReactI18next)
    .init({
        resources: {
            en: {
                common: commonEN,
                auth: authEN,
                customer: customerEN,
                driver: driverEN,
                employee: employeeEN,
                admin: adminEN,
                home: homeEN,
            },
            am: {
                common: commonAM,
                auth: authAM,
                customer: customerAM,
                driver: driverAM,
                employee: employeeAM,
                admin: adminAM,
                home: homeAM,
            },
        },
        lng: getStoredLanguage(),
        fallbackLng: "en",
        defaultNS: "common",
        interpolation: {
            escapeValue: false,
        },
        react: {
            useSuspense: false,
        },
    });

// Save language preference whenever it changes
i18n.on("languageChanged", (lng) => {
    if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, lng);
    }
});

export default i18n;
