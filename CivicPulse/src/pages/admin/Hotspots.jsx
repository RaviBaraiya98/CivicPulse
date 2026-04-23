import { useState } from 'react';
import MapComponent from '../../components/map/MapComponent';
import Select from '../../components/ui/Select';
import { hotspotAreas, issueCategories, mockIssues } from '../../data/mockData';
import styles from './Hotspots.module.css';

/**
 * Admin Hotspots View (MODULE 7)
 * Heatmap visualization of issue concentration across zones
 * Helps identify high-activity areas requiring attention
 */
const Hotspots = () => {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [timeRange, setTimeRange] = useState('1month');
  const [heatIntensity, setHeatIntensity] = useState(70);

  // Filter issues for heatmap
  const filteredIssues = mockIssues.filter(issue => {
    if (selectedCategory && issue.category !== selectedCategory) return false;
    return true;
  });

  // Prepare markers for map
  const markers = filteredIssues.map(issue => ({
    id: issue.id,
    lat: issue.location.lat,
    lng: issue.location.lng,
    title: issue.title,
    category: issue.category,
    popup: true,
  }));

  const getHotspotColor = (status) => {
    if (status === 'high') return '#ef5350';
    if (status === 'medium') return '#ffa726';
    return '#66bb6a';
  };

  return (
    <div className={styles.hotspotsContainer}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>🔥 Hotspot Analysis</h1>
          <p className={styles.subtitle}>
            Identify high-concentration areas requiring priority attention
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className={styles.controls}>
        <div className={styles.filters}>
          <Select
            label="Category Filter"
            options={issueCategories}
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            placeholder="All Categories"
          />
          <Select
            label="Time Range"
            options={[
              { id: '1week', name: 'Last Week' },
              { id: '1month', name: 'Last Month' },
              { id: '3months', name: 'Last 3 Months' },
              { id: '6months', name: 'Last 6 Months' },
            ]}
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
          />
        </div>

        {/* Heat Intensity Slider */}
        <div className={styles.intensityControl}>
          <label className={styles.intensityLabel}>
            Heat Intensity: <strong>{heatIntensity}%</strong>
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={heatIntensity}
            onChange={(e) => setHeatIntensity(Number(e.target.value))}
            className={styles.slider}
          />
        </div>
      </div>

      {/* Map and Sidebar */}
      <div className={styles.content}>
        {/* Heatmap */}
        <div className={styles.mapSection}>
          <div className={styles.mapHeader}>
            <h3 className={styles.mapTitle}>Issue Concentration Map</h3>
            <div className={styles.legend}>
              <span className={styles.legendItem}>
                <span className={styles.legendDot} style={{ background: '#ef5350' }}></span>
                High Activity
              </span>
              <span className={styles.legendItem}>
                <span className={styles.legendDot} style={{ background: '#ffa726' }}></span>
                Medium Activity
              </span>
              <span className={styles.legendItem}>
                <span className={styles.legendDot} style={{ background: '#66bb6a' }}></span>
                Low Activity
              </span>
            </div>
          </div>
          <MapComponent
            center={[40.7580, -73.9855]}
            zoom={12}
            markers={markers}
            height="600px"
          />
          <div className={styles.mapNote}>
            <strong>Note:</strong> Heat intensity visualization shows issue concentration.
            Darker areas indicate higher issue density requiring priority intervention.
          </div>
        </div>

        {/* Hotspot List */}
        <div className={styles.sidebar}>
          <div className={styles.hotspotList}>
            <h3 className={styles.sidebarTitle}>Hotspot Zones</h3>
            <p className={styles.sidebarSubtitle}>
              Ranked by issue concentration
            </p>
            <div className={styles.zones}>
              {hotspotAreas.map((area, index) => (
                <div key={area.ward} className={styles.zoneCard}>
                  <div className={styles.zoneRank}>#{index + 1}</div>
                  <div className={styles.zoneContent}>
                    <div className={styles.zoneName}>{area.ward}</div>
                    <div className={styles.zoneStats}>
                      <span className={styles.zoneStat}>
                        <strong>{area.issues}</strong> issues
                      </span>
                      <span 
                        className={styles.zoneStatus}
                        style={{ 
                          color: getHotspotColor(area.status),
                          borderColor: getHotspotColor(area.status),
                        }}
                      >
                        {area.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div className={styles.recommendations}>
            <h3 className={styles.sidebarTitle}>Recommendations</h3>
            <div className={styles.recList}>
              <div className={styles.recItem}>
                <div className={styles.recIcon}>🎯</div>
                <div className={styles.recText}>
                  Prioritize Ward 5 and Ward 3 for immediate resource allocation
                </div>
              </div>
              <div className={styles.recItem}>
                <div className={styles.recIcon}>👥</div>
                <div className={styles.recText}>
                  Deploy additional field teams to high-activity zones
                </div>
              </div>
              <div className={styles.recItem}>
                <div className={styles.recIcon}>📊</div>
                <div className={styles.recText}>
                  Review infrastructure quality in recurring hotspot areas
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hotspots;
