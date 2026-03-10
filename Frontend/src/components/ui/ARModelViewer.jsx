import React, { useRef, useState, useEffect } from 'react';
import '@google/model-viewer';

export default function ARModelViewer({
  src = '/models/sample.glb',
  iosSrc = '/models/sample.usdz', // Note: The model-viewer in your example uses a hardcoded /models/spaceship.usdz
  alt = '3D model',
  className = '', // Add className prop for external styling
}) {
  const viewerRef = useRef();
  // cameraOrbit format: "theta phi radius" where radius is in meters
  const [cameraOrbit, setCameraOrbit] = useState('0deg 75deg 2m');
  // Extract just the radius for the zoom input
  const [zoomRadius, setZoomRadius] = useState(2);

  useEffect(() => {
    if (viewerRef.current) {
      viewerRef.current.cameraOrbit = `0deg 75deg ${zoomRadius}m`;
    }
  }, [zoomRadius]); // Depend on zoomRadius to update cameraOrbit

  // Update zoomRadius when the range input changes
  const handleZoomChange = (e) => {
    setZoomRadius(parseFloat(e.target.value));
  };

  return (
    <div className={`max-w-3xl mx-auto p-4 ${className}`}> {/* Applied max-width, auto margins, and padding */}
      <div className="w-full h-[10px] relative"> {/* Tailwind classes for width, height, and position */}
        <model-viewer
          ref={viewerRef} // Assign ref to the model-viewer element
          src={src}
          // Using the prop for ios-src, but your original had it hardcoded
          ios-src={iosSrc} // Use the prop, or keep hardcoded if that's desired
          alt={alt}
          ar
          ar-modes="webxr scene-viewer quick-look"
          ar-placement="floor"
          placement="floor"
          ar-scale="fixed"
          disable-tap
          camera-controls
          auto-rotate
          // Apply Tailwind classes directly or via custom style
          className="w-full h-full touch-manipulation" // Use touch-manipulation for better touch behavior
        >
        </model-viewer>
      </div>
      <div className="mt-5"> {/* Margin-top for spacing */}
        <label htmlFor="zoom-slider" className="block text-gray-700 dark:text-gray-300 mb-2"> {/* Block for full width, text color, bottom margin */}
          Zoom:
          <input
            id="zoom-slider"
            type="range"
            min={0.5}
            max={5}
            step={0.1}
            value={zoomRadius} // Use zoomRadius directly
            onChange={handleZoomChange}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700" // Tailwind for range input styling
          />
        </label>
      </div>
    </div>
  );
}