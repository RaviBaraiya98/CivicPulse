import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useState } from 'react';
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { Link, useNavigate } from 'react-router-dom';
import { getClusters } from '../../services/api';
import styles from './ClustersView.module.css';

/**
 * MODULE 7: RULE-BASED ISSUE CLUSTERING WITH DECISION SUPPORT
 * 
 * PURPOSE:
 * Groups similar complaints to identify recurring problems at same locations,
 * systemic infrastructure failures, and areas needing permanent fixes.
 * 
 * DECISION SUPPORT FEATURES:
 * 1. Dynamic cluster summary generation
 * 2. Rule-based action recommendations (permanent vs temporary fix)
 * 3. Cost estimation placeholders
 * 4. Decision rationale text
 * 
 * CLUSTERING RULES (NO AI/ML):
 * 1. Same category
 * 2. Within fixed geographic radius (300 meters)
 * 3. Reported within time window (7-14 days)
 */

// Fix Leaflet marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Issue categories with cost estimates
const ISSUE_CATEGORIES = [
  { id: 'pothole', name: 'Pothole', tempCost: '₹15,000', permCost: '₹1,50,000', dept: 'Roads & Infrastructure' },
  { id: 'garbage-overflow', name: 'Garbage Overflow', tempCost: '₹5,000', permCost: '₹50,000', dept: 'Sanitation' },
  { id: 'streetlight-failure', name: 'Streetlight Failure', tempCost: '₹8,000', permCost: '₹75,000', dept: 'Electricity' },
  { id: 'water-leakage', name: 'Water Leakage', tempCost: '₹20,000', permCost: '₹2,00,000', dept: 'Water Supply' },
  { id: 'drainage-issue', name: 'Drainage Issue', tempCost: '₹25,000', permCost: '₹2,50,000', dept: 'Drainage' },
  { id: 'road-damage', name: 'Road Damage', tempCost: '₹30,000', permCost: '₹3,00,000', dept: 'Roads & Infrastructure' },
];

// Zone options
const ZONES = ['Zone A', 'Zone B', 'Zone C', 'Zone D', 'Zone E'];

// ============ DECISION SUPPORT LOGIC (RULE-BASED) ============

/**
 * Generate dynamic cluster summary statement
 */
const generateClusterSummary = (cluster, radius) => {
  const categoryInfo = ISSUE_CATEGORIES.find(c => c.id === cluster.category) || { name: cluster.category };
  return `${cluster.issue_count} ${categoryInfo.name.toLowerCase()} complaints reported in the last ${cluster.time_span_days} days within a ${radius}m radius.`;
};

/**
 * Determine recommended action using rule-based logic
 * Returns: { recommendation: 'permanent' | 'temporary', confidence: 'high' | 'medium' }
 */
const getRecommendedAction = (cluster) => {
  const issueCount = cluster.issue_count;
  const severity = cluster.cluster_severity;
  const category = cluster.category;
  
  // Rule 1: High issue count (≥5) → Permanent fix
  if (issueCount >= 5) {
    return { recommendation: 'permanent', confidence: 'high' };
  }
  
  // Rule 2: Critical/High severity with 3+ issues → Permanent fix
  if ((severity === 'critical' || severity === 'high') && issueCount >= 3) {
    return { recommendation: 'permanent', confidence: 'high' };
  }
  
  // Rule 3: Infrastructure categories (pothole, road-damage, drainage) with 4+ issues → Permanent fix
  if (['pothole', 'road-damage', 'drainage-issue', 'water-leakage'].includes(category) && issueCount >= 4) {
    return { recommendation: 'permanent', confidence: 'medium' };
  }
  
  // Rule 4: Short time span with multiple issues indicates rapid recurrence → Permanent fix
  if (cluster.time_span_days <= 7 && issueCount >= 3) {
    return { recommendation: 'permanent', confidence: 'medium' };
  }
  
  // Default: Temporary repair sufficient
  return { recommendation: 'temporary', confidence: 'medium' };
};

/**
 * Get decision rationale text based on cluster characteristics
 */
