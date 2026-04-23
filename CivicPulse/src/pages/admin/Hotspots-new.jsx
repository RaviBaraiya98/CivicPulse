import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getCategoryName, mockIssues } from '../../data/mockData';
import styles from './Hotspots-new.module.css';

/**
 * Hotspots Analysis Page - Issue Concentration & Pattern Detection
 * 
 * PURPOSE: Identify and analyze geographic concentrations of civic issues
 * Officers use this to detect problem areas requiring urgent attention and resource allocation
 */
const Hotspots = () => {
  const [timeRange, setTimeRange] = useState('7days');
  const [minIssueCount, setMinIssueCount] = useState(5);
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Analyze hotspots by location clustering
  const identifyHotspots = () => {
    const locationMap = {};
    
    mockIssues.forEach(issue => {
      const key = `${issue.location.ward}-${issue.location.zone}`;
      if (!locationMap[key]) {
        locationMap[key] = {
          ward: issue.location.ward,
          zone: issue.location.zone,
          issues: [],
          criticalCount: 0,
          highCount: 0,
          categories: {}
        };
      }
      
      locationMap[key].issues.push(issue);
      
      if (issue.severity === 'critical') locationMap[key].criticalCount++;
      if (issue.severity === 'high') locationMap[key].highCount++;
      
      locationMap[key].categories[issue.category] = 
        (locationMap[key].categories[issue.category] || 0) + 1;
    });

    return Object.values(locationMap)
      .filter(loc => loc.issues.length >= minIssueCount)
      .sort((a, b) => {
        const scoreA = a.criticalCount * 10 + a.highCount * 5 + a.issues.length;
        const scoreB = b.criticalCount * 10 + b.highCount * 5 + b.issues.length;
        return scoreB - scoreA;
      });
  };

  const hotspots = identifyHotspots();

  // Calculate risk scores
  const getRiskScore = (hotspot) => {
    return hotspot.criticalCount * 10 + hotspot.highCount * 5 + hotspot.issues.length;
  };

  const getRiskLevel = (score) => {
    if (score >= 50) return 'critical';
    if (score >= 30) return 'high';
    if (score >= 15) return 'medium';
    return 'low';
  };

  return (
    <div className={styles.hotspotsPage}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div className={styles.headerContent}>
          <div className={styles.breadcrumb}>
            <Link to="/admin">Admin Portal</Link>
            <span className={styles.separator}>/</span>
            <span>Hotspots Analysis</span>
          </div>
          <h1 className={styles.pageTitle}>Issue Hotspot Identification & Analysis</h1>
          <p className={styles.pageDescription}>
            This analytical tool identifies geographic areas with concentrated civic issues requiring 
            urgent attention. Hotspots are calculated based on issue density, severity levels, and 
            category clustering within specific zones. Municipal officers use this data to prioritize 
            resource deployment and preventive interventions.
          </p>
          <div className={styles.metaInfo}>
            <span>Identified Hotspots: <strong>{hotspots.length}</strong></span>
            <span className={styles.divider}>•</span>
            <span>Analysis Period: <strong>{timeRange}</strong></span>
            <span className={styles.divider}>•</span>
            <span>Minimum Threshold: <strong>{minIssueCount} issues</strong></span>
          </div>
        </div>
      </div>

      {/* Analysis Controls */}
      <div className={styles.controlsPanel}>
        <div className={styles.controlsContent}>
          <div className={styles.controlsHeader}>
            <h2 className={styles.controlsTitle}>Analysis Parameters</h2>
            <p className={styles.controlsDescription}>
              Adjust these parameters to refine hotspot detection sensitivity and focus on specific timeframes or thresholds.
            </p>
          </div>

          <div className={styles.controlsGrid}>
            <div className={styles.controlGroup}>
              <label className={styles.controlLabel}>
                Time Range
                <span className={styles.controlHint}>Period for historical analysis</span>
              </label>
              <select 
                className={styles.controlSelect}
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
              >
                <option value="24hours">Last 24 Hours</option>
                <option value="7days">Last 7 Days</option>
                <option value="30days">Last 30 Days</option>
                <option value="90days">Last 90 Days</option>
                <option value="all">All Time</option>
              </select>
            </div>

            <div className={styles.controlGroup}>
              <label className={styles.controlLabel}>
                Minimum Issue Count
                <span className={styles.controlHint}>Threshold for hotspot detection</span>
              </label>
              <input
                type="number"
                className={styles.controlInput}
                min="1"
                max="50"
                value={minIssueCount}
                onChange={(e) => setMinIssueCount(parseInt(e.target.value))}
              />
            </div>

            <div className={styles.controlGroup}>
              <label className={styles.controlLabel}>
                Category Filter
                <span className={styles.controlHint}>Focus on specific issue types</span>
              </label>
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
          </div>
        </div>
      </div>

      {/* Executive Summary */}
      <div className={styles.summarySection}>
        <div className={styles.summaryContent}>
          <h2 className={styles.summaryTitle}>📊 Hotspot Analysis Summary</h2>
          <div className={styles.summaryGrid}>
            <div className={styles.summaryCard}>
              <div className={styles.summaryIcon}>🔴</div>
              <div className={styles.summaryValue}>{hotspots.filter(h => getRiskLevel(getRiskScore(h)) === 'critical').length}</div>
              <div className={styles.summaryLabel}>Critical Risk Hotspots</div>
              <div className={styles.summaryDetail}>Require immediate intervention</div>
            </div>
            <div className={styles.summaryCard}>
              <div className={styles.summaryIcon}>🟠</div>
              <div className={styles.summaryValue}>{hotspots.filter(h => getRiskLevel(getRiskScore(h)) === 'high').length}</div>
              <div className={styles.summaryLabel}>High Risk Areas</div>
              <div className={styles.summaryDetail}>Need priority attention</div>
            </div>
            <div className={styles.summaryCard}>
              <div className={styles.summaryIcon}>🟡</div>
              <div className={styles.summaryValue}>{hotspots.filter(h => getRiskLevel(getRiskScore(h)) === 'medium').length}</div>
              <div className={styles.summaryLabel}>Medium Risk Zones</div>
              <div className={styles.summaryDetail}>Monitor closely</div>
            </div>
            <div className={styles.summaryCard}>
              <div className={styles.summaryIcon}>📈</div>
              <div className={styles.summaryValue}>
                {hotspots.reduce((sum, h) => sum + h.issues.length, 0)}
              </div>
              <div className={styles.summaryLabel}>Total Issues in Hotspots</div>
              <div className={styles.summaryDetail}>Across all identified areas</div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Hotspot List */}
      <div className={styles.hotspotsSection}>
        <div className={styles.hotspotsSectionHeader}>
          <h2 className={styles.hotspotsSectionTitle}>🎯 Identified Hotspots - Detailed Analysis</h2>
          <p className={styles.hotspotsSectionDescription}>
            Each hotspot is ranked by risk score, calculated from severity distribution and issue density. 
            Higher scores indicate areas requiring more urgent resource allocation and administrative attention.
          </p>
        </div>

        <div className={styles.hotspotsList}>
          {hotspots.length > 0 ? (
            hotspots.map((hotspot, index) => {
              const riskScore = getRiskScore(hotspot);
              const riskLevel = getRiskLevel(riskScore);
              const topCategory = Object.entries(hotspot.categories)
                .sort(([,a], [,b]) => b - a)[0];

              return (
                <div key={`${hotspot.ward}-${hotspot.zone}`} className={styles.hotspotCard}>
                  <div className={styles.hotspotHeader}>
                    <div className={styles.hotspotRank}>#{index + 1}</div>
                    <div className={styles.hotspotLocation}>
                      <h3 className={styles.hotspotTitle}>{hotspot.ward}</h3>
                      <div className={styles.hotspotZone}>{hotspot.zone}</div>
                    </div>
                    <div className={`${styles.hotspotRiskBadge} ${styles[riskLevel]}`}>
                      {riskLevel.toUpperCase()} RISK
                    </div>
                  </div>

                  <div className={styles.hotspotMetrics}>
                    <div className={styles.metricGroup}>
                      <div className={styles.metricLabel}>Risk Score</div>
                      <div className={styles.metricValue}>{riskScore}</div>
                    </div>
                    <div className={styles.metricGroup}>
                      <div className={styles.metricLabel}>Total Issues</div>
                      <div className={styles.metricValue}>{hotspot.issues.length}</div>
                    </div>
                    <div className={styles.metricGroup}>
                      <div className={styles.metricLabel}>Critical</div>
                      <div className={`${styles.metricValue} ${styles.critical}`}>
                        {hotspot.criticalCount}
                      </div>
                    </div>
                    <div className={styles.metricGroup}>
                      <div className={styles.metricLabel}>High Priority</div>
                      <div className={`${styles.metricValue} ${styles.high}`}>
                        {hotspot.highCount}
                      </div>
                    </div>
                  </div>

                  <div className={styles.hotspotDetails}>
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>Dominant Category:</span>
                      <span className={styles.detailValue}>
                        {getCategoryName(topCategory[0])} ({topCategory[1]} issues)
                      </span>
                    </div>
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>Category Distribution:</span>
                      <div className={styles.categoryTags}>
                        {Object.entries(hotspot.categories).map(([cat, count]) => (
                          <span key={cat} className={styles.categoryTag}>
                            {getCategoryName(cat)}: {count}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className={styles.hotspotActions}>
                    <Link 
                      to="/admin/issues" 
                      className={styles.hotspotButton}
                    >
                      View All Issues →
                    </Link>
                    <Link 
                      to="/admin/map" 
                      className={styles.hotspotButtonSecondary}
                    >
                      View on Map
                    </Link>
                    <button className={styles.hotspotButtonSecondary}>
                      Generate Report
                    </button>
                  </div>

                  {/* Recent Issues Preview */}
                  <div className={styles.recentIssues}>
                    <div className={styles.recentIssuesTitle}>Recent Issues in This Hotspot:</div>
                    <div className={styles.recentIssuesList}>
                      {hotspot.issues.slice(0, 3).map(issue => (
                        <Link 
                          key={issue.id}
                          to={`/admin/issues/${issue.id}`}
                          className={styles.recentIssueItem}
                        >
                          <code className={styles.issueId}>{issue.id}</code>
                          <span className={styles.issueTitle}>{issue.title}</span>
                          <span className={`${styles.issueSeverity} ${styles[issue.severity]}`}>
                            {issue.severity}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className={styles.noHotspots}>
              <div className={styles.noHotspotsIcon}>✅</div>
              <div className={styles.noHotspotsTitle}>No Hotspots Detected</div>
              <div className={styles.noHotspotsText}>
                No geographic areas currently meet the threshold for hotspot classification. 
                This indicates relatively even distribution of issues across zones. Try adjusting 
                the minimum issue count to detect lower-intensity concentration areas.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recommendations Section */}
      <div className={styles.recommendationsSection}>
        <div className={styles.recommendationsBox}>
          <h3 className={styles.recommendationsTitle}>💡 Hotspot Management Recommendations</h3>
          <div className={styles.recommendationsContent}>
            <div className={styles.recommendationGroup}>
              <h4>For Critical Risk Hotspots:</h4>
              <ul>
                <li>Deploy emergency response teams immediately</li>
                <li>Escalate to senior municipal authorities</li>
                <li>Allocate additional resources and personnel</li>
                <li>Implement temporary measures while planning permanent solutions</li>
                <li>Increase monitoring frequency in surrounding areas</li>
              </ul>
            </div>
            <div className={styles.recommendationGroup}>
              <h4>For High and Medium Risk Areas:</h4>
              <ul>
                <li>Schedule systematic inspections and assessments</li>
                <li>Coordinate with relevant departments for joint action</li>
                <li>Develop targeted intervention plans</li>
                <li>Monitor trend progression to prevent escalation</li>
                <li>Engage with local community representatives</li>
              </ul>
            </div>
            <div className={styles.recommendationGroup}>
              <h4>Long-term Strategic Actions:</h4>
              <ul>
                <li>Analyze root causes of hotspot formation</li>
                <li>Implement preventive infrastructure improvements</li>
                <li>Establish early warning systems for emerging hotspots</li>
                <li>Review resource allocation patterns across zones</li>
                <li>Document and share best practices from successful interventions</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hotspots;
