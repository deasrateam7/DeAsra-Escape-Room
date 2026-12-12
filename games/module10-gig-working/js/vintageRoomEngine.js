/**
 * MODULE 10 – GIG WORKING: THE TIME MACHINE
 * 4-Wall Rotating Room Engine (3D Panoramic Wall Rotation & Navigation Controller)
 */

class VintageRoomEngine {
  constructor() {
    this.currentWall = 1;
    this.totalWalls = 4;
    this.isTransitioning = false;
    this.touchStartX = 0;
    this.touchEndX = 0;
  }

  init() {
    this.bindNavigation();
    this.setWall(1);
  }

  bindNavigation() {
    const leftBtn = document.getElementById('btn-room-left-wall');
    const rightBtn = document.getElementById('btn-room-right-wall');

    if (leftBtn) leftBtn.onclick = () => this.prevWall();
    if (rightBtn) rightBtn.onclick = () => this.nextWall();

    window.addEventListener('keydown', (e) => {
      // Do not hijack arrow keys / A / D while typing inside inputs or when a modal is open
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      if (document.querySelector('.modal-backdrop.active')) return;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') this.prevWall();
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') this.nextWall();
    });

    const stage = document.querySelector('.walls-master-stage');
    if (stage) {
      stage.addEventListener('touchstart', (e) => {
        this.touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });

      stage.addEventListener('touchend', (e) => {
        this.touchEndX = e.changedTouches[0].screenX;
        this.handleSwipe();
      }, { passive: true });
    }
  }

  handleSwipe() {
    const diff = this.touchEndX - this.touchStartX;
    if (Math.abs(diff) > 40) {
      if (diff < 0) this.nextWall();
      else this.prevWall();
    }
  }

  setWall(wallNum, forceDirection = null) {
    if (this.isTransitioning) return;

    let targetWall = wallNum;
    if (targetWall < 1) targetWall = this.totalWalls;
    if (targetWall > this.totalWalls) targetWall = 1;

    const fromWall = this.currentWall;
    const toWall = targetWall;

    if (fromWall === toWall && document.getElementById(`wall-view-${toWall}`)?.classList.contains('active')) {
      return;
    }

    let direction = forceDirection;
    if (!direction) {
      if ((fromWall === this.totalWalls && toWall === 1) || (toWall > fromWall && !(fromWall === 1 && toWall === this.totalWalls))) {
        direction = 'right';
      } else {
        direction = 'left';
      }
    }

    this.isTransitioning = true;
    this.currentWall = toWall;
    if (window.gameState?.state) {
      window.gameState.state.currentWall = toWall;
      if (!window.gameState.state.visitedWalls.includes(toWall)) {
        window.gameState.state.visitedWalls.push(toWall);
        if (window.app && window.app.showWallEntranceMessage) {
          setTimeout(() => window.app.showWallEntranceMessage(toWall), 450);
        }
      }
      window.gameState.save();
    }

    const oldView = document.getElementById(`wall-view-${fromWall}`);
    const newView = document.getElementById(`wall-view-${toWall}`);

    if (window.soundEngine) window.soundEngine.playWhoosh();

    document.querySelectorAll('.wall-nav-dot').forEach((dot, idx) => {
      dot.classList.toggle('active', idx + 1 === this.currentWall);
    });

    if (oldView && newView && fromWall !== toWall) {
      for (let i = 1; i <= this.totalWalls; i++) {
        if (i !== fromWall && i !== toWall) {
          const v = document.getElementById(`wall-view-${i}`);
          if (v) v.className = 'wall-scene';
        }
      }

      const enterClass = direction === 'right' ? 'slide-enter-from-right' : 'slide-enter-from-left';
      const exitClass = direction === 'right' ? 'slide-exit-left' : 'slide-exit-right';

      newView.style.transition = 'none';
      newView.className = `wall-scene ${enterClass}`;
      void newView.offsetWidth;

      newView.style.transition = '';
      oldView.style.transition = '';

      requestAnimationFrame(() => {
        oldView.className = `wall-scene ${exitClass}`;
        newView.className = 'wall-scene active';
      });

      setTimeout(() => {
        oldView.className = 'wall-scene';
        newView.className = 'wall-scene active';
        this.isTransitioning = false;
      }, 540);
    } else if (newView) {
      newView.className = 'wall-scene active';
      this.isTransitioning = false;
    } else {
      this.isTransitioning = false;
    }

    if (window.app) window.app.updateHUD();
  }

  nextWall() {
    this.setWall(this.currentWall + 1, 'right');
  }

  prevWall() {
    this.setWall(this.currentWall - 1, 'left');
  }

  updateRoomVisuals() {}
}

window.vintageRoomEngine = new VintageRoomEngine();
