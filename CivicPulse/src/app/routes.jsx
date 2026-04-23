import AdminLayout from '../layouts/AdminLayout';
import MainLayout from '../layouts/MainLayout';

// Citizen Pages
import CitizenLogin from '../pages/CitizenLogin';
import Home from '../pages/Home';
import ReportIssue from '../pages/ReportIssue';
import TrackIssue from '../pages/TrackIssue';

// Admin Pages
import Analytics from '../pages/admin/Analytics';
import ClustersView from '../pages/admin/ClustersView';
import CreateAdmin from '../pages/admin/CreateAdmin';
import Dashboard from '../pages/admin/Dashboard-new';
import HotspotsHeatmap from '../pages/admin/HotspotsHeatmap';
import IssueDetails from '../pages/admin/IssueDetails-new';
import Issues from '../pages/admin/Issues'; // Using Issues.jsx with escalation features
import Login from '../pages/admin/Login';
import MapView from '../pages/admin/MapView';
import Reports from '../pages/admin/Reports';
import ZoneRiskView from '../pages/admin/ZoneRiskView';

/**
 * Application Routes Configuration
 * Separates citizen and admin flows with distinct layouts
 * Includes authentication for both citizens and admins
 */
const routes = [
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: 'report',
        element: <ReportIssue />,
      },
      {
        path: 'track',
        element: <TrackIssue />,
      },
    ],
  },
  {
    path: '/login',
    element: <CitizenLogin />,
  },
  {
    path: '/admin/login',
    element: <Login />,
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      {
        index: true,
        element: <Dashboard />,
      },
      {
        path: 'issues',
        element: <Issues />,
      },
      {
        path: 'issues/:issueId',
        element: <IssueDetails />,
      },
      {
        path: 'create-admin',
        element: <CreateAdmin />,
      },
      {
        path: 'map',
        element: <MapView />,
      },
      {
        path: 'hotspots',
        element: <HotspotsHeatmap />,
      },
      {
        path: 'analytics',
        element: <Analytics />,
      },
      {
        path: 'clusters',
        element: <ClustersView />,
      },
      {
        path: 'zone-risk',
        element: <ZoneRiskView />,
      },
      {
        path: 'reports',
        element: <Reports />,
      },
    ],
  },
];

export default routes;
