/**
 * ============================================================
 * SLA ENGINE - Priority, Deadline & Escalation System
 * ============================================================
 * 
 * This module is the operational backbone of CivicPulse.
 * It implements deterministic, rule-based logic for:
 * - SLA calculation based on category
 * - Priority-based time multipliers
 * - Automatic deadline computation
 * - Overdue detection
 * - Multi-condition escalation
 * 
 * DESIGN PRINCIPLES:
 * ✅ No AI/ML - pure rule-based logic
 * ✅ Automatic - no manual officer intervention needed
 * ✅ Explainable - every decision has a clear reason
 * ✅ Audit-ready - timestamps and reasons for all changes
 * 
 * This allows officers to answer:
 * - Why is this delayed?
 * - Who is responsible?
 * - Is this becoming critical?
 * - Has this area failed repeatedly?
 */

// ============================================================
// PART 1: BASE SLA CONFIGURATION (in HOURS)
// ============================================================

/**
 * Base SLA times by category (in hours)
 * 
 * WHY these values:
 * - Garbage: 24h - health hazard, needs daily collection
 * - Streetlight: 48h - safety concern at night
 * - Water Leakage: 72h - resource waste + road damage
 * - Drainage: 120h (5 days) - complex fix, moderate urgency
 * - Pothole: 168h (7 days) - infrastructure fix, non-emergency
 * - Road Damage: 240h (10 days) - major repair, needs planning
 */
export const SLA_HOURS_BY_CATEGORY = {
  'garbage-overflow': 24,
  'streetlight-failure': 48,
  'water-leakage': 72,
  'drainage-issue': 120,
  'pothole': 168,
  'road-damage': 240
};

/**
 * Priority multipliers
 * 
 * WHY these multipliers:
 * - Urgent (0.5x): Safety/public risk - halve the time
 * - Normal (1x): Standard handling
 * - Low (1.5x): Minor inconvenience - allow more time
 * 
 * Example: Garbage + Urgent = 24h × 0.5 = 12h deadline
 */
export const PRIORITY_MULTIPLIERS = {
  'Urgent': 0.5,
  'Normal': 1.0,
  'Low': 1.5
};

/**
 * Default priority for new issues
 */
export const DEFAULT_PRIORITY = 'Normal';

// ============================================================
// PART 2: SLA CALCULATION
// ============================================================

/**
 * Calculate SLA hours based on category and priority
 * 
 * @param {string} category - Issue category (e.g., 'pothole')
 * @param {string} priority - Priority level ('Low', 'Normal', 'Urgent')
 * @returns {number} SLA in hours
 * 
 * FORMULA: baseSLA × priorityMultiplier
 */
export function calculateSLAHours(category, priority = DEFAULT_PRIORITY) {
  const baseHours = SLA_HOURS_BY_CATEGORY[category];
  
  if (!baseHours) {
    // Unknown category - default to 168 hours (7 days)
    console.warn(`[SLA Engine] Unknown category: ${category}, using default 168h`);
    return 168;
  }
  
  const multiplier = PRIORITY_MULTIPLIERS[priority] || 1.0;
  const slaHours = Math.round(baseHours * multiplier);
  
  return slaHours;
}

/**
 * Calculate deadline from a start time and SLA hours
 * 
 * @param {Date} startTime - When the clock starts (usually createdAt)
 * @param {number} slaHours - SLA duration in hours
 * @returns {Date} Deadline timestamp
 * 
 * WHY startTime parameter:
 * - On create: use current time
 * - On priority change: use original createdAt (don't reset clock)
 */
export function calculateDeadline(startTime, slaHours) {
  if (!startTime || !slaHours) {
    return null;
  }
  
  const start = new Date(startTime);
  const deadlineMs = start.getTime() + (slaHours * 60 * 60 * 1000);
  
  return new Date(deadlineMs);
}

// ============================================================
// PART 3: OVERDUE DETECTION
// ============================================================

/**
 * Check if an issue is overdue
 * 
 * An issue is overdue if:
 * - currentTime > deadline
 * - AND status is NOT 'resolved'
 * - AND status is NOT 'verified'
 * - AND status is NOT 'rejected'
 * 
 * @param {object} issue - Issue document
 * @returns {boolean} True if overdue
 * 
 * WHY exclude resolved/verified/rejected:
 * - Resolved issues met their SLA (even if late, they're done)
 * - Verified issues are confirmed complete
 * - Rejected issues are not actionable
 */
export function isIssueOverdue(issue) {
  if (!issue.deadline) {
    return false;
  }
  
  const terminalStatuses = ['resolved', 'verified', 'rejected'];
  if (terminalStatuses.includes(issue.status)) {
    return false;
  }
  
  return new Date() > new Date(issue.deadline);
}

/**
 * Calculate how overdue an issue is (in hours)
 * 
 * @param {object} issue - Issue document
 * @returns {number} Hours overdue (0 if not overdue)
 */
