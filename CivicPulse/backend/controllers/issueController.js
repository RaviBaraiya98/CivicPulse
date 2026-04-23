import mongoose from 'mongoose';
import Issue from '../models/Issue.js';
import {
    findNearbyIssues,
    getEscalationSummary as getEscalationSummaryText,
    processIssue
} from '../utils/slaEngine.js';
import { uploadToCloudinary } from '../utils/uploadConfig.js';

// ============================================================
// CITIZEN COMMUNICATION: STATUS MESSAGE TEMPLATES
// ============================================================

/**
 * Default citizen-facing message templates for each status
 * These are auto-generated but can be overridden by admin
 */
const STATUS_MESSAGE_TEMPLATES = {
  open: "Your issue has been received and is under review by municipal authorities.",
  pending: "Your issue is pending review and will be assigned shortly.",
  inProgress: "Work has been assigned and the issue is currently being addressed.",
  resolved: "The reported issue has been resolved. Thank you for helping improve the city.",
  verified: "The resolution has been verified by authorities and the case is now closed.",
  rejected: "After review, this issue could not be processed. Please contact support for details."
};

/**
 * Get citizen-facing message for a status
 * @param {string} status - The issue status
 * @param {string} customMessage - Optional custom message from admin
 * @returns {string} The citizen-facing message
 */
function getCitizenMessage(status, customMessage = null) {
  if (customMessage && customMessage.trim()) {
    return customMessage.trim();
  }
  return STATUS_MESSAGE_TEMPLATES[status] || "Status updated.";
}

function calculateDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// ============================================================
// HELPER: Enrich issue with real-time SLA/escalation data
// ============================================================

/**
 * Enrich a single issue with computed SLA/escalation fields
 * This runs on READ to ensure data is fresh
 * 
 * @param {object} issue - Mongoose document or plain object
 * @param {boolean} checkNearby - Whether to check for nearby issues (expensive)
 * @returns {object} Issue with enriched fields
 */
async function enrichIssueWithSLAData(issue, checkNearby = false) {
  // Get nearby issues for area-based escalation (optional)
  let nearbyIssues = [];
  if (checkNearby && issue._id) {
    nearbyIssues = await findNearbyIssues(Issue, issue);
  }
  
  // Run the SLA engine to get computed fields
  const slaData = processIssue(issue, nearbyIssues);
  
  // Convert to plain object if needed
  const issueObj = issue.toObject ? issue.toObject() : { ...issue };
  
  // Merge computed fields
  return {
    ...issueObj,
    is_overdue: slaData.is_overdue,
    escalation_required: slaData.escalation_required,
    escalation_reasons: slaData.escalation_reasons,
    escalation_details: slaData.escalation_details,
    escalation_summary: getEscalationSummaryText({
      escalation_required: slaData.escalation_required,
      escalation_reasons: slaData.escalation_reasons
    })
  };
}

/**
 * @route   POST /api/issues/report
 * @desc    Report a new civic issue (Public endpoint)
 * @access  Public
 */
export const reportIssue = async (req, res) => {
  try {
    const { category, description, latitude, longitude, zone, reported_by, contact } = req.body;

    // Validate required fields
    if (!category || !description || !latitude || !longitude || !zone) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: category, description, latitude, longitude, zone'
      });
    }

    // Validate description length
    if (description.length < 10 || description.length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Description must be between 10 and 500 characters'
      });
    }

    // Generate issue ID
    const year = new Date().getFullYear();
    const count = await Issue.countDocuments();
    const issue_id = `ISSUE-${year}-${String(count + 1).padStart(5, '0')}`;

    // Handle image upload if provided
    let image_url = null;
    if (req.file) {
      try {
        console.log('Uploading image to Cloudinary...', {
          size: req.file.size,
          mimetype: req.file.mimetype
        });
        image_url = await uploadToCloudinary(req.file.buffer, 'civicpulse/issues');
        console.log('Image uploaded successfully:', image_url);
      } catch (uploadError) {
        console.error('Cloudinary upload error:', uploadError);
        // Continue without image instead of failing entire request
        console.warn('Proceeding without image upload');
        image_url = null;
      }
    }

    // Determine severity based on category (simple logic)
    const severityMap = {
      'pothole': 'high',
      'garbage-overflow': 'medium',
      'streetlight-failure': 'medium',
      'water-leakage': 'high',
      'drainage-issue': 'high',
      'road-damage': 'critical'
    };
    const severity = severityMap[category] || 'medium';

    // Create new issue
    const newIssue = await Issue.create({
      issue_id,
      category,
      description,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      zone,
      severity,
      status: 'open',
      image_url,
      reported_by: reported_by || 'Anonymous',
      contact: contact || null,
      status_history: [{
        status: 'open',
        updated_by: 'System',
        comment: 'Issue reported by citizen',
        timestamp: new Date()
      }]
    });

    res.status(201).json({
      success: true,
      message: 'Issue reported successfully',
      data: {
        issue_id: newIssue.issue_id,
        category: newIssue.category,
        zone: newIssue.zone,
        status: newIssue.status,
        createdAt: newIssue.createdAt
      }
    });
  } catch (error) {
    console.error('Error in reportIssue:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to report issue',
      error: error.message
    });
  }
};

/**
 * @route   GET /api/issues
 * @desc    Get all issues with filters (Admin)
 * @access  Protected
 */
export const getIssues = async (req, res) => {
  try {
    const {
      status,
      category,
      severity,
      zone,
      search,
      startDate,
      endDate,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = {};

    if (status) {
      // Handle multiple statuses (comma-separated)
      const statuses = status.split(',');
      filter.status = { $in: statuses };
    }

    if (category) {
      const categories = category.split(',');
      filter.category = { $in: categories };
    }

    if (severity) {
      const severities = severity.split(',');
      filter.severity = { $in: severities };
    }

    if (zone) {
      const zones = zone.split(',');
      filter.zone = { $in: zones };
    }

    // Search in issue_id, description
    if (search) {
      filter.$or = [
        { issue_id: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Date range filter
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        filter.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        filter.createdAt.$lte = new Date(endDate);
      }
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Sort
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Execute query
    const issues = await Issue.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limitNum)
      .select('-status_history'); // Exclude status history for list view

    // Enrich each issue with real-time overdue/escalation status
    // Note: We skip nearby check for list view (performance)
    const enrichedIssues = await Promise.all(
      issues.map(issue => enrichIssueWithSLAData(issue, false))
    );

    // Get total count for pagination
    const totalIssues = await Issue.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: enrichedIssues,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalIssues / limitNum),
        totalIssues,
        issuesPerPage: limitNum
      }
    });
  } catch (error) {
    console.error('Error in getIssues:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch issues',
      error: error.message
    });
  }
};

/**
 * @route   GET /api/issues/:issueId
 * @desc    Get single issue details (Admin)
 * @access  Protected
 * 
 * Includes full SLA/escalation analysis with nearby issue check
 * Returns nearby similar issues for decision-making
 */
