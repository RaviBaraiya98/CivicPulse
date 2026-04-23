import { Outlet } from 'react-router-dom';
import Footer from '../components/footer/Footer';
import Header from '../components/header/Header';
import styles from './MainLayout.module.css';

/**
 * MainLayout - Layout for citizen-facing pages
 * This includes the homepage, report issue, track issue pages
 * Designed to be welcoming and non-technical for public users
 */
const MainLayout = () => {
  return (
    <div className={styles.layout}>
      <a href="#main-content" className="skip-to-main">
        Skip to main content
      </a>
      
      <Header isAdmin={false} />
      
      <main id="main-content" className={styles.main}>
        <Outlet />
      </main>
      
      <Footer />
    </div>
  );
};

export default MainLayout;
