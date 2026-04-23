import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import { adminSignup } from '../../services/api';
import styles from './CreateAdmin.module.css';

/**
 * Create Admin Page
 * Allows logged-in admins to create new admin accounts
 * Protected - requires admin authentication
 */
const CreateAdmin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    confirmPassword: '',
    email: '',
    phone: '',
    department: '',
    role: 'operator'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    // Validation
    if (!formData.name || !formData.username || !formData.password || !formData.department) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    if (formData.username.length < 3) {
      setError('Username must be at least 3 characters');
      setLoading(false);
      return;
    }

    try {
      const response = await adminSignup({
        name: formData.name,
        username: formData.username,
        password: formData.password,
        email: formData.email,
        phone: formData.phone,
        department: formData.department,
        role: formData.role
      });

      if (response.success) {
        setSuccess(`Admin account created successfully! Username: ${formData.username}`);
        // Reset form
        setFormData({
          name: '',
          username: '',
          password: '',
          confirmPassword: '',
          email: '',
          phone: '',
          department: '',
          role: 'operator'
        });
        
        // Redirect after 2 seconds
        setTimeout(() => {
          navigate('/admin');
        }, 2000);
      }
    } catch (err) {
      console.error('Create admin error:', err);
      setError(err.message || 'Failed to create admin account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Create New Admin</h1>
          <p className={styles.subtitle}>
            Add a new administrator account to the system
          </p>
        </div>
        <Button
          variant="outlined"
          onClick={() => navigate('/admin')}
        >
          ← Back to Dashboard
        </Button>
      </div>

      <Card variant="elevated" className={styles.formCard}>
        <div className={styles.infoBox}>
          <span className={styles.infoIcon}>ℹ️</span>
          <div>
            <strong>Admin Account Creation</strong>
            <p>Create accounts for municipal staff members who need access to the admin dashboard. All fields marked with * are required.</p>
          </div>
        </div>

        {error && (
          <div className={styles.errorBox}>
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className={styles.successBox}>
            <span>✓</span>
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formSection}>
            <h3 className={styles.sectionTitle}>Personal Information</h3>
            
            <Input
              label="Full Name *"
              type="text"
              name="name"
              placeholder="Enter full name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <div className={styles.formRow}>
              <Input
                label="Email"
                type="email"
                name="email"
                placeholder="admin@example.com"
                value={formData.email}
                onChange={handleChange}
              />

              <Input
                label="Phone"
                type="tel"
                name="phone"
                placeholder="+91-9876543210"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className={styles.formSection}>
            <h3 className={styles.sectionTitle}>Account Details</h3>
            
            <Input
              label="Username *"
              type="text"
              name="username"
              placeholder="Enter username (min 3 characters)"
              value={formData.username}
              onChange={handleChange}
              required
              autoComplete="off"
            />

            <div className={styles.formRow}>
              <Input
                label="Password *"
                type="password"
                name="password"
                placeholder="Min 6 characters"
                value={formData.password}
                onChange={handleChange}
                required
                autoComplete="new-password"
              />

              <Input
                label="Confirm Password *"
                type="password"
                name="confirmPassword"
                placeholder="Re-enter password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                autoComplete="new-password"
              />
            </div>
          </div>

          <div className={styles.formSection}>
            <h3 className={styles.sectionTitle}>Role & Department</h3>
            
            <Input
              label="Department *"
              type="text"
              name="department"
              placeholder="e.g., Public Works, Sanitation, Road Maintenance"
              value={formData.department}
              onChange={handleChange}
              required
            />

            <div className={styles.formGroup}>
              <label className={styles.label}>Role *</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className={styles.select}
                required
              >
                <option value="operator">Operator - Basic access</option>
                <option value="supervisor">Supervisor - Manage issues</option>
                <option value="admin">Admin - Full system access</option>
              </select>
              <p className={styles.helpText}>
                {formData.role === 'operator' && '• Can view and update issue status'}
                {formData.role === 'supervisor' && '• Can manage issues and view analytics'}
                {formData.role === 'admin' && '• Full access including creating other admins'}
              </p>
            </div>
          </div>

          <div className={styles.formActions}>
            <Button
              type="button"
              variant="outlined"
              onClick={() => navigate('/admin')}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Create Admin Account'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default CreateAdmin;