export const getIssueById = async (req, res) => {
  try {
    const { issueId } = req.params;

    const issue = await Issue.findOne({ issue_id: issueId });

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found'
      });
    }

    // Enrich with full SLA data including nearby check for escalation
    const enrichedIssue = await enrichIssueWithSLAData(issue, true);

    // Find nearby similar issues (same category, 300m, last 30 days)
    const RADIUS_METERS = 300;
    const DAYS_LOOKBACK = 30;
    
    const latDelta = RADIUS_METERS / 111000;
    const lngDelta = RADIUS_METERS / (111000 * Math.cos(issue.latitude * Math.PI / 180));
    
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - DAYS_LOOKBACK);
    
    const nearbyIssues = await Issue.find({
      _id: { $ne: issue._id },
      category: issue.category,
      latitude: {
        $gte: issue.latitude - latDelta,
        $lte: issue.latitude + latDelta
      },
      longitude: {
        $gte: issue.longitude - lngDelta,
        $lte: issue.longitude + lngDelta
      },
      createdAt: { $gte: thirtyDaysAgo }
    })
    .select('issue_id category status zone description createdAt latitude longitude')
    .sort({ createdAt: -1 })
    .limit(30);

    const nearbyWithDistance = nearbyIssues
      .map(nearby => {
        const distance = Math.round(
          calculateDistanceMeters(
            issue.latitude,
            issue.longitude,
            nearby.latitude,
            nearby.longitude
          )
        );

        return {
          ...nearby.toObject(),
          distance_meters: distance
        };
      })
      .filter(nearby => nearby.distance_meters <= RADIUS_METERS)
      .sort((a, b) => a.distance_meters - b.distance_meters)
      .slice(0, 10);

    res.status(200).json({
      success: true,
      data: enrichedIssue,
      nearbyIssues: nearbyWithDistance,
      nearbyCount: nearbyWithDistance.length,
      recurringWarning: nearbyWithDistance.length >= 3
    });
  } catch (error) {
    console.error('Error in getIssueById:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch issue details',
      error: error.message
    });
  }
};

// ============================================================
// CITIZEN TRACKING: Public endpoint with sanitized data
// ============================================================

/**
 * @route   GET /api/issues/citizen/track/:issueId
 * @desc    Get issue tracking details for citizens (public, sanitized)
 * @access  Public
 */
export const getCitizenTrackingDetails = async (req, res) => {
  try {
    const { issueId } = req.params;

    const issue = await Issue.findOne({ issue_id: issueId });

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found. Please verify your tracking ID.'
      });
    }

    // Calculate SLA status for citizen view
    const now = new Date();
    const createdAt = new Date(issue.createdAt);
    const hoursElapsed = Math.floor((now - createdAt) / (1000 * 60 * 60));
    const daysElapsed = Math.floor(hoursElapsed / 24);

    // Sanitize status history for citizen view (only citizen-visible fields)
    const statusTimeline = issue.status_history.map((entry, index) => ({
      step: index + 1,
      status: entry.status,
      status_label: getStatusLabel(entry.status),
      message: entry.citizen_message || getCitizenMessage(entry.status),
      timestamp: entry.timestamp,
      relative_time: getRelativeTime(entry.timestamp)
    }));

    // Build citizen-safe response
    const citizenData = {
      issue_id: issue.issue_id,
      category: issue.category,
      description: issue.description,
      location: issue.location,
      zone: issue.zone,
      status: issue.status,
      status_label: getStatusLabel(issue.status),
      submitted_on: issue.createdAt,
      days_since_reported: daysElapsed,
      image_url: issue.image_url || null,
      
      // Status Timeline (citizen-facing messages only)
      status_timeline: statusTimeline,
      
      // Current status message
      current_message: statusTimeline.length > 0 
        ? statusTimeline[statusTimeline.length - 1].message
        : getCitizenMessage(issue.status),
      
      // Resolution estimate based on category
      estimated_resolution: getEstimatedResolution(issue.category, issue.priority),
      
      // Progress indicator (0-100)
      progress: getProgressPercentage(issue.status)
    };

    res.status(200).json({
      success: true,
      data: citizenData
    });
  } catch (error) {
    console.error('Error in getCitizenTrackingDetails:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch tracking details',
      error: error.message
    });
  }
};

/**
 * Helper: Get human-readable status label
 */
function getStatusLabel(status) {
  const labels = {
    open: 'Received',
    pending: 'Under Review',
    inProgress: 'In Progress',
    resolved: 'Resolved',
    verified: 'Verified & Closed',
    rejected: 'Closed'
  };
  return labels[status] || 'Unknown';
}

/**
 * Helper: Get relative time string
 */
function getRelativeTime(timestamp) {
  const now = new Date();
  const date = new Date(timestamp);
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * Helper: Get estimated resolution time based on category
 */
function getEstimatedResolution(category, priority = 'medium') {
  const baseDays = {
    pothole: 3,
    streetlight: 2,
    garbage: 1,
    drainage: 4,
    water: 2,
    road: 5,
    other: 4
  };
  const priorityMultiplier = {
    critical: 0.5,
    high: 0.7,
    medium: 1,
    low: 1.5
  };
  
  const base = baseDays[category] || 4;
  const mult = priorityMultiplier[priority] || 1;
  const days = Math.round(base * mult);
  
  return `${days}-${days + 2} working days`;
}

/**
 * Helper: Get progress percentage based on status
 */
function getProgressPercentage(status) {
  const progress = {
    open: 10,
    pending: 25,
    inProgress: 60,
    resolved: 90,
    verified: 100,
    rejected: 100
  };
  return progress[status] || 0;
}

/**
 * @route   PUT /api/issues/:issueId/status
 * @desc    Update issue status (Admin)
 * @access  Protected
 */
export const updateIssueStatus = async (req, res) => {
  try {
    const { issueId } = req.params;
    const { status, comment, assigned_department, citizen_message, internal_remark, department_notes, officer_remarks, adminComments } = req.body;

    // Validate status
    const validStatuses = ['open', 'pending', 'inProgress', 'resolved', 'verified', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value'
      });
    }

    const issue = await Issue.findOne({ issue_id: issueId });

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found'
      });
    }

    // Capture previous status before updating
    const previousStatus = issue.status;

    // Update status
    issue.status = status;
    
    // Update assigned department if provided
    if (assigned_department) {
      issue.assigned_department = assigned_department;
    }

    // Update remarks and notes if provided
    if (internal_remark) {
      issue.internal_remarks = internal_remark;
    }
    if (department_notes) {
      issue.department_notes = department_notes;
    }
    if (officer_remarks) {
      issue.officer_remarks = officer_remarks;
    }
    if (adminComments) {
      issue.adminComments = adminComments;
    }

    // Generate citizen-facing message (auto or custom)
    const generatedCitizenMessage = getCitizenMessage(status, citizen_message);

    // Get the admin name with proper fallback
    const updatedByName = req.admin?.name || req.admin?.username || 'System';

    // Add status history entry with citizen communication fields
    issue.status_history.push({
      status,
      previous_status: previousStatus,
      citizen_message: generatedCitizenMessage,
      internal_remark: internal_remark || '',
      updated_by: updatedByName,
      comment: comment || '',
      timestamp: new Date()
    });

    await issue.save();

    res.status(200).json({
      success: true,
      message: 'Issue status updated successfully',
      data: {
        issue_id: issue.issue_id,
        status: issue.status,
        previous_status: previousStatus,
        citizen_message: generatedCitizenMessage,
        assigned_department: issue.assigned_department,
        updated_at: issue.updatedAt
      }
    });
  } catch (error) {
    console.error('Error in updateIssueStatus:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update issue status',
      error: error.message
    });
  }
};

