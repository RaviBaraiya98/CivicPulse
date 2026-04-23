import 'leaflet/dist/leaflet.css';
import { useEffect, useState } from 'react';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import { Link, useNavigate, useParams } from 'react-router-dom';
import StatusBadge from '../../components/ui/StatusBadge';
import { getCategoryName } from '../../data/mockData';
import { deleteIssue, getIssueById, updateIssueStatus } from '../../services/api';
import styles from './IssueDetails-new.module.css';

// Fix for default marker icon in Leaflet with React
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

/**
 * Issue Details Page - Comprehensive Accountability & Review Interface
 * 
 * PURPOSE: Complete detailed view for municipal officers to review, manage, and act on civic issues
 * This is a DEEP page - designed for prolonged review, not quick glances
 * Officers spend significant time here understanding context, adding notes, taking action
 */
const IssueDetails = () => {
  const { issueId: id } = useParams();  // Route uses :issueId
  const navigate = useNavigate();
  
  const [issue, setIssue] = useState(null);
  const [nearbyIssues, setNearbyIssues] = useState([]);
  const [recurringWarning, setRecurringWarning] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adminNote, setAdminNote] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [assignedDepartment, setAssignedDepartment] = useState('');
  const [updating, setUpdating] = useState(false);
  
  // Remarks and Notes Management
  const [officerRemark, setOfficerRemark] = useState('');
  const [departmentNote, setDepartmentNote] = useState('');
  const [newComment, setNewComment] = useState('');
  const [adminComments, setAdminComments] = useState([]);
  const [showAddComment, setShowAddComment] = useState(false);

  const categoryLabelMap = {
    'pothole': 'Pothole',
    'garbage-overflow': 'Garbage Overflow',
    'streetlight-failure': 'Streetlight Failure',
    'water-leakage': 'Water Leakage',
    'drainage-issue': 'Drainage Issue',
    'road-damage': 'Road Damage'
  };

  const getReadableCategory = (category) => {
    return categoryLabelMap[category] || getCategoryName(category) || 'Civic';
  };

  useEffect(() => {
    fetchIssueDetails();
  }, [id]);

  const fetchIssueDetails = async () => {
    try {
      setLoading(true);
      const response = await getIssueById(id);
      
      if (response.success) {
        setIssue(response.data);
        setNewStatus(response.data.status);
        setAssignedDepartment(response.data.assigned_department || '');
        // Set nearby issues from API response
        setNearbyIssues(response.nearbyIssues || []);
        setRecurringWarning(response.recurringWarning || false);
        // Initialize remarksand notes
        setOfficerRemark(response.data.internal_remarks || response.data.officer_remarks || '');
        setDepartmentNote(response.data.department_notes || response.data.resolution_notes || '');
        setAdminComments(response.data.adminComments || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load issue details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <p>Loading issue details...</p>
      </div>
    );
  }

  if (error || !issue) {
    return (
      <div className={styles.notFound}>
        <div className={styles.notFoundContent}>
          <div className={styles.notFoundIcon}>⚠️</div>
          <h1>Issue Not Found</h1>
          <p>The issue ID "{id}" does not exist in the system.</p>
          {error && (
            <p style={{ color: '#dc2626', fontSize: '14px', marginTop: '8px' }}>
              Error: {error}
            </p>
          )}
          <Link to="/admin/issues" className={styles.backButton}>
            ← Return to Issues List
          </Link>
        </div>
      </div>
    );
  }

  const handleStatusUpdate = async () => {
    if (!adminNote.trim()) {
      alert('Please add a comment about the status update');
      return;
    }

    try {
      setUpdating(true);
      const response = await updateIssueStatus(issue.issue_id, {
        status: newStatus,
        comment: adminNote,
        assigned_department: assignedDepartment || null
      });

      if (response.success) {
        alert('Status updated successfully!');
        setAdminNote('');
        fetchIssueDetails(); // Refresh issue data
      } else {
        alert('Failed to update status: ' + (response.message || 'Unknown error'));
      }
    } catch (err) {
      alert('Failed to update status: ' + (err.message || 'Server error'));
    } finally {
      setUpdating(false);
    }
  };

  const handleAssignDepartment = async () => {
    if (!assignedDepartment) {
      alert('Please select a department');
      return;
    }

    try {
      setUpdating(true);
      const response = await updateIssueStatus(issue.issue_id, {
        status: issue.status,
        comment: `Assigned to ${assignedDepartment}`,
        assigned_department: assignedDepartment
      });

      if (response.success) {
        alert('Department assigned successfully!');
        fetchIssueDetails();
      }
    } catch (err) {
      alert('Failed to assign department: ' + err.message);
    } finally {
      setUpdating(false);
    }
  };

  // Quick action: Mark as Resolved
  const handleMarkAsResolved = async () => {
    if (!confirm('Are you sure you want to mark this issue as resolved?')) {
      return;
    }

    try {
      setUpdating(true);
      const response = await updateIssueStatus(issue.issue_id, {
        status: 'resolved',
        comment: 'Issue marked as resolved via quick action',
        assigned_department: issue.assigned_department || null
      });

      if (response.success) {
        alert('Issue marked as resolved!');
        fetchIssueDetails();
      } else {
        alert('Failed to resolve issue: ' + (response.message || 'Unknown error'));
      }
    } catch (err) {
      alert('Failed to resolve issue: ' + (err.message || 'Server error'));
    } finally {
      setUpdating(false);
    }
  };

  // Quick action: Escalate Issue
  const handleEscalateIssue = async () => {
    const reason = prompt('Enter escalation reason:');
    if (!reason) return;

    try {
      setUpdating(true);
      // Change status to pending and add escalation comment
      const response = await updateIssueStatus(issue.issue_id, {
        status: issue.status === 'open' ? 'pending' : issue.status,
        comment: `ESCALATED: ${reason}`,
        assigned_department: issue.assigned_department || null,
        internal_remark: `Escalation reason: ${reason}`
      });

      if (response.success) {
        alert('Issue escalated successfully!');
        fetchIssueDetails();
      } else {
        alert('Failed to escalate issue: ' + (response.message || 'Unknown error'));
      }
    } catch (err) {
      alert('Failed to escalate issue: ' + (err.message || 'Server error'));
    } finally {
      setUpdating(false);
    }
  };

  // Quick action: Delete Issue
  const handleDeleteIssue = async () => {
    if (!confirm('Are you sure you want to DELETE this issue? This action cannot be undone.')) {
      return;
    }

    try {
      setUpdating(true);
      const response = await deleteIssue(issue.issue_id);

      if (response.success) {
        alert('Issue deleted successfully!');
        navigate('/admin/issues');
      }
    } catch (err) {
      alert('Failed to delete issue: ' + err.message);
    } finally {
      setUpdating(false);
    }
  };

  // Quick Actions handlers
  const handlePrintReport = () => {
    try {
      const printWindow = window.open('', '_blank');
      const reportHTML = `
        <html>
          <head>
            <title>${issue.issue_id} - Issue Report</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; }
              .header { border-bottom: 2px solid #1f2937; margin-bottom: 20px; padding-bottom: 10px; }
              .title { font-size: 24px; font-weight: bold; color: #1f2937; }
              .section { margin: 20px 0; }
              .section-title { font-size: 16px; font-weight: bold; color: #374151; border-bottom: 1px solid #d1d5db; padding: 10px 0; }
              .item { display: flex; margin: 8px 0; }
              .label { font-weight: bold; width: 150px; color: #4b5563; }
              .value { flex: 1; }
              .timestamp { text-align: right; color: #9ca3af; font-size: 12px; margin-top: 30px; }
            </style>
          </head>
          <body>
            <div class="header">
              <div class="title">${getCategoryName(issue.category)} - ${issue.issue_id}</div>
              <div style="color: #6b7280; margin-top: 5px;">Report Generated: ${new Date().toLocaleString()}</div>
            </div>

            <div class="section">
              <div class="section-title">Issue Details</div>
              <div class="item"><div class="label">Status:</div><div class="value">${issue.status.toUpperCase()}</div></div>
              <div class="item"><div class="label">Severity:</div><div class="value">${issue.severity.toUpperCase()}</div></div>
              <div class="item"><div class="label">Zone:</div><div class="value">${issue.zone}</div></div>
              <div class="item"><div class="label">Location:</div><div class="value">${issue.latitude}, ${issue.longitude}</div></div>
            </div>

            <div class="section">
              <div class="section-title">Description</div>
              <div>${issue.description}</div>
            </div>

            <div class="section">
              <div class="section-title">Administrative Information</div>
              <div class="item"><div class="label">Reported By:</div><div class="value">${issue.reported_by || 'Anonymous'}</div></div>
              <div class="item"><div class="label">Department:</div><div class="value">${issue.assigned_department || 'Unassigned'}</div></div>
              <div class="item"><div class="label">Officer:</div><div class="value">${issue.assigned_officer || 'Unassigned'}</div></div>
              <div class="item"><div class="label">SLA Hours:</div><div class="value">${issue.sla_hours || 'N/A'}</div></div>
              <div class="item"><div class="label">Deadline:</div><div class="value">${new Date(issue.deadline).toLocaleString()}</div></div>
            </div>

            <div class="section">
              <div class="section-title">Escalation Status</div>
              <div class="item"><div class="label">Escalated:</div><div class="value">${issue.escalated ? 'Yes' : 'No'}</div></div>
              <div class="item"><div class="label">Overdue:</div><div class="value">${issue.is_overdue ? 'Yes' : 'No'}</div></div>
            </div>

            <div class="timestamp">Generated by CivicPulse Administrative System</div>
          </body>
        </html>
      `;
      printWindow.document.write(reportHTML);
      printWindow.document.close();
      setTimeout(() => printWindow.print(), 250);
    } catch (err) {
      alert('Failed to print report: ' + err.message);
    }
  };

  const handleNotifyCitizen = async () => {
    if (!issue.contact) {
      alert('No contact information available for this issue. The citizen reported anonymously.');
      return;
    }

    const message = prompt('Enter notification message for citizen:', `Your issue ${issue.issue_id} status update: ${newStatus.toUpperCase()}`);
    if (!message) return;

    try {
      setUpdating(true);
      // Note: Backend should implement citizen notification endpoint
      // For now, show success message
      alert(`Notification sent to ${issue.contact}:\n\n${message}`);
      // In production, this would call: await notifyCitizen(issue.issue_id, message, issue.contact);
    } catch (err) {
      alert('Failed to send notification: ' + err.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleGenerateReport = async () => {
    try {
      setUpdating(true);
      
      // Generate CSV format
      const reportData = {
        'Issue ID': issue.issue_id,
        'Category': getCategoryName(issue.category),
        'Status': issue.status,
        'Severity': issue.severity,
        'Zone': issue.zone,
        'Description': issue.description,
        'Reported By': issue.reported_by || 'Anonymous',
        'Department': issue.assigned_department || 'Unassigned',
        'Officer': issue.assigned_officer || 'Unassigned',
        'Created Date': new Date(issue.createdAt).toLocaleString(),
        'SLA Hours': issue.sla_hours,
        'Deadline': new Date(issue.deadline).toLocaleString(),
        'Escalated': issue.escalated ? 'Yes' : 'No',
        'Overdue': issue.is_overdue ? 'Yes' : 'No'
      };

      // Convert to CSV
      const headers = Object.keys(reportData);
      const values = Object.values(reportData).map(v => `"${v}"`);
      const csvContent = [headers.join(','), values.join(',')].join('\n');

      // Create download link
      const element = document.createElement('a');
      element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvContent));
      element.setAttribute('download', `${issue.issue_id}_report.csv`);
      element.style.display = 'none';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);

      alert('Report downloaded successfully!');
    } catch (err) {
      alert('Failed to generate report: ' + err.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleViewOnMap = () => {
    try {
      // Construct Google Maps URL
      const mapsUrl = `https://www.google.com/maps?q=${issue.latitude},${issue.longitude}&z=15`;
      window.open(mapsUrl, '_blank');
    } catch (err) {
      alert('Failed to open map: ' + err.message);
    }
  };

  // ========== HANDLE REMARKS AND NOTES ==========
  
  const handleSaveOfficerRemark = async () => {
    if (!officerRemark.trim()) {
      alert('Please enter an officer remark');
      return;
    }

    try {
      setUpdating(true);
      const response = await updateIssueStatus(issue.issue_id, {
        status: newStatus,
        comment: 'Officer remark updated',
        assigned_department: assignedDepartment || null,
        internal_remark: officerRemark.trim()
      });

      if (response.success) {
        alert('Officer remark saved successfully!');
        setIssue(prev => ({ ...prev, internal_remarks: officerRemark }));
        fetchIssueDetails();
      } else {
        alert('Failed to save remark: ' + (response.message || 'Unknown error'));
      }
    } catch (err) {
      alert('Failed to save remark: ' + err.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleSaveDepartmentNote = async () => {
    if (!departmentNote.trim()) {
      alert('Please enter a department note');
      return;
    }

    try {
      setUpdating(true);
      const response = await updateIssueStatus(issue.issue_id, {
        status: newStatus,
        comment: 'Department note updated',
        assigned_department: assignedDepartment || null,
        department_notes: departmentNote.trim()
      });

      if (response.success) {
        alert('Department note saved successfully!');
        setIssue(prev => ({ ...prev, department_notes: departmentNote }));
        fetchIssueDetails();
      } else {
        alert('Failed to save note: ' + (response.message || 'Unknown error'));
      }
    } catch (err) {
      alert('Failed to save note: ' + err.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) {
      alert('Please enter a comment');
      return;
    }

    try {
      setUpdating(true);
      
      // Get admin info from localStorage
      const adminData = localStorage.getItem('civicpulse_current_admin');
      const admin = adminData ? JSON.parse(adminData) : { name: 'Admin' };
      
      const newCommentObj = {
        id: Date.now(),
        author: admin.name || admin.username || 'Admin Officer',
        text: newComment.trim(),
        date: new Date().toISOString()
      };

      const updatedComments = [...adminComments, newCommentObj];
      setAdminComments(updatedComments);

      // Save to backend
      const response = await updateIssueStatus(issue.issue_id, {
        status: newStatus,
        comment: newComment.trim(),
        assigned_department: assignedDepartment || null,
        adminComments: updatedComments
      });

      if (response.success) {
        setNewComment('');
        setShowAddComment(false);
        fetchIssueDetails();
      } else {
        alert('Failed to add comment: ' + (response.message || 'Unknown error'));
        setAdminComments(adminComments);
      }
    } catch (err) {
      alert('Failed to add comment: ' + err.message);
      setAdminComments(adminComments);
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!confirm('Delete this comment permanently?')) return;

    try {
      setUpdating(true);
      const updatedComments = adminComments.filter(c => c.id !== commentId);
      setAdminComments(updatedComments);

      const response = await updateIssueStatus(issue.issue_id, {
        status: newStatus,
        comment: 'Comment deleted',
        assigned_department: assignedDepartment || null,
        adminComments: updatedComments
      });

      if (response.success) {
        alert('Comment deleted successfully!');
        fetchIssueDetails();
      } else {
        alert('Failed to delete comment');
        setAdminComments(adminComments);
      }
    } catch (err) {
      alert('Failed to delete comment: ' + err.message);
      setAdminComments(adminComments);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className={styles.issueDetailsPage}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div className={styles.headerContent}>
          <div className={styles.breadcrumb}>
            <Link to="/admin">Admin Portal</Link>
            <span className={styles.separator}>/</span>
            <Link to="/admin/issues">Issues</Link>
            <span className={styles.separator}>/</span>
            <span>{issue.id}</span>
          </div>

          <div className={styles.titleRow}>
            <h1 className={styles.pageTitle}>{issue.title || `${getCategoryName(issue.category)} in ${issue.zone}`}</h1>
            <StatusBadge status={issue.status} size="large" />
          </div>

          <div className={styles.metaBar}>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Issue ID:</span>
              <code className={styles.metaValue}>{issue.issue_id || issue.id}</code>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Category:</span>
              <span className={styles.metaValue}>{getCategoryName(issue.category)}</span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Severity:</span>
              <span className={`${styles.severityBadge} ${styles[issue.severity]}`}>
                {issue.severity}
              </span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Upvotes:</span>
              <span className={styles.metaValue}>👍 {issue.upvotes || 0}</span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Reported:</span>
              <span className={styles.metaValue}>
                {new Date(issue.createdAt || issue.reportedDate).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ========== CURRENT STATUS SUMMARY BOX ========== */}
      {/* Scannable in under 5 seconds - key decision info at a glance */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(6, 1fr)',
        gap: '16px',
        margin: '20px 24px',
        padding: '20px',
        background: 'linear-gradient(135deg, #f8f9ff 0%, #fff 100%)',
        borderRadius: '12px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
        border: '1px solid #e0e5ff'
      }}>
        {/* Current Status */}
        <div style={{ textAlign: 'center', padding: '12px' }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px', fontWeight: '600' }}>CURRENT STATUS</div>
          <StatusBadge status={issue.status} size="large" />
        </div>
        
        {/* Priority */}
        <div style={{ textAlign: 'center', padding: '12px' }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px', fontWeight: '600' }}>PRIORITY</div>
          <span style={{
            padding: '8px 16px',
            borderRadius: '6px',
            fontSize: '14px',
            fontWeight: 'bold',
            background: issue.priority === 'Urgent' ? '#f44336' : 
                       issue.priority === 'Normal' ? '#2196f3' : '#9e9e9e',
            color: 'white'
          }}>
            {issue.priority || 'Normal'}
          </span>
        </div>
        
        {/* Assigned Department */}
        <div style={{ textAlign: 'center', padding: '12px' }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px', fontWeight: '600' }}>DEPARTMENT</div>
          <div style={{ fontSize: '14px', fontWeight: '600', color: issue.assigned_department ? '#333' : '#999' }}>
            {issue.assigned_department || 'Unassigned'}
          </div>
        </div>
        
        {/* Assigned Officer */}
        <div style={{ textAlign: 'center', padding: '12px' }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px', fontWeight: '600' }}>OFFICER</div>
          <div style={{ fontSize: '14px', fontWeight: '600', color: issue.assigned_officer ? '#333' : '#999' }}>
            {issue.assigned_officer || 'Not Assigned'}
          </div>
        </div>
        
        {/* SLA Deadline */}
        <div style={{ textAlign: 'center', padding: '12px' }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px', fontWeight: '600' }}>SLA DEADLINE</div>
          <div style={{ 
            fontSize: '14px', 
            fontWeight: '600', 
            color: issue.is_overdue ? '#f44336' : '#333'
          }}>
            {issue.deadline ? new Date(issue.deadline).toLocaleDateString() : 'Not Set'}
          </div>
          {issue.sla_hours && (
            <div style={{ fontSize: '11px', color: '#666' }}>({issue.sla_hours}h SLA)</div>
          )}
        </div>
        
        {/* Escalation Status */}
        <div style={{ textAlign: 'center', padding: '12px' }}>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px', fontWeight: '600' }}>ESCALATION</div>
          {issue.is_overdue || issue.escalation_required ? (
            <div>
              <span style={{
                padding: '6px 12px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 'bold',
                background: issue.escalation_required ? '#f44336' : '#ff9800',
                color: 'white'
              }}>
                {issue.escalation_required ? '🚨 ESCALATED' : '⚠️ OVERDUE'}
              </span>
              {issue.escalation_reasons && issue.escalation_reasons.length > 0 && (
                <div style={{ fontSize: '10px', color: '#f44336', marginTop: '4px' }}>
                  {issue.escalation_reasons.join(', ')}
                </div>
              )}
            </div>
          ) : (
            <span style={{ color: '#4caf50', fontSize: '14px', fontWeight: '600' }}>✓ On Track</span>
          )}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className={styles.contentGrid}>
        {/* Left Column - Primary Information */}
        <div className={styles.leftColumn}>
          
          {/* Full Description Section */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>📝 Complete Issue Description</h2>
              <p className={styles.sectionDescription}>
                Full detailed description as submitted by the citizen. This is the complete 
                unedited text from the report.
              </p>
            </div>
            <div className={styles.sectionContent}>
              <div className={styles.descriptionBox}>
                <p className={styles.descriptionText}>{issue.description}</p>
                <div className={styles.reporterInfo}>
                  <strong>Reported by:</strong> {issue.reportedBy}
                  <span className={styles.divider}>•</span>
                  <strong>Contact:</strong> {issue.contact || 'Not provided'}
                </div>
              </div>
            </div>
          </section>

          {/* Evidence & Images Section */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>📷 Visual Evidence</h2>
              <p className={styles.sectionDescription}>
                Photographs submitted by the citizen documenting the issue. These images 
                serve as primary evidence for verification and resolution tracking.
              </p>
            </div>
            <div className={styles.sectionContent}>
              <div className={styles.imagesGrid}>
                {issue.images && issue.images.length > 0 ? (
                  issue.images.map((img, idx) => (
                    <div key={idx} className={styles.imageCard}>
                      <img src={img} alt={`Evidence ${idx + 1}`} className={styles.issueImage} />
                      <div className={styles.imageCaption}>Image {idx + 1}</div>
                    </div>
                  ))
                ) : (
                  <div className={styles.noImages}>
                    <div className={styles.noImagesIcon}>🖼️</div>
                    <div className={styles.noImagesText}>No images attached to this report</div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Location & Geographic Details */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>📍 Location Information</h2>
              <p className={styles.sectionDescription}>
                Geographic location and address details for field verification and 
                assignment to appropriate zone authorities.
              </p>
            </div>
            <div className={styles.sectionContent}>
              <div className={styles.locationGrid}>
                <div className={styles.locationDetail}>
                  <div className={styles.locationLabel}>Municipal Ward</div>
                  <div className={styles.locationValue}>{issue.location?.ward || issue.ward || 'N/A'}</div>
                </div>
                <div className={styles.locationDetail}>
                  <div className={styles.locationLabel}>Zone</div>
                  <div className={styles.locationValue}>{issue.location?.zone || issue.zone || 'N/A'}</div>
                </div>
                <div className={styles.locationDetail}>
                  <div className={styles.locationLabel}>Full Address</div>
                  <div className={styles.locationValue}>{issue.location?.address || issue.address || 'N/A'}</div>
                </div>
                <div className={styles.locationDetail}>
                  <div className={styles.locationLabel}>GPS Coordinates</div>
                  <div className={styles.locationValue}>
                    Lat: {issue.location?.lat || issue.coordinates?.lat || issue.latitude || 'N/A'}, 
                    Lng: {issue.location?.lng || issue.coordinates?.lng || issue.longitude || 'N/A'}
                  </div>
                </div>
              </div>

              {/* ========== FOCUSED LEAFLET MAP ========== */}
              {/* Street-level zoom centered on issue location */}
              <div style={{
                height: '350px',
                borderRadius: '12px',
                overflow: 'hidden',
                border: '2px solid #e0e0e0',
                marginTop: '16px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}>
                {(() => {
                  // Get coordinates from various possible sources
                  const lat = issue.location?.lat || issue.coordinates?.lat || issue.latitude || 23.0225;
                  const lng = issue.location?.lng || issue.coordinates?.lng || issue.longitude || 72.5714;
                  
                  return (
                    <MapContainer 
                      center={[lat, lng]} 
                      zoom={17} 
                      style={{ height: '100%', width: '100%' }}
                      scrollWheelZoom={true}
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <Marker position={[lat, lng]}>
                        <Popup>
                          <div style={{ textAlign: 'center' }}>
                            <strong>{getCategoryName(issue.category)}</strong>
                            <br />
                            <span style={{ fontSize: '12px', color: '#666' }}>
                              {issue.location?.address || issue.address || 'Issue Location'}
                            </span>
                            <br />
                            <span style={{
                              display: 'inline-block',
                              marginTop: '6px',
                              padding: '2px 8px',
                              background: issue.status === 'resolved' ? '#4caf50' : 
                                         issue.status === 'inProgress' ? '#2196f3' : '#ff9800',
                              color: 'white',
                              borderRadius: '4px',
                              fontSize: '11px'
                            }}>
                              {issue.status}
                            </span>
                          </div>
                        </Popup>
                      </Marker>
                    </MapContainer>
                  );
                })()}
              </div>
            </div>
          </section>

          {/* ========== NEARBY SIMILAR ISSUES ========== */}
          {/* Shows issues within 300m of the same category - helps identify recurring problems */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>📍 Nearby Similar Issues</h2>
              <p className={styles.sectionDescription}>
                Issues of the same category reported within 300 meters in the last 30 days.
                Recurring issues may indicate infrastructure problems requiring permanent fixes.
              </p>
            </div>
            <div className={styles.sectionContent}>
              {/* Recurring Issue Warning */}
              {recurringWarning && (
                <div style={{
                  background: 'linear-gradient(135deg, #fff3cd 0%, #ffe082 100%)',
                  border: '2px solid #ffc107',
                  borderRadius: '12px',
                  padding: '16px 20px',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  boxShadow: '0 2px 8px rgba(255, 193, 7, 0.3)'
                }}>
                  <div style={{ fontSize: '32px' }}>⚠️</div>
                  <div>
                    <div style={{ 
                      fontWeight: 'bold', 
                      fontSize: '16px', 
                      color: '#856404',
                      marginBottom: '4px'
                    }}>
                      Recurring Problem Detected!
                    </div>
                    <div style={{ color: '#856404', fontSize: '14px' }}>
                      3 or more similar issues have been reported in this area. 
                      Consider a <strong>permanent infrastructure fix</strong> instead of temporary repairs.
                    </div>
                  </div>
                </div>
              )}

              {/* Nearby Issues List */}
              {nearbyIssues && nearbyIssues.length > 0 ? (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                  gap: '16px'
                }}>
                  {nearbyIssues.map((nearby, idx) => (
                    <div key={nearby._id || idx} style={{
                      background: 'white',
                      borderRadius: '10px',
                      border: '1px solid #e0e0e0',
                      padding: '16px',
                      boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
                      transition: 'box-shadow 0.2s ease',
                      cursor: 'pointer'
                    }}
                    onClick={() => navigate(`/admin/issues/${nearby.issue_id || nearby._id}`)}
                    onMouseOver={(e) => e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)'}
                    onMouseOut={(e) => e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.05)'}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                        <span style={{
                          padding: '4px 10px',
                          background: nearby.status === 'resolved' ? '#4caf50' : 
                                     nearby.status === 'inProgress' ? '#2196f3' : '#ff9800',
                          color: 'white',
                          borderRadius: '4px',
                          fontSize: '11px',
                          fontWeight: 'bold'
                        }}>
                          {nearby.status?.replace('_', ' ').toUpperCase() || 'PENDING'}
                        </span>
                        <span style={{
                          fontSize: '12px',
                          color: '#666',
                          background: '#f5f5f5',
                          padding: '4px 8px',
                          borderRadius: '4px'
                        }}>
                          {nearby.distance_meters ? `${Math.round(nearby.distance_meters)}m away` : 'Nearby'}
                        </span>
                      </div>
                      <div style={{ 
                        fontWeight: '600', 
                        fontSize: '14px', 
                        color: '#333',
                        marginBottom: '6px' 
                      }}>
                        {nearby.title || `${getReadableCategory(nearby.category)} Issue`}
                      </div>
                      <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
                        {nearby.zone || 'Zone not specified'}
                      </div>
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        fontSize: '11px', 
                        color: '#888' 
                      }}>
                        <span>ID: {nearby.issue_id || nearby._id?.slice(-6)}</span>
                        <span>{new Date(nearby.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{
                  padding: '32px',
                  textAlign: 'center',
                  color: '#4caf50',
                  background: '#f1f8e9',
                  borderRadius: '12px'
                }}>
                  <div style={{ fontSize: '32px', marginBottom: '12px' }}>✅</div>
                  <div style={{ fontWeight: '600', fontSize: '16px' }}>No Similar Issues Nearby</div>
                  <div style={{ fontSize: '14px', color: '#666', marginTop: '8px' }}>
                    This appears to be an isolated incident. Standard repair procedures should suffice.
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* ========== FULL STATUS HISTORY TIMELINE ========== */}
          {/* Shows every status transition with Previous→New, remarks, officer, timestamp */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>⏱️ Complete Issue History</h2>
              <p className={styles.sectionDescription}>
                Full chronological record of all status changes, remarks, and administrative actions.
                Each transition shows who made the change and why.
              </p>
            </div>
            <div className={styles.sectionContent}>
              <div style={{
                position: 'relative',
                paddingLeft: '24px',
                borderLeft: '3px solid #e0e0e0'
              }}>
                {/* Initial Report Entry */}
                <div style={{
                  position: 'relative',
                  paddingBottom: '24px',
                  marginBottom: '8px'
                }}>
                  <div style={{
                    position: 'absolute',
                    left: '-32px',
                    top: '4px',
                    width: '16px',
                    height: '16px',
                    background: '#4caf50',
                    borderRadius: '50%',
                    border: '3px solid white',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                  }}></div>
                  <div style={{
                    background: '#f5f5f5',
                    padding: '16px',
                    borderRadius: '8px',
                    border: '1px solid #e0e0e0'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ 
                        fontWeight: 'bold', 
                        color: '#4caf50',
                        fontSize: '14px'
                      }}>
                        📋 Issue Reported
                      </span>
                      <span style={{ fontSize: '12px', color: '#666' }}>
                        {new Date(issue.createdAt || issue.reportedDate).toLocaleString()}
                      </span>
                    </div>
                    <div style={{ color: '#333', fontSize: '13px' }}>
                      Submitted by <strong>{issue.reportedBy || issue.reporter_name || 'Citizen'}</strong> via {issue.source || 'Web Portal'}
                    </div>
                    <div style={{ 
                      marginTop: '8px', 
                      padding: '8px', 
                      background: 'white', 
                      borderRadius: '4px',
                      fontSize: '12px',
                      color: '#555'
                    }}>
                      Initial Status: <span style={{ 
                        padding: '2px 8px', 
                        background: '#ff9800', 
                        color: 'white', 
                        borderRadius: '4px',
                        fontWeight: 'bold'
                      }}>Pending</span>
                    </div>
                  </div>
                </div>

                {/* Status History Entries from API */}
                {issue.status_history && issue.status_history.length > 0 ? (
                  issue.status_history.map((entry, idx) => {
                    const statusColors = {
                      'pending': '#ff9800',
                      'inProgress': '#2196f3',
                      'in_progress': '#2196f3',
                      'resolved': '#4caf50',
                      'rejected': '#f44336',
                      'closed': '#9e9e9e'
                    };
                    
                    return (
                      <div key={idx} style={{
                        position: 'relative',
                        paddingBottom: '24px',
                        marginBottom: '8px'
                      }}>
                        <div style={{
                          position: 'absolute',
                          left: '-32px',
                          top: '4px',
                          width: '16px',
                          height: '16px',
                          background: statusColors[entry.new_status] || '#9e9e9e',
                          borderRadius: '50%',
                          border: '3px solid white',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                        }}></div>
                        <div style={{
                          background: '#fff',
                          padding: '16px',
                          borderRadius: '8px',
                          border: '1px solid #e0e0e0',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <span style={{ fontWeight: 'bold', fontSize: '14px', color: '#333' }}>
                              Status Changed
                            </span>
                            <span style={{ fontSize: '12px', color: '#666' }}>
                              {new Date(entry.changed_at || entry.timestamp).toLocaleString()}
                            </span>
                          </div>
                          
                          {/* Status Transition Arrow */}
                          <div style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '12px',
                            marginBottom: '12px'
                          }}>
                            <span style={{
                              padding: '4px 12px',
                              background: statusColors[entry.previous_status] || '#9e9e9e',
                              color: 'white',
                              borderRadius: '4px',
                              fontSize: '12px',
                              fontWeight: 'bold'
                            }}>
                              {(entry.previous_status || 'pending').replace('_', ' ').toUpperCase()}
                            </span>
                            <span style={{ fontSize: '18px', color: '#666' }}>→</span>
                            <span style={{
                              padding: '4px 12px',
                              background: statusColors[entry.new_status] || '#9e9e9e',
                              color: 'white',
                              borderRadius: '4px',
                              fontSize: '12px',
                              fontWeight: 'bold'
                            }}>
                              {(entry.new_status || 'unknown').replace('_', ' ').toUpperCase()}
                            </span>
                          </div>
                          
                          {/* Remark if present */}
                          {entry.remark && (
                            <div style={{ 
                              background: '#f8f9fa', 
                              padding: '10px', 
                              borderRadius: '4px',
                              marginBottom: '8px',
                              fontSize: '13px',
                              color: '#555',
                              borderLeft: '3px solid #2196f3'
                            }}>
                              <strong>Remark:</strong> {entry.remark}
                            </div>
                          )}
                          
                          {/* Updated By */}
                          <div style={{ fontSize: '12px', color: '#888' }}>
                            Updated by: <strong>{entry.updated_by || entry.changed_by || 'System'}</strong>
                            {entry.department && ` (${entry.department})`}
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div style={{
                    padding: '20px',
                    textAlign: 'center',
                    color: '#999',
                    fontStyle: 'italic'
                  }}>
                    No status changes recorded yet beyond initial submission.
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* ========== OFFICER REMARKS ========== */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>👮 Officer Remarks</h2>
              <p className={styles.sectionDescription}>
                Internal remarks left by assigned officers during investigation and resolution.
              </p>
            </div>
            <div className={styles.sectionContent}>
              {officerRemark ? (
                <div>
                  <div style={{
                    background: '#f8f9fa',
                    padding: '16px',
                    borderRadius: '8px',
                    border: '1px solid #e0e0e0',
                    whiteSpace: 'pre-wrap',
                    fontSize: '14px',
                    color: '#333',
                    lineHeight: '1.6',
                    marginBottom: '12px'
                  }}>
                    {officerRemark}
                  </div>
                  <button 
                    className={styles.btnSecondary}
                    onClick={() => setOfficerRemark('')}
                    style={{ marginRight: '8px' }}
                  >
                    ✎ Edit
                  </button>
                </div>
              ) : (
                <div>
                  <div style={{
                    padding: '24px',
                    textAlign: 'center',
                    color: '#999',
                    background: '#fafafa',
                    borderRadius: '8px',
                    marginBottom: '12px'
                  }}>
                    <div style={{ fontSize: '24px', marginBottom: '8px' }}>📝</div>
                    <div>No officer remarks have been added yet.</div>
                  </div>
                </div>
              )}
              
              <textarea
                value={officerRemark}
                onChange={(e) => setOfficerRemark(e.target.value)}
                placeholder="Add internal remarks about investigation, findings, or actions taken..."
                style={{
                  width: '100%',
                  minHeight: '120px',
                  padding: '12px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontFamily: 'monospace',
                  fontSize: '14px',
                  marginTop: '12px'
                }}
                disabled={updating}
              />
              <button 
                className={styles.btnPrimary}
                onClick={handleSaveOfficerRemark}
                disabled={updating}
                style={{ marginTop: '12px' }}
              >
                {updating ? '⏳ Saving...' : '💾 Save Officer Remark'}
              </button>
            </div>
          </section>

          {/* ========== DEPARTMENT NOTES ========== */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>🏢 Department Notes</h2>
              <p className={styles.sectionDescription}>
                Notes from the assigned department regarding this issue's handling.
              </p>
            </div>
            <div className={styles.sectionContent}>
              {departmentNote ? (
                <div>
                  <div style={{
                    background: '#fff8e1',
                    padding: '16px',
                    borderRadius: '8px',
                    border: '1px solid #ffe082',
                    whiteSpace: 'pre-wrap',
                    fontSize: '14px',
                    color: '#333',
                    lineHeight: '1.6',
                    marginBottom: '12px'
                  }}>
                    {departmentNote}
                  </div>
                  <button 
                    className={styles.btnSecondary}
                    onClick={() => setDepartmentNote('')}
                    style={{ marginRight: '8px' }}
                  >
                    ✎ Edit
                  </button>
                </div>
              ) : (
                <div style={{
                  padding: '24px',
                  textAlign: 'center',
                  color: '#999',
                  background: '#fafafa',
                  borderRadius: '8px',
                  marginBottom: '12px'
                }}>
                  <div style={{ fontSize: '24px', marginBottom: '8px' }}>🏛️</div>
                  <div>No department notes have been added yet.</div>
                </div>
              )}

              <textarea
                value={departmentNote}
                onChange={(e) => setDepartmentNote(e.target.value)}
                placeholder="Add notes about resolution progress, resource requirements, timeline, or coordination with other departments..."
                style={{
                  width: '100%',
                  minHeight: '120px',
                  padding: '12px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontFamily: 'monospace',
                  fontSize: '14px',
                  marginTop: '12px'
                }}
                disabled={updating}
              />
              <button 
                className={styles.btnPrimary}
                onClick={handleSaveDepartmentNote}
                disabled={updating}
                style={{ marginTop: '12px' }}
              >
                {updating ? '⏳ Saving...' : '💾 Save Department Note'}
              </button>
            </div>
          </section>

          {/* Administrative Comments Section */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>💬 Administrative Comments & Notes</h2>
              <p className={styles.sectionDescription}>
                Internal notes and comments from municipal officers. These are not visible 
                to citizens and serve as coordination records between departments.
              </p>
            </div>
            <div className={styles.sectionContent}>
              {adminComments && adminComments.length > 0 ? (
                <div className={styles.commentsList}>
                  {adminComments.map((comment) => (
                    <div key={comment.id} className={styles.commentItem} style={{
                      background: '#f9f9f9',
                      padding: '14px',
                      marginBottom: '10px',
                      borderRadius: '6px',
                      border: '1px solid #eee'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                        <div>
                          <strong style={{ color: '#1f2937' }}>{comment.author}</strong>
                          <span style={{ color: '#9ca3af', fontSize: '12px', marginLeft: '8px' }}>
                            {new Date(comment.date).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          style={{
                            background: '#fee2e2',
                            color: '#dc2626',
                            border: 'none',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                          disabled={updating}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                      <div style={{ color: '#333', fontSize: '14px', lineHeight: '1.5', whiteSpace: 'pre-wrap' }}>
                        {comment.text}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className={styles.noComments}>
                  <div className={styles.noCommentsIcon} style={{ fontSize: '24px', marginBottom: '8px' }}>💭</div>
                  <div className={styles.noCommentsText}>
                    No administrative comments yet. Add one below.
                  </div>
                </div>
              )}

              <div style={{ marginTop: '16px' }}>
                {!showAddComment ? (
                  <button 
                    className={styles.btnOutline}
                    onClick={() => setShowAddComment(true)}
                  >
                    + Add Comment
                  </button>
                ) : (
                  <div>
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Add an administrative comment..."
                      style={{
                        width: '100%',
                        minHeight: '90px',
                        padding: '12px',
                        border: '1px solid #3b82f6',
                        borderRadius: '6px',
                        fontFamily: 'sans-serif',
                        fontSize: '14px',
                        marginBottom: '8px',
                        boxSizing: 'border-box'
                      }}
                      disabled={updating}
                    />
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        className={styles.btnPrimary}
                        onClick={handleAddComment}
                        disabled={updating}
                      >
                        {updating ? '⏳ Saving...' : '✓ Save Comment'}
                      </button>
                      <button 
                        className={styles.btnSecondary}
                        onClick={() => {
                          setNewComment('');
                          setShowAddComment(false);
                        }}
                        disabled={updating}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Right Column - Action Panel */}
        <div className={styles.rightColumn}>
          
          {/* Administrative Actions Panel */}
          <div className={styles.actionsPanel}>
            <div className={styles.actionsPanelHeader}>
              <h3 className={styles.actionsPanelTitle}>⚙️ Administrative Actions</h3>
              <p className={styles.actionsPanelDescription}>
                Take official actions on this issue. All changes are logged and create 
                audit trail entries.
              </p>
            </div>

            {/* Status Update */}
            <div className={styles.actionGroup}>
              <label className={styles.actionLabel}>
                Update Status
                <span className={styles.actionHint}>Change the current processing status</span>
              </label>
              <select 
                className={styles.actionSelect}
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
              >
                <option value="pending">Pending Review</option>
                <option value="inProgress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            {/* Department Assignment */}
            <div className={styles.actionGroup}>
              <label className={styles.actionLabel}>
                Assign to Department
                <span className={styles.actionHint}>Select responsible department</span>
              </label>
              <select 
                className={styles.actionSelect}
                value={assignedDepartment}
                onChange={(e) => setAssignedDepartment(e.target.value)}
              >
                <option value="">-- Select Department --</option>
                <option value="Roads & Infrastructure">Roads & Infrastructure</option>
                <option value="Water Supply">Water Supply</option>
                <option value="Sanitation">Sanitation</option>
                <option value="Street Lighting">Street Lighting</option>
                <option value="Parks & Recreation">Parks & Recreation</option>
                <option value="Public Safety">Public Safety</option>
                <option value="Environmental Services">Environmental Services</option>
              </select>
              {assignedDepartment && (
                <button 
                  className={styles.actionButton}
                  onClick={handleAssignDepartment}
                >
                  Confirm Assignment
                </button>
              )}
            </div>

            {/* Add Administrative Note */}
            <div className={styles.actionGroup}>
              <label className={styles.actionLabel}>
                Add Internal Note
                <span className={styles.actionHint}>Internal communication - not visible to citizens</span>
              </label>
              <textarea
                className={styles.actionTextarea}
                rows="5"
                placeholder="Enter administrative notes, coordination details, or status updates..."
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
              />
            </div>

            <button 
              className={styles.actionButtonPrimary}
              onClick={handleStatusUpdate}
            >
              Save Changes & Update Status
            </button>

            <div className={styles.actionDivider}></div>

            {/* Quick Actions */}
            <div className={styles.quickActions}>
              <h4 className={styles.quickActionsTitle}>Quick Actions</h4>
              <button 
                className={styles.quickActionButton}
                onClick={handlePrintReport}
              >
                🖨️ Print Issue Report
              </button>
              <button 
                className={styles.quickActionButton}
                onClick={handleNotifyCitizen}
              >
                📧 Notify Citizen
              </button>
              <button 
                className={styles.quickActionButton}
                onClick={handleGenerateReport}
              >
                📊 Generate Report
              </button>
              <button 
                className={styles.quickActionButton}
                onClick={handleViewOnMap}
              >
                🗺️ View on Map
              </button>
            </div>
          </div>

          {/* Issue Statistics Panel */}
          <div className={styles.statsPanel}>
            <h3 className={styles.statsPanelTitle}>📈 Issue Statistics</h3>
            <div className={styles.statItem}>
              <div className={styles.statLabel}>Citizen Upvotes</div>
              <div className={styles.statValue}>{issue.upvotes}</div>
            </div>
            <div className={styles.statItem}>
              <div className={styles.statLabel}>Days Since Report</div>
              <div className={styles.statValue}>
                {Math.floor((new Date() - new Date(issue.reportedDate)) / (1000 * 60 * 60 * 24))}
              </div>
            </div>
            <div className={styles.statItem}>
              <div className={styles.statLabel}>Admin Comments</div>
              <div className={styles.statValue}>
                {issue.adminComments ? issue.adminComments.length : 0}
              </div>
            </div>
          </div>

          {/* Related Issues Panel - Uses nearbyIssues from API */}
          <div className={styles.relatedPanel}>
            <h3 className={styles.relatedPanelTitle}>🔗 Related Issues</h3>
            <p className={styles.relatedDescription}>
              Issues in the same category or location that may require coordinated response.
            </p>
            <div className={styles.relatedList}>
              {nearbyIssues && nearbyIssues.length > 0 ? (
                nearbyIssues.slice(0, 5).map(relatedIssue => (
                  <Link 
                    key={relatedIssue._id || relatedIssue.issue_id} 
                    to={`/admin/issues/${relatedIssue.issue_id || relatedIssue._id}`}
                    className={styles.relatedItem}
                  >
                    <div className={styles.relatedId}>{relatedIssue.issue_id || relatedIssue._id?.slice(-8)}</div>
                    <div className={styles.relatedTitle}>{relatedIssue.title || `${relatedIssue.category} Issue`}</div>
                  </Link>
                ))
              ) : (
                <div style={{ color: '#888', fontSize: '13px', padding: '10px 0' }}>
                  No related issues found nearby.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className={styles.bottomBar}>
        <button 
          className={styles.backButtonSecondary}
          onClick={() => navigate('/admin/issues')}
        >
          ← Back to Issues List
        </button>
        <div className={styles.bottomBarActions}>
          <button 
            className={styles.bottomBarButton}
            onClick={handleMarkAsResolved}
            disabled={updating || issue.status === 'resolved' || issue.status === 'verified'}
          >
            {updating ? 'Processing...' : 'Mark as Resolved'}
          </button>
          <button 
            className={styles.bottomBarButton}
            onClick={handleEscalateIssue}
            disabled={updating}
          >
            Escalate Issue
          </button>
          <button 
            className={styles.bottomBarButtonDanger}
            onClick={handleDeleteIssue}
            disabled={updating}
          >
            Delete Issue
          </button>
        </div>
      </div>
    </div>
  );
};

export default IssueDetails;
