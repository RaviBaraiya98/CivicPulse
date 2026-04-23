import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import styles from './CitizenLogin.module.css';

/**
 * Citizen Login/Signup Page
 * Allows citizens to create account or login
 * REAL authentication - users must sign up first, then login with correct credentials
 */
const CitizenLogin = () => {
  const navigate = useNavigate();
  const { loginUser, signupUser } = useAuth();
  
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignup) {
        // Signup validation
        if (!formData.name || !formData.email || !formData.password) {
          setError('All fields are required');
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

        const result = await signupUser(formData.name, formData.email, formData.password);
        
        if (result.success) {
          navigate('/');
        }
      } else {
        // Login validation
        if (!formData.email || !formData.password) {
          setError('Email and password are required');
          setLoading(false);
          return;
        }

        const result = await loginUser(formData.email, formData.password);
        
        if (result.success) {
          navigate('/');
        }
      }
    } catch (err) {
      // Display the actual error message from authentication
      setError(err.message || 'Authentication failed. Please try again.');
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsSignup(!isSignup);
    setError('');
    setFormData({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    });
  };

  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        <div className={styles.formCard}>
          {/* Header */}
          <div className={styles.header}>
            <Link to="/" className={styles.logo}>
              <span className={styles.logoIcon}>🏛️</span>
              <span className={styles.logoText}>CivicPulse</span>
            </Link>
            <h1 className={styles.title}>
              {isSignup ? 'Create Your Account' : 'Welcome Back'}
            </h1>
            <p className={styles.subtitle}>
              {isSignup 
                ? 'Join CivicPulse to report and track civic issues'
                : 'Sign in to your account to continue'
              }
            </p>
          </div>

          {/* Info Banner */}
          <div className={styles.demoBanner}>
            <span className={styles.demoIcon}>ℹ️</span>
            <div className={styles.demoText}>
              {isSignup ? (
                <><strong>Sign Up:</strong> Create your account with a valid email and password (min 6 characters)</>
              ) : (
                <><strong>Sign In:</strong> Use your registered credentials to login. Don't have an account? Sign up first!</>
              )}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className={styles.errorBanner}>
              <span className={styles.errorIcon}>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className={styles.form}>
            {isSignup && (
              <Input
                type="text"
                name="name"
                label="Full Name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            )}

            <Input
              type="email"
              name="email"
              label="Email Address"
              placeholder="your.email@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <Input
              type="password"
              name="password"
              label="Password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />

            {isSignup && (
              <Input
                type="password"
                name="confirmPassword"
                label="Confirm Password"
                placeholder="Re-enter your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            )}

            <Button
              type="submit"
              variant="primary"
              fullWidth
              disabled={loading}
            >
              {loading ? 'Processing...' : (isSignup ? 'Create Account' : 'Sign In')}
            </Button>
          </form>

          {/* Toggle Mode */}
          <div className={styles.toggleMode}>
            <p>
              {isSignup ? 'Already have an account?' : "Don't have an account?"}
              {' '}
              <button 
                type="button" 
                onClick={toggleMode} 
                className={styles.toggleButton}
              >
                {isSignup ? 'Sign In' : 'Sign Up'}
              </button>
            </p>
          </div>

          {/* Divider */}
          <div className={styles.divider}>
            <span>OR</span>
          </div>

          {/* Admin Link */}
          <div className={styles.adminLink}>
            <p>Are you a municipal officer?</p>
            <Button to="/admin/login" variant="outline" fullWidth>
              Admin Portal
            </Button>
          </div>
        </div>

        {/* Side Info */}
        <div className={styles.sideInfo}>
          <h2>Making Civic Engagement Simple</h2>
          <ul>
            <li>
              <span className={styles.checkIcon}>✓</span>
              Report civic issues instantly
            </li>
            <li>
              <span className={styles.checkIcon}>✓</span>
              Track status in real-time
            </li>
            <li>
              <span className={styles.checkIcon}>✓</span>
              Contribute to your community
            </li>
            <li>
              <span className={styles.checkIcon}>✓</span>
              Stay informed about resolutions
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CitizenLogin;