/**
 * @route   DELETE /api/issues/:issueId
 * @desc    Delete an issue (Admin only)
 * @access  Protected (Admin role)
 */
export const deleteIssue = async (req, res) => {
  try {
    const { issueId } = req.params;

    const issue = await Issue.findOneAndDelete({ issue_id: issueId });

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Issue deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteIssue:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete issue',
      error: error.message
    });
  }
};

/**
 * @route   GET /api/issues/stats/overview
 * @desc    Get issues statistics for dashboard (Admin)
 * @access  Protected
 */
export const getIssueStats = async (req, res) => {
  try {
    const totalIssues = await Issue.countDocuments();
    const openIssues = await Issue.countDocuments({ status: { $in: ['open', 'pending'] } });
    const inProgressIssues = await Issue.countDocuments({ status: 'inProgress' });
    const resolvedIssues = await Issue.countDocuments({ status: { $in: ['resolved', 'verified'] } });

    // Category breakdown
    const categoryStats = await Issue.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    // Zone breakdown
    const zoneStats = await Issue.aggregate([
      { $group: { _id: '$zone', count: { $sum: 1 } } }
    ]);

    // Severity breakdown
    const severityStats = await Issue.aggregate([
      { $group: { _id: '$severity', count: { $sum: 1 } } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        total: totalIssues,
        open: openIssues,
        inProgress: inProgressIssues,
        resolved: resolvedIssues,
        byCategory: categoryStats,
        byZone: zoneStats,
        bySeverity: severityStats
      }
    });
  } catch (error) {
    console.error('Error in getIssueStats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch issue statistics',
      error: error.message
    });
  }
};

/**
 * @route   GET /api/issues/hotspots
 * @desc    Get issue coordinates for heatmap visualization
 * @access  Protected (Admin only)
 * 
 * PURPOSE: Hotspot Detection & Heatmap Visualization Module
 * 
 * This endpoint provides geographic coordinates for density-based heatmap visualization.
 * It uses rule-based filtering (not ML/AI) to identify high-complaint concentration areas.
 * 
 * FILTERS SUPPORTED:
 * - category: Filter by issue type (pothole, garbage, etc.)
 * - zone: Filter by geographic zone (Zone A-E)
 * - startDate: Filter issues from this date onwards
 * - endDate: Filter issues up to this date
 * 
 * RESPONSE FORMAT:
 * Returns array of [latitude, longitude] pairs for heatmap rendering
 * 
 * VISUALIZATION LOGIC:
 * - Each issue = 1 heat point
 * - Nearby points increase intensity
 * - Color gradient: Green (low) → Yellow (medium) → Red (high)
 * - Handled by Leaflet heatmap plugin on frontend
 */
export const getHotspots = async (req, res) => {
  try {
    const { category, zone, startDate, endDate } = req.query;

    // Build filter object
    const filter = {};

    // Category filter
    if (category && category !== 'all') {
      const categories = category.split(',');
      filter.category = { $in: categories };
    }

    // Zone filter
    if (zone && zone !== 'all') {
      const zones = zone.split(',');
      filter.zone = { $in: zones };
    }

    // Date range filter
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        filter.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        filter.createdAt.$lte = new Date(endDate);
      }
    }

    // Fetch only coordinates and severity for heatmap
    // Optimize payload size by selecting minimal fields
    const issues = await Issue.find(filter)
      .select('latitude longitude severity category zone')
      .lean(); // Use lean() for better performance

    // Transform data for heatmap
    // Format: [latitude, longitude, intensity]
    // Intensity based on severity (optional enhancement)
    const heatmapData = issues.map(issue => {
      // Assign intensity based on severity
      let intensity = 1; // Default
      if (issue.severity === 'critical') intensity = 3;
      else if (issue.severity === 'high') intensity = 2;
      else if (issue.severity === 'medium') intensity = 1.5;
      
      return {
        latitude: issue.latitude,
        longitude: issue.longitude,
        intensity: intensity
      };
    });

    res.status(200).json({
      success: true,
      data: heatmapData,
      count: heatmapData.length,
      filters: {
        category: category || 'all',
        zone: zone || 'all',
        startDate: startDate || null,
        endDate: endDate || null
      }
    });
  } catch (error) {
    console.error('Error in getHotspots:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch hotspot data',
      error: error.message
    });
  }
};

/**
 * @route   GET /api/issues/clusters
 * @desc    Get rule-based issue clusters
 * @access  Protected (Admin only)
 * 
 * PURPOSE: MODULE 7 - Rule-Based Issue Clustering
 * 
 * Groups similar complaints using deterministic rules (NO ML/AI):
 * 1. Same category
 * 2. Within geographic radius (default 300m)
 * 3. Within time window (default 7 days)
 * 
 * CLUSTERING ALGORITHM:
 * - Use Haversine formula for distance calculation
 * - Start with unclustered issue
 * - Find all nearby issues matching rules
 * - Continue until no more matches
 * - Assign unique cluster ID
 * 
 * WHY THIS MATTERS (VIVA):
 * "Rule-based clustering identifies recurring infrastructure issues without ML,
 * enabling focused maintenance planning and pattern recognition."
 */
