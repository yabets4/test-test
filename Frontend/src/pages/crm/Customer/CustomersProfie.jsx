import React, { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { UserCog, Edit, MapPin, Globe } from "lucide-react";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

import LoadingSpinner from "../../../components/ui/LoadingSpinner";
import Alert from "../../../components/ui/Alert";
import PageWrapper from "../../../components/ui/PageWrapper";
import Card, { CardContent } from "../../../components/ui/Card";
import { useCustomer } from "../hooks/useCustomers";

import CustomerProfile from "./CustomerProfile.jsx";
import CommunicationHistory from "../Communication/CommunicationHistory";
import SalesSummary from "./SalesSummary.jsx";
import SegmentationInsights from "./SegmentationInsights.jsx";

import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

let DefaultIcon = L.icon({
      iconUrl: icon,
      shadowUrl: iconShadow,
      iconSize: [25, 41],
      iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

export default function CustomersProfile() {
      const { id: customerId } = useParams();
      const navigate = useNavigate();
      const { data: response, isLoading, isError, error } = useCustomer(customerId);

      const raw = response?.data;

      // Normalize backend shape to what the UI expects
      const customer = useMemo(() => {
            if (!raw) return null;

            const metrics = raw.metrics || {};
            const totalOrders = metrics.total_orders ?? metrics.totalOrders ?? raw.total_orders ?? raw.totalOrders ?? 0;
            const totalRevenue = metrics.total_revenue ?? metrics.totalRevenue ?? raw.total_revenue ?? raw.totalRevenue ?? 0;
            const lastPayment = metrics.last_payment ?? metrics.lastPayment ?? raw.last_payment ?? raw.lastPayment ?? null;
            const overdueAmount = metrics.overdue_amount ?? metrics.overdueAmount ?? raw.overdue_amount ?? raw.overdueAmount ?? 0;

            return {
                  ...raw,
                  totalOrders,
                  totalRevenue,
                  lastPayment,
                  overdueAmount,
                  arAging: {
                        "31-60 days": overdueAmount,
                        "90+ days": 0,
                  },
                  photo_url: raw.photo_url || raw.photo || raw.image_url || raw.image || null,
                  billing_address: raw.billing_address || (raw.addresses && raw.addresses.billing) || "",
                  shipping_address: raw.shipping_address || (raw.addresses && raw.addresses.shipping) || "",
                  interactions: raw.interactions || [],
                  latitude: Number(raw.latitude) || null,
                  longitude: Number(raw.longitude) || null,
            };
      }, [raw]);

      if (isLoading) return (
            <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
                  <LoadingSpinner size="lg" />
            </div>
      );

      if (isError || !customer) {
            const msg = error?.message || "Customer not found.";
            return (
                  <PageWrapper>
                        <div className="p-8">
                              <Alert type="error" title="Error" message={msg} />
                        </div>
                  </PageWrapper>
            );
      }

      const defaultCenter = [9.03, 38.74];
      const hasLocation = customer.latitude && customer.longitude;

      return (
            <PageWrapper>
                  <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-8 px-4 sm:px-6 lg:px-8">
                        <div className="max-w-7xl mx-auto">
                              {/* Header Section */}
                              <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                          <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-500/10">
                                                <UserCog className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                                          </div>
                                          <div>
                                                <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 italic">
                                                      {customer.name}
                                                </h1>
                                                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                                                      Customer Profile & Strategic Insights
                                                </p>
                                          </div>
                                    </div>
                                    <button
                                          onClick={() => navigate(`/crm/customers/${customerId}`)}
                                          className="flex items-center gap-2 px-6 py-2.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 font-semibold rounded-xl shadow-sm transition-all focus:ring-2 focus:ring-offset-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
                                    >
                                          <Edit className="w-4 h-4" />
                                          Update Records
                                    </button>
                              </div>

                              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                                    {/* Left Column: Essential Info & Location (4 columns) */}
                                    <div className="lg:col-span-4 space-y-8">
                                          <Card className="border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
                                                <CustomerProfile customer={customer} />
                                          </Card>

                                          {/* Map Section */}
                                          <Card className="border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
                                                <CardContent className="p-0">
                                                      <div className="p-6 border-b border-zinc-100 dark:border-zinc-800">
                                                            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                                                                  <div className="p-2 rounded-lg bg-orange-50 dark:bg-orange-500/10">
                                                                        <MapPin className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                                                                  </div>
                                                                  Business Location
                                                            </h3>
                                                      </div>
                                                      <div className="h-72 relative z-0">
                                                            <MapContainer
                                                                  center={hasLocation ? [customer.latitude, customer.longitude] : defaultCenter}
                                                                  zoom={14}
                                                                  scrollWheelZoom={false}
                                                                  className="h-full w-full"
                                                            >
                                                                  <TileLayer
                                                                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                                                                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                                                  />
                                                                  {hasLocation && (
                                                                        <Marker position={[customer.latitude, customer.longitude]} />
                                                                  )}
                                                            </MapContainer>
                                                      </div>
                                                      <div className="p-4 bg-zinc-50 dark:bg-zinc-900/50 flex items-center justify-between text-[10px] text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-medium">
                                                            <span className="flex items-center gap-1">
                                                                  <Globe className="w-3 h-3" />
                                                                  {hasLocation ? "Pinned Location" : "Default View"}
                                                            </span>
                                                            {hasLocation && (
                                                                  <code>{customer.latitude.toFixed(4)}, {customer.longitude.toFixed(4)}</code>
                                                            )}
                                                      </div>
                                                </CardContent>
                                          </Card>
                                    </div>

                                    {/* Right Column: Performance & History (8 columns) */}
                                    <div className="lg:col-span-8 space-y-8">
                                          <div className="space-y-8">
                                                <SalesSummary customer={customer} />
                                                <CommunicationHistory entityType="Customer" entityId={customerId} />
                                                <SegmentationInsights customer={customer} />
                                          </div>
                                    </div>
                              </div>
                        </div>
                  </div>
            </PageWrapper>
      );
}
