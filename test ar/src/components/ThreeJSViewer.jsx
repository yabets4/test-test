import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
// Optional: Use post-processing for a more realistic look (e.g., FXAA or bloom)
// import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer';
// import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass';
// import { OutlinePass } from 'three/examples/jsm/postprocessing/OutlinePass';

export default function ThreeJSViewer({ src, color }) {
  const mountRef = useRef();
  // Using a ref to hold the scene objects that need cleanup or updates outside the main useEffect
  const sceneObjects = useRef({ model: null, renderer: null, controls: null, camera: null });

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // --- 1. Scene Setup ---
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f0f0); // Light gray background for a clean look

    const camera = new THREE.PerspectiveCamera(
      45, // Lower FOV for a less distorted, more "product photography" feel
      mount.clientWidth / mount.clientHeight,
      0.1,
      1000
    );
    // sensible default; will be re-positioned after the model loads to "frame" it
    camera.position.set(0, 1.5, 3);

    // --- 2. Renderer ---
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.outputEncoding = THREE.sRGBEncoding; // Crucial for correct color rendering (PBR)
    renderer.toneMapping = THREE.ACESFilmicToneMapping; // Modern tone mapping
    renderer.toneMappingExposure = 1.0;
    mount.appendChild(renderer.domElement);

    sceneObjects.current.renderer = renderer;
    sceneObjects.current.camera = camera;

    // --- 3. Lighting (PBR-ready) ---
    // Use ambient light + directional light for better shading
    scene.add(new THREE.AmbientLight(0xffffff, 0.7)); // Soft global light
    
    // Key Light
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(5, 5, 5);
    scene.add(keyLight);
    
    // Fill Light
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.5);
    fillLight.position.set(-5, 0, -5);
    scene.add(fillLight);

    // --- 4. Orbit Controls ---
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; 
    controls.dampingFactor = 0.08; // Slightly slower damping for a premium feel
    controls.screenSpacePanning = false; // Prevents camera panning (common for product viewers)
    controls.minDistance = 1;
    controls.maxDistance = 6;
    controls.target.set(0, 0.5, 0); // Focus on the center of the model space
    controls.update();
    
    // Optional: Disable autoRotate if the user interacts
    controls.addEventListener('start', () => {
      controls.autoRotate = false;
    });

    sceneObjects.current.controls = controls;

    // --- 5. Model Loading & Color Update ---
    const loader = new GLTFLoader();

    // Apply color function: Improved to handle PBR materials better
    const updateColor = (hexColor) => {
      const model = sceneObjects.current.model;
      if (!model) return;
      const threeColor = new THREE.Color(hexColor);
      
      model.traverse((child) => {
        if (child.isMesh && child.material) {
          // Check if material is a standard PBR material
          if (child.material.isMeshStandardMaterial) {
            child.material.color.copy(threeColor);
            child.material.needsUpdate = true;
          } else if (Array.isArray(child.material)) {
            // Handle multi-material objects (e.g., some parts should stay texture-based)
            child.material.forEach(mat => {
              if (mat.isMeshStandardMaterial) {
                mat.color.copy(threeColor);
                mat.needsUpdate = true;
              }
            });
          }
        }
      });
    };

    loader.load(src, (gltf) => {
      const model = gltf.scene;
      sceneObjects.current.model = model;
      scene.add(model);

      // Auto-center and compute bounding box/size
      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      model.position.sub(center); // center the geometry at origin

      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);

      // Compute camera distance to fit the object in view
      const fov = camera.fov * (Math.PI / 180);
      let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2));
      // Increase padding to zoom out more by default (larger -> more zoomed out)
      const framingPadding = 2.5; // default padding multiplier (was 1.5)
      cameraZ *= framingPadding;

      // Position the camera so the model is centered and visible
      camera.position.set(0, Math.max(size.y * 0.5, 1.0), cameraZ);
      camera.near = Math.max(0.1, cameraZ / 100);
      camera.far = cameraZ * 100;
      camera.updateProjectionMatrix();

      // Adjust controls to match the new camera framing
      controls.maxDistance = Math.max(6, cameraZ * 3);
      controls.target.set(0, size.y / 2, 0);
      controls.update();

      updateColor(color);
    });

    // --- 6. Animation Loop ---
    const animate = () => {
      requestAnimationFrame(animate);
      controls.update(); 
      renderer.render(scene, camera);
    };
    animate();

    // --- 7. Handle Resize ---
    const handleResize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // --- Cleanup ---
    return () => {
      window.removeEventListener('resize', handleResize);
      sceneObjects.current.controls?.dispose();
      sceneObjects.current.renderer?.domElement && mount.removeChild(sceneObjects.current.renderer.domElement);
      // Optional: Properly dispose of geometry/materials to prevent memory leaks
      // model.traverse((child) => { ... child.geometry.dispose() ... });
    };
  }, [src]); // src dependency only for model load

  // --- Update Color only when 'color' prop changes ---
  useEffect(() => {
    // This is run after the model has loaded (first useEffect)
    const updateColorProp = () => {
      const model = sceneObjects.current.model;
      if (!model) return;
      const threeColor = new THREE.Color(color);

      model.traverse((child) => {
        if (child.isMesh && child.material) {
          if (child.material.isMeshStandardMaterial) {
            child.material.color.copy(threeColor);
            child.material.needsUpdate = true;
          } else if (Array.isArray(child.material)) {
            child.material.forEach(mat => {
              if (mat.isMeshStandardMaterial) {
                mat.color.copy(threeColor);
                mat.needsUpdate = true;
              }
            });
          }
        }
      });
    };
    updateColorProp();
  }, [color]); // color dependency handles updates separately

  // Container with responsive height
  return (
    <div
      ref={mountRef}
      className="w-full relative" // Added relative for potential absolute overlays
      style={{ height: '100%', minHeight: '300px' }} // Use 100% height to fill the parent flex container
    />
  );
}