export const getClusters = async (req, res) => {
  try {
    const { 
      category, 
      zone, 
      radius = 300, // meters
      days = 'all'
    } = req.query;

    // Build filter object
    const filter = {};

    // Category filter
    if (category && category !== 'all') {
      filter.category = category;
    }

    // Zone filter
    if (zone && zone !== 'all') {
      filter.zone = zone;
    }

    // Time window filter (optional for all-time view)
    const parsedDays = parseInt(days, 10);
    if (days !== 'all' && !Number.isNaN(parsedDays) && parsedDays > 0) {
      const timeWindow = new Date();
      timeWindow.setDate(timeWindow.getDate() - parsedDays);
      filter.createdAt = { $gte: timeWindow };
    }

    // Fetch issues
    const issues = await Issue.find(filter)
      .select('issue_id category latitude longitude zone severity status createdAt')
      .sort({ createdAt: -1 })
      .lean();

    // Haversine formula to calculate distance between two points (in meters)
    const calculateDistance = (lat1, lon1, lat2, lon2) => {
      const R = 6371000; // Earth radius in meters
      const φ1 = lat1 * Math.PI / 180;
      const φ2 = lat2 * Math.PI / 180;
      const Δφ = (lat2 - lat1) * Math.PI / 180;
      const Δλ = (lon2 - lon1) * Math.PI / 180;

      const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
                Math.cos(φ1) * Math.cos(φ2) *
                Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

      return R * c; // Distance in meters
    };

    // Rule-based clustering algorithm
    const clusters = [];
    const clustered = new Set();
    let clusterIdCounter = 1;

    for (let i = 0; i < issues.length; i++) {
      if (clustered.has(i)) continue;

      const currentIssue = issues[i];
      const cluster = {
        cluster_id: `CLUSTER-${String(clusterIdCounter).padStart(3, '0')}`,
        category: currentIssue.category,
        zone: currentIssue.zone,
        issues: [currentIssue],
        center_latitude: currentIssue.latitude,
        center_longitude: currentIssue.longitude,
      };

      clustered.add(i);

      // Find nearby issues matching rules
      for (let j = i + 1; j < issues.length; j++) {
        if (clustered.has(j)) continue;

        const otherIssue = issues[j];

        // Rule 1: Same category
        if (otherIssue.category !== currentIssue.category) continue;

        // Rule 2: Within geographic radius
        const distance = calculateDistance(
          currentIssue.latitude,
          currentIssue.longitude,
          otherIssue.latitude,
          otherIssue.longitude
        );

        if (distance <= parseFloat(radius)) {
          cluster.issues.push(otherIssue);
          clustered.add(j);
        }
      }

      // Only create cluster if it has 2+ issues
      if (cluster.issues.length >= 2) {
        // Calculate cluster center (centroid)
        const avgLat = cluster.issues.reduce((sum, issue) => sum + issue.latitude, 0) / cluster.issues.length;
        const avgLon = cluster.issues.reduce((sum, issue) => sum + issue.longitude, 0) / cluster.issues.length;
        
        cluster.center_latitude = avgLat;
        cluster.center_longitude = avgLon;
        cluster.issue_count = cluster.issues.length;
        
        // Calculate time span
        const dates = cluster.issues.map(i => new Date(i.createdAt));
        const minDate = new Date(Math.min(...dates));
        const maxDate = new Date(Math.max(...dates));
        cluster.time_span_days = Math.ceil((maxDate - minDate) / (1000 * 60 * 60 * 24));
        
        // Calculate severity distribution
        cluster.severity_distribution = {
          critical: cluster.issues.filter(i => i.severity === 'critical').length,
          high: cluster.issues.filter(i => i.severity === 'high').length,
          medium: cluster.issues.filter(i => i.severity === 'medium').length,
          low: cluster.issues.filter(i => i.severity === 'low').length,
        };

        // Determine cluster severity (highest severity wins)
        if (cluster.severity_distribution.critical > 0) cluster.cluster_severity = 'critical';
        else if (cluster.severity_distribution.high > 0) cluster.cluster_severity = 'high';
        else if (cluster.severity_distribution.medium > 0) cluster.cluster_severity = 'medium';
        else cluster.cluster_severity = 'low';

        clusters.push(cluster);
        clusterIdCounter++;
      }
    }

    // Sort clusters by issue count (descending)
    clusters.sort((a, b) => b.issue_count - a.issue_count);

    res.status(200).json({
      success: true,
      data: clusters,
      count: clusters.length,
      total_clustered_issues: clusters.reduce((sum, c) => sum + c.issue_count, 0),
      parameters: {
        radius: parseFloat(radius),
        days: days === 'all' ? 'all' : parseInt(days, 10),
        category: category || 'all',
        zone: zone || 'all'
      }
    });
  } catch (error) {
    console.error('Error in getClusters:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch clusters',
      error: error.message
    });
  }
};

/**
 * @route   GET /api/issues/zone-risk
 * @desc    Calculate zone risk scores using rule-based logic
 * @access  Protected (Admin only)
 * 
 * PURPOSE: MODULE 8 - Zone Risk Scoring & Predictive Maintenance (Rule-Based)
 * 
 * Calculates risk scores for each zone using fixed thresholds (NO ML/AI):
 * - Issue count weight
 * - Severity distribution weight
 * - Open issue percentage weight
 * - Average resolution time weight
 * 
 * RISK CALCULATION:
 * Risk Score = (IssueCount * 0.3) + (SeverityScore * 0.4) + 
 *              (OpenRate * 0.2) + (ResolutionTime * 0.1)
 * 
 * WHY THIS MATTERS (VIVA):
 * "Rule-based risk scoring enables proactive maintenance planning by 
 * identifying zones requiring urgent attention based on measurable metrics."
 */
export const getZoneRisk = async (req, res) => {
  try {
    const { days = 'all' } = req.query;

    // Time window filter (optional for all-time view)
    const parsedDays = parseInt(days, 10);
    let createdAtFilter = {};
    if (days !== 'all' && !Number.isNaN(parsedDays) && parsedDays > 0) {
      const timeWindow = new Date();
      timeWindow.setDate(timeWindow.getDate() - parsedDays);
      createdAtFilter = { createdAt: { $gte: timeWindow } };
    }

    // Get all zones
    const zones = ['Zone A', 'Zone B', 'Zone C', 'Zone D', 'Zone E'];
    const zoneRiskData = [];

    for (const zone of zones) {
      // Fetch zone issues
      const allIssues = await Issue.find({
        zone: zone,
        ...createdAtFilter
      }).lean();

      const openIssues = allIssues.filter(i => i.status === 'open' || i.status === 'pending');
      const resolvedIssues = allIssues.filter(i => i.status === 'resolved' || i.status === 'verified');

      // Calculate metrics
      const totalIssues = allIssues.length;
      const openCount = openIssues.length;
      const resolvedCount = resolvedIssues.length;

      // Severity distribution
      const criticalCount = allIssues.filter(i => i.severity === 'critical').length;
      const highCount = allIssues.filter(i => i.severity === 'high').length;
      const mediumCount = allIssues.filter(i => i.severity === 'medium').length;
      const lowCount = allIssues.filter(i => i.severity === 'low').length;

      // Calculate severity score (0-100)
      const severityScore = (
        (criticalCount * 100) +
        (highCount * 75) +
        (mediumCount * 50) +
        (lowCount * 25)
      ) / Math.max(totalIssues, 1);

      // Calculate open rate percentage
      const openRate = totalIssues > 0 ? (openCount / totalIssues) * 100 : 0;

      // Calculate average resolution time (simplified)
      let avgResolutionTime = 0;
      if (resolvedIssues.length > 0) {
        const resolutionTimes = resolvedIssues.map(issue => {
          const created = new Date(issue.createdAt);
          const updated = new Date(issue.updatedAt);
          return (updated - created) / (1000 * 60 * 60 * 24); // days
        });
        avgResolutionTime = resolutionTimes.reduce((a, b) => a + b, 0) / resolutionTimes.length;
      }

      // Normalize issue count (scale 0-100)
      const issueCountScore = Math.min((totalIssues / 50) * 100, 100);

      // Calculate final risk score using weighted formula
      const riskScore = Math.round(
        (issueCountScore * 0.3) +
        (severityScore * 0.4) +
        (openRate * 0.2) +
        (Math.min(avgResolutionTime * 10, 100) * 0.1)
      );

      // Determine risk level
      let riskLevel = 'low';
      if (riskScore >= 70) riskLevel = 'high';
      else if (riskScore >= 40) riskLevel = 'medium';

      zoneRiskData.push({
        zone,
        risk_score: riskScore,
        risk_level: riskLevel,
        total_issues: totalIssues,
        open_issues: openCount,
        resolved_issues: resolvedCount,
        critical_issues: criticalCount,
        high_issues: highCount,
        medium_issues: mediumCount,
        low_issues: lowCount,
        open_rate: Math.round(openRate),
        avg_resolution_time: Math.round(avgResolutionTime * 10) / 10,
        severity_score: Math.round(severityScore),
      });
    }

    // Sort by risk score
    zoneRiskData.sort((a, b) => b.risk_score - a.risk_score);

    res.status(200).json({
      success: true,
      data: zoneRiskData,
      summary: {
        high_risk_zones: zoneRiskData.filter(z => z.risk_level === 'high').length,
        medium_risk_zones: zoneRiskData.filter(z => z.risk_level === 'medium').length,
        low_risk_zones: zoneRiskData.filter(z => z.risk_level === 'low').length,
        avg_resolution_time: Math.round(
          (zoneRiskData.reduce((sum, z) => sum + z.avg_resolution_time, 0) / zoneRiskData.length) * 10
        ) / 10,
      },
      parameters: {
        days: days === 'all' ? 'all' : parseInt(days, 10)
      }
    });
  } catch (error) {
    console.error('Error in getZoneRisk:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch zone risk data',
      error: error.message
    });
  }
};

