import { useState } from 'react';
import MapComponent from '../../components/map/MapComponent';
import StatusBadge from '../../components/ui/StatusBadge';
import { issueClusters, mockIssues } from '../../data/mockData';
import styles from './Clusters.module.css';

/**
 * Admin Clusters View (MODULE 9 - Part 1)
 * Identifies and displays issue clusters for pattern recognition
 * Helps detect recurring problems in specific areas
 */
const Clusters = () => {
  const [selectedCluster, setSelectedCluster] = useState(null);

  // Prepare cluster markers for map
  const clusterMarkers = issueClusters.map(cluster => ({
    id: cluster.id,
    lat: cluster.center[0],
    lng: cluster.center[1],
    title: cluster.name,
    description: `${cluster.issueCount} issues in ${cluster.radius}m radius`,
    category: cluster.category,
    popup: true,
  }));

  const getSeverityColor = (severity) => {
    if (severity === 'critical') return '#c62828';
    if (severity === 'high') return '#ef5350';
    if (severity === 'medium') return '#ffa726';
    return '#66bb6a';
  };

  const handleClusterClick = (cluster) => {
    setSelectedCluster(cluster);
  };

  return (
    <div className={styles.clustersContainer}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>🔍 Issue Clustering Analysis</h1>
          <p className={styles.subtitle}>
            Identify patterns and recurring problems through geographic clustering
          </p>
        </div>
        <div className={styles.stats}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{issueClusters.length}</div>
            <div className={styles.statLabel}>Active Clusters</div>
          </div>
        </div>
      </div>

      {/* Info Banner */}
      <div className={styles.infoBanner}>
        <div className={styles.infoIcon}>ℹ️</div>
        <div>
          <strong>What are clusters?</strong> Clusters represent groups of similar issues
          reported in close proximity, indicating potential systemic problems requiring
          coordinated resolution strategies.
        </div>
      </div>

      {/* Map and Details */}
      <div className={styles.content}>
        {/* Map */}
        <div className={styles.mapSection}>
          <div className={styles.mapHeader}>
            <h3>Cluster Distribution Map</h3>
            <p>Click on cluster markers to view details</p>
          </div>
          <MapComponent
            center={[40.7580, -73.9855]}
            zoom={12}
            markers={clusterMarkers}
            onMarkerClick={(marker) => {
              const cluster = issueClusters.find(c => c.id === marker.id);
              handleClusterClick(cluster);
            }}
            height="600px"
          />
        </div>

        {/* Cluster List */}
        <div className={styles.sidebar}>
          <div className={styles.clusterList}>
            <h3 className={styles.sidebarTitle}>Detected Clusters</h3>
            <div className={styles.clusters}>
              {issueClusters.map((cluster) => (
                <div 
                  key={cluster.id}
                  className={`${styles.clusterCard} ${selectedCluster?.id === cluster.id ? styles.selected : ''}`}
                  onClick={() => handleClusterClick(cluster)}
                >
                  <div className={styles.clusterHeader}>
                    <h4 className={styles.clusterName}>{cluster.name}</h4>
                    <span 
                      className={styles.severityBadge}
                      style={{ 
                        backgroundColor: `${getSeverityColor(cluster.severity)}20`,
                        color: getSeverityColor(cluster.severity),
                        borderColor: getSeverityColor(cluster.severity)
                      }}
                    >
                      {cluster.severity}
                    </span>
                  </div>
                  <div className={styles.clusterStats}>
                    <div className={styles.clusterStat}>
                      <span className={styles.statIcon}>📍</span>
                      <span>{cluster.radius}m radius</span>
                    </div>
                    <div className={styles.clusterStat}>
                      <span className={styles.statIcon}>📊</span>
                      <span>{cluster.issueCount} issues</span>
                    </div>
                  </div>
                  <div className={styles.clusterCategory}>
                    Category: <strong>{cluster.category}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Selected Cluster Details */}
          {selectedCluster && (
            <div className={styles.clusterDetails}>
              <div className={styles.detailsHeader}>
                <h3>Cluster Details</h3>
                <button 
                  className={styles.closeBtn}
                  onClick={() => setSelectedCluster(null)}
                >
                  ✕
                </button>
              </div>
              <div className={styles.detailsContent}>
                <div className={styles.detailItem}>
                  <div className={styles.detailLabel}>Cluster Name</div>
                  <div className={styles.detailValue}>{selectedCluster.name}</div>
                </div>
                <div className={styles.detailItem}>
                  <div className={styles.detailLabel}>Issue Count</div>
                  <div className={styles.detailValue}>{selectedCluster.issueCount}</div>
                </div>
                <div className={styles.detailItem}>
                  <div className={styles.detailLabel}>Coverage Radius</div>
                  <div className={styles.detailValue}>{selectedCluster.radius} meters</div>
                </div>
                <div className={styles.detailItem}>
                  <div className={styles.detailLabel}>Primary Category</div>
                  <div className={styles.detailValue}>{selectedCluster.category}</div>
                </div>
                <div className={styles.detailItem}>
                  <div className={styles.detailLabel}>Severity Level</div>
                  <div className={styles.detailValue}>
                    <span 
                      className={styles.severityTag}
                      style={{ 
                        backgroundColor: `${getSeverityColor(selectedCluster.severity)}20`,
                        color: getSeverityColor(selectedCluster.severity)
                      }}
                    >
                      {selectedCluster.severity}
                    </span>
                  </div>
                </div>

                {/* Related Issues */}
                <div className={styles.relatedIssues}>
                  <div className={styles.detailLabel}>Related Issues</div>
                  <div className={styles.issueList}>
                    {selectedCluster.issues.map(issueId => {
                      const issue = mockIssues.find(i => i.id === issueId);
                      if (!issue) return null;
                      return (
                        <a 
                          key={issueId}
                          href={`/admin/issues/${issueId}`}
                          className={styles.issueLink}
                        >
                          <span>{issue.id}</span>
                          <StatusBadge status={issue.status} size="small" />
                        </a>
                      );
                    })}
                  </div>
                </div>

                {/* Recommendation */}
                <div className={styles.recommendation}>
                  <div className={styles.recIcon}>💡</div>
                  <div>
                    <strong>Recommendation:</strong> Consider comprehensive inspection
                    of the entire cluster area to identify root causes and implement
                    systematic solutions.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Clusters;
