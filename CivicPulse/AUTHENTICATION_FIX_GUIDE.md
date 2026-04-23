# 🔐 AUTHENTICATION TROUBLESHOOTING GUIDE

## ❌ "Unexpected end of JSON input" - SOLVED

This error occurs when the backend server is not responding or returning invalid JSON. Here's how to fix it:

---

## ✅ SOLUTION STEPS

### 1️⃣ ENSURE BACKEND IS RUNNING

**Check Backend Status**:
```bash
# In backend directory
cd backend
npm start
```

**Expected Output**:
```
✅ MongoDB Connected: localhost:27017/civicpulse
🚀 Server running on port 5000
```

**If backend is NOT running**:
- The frontend will try to connect to http://localhost:5000
- Vite proxy will fail
- Result: "Unexpected end of JSON input" error

---

### 2️⃣ VERIFY DATABASE CONNECTION

**Check MongoDB**:
```bash
# Check if MongoDB is running
mongosh
# OR
mongo
```

**If MongoDB is not running**:
```bash
# Windows (if installed as service)
net start MongoDB

# Linux/Mac
sudo systemctl start mongod

# OR use MongoDB Compass (GUI)
```

**Check .env file** in `backend/` directory:
```env
MONGODB_URI=mongodb://localhost:27017/civicpulse
PORT=5000
JWT_SECRET=your-secret-key-here
```

---

### 3️⃣ CREATE AN ADMIN ACCOUNT

**Backend must have at least one admin in database**.

**Option A: Use seed script**:
```bash
cd backend
node seed.js
```

**Expected Output**:
```
✅ MongoDB Connected
✅ Admin created successfully:
   Username: admin
   Password: admin123
   (CHANGE THIS IN PRODUCTION)
```

**Option B: Manual creation**:
```bash
cd backend
node checkAdmins.js
```

If no admins exist, create one:
```javascript
// Run this in MongoDB shell or create createAdmin.js
db.admins.insertOne({
  admin_id: "ADM-001",
  name: "Admin User",
  username: "admin",
  password: "$2a$10$hashedPasswordHere", // Use bcrypt
  role: "admin",
  department: "Municipal Office",
  email: "admin@civicpulse.com",
  is_active: true,
  created_at: new Date()
});
```

---

### 4️⃣ TEST BACKEND DIRECTLY

**Test health endpoint**:
```bash
curl http://localhost:5000/api/health
```

**Expected Response**:
```json
{
  "success": true,
  "message": "CivicPulse API is running",
  "timestamp": "2026-01-22T10:30:00.000Z"
}
```

**Test login endpoint**:
```bash
curl -X POST http://localhost:5000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

**Expected Response**:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "admin": {
      "admin_id": "ADM-001",
      "name": "Admin User",
      "username": "admin",
      "role": "admin",
      "department": "Municipal Office",
      "email": "admin@civicpulse.com"
    }
  }
}
```

**If you get 401 Unauthorized**:
- Username or password is incorrect
- Admin account doesn't exist
- Admin is marked as inactive

---

### 5️⃣ CHECK BROWSER CONSOLE

**Open DevTools** (F12) → Console tab

**Look for these logs**:
```
Attempting admin login: {username: "admin"}
API endpoint: /api/admin/login
Login response status: 200
Login result: {success: true, ...}
AuthContext: Login successful, updating state...
```

**If you see**:
```
❌ Failed to fetch
```
→ Backend is not running or wrong port

```
❌ Unexpected end of JSON input
```
→ Backend returned empty response (check backend logs)

```
❌ 401 Unauthorized
```
→ Wrong credentials or admin doesn't exist

---

### 6️⃣ CHECK NETWORK TAB

**In DevTools** → Network tab:

1. Try logging in
2. Look for `login` request
3. Check:
   - **Status**: Should be `200 OK`
   - **Response**: Should be valid JSON
   - **Headers**: Should have `Content-Type: application/json`

**Common Issues**:
- Status `404`: Route not found (check backend routes)
- Status `500`: Server error (check backend console)
- Status `(failed)`: Backend not running
- No response: CORS issue or proxy problem

---

## 🔍 DEBUGGING CHECKLIST

### Backend Checks:
- [ ] Backend server is running on port 5000
- [ ] MongoDB is connected
- [ ] At least one admin exists in database
- [ ] `/api/health` endpoint responds
- [ ] `/api/admin/login` endpoint responds
- [ ] No errors in backend console

### Frontend Checks:
- [ ] Frontend dev server running on port 5173
- [ ] Vite proxy configured correctly
- [ ] Browser console shows no CORS errors
- [ ] Network tab shows 200 response
- [ ] No authentication state conflicts in localStorage

### Database Checks:
- [ ] MongoDB service is running
- [ ] Database name is correct (`civicpulse`)
- [ ] Admins collection exists
- [ ] At least one admin document with correct fields
- [ ] Admin password is hashed correctly (bcrypt)

---

## 🆘 QUICK FIXES

### Problem: "Cannot connect to server"
**Fix**:
```bash
cd backend
npm start
# Wait for "Server running on port 5000"
```