/**
 * @route   POST /api/issues/bulk-assign
 * @desc    Bulk assign issues to department
 * @access  Protected (Admin only)
 */
export const bulkAssignDepartment = async (req, res) => {
  try {
    const { issueIds, department, priority, assignedOfficer, slaDays, internalRemarks } = req.body;

    // Validation
    if (!issueIds || !Array.isArray(issueIds) || issueIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of issue IDs'
      });
    }

    if (!department) {
      return res.status(400).json({
        success: false,
        message: 'Please select a department'
      });
    }

    const validDepartments = [
      'Roads Department',
      'Sanitation Department',
      'Water Supply Department',
      'Electricity Department',
      'Drainage Department'
    ];

    const departmentAliasMap = {
      'Roads': 'Roads Department',
      'Roads Department': 'Roads Department',
      'Roads & Infrastructure': 'Roads Department',
      'Sanitation': 'Sanitation Department',
      'Sanitation Department': 'Sanitation Department',
      'Sanitation & Hygiene': 'Sanitation Department',
      'Water Supply': 'Water Supply Department',
      'Water Supply Department': 'Water Supply Department',
      'Electricity': 'Electricity Department',
      'Electricity Department': 'Electricity Department',
      'Electricity & Street Lights': 'Electricity Department',
      'Drainage': 'Drainage Department',
      'Drainage Department': 'Drainage Department',
      'Drainage & Sewerage': 'Drainage Department'
    };

    const normalizedDepartment = departmentAliasMap[department] || department;

    if (!validDepartments.includes(normalizedDepartment)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid department selected'
      });
    }

    // Get admin ID from authenticated user
    const adminId = req.admin?.email || req.admin?._id || 'System';

    // Process each issue
    const results = {
      success: [],
      failed: []
    };

    for (const issueId of issueIds) {
      try {
        const lookupQuery = mongoose.Types.ObjectId.isValid(issueId)
          ? { $or: [{ issue_id: issueId }, { _id: issueId }] }
          : { issue_id: issueId };
        const issue = await Issue.findOne(lookupQuery);

        if (!issue) {
          results.failed.push({ issueId, reason: 'Issue not found' });
          continue;
        }

        // Update issue fields
        issue.assigned_department = normalizedDepartment;
        issue.priority = priority || 'Normal';
        
        if (assignedOfficer) {
          issue.assigned_officer = assignedOfficer;
        }

        // Calculate deadline
        if (slaDays) {
          issue.sla_days = parseInt(slaDays);
          issue.sla_hours = parseInt(slaDays) * 24;
        } else {
          issue.recalculateSLA();
        }

        if (slaDays) {
          issue.deadline = new Date(Date.now() + parseInt(slaDays) * 24 * 60 * 60 * 1000);
        }

        if (internalRemarks) {
          issue.internal_remarks = internalRemarks;
        }

        // Add to status history
        issue.status_history.push({
          status: issue.status,
          updated_by: adminId,
          comment: `Assigned to ${normalizedDepartment}${assignedOfficer ? ` - Officer: ${assignedOfficer}` : ''}${internalRemarks ? ` - ${internalRemarks}` : ''}`,
          timestamp: new Date()
        });

        // Update status to inProgress if currently open
        if (issue.status === 'open') {
          issue.status = 'inProgress';
        }

        await issue.save();
        results.success.push(issueId);

      } catch (error) {
        results.failed.push({ issueId, reason: error.message });
      }
    }

    res.status(200).json({
      success: true,
      message: `Successfully assigned ${results.success.length} issue(s) to ${normalizedDepartment}`,
      data: {
        assignedCount: results.success.length,
        failedCount: results.failed.length,
        assignedIssues: results.success,
        failedIssues: results.failed
      }
    });

  } catch (error) {
    console.error('Error in bulkAssignDepartment:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to assign issues to department',
      error: error.message
    });
  }
};

/**
 * @route   POST /api/issues/bulk-status
 * @desc    Bulk update status for multiple issues
 * @access  Protected (Admin only)
 */
