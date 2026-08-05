# Driver-Specific Notifications Implementation

## Overview
Replaced generic notifications with driver-specific notifications based on their actual customers and ongoing reservations/bookings.

## Changes Made

### Data Source
- **Before**: Generic seed notifications from NotificationProvider
- **After**: Real-time bookings data from `getDriverBookings()` API

### Notification Generation
Notifications are now dynamically generated from three booking categories:

#### 1. New Cargo Assignments (Pending)
**Criteria**: `!loadingConfirmed && status !== "completed"`

**Notification Format:**
- **Title**: "New Cargo Assignment"
- **Message**: "{cargoDetails} from {pickupLocation} to {destination}"
- **Type**: Info (Blue)
- **Badge**: "NEW"

**Example:**
```
New Cargo Assignment
Cement from Addis Ababa to Bahir Dar
Customer: John Doe
2m ago
```

#### 2. Cargo In Transit (Active)
**Criteria**: `loadingConfirmed && !unloadingConfirmed`

**Notification Format:**
- **Title**: "Cargo In Transit"
- **Message**: "Delivering {cargoDetails} to {destination}"
- **Type**: Success (Green)
- **Badge**: "ACTIVE"

**Example:**
```
Cargo In Transit
Delivering Steel Rods to Hawassa
Customer: Jane Smith
1h ago
```

#### 3. Ready for Loading (Accepted)
**Criteria**: `status === "accepted" && !loadingConfirmed`

**Notification Format:**
- **Title**: "Ready for Loading"
- **Message**: "{cargoDetails} - Customer: {customerName}"
- **Type**: Alert (Amber)
- **Badge**: "PENDING"

**Example:**
```
Ready for Loading
Grain - Customer: ABC Logistics
18m ago
```

## Visual Design

### Notification Panel
- **Width**: 384px (96 units) - wider than before
- **Max Height**: 384px (96 units) with scroll
- **Header**: "My Deliveries" (driver-specific)
- **Empty State**: Package icon + "No active deliveries"

### Color-Coded Categories

#### New Assignments (Blue)
- Border: `border-l-4 border-blue-500`
- Background: `bg-blue-50/50` (light) / `bg-blue-500/5` (dark)
- Badge: Blue background with "NEW" text

#### In Transit (Green)
- Border: `border-l-4 border-green-500`
- Background: `bg-green-50/50` (light) / `bg-green-500/5` (dark)
- Badge: Green background with "ACTIVE" text

#### Ready for Loading (Amber)
- Border: `border-l-4 border-amber-500`
- Background: `bg-amber-50/50` (light) / `bg-amber-500/5` (dark)
- Badge: Amber background with "PENDING" text

### Notification Card Layout
```
┌─────────────────────────────────────┐
│ ┃ New Cargo Assignment      [NEW]   │ ← Title + Badge
│ ┃ Cement from Addis Ababa to...     │ ← Message
│ ┃ Customer: John Doe                │ ← Customer Info
│ ┃ 2m ago                            │ ← Timestamp
└─────────────────────────────────────┘
```

## Data Flow

### 1. Fetch Bookings
```javascript
useEffect(() => {
  async function fetchBookings() {
    const data = await getDriverBookings();
    setBookings(data?.bookings || []);
  }
  fetchBookings();
  // Auto-refresh every 30 seconds
  const interval = setInterval(fetchBookings, 30000);
  return () => clearInterval(interval);
}, []);
```

### 2. Generate Notifications
```javascript
const notifications = useMemo(() => {
  const notifs = [];
  
  // Pending bookings
  const pending = bookings.filter(b => 
    !b.loadingConfirmed && b.status !== "completed"
  );
  
  // In-transit bookings
  const inTransit = bookings.filter(b => 
    b.loadingConfirmed && !b.unloadingConfirmed
  );
  
  // Accepted bookings
  const accepted = bookings.filter(b => 
    b.status === "accepted" && !b.loadingConfirmed
  );
  
  return notifs.slice(0, 10); // Limit to 10
}, [bookings]);
```

### 3. Calculate Unread Count
```javascript
const unreadCount = notifications.filter(n => !n.read).length;
```

## Time Formatting

### Relative Time Display
- **Just now**: < 1 minute
- **Xm ago**: 1-59 minutes
- **Xh ago**: 1-23 hours
- **Xd ago**: 1+ days

```javascript
function getTimeAgo(dateString) {
  const diffMins = Math.floor((now - date) / 60000);
  const diffHours = Math.floor((now - date) / 3600000);
  const diffDays = Math.floor((now - date) / 86400000);
  
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
}
```

## Customer Information Display

