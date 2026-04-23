import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { getCategoryName, getIssueById, getSeverityName, getStatusName } from '../../data/mockData';
import styles from './IssueDetails.module.css';

/**
 * Issue Details Page
 * Detailed view and management of a single civic issue
 * Allows authorities to update status and add resolution notes
 */
const IssueDetails = () => {
  const { issueId } = useParams();
  const navigate = useNavigate();
  const issue = getIssueById(issueId);

  const [status, setStatus] = useState(issue?.status || 'pending');
  const [resolutionNote, setResolutionNote] = useState(issue?.resolutionNote || '');
  const [isSaving, setIsSaving] = useState(false);

  if (!issue) {
    return (
      <div className={styles.notFound}>
        <h1>Issue Not Found</h1>
        <p>The issue you're looking for doesn't exist.</p>
        <Button to="/admin/issues" variant="primary">
          Back to Issues
        </Button>
      </div>
    );
  }

  const handleSave = () => {
    setIsSaving(true);
    // Simulate API call
    setTimeout(() => {
      alert('Issue updated successfully!');
      setIsSaving(false);
    }, 500);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className={styles.detailsPage}>
      <div className={styles.container}>
        {/* Back Button */}
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          ← Back to Issues
        </button>

        <div className={styles.layout}>
          {/* Main Content */}
          <div className={styles.mainContent}>
            {/* Issue Header */}
            <Card variant="elevated" className={styles.headerCard}>
              <div className={styles.issueHeader}>
                <div>
                  <h1 className={styles.issueTitle}>{issue.title}</h1>
                  <p className={styles.issueId}>Issue ID: {issue.id}</p>
                </div>
                <Badge variant={issue.status} size="large">
                  {getStatusName(issue.status)}
                </Badge>
              </div>

              <div className={styles.metaGrid}>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Category</span>
                  <span className={styles.metaValue}>{getCategoryName(issue.category)}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Severity</span>
                  <Badge variant={issue.severity}>
                    {getSeverityName(issue.severity)}
                  </Badge>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Location</span>
                  <span className={styles.metaValue}>{issue.location.address}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Ward</span>
                  <span className={styles.metaValue}>{issue.location.ward}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Reported By</span>
                  <span className={styles.metaValue}>{issue.reportedBy}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Reported On</span>
                  <span className={styles.metaValue}>{formatDate(issue.reportedDate)}</span>
                </div>
              </div>
            </Card>

            {/* Description */}
            <Card variant="elevated" className={styles.sectionCard}>
              <h2 className={styles.sectionTitle}>Description</h2>
              <p className={styles.description}>{issue.description}</p>
            </Card>

            {/* Images */}
            {issue.images && issue.images.length > 0 && (
              <Card variant="elevated" className={styles.sectionCard}>
                <h2 className={styles.sectionTitle}>Uploaded Images</h2>
                <div className={styles.imageGrid}>
                  {issue.images.map((image, index) => (
                    <div key={index} className={styles.imageItem}>
                      <img src={image} alt={`Issue ${index + 1}`} />
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Map */}
            <Card variant="elevated" className={styles.sectionCard}>
              <h2 className={styles.sectionTitle}>Location on Map</h2>
              <div className={styles.mapPlaceholder}>
                <span className={styles.mapIcon}>🗺️</span>
                <p>Map showing issue location</p>
                <p className={styles.coordinates}>
                  Lat: {issue.location.lat}, Lng: {issue.location.lng}
                </p>
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className={styles.sidebar}>
            {/* Status Management */}
            <Card variant="elevated" className={styles.actionCard}>
              <h3 className={styles.actionTitle}>Update Status</h3>
              <div className={styles.formGroup}>
                <label className={styles.label}>Current Status</label>
                <select
                  className={styles.select}
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="pending">Pending Review</option>
                  <option value="inProgress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Resolution Note</label>
                <textarea
                  className={styles.textarea}
                  rows="5"
                  placeholder="Add notes about resolution or updates..."
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                />
              </div>

              <Button 
                variant="primary" 
                size="large" 
                fullWidth
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </Card>

            {/* Community Engagement */}
            <Card variant="elevated" className={styles.statsCard}>
              <h3 className={styles.statsTitle}>Community Support</h3>
              <div className={styles.statsGrid}>
                <div className={styles.statItem}>
                  <span className={styles.statIcon}>👍</span>
                  <div>
                    <p className={styles.statValue}>{issue.upvotes}</p>
                    <p className={styles.statLabel}>People Affected</p>
                  </div>
                </div>
                <div className={styles.statItem}>
                  <span className={styles.statIcon}>💬</span>
                  <div>
                    <p className={styles.statValue}>{issue.comments}</p>
                    <p className={styles.statLabel}>Comments</p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Timeline */}
            <Card variant="elevated" className={styles.timelineCard}>
              <h3 className={styles.timelineTitle}>Timeline</h3>
              <div className={styles.timeline}>
                <div className={styles.timelineItem}>
                  <div className={styles.timelineDot}></div>
                  <div className={styles.timelineContent}>
                    <h4>Reported</h4>
                    <p>{formatDate(issue.reportedDate)}</p>
                  </div>
                </div>
                {issue.updatedDate && (
                  <div className={styles.timelineItem}>
                    <div className={styles.timelineDot}></div>
                    <div className={styles.timelineContent}>
                      <h4>Last Updated</h4>
                      <p>{formatDate(issue.updatedDate)}</p>
                    </div>
                  </div>
                )}
                {issue.resolvedDate && (
                  <div className={styles.timelineItem}>
                    <div className={styles.timelineDot}></div>
                    <div className={styles.timelineContent}>
                      <h4>Resolved</h4>
                      <p>{formatDate(issue.resolvedDate)}</p>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IssueDetails;