export const bulkChangeStatus = async (req, res) => {
  try {
    const { issueIds, newStatus, remark } = req.body;

    // Validation
    if (!issueIds || !Array.isArray(issueIds) || issueIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of issue IDs'
      });
    }

    if (!newStatus) {
      return res.status(400).json({
        success: false,
        message: 'Please provide new status'
      });
    }

    if (!remark || remark.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a remark for status change'
      });
    }

    const validStatuses = ['open', 'pending', 'inProgress', 'resolved', 'verified', 'rejected'];

    if (!validStatuses.includes(newStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status provided'
      });
    }

    // Get admin ID from authenticated user
    const adminId = req.admin?.email || req.admin?._id || 'System';

    // Process each issue
    const results = {
      success: [],
      failed: []
    };

    for (const issueId of issueIds) {
      try {
        const lookupQuery = mongoose.Types.ObjectId.isValid(issueId)
          ? { $or: [{ issue_id: issueId }, { _id: issueId }] }
          : { issue_id: issueId };
        const issue = await Issue.findOne(lookupQuery);

        if (!issue) {
          results.failed.push({ issueId, reason: 'Issue not found' });
          continue;
        }

        // Update status
        const previousStatus = issue.status;
        issue.status = newStatus;

        // Add to status history
        issue.status_history.push({
          status: newStatus,
          updated_by: adminId,
          comment: remark,
          timestamp: new Date()
        });

        // Check for SLA breach if resolving
        if (newStatus === 'resolved' && issue.deadline && new Date() > issue.deadline) {
          issue.escalated = true;
        }

        await issue.save();
        results.success.push({ issueId, previousStatus, newStatus });

      } catch (error) {
        results.failed.push({ issueId, reason: error.message });
      }
    }

    res.status(200).json({
      success: true,
      message: `Successfully updated status for ${results.success.length} issue(s)`,
      data: {
        updatedCount: results.success.length,
        failedCount: results.failed.length,
        updatedIssues: results.success,
        failedIssues: results.failed
      }
    });

  } catch (error) {
    console.error('Error in bulkChangeStatus:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update issue statuses',
      error: error.message
    });
  }
};

/**
 * @route   POST /api/issues/export
 * @desc    Export selected issues to CSV or PDF
 * @access  Protected (Admin only)
 */
