import { useEffect, useMemo, useState } from 'react';
import MapComponent from '../../components/map/MapComponent';
import Select from '../../components/ui/Select';
import StatusBadge from '../../components/ui/StatusBadge';
import { getIssues } from '../../services/api';
import styles from './MapView.module.css';

const ISSUE_CATEGORY_OPTIONS = [
  { id: 'pothole', name: 'Pothole', icon: '🛣️' },
  { id: 'garbage-overflow', name: 'Garbage Overflow', icon: '🗑️' },
  { id: 'streetlight-failure', name: 'Streetlight Failure', icon: '💡' },
  { id: 'water-leakage', name: 'Water Leakage', icon: '💧' },
  { id: 'drainage-issue', name: 'Drainage Issue', icon: '🚿' },
  { id: 'road-damage', name: 'Road Damage', icon: '🚧' },
];

const ZONE_CENTERS = {
  'Zone A': [22.5658, 72.9285],
  'Zone B': [22.5714, 72.9152],
  'Zone C': [22.5579, 72.9441],
  'Zone D': [22.5786, 72.9349],
  'Zone E': [22.5508, 72.9076],
};

/**
 * Admin Map View Page (MODULE 6)
 * Interactive map showing all civic issues with filtering
 * Markers color-coded by category, clickable for details
 */
