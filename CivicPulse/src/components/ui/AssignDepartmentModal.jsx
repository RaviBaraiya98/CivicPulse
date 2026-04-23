import { useState } from 'react';
import styles from './AssignDepartmentModal.module.css';

const AssignDepartmentModal = ({ isOpen, onClose, onSubmit, selectedCount }) => {
  const [formData, setFormData] = useState({
    department: '',
    priority: 'Normal',
    assignedOfficer: '',
    slaDays: '',
    internalRemarks: ''
  });

  const [errors, setErrors] = useState({});

  const departments = [
    { value: 'Roads', label: 'Roads & Infrastructure' },
    { value: 'Sanitation', label: 'Sanitation & Hygiene' },
    { value: 'Water Supply', label: 'Water Supply' },
    { value: 'Electricity', label: 'Electricity & Street Lights' },
    { value: 'Drainage', label: 'Drainage & Sewerage' }
  ];

  const priorities = ['Low', 'Normal', 'Urgent'];

  // SLA defaults by typical categories
  const slaDefaults = {
    'Pothole': 7,
    'Garbage': 1,
    'Streetlight': 2,
    'Water': 3,
    'Drainage': 5,
    'Road': 7,
    'Electricity': 2
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }

    // Auto-fill SLA based on department
    if (name === 'department') {
      const defaultSLA = getDefaultSLAForDepartment(value);
      setFormData(prev => ({ ...prev, slaDays: defaultSLA }));
    }
  };

  const getDefaultSLAForDepartment = (department) => {
    const mapping = {
      'Roads': 7,
      'Sanitation': 1,
      'Water Supply': 3,
      'Electricity': 2,
      'Drainage': 5
    };
    return mapping[department] || 7;
  };

  const validate = () => {
    const newErrors = {};
    
    if (!formData.department) {
      newErrors.department = 'Department is required';
    }
    
    if (!formData.slaDays || formData.slaDays < 1) {
      newErrors.slaDays = 'SLA must be at least 1 day';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }

    // Field names must match backend expectation
    onSubmit({
      department: formData.department,
      priority: formData.priority,
      assignedOfficer: formData.assignedOfficer || null,
      slaDays: parseInt(formData.slaDays),
      internalRemarks: formData.internalRemarks || null
    });

    // Reset form
    setFormData({
      department: '',
      priority: 'Normal',
      assignedOfficer: '',
      slaDays: '',
      internalRemarks: ''
    });
    setErrors({});
  };

  const handleCancel = () => {
    setFormData({
      department: '',
      priority: 'Normal',
      assignedOfficer: '',
      slaDays: '',
      internalRemarks: ''
    });
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  console.log('AssignDepartmentModal is rendering!');

  return (
    <div className={styles.overlay} onClick={handleCancel}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>Assign to Department</h2>
          <button className={styles.closeBtn} onClick={handleCancel}>✕</button>
        </div>

        <div className={styles.selectedInfo}>
          <span className={styles.badge}>{selectedCount}</span> issue(s) will be assigned
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Department Selection */}
          <div className={styles.formGroup}>
            <label htmlFor="department" className={styles.label}>
              Department <span className={styles.required}>*</span>
            </label>
            <select
              id="department"
              name="department"
              value={formData.department}
              onChange={handleChange}
              className={`${styles.select} ${errors.department ? styles.error : ''}`}
            >
              <option value="">Select Department</option>
              {departments.map(dept => (
                <option key={dept.value} value={dept.value}>
                  {dept.label}
                </option>
              ))}
            </select>
            {errors.department && (
              <span className={styles.errorText}>{errors.department}</span>
            )}
          </div>

          {/* Priority Selection */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Priority Level</label>
            <div className={styles.radioGroup}>
              {priorities.map(priority => (
                <label key={priority} className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="priority"
                    value={priority}
                    checked={formData.priority === priority}
                    onChange={handleChange}
                    className={styles.radio}
                  />
                  <span className={`${styles.priorityBadge} ${styles[`priority${priority}`]}`}>
                    {priority}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Assigned Officer */}
          <div className={styles.formGroup}>
            <label htmlFor="assignedOfficer" className={styles.label}>
              Assigned Officer (Optional)
            </label>
            <input
              type="text"
              id="assignedOfficer"
              name="assignedOfficer"
              value={formData.assignedOfficer}
              onChange={handleChange}
              placeholder="e.g., Rajesh Kumar (Municipal Officer)"
              className={styles.input}
            />
          </div>

          {/* SLA Days */}
          <div className={styles.formGroup}>
            <label htmlFor="slaDays" className={styles.label}>
              SLA (Days) <span className={styles.required}>*</span>
            </label>
            <input
              type="number"
              id="slaDays"
              name="slaDays"
              value={formData.slaDays}
              onChange={handleChange}
              min="1"
              max="365"
              placeholder="Service Level Agreement in days"
              className={`${styles.input} ${errors.slaDays ? styles.error : ''}`}
            />
            {errors.slaDays && (
              <span className={styles.errorText}>{errors.slaDays}</span>
            )}
            <span className={styles.hint}>
              Deadline will be auto-calculated from issue creation date
            </span>
          </div>

          {/* Internal Remarks */}
          <div className={styles.formGroup}>
            <label htmlFor="internalRemarks" className={styles.label}>
              Internal Remarks (Not visible to citizens)
            </label>
            <textarea
              id="internalRemarks"
              name="internalRemarks"
              value={formData.internalRemarks}
              onChange={handleChange}
              placeholder="Internal notes for department officers..."
              rows="3"
              className={styles.textarea}
            />
          </div>

          {/* Action Buttons */}
          <div className={styles.actions}>
            <button type="button" onClick={handleCancel} className={styles.btnCancel}>
              Cancel
            </button>
            <button type="submit" className={styles.btnSubmit}>
              Assign to Department
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignDepartmentModal;
