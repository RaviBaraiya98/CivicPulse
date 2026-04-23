# MODULE 7 & 8: CLUSTERING AND RISK SCORING GUIDE

## 📘 MODULE OVERVIEW

### MODULE 7: Rule-Based Issue Clustering
**Purpose:** Group similar issues geographically and temporally to identify recurring problem areas

**Key Features:**
- Haversine distance calculation for accurate geographic proximity
- Rule-based clustering (no AI/ML)
- Category-based grouping
- Time window filtering
- Interactive map visualization

### MODULE 8: Zone Risk Scoring & Predictive Maintenance  
**Purpose:** Calculate risk scores for city zones to enable proactive maintenance planning

**Key Features:**
- Weighted risk formula using measurable metrics
- Zone-level aggregation
- Severity distribution analysis
- Historical trend tracking
- Priority-based resource allocation

---

## 🎯 MODULE 7: ISSUE CLUSTERING

### What is Issue Clustering?

Issue clustering groups related complaints that share:
1. **Same Category** (e.g., all potholes, all streetlight failures)
2. **Geographic Proximity** (within specified radius, default 300m)
3. **Temporal Proximity** (within time window, default 7 days)

### Why Rule-Based? (VIVA Q&A)

**Q: Why not use machine learning for clustering?**

**A:** Rule-based clustering provides:
1. **Deterministic Results** - Same input always produces same output
2. **Explainable Logic** - Clear rules that stakeholders can understand
3. **No Training Data Required** - Works immediately without historical patterns
4. **Low Computational Cost** - Efficient for real-time processing
5. **Full Control** - Adjustable parameters based on domain expertise

### Clustering Algorithm

```javascript
// Haversine Formula for Distance Calculation
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in kilometers
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c * 1000; // Return in meters
}

// Clustering Logic
1. Filter issues by category (if specified)
2. Sort issues by creation date
3. For each unclustered issue:
   - Create new cluster with this issue as center
   - Find nearby issues within radius
   - Check time window (7-90 days)
   - Add matching issues to cluster
4. Calculate cluster statistics
5. Assign unique CLUSTER-XXX IDs
```

### API Endpoint

**GET** `/api/issues/clusters`

**Query Parameters:**
```javascript
{
  category: 'pothole',        // Optional: filter by issue type
  zone: 'Zone A',             // Optional: filter by zone
  radius: 300,                // Optional: clustering radius in meters (100-1000)
  days: 7                     // Optional: time window (7-90 days)
}
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "cluster_id": "CLUSTER-001",
      "category": "pothole",
      "zone": "Zone A",
      "center_lat": 18.5204,
      "center_lng": 73.8567,
      "radius_meters": 300,
      "issue_count": 5,
      "issues": [...],
      "severity": {
        "critical": 1,
        "high": 2,
        "medium": 2,
        "low": 0
      },
      "time_span_days": 4,
      "created_at": "2024-01-15"
    }
  ],
  "count": 12,
  "summary": {
    "total_clusters": 12,
    "total_issues_clustered": 45,
    "avg_issues_per_cluster": 3.75,
    "high_priority_clusters": 3
  }
}
```

### Frontend Component

**File:** `src/pages/admin/ClustersView.jsx`

**Features:**
1. **Summary Cards** - Overview statistics
2. **Filter Controls** - Category, zone, radius, time window
3. **Interactive Map** - Circle overlays showing cluster areas
4. **Cluster Details** - Selected cluster information
5. **Data Table** - Sortable list of all clusters

**Key Interactions:**
- Click cluster marker → Zoom map and show details
- Adjust radius slider → Recalculate clusters
- Change time window → Filter by date range
- Select category → Show only specific issue type

---

## ⚠️ MODULE 8: ZONE RISK SCORING

### What is Risk Scoring?

Risk scoring quantifies the urgency of maintenance needs for each city zone using:
1. **Issue Count** - Total number of reported problems
2. **Severity Distribution** - Proportion of critical/high priority issues
3. **Open Rate** - Percentage of unresolved issues
4. **Resolution Time** - Average days to fix issues

### Risk Calculation Formula

