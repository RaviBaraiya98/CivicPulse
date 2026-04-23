import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../ui/Button';
import styles from './Header.module.css';

/**
 * Main header component with scroll-spy navigation and authentication
 * Sticky header that adapts based on scroll position
 * Shows different options based on authentication state
 */
const Header = ({ isAdmin = false }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, admin, isUserLoggedIn, isAdminLoggedIn, logoutUser, logoutAdmin } = useAuth();

  // Handle scroll to add shadow/background to header
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setShowUserMenu(false);
  }, [location]);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const toggleUserMenu = () => {
    setShowUserMenu(!showUserMenu);
  };

  const handleLogout = () => {
    if (isAdminLoggedIn) {
      logoutAdmin();
      navigate('/');
    } else if (isUserLoggedIn) {
      logoutUser();
      navigate('/');
    }
    setShowUserMenu(false);
  };

  return (
    <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
      <div className={styles.container}>
        {/* Logo */}
        <Link to="/" className={styles.logo}>
          <span className={styles.logoIcon}>🏛️</span>
          <span className={styles.logoText}>CivicPulse</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className={styles.nav}>
          {!isAdmin ? (
            <>
              <Link to="/" className={styles.navLink}>Home</Link>
              <Link to="/report" className={styles.navLink}>Report Issue</Link>
              <Link to="/track" className={styles.navLink}>Track Issue</Link>
            </>
          ) : (
            <>
              <Link to="/admin" className={styles.navLink}>Dashboard</Link>
              <Link to="/admin/issues" className={styles.navLink}>Issues</Link>
            </>
          )}
        </nav>

        {/* CTA Buttons / Auth */}
        <div className={styles.actions}>
          {!isAdmin ? (
            // Citizen Header
            <>
              {isUserLoggedIn ? (
                // Logged in citizen
                <>
                  <Button to="/report" variant="primary" size="medium">
                    Report an Issue
                  </Button>
                  <div className={styles.userMenu}>
                    <button 
                      className={styles.userButton}
                      onClick={toggleUserMenu}
                      aria-label="User menu"
                    >
                      <span className={styles.userAvatar}>
                        {user?.name?.charAt(0).toUpperCase() || 'U'}
                      </span>
                      <span className={styles.userName}>{user?.name || 'User'}</span>
                      <span className={styles.dropdownIcon}>▾</span>
                    </button>
                    
                    {showUserMenu && (
                      <div className={styles.dropdownMenu}>
                        <div className={styles.userInfo}>
                          <div className={styles.userInfoName}>{user?.name}</div>
                          <div className={styles.userInfoEmail}>{user?.email}</div>
                        </div>
                        <div className={styles.menuDivider}></div>
                        <Link to="/track" className={styles.menuItem}>
                          <span>📋</span> My Issues
                        </Link>
                        <Link to="/" className={styles.menuItem}>
                          <span>🏠</span> Home
                        </Link>
                        <div className={styles.menuDivider}></div>
                        <button onClick={handleLogout} className={styles.menuItem}>
                          <span>🚪</span> Logout
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                // Not logged in
                <>
                  <Button to="/report" variant="primary" size="medium">
                    Report an Issue
                  </Button>
                  <Button to="/login" variant="ghost" size="medium">
                    Sign In
                  </Button>
                  <Button to="/admin/login" variant="outline" size="small">
                    Admin
                  </Button>
                </>
              )}
            </>
          ) : (
            // Admin Header
            <>
              {isAdminLoggedIn ? (
                <>
                  <div className={styles.adminInfo}>
                    <span className={styles.adminBadge}>Admin</span>
                    <span className={styles.adminName}>{admin?.name}</span>
                  </div>
                  <Button to="/" variant="ghost" size="medium">
                    Citizen View
                  </Button>
                  <Button onClick={handleLogout} variant="outline" size="medium">
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Button to="/" variant="ghost" size="medium">
                    Citizen View
                  </Button>
                  <Button to="/admin/login" variant="primary" size="medium">
                    Admin Login
                  </Button>
                </>
              )}
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button 
          className={styles.mobileMenuToggle}
          onClick={toggleMobileMenu}
          aria-label="Toggle menu"
        >
          <span className={styles.hamburger}></span>
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className={styles.mobileMenu}>
          <nav className={styles.mobileNav}>
            {!isAdmin ? (
              <>
                <Link to="/" className={styles.mobileNavLink}>Home</Link>
                <Link to="/report" className={styles.mobileNavLink}>Report Issue</Link>
                <Link to="/track" className={styles.mobileNavLink}>Track Issue</Link>
                <div className={styles.mobileDivider}></div>
                {isUserLoggedIn ? (
                  <>
                    <div className={styles.mobileUserInfo}>
                      <span className={styles.mobileUserAvatar}>
                        {user?.name?.charAt(0).toUpperCase() || 'U'}
                      </span>
                      <div>
                        <div className={styles.mobileUserName}>{user?.name}</div>
                        <div className={styles.mobileUserEmail}>{user?.email}</div>
                      </div>
                    </div>
                    <button onClick={handleLogout} className={styles.mobileNavLink}>
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className={styles.mobileNavLink}>Sign In</Link>
                    <Link to="/admin/login" className={styles.mobileNavLink}>Admin Portal</Link>
                  </>
                )}
              </>
            ) : (
              <>
                <Link to="/admin" className={styles.mobileNavLink}>Dashboard</Link>
                <Link to="/admin/issues" className={styles.mobileNavLink}>Issues</Link>
                <Link to="/" className={styles.mobileNavLink}>Citizen View</Link>
                <div className={styles.mobileDivider}></div>
                {isAdminLoggedIn && (
                  <>
                    <div className={styles.mobileAdminInfo}>
                      <span className={styles.adminBadge}>Admin</span>
                      <span>{admin?.name}</span>
                    </div>
                    <button onClick={handleLogout} className={styles.mobileNavLink}>
                      Logout
                    </button>
                  </>
                )}
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
