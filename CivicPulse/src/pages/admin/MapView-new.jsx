import { useState } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '../../components/ui/StatusBadge';
import { getCategoryName, mockIssues } from '../../data/mockData';
import styles from './MapView-new.module.css';

/**
 * Geographic Map View - Interactive Municipal Zone Visualization
 * 
 * PURPOSE: Visual geographic interface for viewing and analyzing issues by location
 * Officers use this for spatial analysis, route planning, and zone-based coordination
 */
const MapView = () => {
  const [selectedZone, setSelectedZone] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSeverity, setSelectedSeverity] = useState('all');
  const [mapView, setMapView] = useState('satellite'); // satellite, terrain, street
  const [showHeatmap, setShowHeatmap] = useState(false);

  // Filter issues based on current selection
  const filteredIssues = mockIssues.filter(issue => {
    if (selectedZone !== 'all' && issue.location.zone !== selectedZone) return false;
    if (selectedCategory !== 'all' && issue.category !== selectedCategory) return false;
    if (selectedSeverity !== 'all' && issue.severity !== selectedSeverity) return false;
    return true;
  });

  // Group issues by zone
  const issuesByZone = mockIssues.reduce((acc, issue) => {
    const zone = issue.location.zone;
    if (!acc[zone]) acc[zone] = [];
    acc[zone].push(issue);
    return acc;
  }, {});

  return (
    <div className={styles.mapViewPage}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div className={styles.headerContent}>
          <div className={styles.breadcrumb}>
            <Link to="/admin">Admin Portal</Link>
            <span className={styles.separator}>/</span>
            <span>Geographic Map View</span>
          </div>
          <h1 className={styles.pageTitle}>Municipal Zone Map & Geographic Analysis</h1>
          <p className={styles.pageDescription}>
            Interactive map interface displaying all citizen-reported issues across municipal zones. 
            Use this geographic view for spatial analysis, field deployment planning, and zone-based 
            issue coordination. The map provides real-time visualization of issue distribution and 
            concentration patterns.
          </p>
          <div className={styles.metaInfo}>
            <span>Total Issues on Map: <strong>{filteredIssues.length}</strong></span>
            <span className={styles.divider}>•</span>
            <span>Active Filters: <strong>{[selectedZone, selectedCategory, selectedSeverity].filter(f => f !== 'all').length}</strong></span>
            <span className={styles.divider}>•</span>
            <span>Map View: <strong>{mapView}</strong></span>
          </div>
        </div>
      </div>

      {/* Map Controls Panel */}
      <div className={styles.controlsPanel}>
        <div className={styles.controlsContent}>
          <div className={styles.controlsTitle}>Map Controls & Filters</div>
          
          <div className={styles.controlsGrid}>
            {/* Zone Filter */}
            <div className={styles.controlGroup}>
              <label className={styles.controlLabel}>Municipal Zone</label>
              <select 
                className={styles.controlSelect}
                value={selectedZone}
                onChange={(e) => setSelectedZone(e.target.value)}
              >
                <option value="all">All Zones</option>
                <option value="ward1">Ward 1</option>
                <option value="ward2">Ward 2</option>
                <option value="ward3">Ward 3</option>
                <option value="ward4">Ward 4</option>
                <option value="ward5">Ward 5</option>
                <option value="ward6">Ward 6</option>
                <option value="ward7">Ward 7</option>
              </select>
            </div>

            {/* Category Filter */}
            <div className={styles.controlGroup}>
              <label className={styles.controlLabel}>Issue Category</label>
              <select 
                className={styles.controlSelect}
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="all">All Categories</option>
                <option value="roads">Roads & Infrastructure</option>
                <option value="sanitation">Sanitation</option>
                <option value="water">Water Supply</option>
                <option value="electricity">Electricity</option>
                <option value="safety">Public Safety</option>
              </select>
            </div>

            {/* Severity Filter */}
            <div className={styles.controlGroup}>
              <label className={styles.controlLabel}>Severity Level</label>
              <select 
                className={styles.controlSelect}
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value)}
              >
                <option value="all">All Severities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            {/* Map View Type */}
            <div className={styles.controlGroup}>
              <label className={styles.controlLabel}>Map Type</label>
              <select 
                className={styles.controlSelect}
                value={mapView}
                onChange={(e) => setMapView(e.target.value)}
              >
                <option value="satellite">Satellite View</option>
                <option value="terrain">Terrain View</option>
                <option value="street">Street Map</option>
              </select>
            </div>

            {/* Heatmap Toggle */}
            <div className={styles.controlGroup}>
              <label className={styles.controlLabel}>Heatmap Overlay</label>
              <label className={styles.toggleSwitch}>
                <input 
                  type="checkbox"
                  checked={showHeatmap}
                  onChange={(e) => setShowHeatmap(e.target.checked)}
                />
                <span className={styles.toggleSlider}></span>
                <span className={styles.toggleLabel}>
                  {showHeatmap ? 'Enabled' : 'Disabled'}
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Main Map Container */}
      <div className={styles.mapContainer}>
        <div className={styles.mapSection}>
          <div className={styles.mapSectionHeader}>
            <h2 className={styles.mapSectionTitle}>🗺️ Interactive Issue Map</h2>
            <div className={styles.mapLegend}>
              <span className={`${styles.legendDot} ${styles.critical}`}></span> Critical
              <span className={`${styles.legendDot} ${styles.high}`}></span> High
              <span className={`${styles.legendDot} ${styles.medium}`}></span> Medium
              <span className={`${styles.legendDot} ${styles.low}`}></span> Low
            </div>
          </div>
          
          {/* Map Placeholder */}
          <div className={styles.mapDisplay}>
            <div className={styles.mapPlaceholder}>
              <div className={styles.mapIcon}>🗺️</div>
              <div className={styles.mapText}>
                <strong>Interactive Map Interface</strong>
                <p>In production, this area displays an interactive Google Maps / Mapbox interface</p>
                <p>Features would include:</p>
                <ul>
                  <li>Clustered markers for issue locations</li>
                  <li>Clickable pins with issue preview popups</li>
                  <li>Heatmap overlay showing issue concentration</li>
                  <li>Zone boundary overlays</li>
                  <li>Route planning for field teams</li>
                  <li>Real-time GPS tracking of officers</li>
                </ul>
                <p className={styles.filterInfo}>
                  Currently showing <strong>{filteredIssues.length}</strong> issue markers
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Map Sidebar - Issue List */}
        <div className={styles.mapSidebar}>
          <div className={styles.sidebarHeader}>
            <h3 className={styles.sidebarTitle}>Issues in Current View</h3>
            <p className={styles.sidebarDescription}>
              {filteredIssues.length} issues match your current map filters
            </p>
          </div>

          <div className={styles.issuesList}>
            {filteredIssues.slice(0, 15).map(issue => (
              <Link 
                key={issue.id}
                to={`/admin/issues/${issue.id}`}
                className={styles.issueCard}
              >
                <div className={styles.issueCardHeader}>
                  <code className={styles.issueId}>{issue.id}</code>
                  <span className={`${styles.severityDot} ${styles[issue.severity]}`}></span>
                </div>
                <div className={styles.issueTitle}>{issue.title}</div>
                <div className={styles.issueLocation}>
                  📍 {issue.location.ward} - {issue.location.address}
                </div>
                <div className={styles.issueFooter}>
                  <StatusBadge status={issue.status} size="small" />
                  <span className={styles.issueCategory}>
                    {getCategoryName(issue.category)}
                  </span>
                </div>
              </Link>
            ))}

            {filteredIssues.length > 15 && (
              <div className={styles.moreIssues}>
                +{filteredIssues.length - 15} more issues on map
              </div>
            )}

            {filteredIssues.length === 0 && (
              <div className={styles.noIssues}>
                <div className={styles.noIssuesIcon}>🔍</div>
                <div className={styles.noIssuesText}>
                  No issues match your current filters
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Zone Statistics Section */}
      <div className={styles.statsSection}>
        <div className={styles.statsSectionHeader}>
          <h2 className={styles.statsSectionTitle}>📊 Zone-by-Zone Issue Distribution</h2>
          <p className={styles.statsSectionDescription}>
            Breakdown of issue counts and severity distribution across all municipal zones. 
            Use this data for resource allocation and priority zone identification.
          </p>
        </div>

        <div className={styles.zoneGrid}>
          {Object.entries(issuesByZone).map(([zone, issues]) => (
            <div key={zone} className={styles.zoneCard}>
              <div className={styles.zoneHeader}>
                <h3 className={styles.zoneName}>{zone}</h3>
                <span className={styles.zoneCount}>{issues.length} issues</span>
              </div>
              <div className={styles.zoneSeverityBreakdown}>
                <div className={styles.severityBar}>
                  <span className={styles.severityLabel}>Critical:</span>
                  <span className={styles.severityValue}>
                    {issues.filter(i => i.severity === 'critical').length}
                  </span>
                </div>
                <div className={styles.severityBar}>
                  <span className={styles.severityLabel}>High:</span>
                  <span className={styles.severityValue}>
                    {issues.filter(i => i.severity === 'high').length}
                  </span>
                </div>
                <div className={styles.severityBar}>
                  <span className={styles.severityLabel}>Medium:</span>
                  <span className={styles.severityValue}>
                    {issues.filter(i => i.severity === 'medium').length}
                  </span>
                </div>
                <div className={styles.severityBar}>
                  <span className={styles.severityLabel}>Low:</span>
                  <span className={styles.severityValue}>
                    {issues.filter(i => i.severity === 'low').length}
                  </span>
                </div>
              </div>
              <button 
                className={styles.zoneButton}
                onClick={() => setSelectedZone(zone)}
              >
                View on Map
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Usage Guide */}
      <div className={styles.usageSection}>
        <div className={styles.usageBox}>
          <h3 className={styles.usageTitle}>🧭 Using the Geographic Map View</h3>
          <div className={styles.usageContent}>
            <div className={styles.usageColumn}>
              <h4>For Daily Operations:</h4>
              <ul>
                <li>View spatial distribution of active issues</li>
                <li>Identify geographic clusters requiring attention</li>
                <li>Plan efficient field team routes</li>
                <li>Monitor zone-specific issue patterns</li>
              </ul>
            </div>
            <div className={styles.usageColumn}>
              <h4>For Strategic Planning:</h4>
              <ul>
                <li>Analyze long-term geographic trends</li>
                <li>Allocate resources to high-density zones</li>
                <li>Identify infrastructure weak points</li>
                <li>Compare zone performance metrics</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapView;
