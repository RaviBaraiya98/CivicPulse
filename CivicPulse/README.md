# 🏛️ CivicPulse

**A Civic Participation & Issue Management Platform**

CivicPulse is a comprehensive frontend application designed to bridge the gap between citizens and municipal authorities. It enables citizens to report civic issues and allows government officials to track, manage, and analyze these reports through an intuitive admin dashboard.

---

## 🎯 Project Overview

### Core Purpose
CivicPulse serves two distinct user groups:

#### 👥 **Citizens**
- Report civic issues (roads, water, sanitation, etc.)
- Upload images and mark locations on a map
- Track issue status using unique Issue IDs
- No login required - simple and accessible

#### 🧑‍💼 **Municipal Officers (Admins)**
- Secure admin dashboard
- View and manage all reported issues
- Update issue statuses
- Analyze data through interactive maps, heatmaps, and charts
- Identify issue clusters and high-risk zones
- Make data-driven planning decisions

---

## ✨ Key Features

### Citizen-Facing Features
- **Issue Reporting**: Simple form with category selection, description, and image upload
- **Interactive Map**: Drag-and-drop marker to mark exact issue location
- **Issue Tracking**: Track issue status using unique Issue ID
- **No Authentication**: Frictionless experience for maximum participation

### Admin Features
- **Dashboard**: Overview with summary cards and key metrics
- **Issue Management**: Comprehensive table with filters, search, and pagination
- **Map View**: Geographic visualization of all issues with clustering
- **Hotspot Analysis**: Heatmap showing issue concentration across zones
- **Analytics Dashboard**: Charts for category distribution, trends, and insights
- **Cluster Detection**: Identify recurring problems in specific areas
- **Zone Risk Assessment**: Evaluate risk levels across different municipal zones

---

## 🛠️ Technology Stack

### Core Technologies
- **React 18** - UI library
- **React Router DOM 6** - Client-side routing
- **Vite** - Build tool and dev server

### Mapping & Visualization
- **Leaflet.js** - Interactive maps
- **React-Leaflet** - React wrapper for Leaflet
- **Chart.js** - Data visualization
- **React-Chartjs-2** - React wrapper for Chart.js

### Styling
- **CSS Modules** - Scoped component styling
- **Custom Design System** - Consistent colors, typography, spacing

---

## 📁 Project Structure

```
CivicPulse/
├── src/
│   ├── app/
│   │   ├── App.jsx                 # Main app component
│   │   └── routes.jsx              # Route configuration
│   │
│   ├── layouts/
│   │   ├── MainLayout.jsx          # Citizen-facing layout
│   │   └── AdminLayout.jsx         # Admin dashboard layout
│   │
│   ├── pages/
│   │   ├── Home.jsx                # Landing page
│   │   ├── ReportIssue.jsx         # Issue reporting form
│   │   ├── TrackIssue.jsx          # Issue tracking page
│   │   └── admin/
│   │       ├── Login.jsx           # Admin login (UI only)
│   │       ├── Dashboard.jsx       # Admin dashboard
│   │       ├── Issues.jsx          # Issues table
│   │       ├── IssueDetails.jsx    # Individual issue details
│   │       ├── MapView.jsx         # Geographic map view
│   │       ├── Hotspots.jsx        # Heatmap analysis
│   │       ├── Analytics.jsx       # Analytics dashboard
│   │       ├── Clusters.jsx        # Issue clustering
│   │       └── ZoneRisk.jsx        # Zone risk assessment
│   │
│   ├── components/
│   │   ├── header/                 # Header component
│   │   ├── footer/                 # Footer component
│   │   ├── ui/                     # Reusable UI components
│   │   │   ├── Button.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── Badge.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Select.jsx
│   │   │   ├── Textarea.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── map/                    # Map components
│   │   │   └── MapComponent.jsx
│   │   └── charts/                 # Chart components
│   │       ├── BarChart.jsx
│   │       ├── LineChart.jsx
│   │       └── DoughnutChart.jsx
│   │
│   ├── design/
│   │   ├── colors.js               # Color palette
│   │   ├── typography.js           # Typography system
│   │   ├── spacing.js              # Spacing scale
│   │   └── shadows.js              # Shadow definitions
│   │
│   ├── data/
│   │   └── mockData.js             # Mock data for development
│   │
│   └── styles/
│       └── global.css              # Global styles
│
├── public/                         # Static assets
├── index.html                      # HTML entry point
├── vite.config.js                  # Vite configuration
└── package.json                    # Dependencies and scripts
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v16 or higher)
- **npm** (v7 or higher)

### Installation

1. **Clone or navigate to the project directory**
   ```bash
   cd "c:\Users\Ravi\OneDrive\Documents\Sem 6\SGP\CivicPulse"
   ```

2. **Install dependencies** (Already done!)
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   - Navigate to: `http://localhost:5173`