### Data Structure
Each notification includes booking data:
```javascript
{
  id: "pending-123",
  title: "New Cargo Assignment",
  message: "Cement from Addis Ababa to Bahir Dar",
  time: "2m ago",
  read: false,
  type: "info",
  booking: {
    _id: "123",
    cargoDetails: "Cement",
    pickupLocation: "Addis Ababa",
    destination: "Bahir Dar",
    customer: {
      name: "John Doe",
      email: "john@example.com"
    },
    status: "accepted",
    loadingConfirmed: false,
    unloadingConfirmed: false,
    createdAt: "2026-05-28T10:00:00Z",
    updatedAt: "2026-05-28T10:00:00Z"
  }
}
```

### Customer Display
```jsx
{n.booking?.customer && (
  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
    Customer: {n.booking.customer.name}
  </p>
)}
```

## Auto-Refresh Mechanism

### Polling Strategy
- **Initial Load**: On component mount
- **Interval**: Every 30 seconds
- **Cleanup**: Clear interval on unmount

### Benefits
- Real-time updates without WebSocket
- Automatic notification updates
- No manual refresh needed
- Minimal server load

## Empty State

### When No Deliveries
```jsx
<li className="px-4 py-8 text-center">
  <Package className="mx-auto h-12 w-12 text-gray-300" />
  <p className="mt-2 text-sm text-gray-500">No active deliveries</p>
</li>
```

## Notification Priority

### Display Order
1. **Pending** (New assignments) - Highest priority
2. **In Transit** (Active deliveries) - Medium priority
3. **Accepted** (Ready for loading) - Lower priority

### Limit
- Maximum 10 notifications displayed
- Most recent shown first
- Older notifications truncated

## User Interactions

### Click Notification
- Closes dropdown
- In future: Could navigate to booking details

### Clear All
- Closes dropdown
- In future: Could mark all as acknowledged

### Click Outside
- Closes dropdown automatically

## Responsive Design

### Desktop
- Width: 384px
- Full notification details
- Customer names visible

### Mobile
- Adapts to screen width
- Text truncation with `line-clamp-2`
- Maintains readability

## Dark Mode Support

### Light Mode
- White background
- Gray borders
- Colored left borders (blue/green/amber)
- Light colored backgrounds (50/50 opacity)

### Dark Mode
- Gray-800 background
- Gray-700 borders
- Colored left borders (same)
- Dark colored backgrounds (5% opacity)

## Performance Optimizations

### useMemo
- Notifications computed only when bookings change
- Prevents unnecessary re-renders

### Cleanup
- Interval cleared on unmount
- Event listeners removed properly

### Efficient Filtering
- Single pass through bookings array
- Early return for empty states

## Integration with Driver Dashboard

### Shared Data
- Both use `getDriverBookings()` API
- Consistent booking data structure
- Same customer information

### Synchronization
- Navbar auto-refreshes every 30s
- Dashboard refreshes on user action
- Both show same booking states

## Future Enhancements

1. **Click to Navigate**: Click notification → Go to booking details
2. **Mark as Read**: Persist read state in backend
3. **Push Notifications**: Real-time updates via WebSocket
4. **Filters**: Filter by type (pending/active/ready)
5. **Sound Alerts**: Audio notification for new assignments
6. **Badge Animations**: Pulse effect for new notifications
7. **Notification History**: View past notifications
8. **Priority Sorting**: Sort by urgency or deadline
9. **Customer Photos**: Show customer avatars
10. **Quick Actions**: Accept/Decline from notification

## Testing Checklist

- [ ] Notifications show actual bookings
- [ ] Customer names display correctly
- [ ] Time ago updates properly
- [ ] Color coding matches booking status
- [ ] Empty state shows when no bookings
- [ ] Auto-refresh works (30s interval)
- [ ] Unread count accurate
- [ ] Click outside closes dropdown
- [ ] Dark mode styling correct
- [ ] Responsive on mobile
- [ ] No console errors

## Files Modified

**DriverNavbar.jsx**
- Removed `useNotifications` hook
- Added `getDriverBookings` import
- Added bookings state management
- Added auto-refresh interval
- Added notification generation logic
- Updated notification panel UI
- Added customer information display
- Added color-coded categories
- Added empty state

## Conclusion

The driver's notification system now shows real, actionable information about their deliveries:
- **New assignments** they need to accept
- **Active deliveries** they're currently handling
- **Ready-to-load** cargo waiting for pickup

Each notification includes:
- Cargo details
- Route information (pickup → destination)
- Customer name
- Relative timestamp
- Visual status indicator

This provides drivers with a clear, at-a-glance view of their workload and upcoming tasks.
