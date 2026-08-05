import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Truck, Shield, Bell, User as UserIcon, LogOut, Sun, Moon, Settings } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";

import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/context/ThemeProvider";
import { useNotifications } from "@/context/NotificationProvider";
import { ROUTES } from "@/utils/constants";
import { LanguageSelector } from "@/components/common/LanguageSelector";

export function AdminNavbar() {
    const { t } = useTranslation("common");
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
    const navigate = useNavigate();
    const [notifOpen, setNotifOpen] = useState(false);
    const notifRef = useRef(null);

    useEffect(() => {
        function onDocClick(e) {
            if (notifRef.current && !notifRef.current.contains(e.target)) {
                setNotifOpen(false);
            }
        }
        document.addEventListener("mousedown", onDocClick);
        return () => document.removeEventListener("mousedown", onDocClick);
    }, []);

    const handleLogout = () => {
        logout();
        navigate(ROUTES.HOME);
    };

    return (
        <nav className="sticky top-0 z-50 w-full bg-white/80 dark:bg-[#081220]/80 backdrop-blur-xl border-b border-gray-200 dark:border-white/10 shadow-sm dark:shadow-[#1E40AF]/5 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">

                    {/* Logo */}
                    <Link to={ROUTES.HOME} className="flex items-center gap-3 group">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1E40AF] to-[#14B8A6] shadow-lg shadow-[#14B8A6]/20 transition-transform group-hover:scale-105">
                            <Truck className="h-5 w-5 text-white" strokeWidth={2.5} />
                        </div>
                        <span className="font-display text-xl font-bold tracking-tight text-gray-900 dark:text-white">
                            Dry Cargo <span className="text-[#14B8A6]">TMS</span>
                        </span>
                    </Link>

                    {/* Center - Admin Badge */}
                    <div className="hidden md:flex items-center gap-2">
                        <Shield className="w-5 h-5 text-[#1E40AF] dark:text-[#14B8A6]" />
                        <span className="font-semibold text-gray-900 dark:text-white">
                            Admin Control Panel
                        </span>
                    </div>

                    {/* Right actions */}
                    <div className="flex items-center gap-4">
                        {/* Language Selector */}
                        <LanguageSelector />

                        {/* Theme toggle */}
                        <button
                            onClick={toggleTheme}
                            className="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors rounded-full hover:bg-gray-100 dark:hover:bg-white/5"
                            aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
                        >
                            {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                        </button>

                        {/* Notifications */}
                        <div ref={notifRef} className="relative">
                            <button
                                onClick={() => setNotifOpen(!notifOpen)}
                                className="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors rounded-full hover:bg-gray-100 dark:hover:bg-white/5 relative"
                            >
                                <Bell className="w-5 h-5" />
                                {unreadCount > 0 && (
                                    <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                                        {unreadCount}
                                    </span>
                                )}
                            </button>

                            <AnimatePresence>
                                {notifOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                                        className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800"
                                    >
                                        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 dark:border-gray-700">
                                            <span className="text-sm font-bold text-gray-800 dark:text-white">
                                                Notifications
                                            </span>
                                            <button
                                                type="button"
                                                onClick={markAllRead}
                                                className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                                            >
                                                Mark all read
                                            </button>
                                        </div>
                                        <ul className="max-h-72 overflow-y-auto">
                                            {notifications.map((n) => (
                                                <li key={n.id}>
                                                    <button
                                                        type="button"
                                                        onClick={() => markRead(n.id)}
                                                        className={`w-full px-4 py-3 text-left transition hover:bg-gray-50 dark:hover:bg-gray-700 ${!n.read ? "bg-blue-50 dark:bg-blue-500/10" : ""
                                                            }`}
                                                    >
                                                        <p className="text-sm font-semibold text-gray-800 dark:text-white">
                                                            {n.title}
                                                        </p>
                                                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{n.message}</p>
                                                        <p className="mt-1 text-[10px] text-slate-400 dark:text-slate-500">{n.time}</p>
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <div className="h-8 w-px bg-gray-200 dark:bg-white/10 hidden sm:block" />

                        {/* User identity + logout */}
                        <div className="flex items-center gap-3">
                            <div className="hidden sm:flex flex-col items-end">
                                <span className="text-sm font-semibold text-gray-900 dark:text-white">{user?.name}</span>
                                <span className="text-[10px] uppercase tracking-wider text-[#1E40AF] dark:text-[#14B8A6] font-bold bg-[#1E40AF]/10 dark:bg-[#14B8A6]/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                                    <Shield className="w-2.5 h-2.5" />
                                    Admin
                                </span>
                            </div>
                            <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-[#1E40AF] to-[#8B5CF6] flex items-center justify-center text-white font-bold shadow-md border border-white/10">
                                {user?.name?.charAt(0).toUpperCase() || <UserIcon className="w-5 h-5" />}
                            </div>
                            <button
                                onClick={handleLogout}
                                className="ml-2 p-2 text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400 transition-colors rounded-full hover:bg-red-50 dark:hover:bg-red-400/10"
                                aria-label="Log out"
                            >
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
}
