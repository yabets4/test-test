import React from 'react';
import Button from '../components/Button';
import { useNavigate } from 'react-router-dom';
import { Database, ShieldCheck, TrendingUp } from 'lucide-react';
import TextType from '../components/TextType';


function Home() {
  const navigate = useNavigate();

  const handleCtaClick = () => {
    // Navigate to a relevant page, e.g., the dashboard or a login page
    navigate('/login'); 
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-center p-8">
      {/* Hero Section */}
      <div className="max-w-4xl mx-auto">
        <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight mb-4">
          <TextType 
  text={["The All-in-One Platform", "for Scaling Your Business"]} 
  typingSpeed={75}
  pauseDuration={1500}
  showCursor={true}
  cursorCharacter="|"
  className='text-cyan-600'
  textColors={'#00ACC1'}
/>
        </h1>
        <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Manage tenants, monitor system health, and track key business metrics with a single, powerful solution.
          Designed for super admins who need complete control and visibility.
        </p>
        <Button onClick={()=> navigate('/login')} variant="primary">
          Explore the Dashboard
        </Button>
      </div>

      {/* Feature Highlights Section */}
      <div className="mt-16 w-full max-w-5xl">
        <h2 className="text-3xl font-bold text-gray-900 mb-8">Features That Matter</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          {/* Feature Card 1: Tenant Management */}
          <div className="bg-white rounded-xl shadow-lg p-6 flex flex-col items-start transition-transform transform hover:scale-105">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600 mb-4">
              <Database size={24} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Multi-Tenant Management</h3>
            <p className="text-gray-600">
              Onboard and manage multiple tenants effortlessly. Configure their settings, assign resources,
              and maintain full control over each instance.
            </p>
          </div>
          
          {/* Feature Card 2: Security & Configuration */}
          <div className="bg-white rounded-xl shadow-lg p-6 flex flex-col items-start transition-transform transform hover:scale-105">
            <div className="p-3 rounded-full bg-teal-100 text-teal-600 mb-4">
              <ShieldCheck size={24} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Robust Security & Policy Control</h3>
            <p className="text-gray-600">
              Enforce global security policies, manage user roles, and define authentication rules
              to ensure a secure and compliant platform for all users.
            </p>
          </div>
          
          {/* Feature Card 3: Advanced Analytics */}
          <div className="bg-white rounded-xl shadow-lg p-6 flex flex-col items-start transition-transform transform hover:scale-105">
            <div className="p-3 rounded-full bg-purple-100 text-purple-600 mb-4">
              <TrendingUp size={24} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Actionable Insights & Reporting</h3>
            <p className="text-gray-600">
              Track key performance indicators, monitor system health, and gain deep insights into
              tenant usage and billing to make data-driven decisions.
            </p>
          </div>
        </div>
      </div>
      
      {/* Final Call-to-Action Section */}
      <div className="mt-16 bg-blue-600 text-white rounded-xl shadow-xl p-10 max-w-4xl mx-auto w-full">
        <h3 className="text-3xl font-bold mb-4">Ready to take control?</h3>
        <p className="text-lg mb-6">
          Streamline your operations and provide a seamless experience for your tenants.
          Join a platform built for growth.
        </p>
        <Button onClick={()=> navigate('/register')} variant="secondary">
          Get Started Now
        </Button>
      </div>
    </div>
  );
}

export default Home;
