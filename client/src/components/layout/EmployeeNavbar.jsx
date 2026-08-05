import { motion, AnimatePresence } from "framer-motion";
import { Bell, LogOut, Moon, Radio, Sun, User } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/context/ThemeProvider";
import { useNotifications } from "@/context/NotificationProvider";
import { ROUTES } from "@/utils/constants";
import { LanguageSelector } from "@/components/common/LanguageSelector";

export function EmployeeNavbar() {
    const { t } = useTranslation("common");
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
    const navigate = useNavigate();
    const [showProfile, setShowProfile] = useState(false);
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

    async function handleLogout() {
        await logout();
        navigate(ROUTES.AUTH_LOGIN);
    }

    return (
        <motion.header
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-xl dark:border-gray-800 dark:bg-gray-900/80"
        >
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-6 lg:px-8">
                {/* Logo */}
                <Link to={ROUTES.EMPLOYEE} className="flex items-center gap-3 no-underline">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#1E40AF] to-[#14B8A6] shadow-lg">
                        <Radio className="h-5 w-5 text-white" strokeWidth={2.5} />
                    </div>
                    <div className="hidden sm:block">
                        <h1 className="text-sm font-bold text-gray-900 dark:text-white">RFID Operations</h1>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Control Center</p>
                    </div>
                </Link>

                {/* Right Section */}
                <div className="flex items-center gap-2">
                    {/* Language Selector */}
                    <LanguageSelector />

                    {/* Theme Toggle */}
                    <button
                        type="button"
                        onClick={toggleTheme}
                        className="flex h-10 w-10 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                        aria-label="Toggle theme"
                    >
                        {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                    </button>

                    {/* Notifications */}
                    <div ref={notifRef} className="relative">
                        <button
                            type="button"
                            onClick={() => setNotifOpen(!notifOpen)}
                            className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                            aria-label="Notifications"
                        >
                            <Bell className="h-5 w-5" />
                            {unreadCount > 0 && (
                                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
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

                    {/* Profile Dropdown */}
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setShowProfile(!showProfile)}
                            className="flex items-center gap-2 rounded-lg bg-gray-100 px-3 py-2 transition hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700"
                        >
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-teal-500 text-sm font-bold text-white">
                                {user?.name?.charAt(0).toUpperCase() || "E"}
                            </div>
                            <div className="hidden text-left sm:block">
                                <p className="text-sm font-semibold text-gray-900 dark:text-white">{user?.name || "Employee"}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Operations</p>
                            </div>
                        </button>

                        {showProfile && (
                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800"
                            >
                                <div className="border-b border-gray-100 p-4 dark:border-gray-700">
                                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{user?.name}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{user?.email}</p>
                                </div>
                                <div className="p-2">
                                    <button
                                        type="button"
                                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                                    >
                                        <User className="h-4 w-4" />
                                        Profile
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        Logout
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>
        </motion.header>
    );
}
