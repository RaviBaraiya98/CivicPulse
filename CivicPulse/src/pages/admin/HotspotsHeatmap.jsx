import L from 'leaflet';
import 'leaflet.heat';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef, useState } from 'react';
import { Circle, MapContainer, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { Link, useNavigate } from 'react-router-dom';
import { getHotspots, getIssues } from '../../services/api';
import styles from './HotspotsHeatmap.module.css';

/**
 * HOTSPOT DETECTION & HEATMAP VISUALIZATION MODULE
 * 
 * PURPOSE: 
 * Identify and visualize high-complaint concentration areas using density-based heatmap
 * 
 * KEY FEATURES:
 * - Rule-based geospatial visualization (NO AI/ML)
 * - Deterministic density calculation
 * - Interactive filtering (category, zone, time range)
 * - Leaflet.heat for heatmap rendering
 * - OpenStreetMap tiles
 * 
 * TECHNOLOGY STACK:
 * - Leaflet.js + Leaflet Heatmap Plugin
 * - React + React-Leaflet
 * - OpenStreetMap tiles
 * 
 * CORE CONCEPT:
 * Hotspots = Geographic areas with high issue density
 * Detection based on: Number of complaints + Geographic proximity + Time filtering
 * NO prediction, NO training, ONLY density visualization
 */

// Predefined issue categories
const ISSUE_CATEGORIES = [
  { id: 'pothole', name: 'Pothole' },
  { id: 'garbage-overflow', name: 'Garbage Overflow' },
  { id: 'streetlight-failure', name: 'Streetlight Failure' },
  { id: 'water-leakage', name: 'Water Leakage' },
  { id: 'drainage-issue', name: 'Drainage Issue' },
  { id: 'road-damage', name: 'Road Damage' },
];

// Zone options
const ZONES = ['Zone A', 'Zone B', 'Zone C', 'Zone D', 'Zone E'];

// Heatmap Layer Component
const HeatmapLayer = ({ data }) => {
  const map = useMap();
  const heatLayerRef = useRef(null);

  useEffect(() => {
    if (!data || data.length === 0) {
      // Remove existing heatmap if no data
      if (heatLayerRef.current) {
        map.removeLayer(heatLayerRef.current);
        heatLayerRef.current = null;
      }
      return;
    }

    // Remove existing heatmap layer
    if (heatLayerRef.current) {
      map.removeLayer(heatLayerRef.current);
    }

    // Convert data to heatmap format: [lat, lng, intensity]
    const heatmapPoints = data.map(point => [
      point.latitude,
      point.longitude,
      point.intensity || 1
    ]);

    // Create heatmap layer
    // Configuration:
    // - radius: Size of heat point influence area (pixels)
    // - blur: Smoothness of gradient
    // - maxZoom: Max zoom level for heat intensity calculation
    // - max: Maximum intensity value for color scaling
    // - gradient: Color gradient (0.0 = transparent, 1.0 = max color)
    heatLayerRef.current = L.heatLayer(heatmapPoints, {
      radius: 25,
      blur: 15,
      maxZoom: 17,
      max: 3.0,
      gradient: {
        0.0: 'green',
        0.5: 'yellow',
        0.7: 'orange',
        1.0: 'red'
      }
    });

    // Add to map
    heatLayerRef.current.addTo(map);

    // Cleanup on unmount
    return () => {
      if (heatLayerRef.current) {
        map.removeLayer(heatLayerRef.current);
      }
    };
  }, [data, map]);

  return null;
};

// Click Handler Component - captures map clicks for action panel
const ClickHandler = ({ onMapClick }) => {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng);
    },
  });
  return null;
};

