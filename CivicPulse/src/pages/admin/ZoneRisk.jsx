import { useState } from 'react';
import MapComponent from '../../components/map/MapComponent';
import { zoneRiskData, zones } from '../../data/mockData';
import styles from './ZoneRisk.module.css';

/**
 * Admin Zone Risk Assessment (MODULE 9 - Part 2)
 * Evaluates and visualizes risk levels across different zones
 * Helps prioritize resource allocation and preventive measures
 */
const ZoneRisk = () => {
  const [selectedZone, setSelectedZone] = useState(null);
  const [sortBy, setSortBy] = useState('riskScore');

  const getRiskColor = (level) => {
    if (level === 'high') return '#ef5350';
    if (level === 'medium') return '#ffa726';
    return '#66bb6a';
  };

  const getRiskLabel = (score) => {
    if (score >= 70) return 'High Risk';
    if (score >= 40) return 'Medium Risk';
    return 'Low Risk';
  };

  // Sort zones
  const sortedZones = [...zoneRiskData].sort((a, b) => {
    if (sortBy === 'riskScore') return b.riskScore - a.riskScore;
    if (sortBy === 'totalIssues') return b.totalIssues - a.totalIssues;
    if (sortBy === 'criticalIssues') return b.criticalIssues - a.criticalIssues;
    return 0;
  });

  // Prepare zone markers
  const zoneMarkers = zones.map(zone => {
    const riskData = zoneRiskData.find(z => z.zone === zone.id);
    return {
      id: zone.id,
      lat: zone.center[0],
      lng: zone.center[1],
      title: zone.name,
      description: riskData ? `Risk Score: ${riskData.riskScore}` : '',
      popup: true,
    };
  });

  const handleZoneClick = (zoneData) => {
    setSelectedZone(zoneData);
  };

  return (
    <div className={styles.zoneRiskContainer}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>⚠️ Zone Risk Assessment</h1>
          <p className={styles.subtitle}>
            Comprehensive risk evaluation across municipal zones for proactive planning
          </p>
        </div>
      </div>

      {/* Risk Overview */}
      <div className={styles.overviewCards}>
        <div className={styles.overviewCard}>
          <div className={styles.overviewIcon} style={{ background: '#ef5350' }}>🚨</div>
          <div className={styles.overviewContent}>
            <div className={styles.overviewValue}>
              {zoneRiskData.filter(z => z.riskLevel === 'high').length}
            </div>
            <div className={styles.overviewLabel}>High Risk Zones</div>
          </div>
        </div>
        <div className={styles.overviewCard}>
          <div className={styles.overviewIcon} style={{ background: '#ffa726' }}>⚡</div>
          <div className={styles.overviewContent}>
            <div className={styles.overviewValue}>
              {zoneRiskData.filter(z => z.riskLevel === 'medium').length}
            </div>
            <div className={styles.overviewLabel}>Medium Risk Zones</div>
          </div>
        </div>
        <div className={styles.overviewCard}>
          <div className={styles.overviewIcon} style={{ background: '#66bb6a' }}>✅</div>
          <div className={styles.overviewContent}>
            <div className={styles.overviewValue}>
              {zoneRiskData.filter(z => z.riskLevel === 'low').length}
            </div>
            <div className={styles.overviewLabel}>Low Risk Zones</div>
          </div>
        </div>
        <div className={styles.overviewCard}>
          <div className={styles.overviewIcon} style={{ background: '#2196f3' }}>📊</div>
          <div className={styles.overviewContent}>
            <div className={styles.overviewValue}>
              {(zoneRiskData.reduce((sum, z) => sum + z.avgResolutionTime, 0) / zoneRiskData.length).toFixed(1)} days
            </div>
            <div className={styles.overviewLabel}>Avg Resolution Time</div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className={styles.content}>
        {/* Map */}
        <div className={styles.mapSection}>
          <div className={styles.mapHeader}>
            <h3>Zone Risk Map</h3>
            <div className={styles.legend}>
              <span className={styles.legendItem}>
                <span className={styles.dot} style={{ background: '#ef5350' }}></span>
                High Risk
              </span>
              <span className={styles.legendItem}>
                <span className={styles.dot} style={{ background: '#ffa726' }}></span>
                Medium Risk
              </span>
              <span className={styles.legendItem}>
                <span className={styles.dot} style={{ background: '#66bb6a' }}></span>
                Low Risk
              </span>
            </div>
          </div>
          <MapComponent
            center={[40.7580, -73.9855]}
            zoom={12}
            markers={zoneMarkers}
            height="600px"
          />
        </div>

        {/* Zone List and Details */}
        <div className={styles.sidebar}>
          {/* Sort Controls */}
          <div className={styles.sortControls}>
            <label className={styles.sortLabel}>Sort by:</label>
            <select 
              className={styles.sortSelect}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="riskScore">Risk Score</option>
              <option value="totalIssues">Total Issues</option>
              <option value="criticalIssues">Critical Issues</option>
            </select>
          </div>

          {/* Zone List */}
          <div className={styles.zoneList}>
            {sortedZones.map((zone, index) => (
              <div 
                key={zone.zone}
                className={`${styles.zoneCard} ${selectedZone?.zone === zone.zone ? styles.selected : ''}`}
                onClick={() => handleZoneClick(zone)}
              >
                <div className={styles.zoneRank}>#{index + 1}</div>
                <div className={styles.zoneInfo}>
                  <div className={styles.zoneHeader}>
                    <h4 className={styles.zoneName}>{zone.name}</h4>
                    <span 
                      className={styles.riskBadge}
                      style={{ 
                        backgroundColor: `${getRiskColor(zone.riskLevel)}20`,
                        color: getRiskColor(zone.riskLevel),
                        borderColor: getRiskColor(zone.riskLevel)
                      }}
                    >
                      {zone.riskLevel}
                    </span>
                  </div>
                  <div className={styles.zoneMetrics}>
                    <div className={styles.metric}>
                      <span className={styles.metricLabel}>Risk Score</span>
                      <span className={styles.metricValue}>{zone.riskScore}/100</span>
                    </div>
                    <div className={styles.metric}>
                      <span className={styles.metricLabel}>Total Issues</span>
                      <span className={styles.metricValue}>{zone.totalIssues}</span>
                    </div>
                    <div className={styles.metric}>
                      <span className={styles.metricLabel}>Critical</span>
                      <span className={styles.metricValue} style={{ color: '#ef5350' }}>
                        {zone.criticalIssues}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Selected Zone Details */}
          {selectedZone && (
            <div className={styles.zoneDetails}>
              <div className={styles.detailsHeader}>
                <h3>Zone Risk Analysis</h3>
                <button 
                  className={styles.closeBtn}
                  onClick={() => setSelectedZone(null)}
                >
                  ✕
                </button>
              </div>
              <div className={styles.detailsContent}>
                <div className={styles.detailSection}>
                  <h4 className={styles.sectionTitle}>{selectedZone.name}</h4>
                  <div className={styles.riskScoreDisplay}>
                    <div className={styles.scoreCircle} style={{ 
                      borderColor: getRiskColor(selectedZone.riskLevel) 
                    }}>
                      <span className={styles.scoreValue}>{selectedZone.riskScore}</span>
                      <span className={styles.scoreMax}>/100</span>
                    </div>
                    <div>
                      <div className={styles.riskLevelText} style={{ 
                        color: getRiskColor(selectedZone.riskLevel) 
                      }}>
                        {getRiskLabel(selectedZone.riskScore)}
                      </div>
                      <div className={styles.riskSubtext}>
                        Based on multiple factors
                      </div>
                    </div>
                  </div>
                </div>

                <div className={styles.detailSection}>
                  <h5 className={styles.subTitle}>Issue Breakdown</h5>
                  <div className={styles.detailGrid}>
                    <div className={styles.detailItem}>
                      <div className={styles.itemLabel}>Total Issues</div>
                      <div className={styles.itemValue}>{selectedZone.totalIssues}</div>
                    </div>
                    <div className={styles.detailItem}>
                      <div className={styles.itemLabel}>Critical Issues</div>
                      <div className={styles.itemValue} style={{ color: '#ef5350' }}>
                        {selectedZone.criticalIssues}
                      </div>
                    </div>
                    <div className={styles.detailItem}>
                      <div className={styles.itemLabel}>Avg Resolution</div>
                      <div className={styles.itemValue}>{selectedZone.avgResolutionTime} days</div>
                    </div>
                    <div className={styles.detailItem}>
                      <div className={styles.itemLabel}>Top Category</div>
                      <div className={styles.itemValue}>{selectedZone.topCategory}</div>
                    </div>
                  </div>
                </div>

                <div className={styles.detailSection}>
                  <h5 className={styles.subTitle}>Risk Factors</h5>
                  <div className={styles.factors}>
                    <div className={styles.factor}>
                      <div className={styles.factorBar} style={{ 
                        width: `${(selectedZone.totalIssues / 50) * 100}%`,
                        background: '#2196f3'
                      }}></div>
                      <span>Issue Volume</span>
                    </div>
                    <div className={styles.factor}>
                      <div className={styles.factorBar} style={{ 
                        width: `${(selectedZone.criticalIssues / 10) * 100}%`,
                        background: '#ef5350'
                      }}></div>
                      <span>Critical Severity</span>
                    </div>
                    <div className={styles.factor}>
                      <div className={styles.factorBar} style={{ 
                        width: `${(selectedZone.avgResolutionTime / 10) * 100}%`,
                        background: '#ffa726'
                      }}></div>
                      <span>Resolution Time</span>
                    </div>
                  </div>
                </div>

                <div className={styles.recommendation}>
                  <div className={styles.recHeader}>
                    <span className={styles.recIcon}>💡</span>
                    <strong>Recommendations</strong>
                  </div>
                  <ul className={styles.recList}>
                    {selectedZone.riskLevel === 'high' && (
                      <>
                        <li>Immediate resource allocation required</li>
                        <li>Deploy additional field teams</li>
                        <li>Conduct comprehensive infrastructure audit</li>
                      </>
                    )}
                    {selectedZone.riskLevel === 'medium' && (
                      <>
                        <li>Monitor issue trends closely</li>
                        <li>Increase preventive maintenance frequency</li>
                        <li>Enhance citizen engagement programs</li>
                      </>
                    )}
                    {selectedZone.riskLevel === 'low' && (
                      <>
                        <li>Maintain current service levels</li>
                        <li>Continue regular monitoring</li>
                        <li>Share best practices with other zones</li>
                      </>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ZoneRisk;
