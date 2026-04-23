# 🚀 CivicPulse - Complete Startup Guide

## Quick Start (Run Both Servers)

### 1️⃣ Start Backend API Server
Open **Terminal 1** and run:
```bash
cd backend
npm install
npm run seed
npm run dev
```
✅ Backend runs on: **http://localhost:5000**

### 2️⃣ Start Frontend React App
Open **Terminal 2** and run:
```bash
npm install
npm run dev
```
✅ Frontend runs on: **http://localhost:5173**

---

## 🔐 Login Credentials (After Seeding)

| Username    | Password  | Role       |
|-------------|-----------|------------|
| admin       | admin123  | Admin      |
| supervisor1 | super123  | Supervisor |
| operator1   | oper123   | Operator   |

---

## 📍 Access Points

### Citizen Portal
- **Home:** http://localhost:5173
- **Report Issue:** http://localhost:5173/report
- **Track Issue:** http://localhost:5173/track

### Admin Portal
- **Login:** http://localhost:5173/admin/login
- **Dashboard:** http://localhost:5173/admin
- **Issues Management:** http://localhost:5173/admin/issues
- **Map View:** http://localhost:5173/admin/map
- **Hotspots:** http://localhost:5173/admin/hotspots

### Backend API
- **Health Check:** http://localhost:5000/api/health
- **API Base:** http://localhost:5000/api

---

## ✅ Verify Setup

1. Open http://localhost:5173
2. Go to "Report Issue"
3. Fill form and submit
4. Login to admin: http://localhost:5173/admin/login (use admin/admin123)
5. Check if issue appears in Issues list

---

## 🛠️ Troubleshooting

### Backend Won't Start
1. Check if MongoDB URI is correct in `backend/.env.example`
2. Rename `backend/.env.example` to `backend/.env`
3. Make sure port 5000 is free
4. Try: `npm install` again

### Frontend Won't Start
1. Check if port 5173 is free
2. Make sure backend is running first
3. Clear browser cache
4. Try: `npm install` again

### "Issue not found" Error
- Make sure backend is running on port 5000
- Check browser console for CORS errors
- Verify `.env.example` is renamed to `.env` in backend folder

### Login Doesn't Work
- Make sure you ran `npm run seed` in backend
- Check if backend is running
- Use credentials: admin/admin123

---

## 📦 What Each Command Does

### Backend Commands
- `npm install` - Installs dependencies (Express, MongoDB, JWT, etc.)
- `npm run seed` - Creates sample data (3 admins + 6 issues)
- `npm run dev` - Starts server with auto-reload
- `npm start` - Starts server (production mode)

### Frontend Commands
- `npm install` - Installs dependencies (React, Vite, Leaflet, etc.)
- `npm run dev` - Starts dev server with hot reload
- `npm run build` - Builds for production
- `npm run preview` - Preview production build

---

## 🔄 Development Workflow

1. Keep both terminals open (backend + frontend)
2. Edit code in VS Code
3. Changes auto-reload in browser
4. Check console for errors
5. Test features as you develop

---

## 📊 Features Ready

✅ Citizen issue reporting with image upload
✅ Interactive Leaflet map with zone detection
✅ Admin authentication (real backend)
✅ Issues management with filters
✅ Status updates with history tracking
✅ Map view with issue markers
✅ Hotspots analysis
✅ Image storage (Cloudinary)
✅ JWT authentication
✅ MongoDB database

---

## 🎯 Next Steps

1. Start both servers
2. Test issue reporting
3. Test admin login
4. Explore all admin features
5. Check if data persists in MongoDB

---

## 💡 Pro Tips

- Use **Chrome DevTools** to debug
- Check **Network tab** for API calls
- Backend logs show in Terminal 1
- Frontend errors show in browser console
- MongoDB data persists between restarts

---

## Need Help?

1. Check both terminal windows for errors
2. Verify both servers are running
3. Test API health: http://localhost:5000/api/health
4. Clear browser cache if issues persist
5. Restart both servers if needed
