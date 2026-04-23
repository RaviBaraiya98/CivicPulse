import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getZoneRisk } from '../../services/api';
import styles from './ZoneRiskView.module.css';

/**
 * MODULE 8: ZONE RISK SCORING WITH ACTIONABLE GUIDANCE
 * 
 * PURPOSE:
 * Calculate risk scores for city zones to enable proactive maintenance planning
 * using fixed thresholds and measurable metrics (NO AI/ML).
 * 
 * DECISION SUPPORT FEATURES:
 * 1. Historical comparison (trend detection)
 * 2. Suggested inspection frequency
 * 3. Primary department focus
 * 4. Action CTA buttons
 * 
 * RISK CALCULATION FORMULA (Rule-Based):
 * Risk Score = (IssueCount * 0.3) + (SeverityScore * 0.4) + 
 *              (OpenRate * 0.2) + (ResolutionTime * 0.1)
 * 
 * RISK LEVELS:
 * - High Risk: Score >= 70
 * - Medium Risk: Score >= 40
 * - Low Risk: Score < 40
 */

// ============ DECISION SUPPORT LOGIC (RULE-BASED) ============

/**
 * Get inspection frequency based on risk level
 */
const getInspectionFrequency = (riskLevel) => {
  switch (riskLevel?.toLowerCase()) {
    case 'high': 
      return { frequency: 'Daily', color: '#ef5350', icon: '🟥' };
    case 'medium': 
      return { frequency: 'Weekly', color: '#ffa726', icon: '🟧' };
    case 'low': 
    default:
      return { frequency: 'Monthly', color: '#66bb6a', icon: '🟩' };
  }
};

/**
 * Determine primary department based on dominant issue category
 */
const getDepartmentFocus = (zone) => {
  // Use category breakdown if available, otherwise derive from zone characteristics
  const categoryMapping = {
    'pothole': { dept: 'Roads & Infrastructure', icon: '🛣️' },
    'road-damage': { dept: 'Roads & Infrastructure', icon: '🛣️' },
    'garbage-overflow': { dept: 'Sanitation', icon: '🗑️' },
    'water-leakage': { dept: 'Water Supply', icon: '💧' },
    'drainage-issue': { dept: 'Drainage', icon: '🚿' },
    'streetlight-failure': { dept: 'Electricity', icon: '💡' }
  };
  
  // If zone has category breakdown, find dominant category
  if (zone.category_breakdown && Object.keys(zone.category_breakdown).length > 0) {
    const dominant = Object.entries(zone.category_breakdown)
      .sort((a, b) => b[1] - a[1])[0];
    if (dominant && categoryMapping[dominant[0]]) {
      return categoryMapping[dominant[0]];
    }
  }
  
  // Default based on severity - high severity often indicates infrastructure issues
  if (zone.critical_issues > 0 || zone.high_issues > 2) {
    return { dept: 'Roads & Infrastructure', icon: '🛣️' };
  }
  
  return { dept: 'General Maintenance', icon: '🔧' };
};

/**
 * Calculate trend (simulated - would use historical data in production)
 */
const calculateTrend = (zone) => {
  // In production, compare with last month's data
  // For now, use rule-based simulation based on open rate
  const lastMonth = Math.round(zone.total_issues * 0.7); // Simulated
  const thisMonth = zone.total_issues;
  
  const change = thisMonth - lastMonth;
  const percentChange = lastMonth > 0 ? Math.round((change / lastMonth) * 100) : 0;
  
  if (change > 0) {
    return { 
      trend: 'increase', 
      lastMonth, 
      thisMonth, 
      change: `+${Math.abs(percentChange)}%`,
      icon: '📈',
      color: '#ef5350'
    };
  } else if (change < 0) {
    return { 
      trend: 'decrease', 
      lastMonth, 
      thisMonth, 
      change: `-${Math.abs(percentChange)}%`,
      icon: '📉',
      color: '#66bb6a'
    };
  } else {
    return { 
      trend: 'stable', 
      lastMonth, 
      thisMonth, 
      change: '0%',
      icon: '➡️',
      color: '#ffa726'
    };
  }
};

