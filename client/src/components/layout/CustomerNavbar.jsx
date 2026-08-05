import { Link, useNavigate, useLocation } from "react-router-dom";
import { Truck, Map, Package, Bell, User as UserIcon, LogOut, Sun, Moon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/context/ThemeProvider";
import { ROUTES } from "@/utils/constants";
import { LanguageSelector } from "@/components/common/LanguageSelector";

export function CustomerNavbar() {
  const { t } = useTranslation("common");
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate(ROUTES.HOME);
  };

  const isMarketplace = location.pathname === ROUTES.CUSTOMER || location.pathname === `${ROUTES.CUSTOMER}/`;
  const isBookings = location.pathname.startsWith(ROUTES.CUSTOMER_BOOKINGS);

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

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-8">
            <Link
              to={ROUTES.CUSTOMER}
              className={`font-semibold flex items-center gap-2 pb-1 transition-colors ${isMarketplace ? 'text-gray-900 dark:text-white border-b-2 border-[#14B8A6]' : 'text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white border-b-2 border-transparent'
                }`}
            >
              <Map className="w-4 h-4" /> Marketplace
            </Link>
            <Link
              to={ROUTES.CUSTOMER_BOOKINGS}
              className={`font-semibold flex items-center gap-2 pb-1 transition-colors ${isBookings ? 'text-gray-900 dark:text-white border-b-2 border-[#14B8A6]' : 'text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white border-b-2 border-transparent'
                }`}
            >
              <Package className="w-4 h-4" /> My Bookings
            </Link>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-4">
            <LanguageSelector />
            <button onClick={toggleTheme} className="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors rounded-full hover:bg-gray-100 dark:hover:bg-white/5">
              {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
            <button className="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors rounded-full hover:bg-gray-100 dark:hover:bg-white/5 relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            </button>
            <div className="h-8 w-px bg-gray-200 dark:bg-white/10 hidden sm:block"></div>
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-sm font-semibold text-gray-900 dark:text-white">{user?.name}</span>
                <span className="text-[10px] uppercase tracking-wider text-[#14B8A6] font-bold bg-[#14B8A6]/10 px-2 py-0.5 rounded-full">
                  Customer
                </span>
              </div>
              <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-[#1E40AF] to-[#8B5CF6] flex items-center justify-center text-white font-bold shadow-md border border-white/10">
                {user?.name?.charAt(0).toUpperCase() || <UserIcon className="w-5 h-5" />}
              </div>
              <button onClick={handleLogout} className="ml-2 p-2 text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400 transition-colors rounded-full hover:bg-red-50 dark:hover:bg-red-400/10">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