```javascript
// Weighted Formula (No AI/ML)
Risk Score = (IssueCount * 0.3) + 
             (SeverityScore * 0.4) + 
             (OpenRate * 0.2) + 
             (ResolutionTime * 0.1)

// Component Calculations:
IssueCount = (total_issues / max_issues_any_zone) * 100
SeverityScore = (critical*100 + high*75 + medium*50 + low*25) / total
OpenRate = (open_issues / total_issues) * 100
ResolutionTime = (avg_resolution_days / max_resolution_days) * 100

// Risk Levels:
High Risk: Score >= 70
Medium Risk: Score >= 40
Low Risk: Score < 40
```

### Why This Formula? (VIVA Q&A)

**Q: Why weighted formula instead of machine learning?**

**A:** Weighted formula advantages:
1. **Transparency** - Formula visible to all stakeholders
2. **Adjustability** - Weights can be tuned based on city priorities
3. **No Historical Bias** - Not influenced by past patterns
4. **Interpretability** - Each component contributes measurably
5. **Regulatory Compliance** - Meets government audit requirements

**Q: Why these specific weights?**

**A:** Weight distribution rationale:
- **Severity (40%)** - Most important: critical issues need immediate action
- **Issue Count (30%)** - Volume indicates systemic problems
- **Open Rate (20%)** - Unresolved issues show resource gaps
- **Resolution Time (10%)** - Speed matters, but quality more important

### API Endpoint

**GET** `/api/issues/zone-risk`

**Query Parameters:**
```javascript
{
  days: 30  // Optional: time window for analysis (7-90 days)
}
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "zone": "Zone A",
      "total_issues": 45,
      "open_issues": 12,
      "open_rate": 26.67,
      "critical_issues": 5,
      "high_issues": 10,
      "medium_issues": 20,
      "low_issues": 10,
      "avg_resolution_time": 4.5,
      "risk_score": 72.5,
      "risk_level": "high"
    }
  ],
  "summary": {
    "high_risk_zones": 2,
    "medium_risk_zones": 2,
    "low_risk_zones": 1,
    "avg_resolution_time": 5.2
  }
}
```

### Frontend Component

**File:** `src/pages/admin/ZoneRiskView.jsx`

**Features:**
1. **Summary Cards** - High/medium/low risk zone counts
2. **Risk Formula Display** - Explanation banner
3. **Zone Cards** - Individual risk assessment with:
   - Risk score gauge
   - Progress bar visualization
   - Metric breakdown
   - Severity distribution
4. **Sorting** - By risk score, issue count, or open rate
5. **Time Window Filter** - 7/14/30/90 day analysis

---

## 🧪 TESTING PROCEDURES

### Module 7: Clustering Tests

#### Test 1: Basic Clustering
```bash
# 1. Create test issues in same category and location
# Via UI: Report 3-5 potholes in Zone A within 200m radius

# 2. Access Clustering Page
http://localhost:5173/admin/clusters

# 3. Verify clustering occurs
# Expected: Issues grouped into single cluster
# Map shows: Circle overlay at cluster center
```

#### Test 2: Radius Adjustment
```bash
# 1. Set radius to 100m
# Expected: More smaller clusters

# 2. Set radius to 1000m  
# Expected: Fewer larger clusters

# Verify: Cluster count changes dynamically
```

#### Test 3: Category Filtering
```bash
# 1. Select "Pothole" category
# Expected: Only pothole clusters shown

# 2. Select "All Categories"
# Expected: All issue type clusters appear
```

#### Test 4: Time Window
```bash
# 1. Create issues 10 days apart
# 2. Set time window to 7 days
# Expected: Issues NOT clustered (too far apart)

# 3. Set time window to 14 days
# Expected: Issues ARE clustered (within window)
```

### Module 8: Risk Scoring Tests

#### Test 1: Risk Calculation
```bash
# 1. Create issues in Zone A:
- 2 critical streetlight failures
- 3 high priority potholes
- 5 medium garbage issues

# 2. Access Risk Assessment
http://localhost:5173/admin/zone-risk

# 3. Verify risk score calculation
# Expected: Zone A shows HIGH risk (score > 70)
```

