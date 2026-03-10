import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';

const resolveSrc = (src) => {
  if (!src) return src;
  if (/^https?:\/\//i.test(src) || /^\/\//.test(src)) return src;
  if (src.startsWith('/')) return `${window.location.origin}${src}`;
  return src;
};

const isImage = (u) => /\.(jpe?g|png|gif|svg|webp|bmp)$/i.test(u);
const isGLTF = (u) => /\.(glb|gltf)$/i.test(u);
const isOBJ = (u) => /\.(obj)$/i.test(u);

export default function ThreeModelViewer({ src, className, style, autoRotate = true }) {
  const mountRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!src || typeof window === 'undefined') return;
    const el = mountRef.current;
    if (!el) return;

    setLoading(true);
    setError(null);

    // Setup renderer, scene, camera
    const width = el.clientWidth || 600;
    const height = el.clientHeight || 400;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 1.5, 3);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    el.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = !!autoRotate;
    controls.autoRotateSpeed = 1.0;

    // Lights
    const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1.0);
    scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xffffff, 0.8);
    dir.position.set(5, 10, 7.5);
    scene.add(dir);

    let currentObject = null;
    let reqId = null;

    const animate = () => {
      reqId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const loadModel = (url) => {
      const lower = url.split('?')[0].toLowerCase();
      if (isGLTF(lower)) {
        const loader = new GLTFLoader();
        loader.load(url, (gltf) => {
          currentObject = gltf.scene || gltf.scenes?.[0] || null;
          finalizeModel();
        }, undefined, (e) => setError(`Failed to load GLTF: ${e?.message || e}`));
      } else if (isOBJ(lower)) {
        const loader = new OBJLoader();
        loader.load(url, (obj) => {
          currentObject = obj;
          finalizeModel();
        }, undefined, (e) => setError(`Failed to load OBJ: ${e?.message || e}`));
      } else if (isImage(lower)) {
        const texLoader = new THREE.TextureLoader();
        texLoader.load(url, (tex) => {
          const geo = new THREE.PlaneGeometry(1.6, 1.0);
          const mat = new THREE.MeshBasicMaterial({ map: tex });
          currentObject = new THREE.Mesh(geo, mat);
          finalizeModel();
        }, undefined, (e) => setError(`Failed to load image: ${e?.message || e}`));
      } else {
        setError('Unsupported file type for ThreeModelViewer');
        setLoading(false);
      }
    };

    const finalizeModel = () => {
      if (!currentObject) { setLoading(false); return; }

      // Center and scale
      const box = new THREE.Box3().setFromObject(currentObject);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z, 1);

      currentObject.position.x += (currentObject.position.x - center.x);
      currentObject.position.y += (currentObject.position.y - center.y);
      currentObject.position.z += (currentObject.position.z - center.z);
      const scaleFactor = 1.0 / maxDim;
      currentObject.scale.setScalar(scaleFactor * 1.2);

      scene.add(currentObject);

      // adjust camera to fit
      const dist = maxDim * 2.0;
      camera.position.set(0, Math.max(1.2, maxDim), dist);
      camera.lookAt(new THREE.Vector3(0, 0, 0));

      setLoading(false);
    };

    const resolved = resolveSrc(src);
    loadModel(resolved);

    const onResize = () => {
      if (!el || !camera || !renderer) return;
      const w = el.clientWidth || 600;
      const h = el.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      if (reqId) cancelAnimationFrame(reqId);
      controls.dispose();
      renderer.dispose();
      if (el && renderer.domElement) el.removeChild(renderer.domElement);
      scene.clear();
    };
  }, [src, autoRotate]);

  return (
    <div style={{ position: 'relative', width: '100%', height: style?.height || 360 }} className={className}>
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />
      {loading && (
        <div style={{ position: 'absolute', left: 12, top: 12, background: 'rgba(0,0,0,0.6)', color: '#fff', padding: '6px 8px', borderRadius: 6 }}>Loading...</div>
      )}
      {error && (
        <div style={{ position: 'absolute', left: 12, top: 12, background: 'rgba(255,0,0,0.8)', color: '#fff', padding: '6px 8px', borderRadius: 6 }}> {error} </div>
      )}
    </div>
  );
}
