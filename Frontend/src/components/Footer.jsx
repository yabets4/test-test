import React from 'react';
import { Facebook, Twitter, Linkedin, Instagram, Bird } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-50 border-t border-slate-200 text-slate-500 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between">
        {/* Left side: Brand and Copyright */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Bird className="w-4 h-4 text-slate-400" />
            <span className="font-semibold">PycoFlow</span>
          </div>
          <p className="hidden sm:block">
            &copy; {currentYear} PycoFlow. All rights reserved.
          </p>
        </div>

        {/* Right side: Social Media Icons */}
        <div className="flex items-center space-x-4">
          <a href="#" className="hover:text-slate-900 transition-colors duration-200" aria-label="Facebook">
            <Facebook size={16} />
          </a>
          <a href="#" className="hover:text-slate-900 transition-colors duration-200" aria-label="Twitter">
            <Twitter size={16} />
          </a>
          <a href="#" className="hover:text-slate-900 transition-colors duration-200" aria-label="LinkedIn">
            <Linkedin size={16} />
          </a>
          <a href="#" className="hover:text-slate-900 transition-colors duration-200" aria-label="Instagram">
            <Instagram size={16} />
          </a>
        </div>
      </div>
      {/* Copyright for small screens */}
      <div className="sm:hidden text-center pb-2">
         <p>&copy; {currentYear} PycoFlow. All rights reserved.</p>
      </div>
    </footer>
  );
}