#### Test 2: Zone Comparison
```bash
# 1. Create varying issue volumes:
- Zone A: 20 issues (10 open)
- Zone B: 5 issues (1 open)

# 2. Check risk scores
# Expected: Zone A higher risk than Zone B
# Visual: Zone A card shows red, Zone B shows green
```

#### Test 3: Time Window Impact
```bash
# 1. Set time window to 7 days
# Expected: Only recent issues counted

# 2. Set time window to 90 days
# Expected: All historical issues included
# Verify: Risk scores change
```

#### Test 4: Resolution Impact
```bash
# 1. Resolve several issues in Zone C
# 2. Refresh risk assessment
# Expected: Zone C risk score decreases
# Open rate: Should drop significantly
```

---

## 🎓 VIVA Q&A

### Conceptual Questions

**Q1: What is the difference between clustering and risk scoring?**

**A:** 
- **Clustering** identifies spatial-temporal patterns by grouping similar issues
- **Risk Scoring** quantifies zone health to prioritize resource allocation
- Clustering answers "where are recurring problems?"
- Risk scoring answers "which zones need urgent attention?"

**Q2: Why use Haversine formula instead of simple Euclidean distance?**

**A:** 
- Earth is spherical, not flat
- Euclidean distance (√[(x2-x1)² + (y2-y1)²]) ignores curvature
- Haversine accounts for great-circle distance on sphere
- Critical for accuracy over distances > 100m
- Error increases significantly at higher latitudes without Haversine

**Q3: What are limitations of rule-based clustering?**

**A:**
- **Fixed Parameters** - Requires manual tuning of radius/time window
- **Category Dependency** - Cannot identify cross-category patterns (e.g., pothole + water leakage)
- **No Learning** - Doesn't improve from historical data
- **Rigid Boundaries** - Issues 301m apart won't cluster even if clearly related
- **Static Weights** - Risk formula weights don't adapt to changing conditions

**Q4: How would you extend these modules with AI/ML?**

**A:**
- **Clustering:** Use DBSCAN or HDBSCAN for density-based adaptive clustering
- **Risk Scoring:** Train Random Forest to predict issue escalation probability
- **Pattern Detection:** LSTM networks for temporal trend forecasting
- **Cross-Category Analysis:** Association rule mining to find co-occurring issues
- **Dynamic Weighting:** Reinforcement learning to optimize risk formula weights

### Technical Questions

**Q5: Explain the clustering algorithm complexity.**

**A:**
```
Time Complexity: O(n²)
- For each issue (n): check distance to all others (n)
- Optimization: Early termination when cluster formed
- Typical case: O(n * k) where k = avg cluster size

Space Complexity: O(n)
- Store clustered flags array
- Store cluster membership maps
- Linear space requirement
```

**Q6: How do you handle overlapping clusters?**

**A:**
- First-come, first-served approach
- Once issue assigned to cluster, excluded from future clusters
- Alternative approaches:
  1. **Hierarchical** - Allow nested clusters
  2. **Fuzzy** - Issues belong to multiple clusters with membership degrees
  3. **Centroid Merging** - Combine clusters if centers within threshold

**Q7: What database indexes optimize these queries?**

**A:**
```javascript
// Module 7 (Clustering)
db.issues.createIndex({ category: 1, createdAt: -1 });
db.issues.createIndex({ location: "2dsphere" });
db.issues.createIndex({ zone: 1, status: 1 });

// Module 8 (Risk Scoring)
db.issues.createIndex({ zone: 1, severity: 1 });
db.issues.createIndex({ status: 1, updatedAt: -1 });
db.issues.createIndex({ zone: 1, createdAt: -1 });
```

**Q8: How do you validate risk score accuracy?**

**A:**
1. **Historical Validation** - Compare scores to actual incident escalations
2. **Expert Review** - Domain experts assess score reasonableness
3. **Sensitivity Analysis** - Test weight adjustments impact
4. **Cross-Zone Comparison** - Verify relative rankings match reality
5. **Temporal Consistency** - Ensure scores track with issue trends

---

## 🚀 DEPLOYMENT CHECKLIST

