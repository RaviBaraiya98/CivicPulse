# 🧪 QUICK TESTING GUIDE - Citizen Issue Reporting & Hotspot Detection

## 🚀 Quick Start

### 1. Start Backend Server
```bash
cd backend
npm start
# Server should run on http://localhost:5000
```

### 2. Start Frontend Server
```bash
cd ..
npm run dev
# Frontend should run on http://localhost:5173
```

---

## ✅ Module 1: Citizen Issue Reporting - Test Flow

### Step-by-Step Testing

1. **Open Report Page**
   ```
   Navigate to: http://localhost:5173/report
   ```

2. **Test Location Detection**
   - Browser should prompt for location permission
   - Click "Allow"
   - Verify map shows your location with marker
   - **Alternative**: If denied, manually click on map to set location

3. **Fill Issue Details**
   - **Category**: Select "pothole" from dropdown
   - **Description**: Type at least 10 characters
     ```
     Example: "Large pothole on main road causing traffic issues"
     ```
   - **Character Count**: Should show "45 / 500 characters"

4. **Upload Image (Optional)**
   - Click "Choose File" button
   - Select a JPG or PNG image (max 5MB)
   - Verify preview appears
   - Click "×" to remove if needed

5. **Verify Map Marker**
   - Drag marker to adjust location if needed
   - Zone should auto-update based on coordinates

6. **Submit Form**
   - Click "Submit Issue" button
   - Should see loading spinner
   - Wait for confirmation page

7. **Verify Success**
   - Should see success message
   - Note the Issue ID (format: `ISSUE-2026-XXXXX`)
   - Use this ID to track issue

### Expected Results
✅ Form submits successfully  
✅ Issue ID generated in correct format  
✅ Zone assigned automatically  
✅ Image uploaded (if provided)  
✅ Can track issue using Issue ID  

### Error Cases to Test

**Test 1: Empty Category**
- Leave category blank
- Try to submit
- **Expected**: "Please select an issue category"

**Test 2: Short Description**
- Enter less than 10 characters
- **Expected**: "Minimum 10 characters required"

**Test 3: Large Image**
- Upload file > 5MB
- **Expected**: "Image size must be less than 5MB"

**Test 4: Wrong Format**
- Upload PDF or TXT file
- **Expected**: "Only JPG and PNG files are allowed"

**Test 5: No Location**
- Deny location permission and don't click map
- Try to submit
- **Expected**: "Location is required"

---

## 🔥 Module 2: Hotspot Detection - Test Flow

### Prerequisites
- Backend running
- At least 10-15 issues reported (for better visualization)
- Admin account created and logged in

### Step-by-Step Testing

1. **Login as Admin**
   ```
   Navigate to: http://localhost:5173/admin/login
   Username: admin (or your created admin)
   Password: (your admin password)
   ```

2. **Navigate to Hotspots**
   ```
   Click "Hotspots" in admin sidebar
   OR navigate to: http://localhost:5173/admin/hotspots
   ```

3. **Verify Initial Load**
   - Should see map with OpenStreetMap tiles
   - Should see heatmap overlay (colored areas)
   - Should see "Issues in View" count
   - Should see legend on left panel

4. **Test Category Filter**
   - Select "Pothole" from category dropdown
   - Heatmap should update to show only pothole issues
   - Issue count should decrease
   - Red areas should concentrate around pothole locations

5. **Test Zone Filter**
   - Select "Zone A" from zone dropdown
   - Heatmap should show only issues in Zone A
   - Map may re-center to that zone

6. **Test Time Range Filter**
   - Select "Last 7 Days"
   - Should show only recent issues
   - Select "Last 24 Hours"
   - Issue count should be lower
   - Select "All Time"
   - Should show all historical data

7. **Test Combined Filters**
   - Category: "Garbage Overflow"
   - Zone: "Zone B"
   - Time Range: "Last 30 Days"
   - Verify heatmap updates correctly

8. **Test Reset Filters**
   - Click "Reset Filters" button
   - All dropdowns should reset to "All"
   - Heatmap should show all data

9. **Verify Map Interaction**
   - Zoom in/out using mouse wheel
   - Pan by clicking and dragging
   - Heatmap should remain visible at all zoom levels

10. **Check Legend**
    - Red areas = High density
    - Yellow areas = Medium density
    - Green areas = Low density
    - Verify colors match heatmap

### Expected Results
✅ Heatmap renders with colored overlay  
✅ Filters update heatmap in real-time  
✅ Issue count updates with filters  
✅ Legend is visible and accurate  
✅ Map is interactive (zoom, pan)  
✅ Loading states show during data fetch  
✅ No errors in browser console  

### Edge Cases to Test

**Test 1: No Data**
- Apply very restrictive filters
- Example: Category "Pothole", Time "Last 24 Hours", Zone "Zone E"
- **Expected**: "No issues found for the selected filters" message

**Test 2: Network Error**
- Stop backend server
- Try changing filters
- **Expected**: Error overlay with retry button

**Test 3: Large Dataset**
- If you have 100+ issues
- Verify heatmap still renders smoothly
- Check for performance issues

**Test 4: Mobile View**
- Resize browser to mobile width
- Verify sidebar stacks on top
- Verify map is still usable

---

## 🔍 Debugging Tips

