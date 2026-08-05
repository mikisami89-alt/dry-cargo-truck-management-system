import { Truck } from "lucide-react";
import { Link } from "react-router-dom";

import { useLanguage } from "@/context/LanguageProvider";
import { ROUTES } from "@/utils/constants";

export function HomeFooter() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-200 bg-gray-800 py-12 text-gray-300">
      <div className="mx-auto flex max-w-[1400px] flex-col items-center gap-6 px-4 text-center md:flex-row md:justify-between md:px-8 md:text-left">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#1E40AF] to-[#14B8A6] text-white">
            <Truck className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display font-bold text-white">Dry Cargo TMS</p>
            <p className="text-xs text-gray-400">{t.footer.tagline}</p>
          </div>
        </div>
        <nav className="flex flex-wrap justify-center gap-4 text-sm font-medium">
          <Link to={ROUTES.AUTH_CUSTOMER_LOGIN} className="text-gray-300 no-underline hover:text-white">
            Customer
          </Link>
          <Link to={ROUTES.AUTH_DRIVER} className="text-gray-300 no-underline hover:text-white">
            Driver
          </Link>
          <Link to={ROUTES.AUTH_EMPLOYEE} className="text-gray-300 no-underline hover:text-white">
            Staff
          </Link>
        </nav>
        <p className="text-xs text-gray-500">
          © {year} Dry Cargo TMS. {t.footer.rights}
        </p>
      </div>
    </footer>
  );
}