export function getOverdueHours(issue) {
  if (!isIssueOverdue(issue)) {
    return 0;
  }
  
  const now = new Date();
  const deadline = new Date(issue.deadline);
  const diffMs = now.getTime() - deadline.getTime();
  
  return Math.round(diffMs / (60 * 60 * 1000));
}

// ============================================================
// PART 4: ESCALATION SYSTEM
// ============================================================

/**
 * Escalation reasons - for audit trail
 * These explain WHY an issue was escalated
 */
export const ESCALATION_REASONS = {
  SLA_BREACH: 'SLA_BREACH',           // Deadline passed
  LONG_OPEN: 'LONG_OPEN',             // Open > 2× SLA
  REPEATED_AREA: 'REPEATED_AREA',     // Multiple issues nearby
  HIGH_UPVOTES: 'HIGH_UPVOTES'        // Community attention
};

/**
 * Check if issue should be escalated due to SLA breach
 * 
 * Condition: isOverdue === true
 * 
 * @param {object} issue - Issue document
 * @returns {object} { shouldEscalate: boolean, reason: string|null }
 */
export function checkSLABreachEscalation(issue) {
  if (isIssueOverdue(issue)) {
    const overdueHours = getOverdueHours(issue);
    return {
      shouldEscalate: true,
      reason: ESCALATION_REASONS.SLA_BREACH,
      details: `Issue is ${overdueHours} hours overdue`
    };
  }
  return { shouldEscalate: false, reason: null, details: null };
}

/**
 * Check if issue should be escalated due to being open too long
 * 
 * Condition: status === 'open' AND timeOpen > 2 × slaHours
 * 
 * WHY this rule:
 * If an issue has been sitting open (not even started) for twice
 * its SLA, something is wrong - no one is taking ownership.
 * 
 * @param {object} issue - Issue document
 * @returns {object} { shouldEscalate: boolean, reason: string|null }
 */
export function checkLongOpenEscalation(issue) {
  if (issue.status !== 'open') {
    return { shouldEscalate: false, reason: null, details: null };
  }
  
  if (!issue.createdAt || !issue.sla_hours) {
    return { shouldEscalate: false, reason: null, details: null };
  }
  
  const now = new Date();
  const created = new Date(issue.createdAt);
  const openHours = (now.getTime() - created.getTime()) / (60 * 60 * 1000);
  const threshold = issue.sla_hours * 2;
  
  if (openHours > threshold) {
    return {
      shouldEscalate: true,
      reason: ESCALATION_REASONS.LONG_OPEN,
      details: `Issue has been open for ${Math.round(openHours)} hours (threshold: ${threshold}h)`
    };
  }
  
  return { shouldEscalate: false, reason: null, details: null };
}

/**
 * Check for repeated area failures
 * 
 * Condition:
 * - Same category
 * - Within 300 meters
 * - More than 3 issues
 * - Within last 14 days
 * 
 * WHY this rule:
 * Repeated issues in the same area indicate systemic failure,
 * not just a one-time problem. Needs higher-level attention.
 * 
 * @param {object} issue - Current issue
 * @param {Array} nearbyIssues - Issues found within 300m, same category, last 14 days
 * @returns {object} { shouldEscalate: boolean, reason: string|null }
 */
export function checkRepeatedAreaEscalation(issue, nearbyIssues = []) {
  // Need more than 3 issues (including this one) to trigger
  const threshold = 3;
  
  if (nearbyIssues.length >= threshold) {
    return {
      shouldEscalate: true,
      reason: ESCALATION_REASONS.REPEATED_AREA,
      details: `${nearbyIssues.length + 1} similar issues within 300m in last 14 days`
    };
  }
  
  return { shouldEscalate: false, reason: null, details: null };
}

/**
 * Check for high community attention
 * 
 * Condition: upvotes > 20
 * 
 * WHY this rule:
 * High upvotes indicate many citizens affected by this issue.
 * Community attention = political pressure = needs faster response.
 * 
 * @param {object} issue - Issue document
 * @returns {object} { shouldEscalate: boolean, reason: string|null }
 */
export function checkHighUpvotesEscalation(issue) {
  const threshold = 20;
  
  if (issue.upvotes && issue.upvotes > threshold) {
    return {
      shouldEscalate: true,
      reason: ESCALATION_REASONS.HIGH_UPVOTES,
      details: `Issue has ${issue.upvotes} upvotes (threshold: ${threshold})`
    };
  }
  
  return { shouldEscalate: false, reason: null, details: null };
}

/**
 * Run all escalation checks and return combined result
 * 
 * @param {object} issue - Issue document
 * @param {Array} nearbyIssues - Nearby similar issues (for area check)
 * @returns {object} { 
 *   escalationRequired: boolean, 
 *   reasons: string[], 
 *   details: string[] 
 * }
 * 
 * WHY combined check:
 * An issue may trigger multiple escalation conditions.
 * We want to capture ALL reasons for audit/reporting.
 */
