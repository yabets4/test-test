// SupplierMap.jsx
import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix default marker icon issue in React + Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function LocationMarker({ onLocationSelect, initialPosition }) {
  const map = useMap();
  const [position, setPosition] = useState(initialPosition || null);

  // Recenter and show marker when initialPosition changes (e.g., edit mode)
  React.useEffect(() => {
    if (initialPosition) {
      setPosition(initialPosition);
      try {
        // Zoom in tightly to show the exact place when coordinates are provided.
        // Use a sensible max zoom level for most tile providers.
        const MAX_ZOOM = 18;
        map.setView(initialPosition, MAX_ZOOM, { animate: true });
      } catch (err) {
        // ignore errors from map methods
      }
    }
  }, [initialPosition, map]);

  useMapEvents({
    click(e) {
      setPosition(e.latlng);
      onLocationSelect(e.latlng);
    },
  });

  return position === null ? null : <Marker position={position}></Marker>;
}

export default function SupplierMap({ onLocationSelect, initialPosition = { lat: 9.03, lng: 38.74 } }) {
  return (
    <MapContainer center={initialPosition} zoom={6} style={{ height: '400px', width: '100%' }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <LocationMarker onLocationSelect={onLocationSelect} initialPosition={initialPosition} />
    </MapContainer>
  );
}
