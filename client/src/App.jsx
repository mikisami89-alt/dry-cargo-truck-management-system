import { AuthGate } from "@/components/auth/AuthGate";
import { AppRoutes } from "@/routes/AppRoutes";

export default function App() {
  return (
    <AuthGate>
      <AppRoutes />
    </AuthGate>
  );
}

