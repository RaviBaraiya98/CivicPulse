// Mock data for CivicPulse platform
// Simulates civic issues reported by citizens across various zones
// This data will be used throughout the application until backend integration

export const issueCategories = [
  { id: 'roads', name: 'Roads & Infrastructure', icon: '🛣️', color: '#795548' },
  { id: 'water', name: 'Water Supply', icon: '💧', color: '#2196f3' },
  { id: 'sanitation', name: 'Sanitation & Waste', icon: '🗑️', color: '#8d6e63' },
  { id: 'lighting', name: 'Street Lighting', icon: '💡', color: '#ffa726' },
  { id: 'drainage', name: 'Drainage & Sewage', icon: '🚰', color: '#546e7a' },
  { id: 'parks', name: 'Parks & Public Spaces', icon: '🌳', color: '#66bb6a' },
  { id: 'transport', name: 'Public Transport', icon: '🚌', color: '#42a5f5' },
  { id: 'other', name: 'Other Issues', icon: '📋', color: '#9e9e9e' },
];

// Geographic zones for issue mapping
export const zones = [
  { id: 'ward1', name: 'Ward 1', center: [40.7701, -73.9595] },
  { id: 'ward2', name: 'Ward 2', center: [40.7662, -73.9711] },
  { id: 'ward3', name: 'Ward 3', center: [40.7614, -73.9776] },
  { id: 'ward4', name: 'Ward 4', center: [40.7536, -73.9832] },
  { id: 'ward5', name: 'Ward 5', center: [40.7580, -73.9855] },
  { id: 'ward6', name: 'Ward 6', center: [40.7424, -73.9791] },
  { id: 'ward7', name: 'Ward 7', center: [40.7489, -73.9680] },
];

export const issueStatuses = [
  { id: 'pending', name: 'Pending Review', color: '#ffa726' },
  { id: 'inProgress', name: 'In Progress', color: '#42a5f5' },
  { id: 'resolved', name: 'Resolved', color: '#66bb6a' },
  { id: 'rejected', name: 'Rejected', color: '#ef5350' },
];

export const severityLevels = [
  { id: 'low', name: 'Low', color: '#66bb6a' },
  { id: 'medium', name: 'Medium', color: '#ffa726' },
  { id: 'high', name: 'High', color: '#ef5350' },
  { id: 'critical', name: 'Critical', color: '#c62828' },
];