export const exportIssues = async (req, res) => {
  try {
    const { issueIds, format } = req.body;

    // Validation
    if (!issueIds || !Array.isArray(issueIds) || issueIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of issue IDs'
      });
    }

    if (!format || !['csv', 'pdf'].includes(format.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: 'Please specify format as "csv" or "pdf"'
      });
    }

    // Fetch issues
    const issues = await Issue.find({ 
      issue_id: { $in: issueIds } 
    }).sort({ createdAt: -1 });

    if (issues.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No issues found for export'
      });
    }

    if (format.toLowerCase() === 'csv') {
      // Generate CSV
      const csvHeader = 'Issue ID,Category,Severity,Status,Department,Priority,Assigned Officer,Zone,Latitude,Longitude,Reported Date,SLA Days,Deadline,Escalated,Current Remark\n';
      
      const csvRows = issues.map(issue => {
        const latestRemark = issue.status_history.length > 0 
          ? issue.status_history[issue.status_history.length - 1].comment 
          : '';
        
        return [
          issue.issue_id,
          issue.category,
          issue.severity,
          issue.status,
          issue.assigned_department || 'Unassigned',
          issue.priority || 'Normal',
          issue.assigned_officer || 'Not Assigned',
          issue.zone,
          issue.latitude,
          issue.longitude,
          new Date(issue.createdAt).toLocaleDateString(),
          issue.sla_days || 'Not Set',
          issue.deadline ? new Date(issue.deadline).toLocaleDateString() : 'Not Set',
          issue.escalated ? 'Yes' : 'No',
          `"${latestRemark.replace(/"/g, '""')}"`
        ].join(',');
      }).join('\n');

      const csvContent = csvHeader + csvRows;

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=issues-export-${Date.now()}.csv`);
      res.send(csvContent);

    } else {
      // Generate PDF (simple text-based for now)
      let pdfContent = '='.repeat(80) + '\n';
      pdfContent += 'CIVICPULSE - ISSUE EXPORT REPORT\n';
      pdfContent += 'Municipal Issue Management System\n';
      pdfContent += 'Generated on: ' + new Date().toLocaleString() + '\n';
      pdfContent += '='.repeat(80) + '\n\n';
      pdfContent += `Total Issues: ${issues.length}\n\n`;

      issues.forEach((issue, index) => {
        pdfContent += `${index + 1}. ${issue.issue_id}\n`;
        pdfContent += `   Category: ${issue.category}\n`;
        pdfContent += `   Severity: ${issue.severity}\n`;
        pdfContent += `   Status: ${issue.status}\n`;
        pdfContent += `   Department: ${issue.assigned_department || 'Unassigned'}\n`;
        pdfContent += `   Priority: ${issue.priority || 'Normal'}\n`;
        pdfContent += `   Officer: ${issue.assigned_officer || 'Not Assigned'}\n`;
        pdfContent += `   Zone: ${issue.zone}\n`;
        pdfContent += `   Reported: ${new Date(issue.createdAt).toLocaleDateString()}\n`;
        pdfContent += `   Deadline: ${issue.deadline ? new Date(issue.deadline).toLocaleDateString() : 'Not Set'}\n`;
        pdfContent += `   Escalated: ${issue.escalated ? 'YES' : 'No'}\n`;
        pdfContent += `   Description: ${issue.description}\n`;
        pdfContent += '-'.repeat(80) + '\n\n';
      });

      pdfContent += '\n' + '='.repeat(80) + '\n';
      pdfContent += 'Generated for administrative review\n';
      pdfContent += 'This document is confidential and for official use only\n';
      pdfContent += '='.repeat(80) + '\n';

      res.setHeader('Content-Type', 'text/plain');
      res.setHeader('Content-Disposition', `attachment; filename=issues-export-${Date.now()}.txt`);
      res.send(pdfContent);
    }

  } catch (error) {
    console.error('Error in exportIssues:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export issues',
      error: error.message
    });
  }
};

// ============================================================
// ESCALATION & SLA MANAGEMENT ENDPOINTS
// ============================================================

/**
 * @route   GET /api/issues/escalation/summary
 * @desc    Get escalation summary across all active issues
 * @access  Protected (Admin)
 * 
 * WHY this endpoint:
 * Provides dashboard data for officers to see:
 * - Total escalated issues
 * - Breakdown by escalation reason
 * - Most critical issues needing attention
 */
export const getEscalationSummary = async (req, res) => {
  try {
    // Get all active (non-resolved) issues
    const activeIssues = await Issue.find({
      status: { $nin: ['resolved', 'verified', 'rejected'] }
    });

    // Enrich all with real-time SLA data
    const enrichedIssues = await Promise.all(
      activeIssues.map(issue => enrichIssueWithSLAData(issue, false))
    );

    // Calculate summary statistics
    const summary = {
      totalActive: enrichedIssues.length,
      overdue: enrichedIssues.filter(i => i.is_overdue).length,
      escalated: enrichedIssues.filter(i => i.escalation_required).length,
      byReason: {
        SLA_BREACH: enrichedIssues.filter(i => 
          i.escalation_reasons?.includes('SLA_BREACH')
        ).length,
        LONG_OPEN: enrichedIssues.filter(i => 
          i.escalation_reasons?.includes('LONG_OPEN')
        ).length,
        REPEATED_AREA: enrichedIssues.filter(i => 
          i.escalation_reasons?.includes('REPEATED_AREA')
        ).length,
        HIGH_UPVOTES: enrichedIssues.filter(i => 
          i.escalation_reasons?.includes('HIGH_UPVOTES')
        ).length
      },
      byZone: {},
      byDepartment: {}
    };

    // Group by zone
    enrichedIssues.filter(i => i.escalation_required).forEach(issue => {
      const zone = issue.zone || 'Unassigned';
      summary.byZone[zone] = (summary.byZone[zone] || 0) + 1;
    });

    // Group by department
    enrichedIssues.filter(i => i.escalation_required).forEach(issue => {
      const dept = issue.assigned_department || 'Unassigned';
      summary.byDepartment[dept] = (summary.byDepartment[dept] || 0) + 1;
    });

    // Get top 10 most critical (escalated, sorted by overdue hours)
    const criticalIssues = enrichedIssues
      .filter(i => i.escalation_required || i.is_overdue)
      .sort((a, b) => {
        // Sort by: escalated first, then by how overdue
        if (a.escalation_required && !b.escalation_required) return -1;
        if (!a.escalation_required && b.escalation_required) return 1;
        return new Date(a.deadline) - new Date(b.deadline);
      })
      .slice(0, 10)
      .map(issue => ({
        _id: issue._id,
        issue_id: issue.issue_id,
        category: issue.category,
        zone: issue.zone,
        status: issue.status,
        deadline: issue.deadline,
        is_overdue: issue.is_overdue,
        escalation_reasons: issue.escalation_reasons,
        escalation_summary: issue.escalation_summary,
        assigned_department: issue.assigned_department
      }));

    res.status(200).json({
      success: true,
      data: {
        summary,
        criticalIssues
      }
    });

  } catch (error) {
    console.error('Error in getEscalationSummary:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get escalation summary',
      error: error.message
    });
  }
};

/**
 * @route   POST /api/issues/escalation/refresh
 * @desc    Manually trigger refresh of overdue/escalation status for all issues
 * @access  Protected (Admin)
 * 
 * WHY this endpoint:
 * While the system checks on read, sometimes admins want to
 * bulk-refresh to ensure all statuses are current.
 * Also useful after server restart or data import.
 */
export const refreshEscalationStatus = async (req, res) => {
  try {
    console.log('[Escalation] Starting bulk refresh...');
    
    // Get all active issues
    const activeIssues = await Issue.find({
      status: { $nin: ['resolved', 'verified', 'rejected'] }
    });

    let updated = 0;
    let escalated = 0;

    for (const issue of activeIssues) {
      // Get nearby issues for area-based escalation
      const nearbyIssues = await findNearbyIssues(Issue, issue);
      
      // Process with full escalation check
      const slaData = processIssue(issue, nearbyIssues);
      
      // Check if anything changed
      const overdueChanged = issue.is_overdue !== slaData.is_overdue;
      const escalationChanged = issue.escalation_required !== slaData.escalation_required;
      
      if (overdueChanged || escalationChanged) {
        issue.is_overdue = slaData.is_overdue;
        issue.escalation_required = slaData.escalation_required;
        issue.escalation_reasons = slaData.escalation_reasons;
        issue.escalation_details = slaData.escalation_details;
        issue.escalated = slaData.escalation_required; // Sync legacy field
        
        if (slaData.escalation_required && !issue.escalated_at) {
          issue.escalated_at = new Date();
        }
        
        await issue.save();
        updated++;
        
        if (slaData.escalation_required) {
          escalated++;
        }
      }
    }

    console.log(`[Escalation] Refresh complete: ${updated} updated, ${escalated} escalated`);

    res.status(200).json({
      success: true,
      message: 'Escalation status refreshed',
      data: {
        totalChecked: activeIssues.length,
        updated,
        nowEscalated: escalated
      }
    });

  } catch (error) {
    console.error('Error in refreshEscalationStatus:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to refresh escalation status',
      error: error.message
    });
  }
};

// ============================================================
// AUDIT & REPORTING: Official Municipal Reports
// ============================================================

/**
 * @route   GET /api/issues/reports
 * @desc    Get comprehensive reports for municipal auditing
 * @access  Admin only
 * @query   month, year, zone, category, department
 */
export const getReports = async (req, res) => {
  try {
    const {
      month = new Date().getMonth() + 1,
      year = new Date().getFullYear(),
      zone,
      category,
      department
    } = req.query;

    // Build date range for the reporting period
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    // Build filter query
    const filter = {
      createdAt: { $gte: startDate, $lte: endDate }
    };
    if (zone) filter.zone = zone;
    if (category) filter.category = category;
    if (department) filter.assigned_department = department;

    // Fetch all issues in the period
    const issues = await Issue.find(filter);

    // ============================================================
    // SECTION 1: MONTHLY SUMMARY
    // ============================================================
    const monthlySummary = {
      period: `${getMonthName(month)} ${year}`,
      total_issues: issues.length,
      resolved: issues.filter(i => ['resolved', 'verified'].includes(i.status)).length,
      pending: issues.filter(i => ['open', 'pending', 'inProgress'].includes(i.status)).length,
      rejected: issues.filter(i => i.status === 'rejected').length,
      escalated: issues.filter(i => i.escalation_required || i.escalated).length,
      sla_breached: issues.filter(i => i.is_overdue).length,
      resolution_rate: 0,
      avg_resolution_hours: 0
    };

    // Calculate resolution rate
    if (monthlySummary.total_issues > 0) {
      monthlySummary.resolution_rate = Math.round(
        (monthlySummary.resolved / monthlySummary.total_issues) * 100
      );
    }

    // Calculate average resolution time for resolved issues
    const resolvedIssues = issues.filter(i => ['resolved', 'verified'].includes(i.status));
    if (resolvedIssues.length > 0) {
      const totalHours = resolvedIssues.reduce((sum, issue) => {
        const resolvedEntry = issue.status_history.find(h => 
          h.status === 'resolved' || h.status === 'verified'
        );
        if (resolvedEntry) {
          const hours = (new Date(resolvedEntry.timestamp) - new Date(issue.createdAt)) / 3600000;
          return sum + hours;
        }
        return sum;
      }, 0);
      monthlySummary.avg_resolution_hours = Math.round(totalHours / resolvedIssues.length);
    }

    // ============================================================
    // SECTION 2: ZONE-WISE SUMMARY
    // ============================================================
    const zoneData = {};
    issues.forEach(issue => {
      const z = issue.zone || 'Unknown';
      if (!zoneData[z]) {
        zoneData[z] = {
          zone: z,
          total: 0,
          resolved: 0,
          pending: 0,
          escalated: 0,
          sla_breached: 0
        };
      }
      zoneData[z].total++;
      if (['resolved', 'verified'].includes(issue.status)) zoneData[z].resolved++;
      if (['open', 'pending', 'inProgress'].includes(issue.status)) zoneData[z].pending++;
      if (issue.escalation_required || issue.escalated) zoneData[z].escalated++;
      if (issue.is_overdue) zoneData[z].sla_breached++;
    });

    const zoneSummary = Object.values(zoneData)
      .map(z => ({
        ...z,
        resolution_rate: z.total > 0 ? Math.round((z.resolved / z.total) * 100) : 0
      }))
      .sort((a, b) => b.total - a.total);

    // ============================================================
    // SECTION 3: CATEGORY-WISE BREAKDOWN
    // ============================================================
    const categoryData = {};
    issues.forEach(issue => {
      const c = issue.category || 'other';
      if (!categoryData[c]) {
        categoryData[c] = {
          category: c,
          category_label: getCategoryLabel(c),
          total: 0,
          resolved: 0,
          pending: 0,
          avg_resolution_hours: 0,
          resolution_times: []
        };
      }
      categoryData[c].total++;
      if (['resolved', 'verified'].includes(issue.status)) {
        categoryData[c].resolved++;
        // Calculate resolution time
        const resolvedEntry = issue.status_history.find(h => 
          h.status === 'resolved' || h.status === 'verified'
        );
        if (resolvedEntry) {
          const hours = (new Date(resolvedEntry.timestamp) - new Date(issue.createdAt)) / 3600000;
          categoryData[c].resolution_times.push(hours);
        }
      }
      if (['open', 'pending', 'inProgress'].includes(issue.status)) {
        categoryData[c].pending++;
      }
    });

    const categorySummary = Object.values(categoryData)
      .map(c => {
        const avgHours = c.resolution_times.length > 0
          ? Math.round(c.resolution_times.reduce((a, b) => a + b, 0) / c.resolution_times.length)
          : 0;
        return {
          category: c.category,
          category_label: c.category_label,
          total: c.total,
          resolved: c.resolved,
          pending: c.pending,
          resolution_rate: c.total > 0 ? Math.round((c.resolved / c.total) * 100) : 0,
          avg_resolution_hours: avgHours
        };
      })
      .sort((a, b) => b.total - a.total);

    // ============================================================
    // SECTION 4: DEPARTMENT PERFORMANCE
    // ============================================================
    const deptData = {};
    issues.forEach(issue => {
      const d = issue.assigned_department || 'Unassigned';
      if (!deptData[d]) {
        deptData[d] = {
          department: d,
          assigned: 0,
          resolved: 0,
          pending: 0,
          sla_breached: 0
        };
      }
      deptData[d].assigned++;
      if (['resolved', 'verified'].includes(issue.status)) deptData[d].resolved++;
      if (['open', 'pending', 'inProgress'].includes(issue.status)) deptData[d].pending++;
      if (issue.is_overdue) deptData[d].sla_breached++;
    });

    const departmentSummary = Object.values(deptData)
      .map(d => ({
        ...d,
        resolution_rate: d.assigned > 0 ? Math.round((d.resolved / d.assigned) * 100) : 0,
        compliance_rate: d.assigned > 0 ? Math.round(((d.assigned - d.sla_breached) / d.assigned) * 100) : 100
      }))
      .sort((a, b) => b.assigned - a.assigned);

    // ============================================================
    // SECTION 5: SLA & DELAY REPORT
    // ============================================================
    const slaBreachedIssues = issues
      .filter(i => i.is_overdue)
      .map(i => {
        const hoursOverdue = Math.max(0, Math.round(
          ((new Date() - new Date(i.createdAt)) / 3600000) - (i.sla_deadline_hours || 24)
        ));
        return {
          issue_id: i.issue_id,
          category: i.category,
          zone: i.zone,
          department: i.assigned_department || 'Unassigned',
          status: i.status,
          days_overdue: Math.ceil(hoursOverdue / 24),
          hours_overdue: hoursOverdue,
          created_at: i.createdAt,
          priority: i.priority || 'medium'
        };
      })
      .sort((a, b) => b.hours_overdue - a.hours_overdue)
      .slice(0, 20); // Top 20 delayed issues

    const slaReport = {
      total_breached: monthlySummary.sla_breached,
      breach_rate: monthlySummary.total_issues > 0
        ? Math.round((monthlySummary.sla_breached / monthlySummary.total_issues) * 100)
        : 0,
      top_delayed_issues: slaBreachedIssues
    };

    // ============================================================
    // SECTION 6: TREND COMPARISON (vs Previous Month)
    // ============================================================
    const prevStartDate = new Date(year, month - 2, 1);
    const prevEndDate = new Date(year, month - 1, 0, 23, 59, 59, 999);
    
    const prevFilter = { createdAt: { $gte: prevStartDate, $lte: prevEndDate } };
    if (zone) prevFilter.zone = zone;
    if (category) prevFilter.category = category;
    if (department) prevFilter.assigned_department = department;

    const prevIssues = await Issue.find(prevFilter);
    const prevResolved = prevIssues.filter(i => ['resolved', 'verified'].includes(i.status)).length;
    const prevResolutionRate = prevIssues.length > 0 
      ? Math.round((prevResolved / prevIssues.length) * 100)
      : 0;

    const trendComparison = {
      previous_month: getMonthName(month - 1 || 12),
      previous_total: prevIssues.length,
      previous_resolved: prevResolved,
      previous_resolution_rate: prevResolutionRate,
      total_change: monthlySummary.total_issues - prevIssues.length,
      total_change_percent: prevIssues.length > 0
        ? Math.round(((monthlySummary.total_issues - prevIssues.length) / prevIssues.length) * 100)
        : 0,
      resolution_rate_change: monthlySummary.resolution_rate - prevResolutionRate,
      trend: monthlySummary.resolution_rate > prevResolutionRate ? 'improving' : 
             monthlySummary.resolution_rate < prevResolutionRate ? 'declining' : 'stable'
    };

    // ============================================================
    // BUILD FINAL REPORT RESPONSE
    // ============================================================
    const report = {
      generated_at: new Date().toISOString(),
      generated_by: req.admin?.name || 'System',
      report_period: {
        month: parseInt(month),
        year: parseInt(year),
        month_name: getMonthName(month),
        start_date: startDate,
        end_date: endDate
      },
      filters_applied: {
        zone: zone || 'All Zones',
        category: category || 'All Categories',
        department: department || 'All Departments'
      },
      monthly_summary: monthlySummary,
      zone_summary: zoneSummary,
      category_summary: categorySummary,
      department_summary: departmentSummary,
      sla_report: slaReport,
      trend_comparison: trendComparison
    };

    res.status(200).json({
      success: true,
      data: report
    });

  } catch (error) {
    console.error('Error in getReports:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate report',
      error: error.message
    });
  }
};

/**
 * Helper: Get month name from number
 */
function getMonthName(month) {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return months[(month - 1 + 12) % 12];
}

/**
 * Helper: Get category label
 */
function getCategoryLabel(category) {
  const labels = {
    pothole: 'Pothole',
    streetlight: 'Street Light',
    garbage: 'Garbage/Waste',
    drainage: 'Drainage/Sewage',
    water: 'Water Supply',
    road: 'Road Damage',
    other: 'Other'
  };
  return labels[category] || category;
}