const getDecisionRationale = (cluster, recommendation) => {
  const rationales = {
    permanent_high: "Repeated complaints in a short time window indicate a structural failure rather than isolated damage. A permanent fix will prevent recurring service calls and reduce long-term maintenance costs.",
    permanent_medium: "The pattern of complaints suggests underlying infrastructure deterioration. A permanent solution is recommended to prevent escalation and improve citizen satisfaction.",
    temporary: "The issue count and distribution suggest isolated incidents that can be addressed with targeted repairs. Monitor the area for recurrence before considering permanent intervention."
  };
  
  const key = recommendation.recommendation === 'permanent' 
    ? `permanent_${recommendation.confidence}` 
    : 'temporary';
  
  return rationales[key];
};

/**
 * Get cost estimates for category
 */
const getCostEstimates = (category) => {
  const categoryInfo = ISSUE_CATEGORIES.find(c => c.id === category);
  return categoryInfo 
    ? { temp: categoryInfo.tempCost, perm: categoryInfo.permCost }
    : { temp: '₹10,000 - ₹30,000', perm: '₹1,00,000 - ₹3,00,000' };
};

/**
 * Get responsible department for category
 */
const getDepartment = (category) => {
  const categoryInfo = ISSUE_CATEGORIES.find(c => c.id === category);
  return categoryInfo?.dept || 'General Maintenance';
};

// Map controller to zoom to cluster
const MapController = ({ center, zoom }) => {
  const map = useMap();
  
  useEffect(() => {
    if (center) {
      map.setView(center, zoom);
    }
  }, [center, zoom, map]);
  
  return null;
};

