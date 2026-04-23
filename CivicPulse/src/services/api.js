// API Configuration
// Using relative URL because Vite proxy forwards /api to http://localhost:5000/api
const API_BASE_URL = '/api';

// Helper function to get auth token (exported for use in other components)
export const getAuthToken = () => {
  try {
    // Check admin token first (for admin routes)
    const currentAdmin = localStorage.getItem('civicpulse_current_admin');
    if (currentAdmin) {
      const admin = JSON.parse(currentAdmin);
      if (admin && admin.token) {
        return admin.token;
      }
    }
    
    // Fallback to user token (for citizen routes)
    const currentUser = localStorage.getItem('civicpulse_current_user');
    if (currentUser) {
      const user = JSON.parse(currentUser);
      if (user && user.token) {
        return user.token;
      }
    }
  } catch (error) {
    console.error('Error retrieving auth token:', error);
  }
  
  return null;
};

// Helper function to handle API responses
const handleResponse = async (response) => {
  // Check if response has content
  const contentType = response.headers.get('content-type');
  
  // If no content or not JSON, handle appropriately
  if (!contentType || !contentType.includes('application/json')) {
    if (!response.ok) {
      throw new Error(`Server error: ${response.status} ${response.statusText}`);
    }
    // Try to get text for debugging
    const text = await response.text();
    console.error('Non-JSON response:', text);
    throw new Error('Server returned invalid response format');
  }
  
  // Try to parse JSON with error handling
  let data;
  try {
    const text = await response.text();
    if (!text || text.trim() === '') {
      throw new Error('Empty response from server');
    }
    data = JSON.parse(text);
  } catch (parseError) {
    console.error('JSON parse error:', parseError);
    throw new Error('Invalid JSON response from server. Please check if backend is running.');
  }
  
  if (!response.ok) {
    throw new Error(data.message || `API request failed: ${response.status}`);
  }
  
  return data;
};

// ============= Issue APIs =============

/**
 * Report a new issue (Public API)
 */
export const reportIssue = async (issueData, imageFile) => {
  try {
    const formData = new FormData();
    
    // Append all fields
    formData.append('category', issueData.category);
    formData.append('description', issueData.description);
    formData.append('latitude', issueData.latitude);
    formData.append('longitude', issueData.longitude);
    formData.append('zone', issueData.zone);
    
    if (issueData.reported_by) {
      formData.append('reported_by', issueData.reported_by);
    }
    
    if (issueData.contact) {
      formData.append('contact', issueData.contact);
    }
    
    // Append image if provided
    if (imageFile) {
      formData.append('image', imageFile);
    }

    const response = await fetch(`${API_BASE_URL}/issues/report`, {
      method: 'POST',
      body: formData,
    });

    return handleResponse(response);
  } catch (error) {
    // Check if it's a network error
    if (error.message === 'Failed to fetch') {
      throw new Error('Cannot connect to server. Please make sure the backend is running on http://localhost:5000');
    }
    throw error;
  }
};

/**
 * Get all issues with filters (Admin)
 */
