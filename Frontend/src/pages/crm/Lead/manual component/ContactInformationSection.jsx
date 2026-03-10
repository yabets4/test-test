import { User, Phone, Mail, Building2, MapPin, Briefcase, Contact2, Navigation, Loader2, Globe } from "lucide-react";
import Input from "../../../../components/ui/input";
import { geocodeAddress } from "../../../../utils/geocoding";
import { useState, useEffect } from "react";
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

function LocationMarker({ position, setPosition, onLocationSelect }) {
    const map = useMapEvents({
        click(e) {
            setPosition(e.latlng);
            if (onLocationSelect) {
                onLocationSelect(e.latlng);
            }
            map.flyTo(e.latlng, map.getZoom());
        },
    });

    return position === null ? null : (
        <Marker position={position} />
    );
}

function MapController({ position }) {
    const map = useMapEvents({});
    useEffect(() => {
        if (position) {
            map.setView(position, map.getZoom());
        }
    }, [position, map]);
    return null;
}

export default function ContactInformationSection({ lead, handleChange, selectedLeadId }) {
    const leadTypeRaw = lead?.leadType?.toLowerCase() || "";
    const isExisting = leadTypeRaw === "existing";

    // determine effective type for rendering fields
    const effectiveType = isExisting ? lead?.backendLeadType || lead?.lead_type?.toLowerCase() : leadTypeRaw;
    const isIndividual = effectiveType === "individual";
    const isCompany = effectiveType === "company";

    // read-only if selecting an existing lead
    const isReadOnly = isExisting && selectedLeadId !== "";

    const [geocodingField, setGeocodingField] = useState(null); // 'billing' or 'shipping'

    const [position, setPosition] = useState(
        lead.latitude && lead.longitude ? { lat: Number(lead.latitude), lng: Number(lead.longitude) } : null
    );

    // Update position if lead coordinates change from parent (e.g. edit mode load)
    useEffect(() => {
        if (lead.latitude && lead.longitude) {
            const newPos = { lat: Number(lead.latitude), lng: Number(lead.longitude) };
            if (!position || position.lat !== newPos.lat || position.lng !== newPos.lng) {
                setPosition(newPos);
            }
        }
    }, [lead.latitude, lead.longitude]);

    const handleGeocode = async (field) => {
        const address = field === 'billing' ? lead.billing_address : lead.shipping_address;
        if (!address) return;

        setGeocodingField(field);
        try {
            const coords = await geocodeAddress(address);
            handleChange({ target: { name: 'latitude', value: coords.lat } });
            handleChange({ target: { name: 'longitude', value: coords.lng } });
            setPosition({ lat: coords.lat, lng: coords.lng });
        } catch (err) {
            console.error('Geocoding failed:', err);
            alert(err.message || 'Could not find coordinates for this address.');
        } finally {
            setGeocodingField(null);
        }
    };

    useEffect(() => {
        if (position) {
            handleChange({ target: { name: 'latitude', value: position.lat } });
            handleChange({ target: { name: 'longitude', value: position.lng } });
        }
    }, [position]);

    const handleMapClick = async (latlng) => {
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latlng.lat}&lon=${latlng.lng}`);
            const data = await response.json();
            if (data && data.display_name) {
                handleChange({ target: { name: 'shipping_address', value: data.display_name } });
            }
        } catch (error) {
            console.error("Reverse geocoding failed", error);
        }
    };

    const defaultCenter = [9.03, 38.74]; // Addis Ababa default

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl">
                    <Contact2 size={24} />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 italic">
                        Contact Information
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Essential communication details</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                {isIndividual && (
                    <Input
                        label="Full Name"
                        name="name"
                        value={lead.name || ""}
                        onChange={handleChange}
                        required
                        placeholder="e.g., John Doe"
                        icon={<User className="h-5 w-5 text-slate-400" />}
                        readOnly={isReadOnly}
                        className="md:col-span-2"
                    />
                )}

                {isCompany && (
                    <>
                        <Input
                            label="Company Name"
                            name="companyName"
                            value={lead.companyName || ""}
                            onChange={handleChange}
                            required
                            placeholder="e.g., ABC Interiors PLC"
                            icon={<Building2 className="h-5 w-5 text-slate-400" />}
                            readOnly={isReadOnly}
                        />
                        <Input
                            label="Company Contact Person Name"
                            name="companyContactName"
                            value={lead.companyContactName || ""}
                            onChange={handleChange}
                            required
                            placeholder="e.g., Jane Doe"
                            icon={<User className="h-5 w-5 text-slate-400" />}
                            readOnly={isReadOnly}
                        />

                        <div className="flex flex-col gap-1.5">
                            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">Company Contact Number</label>
                            <div className="group relative flex items-center transition-all">
                                <div className="absolute left-3 flex items-center gap-2 pointer-events-none z-10 border-r border-slate-200 dark:border-slate-700 pr-3">
                                    <Phone size={18} className="text-slate-400" />
                                    <span className="text-sm font-bold text-slate-500 dark:text-slate-400">+251</span>
                                </div>
                                <input
                                    name="companyContactNumber"
                                    inputMode="numeric"
                                    pattern="[0-9]*"
                                    maxLength={9}
                                    placeholder="900000000"
                                    className="w-full pl-24 pr-4 py-3 bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 dark:focus:border-blue-500 transition-all outline-none text-slate-700 dark:text-slate-100 placeholder:text-slate-400/60 font-medium"
                                    value={(function () {
                                        const val = lead?.companyContactNumber || "";
                                        if (!val) return "";
                                        const digits = val.replace(/\D/g, "");
                                        if (digits.startsWith("251")) return digits.slice(3);
                                        return digits;
                                    })()}
                                    readOnly={isReadOnly}
                                    onChange={(e) => {
                                        if (isReadOnly) return;
                                        const onlyDigits = e.target.value.replace(/\D/g, "").slice(0, 9);
                                        handleChange({ target: { name: "companyContactNumber", value: onlyDigits ? `+251${onlyDigits}` : "" } });
                                    }}
                                />
                            </div>
                        </div>

                        <Input
                            label="Company Contact Person Job Title"
                            name="companyContactJobTitle"
                            value={lead.companyContactJobTitle || ""}
                            onChange={handleChange}
                            placeholder="e.g., CEO or Head of Procurement"
                            icon={<Briefcase className="h-5 w-5 text-slate-400" />}
                            readOnly={isReadOnly}
                        />
                    </>
                )}

                {/* Primary Phone Input */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">
                        Primary Phone <span className="text-red-500">*</span>
                    </label>
                    <div className="group relative flex items-center transition-all">
                        <div className="absolute left-3 flex items-center gap-2 pointer-events-none z-10 border-r border-slate-200 dark:border-slate-700 pr-3">
                            <Phone size={18} className="text-slate-400" />
                            <span className="text-sm font-bold text-slate-500 dark:text-slate-400">+251</span>
                        </div>
                        <input
                            name="phonePrimary"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            maxLength={9}
                            required
                            placeholder="912345678"
                            className="w-full pl-24 pr-4 py-3 bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 dark:focus:border-blue-500 transition-all outline-none text-slate-700 dark:text-slate-100 placeholder:text-slate-400/60 font-medium"
                            value={(function () {
                                const val = lead?.phonePrimary || "";
                                if (!val) return "";
                                const digits = val.replace(/\D/g, "");
                                if (digits.startsWith("251")) return digits.slice(3);
                                return digits;
                            })()}
                            readOnly={isReadOnly}
                            onChange={(e) => {
                                if (isReadOnly) return;
                                const onlyDigits = e.target.value.replace(/\D/g, "").slice(0, 9);
                                handleChange({ target: { name: "phonePrimary", value: onlyDigits ? `+251${onlyDigits}` : "" } });
                            }}
                        />
                    </div>
                </div>

                <Input
                    label="Email Address"
                    name="email"
                    value={lead.email || ""}
                    onChange={handleChange}
                    placeholder="e.g., john.doe@example.com"
                    icon={<Mail className="h-5 w-5 text-slate-400" />}
                    type="email"
                    readOnly={isReadOnly}
                />

                <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="relative group">
                        <Input
                            label="Billing Address"
                            name="billing_address"
                            value={lead.billing_address || ""}
                            onChange={handleChange}
                            placeholder="Corporate Registry Address..."
                            icon={<MapPin size={18} className="text-slate-400" />}
                            readOnly={isReadOnly}
                            type="textarea"
                            rows={2}
                        />
                        {!isReadOnly && lead.billing_address && (
                            <button
                                type="button"
                                onClick={() => handleGeocode('billing')}
                                disabled={geocodingField === 'billing'}
                                className="absolute top-8 right-2 p-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl transition-all shadow-sm border border-blue-100 z-10"
                                title="Locate on Map"
                            >
                                {geocodingField === 'billing' ? <Loader2 size={16} className="animate-spin" /> : <Navigation size={16} />}
                            </button>
                        )}
                    </div>
                    <div className="relative group">
                        <Input
                            label="Shipping Address"
                            name="shipping_address"
                            value={lead.shipping_address || ""}
                            onChange={handleChange}
                            placeholder="Fulfillment Destination..."
                            icon={<MapPin size={18} className="text-slate-400" />}
                            readOnly={isReadOnly}
                            type="textarea"
                            rows={2}
                        />
                        {!isReadOnly && lead.shipping_address && (
                            <button
                                type="button"
                                onClick={() => handleGeocode('shipping')}
                                disabled={geocodingField === 'shipping'}
                                className="absolute top-8 right-2 p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl transition-all shadow-sm border border-indigo-100 z-10"
                                title="Locate on Map"
                            >
                                {geocodingField === 'shipping' ? <Loader2 size={16} className="animate-spin" /> : <Navigation size={16} />}
                            </button>
                        )}
                    </div>
                </div>

                <div className="md:col-span-2 space-y-4">
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1 flex items-center gap-2">
                            <Globe size={16} className="text-blue-500" />
                            Precise Location Selection
                        </label>
                        {position && (
                            <span className="text-[10px] bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 px-2 py-1 rounded-md font-mono border border-blue-100 dark:border-blue-800">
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
                            <LocationMarker position={position} setPosition={setPosition} onLocationSelect={handleMapClick} />
                            <MapController position={position} />
                        </MapContainer>
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 ml-1 font-medium italic">
                        <Navigation className="w-3 h-3" />
                        Enter an address and click 'Locate' or manually pin the exact destination.
                    </p>
                </div>

                {/* Latitude/Longitude inputs removed per requirement. They are Still captured via map/geocoding state. */}
            </div>
        </div>
    );
}