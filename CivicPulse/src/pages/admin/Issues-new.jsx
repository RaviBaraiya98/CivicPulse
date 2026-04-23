import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '../../components/ui/StatusBadge';
import { getCategoryName, issueCategories } from '../../data/mockData';
import { getIssues } from '../../services/api';
import styles from './Issues-new.module.css';

/**
 * Issues Management Page - Primary Daily Working Page
 * 
 * PURPOSE: Main operational page for municipal officers
 * Designed for prolonged daily use - reviewing, processing, and managing civic issues
 * This is NOT a summary page - it's a comprehensive work interface
 */
const Issues = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    status: 'all',
    category: 'all',
    severity: 'all',
    zone: 'all',
    search: '',
    dateFrom: '',
    dateTo: '',
  });

  const [selectedIssues, setSelectedIssues] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Fetch issues from backend
  useEffect(() => {
    fetchIssues();
  }, [filters]);

  const fetchIssues = async () => {
    try {
      setLoading(true);
      setError(null);

      // Build filter params
      const params = {};
      if (filters.status !== 'all') params.status = filters.status;
      if (filters.category !== 'all') params.category = filters.category;
      if (filters.severity !== 'all') params.severity = filters.severity;
      if (filters.zone !== 'all') params.zone = filters.zone;
      if (filters.search) params.search = filters.search;
      if (filters.dateFrom) params.startDate = filters.dateFrom;
      if (filters.dateTo) params.endDate = filters.dateTo;
      params.page = currentPage;
      params.limit = itemsPerPage;

      const response = await getIssues(params);
      
      if (response.success) {
        // Transform backend data to match frontend format
        const transformedIssues = response.data.map(issue => ({
          id: issue.issue_id,
          title: getCategoryName(issue.category) + ' in ' + issue.zone,
          category: issue.category,
          description: issue.description,
          status: issue.status,
          severity: issue.severity,
          location: {
            zone: issue.zone,
            address: `${issue.latitude.toFixed(4)}, ${issue.longitude.toFixed(4)}`,
            coordinates: { lat: issue.latitude, lng: issue.longitude }
          },
          timestamp: issue.createdAt,
          image_url: issue.image_url,
          reported_by: issue.reported_by,
          upvotes: issue.upvotes || 0
        }));
        
        setIssues(transformedIssues);
      }
    } catch (err) {
      console.error('Failed to fetch issues:', err);
      setError(err.message || 'Failed to load issues');
      setIssues([]);
    } finally {
      setLoading(false);
    }
  };

  // Pagination
  const totalPages = Math.ceil(issues.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedIssues = issues.slice(startIndex, startIndex + itemsPerPage);

  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({ ...prev, [filterName]: value }));
    setCurrentPage(1);
  };

  const handleSelectIssue = (issueId) => {
    setSelectedIssues(prev => 
      prev.includes(issueId) 
        ? prev.filter(id => id !== issueId)
        : [...prev, issueId]
    );
  };

  const handleSelectAll = () => {
    if (selectedIssues.length === paginatedIssues.length) {
      setSelectedIssues([]);
    } else {
      setSelectedIssues(paginatedIssues.map(issue => issue.id));
    }
  };

  return (
    <div className={styles.issuesPage}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div className={styles.headerContent}>
          <div className={styles.breadcrumb}>
            <Link to="/admin">Admin Portal</Link>
            <span className={styles.separator}>/</span>
            <span>Issue Management</span>
          </div>
          <h1 className={styles.pageTitle}>Civic Issues Management System</h1>
          <p className={styles.pageDescription}>
            This is the primary operational interface for reviewing, assigning, and managing 
            citizen-reported civic issues. Each issue requires careful review by municipal 
            officers before classification and assignment to appropriate departments. Use the 
            comprehensive filters below to locate specific issues, then access detailed views 
            for administrative action.
          </p>
          <div className={styles.metaInfo}>
            <span>Total Issues: <strong>{issues.length}</strong></span>
            <span className={styles.divider}>•</span>
            <span>Filtered Results: <strong>{issues.length}</strong></span>
            <span className={styles.divider}>•</span>
            <span>Selected: <strong>{selectedIssues.length}</strong></span>
          </div>
        </div>
      </div>

      {/* Filter Panel */}
      <div className={styles.filterPanel}>
        <div className={styles.filterHeader}>
          <h2 className={styles.filterTitle}>Search & Filter Controls</h2>
          <p className={styles.filterDescription}>
            Narrow down the issue list using multiple filter criteria. Filters are applied 
            immediately and work in combination to provide precise results.
          </p>
        </div>

        <div className={styles.filterGrid}>
          {/* Search */}
          <div className={styles.filterItem}>
            <label className={styles.filterLabel}>
              Keyword Search
              <span className={styles.filterHint}>Search by title, description, or ID</span>
            </label>
            <input
              type="text"
              className={styles.filterInput}
              placeholder="Enter search keywords..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </div>

          {/* Status */}
          <div className={styles.filterItem}>
            <label className={styles.filterLabel}>
              Issue Status
              <span className={styles.filterHint}>Filter by current processing status</span>
            </label>
            <select
              className={styles.filterSelect}
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending Review</option>
              <option value="inProgress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {/* Category */}
          <div className={styles.filterItem}>
            <label className={styles.filterLabel}>
              Issue Category
              <span className={styles.filterHint}>Filter by department/category</span>
            </label>
            <select
              className={styles.filterSelect}
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
            >
              <option value="all">All Categories</option>
              {issueCategories.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Severity */}
          <div className={styles.filterItem}>
            <label className={styles.filterLabel}>
              Severity Level
              <span className={styles.filterHint}>Filter by urgency/priority</span>
            </label>
            <select
              className={styles.filterSelect}
              value={filters.severity}
              onChange={(e) => handleFilterChange('severity', e.target.value)}
            >
              <option value="all">All Severity Levels</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {/* Zone */}
          <div className={styles.filterItem}>
            <label className={styles.filterLabel}>
              Municipal Zone
              <span className={styles.filterHint}>Filter by geographic zone</span>
            </label>
            <select
              className={styles.filterSelect}
              value={filters.zone}
              onChange={(e) => handleFilterChange('zone', e.target.value)}
            >
              <option value="all">All Zones</option>
              <option value="ward1">Ward 1</option>
              <option value="ward2">Ward 2</option>
              <option value="ward3">Ward 3</option>
              <option value="ward4">Ward 4</option>
              <option value="ward5">Ward 5</option>
              <option value="ward6">Ward 6</option>
              <option value="ward7">Ward 7</option>
            </select>
          </div>

          {/* Date Range */}
          <div className={styles.filterItem}>
            <label className={styles.filterLabel}>
              Date Range
              <span className={styles.filterHint}>Filter by report date</span>
            </label>
            <div className={styles.dateInputs}>
              <input
                type="date"
                className={styles.filterInput}
                value={filters.dateFrom}
                onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                placeholder="From"
              />
              <span>to</span>
              <input
                type="date"
                className={styles.filterInput}
                value={filters.dateTo}
                onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                placeholder="To"
              />
            </div>
          </div>
        </div>

        <div className={styles.filterActions}>
          <button 
            className={styles.filterButton}
            onClick={() => setFilters({
              status: 'all',
              category: 'all',
              severity: 'all',
              zone: 'all',
              search: '',
              dateFrom: '',
              dateTo: '',
            })}
          >
            Clear All Filters
          </button>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedIssues.length > 0 && (
        <div className={styles.bulkActionsBar}>
          <div className={styles.bulkInfo}>
            {selectedIssues.length} issue(s) selected
          </div>
          <div className={styles.bulkButtons}>
            <button className={styles.bulkButton}>Assign to Department</button>
            <button className={styles.bulkButton}>Change Status</button>
            <button className={styles.bulkButton}>Export Selection</button>
            <button 
              className={styles.bulkButtonCancel}
              onClick={() => setSelectedIssues([])}
            >
              Deselect All
            </button>
          </div>
        </div>
      )}

      {/* Issues Table */}
      <div className={styles.tableSection}>
        <div className={styles.tableSectionHeader}>
          <h2 className={styles.tableSectionTitle}>Issue Registry</h2>
          <p className={styles.tableSectionDescription}>
            Comprehensive list of all citizen-reported issues matching your filter criteria. 
            Click on any issue ID to access the detailed review interface. Use checkboxes for 
            bulk operations on multiple issues.
          </p>
        </div>

        {loading ? (
          <div className={styles.loadingContainer}>
            <p>Loading issues...</p>
          </div>
        ) : error ? (
          <div className={styles.errorContainer}>
            <p>Error: {error}</p>
            <button onClick={fetchIssues} className={styles.retryButton}>Retry</button>
          </div>
        ) : (
        <div className={styles.tableContainer}>
          <table className={styles.issuesTable}>
            <thead>
              <tr>
                <th className={styles.checkboxColumn}>
                  <input 
                    type="checkbox"
                    checked={selectedIssues.length === paginatedIssues.length && paginatedIssues.length > 0}
                    onChange={handleSelectAll}
                  />
                </th>
                <th>Issue ID</th>
                <th>Title & Description</th>
                <th>Category</th>
                <th>Severity</th>
                <th>Location</th>
                <th>Status</th>
                <th>Reported Date</th>
                <th>Upvotes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedIssues.length > 0 ? (
                paginatedIssues.map(issue => (
                  <tr key={issue.id} className={selectedIssues.includes(issue.id) ? styles.selectedRow : ''}>
                    <td className={styles.checkboxColumn}>
                      <input
                        type="checkbox"
                        checked={selectedIssues.includes(issue.id)}
                        onChange={() => handleSelectIssue(issue.id)}
                      />
                    </td>
                    <td className={styles.issueId}>
                      <code>{issue.id}</code>
                    </td>
                    <td className={styles.issueDetails}>
                      <div className={styles.issueTitle}>{issue.title}</div>
                      <div className={styles.issueDescription}>
                        {issue.description.substring(0, 120)}...
                      </div>
                      <div className={styles.issueMeta}>
                        Reported by: {issue.reportedBy}
                      </div>
                    </td>
                    <td>
                      <div className={styles.categoryTag}>
                        {getCategoryName(issue.category)}
                      </div>
                    </td>
                    <td>
                      <span className={`${styles.severityBadge} ${styles[issue.severity]}`}>
                        {issue.severity}
                      </span>
                    </td>
                    <td className={styles.locationCell}>
                      <div className={styles.ward}>{issue.location.ward}</div>
                      <div className={styles.address}>{issue.location.address}</div>
                    </td>
                    <td>
                      <StatusBadge status={issue.status} />
                    </td>
                    <td className={styles.dateCell}>
                      {new Date(issue.reportedDate).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className={styles.upvotesCell}>
                      <span className={styles.upvoteCount}>
                        👍 {issue.upvotes}
                      </span>
                    </td>
                    <td>
                      <Link 
                        to={`/admin/issues/${issue.id}`} 
                        className={styles.actionLink}
                      >
                        Review Details →
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10" className={styles.noResults}>
                    <div className={styles.noResultsContent}>
                      <div className={styles.noResultsIcon}>🔍</div>
                      <div className={styles.noResultsTitle}>No Issues Found</div>
                      <div className={styles.noResultsText}>
                        No issues match your current filter criteria. Try adjusting your filters 
                        or clearing them to see all available issues.
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>

        {/* Pagination */}
        {issues.length > itemsPerPage && (
          <div className={styles.pagination}>
            <div className={styles.paginationInfo}>
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, issues.length)} of {issues.length} issues
            </div>
            <div className={styles.paginationControls}>
              <button
                className={styles.paginationButton}
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => prev - 1)}
              >
                ← Previous
              </button>
              
              <div className={styles.paginationPages}>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      className={`${styles.paginationPage} ${currentPage === pageNum ? styles.activePage : ''}`}
                      onClick={() => setCurrentPage(pageNum)}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                className={styles.paginationButton}
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => prev + 1)}
              >
                Next →
              </button>
            </div>
          </div>
        )}
        </div>
        )}
      </div>

      {/* Usage Notes */}
      <div className={styles.usageNotes}>
        <div className={styles.notesBox}>
          <h3 className={styles.notesTitle}>📋 Using the Issue Management System</h3>
          <div className={styles.notesContent}>
            <p>
              <strong>This is the primary working interface for daily issue processing.</strong> 
              Municipal officers should use this page to:
            </p>
            <ul>
              <li>Review newly reported civic issues requiring attention</li>
              <li>Assign issues to appropriate departments and work teams</li>
              <li>Track status progression of ongoing resolution efforts</li>
              <li>Bulk process similar issues using selection checkboxes</li>
              <li>Generate filtered reports for specific zones or categories</li>
            </ul>
            <p className={styles.notesImportant}>
              <strong>Important:</strong> Each issue requires individual review before taking 
              administrative action. Ensure proper classification and assignment to maintain 
              accountability and citizen trust.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Issues;
