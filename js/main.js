import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";

const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 411">
  <path fill="#f58a78" d="M387.42,93,491.91,57.74a11.88,11.88,0,0,0,7.46-15.06l-6.68-19.82a11.88,11.88,0,0,0-15.06-7.46L361.88,54.45,319.54,68.73,256.35,90.05a11.75,11.75,0,0,1-10.94-1.77C204.61,56.67,152.94,44.77,104.74,61c-81.84,27.61-122.6,125.81-91,219.34S137.17,427.34,219,399.73c32.74-11,58.88-33.39,76.46-62.2,5.22-8.54,18.11-6.95,21.3,2.53h0a11.88,11.88,0,0,0,15.06,7.46l19.82-6.68a11.88,11.88,0,0,0,7.46-15.06L309.57,179a11.88,11.88,0,0,0-15.06-7.46L147.68,221a11.88,11.88,0,0,0-7.46,15.06l6.68,19.82A11.88,11.88,0,0,0,162,263.36l98.36-33.18A11.87,11.87,0,0,1,276,241c1.4,53.45-25.76,101-71.29,116.41-58.45,19.72-125-21.16-148.69-91.3s4.54-143,63-162.72c39.84-13.44,83.45,1.27,114.68,34.21a11.87,11.87,0,0,0,12.39,3.09l37.35-12.6,39.13-13.2a11.88,11.88,0,0,1,15.05,7.46l39.05,115.75L430,396.17a11.88,11.88,0,0,0,15.06,7.46l19.82-6.69a11.87,11.87,0,0,0,7.46-15.05L419,223.8,380,108A11.88,11.88,0,0,1,387.42,93Z"/>
  <path fill="#9477f5" d="M112.16,292.7l6.69,19.82A11.88,11.88,0,0,0,133.9,320l104.5-35.25a11.88,11.88,0,0,1,15.06,7.46l35.25,104.49a11.88,11.88,0,0,0,15.05,7.46l19.83-6.68a11.89,11.89,0,0,0,7.46-15.06L281.51,235.57a11.88,11.88,0,0,0-15.05-7.46L119.62,277.64A11.88,11.88,0,0,0,112.16,292.7Z"/>
  <path fill="#825ff5" d="M168.27,179.46,175,199.28a11.88,11.88,0,0,0,15,7.46l104.5-35.25A11.88,11.88,0,0,1,309.57,179l35.25,104.49a11.88,11.88,0,0,0,15.05,7.46l19.83-6.68a11.9,11.9,0,0,0,7.46-15.06L337.62,122.33a11.88,11.88,0,0,0-15.05-7.46L175.73,164.4A11.88,11.88,0,0,0,168.27,179.46Z"/>
  <path fill="#7047f5" d="M443.26,155.92,393.73,9.09a11.88,11.88,0,0,0-15.06-7.46L271.33,37.84,231.84,51.16a11.88,11.88,0,0,0-7.46,15.06l3.4,10.08a174.84,174.84,0,0,1,17.63,12,11.75,11.75,0,0,0,10.94,1.77L300.08,75.3l50.54-17a11.87,11.87,0,0,1,15.05,7.46L400.93,170.2A11.87,11.87,0,0,0,416,177.66L435.81,171A11.88,11.88,0,0,0,443.26,155.92Z"/>
