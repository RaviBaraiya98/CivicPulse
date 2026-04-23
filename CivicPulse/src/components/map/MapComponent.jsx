import 'leaflet/dist/leaflet.css';
import { useEffect } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import styles from './MapComponent.module.css';

// Fix for default marker icons in React-Leaflet
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

/**
 * Map Component using Leaflet
 * Reusable map component for displaying civic issues
 * Supports markers, popups, and custom interactions
 */

// Helper component to update map center
function ChangeView({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

const MapComponent = ({ 
  center = [40.7580, -73.9855], 
  zoom = 13,
  markers = [],
  onMarkerClick = () => {},
  height = '500px',
  draggable = false,
  onMapClick = () => {},
}) => {
  return (
    <div className={styles.mapWrapper} style={{ height }}>
      <MapContainer
        center={center}
        zoom={zoom}
        className={styles.map}
        scrollWheelZoom={true}
        onClick={onMapClick}
      >
        <ChangeView center={center} zoom={zoom} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {markers.map((marker, index) => (
          <Marker
            key={marker.id || index}
            position={[marker.lat, marker.lng]}
            eventHandlers={{
              click: () => onMarkerClick(marker),
            }}
          >
            {marker.popup && (
              <Popup>
                <div className={styles.popup}>
                  <h3>{marker.title}</h3>
                  {marker.description && <p>{marker.description}</p>}
                  {marker.category && <span className={styles.category}>{marker.category}</span>}
                </div>
              </Popup>
            )}
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapComponent;
