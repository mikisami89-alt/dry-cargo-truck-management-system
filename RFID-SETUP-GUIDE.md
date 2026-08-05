# 🚀 RFID Live Update - Complete Setup Guide

## ✅ What Was Fixed

### 1. **Port Conflict Resolution**
- ✅ Added graceful shutdown handlers (SIGINT, SIGTERM)
- ✅ Proper Socket.IO cleanup on server restart
- ✅ RFID serial port cleanup
- ✅ Created `kill-port.js` script to free port 5001
- ✅ Added `npm run dev:clean` command

### 2. **Socket.IO Improvements**
- ✅ Better error handling and logging
- ✅ Increased reconnection attempts (20 attempts)
- ✅ Auto-reconnect on server disconnect
- ✅ Enhanced connection status logging with emojis
- ✅ Proper timeout configuration

### 3. **Vite Proxy Configuration**
- ✅ Added timeout settings
- ✅ Improved WebSocket proxy handling
- ✅ Better error handling for socket connections

### 4. **Frontend Logging**
- ✅ Detailed console logs for debugging
- ✅ Full payload logging
- ✅ Connection status indicators
- ✅ RFID event tracking

---

## 🔧 Step-by-Step Startup Instructions

### **STEP 1: Kill Any Existing Processes**

Run this command to free port 5001:

```bash
npm run kill-port
```

Or manually:
```bash
node kill-port.js
```

### **STEP 2: Start Backend Server**

**Option A - Clean Start (Recommended):**
```bash
npm run dev:clean
```

**Option B - Normal Start:**
```bash
npm run dev
```

**✅ You should see:**
```
[Server] Socket.IO server attached successfully
MongoDB connected successfully
Listening for RFID data on COM11...
COM11 serial port opened.
[Server] HTTP server running on port 5001
[Server] Socket.IO available at ws://localhost:5001/socket.io
```

### **STEP 3: Start Frontend (Vite)**

In a **separate terminal**, navigate to the client folder:

```bash
cd client
npm run dev
```

**✅ You should see:**
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

### **STEP 4: Open Employee Page**

1. Navigate to: `http://localhost:5173/employee`
2. Login with employee credentials
3. **Open Browser Console (F12)**

**✅ You should see:**
```
[RFID Frontend] Initializing socket connection...
[RFID Frontend] Creating socket connection to: http://localhost:5173
[RFID Frontend] ✅ Connected socketId=xxx url=http://localhost:5173
```

### **STEP 5: Test RFID Scan**

1. **Send RFID scan from Proteus/COM11**
2. **Check Backend Console** - you should see:
```
RFID RECEIVED: TRUCK_101
RFID RECEIVED: ENTRY APPROVED
Event Confirmed: ENTRY
Creating RFID Log...
RFID Log Created Successfully
[RFID Socket] Emitting RFID update (rfid:new-log) logId=xxx truck=TRUCK_101 gate=entry
[RFID Socket] Event delivered (broadcast to 1 socket(s))
```

3. **Check Frontend Console** - you should see:
```
[RFID Frontend] 📡 RFID event received rfid:new-log logId=xxx
[RFID Frontend] ========== NEW RFID EVENT RECEIVED ==========
[RFID Frontend] Full payload: { ... }
[RFID Frontend] Processing log: { logId, gateType, nextStatus, truckId }
[RFID Frontend] Adding new log to list: xxx
[RFID Frontend] Updating truck by number: TRUCK_101
```

4. **Check Employee Page UI** - The RFID log should appear automatically!

---

## 🐛 Troubleshooting

### **Problem: Port 5001 Already in Use**

**Solution:**
```bash
npm run kill-port
npm run dev
```

### **Problem: Socket Not Connecting**

**Check:**
1. Backend is running on port 5001
2. Frontend is running on port 5173
3. No firewall blocking localhost connections

**Fix:**
```bash
# Kill both processes
npm run kill-port
cd client
# Kill Vite if needed (Ctrl+C)

# Restart backend
npm run dev:clean

# Restart frontend
cd client
npm run dev
```

