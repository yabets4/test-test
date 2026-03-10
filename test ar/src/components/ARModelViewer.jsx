import React, { useRef, useState, useEffect } from 'react';
import '@google/model-viewer';

export default function ARModelViewer({
  src = '/models/sample.glb',
  iosSrc = '/models/sample.usdz',
  alt = '3D model',
  style = {},
}) {
  const viewerRef = useRef();
  const [cameraOrbit, setCameraOrbit] = useState('0deg 75deg 2m');

  useEffect(() => {
    if (viewerRef.current) {
      viewerRef.current.cameraOrbit = cameraOrbit;
    }
  }, [cameraOrbit]);

  return (
    <div style={{ maxWidth: 700, margin: 'auto', padding: 20 }}>
      <div style={{ width: '100%', height: '60vh', position: 'relative', ...style }}>
        <model-viewer
  src={src}
  ios-src="/models/spaceship.usdz"
  alt="Spaceship"
  ar
  ar-modes="webxr scene-viewer quick-look"
  ar-placement="floor"     // ✅ new syntax supported by model-viewer
  placement="floor"        // ✅ make sure this is there
  ar-scale="fixed"         // ✅ disables auto-scaling based on distance
  disable-tap              // ✅ no accidental reposition
  camera-controls
  auto-rotate
  style={{
    width: '100%',
    height: '100%',
    touchAction: 'none'
  }}
/>

      </div>
      <div style={{ marginTop: 20 }}>
        <label>
          Zoom:
          <input
            type="range"
            min={0.5}
            max={5}
            step={0.1}
            value={parseFloat(cameraOrbit.split(' ')[2])}
            onChange={e => {
              const z = parseFloat(e.target.value);
              setCameraOrbit(`0deg 75deg ${z}m`);
            }}
          />
        </label>
      </div>
    </div>
  );
}
