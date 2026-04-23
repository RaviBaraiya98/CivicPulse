import { useState } from 'react';
import styles from './ChangeStatusModal.module.css';

const ChangeStatusModal = ({ isOpen, onClose, onSubmit, selectedCount }) => {
  const [formData, setFormData] = useState({
    status: '',
    remark: ''
  });

  const [errors, setErrors] = useState({});

  const statuses = [
    { value: 'open', label: 'Open', description: 'Issue reported, awaiting assignment' },
    { value: 'pending', label: 'Pending', description: 'Awaiting review or information' },
    { value: 'inProgress', label: 'In Progress', description: 'Work has started' },
    { value: 'resolved', label: 'Resolved', description: 'Issue fixed, awaiting verification' },
    { value: 'verified', label: 'Verified', description: 'Fix confirmed by authorities' },
    { value: 'rejected', label: 'Rejected', description: 'Invalid or duplicate issue' }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    
    if (!formData.status) {
      newErrors.status = 'Status is required';
    }
    
    if (!formData.remark || formData.remark.trim().length < 10) {
      newErrors.remark = 'Remark must be at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }

    onSubmit({
      status: formData.status,
      remark: formData.remark.trim()
    });

    // Reset form
    setFormData({
      status: '',
      remark: ''
    });
    setErrors({});
  };

  const handleCancel = () => {
    setFormData({
      status: '',
      remark: ''
    });
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  console.log('ChangeStatusModal is rendering!');

  return (
    <div className={styles.overlay} onClick={handleCancel}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>Change Status</h2>
          <button className={styles.closeBtn} onClick={handleCancel}>✕</button>
        </div>

        <div className={styles.selectedInfo}>
          <span className={styles.badge}>{selectedCount}</span> issue(s) will be updated
        </div>

        <div className={styles.warning}>
          <span className={styles.warningIcon}>⚠️</span>
          <div>
            <strong>Status Transition Validation:</strong>
            <p>Bulk status changes are validated server-side. Invalid transitions (e.g., open → resolved) will be rejected.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Status Selection */}
          <div className={styles.formGroup}>
            <label htmlFor="status" className={styles.label}>
              New Status <span className={styles.required}>*</span>
            </label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              className={`${styles.select} ${errors.status ? styles.error : ''}`}
            >
              <option value="">Select Status</option>
              {statuses.map(status => (
                <option key={status.value} value={status.value}>
                  {status.label} - {status.description}
                </option>
              ))}
            </select>
            {errors.status && (
              <span className={styles.errorText}>{errors.status}</span>
            )}
          </div>

          {/* Status Badges Preview */}
          {formData.status && (
            <div className={styles.statusPreview}>
              <span className={styles.previewLabel}>Status will change to:</span>
              <span className={`${styles.statusBadge} ${styles[`status${formData.status.charAt(0).toUpperCase() + formData.status.slice(1)}`]}`}>
                {statuses.find(s => s.value === formData.status)?.label}
              </span>
            </div>
          )}

          {/* Remark */}
          <div className={styles.formGroup}>
            <label htmlFor="remark" className={styles.label}>
              Remark / Reason <span className={styles.required}>*</span>
            </label>
            <textarea
              id="remark"
              name="remark"
              value={formData.remark}
              onChange={handleChange}
              placeholder="Explain the reason for this status change... (minimum 10 characters)"
              rows="4"
              className={`${styles.textarea} ${errors.remark ? styles.error : ''}`}
            />
            {errors.remark && (
              <span className={styles.errorText}>{errors.remark}</span>
            )}
            <span className={styles.charCount}>
              {formData.remark.length} / 500 characters
            </span>
          </div>

          {/* Important Notes */}
          <div className={styles.infoBox}>
            <h4>📋 Important Notes:</h4>
            <ul>
              <li>All selected issues will get the same status</li>
              <li>This remark will be added to each issue's history</li>
              <li>Citizens can see status changes and remarks</li>
              <li>Action cannot be undone - please verify before submitting</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className={styles.actions}>
            <button type="button" onClick={handleCancel} className={styles.btnCancel}>
              Cancel
            </button>
            <button type="submit" className={styles.btnSubmit}>
              Update Status
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChangeStatusModal;