### **Problem: RFID Events Not Appearing**

**Check Backend Console:**
- Is COM11 opened successfully?
- Are RFID scans being received?
- Are logs being created in MongoDB?
- Is Socket.IO emitting events?

**Check Frontend Console:**
- Is socket connected?
- Are events being received?
- Any JavaScript errors?

**Check Browser Network Tab:**
- Is WebSocket connection established?
- Any 404 or 500 errors?

### **Problem: Vite Proxy Error (ECONNABORTED)**

**This happens when backend is not running.**

**Fix:**
1. Make sure backend is running first
2. Then start frontend
3. Refresh browser page

### **Problem: "Duplicate log detected"**

**This is normal** - it means the same RFID scan was received twice (cooldown protection working).

---

## 📊 Expected Console Output

### **Backend Console (Successful RFID Scan):**
```
RFID RECEIVED: TRUCK_101
RFID RECEIVED: ENTRY APPROVED
Event Confirmed: ENTRY
Creating RFID Log...
RFID Log Created Successfully
[RFID Socket] Emitting RFID update (rfid:new-log) logId=6748xxx truck=TRUCK_101 gate=entry
[RFID Socket] Event delivered (broadcast to 1 socket(s))
```

### **Frontend Console (Successful RFID Scan):**
```
[RFID Frontend] 📡 RFID event received rfid:new-log logId=6748xxx
[RFID Frontend] ========== NEW RFID EVENT RECEIVED ==========
[RFID Frontend] Full payload: {
  "truckId": "TRUCK_101",
  "event": "ENTRY",
  "gateType": "entry",
  "source": "proteus_serial",
  "timestamp": "2026-05-25T...",
  "log": { ... }
}
[RFID Frontend] Processing log: {
  logId: "6748xxx",
  gateType: "entry",
  nextStatus: "available",
  truckId: "TRUCK_101"
}
[RFID Frontend] Adding new log to list: 6748xxx
[RFID Frontend] Updating truck by number: TRUCK_101
[RFID Frontend] Truck updated: { truckNumber: "TRUCK_101", old: "in-yard", new: "available" }
```

---

## 🎯 Quick Commands Reference

```bash
# Kill port 5001
npm run kill-port

# Start backend (clean)
npm run dev:clean

# Start backend (normal)
npm run dev

# Start frontend
cd client
npm run dev

# Check what's using port 5001
netstat -ano | findstr :5001

# Manually kill process
taskkill /F /PID <PID>
```

---

## ✅ Success Checklist

- [ ] Backend starts without "EADDRINUSE" error
- [ ] COM11 serial port opens successfully
- [ ] Socket.IO server attached successfully
- [ ] Frontend connects to backend
- [ ] Socket connection established (check console)
- [ ] RFID scan from Proteus is received by backend
- [ ] Backend creates RFID log in MongoDB
- [ ] Backend emits socket event
- [ ] Frontend receives socket event
- [ ] Employee page UI updates automatically
- [ ] New RFID log appears in the list
- [ ] Truck status updates correctly

---

## 🔐 Environment Variables

Make sure `.env` has:

```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/drycargo
JWT_SECRET=your_secret_key
RFID_SERIAL_PORT=COM11
RFID_SERIAL_BAUD=9600
```

---

## 📝 Notes

- **Always start backend BEFORE frontend**
- **Use `npm run dev:clean` if you get port conflicts**
- **Check browser console for detailed logs**
- **RFID scans have 2-second cooldown per truck**
- **Socket auto-reconnects if connection drops**
- **Graceful shutdown with Ctrl+C**

---

## 🆘 Still Having Issues?

1. **Check all console logs** (backend + frontend)
2. **Verify COM11 is available** in Device Manager
3. **Ensure MongoDB is running**
4. **Check firewall settings**
5. **Try restarting both servers**
6. **Clear browser cache and refresh**

---

**Last Updated:** May 25, 2026
**Version:** 2.0
