import React, { useState } from 'react';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import { MapPin, Building, Truck, Globe, Navigation, Loader2 } from 'lucide-react';
import { geocodeAddress } from '../../../utils/geocoding';
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default marker icon
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

function LocationMarker({ position, setPosition }) {
  const map = useMapEvents({
    click(e) {
      setPosition(e.latlng);
      map.flyTo(e.latlng, map.getZoom());
    },
  });

  return position === null ? null : (
    <Marker position={position} />
  );
}

const LocationDeliverySection = ({
  formData,
  handleChange,
  handleSelectChange,
  productionLocations,
}) => {
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [position, setPosition] = useState(
    formData.siteLatitude && formData.siteLongitude ? { lat: Number(formData.siteLatitude), lng: Number(formData.siteLongitude) } : null
  );

  const handleGeocode = async () => {
    if (!formData.deliveryLocation) return;
    setIsGeocoding(true);
    try {
      const coords = await geocodeAddress(formData.siteAddress);
      handleChange({ target: { name: 'siteLatitude', value: coords.lat } });
      handleChange({ target: { name: 'siteLongitude', value: coords.lng } });
      setPosition({ lat: coords.lat, lng: coords.lng });
    } catch (err) {
      console.error('Geocoding failed:', err);
      alert(err.message || 'Could not find coordinates for this address.');
    } finally {
      setIsGeocoding(false);
    }
  };

  React.useEffect(() => {
    if (position) {
      handleChange({ target: { name: 'siteLatitude', value: position.lat } });
      handleChange({ target: { name: 'siteLongitude', value: position.lng } });
    }
  }, [position]);

  const defaultCenter = [9.03, 38.74];

  return (
    <div>
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3.5 bg-sky-50 dark:bg-sky-900/20 rounded-2xl text-sky-600 dark:text-sky-400 shadow-sm border border-sky-100/50 dark:border-sky-800/50">
          <MapPin size={24} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Logistics & Site</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Production hubs and final delivery destinations</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
        <Select
          label="Primary Production Facility"
          name="productionLocation"
          value={formData.productionLocation}
          onChange={(value) => handleSelectChange('productionLocation', value)}
          options={productionLocations}
          icon={<Building size={18} className="text-slate-400" />}
          placeholder="Choose factory or workshop"
        />
        <div className="relative group">
          <Input
            label="Final Delivery Endpoint"
            name="siteAddress"
            value={formData.siteAddress}
            onChange={handleChange}
            placeholder="Detailed shipping address"
            icon={<Truck size={18} className="text-slate-400" />}
          />
          {formData.siteAddress && (
            <button
              type="button"
              onClick={handleGeocode}
              disabled={isGeocoding}
              className="absolute top-8 right-2 p-2 bg-sky-50 hover:bg-sky-100 text-sky-600 rounded-xl transition-all shadow-sm border border-sky-100 z-10"
              title="Locate on Map"
            >
              {isGeocoding ? <Loader2 size={16} className="animate-spin" /> : <Navigation size={16} />}
            </button>
          )}
        </div>
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1 flex items-center gap-2">
              <Globe size={16} className="text-sky-500" />
              Delivery Location Map Pin
            </label>
            {position && (
              <span className="text-[10px] bg-sky-50 dark:bg-sky-900/40 text-sky-600 dark:text-sky-400 px-2 py-1 rounded-md font-mono border border-sky-100 dark:border-sky-800">
                {Number(position.lat).toFixed(6)}, {Number(position.lng).toFixed(6)}
              </span>
            )}
          </div>
          <div className="h-64 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 relative z-0">
            <MapContainer
              center={position || defaultCenter}
              zoom={13}
              scrollWheelZoom={false}
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <LocationMarker position={position} setPosition={setPosition} />
            </MapContainer>
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 ml-1 font-medium italic">
            <Navigation className="w-3 h-3" />
            Enter an address and click 'Locate' or manually pin the exact destination.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Latitude"
            name="siteLatitude"
            value={formData.siteLatitude}
            onChange={handleChange}
            placeholder="Lat"
            icon={<MapPin size={18} className="text-slate-400" />}
          />
          <Input
            label="Longitude"
            name="siteLongitude"
            value={formData.siteLongitude}
            onChange={handleChange}
            placeholder="Long"
            icon={<MapPin size={18} className="text-slate-400" />}
          />
        </div>
        <div className="md:col-span-2">
          <Input
            label="Associated Showroom or Project Site"
            name="linkedShowroomOrProjectSite"
            value={formData.linkedShowroomOrProjectSite}
            onChange={handleChange}
            placeholder="Internal reference for the showcase location"
            icon={<Globe size={18} className="text-slate-400" />}
            className="rounded-2xl"
          />
        </div>
      </div>
    </div>
  );
};

export default LocationDeliverySection;
