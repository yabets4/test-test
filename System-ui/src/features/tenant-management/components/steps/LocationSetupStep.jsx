import React, { useState, useEffect } from 'react';
import Input from '../../../../components/Input';
import { Map as MapIcon, MapPin, User, Clock, MinusCircle, PlusCircle, Building2, Search, Loader2 } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet + Vite
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Helper to update map view
function ChangeView({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

// Click listener for the map
function MapEvents({ onClick }) {
  useMapEvents({
    click(e) {
      onClick(e.latlng.lat, e.latlng.lng);
    }
  });
  return null;
}

export default function LocationSetupStep({ formData, handleChange, numLocations, handleNumLocationsChange, handleLocationChange }) {
  const [openLocationIndex, setOpenLocationIndex] = useState(0);
  const [isVerifying, setIsVerifying] = useState(null);

  const toggleLocation = (index) => {
    setOpenLocationIndex(openLocationIndex === index ? null : index);
  };

  const fetchCoordinates = async (index) => {
    const address = formData.locations[index].address;
    if (!address) return;

    setIsVerifying(index);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`);
      const data = await response.json();
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        handleLocationChange(index, { target: { name: 'lat', value: lat } });
        handleLocationChange(index, { target: { name: 'lon', value: lon } });
      } else {
        alert('Could not find coordinates for this address.');
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      alert('Error fetching coordinates.');
    } finally {
      setIsVerifying(null);
    }
  };

  const handleMapClick = async (index, lat, lon) => {
    handleLocationChange(index, { target: { name: 'lat', value: lat } });
    handleLocationChange(index, { target: { name: 'lon', value: lon } });

    // Reverse geocode to get address
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
      const data = await response.json();
      if (data && data.display_name) {
        handleLocationChange(index, { target: { name: 'address', value: data.display_name } });
      }
    } catch (error) {
      console.error('Reverse geocoding error:', error);
    }
  };

  return (
    <div className="space-y-8 p-4 md:p-8 max-w-5xl mx-auto">
      <div className="flex items-center space-x-4">
        <div className="p-3 bg-indigo-100 text-indigo-600 rounded-2xl">
          <MapIcon size={32} />
        </div>
        <div>
          <h3 className="text-3xl font-black text-slate-900 tracking-tight">3. Location Setup</h3>
          <p className="text-slate-500 font-medium">Verify your business locations on the map or click to select.</p>
        </div>
      </div>

      <div className="space-y-6">
        <Input
          label="Total Number of Branches"
          id="numLocations"
          name="numLocations"
          type="number"
          value={numLocations}
          onChange={handleNumLocationsChange}
          placeholder="Number of branches"
          min="1"
          icon={<Building2 size={20} />}
          className="max-w-xs"
        />

        {formData.locations.map((location, index) => (
          <div key={index} className="glass-panel overflow-hidden transition-all duration-300">
            <div
              className={`flex items-center justify-between p-6 cursor-pointer transition-colors ${openLocationIndex === index ? 'bg-slate-50' : 'hover:bg-slate-50/50'}`}
              onClick={() => toggleLocation(index)}
            >
              <div className="flex items-center space-x-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${location.lat ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                  {index + 1}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-lg">{location.name || `Location ${index + 1}`}</h4>
                  {location.address && <p className="text-sm text-slate-500 line-clamp-1">{location.address}</p>}
                </div>
              </div>
              <div className="text-slate-400 group-hover:text-indigo-600 transition-colors">
                {openLocationIndex === index ? <MinusCircle size={22} /> : <PlusCircle size={22} />}
              </div>
            </div>

            {openLocationIndex === index && (
              <div className="p-6 border-t border-slate-100 bg-white space-y-6 animate-in fade-in slide-in-from-top-4 duration-300">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="space-y-5">
                    <Input label="Location Name" id={`locationName-${index}`} name="name" value={location.name} onChange={(e) => handleLocationChange(index, e)} placeholder="e.g., Main Workshop or Head Office" icon={<Building2 size={20} />} />

                    <div className="relative group">
                      <Input label="Address" id={`locationAddress-${index}`} name="address" value={location.address} onChange={(e) => handleLocationChange(index, e)} placeholder="Full address of this location" icon={<MapPin size={20} />} />
                      <button
                        type="button"
                        onClick={() => fetchCoordinates(index)}
                        disabled={isVerifying === index || !location.address}
                        className="absolute right-2 bottom-2 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-slate-300 shadow-lg shadow-indigo-200 transition-all flex items-center space-x-2 text-sm font-bold"
                      >
                        {isVerifying === index ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
                        <span>{location.lat ? 'Update' : 'Locate'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input label="Contact Person" id={`locationContact-${index}`} name="contact" value={location.contact} onChange={(e) => handleLocationChange(index, e)} placeholder="Contact person" icon={<User size={20} />} />
                      <Input label="Operational Hours" id={`operationalHours-${index}`} name="operational_hours" value={location.operational_hours} onChange={(e) => handleLocationChange(index, e)} placeholder="e.g., 9am-5pm" icon={<Clock size={20} />} />
                    </div>

                    {location.lat && (
                      <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 flex items-start space-x-3">
                        <div className="p-2 bg-emerald-100 text-emerald-600 rounded-xl">
                          <MapPin size={20} />
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest leading-none mb-1">Coordinates Verified</p>
                          <p className="text-sm font-bold text-slate-700 tabular-nums">{parseFloat(location.lat).toFixed(6)}, {parseFloat(location.lon).toFixed(6)}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="relative h-[400px] rounded-2xl overflow-hidden border border-slate-200 shadow-inner group cursor-crosshair">
                    <MapContainer
                      center={location.lat ? [location.lat, location.lon] : [9.03, 38.74]} // Default to Addis Ababa
                      zoom={location.lat ? 15 : 12}
                      style={{ height: '100%', width: '100%' }}
                      scrollWheelZoom={true}
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <MapEvents onClick={(lat, lon) => handleMapClick(index, lat, lon)} />
                      {location.lat && (
                        <>
                          <ChangeView center={[location.lat, location.lon]} zoom={15} />
                          <Marker position={[location.lat, location.lon]} />
                        </>
                      )}
                    </MapContainer>
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] bg-white/90 backdrop-blur px-4 py-2 rounded-full shadow-lg border border-slate-200">
                      <p className="text-[10px] font-bold text-slate-600 text-center">Click map to set location manually</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}