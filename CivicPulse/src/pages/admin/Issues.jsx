import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import AssignDepartmentModal from '../../components/ui/AssignDepartmentModal';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import ChangeStatusModal from '../../components/ui/ChangeStatusModal';
import { getCategoryName, getStatusName, issueCategories } from '../../data/mockData';
import { bulkAssignDepartment, bulkChangeStatus, getIssues } from '../../services/api';
import styles from './Issues.module.css';

/**
 * Admin Issues Page
 * Comprehensive list and management of all civic issues
 * Provides filtering, sorting, bulk actions, and quick access
 * 
 * WIRED: Bulk actions call backend APIs
 * - Assign to Department → calls bulkAssignDepartment API
 * - Change Status → calls bulkChangeStatus API
 * - Export Selection → downloads CSV
 * - Deselect All → clears selection
 * 
 * URL PARAMS SUPPORTED:
 * - ?zone=Zone%20A → filters by zone
 * - ?category=pothole → filters by category
 * - ?status=open → filters by status
 */
const Issues = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionFeedback, setActionFeedback] = useState(null);
  const [bulkLoading, setBulkLoading] = useState(false);
  
  // selectedIssueIds: array of issue IDs currently checked in the table
  // When length > 0, action bar is shown. When 0, action bar is hidden.
  const [selectedIssueIds, setSelectedIssueIds] = useState([]);
  
  // Initialize filters from URL params if present
  const [filters, setFilters] = useState({
    status: 'all',
    category: 'all',
    severity: 'all',
    escalation: 'all', // 'all', 'escalated', 'overdue', 'normal'
    zone: 'all',
    search: ''
  });

  // showAssignModal: controls visibility of the Assign Department modal
  const [showAssignModal, setShowAssignModal] = useState(false);
  // showStatusModal: controls visibility of the Change Status modal
  const [showStatusModal, setShowStatusModal] = useState(false);
  
  // Apply URL params to filters on mount
  useEffect(() => {
    const zoneParam = searchParams.get('zone');
    const categoryParam = searchParams.get('category');
    const statusParam = searchParams.get('status');
    const severityParam = searchParams.get('severity');
    const escalationParam = searchParams.get('escalation');
    
    setFilters(prev => ({
      ...prev,
      zone: zoneParam || 'all',
      category: categoryParam || 'all',
      status: statusParam || 'all',
      severity: severityParam || 'all',
      escalation: escalationParam || 'all'
    }));
  }, [searchParams]);

  // Fetch issues on mount
  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = async () => {
    try {
      setLoading(true);
      
      // Check if user is logged in
      const currentAdmin = localStorage.getItem('civicpulse_current_admin');
      if (!currentAdmin) {
        setError('Please login as admin first');
        setLoading(false);
        return;
      }
      
      console.log('Fetching issues...');
      const response = await getIssues();
      console.log('API response:', response);
      
      // API returns { success, data: [...], pagination }
      const issuesList = response.data || response || [];
      setIssues(Array.isArray(issuesList) ? issuesList : []);
      setError(null);
    } catch (err) {
      console.error('Error fetching issues:', err);
      
      // If 401, redirect to login
      if (err.message.includes('401') || err.message.includes('Unauthorized')) {
        setError('Session expired. Please login again.');
        localStorage.removeItem('civicpulse_current_admin');
        window.location.href = '/admin/login';
        return;
      }
      
      setError(err.message || 'Failed to load issues. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filteredIssues = issues.filter(issue => {
    if (filters.status !== 'all' && issue.status !== filters.status) return false;
    if (filters.category !== 'all' && issue.category !== filters.category) return false;
    if (filters.severity !== 'all' && issue.severity !== filters.severity) return false;
    if (filters.zone !== 'all' && issue.zone !== filters.zone) return false;
    
    // Escalation filter
    if (filters.escalation === 'escalated' && !issue.escalation_required) return false;
    if (filters.escalation === 'overdue' && !issue.is_overdue) return false;
    if (filters.escalation === 'normal' && (issue.escalation_required || issue.is_overdue)) return false;
    
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesId = issue.issue_id?.toLowerCase().includes(searchLower);
      const matchesDesc = issue.description?.toLowerCase().includes(searchLower);
      const matchesZone = issue.zone?.toLowerCase().includes(searchLower);
      if (!matchesId && !matchesDesc && !matchesZone) return false;
    }
    return true;
  });

  // Calculate escalation stats for summary display
  const escalationStats = {
    total: issues.length,
    escalated: issues.filter(i => i.escalation_required).length,
    overdue: issues.filter(i => i.is_overdue).length,
    urgent: issues.filter(i => i.priority === 'Urgent').length
  };

  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  // ========== SELECTION HANDLERS ==========
  
  // handleSelectAll: check/uncheck all visible issues
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIssueIds(filteredIssues.map(issue => issue.issue_id || issue._id));
    } else {
      setSelectedIssueIds([]);
    }
  };

  // handleSelectIssue: toggle single issue in selection array
  const handleSelectIssue = (issueId) => {
    setSelectedIssueIds(prev => {
      if (prev.includes(issueId)) {
        return prev.filter(id => id !== issueId);
      } else {
        return [...prev, issueId];
      }
    });
  };

  // handleDeselectAll: clear all selections (Deselect All button)
  const handleDeselectAll = () => {
    setSelectedIssueIds([]);
  };

  // ========== BULK ACTION HANDLERS - WIRED TO BACKEND ==========
  
  // handleAssignClick: opens the Assign Department modal
  const handleAssignClick = () => {
    setShowAssignModal(true);
  };

  // handleChangeStatusClick: opens the Change Status modal
  const handleChangeStatusClick = () => {
    setShowStatusModal(true);
  };

  // handleAssignSubmit: calls bulkAssignDepartment API
  const handleAssignSubmit = async (formData) => {
    try {
      setBulkLoading(true);
      const response = await bulkAssignDepartment(selectedIssueIds, formData);
      
      if (response.success) {
        setActionFeedback({
          type: 'success',
          message: `Successfully assigned ${response.data?.assignedCount ?? selectedIssueIds.length} issue(s) to ${formData.department}`
        });
        setShowAssignModal(false);
        setSelectedIssueIds([]);
        // Refresh issues list to reflect changes
        await fetchIssues();
      } else {
        setActionFeedback({
          type: 'error',
          message: response.message || 'Failed to assign issues'
        });
      }
    } catch (err) {
      setActionFeedback({
        type: 'error',
        message: err.message || 'Failed to assign issues'
      });
    } finally {
      setBulkLoading(false);
      setTimeout(() => setActionFeedback(null), 4000);
    }
  };

  // handleStatusSubmit: calls bulkChangeStatus API
  const handleStatusSubmit = async (formData) => {
    try {
      setBulkLoading(true);
      const response = await bulkChangeStatus(selectedIssueIds, formData.status, formData.remark);
      
      if (response.success) {
        setActionFeedback({
          type: 'success',
          message: `Successfully updated ${response.data?.updatedCount ?? selectedIssueIds.length} issue(s) to ${formData.status}`
        });
        setShowStatusModal(false);
        setSelectedIssueIds([]);
        // Refresh issues list to reflect changes
        await fetchIssues();
      } else {
        setActionFeedback({
          type: 'error',
          message: response.message || 'Failed to update status'
        });
      }
    } catch (err) {
      setActionFeedback({
        type: 'error',
        message: err.message || 'Failed to update status'
      });
    } finally {
      setBulkLoading(false);
      setTimeout(() => setActionFeedback(null), 4000);
    }
  };

  // handleExportClick: downloads selected issues as CSV
  const handleExportClick = () => {
    const selectedIssuesData = issues.filter(issue => selectedIssueIds.includes(issue.issue_id || issue._id));
    const csvContent = generateCSV(selectedIssuesData);
    downloadCSV(csvContent, `issues-export-${Date.now()}.csv`);
    setActionFeedback({
      type: 'success',
      message: `Exported ${selectedIssuesData.length} issue(s) to CSV`
    });
    setTimeout(() => setActionFeedback(null), 3000);
  };
  
  // Helper: Generate CSV content
  const generateCSV = (data) => {
    const headers = ['Issue ID', 'Category', 'Zone', 'Status', 'Priority', 'Severity', 'Deadline', 'Escalated', 'Description'];
    const rows = data.map(issue => [
      issue.issue_id || issue._id,
      getCategoryName(issue.category),
      issue.zone,
      issue.status,
      issue.priority || 'Normal',
      issue.severity,
      issue.deadline ? new Date(issue.deadline).toLocaleDateString() : 'Not set',
      issue.escalation_required ? 'Yes' : 'No',
      `"${(issue.description || '').replace(/"/g, '""')}"`
    ]);
    return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  };
  
  // Helper: Download CSV file
  const downloadCSV = (content, filename) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className={styles.issuesPage}>
      {/* ========== ASSIGN DEPARTMENT MODAL ========== */}
      <AssignDepartmentModal
        isOpen={showAssignModal}
        onClose={() => setShowAssignModal(false)}
        onSubmit={handleAssignSubmit}
        selectedCount={selectedIssueIds.length}
      />
      
      {/* ========== CHANGE STATUS MODAL ========== */}
      <ChangeStatusModal
        isOpen={showStatusModal}
        onClose={() => setShowStatusModal(false)}
        onSubmit={handleStatusSubmit}
        selectedCount={selectedIssueIds.length}
      />
      
      {/* ========== ACTION FEEDBACK TOAST ========== */}
      {actionFeedback && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          padding: '16px 24px',
          borderRadius: '8px',
          background: actionFeedback.type === 'success' ? '#4caf50' : '#f44336',
          color: 'white',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          zIndex: 100000,
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          {actionFeedback.type === 'success' ? '✅' : '❌'} {actionFeedback.message}
        </div>
      )}

      {/* ========== ACTION BAR (only visible when selectedIssueIds.length > 0) ========== */}
      {selectedIssueIds.length > 0 && (
        <div style={{
          position: 'fixed',
          bottom: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          padding: '15px 25px',
          borderRadius: '12px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          zIndex: 99999
        }}>
          <span style={{ color: 'white', fontWeight: 'bold', fontSize: '16px' }}>
            {selectedIssueIds.length} selected
          </span>
          
          {/* Assign to Department button */}
          <button
            type="button"
            onClick={handleAssignClick}
            disabled={bulkLoading}
            style={{ padding: '10px 20px', background: '#4caf50', color: 'white', border: 'none', borderRadius: '5px', cursor: bulkLoading ? 'wait' : 'pointer', fontWeight: 'bold', opacity: bulkLoading ? 0.7 : 1 }}
          >
            👥 Assign to Department
          </button>
          
          {/* Change Status button */}
          <button
            type="button"
            onClick={handleChangeStatusClick}
            disabled={bulkLoading}
            style={{ padding: '10px 20px', background: '#2196f3', color: 'white', border: 'none', borderRadius: '5px', cursor: bulkLoading ? 'wait' : 'pointer', fontWeight: 'bold', opacity: bulkLoading ? 0.7 : 1 }}
          >
            🔄 Change Status
          </button>
          
          {/* Export Selection button */}
          <button
            type="button"
            onClick={handleExportClick}
            style={{ padding: '10px 20px', background: '#ff9800', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            📥 Export Selection
          </button>
          
          {/* Deselect All button */}
          <button
            type="button"
            onClick={handleDeselectAll}
            style={{ padding: '10px 20px', background: '#f44336', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            ✖ Deselect All
          </button>
        </div>
      )}

      <div className={styles.container}>
        {/* Page Header */}
        <header className={styles.header}>
          <div>
            <h1>All Issues</h1>
            <p className={styles.subtitle}>
              Manage and track all reported civic issues
            </p>
          </div>
        </header>

        {/* ========== ESCALATION SUMMARY PANEL ========== */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '16px',
          marginBottom: '20px'
        }}>
          {/* Total Issues */}
          <div style={{
            background: 'white',
            padding: '20px',
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#333' }}>
              {escalationStats.total}
            </div>
            <div style={{ color: '#666', marginTop: '4px' }}>Total Issues</div>
          </div>
          
          {/* Escalated */}
          <div 
            onClick={() => handleFilterChange('escalation', filters.escalation === 'escalated' ? 'all' : 'escalated')}
            style={{
              background: escalationStats.escalated > 0 ? '#fff5f5' : 'white',
              padding: '20px',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              textAlign: 'center',
              cursor: 'pointer',
              border: filters.escalation === 'escalated' ? '2px solid #f44336' : '2px solid transparent'
            }}
          >
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#f44336' }}>
              🚨 {escalationStats.escalated}
            </div>
            <div style={{ color: '#f44336', marginTop: '4px', fontWeight: 'bold' }}>Escalated</div>
          </div>
          
          {/* Overdue */}
          <div 
            onClick={() => handleFilterChange('escalation', filters.escalation === 'overdue' ? 'all' : 'overdue')}
            style={{
              background: escalationStats.overdue > 0 ? '#fff8e1' : 'white',
              padding: '20px',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              textAlign: 'center',
              cursor: 'pointer',
              border: filters.escalation === 'overdue' ? '2px solid #ff9800' : '2px solid transparent'
            }}
          >
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#ff9800' }}>
              ⚠️ {escalationStats.overdue}
            </div>
            <div style={{ color: '#ff9800', marginTop: '4px', fontWeight: 'bold' }}>Overdue</div>
          </div>
          
          {/* Urgent Priority */}
          <div 
            style={{
              background: escalationStats.urgent > 0 ? '#fce4ec' : 'white',
              padding: '20px',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              textAlign: 'center'
            }}
          >
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#e91e63' }}>
              🔥 {escalationStats.urgent}
            </div>
            <div style={{ color: '#e91e63', marginTop: '4px', fontWeight: 'bold' }}>Urgent Priority</div>
          </div>
        </div>

        {/* Filters */}
        <Card variant="elevated" className={styles.filtersCard}>
          <div className={styles.filters}>
            {/* Search */}
            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>Search</label>
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Search issues..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
              />
            </div>

            {/* Status Filter */}
            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>Status</label>
              <select
                className={styles.filterSelect}
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="open">Open</option>
                <option value="pending">Pending</option>
                <option value="inProgress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            {/* Category Filter */}
            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>Category</label>
              <select
                className={styles.filterSelect}
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
              >
                <option value="all">All Categories</option>
                {issueCategories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            {/* Zone Filter */}
            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>Zone</label>
              <select
                className={styles.filterSelect}
                value={filters.zone}
                onChange={(e) => handleFilterChange('zone', e.target.value)}
              >
                <option value="all">All Zones</option>
                <option value="Zone A">Zone A</option>
                <option value="Zone B">Zone B</option>
                <option value="Zone C">Zone C</option>
                <option value="Zone D">Zone D</option>
                <option value="Zone E">Zone E</option>
              </select>
            </div>

            {/* Severity Filter */}
            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>Severity</label>
              <select
                className={styles.filterSelect}
                value={filters.severity}
                onChange={(e) => handleFilterChange('severity', e.target.value)}
              >
                <option value="all">All Levels</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>

          <div className={styles.resultsCount}>
            Showing <strong>{filteredIssues.length}</strong> of <strong>{issues.length}</strong> issues
            {selectedIssueIds.length > 0 && (
              <span className={styles.selectedCount}>
                • <strong>{selectedIssueIds.length}</strong> selected
              </span>
            )}
          </div>
        </Card>

        {/* Issues Table */}
        <Card variant="elevated" className={styles.tableCard}>
          {loading && (
            <div className={styles.loadingState}>
              <p>Loading issues...</p>
            </div>
          )}

          {error && (
            <div className={styles.errorState}>
              <p>{error}</p>
              <button onClick={fetchIssues} className={styles.retryButton}>
                Retry
              </button>
            </div>
          )}

          {!loading && !error && (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.checkboxCell}>
                      <input
                        type="checkbox"
                        checked={selectedIssueIds.length === filteredIssues.length && filteredIssues.length > 0}
                        onChange={handleSelectAll}
                        className={styles.checkbox}
                      />
                    </th>
                    <th>Issue ID</th>
                    <th>Category</th>
                    <th>Zone</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Deadline</th>
                    <th>Escalation</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredIssues.length === 0 ? (
                    <tr>
                      <td colSpan="9" className={styles.emptyState}>
                        <span className={styles.emptyIcon}>📭</span>
                        <p>No issues found matching your filters</p>
                      </td>
                    </tr>
                  ) : (
                    filteredIssues.map(issue => {
                      // Determine row styling based on escalation/overdue status
                      const isOverdue = issue.is_overdue;
                      const isEscalated = issue.escalation_required;
                      let rowClass = selectedIssueIds.includes(issue._id) ? styles.selectedRow : '';
                      
                      // Add visual indicators for critical issues
                      const rowStyle = {};
                      if (isEscalated) {
                        rowStyle.background = 'rgba(244, 67, 54, 0.1)';
                        rowStyle.borderLeft = '4px solid #f44336';
                      } else if (isOverdue) {
                        rowStyle.background = 'rgba(255, 152, 0, 0.1)';
                        rowStyle.borderLeft = '4px solid #ff9800';
                      }
                      
                      return (
                        <tr 
                          key={issue._id} 
                          className={rowClass}
                          style={rowStyle}
                        >
                          <td className={styles.checkboxCell}>
                            <input
                              type="checkbox"
                              checked={selectedIssueIds.includes(issue.issue_id || issue._id)}
                              onChange={() => handleSelectIssue(issue.issue_id || issue._id)}
                              className={styles.checkbox}
                            />
                          </td>
                          <td>
                            <span className={styles.issueId}>#{issue.issue_id || issue._id.slice(-6)}</span>
                          </td>
                          <td>{getCategoryName(issue.category)}</td>
                          <td>{issue.zone}</td>
                          <td>
                            {/* Priority badge with color coding */}
                            <span style={{
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontSize: '12px',
                              fontWeight: 'bold',
                              background: issue.priority === 'Urgent' ? '#f44336' : 
                                         issue.priority === 'Normal' ? '#2196f3' : '#9e9e9e',
                              color: 'white'
                            }}>
                              {issue.priority || 'Normal'}
                            </span>
                          </td>
                          <td>
                            <Badge variant={issue.status} size="small">
                              {getStatusName(issue.status)}
                            </Badge>
                          </td>
                          <td>
                            {/* Deadline with overdue indicator */}
                            {issue.deadline ? (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                <span style={{ 
                                  color: isOverdue ? '#f44336' : '#666',
                                  fontWeight: isOverdue ? 'bold' : 'normal'
                                }}>
                                  {new Date(issue.deadline).toLocaleDateString()}
                                </span>
                                {isOverdue && (
                                  <span style={{ 
                                    fontSize: '11px', 
                                    color: '#f44336',
                                    fontWeight: 'bold'
                                  }}>
                                    ⚠️ OVERDUE
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span style={{ color: '#999' }}>Not set</span>
                            )}
                          </td>
                          <td>
                            {/* Escalation status with reason */}
                            {isEscalated ? (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                <span style={{
                                  padding: '4px 8px',
                                  borderRadius: '4px',
                                  fontSize: '11px',
                                  fontWeight: 'bold',
                                  background: '#f44336',
                                  color: 'white'
                                }}>
                                  🚨 ESCALATED
                                </span>
                                <span style={{ fontSize: '10px', color: '#666' }}>
                                  {issue.escalation_reasons?.join(', ') || 'SLA Breach'}
                                </span>
                              </div>
                            ) : (
                              <span style={{ color: '#4caf50', fontSize: '12px' }}>✓ Normal</span>
                            )}
                          </td>
                          <td>
                            <Link 
                              to={`/admin/issues/${issue.issue_id || issue._id}`}
                              className={styles.viewButton}
                            >
                              View
                            </Link>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default Issues;
