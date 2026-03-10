import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useSuppliers from '../hooks/useSuppliers';
import {
  ArrowLeft,
  Edit,
  Building,
  Loader2,
  AlertTriangle,
  ClipboardList,
} from 'lucide-react';
import Button from '../../../components/ui/Button';
import SupplierMap from '../../../components/SupplierMap';

// --- Helper Components & Logic (Kept outside main component for cleanliness) ---

// Utility function to format keys (e.g., 'created_at' -> 'Created At')
const formatKey = (key) =>
  key
    .replace(/[_\-]/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());

// Utility function to render various data types
const renderValue = (val) => {
  if (val === null || val === undefined || val === '') return <span className="text-gray-400 dark:text-gray-500">—</span>;
  if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
    // Check for common date/time strings
    if (typeof val === 'string' && !isNaN(new Date(val).getTime()) && val.length > 10) {
      return new Date(val).toLocaleString();
    }
    return String(val);
  }
  // For arrays and objects, use a styled <pre> block
  try {
    return (
      <pre className="mt-1 p-2 bg-gray-100 dark:bg-gray-700 text-xs rounded-md overflow-auto">
        {JSON.stringify(val, null, 2)}
      </pre>
    );
  } catch (e) {
    return String(val);
  }
};

// --- Main Component ---

export default function VendorDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  // Assuming useSuppliers returns a function to fetch data
  const { fetchSupplierById } = useSuppliers({ enabled: true });

  const [supplier, setSupplier] = useState(null);
  // Set initial loading state based on 'id' existence
  const [loading, setLoading] = useState(Boolean(id)); 
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!id) {
        setSupplier(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        // Assuming fetchSupplierById handles the actual API call
        const data = await fetchSupplierById(id);
        if (!mounted) return;
        setSupplier(data);
      } catch (err) {
        if (!mounted) return;
        console.error('Failed to load supplier', err);
        setError(err?.message || 'Failed to load supplier');
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, [id, fetchSupplierById]);


  // --- Render States ---

  // Loading State
  if (loading)
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500 dark:text-indigo-400" />
        <p className="ml-3 text-lg font-medium text-gray-700 dark:text-gray-300">
          Loading vendor details...
        </p>
      </div>
    );

  // Error State
  if (error)
    return (
      <div className="p-6 md:p-12 bg-gray-50 dark:bg-gray-900 min-h-screen">
        <div className="max-w-4xl mx-auto bg-red-100 dark:bg-red-900/20 p-6 rounded-lg shadow border border-red-200 dark:border-red-800">
          <p className="text-xl font-semibold text-red-700 dark:text-red-400 flex items-center gap-3">
            <AlertTriangle className="w-6 h-6" />
            Error: {error}
          </p>
          <Button
            onClick={() => navigate(-1)}
            variant="link"
            size="md"
            className="mt-4"
          >
            Go Back
          </Button>
        </div>
      </div>
    );

  // Not Found State
  if (!supplier)
    return (
      <div className="p-6 md:p-12 bg-gray-50 dark:bg-gray-900 min-h-screen">
        <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg text-center">
          <p className="text-xl font-semibold text-gray-700 dark:text-gray-300">
            <ClipboardList className="inline w-6 h-6 mr-2 text-indigo-500" />
            No supplier found with ID: {id}.
          </p>
          <Button
            onClick={() => navigate(-1)}
            variant="primary"
            size="md"
            className="mt-4"
          >
            Return to Vendor List
          </Button>
        </div>
      </div>
    );

  // --- Data Processing for Display ---

  // Filter keys for display
  const excludeKeys = ['company_id', 'companyId', '__typename']; // Added __typename, common in GraphQL
  const keys = Object.keys(supplier).filter(
    (k) => typeof supplier[k] !== 'function' && !excludeKeys.includes(k)
  );

  const vendorName =
    supplier.name ||
    supplier.company_name ||
    supplier.supplier_name ||
    supplier.title ||
    `Supplier ${id}`;

  // --- Main Content ---
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl mx-auto">
        
        {/* Header and Actions */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-gray-200 dark:border-gray-800 mb-6 gap-4">
          <div className='flex items-center gap-3'>
            <Building className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100">
              Vendor Details
            </h1>
          </div>
          
          <div className="flex gap-3 w-full sm:w-auto">
            <Button
              onClick={() => navigate(-1)}
              icon={ArrowLeft}
              variant="outlined"
              size="md"
              className="w-full sm:w-auto"
            >
              Back
            </Button>

            <Button
              onClick={() => navigate(`/finance/vendors/${id}/edit`)}
              icon={Edit}
              variant="primary"
              size="md"
              className="w-full sm:w-auto"
            >
              Edit Vendor
            </Button>
          </div>
        </div>
        
        {/* Vendor Name / Title Card */}
        <div className="bg-white dark:bg-gray-800 shadow-xl rounded-xl p-6 mb-8 border border-gray-100 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
            {vendorName}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Supplier ID: <span className="font-mono">{id}</span>
          </p>
        </div>

        {/* Details Section (Description List) */}
        <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl overflow-hidden border border-gray-100 dark:border-gray-700">
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              General Information
            </h3>
            
            {/* Grid Layout for details. Responsive: 1 column on mobile, 2 columns on medium screens and up */}
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
              {keys.length === 0 && (
                <div className="md:col-span-2 text-gray-500 dark:text-gray-400 italic">
                  No detailed fields returned from the backend.
                </div>
              )}

              {keys.map((key) => {
                let value = supplier[key];
                
                // Special handling for nested 'company' object
                if (key === 'company' && value && typeof value === 'object') {
                  try {
                    const cloned = JSON.parse(JSON.stringify(value));
                    if (cloned && Object.prototype.hasOwnProperty.call(cloned, 'id')) delete cloned.id;
                    value = cloned;
                  } catch (e) {
                    // Ignore cloning errors and render raw value if issue occurs
                  }
                }

                return (
                  <div key={key} className="py-2">
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      {formatKey(key)}
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 dark:text-gray-200">
                      {renderValue(value)}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>

        {/* Location Map (if coordinates available) */}
        {(() => {
          const lat = supplier.latitude ?? supplier.lat ?? (supplier.location && supplier.location.lat);
          const lng = supplier.longitude ?? supplier.lng ?? (supplier.location && supplier.location.lng);
          if (lat === undefined || lat === null || lng === undefined || lng === null) {
            return (
              <div className="mt-6 bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">Location</h3>
                <div className="text-sm text-gray-500 dark:text-gray-400">No location available for this vendor.</div>
              </div>
            );
          }

          return (
            <div className="mt-6 bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Location</h3>
              <SupplierMap
                onLocationSelect={() => { /* read-only on details page */ }}
                initialPosition={{ lat: Number(lat), lng: Number(lng) }}
              />
              <div className="mt-3 text-sm text-gray-700 dark:text-gray-300">
                <span className="mr-4"><strong>Latitude:</strong> {String(lat)}</span>
                <span><strong>Longitude:</strong> {String(lng)}</span>
              </div>
            </div>
          );
        })()}

      </div>
    </div>
  );
}