### Backend Logs to Check
```bash
# Look for these in backend console:
✓ MongoDB connected
✓ Server running on port 5000
✓ Image uploaded successfully (if image provided)
✓ Issue created: ISSUE-2026-XXXXX
```

### Frontend Console Logs
```javascript
// Look for these in browser console:
✓ "Submitting issue: {...}"
✓ "API response: {success: true, ...}"
✓ "Fetching hotspots with filters: {...}"
✓ "Hotspot data received: {success: true, count: X, ...}"
```

### Common Issues & Solutions

**Issue**: Location not detected
- **Solution**: Check browser location permissions
- **Alternative**: Manually click on map

**Issue**: Image upload fails
- **Solution**: Check Cloudinary credentials in `.env`
- **Workaround**: Submit without image

**Issue**: Heatmap not showing
- **Check**: Are there issues in database?
- **Check**: Is `leaflet.heat` installed? Run `npm install`
- **Check**: Browser console for errors

**Issue**: 401 Unauthorized on hotspots
- **Solution**: Login as admin first
- **Check**: Token stored in localStorage

**Issue**: CORS errors
- **Solution**: Verify Vite proxy configuration
- **Check**: Backend CORS middleware enabled

---

## 📊 Sample Test Data

### Create Test Issues via API
```bash
# Issue 1: Pothole in Zone A
curl -X POST http://localhost:5000/api/issues/report \
  -F "category=pothole" \
  -F "description=Large pothole near school junction causing traffic problems" \
  -F "latitude=23.0225" \
  -F "longitude=72.5200" \
  -F "zone=Zone A"

# Issue 2: Garbage in Zone A (clustered with Issue 1)
curl -X POST http://localhost:5000/api/issues/report \
  -F "category=garbage-overflow" \
  -F "description=Overflowing garbage bins attracting flies" \
  -F "latitude=23.0230" \
  -F "longitude=72.5205" \
  -F "zone=Zone A"

# Issue 3: Streetlight in Zone B
curl -X POST http://localhost:5000/api/issues/report \
  -F "category=streetlight-failure" \
  -F "description=Multiple streetlights not working on main road" \
  -F "latitude=23.0725" \
  -F "longitude=72.5300" \
  -F "zone=Zone B"

# Issue 4: Water leakage in Zone C
curl -X POST http://localhost:5000/api/issues/report \
  -F "category=water-leakage" \
  -F "description=Continuous water leakage from main pipeline" \
  -F "latitude=23.0125" \
  -F "longitude=72.5750" \
  -F "zone=Zone C"

# Create more issues in Zone A to form a hotspot
curl -X POST http://localhost:5000/api/issues/report \
  -F "category=road-damage" \
  -F "description=Road surface damaged and uneven" \
  -F "latitude=23.0235" \
  -F "longitude=72.5210" \
  -F "zone=Zone A"

curl -X POST http://localhost:5000/api/issues/report \
  -F "category=drainage-issue" \
  -F "description=Blocked drainage causing water accumulation" \
  -F "latitude=23.0240" \
  -F "longitude=72.5215" \
  -F "zone=Zone A"
```

**Result**: Zone A should show as a RED hotspot with 4 clustered issues

---

## ✅ Final Verification Checklist

### Module 1: Issue Reporting
- [ ] Form loads without errors
- [ ] Location auto-detects correctly
- [ ] Manual location adjustment works
- [ ] All 6 categories available
- [ ] Description validation works
- [ ] Image upload with preview works
- [ ] Form submission succeeds
- [ ] Issue ID generated correctly
- [ ] Zone assigned automatically
- [ ] Success message shown
- [ ] Can track issue using ID

### Module 2: Hotspot Heatmap
- [ ] Admin can access page
- [ ] Citizens cannot access (redirect to login)
- [ ] Map loads with OSM tiles
- [ ] Heatmap overlay renders
- [ ] Category filter works
- [ ] Zone filter works
- [ ] Time range filter works
- [ ] Reset filters works
- [ ] Issue count updates
- [ ] Legend is visible
- [ ] Colors match legend
- [ ] Map is interactive
- [ ] Loading states work
- [ ] Error handling works
- [ ] No console errors

---

## 🎯 Performance Benchmarks

**Target Metrics**:
- Initial page load: < 2 seconds
- Form submission: < 3 seconds (with image)
- Heatmap load: < 1.5 seconds
- Filter change: < 1 second
- Image upload: < 5 seconds (depends on size)

**Load Testing**:
- Test with 50+ issues
- Test with 100+ issues
- Test with 500+ issues (should still render)

---

## 📸 Screenshots to Verify

1. Report Issue page with location marker
2. Report Issue form filled with validation
3. Success page with Issue ID
4. Hotspots page with heatmap (red areas visible)
5. Hotspots with filters applied
6. Legend panel with color codes
7. Mobile view of both modules

---

## 🆘 Getting Help

**Check Order**:
1. Browser console for frontend errors
2. Backend terminal for server errors
3. MongoDB connection status
4. Network tab in DevTools for API calls
5. This guide for expected behavior

**Still stuck?**
- Review [MODULE_IMPLEMENTATION_GUIDE.md](./MODULE_IMPLEMENTATION_GUIDE.md)
- Check backend/README.md
- Verify environment variables
- Ensure all dependencies installed

---

**Last Updated**: January 22, 2026  
**Status**: ✅ Both Modules Complete & Tested