</svg>`;

const canvas = document.querySelector("#anim");
const stage = canvas ? canvas.parentElement : null;

if (canvas && stage) {
  const scene = new THREE.Scene();

  const getSize = () => ({
    width: Math.max(stage.clientWidth, 1),
    height: Math.max(stage.clientHeight, 1),
  });

  const { width: initW, height: initH } = getSize();
  const camera = new THREE.PerspectiveCamera(40, initW / initH, 0.1, 2000);
  camera.position.set(0, 0, 560);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(initW, initH, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  // Studio lighting for crisp coral & violet glassmorphic bevels
  const ambientLight = new THREE.AmbientLight(0xffffff, 1.35);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(220, 320, 420);
  scene.add(keyLight);

  const coralFill = new THREE.PointLight(0xf58a78, 1.9, 0, 0);
  coralFill.position.set(-280, 140, 260);
  scene.add(coralFill);

  const violetRim = new THREE.PointLight(0x9477f5, 2.3, 0, 0);
  violetRim.position.set(280, -180, 240);
  scene.add(violetRim);

  const backLight = new THREE.DirectionalLight(0xffffff, 1.2);
  backLight.position.set(0, 120, -360);
  scene.add(backLight);

  // Distinct Z offsets & depths so arrows and GT never share coplanar faces (zero z-fighting)
  const layerConfigs = [
    { depth: 40, zOffset: 0, isArrow: false }, // GT (coral)
    { depth: 32, zOffset: -8, isArrow: true }, // Arrow 1
    { depth: 32, zOffset: -14, isArrow: true }, // Arrow 2
    { depth: 32, zOffset: -20, isArrow: true }, // Arrow 3
  ];

  const svgLoader = new SVGLoader();
  const svgData = svgLoader.parse(LOGO_SVG);

  const svgGroup = new THREE.Group();
  const arrowMeshes = [];

  svgData.paths.forEach((shapePath, index) => {
    const cfg = layerConfigs[index] || { depth: 34, zOffset: -index * 7, isArrow: true };
    const color = shapePath.color;
    const material = new THREE.MeshPhysicalMaterial({
      color,
      transmission: 0.42,
      thickness: cfg.depth,
      roughness: 0.16,
      metalness: 0.1,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
      reflectivity: 0.75,
      transparent: true,
      opacity: 0.96,
      flatShading: false,
      polygonOffset: true,
      polygonOffsetFactor: index,
      polygonOffsetUnits: index,
    });

    const extrudeSettings = {
      depth: cfg.depth,
      curveSegments: 48,
      bevelEnabled: true,
      bevelThickness: 5,
      bevelSize: 3.5,
      bevelOffset: 0,
      bevelSegments: 6,
    };

    const shapes = SVGLoader.createShapes(shapePath);
    shapes.forEach((shape) => {
      const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
      // Center each extrusion around its own Z=0 before applying its stepped offset
      geometry.translate(0, 0, -cfg.depth / 2);
      geometry.computeVertexNormals();

      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.z = cfg.zOffset;
      mesh.userData.baseZ = cfg.zOffset;
      mesh.userData.arrowIndex = index;
      svgGroup.add(mesh);

      if (cfg.isArrow) {
        arrowMeshes.push(mesh);
      }
    });
  });

  // Flip SVG Y-down into Three.js Y-up (+1 determinant keeps outward normals intact)
  svgGroup.rotation.x = Math.PI;
  svgGroup.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(svgGroup);
  const center = box.getCenter(new THREE.Vector3());
  svgGroup.position.sub(center);

  const logoPivot = new THREE.Group();
  logoPivot.add(svgGroup);
  scene.add(logoPivot);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;

  let isDragging = false;
  controls.addEventListener("start", () => {
    isDragging = true;
  });
  controls.addEventListener("end", () => {
    isDragging = false;
  });

  const fitCameraToStage = () => {
    const { width, height } = getSize();
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);

    const bounds = new THREE.Box3().setFromObject(logoPivot);
    const size = bounds.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    if (maxDim <= 0) return;

    const fovRad = THREE.MathUtils.degToRad(camera.fov);
    const fitHeightDist = (size.y / 2) / Math.tan(fovRad / 2);
    const fitWidthDist = (size.x / 2) / (Math.tan(fovRad / 2) * camera.aspect);
    const distance = Math.max(fitHeightDist, fitWidthDist) * 1.56;

    const dir = camera.position.clone().normalize();
    if (dir.lengthSq() < 0.001) dir.set(0, 0, 1);
    camera.position.copy(dir.multiplyScalar(distance));
    controls.update();
  };

  fitCameraToStage();

  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(() => fitCameraToStage());
    ro.observe(stage);
  }
  window.addEventListener("resize", fitCameraToStage);

  // Dynamic spin + bounce state
  let mouseX = 0;
  let mouseY = 0;
  document.addEventListener(
    "mousemove",
    (event) => {
      mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (event.clientY / window.innerHeight - 0.5) * 2;
    },
    { passive: true }
  );

  // Smooth easing helpers
  const easeInOutCubic = (x) =>
    x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

  const easeOutBack = (x) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };

  let spinStartTime = 0.15; // Entrance spin on load
  const spinDuration = 1.45;
  let nextAutoSpinTime = 7.0;
  let completedSpinAngle = 0;

  const triggerSpinBounce = (now) => {
    // If a spin is already mid-flight, bank its current progress before starting the next
    if (spinStartTime !== null) {
      const elapsed = Math.max(0, Math.min(now - spinStartTime, spinDuration));
      completedSpinAngle += easeInOutCubic(elapsed / spinDuration) * Math.PI * 2;
    }
    spinStartTime = now;
    nextAutoSpinTime = now + 7.5;
  };

  // Click (without dragging) triggers an energetic spin + bounce
  let pointerDownPos = null;
  canvas.addEventListener("pointerdown", (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener("pointerup", (e) => {
    if (!pointerDownPos) return;
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    pointerDownPos = null;
    if (dx * dx + dy * dy < 36) {
      triggerSpinBounce(clock.getElapsedTime());
    }
  });

  const clock = new THREE.Clock();
  const animate = () => {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Trigger periodic flourish spin when user is not dragging
    if (!isDragging && t >= nextAutoSpinTime) {
      triggerSpinBounce(t);
    }

    // Entrance elastic scale-in
    const introProgress = Math.min(t / 1.05, 1);
    const introScale = 0.68 + 0.32 * easeOutBack(introProgress);

    // Active spin + hop bounce calculation
    let spinAngle = 0;
    let hopY = 0;
    let arrowBurst = 0;
    let squashScaleY = 1;
    let squashScaleXZ = 1;

    if (spinStartTime !== null) {
      const elapsedSpin = t - spinStartTime;
      if (elapsedSpin >= 0 && elapsedSpin <= spinDuration) {
        const p = elapsedSpin / spinDuration;
        spinAngle = easeInOutCubic(p) * Math.PI * 2;
        const bounceArc = Math.sin(p * Math.PI);
        hopY = bounceArc * 26;
        arrowBurst = bounceArc * 10;
        // Subtle elastic squash-and-stretch during the hop
        const stretch = Math.sin(p * Math.PI * 2) * 0.045;
        squashScaleY = 1 + stretch;
        squashScaleXZ = 1 - stretch * 0.5;
      } else if (elapsedSpin > spinDuration) {
        completedSpinAngle += Math.PI * 2;
        spinStartTime = null;
      }
    }

    // Continuous lively idle bounce + mouse parallax (accumulated forward spin, no snap-back)
    const idleBounceY = Math.sin(t * 2.1) * 10 + Math.sin(t * 4.2) * 2.2;
    const targetRotY =
      completedSpinAngle + spinAngle + mouseX * 0.36 + Math.sin(t * 0.85) * 0.18;
    const targetRotX = mouseY * 0.22 + Math.cos(t * 0.7) * 0.09;

    if (!isDragging) {
      logoPivot.rotation.y += (targetRotY - logoPivot.rotation.y) * 0.09;
      logoPivot.rotation.x += (targetRotX - logoPivot.rotation.x) * 0.08;
    }

    logoPivot.position.y = idleBounceY + hopY;
    logoPivot.scale.set(
      introScale * squashScaleXZ,
      introScale * squashScaleY,
      introScale * squashScaleXZ
    );

    // Subtle staggered Z breathing wave on the 3 violet arrows
    arrowMeshes.forEach((mesh, idx) => {
      const wave = Math.sin(t * 2.4 - idx * 0.65) * 2.4;
      mesh.position.z = mesh.userData.baseZ - wave - arrowBurst * (idx + 1) * 0.35;
    });

    controls.update();
    renderer.render(scene, camera);
  };

  animate();
}
