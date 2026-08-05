import { useTranslation as useI18nTranslation } from "react-i18next";

/**
 * Custom hook for translations with namespace support
 * @param namespace - Translation namespace (common, auth, customer, driver, employee, admin, home)
 * @returns Translation function and i18n instance
 */
export function useTranslation(namespace: string = "common") {
    return useI18nTranslation(namespace);
}

/**
 * Hook for accessing multiple namespaces
 * @param namespaces - Array of translation namespaces
 * @returns Translation function and i18n instance
 */
export function useMultiTranslation(namespaces: string[]) {
    return useI18nTranslation(namespaces);
}
