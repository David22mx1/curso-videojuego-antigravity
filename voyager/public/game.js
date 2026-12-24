/**
 * VOYAGER - Core Game Engine
 * Role: Lead Game Developer (Agent A)
 * Tech Stack: HTML5 Canvas, Vanilla JavaScript
 */

(function () {
  'use strict';

  // Global Bridge
  window.Voyager = window.Voyager || {};

  // State Enum
  const STATES = {
    START: 'START',
    PLAYING: 'PLAYING',
    FAIL: 'FAIL',
    WIN: 'WIN',
    LEADERBOARD: 'LEADERBOARD'
  };

  // Gameplay Constants
  const BASE_SPEED = 2.5; // pixels per frame
  const BOOST_MULTIPLIER = 2.0; // SHIFT
  const BRAKE_MULTIPLIER = 0.5; // Z
  const STAR_COLLECT_RADIUS = 22; // collision radius

  // Level Durations: Level 1 has 30s, shrinking down to Level 12 with 15s.
  const LEVEL_DURATIONS = [
    30.0, 28.5, 27.0, 25.5, 24.0, 22.5,
    21.0, 19.5, 18.0, 17.0, 16.0, 15.0
  ];

  // 12 Zodiac Constellations (Aries through Pisces)
  const CONSTELLATIONS = [
    {
      name: 'Aries',
      latin: 'The Ram',
      stars: [
        { name: 'Hamal', x: 240, y: 340 },
        { name: 'Sheratan', x: 380, y: 280 },
        { name: 'Mesarthim', x: 480, y: 250 },
        { name: '41 Arietis', x: 600, y: 220 }
      ]
    },
    {
      name: 'Taurus',
      latin: 'The Bull',
      stars: [
        { name: 'Elnath', x: 220, y: 180 },
        { name: 'Tianguan', x: 280, y: 350 },
        { name: 'Aldebaran', x: 420, y: 320 },
        { name: 'Hyadum I', x: 500, y: 270 },
        { name: 'Ain', x: 490, y: 210 },
        { name: 'Pleiades', x: 630, y: 190 }
      ]
    },
    {
      name: 'Gemini',
      latin: 'The Twins',
      stars: [
        { name: 'Castor', x: 220, y: 160 },
        { name: 'Pollux', x: 280, y: 200 },
        { name: 'Wasat', x: 380, y: 280 },
        { name: 'Mekbuda', x: 460, y: 380 },
        { name: 'Alhena', x: 560, y: 440 },
        { name: 'Mebsuta', x: 400, y: 210 },
        { name: 'Tejat', x: 500, y: 270 },
        { name: 'Propus', x: 600, y: 320 }
      ]
    },
    {
      name: 'Cancer',
      latin: 'The Crab',
      stars: [
        { name: 'Tegmine', x: 280, y: 420 },
        { name: 'Asellus Australis', x: 400, y: 310 },
        { name: 'Asellus Borealis', x: 410, y: 210 },
        { name: 'Acubens', x: 530, y: 370 },
        { name: 'Altarf', x: 340, y: 460 }
      ]
    },
    {
      name: 'Leo',
      latin: 'The Lion',
      stars: [
        { name: 'Denebola', x: 170, y: 310 },
        { name: 'Chertan', x: 260, y: 360 },
        { name: 'Zosma', x: 300, y: 230 },
        { name: 'Algieba', x: 430, y: 190 },
        { name: 'Adhafera', x: 490, y: 140 },
        { name: 'Rasalas', x: 560, y: 160 },
        { name: 'Regulus', x: 530, y: 380 }
      ]
    },
    {
      name: 'Virgo',
      latin: 'The Maiden',
      stars: [
        { name: 'Zavijava', x: 190, y: 190 },
        { name: 'Zaniah', x: 270, y: 250 },
        { name: 'Porrima', x: 360, y: 280 },
        { name: 'Spica', x: 480, y: 430 },
        { name: 'Heze', x: 550, y: 340 },
        { name: 'Vindemiatrix', x: 450, y: 180 },
        { name: 'Syrma', x: 630, y: 380 }
      ]
    },
    {
      name: 'Libra',
      latin: 'The Scales',
      stars: [
        { name: 'Zubenelgenubi', x: 230, y: 340 },
        { name: 'Zubeneschamali', x: 390, y: 170 },
        { name: 'Zubenelhakrabi', x: 540, y: 260 },
        { name: 'Brachium', x: 430, y: 430 },
        { name: 'Alpha Librae', x: 230, y: 340 }
      ]
    },
    {
      name: 'Scorpio',
      latin: 'The Scorpion',
      stars: [
        { name: 'Graffias', x: 210, y: 170 },
        { name: 'Dschubba', x: 190, y: 230 },
        { name: 'Pi Scorpii', x: 180, y: 290 },
        { name: 'Antares', x: 290, y: 260 },
        { name: 'Larawag', x: 380, y: 320 },
        { name: 'Sargas', x: 440, y: 420 },
        { name: 'Shaula', x: 550, y: 430 },
        { name: 'Lesath', x: 580, y: 370 }
      ]
    },
    {
      name: 'Sagittarius',
      latin: 'The Archer',
      stars: [
        { name: 'Alnasl', x: 180, y: 340 },
        { name: 'Kaus Media', x: 290, y: 320 },
        { name: 'Kaus Borealis', x: 350, y: 220 },
        { name: 'Nunki', x: 480, y: 190 },
        { name: 'Ascella', x: 530, y: 320 },
        { name: 'Kaus Australis', x: 280, y: 410 },
        { name: 'Kaus Media', x: 290, y: 320 }
      ]
    },
    {
      name: 'Capricorn',
      latin: 'The Sea-Goat',
      stars: [
        { name: 'Algedi', x: 210, y: 210 },
        { name: 'Dabih', x: 260, y: 260 },
        { name: 'Omega Cap', x: 380, y: 410 },
        { name: 'Zeta Cap', x: 500, y: 380 },
        { name: 'Nashira', x: 580, y: 280 },
        { name: 'Deneb Algedi', x: 620, y: 230 },
        { name: 'Algedi', x: 210, y: 210 }
      ]
    },
    {
      name: 'Aquarius',
      latin: 'The Water-Bearer',
      stars: [
        { name: 'Sadalmelik', x: 230, y: 210 },
        { name: 'Sadalsuud', x: 330, y: 170 },
        { name: 'Ancha', x: 410, y: 260 },
        { name: 'Hydor', x: 480, y: 350 },
        { name: 'Skat', x: 580, y: 430 },
        { name: 'Situla', x: 640, y: 370 }
      ]
    },
    {
      name: 'Pisces',
      latin: 'The Fishes',
      stars: [
        { name: 'Western Fish', x: 180, y: 190 },
        { name: 'Torcular', x: 250, y: 270 },
        { name: 'Linteum', x: 330, y: 350 },
        { name: 'Alrescha', x: 410, y: 420 },
        { name: 'Fumalsamakah', x: 490, y: 340 },
        { name: 'Revati', x: 560, y: 250 },
        { name: 'Eastern Fish', x: 630, y: 180 }
      ]
    }
  ];

  // Game Engine State
  let canvas, ctx;
  let animationFrameId = null;
  let lastTime = 0;

  let currentLevel = 0;
  let score = 0;
  let timeLeft = 30.0;
  let nextStarIndex = 0;
  let connectedStars = [];
  let particles = [];
  let starfield = [];

  // Ship Model
  const ship = {
    x: 400,
    y: 300,
    radius: 12,
    angle: -Math.PI / 2,
    thrusting: false,
    boosting: false,
    braking: false
  };

  // Input Tracking
  const keys = {};

  // Initialize Canvas and Engine
  function initEngine() {
    canvas = document.getElementById('game-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');

    generateStarfield(120);
    bindInputs();
    bindOverlayButtons();

    // Default bridge state
    setGameState(STATES.START);
  }

  // Create deep space background stars
  function generateStarfield(count) {
    starfield = [];
    for (let i = 0; i < count; i++) {
      starfield.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 1.8 + 0.6,
        alpha: Math.random() * 0.8 + 0.2,
        twinkleSpeed: Math.random() * 0.03 + 0.01
      });
    }
  }

  // Keyboard Event Handlers
  function bindInputs() {
    window.addEventListener('keydown', function (e) {
      keys[e.code] = true;

      // Start or restart game with Enter key from START or FAIL screen
      if (e.code === 'Enter' || e.key === 'Enter') {
        if (window.Voyager.state === STATES.START || window.Voyager.state === STATES.FAIL) {
          e.preventDefault();
          startNewGame();
          return;
        }
      }

      // Developer shortcut: SHIFT + D triggers WIN state from active gameplay
      if ((e.code === 'KeyD' || e.key === 'D' || e.key === 'd') && e.shiftKey) {
        if (window.Voyager.state === STATES.PLAYING) {
          e.preventDefault();
          // Give player a score so they can record it in the leaderboard
          score = Math.max(score, 14200);
          setGameState(STATES.WIN);
        }
      }

      // Prevent window scrolling with Arrow keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', function (e) {
      keys[e.code] = false;
    });
  }

  // Overlay Buttons Wiring
  function bindOverlayButtons() {
    const startBtn = document.getElementById('start-btn');
    if (startBtn) {
      startBtn.addEventListener('click', function () {
        startNewGame();
      });
    }

    const retryBtn = document.getElementById('retry-btn');
    if (retryBtn) {
      retryBtn.addEventListener('click', function () {
        startNewGame();
      });
    }

    const winContinueBtn = document.getElementById('win-continue-btn');
    if (winContinueBtn) {
      winContinueBtn.addEventListener('click', function () {
        setGameState(STATES.LEADERBOARD);
        stopGameLoop();
        if (window.Voyager && typeof window.Voyager.showLeaderboard === 'function') {
          window.Voyager.showLeaderboard(score);
        }
      });
    }

    const restartBtn = document.getElementById('restart-btn');
    if (restartBtn) {
      restartBtn.addEventListener('click', function () {
        if (window.Voyager && typeof window.Voyager.resetGame === 'function') {
          window.Voyager.resetGame();
        } else {
          startNewGame();
        }
      });
    }
  }

  // State Transition Manager
  function setGameState(newState) {
    window.Voyager.state = newState;

    const overlays = {
      [STATES.START]: document.getElementById('start-screen'),
      [STATES.FAIL]: document.getElementById('fail-screen'),
      [STATES.WIN]: document.getElementById('win-screen'),
      [STATES.LEADERBOARD]: document.getElementById('leaderboard-screen')
    };

    // Hide all overlays
    Object.values(overlays).forEach(function (el) {
      if (el) {
        el.classList.remove('active');
        el.style.display = '';
      }
    });

    // Show matching overlay
    if (overlays[newState]) {
      overlays[newState].classList.add('active');
      overlays[newState].style.display = '';
    }

    if (newState === STATES.FAIL) {
      const failScoreVal = document.getElementById('fail-score-val');
      if (failScoreVal) failScoreVal.textContent = score;
    } else if (newState === STATES.WIN) {
      const winScoreVal = document.getElementById('win-score-val');
      if (winScoreVal) winScoreVal.textContent = score;
    }
  }

  // Start / Reset Game
  function startNewGame() {
    currentLevel = 0;
    score = 0;
    setupLevel(currentLevel);
    setGameState(STATES.PLAYING);
    lastTime = performance.now();
    startGameLoop();
  }

  // Global Bridge: resetGame
  window.Voyager.resetGame = function () {
    startNewGame();
  };

  // Setup Constellation Level
  function setupLevel(levelIdx) {
    currentLevel = levelIdx;
    timeLeft = LEVEL_DURATIONS[currentLevel] || 15.0;
    nextStarIndex = 0;
    connectedStars = [];
    particles = [];

    const constellation = CONSTELLATIONS[currentLevel];
    // Position ship near first star or center
    if (constellation && constellation.stars.length > 0) {
      const firstStar = constellation.stars[0];
      ship.x = Math.max(30, Math.min(canvas.width - 30, firstStar.x - 60));
      ship.y = Math.max(30, Math.min(canvas.height - 30, firstStar.y + 40));
    } else {
      ship.x = canvas.width / 2;
      ship.y = canvas.height / 2;
    }
  }

  // Core Game Loop
  function startGameLoop() {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
    }
    lastTime = performance.now();
    animationFrameId = requestAnimationFrame(gameLoop);
  }

  function stopGameLoop() {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  }

  function gameLoop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    if (window.Voyager.state === STATES.PLAYING) {
      update(dt);
      render();
      animationFrameId = requestAnimationFrame(gameLoop);
    } else {
      render();
    }
  }

  // Update Game Logic
  function update(dt) {
    // 1. Timer Countdown
    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      setGameState(STATES.FAIL);
      return;
    }

    // 2. "8-Way Direct" Ship Physics
    let dx = 0;
    let dy = 0;

    if (keys['ArrowUp']) dy -= 1;
    if (keys['ArrowDown']) dy += 1;
    if (keys['ArrowLeft']) dx -= 1;
    if (keys['ArrowRight']) dx += 1;

    // Normalization for diagonal travel
    if (dx !== 0 && dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
    }

    // Multipliers
    const isBoosting = !!(keys['ShiftLeft'] || keys['ShiftRight'] || keys['Shift']);
    const isBraking = !!(keys['KeyZ'] || keys['z'] || keys['Z']);

    let speedMultiplier = 1.0;
    if (isBoosting) speedMultiplier *= BOOST_MULTIPLIER;
    if (isBraking) speedMultiplier *= BRAKE_MULTIPLIER;

    const currentSpeed = BASE_SPEED * speedMultiplier;

    ship.thrusting = (dx !== 0 || dy !== 0);
    ship.boosting = isBoosting;
    ship.braking = isBraking;

    if (ship.thrusting) {
      ship.x += dx * currentSpeed;
      ship.y += dy * currentSpeed;
      // Ship automatically rotates to face its current direction of travel
      ship.angle = Math.atan2(dy, dx);

      // Thruster exhaust particles
      if (Math.random() < 0.45) {
        createThrusterParticle();
      }
    }

    // Keep ship within canvas boundaries
    ship.x = Math.max(ship.radius, Math.min(canvas.width - ship.radius, ship.x));
    ship.y = Math.max(ship.radius, Math.min(canvas.height - ship.radius, ship.y));

    // 3. Constellation Trace Collision
    const constellation = CONSTELLATIONS[currentLevel];
    if (constellation && nextStarIndex < constellation.stars.length) {
      const targetStar = constellation.stars[nextStarIndex];
      const dist = Math.hypot(ship.x - targetStar.x, ship.y - targetStar.y);

      if (dist <= STAR_COLLECT_RADIUS) {
        // Connect star
        connectedStars.push(targetStar);
        score += 150;
        createStarBurstParticles(targetStar.x, targetStar.y);
        nextStarIndex++;

        // Check level completion
        if (nextStarIndex >= constellation.stars.length) {
          // Bonus points for remaining time
          score += Math.round(timeLeft * 100);

          if (currentLevel < CONSTELLATIONS.length - 1) {
            setupLevel(currentLevel + 1);
          } else {
            // Completed all 12 constellations!
            setGameState(STATES.WIN);
          }
        }
      }
    }

    // 4. Update Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= dt;
      p.alpha = Math.max(0, p.life / p.maxLife);
      if (p.life <= 0) {
        particles.splice(i, 1);
      }
    }
  }

  // Particle Effects
  function createThrusterParticle() {
    const backAngle = ship.angle + Math.PI;
    const offsetDist = 14;
    const px = ship.x + Math.cos(backAngle) * offsetDist;
    const py = ship.y + Math.sin(backAngle) * offsetDist;
    const spread = (Math.random() - 0.5) * 0.6;

    particles.push({
      x: px,
      y: py,
      vx: Math.cos(backAngle + spread) * (Math.random() * 1.5 + 1.0),
      vy: Math.sin(backAngle + spread) * (Math.random() * 1.5 + 1.0),
      color: ship.boosting ? '#00f3ff' : (ship.braking ? '#ff9900' : '#ff007f'),
      size: ship.boosting ? 3.5 : 2.2,
      life: 0.35,
      maxLife: 0.35,
      alpha: 1.0
    });
  }

  function createStarBurstParticles(x, y) {
    for (let i = 0; i < 24; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 3.5 + 1.2;
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: i % 2 === 0 ? '#39ff14' : '#00f3ff',
        size: Math.random() * 3 + 1.5,
        life: 0.7,
        maxLife: 0.7,
        alpha: 1.0
      });
    }
  }

  // Render Scene
  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    renderStarfield();
    renderConstellation();
    renderParticles();
    renderShip();
    renderHUD();
  }

  // Draw background stars with twinkling
  function renderStarfield() {
    const time = performance.now() * 0.001;
    for (let i = 0; i < starfield.length; i++) {
      const s = starfield[i];
      const flicker = Math.sin(time * 3 + i) * 0.25;
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.1, s.alpha + flicker)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Render Constellation Dotted Guides, Solid Neon Connectors, and Target Indicator
  function renderConstellation() {
    const constellation = CONSTELLATIONS[currentLevel];
    if (!constellation) return;

    const stars = constellation.stars;

    // 1. Dotted guide lines between uncollected stars
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    for (let i = 0; i < stars.length; i++) {
      if (i === 0) {
        ctx.moveTo(stars[i].x, stars[i].y);
      } else {
        ctx.lineTo(stars[i].x, stars[i].y);
      }
    }
    ctx.stroke();
    ctx.restore();

    // 2. Solid Neon Connected Lines
    if (connectedStars.length > 1) {
      ctx.save();
      ctx.strokeStyle = '#00f3ff';
      ctx.shadowColor = '#00f3ff';
      ctx.shadowBlur = 12;
      ctx.lineWidth = 3;
      ctx.setLineDash([]); // solid line
      ctx.beginPath();
      for (let i = 0; i < connectedStars.length; i++) {
        if (i === 0) {
          ctx.moveTo(connectedStars[i].x, connectedStars[i].y);
        } else {
          ctx.lineTo(connectedStars[i].x, connectedStars[i].y);
        }
      }
      ctx.stroke();

      // Outer glow line
      ctx.strokeStyle = 'rgba(57, 255, 20, 0.4)';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.restore();
    }

    // 3. Render Stars
    const time = performance.now() * 0.005;
    for (let i = 0; i < stars.length; i++) {
      const star = stars[i];
      const isConnected = i < connectedStars.length;
      const isNextTarget = i === nextStarIndex;

      if (isConnected) {
        // Connected Star (Vibrant Green & Cyan Neon)
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#39ff14';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(star.x, star.y, 5.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#39ff14';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(star.x, star.y, 8.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (isNextTarget) {
        // Target Star: Pulsating radar reticle
        const pulse = Math.sin(time * 2) * 4;
        ctx.save();
        ctx.shadowColor = '#ff007f';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#ff007f';
        ctx.beginPath();
        ctx.arc(star.x, star.y, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Pulsating Target Ring
        ctx.strokeStyle = '#00f3ff';
        ctx.lineWidth = 2;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.arc(star.x, star.y, 14 + pulse, 0, Math.PI * 2);
        ctx.stroke();

        // Target Label
        ctx.fillStyle = '#00f3ff';
        ctx.font = '9px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('NEXT', star.x, star.y - 20 - pulse);
        ctx.restore();
      } else {
        // Inactive future star
        ctx.save();
        ctx.fillStyle = '#8395a7';
        ctx.beginPath();
        ctx.arc(star.x, star.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Star Name Label
      ctx.save();
      ctx.fillStyle = isConnected ? '#39ff14' : (isNextTarget ? '#00f3ff' : '#576574');
      ctx.font = '10px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(star.name, star.x, star.y + 18);
      ctx.restore();
    }
  }

  // Render Spacecraft
  function renderShip() {
    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.angle);

    // Ship Hull (Neon Retro Vector Fighter)
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#0a1428';
    ctx.strokeStyle = '#00f3ff';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(14, 0);       // Nose
    ctx.lineTo(-11, -9);     // Left wing tip
    ctx.lineTo(-6, -3);      // Left engine recess
    ctx.lineTo(-8, 0);       // Center exhaust
    ctx.lineTo(-6, 3);       // Right engine recess
    ctx.lineTo(-11, 9);      // Right wing tip
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cockpit Canopy
    ctx.fillStyle = '#39ff14';
    ctx.beginPath();
    ctx.ellipse(1, 0, 4, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Engine Exhaust Flame when thrusting
    if (ship.thrusting) {
      const flameLength = ship.boosting ? (Math.random() * 8 + 14) : (Math.random() * 5 + 8);
      ctx.fillStyle = ship.boosting ? '#00f3ff' : (ship.braking ? '#ff9900' : '#ff007f');
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 12;

      ctx.beginPath();
      ctx.moveTo(-8, -4);
      ctx.lineTo(-8 - flameLength, 0);
      ctx.lineTo(-8, 4);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  // Render Particles
  function renderParticles() {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      ctx.save();
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Render Heads-Up Display (HUD)
  function renderHUD() {
    const constellation = CONSTELLATIONS[currentLevel];
    const constName = constellation ? constellation.name.toUpperCase() : 'UNKNOWN';

    ctx.save();
    ctx.font = '11px "Press Start 2P", monospace';

    // Level & Constellation Name (Top Left)
    ctx.fillStyle = '#00f3ff';
    ctx.shadowColor = 'rgba(0, 243, 255, 0.6)';
    ctx.shadowBlur = 8;
    ctx.textAlign = 'left';
    ctx.fillText(`LVL ${currentLevel + 1}/12: ${constName}`, 18, 28);

    // Star Connection Progress (Below Constellation)
    const totalStars = constellation ? constellation.stars.length : 0;
    ctx.fillStyle = '#c8d6e5';
    ctx.font = '10px "Courier New", monospace';
    ctx.fillText(`Connected Stars: ${connectedStars.length} / ${totalStars}`, 18, 48);

    // Score (Top Center)
    ctx.font = '11px "Press Start 2P", monospace';
    ctx.fillStyle = '#ffcc00';
    ctx.shadowColor = 'rgba(255, 204, 0, 0.6)';
    ctx.shadowBlur = 8;
    ctx.textAlign = 'center';
    ctx.fillText(`SCORE: ${score}`, canvas.width / 2, 28);

    // Time Remaining (Top Right)
    ctx.textAlign = 'right';
    if (timeLeft <= 5.0) {
      ctx.fillStyle = '#ff0055';
      ctx.shadowColor = 'rgba(255, 0, 85, 0.8)';
    } else {
      ctx.fillStyle = '#39ff14';
      ctx.shadowColor = 'rgba(57, 255, 20, 0.6)';
    }
    ctx.shadowBlur = 8;
    ctx.fillText(`TIME: ${timeLeft.toFixed(1)}s`, canvas.width - 18, 28);

    // Speed indicator / Controls Helper (Bottom)
    ctx.font = '9px "Press Start 2P", monospace';
    ctx.fillStyle = 'rgba(200, 214, 229, 0.45)';
    ctx.shadowBlur = 0;
    ctx.textAlign = 'center';
    let statusText = 'ARROWS: THRUST | SHIFT: BOOST | Z: BRAKE';
    if (ship.boosting) {
      statusText = '>> WARP BOOST ACTIVE (2.0X) <<';
      ctx.fillStyle = '#00f3ff';
    } else if (ship.braking) {
      statusText = '-- RETRO BRAKES ENGAGED (0.5X) --';
      ctx.fillStyle = '#ff9900';
    }
    ctx.fillText(statusText, canvas.width / 2, canvas.height - 14);

    ctx.restore();
  }

  // Initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEngine);
  } else {
    initEngine();
  }

})();