const ClustersView = () => {
  const navigate = useNavigate();
  
  // Filter state
  const [filters, setFilters] = useState({
    category: 'all',
    zone: 'all',
    radius: 300,
    days: 'all'
  });

  // Data state
  const [clusters, setClusters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCluster, setSelectedCluster] = useState(null);
  
  // Action feedback state
  const [actionFeedback, setActionFeedback] = useState(null);

  // Map state
  const [mapCenter, setMapCenter] = useState([22.5645, 72.9289]);
  const [mapZoom, setMapZoom] = useState(13);

  // Fetch clusters
  const fetchClusters = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getClusters(filters);

      console.log('Clusters response:', response);

      if (response.success) {
        setClusters(response.data);
      } else {
        throw new Error(response.message || 'Failed to fetch clusters');
      }
    } catch (err) {
      console.error('Error fetching clusters:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch on mount and filter change
  useEffect(() => {
    fetchClusters();
  }, [filters]);

  // Handle filter changes
  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({
      category: 'all',
      zone: 'all',
      radius: 300,
      days: 'all'
    });
  };

  // Handle cluster selection
  const handleClusterClick = (cluster) => {
    setSelectedCluster(cluster);
    setMapCenter([cluster.center_latitude, cluster.center_longitude]);
    setMapZoom(15);
  };

  // Get severity color
  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return '#c62828';
      case 'high': return '#ef5350';
      case 'medium': return '#ffa726';
      case 'low': return '#66bb6a';
      default: return '#9e9e9e';
    }
  };

  return (
    <div className={styles.clustersPage}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div className={styles.breadcrumb}>
          <Link to="/admin">Admin Portal</Link>
          <span className={styles.separator}>/</span>
          <span>Issue Clustering</span>
        </div>
        <h1 className={styles.pageTitle}>🔍 Rule-Based Issue Clustering</h1>
        <p className={styles.pageDescription}>
          Identify recurring problems and systemic failures through geographic and temporal 
          clustering using deterministic rules (no machine learning).
        </p>
      </div>

      {/* Summary Stats */}
      <div className={styles.summaryCards}>
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: '#2196f3' }}>📍</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{clusters.length}</div>
            <div className={styles.statLabel}>Active Clusters</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: '#4caf50' }}>📊</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>
              {clusters.reduce((sum, c) => sum + c.issue_count, 0)}
            </div>
            <div className={styles.statLabel}>Clustered Issues</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: '#ff9800' }}>🎯</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>
              {clusters.length > 0 
                ? Math.round(clusters.reduce((sum, c) => sum + c.issue_count, 0) / clusters.length)
                : 0}
            </div>
            <div className={styles.statLabel}>Avg Issues per Cluster</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: '#f44336' }}>⚡</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>
              {clusters.filter(c => c.cluster_severity === 'critical' || c.cluster_severity === 'high').length}
            </div>
            <div className={styles.statLabel}>High Priority Clusters</div>
          </div>
        </div>
      </div>

      {/* Info Banner */}
      <div className={styles.infoBanner}>
        <div className={styles.infoIcon}>💡</div>
        <div className={styles.infoContent}>
          <h3>How Clustering Works (No AI/ML)</h3>
          <ul>
            <li><strong>Rule 1:</strong> Same category (pothole, garbage, etc.)</li>
            <li><strong>Rule 2:</strong> Within {filters.radius}m radius (Haversine distance)</li>
            <li><strong>Rule 3:</strong> Reported within last {filters.days} days</li>
            <li><strong>Result:</strong> Groups of related issues = Clusters requiring attention</li>
          </ul>
        </div>
      </div>

      {/* Main Content */}
      <div className={styles.mainContent}>
        {/* Control Panel */}
        <div className={styles.controlPanel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>🎛️ Clustering Parameters</h2>
            <button className={styles.resetButton} onClick={resetFilters}>
              Reset
            </button>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>
              Category
              <span className={styles.filterHint}>Filter by issue type</span>
            </label>
            <select
              className={styles.filterSelect}
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
            >
              <option value="all">All Categories</option>
              {ISSUE_CATEGORIES.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>
              Zone
              <span className={styles.filterHint}>Filter by geographic zone</span>
            </label>
            <select
              className={styles.filterSelect}
              value={filters.zone}
              onChange={(e) => handleFilterChange('zone', e.target.value)}
            >
              <option value="all">All Zones</option>
              {ZONES.map(zone => (
                <option key={zone} value={zone}>{zone}</option>
              ))}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>
              Radius (meters)
              <span className={styles.filterHint}>Geographic clustering distance</span>
            </label>
            <input
              type="number"
              className={styles.filterInput}
              value={filters.radius}
              onChange={(e) => handleFilterChange('radius', e.target.value)}
              min="100"
              max="1000"
              step="50"
            />
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>
              Time Window (days)
              <span className={styles.filterHint}>Temporal clustering period</span>
            </label>
            <select
              className={styles.filterSelect}
              value={filters.days}
              onChange={(e) => handleFilterChange('days', e.target.value)}
            >
              <option value="all">All Time</option>
              <option value="7">Last 7 Days</option>
              <option value="14">Last 14 Days</option>
              <option value="30">Last 30 Days</option>
              <option value="90">Last 90 Days</option>
            </select>
          </div>

          {/* Selected Cluster Details */}
          {selectedCluster && (
            <div className={styles.clusterDetails}>
              <h3 className={styles.detailsTitle}>Cluster Details</h3>
              <div className={styles.detailsContent}>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>ID:</span>
                  <span className={styles.detailValue}>{selectedCluster.cluster_id}</span>
                </div>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>Category:</span>
                  <span className={styles.detailValue}>{selectedCluster.category}</span>
                </div>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>Zone:</span>
                  <span className={styles.detailValue}>{selectedCluster.zone}</span>
                </div>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>Issues:</span>
                  <span className={styles.detailValue}>{selectedCluster.issue_count}</span>
                </div>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>Time Span:</span>
                  <span className={styles.detailValue}>{selectedCluster.time_span_days} days</span>
                </div>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>Severity:</span>
                  <span 
                    className={styles.severityBadge}
                    style={{ background: getSeverityColor(selectedCluster.cluster_severity) }}
                  >
                    {selectedCluster.cluster_severity}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* ========== DECISION SUPPORT PANEL ========== */}
        {/* Shows when a cluster is selected - provides actionable guidance */}
        {selectedCluster && (() => {
          const recommendation = getRecommendedAction(selectedCluster);
          const rationale = getDecisionRationale(selectedCluster, recommendation);
          const costs = getCostEstimates(selectedCluster.category);
          const department = getDepartment(selectedCluster.category);
          
          return (
            <div style={{
              background: 'linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%)',
              border: '2px solid #e0e5ff',
              borderRadius: '16px',
              padding: '24px',
              marginBottom: '24px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.08)'
            }}>
              {/* Cluster Summary Statement */}
              <div style={{
                background: '#e3f2fd',
                border: '1px solid #90caf9',
                borderRadius: '10px',
                padding: '16px 20px',
                marginBottom: '20px',
                fontSize: '16px',
                fontWeight: '500',
                color: '#1565c0'
              }}>
                📊 {generateClusterSummary(selectedCluster, filters.radius)}
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                {/* LEFT: Recommended Action */}
                <div>
                  <h4 style={{ margin: '0 0 16px 0', color: '#333', fontSize: '15px' }}>
                    🎯 Recommended Action
                  </h4>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {/* Temporary Fix Option */}
                    <div style={{
                      padding: '14px 18px',
                      borderRadius: '10px',
                      border: recommendation.recommendation === 'temporary' 
                        ? '2px solid #4caf50' 
                        : '1px solid #e0e0e0',
                      background: recommendation.recommendation === 'temporary' 
                        ? '#e8f5e9' 
                        : '#fafafa',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      opacity: recommendation.recommendation === 'temporary' ? 1 : 0.6
                    }}>
                      <span style={{ fontSize: '24px' }}>
                        {recommendation.recommendation === 'temporary' ? '✅' : '⬜'}
                      </span>
                      <div>
                        <div style={{ fontWeight: '600', color: '#333' }}>Temporary Repair</div>
                        <div style={{ fontSize: '12px', color: '#666' }}>Patch fix, quick resolution</div>
                      </div>
                    </div>
                    
                    {/* Permanent Fix Option */}
                    <div style={{
                      padding: '14px 18px',
                      borderRadius: '10px',
                      border: recommendation.recommendation === 'permanent' 
                        ? '2px solid #1976d2' 
                        : '1px solid #e0e0e0',
                      background: recommendation.recommendation === 'permanent' 
                        ? '#e3f2fd' 
                        : '#fafafa',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      opacity: recommendation.recommendation === 'permanent' ? 1 : 0.6
                    }}>
                      <span style={{ fontSize: '24px' }}>
                        {recommendation.recommendation === 'permanent' ? '✅' : '⬜'}
                      </span>
                      <div>
                        <div style={{ fontWeight: '600', color: '#333' }}>Permanent Resurfacing/Repair</div>
                        <div style={{ fontSize: '12px', color: '#666' }}>Infrastructure overhaul, long-term solution</div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Confidence Indicator */}
                  <div style={{ 
                    marginTop: '12px', 
                    fontSize: '12px', 
                    color: '#666',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}>
                    <span>Confidence:</span>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '4px',
                      background: recommendation.confidence === 'high' ? '#4caf50' : '#ff9800',
                      color: 'white',
                      fontWeight: '600',
                      textTransform: 'uppercase'
                    }}>
                      {recommendation.confidence}
                    </span>
                  </div>
                </div>
                
                {/* RIGHT: Cost Estimates */}
                <div>
                  <h4 style={{ margin: '0 0 16px 0', color: '#333', fontSize: '15px' }}>
                    💰 Estimated Cost (Approximate)
                  </h4>
                  
                  <div style={{
                    background: '#fff8e1',
                    border: '1px solid #ffe082',
                    borderRadius: '10px',
                    padding: '16px'
                  }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      marginBottom: '12px',
                      paddingBottom: '12px',
                      borderBottom: '1px dashed #ffe082'
                    }}>
                      <span style={{ color: '#666' }}>Temporary repair:</span>
                      <span style={{ fontWeight: '600', color: '#333' }}>{costs.temp}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#666' }}>Permanent repair:</span>
                      <span style={{ fontWeight: '600', color: '#333' }}>{costs.perm}</span>
                    </div>
                    <div style={{ 
                      marginTop: '12px', 
                      fontSize: '11px', 
                      color: '#888',
                      fontStyle: 'italic'
                    }}>
                      * Estimates are configurable. Actual costs may vary.
                    </div>
                  </div>
                  
                  {/* Responsible Department */}
                  <div style={{ marginTop: '16px' }}>
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '6px' }}>
                      Responsible Department:
                    </div>
                    <div style={{
                      padding: '10px 14px',
                      background: '#f5f5f5',
                      borderRadius: '8px',
                      fontWeight: '600',
                      color: '#333'
                    }}>
                      🏛️ {department}
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Decision Rationale */}
              <div style={{
                marginTop: '20px',
                padding: '16px',
                background: '#fafafa',
                borderRadius: '10px',
                borderLeft: '4px solid #1976d2'
              }}>
                <div style={{ 
                  fontSize: '12px', 
                  fontWeight: '600', 
                  color: '#666', 
                  marginBottom: '8px',
                  textTransform: 'uppercase'
                }}>
                  📝 Decision Rationale
                </div>
                <div style={{ fontSize: '14px', color: '#333', lineHeight: '1.6' }}>
                  {rationale}
                </div>
              </div>
              
              {/* Action Buttons */}
              <div style={{ 
                marginTop: '20px', 
                display: 'flex', 
                gap: '12px',
                flexWrap: 'wrap'
              }}>
                <button
                  onClick={() => {
                    // Build URL params from cluster's category and zone
                    const params = new URLSearchParams();
                    if (selectedCluster.category) params.set('category', selectedCluster.category);
                    if (selectedCluster.zone) params.set('zone', selectedCluster.zone);
                    
                    setActionFeedback({ type: 'info', message: `Opening ${selectedCluster.issue_count} issues in this cluster...` });
                    setTimeout(() => {
                      navigate(`/admin/issues${params.toString() ? '?' + params.toString() : ''}`);
                    }, 300);
                  }}
                  style={{
                    padding: '12px 20px',
                    background: '#2196f3',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  👁️ View All Issues in Cluster
                </button>
                
                <button
                  onClick={() => {
                    setActionFeedback({ 
                      type: 'success', 
                      message: `Cluster ${selectedCluster.cluster_id} marked for permanent repair planning.` 
                    });
                    setTimeout(() => setActionFeedback(null), 3000);
                  }}
                  style={{
                    padding: '12px 20px',
                    background: '#4caf50',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  🔧 Mark for Permanent Repair Planning
                </button>
                
                <button
                  onClick={() => {
                    setActionFeedback({ 
                      type: 'success', 
                      message: 'Cluster summary PDF export initiated.' 
                    });
                    setTimeout(() => setActionFeedback(null), 3000);
                  }}
                  style={{
                    padding: '12px 20px',
                    background: '#ff9800',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  📄 Export Cluster Summary (PDF)
                </button>
              </div>
            </div>
          );
        })()}
        
        {/* Action Feedback Toast */}
        {actionFeedback && (
          <div style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '16px 24px',
            borderRadius: '8px',
            background: actionFeedback.type === 'success' ? '#4caf50' : '#2196f3',
            color: 'white',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            zIndex: 10000
          }}>
            {actionFeedback.type === 'success' ? '✅' : 'ℹ️'} {actionFeedback.message}
          </div>
        )}

        {/* Map and Table */}
        <div className={styles.visualizationArea}>
          {/* Map */}
          <div className={styles.mapContainer}>
            {loading && (
              <div className={styles.loadingOverlay}>
                <div className={styles.spinner}></div>
                <p>Calculating clusters...</p>
              </div>
            )}

            {error && (
              <div className={styles.errorOverlay}>
                <p className={styles.errorMessage}>❌ {error}</p>
                <button className={styles.retryButton} onClick={fetchClusters}>
                  Retry
                </button>
              </div>
            )}

            {!loading && !error && clusters.length === 0 && (
              <div className={styles.noDataOverlay}>
                <p className={styles.noDataMessage}>
                  📊 No clusters found for the selected parameters.
                </p>
                <button className={styles.resetButton} onClick={resetFilters}>
                  Reset Filters
                </button>
              </div>
            )}

            <MapContainer
              center={mapCenter}
              zoom={mapZoom}
              className={styles.map}
              scrollWheelZoom={true}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapController center={mapCenter} zoom={mapZoom} />
              
              {/* Cluster markers and circles */}
              {clusters.map((cluster) => (
                <div key={cluster.cluster_id}>
                  {/* Circle showing cluster radius */}
                  <Circle
                    center={[cluster.center_latitude, cluster.center_longitude]}
                    radius={parseFloat(filters.radius)}
                    pathOptions={{
                      color: getSeverityColor(cluster.cluster_severity),
                      fillColor: getSeverityColor(cluster.cluster_severity),
                      fillOpacity: 0.2,
                      weight: 2
                    }}
                  />
                  
                  {/* Center marker */}
                  <Marker
                    position={[cluster.center_latitude, cluster.center_longitude]}
                    eventHandlers={{
                      click: () => handleClusterClick(cluster)
                    }}
                  >
                    <Popup>
                      <div className={styles.popup}>
                        <h4>{cluster.cluster_id}</h4>
                        <p><strong>Category:</strong> {cluster.category}</p>
                        <p><strong>Zone:</strong> {cluster.zone}</p>
                        <p><strong>Issues:</strong> {cluster.issue_count}</p>
                        <p><strong>Severity:</strong> {cluster.cluster_severity}</p>
                      </div>
                    </Popup>
                  </Marker>
                </div>
              ))}
            </MapContainer>
          </div>

          {/* Cluster Table */}
          <div className={styles.tableContainer}>
            <h3 className={styles.tableTitle}>Cluster Summary</h3>
            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Cluster ID</th>
                    <th>Category</th>
                    <th>Zone</th>
                    <th>Issues</th>
                    <th>Time Span</th>
                    <th>Severity</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {clusters.map((cluster) => (
                    <tr 
                      key={cluster.cluster_id}
                      className={selectedCluster?.cluster_id === cluster.cluster_id ? styles.selectedRow : ''}
                    >
                      <td className={styles.clusterIdCell}>{cluster.cluster_id}</td>
                      <td>{cluster.category}</td>
                      <td>{cluster.zone}</td>
                      <td className={styles.countCell}>{cluster.issue_count}</td>
                      <td>{cluster.time_span_days} days</td>
                      <td>
                        <span 
                          className={styles.severityBadge}
                          style={{ background: getSeverityColor(cluster.cluster_severity) }}
                        >
                          {cluster.cluster_severity}
                        </span>
                      </td>
                      <td>
                        <button
                          className={styles.viewButton}
                          onClick={() => handleClusterClick(cluster)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Explanation Section */}
      <div className={styles.explanationSection}>
        <h2 className={styles.explanationTitle}>🎯 Understanding Rule-Based Clustering</h2>
        <div className={styles.explanationGrid}>
          <div className={styles.explanationCard}>
            <h3>What is Clustering?</h3>
            <p>
              Grouping similar complaints that are close together in space and time.
              Reveals recurring problems requiring coordinated solutions.
            </p>
          </div>
          <div className={styles.explanationCard}>
            <h3>How Does it Work?</h3>
            <p>
              Uses Haversine formula to calculate distance between issues.
              Issues within radius threshold and same category form a cluster.
              Pure mathematics - no AI or machine learning involved.
            </p>
          </div>
          <div className={styles.explanationCard}>
            <h3>Why is this Important?</h3>
            <p>
              Identifies systemic infrastructure failures and areas needing permanent fixes
              rather than repeated temporary repairs. Enables proactive maintenance planning.
            </p>
          </div>
          <div className={styles.explanationCard}>
            <h3>Decision Support</h3>
            <p>
              Municipal officers use clusters to allocate resources efficiently,
              prioritize high-impact repairs, and plan preventive maintenance strategies.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClustersView;