const MapView = () => {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedZone, setSelectedZone] = useState('');
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [issues, setIssues] = useState([]);

  useEffect(() => {
    const fetchMapIssues = async () => {
      try {
        const response = await getIssues();
        const issuesList = response.data || response.issues || [];
        setIssues(Array.isArray(issuesList) ? issuesList : []);
      } catch (error) {
        console.error('Failed to fetch map issues:', error);
        setIssues([]);
      }
    };

    fetchMapIssues();
  }, []);

  const normalizeStatus = (status = '') => {
    const value = String(status).toLowerCase().replace(/\s+/g, '_');
    if (value === 'in_progress' || value === 'inprogress') return 'inProgress';
    return value;
  };

  const parseCoordinate = (value) => {
    const parsed = parseFloat(value);
    return Number.isNaN(parsed) ? null : parsed;
  };

  const getJitter = (seed, direction = 1) => {
    const text = String(seed || '0');
    let hash = 0;
    for (let i = 0; i < text.length; i += 1) {
      hash = (hash * 31 + text.charCodeAt(i)) % 10000;
    }
    const normalized = (hash / 10000) * 0.01;
    return (normalized - 0.005) * direction;
  };

  const normalizeLatLng = (lat, lng) => {
    if (lat === null || lng === null) return null;

    // Handle swapped values if longitude was sent as latitude.
    if (Math.abs(lat) > 90 && Math.abs(lng) <= 90) {
      return { lat: lng, lng: lat };
    }

    if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
    return { lat, lng };
  };

  const getIssueLatLng = (issue) => {
    const directLat = parseCoordinate(issue.latitude ?? issue.lat ?? issue.location?.lat ?? issue.coordinates?.lat);
    const directLng = parseCoordinate(issue.longitude ?? issue.lng ?? issue.location?.lng ?? issue.coordinates?.lng);
    const directCoords = normalizeLatLng(directLat, directLng);
    if (directCoords) return directCoords;

    // GeoJSON-style arrays commonly store [lng, lat].
    const geoArray = issue.location?.coordinates || issue.coordinates;
    if (Array.isArray(geoArray) && geoArray.length >= 2) {
      const lng = parseCoordinate(geoArray[0]);
      const lat = parseCoordinate(geoArray[1]);
      const geoCoords = normalizeLatLng(lat, lng);
      if (geoCoords) return geoCoords;
    }

    // Fallback for records without stored coordinates: place by zone center.
    const zoneCenter = ZONE_CENTERS[issue.zone];
    if (zoneCenter) {
      const seed = issue.issue_id || issue._id;
      return {
        lat: zoneCenter[0] + getJitter(seed, 1),
        lng: zoneCenter[1] + getJitter(seed, -1),
      };
    }

    return null;
  };

  const zoneOptions = useMemo(() => {
    const uniqueZones = Array.from(new Set(issues.map(issue => issue.zone).filter(Boolean)));
    return uniqueZones.map(zone => ({ id: zone, name: zone }));
  }, [issues]);

  const filteredIssues = useMemo(() => {
    return issues.filter(issue => {
      if (selectedCategory && issue.category !== selectedCategory) return false;
      if (selectedZone && issue.zone !== selectedZone) return false;
      return true;
    });
  }, [issues, selectedCategory, selectedZone]);

  const mapReadyIssues = useMemo(() => {
    return filteredIssues
      .map((issue) => {
        const coords = getIssueLatLng(issue);
        if (!coords) return null;
        return { ...issue, _mapLat: coords.lat, _mapLng: coords.lng };
      })
      .filter(Boolean);
  }, [filteredIssues]);

  // Prepare markers for map
  const markers = mapReadyIssues.map(issue => {
    const category = ISSUE_CATEGORY_OPTIONS.find(cat => cat.id === issue.category);
    return {
      id: issue._id || issue.issue_id,
      lat: issue._mapLat,
      lng: issue._mapLng,
      title: issue.title || issue.issue_id,
      description: issue.description,
      category: category?.name,
      status: normalizeStatus(issue.status),
      severity: issue.severity,
      popup: true,
    };
  });

  // Get center from selected zone or default
  const getMapCenter = () => {
    const source = selectedZone
      ? mapReadyIssues.filter(issue => issue.zone === selectedZone)
      : mapReadyIssues;

    if (source.length > 0) {
      const total = source.reduce(
        (acc, issue) => ({ lat: acc.lat + issue._mapLat, lng: acc.lng + issue._mapLng }),
        { lat: 0, lng: 0 }
      );
      return [total.lat / source.length, total.lng / source.length];
    }

    if (mapReadyIssues.length > 0) {
      const total = mapReadyIssues.reduce(
        (acc, issue) => ({ lat: acc.lat + issue._mapLat, lng: acc.lng + issue._mapLng }),
        { lat: 0, lng: 0 }
      );
      return [total.lat / mapReadyIssues.length, total.lng / mapReadyIssues.length];
    }

    // Fallback kept in Anand city to match project's target dataset.
    return [22.5645, 72.9289];
  };

  const handleMarkerClick = (marker) => {
    const issue = filteredIssues.find(i => (i._id || i.issue_id) === marker.id);
    setSelectedIssue(issue);
  };

  return (
    <div className={styles.mapViewContainer}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>📍 Issue Map View</h1>
          <p className={styles.subtitle}>
            Geographic visualization of all reported civic issues
          </p>
        </div>
        <div className={styles.stats}>
          <div className={styles.statItem}>
            <span className={styles.statValue}>{filteredIssues.length}</span>
            <span className={styles.statLabel}>Issues Shown</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <Select
          label="Filter by Category"
          options={ISSUE_CATEGORY_OPTIONS}
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          placeholder="All Categories"
        />
        <Select
          label="Filter by Zone"
          options={zoneOptions}
          value={selectedZone}
          onChange={(e) => setSelectedZone(e.target.value)}
          placeholder="All Zones"
        />
        {(selectedCategory || selectedZone) && (
          <button 
            className={styles.clearButton}
            onClick={() => {
              setSelectedCategory('');
              setSelectedZone('');
            }}
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Map and Legend */}
      <div className={styles.content}>
        {/* Map */}
        <div className={styles.mapSection}>
          <MapComponent
            center={getMapCenter()}
            zoom={selectedZone ? 14 : 13}
            markers={markers}
            onMarkerClick={handleMarkerClick}
            height="600px"
          />
        </div>

        {/* Legend and Issue Details */}
        <div className={styles.sidebar}>
          {/* Legend */}
          <div className={styles.legend}>
            <h3 className={styles.legendTitle}>Category Legend</h3>
            <div className={styles.legendItems}>
              {ISSUE_CATEGORY_OPTIONS.map(category => {
                const count = filteredIssues.filter(i => i.category === category.id).length;
                return (
                  <div key={category.id} className={styles.legendItem}>
                    <span className={styles.legendIcon}>{category.icon}</span>
                    <span className={styles.legendName}>{category.name}</span>
                    <span className={styles.legendCount}>{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Issue Details */}
          {selectedIssue && (
            <div className={styles.issueDetails}>
              <div className={styles.issueHeader}>
                <h3>Issue Details</h3>
                <button 
                  className={styles.closeButton}
                  onClick={() => setSelectedIssue(null)}
                >
                  ✕
                </button>
              </div>
              <div className={styles.issueContent}>
                <h4 className={styles.issueTitle}>{selectedIssue.title}</h4>
                <p className={styles.issueId}>{selectedIssue.issue_id}</p>
                <StatusBadge status={normalizeStatus(selectedIssue.status)} size="small" />
                <p className={styles.issueDescription}>{selectedIssue.description}</p>
                <div className={styles.issueInfo}>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Location:</span>
                    <span>{selectedIssue.address || selectedIssue.location_name || selectedIssue.zone || 'Location unavailable'}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Severity:</span>
                    <span className={styles.severityBadge}>
                      {selectedIssue.severity}
                    </span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Reported:</span>
                    <span>{new Date(selectedIssue.createdAt || selectedIssue.reported_at || selectedIssue.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <a href={`/admin/issues/${selectedIssue._id || selectedIssue.issue_id}`} className={styles.viewDetailsLink}>
                  View Full Details →
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MapView;