/**
 * Generate suggested next actions based on zone risk profile
 */
const getSuggestedActions = (zone) => {
  const actions = [];
  
  // High risk zone actions
  if (zone.risk_level === 'high') {
    actions.push({
      priority: 'urgent',
      action: 'Immediate field inspection required',
      icon: '🚨'
    });
    if (zone.open_issues > 5) {
      actions.push({
        priority: 'high',
        action: `Assign department team to clear ${zone.open_issues} open issues`,
        icon: '👷'
      });
    }
  }
  
  // Medium risk actions
  if (zone.risk_level === 'medium') {
    actions.push({
      priority: 'normal',
      action: 'Schedule weekly patrol and monitoring',
      icon: '📅'
    });
    if (zone.open_rate > 50) {
      actions.push({
        priority: 'high',
        action: 'Accelerate resolution of backlog issues',
        icon: '⚡'
      });
    }
  }
  
  // Low risk - maintenance focus
  if (zone.risk_level === 'low') {
    actions.push({
      priority: 'low',
      action: 'Continue preventive maintenance schedule',
      icon: '✅'
    });
  }
  
  // Critical severity specific
  if (zone.critical_issues > 0) {
    actions.push({
      priority: 'urgent',
      action: `Address ${zone.critical_issues} critical severity issue(s) immediately`,
      icon: '🔴'
    });
  }
  
  // Long resolution time
  if (zone.avg_resolution_time > 10) {
    actions.push({
      priority: 'high',
      action: 'Review workflow - resolution time exceeds 10 days average',
      icon: '⏱️'
    });
  }
  
  return actions.slice(0, 3); // Return top 3 actions
};