### Backend Deployment
- [ ] Ensure MongoDB indexes created (see Q7)
- [ ] Test clustering endpoint with realistic data volumes
- [ ] Validate risk scoring calculations manually
- [ ] Set appropriate API rate limits
- [ ] Configure clustering parameter bounds (radius: 100-1000m)
- [ ] Add logging for algorithm performance monitoring

### Frontend Deployment
- [ ] Test map rendering with 50+ clusters
- [ ] Verify mobile responsiveness
- [ ] Add loading states for async operations
- [ ] Implement error boundaries
- [ ] Optimize marker rendering (use clustering library if needed)
- [ ] Add CSV export for risk reports

### Performance Optimization
- [ ] Cache cluster results for 5 minutes
- [ ] Paginate cluster list (20 per page)
- [ ] Lazy load map markers
- [ ] Debounce filter changes (300ms)
- [ ] Use Web Workers for heavy calculations

---

## 📊 SUCCESS METRICS

### Module 7 Metrics
- **Clustering Accuracy** - % of clustered issues confirmed as related
- **Response Time** - API response < 2 seconds for 1000 issues
- **User Engagement** - % of admins using clustering view weekly
- **Maintenance Efficiency** - Reduction in duplicate issue investigations

### Module 8 Metrics
- **Prediction Accuracy** - % of high-risk zones that escalate
- **Resource Allocation** - % of maintenance budget to high-risk zones
- **Issue Resolution** - Average resolution time in high vs low risk zones
- **Citizen Satisfaction** - Complaint reduction in proactively maintained zones

---

## 🛠️ TROUBLESHOOTING

### Issue: No clusters forming

**Diagnosis:**
```bash
# Check if issues exist in selected time window
# Check if radius too small
# Verify category matches issue data
```

**Solution:**
- Increase radius threshold
- Expand time window
- Select "All Categories"

### Issue: Risk scores all low

**Diagnosis:**
```bash
# Check if most issues are resolved
# Verify severity distribution
# Confirm time window includes recent issues
```

**Solution:**
- Adjust time window to include more data
- Verify issue creation is working
- Check severity assignment logic

### Issue: Map not showing clusters

**Diagnosis:**
```bash
# Browser console errors?
# Leaflet library loaded?
# Valid lat/lng coordinates?
```

**Solution:**
```bash
# Verify Leaflet imports
import 'leaflet/dist/leaflet.css';

# Check marker icon paths
L.Icon.Default.imagePath = '/marker-icon.png';
```

---

## 📝 API TESTING (POSTMAN/CURL)

### Test Clustering Endpoint

```bash
# Get all clusters
curl -X GET "http://localhost:5000/api/issues/clusters" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Filter by category and zone
curl -X GET "http://localhost:5000/api/issues/clusters?category=pothole&zone=Zone%20A&radius=300&days=7" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Test Risk Scoring Endpoint

```bash
# Get zone risk for last 30 days
curl -X GET "http://localhost:5000/api/issues/zone-risk?days=30" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get zone risk for last 90 days
curl -X GET "http://localhost:5000/api/issues/zone-risk?days=90" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 📚 RELATED DOCUMENTATION

- [MODULE_IMPLEMENTATION_GUIDE.md](./MODULE_IMPLEMENTATION_GUIDE.md) - Modules 1-2 guide
- [TESTING_GUIDE.md](./TESTING_GUIDE.md) - Comprehensive testing procedures
- [AUTHENTICATION_FIX_GUIDE.md](./AUTHENTICATION_FIX_GUIDE.md) - Auth troubleshooting

---

## 🎉 COMPLETION CHECKLIST

- [x] Module 7 backend clustering logic implemented
- [x] Module 8 backend risk scoring implemented
- [x] API endpoints created and tested
- [x] Frontend clustering visualization complete
- [x] Frontend risk assessment complete
- [x] Routes updated to new components
- [x] Comprehensive documentation created
- [ ] End-to-end testing performed
- [ ] Performance benchmarks validated
- [ ] User acceptance testing completed

---

**Last Updated:** December 2024  
**Version:** 1.0.0  
**Authors:** CivicPulse Development Team
