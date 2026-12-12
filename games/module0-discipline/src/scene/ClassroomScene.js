/**
 * The Last Bell - 3D Ambient Dust Particles & Lighting Scene (Three.js)
 * Transparent overlay providing:
 * - Floating sunlight dust motes streaming from the left classroom windows
 * - Dynamic warm lighting ambiance
 * - Zero interference with full-screen edge-to-edge classroom rendering
 */

import * as THREE from 'three';

export class ClassroomScene {
  constructor(container, onSelectHotspot) {
    this.container = container;
    this.onSelectHotspot = onSelectHotspot;
    this.clock = new THREE.Clock();
    this.dustParticles = null;

    this.init();
  }

  init() {
    // 1. Scene with 100% transparent background (No black or white borders)
    this.scene = new THREE.Scene();
    this.scene.background = null;

    // 2. Camera calibrated to viewport
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    this.camera.position.set(0, 0, 5);

    // 3. Transparent WebGLRenderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(width, height, false);
    this.renderer.setClearColor(0x000000, 0); // 100% transparent
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.container.appendChild(this.renderer.domElement);

    // 4. Ambient & Window Sunlight
    const ambientLight = new THREE.AmbientLight(0xfff6ea, 0.8);
    this.scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffedd5, 1.5);
    sunLight.position.set(-8, 6, 4);
    this.scene.add(sunLight);

    // 5. Floating Sunlight Dust Motes (Atmospheric depth from left windows)
    this.buildDustParticles();

    // 6. Resize listener
    window.addEventListener('resize', () => this.onResize());

    // 7. Render Loop
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  buildDustParticles() {
    const particleCount = 180;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      // Concentrate dust particles near left sunlit window area & classroom center
      positions[i] = -6.0 + Math.random() * 12.0;
      positions[i + 1] = -3.5 + Math.random() * 7.0;
      positions[i + 2] = -2.0 + Math.random() * 6.0;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: 0xfffbeb,
      size: 0.05,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending
    });

    this.dustParticles = new THREE.Points(geometry, material);
    this.scene.add(this.dustParticles);
  }

  resetCamera() {
    this.camera.position.set(0, 0, 5);
    this.camera.lookAt(0, 0, 0);
  }

  onResize() {
    if (!this.camera || !this.renderer) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  animate() {
    requestAnimationFrame(this.animate);
    const elapsed = this.clock.getElapsedTime();

    // Slow floating motion of sunlight dust motes
    if (this.dustParticles) {
      const positions = this.dustParticles.geometry.attributes.position.array;
      for (let i = 1; i < positions.length; i += 3) {
        positions[i] += Math.sin(elapsed * 0.8 + i) * 0.0018;
      }
      this.dustParticles.geometry.attributes.position.needsUpdate = true;
    }

    this.renderer.render(this.scene, this.camera);
  }
}