### Build for Production
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

---

## 📱 Application Routes

### Citizen Routes
- `/` - Home page
- `/report` - Report a new issue
- `/track` - Track issue by ID

### Admin Routes
- `/admin/login` - Admin login (UI only, any credentials work)
- `/admin` - Dashboard
- `/admin/issues` - Issues table
- `/admin/issues/:id` - Issue details
- `/admin/map` - Map view
- `/admin/hotspots` - Hotspot analysis
- `/admin/analytics` - Analytics dashboard
- `/admin/clusters` - Issue clusters
- `/admin/zone-risk` - Zone risk assessment

---

## 🎨 Design System

### Color Palette
- **Primary**: Blue (#2196f3) - Trust and authority
- **Secondary**: Orange (#ff9800) - Action and attention
- **Status Colors**: 
  - Pending: Orange
  - In Progress: Blue
  - Resolved: Green
  - Rejected: Red
- **Severity Colors**:
  - Low: Green
  - Medium: Orange
  - High: Red
  - Critical: Dark Red

### Typography
- **Font Family**: System fonts for best performance
- **Scale**: 12px - 72px using rem units
- **Weights**: 300, 400, 500, 600, 700

### Spacing
- **Base Unit**: 4px
- **Scale**: 0 to 64 (0px to 256px)
- **Consistent**: All spacing uses the scale

---

## 💾 Mock Data Structure

The application uses comprehensive mock data located in `src/data/mockData.js`:

- **Issue Categories**: 8 categories (roads, water, sanitation, etc.)
- **Issue Statuses**: Pending, In Progress, Resolved, Rejected
- **Severity Levels**: Low, Medium, High, Critical
- **Zones**: 7 municipal zones with coordinates
- **Issues**: Sample issues with complete details
- **Analytics Data**: Charts, trends, hotspots, clusters

---

## 🔄 Development Approach

### Frontend-First Strategy
- ✅ Complete UI/UX implementation
- ✅ Mock data for all features
- ✅ Component-based architecture
- ✅ Reusable design system
- ⏳ Backend integration (future phase)

### Component Philosophy
- **Small and Focused**: Each component has a single responsibility
- **Reusable**: UI components work across the application
- **Composable**: Pages assemble components, not contain logic
- **Documented**: Clear comments explain intent

---

## 🎓 Project Readiness

This project is designed to be:

✅ **Interview Ready**: Clean code, clear structure, professional design
✅ **Viva Ready**: Well-documented, easy to explain and demonstrate
✅ **Scalable**: Architecture supports backend integration
✅ **Production Quality**: Not a college mini-project aesthetic

---

## 📊 Module Overview

### MODULE 0: Global Layout & Navigation
- Header with logo and navigation
- Footer with links and disclaimer
- Responsive design

### MODULE 1: Citizen Issue Reporting
- Category dropdown
- Description textarea
- Image upload with preview
- Interactive map for location selection
- Form validation

### MODULE 1.1: Track Issue
- Issue ID input
- Status display with timeline
- Error and empty states

### MODULE 2: Admin Auth & Layout
- Login page (UI only)
- Admin layout with sidebar
- Header with admin info

### MODULE 3: Admin Dashboard
- Summary cards (Total, Open, In Progress, Resolved)
- Quick metrics
- Recent issues preview

### MODULE 4: Admin Issues Table
- Paginated table
- Filters (category, zone, severity, status, date)
- Search functionality
- Status badges
- Action buttons

### MODULE 5: Issue Detail & Status Lifecycle
- Complete issue information
- Image preview
- Status update dropdown
- Comment textarea
- Status history timeline
- Mini map (read-only)

### MODULE 6: Interactive Map View
- Leaflet map integration
- Marker clustering
- Category-based colors
- Filter panel
- Legend
- Clickable markers with popups

### MODULE 7: Hotspot View
- Heatmap overlay
- Category/zone/time filters
- Heat intensity slider
- Legend and insights

### MODULE 8: Analytics Dashboard
- Summary metrics
- Issue trend line chart
- Category distribution bar chart
- Status breakdown doughnut chart
- Key insights panel

### MODULE 9: Clustering & Zone Risk
- **Clusters**: Detect issue patterns, cluster cards with details
- **Zone Risk**: Risk scoring for each zone, recommendations

### MODULE 10: Synthetic Dataset Generation
- **Pilot Geographic Scope**: Anand City, Gujarat, India
- **Dataset Size**: Configurable 1,000-10,000 realistic issues
- **Smart Distribution**: Category (25% potholes, 20% garbage, etc.)
- **Geographic Clustering**: 30% hotspot clustering for heatmap demos
- **Timestamp Logic**: 40% last 7 days, 30% last 30 days, 30% historical
- **Status Progression**: Realistic open → inProgress → resolved → verified
- **Usage**: `node seedData.js --count=5000`
- **Purpose**: Enable hotspot detection, analytics, clustering at scale

---

## 🌱 Synthetic Data Generation

### Quick Start
```bash
# Navigate to backend folder
cd backend

# Generate 5,000 realistic issues (recommended)
node seedData.js --count=5000

# Clear database and regenerate
node seedData.js --count=5000 --reset

# Minimum dataset for quick demos
node seedData.js --count=1000
```

### What Gets Generated
- **1,000-10,000 Issues**: Configurable dataset size
- **Geographic Scope**: Anand City, Gujarat (5 zones: A-E)
- **Realistic Distribution**: 
  - Potholes (25%), Garbage (20%), Streetlight (15%)
  - Water Leakage (15%), Drainage (15%), Road Damage (10%)
- **Status Alignment**: Recent issues mostly open, older mostly resolved
- **Hotspot Clustering**: 30% intentionally clustered for heatmap
- **Full Status History**: Proper progression with timestamps

### Why Synthetic Data?
✅ Test analytics without real citizen data  
✅ Demonstrate hotspots and clustering at scale  
✅ Realistic demos for presentations and VIVA  
✅ Industry-standard practice for development  
✅ Privacy-compliant testing environment  

### Documentation
- [SYNTHETIC_DATA_GUIDE.md](./SYNTHETIC_DATA_GUIDE.md) - Complete guide
- [SYNTHETIC_DATA_QUICKREF.md](./SYNTHETIC_DATA_QUICKREF.md) - Quick reference

---

## 🔧 Customization

### Adding New Categories
Edit `src/data/mockData.js`:
```javascript
export const issueCategories = [
  { id: 'your-category', name: 'Category Name', icon: '🆕', color: '#color' },
  // ... existing categories
];
```

### Adding New Zones
```javascript
export const zones = [
  { id: 'ward8', name: 'Ward 8', center: [lat, lng] },
  // ... existing zones
];
```

### Styling Changes
- Colors: `src/design/colors.js`
- Typography: `src/design/typography.js`
- Spacing: `src/design/spacing.js`
- Component styles: `*.module.css` files

---

## 🚧 Future Enhancements (Backend Integration)

- User authentication (JWT)
- Real database (PostgreSQL/MongoDB)
- File storage for images
- Real-time notifications
- Email notifications
- Mobile app version
- Geolocation API integration
- Advanced analytics with real data

---

## 📝 Notes for Developers

### Frontend-Only Approach
- No API calls currently - all data is mock/static
- Login accepts any credentials
- Issue submissions are simulated
- Status updates are UI-only

### Preparing for Backend
- Components are structured for easy API integration
- Mock data structure matches expected API responses
- Form handlers ready for async operations
- Comments indicate backend integration points

---

## 🤝 Contributing

This is a student project for academic purposes. However, the code is structured to support:
- Backend API integration
- Additional features
- UI improvements
- Performance optimizations

---

## 📜 License

This project is created for educational purposes as part of a Semester 6 project.

---

## 👨‍💻 Author

**Ravi**
- Project: CivicPulse - Civic Participation Platform
- Semester: 6
- Category: SGP (Semester Group Project)

---

## 🙏 Acknowledgments

- React team for the excellent library
- Leaflet.js for mapping capabilities
- Chart.js for data visualization
- OpenStreetMap for map tiles

---

## 📞 Support

For questions or issues:
1. Check the code comments
2. Review the mock data structure
3. Examine component documentation
4. Test with the development server running

---

**Built with ❤️ for better civic engagement**

CivicPulse enables citizens to report civic issues and helps authorities resolve them efficiently.

## Features

### For Citizens
- Report civic issues (roads, water, sanitation, lighting, etc.)
- Upload images of issues
- Select location on map
- Track issue status using Issue ID
- No login required

### For Authorities
- View all reported issues
- Manage issue lifecycle and status
- Analyze patterns using maps and dashboards
- Identify high-risk areas
- Take action on issues

## Tech Stack

- React 18
- React Router 6
- Vite
- CSS Modules

## Getting Started

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

The app will open at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── app/              # App initialization and routing
├── layouts/          # Page layouts (Main, Admin)
├── pages/            # Page components
├── components/       # Reusable components
├── design/           # Design system (colors, typography, etc.)
├── data/             # Mock data
└── styles/           # Global styles
```

## Development Notes

This is a frontend-first implementation using mock data. Backend integration will be added in future phases.
