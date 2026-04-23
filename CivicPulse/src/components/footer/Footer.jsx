import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

/**
 * Footer component for all pages
 * Minimal and professional design suitable for government platforms
 */
const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        {/* Main Footer Content */}
        <div className={styles.content}>
          {/* Brand Section */}
          <div className={styles.brand}>
            <div className={styles.logo}>
              <span className={styles.logoIcon}>🏛️</span>
              <span className={styles.logoText}>CivicPulse</span>
            </div>
            <p className={styles.tagline}>
              Empowering citizens and authorities to build better communities together.
            </p>
          </div>

          {/* Quick Links */}
          <div className={styles.links}>
            <div className={styles.linkGroup}>
              <h3 className={styles.linkTitle}>For Citizens</h3>
              <Link to="/report" className={styles.link}>Report an Issue</Link>
              <Link to="/track" className={styles.link}>Track Issue</Link>
            </div>

            <div className={styles.linkGroup}>
              <h3 className={styles.linkTitle}>For Authorities</h3>
              <Link to="/admin" className={styles.link}>Admin Dashboard</Link>
              <Link to="/admin/issues" className={styles.link}>Manage Issues</Link>
            </div>

            <div className={styles.linkGroup}>
              <h3 className={styles.linkTitle}>About</h3>
              <a href="#" className={styles.link}>About CivicPulse</a>
              <a href="#" className={styles.link}>Contact Us</a>
              <a href="#" className={styles.link}>Privacy Policy</a>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className={styles.bottom}>
          <div className={styles.copyright}>
            <p>© {currentYear} CivicPulse. A civic participation platform.</p>
          </div>
          <div className={styles.disclaimer}>
            <p className={styles.disclaimerText}>
              This platform is designed to facilitate communication between citizens and local authorities.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
