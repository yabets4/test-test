import { useState, useEffect } from "react";
import FormTextarea from "./FormTextarea";
import { MapPin, BookUser, Navigation, Loader2 } from "lucide-react";
import Card, { CardContent } from "../../../../components/ui/Card";
import { geocodeAddress } from "../../../../utils/geocoding";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default marker icon in Leaflet + React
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

export default function SectionAddresses({
    addresses = { billing: "", shipping: "" },
    latitude,
    longitude,
    onChange = () => { },
    onLocationChange = () => { },
}) {
    const [position, setPosition] = useState(
        latitude && longitude ? { lat: Number(latitude), lng: Number(longitude) } : null
    );
    const [geocodingField, setGeocodingField] = useState(null);

    const handleGeocode = async (field) => {
        const address = addresses?.[field];
        if (!address) return;

        setGeocodingField(field);
        try {
            const coords = await geocodeAddress(address);
            setPosition({ lat: coords.lat, lng: coords.lng });
            // onLocationChange will be triggered by useEffect
        } catch (err) {
            console.error('Geocoding failed:', err);
            alert(err.message || 'Could not find coordinates for this address.');
        } finally {
            setGeocodingField(null);
        }
    };

    useEffect(() => {
        if (position) {
            onLocationChange(position.lat, position.lng);
        }
    }, [position]);

    const handleAddressChange = (field, value) => {
        onChange({
            ...(addresses || {}),
            [field]: value ?? "", // always a string
        });
    };

    const defaultCenter = [9.03, 38.74]; // Addis Ababa default

    return (
        <Card className="border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
            <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-6 flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-500/10">
                        <MapPin className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    Address & Location
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div className="relative group">
                        <FormTextarea
                            label="Billing Address"
                            name="billing"
                            value={addresses?.billing ?? ""}
                            onChange={(e) => handleAddressChange("billing", e.target.value)}
                            placeholder="Enter complete billing address"
                            icon={BookUser}
                        />
                        {addresses?.billing && (
                            <button
                                type="button"
                                onClick={() => handleGeocode('billing')}
                                disabled={geocodingField === 'billing'}
                                className="absolute top-8 right-2 p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-all shadow-sm border border-blue-100 z-10"
                                title="Locate on Map"
                            >
                                {geocodingField === 'billing' ? <Loader2 size={14} className="animate-spin" /> : <Navigation size={14} />}
                            </button>
                        )}
                    </div>

                    <div className="relative group">
                        <FormTextarea
                            label="Shipping Address"
                            name="shipping"
                            value={addresses?.shipping ?? ""}
                            placeholder="Enter complete shipping address"
                            onChange={(e) => handleAddressChange("shipping", e.target.value)}
                            icon={BookUser}
                        />
                        {addresses?.shipping && (
                            <button
                                type="button"
                                onClick={() => handleGeocode('shipping')}
                                disabled={geocodingField === 'shipping'}
                                className="absolute top-8 right-2 p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg transition-all shadow-sm border border-indigo-100 z-10"
                                title="Locate on Map"
                            >
                                {geocodingField === 'shipping' ? <Loader2 size={14} className="animate-spin" /> : <Navigation size={14} />}
                            </button>
                        )}
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <label className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                            Pin Location on Map
                        </label>
                        {position && (
                            <span className="text-[10px] bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 px-2 py-1 rounded-md font-mono">
                                {Number(position.lat).toFixed(6)}, {Number(position.lng).toFixed(6)}
                            </span>
                        )}
                    </div>
                    <div className="h-64 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 relative z-0">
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
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                        <Navigation className="w-3 h-3" />
                        Click on the map to pin the customer's exact location
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}