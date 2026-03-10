import React, { useState } from 'react';
import ProductSelector from '../components/ProductSelector.jsx';
import ColorNav from '../components/Sidebar';
import ThreeJSViewer from '../components/ThreeJSViewer';
import ARButton from '../components/ARButton';

const PRODUCTS = [
  { folder: 'chair', name: 'Modern Chair' },
  { folder: 'sofa', name: 'Cozy Sofa' }
];

export default function Customizer() {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [color, setColor] = useState('#4F46E5'); // Active selected color

  // Product Selection Screen
  if (!selectedProduct) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
        <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-2xl w-full max-w-lg transition-all duration-300">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6 text-center">
            Select a Product
          </h2>
          <ProductSelector products={PRODUCTS} onSelect={setSelectedProduct} />
        </div>
      </div>
    );
  }

  const glb_url = `/models/${selectedProduct.folder}/${selectedProduct.folder}.glb`;
  const usdz_url = `/models/${selectedProduct.folder}/${selectedProduct.folder}.usdz`;

  return (
    <div className="flex flex-col md:flex-row h-screen overflow-hidden bg-gray-100 dark:bg-gray-950">
      {/* 1. Sidebar for Controls (ColorNav) */}
      <div className="md:w-64 w-full flex-shrink-0 bg-white dark:bg-gray-800 shadow-xl md:shadow-none border-b md:border-r border-gray-200 dark:border-gray-700">
        <ColorNav onChangeColor={setColor} activeColor={color} /> 
        {/* Pass activeColor to ColorNav for state matching */}
      </div>

      {/* 2. Main Viewer & Header */}
      <div className="flex-1 relative flex flex-col min-h-0">
        
        {/* Header/Product Name - Modernized */}
        <header className="p-4 md:p-6 bg-white dark:bg-gray-800 shadow-md flex items-center justify-between z-20">
          <h1 className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white">
            <span className="text-indigo-600 dark:text-indigo-400">Customize:</span> {selectedProduct.name}
          </h1>
          
          {/* New: Back Button for enhanced UX */}
          <button
            onClick={() => setSelectedProduct(null)}
            className="flex items-center text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            {/* Simple Back Arrow SVG */}
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Change Product
          </button>
        </header>

        {/* 3. ThreeJS Viewer Area */}
        <div className="flex-1 min-h-0 relative bg-gray-200 dark:bg-gray-900">
          <ThreeJSViewer src={glb_url} color={color} />
        </div>
        
        {/* 4. AR Button - FAB style */}
        <div className="absolute bottom-36 right-6 z-30">
          <ARButton 
            glbSrc={glb_url} 
            usdzSrc={usdz_url} 
            color={color} 
            className="w-16 h-16 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center" 
          >
            {/* Using a simple SVG icon for AR/3D */}
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a10 10 0 0 1 10 10c0 5.5-4.5 10-10 10S2 17.5 2 12A10 10 0 0 1 12 2z"/>
              <path d="M15.5 14.5a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1 5 0z"/>
              <path d="M12 9v5"/>
            </svg>
            <span className="sr-only">View in AR</span>
          </ARButton>
        </div>
      </div>
    </div>
  );
}