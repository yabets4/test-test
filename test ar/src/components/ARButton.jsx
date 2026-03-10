import React, { useRef, useState, useEffect } from 'react';

// ARButton component now accepts children and className for FAB styling
export default function ARButton({ glbSrc, usdzSrc, children, className }) {
  const [showAR, setShowAR] = useState(false);
  const [ModelViewer, setModelViewer] = useState(null);
  const viewerRef = useRef();
  // We'll keep the cameraOrbit state for the zoom control
  const [cameraOrbit, setCameraOrbit] = useState('0deg 75deg 2m'); 
  
  // Use a state to track the loading status of the model-viewer dependency
  const [loading, setLoading] = useState(false);

  // Dynamically import model-viewer only when AR is opened
  useEffect(() => {
    if (showAR && !ModelViewer && !loading) {
      setLoading(true);
      // Ensure the script is loaded/defined for the custom element to work
      import('@google/model-viewer')
        .then((module) => {
          setModelViewer(module);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [showAR, ModelViewer, loading]);

  // Apply camera orbit when the component is ready
  useEffect(() => {
    if (viewerRef.current) {
      viewerRef.current.cameraOrbit = cameraOrbit;
    }
  }, [cameraOrbit, ModelViewer]); // Rerun if ModelViewer is defined

  const handleZoomChange = (e) => {
    const z = parseFloat(e.target.value);
    setCameraOrbit(`0deg 75deg ${z}m`);
  };

  return (
    <>
      {/* 1. The main FAB button (Styled in Customizer.js via className) */}
      <button
        onClick={() => setShowAR(true)}
        className={className || "px-4 py-2 bg-indigo-600 text-white rounded shadow-lg"}
        disabled={loading}
      >
        {loading ? (
            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
        ) : (
            children || 'View in AR' // Display icon/text
        )}
      </button>

      {/* 2. Modal Overlay for the Model Viewer */}
      {showAR && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-70 flex items-center justify-center p-4">
          
          {/* Modal Content Card */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-4xl max-h-full overflow-hidden flex flex-col transition-all duration-300 transform scale-100">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">3D Viewer & AR Mode</h3>
              <button 
                onClick={() => setShowAR(false)}
                className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors"
                title="Close"
              >
                {/* Close (X) SVG icon */}
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Viewer and Controls Container */}
            <div className="p-4 flex-1 overflow-auto">
              {ModelViewer ? (
                <>
                  {/* Model Viewer Container */}
                  <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden" style={{ height: '60vh', minHeight: '300px' }}>
                    <model-viewer
                      ref={viewerRef}
                      src={glbSrc}
                      ios-src={usdzSrc}
                      alt="3D Model"
                      ar
                      ar-modes="webxr scene-viewer quick-look"
                      ar-placement="floor"
                      placement="floor"
                      ar-scale="fixed"
                      disable-tap
                      camera-controls
                      auto-rotate
                      rotation-per-second="10deg"
                      shadow-intensity="1"
                      exposure="1.2"
                      environment-image="neutral" // Use a neutral environment map
                      style={{ width: '100%', height: '100%', touchAction: 'none' }}
                    />
                  </div>

                  {/* Zoom Control */}
                  <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg flex items-center justify-between">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center w-full">
                      Zoom/Distance:
                      <input
                        type="range"
                        min={1.0}
                        max={5.0}
                        step={0.1}
                        value={parseFloat(cameraOrbit.split(' ')[2])}
                        onChange={handleZoomChange}
                        className="ml-3 flex-1 h-2 bg-indigo-200 rounded-lg appearance-none cursor-pointer range-lg dark:bg-gray-600"
                      />
                      <span className="ml-3 text-gray-900 dark:text-white font-mono">{parseFloat(cameraOrbit.split(' ')[2]).toFixed(1)}m</span>
                    </label>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center h-40 text-gray-500 dark:text-gray-400">
                  Loading 3D Viewer...
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}