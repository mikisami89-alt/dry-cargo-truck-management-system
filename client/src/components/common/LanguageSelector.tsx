import { motion, AnimatePresence } from "framer-motion";
import { Languages, Check } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";

type LanguageSelectorProps = {
    variant?: "default" | "transparent";
};

export function LanguageSelector({ variant = "default" }: LanguageSelectorProps) {
    const { i18n, t } = useTranslation("common");
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const languages = [
        { code: "en", name: t("languages.en"), flag: "🇺🇸" },
        { code: "am", name: t("languages.am"), flag: "🇪🇹" },
    ];

    const currentLanguage = languages.find((lang) => lang.code === i18n.language) || languages[0];

    const changeLanguage = (langCode: string) => {
        i18n.changeLanguage(langCode);
        setIsOpen(false);
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }

        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
            return () => document.removeEventListener("mousedown", handleClickOutside);
        }
    }, [isOpen]);

    // Button styles based on variant
    const buttonStyles = variant === "transparent"
        ? "flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 py-2 text-sm font-medium text-white backdrop-blur-sm transition-all hover:bg-white/25"
        : "flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm transition-all hover:border-blue-300 hover:bg-blue-50 hover:shadow-md dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:border-blue-500 dark:hover:bg-gray-700";

    return (
        <div className="relative" ref={dropdownRef}>
            {/* Language Button */}
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className={buttonStyles}
                aria-label="Select language"
            >
                <Languages className="h-4 w-4" />
                <span className="hidden sm:inline">{currentLanguage.flag}</span>
                <span className="hidden md:inline">{currentLanguage.name.split(" ")[0]}</span>
            </motion.button>

            {/* Dropdown Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -10 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full z-[100] mt-2 w-56 origin-top-right overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-800"
                    >
                        {/* Header */}
                        <div className="border-b border-gray-100 bg-gradient-to-r from-blue-50 to-teal-50 px-4 py-3 dark:border-gray-700 dark:from-blue-900/20 dark:to-teal-900/20">
                            <div className="flex items-center gap-2">
                                <Languages className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                    {t("nav.language")}
                                </span>
                            </div>
                        </div>

                        {/* Language Options */}
                        <div className="py-2">
                            {languages.map((language, index) => {
                                const isActive = i18n.language === language.code;
                                return (
                                    <motion.button
                                        key={language.code}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        onClick={() => changeLanguage(language.code)}
                                        className={`flex w-full items-center justify-between px-4 py-3 text-left transition-colors ${isActive
                                            ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                                            : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700"
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className="text-2xl">{language.flag}</span>
                                            <span className="text-sm font-medium">{language.name}</span>
                                        </div>
                                        {isActive && (
                                            <motion.div
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                            >
                                                <Check className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                            </motion.div>
                                        )}
                                    </motion.button>
                                );
                            })}
                        </div>

                        {/* Footer Tip */}
                        <div className="border-t border-gray-100 bg-gray-50 px-4 py-2 dark:border-gray-700 dark:bg-gray-900/50">
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Language persists across all pages
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
