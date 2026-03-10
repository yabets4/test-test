import React, { useState } from 'react';
import Input from '../components/Input';
import Button from '../components/Button';
import {
  Building2,
  Mail,
  Phone,
  MapPin,
  DollarSign,
  User,
  FileText,
  Briefcase,
  Map,
  Clock,
  UserPlus,
  Lock,
  CreditCard,
  Upload
} from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    businessName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    industry: '',
    employees: '',
    annualRevenue: '',
    contactName: '',
    notes: '',
    password: '',
    confirmPassword: '',
    paymentMethod: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Form data submitted:', formData);
    // You would typically handle form submission here, e.g., send data to an API
  };

  return (
    <div className="min-h-screen w-full bg-gray-100 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl w-full bg-white rounded-xl shadow-lg p-6 sm:p-10">
        <div className="text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            Business Registration
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Please fill out the form to register your business.
          </p>
        </div>
        <form className="mt-8 space-y-8" onSubmit={handleSubmit}>
          {/* Business Information Section */}
          <div>
            <h3 className="text-xl font-bold text-gray-800 mb-4">Business Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Business Name"
                id="businessName"
                name="businessName"
                value={formData.businessName}
                onChange={handleChange}
                placeholder="Your business name"
                icon={<Building2 className="text-gray-400" size={20} />}
              />
              <Input
                label="Industry"
                id="industry"
                name="industry"
                value={formData.industry}
                onChange={handleChange}
                placeholder="e.g., Technology"
                icon={<Briefcase className="text-gray-400" size={20} />}
              />
              <Input
                label="Number of Employees"
                id="employees"
                name="employees"
                value={formData.employees}
                onChange={handleChange}
                placeholder="e.g., 50"
                type="number"
                icon={<UserPlus className="text-gray-400" size={20} />}
              />
              <Input
                label="Annual Revenue ($)"
                id="annualRevenue"
                name="annualRevenue"
                value={formData.annualRevenue}
                onChange={handleChange}
                placeholder="e.g., 500000"
                type="number"
                icon={<DollarSign className="text-gray-400" size={20} />}
              />
            </div>
          </div>

          {/* Contact Details Section */}
          <div>
            <h3 className="text-xl font-bold text-gray-800 mb-4">Contact Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Contact Name"
                id="contactName"
                name="contactName"
                value={formData.contactName}
                onChange={handleChange}
                placeholder="Contact person's name"
                icon={<User className="text-gray-400" size={20} />}
              />
              <Input
                label="Email Address"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                type="email"
                icon={<Mail className="text-gray-400" size={20} />}
              />
              <Input
                label="Phone Number"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="(555) 123-4567"
                type="tel"
                icon={<Phone className="text-gray-400" size={20} />}
              />
              <Input
                label="Address"
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="123 Main St"
                icon={<MapPin className="text-gray-400" size={20} />}
              />
              <Input
                label="City"
                id="city"
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="City"
                icon={<Map className="text-gray-400" size={20} />}
              />
              <Input
                label="State"
                id="state"
                name="state"
                value={formData.state}
                onChange={handleChange}
                placeholder="State"
                icon={<Map className="text-gray-400" size={20} />}
              />
              <Input
                label="Zip Code"
                id="zip"
                name="zip"
                value={formData.zip}
                onChange={handleChange}
                placeholder="Zip Code"
                icon={<MapPin className="text-gray-400" size={20} />}
              />
            </div>
          </div>
          
          {/* Account Details & Others Section */}
          <div>
            <h3 className="text-xl font-bold text-gray-800 mb-4">Account Details & Others</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter a secure password"
                type="password"
                icon={<Lock className="text-gray-400" size={20} />}
              />
              <Input
                label="Confirm Password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter your password"
                type="password"
                icon={<Lock className="text-gray-400" size={20} />}
              />
              <Input
                label="Payment Method"
                id="paymentMethod"
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleChange}
                placeholder="e.g., Credit Card"
                icon={<CreditCard className="text-gray-400" size={20} />}
              />
              <div className="flex items-center space-x-2">
                <Input
                  label="Upload Documents"
                  id="documents"
                  name="documents"
                  type="file"
                  icon={<Upload className="text-gray-400" size={20} />}
                />
              </div>
              <Input
                label="Notes"
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Any additional information"
                icon={<FileText className="text-gray-400" size={20} />}
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <Button type="submit" icon={<UserPlus className="text-white" size={20} />}>
              Register Business
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
