// ========================================
// GLOBAL STATE
// ========================================
let currentScene = 1;
const totalScenes = 4;
let isTransitioning = false;
let fireworksActive = false;
let particlesCanvas, particlesCtx;
let fireworksCanvas, fireworksCtx;
let particles = [];
let fireworks = [];

// ========================================
// PARTICLE CLASS FOR FLOATING PARTICLES
// ========================================
class Particle {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = Math.random() * window.innerWidth;
    this.y = Math.random() * window.innerHeight;
    this.size = Math.random() * 3 + 1;
    this.speedX = Math.random() * 0.5 - 0.25;
    this.speedY = Math.random() * 0.5 - 0.25;
    this.opacity = Math.random() * 0.5 + 0.3;
    this.pulseSpeed = Math.random() * 0.02 + 0.01;
    this.pulsePhase = Math.random() * Math.PI * 2;
  }

  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    this.pulsePhase += this.pulseSpeed;

    // Wrap around screen
    if (this.x < 0) this.x = window.innerWidth;
    if (this.x > window.innerWidth) this.x = 0;
    if (this.y < 0) this.y = window.innerHeight;
    if (this.y > window.innerHeight) this.y = 0;
  }

  draw(ctx) {
    const pulse = Math.sin(this.pulsePhase) * 0.3 + 0.7;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size * pulse, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 215, 0, ${this.opacity * pulse})`;
    ctx.shadowBlur = 10;
    ctx.shadowColor = "rgba(255, 215, 0, 0.8)";
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

// ========================================
// FIREWORK CLASS
// ========================================
class Firework {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.particles = [];
    this.createParticles();
  }

  createParticles() {
    const particleCount = 30 + Math.random() * 20;
    const colors = ["#FFD700", "#FFA500", "#FFFFFF", "#FFE4B5"];
    const color = colors[Math.floor(Math.random() * colors.length)];

    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.PI * 2 * i) / particleCount;
      const velocity = 2 + Math.random() * 3;
      this.particles.push({
        x: this.x,
        y: this.y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        alpha: 1,
        color: color,
        size: Math.random() * 3 + 1,
      });
    }
  }

  update() {
    this.particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.1; // gravity
      p.vx *= 0.98; // friction
      p.vy *= 0.98;
      p.alpha -= 0.015;
    });

    this.particles = this.particles.filter((p) => p.alpha > 0);
  }

  draw(ctx) {
    this.particles.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.shadowBlur = 5;
      ctx.shadowColor = p.color;
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }

  isDead() {
    return this.particles.length === 0;
  }
}

// ========================================
// INITIALIZE PARTICLES
// ========================================
function initParticles() {
  particlesCanvas = document.getElementById("particles");
  particlesCtx = particlesCanvas.getContext("2d");

  resizeCanvas();

  // Create particles
  const particleCount = window.innerWidth < 768 ? 50 : 100;
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  animateParticles();
}

// ========================================
// ANIMATE FLOATING PARTICLES
// ========================================
function animateParticles() {
  particlesCtx.clearRect(0, 0, particlesCanvas.width, particlesCanvas.height);

  particles.forEach((particle) => {
    particle.update();
    particle.draw(particlesCtx);
  });

  requestAnimationFrame(animateParticles);
}

// ========================================
// INITIALIZE FIREWORKS
// ========================================
function initFireworks() {
  fireworksCanvas = document.getElementById("fireworks");
  fireworksCtx = fireworksCanvas.getContext("2d");
  fireworksCanvas.width = window.innerWidth;
  fireworksCanvas.height = window.innerHeight;
}

// ========================================
// LAUNCH FIREWORKS
// ========================================
function launchFirework() {
  if (!fireworksActive) return;

  const x = Math.random() * window.innerWidth;
  const y = Math.random() * (window.innerHeight * 0.6);

  fireworks.push(new Firework(x, y));
}

// ========================================
// ANIMATE FIREWORKS
// ========================================
function animateFireworks() {
  if (!fireworksActive) {
    fireworksCtx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
    return;
  }

  fireworksCtx.fillStyle = "rgba(0, 0, 0, 0.1)";
  fireworksCtx.fillRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);

  fireworks.forEach((fw, index) => {
    fw.update();
    fw.draw(fireworksCtx);

    if (fw.isDead()) {
      fireworks.splice(index, 1);
    }
  });

  requestAnimationFrame(animateFireworks);
}

// ========================================
// START FIREWORKS (Scene 3)
// ========================================
function startFireworks() {
  fireworksActive = true;
  animateFireworks();

  // Launch fireworks at intervals
  const fireworkInterval = setInterval(() => {
    if (!fireworksActive) {
      clearInterval(fireworkInterval);
      return;
    }
    launchFirework();
  }, 400);

  // Store interval for cleanup
  window.fireworkInterval = fireworkInterval;
}

// ========================================
// STOP FIREWORKS
// ========================================
function stopFireworks() {
  fireworksActive = false;
  fireworks = [];
  if (window.fireworkInterval) {
    clearInterval(window.fireworkInterval);
  }
}

// ========================================
// RESIZE CANVAS
// ========================================
function resizeCanvas() {
  if (particlesCanvas) {
    particlesCanvas.width = window.innerWidth;
    particlesCanvas.height = window.innerHeight;
  }
  if (fireworksCanvas) {
    fireworksCanvas.width = window.innerWidth;
    fireworksCanvas.height = window.innerHeight;
  }
}

// ========================================
// SCENE TRANSITION
// ========================================
function goToScene(sceneNumber) {
  if (isTransitioning || sceneNumber < 1 || sceneNumber > totalScenes) return;

  isTransitioning = true;

  const currentSceneEl = document.getElementById(`scene${currentScene}`);
  const nextSceneEl = document.getElementById(`scene${sceneNumber}`);

  // Auto-play music when moving from scene 1 to scene 2
  if (currentScene === 1 && sceneNumber === 2) {
    const bgMusic = document.getElementById("bgMusic");
    const audioBtn = document.getElementById("audioBtn");
    const playIcon = audioBtn.querySelector(".play-icon");
    const pauseIcon = audioBtn.querySelector(".pause-icon");

    bgMusic.play().catch((err) => {
      console.log("Auto-play blocked:", err);
    });
    playIcon.classList.add("hidden");
    pauseIcon.classList.remove("hidden");
  }

  // Exit current scene
  currentSceneEl.classList.add("exit");
  currentSceneEl.classList.remove("active");

  // Handle scene-specific logic
  if (currentScene === 3) {
    stopFireworks();
  }

  setTimeout(() => {
    currentSceneEl.classList.remove("exit");

    // Enter next scene
    nextSceneEl.classList.add("active");
    currentScene = sceneNumber;

    // Trigger scene-specific animations
    if (sceneNumber === 3) {
      setTimeout(() => {
        startFireworks();
      }, 500);
    }

    isTransitioning = false;
  }, 600);
}

// ========================================
// AUDIO CONTROL
// ========================================
function setupAudioControl() {
  const audioBtn = document.getElementById("audioBtn");
  const bgMusic = document.getElementById("bgMusic");
  const playIcon = audioBtn.querySelector(".play-icon");
  const pauseIcon = audioBtn.querySelector(".pause-icon");

  audioBtn.addEventListener("click", () => {
    if (bgMusic.paused) {
      bgMusic.play();
      playIcon.classList.add("hidden");
      pauseIcon.classList.remove("hidden");
    } else {
      bgMusic.pause();
      playIcon.classList.remove("hidden");
      pauseIcon.classList.add("hidden");
    }
  });
}

// ========================================
// TAP/CLICK TO PROGRESS
// ========================================
function setupSceneProgression() {
  const scenes = document.querySelectorAll(".scene");

  scenes.forEach((scene, index) => {
    const sceneNumber = index + 1;
    const tapHint = scene.querySelector(".tap-hint");

    if (tapHint) {
      tapHint.addEventListener("click", (e) => {
        e.stopPropagation();
        if (sceneNumber < totalScenes) {
          goToScene(sceneNumber + 1);
        }
      });
    }

    // Also allow tapping anywhere on the scene (except on Scene 4)
    if (sceneNumber < totalScenes) {
      scene.addEventListener("click", (e) => {
        // Only if clicking on the scene itself, not on buttons
        if (
          e.target === scene ||
          e.target.classList.contains("scene-content")
        ) {
          goToScene(sceneNumber + 1);
        }
      });
    }
  });
}

// ========================================
// INITIALIZATION
// ========================================
window.addEventListener("load", () => {
  initParticles();
  initFireworks();
  setupAudioControl();
  setupSceneProgression();
});

// ========================================
// WINDOW RESIZE
// ========================================
window.addEventListener("resize", () => {
  resizeCanvas();
});

// ========================================
// PREVENT CONTEXT MENU (for better mobile UX)
// ========================================
document.addEventListener("contextmenu", (e) => {
  e.preventDefault();
});
