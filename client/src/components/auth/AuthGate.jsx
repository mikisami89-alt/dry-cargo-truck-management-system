import { AuthSessionLoading } from "@/components/auth/AuthSessionLoading";
import { useAuth } from "@/hooks/useAuth";

/**
 * Blocks the entire app until session hydration completes — prevents login flash
 * on refresh, navigation, and public pages (landing nav).
 */
export function AuthGate({ children }) {
  const { authReady } = useAuth();

  if (!authReady) {
    return <AuthSessionLoading fullScreen />;
  }

  return children;
}
