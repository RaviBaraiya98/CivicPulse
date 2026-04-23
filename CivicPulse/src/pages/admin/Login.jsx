import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { useAuth } from '../../context/AuthContext';
import styles from './Login.module.css';

/**
 * Admin Login Page
 * Allows municipal officers to access admin portal
 * REAL authentication - admins are pre-registered in the database
 */
const Login = () => {
  const navigate = useNavigate();
  const { loginAdmin } = useAuth();
  const [credentials, setCredentials] = useState({
    username: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCredentials(prev => ({
      ...prev,
      [name]: value
    }));
    setError(''); // Clear error on input change
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Login validation
      if (!credentials.username || !credentials.password) {
        setError('Please enter both username and password');
        setLoading(false);
        return;
      }

      const result = await loginAdmin(credentials.username, credentials.password);
      
      if (result.success) {
        navigate('/admin');
      } else {
        setError(result.message || 'Login failed');
        setLoading(false);
      }
    } catch (err) {
      // Display the actual error message from authentication
      setError(err.message || 'Authentication failed. Please try again.');
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSubmit(e);
    }
  };

  return (
    <div className={styles.loginContainer}>
      <div className={styles.loginBox}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>🏛️</span>
            <span className={styles.logoText}>CivicPulse</span>
          </div>
          <h1 className={styles.title}>Admin Login</h1>
          <p className={styles.subtitle}>Sign in to access the municipal dashboard</p>
        </div>

        {/* Info Banner */}
        <div className={styles.demoInfo}>
          <p className={styles.demoTitle}>ℹ️ Authentication Required</p>
          <p className={styles.demoText}>
            Use your registered admin credentials. Contact system admin if you need an account.
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className={styles.error}>
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className={styles.form}>
          <Input
            label="Username"
            type="text"
            name="username"
            placeholder="Enter your username"
            value={credentials.username}
            onChange={handleChange}
            onKeyPress={handleKeyPress}
            required
            autoComplete="username"
          />

          <Input
            label="Password"
            type="password"
            name="password"
            placeholder="••••••••"
            value={credentials.password}
            onChange={handleChange}
            onKeyPress={handleKeyPress}
            required
            autoComplete="current-password"
          />

          <Button
            type="submit"
            variant="primary"
            size="large"
            disabled={loading}
            style={{ width: '100%' }}
          >
            {loading ? 'Processing...' : 'Sign In'}
          </Button>
        </form>

        {/* Footer Links */}
        <div className={styles.footer}>
          <Link to="/" className={styles.link}>Back to Home</Link>
          <span className={styles.divider}>•</span>
          <Link to="/login" className={styles.link}>Citizen Login</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
