/**
 * Centralized Real-Time Event System
 * Emits Socket.IO events for all platform updates
 */

let socketIoInstance = null;

// Event names
export const EVENTS = {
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

    // RFID events (already handled)
    RFID_SCANNED: 'rfid:scanned',

    // System events
    SYSTEM_UPDATE: 'system:update',
};

// Room names for targeted broadcasts
export const ROOMS = {
    ALL_USERS: 'all_users',
    CUSTOMERS: 'customers',
    DRIVERS: 'drivers',
    EMPLOYEES: 'employees',
    ADMINS: 'admins',
    RFID_OPERATORS: 'rfid_operators', // Already exists
};

/**
 * Register the Socket.IO instance
 */
export function registerSocketIO(io) {
    socketIoInstance = io;
    console.log('[RealTime] Socket.IO instance registered');
}

/**
 * Get the Socket.IO instance
 */
export function getSocketIO() {
    return socketIoInstance;
}

/**
 * Emit event to all connected clients
 */
export function emitToAll(event, data) {
    if (!socketIoInstance) {
        console.warn('[RealTime] Socket.IO not initialized, skipping emit:', event);
        return;
    }
    socketIoInstance.emit(event, data);
    console.log(`[RealTime] Emitted ${event} to all clients`);
}

/**
 * Emit event to specific room
 */
export function emitToRoom(room, event, data) {
    if (!socketIoInstance) {
        console.warn('[RealTime] Socket.IO not initialized, skipping emit:', event);
        return;
    }
    socketIoInstance.to(room).emit(event, data);
    console.log(`[RealTime] Emitted ${event} to room: ${room}`);
}

/**
 * Emit event to specific user by socket ID
 */
export function emitToUser(socketId, event, data) {
    if (!socketIoInstance) {
        console.warn('[RealTime] Socket.IO not initialized, skipping emit:', event);
        return;
    }
    socketIoInstance.to(socketId).emit(event, data);
    console.log(`[RealTime] Emitted ${event} to user: ${socketId}`);
}

/**
 * Emit booking created event
 */
export function emitBookingCreated(booking) {
    emitToAll(EVENTS.BOOKING_CREATED, {
        booking,
        timestamp: Date.now(),
    });
}

/**
 * Emit booking updated event
 */
export function emitBookingUpdated(booking) {
    emitToAll(EVENTS.BOOKING_UPDATED, {
        booking,
        timestamp: Date.now(),
    });
}

/**
 * Emit booking accepted event
 */
export function emitBookingAccepted(booking) {
    emitToAll(EVENTS.BOOKING_ACCEPTED, {
        booking,
        timestamp: Date.now(),
    });
}

/**
 * Emit booking rejected event
 */
export function emitBookingRejected(booking) {
    emitToAll(EVENTS.BOOKING_REJECTED, {
        booking,
        timestamp: Date.now(),
    });
}

/**
 * Emit booking status changed event
 */
export function emitBookingStatusChanged(booking) {
    emitToAll(EVENTS.BOOKING_STATUS_CHANGED, {
        booking,
        timestamp: Date.now(),
    });
}

/**
 * Emit loading confirmed event
 */
export function emitLoadingConfirmed(booking) {
    emitToAll(EVENTS.LOADING_CONFIRMED, {
        booking,
        timestamp: Date.now(),
    });
}

/**
 * Emit unloading confirmed event
 */
export function emitUnloadingConfirmed(booking) {
    emitToAll(EVENTS.UNLOADING_CONFIRMED, {
        booking,
        timestamp: Date.now(),
    });
}

/**
 * Emit truck created event
 */
export function emitTruckCreated(truck) {
    emitToAll(EVENTS.TRUCK_CREATED, {
        truck,
        timestamp: Date.now(),
    });
}

/**
 * Emit truck updated event
 */
export function emitTruckUpdated(truck) {
    emitToAll(EVENTS.TRUCK_UPDATED, {
        truck,
        timestamp: Date.now(),
    });
}

/**
 * Emit truck assigned event
 */
export function emitTruckAssigned(truck, driver) {
    emitToAll(EVENTS.TRUCK_ASSIGNED, {
        truck,
        driver,
        timestamp: Date.now(),
    });
}

/**
 * Emit truck status changed event
 */
export function emitTruckStatusChanged(truck) {
    emitToAll(EVENTS.TRUCK_STATUS_CHANGED, {
        truck,
        timestamp: Date.now(),
    });
}

/**
 * Emit driver created event
 */
export function emitDriverCreated(driver) {
    emitToAll(EVENTS.DRIVER_CREATED, {
        driver,
        timestamp: Date.now(),
    });
}

/**
 * Emit employee created event
 */
export function emitEmployeeCreated(employee) {
    emitToAll(EVENTS.EMPLOYEE_CREATED, {
        employee,
        timestamp: Date.now(),
    });
}

/**
 * Emit customer created event
 */
export function emitCustomerCreated(customer) {
    emitToAll(EVENTS.CUSTOMER_CREATED, {
        customer,
        timestamp: Date.now(),
    });
}

/**
 * Emit review submitted event
 */
export function emitReviewSubmitted(review, booking) {
    emitToAll(EVENTS.REVIEW_SUBMITTED, {
        review,
        booking,
        timestamp: Date.now(),
    });
}

/**
 * Emit rating updated event
 */
export function emitRatingUpdated(rating, targetUser) {
    emitToAll(EVENTS.RATING_UPDATED, {
        rating,
        targetUser,
        timestamp: Date.now(),
    });
}

/**
 * Emit system update event
 */
export function emitSystemUpdate(data) {
    emitToAll(EVENTS.SYSTEM_UPDATE, {
        ...data,
        timestamp: Date.now(),
    });
}
