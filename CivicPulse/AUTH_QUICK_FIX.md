# 🚨 AUTHENTICATION ERROR - QUICK FIX

## ❌ Error: "Unexpected end of JSON input"

**This means**: Backend is not responding or returning invalid data.

---

## ✅ 3-STEP FIX

### 1. Start Backend
```bash
cd backend
npm start
```
**Wait for**: `✅ MongoDB Connected` and `🚀 Server running on port 5000`

### 2. Create Admin (First Time Only)
```bash
cd backend
node seed.js
```
**This creates**: Username: `admin`, Password: `admin123`

### 3. Login
- Open: http://localhost:5173/admin/login
- Username: `admin`
- Password: `admin123`
- Click: "Sign In"

---

## 🔍 QUICK CHECKS

**Is backend running?**
```bash
curl http://localhost:5000/api/health
```
Should return: `{"success": true, "message": "CivicPulse API is running"}`

**Is MongoDB connected?**
Check backend terminal for: `✅ MongoDB Connected`

**Does admin exist?**
```bash
cd backend
node checkAdmins.js
```

---

## 🆘 STILL NOT WORKING?

### Check Browser Console (F12):

**If you see**: `Failed to fetch`
→ Backend is NOT running. Run `npm start` in backend folder.

**If you see**: `Invalid credentials`
→ Wrong username/password. Use: admin / admin123

**If you see**: `Cannot connect to server`
→ Backend crashed. Check backend terminal for errors.

---

## 📋 COMPLETE RESTART

```bash
# Terminal 1 - Backend
cd backend
npm start

# Wait for success messages, then...

# Terminal 2 - Frontend
npm run dev

# Browser
http://localhost:5173/admin/login
Username: admin
Password: admin123
```

---

## ✅ WHAT I FIXED

1. **Better error handling** in API service
2. **Empty response detection** before JSON parsing
3. **Detailed error messages** showing exact problem
4. **Network error detection** for offline backend
5. **Logging** at each step for debugging

---

## 📚 DETAILED GUIDE

See [AUTHENTICATION_FIX_GUIDE.md](AUTHENTICATION_FIX_GUIDE.md) for complete troubleshooting steps.

---

**Status**: ✅ Fixed
**Date**: January 22, 2026