// Sample civic issues with complete status history for tracking
export const mockIssues = [
  {
    id: 'CP-2024-001',
    title: 'Pothole on Main Street',
    description: 'Large pothole causing traffic issues near the intersection of Main Street and Park Avenue. Approximately 2 feet wide.',
    category: 'roads',
    severity: 'high',
    status: 'inProgress',
    location: {
      address: 'Main Street & Park Avenue, Downtown',
      lat: 40.7580,
      lng: -73.9855,
      ward: 'Ward 5',
      zone: 'ward5',
    },
    reportedBy: 'Anonymous Citizen',
    reportedDate: '2024-12-15T10:30:00Z',
    updatedDate: '2024-12-18T14:20:00Z',
    images: ['https://via.placeholder.com/400x300/666/fff?text=Pothole'],
    upvotes: 42,
    comments: 8,
    statusHistory: [
      { status: 'pending', date: '2024-12-15T10:30:00Z', note: 'Issue reported by citizen', officer: 'System' },
      { status: 'inProgress', date: '2024-12-18T14:20:00Z', note: 'Work order assigned to maintenance team', officer: 'John Smith' },
    ],
    assignedTo: 'Maintenance Team Alpha',
  },
  {
    id: 'CP-2024-002',
    title: 'Water Leakage in Residential Area',
    description: 'Continuous water leakage from underground pipe for the past 3 days. Water is flooding the street.',
    category: 'water',
    severity: 'critical',
    status: 'inProgress',
    location: {
      address: 'Green Valley Apartments, Block B',
      lat: 40.7614,
      lng: -73.9776,
      ward: 'Ward 3',
      zone: 'ward3',
    },
    reportedBy: 'Rajesh Kumar',
    reportedDate: '2024-12-18T08:15:00Z',
    updatedDate: '2024-12-19T09:00:00Z',
    images: ['https://via.placeholder.com/400x300/4fc3f7/fff?text=Water+Leak'],
    upvotes: 67,
    comments: 15,
    statusHistory: [
      { status: 'pending', date: '2024-12-18T08:15:00Z', note: 'Urgent water leak reported', officer: 'System' },
      { status: 'inProgress', date: '2024-12-19T09:00:00Z', note: 'Emergency team dispatched. Repair work started.', officer: 'Sarah Johnson' },
    ],
    assignedTo: 'Water Department - Emergency Team',
  },
  {
    id: 'CP-2024-003',
    title: 'Street Lights Not Working',
    description: 'All street lights on Oak Street have been non-functional for 2 weeks. Area becomes unsafe after dark.',
    category: 'lighting',
    severity: 'high',
    status: 'pending',
    location: {
      address: 'Oak Street, Sectors 12-14',
      lat: 40.7489,
      lng: -73.9680,
      ward: 'Ward 7',
      zone: 'ward7',
    },
    reportedBy: 'Priya Sharma',
    reportedDate: '2024-12-19T19:45:00Z',
    updatedDate: '2024-12-19T19:45:00Z',
    images: ['https://via.placeholder.com/400x300/424242/fff?text=Dark+Street'],
    upvotes: 38,
    comments: 12,
    statusHistory: [
      { status: 'pending', date: '2024-12-19T19:45:00Z', note: 'Issue under review', officer: 'System' },
    ],
  },
  {
    id: 'CP-2024-004',
    title: 'Overflowing Garbage Bins',
    description: 'Public garbage bins near the market have not been cleared for over a week. Creating sanitation issues.',
    category: 'sanitation',
    severity: 'medium',
    status: 'pending',
    location: {
      address: 'Central Market, Gate 2',
      lat: 40.7536,
      lng: -73.9832,
      ward: 'Ward 4',
      zone: 'ward4',
    },
    reportedBy: 'Anonymous Citizen',
    reportedDate: '2024-12-20T11:20:00Z',
    updatedDate: '2024-12-20T11:20:00Z',
    images: ['https://via.placeholder.com/400x300/8d6e63/fff?text=Garbage'],
    upvotes: 29,
    comments: 5,
    statusHistory: [
      { status: 'pending', date: '2024-12-20T11:20:00Z', note: 'Awaiting assignment', officer: 'System' },
    ],
  },
  {
    id: 'CP-2024-005',
    title: 'Blocked Drainage System',
    description: 'Drainage blocked causing waterlogging during rain. Affecting multiple houses.',
    category: 'drainage',
    severity: 'high',
    status: 'resolved',
    location: {
      address: 'Lakeview Colony, Street 8',
      lat: 40.7662,
      lng: -73.9711,
      ward: 'Ward 2',
      zone: 'ward2',
    },
    reportedBy: 'Amit Patel',
    reportedDate: '2024-12-10T07:30:00Z',
    updatedDate: '2024-12-17T16:45:00Z',
    resolvedDate: '2024-12-17T16:45:00Z',
    images: ['https://via.placeholder.com/400x300/546e7a/fff?text=Drainage'],
    upvotes: 51,
    comments: 18,
    resolutionNote: 'Drainage cleaned and debris removed. Issue resolved.',
    statusHistory: [
      { status: 'pending', date: '2024-12-10T07:30:00Z', note: 'Drainage issue reported', officer: 'System' },
      { status: 'inProgress', date: '2024-12-12T10:00:00Z', note: 'Team assigned for inspection', officer: 'Vikram Singh' },
      { status: 'resolved', date: '2024-12-17T16:45:00Z', note: 'Drainage cleaned successfully. Work completed.', officer: 'Vikram Singh' },
    ],
    assignedTo: 'PWD Drainage Team',
  },
  {
    id: 'CP-2024-006',
    title: 'Park Maintenance Required',
    description: 'Children\'s play area equipment damaged and needs repair. Swings broken.',
    category: 'parks',
    severity: 'low',
    status: 'pending',
    location: {
      address: 'Sunrise Park, Zone A',
      lat: 40.7701,
      lng: -73.9595,
      ward: 'Ward 1',
      zone: 'ward1',
    },
    reportedBy: 'Sarah Johnson',
    reportedDate: '2024-12-21T09:00:00Z',
    updatedDate: '2024-12-21T09:00:00Z',
    images: ['https://via.placeholder.com/400x300/81c784/fff?text=Park'],
    upvotes: 15,
    comments: 3,
    statusHistory: [
      { status: 'pending', date: '2024-12-21T09:00:00Z', note: 'Issue reported', officer: 'System' },
    ],
  },
];

// Dashboard statistics
export const dashboardStats = {
  totalIssues: 156,
  pendingIssues: 42,
  inProgressIssues: 38,
  resolvedIssues: 68,
  rejectedIssues: 8,
  avgResolutionTime: '5.2 days',
  citizenSatisfaction: 82,
  monthlyReports: 45,
};

// Mock analytics data for charts
export const issuesByCategory = [
  { category: 'Roads', count: 45 },
  { category: 'Water', count: 32 },
  { category: 'Sanitation', count: 28 },
  { category: 'Lighting', count: 22 },
  { category: 'Drainage', count: 18 },
  { category: 'Other', count: 11 },
];