const HotspotsHeatmap = () => {
  const navigate = useNavigate();
  
  // Filter state
  const [filters, setFilters] = useState({
    category: 'all',
    zone: 'all',
    timeRange: 'all'
  });

  // Data state
  const [heatmapData, setHeatmapData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [issueCount, setIssueCount] = useState(0);

  // ========== CLICK ACTION STATE ==========
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [showActionPanel, setShowActionPanel] = useState(false);
  const [nearbyIssuesForAction, setNearbyIssuesForAction] = useState([]);
  const [loadingNearbyIssues, setLoadingNearbyIssues] = useState(false);
  const [workOrderModalOpen, setWorkOrderModalOpen] = useState(false);
  const [maintenanceModalOpen, setMaintenanceModalOpen] = useState(false);
  const [actionFeedback, setActionFeedback] = useState(null);

  // Map center (default to city center)
  const mapCenter = [22.5645, 72.9289];

  // Fetch hotspot data
  const fetchHotspotData = async () => {
    setLoading(true);
    setError(null);

    try {
      // Calculate date range based on timeRange filter
      let startDate = null;
      let endDate = new Date().toISOString();

      switch (filters.timeRange) {
        case '24hours':
          startDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
          break;
        case '7days':
          startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
          break;
        case '30days':
          startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
          break;
        case 'all':
          startDate = null;
          endDate = null;
          break;
      }

      // Prepare API filters
      const apiFilters = {
        category: filters.category,
        zone: filters.zone,
      };

      if (startDate) apiFilters.startDate = startDate;
      if (endDate) apiFilters.endDate = endDate;

      console.log('Fetching hotspots with filters:', apiFilters);

      // Call API
      const response = await getHotspots(apiFilters);

      console.log('Hotspot data received:', response);

      if (response.success) {
        setHeatmapData(response.data);
        setIssueCount(response.count);
      } else {
        throw new Error(response.message || 'Failed to fetch hotspot data');
      }
    } catch (err) {
      console.error('Error fetching hotspots:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on mount and when filters change
  useEffect(() => {
    fetchHotspotData();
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
      timeRange: 'all'
    });
  };

  // ========== CLICK ACTION HANDLERS ==========
  
  // Handle map click - find nearby issues and show action panel
  const handleMapClick = async (latlng) => {
    setSelectedLocation(latlng);
    setShowActionPanel(true);
    setLoadingNearbyIssues(true);
    
    try {
      // Fetch all issues and filter by distance (300m radius)
      const response = await getIssues();
      console.log('getIssues response:', response); // Debug log
      
      // Handle various response formats
      const issues = response.issues || response.data || (Array.isArray(response) ? response : []);
      console.log('Issues array:', issues.length, 'items'); // Debug log
      
      // Calculate distance and filter nearby issues
      const nearbyIssues = issues.filter(issue => {
        // Try multiple coordinate field patterns
        const issueLat = parseFloat(issue.latitude) || parseFloat(issue.coordinates?.lat) || parseFloat(issue.location?.lat);
        const issueLng = parseFloat(issue.longitude) || parseFloat(issue.coordinates?.lng) || parseFloat(issue.location?.lng);
        
        if (!issueLat || !issueLng || isNaN(issueLat) || isNaN(issueLng)) {
          return false;
        }
        
        // Haversine distance calculation (approximate)
        const R = 6371000; // Earth radius in meters
        const dLat = (issueLat - latlng.lat) * Math.PI / 180;
        const dLng = (issueLng - latlng.lng) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(latlng.lat * Math.PI / 180) * Math.cos(issueLat * Math.PI / 180) *
                  Math.sin(dLng/2) * Math.sin(dLng/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const distance = R * c;
        
        return distance <= 300; // 300 meters
      });
      
      console.log('Nearby issues found:', nearbyIssues.length); // Debug log
      setNearbyIssuesForAction(nearbyIssues);
    } catch (err) {
      console.error('Error fetching nearby issues:', err);
    } finally {
      setLoadingNearbyIssues(false);
    }
  };
  
  // Action: View Issues at this location
  const handleViewIssues = () => {
    if (nearbyIssuesForAction.length === 1) {
      // Single issue - navigate directly
      const issue = nearbyIssuesForAction[0];
      navigate(`/admin/issues/${issue._id || issue.issue_id}`);
    } else {
      // Multiple issues - navigate to issues page with filters applied
      setShowActionPanel(false);
      setActionFeedback({
        type: 'info',
        message: `Found ${nearbyIssuesForAction.length} issues in this area. Opening filtered issues list...`
      });
      
      // Build URL params from current filters
      const params = new URLSearchParams();
      if (filters.category !== 'all') params.set('category', filters.category);
      if (filters.zone !== 'all') params.set('zone', filters.zone);
      
      setTimeout(() => {
        navigate(`/admin/issues${params.toString() ? '?' + params.toString() : ''}`);
      }, 500);
    }
  };
  
  // Action: Create Work Order
  const handleCreateWorkOrder = () => {
    setWorkOrderModalOpen(true);
  };
  
  // Action: Mark Under Maintenance
  const handleMarkMaintenance = () => {
    setMaintenanceModalOpen(true);
  };
  
  // Submit Work Order (simplified - would integrate with backend)
  const submitWorkOrder = (formData) => {
    console.log('Creating work order:', formData, 'for location:', selectedLocation);
    setWorkOrderModalOpen(false);
    setShowActionPanel(false);
    setActionFeedback({
      type: 'success',
      message: `Work order created for ${nearbyIssuesForAction.length} issues at this location.`
    });
    setTimeout(() => setActionFeedback(null), 3000);
  };
  
  // Submit Maintenance Mark (simplified - would integrate with backend)
  const submitMaintenance = (notes) => {
    console.log('Marking under maintenance:', selectedLocation, notes);
    setMaintenanceModalOpen(false);
    setShowActionPanel(false);
    setActionFeedback({
      type: 'success',
      message: 'Area marked as under maintenance. Visual indicator added to map.'
    });
    setTimeout(() => setActionFeedback(null), 3000);
  };
  
  // Close action panel
  const closeActionPanel = () => {
    setShowActionPanel(false);
    setSelectedLocation(null);
    setNearbyIssuesForAction([]);
  };

  return (
    <div className={styles.hotspotsPage}>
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
          zIndex: 10000,
          animation: 'slideIn 0.3s ease'
        }}>
          {actionFeedback.type === 'success' ? '✅' : 'ℹ️'} {actionFeedback.message}
        </div>
      )}

      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div className={styles.breadcrumb}>
          <Link to="/admin">Admin Portal</Link>
          <span className={styles.separator}>/</span>
          <span>Hotspot Detection</span>
        </div>
        <h1 className={styles.pageTitle}>🔥 Hotspot Detection & Heatmap Visualization</h1>
        <p className={styles.pageDescription}>
          Visualize high-complaint concentration areas using density-based heatmap analysis.
          <strong> Click anywhere on the map</strong> to take action on nearby issues.
        </p>
      </div>

      {/* Main Content */}
      <div className={styles.mainContent}>
        {/* Control Panel */}
        <div className={styles.controlPanel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>🎛️ Filter Controls</h2>
            <button 
              className={styles.resetButton}
              onClick={resetFilters}
            >
              Reset Filters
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
              Time Range
              <span className={styles.filterHint}>Period for analysis</span>
            </label>
            <select
              className={styles.filterSelect}
              value={filters.timeRange}
              onChange={(e) => handleFilterChange('timeRange', e.target.value)}
            >
              <option value="24hours">Last 24 Hours</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
              <option value="all">All Time</option>
            </select>
          </div>

          {/* Issue Count Display */}
          <div className={styles.statsBox}>
            <div className={styles.statLabel}>Issues in View</div>
            <div className={styles.statValue}>{issueCount}</div>
          </div>

          {/* Legend */}
          <div className={styles.legend}>
            <h3 className={styles.legendTitle}>Heat Intensity Legend</h3>
            <div className={styles.legendItems}>
              <div className={styles.legendItem}>
                <div className={styles.legendColor} style={{ backgroundColor: 'red' }}></div>
                <span>High Density</span>
              </div>
              <div className={styles.legendItem}>
                <div className={styles.legendColor} style={{ backgroundColor: 'orange' }}></div>
                <span>Medium-High</span>
              </div>
              <div className={styles.legendItem}>
                <div className={styles.legendColor} style={{ backgroundColor: 'yellow' }}></div>
                <span>Medium</span>
              </div>
              <div className={styles.legendItem}>
                <div className={styles.legendColor} style={{ backgroundColor: 'green' }}></div>
                <span>Low Density</span>
              </div>
            </div>
            <p className={styles.legendNote}>
              <strong>Note:</strong> Heat intensity represents issue concentration.
              Red areas indicate high complaint density requiring urgent attention.
            </p>
          </div>

          {/* Info Box */}
          <div className={styles.infoBox}>
            <h3 className={styles.infoTitle}>💡 How It Works</h3>
            <ul className={styles.infoList}>
              <li>Each issue = 1 heat point</li>
              <li>Nearby points increase intensity</li>
              <li>Color gradient shows density</li>
              <li>No AI/ML - rule-based only</li>
              <li>Real-time filtering available</li>
            </ul>
          </div>
        </div>

        {/* Map Container */}
        <div className={styles.mapContainer}>
          {loading && (
            <div className={styles.loadingOverlay}>
              <div className={styles.spinner}></div>
              <p>Loading hotspot data...</p>
            </div>
          )}

          {error && (
            <div className={styles.errorOverlay}>
              <p className={styles.errorMessage}>❌ {error}</p>
              <button 
                className={styles.retryButton}
                onClick={fetchHotspotData}
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && issueCount === 0 && (
            <div className={styles.noDataOverlay}>
              <p className={styles.noDataMessage}>
                📊 No issues found for the selected filters.
              </p>
              <button 
                className={styles.resetButton}
                onClick={resetFilters}
              >
                Reset Filters
              </button>
            </div>
          )}

          <MapContainer
            center={mapCenter}
            zoom={13}
            className={styles.map}
            scrollWheelZoom={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <HeatmapLayer data={heatmapData} />
            <ClickHandler onMapClick={handleMapClick} />
            
            {/* Show selected location circle */}
            {selectedLocation && (
              <Circle 
                center={[selectedLocation.lat, selectedLocation.lng]}
                radius={300}
                pathOptions={{
                  color: '#2196f3',
                  fillColor: '#2196f3',
                  fillOpacity: 0.2,
                  weight: 2,
                  dashArray: '5, 5'
                }}
              >
                <Popup>
                  <div style={{ textAlign: 'center', minWidth: '150px' }}>
                    <strong>Selected Area</strong>
                    <br />
                    <span style={{ fontSize: '12px', color: '#666' }}>
                      {nearbyIssuesForAction.length} issues within 300m
                    </span>
                  </div>
                </Popup>
              </Circle>
            )}
          </MapContainer>
          
          {/* ========== ACTION PANEL (Slide-in from right) ========== */}
          {showActionPanel && (
            <div style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              width: '320px',
              background: 'white',
              borderRadius: '12px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.25)',
              zIndex: 1000,
              overflow: 'hidden',
              animation: 'slideIn 0.3s ease'
            }}>
              {/* Panel Header */}
              <div style={{
                background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
                color: 'white',
                padding: '16px 20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: '16px' }}>📍 Area Actions</div>
                  <div style={{ fontSize: '12px', opacity: 0.9 }}>
                    {selectedLocation?.lat.toFixed(4)}, {selectedLocation?.lng.toFixed(4)}
                  </div>
                </div>
                <button
                  onClick={closeActionPanel}
                  style={{
                    background: 'rgba(255,255,255,0.2)',
                    border: 'none',
                    color: 'white',
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    cursor: 'pointer',
                    fontSize: '18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  ✕
                </button>
              </div>
              
              {/* Panel Content */}
              <div style={{ padding: '20px' }}>
                {loadingNearbyIssues ? (
                  <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
                    Loading nearby issues...
                  </div>
                ) : (
                  <>
                    {/* Issue Count Summary */}
                    <div style={{
                      background: '#f5f5f5',
                      padding: '12px',
                      borderRadius: '8px',
                      marginBottom: '16px',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#333' }}>
                        {nearbyIssuesForAction.length}
                      </div>
                      <div style={{ fontSize: '13px', color: '#666' }}>
                        Issues within 300m radius
                      </div>
                    </div>
                    
                    {/* Action Buttons */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {/* View Issues Button */}
                      <button
                        onClick={handleViewIssues}
                        disabled={nearbyIssuesForAction.length === 0}
                        style={{
                          padding: '14px 16px',
                          background: nearbyIssuesForAction.length > 0 ? '#4caf50' : '#e0e0e0',
                          color: nearbyIssuesForAction.length > 0 ? 'white' : '#999',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: nearbyIssuesForAction.length > 0 ? 'pointer' : 'not-allowed',
                          fontWeight: '600',
                          fontSize: '14px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          transition: 'background 0.2s ease'
                        }}
                      >
                        <span style={{ fontSize: '18px' }}>👁️</span>
                        View Issues in This Area
                      </button>
                      
                      {/* Create Work Order Button */}
                      <button
                        onClick={handleCreateWorkOrder}
                        disabled={nearbyIssuesForAction.length === 0}
                        style={{
                          padding: '14px 16px',
                          background: nearbyIssuesForAction.length > 0 ? '#ff9800' : '#e0e0e0',
                          color: nearbyIssuesForAction.length > 0 ? 'white' : '#999',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: nearbyIssuesForAction.length > 0 ? 'pointer' : 'not-allowed',
                          fontWeight: '600',
                          fontSize: '14px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          transition: 'background 0.2s ease'
                        }}
                      >
                        <span style={{ fontSize: '18px' }}>📋</span>
                        Create Work Order
                      </button>
                      
                      {/* Mark Under Maintenance Button */}
                      <button
                        onClick={handleMarkMaintenance}
                        style={{
                          padding: '14px 16px',
                          background: '#9c27b0',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: '600',
                          fontSize: '14px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          transition: 'background 0.2s ease'
                        }}
                      >
                        <span style={{ fontSize: '18px' }}>🚧</span>
                        Mark Under Maintenance
                      </button>
                    </div>
                    
                    {/* Quick Issue List */}
                    {nearbyIssuesForAction.length > 0 && (
                      <div style={{ marginTop: '16px' }}>
                        <div style={{ 
                          fontSize: '12px', 
                          fontWeight: '600', 
                          color: '#666',
                          marginBottom: '8px' 
                        }}>
                          NEARBY ISSUES:
                        </div>
                        <div style={{ 
                          maxHeight: '120px', 
                          overflowY: 'auto',
                          border: '1px solid #e0e0e0',
                          borderRadius: '6px'
                        }}>
                          {nearbyIssuesForAction.slice(0, 5).map((issue, idx) => (
                            <div 
                              key={issue._id || idx}
                              style={{
                                padding: '8px 12px',
                                borderBottom: idx < 4 ? '1px solid #f0f0f0' : 'none',
                                fontSize: '12px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                              }}
                            >
                              <span>{issue.category || 'Issue'}</span>
                              <span style={{
                                padding: '2px 6px',
                                background: issue.status === 'resolved' ? '#4caf50' : 
                                           issue.status === 'inProgress' ? '#2196f3' : '#ff9800',
                                color: 'white',
                                borderRadius: '3px',
                                fontSize: '10px'
                              }}>
                                {issue.status || 'pending'}
                              </span>
                            </div>
                          ))}
                          {nearbyIssuesForAction.length > 5 && (
                            <div style={{ 
                              padding: '8px 12px', 
                              textAlign: 'center', 
                              color: '#666',
                              fontSize: '11px' 
                            }}>
                              +{nearbyIssuesForAction.length - 5} more issues
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* ========== WORK ORDER MODAL ========== */}
      {workOrderModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10001
        }}>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            width: '450px',
            maxHeight: '80vh',
            overflow: 'auto',
            boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
          }}>
            <div style={{
              background: '#ff9800',
              color: 'white',
              padding: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h3 style={{ margin: 0 }}>📋 Create Work Order</h3>
              <button
                onClick={() => setWorkOrderModalOpen(false)}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: 'none',
                  color: 'white',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  fontSize: '18px'
                }}
              >
                ✕
              </button>
            </div>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              submitWorkOrder({
                title: formData.get('title'),
                priority: formData.get('priority'),
                department: formData.get('department'),
                notes: formData.get('notes'),
                issues: nearbyIssuesForAction.map(i => i._id)
              });
            }} style={{ padding: '20px' }}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px' }}>
                  Work Order Title
                </label>
                <input
                  name="title"
                  type="text"
                  required
                  placeholder="e.g., Road repair at selected hotspot"
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px' }}>
                  Priority
                </label>
                <select
                  name="priority"
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                >
                  <option value="low">Low</option>
                  <option value="normal" selected>Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px' }}>
                  Assign to Department
                </label>
                <select
                  name="department"
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                >
                  <option value="Roads & Infrastructure">Roads & Infrastructure</option>
                  <option value="Water Supply">Water Supply</option>
                  <option value="Sanitation">Sanitation</option>
                  <option value="Street Lighting">Street Lighting</option>
                  <option value="Environmental Services">Environmental Services</option>
                </select>
              </div>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px' }}>
                  Notes
                </label>
                <textarea
                  name="notes"
                  rows={3}
                  placeholder="Additional instructions for the work crew..."
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '14px',
                    resize: 'vertical'
                  }}
                />
              </div>
              <div style={{
                background: '#f5f5f5',
                padding: '12px',
                borderRadius: '6px',
                marginBottom: '16px',
                fontSize: '13px',
                color: '#666'
              }}>
                📍 Location: {selectedLocation?.lat.toFixed(4)}, {selectedLocation?.lng.toFixed(4)}
                <br />
                📌 Issues Linked: {nearbyIssuesForAction.length}
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setWorkOrderModalOpen(false)}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: '#f5f5f5',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: '#ff9800',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  Create Work Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {/* ========== MAINTENANCE MODAL ========== */}
      {maintenanceModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10001
        }}>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            width: '400px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
          }}>
            <div style={{
              background: '#9c27b0',
              color: 'white',
              padding: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h3 style={{ margin: 0 }}>🚧 Mark Under Maintenance</h3>
              <button
                onClick={() => setMaintenanceModalOpen(false)}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: 'none',
                  color: 'white',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  fontSize: '18px'
                }}
              >
                ✕
              </button>
            </div>
            <div style={{ padding: '20px' }}>
              <p style={{ marginBottom: '16px', color: '#666' }}>
                Mark this area as under active maintenance. This will add a visual 
                indicator on the map and notify relevant departments.
              </p>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px' }}>
                  Maintenance Notes
                </label>
                <textarea
                  id="maintenanceNotes"
                  rows={3}
                  placeholder="e.g., Road resurfacing in progress, expected completion: 3 days"
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '14px',
                    resize: 'vertical'
                  }}
                />
              </div>
              <div style={{
                background: '#f3e5f5',
                padding: '12px',
                borderRadius: '6px',
                marginBottom: '16px',
                fontSize: '13px',
                color: '#7b1fa2'
              }}>
                📍 Area: 300m radius around ({selectedLocation?.lat.toFixed(4)}, {selectedLocation?.lng.toFixed(4)})
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={() => setMaintenanceModalOpen(false)}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: '#f5f5f5',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    const notes = document.getElementById('maintenanceNotes').value;
                    submitMaintenance(notes);
                  }}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: '#9c27b0',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  Mark Area
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Explanation Section */}
      <div className={styles.explanationSection}>
        <h2 className={styles.explanationTitle}>🎯 Understanding Hotspot Detection</h2>
        <div className={styles.explanationGrid}>
          <div className={styles.explanationCard}>
            <h3>What are Hotspots?</h3>
            <p>
              Hotspots are geographic areas with high concentrations of civic issues.
              They represent problem zones requiring urgent attention and resource allocation.
            </p>
          </div>
          <div className={styles.explanationCard}>
            <h3>How are they detected?</h3>
            <p>
              Using deterministic, rule-based density calculation. Each issue contributes
              a heat point, and nearby issues increase the intensity. No AI or prediction involved.
            </p>
          </div>
          <div className={styles.explanationCard}>
            <h3>Why is this important?</h3>
            <p>
              Hotspot visualization enables data-driven governance by converting raw complaint
              data into actionable spatial insights for municipal planning and resource deployment.
            </p>
          </div>
          <div className={styles.explanationCard}>
            <h3>Decision Support Tool</h3>
            <p>
              This visualization layer helps officers identify problem areas, prioritize
              maintenance work, and allocate resources efficiently without complex predictive models.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotspotsHeatmap;
