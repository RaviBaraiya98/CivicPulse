import express from 'express';
import {
    bulkAssignDepartment,
    bulkChangeStatus,
    deleteIssue,
    exportIssues,
    getCitizenTrackingDetails,
    getClusters,
    getEscalationSummary,
    getHotspots,
    getIssueById,
    getIssues,
    getIssueStats,
    getReports,
    getZoneRisk,
    refreshEscalationStatus,
    reportIssue,
    updateIssueStatus
} from '../controllers/issueController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { upload } from '../utils/uploadConfig.js';

const router = express.Router();

/**
 * Public routes
 */
// Report new issue (with optional image upload)
router.post('/report', upload.single('image'), reportIssue);

// Get recent issues for tracking page (public - limited data)
router.get('/recent', getIssues);

// Track issue by ID (public - no auth required)
router.get('/track/:issueId', getIssueById);

// Citizen tracking with sanitized data (public)
router.get('/citizen/track/:issueId', getCitizenTrackingDetails);

/**
 * Protected routes (require authentication)
 */
// Get issue statistics (must be before /:issueId to avoid conflict)
router.get('/stats/overview', protect, getIssueStats);

// Get escalation summary (Admin - dashboard view)
router.get('/escalation/summary', protect, authorize('admin'), getEscalationSummary);

// Refresh escalation status for all active issues (Admin)
router.post('/escalation/refresh', protect, authorize('admin'), refreshEscalationStatus);

// Get hotspot data for heatmap visualization
router.get('/hotspots', protect, getHotspots);

// Get rule-based issue clusters (Module 7)
router.get('/clusters', protect, getClusters);

// Get zone risk scores (Module 8)
router.get('/zone-risk', protect, getZoneRisk);

// Bulk assign issues to department (Admin only)
router.post('/bulk-assign', protect, authorize('admin'), bulkAssignDepartment);

// Bulk change status for multiple issues (Admin only)
router.post('/bulk-status', protect, authorize('admin'), bulkChangeStatus);

// Export issues to CSV or PDF (Admin only)
router.post('/export', protect, authorize('admin'), exportIssues);

// Admin Reports - Monthly/periodic reports with aggregated data (Admin only)
router.get('/reports', protect, authorize('admin'), getReports);

// Get all issues with filters
router.get('/', protect, getIssues);

// Get single issue by ID
router.get('/:issueId', protect, getIssueById);

// Update issue status
router.put('/:issueId/status', protect, updateIssueStatus);

// Delete issue (admin only)
router.delete('/:issueId', protect, authorize('admin'), deleteIssue);

export default router;