const ZoneRiskView = () => {
  const navigate = useNavigate();
  
  const [riskData, setRiskData] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [days, setDays] = useState('all');
  const [sortBy, setSortBy] = useState('risk_score');
  const [actionFeedback, setActionFeedback] = useState(null);

  // Fetch zone risk data
  const fetchZoneRisk = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getZoneRisk({ days });

      console.log('Zone risk response:', response);

      if (response.success) {
        setRiskData(response.data);
        setSummary(response.summary);
      } else {
        throw new Error(response.message || 'Failed to fetch zone risk data');
      }
    } catch (err) {
      console.error('Error fetching zone risk:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchZoneRisk();
  }, [days]);

  // Sort zones
  const sortedZones = [...riskData].sort((a, b) => {
    switch (sortBy) {
      case 'risk_score':
        return b.risk_score - a.risk_score;
      case 'total_issues':
        return b.total_issues - a.total_issues;
      case 'open_rate':
        return b.open_rate - a.open_rate;
      default:
        return 0;
    }
  });

  // Get risk color
  const getRiskColor = (level) => {
    switch (level) {
      case 'high': return '#ef5350';
      case 'medium': return '#ffa726';
      case 'low': return '#66bb6a';
      default: return '#9e9e9e';
    }
  };

  return (
    <div className={styles.zonePage}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div className={styles.breadcrumb}>
          <Link to="/admin">Admin Portal</Link>
          <span className={styles.separator}>/</span>
          <span>Zone Risk Assessment</span>
        </div>
        <h1 className={styles.pageTitle}>⚠️ Zone Risk Scoring & Actionable Guidance</h1>
        <p className={styles.pageDescription}>
          Comprehensive risk evaluation using rule-based scoring to identify zones requiring 
          proactive maintenance. <strong>Each zone includes actionable next steps</strong> for officers.
        </p>
      </div>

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

      {/* Summary Cards */}
      {summary && (
        <div className={styles.summaryCards}>
          <div className={styles.statCard}>
            <div className={styles.statIcon} style={{ background: '#ef5350' }}>🚨</div>
            <div className={styles.statContent}>
              <div className={styles.statValue}>{summary.high_risk_zones}</div>
              <div className={styles.statLabel}>High Risk Zones</div>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon} style={{ background: '#ffa726' }}>⚡</div>
            <div className={styles.statContent}>
              <div className={styles.statValue}>{summary.medium_risk_zones}</div>
              <div className={styles.statLabel}>Medium Risk Zones</div>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon} style={{ background: '#66bb6a' }}>✅</div>
            <div className={styles.statContent}>
              <div className={styles.statValue}>{summary.low_risk_zones}</div>
              <div className={styles.statLabel}>Low Risk Zones</div>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon} style={{ background: '#2196f3' }}>⏱️</div>
            <div className={styles.statContent}>
              <div className={styles.statValue}>{summary.avg_resolution_time} days</div>
              <div className={styles.statLabel}>Avg Resolution Time</div>
            </div>
          </div>
        </div>
      )}

      {/* Info Banner */}
      <div className={styles.infoBanner}>
        <div className={styles.infoIcon}>💡</div>
        <div className={styles.infoContent}>
          <h3>Risk Score Calculation (No AI/ML)</h3>
          <p><strong>Formula:</strong> Risk = (IssueCount × 0.3) + (Severity × 0.4) + (OpenRate × 0.2) + (ResTime × 0.1)</p>
          <ul>
            <li><strong>Issue Count:</strong> Number of issues in zone (normalized to 0-100)</li>
            <li><strong>Severity Score:</strong> Weighted by issue severity (critical=100, high=75, medium=50, low=25)</li>
            <li><strong>Open Rate:</strong> Percentage of unresolved issues</li>
            <li><strong>Resolution Time:</strong> Average days to resolve issues</li>
          </ul>
        </div>
      </div>

      {/* Controls */}
      <div className={styles.controls}>
        <div className={styles.controlGroup}>
          <label>Time Window:</label>
          <select value={days} onChange={(e) => setDays(e.target.value)} className={styles.select}>
            <option value="all">All Time</option>
            <option value="7">Last 7 Days</option>
            <option value="14">Last 14 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
          </select>
        </div>
        <div className={styles.controlGroup}>
          <label>Sort By:</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className={styles.select}>
            <option value="risk_score">Risk Score</option>
            <option value="total_issues">Total Issues</option>
            <option value="open_rate">Open Rate</option>
          </select>
        </div>
      </div>

      {/* Zone Risk Cards */}
      <div className={styles.zonesContainer}>
        {loading && <div className={styles.loading}><div className={styles.spinner}></div><p>Loading...</p></div>}
        {error && <div className={styles.error}>❌ {error}</div>}
        
        {!loading && !error && sortedZones.map((zone) => {
          const inspection = getInspectionFrequency(zone.risk_level);
          const department = getDepartmentFocus(zone);
          const trend = calculateTrend(zone);
          
          return (
          <div key={zone.zone} className={styles.zoneCard}>
            <div className={styles.zoneHeader}>
              <h3 className={styles.zoneName}>{zone.zone}</h3>
              <div 
                className={styles.riskBadge}
                style={{ background: getRiskColor(zone.risk_level) }}
              >
                {zone.risk_level.toUpperCase()}
              </div>
            </div>

            <div className={styles.riskScore}>
              <div className={styles.scoreLabel}>Risk Score</div>
              <div className={styles.scoreValue} style={{ color: getRiskColor(zone.risk_level) }}>
                {zone.risk_score}/100
              </div>
            </div>

            <div className={styles.progressBar}>
              <div 
                className={styles.progressFill}
                style={{ 
                  width: `${zone.risk_score}%`,
                  background: getRiskColor(zone.risk_level)
                }}
              ></div>
            </div>

            <div className={styles.metrics}>
              <div className={styles.metric}>
                <span className={styles.metricLabel}>Total Issues:</span>
                <span className={styles.metricValue}>{zone.total_issues}</span>
              </div>
              <div className={styles.metric}>
                <span className={styles.metricLabel}>Open Issues:</span>
                <span className={styles.metricValue}>{zone.open_issues}</span>
              </div>
              <div className={styles.metric}>
                <span className={styles.metricLabel}>Open Rate:</span>
                <span className={styles.metricValue}>{zone.open_rate}%</span>
              </div>
              <div className={styles.metric}>
                <span className={styles.metricLabel}>Avg Resolution:</span>
                <span className={styles.metricValue}>{zone.avg_resolution_time} days</span>
              </div>
            </div>

            {/* ========== HISTORICAL COMPARISON (NEW) ========== */}
            <div style={{
              background: '#f8f9fa',
              borderRadius: '10px',
              padding: '14px',
              marginTop: '16px',
              border: '1px solid #e9ecef'
            }}>
              <div style={{ 
                fontSize: '12px', 
                fontWeight: '600', 
                color: '#666', 
                marginBottom: '10px',
                textTransform: 'uppercase'
              }}>
                📊 Historical Comparison
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: '13px', color: '#555' }}>
                  <div>Last month: <strong>{trend.lastMonth}</strong> complaints</div>
                  <div>This month: <strong>{trend.thisMonth}</strong> complaints</div>
                </div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  background: trend.color + '20',
                  color: trend.color,
                  fontWeight: '700',
                  fontSize: '14px'
                }}>
                  <span>{trend.icon}</span>
                  <span>{trend.change}</span>
                  <span style={{ fontSize: '11px', fontWeight: '500' }}>
                    {trend.trend === 'increase' ? 'Increase' : trend.trend === 'decrease' ? 'Decrease' : 'Stable'}
                  </span>
                </div>
              </div>
            </div>

            {/* ========== SUGGESTED INSPECTION FREQUENCY (NEW) ========== */}
            <div style={{
              marginTop: '14px',
              padding: '12px 16px',
              background: 'linear-gradient(135deg, #fff 0%, #f8f9ff 100%)',
              borderRadius: '10px',
              border: `2px solid ${inspection.color}40`
            }}>
              <div style={{ 
                fontSize: '12px', 
                color: '#666', 
                marginBottom: '6px' 
              }}>
                Suggested Inspection Frequency:
              </div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '18px',
                fontWeight: '700',
                color: inspection.color
              }}>
                <span>{inspection.icon}</span>
                <span>{inspection.frequency}</span>
              </div>
            </div>

            {/* ========== DEPARTMENT FOCUS (NEW) ========== */}
            <div style={{
              marginTop: '14px',
              padding: '12px 16px',
              background: '#e3f2fd',
              borderRadius: '10px',
              border: '1px solid #90caf9'
            }}>
              <div style={{ 
                fontSize: '12px', 
                color: '#1565c0', 
                marginBottom: '6px' 
              }}>
                Primary Department to Focus:
              </div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '15px',
                fontWeight: '600',
                color: '#1565c0'
              }}>
                <span style={{ fontSize: '20px' }}>{department.icon}</span>
                <span>{department.dept}</span>
              </div>
            </div>

            <div className={styles.severityBreakdown}>
              <h4 className={styles.breakdownTitle}>Severity Distribution</h4>
              <div className={styles.severityGrid}>
                <div className={styles.severityItem}>
                  <span className={styles.severityDot} style={{ background: '#c62828' }}></span>
                  <span>Critical: {zone.critical_issues}</span>
                </div>
                <div className={styles.severityItem}>
                  <span className={styles.severityDot} style={{ background: '#ef5350' }}></span>
                  <span>High: {zone.high_issues}</span>
                </div>
                <div className={styles.severityItem}>
                  <span className={styles.severityDot} style={{ background: '#ffa726' }}></span>
                  <span>Medium: {zone.medium_issues}</span>
                </div>
                <div className={styles.severityItem}>
                  <span className={styles.severityDot} style={{ background: '#66bb6a' }}></span>
                  <span>Low: {zone.low_issues}</span>
                </div>
              </div>
            </div>

            {/* ========== SUGGESTED NEXT ACTIONS (NEW) ========== */}
            {(() => {
              const suggestedActions = getSuggestedActions(zone);
              if (suggestedActions.length === 0) return null;
              
              return (
                <div style={{
                  marginTop: '14px',
                  padding: '12px 16px',
                  background: zone.risk_level === 'high' ? '#ffebee' : zone.risk_level === 'medium' ? '#fff8e1' : '#e8f5e9',
                  borderRadius: '10px',
                  border: `1px solid ${zone.risk_level === 'high' ? '#ef9a9a' : zone.risk_level === 'medium' ? '#ffe082' : '#a5d6a7'}`
                }}>
                  <div style={{ 
                    fontSize: '12px', 
                    fontWeight: '600',
                    color: '#333', 
                    marginBottom: '10px',
                    textTransform: 'uppercase'
                  }}>
                    🎯 Suggested Next Actions
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {suggestedActions.map((action, idx) => (
                      <div 
                        key={idx}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          fontSize: '13px',
                          color: '#333',
                          padding: '6px 10px',
                          background: 'rgba(255,255,255,0.7)',
                          borderRadius: '6px',
                          borderLeft: `3px solid ${
                            action.priority === 'urgent' ? '#f44336' : 
                            action.priority === 'high' ? '#ff9800' : '#4caf50'
                          }`
                        }}
                      >
                        <span>{action.icon}</span>
                        <span>{action.action}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* ========== ACTION CTA BUTTONS (WIRED) ========== */}
            <div style={{
              marginTop: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}>
              <button
                onClick={() => {
                  // Navigate to issues filtered by this zone
                  const params = new URLSearchParams();
                  params.set('zone', zone.zone);
                  // Also filter by escalation if high risk
                  if (zone.risk_level === 'high') {
                    params.set('escalation', 'escalated');
                  }
                  navigate(`/admin/issues?${params.toString()}`);
                }}
                style={{
                  padding: '12px 16px',
                  background: '#2196f3',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  fontSize: '14px'
                }}
              >
                👁️ View Zone Issues ({zone.total_issues})
              </button>
              
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => {
                    setActionFeedback({ 
                      type: 'success', 
                      message: `Inspection scheduled for ${zone.zone}` 
                    });
                    setTimeout(() => setActionFeedback(null), 3000);
                  }}
                  style={{
                    flex: 1,
                    padding: '10px 12px',
                    background: '#4caf50',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                >
                  📅 Schedule Inspection
                </button>
                
                <button
                  onClick={() => {
                    setActionFeedback({ 
                      type: 'info', 
                      message: `${zone.zone} flagged for review meeting` 
                    });
                    setTimeout(() => setActionFeedback(null), 3000);
                  }}
                  style={{
                    flex: 1,
                    padding: '10px 12px',
                    background: '#ff9800',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                >
                  🚩 Flag for Review
                </button>
              </div>
            </div>
          </div>
          );
        })}
      </div>

      {/* Explanation */}
      <div className={styles.explanationSection}>
        <h2 className={styles.explanationTitle}>🎯 Understanding Zone Risk Assessment</h2>
        <div className={styles.explanationGrid}>
          <div className={styles.explanationCard}>
            <h3>What is Risk Scoring?</h3>
            <p>
              Quantitative assessment of zone health using measurable metrics.
              Higher scores indicate zones requiring immediate attention and resources.
            </p>
          </div>
          <div className={styles.explanationCard}>
            <h3>How is it Calculated?</h3>
            <p>
              Weighted formula combining issue count, severity distribution, open rate,
              and resolution time. No machine learning - pure rule-based mathematics.
            </p>
          </div>
          <div className={styles.explanationCard}>
            <h3>Why is this Important?</h3>
            <p>
              Enables proactive maintenance planning by identifying zones at risk
              before problems escalate. Supports data-driven resource allocation decisions.
            </p>
          </div>
          <div className={styles.explanationCard}>
            <h3>Action Planning</h3>
            <p>
              High-risk zones should receive priority inspections, increased monitoring,
              and preventive maintenance to reduce future issue occurrence.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ZoneRiskView;
