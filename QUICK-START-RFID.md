# 🚀 QUICK START GUIDE - RFID LIVE UPDATE SYSTEM

## ⚡ START THE SYSTEM (3 STEPS)

### Step 1: Kill Port 5001 (if needed)
```bash
npm run kill-port
```

### Step 2: Start Backend
```bash
npm run dev:clean
```
Or:
```bash
npm run dev
```

### Step 3: Start Frontend (new terminal)
```bash
cd client
npm run dev
```

---

## 🎯 TEST THE SYSTEM

### 1. Open Proteus RFID Simulator
- Ensure COM11 is configured
- Start sending RFID scans

### 2. Login as Employee
- Navigate to: `http://localhost:5173/employee/login`
- Login with employee credentials

### 3. Watch Live Updates
- Dashboard should show real-time RFID scans
- Connection status should show 🟢 **LIVE**
- New scans appear instantly without refresh

---

## ✅ WHAT TO EXPECT

### Backend Console:
```
[Server] HTTP server running on port 5001
[Server] Socket.IO available at ws://localhost:5001/socket.io
[RFID Socket] Client connected: abc123 user=123 role=employee
[RFID Serial] COM11 opened successfully
[RFID Serial] Scan received: T001 ENTRY
[RFID Socket] Emitting RFID update (rfid:new-log) logId=xyz truck=T001 gate=entry
```

### Frontend Console:
```
[Socket] ✅ Connected successfully, socket ID: abc123
[RFID Manager] 📝 New RFID subscription registered
[RFID Manager] 💓 Heartbeat received
[Employee Dashboard] 📡 RFID EVENT HANDLER CALLED
[Employee Dashboard] ✅ Adding new log to list: xyz
```

### UI Indicators:
- 🟢 **LIVE** badge in hero section
- 🟢 **Real-time Updates Active** in RFID section
- 🟢 **LIVE** in system status panel
- New log entries appear at top of list
- Truck status updates automatically

---

## 🔍 TROUBLESHOOTING

### Problem: Port 5001 already in use
**Solution:**
```bash
npm run kill-port
npm run dev
```

### Problem: Frontend not updating
**Check:**
1. Backend console - receiving scans?
2. Frontend console - socket connected?
3. Browser network tab - WebSocket established?

**Fix:**
```bash
# Kill backend (Ctrl+C)
npm run kill-port
npm run dev

# Refresh frontend browser
```

### Problem: Socket won't connect
**Check:**
1. Backend running on port 5001?
2. JWT token valid?
3. User role is "employee" or "admin"?

**Fix:**
- Logout and login again
- Check backend console for auth errors

---

## 📊 CONNECTION STATUS

| Status | Meaning | Action |
|--------|---------|--------|
| 🟢 LIVE | Connected, receiving heartbeats | ✅ Normal |
| 🟡 CONNECTING | Attempting to connect | ⏳ Wait |
| 🔴 OFFLINE | Disconnected | 🔄 Check backend |
| 🔴 DEAD | Heartbeat timeout | 🔄 Restart |

---

## 🎉 SUCCESS CRITERIA

✅ Backend receives RFID scans from COM11  
✅ Backend emits Socket.IO events  
✅ Frontend socket connects successfully  
✅ Heartbeat received every 5 seconds  
✅ RFID logs appear instantly on dashboard  
✅ Truck status updates automatically  
✅ No manual refresh needed  
✅ Connection status shows 🟢 LIVE  

---

## 📞 NEED HELP?

1. Check `RFID-SYSTEM-COMPLETE.md` for detailed documentation
2. Check console logs (frontend + backend)
3. Verify COM11 is sending data
4. Restart both frontend and backend

---

**🎊 Your RFID system is ready to go! 🎊**
