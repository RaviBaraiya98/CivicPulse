import { useEffect, useState } from 'react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import styles from './Home.module.css';

/**
 * Homepage - The main entry point for CivicPulse
 * Long, scroll-driven, story-based design that progressively reveals features
 * This is NOT a static landing page - it's an interactive product experience
 */
const Home = () => {
  const [activeFeature, setActiveFeature] = useState('report');
  const [scrollProgress, setScrollProgress] = useState(0);

  // Track scroll progress for animations
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      const currentScroll = window.scrollY;
      setScrollProgress((currentScroll / totalScroll) * 100);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className={styles.home}>
      <div className={styles.ambientBackdrop}>
        <span className={styles.blobOne}></span>
        <span className={styles.blobTwo}></span>
        <span className={styles.blobThree}></span>
        <span className={styles.blobFour}></span>
      </div>

      <div className={styles.progressRail}>
        <div className={styles.progressValue} style={{ width: `${Math.min(scrollProgress, 100)}%` }}></div>
      </div>

      {/* Hero Section - Full viewport, strong value proposition */}
      <section className={styles.hero}>
        <div className={styles.heroGrid}>
          <div className={styles.heroContent}>
            <span className={styles.heroTag}>Smart Civic Operations Platform</span>
            <h1 className={styles.heroTitle}>
              Transform civic complaints into
              <span className={styles.highlight}> visible city action</span>
            </h1>
            <p className={styles.heroSubtitle}>
              CivicPulse enables citizens and authorities to collaborate on issue reporting,
              escalation, and resolution with transparency, speed, and location intelligence.
            </p>
            <div className={styles.heroCTA}>
              <Button to="/report" variant="primary" size="large">
                Report an Issue
              </Button>
              <Button to="/track" variant="outline" size="large">
                Track Issue Status
              </Button>
            </div>
            <div className={styles.heroStats}>
              <div className={styles.heroStatCard}>
                <span className={styles.heroStatLabel}>Response Visibility</span>
                <span className={styles.heroStatValue}>End-to-end</span>
              </div>
              <div className={styles.heroStatCard}>
                <span className={styles.heroStatLabel}>Issue Monitoring</span>
                <span className={styles.heroStatValue}>Real-time</span>
              </div>
              <div className={styles.heroStatCard}>
                <span className={styles.heroStatLabel}>City Analytics</span>
                <span className={styles.heroStatValue}>Actionable</span>
              </div>
            </div>
          </div>

          <div className={styles.heroVisual}>
            <div className={styles.heroIllustration}>
              <div className={styles.mapLayer}></div>
              <div className={styles.mapLayerSecondary}></div>
              <div className={styles.mapGlow}></div>
              <span className={styles.heroIcon}>🏙️</span>
              <div className={styles.pulseRing}></div>
              <div className={styles.pulseRing} style={{ animationDelay: '0.9s' }}></div>
              <div className={styles.pulseRing} style={{ animationDelay: '1.8s' }}></div>
              <div className={styles.floatingNodeA}>📍</div>
              <div className={styles.floatingNodeB}>⚠️</div>
              <div className={styles.floatingNodeC}>🔥</div>
              <div className={styles.floatingNodeD}>📊</div>
            </div>
          </div>
        </div>
        <div className={styles.scrollIndicator}>
          <span>Scroll to explore</span>
          <div className={styles.scrollArrow}>↓</div>
        </div>
      </section>

      <section className={styles.trustStrip}>
        <div className={styles.container}>
          <div className={styles.trustItems}>
            <div className={styles.trustItem}>🔎 City-wide issue visibility</div>
            <div className={styles.trustItem}>🛰️ Location-based intelligence</div>
            <div className={styles.trustItem}>⚡ Faster public response workflows</div>
            <div className={styles.trustItem}>📌 Transparent tracking for citizens</div>
          </div>
        </div>
      </section>

      <section className={styles.immersiveShowcase}>
        <div className={styles.container}>
          <div className={styles.showcaseGrid}>
            <div className={styles.showcaseNarrative}>
              <span className={styles.showcaseTag}>Next-Gen Civic Interface</span>
              <h2>Designed like a modern operations center, built for real public service</h2>
              <p>
                CivicPulse combines elegant citizen reporting with deep administrative visibility.
                Officers can move from incoming complaints to risk detection and policy-ready reports
                through one connected experience.
              </p>
              <div className={styles.showcaseActions}>
                <Button to="/report" variant="primary" size="large">Start Reporting</Button>
                <Button to="/admin" variant="outline" size="large">Open Admin Portal</Button>
              </div>
            </div>

            <div className={styles.showcaseVisualBoard}>
              <div className={styles.visualPanelLarge}>
                <div className={styles.visualPanelTitle}>📍 Live Issue Layer</div>
                <div className={styles.visualPanelMeta}>Geo-mapped incidents • smart grouping • severity markers</div>
                <div className={styles.visualPulseTrack}></div>
              </div>
              <div className={styles.visualPanelRow}>
                <div className={styles.visualPanelSmall}>🔥 Hotspot Prediction</div>
                <div className={styles.visualPanelSmall}>⚠️ SLA Risk Signals</div>
              </div>
              <div className={styles.visualPanelTicker}>City Intelligence • Escalation Alerts • Resolution Confidence • Department Performance</div>
            </div>
          </div>
        </div>
      </section>

      {/* Capability Snapshot - Quick overview of what CivicPulse does */}
      <section className={styles.capabilities}>
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>How CivicPulse Works</h2>
          <p className={styles.sectionSubtitle}>
            A unified lifecycle from complaint registration to evidence-based resolution.
          </p>
          <div className={styles.capabilityGrid}>
            <Card hoverable className={styles.capabilityCard}>
              <div className={styles.capabilityIcon}>📸</div>
              <h3>Report Issues</h3>
              <p>Spot a problem? Take a photo, add details, and report it instantly. No account needed.</p>
            </Card>
            <Card hoverable className={styles.capabilityCard}>
              <div className={styles.capabilityIcon}>🗺️</div>
              <h3>Track Progress</h3>
              <p>Follow your issue from report to resolution with real-time status updates.</p>
            </Card>
            <Card hoverable className={styles.capabilityCard}>
              <div className={styles.capabilityIcon}>⚡</div>
              <h3>Faster Resolution</h3>
              <p>Authorities see issues instantly, prioritize by severity, and take action faster.</p>
            </Card>
            <Card hoverable className={styles.capabilityCard}>
              <div className={styles.capabilityIcon}>📊</div>
              <h3>Data-Driven Insights</h3>
              <p>Identify patterns, hotspots, and trends to prevent future issues.</p>
            </Card>
          </div>
        </div>
      </section>

      {/* Scroll Storytelling Section - Reveals features progressively */}
      <section className={styles.storytelling}>
        <div className={styles.container}>
          <div className={styles.storytellingContent}>
            <div className={styles.storytellingText}>
              <h2>Built for Real Civic Participation</h2>
              <div className={styles.storySteps}>
                <div className={styles.storyStep}>
                  <div className={styles.stepNumber}>01</div>
                  <h3>Citizens Report Issues</h3>
                  <p>Anyone can report civic problems - potholes, water leaks, broken streetlights, waste management issues, and more. The process is simple, fast, and requires no technical knowledge.</p>
                </div>
                <div className={styles.storyStep}>
                  <div className={styles.stepNumber}>02</div>
                  <h3>Issues Mapped & Categorized</h3>
                  <p>Every report is automatically mapped and categorized. Authorities get a clear, visual dashboard showing all issues across the city, organized by location, severity, and type.</p>
                </div>
                <div className={styles.storyStep}>
                  <div className={styles.stepNumber}>03</div>
                  <h3>Smart Hotspot Detection</h3>
                  <p>Our system identifies areas with recurring issues, helping authorities allocate resources effectively and address root causes instead of just symptoms.</p>
                </div>
                <div className={styles.storyStep}>
                  <div className={styles.stepNumber}>04</div>
                  <h3>Authorities Take Action</h3>
                  <p>Officials manage issue lifecycles, update statuses, assign teams, and close resolved issues - all while citizens stay informed through their tracking IDs.</p>
                </div>
              </div>
            </div>
            <div className={styles.storytellingVisual}>
              <div className={styles.visualPlaceholder}>
                <div className={styles.storyVisualCardLarge}>
                  <h4>Live City Operations Layer</h4>
                  <p>Geo-clustered complaints with urgency highlights</p>
                  <div className={styles.storyVisualPoints}>
                    <span>📍 Zone A</span>
                    <span>⚠️ Zone B</span>
                    <span>🔥 Zone C</span>
                  </div>
                </div>
                <div className={styles.storyVisualCardSmall}>SLA Risk Monitoring</div>
                <div className={styles.storyVisualCardSmall}>Recurring Pattern Detection</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Deep Dive - Tabbed sections for Citizens vs Admins */}
      <section className={styles.features}>
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>Built for Two Audiences</h2>
          <p className={styles.sectionSubtitle}>
            Intuitive for citizens, operationally powerful for authorities.
          </p>
          <div className={styles.featureTabs}>
            <button 
              className={`${styles.featureTab} ${activeFeature === 'report' ? styles.active : ''}`}
              onClick={() => setActiveFeature('report')}
            >
              For Citizens
            </button>
            <button 
              className={`${styles.featureTab} ${activeFeature === 'admin' ? styles.active : ''}`}
              onClick={() => setActiveFeature('admin')}
            >
              For Authorities
            </button>
          </div>

          {activeFeature === 'report' && (
            <div className={styles.featureContent}>
              <div className={styles.featureLeft}>
                <h3>Citizen-Friendly Design</h3>
                <p className={styles.featureIntro}>
                  We built CivicPulse to be simple enough for anyone to use. 
                  No apps to download, no accounts to create, no technical knowledge required.
                </p>
                <ul className={styles.featureList}>
                  <li>
                    <span className={styles.checkmark}>✓</span>
                    <div>
                      <strong>One-Click Reporting</strong>
                      <p>Take a photo, select location, describe the issue, and submit. That's it.</p>
                    </div>
                  </li>
                  <li>
                    <span className={styles.checkmark}>✓</span>
                    <div>
                      <strong>No Login Required</strong>
                      <p>Report issues anonymously or provide your details - you choose.</p>
                    </div>
                  </li>
                  <li>
                    <span className={styles.checkmark}>✓</span>
                    <div>
                      <strong>Track with Issue ID</strong>
                      <p>Get a unique tracking ID to follow progress from report to resolution.</p>
                    </div>
                  </li>
                  <li>
                    <span className={styles.checkmark}>✓</span>
                    <div>
                      <strong>Mobile-Friendly</strong>
                      <p>Works perfectly on any device - report issues from wherever you are.</p>
                    </div>
                  </li>
                </ul>
                <Button to="/report" variant="primary" size="large">
                  Try Reporting Now
                </Button>
              </div>
              <div className={styles.featureRight}>
                <div className={styles.mockupPlaceholder}>
                  <span className={styles.mockupIcon}>📱</span>
                  <p>Report Issue Form Preview</p>
                  <div className={styles.mockupMeta}>Simple • Fast • Guided</div>
                </div>
              </div>
            </div>
          )}

          {activeFeature === 'admin' && (
            <div className={styles.featureContent}>
              <div className={styles.featureLeft}>
                <h3>Powerful Admin Tools</h3>
                <p className={styles.featureIntro}>
                  Give authorities the tools they need to manage civic issues efficiently. 
                  Structured dashboards, clear workflows, and actionable insights.
                </p>
                <ul className={styles.featureList}>
                  <li>
                    <span className={styles.checkmark}>✓</span>
                    <div>
                      <strong>Centralized Dashboard</strong>
                      <p>See all reported issues in one place with filters, search, and sorting.</p>
                    </div>
                  </li>
                  <li>
                    <span className={styles.checkmark}>✓</span>
                    <div>
                      <strong>Issue Lifecycle Management</strong>
                      <p>Update status, assign teams, add resolution notes, and close issues.</p>
                    </div>
                  </li>
                  <li>
                    <span className={styles.checkmark}>✓</span>
                    <div>
                      <strong>Map Visualization</strong>
                      <p>View issues geographically to identify problem areas and allocate resources.</p>
                    </div>
                  </li>
                  <li>
                    <span className={styles.checkmark}>✓</span>
                    <div>
                      <strong>Analytics & Reporting</strong>
                      <p>Track resolution times, identify trends, and measure performance.</p>
                    </div>
                  </li>
                </ul>
                <Button to="/admin" variant="primary" size="large">
                  View Admin Dashboard
                </Button>
              </div>
              <div className={styles.featureRight}>
                <div className={styles.mockupPlaceholder}>
                  <span className={styles.mockupIcon}>📊</span>
                  <p>Admin Dashboard Preview</p>
                  <div className={styles.mockupMeta}>Structured • Actionable • Scalable</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className={styles.impactBand}>
        <div className={styles.container}>
          <div className={styles.impactGrid}>
            <div className={styles.impactCard}>
              <span className={styles.impactIcon}>🚧</span>
              <h3>From temporary repairs to permanent fixes</h3>
              <p>Recurring issue intelligence helps identify root causes and improve planning quality.</p>
            </div>
            <div className={styles.impactCard}>
              <span className={styles.impactIcon}>🧠</span>
              <h3>Decision support for administrators</h3>
              <p>Zone risk, clusters, and SLA signals guide prioritization across limited resources.</p>
            </div>
            <div className={styles.impactCard}>
              <span className={styles.impactIcon}>🤝</span>
              <h3>Trust through visibility</h3>
              <p>Citizens can track progress continuously, making governance accountable and transparent.</p>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.insightRibbon}>
        <div className={styles.ribbonTrack}>
          <span>🏙️ Smart City Monitoring</span>
          <span>•</span>
          <span>📍 Location-First Reporting</span>
          <span>•</span>
          <span>⚡ Rapid Department Routing</span>
          <span>•</span>
          <span>📈 Actionable Public Analytics</span>
          <span>•</span>
          <span>🧭 Transparent Civic Governance</span>
        </div>
      </section>

      {/* Map & Data Preview */}
      <section className={styles.dataPreview}>
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>Visual Intelligence</h2>
          <p className={styles.sectionSubtitle}>
            Every issue is mapped, categorized, and analyzed to help authorities make data-driven decisions.
          </p>
          <div className={styles.dataGrid}>
            <Card variant="elevated" className={styles.dataCard}>
              <div className={styles.mapPlaceholder}>
                <span className={styles.mapIcon}>🗺️</span>
                <h4>Issue Heatmap</h4>
                <p>Visualize issue density across regions</p>
                <div className={styles.dataBadge}>Spatial Insights</div>
              </div>
            </Card>
            <Card variant="elevated" className={styles.dataCard}>
              <div className={styles.chartPlaceholder}>
                <span className={styles.chartIcon}>📈</span>
                <h4>Trend Analysis</h4>
                <p>Track issues reported vs resolved over time</p>
                <div className={styles.dataBadge}>Forecast Signals</div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      <section className={styles.governanceShowcase}>
        <div className={styles.container}>
          <div className={styles.governanceHeader}>
            <h2>Built for governance at scale</h2>
            <p>
              Whether your city handles dozens or thousands of civic reports, CivicPulse keeps workflows
              clean, measurable, and visually clear for both field teams and decision-makers.
            </p>
          </div>
          <div className={styles.governanceGrid}>
            <div className={styles.governanceCard}>
              <h3>Operational Clarity</h3>
              <p>Clear lifecycle stages for each issue with ownership and timeline accountability.</p>
            </div>
            <div className={styles.governanceCard}>
              <h3>Strategic Insight</h3>
              <p>Recurring-area and trend intelligence supports long-term infrastructure planning.</p>
            </div>
            <div className={styles.governanceCard}>
              <h3>Public Trust</h3>
              <p>Citizens receive visibility into progress, reducing uncertainty and improving engagement.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Citizen vs Admin Split */}
      <section className={styles.audienceSplit}>
        <div className={styles.splitContainer}>
          <div className={styles.splitSide}>
            <div className={styles.splitContent}>
              <h2>👨‍👩‍👧‍👦 For Citizens</h2>
              <p>Your community, your voice. Report issues that matter to you and watch authorities take action.</p>
              <ul className={styles.splitList}>
                <li>Report any civic issue in seconds</li>
                <li>Upload photos for better context</li>
                <li>Track resolution progress</li>
                <li>No login or signup required</li>
              </ul>
              <Button to="/report" variant="primary" size="large" fullWidth>
                Report an Issue
              </Button>
            </div>
          </div>
          <div className={styles.splitDivider}></div>
          <div className={styles.splitSide}>
            <div className={styles.splitContent}>
              <h2>🏛️ For Authorities</h2>
              <p>Manage civic issues efficiently with powerful tools designed for government workflows.</p>
              <ul className={styles.splitList}>
                <li>View all issues on interactive dashboard</li>
                <li>Update status and manage lifecycle</li>
                <li>Identify hotspots and patterns</li>
                <li>Generate analytics and reports</li>
              </ul>
              <Button to="/admin" variant="secondary" size="large" fullWidth>
                Admin Login
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className={styles.finalCTA}>
        <div className={styles.container}>
          <h2>Ready to Make a Difference?</h2>
          <p>Join thousands of citizens and authorities building better communities together.</p>
          <div className={styles.ctaButtons}>
            <Button to="/report" variant="primary" size="large">
              Report Your First Issue
            </Button>
            <Button to="/track" variant="outline" size="large">
              Track an Existing Issue
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
