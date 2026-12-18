import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// 1. Scene, Camera &amp; Renderer Setup
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020817);

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
const initialCameraPos = new THREE.Vector3(0, 0, 5.5);
camera.position.copy(initialCameraPos);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

// 2. Orbit Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.enablePan = false;
controls.minDistance = 2.6;
controls.maxDistance = 15;

// 3. Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xffffff, 2.2);
sunLight.position.set(5, 3, 5);
scene.add(sunLight);

// 4. Earth Globe (Group, Geometry, Textures &amp; Atmosphere Glow)
const earthGroup = new THREE.Group();
// Realistic 23.5-degree axial tilt
earthGroup.rotation.z = THREE.MathUtils.degToRad(23.5);
scene.add(earthGroup);

const textureLoader = new THREE.TextureLoader();
const earthMap = textureLoader.load(
  'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg'
);
earthMap.colorSpace = THREE.SRGBColorSpace;
const earthBump = textureLoader.load(
  'https://unpkg.com/three-globe/example/img/earth-topology.png'
);
const earthSpecular = textureLoader.load(
  'https://unpkg.com/three-globe/example/img/earth-water.png'
);

const earthGeometry = new THREE.SphereGeometry(2, 64, 64);
const earthMaterial = new THREE.MeshPhongMaterial({
  map: earthMap,
  bumpMap: earthBump,
  bumpScale: 0.05,
  specularMap: earthSpecular,
  specular: new THREE.Color(0x333333),
  shininess: 15,
});

const earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
earthGroup.add(earthMesh);

// Subtle atmospheric halo
const atmosphereGeometry = new THREE.SphereGeometry(2.06, 64, 64);
const atmosphereMaterial = new THREE.MeshBasicMaterial({
  color: 0x3b82f6,
  transparent: true,
  opacity: 0.14,
  side: THREE.BackSide,
});
const atmosphereMesh = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
earthGroup.add(atmosphereMesh);

// 5. Starfield Background
const starCount = 2500;
const starPositions = new Float32Array(starCount * 3);
for (let i = 0; i &lt; starCount; i++) {
  const radius = 50 + Math.random() * 150;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);

  starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
  starPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
  starPositions[i * 3 + 2] = radius * Math.cos(phi);
}

const starGeometry = new THREE.BufferGeometry();
starGeometry.setAttribute(
  'position',
  new THREE.BufferAttribute(starPositions, 3)
);

const starMaterial = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 0.35,
  sizeAttenuation: true,
  transparent: true,
  opacity: 0.85,
});

const starField = new THREE.Points(starGeometry, starMaterial);
scene.add(starField);

// 6. HUD Button Functionality
let isRotating = true;
const toggleRotationBtn = document.getElementById('toggle-rotation');
const resetViewBtn = document.getElementById('reset-view');

if (toggleRotationBtn) {
  toggleRotationBtn.addEventListener('click', () =&gt; {
    isRotating = !isRotating;
    toggleRotationBtn.textContent = isRotating
      ? 'Pause Rotation'
      : 'Resume Rotation';
  });
}

if (resetViewBtn) {
  resetViewBtn.addEventListener('click', () =&gt; {
    camera.position.copy(initialCameraPos);
    controls.target.set(0, 0, 0);
    controls.update();
  });
}

// 7. Window Resize Handler
window.addEventListener('resize', () =&gt; {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// 8. Animation Loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();
  if (isRotating) {
    earthMesh.rotation.y += 0.15 * delta;
  }

  controls.update();
  renderer.render(scene, camera);
}

animate();
