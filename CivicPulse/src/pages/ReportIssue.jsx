import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import { reportIssue } from '../services/api';
import styles from './ReportIssue.module.css';

// Fix Leaflet default marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

/**
 * CITIZEN ISSUE REPORTING MODULE
 * 
 * PURPOSE: Primary data ingestion layer for civic issue management system
 * 
 * KEY FEATURES:
 * - Category-based issue classification
 * - Auto location detection with manual adjustment
 * - Rule-based zone assignment
 * - Image upload with preview
 * - Unique Issue ID generation
 * - Structured data for analytics
 * 
 * DESIGN PHILOSOPHY: Minimal, accessible, mobile-friendly
 */

// Predefined issue categories
const ISSUE_CATEGORIES = [
  { id: 'pothole', name: 'Pothole', icon: '🕳️' },
  { id: 'garbage-overflow', name: 'Garbage Overflow', icon: '🗑️' },
  { id: 'streetlight-failure', name: 'Streetlight Failure', icon: '💡' },
  { id: 'water-leakage', name: 'Water Leakage', icon: '💧' },
  { id: 'drainage-issue', name: 'Drainage Issue', icon: '🚰' },
  { id: 'road-damage', name: 'Road Damage', icon: '🛣️' },
];

// Zone boundaries (simplified lat/lng ranges)
const ZONE_BOUNDARIES = {
  'Zone A': { latMin: 23.00, latMax: 23.05, lngMin: 72.50, lngMax: 72.55 },
  'Zone B': { latMin: 23.05, latMax: 23.10, lngMin: 72.50, lngMax: 72.55 },
  'Zone C': { latMin: 23.00, latMax: 23.05, lngMin: 72.55, lngMax: 72.60 },
  'Zone D': { latMin: 23.05, latMax: 23.10, lngMin: 72.55, lngMax: 72.60 },
  'Zone E': { latMin: 23.10, latMax: 23.15, lngMin: 72.55, lngMax: 72.60 },
};

// Utility: Assign zone based on coordinates
const assignZone = (latitude, longitude) => {
  for (const [zone, bounds] of Object.entries(ZONE_BOUNDARIES)) {
    if (
      latitude >= bounds.latMin && latitude <= bounds.latMax &&
      longitude >= bounds.lngMin && longitude <= bounds.lngMax
    ) {
      return zone;
    }
  }
  return 'Zone A'; // Default fallback
};

// Utility: Generate unique Issue ID
const generateIssueId = () => {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(Math.random() * 99999).toString().padStart(5, '0');
  return `ISSUE-${year}-${randomNum}`;
};

// Draggable Marker Component
const DraggableMarker = ({ position, onPositionChange }) => {
  const markerRef = useRef(null);

  const eventHandlers = {
    dragend() {
      const marker = markerRef.current;
      if (marker != null) {
        const newPos = marker.getLatLng();
        onPositionChange(newPos.lat, newPos.lng);
      }
    },
  };

  return (
    <Marker
      draggable={true}
      eventHandlers={eventHandlers}
      position={position}
      ref={markerRef}
    />
  );
};