export const issuesTrend = [
  { month: 'Jul', reported: 38, resolved: 32 },
  { month: 'Aug', reported: 42, resolved: 35 },
  { month: 'Sep', reported: 35, resolved: 38 },
  { month: 'Oct', reported: 48, resolved: 41 },
  { month: 'Nov', reported: 52, resolved: 45 },
  { month: 'Dec', reported: 45, resolved: 40 },
];

export const hotspotAreas = [
  { ward: 'Ward 5', issues: 34, status: 'high' },
  { ward: 'Ward 3', issues: 28, status: 'high' },
  { ward: 'Ward 7', issues: 24, status: 'medium' },
  { ward: 'Ward 4', issues: 21, status: 'medium' },
  { ward: 'Ward 2', issues: 18, status: 'low' },
  { ward: 'Ward 1', issues: 15, status: 'low' },
];

// Issue clusters for clustering analysis
export const issueClusters = [
  {
    id: 'cluster-1',
    name: 'Downtown Infrastructure',
    center: [40.7580, -73.9855],
    radius: 500,
    issueCount: 12,
    category: 'roads',
    severity: 'high',
    issues: ['CP-2024-001', 'CP-2024-007', 'CP-2024-012'],
  },
  {
    id: 'cluster-2',
    name: 'Ward 3 Water Issues',
    center: [40.7614, -73.9776],
    radius: 800,
    issueCount: 8,
    category: 'water',
    severity: 'critical',
    issues: ['CP-2024-002', 'CP-2024-018'],
  },
  {
    id: 'cluster-3',
    name: 'Market Area Sanitation',
    center: [40.7536, -73.9832],
    radius: 400,
    issueCount: 15,
    category: 'sanitation',
    severity: 'medium',
    issues: ['CP-2024-004', 'CP-2024-009'],
  },
];

// Zone risk assessment data
export const zoneRiskData = [
  {
    zone: 'ward1',
    name: 'Ward 1',
    riskLevel: 'low',
    totalIssues: 15,
    criticalIssues: 1,
    avgResolutionTime: 4.2,
    topCategory: 'parks',
    riskScore: 28,
  },
  {
    zone: 'ward2',
    name: 'Ward 2',
    riskLevel: 'low',
    totalIssues: 18,
    criticalIssues: 2,
    avgResolutionTime: 5.1,
    topCategory: 'drainage',
    riskScore: 35,
  },
  {
    zone: 'ward3',
    name: 'Ward 3',
    riskLevel: 'high',
    totalIssues: 28,
    criticalIssues: 5,
    avgResolutionTime: 6.8,
    topCategory: 'water',
    riskScore: 78,
  },
  {
    zone: 'ward4',
    name: 'Ward 4',
    riskLevel: 'medium',
    totalIssues: 21,
    criticalIssues: 3,
    avgResolutionTime: 5.5,
    topCategory: 'sanitation',
    riskScore: 52,
  },
  {
    zone: 'ward5',
    name: 'Ward 5',
    riskLevel: 'high',
    totalIssues: 34,
    criticalIssues: 6,
    avgResolutionTime: 7.2,
    topCategory: 'roads',
    riskScore: 82,
  },
  {
    zone: 'ward6',
    name: 'Ward 6',
    riskLevel: 'medium',
    totalIssues: 19,
    criticalIssues: 2,
    avgResolutionTime: 4.8,
    topCategory: 'lighting',
    riskScore: 45,
  },
  {
    zone: 'ward7',
    name: 'Ward 7',
    riskLevel: 'medium',
    totalIssues: 24,
    criticalIssues: 4,
    avgResolutionTime: 5.9,
    topCategory: 'lighting',
    riskScore: 58,
  },
];

// Mock admin users
export const mockAdmins = [
  { id: 1, name: 'Rajesh Kumar', role: 'Municipal Officer', email: 'rajesh@civic.gov' },
  { id: 2, name: 'Sarah Johnson', role: 'Senior Engineer', email: 'sarah@civic.gov' },
  { id: 3, name: 'Vikram Singh', role: 'Field Officer', email: 'vikram@civic.gov' },
  { id: 4, name: 'John Smith', role: 'Maintenance Supervisor', email: 'john@civic.gov' },
];

// Helper functions
export const getIssueById = (id) => {
  return mockIssues.find(issue => issue.id === id);
};

export const getIssuesByStatus = (status) => {
  return mockIssues.filter(issue => issue.status === status);
};

export const getIssuesByCategory = (category) => {
  return mockIssues.filter(issue => issue.category === category);
};

export const getCategoryName = (categoryId) => {
  const category = issueCategories.find(cat => cat.id === categoryId);
  return category ? category.name : 'Unknown';
};

export const getStatusName = (statusId) => {
  const status = issueStatuses.find(s => s.id === statusId);
  return status ? status.name : 'Unknown';
};

export const getSeverityName = (severityId) => {
  const severity = severityLevels.find(s => s.id === severityId);
  return severity ? severity.name : 'Unknown';
};