export function runAllEscalationChecks(issue, nearbyIssues = []) {
  const checks = [
    checkSLABreachEscalation(issue),
    checkLongOpenEscalation(issue),
    checkRepeatedAreaEscalation(issue, nearbyIssues),
    checkHighUpvotesEscalation(issue)
  ];
  
  const triggeredChecks = checks.filter(c => c.shouldEscalate);
  
  return {
    escalationRequired: triggeredChecks.length > 0,
    reasons: triggeredChecks.map(c => c.reason),
    details: triggeredChecks.map(c => c.details)
  };
}

// ============================================================
// PART 5: ISSUE PROCESSING (Apply all rules)
// ============================================================

/**
 * Process an issue: calculate SLA, deadline, overdue, escalation
 * 
 * This is the main function to call when:
 * - Issue is created
 * - Priority is changed
 * - Status is updated
 * - Periodic refresh is needed
 * 
 * @param {object} issue - Issue document (mongoose or plain)
 * @param {Array} nearbyIssues - For area-based escalation check
 * @returns {object} Updated fields to apply to the issue
 */
export function processIssue(issue, nearbyIssues = []) {
  const category = issue.category;
  const priority = issue.priority || DEFAULT_PRIORITY;
  const createdAt = issue.createdAt || new Date();
  
  // Step 1: Calculate SLA hours
  const sla_hours = calculateSLAHours(category, priority);
  
  // Step 2: Calculate deadline
  const deadline = calculateDeadline(createdAt, sla_hours);
  
  // Step 3: Check if overdue
  const tempIssue = { ...issue, deadline, sla_hours };
  const is_overdue = isIssueOverdue(tempIssue);
  
  // Step 4: Run escalation checks
  const escalation = runAllEscalationChecks(tempIssue, nearbyIssues);
  
  // Step 5: Determine if escalation should clear (on resolution)
  let escalation_required = escalation.escalationRequired;
  let escalation_reasons = escalation.reasons;
  
  // Clear escalation ONLY when resolved/verified
  if (['resolved', 'verified'].includes(issue.status)) {
    escalation_required = false;
    escalation_reasons = [];
  }
  
  return {
    sla_hours,
    deadline,
    is_overdue,
    escalation_required,
    escalation_reasons,
    escalation_details: escalation.details
  };
}

/**
 * Get human-readable escalation summary for display
 * 
 * @param {object} issue - Issue with escalation data
 * @returns {string} Human-readable explanation
 */
export function getEscalationSummary(issue) {
  if (!issue.escalation_required) {
    return null;
  }
  
  const reasons = issue.escalation_reasons || [];
  const summaries = [];
  
  if (reasons.includes(ESCALATION_REASONS.SLA_BREACH)) {
    summaries.push('SLA deadline has been breached');
  }
  if (reasons.includes(ESCALATION_REASONS.LONG_OPEN)) {
    summaries.push('Issue has been open without action for too long');
  }
  if (reasons.includes(ESCALATION_REASONS.REPEATED_AREA)) {
    summaries.push('Multiple similar issues reported in this area');
  }
  if (reasons.includes(ESCALATION_REASONS.HIGH_UPVOTES)) {
    summaries.push('High community attention (many upvotes)');
  }
  
  return summaries.join('; ');
}

/**
 * Find nearby issues for area-based escalation check
 * 
 * @param {object} Issue - Mongoose model
 * @param {object} currentIssue - The issue being checked
 * @returns {Promise<Array>} Nearby issues
 * 
 * Criteria:
 * - Same category
 * - Within 300 meters (using Haversine approximation)
 * - Created within last 14 days
 * - Not the same issue
 */
export async function findNearbyIssues(IssueModel, currentIssue) {
  const RADIUS_METERS = 300;
  const DAYS_LOOKBACK = 14;
  
  // Convert 300m to approximate lat/lng delta (at equator, 1 degree ≈ 111km)
  const latDelta = RADIUS_METERS / 111000;
  const lngDelta = RADIUS_METERS / (111000 * Math.cos(currentIssue.latitude * Math.PI / 180));
  
  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - DAYS_LOOKBACK);
  
  try {
    const nearbyIssues = await IssueModel.find({
      _id: { $ne: currentIssue._id },
      category: currentIssue.category,
      latitude: {
        $gte: currentIssue.latitude - latDelta,
        $lte: currentIssue.latitude + latDelta
      },
      longitude: {
        $gte: currentIssue.longitude - lngDelta,
        $lte: currentIssue.longitude + lngDelta
      },
      createdAt: { $gte: fourteenDaysAgo }
    }).select('_id issue_id category latitude longitude createdAt');
    
    return nearbyIssues;
  } catch (error) {
    console.error('[SLA Engine] Error finding nearby issues:', error);
    return [];
  }
}

export default {
  SLA_HOURS_BY_CATEGORY,
  PRIORITY_MULTIPLIERS,
  ESCALATION_REASONS,
  calculateSLAHours,
  calculateDeadline,
  isIssueOverdue,
  getOverdueHours,
  runAllEscalationChecks,
  processIssue,
  getEscalationSummary,
  findNearbyIssues
};
