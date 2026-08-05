import { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { connectSocket, disconnectSocket, getSocket, isSocketConnected } from "@/services/socket";

// Event names (must match backend)
export const REALTIME_EVENTS = {
    // Booking events
    BOOKING_CREATED: 'booking:created',
    BOOKING_UPDATED: 'booking:updated',
    BOOKING_ACCEPTED: 'booking:accepted',
    BOOKING_REJECTED: 'booking:rejected',
    BOOKING_STATUS_CHANGED: 'booking:statusChanged',

    // Loading/Unloading events
    LOADING_CONFIRMED: 'booking:loadingConfirmed',
    UNLOADING_CONFIRMED: 'booking:unloadingConfirmed',

    // Truck events
    TRUCK_CREATED: 'truck:created',
    TRUCK_UPDATED: 'truck:updated',
    TRUCK_ASSIGNED: 'truck:assigned',
    TRUCK_STATUS_CHANGED: 'truck:statusChanged',

    // User events
    DRIVER_CREATED: 'user:driverCreated',
    EMPLOYEE_CREATED: 'user:employeeCreated',
    CUSTOMER_CREATED: 'user:customerCreated',

    // Review/Rating events
    REVIEW_SUBMITTED: 'review:submitted',
    RATING_UPDATED: 'rating:updated',

    // RFID events
    RFID_SCANNED: 'rfid:scanned',

    // System events
    SYSTEM_UPDATE: 'system:update',
};

const RealtimeContext = createContext({
    connected: false,
    subscribe: () => () => { },
    unsubscribe: () => { },
});

export function RealtimeProvider({ children }) {
    const { token, authReady } = useAuth();
    const [connected, setConnected] = useState(false);
    const listenersRef = useRef(new Map());
    const socketRef = useRef(null);

    // Initialize socket connection
    useEffect(() => {
        if (!authReady || !token) {
            if (socketRef.current) {
                console.log('[Realtime] Disconnecting socket (no auth)');
                disconnectSocket();
                socketRef.current = null;
                setConnected(false);
            }
            return;
        }

        console.log('[Realtime] Initializing socket connection');
        const socket = connectSocket(token);
        socketRef.current = socket;

        if (socket) {
            const handleConnect = () => {
                console.log('[Realtime] Socket connected');
                setConnected(true);
            };

            const handleDisconnect = () => {
                console.log('[Realtime] Socket disconnected');
                setConnected(false);
            };

            socket.on('connect', handleConnect);
            socket.on('disconnect', handleDisconnect);

            if (socket.connected) {
                setConnected(true);
            }

            return () => {
                socket.off('connect', handleConnect);
                socket.off('disconnect', handleDisconnect);
            };
        }
    }, [token, authReady]);

    // Subscribe to an event
    const subscribe = useCallback((event, callback) => {
        const socket = getSocket();
        if (!socket) {
            console.warn('[Realtime] Cannot subscribe: socket not initialized');
            return () => { };
        }

        console.log(`[Realtime] Subscribing to ${event}`);

        // Store listener reference
        if (!listenersRef.current.has(event)) {
            listenersRef.current.set(event, new Set());
        }
        listenersRef.current.get(event).add(callback);

        // Add socket listener
        socket.on(event, callback);

        // Return unsubscribe function
        return () => {
            console.log(`[Realtime] Unsubscribing from ${event}`);
            socket.off(event, callback);

            const listeners = listenersRef.current.get(event);
            if (listeners) {
                listeners.delete(callback);
                if (listeners.size === 0) {
                    listenersRef.current.delete(event);
                }
            }
        };
    }, []);

    // Unsubscribe from an event
    const unsubscribe = useCallback((event, callback) => {
        const socket = getSocket();
        if (!socket) return;

        console.log(`[Realtime] Unsubscribing from ${event}`);
        socket.off(event, callback);

        const listeners = listenersRef.current.get(event);
        if (listeners) {
            listeners.delete(callback);
            if (listeners.size === 0) {
                listenersRef.current.delete(event);
            }
        }
    }, []);

    // Cleanup all listeners on unmount
    useEffect(() => {
        return () => {
            const socket = getSocket();
            if (socket) {
                listenersRef.current.forEach((callbacks, event) => {
                    callbacks.forEach(callback => {
                        socket.off(event, callback);
                    });
                });
                listenersRef.current.clear();
            }
        };
    }, []);

    const value = {
        connected,
        subscribe,
        unsubscribe,
    };

    return (
        <RealtimeContext.Provider value={value}>
            {children}
        </RealtimeContext.Provider>
    );
}

export function useRealtime() {
    const context = useContext(RealtimeContext);
    if (!context) {
        throw new Error('useRealtime must be used within RealtimeProvider');
    }
    return context;
}

/**
 * Hook to subscribe to a specific real-time event
 * Automatically handles cleanup on unmount
 */
export function useRealtimeEvent(event, callback, deps = []) {
    const { subscribe } = useRealtime();

    useEffect(() => {
        if (!event || !callback) return;

        const unsubscribe = subscribe(event, callback);
        return unsubscribe;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [event, subscribe, ...deps]);
}

/**
 * Hook to subscribe to multiple real-time events
 * Automatically handles cleanup on unmount
 */
export function useRealtimeEvents(eventHandlers, deps = []) {
    const { subscribe } = useRealtime();

    useEffect(() => {
        if (!eventHandlers || Object.keys(eventHandlers).length === 0) return;

        const unsubscribers = Object.entries(eventHandlers).map(([event, callback]) => {
            return subscribe(event, callback);
        });

        return () => {
            unsubscribers.forEach(unsub => unsub());
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [subscribe, ...deps]);
}
