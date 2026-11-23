/**
 * Golden Particle & Atmospheric Dust Engine
 * Generates floating golden embers, drifting dust motes in cinematic spotlights, and starlight twinkles.
 */

export class ParticleField {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.animationFrameId = null;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.particleCount = Math.min(65, Math.floor((this.width * this.height) / 18000));

    this.resize = this.resize.bind(this);
    this.animate = this.animate.bind(this);

    window.addEventListener('resize', this.resize);
    this.resize();
    this.initParticles();
    this.animate();
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.particleCount = Math.min(65, Math.floor((this.width * this.height) / 18000));
  }

  initParticles() {
    this.particles = [];
    for (let i = 0; i < this.particleCount; i++) {
      this.particles.push(this.createParticle());
    }
  }

  createParticle(fromBottom = false) {
    const isGoldEmber = Math.random() > 0.4;
    return {
      x: Math.random() * this.width,
      y: fromBottom ? this.height + Math.random() * 20 : Math.random() * this.height,
      radius: Math.random() * 2.2 + 0.8,
      speedX: (Math.random() - 0.5) * 0.4,
      speedY: - (Math.random() * 0.5 + 0.2), // gentle upward float
      opacity: Math.random() * 0.6 + 0.2,
      pulseSpeed: Math.random() * 0.025 + 0.01,
      color: isGoldEmber
        ? `rgba(255, 215, 0, ` // Gold
        : `rgba(255, 248, 220, `, // Warm Ivory Sparkle
      glow: Math.random() * 8 + 3
    };
  }

  animate() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.x += p.speedX;
      p.y += p.speedY;
      p.opacity += Math.sin(Date.now() * p.pulseSpeed) * 0.008;

      if (p.opacity < 0.1) p.opacity = 0.1;
      if (p.opacity > 0.85) p.opacity = 0.85;

      // Wrap around or re-spawn
      if (p.y < -10 || p.x < -10 || p.x > this.width + 10) {
        this.particles[i] = this.createParticle(true);
        continue;
      }

      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = `${p.color}${p.opacity})`;
      this.ctx.shadowBlur = p.glow;
      this.ctx.shadowColor = 'rgba(255, 215, 0, 0.7)';
      this.ctx.fill();
      this.ctx.restore();
    }

    this.animationFrameId = requestAnimationFrame(this.animate);
  }

  destroy() {
    window.removeEventListener('resize', this.resize);
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }
}