// Map Click Handler Component
const MapClickHandler = ({ onMapClick }) => {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

const ReportIssue = () => {
  const navigate = useNavigate();
  
  // Form state
  const [formData, setFormData] = useState({
    category: '',
    description: '',
    latitude: null,
    longitude: null,
    zone: '',
    image: null,
  });

  // UI state
  const [imagePreview, setImagePreview] = useState(null);
  const [locationStatus, setLocationStatus] = useState('detecting'); // detecting | success | manual | denied
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [generatedIssueId, setGeneratedIssueId] = useState('');
  const [errors, setErrors] = useState({});

  // Auto-detect location on component mount
  useEffect(() => {
    detectLocation();
  }, []);

  // Location detection using browser Geolocation API
  const detectLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('manual');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const zone = assignZone(latitude, longitude);
        
        setFormData(prev => ({
          ...prev,
          latitude,
          longitude,
          zone,
        }));
        setLocationStatus('success');
      },
      (error) => {
        console.error('Location detection failed:', error);
        setLocationStatus('manual');
        // Set default location (center of Zone A) if geolocation fails
        const defaultLat = 23.025;
        const defaultLng = 72.525;
        const zone = assignZone(defaultLat, defaultLng);
        setFormData(prev => ({
          ...prev,
          latitude: defaultLat,
          longitude: defaultLng,
          zone,
        }));
      }
    );
  };

  // Manual location adjustment
  const handleManualLocation = (lat, lng) => {
    const zone = assignZone(lat, lng);
    setFormData(prev => ({
      ...prev,
      latitude: lat,
      longitude: lng,
      zone,
    }));
  };

  // Form input handlers
  const handleCategorySelect = (categoryId) => {
    setFormData(prev => ({ ...prev, category: categoryId }));
    setErrors(prev => ({ ...prev, category: '' }));
  };

  const handleDescriptionChange = (e) => {
    const value = e.target.value;
    setFormData(prev => ({ ...prev, description: value }));
    
    // Real-time validation
    if (value.length > 0 && value.length < 10) {
      setErrors(prev => ({ ...prev, description: 'Minimum 10 characters required' }));
    } else if (value.length > 500) {
      setErrors(prev => ({ ...prev, description: 'Maximum 500 characters allowed' }));
    } else {
      setErrors(prev => ({ ...prev, description: '' }));
    }
  };

  // Image upload handler
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(file.type)) {
      setErrors(prev => ({ ...prev, image: 'Only JPG and PNG files are allowed' }));
      return;
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (file.size > maxSize) {
      setErrors(prev => ({ ...prev, image: 'Image size must be less than 5MB' }));
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
      setFormData(prev => ({ ...prev, image: file }));
      setErrors(prev => ({ ...prev, image: '' }));
    };
    reader.readAsDataURL(file);
  };

  // Remove uploaded image
  const removeImage = () => {
    setImagePreview(null);
    setFormData(prev => ({ ...prev, image: null }));
  };

  // Form validation
  const validateForm = () => {
    const newErrors = {};

    if (!formData.category) {
      newErrors.category = 'Please select an issue category';
    }

    if (!formData.description || formData.description.trim().length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
    }

    if (formData.description && formData.description.length > 500) {
      newErrors.description = 'Description cannot exceed 500 characters';
    }

    if (!formData.latitude || !formData.longitude) {
      newErrors.location = 'Location is required. Please enable location access or select manually.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare submission data
      const submissionData = {
        category: formData.category,
        description: formData.description.trim(),
        latitude: formData.latitude,
        longitude: formData.longitude,
        zone: formData.zone,
        reported_by: 'Anonymous', // Can be updated with user info if available
        contact: null // Can be updated with contact info
      };

      console.log('Submitting issue:', submissionData);
      console.log('Image file:', formData.image);

      // Call backend API
      const response = await reportIssue(submissionData, formData.image);

      console.log('API response:', response);

      if (response.success) {
        // Show success with issue ID from backend
        setGeneratedIssueId(response.data.issue_id);
        setSubmissionSuccess(true);
      } else {
        throw new Error(response.message || 'Failed to submit issue');
      }

    } catch (error) {
      console.error('Submission error:', error);
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      setErrors({ submit: error.message || 'Failed to submit issue. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Success screen
  if (submissionSuccess) {
    return (
      <div className={styles.successPage}>
        <div className={styles.successCard}>
          <div className={styles.successIcon}>✅</div>
          <h1 className={styles.successTitle}>Issue Reported Successfully!</h1>
          <p className={styles.successMessage}>
            Thank you for helping improve your community. Your report has been submitted to the municipal authorities.
          </p>
          
          <div className={styles.issueIdBox}>
            <span className={styles.issueIdLabel}>Your Issue ID</span>
            <div className={styles.issueIdValue}>{generatedIssueId}</div>
            <span className={styles.issueIdHint}>Save this ID to track your issue status</span>
          </div>

          <div className={styles.successActions}>
            <button 
              onClick={() => navigate('/track')} 
              className={styles.btnPrimary}
            >
              Track Issue Status
            </button>
            <button 
              onClick={() => window.location.reload()} 
              className={styles.btnSecondary}
            >
              Report Another Issue
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Main form
  return (
    <div className={styles.reportPage}>
      <div className={styles.container}>
        {/* Page Header */}
        <header className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Report a Civic Issue</h1>
          <p className={styles.pageSubtitle}>
            Help us improve your community. Report infrastructure issues accurately and track their resolution.
          </p>
        </header>

        <div className={styles.pageContent}>
          {/* Main Form */}
          <div className={styles.formSection}>
            <form onSubmit={handleSubmit} className={styles.form}>
              
              {/* Issue Category */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  Issue Category <span className={styles.required}>*</span>
                </label>
                <div className={styles.categoryGrid}>
                  {ISSUE_CATEGORIES.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => handleCategorySelect(category.id)}
                      className={`${styles.categoryCard} ${formData.category === category.id ? styles.active : ''}`}
                    >
                      <span className={styles.categoryIcon}>{category.icon}</span>
                      <span className={styles.categoryName}>{category.name}</span>
                    </button>
                  ))}
                </div>
                {errors.category && (
                  <p className={styles.errorText}>{errors.category}</p>
                )}
              </div>

              {/* Issue Description */}
              <div className={styles.formGroup}>
                <label htmlFor="description" className={styles.formLabel}>
                  Issue Description <span className={styles.required}>*</span>
                </label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={handleDescriptionChange}
                  className={styles.textarea}
                  placeholder="Describe the issue in detail (minimum 10 characters)..."
                  rows="5"
                />
                <div className={styles.charCount}>
                  {formData.description.length} / 500 characters
                </div>
                {errors.description && (
                  <p className={styles.errorText}>{errors.description}</p>
                )}
              </div>

              {/* Location Detection */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  Location <span className={styles.required}>*</span>
                </label>
                
                <div className={styles.locationCard}>
                  {locationStatus === 'detecting' && (
                    <div className={styles.locationDetecting}>
                      <span className={styles.spinner}>🔄</span>
                      <p>Detecting your location...</p>
                    </div>
                  )}

                  {locationStatus === 'success' && (
                    <div className={styles.locationSuccess}>
                      <span className={styles.locationIcon}>📍</span>
                      <div className={styles.locationInfo}>
                        <strong>Location Detected</strong>
                        <p>Lat: {formData.latitude?.toFixed(4)}, Lng: {formData.longitude?.toFixed(4)}</p>
                        <p className={styles.zoneText}>Zone: {formData.zone}</p>
                      </div>
                      <button
                        type="button"
                        onClick={detectLocation}
                        className={styles.btnRetry}
                      >
                        Refresh
                      </button>
                    </div>
                  )}

                  {locationStatus === 'manual' && (
                    <div className={styles.locationManual}>
                      <span className={styles.warningIcon}>⚠️</span>
                      <div>
                        <strong>Location Access Denied</strong>
                        <p>Please enable location permissions or select manually on map</p>
                        <button
                          type="button"
                          onClick={detectLocation}
                          className={styles.btnRetry}
                        >
                          Try Again
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Interactive Leaflet Map */}
                  {(locationStatus === 'success' || locationStatus === 'manual') && formData.latitude && formData.longitude && (
                    <div className={styles.mapContainer}>
                      <p className={styles.mapInstruction}>
                        📍 Drag the marker to adjust your location or click on the map
                      </p>
                      <MapContainer
                        center={[formData.latitude, formData.longitude]}
                        zoom={15}
                        style={{ height: '300px', width: '100%', borderRadius: '8px' }}
                      >
                        <TileLayer
                          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        <DraggableMarker
                          position={[formData.latitude, formData.longitude]}
                          onPositionChange={handleManualLocation}
                        />
                        <MapClickHandler onMapClick={handleManualLocation} />
                      </MapContainer>
                    </div>
                  )}
                </div>

                {errors.location && (
                  <p className={styles.errorText}>{errors.location}</p>
                )}
              </div>

              {/* Image Upload */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  Upload Image (Optional)
                </label>
                <p className={styles.fieldHint}>Supported formats: JPG, PNG (Max 5MB)</p>

                {!imagePreview ? (
                  <label htmlFor="imageUpload" className={styles.uploadArea}>
                    <input
                      type="file"
                      id="imageUpload"
                      accept="image/jpeg,image/jpg,image/png"
                      onChange={handleImageUpload}
                      className={styles.fileInput}
                    />
                    <span className={styles.uploadIcon}>📷</span>
                    <p className={styles.uploadText}>Click to upload image</p>
                    <p className={styles.uploadHint}>Photos help authorities understand the issue better</p>
                  </label>
                ) : (
                  <div className={styles.imagePreviewContainer}>
                    <img src={imagePreview} alt="Preview" className={styles.imagePreview} />
                    <button
                      type="button"
                      onClick={removeImage}
                      className={styles.removeImageBtn}
                    >
                      ✕ Remove Image
                    </button>
                  </div>
                )}

                {errors.image && (
                  <p className={styles.errorText}>{errors.image}</p>
                )}
              </div>

              {/* Submit Button */}
              <div className={styles.submitSection}>
                {errors.submit && (
                  <p className={styles.errorText}>{errors.submit}</p>
                )}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={styles.submitBtn}
                >
                  {isSubmitting ? (
                    <>
                      <span className={styles.spinner}>⏳</span>
                      Submitting...
                    </>
                  ) : (
                    'Submit Issue Report'
                  )}
                </button>
                <p className={styles.submitHint}>
                  You will receive a unique Issue ID to track your report
                </p>
              </div>
            </form>
          </div>

          {/* Sidebar Info */}
          <aside className={styles.sidebar}>
            <div className={styles.infoCard}>
              <h3 className={styles.infoTitle}>📝 Reporting Tips</h3>
              <ul className={styles.infoList}>
                <li>Select the correct category</li>
                <li>Provide detailed description</li>
                <li>Enable location for accuracy</li>
                <li>Upload clear photos</li>
                <li>Save your Issue ID</li>
              </ul>
            </div>

            <div className={styles.infoCard}>
              <h3 className={styles.infoTitle}>⏱️ What Happens Next</h3>
              <ol className={styles.stepsList}>
                <li>Issue ID generated</li>
                <li>Authority review</li>
                <li>Status updates</li>
                <li>Track progress</li>
              </ol>
            </div>

            <div className={styles.infoCard}>
              <h3 className={styles.infoTitle}>🔒 Privacy</h3>
              <p className={styles.infoText}>
                Your location data is used only for issue tracking. No personal information is required.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default ReportIssue;
