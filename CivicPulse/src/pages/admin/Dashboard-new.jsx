import { Link } from 'react-router-dom';
import styles from './Dashboard-new.module.css';

/**
 * Admin Control Center - Navigation & Orientation Hub
 * 
 * PURPOSE: Router page for all admin features
 * NOT a working dashboard - just helps admins navigate to where they need to work
 */
const Dashboard = () => {
  const today = new Date().toLocaleDateString('en-US', { 
    day: '2-digit',
    month: 'short', 
    year: 'numeric'
  });

  return (
    <div className={styles.controlCenter}>
      {/* Page Header */}
      <header className={styles.header}>
        <h1 className={styles.title}>Municipal Control Center</h1>
        <p className={styles.welcome}>
          Welcome to CivicPulse. Use this system to review, manage, and resolve 
          citizen-reported civic issues across all zones.
        </p>
        <div className={styles.systemInfo}>
          <span className={styles.status}>System Status: <strong>Operational</strong></span>
          <span className={styles.divider}>•</span>
          <span className={styles.date}>Date: {today}</span>
        </div>
      </header>

      <section className={styles.visualSection}>
        <div className={styles.visualIntro}>
          <span className={styles.visualTag}>City Intelligence Layer</span>
          <h2 className={styles.visualTitle}>A powerful command overview for fast municipal response</h2>
          <p className={styles.visualDescription}>
            Track city-wide issue flow, detect recurring risk pockets, and jump directly to action modules.
            This overview keeps all your operational routes in one place.
          </p>
          <div className={styles.visualActions}>
            <Link to="/admin/issues" className={styles.visualButtonPrimary}>Go to Issue Queue</Link>
            <Link to="/admin/map" className={styles.visualButtonSecondary}>Open Live City Map</Link>
          </div>
        </div>

        <div className={styles.visualCanvas}>
          <div className={styles.canvasRingOne}></div>
          <div className={styles.canvasRingTwo}></div>
          <div className={styles.canvasRingThree}></div>
          <div className={styles.canvasNodeA}>📍</div>
          <div className={styles.canvasNodeB}>🔥</div>
          <div className={styles.canvasNodeC}>📊</div>
          <div className={styles.canvasNodeD}>⚠️</div>
          <div className={styles.canvasCenter}>Live Ops</div>
        </div>
      </section>

      <section className={styles.metricsStrip}>
        <article className={styles.metricCard}>
          <div className={styles.metricLabel}>Action Readiness</div>
          <div className={styles.metricValue}>High</div>
          <div className={styles.metricHint}>Modules connected and operational</div>
        </article>
        <article className={styles.metricCard}>
          <div className={styles.metricLabel}>Response Surfaces</div>
          <div className={styles.metricValue}>8</div>
          <div className={styles.metricHint}>Issue, map, hotspot, clusters, risk, reports and more</div>
        </article>
        <article className={styles.metricCard}>
          <div className={styles.metricLabel}>Monitoring Scope</div>
          <div className={styles.metricValue}>City-wide</div>
          <div className={styles.metricHint}>Cross-zone visibility for planners and officers</div>
        </article>
      </section>

      {/* Feature Navigation Grid */}
      <section className={styles.navigationSection}>
        <h2 className={styles.sectionTitle}>What You Can Do</h2>
        <p className={styles.sectionDescription}>
          Select a module to begin your administrative work
        </p>

        <div className={styles.navigationGrid}>
          {/* Issue Management */}
          <Link to="/admin/issues" className={styles.navCard}>
            <div className={styles.navIcon}>📋</div>
            <h3 className={styles.navTitle}>Issue Management</h3>
            <p className={styles.navDescription}>
              View and manage all reported civic issues
            </p>
            <span className={styles.navAction}>Open Issue Management →</span>
          </Link>

          {/* Map View */}
          <Link to="/admin/map" className={styles.navCard}>
            <div className={styles.navIcon}>🗺️</div>
            <h3 className={styles.navTitle}>City Map View</h3>
            <p className={styles.navDescription}>
              Explore all reported issues on an interactive city map
            </p>
            <span className={styles.navAction}>Open Map View →</span>
          </Link>

          {/* Hotspots */}
          <Link to="/admin/hotspots" className={styles.navCard}>
            <div className={styles.navIcon}>🔥</div>
            <h3 className={styles.navTitle}>Hotspot Detection</h3>
            <p className={styles.navDescription}>
              Identify high-density problem areas across zones
            </p>
            <span className={styles.navAction}>Open Hotspots →</span>
          </Link>

          {/* Analytics */}
          <Link to="/admin/analytics" className={styles.navCard}>
            <div className={styles.navIcon}>📈</div>
            <h3 className={styles.navTitle}>Analytics & Trends</h3>
            <p className={styles.navDescription}>
              Analyze complaints by category, zone, and time
            </p>
            <span className={styles.navAction}>Open Analytics →</span>
          </Link>

          {/* Clusters */}
          <Link to="/admin/clusters" className={styles.navCard}>
            <div className={styles.navIcon}>🔍</div>
            <h3 className={styles.navTitle}>Issue Clustering</h3>
            <p className={styles.navDescription}>
              View recurring issue clusters based on location and time
            </p>
            <span className={styles.navAction}>Open Clusters →</span>
          </Link>

          {/* Zone Risk */}
          <Link to="/admin/zone-risk" className={styles.navCard}>
            <div className={styles.navIcon}>⚠️</div>
            <h3 className={styles.navTitle}>Zone Risk Monitoring</h3>
            <p className={styles.navDescription}>
              Review zone-wise risk levels for preventive planning
            </p>
            <span className={styles.navAction}>Open Zone Risk →</span>
          </Link>

          {/* Reports - Official Audit Reports */}
          <Link to="/admin/reports" className={styles.navCard}>
            <div className={styles.navIcon}>📊</div>
            <h3 className={styles.navTitle}>Audit & Reports</h3>
            <p className={styles.navDescription}>
              Generate official monthly reports with SLA tracking
            </p>
            <span className={styles.navAction}>Open Reports →</span>
          </Link>

          {/* Create Admin */}
          <Link to="/admin/create-admin" className={styles.navCard}>
            <div className={styles.navIcon}>👤</div>
            <h3 className={styles.navTitle}>Create Admin Account</h3>
            <p className={styles.navDescription}>
              Add new admin users to the system (Admin only)
            </p>
            <span className={styles.navAction}>Create Admin →</span>
          </Link>
        </div>
      </section>

      <section className={styles.showcaseSection}>
        <div className={styles.showcasePanelPrimary}>
          <h3 className={styles.showcaseTitle}>Live Operational Flow</h3>
          <p className={styles.showcaseText}>
            Move from complaints to map analysis, recurring detection, and official report generation
            in one continuous officer workflow.
          </p>
          <div className={styles.showcaseFlow}>
            <span>Issues</span>
            <span>→</span>
            <span>Map</span>
            <span>→</span>
            <span>Hotspots</span>
            <span>→</span>
            <span>Reports</span>
          </div>
        </div>
        <div className={styles.showcasePanelSecondary}>
          <h3 className={styles.showcaseTitle}>Decision Support Layer</h3>
          <p className={styles.showcaseText}>
            Use clusters and zone risk to prioritize durable infrastructure fixes over repeated temporary actions.
          </p>
          <Link to="/admin/zone-risk" className={styles.showcaseLink}>Open Zone Risk Monitoring</Link>
        </div>
      </section>

      {/* Guidance Section */}
      <section className={styles.guidanceSection}>
        <h2 className={styles.guidanceTitle}>Recommended Workflow</h2>
        <ol className={styles.workflowList}>
          <li>Start with <strong>Issue Management</strong> to review new complaints</li>
          <li>Use <strong>Map View</strong> to understand geographic distribution</li>
          <li>Analyze <strong>Hotspots</strong> and <strong>Clusters</strong> for recurring issues</li>
          <li>Monitor <strong>Zone Risk</strong> for preventive action</li>
          <li>Generate <strong>Reports</strong> for monthly auditing and compliance</li>
        </ol>
      </section>

      <section className={styles.bottomHeroSection}>
        <div className={styles.bottomHeroContent}>
          <h2 className={styles.bottomHeroTitle}>Build a smarter, cleaner and safer city with data-backed action</h2>
          <p className={styles.bottomHeroText}>
            Keep this control center as your launchpad for daily operations, strategic planning,
            and transparent civic governance.
          </p>
          <div className={styles.bottomHeroActions}>
            <Link to="/admin/analytics" className={styles.bottomHeroPrimary}>Enter Analytics</Link>
            <Link to="/admin/reports" className={styles.bottomHeroSecondary}>Generate Audit Reports</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
