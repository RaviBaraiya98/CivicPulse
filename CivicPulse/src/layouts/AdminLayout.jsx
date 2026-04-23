import { useEffect } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './AdminLayout.module.css';

/**
 * AdminLayout - Clean layout for admin pages (no sidebar)
 * Just top header + content area
 * Protected - redirects to login if not authenticated
 */
const AdminLayout = () => {
  const { admin, logoutAdmin } = useAuth();
  const navigate = useNavigate();

  // Check authentication on mount
  useEffect(() => {
    if (!admin) {
      navigate('/admin/login');
    }
  }, [admin, navigate]);

  // Handle logout
  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login');
  };

  // Don't render if not authenticated
  if (!admin) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p>Redirecting to login...</p>
      </div>
    );
  }

  return (
    <div className={styles.layout}>
      {/* Top Header */}
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.headerLeft}>
            <Link to="/admin" className={styles.logo}>
              <span className={styles.logoIcon}>🏛️</span>
              <span className={styles.logoText}>CivicPulse</span>
            </Link>
          </div>
          <div className={styles.headerRight}>
            <div className={styles.adminInfo}>
              <div className={styles.adminDetails}>
                <span className={styles.adminName}>{admin.name || 'Admin Officer'}</span>
                <span className={styles.adminRole}>{admin.role || 'Municipal Officer'}</span>
              </div>
              <div className={styles.adminAvatar}>{admin.name ? admin.name.charAt(0).toUpperCase() : 'A'}</div>
            </div>
            <button onClick={handleLogout} className={styles.logoutBtn}>
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content (No Sidebar) */}
      <main className={styles.mainFullWidth}>
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
