import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, Mail, Lock, Phone, AlertCircle, CheckCircle2, ArrowRight, Moon, Sun } from "lucide-react";
import { useGoogleLogin } from "@react-oauth/google";
import { useTranslation } from "react-i18next";

import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/context/ThemeProvider";
import { ROUTES } from "@/utils/constants";
import { LanguageSelector } from "@/components/common/LanguageSelector";

export function LoginPage() {
    const { t } = useTranslation("auth");
    const { login, loginWithGoogle } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from?.pathname;
    const { theme, toggleTheme } = useTheme();

    const [tab, setTab] = useState("email"); // "email" | "phone"
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setSubmitting(true);
        try {
            const credentials = tab === "email" ? { email: email.trim(), password } : { email: phone.trim(), password };
            const data = await login(credentials);
            setSuccess(true);
            const dest = from || data.redirectTo || "/";
            setTimeout(() => navigate(dest, { replace: true }), 400);
        } catch (err) {
            setError(err.message || "Invalid credentials. Please try again.");
            setSubmitting(false);
        }
    }

    const handleGoogleLogin = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            setError("");
            setSubmitting(true);
            try {
                const data = await loginWithGoogle(tokenResponse.credential || tokenResponse.access_token);
                setSuccess(true);
                const dest = from || data.redirectTo || "/";
                setTimeout(() => navigate(dest, { replace: true }), 400);
            } catch (err) {
                setError(err.message || "Google login failed. Please try again.");
                setSubmitting(false);
            }
        },
        onError: () => {
            setError("Google login failed or was cancelled.");
        }
    });

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-[#081220] flex items-center justify-center relative overflow-hidden transition-colors duration-300 px-4">
            {/* Theme Toggle Button */}
            <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 }}
                onClick={toggleTheme}
                className="fixed right-6 top-6 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow-lg transition-all hover:scale-110 hover:border-blue-400 hover:shadow-xl dark:border-white/20 dark:bg-white/10 dark:text-white dark:hover:border-blue-400/50 dark:hover:bg-white/20 dark:hover:shadow-blue-500/20"
                aria-label="Toggle theme"
            >
                {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </motion.button>

            {/* Language Selector */}
            <div className="fixed left-6 top-6 z-50">
                <LanguageSelector />
            </div>

            {/* Animated Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-[#1E40AF]/20 dark:via-[#081220] dark:to-[#14B8A6]/10" aria-hidden />
            <motion.div
                className="pointer-events-none absolute inset-0 opacity-50 dark:opacity-40"
                animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                style={{
                    backgroundImage: "radial-gradient(circle at 10% 20%, rgba(30, 64, 175, 0.1), transparent 40%), radial-gradient(circle at 90% 80%, rgba(20, 184, 166, 0.15), transparent 45%)",
                    backgroundSize: "200% 200%",
                }}
            />

            <div className="w-full max-w-md relative z-10 py-12">
                <Link to={ROUTES.HOME} className="flex justify-center mb-8">
                    <div className="font-display text-2xl font-bold tracking-tight text-gray-900 dark:text-white flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1E40AF] to-[#14B8A6] shadow-lg shadow-[#14B8A6]/20 flex items-center justify-center text-white text-lg">E</div>
                        Dry Cargo <span className="text-[#14B8A6]">TMS</span>
                    </div>
                </Link>

                <motion.div
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
                    className="bg-white/90 dark:bg-[#0F172A]/90 backdrop-blur-xl border border-gray-200 dark:border-white/10 shadow-2xl rounded-3xl p-8"
                >
                    <div className="text-center mb-8">
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{t("login.title")}</h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            {t("login.noAccount")}{" "}
                            <Link to={ROUTES.AUTH_REGISTER} className="text-[#1E40AF] dark:text-[#14B8A6] font-semibold hover:underline">{t("login.registerLink")}</Link>
                        </p>
                    </div>

                    <div className="flex p-1 bg-gray-100 dark:bg-white/5 rounded-xl mb-6">
                        <button type="button" onClick={() => setTab("email")} className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-semibold rounded-lg transition-all ${tab === "email" ? "bg-white dark:bg-[#1E40AF]/20 text-gray-900 dark:text-[#14B8A6] shadow-sm" : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"}`}>
                            <Mail className="w-4 h-4" /> Email
                        </button>
                        <button type="button" onClick={() => setTab("phone")} className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-semibold rounded-lg transition-all ${tab === "phone" ? "bg-white dark:bg-[#1E40AF]/20 text-gray-900 dark:text-[#14B8A6] shadow-sm" : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"}`}>
                            <Phone className="w-4 h-4" /> Phone
                        </button>
                    </div>

                    <AnimatePresence mode="wait">
                        {success ? (
                            <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-12 flex flex-col items-center text-center">
                                <div className="w-16 h-16 bg-green-100 dark:bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mb-4">
                                    <CheckCircle2 className="w-8 h-8" />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Authentication Successful</h3>
                                <p className="text-gray-500 dark:text-gray-400 text-sm">Redirecting to your dashboard...</p>
                            </motion.div>
                        ) : (
                            <motion.form key="form" onSubmit={handleSubmit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
                                {tab === "email" ? (
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">{t("login.email")}</label>
                                        <div className="relative">
                                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                            <input type="email" required disabled={submitting} value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t("login.emailPlaceholder")} className="w-full bg-gray-50 dark:bg-[#081220] border border-gray-200 dark:border-white/10 rounded-xl py-3 pl-11 pr-4 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:border-[#1E40AF] dark:focus:border-[#14B8A6] focus:ring-1 focus:ring-[#1E40AF] dark:focus:ring-[#14B8A6] transition-all" />
                                        </div>
                                    </div>
                                ) : (
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Phone Number</label>
                                        <div className="relative">
                                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                            <input type="tel" required disabled={submitting} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+251 9XX XXX XXX" className="w-full bg-gray-50 dark:bg-[#081220] border border-gray-200 dark:border-white/10 rounded-xl py-3 pl-11 pr-4 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:border-[#1E40AF] dark:focus:border-[#14B8A6] focus:ring-1 focus:ring-[#1E40AF] dark:focus:ring-[#14B8A6] transition-all" />
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">{t("login.password")}</label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input type={showPassword ? "text" : "password"} required disabled={submitting} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t("login.passwordPlaceholder")} className="w-full bg-gray-50 dark:bg-[#081220] border border-gray-200 dark:border-white/10 rounded-xl py-3 pl-11 pr-12 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:border-[#1E40AF] dark:focus:border-[#14B8A6] focus:ring-1 focus:ring-[#1E40AF] dark:focus:ring-[#14B8A6] transition-all" />
                                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between mt-2">
                                    <label className="flex items-center gap-2 cursor-pointer group">
                                        <div className="relative flex items-center justify-center">
                                            <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="peer appearance-none w-4 h-4 rounded border border-gray-300 dark:border-gray-600 checked:bg-[#1E40AF] dark:checked:bg-[#14B8A6] checked:border-transparent transition-all cursor-pointer" />
                                            <CheckCircle2 className="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 pointer-events-none" />
                                        </div>
                                        <span className="text-sm text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">{t("login.rememberMe")}</span>
                                    </label>
                                    <a href="#" className="text-sm font-semibold text-[#1E40AF] dark:text-[#14B8A6] hover:underline">{t("login.forgotPassword")}</a>
                                </div>

                                {error && (
                                    <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="p-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl flex gap-3 items-start">
                                        <AlertCircle className="w-5 h-5 text-red-500 dark:text-red-400 shrink-0 mt-0.5" />
                                        <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
                                    </motion.div>
                                )}

                                <button type="submit" disabled={submitting} className="w-full mt-2 py-3.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#1E40AF] to-[#2563EB] shadow-lg shadow-[#1E40AF]/30 dark:shadow-[0_0_20px_rgba(30,64,175,0.4)] hover:scale-[1.02] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:hover:scale-100">
                                    {submitting ? "Authenticating..." : <>{t("login.loginButton")} <ArrowRight className="w-4 h-4" /></>}
                                </button>

                                <div className="relative flex items-center py-4">
                                    <div className="flex-grow border-t border-gray-200 dark:border-white/10"></div>
                                    <span className="shrink-0 px-4 text-xs text-gray-500 dark:text-gray-400 uppercase font-semibold">Or continue with</span>
                                    <div className="flex-grow border-t border-gray-200 dark:border-white/10"></div>
                                </div>

                                <button type="button" onClick={() => handleGoogleLogin()} disabled={submitting} className="w-full py-3.5 rounded-xl text-sm font-bold text-gray-700 dark:text-white bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/10 transition-all flex items-center justify-center gap-3">
                                    <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden>
                                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                    </svg>
                                    Sign in with Google
                                </button>
                            </motion.form>
                        )}
                    </AnimatePresence>
                </motion.div>
            </div>
        </div>
    );
}
