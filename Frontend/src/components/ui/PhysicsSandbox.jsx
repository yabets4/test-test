import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import * as Ammo from 'ammo.js';
import { Box, Wrench, Sliders } from 'lucide-react';



const PhysicsSandbox = ({ modelUrl }) => {
  const mountRef = useRef(null);
  const physicsRef = useRef({});
  const threeRef = useRef({});
  const [loadingMsg, setLoadingMsg] = useState('Loading physics...');
  const [isReady, setIsReady] = useState(false);
  const [furnitureMass, setFurnitureMass] = useState(20);
  const [objectWeight, setObjectWeight] = useState(5);
  const [materialType, setMaterialType] = useState('default');
  const [unstable, setUnstable] = useState(false);

  useEffect(() => {
    let mounted = true;
    let animationId = null;

    // Using static ammo.js module import (installed via npm)
    const loadAmmoModule = async () => Ammo;

    // allow queuing spawn calls before init completes
    threeRef.current.spawnBox = (...args) => {
      physicsRef.current.spawnQueue = physicsRef.current.spawnQueue || [];
      physicsRef.current.spawnQueue.push(args);
      console.log('Spawn queued (not ready yet)', args);
    };

    const init = async () => {
      setLoadingMsg('Initializing physics (using local ammo.js)...');
      const Ammo = await loadAmmoModule();
      if (!Ammo) {
        setLoadingMsg('Failed to load Ammo.js');
        return;
      }
      setLoadingMsg('Ammo loaded — setting up scene');

      // Ammo initialization (some module builds export a factory as default)
      const maybeFactory = Ammo && (Ammo.default || Ammo);
      const AmmoLib = typeof maybeFactory === 'function' && maybeFactory.prototype == null ? await maybeFactory() : maybeFactory;

      // physics world
      const collisionConfiguration = new AmmoLib.btDefaultCollisionConfiguration();
      const dispatcher = new AmmoLib.btCollisionDispatcher(collisionConfiguration);
      const broadphase = new AmmoLib.btDbvtBroadphase();
      const solver = new AmmoLib.btSequentialImpulseConstraintSolver();
      const physicsWorld = new AmmoLib.btDiscreteDynamicsWorld(dispatcher, broadphase, solver, collisionConfiguration);
      physicsWorld.setGravity(new AmmoLib.btVector3(0, -9.82, 0));

      physicsRef.current = { Ammo: AmmoLib, physicsWorld, rigidBodies: [], tmpTrans: new AmmoLib.btTransform() };

      // three.js
      // Ensure element is mounted before accessing clientWidth/Height
      const width = mountRef.current?.clientWidth || 800;
      const height = mountRef.current?.clientHeight || 600;
      const scene = new THREE.Scene();
      // Set initial background color for THREE.js scene
      scene.background = new THREE.Color(0xf7f7f7);
      const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 2000);
      camera.position.set(4, 6, 8);
      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setSize(width, height);
      renderer.shadowMap.enabled = true;
      mountRef.current.appendChild(renderer.domElement);
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(0, 1, 0);
      controls.update();

      // lights
      const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.6);
      hemi.position.set(0, 20, 0);
      scene.add(hemi);
      const dir = new THREE.DirectionalLight(0xffffff, 0.8);
      dir.position.set(-5, 10, -5);
      dir.castShadow = true;
      scene.add(dir);

      threeRef.current = { scene, camera, renderer, controls };

      // room: floor + walls (static)
      const addStaticBox = (w, h, d, x, y, z, color = 0x999999) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color }));
        m.position.set(x, y, z);
        m.receiveShadow = true;
        scene.add(m);
        const shape = new AmmoLib.btBoxShape(new AmmoLib.btVector3(w / 2, h / 2, d / 2));
        const trans = new AmmoLib.btTransform();
        trans.setIdentity();
        trans.setOrigin(new AmmoLib.btVector3(x, y, z));
        const ms = new AmmoLib.btDefaultMotionState(trans);
        const rbInfo = new AmmoLib.btRigidBodyConstructionInfo(0, ms, shape, new AmmoLib.btVector3(0, 0, 0));
        const body = new AmmoLib.btRigidBody(rbInfo);
        physicsWorld.addRigidBody(body);
        return { mesh: m, body };
      };

      addStaticBox(10, 0.2, 10, 0, -0.1, 0); // floor
      const wallT = 0.2, wallH = 3;
      addStaticBox(10, wallH, wallT, 0, wallH / 2 - 0.1, -5 + wallT / 2);
      addStaticBox(10, wallH, wallT, 0, wallH / 2 - 0.1, 5 - wallT / 2);
      addStaticBox(wallT, wallH, 10, -5 + wallT / 2, wallH / 2 - 0.1, 0);
      addStaticBox(wallT, wallH, 10, 5 - wallT / 2, wallH / 2 - 0.1, 0);

      // helper for rigid bodies (box approx)
      const addRigidBox = (mesh, mass = 1, friction = 0.8) => {
        const size = new THREE.Box3().setFromObject(mesh).getSize(new THREE.Vector3());
        const sx = Math.max(0.01, size.x);
        const sy = Math.max(0.01, size.y);
        const sz = Math.max(0.01, size.z);
        const shape = new AmmoLib.btBoxShape(new AmmoLib.btVector3(sx / 2, sy / 2, sz / 2));
        const trans = new AmmoLib.btTransform();
        trans.setIdentity();
        const p = mesh.getWorldPosition(new THREE.Vector3());
        trans.setOrigin(new AmmoLib.btVector3(p.x, p.y, p.z));
        const q = mesh.getWorldQuaternion(new THREE.Quaternion());
        trans.setRotation(new AmmoLib.btQuaternion(q.x, q.y, q.z, q.w));
        const ms = new AmmoLib.btDefaultMotionState(trans);
        const localInertia = new AmmoLib.btVector3(0, 0, 0);
        if (mass > 0) shape.calculateLocalInertia(mass, localInertia);
        const rbInfo = new AmmoLib.btRigidBodyConstructionInfo(mass, ms, shape, localInertia);
        const body = new AmmoLib.btRigidBody(rbInfo);
        body.setFriction(friction);
        physicsWorld.addRigidBody(body);
        mesh.userData.physicsBody = body;
        if (mass > 0) physicsRef.current.rigidBodies.push(mesh);
        console.log('Added rigid body', { mesh, mass, friction });
        return body;
      };

      // load furniture if provided
      const loader = new GLTFLoader();
      let furniture = null;
      if (modelUrl) {
        try {
          const gltf = await loader.loadAsync(modelUrl);
          const root = gltf.scene || gltf.scenes[0];
          root.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; c.material = c.material.clone(); } });
          // scale to fit
          const bbox = new THREE.Box3().setFromObject(root);
          const size = bbox.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z);
          if (maxDim > 3) root.scale.setScalar(3 / maxDim);
          root.position.set(0, 0.01 + size.y / 2, 0);
          scene.add(root);
          furniture = root;
          addRigidBox(root, furnitureMass, materialType === 'slippery' ? 0.2 : 1);
        } catch (e) {
          console.error('GLTF load failed', e);
        }
      }

      // spawn boxes
      const spawnBox = (size = [0.4, 0.4, 0.4], mass = 1) => {
        const geo = new THREE.BoxGeometry(size[0], size[1], size[2]);
        const mat = new THREE.MeshStandardMaterial({ color: 0x66aaff });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = true;
        mesh.position.set((Math.random() - 0.5) * 2, 3 + Math.random() * 1, (Math.random() - 0.5) * 2);
        scene.add(mesh);
        console.log('Spawning box', { size, mass });
        addRigidBox(mesh, mass, materialType === 'slippery' ? 0.2 : 0.9);
      };

      // pointer interactions (simple drag)
      const ray = new THREE.Raycaster();
      const mouse = new THREE.Vector2();
      let picked = null;

      const getIntersects = (e) => {
        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        ray.setFromCamera(mouse, camera);
        return ray.intersectObjects(scene.children, true);
      };

      const onDown = (e) => {
        const hits = getIntersects(e);
        if (!hits.length) return;
        const hit = hits.find(h => h.object.userData.physicsBody);
        if (!hit) return;
        picked = hit.object;
        picked.userData._offset = hit.point.sub(picked.getWorldPosition(new THREE.Vector3()));
      };

      const onMove = (e) => {
        if (!picked) return;
        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        ray.setFromCamera(mouse, camera);
        const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
        const pos = new THREE.Vector3();
        ray.ray.intersectPlane(plane, pos);
        if (pos) {
          pos.sub(picked.userData._offset || new THREE.Vector3());
          picked.position.copy(pos);
          const body = picked.userData.physicsBody;
          const trans = physicsRef.current.tmpTrans;
          trans.setIdentity();
          trans.setOrigin(new AmmoLib.btVector3(pos.x, pos.y, pos.z));
          const q = picked.quaternion;
          trans.setRotation(new AmmoLib.btQuaternion(q.x, q.y, q.z, q.w));
          body.setWorldTransform(trans);
          body.activate();
        }
      };

      const onUp = () => { picked = null; };
      renderer.domElement.addEventListener('pointerdown', onDown);
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);

      // animation / physics step
      const clock = new THREE.Clock();
      const stepPhysics = (dt) => {
        physicsWorld.stepSimulation(dt, 10);
        const bodies = physicsRef.current.rigidBodies;
        for (let i = 0; i < bodies.length; i++) {
          const obj = bodies[i];
          const body = obj.userData.physicsBody;
          if (!body) continue;
          const ms = body.getMotionState();
          if (ms) {
            ms.getWorldTransform(physicsRef.current.tmpTrans);
            const p = physicsRef.current.tmpTrans.getOrigin();
            const q = physicsRef.current.tmpTrans.getRotation();
            obj.position.set(p.x(), p.y(), p.z());
            obj.quaternion.set(q.x(), q.y(), q.z(), q.w());
          }
        }

        // instability check
        if (furniture && furniture.userData.physicsBody) {
          const fb = furniture.userData.physicsBody;
          const lv = fb.getLinearVelocity();
          const av = fb.getAngularVelocity();
          const lin = Math.hypot(lv.x(), lv.y(), lv.z());
          const ang = Math.hypot(av.x(), av.y(), av.z());
          const tilt = Math.abs(furniture.rotation.x) + Math.abs(furniture.rotation.z);
          const isUnstable = lin > 1.5 || ang > 1.5 || tilt > 0.35;
          if (isUnstable !== unstable) setUnstable(isUnstable);
          // NOTE: This part directly modifies THREE.js materials, so Tailwind's dark mode only affects the UI controls.
          furniture.traverse(c => { if (c.isMesh) c.material.color.set(isUnstable ? 0xff4444 : 0x777777); });
        }
      };

      const animate = () => {
        if (!mounted) return;
        const dt = Math.min(1 / 30, clock.getDelta());
        stepPhysics(dt);
        renderer.render(scene, camera);
        animationId = requestAnimationFrame(animate);
      };

      threeRef.current.spawnBox = spawnBox;
      // flush queued spawns (if any were requested before init finished)
      if (physicsRef.current.spawnQueue && physicsRef.current.spawnQueue.length) {
        console.log('Flushing queued spawns', physicsRef.current.spawnQueue.length);
        while (physicsRef.current.spawnQueue.length) {
          const args = physicsRef.current.spawnQueue.shift();
          try { spawnBox(...args); } catch (e) { console.warn('Queued spawn failed', e); }
        }
      }
      threeRef.current.furniture = furniture;

      animate();
      setLoadingMsg('Ready');
      setIsReady(true);

      // resize handling
      const onResize = () => {
        if (!mountRef.current || !camera || !renderer) return;
        const w = mountRef.current.clientWidth;
        const h = mountRef.current.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', onResize);

      // Store cleanup-critical items in refs for synchronous cleanup access
      threeRef.current.cleanup = () => {
        cancelAnimationFrame(animationId);
        renderer.domElement.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('resize', onResize);
        if (mountRef.current && renderer.domElement.parentNode === mountRef.current) {
          mountRef.current.removeChild(renderer.domElement);
        }
      };
    };

    init().catch(err => { console.error(err); setLoadingMsg('Failed to init physics'); });

    return () => {
      mounted = false;
      if (threeRef.current.cleanup) {
        threeRef.current.cleanup();
      }
    };
  }, [modelUrl]);

  // Update furniture mass or material by recreating the rigid body
  useEffect(() => {
    const { furniture } = threeRef.current || {};
    if (!furniture || !physicsRef.current.Ammo) return;
    try {
      const world = physicsRef.current.physicsWorld;
      const old = furniture.userData.physicsBody;
      if (old) world.removeRigidBody(old);
    } catch (e) { /* ignore */ }
    // recreate
    const AmmoLib = physicsRef.current.Ammo;
    const bbox = new THREE.Box3().setFromObject(furniture);
    const size = bbox.getSize(new THREE.Vector3());
    const sx = Math.max(0.01, size.x);
    const sy = Math.max(0.01, size.y);
    const sz = Math.max(0.01, size.z);
    const shape = new AmmoLib.btBoxShape(new AmmoLib.btVector3(sx / 2, sy / 2, sz / 2));
    const trans = new AmmoLib.btTransform();
    trans.setIdentity();
    const pos = furniture.getWorldPosition(new THREE.Vector3());
    trans.setOrigin(new AmmoLib.btVector3(pos.x, pos.y, pos.z));
    const q = furniture.getWorldQuaternion(new THREE.Quaternion());
    trans.setRotation(new AmmoLib.btQuaternion(q.x, q.y, q.z, q.w));
    const ms = new AmmoLib.btDefaultMotionState(trans);
    const localInertia = new AmmoLib.btVector3(0, 0, 0);
    if (furnitureMass > 0) shape.calculateLocalInertia(furnitureMass, localInertia);
    const rbInfo = new AmmoLib.btRigidBodyConstructionInfo(furnitureMass, ms, shape, localInertia);
    const rb = new AmmoLib.btRigidBody(rbInfo);
    rb.setFriction(materialType === 'slippery' ? 0.2 : 1);
    physicsRef.current.physicsWorld.addRigidBody(rb);
    furniture.userData.physicsBody = rb;
  }, [furnitureMass, materialType]);

  return (
    // Responsive: On small screens (sm), stack items (flex-col). On medium screens (md) and up, use row layout.
    <div className="flex flex-col gap-4 p-4 md:flex-row md:gap-6 md:p-6 bg-white dark:bg-gray-900 min-h-screen">

      {/* 3D Viewport */}
      {/* Responsive: Takes full width, fixed height on small screens, expands on medium/large */}
      <div
        ref={mountRef}
        className="w-full h-96 sm:h-[400px] md:h-[700px] lg:h-[800px] xl:h-[900px] md:flex-1 rounded-xl overflow-hidden bg-gray-200 dark:bg-gray-800 shadow-lg"
      />

      {/* Controls Panel */}
      {/* Responsive: Max width of 320px on larger screens, full width on small screens. */}
      <div className="w-full md:w-80 p-6 bg-white dark:bg-gray-800 rounded-xl shadow-xl flex-shrink-0">
        <h3 className="text-2xl font-bold mb-2 text-gray-900 dark:text-gray-100 flex items-center gap-2">
          <Sliders className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          Physics Sandbox
        </h3>

        {/* Loading Message */}
        <div className="text-sm text-gray-500 dark:text-gray-400 mb-4 font-mono">{loadingMsg}</div>

        {/* Furniture Mass Control */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Furniture Mass: <span className="font-semibold">{furnitureMass} kg</span>
          </label>
          <input
            type="range"
            min="1"
            max="200"
            value={furnitureMass}
            onChange={e => setFurnitureMass(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 range-sm"
          />
        </div>

        {/* Object Weight Control */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Object Weight: <span className="font-semibold">{objectWeight} kg</span>
          </label>
          <input
            type="range"
            min="0.1"
            max="50"
            step="0.1"
            value={objectWeight}
            onChange={e => setObjectWeight(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 range-sm"
          />
        </div>

        {/* Material Type Select */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Material</label>
          <select
            value={materialType}
            onChange={e => setMaterialType(e.target.value)}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
          >
            <option value="default">Default</option>
            <option value="slippery">Slippery (Low Friction)</option>
            <option value="sticky">Sticky (High Friction)</option>
          </select>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mt-6 border-t pt-4 border-gray-200 dark:border-gray-700">
          <button
            onClick={() => threeRef.current.spawnBox && threeRef.current.spawnBox([0.4, 0.4, 0.4], objectWeight)}
            className="flex-1 inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-800 disabled:opacity-50"
            disabled={!isReady}
          >
            <Box className="w-4 h-4 mr-2" />
            Add Box
          </button>
          <button
            onClick={() => threeRef.current.spawnBox && threeRef.current.spawnBox([0.8, 0.2, 0.8], objectWeight * 1.5)}
            className="flex-1 inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:bg-indigo-900 dark:text-indigo-300 dark:hover:bg-indigo-800 dark:focus:ring-offset-gray-800 disabled:opacity-50"
            disabled={!isReady}
          >
            <Wrench className="w-4 h-4 mr-2" />
            Add Weight
          </button>
        </div>

        {/* Status */}
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <strong className="text-gray-900 dark:text-gray-100">Furniture Status:</strong>{' '}
          <span className={unstable ? 'text-red-600 dark:text-red-400 font-bold' : 'text-green-600 dark:text-green-400 font-bold'}>
            {unstable ? 'Unstable' : 'Stable'}
          </span>
        </div>

        {/* Instructions */}
        <div className="mt-3 text-xs text-gray-500 dark:text-gray-400 italic">
          Drag objects with the pointer to place them on the furniture.
        </div>
      </div>
    </div>
  );
};

export default PhysicsSandbox;