# 🚀 MODULES 7 & 8 QUICK TEST CARD

## MODULE 7: CLUSTERING - QUICK TEST

### Backend Test (API)
```bash
# Test clustering endpoint
curl -X GET "http://localhost:5000/api/issues/clusters?category=pothole&radius=300&days=7" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Expected Response:
{
  "success": true,
  "data": [
    {
      "cluster_id": "CLUSTER-001",
      "issue_count": 5,
      "center_lat": 18.5204,
      "center_lng": 73.8567
    }
  ]
}
```

### Frontend Test (UI)
1. Navigate to: `http://localhost:5173/admin/clusters`
2. Adjust radius slider → See cluster count change
3. Select category → Filter clusters
4. Click cluster marker → Map zooms to location
5. Check table → Verify cluster details

### Expected Behavior
✅ Clusters form when issues are within radius  
✅ Map shows circle overlays at cluster centers  
✅ Summary cards show correct counts  
✅ Filters update results in real-time

---

## MODULE 8: RISK SCORING - QUICK TEST

### Backend Test (API)
```bash
# Test risk scoring endpoint
curl -X GET "http://localhost:5000/api/issues/zone-risk?days=30" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Expected Response:
{
  "success": true,
  "data": [
    {
      "zone": "Zone A",
      "risk_score": 72.5,
      "risk_level": "high",
      "total_issues": 45,
      "open_rate": 26.67
    }
  ]
}
```

### Frontend Test (UI)
1. Navigate to: `http://localhost:5173/admin/zone-risk`
2. Check summary cards → High/medium/low risk counts
3. View zone cards → Risk scores and progress bars
4. Change time window → Scores recalculate
5. Sort by risk score → Highest risk zones first

### Expected Behavior
✅ Risk scores range 0-100  
✅ High risk zones show red badges  
✅ Progress bars match risk scores  
✅ Severity distribution adds up to total issues

---

## COMMON ISSUES & FIXES

### Issue: "Cannot connect to server"
**Fix:** Ensure backend is running
```bash
cd backend
npm start
```

### Issue: "Authentication required"
**Fix:** Login as admin first
```
http://localhost:5173/admin/login
```

### Issue: No clusters appearing
**Fix:** Increase radius to 500-1000m, expand time window to 30 days

### Issue: All risk scores low
**Fix:** Create more issues with higher severity (critical/high priority)

---

## VIVA QUICK ANSWERS

**Q: How does clustering work?**  
A: Groups issues by same category + within 300m + within 7 days using Haversine distance formula

**Q: How is risk score calculated?**  
A: (IssueCount×0.3) + (Severity×0.4) + (OpenRate×0.2) + (ResTime×0.1)

**Q: Why rule-based instead of AI?**  
A: Deterministic, explainable, no training data needed, full control over parameters

**Q: What's Haversine formula?**  
A: Calculates great-circle distance on Earth's surface accounting for spherical geometry

---

## TEST DATA CREATION

### Create Test Issues via UI
```
1. Go to: http://localhost:5173/report
2. Create 5 issues:
   - Category: Pothole
   - Location: Click map in Zone A (close together)
   - Severity: Mix of critical/high/medium
   - Description: "Test issue for clustering"

3. Wait 10 seconds between each issue
```

### Verify Backend Data
```bash
# In backend folder
node checkAdmins.js

# OR use MongoDB Compass
# Collection: issues
# Filter: { category: 'pothole', zone: 'Zone A' }
```

---

## SUCCESS INDICATORS

### Module 7 Success
- [ ] API returns clusters with valid IDs
- [ ] Map renders circle overlays correctly
- [ ] Filter controls update results
- [ ] Cluster details panel shows on click

### Module 8 Success
- [ ] API returns all 5 zones with risk scores
- [ ] Risk levels correctly assigned (high/medium/low)
- [ ] Progress bars visually match scores
- [ ] Summary cards show accurate counts

---

## NEXT STEPS AFTER TESTING

1. ✅ Verify both modules working
2. 📸 Take screenshots for documentation
3. 📝 Note any bugs or improvements
4. 🎯 Prepare demo scenarios for presentation
5. 🎓 Practice VIVA answers

---

**Estimated Testing Time:** 15-20 minutes  
**Last Updated:** December 2024