export const getIssues = async (filters = {}) => {
  const token = getAuthToken();

  // Keep dataset scope consistent across modules by default.
  // Callers can still override page/limit/sort via filters.
  const effectiveFilters = {
    page: 1,
    limit: 10000,
    sortBy: 'createdAt',
    sortOrder: 'desc',
    ...filters,
  };
  
  // Build query string
  const queryParams = new URLSearchParams();
  Object.keys(effectiveFilters).forEach(key => {
    if (effectiveFilters[key] !== undefined && effectiveFilters[key] !== null && effectiveFilters[key] !== '') {
      queryParams.append(key, effectiveFilters[key]);
    }
  });

  const response = await fetch(`${API_BASE_URL}/issues?${queryParams}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  return handleResponse(response);
};

/**
 * Get recent issues (Public - for tracking page)
 */
export const getRecentIssues = async (limit = 6) => {
  const response = await fetch(`${API_BASE_URL}/issues/recent?limit=${limit}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  return handleResponse(response);
};

/**
 * Track issue by ID (Public - no auth required)
 */
export const trackIssueById = async (issueId) => {
  const response = await fetch(`${API_BASE_URL}/issues/track/${issueId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  return handleResponse(response);
};

/**
 * Get single issue by ID (Admin - requires auth)
 */
export const getIssueById = async (issueId) => {
  const token = getAuthToken();

  const response = await fetch(`${API_BASE_URL}/issues/${issueId}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  return handleResponse(response);
};

/**
 * Update issue status (Admin)
 */
export const updateIssueStatus = async (issueId, statusData) => {
  const token = getAuthToken();

  const response = await fetch(`${API_BASE_URL}/issues/${issueId}/status`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(statusData),
  });

  return handleResponse(response);
};

/**
 * Delete issue (Admin only)
 */
export const deleteIssue = async (issueId) => {
  const token = getAuthToken();

  const response = await fetch(`${API_BASE_URL}/issues/${issueId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  return handleResponse(response);
};

/**
 * Get issue statistics (Admin)
 */
export const getIssueStats = async () => {
  const token = getAuthToken();

  const response = await fetch(`${API_BASE_URL}/issues/stats/overview`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  return handleResponse(response);
};

/**
 * Get hotspot data for heatmap visualization (Admin)
 * 
 * PURPOSE: Hotspot Detection & Heatmap Visualization Module
 * Returns geographic coordinates for density-based heatmap rendering
 * 
 * @param {Object} filters - Filter parameters
 * @param {string} filters.category - Issue category (or 'all')
 * @param {string} filters.zone - Geographic zone (or 'all')
 * @param {string} filters.startDate - Start date for filtering (ISO format)
 * @param {string} filters.endDate - End date for filtering (ISO format)
 * 
 * @returns {Promise} Response with heatmap data array
 */
export const getHotspots = async (filters = {}) => {
  const token = getAuthToken();
  
  // Build query string
  const queryParams = new URLSearchParams();
  Object.keys(filters).forEach(key => {
    if (filters[key] && filters[key] !== 'all') {
      queryParams.append(key, filters[key]);
    }
  });

  const response = await fetch(`${API_BASE_URL}/issues/hotspots?${queryParams}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  return handleResponse(response);
};

/**
 * Get rule-based issue clusters (Admin)
 * 
 * PURPOSE: MODULE 7 - Rule-Based Issue Clustering
 * Returns clusters of similar issues grouped by:
 * - Same category
 * - Geographic proximity (within radius)
 * - Time window
 * 
 * @param {Object} params - Clustering parameters
 * @param {string} params.category - Issue category filter
 * @param {string} params.zone - Zone filter
 * @param {number} params.radius - Clustering radius in meters (default 300)
 * @param {number} params.days - Time window in days (default 7)
 * 
 * @returns {Promise} Response with cluster data
 */
export const getClusters = async (params = {}) => {
  const token = getAuthToken();
  
  // Build query string
  const queryParams = new URLSearchParams();
  Object.keys(params).forEach(key => {
    if (params[key]) {
      queryParams.append(key, params[key]);
    }
  });

  const response = await fetch(`${API_BASE_URL}/issues/clusters?${queryParams}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  return handleResponse(response);
};

/**
 * Get zone risk scores (Admin)
 * 
 * PURPOSE: MODULE 8 - Zone Risk Scoring & Predictive Maintenance
 * Returns risk assessment for each zone using rule-based scoring:
 * - Issue count weight
 * - Severity distribution
 * - Open issue rate
 * - Resolution time
 * 
 * @param {Object} params - Parameters
 * @param {number} params.days - Time window for analysis (default 30)
 * 
 * @returns {Promise} Response with zone risk data
 */
export const getZoneRisk = async (params = {}) => {
  const token = getAuthToken();
  
  // Build query string
  const queryParams = new URLSearchParams();
  Object.keys(params).forEach(key => {
    if (params[key]) {
      queryParams.append(key, params[key]);
    }
  });

  const response = await fetch(`${API_BASE_URL}/issues/zone-risk?${queryParams}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  return handleResponse(response);
};

// ============= Admin APIs =============

/**
 * Admin login
 */
export const adminLogin = async (username, password) => {
  try {
    console.log('Attempting admin login:', { username });
    console.log('API endpoint:', `${API_BASE_URL}/admin/login`);
    
    const response = await fetch(`${API_BASE_URL}/admin/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });

    console.log('Login response status:', response.status);
    const result = await handleResponse(response);
    console.log('Login result:', result);
    return result;
  } catch (error) {
    console.error('Admin login error:', error);
    // Check if it's a network error
    if (error.message === 'Failed to fetch' || error.message.includes('NetworkError')) {
      throw new Error('Cannot connect to server. Please ensure backend is running on http://localhost:5000');
    }
    throw new Error(error.message || 'Login failed. Please try again.');
  }
};

/**
 * Get admin profile
 */
export const getAdminProfile = async () => {
  const token = getAuthToken();

  const response = await fetch(`${API_BASE_URL}/admin/profile`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  return handleResponse(response);
};

/**
 * Update admin profile
 */
export const updateAdminProfile = async (profileData) => {
  const token = getAuthToken();

  const response = await fetch(`${API_BASE_URL}/admin/profile`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(profileData),
  });

  return handleResponse(response);
};

/**
 * Change password
 */
export const changePassword = async (currentPassword, newPassword) => {
  const token = getAuthToken();

  const response = await fetch(`${API_BASE_URL}/admin/change-password`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ currentPassword, newPassword }),
  });

  return handleResponse(response);
};

/**
 * Create new admin (Admin only)
 */
export const adminSignup = async (adminData) => {
  const token = getAuthToken();

  const response = await fetch(`${API_BASE_URL}/admin/signup`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(adminData),
  });

  return handleResponse(response);
};

/**
 * Create new admin (Admin only)
 */
export const createAdmin = async (adminData) => {
  const token = getAuthToken();

  const response = await fetch(`${API_BASE_URL}/admin/signup`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(adminData),
  });

  return handleResponse(response);
};

// ============= Health Check =============

/**
 * Check API health
 */
export const checkAPIHealth = async () => {
  const response = await fetch(`${API_BASE_URL}/health`, {
    method: 'GET',
  });

  return handleResponse(response);
};

/**
 * Bulk assign issues to department
 */
export const bulkAssignDepartment = async (issueIds, departmentData) => {
  const token = getAuthToken();
  
  const response = await fetch(`${API_BASE_URL}/issues/bulk-assign`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      issueIds,
      ...departmentData
    })
  });

  return handleResponse(response);
};

/**
 * Bulk change status for multiple issues
 */
export const bulkChangeStatus = async (issueIds, newStatus, remark) => {
  const token = getAuthToken();
  
  const response = await fetch(`${API_BASE_URL}/issues/bulk-status`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      issueIds,
      newStatus,
      remark
    })
  });

  return handleResponse(response);
};

/**
 * Export issues to CSV or PDF
 */
export const exportIssues = async (issueIds, format) => {
  const token = getAuthToken();
  
  const response = await fetch(`${API_BASE_URL}/issues/export`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      issueIds,
      format
    })
  });

  // For file downloads, handle differently
  if (response.ok) {
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `issues-export-${Date.now()}.${format}`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
    
    return { success: true, message: 'Export successful' };
  } else {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Export failed');
  }
};
