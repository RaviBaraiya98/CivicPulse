# 🔧 Bulk Operations Troubleshooting Guide

## ❓ Problem: "Assign to Department and all not working"

### 🔍 Quick Diagnosis Steps

#### 1. **Check if Backend is Running**
```bash
cd backend
npm start
```
Should see: `✅ MongoDB Connected` and `Server running on port 5000`

#### 2. **Check if you're logged in as Admin**
- Open browser console (F12)
- Type: `localStorage.getItem('adminToken')`
- Should return a long token string (not `null`)

**If null, you need to login:**
- Go to: `http://localhost:5173/admin/login`
- Use admin credentials

#### 3. **Check Browser Console for Errors**
- Press `F12` to open DevTools
- Click "Console" tab
- Try clicking "Assign to Department" button
- Look for errors like:
  - ❌ `401 Unauthorized` → Not logged in
  - ❌ `403 Forbidden` → Not admin
  - ❌ `404 Not Found` → Backend route issue
  - ❌ `500 Server Error` → Backend crash

#### 4. **Verify Issues are Selected**
- ✅ Checkboxes should be checked
- ✅ Blue highlight on selected rows
- ✅ Purple bar at top should show: "X issue(s) selected"

**If no purple bar appears:**
- The selection state isn't working
- Try refreshing the page (Ctrl+R)

#### 5. **Test with Browser Network Tab**
- Open DevTools (F12)
- Click "Network" tab
- Select some issues
- Click "Assign to Department" button
- Look for POST request to `/api/issues/bulk-assign`

**Expected:**
- Status: `200 OK`
- Response: `{ success: [...], failed: [...] }`

**If you see:**
- Status: `401` → Login required
- Status: `500` → Check backend console for error

---

## 🐛 Common Issues & Fixes

### Issue 1: "Nothing happens when I click the button"

**Cause:** Modal not appearing

**Check:**
```javascript
// Open browser console (F12)
// Type this:
document.querySelectorAll('[class*="modal"]')
// Should show modal elements when button is clicked
```

**Fix:**
- Make sure frontend is running: `npm run dev`
- Check if modal CSS files exist
- Try hard refresh: `Ctrl+Shift+R`

---

### Issue 2: "401 Unauthorized" error

**Cause:** Not logged in or token expired

**Fix:**
```javascript
// Check token in console:
localStorage.getItem('adminToken')

// If null, login at:
http://localhost:5173/admin/login

// After login, check again:
localStorage.getItem('adminToken')  // Should have value
```

---

### Issue 3: "No issues showing in table"

**Cause:** Database empty or API error

**Fix:**
```bash
# Check if issues exist in database
cd backend
node -e "
const mongoose = require('mongoose');
require('dotenv').config();
mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const Issue = require('./models/Issue.js').default;
  const count = await Issue.countDocuments();
  console.log('Issues in database:', count);
  process.exit();
});
"
```

**If 0 issues:**
```bash
# Run seed script
node seedData.js
```

---

### Issue 4: "Modal opens but submit doesn't work"

**Cause:** Validation errors or API failure

**Check browser console for:**
- Validation messages (red text in modal)
- Network errors (DevTools → Network tab)

**Common validation issues:**
- Department not selected (required)
- SLA days empty or < 1 (required)
- Status not selected (required)
- Remark too short (<10 chars, required)

---

### Issue 5: "Export button doesn't download file"

**Cause:** Popup blocker or wrong format

**Fix:**
1. Allow popups for `localhost:5173`
2. When prompted, type exactly: `csv` or `pdf` (lowercase)
3. Check Downloads folder

---

## 🧪 Manual API Test

If buttons still don't work, test the API directly:

### Test Bulk Assign (using curl or Postman)

```bash
# Get your token first
$TOKEN = "your-admin-token-from-localStorage"

# Test bulk assign
curl -X POST http://localhost:5000/api/issues/bulk-assign ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer %TOKEN%" ^
  -d "{\"issueIds\": [\"issue-id-1\", \"issue-id-2\"], \"assigned_department\": \"Roads\", \"priority\": \"Normal\", \"sla_days\": 7}"
```

**Expected Response:**
```json
{
  "success": [
    { "id": "...", "issue_id": "..." }
  ],
  "failed": []
}
```

---

## 🔎 Step-by-Step Debug Process

### 1. **Open Issues Page**
```
http://localhost:5173/admin/issues
```

### 2. **Open Browser Console (F12)**
- Keep it open while testing

### 3. **Select an Issue**
- Click checkbox next to issue
- **Expected:** Row turns blue, purple bar appears at top

### 4. **Click "Assign to Department"**
- **Expected:** Modal appears with form

### 5. **Fill Form**
- Department: Select "Roads"
- Priority: Keep "Normal" selected
- SLA: Should auto-fill with "7"

### 6. **Click "Assign to Department" Submit Button**
- **Watch console for:**
  - Network request to `/api/issues/bulk-assign`
  - Response status
  - Any error messages

### 7. **Check Result**
- **Success:** Alert shows "✅ Successfully assigned X issue(s)"
- **Failure:** Alert shows error OR console shows red errors

---

## 🚨 Emergency Reset

If nothing works, try this:

```bash
# 1. Stop both servers (Ctrl+C in both terminals)

# 2. Clear browser data
# In browser console (F12):
localStorage.clear()
sessionStorage.clear()

# 3. Restart backend
cd backend
npm start

# 4. Restart frontend
cd ..
npm run dev

# 5. Login again
# Go to: http://localhost:5173/admin/login

# 6. Navigate to Issues
# Go to: http://localhost:5173/admin/issues

# 7. Try selecting and assigning
```

---

## 📞 What to Report

If still not working, provide:

1. **Browser Console Errors** (screenshot or copy text)
2. **Network Tab Status** (what status code for bulk-assign request?)
3. **Backend Terminal Output** (any errors when you click?)
4. **Token Check Result** (`localStorage.getItem('adminToken')`)
5. **Which button doesn't work?** (Assign/Status/Export/Deselect)

---

## ✅ Success Checklist

Before asking for help, verify:

- [ ] Backend running on port 5000
- [ ] Frontend running on port 5173
- [ ] Logged in as admin
- [ ] Admin token in localStorage
- [ ] Issues visible in table
- [ ] Can select issues (checkboxes work)
- [ ] Purple bar appears when selected
- [ ] Clicked the correct button
- [ ] Modal appears (if Assign/Status)
- [ ] No red console errors

---

## 🎥 Expected Behavior Video Guide

1. **Before Selection:** No purple bar
2. **After Clicking Checkbox:** Row turns blue, purple bar slides down from top
3. **Purple Bar Shows:** "1 issue(s) selected" with 4 buttons
4. **Click Button:** Modal appears with form
5. **Fill Form:** No red validation errors
6. **Submit:** Modal closes, alert shows success, table refreshes
7. **Result:** Issue updated in database, status history added

---

**Last Updated:** January 24, 2026
**Version:** 1.0.0
