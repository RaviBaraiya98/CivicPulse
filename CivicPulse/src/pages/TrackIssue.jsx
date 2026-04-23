import { useEffect, useState } from 'react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { getCategoryName, getStatusName } from '../data/mockData';
import { getRecentIssues } from '../services/api';
import styles from './TrackIssue.module.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Track Issue Page - Enhanced Citizen Communication Version
 * Shows detailed tracking with status timeline, progress bar, and citizen messages
 */
const TrackIssue = () => {
  const [issueId, setIssueId] = useState('');
  const [trackedIssue, setTrackedIssue] = useState(null);
  const [error, setError] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [sampleIssues, setSampleIssues] = useState([]);

  // Fetch recent issues for sample list
  useEffect(() => {
    const fetchSampleIssues = async () => {
      try {
        const response = await getRecentIssues(6);
        if (response.success && response.data) {
          setSampleIssues(response.data.map(issue => ({
            id: issue.issue_id,
            title: issue.description.substring(0, 50) + '...',
            status: issue.status,
            category: issue.category
          })));
        }
      } catch (err) {
        console.log('Could not fetch sample issues:', err);
      }
    };
    fetchSampleIssues();
  }, []);

  // Use the new citizen tracking API
  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    setIsSearching(true);

    try {
      const response = await fetch(`${API_BASE_URL}/issues/citizen/track/${issueId.trim()}`);
      const data = await response.json();
      
      if (data.success && data.data) {
        setTrackedIssue(data.data);
        setError('');
      } else {
        setTrackedIssue(null);
        setError(data.message || 'Issue not found. Please check your Issue ID and try again.');
      }
    } catch (err) {
      console.error('Search error:', err);
      setTrackedIssue(null);
      setError('Issue not found. Please check your Issue ID and try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      open: 'pending',
      pending: 'pending',
      inProgress: 'inProgress',
      resolved: 'resolved',
      verified: 'resolved',
      rejected: 'rejected'
    };
    return colors[status] || 'default';
  };

  const getProgressColor = (progress) => {
    if (progress >= 90) return '#10B981'; // Green
    if (progress >= 50) return '#3B82F6'; // Blue
    if (progress >= 25) return '#F59E0B'; // Yellow
    return '#6B7280'; // Gray
  };

  return (
    <div className={styles.trackPage}>
      <div className={styles.container}>
        {/* Page Header */}
        <header className={styles.header}>
          <h1>Track Your Issue</h1>
          <p className={styles.subtitle}>
            Enter your Issue ID to check the status and view official updates from municipal authorities.
          </p>
        </header>

        {/* Search Form */}
        <Card variant="elevated" className={styles.searchCard}>
          <form onSubmit={handleSearch} className={styles.searchForm}>
            <div className={styles.searchGroup}>
              <label htmlFor="issueId" className={styles.searchLabel}>
                Issue ID
              </label>
              <div className={styles.searchInputGroup}>
                <input
                  type="text"
                  id="issueId"
                  className={styles.searchInput}
                  placeholder="e.g., CP-2024-001"
                  value={issueId}
                  onChange={(e) => setIssueId(e.target.value)}
                  required
                />
                <Button 
                  type="submit" 
                  variant="primary" 
                  size="large"
                  disabled={isSearching || !issueId.trim()}
                >
                  {isSearching ? 'Searching...' : 'Track Issue'}
                </Button>
              </div>
              <p className={styles.searchHint}>
                Your Issue ID was provided when you reported the issue
              </p>
            </div>
          </form>

          {/* Error Message */}
          {error && (
            <div className={styles.errorMessage}>
              <span className={styles.errorIcon}>⚠️</span>
              <p>{error}</p>
            </div>
          )}
        </Card>

        {/* Issue Details (shown after search) */}
        {trackedIssue && (
          <div className={styles.issueDetails}>
            
            {/* Current Status Summary Card */}
            <Card variant="elevated" className={styles.statusSummaryCard}>
              <div className={styles.statusSummaryHeader}>
                <div className={styles.statusSummaryLeft}>
                  <span className={styles.issueIdBadge}>{trackedIssue.issue_id}</span>
                  <h2>{getCategoryName(trackedIssue.category)}</h2>
                </div>
                <Badge variant={getStatusColor(trackedIssue.status)} size="large">
                  {trackedIssue.status_label}
                </Badge>
              </div>

              {/* Progress Bar */}
              <div className={styles.progressSection}>
                <div className={styles.progressHeader}>
                  <span>Resolution Progress</span>
                  <span className={styles.progressValue}>{trackedIssue.progress}%</span>
                </div>
                <div className={styles.progressBar}>
                  <div 
                    className={styles.progressFill}
                    style={{ 
                      width: `${trackedIssue.progress}%`,
                      backgroundColor: getProgressColor(trackedIssue.progress)
                    }}
                  ></div>
                </div>
                <div className={styles.progressMeta}>
                  <span>Reported {trackedIssue.days_since_reported} day{trackedIssue.days_since_reported !== 1 ? 's' : ''} ago</span>
                  <span>Est. resolution: {trackedIssue.estimated_resolution}</span>
                </div>
              </div>

              {/* Current Message */}
              <div className={styles.currentMessage}>
                <div className={styles.messageIcon}>📢</div>
                <div className={styles.messageContent}>
                  <h4>Latest Update from Municipal Authorities</h4>
                  <p>{trackedIssue.current_message}</p>
                </div>
              </div>
            </Card>

            {/* Issue Information Card */}
            <Card variant="elevated" className={styles.issueCard}>
              <h3 className={styles.sectionTitle}>Issue Information</h3>
              <div className={styles.issueMeta}>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Category</span>
                  <span className={styles.metaValue}>{getCategoryName(trackedIssue.category)}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Zone</span>
                  <span className={styles.metaValue}>{trackedIssue.zone || 'Not specified'}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Location</span>
                  <span className={styles.metaValue}>{trackedIssue.location || 'See map'}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Submitted On</span>
                  <span className={styles.metaValue}>{formatDate(trackedIssue.submitted_on)}</span>
                </div>
              </div>
              
              <div className={styles.issueDescription}>
                <h4>Description</h4>
                <p>{trackedIssue.description}</p>
              </div>

              {trackedIssue.image_url && (
                <div className={styles.issueImage}>
                  <h4>Attached Photo</h4>
                  <img src={trackedIssue.image_url} alt="Issue photo" />
                </div>
              )}
            </Card>

            {/* Status Updates Timeline */}
            <Card variant="elevated" className={styles.timelineCard}>
              <h3 className={styles.sectionTitle}>
                📋 Status Updates & Communication
              </h3>
              <p className={styles.timelineSubtitle}>
                Official updates from municipal authorities regarding your issue
              </p>

              <div className={styles.timeline}>
                {trackedIssue.status_timeline && trackedIssue.status_timeline.length > 0 ? (
                  [...trackedIssue.status_timeline].reverse().map((entry, index) => (
                    <div 
                      key={index} 
                      className={`${styles.timelineItem} ${index === 0 ? styles.latest : ''}`}
                    >
                      <div className={styles.timelineIndicator}>
                        <div className={`${styles.timelineDot} ${styles[getStatusColor(entry.status)]}`}>
                          {index === 0 ? '✓' : entry.step}
                        </div>
                        {index < trackedIssue.status_timeline.length - 1 && (
                          <div className={styles.timelineLine}></div>
                        )}
                      </div>
                      <div className={styles.timelineContent}>
                        <div className={styles.timelineHeader}>
                          <Badge variant={getStatusColor(entry.status)} size="small">
                            {entry.status_label}
                          </Badge>
                          <span className={styles.timelineTime}>{entry.relative_time}</span>
                        </div>
                        <p className={styles.timelineMessage}>{entry.message}</p>
                        <p className={styles.timelineDate}>{formatDate(entry.timestamp)}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className={styles.noUpdates}>
                    <p>No status updates available yet. Your issue is being processed.</p>
                  </div>
                )}
              </div>
            </Card>

            {/* Help Section */}
            <Card variant="outlined" className={styles.helpCard}>
              <h3>Need More Information?</h3>
              <p>
                If you have questions about your issue or need to provide additional information,
                please contact the municipal office with your Issue ID: <strong>{trackedIssue.issue_id}</strong>
              </p>
              <div className={styles.helpActions}>
                <Button variant="outline" size="small">
                  📞 Contact Municipal Office
                </Button>
                <Button variant="outline" size="small">
                  📧 Send Email
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* Sample Issue IDs (for demo) */}
        {!trackedIssue && (
          <Card variant="outlined" className={styles.sampleCard}>
            <h3>Try These Sample Issue IDs</h3>
            <p className={styles.sampleDesc}>
              For demonstration purposes, you can track these sample issues:
            </p>
            <div className={styles.sampleList}>
              {sampleIssues.length > 0 ? (
                sampleIssues.map(issue => (
                  <button
                    key={issue.id}
                    className={styles.sampleButton}
                    onClick={() => {
                      setIssueId(issue.id);
                      setTimeout(() => {
                        const form = document.querySelector('form');
                        if (form) form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
                      }, 100);
                    }}
                  >
                    <span className={styles.sampleId}>{issue.id}</span>
                    <span className={styles.sampleTitle}>{issue.title}</span>
                    <Badge variant={getStatusColor(issue.status)} size="small">
                      {getStatusName(issue.status)}
                    </Badge>
                  </button>
                ))
              ) : (
                <p style={{ textAlign: 'center', color: '#666' }}>Loading sample issues...</p>
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default TrackIssue;