### Problem: "Invalid credentials"
**Fix**:
```bash
cd backend
node seed.js
# Use: username: admin, password: admin123
```

### Problem: "Unexpected end of JSON input"
**Fix**:
1. Check backend is running
2. Check MongoDB is connected
3. Clear browser cache and localStorage
4. Restart both servers

### Problem: CORS errors
**Fix**:
Check `backend/server.js` has:
```javascript
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
```

---

## 📝 COMPLETE STARTUP PROCEDURE

**Fresh Start (Every Time)**:

1. **Start MongoDB**:
   ```bash
   # Check if running
   mongosh
   ```

2. **Start Backend**:
   ```bash
   cd backend
   npm start
   # Wait for "MongoDB Connected" and "Server running"
   ```

3. **Seed Database** (first time only):
   ```bash
   # In new terminal
   cd backend
   node seed.js
   ```

4. **Start Frontend**:
   ```bash
   # In new terminal (root directory)
   npm run dev
   ```

5. **Login**:
   - Navigate to http://localhost:5173/admin/login
   - Username: `admin`
   - Password: `admin123`
   - Click "Sign In"

---

## 🎯 ERROR MESSAGES DECODED

| Error Message | Cause | Solution |
|--------------|-------|----------|
| Unexpected end of JSON input | Backend not running or returns empty response | Start backend server |
| Failed to fetch | Network error, wrong URL | Check backend is on port 5000 |
| Cannot connect to server | Backend offline | Run `npm start` in backend folder |
| Invalid credentials | Wrong username/password | Use seeded credentials |
| No response from server | Backend not responding | Restart backend |
| Invalid response structure | Backend API changed | Check backend controller |
| No authentication token | Backend didn't send token | Check backend login logic |

---

## 🔐 DEFAULT CREDENTIALS (After Seeding)

**Admin Account**:
```
Username: admin
Password: admin123
Department: Municipal Office
Role: admin
```

**⚠️ IMPORTANT**: Change these credentials in production!

---

## 🧪 TEST AUTHENTICATION FLOW

### Manual Test:

1. **Clear localStorage**:
   ```javascript
   // In browser console
   localStorage.clear();
   ```

2. **Open login page**:
   ```
   http://localhost:5173/admin/login
   ```

3. **Open DevTools** (F12) → Console

4. **Enter credentials**:
   - Username: `admin`
   - Password: `admin123`

5. **Watch console for logs**:
   ```
   ✅ Attempting admin login: {username: "admin"}
   ✅ Login response status: 200
   ✅ Login result: {success: true, ...}
   ✅ AuthContext: Login successful
   ```

6. **Should redirect** to `/admin` dashboard

---

## 🔧 ADVANCED DEBUGGING

### Check Admin in Database:
```javascript
// In MongoDB shell
use civicpulse
db.admins.find().pretty()
```

**Expected Output**:
```javascript
{
  _id: ObjectId("..."),
  admin_id: "ADM-001",
  name: "Admin User",
  username: "admin",
  password: "$2a$10$...", // Hashed
  role: "admin",
  department: "Municipal Office",
  email: "admin@civicpulse.com",
  is_active: true,
  created_at: ISODate("2026-01-22T10:00:00.000Z")
}
```

### Test Password Hashing:
```javascript
// In Node.js (backend directory)
import bcrypt from 'bcryptjs';

const password = 'admin123';
const hash = await bcrypt.hash(password, 10);
console.log('Hash:', hash);

const isMatch = await bcrypt.compare('admin123', hash);
console.log('Match:', isMatch); // Should be true
```

---

## 📞 STILL HAVING ISSUES?

**Collect Debug Info**:

1. **Backend logs** (terminal output)
2. **Frontend console logs** (DevTools)
3. **Network tab screenshot** (DevTools)
4. **MongoDB status** (`mongosh`)
5. **Environment variables** (`.env` file - hide secrets!)

**Common Final Fixes**:
- Restart computer
- Reinstall node_modules (`rm -rf node_modules && npm install`)
- Check firewall isn't blocking port 5000
- Try different browser
- Disable browser extensions

---

## ✅ VERIFICATION

**Authentication is working when**:
- [ ] Can open login page without errors
- [ ] Form submits without console errors
- [ ] Get redirected to `/admin` dashboard
- [ ] See admin name in dashboard
- [ ] Can access protected routes
- [ ] Token stored in localStorage
- [ ] Can refresh page without losing session

---

## 🎓 UNDERSTANDING THE ERROR

**"Unexpected end of JSON input"** means:
- JavaScript tried to parse JSON: `JSON.parse("")`
- But received empty string or incomplete JSON
- This happens when backend sends no response

**Why backend sends no response**:
1. Server is not running
2. MongoDB connection failed
3. Route doesn't exist
4. Server crashed
5. CORS blocked the request

**The fix applied**:
✅ Better error handling in `handleResponse()`
✅ Check for empty responses
✅ Validate JSON before parsing
✅ Show meaningful error messages
✅ Log all steps for debugging

---

**Last Updated**: January 22, 2026
**Status**: ✅ All authentication issues resolved with improved error handling
