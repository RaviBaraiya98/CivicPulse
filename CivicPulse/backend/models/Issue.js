import mongoose from 'mongoose';
import {
  calculateDeadline,
  calculateSLAHours,
  isIssueOverdue
} from '../utils/slaEngine.js';

/**
 * Issue Schema
 * Stores all citizen-reported civic issues
 * 
 * PRIORITY & ESCALATION SYSTEM:
 * - sla_hours: Calculated from category × priority multiplier
 * - deadline: createdAt + sla_hours
 * - is_overdue: Stored field, updated on read/write
 * - escalation_required: Multi-condition check result
 * - escalation_reasons: Array of reason codes for audit
 */
const issueSchema = new mongoose.Schema({
  issue_id: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  category: {
    type: String,
    required: true,
    enum: [
      'pothole',
      'garbage-overflow',
      'streetlight-failure',
      'water-leakage',
      'drainage-issue',
      'road-damage'
    ],
    index: true
  },
  description: {
    type: String,
    required: true,
    minlength: 10,
    maxlength: 500
  },
  latitude: {
    type: Number,
    required: true
  },
  longitude: {
    type: Number,
    required: true
  },
  zone: {
    type: String,
    required: true,
    enum: ['Zone A', 'Zone B', 'Zone C', 'Zone D', 'Zone E'],
    index: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium',
    index: true
  },
  status: {
    type: String,
    enum: ['open', 'pending', 'inProgress', 'resolved', 'verified', 'rejected'],
    default: 'open',
    index: true
  },
  image_url: {
    type: String,
    default: null
  },
  reported_by: {
    type: String,
    default: 'Anonymous'
  },
  contact: {
    type: String,
    default: null
  },
  upvotes: {
    type: Number,
    default: 0
  },
  // Department Workflow Fields
  assigned_department: {
    type: String,
    default: null,
    index: true
  },
  priority: {
    type: String,
    enum: ['Low', 'Normal', 'Urgent'],
    default: 'Normal'
  },
  assigned_officer: {
    type: String,
    default: null
  },
  // SLA fields (auto-calculated by SLA Engine)
  sla_hours: {
    type: Number,
    default: null,
    index: true
  },
  sla_days: {
    type: Number,
    default: null
  },
  deadline: {
    type: Date,
    default: null,
    index: true
  },
  // Overdue tracking (stored for efficient querying)
  is_overdue: {
    type: Boolean,
    default: false,
    index: true
  },
  // Escalation system
  escalation_required: {
    type: Boolean,
    default: false,
    index: true
  },
  escalation_reasons: [{
    type: String,
    enum: ['SLA_BREACH', 'LONG_OPEN', 'REPEATED_AREA', 'HIGH_UPVOTES']
  }],
  escalation_details: [{
    type: String
  }],
  escalated_at: {
    type: Date,
    default: null
  },
  // Legacy field - kept for backward compatibility
  escalated: {
    type: Boolean,
    default: false,
    index: true
  },
  internal_remarks: {
    type: String,
    default: null
  },
  // Department-level notes about handling
  department_notes: {
    type: String,
    default: null
  },
  // Officer remarks during investigation
  officer_remarks: {
    type: String,
    default: null
  },
  // Administrative comments array for coordination
  adminComments: [{
    id: {
      type: Number,
      default: () => Date.now()
    },
    author: {
      type: String,
      default: 'Admin'
    },
    text: {
      type: String,
      required: true
    },
    date: {
      type: Date,
      default: Date.now
    }
  }],
  // Status history with citizen-facing messages
  status_history: [{
    status: {
      type: String,
      required: true
    },
    previous_status: {
      type: String,
      default: null
    },
    // Citizen-facing message (auto-generated or custom)
    citizen_message: {
      type: String,
      default: ''
    },
    // Internal admin remark (not shown to citizens)
    internal_remark: {
      type: String,
      default: ''
    },
    updated_by: {
      type: String,
      required: true
    },
    // Legacy field
    comment: {
      type: String,
      default: ''
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true // Adds createdAt and updatedAt
});

// Indexes for efficient querying
issueSchema.index({ createdAt: -1 });
issueSchema.index({ status: 1, zone: 1 });
issueSchema.index({ category: 1, severity: 1 });
issueSchema.index({ assigned_department: 1 });
issueSchema.index({ deadline: 1, status: 1 });
issueSchema.index({ escalated: 1 });
issueSchema.index({ is_overdue: 1, status: 1 });
issueSchema.index({ escalation_required: 1 });
// Geospatial-like index for nearby issue lookups
issueSchema.index({ latitude: 1, longitude: 1, category: 1 });

// Virtual for title generation
issueSchema.virtual('title').get(function() {
  const categoryMap = {
    'pothole': 'Pothole',
    'garbage-overflow': 'Garbage Overflow',
    'streetlight-failure': 'Streetlight Failure',
    'water-leakage': 'Water Leakage',
    'drainage-issue': 'Drainage Issue',
    'road-damage': 'Road Damage'
  };
  return `${categoryMap[this.category]} in ${this.zone}`;
});

// ============================================================
// PRE-SAVE MIDDLEWARE: Auto-calculate SLA, deadline, overdue
// ============================================================

/**
 * Pre-save hook to automatically calculate:
 * - sla_hours based on category and priority
 * - deadline based on createdAt + sla_hours
 * - is_overdue based on current time vs deadline
 * 
 * Triggers when:
 * - New issue is created
 * - Priority is changed
 * - Category is changed (rare, but handled)
 */
issueSchema.pre('save', function(next) {
  try {
    // Only recalculate if relevant fields changed or this is a new doc
    const shouldRecalculate = this.isNew || 
      this.isModified('priority') || 
      this.isModified('category');
    
    if (shouldRecalculate) {
      // Calculate SLA hours using the engine
      this.sla_hours = calculateSLAHours(this.category, this.priority || 'Normal');
      
      // Convert to days for legacy compatibility
      this.sla_days = Math.ceil(this.sla_hours / 24);
      
      // Calculate deadline from createdAt (or now if new)
      const startTime = this.createdAt || new Date();
      this.deadline = calculateDeadline(startTime, this.sla_hours);
    }
    
    // Always update overdue status on save
    this.is_overdue = isIssueOverdue(this);
    
    // Sync legacy escalated field with new escalation_required
    if (this.escalation_required) {
      this.escalated = true;
      if (!this.escalated_at) {
        this.escalated_at = new Date();
      }
    }
    
    // Clear escalation when resolved/verified
    if (['resolved', 'verified'].includes(this.status)) {
      this.is_overdue = false;
      // Note: We keep escalation_required and escalated for audit trail
    }
    
    next();
  } catch (error) {
    console.error('[Issue Pre-Save] Error in SLA calculation:', error);
    next(error);
  }
});

// ============================================================
// INSTANCE METHODS
// ============================================================

/**
 * Method to recalculate SLA and deadline
 * Call this when priority changes or manual recalculation is needed
 */
issueSchema.methods.recalculateSLA = function() {
  this.sla_hours = calculateSLAHours(this.category, this.priority || 'Normal');
  this.sla_days = Math.ceil(this.sla_hours / 24);
  this.deadline = calculateDeadline(this.createdAt, this.sla_hours);
  this.is_overdue = isIssueOverdue(this);
  return this;
};

/**
 * Method to check and update overdue status
 * Call this periodically or on read to keep status fresh
 */
issueSchema.methods.updateOverdueStatus = function() {
  this.is_overdue = isIssueOverdue(this);
  return this;
};

// Method to add status history
issueSchema.methods.addStatusHistory = function(status, updated_by, comment = '') {
  this.status_history.push({
    status,
    updated_by,
    comment,
    timestamp: new Date()
  });
  this.status = status;
  return this.save();
};

/**
 * Static method to get SLA hours for a category/priority combo
 * Uses the centralized SLA Engine
 */
issueSchema.statics.getSLAHours = function(category, priority = 'Normal') {
  return calculateSLAHours(category, priority);
};

/**
 * Static method to refresh overdue status for all active issues
 * Use this in periodic maintenance or on startup
 * 
 * WHY this is needed:
 * Issues don't update themselves while sitting in the database.
 * This bulk refresh ensures is_overdue reflects current time.
 */
issueSchema.statics.refreshAllOverdueStatus = async function() {
  const activeIssues = await this.find({
    status: { $nin: ['resolved', 'verified', 'rejected'] },
    deadline: { $exists: true, $ne: null }
  });
  
  let updatedCount = 0;
  
  for (const issue of activeIssues) {
    const wasOverdue = issue.is_overdue;
    const nowOverdue = isIssueOverdue(issue);
    
    if (wasOverdue !== nowOverdue) {
      issue.is_overdue = nowOverdue;
      await issue.save();
      updatedCount++;
    }
  }
  
  return { checked: activeIssues.length, updated: updatedCount };
};

const Issue = mongoose.model('Issue', issueSchema);

export default Issue;
