import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import {Textarea} from '../../../components/ui/Textarea';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { Save, X, ArrowLeft, UserPlus, Edit3, Building2 } from 'lucide-react';
import useSuppliers from '../hooks/useSuppliers';
import SupplierMap from '../../../components/SupplierMap';

// This page uses the `useSuppliers` hook to load/create/update suppliers.

const paymentTermsOptions = [
  { value: '', label: 'Select Payment Terms' },
  { value: 'Net 7', label: 'Net 7' },
  { value: 'Net 15', label: 'Net 15' },
  { value: 'Net 30', label: 'Net 30' },
  { value: 'Net 45', label: 'Net 45' },
  { value: 'Net 60', label: 'Net 60' },
  { value: 'Due on Receipt', label: 'Due on Receipt' },
];

const vendorStatusOptions = [
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
  { value: 'On Hold', label: 'On Hold' },
];

const VendorFormPage = () => {
  const { id } = useParams(); // Get vendor ID from URL (if editing)
  const navigate = useNavigate();

  const isEditing = !!id; // True if 'id' exists in URL, false otherwise

  const [formData, setFormData] = useState({
    id: '',
    name: '',
    contactPerson: '',
    email: '',
    phone: '',
    address: '',
    latitude: '',
    longitude: '',
    paymentTerms: '',
    status: 'Active', // Default status for new vendors
    notes: '',
    createdAt: '', // Will be set automatically for new vendors
  });
  const [loading, setLoading] = useState(isEditing); // Loading state for fetching vendor data
  const [submitting, setSubmitting] = useState(false); // Submitting state for form submission
  const [errors, setErrors] = useState({}); // Validation errors
  const [formError, setFormError] = useState(null); // Non-blocking form-level error
  const { createMutation, updateMutation, fetchSupplierById, suppliers, listQuery } = useSuppliers();

  // Effect to load vendor data if in editing mode
  useEffect(() => {
    let mounted = true;
    if (isEditing) {
      setLoading(true);
      (async () => {
        try {
            const res = await fetchSupplierById(id);
            // fetchSupplierById now returns the normalized supplier object or null on error
            let raw = res || null;

            // Fallback: try to find the supplier in the suppliers list if single fetch failed
            if (!raw && Array.isArray(suppliers) && suppliers.length > 0) {
              raw = suppliers.find(s => (s.supplier_id || s.id) === id || s.supplierId === id) || null;
            }

            if (!raw) {
              // Show non-blocking error then navigate back
              setFormError('Supplier not found');
              navigate('/finance/vendors', { replace: true });
              return;
            }

            if (!mounted) return;
            setFormData({
              id: raw.supplier_id || raw.supplierId || id,
              name: raw.name || '',
              contactPerson: raw.contact_person || raw.contactPerson || '',
              email: raw.email || '',
              phone: raw.phone || '',
              address: raw.address || '',
              latitude: raw.latitude || raw.lat || (raw.location && raw.location.lat) || '',
              longitude: raw.longitude || raw.lng || raw.lon || (raw.location && raw.location.lng) || '',
              paymentTerms: raw.payment_terms || raw.paymentTerms || '',
              status: raw.status || 'Active',
              notes: raw.notes || '',
              createdAt: raw.created_at || raw.createdAt || null,
            });
          } catch (err) {
            console.log(err);
            setFormError('Failed to load supplier');
            navigate('/finance/vendors', { replace: true });
          } finally {
            if (mounted) setLoading(false);
          }
      })();
    }

    return () => { mounted = false; };
  }, [id, isEditing, navigate, suppliers]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for the field being changed
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  }, [errors]);

  const validateForm = useCallback(() => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Vendor Name is required.';
    }
    if (!formData.contactPerson.trim()) {
      newErrors.contactPerson = 'Contact Person is required.';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required.';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid.';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone Number is required.';
    }
    if (!formData.address.trim()) {
      newErrors.address = 'Address is required.';
    }
    if (!formData.paymentTerms) {
      newErrors.paymentTerms = 'Payment Terms are required.';
    }
    if (!formData.status) {
      newErrors.status = 'Status is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const handleLocationSelect = useCallback((latlng) => {
    // latlng is an object from Leaflet: { lat, lng }
    setFormData(prev => ({ ...prev, latitude: latlng.lat, longitude: latlng.lng }));
    // Clear any coordinate-related errors if present
    if (errors.latitude || errors.longitude) {
      setErrors(prev => ({ ...prev, latitude: undefined, longitude: undefined }));
    }
  }, [errors]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const isValid = validateForm();
    if (!isValid) {
      setSubmitting(false);
      return;
    }

    // Simulate API call delay
    try {
      const payload = {
        name: formData.name,
        contact_person: formData.contactPerson,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
          payment_terms: formData.paymentTerms,
        status: formData.status,
        notes: formData.notes,
          latitude: formData.latitude || null,
          longitude: formData.longitude || null,
      };

      if (isEditing) {
        await updateMutation.mutateAsync({ id, data: payload });
        // success - navigate back
      } else {
        await createMutation.mutateAsync(payload);
        // success - navigate back
      }

      navigate('/finance/vendors');
    } catch (err) {
      console.error('Vendor save error:', err);
      // Set non-blocking form error for display
      const details = err?.body ? JSON.stringify(err.body) : err?.message || 'Failed to save vendor';
      setFormError(details);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = useCallback(() => {
    navigate('/finance/vendors');
  }, [navigate]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          {isEditing ? (
            <>
              <Edit3 className="w-8 h-8 mr-2 text-yellow-600" /> Edit Vendor: {formData.name}
            </>
          ) : (
            <>
              <UserPlus className="w-8 h-8 mr-2 text-green-600" /> Add New Vendor
            </>
          )}
        </h1>
        <Button onClick={handleCancel} variant="secondary">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Vendors
        </Button>
      </div>

      <Card className="p-6">
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
            <Building2 className="w-5 h-5 mr-2" /> Vendor Details
        </h2>
        {formError && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-800 text-red-800 dark:text-red-100 rounded">
            <strong className="block font-semibold">Error</strong>
            <div className="text-sm">{formError}</div>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Input
              label="Vendor Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              error={errors.name}
              required
            />
            <Input
              label="Contact Person"
              name="contactPerson"
              value={formData.contactPerson}
              onChange={handleChange}
              error={errors.contactPerson}
              required
            />
            <Input
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              required
            />
            <Input
              label="Phone Number"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              error={errors.phone}
              required
            />
            <Input
              label="Address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              error={errors.address}
              required
            />
            <Select
              label="Payment Terms"
              name="paymentTerms"
              value={formData.paymentTerms}
              onChange={handleChange}
              options={paymentTermsOptions}
              error={errors.paymentTerms}
              required
            />
            <Select
              label="Status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              options={vendorStatusOptions}
              error={errors.status}
              required
            />
            <Input
              label="Latitude"
              name="latitude"
              value={formData.latitude || ''}
              readOnly
            />
            <Input
              label="Longitude"
              name="longitude"
              value={formData.longitude || ''}
              readOnly
            />
            {isEditing && formData.createdAt && (
                <Input
                    label="Created At"
                    name="createdAt"
                    value={new Date(formData.createdAt).toLocaleString()}
                    readOnly
                    className="bg-gray-100 dark:bg-gray-700 cursor-not-allowed"
                />
            )}
          </div>
          <Textarea
            label="Notes (Optional)"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Add any internal notes about this vendor..."
            rows="3"
            className="col-span-full"
          />

          <div className="col-span-full mt-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">Vendor Location</label>
            <SupplierMap
              onLocationSelect={handleLocationSelect}
              initialPosition={formData.latitude && formData.longitude ? { lat: Number(formData.latitude), lng: Number(formData.longitude) } : undefined}
            />
            <div className="mt-2 text-sm text-gray-700 dark:text-gray-300">
              <span className="mr-4"><strong>Latitude:</strong> {formData.latitude ? String(formData.latitude) : '—'}</span>
              <span><strong>Longitude:</strong> {formData.longitude ? String(formData.longitude) : '—'}</span>
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <Button type="button" variant="secondary" onClick={handleCancel} disabled={submitting}>
              <X className="w-4 h-4 mr-2" /> Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <LoadingSpinner size="sm" className="mr-2" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {isEditing ? 'Save Changes' : 'Add Vendor'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default VendorFormPage;