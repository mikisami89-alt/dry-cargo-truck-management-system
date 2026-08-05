import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type AppNotification = {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "info" | "success" | "alert";
};

type NotificationContextValue = {
  notifications: AppNotification[];
  unreadCount: number;
  markAllRead: () => void;
  markRead: (id: string) => void;
};

const NotificationContext = createContext<NotificationContextValue | null>(null);

const SEED: AppNotification[] = [
  {
    id: "1",
    title: "RFID gate scan",
    message: "Truck DC-104 verified at entry gate.",
    time: "2m ago",
    read: false,
    type: "success",
  },
  {
    id: "2",
    title: "Onboarding request",
    message: "New fleet unit pending RFID assignment.",
    time: "18m ago",
    read: false,
    type: "info",
  },
  {
    id: "3",
    title: "Cargo manifest",
    message: "Shipment #8821 awaiting driver acceptance.",
    time: "1h ago",
    read: true,
    type: "alert",
  },
];

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<AppNotification[]>(SEED);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const markRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  }, []);

  const value = useMemo(
    () => ({ notifications, unreadCount, markAllRead, markRead }),
    [notifications, unreadCount, markAllRead, markRead],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error("useNotifications must be used within NotificationProvider");
  }
  return ctx;
}
