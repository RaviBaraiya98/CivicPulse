import { Link } from 'react-router-dom';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import {
    dashboardStats,
    hotspotAreas,
    issuesByCategory,
    issuesTrend,
    mockIssues
} from '../../data/mockData';
import styles from './Dashboard.module.css';

/**
 * Admin Dashboard
 * Provides a comprehensive overview of civic issues for authorities
 * Designed for government officials to quickly assess and prioritize
 */
const Dashboard = () => {
  const recentIssues = mockIssues.slice(0, 5);

  return (
    <div className={styles.dashboard}>
      <div className={styles.container}>
        {/* Page Header */}
        <header className={styles.header}>
          <div>
            <h1>Dashboard</h1>
            <p className={styles.subtitle}>
              Comprehensive overview of civic issues across all regions
            </p>
          </div>
          <Link to="/admin/issues" className={styles.viewAllLink}>
            View All Issues →
          </Link>
        </header>

        {/* Key Statistics */}
        <section className={styles.statsGrid}>
          <Card variant="elevated" className={styles.statCard}>
            <div className={styles.statIcon} style={{ background: '#e3f2fd' }}>
              📊
            </div>
            <div className={styles.statContent}>
              <p className={styles.statLabel}>Total Issues</p>
              <p className={styles.statValue}>{dashboardStats.totalIssues}</p>
              <p className={styles.statTrend}>↑ {dashboardStats.monthlyReports} this month</p>
            </div>
          </Card>

          <Card variant="elevated" className={styles.statCard}>
            <div className={styles.statIcon} style={{ background: '#fff3e0' }}>
              ⏳
            </div>
            <div className={styles.statContent}>
              <p className={styles.statLabel}>Pending</p>
              <p className={styles.statValue}>{dashboardStats.pendingIssues}</p>
              <p className={styles.statTrend}>Requires attention</p>
            </div>
          </Card>

          <Card variant="elevated" className={styles.statCard}>
            <div className={styles.statIcon} style={{ background: '#e3f2fd' }}>
              🔄
            </div>
            <div className={styles.statContent}>
              <p className={styles.statLabel}>In Progress</p>
              <p className={styles.statValue}>{dashboardStats.inProgressIssues}</p>
              <p className={styles.statTrend}>Being worked on</p>
            </div>
          </Card>

          <Card variant="elevated" className={styles.statCard}>
            <div className={styles.statIcon} style={{ background: '#e8f5e9' }}>
              ✅
            </div>
            <div className={styles.statContent}>
              <p className={styles.statLabel}>Resolved</p>
              <p className={styles.statValue}>{dashboardStats.resolvedIssues}</p>
              <p className={styles.statTrend}>Successfully completed</p>
            </div>
          </Card>
        </section>

        {/* Main Content Grid */}
        <div className={styles.contentGrid}>
          {/* Left Column */}
          <div className={styles.leftColumn}>
            {/* Recent Issues */}
            <Card variant="elevated" className={styles.sectionCard}>
              <div className={styles.sectionHeader}>
                <h2>Recent Reports</h2>
                <Link to="/admin/issues" className={styles.sectionLink}>View All</Link>
              </div>
              <div className={styles.issuesList}>
                {recentIssues.map(issue => (
                  <Link 
                    key={issue.id} 
                    to={`/admin/issues/${issue.id}`}
                    className={styles.issueItem}
                  >
                    <div className={styles.issueLeft}>
                      <h3 className={styles.issueTitle}>{issue.title}</h3>
                      <p className={styles.issueLocation}>{issue.location.address}</p>
                      <div className={styles.issueMeta}>
                        <Badge variant={issue.status} size="small">
                          {issue.status}
                        </Badge>
                        <Badge variant={issue.severity} size="small">
                          {issue.severity}
                        </Badge>
                      </div>
                    </div>
                    <div className={styles.issueRight}>
                      <span className={styles.issueId}>{issue.id}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </Card>

            {/* Issues by Category */}
            <Card variant="elevated" className={styles.sectionCard}>
              <div className={styles.sectionHeader}>
                <h2>Issues by Category</h2>
              </div>
              <div className={styles.categoryChart}>
                {issuesByCategory.map(category => {
                  const maxCount = Math.max(...issuesByCategory.map(c => c.count));
                  const percentage = (category.count / maxCount) * 100;
                  
                  return (
                    <div key={category.category} className={styles.categoryRow}>
                      <span className={styles.categoryLabel}>{category.category}</span>
                      <div className={styles.categoryBar}>
                        <div 
                          className={styles.categoryFill}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                      <span className={styles.categoryCount}>{category.count}</span>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Right Column */}
          <div className={styles.rightColumn}>
            {/* Performance Metrics */}
            <Card variant="elevated" className={styles.sectionCard}>
              <div className={styles.sectionHeader}>
                <h2>Performance</h2>
              </div>
              <div className={styles.metricsGrid}>
                <div className={styles.metricItem}>
                  <p className={styles.metricLabel}>Avg. Resolution Time</p>
                  <p className={styles.metricValue}>{dashboardStats.avgResolutionTime}</p>
                </div>
                <div className={styles.metricItem}>
                  <p className={styles.metricLabel}>Citizen Satisfaction</p>
                  <p className={styles.metricValue}>{dashboardStats.citizenSatisfaction}%</p>
                </div>
              </div>
            </Card>

            {/* Hotspot Areas */}
            <Card variant="elevated" className={styles.sectionCard}>
              <div className={styles.sectionHeader}>
                <h2>Hotspot Areas</h2>
                <span className={styles.sectionSubtext}>High-priority regions</span>
              </div>
              <div className={styles.hotspotList}>
                {hotspotAreas.slice(0, 6).map(area => (
                  <div key={area.ward} className={styles.hotspotItem}>
                    <div className={styles.hotspotInfo}>
                      <span className={styles.hotspotWard}>{area.ward}</span>
                      <span className={styles.hotspotCount}>{area.issues} issues</span>
                    </div>
                    <Badge 
                      variant={
                        area.status === 'high' ? 'error' : 
                        area.status === 'medium' ? 'warning' : 
                        'success'
                      }
                      size="small"
                    >
                      {area.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>

            {/* Trend Chart Placeholder */}
            <Card variant="elevated" className={styles.sectionCard}>
              <div className={styles.sectionHeader}>
                <h2>Issue Trends</h2>
                <span className={styles.sectionSubtext}>Last 6 months</span>
              </div>
              <div className={styles.trendChart}>
                <div className={styles.trendPlaceholder}>
                  <span className={styles.chartIcon}>📈</span>
                  <p>Trend visualization</p>
                  <div className={styles.trendData}>
                    {issuesTrend.map((data, index) => (
                      <div key={index} className={styles.trendMonth}>
                        <span className={styles.monthLabel}>{data.month}</span>
                        <div className={styles.trendBars}>
                          <div 
                            className={styles.trendBar} 
                            style={{ 
                              height: `${(data.reported / 60) * 100}px`,
                              background: '#2196f3'
                            }}
                          ></div>
                          <div 
                            className={styles.trendBar}
                            style={{ 
                              height: `${(data.resolved / 60) * 100}px`,
                              background: '#66bb6a'
                            }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className={styles.trendLegend}>
                    <span><span className={styles.legendDot} style={{ background: '#2196f3' }}></span>Reported</span>
                    <span><span className={styles.legendDot} style={{ background: '#66bb6a' }}></span>Resolved</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Map Placeholder */}
        <Card variant="elevated" className={styles.mapCard}>
          <div className={styles.sectionHeader}>
            <h2>Issue Heatmap</h2>
            <span className={styles.sectionSubtext}>Geographic distribution of issues</span>
          </div>
          <div className={styles.mapPlaceholder}>
            <span className={styles.mapIcon}>🗺️</span>
            <p>Interactive map showing issue locations and density</p>
            <p className={styles.mapHint}>Darker areas indicate higher issue concentration</p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
