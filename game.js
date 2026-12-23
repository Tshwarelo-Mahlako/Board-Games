const piecesPerPlayer = 12;
const gameVariant = '12-piece';
const pieceName = 'cow';

const positions = [
  [0, 0], [0, 3], [0, 6], [3, 6], [6, 6], [6, 3], [6, 0], [3, 0],
  [1, 1], [1, 3], [1, 5], [3, 5], [5, 5], [5, 3], [5, 1], [3, 1],
  [2, 2], [2, 3], [2, 4], [3, 4], [4, 4], [4, 3], [4, 2], [3, 2]
];

const ringMills = [[0, 1, 2], [2, 3, 4], [4, 5, 6], [6, 7, 0]];
const mills = [];
for (let ring = 0; ring < 3; ring++) {
  for (const [a, b, c] of ringMills) mills.push([ring * 8 + a, ring * 8 + b, ring * 8 + c]);
}
for (const point of [1, 3, 5, 7]) mills.push([point, point + 8, point + 16]);
for (const point of [0, 2, 4, 6]) mills.push([point, point + 8, point + 16]);

const neighbors = positions.map(() => new Set());
for (let ring = 0; ring < 3; ring++) {
  for (let point = 0; point < 8; point++) {
    const here = ring * 8 + point;
    neighbors[here].add(ring * 8 + (point + 1) % 8);
    neighbors[here].add(ring * 8 + (point + 7) % 8);
  }
}
for (const point of [1, 3, 5, 7]) {
  neighbors[point].add(point + 8);
  neighbors[point + 8].add(point);
  neighbors[point + 8].add(point + 16);
  neighbors[point + 16].add(point + 8);
}
for (const point of [0, 2, 4, 6]) {
  neighbors[point].add(point + 8);
  neighbors[point + 8].add(point);
  neighbors[point + 8].add(point + 16);
  neighbors[point + 16].add(point + 8);
}

const other = { red: 'blue', blue: 'red' };
const boardRows = 6;
const state = {
  board: Array(positions.length).fill(null),
  placed: { red: 0, blue: 0 },
  current: 'red',
  selected: null,
  pendingCapture: false,
  winner: null,
  turns: 0,
  lastMove: null
};

// ----------------------------------------------------
// Sound Synthesizer (Web Audio API)
// ----------------------------------------------------
let soundEnabled = true;
let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playSound(type) {
  if (!soundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (type === 'place') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.08);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === 'capture') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.14);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);
    } else if (type === 'mill') {
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.18, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.25);
      });
    } else if (type === 'victory') {
      [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.11);
        gain.gain.setValueAtTime(0.22, now + i * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.38);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.11);
        osc.stop(now + i * 0.11 + 0.38);
      });
    } else if (type === 'defeat') {
      [392.00, 349.23, 311.13, 261.63].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.14);
        gain.gain.setValueAtTime(0.18, now + i * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.32);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.14);
        osc.stop(now + i * 0.14 + 0.32);
      });
    }
  } catch (e) {
    // AudioContext blocked or unsupported
  }
}

// ----------------------------------------------------
// Match Clock & Confetti
// ----------------------------------------------------
let matchSeconds = 0;
let matchTimerInterval = null;

function startMatchTimer() {
  stopMatchTimer();
  matchSeconds = 0;
  updateTimerDisplay();
  matchTimerInterval = setInterval(() => {
    matchSeconds++;
    updateTimerDisplay();
  }, 1000);
}

function stopMatchTimer() {
  if (matchTimerInterval) {
    clearInterval(matchTimerInterval);
    matchTimerInterval = null;
  }
}

function updateTimerDisplay() {
  const el = document.querySelector('#timer-val');
  if (!el) return;
  const mins = Math.floor(matchSeconds / 60);
  const secs = matchSeconds % 60;
  el.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

let celebrationTriggered = false;

function drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius, color, rotation = 0, alpha = 1) {
  let rot = (Math.PI / 2) * 3 + rotation;
  let x = cx;
  let y = cy;
  const step = Math.PI / spikes;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < spikes; i++) {
    x = cx + Math.cos(rot) * outerRadius;
    y = cy + Math.sin(rot) * outerRadius;
    ctx.lineTo(x, y);
    rot += step;

    x = cx + Math.cos(rot) * innerRadius;
    y = cy + Math.sin(rot) * innerRadius;
    ctx.lineTo(x, y);
    rot += step;
  }
  ctx.lineTo(cx, cy - outerRadius);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.fill();
  ctx.restore();
}

function playFirecrackerPop() {
  if (!soundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Series of snappy crackle pops
    const popCount = 2 + Math.floor(Math.random() * 3);
    for (let p = 0; p < popCount; p++) {
      const popTime = now + p * 0.045 + Math.random() * 0.02;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420 + Math.random() * 260, popTime);
      osc.frequency.exponentialRampToValueAtTime(70, popTime + 0.045);
      gain.gain.setValueAtTime(0.18, popTime);
      gain.gain.exponentialRampToValueAtTime(0.001, popTime + 0.045);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(popTime);
      osc.stop(popTime + 0.045);
    }
  } catch (e) {}
}

let activeCelebrationAnimId = null;

function launchFirecrackersAndRedStars() {
  const canvas = document.querySelector('#confetti-canvas');
  if (!canvas) return;
  canvas.hidden = false;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  if (activeCelebrationAnimId) {
    cancelAnimationFrame(activeCelebrationAnimId);
    activeCelebrationAnimId = null;
  }

  const redStarColors = ['#ff0033', '#e50914', '#dc2626', '#ff2a40', '#ff4d6d', '#ff758f', '#ff1744', '#ffd700'];
  const firecrackerSparkColors = ['#ff3b30', '#ff9500', '#ffcc00', '#ff2d55', '#ffffff', '#ff6b6b'];

  const rockets = [];
  const stars = [];
  const sparks = [];

  function spawnRocket(xTargetRatio = 0.5, yTargetRatio = 0.35, launchDelay = 0) {
    const targetX = canvas.width * xTargetRatio + (Math.random() - 0.5) * 80;
    const targetY = canvas.height * yTargetRatio + (Math.random() - 0.5) * 60;
    const startX = targetX + (Math.random() - 0.5) * 160;
    const startY = canvas.height + 20;

    const flightTime = 38 + Math.floor(Math.random() * 12);
    const vx = (targetX - startX) / flightTime;
    const vy = (targetY - startY - 0.5 * 0.16 * flightTime * flightTime) / flightTime;

    rockets.push({
      x: startX,
      y: startY,
      vx: vx,
      vy: vy,
      targetY: targetY,
      delay: launchDelay,
      trail: [],
      exploded: false
    });
  }

  function explodeRocket(rocket) {
    playFirecrackerPop();
    const countStars = 40 + Math.floor(Math.random() * 20);
    const countSparks = 35 + Math.floor(Math.random() * 15);

    // Explode Red Stars
    for (let i = 0; i < countStars; i++) {
      const angle = (Math.PI * 2 * i) / countStars + (Math.random() - 0.5) * 0.35;
      const speed = Math.random() * 6.5 + 2.2;
      const radius = Math.random() * 7 + 6;
      stars.push({
        x: rocket.x,
        y: rocket.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        outerRadius: radius,
        innerRadius: radius * 0.45,
        color: redStarColors[Math.floor(Math.random() * redStarColors.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.22,
        alpha: 1,
        decay: Math.random() * 0.012 + 0.007,
        twinkleSpeed: Math.random() * 0.2 + 0.1,
        twinkleVal: Math.random() * Math.PI
      });
    }

    // Explode Firecracker Sparks & Embers
    for (let j = 0; j < countSparks; j++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 8 + 3;
      sparks.push({
        x: rocket.x,
        y: rocket.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1,
        color: firecrackerSparkColors[Math.floor(Math.random() * firecrackerSparkColors.length)],
        length: Math.random() * 5 + 3,
        alpha: 1,
        decay: Math.random() * 0.024 + 0.014
      });
    }
  }

  // Wave 1: Immediate launches from left & right flanks
  spawnRocket(0.32, 0.32, 0);
  spawnRocket(0.68, 0.32, 10);

  // Wave 2: Center firecracker popping right above the board
  spawnRocket(0.50, 0.26, 26);
  spawnRocket(0.24, 0.40, 38);
  spawnRocket(0.76, 0.40, 48);

  // Wave 3: Grand finale multi-burst
  spawnRocket(0.40, 0.22, 70);
  spawnRocket(0.60, 0.22, 78);
  spawnRocket(0.50, 0.36, 92);

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Process Rockets
    rockets.forEach(r => {
      if (r.exploded) return;
      if (r.delay > 0) {
        r.delay--;
        return;
      }

      r.trail.push({ x: r.x, y: r.y, alpha: 1 });
      if (r.trail.length > 7) r.trail.shift();

      r.vy += 0.16; // gravity
      r.x += r.vx;
      r.y += r.vy;

      // Draw fiery trail
      r.trail.forEach((t, idx) => {
        ctx.beginPath();
        ctx.arc(t.x, t.y, (idx + 1) * 0.7, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, ' + Math.floor(60 + idx * 25) + ', 40, ' + (t.alpha * 0.7) + ')';
        ctx.fill();
        t.alpha -= 0.12;
      });

      // Rocket glowing head
      ctx.beginPath();
      ctx.arc(r.x, r.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#fff4cc';
      ctx.shadowColor = '#ff2200';
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.shadowBlur = 0;

      if (r.vy >= 0 || r.y <= r.targetY) {
        r.exploded = true;
        explodeRocket(r);
      }
    });

    // 2. Process & Draw Red Stars
    for (let i = stars.length - 1; i >= 0; i--) {
      const s = stars[i];
      s.vx *= 0.985;
      s.vy *= 0.985;
      s.vy += 0.10; // gravity
      s.x += s.vx;
      s.y += s.vy;
      s.rotation += s.rotSpeed;
      s.alpha -= s.decay;
      s.twinkleVal += s.twinkleSpeed;

      const twinkleAlpha = s.alpha * (0.8 + 0.2 * Math.sin(s.twinkleVal));
      if (s.alpha <= 0) {
        stars.splice(i, 1);
      } else {
        drawStar(ctx, s.x, s.y, s.spikes, s.outerRadius, s.innerRadius, s.color, s.rotation, twinkleAlpha);
      }
    }

    // 3. Process & Draw Firecracker Sparks
    for (let j = sparks.length - 1; j >= 0; j--) {
      const sp = sparks[j];
      sp.vx *= 0.96;
      sp.vy *= 0.96;
      sp.vy += 0.12;
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.alpha -= sp.decay;

      if (sp.alpha <= 0) {
        sparks.splice(j, 1);
      } else {
        ctx.save();
        ctx.globalAlpha = Math.max(0, sp.alpha);
        ctx.strokeStyle = sp.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sp.x, sp.y);
        ctx.lineTo(sp.x - sp.vx * 0.7, sp.y - sp.vy * 0.7);
        ctx.stroke();
        ctx.restore();
      }
    }

    const allRocketsDone = rockets.every(r => r.exploded);
    if (!allRocketsDone || stars.length > 0 || sparks.length > 0) {
      activeCelebrationAnimId = requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      canvas.hidden = true;
      activeCelebrationAnimId = null;
    }
  }

  activeCelebrationAnimId = requestAnimationFrame(animate);
}

// Alias launchConfetti to launchFirecrackersAndRedStars
function launchConfetti() {
  launchFirecrackersAndRedStars();
}

// ----------------------------------------------------
// Game Modes & Tournament Infrastructure
// ----------------------------------------------------
let gameMode = 'ai'; // 'ai', 'tournament', 'local', or 'online'
let tournamentState = null;
let currentHistoryTab = 'matches';

// ----------------------------------------------------
// Player Identity (for player history across games)
// ----------------------------------------------------
const PLAYER_NAME_STORAGE_KEY = 'morabaraba_player_name';

function cleanPlayerName(value, fallback) {
  const name = String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, 24);
  return name || fallback;
}

function getSavedPlayerName() {
  return cleanPlayerName(localStorage.getItem(PLAYER_NAME_STORAGE_KEY), 'Player 1');
}

function savePlayerName(name) {
  const cleaned = cleanPlayerName(name, '');
  if (cleaned) localStorage.setItem(PLAYER_NAME_STORAGE_KEY, cleaned);
}

function getActivePlayerNames() {
  if (gameMode === 'ai') {
    return { red: getSavedPlayerName(), blue: 'Grandmaster AI' };
  }
  if (gameMode === 'local') {
    return {
      red: cleanPlayerName(document.querySelector('#local-red-name')?.value, 'Player 1'),
      blue: cleanPlayerName(document.querySelector('#local-blue-name')?.value, 'Player 2')
    };
  }
  if (gameMode === 'online') {
    const me = cleanPlayerName(onlineState.myName, 'You');
    const opponent = cleanPlayerName(onlineState.opponentName, 'Online opponent');
    return onlineState.myColor === 'blue'
      ? { red: opponent, blue: me }
      : { red: me, blue: opponent };
  }
  if (gameMode === 'tournament' && tournamentState) {
    const user = cleanPlayerName(tournamentState.userPlayer?.name, 'You');
    const match = typeof getActiveUserMatch === 'function' ? getActiveUserMatch() : null;
    const opponent = match ? (match.player1?.isUser ? match.player2 : match.player1) : null;
    return { red: user, blue: cleanPlayerName(opponent?.name, 'Tournament opponent') };
  }
  return { red: 'Red', blue: 'Blue' };
}

function buildPlayerResultEntries(names) {
  const resultFor = color => (state.winner === color ? 'win' : state.winner === other[color] ? 'loss' : 'draw');
  // AI and tournament opponents are simulated, so only save the human player.
  if (gameMode === 'ai' || gameMode === 'tournament') {
    return [{ name: names.red, result: resultFor('red'), opponent_name: names.blue }];
  }
  return [
    { name: names.red, result: resultFor('red'), opponent_name: names.blue },
    { name: names.blue, result: resultFor('blue'), opponent_name: names.red }
  ];
}

function refreshPlayerLabels() {
  if (gameMode === 'ai') {
    document.querySelector('#red-player-label').textContent = `${getSavedPlayerName()} (Red)`;
    document.querySelector('#blue-player-label').textContent = 'Grandmaster AI (Blue)';
  } else if (gameMode === 'local') {
    const names = getActivePlayerNames();
    document.querySelector('#red-player-label').textContent = names.red;
    document.querySelector('#blue-player-label').textContent = names.blue;
  }
}

function updatePlayerNamesBar(mode) {
  const bar = document.querySelector('#player-names-bar');
  if (!bar) return;
  const blueField = document.querySelector('#blue-name-field');
  const redInput = document.querySelector('#local-red-name');
  bar.style.display = mode === 'ai' || mode === 'local' ? 'inline-flex' : 'none';
  if (blueField) blueField.style.display = mode === 'ai' ? 'none' : 'inline-flex';
  if (redInput) {
    redInput.placeholder = mode === 'ai' ? 'Your name' : 'Player 1';
    if (!redInput.value) redInput.value = getSavedPlayerName();
  }
}

// International Competitors Pool
const WORLDWIDE_PLAYERS = [
  { name: 'Sipho Ndlovu', flag: '🇿🇦', country: 'South Africa', city: 'Soweto', elo: 1940, taunt: 'Welcome to Morabaraba country! Watch your flanks.' },
  { name: 'Kabelo Seretse', flag: '🇧🇼', country: 'Botswana', city: 'Gaborone', elo: 1890, taunt: 'Good luck! May the best herd master triumph.' },
  { name: 'Lerato Motsoeneng', flag: '🇱🇸', country: 'Lesotho', city: 'Maseru', elo: 1860, taunt: 'From the mountain kingdom, let us play!' },
  { name: 'Tendai Chigumba', flag: '🇿🇼', country: 'Zimbabwe', city: 'Harare', elo: 1835, taunt: 'Fast placement or patience? We will see.' },
  { name: 'Adebayo Ogunlesi', flag: '🇳🇬', country: 'Nigeria', city: 'Lagos', elo: 1820, taunt: 'Ready for this challenge! Let us go!' },
  { name: 'Dennis Kipchoge', flag: '🇰🇪', country: 'Kenya', city: 'Nairobi', elo: 1805, taunt: 'Patience and endurance win the game.' },
  { name: 'Thabo Molefe', flag: '🇿🇦', country: 'South Africa', city: 'Johannesburg', elo: 1880, taunt: 'Sizobona! Let us have an honorable battle.' },
  { name: 'Goitseone Moremi', flag: '🇧🇼', country: 'Botswana', city: 'Francistown', elo: 1795, taunt: 'Every cow counts on this board.' },
  { name: 'Tseliso Mofokeng', flag: '🇱🇸', country: 'Lesotho', city: 'Mafeteng', elo: 1775, taunt: 'A classic test of positioning.' },
  { name: 'Kenji Takahashi', flag: '🇯🇵', country: 'Japan', city: 'Kyoto', elo: 1875, taunt: 'Focus and clarity. Good game to you.' },
  { name: 'Felix Richter', flag: '🇩🇪', country: 'Germany', city: 'Munich', elo: 1790, taunt: 'Precision is key. Wishing you luck.' },
  { name: 'Arthur Pendleton', flag: '🇬🇧', country: 'United Kingdom', city: 'Oxford', elo: 1760, taunt: 'Splendid board! Let the contest begin.' },
  { name: 'Thiago Silva', flag: '🇧🇷', country: 'Brazil', city: 'Rio de Janeiro', elo: 1745, taunt: 'Show me your best moves!' },
  { name: 'Marcus Vance', flag: '🇺🇸', country: 'United States', city: 'Chicago', elo: 1730, taunt: 'Tough bracket ahead! Let us do this.' },
  { name: 'Aarav Sharma', flag: '🇮🇳', country: 'India', city: 'Bangalore', elo: 1825, taunt: 'Strategists meet across continents!' },
  { name: 'Antoine Laurent', flag: '🇫🇷', country: 'France', city: 'Lyon', elo: 1735, taunt: 'En garde on the Morabaraba grid!' },
  { name: 'Elena Weber', flag: '🇩🇪', country: 'Germany', city: 'Hamburg', elo: 1720, taunt: 'Calculated and steady.' },
  { name: 'Daiki Sato', flag: '🇯🇵', country: 'Japan', city: 'Tokyo', elo: 1815, taunt: 'Observe the three nested rings.' },
  { name: 'Liam Hemsworth', flag: '🇦🇺', country: 'Australia', city: 'Melbourne', elo: 1700, taunt: 'G\'day! Ready for a proper match.' },
  { name: 'Julien Tremblay', flag: '🇨🇦', country: 'Canada', city: 'Montreal', elo: 1715, taunt: 'Bienvenue! Great to meet in the tournament.' },
  { name: 'Zanele Khumalo', flag: '🇿🇦', country: 'South Africa', city: 'Durban', elo: 1845, taunt: 'Sharp eyes make the quickest mills!' },
  { name: 'Farai Moyo', flag: '🇿🇼', country: 'Zimbabwe', city: 'Bulawayo', elo: 1785, taunt: 'Strength in every move.' },
  { name: 'Oliver Wright', flag: '🇬🇧', country: 'United Kingdom', city: 'London', elo: 1710, taunt: 'Delighted to play Morabaraba with you.' },
  { name: 'Samantha Cole', flag: '🇺🇸', country: 'United States', city: 'New York', elo: 1695, taunt: 'Let us see what you have got!' },
  { name: 'Lucas Santana', flag: '🇧🇷', country: 'Brazil', city: 'São Paulo', elo: 1725, taunt: 'Playing for the championship!' },
  { name: 'Chidi Okonjo', flag: '🇳🇬', country: 'Nigeria', city: 'Abuja', elo: 1770, taunt: 'May the sharpest mind prevail.' }
];

const TIER_CONFIGS = {
  'top128': { count: 128, name: 'Top 128', rounds: ['Round of 128', 'Round of 64', 'Round of 32', 'Round of 16', 'Quarter-Finals', 'Semi-Finals', 'Championship Final'] },
  'top64': { count: 64, name: 'Top 64', rounds: ['Round of 64', 'Round of 32', 'Round of 16', 'Quarter-Finals', 'Semi-Finals', 'Championship Final'] },
  'top32': { count: 32, name: 'Top 32', rounds: ['Round of 32', 'Round of 16', 'Quarter-Finals', 'Semi-Finals', 'Championship Final'] },
  'top16': { count: 16, name: 'Top 16', rounds: ['Round of 16', 'Quarter-Finals', 'Semi-Finals', 'Championship Final'] },
  'top8': { count: 8, name: 'Top 8', rounds: ['Quarter-Finals', 'Semi-Finals', 'Championship Final'] },
  'top4': { count: 4, name: 'Top 4', rounds: ['Semi-Finals', 'Championship Final'] },
  'head-to-head': { count: 2, name: 'Head to Head', rounds: ['Championship Final'] }
};

let onlineState = {
  active: false,
  roomId: null,
  playerId: null,
  role: null, // 'host' or 'guest'
  myColor: 'red',
  myName: 'Player 1',
  myCountry: '🇿🇦 South Africa',
  myFlag: '🇿🇦',
  opponentName: 'Waiting for opponent...',
  opponentCountry: 'Connect from phone or PC',
  opponentFlag: '📱',
  opponentElo: 1500,
  tier: 'top64',
  guestConnected: false,
  eventSource: null,
  roomUrl: ''
};

function getBoardStateSnapshot() {
  return {
    board: [...state.board],
    placed: { ...state.placed },
    current: state.current,
    pendingCapture: state.pendingCapture,
    winner: state.winner,
    winReason: state.winReason,
    turns: state.turns,
    lastMove: state.lastMove
  };
}

// UI Elements
const pointsElement = document.querySelector('#points');
const statusElement = document.querySelector('#status-message');
const historyElement = document.querySelector('#history-list');
const pointButtons = [];

positions.forEach(([row, column], index) => {
  const point = document.createElement('button');
  point.type = 'button';
  point.className = 'point';
  point.style.left = `${column / 6 * 100}%`;
  point.style.top = `${row / boardRows * 100}%`;
  point.dataset.index = String(index);
  point.addEventListener('click', () => handlePoint(index));
  pointsElement.append(point);
  pointButtons.push(point);
});

let dragData = null;

function setupDragAndSlide() {
  positions.forEach((_, index) => {
    const point = pointButtons[index];

    point.addEventListener('pointerdown', (e) => {
      if (state.winner || state.pendingCapture || isAnimatingMove) return;
      if (phase() !== 'moving') return;
      if ((gameMode === 'tournament' || gameMode === 'ai') && state.current === 'blue') return;
      if (gameMode === 'online') {
        if (!onlineState.guestConnected && onlineState.role === 'host') return;
        if (state.current !== onlineState.myColor) return;
      }

      const piece = state.board[index];
      if (piece !== state.current) return;

      state.selected = index;
      render();

      try {
        point.setPointerCapture(e.pointerId);
      } catch (err) {}

      dragData = {
        pointerId: e.pointerId,
        fromIndex: index,
        startX: e.clientX,
        startY: e.clientY,
        hasDragged: false,
        pointBtn: point,
        hoveredDest: null
      };
    });

    point.addEventListener('pointermove', (e) => {
      if (!dragData || dragData.pointerId !== e.pointerId) return;

      const deltaX = e.clientX - dragData.startX;
      const deltaY = e.clientY - dragData.startY;
      const dist = Math.hypot(deltaX, deltaY);

      if (dist > 7) {
        dragData.hasDragged = true;
        const cowEl = dragData.pointBtn.querySelector('.cow');
        if (cowEl) {
          cowEl.classList.add('dragging');
          cowEl.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(1.18)`;
        }
        dragData.pointBtn.classList.add('drag-source');

        let closestIndex = null;
        let minDistance = 55;

        positions.forEach((_, destIdx) => {
          if (isLegalDestination(dragData.fromIndex, destIdx)) {
            const destRect = pointButtons[destIdx].getBoundingClientRect();
            const destCenterX = destRect.left + destRect.width / 2;
            const destCenterY = destRect.top + destRect.height / 2;
            const d = Math.hypot(e.clientX - destCenterX, e.clientY - destCenterY);
            if (d < minDistance) {
              minDistance = d;
              closestIndex = destIdx;
            }
          }
        });

        pointButtons.forEach((btn, idx) => {
          btn.classList.toggle('snap-target', idx === closestIndex);
        });
        dragData.hoveredDest = closestIndex;
      }
    });

    point.addEventListener('pointerup', (e) => {
      if (!dragData || dragData.pointerId !== e.pointerId) return;

      const fromIndex = dragData.fromIndex;
      const targetDest = dragData.hoveredDest;
      const hasDragged = dragData.hasDragged;

      const cowEl = dragData.pointBtn.querySelector('.cow');
      if (cowEl) {
        cowEl.classList.remove('dragging');
        cowEl.style.transform = '';
      }
      dragData.pointBtn.classList.remove('drag-source');
      pointButtons.forEach(btn => btn.classList.remove('snap-target'));

      try {
        point.releasePointerCapture(e.pointerId);
      } catch (err) {}

      dragData = null;

      if (hasDragged && targetDest !== null && isLegalDestination(fromIndex, targetDest)) {
        executeSlideMove(fromIndex, targetDest);
      } else if (!hasDragged) {
        // Normal click handler will take care of selection or tap move
      } else {
        render();
      }
    });

    point.addEventListener('pointercancel', (e) => {
      if (!dragData || dragData.pointerId !== e.pointerId) return;
      const cowEl = dragData.pointBtn.querySelector('.cow');
      if (cowEl) {
        cowEl.classList.remove('dragging');
        cowEl.style.transform = '';
      }
      dragData.pointBtn.classList.remove('drag-source');
      pointButtons.forEach(btn => btn.classList.remove('snap-target'));
      dragData = null;
      render();
    });
  });
}

setupDragAndSlide();

document.querySelector('#new-game').addEventListener('click', () => {
  if (gameMode === 'online' && onlineState.roomId) {
    if (confirm('Request a rematch with your online opponent?')) {
      requestOnlineRematch();
    }
    return;
  }
  if (gameMode === 'tournament' && tournamentState && !tournamentState.isFinished) {
    if (confirm('Restart current tournament match?')) {
      startNewGame();
    }
  } else {
    startNewGame();
  }
});

// Setup Mode Switcher Buttons
const btnModeAi = document.querySelector('#btn-mode-ai');
const btnModeLocal = document.querySelector('#btn-mode-local');
const btnModeTournament = document.querySelector('#btn-mode-tournament');
const btnPlayOnline = document.querySelector('#btn-play-online');
const playOnlineDropdown = document.querySelector('#play-online-dropdown');
const playOnlineMenu = document.querySelector('#play-online-menu');
const tournamentBanner = document.querySelector('#tournament-banner');
const tournamentSetupModal = document.querySelector('#tournament-setup-modal');
const bracketModal = document.querySelector('#bracket-modal');
const roundVictoryModal = document.querySelector('#round-victory-modal');
const championModal = document.querySelector('#champion-modal');

if (btnModeAi) {
  btnModeAi.addEventListener('click', () => setMode('ai'));
}
if (btnModeLocal) {
  btnModeLocal.addEventListener('click', () => setMode('local'));
}
if (btnModeTournament) {
  btnModeTournament.addEventListener('click', () => {
    if (!tournamentState || tournamentState.isFinished) {
      openTournamentSetup();
    } else {
      setMode('tournament');
    }
  });
}

// Play Online Dropdown
if (btnPlayOnline) {
  btnPlayOnline.addEventListener('click', (e) => {
    e.stopPropagation();
    playOnlineMenu.hidden = !playOnlineMenu.hidden;
  });
}

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
  if (playOnlineDropdown && !playOnlineDropdown.contains(e.target)) {
    if (playOnlineMenu) playOnlineMenu.hidden = true;
  }
});

// Dropdown menu items
const dropdownRandomPlayers = document.querySelector('#dropdown-random-players');
const dropdownCreateRoom = document.querySelector('#dropdown-create-room');
const dropdownJoinRoom = document.querySelector('#dropdown-join-room');
const dropdownTournaments = document.querySelector('#dropdown-tournaments');
const dropdownAvailablePlayers = document.querySelector('#dropdown-available-players');

if (dropdownRandomPlayers) {
  dropdownRandomPlayers.addEventListener('click', () => {
    playOnlineMenu.hidden = true;
    openVsLobby();
  });
}

if (dropdownCreateRoom) {
  dropdownCreateRoom.addEventListener('click', () => {
    playOnlineMenu.hidden = true;
    openOnlineHubModal('create');
  });
}

if (dropdownJoinRoom) {
  dropdownJoinRoom.addEventListener('click', () => {
    playOnlineMenu.hidden = true;
    openOnlineHubModal('join');
  });
}

if (dropdownTournaments) {
  dropdownTournaments.addEventListener('click', () => {
    playOnlineMenu.hidden = true;
    openOnlineHubModal('create');
  });
}

if (dropdownAvailablePlayers) {
  dropdownAvailablePlayers.addEventListener('click', () => {
    playOnlineMenu.hidden = true;
    openOnlinePlayersModal();
  });
}

// Sound toggle button
const btnSound = document.querySelector('#btn-toggle-sound');
if (btnSound) {
  btnSound.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    btnSound.textContent = soundEnabled ? '🔊 Sound: ON' : '🔇 Sound: OFF';
    if (soundEnabled) playSound('place');
  });
}

// Quick Chat buttons
document.querySelectorAll('.chat-pill-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const text = btn.dataset.chat;
    if (!text) return;

    // Handle custom message option
    if (text === 'custom') {
      openCustomChatModal();
      return;
    }

    if (gameMode === 'online' && onlineState.roomId) {
      sendOnlineChat(text);
      return;
    }

    if (!tournamentState || gameMode !== 'tournament') return;
    const speechEl = document.querySelector('#opponent-speech-text');
    if (!speechEl) return;
    speechEl.textContent = `You: "${text}"`;

    const activeMatch = getActiveUserMatch();
    const opponent = activeMatch ? (activeMatch.player1.isUser ? activeMatch.player2 : activeMatch.player1) : null;
    const oppName = opponent ? opponent.name : 'Opponent';

    setTimeout(() => {
      const replies = [
        `"Thank you! Let us keep the match interesting."`,
        `"Respect! High stakes in this tournament."`,
        `"Good game! May the best cow master win."`,
        `"Sizobona! Nice move."`,
        `"Watching every intersection closely!"`,
        `"A sharp maneuver. Let us continue."`
      ];
      const reply = replies[Math.floor(Math.random() * replies.length)];
      speechEl.textContent = `${oppName}: ${reply}`;
    }, 750);
  });
});

function setMode(mode) {
  gameMode = mode;
  const lobbyBar = document.querySelector('#online-lobby-bar');

  btnModeAi?.classList.toggle('active', mode === 'ai');
  btnModeLocal?.classList.toggle('active', mode === 'local');
  btnModeTournament?.classList.toggle('active', mode === 'tournament');
  btnModeOnline?.classList.toggle('active', mode === 'online');
  updatePlayerNamesBar(mode);

  if (mode === 'ai') {
    if (tournamentBanner) tournamentBanner.style.display = 'none';
    if (lobbyBar) lobbyBar.style.display = 'none';
    document.querySelector('#topbar-mode-text').textContent = '🤖 VS GRANDMASTER AI';
    refreshPlayerLabels();
    stopMatchTimer();
    startNewGame();
  } else if (mode === 'local') {
    if (tournamentBanner) tournamentBanner.style.display = 'none';
    if (lobbyBar) lobbyBar.style.display = 'none';
    document.querySelector('#topbar-mode-text').textContent = 'LOCAL TWO-PLAYER';
    refreshPlayerLabels();
    stopMatchTimer();
    startNewGame();
  } else if (mode === 'online') {
    if (tournamentBanner) tournamentBanner.style.display = 'flex';
    if (lobbyBar) lobbyBar.style.display = 'block';
    document.querySelector('#topbar-mode-text').textContent = '🌐 WORLDWIDE ONLINE TOURNAMENT';
    document.querySelector('#red-player-label').textContent = onlineState.myColor === 'red' ? `${onlineState.myName} (You)` : `${onlineState.opponentName}`;
    document.querySelector('#blue-player-label').textContent = onlineState.myColor === 'blue' ? `${onlineState.myName} (You)` : `${onlineState.opponentName}`;
    updateOnlineBanner();
    startMatchTimer();
    render();
  } else {
    if (tournamentBanner) tournamentBanner.style.display = 'flex';
    if (lobbyBar) lobbyBar.style.display = 'none';
    updateTournamentBanner();
    startNewGame();
  }
}

function updateOnlineBanner() {
  const userCard = document.querySelector('#user-card');
  const oppCard = document.querySelector('#opponent-card');
  const userFlag = document.querySelector('#user-flag');
  const userName = document.querySelector('#user-name');
  const userElo = document.querySelector('#user-elo');
  const userOrigin = document.querySelector('#user-origin');
  const oppFlag = document.querySelector('#opponent-flag');
  const oppName = document.querySelector('#opponent-name');
  const oppElo = document.querySelector('#opponent-elo');
  const oppOrigin = document.querySelector('#opponent-origin');
  const bannerStageText = document.querySelector('#banner-stage-text');

  if (bannerStageText) {
    const tierConfig = TIER_CONFIGS[onlineState.tier] || { name: 'World Tournament' };
    bannerStageText.textContent = `${tierConfig.name.toUpperCase()} · ONLINE WORLD MATCH`;
  }

  if (userFlag) userFlag.textContent = onlineState.myFlag;
  if (userName) userName.textContent = `${onlineState.myName} (${capitalize(onlineState.myColor)})`;
  if (userElo) userElo.textContent = `${onlineState.role === 'host' ? 'Host' : 'Guest'} · 1500 Elo`;
  if (userOrigin) userOrigin.textContent = `${onlineState.myCountry}`;

  if (oppFlag) oppFlag.textContent = onlineState.opponentFlag;
  if (oppName) oppName.textContent = onlineState.opponentName;
  if (oppElo) oppElo.textContent = `${onlineState.opponentElo} Elo`;
  if (oppOrigin) oppOrigin.textContent = `${onlineState.opponentCountry}`;

  const speechEl = document.querySelector('#opponent-speech-text');
  if (speechEl) {
    speechEl.textContent = onlineState.guestConnected
      ? `${onlineState.opponentName} is connected and ready for battle!`
      : 'Waiting for opponent to connect on phone or computer...';
  }
}

// Online Multiplayer Hub Modal Controller
const onlineHubModal = document.querySelector('#online-hub-modal');
const btnCloseOnlineHub = document.querySelector('#btn-close-online-hub');
const btnCancelOnlineHub = document.querySelector('#btn-cancel-online-hub');
const btnSubmitOnlineHub = document.querySelector('#btn-submit-online-hub');
const cardActionCreate = document.querySelector('#card-action-create');
const cardActionJoin = document.querySelector('#card-action-join');
const onlineCreateSection = document.querySelector('#online-create-section');
const onlineJoinSection = document.querySelector('#online-join-section');
const onlineJoinCodeInput = document.querySelector('#online-join-code');
const onlineJoinError = document.querySelector('#online-join-error');

// VS Match Lobby Modal
const vsLobbyModal = document.querySelector('#vs-lobby-modal');
const btnCloseVsLobby = document.querySelector('#btn-close-vs-lobby');
const vsP1Avatar = document.querySelector('#vs-p1-avatar');
const vsP1Name = document.querySelector('#vs-p1-name');
const vsP2Avatar = document.querySelector('#vs-p2-avatar');
const vsP2Name = document.querySelector('#vs-p2-name');
const vsP2Status = document.querySelector('#vs-p2-status');
const vsTimerVal = document.querySelector('#vs-timer-val');

// Online Options Modal
const onlineOptionsModal = document.querySelector('#online-options-modal');
const btnCloseOnlineOptions = document.querySelector('#btn-close-online-options');
const optionRandomPlayers = document.querySelector('#option-random-players');
const optionCreateRoom = document.querySelector('#option-create-room');
const optionJoinRoom = document.querySelector('#option-join-room');

// Online Players Modal
const onlinePlayersModal = document.querySelector('#online-players-modal');
const btnCloseOnlinePlayers = document.querySelector('#btn-close-online-players');
const btnRefreshPlayers = document.querySelector('#btn-refresh-players');
const btnClosePlayersFooter = document.querySelector('#btn-close-players-footer');
const onlinePlayersList = document.querySelector('#online-players-list');
const onlinePlayersEmpty = document.querySelector('#online-players-empty');

// Player Profile Modal
const playerProfileModal = document.querySelector('#player-profile-modal');
const btnClosePlayerProfile = document.querySelector('#btn-close-player-profile');
const btnCloseProfileFooter = document.querySelector('#btn-close-profile-footer');
const btnChallengeProfile = document.querySelector('#btn-challenge-profile');
const profileAvatar = document.querySelector('#profile-avatar');
const profileName = document.querySelector('#profile-name');
const profileStatus = document.querySelector('#profile-status');
const statMatches = document.querySelector('#stat-matches');
const statPoints = document.querySelector('#stat-points');
const statWins = document.querySelector('#stat-wins');
const statLosses = document.querySelector('#stat-losses');
const winrateFill = document.querySelector('#winrate-fill');
const winratePercent = document.querySelector('#winrate-percent');

// Custom Chat Modal
const customChatModal = document.querySelector('#custom-chat-modal');
const btnCloseCustomChat = document.querySelector('#btn-close-custom-chat');
const btnCancelCustomChat = document.querySelector('#btn-cancel-custom-chat');
const btnSendCustomChat = document.querySelector('#btn-send-custom-chat');
const customChatInput = document.querySelector('#custom-chat-input');
const charCount = document.querySelector('#char-count');

let onlineSelectedAction = 'create';
let onlineSelectedTier = 'top64';

function openOnlineHubModal(defaultAction = 'create', defaultRoomCode = '') {
  if (!onlineHubModal) return;
  onlineSelectedAction = defaultAction;
  if (onlineJoinCodeInput && defaultRoomCode) {
    onlineJoinCodeInput.value = defaultRoomCode;
  }
  updateOnlineModalActionUI();
  onlineHubModal.hidden = false;
}

function closeOnlineHubModal() {
  if (onlineHubModal) onlineHubModal.hidden = true;
}

function updateOnlineModalActionUI() {
  if (onlineSelectedAction === 'create') {
    cardActionCreate?.classList.add('selected');
    cardActionJoin?.classList.remove('selected');
    if (onlineCreateSection) onlineCreateSection.style.display = 'block';
    if (onlineJoinSection) onlineJoinSection.style.display = 'none';
    if (btnSubmitOnlineHub) btnSubmitOnlineHub.textContent = '🚀 Create Tournament Room';
  } else {
    cardActionCreate?.classList.remove('selected');
    cardActionJoin?.classList.add('selected');
    if (onlineCreateSection) onlineCreateSection.style.display = 'none';
    if (onlineJoinSection) onlineJoinSection.style.display = 'block';
    if (btnSubmitOnlineHub) btnSubmitOnlineHub.textContent = '🎮 Join Tournament Room';
  }
}

cardActionCreate?.addEventListener('click', () => {
  onlineSelectedAction = 'create';
  updateOnlineModalActionUI();
});
cardActionJoin?.addEventListener('click', () => {
  onlineSelectedAction = 'join';
  updateOnlineModalActionUI();
});
btnCloseOnlineHub?.addEventListener('click', closeOnlineHubModal);
btnCancelOnlineHub?.addEventListener('click', closeOnlineHubModal);

// VS Match Lobby Functions
let vsTimerInterval = null;
let vsTimerValue = 30;

function openVsLobby() {
  if (!vsLobbyModal) return;
  
  // Get player name
  const playerName = document.querySelector('#local-red-name')?.value || 'Player 1';
  
  // Set player 1 info
  if (vsP1Name) vsP1Name.textContent = playerName;
  if (vsP1Avatar) vsP1Avatar.textContent = '👑';
  
  // Reset player 2
  if (vsP2Name) vsP2Name.textContent = '???';
  if (vsP2Avatar) vsP2Avatar.textContent = '❓';
  if (vsP2Status) vsP2Status.textContent = 'Searching...';
  
  // Reset timer
  vsTimerValue = 30;
  if (vsTimerVal) vsTimerVal.textContent = vsTimerValue;
  
  vsLobbyModal.hidden = false;
  startVsTimer();
  
  // Simulate opponent joining after 3 seconds
  setTimeout(() => {
    if (vsP2Name) vsP2Name.textContent = 'Random Player';
    if (vsP2Avatar) vsP2Avatar.textContent = '🎮';
    if (vsP2Status) vsP2Status.textContent = 'Connected';
  }, 3000);
  
  // Start game after 5 seconds
  setTimeout(() => {
    closeVsLobby();
    startRandomMatchGame();
  }, 5000);
}

function closeVsLobby() {
  if (vsLobbyModal) vsLobbyModal.hidden = true;
  if (vsTimerInterval) {
    clearInterval(vsTimerInterval);
    vsTimerInterval = null;
  }
}

function startVsTimer() {
  if (vsTimerInterval) clearInterval(vsTimerInterval);
  vsTimerInterval = setInterval(() => {
    vsTimerValue--;
    if (vsTimerVal) vsTimerVal.textContent = vsTimerValue;
    if (vsTimerValue <= 0) {
      closeVsLobby();
    }
  }, 1000);
}

btnCloseVsLobby?.addEventListener('click', closeVsLobby);

// Close modals on click outside
vsLobbyModal?.addEventListener('click', (e) => {
  if (e.target === vsLobbyModal) closeVsLobby();
});

onlineOptionsModal?.addEventListener('click', (e) => {
  if (e.target === onlineOptionsModal) closeOnlineOptionsModal();
});

onlinePlayersModal?.addEventListener('click', (e) => {
  if (e.target === onlinePlayersModal) closeOnlinePlayersModal();
});

playerProfileModal?.addEventListener('click', (e) => {
  if (e.target === playerProfileModal) closePlayerProfileModal();
});

customChatModal?.addEventListener('click', (e) => {
  if (e.target === customChatModal) closeCustomChatModal();
});

// Close modals on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeVsLobby();
    closeOnlineOptionsModal();
    closeOnlinePlayersModal();
    closePlayerProfileModal();
    closeCustomChatModal();
  }
});

// Online Options Modal Functions
function openOnlineOptionsModal() {
  if (onlineOptionsModal) onlineOptionsModal.hidden = false;
}

function closeOnlineOptionsModal() {
  if (onlineOptionsModal) onlineOptionsModal.hidden = true;
}

btnCloseOnlineOptions?.addEventListener('click', closeOnlineOptionsModal);

optionRandomPlayers?.addEventListener('click', () => {
  closeOnlineOptionsModal();
  openVsLobby();
});

optionCreateRoom?.addEventListener('click', () => {
  closeOnlineOptionsModal();
  openOnlineHubModal('create');
});

optionJoinRoom?.addEventListener('click', () => {
  closeOnlineOptionsModal();
  openOnlineHubModal('join');
});

// Online Players Modal Functions
function openOnlinePlayersModal() {
  if (onlinePlayersModal) onlinePlayersModal.hidden = false;
  loadOnlinePlayers();
}

function closeOnlinePlayersModal() {
  if (onlinePlayersModal) onlinePlayersModal.hidden = true;
}

function loadOnlinePlayers() {
  if (!onlinePlayersList) return;
  
  // Simulated player data
  const players = [
    { name: 'Thabo M', avatar: '🎮', status: 'online', matches: 45, points: 2300, wins: 28, losses: 17 },
    { name: 'Sarah K', avatar: '👑', status: 'ingame', matches: 62, points: 3100, wins: 40, losses: 22 },
    { name: 'Johan D', avatar: '🎯', status: 'online', matches: 38, points: 1900, wins: 22, losses: 16 },
    { name: 'Amara N', avatar: '⭐', status: 'idle', matches: 51, points: 2550, wins: 30, losses: 21 },
    { name: 'Carlos R', avatar: '🔥', status: 'online', matches: 73, points: 3650, wins: 45, losses: 28 },
    { name: 'Ling W', avatar: '💎', status: 'ingame', matches: 44, points: 2200, wins: 26, losses: 18 }
  ];
  
  onlinePlayersList.innerHTML = '';
  
  players.forEach((player, index) => {
    const playerItem = document.createElement('div');
    playerItem.className = 'online-player-item';
    playerItem.innerHTML = `
      <div class="online-player-avatar">${player.avatar}</div>
      <div class="online-player-info">
        <div class="online-player-name">${player.name}</div>
        <div class="online-player-status">
          <span class="status-dot ${player.status}"></span>
          ${player.status === 'online' ? 'Online' : player.status === 'ingame' ? 'In Game' : 'Idle'}
        </div>
      </div>
      <div class="online-player-actions">
        <button class="btn-challenge" data-index="${index}">Challenge</button>
        <button class="btn-view" data-index="${index}">View</button>
      </div>
    `;
    onlinePlayersList.appendChild(playerItem);
  });
  
  // Add event listeners to buttons
  onlinePlayersList.querySelectorAll('.btn-challenge').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const index = e.target.dataset.index;
      closeOnlinePlayersModal();
      openVsLobby();
    });
  });
  
  onlinePlayersList.querySelectorAll('.btn-view').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const index = e.target.dataset.index;
      viewPlayerProfile(players[index]);
    });
  });
}

btnCloseOnlinePlayers?.addEventListener('click', closeOnlinePlayersModal);
btnRefreshPlayers?.addEventListener('click', loadOnlinePlayers);
btnClosePlayersFooter?.addEventListener('click', closeOnlinePlayersModal);

// Player Profile Modal Functions
function viewPlayerProfile(player) {
  if (!playerProfileModal) return;
  
  if (profileAvatar) profileAvatar.textContent = player.avatar;
  if (profileName) profileName.textContent = player.name;
  if (profileStatus) profileStatus.textContent = player.status === 'online' ? 'Online' : player.status === 'ingame' ? 'In Game' : 'Idle';
  
  if (statMatches) statMatches.textContent = player.matches;
  if (statPoints) statPoints.textContent = player.points;
  if (statWins) statWins.textContent = player.wins;
  if (statLosses) statLosses.textContent = player.losses;
  
  const winRate = player.matches > 0 ? Math.round((player.wins / player.matches) * 100) : 0;
  if (winrateFill) winrateFill.style.width = winRate + '%';
  if (winratePercent) winratePercent.textContent = winRate + '%';
  
  playerProfileModal.hidden = false;
}

function closePlayerProfileModal() {
  if (playerProfileModal) playerProfileModal.hidden = true;
}

btnClosePlayerProfile?.addEventListener('click', closePlayerProfileModal);
btnCloseProfileFooter?.addEventListener('click', closePlayerProfileModal);
btnChallengeProfile?.addEventListener('click', () => {
  closePlayerProfileModal();
  openVsLobby();
});

// Custom Chat Modal Functions
function openCustomChatModal() {
  if (customChatModal) customChatModal.hidden = false;
  if (customChatInput) {
    customChatInput.value = '';
    customChatInput.focus();
  }
  updateCharCount();
}

function closeCustomChatModal() {
  if (customChatModal) customChatModal.hidden = true;
}

function updateCharCount() {
  if (customChatInput && charCount) {
    charCount.textContent = customChatInput.value.length;
  }
}

function sendCustomMessage() {
  if (!customChatInput) return;
  const message = customChatInput.value.trim();
  if (message) {
    // For now, just log it. In online mode, this would send to server
    console.log('Custom message:', message);
    closeCustomChatModal();
  }
}

btnCloseCustomChat?.addEventListener('click', closeCustomChatModal);
btnCancelCustomChat?.addEventListener('click', closeCustomChatModal);
btnSendCustomChat?.addEventListener('click', sendCustomMessage);
customChatInput?.addEventListener('input', updateCharCount);
customChatInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendCustomMessage();
  }
});

// Start random match game (simulation)
function startRandomMatchGame() {
  setMode('local');
  // Reset the game to start fresh
  startNewGame();
}

// Tier Card Selection in Online Modal
document.querySelectorAll('#online-tier-cards-container .tier-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('#online-tier-cards-container .tier-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    onlineSelectedTier = card.dataset.tier || 'top64';
  });
});

// Tier Card Selection in Setup Modal
let selectedTier = 'top64';
document.querySelectorAll('#tier-cards-container .tier-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('#tier-cards-container .tier-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    selectedTier = card.dataset.tier;
  });
});

btnSubmitOnlineHub?.addEventListener('click', async () => {
  const nameInput = document.querySelector('#online-player-name');
  const countrySelect = document.querySelector('#online-player-country');
  const playerName = (nameInput?.value || 'Player 1').trim();
  const playerCountry = countrySelect?.value || '🇿🇦 South Africa';
  const playerFlag = playerCountry.split(' ')[0] || '🇿🇦';

  if (onlineSelectedAction === 'create') {
    btnSubmitOnlineHub.disabled = true;
    btnSubmitOnlineHub.textContent = 'Creating room...';
    try {
      const res = await fetch('/api/online/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerName,
          playerCountry,
          tier: onlineSelectedTier
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create room');

      onlineState.active = true;
      onlineState.roomId = data.roomId;
      onlineState.playerId = data.playerId;
      onlineState.role = 'host';
      onlineState.myColor = 'red';
      onlineState.myName = playerName;
      onlineState.myCountry = playerCountry;
      onlineState.myFlag = playerFlag;
      onlineState.opponentName = 'Waiting for opponent...';
      onlineState.opponentCountry = 'Connect from phone or PC';
      onlineState.opponentFlag = '📱';
      onlineState.opponentElo = 1500;
      onlineState.tier = onlineSelectedTier;
      onlineState.guestConnected = false;

      closeOnlineHubModal();
      setMode('online');
      await updateOnlineRoomDisplay(data.roomId);
      connectOnlineSSE(data.roomId);
    } catch (err) {
      alert(`Could not create room: ${err.message}`);
    } finally {
      btnSubmitOnlineHub.disabled = false;
      btnSubmitOnlineHub.textContent = '🚀 Create Tournament Room';
    }
  } else {
    const code = (onlineJoinCodeInput?.value || '').trim().toUpperCase();
    if (!code) {
      if (onlineJoinError) {
        onlineJoinError.textContent = 'Please enter a 6-character room code.';
        onlineJoinError.style.display = 'block';
      }
      return;
    }
    btnSubmitOnlineHub.disabled = true;
    btnSubmitOnlineHub.textContent = 'Joining room...';
    if (onlineJoinError) onlineJoinError.style.display = 'none';

    try {
      const res = await fetch('/api/online/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: code,
          playerName,
          playerCountry
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to join room');
      }

      onlineState.active = true;
      onlineState.roomId = data.roomId;
      onlineState.playerId = data.playerId;
      onlineState.role = 'guest';
      onlineState.myColor = 'blue';
      onlineState.myName = playerName;
      onlineState.myCountry = playerCountry;
      onlineState.myFlag = playerFlag;
      onlineState.opponentName = data.room.host ? data.room.host.name : 'Host';
      onlineState.opponentCountry = data.room.host ? data.room.host.country : 'South Africa';
      onlineState.opponentFlag = data.room.host ? data.room.host.flag : '🇿🇦';
      onlineState.opponentElo = data.room.host ? data.room.host.elo : 1500;
      onlineState.tier = data.room.tier || 'top64';
      onlineState.guestConnected = true;

      if (data.room.boardState) {
        state.board = [...data.room.boardState.board];
        state.placed = { ...data.room.boardState.placed };
        state.current = data.room.boardState.current;
        state.pendingCapture = data.room.boardState.pendingCapture;
        state.winner = data.room.boardState.winner;
        state.winReason = data.room.boardState.winReason;
        state.turns = data.room.boardState.turns;
        state.lastMove = data.room.boardState.lastMove;
      }

      closeOnlineHubModal();
      setMode('online');
      await updateOnlineRoomDisplay(data.roomId);
      connectOnlineSSE(data.roomId);
    } catch (err) {
      if (onlineJoinError) {
        onlineJoinError.textContent = err.message;
        onlineJoinError.style.display = 'block';
      }
    } finally {
      btnSubmitOnlineHub.disabled = false;
      btnSubmitOnlineHub.textContent = '🎮 Join Tournament Room';
    }
  }
});

let onlinePollTimer = null;

function syncFromServerBoardState(serverBoard) {
  if (!serverBoard || isAnimatingMove) return;
  let changed = false;

  if (JSON.stringify(state.board) !== JSON.stringify(serverBoard.board)) {
    state.board = [...serverBoard.board];
    changed = true;
  }
  if (state.placed.red !== serverBoard.placed.red || state.placed.blue !== serverBoard.placed.blue) {
    state.placed = { ...serverBoard.placed };
    changed = true;
  }
  if (state.current !== serverBoard.current) {
    state.current = serverBoard.current;
    changed = true;
  }
  if (state.pendingCapture !== Boolean(serverBoard.pendingCapture)) {
    state.pendingCapture = Boolean(serverBoard.pendingCapture);
    changed = true;
  }
  if (state.turns !== (serverBoard.turns || 0)) {
    state.turns = serverBoard.turns || 0;
    changed = true;
  }
  if (state.lastMove !== serverBoard.lastMove) {
    state.lastMove = serverBoard.lastMove;
    changed = true;
  }
  if (serverBoard.winner && state.winner !== serverBoard.winner) {
    state.winner = serverBoard.winner;
    state.winReason = serverBoard.winReason;
    state.loser = other[state.winner];
    changed = true;
  }

  if (changed) {
    render();
  }
}

function startOnlinePolling() {
  if (onlinePollTimer) clearInterval(onlinePollTimer);
  onlinePollTimer = setInterval(async () => {
    if (gameMode !== 'online' || !onlineState.roomId || !onlineState.active) return;
    try {
      const res = await fetch(`/api/online/room/${onlineState.roomId}`);
      if (!res.ok) return;
      const data = await res.json();
      if (!data || !data.room) return;

      const serverRoom = data.room;
      if (onlineState.role === 'host' && !onlineState.guestConnected && serverRoom.guest) {
        handleGuestJoined(serverRoom.guest);
      }

      const serverBoard = serverRoom.boardState;
      if (serverBoard && (serverBoard.turns !== state.turns || serverBoard.current === onlineState.myColor)) {
        syncFromServerBoardState(serverBoard);
      }
    } catch (err) {}
  }, 1000);
}

function connectOnlineSSE(roomId) {
  if (onlineState.eventSource) {
    onlineState.eventSource.close();
    onlineState.eventSource = null;
  }

  startOnlinePolling();

  const sse = new EventSource(`/api/online/stream/${roomId}`);
  onlineState.eventSource = sse;

  sse.onmessage = (e) => {
    try {
      const msg = JSON.parse(e.data);
      if (msg.type === 'init') {
        if (msg.room && msg.room.guest && onlineState.role === 'host') {
          handleGuestJoined(msg.room.guest);
        }
      } else if (msg.type === 'player_joined') {
        if (onlineState.role === 'host' && msg.data && msg.data.guest) {
          handleGuestJoined(msg.data.guest);
        }
      } else if (msg.type === 'game_move') {
        if (msg.data && msg.data.playerId !== onlineState.playerId) {
          handleRemoteOnlineMove(msg.data);
        }
      } else if (msg.type === 'chat_message') {
        if (msg.data && msg.data.playerId !== onlineState.playerId) {
          const speechEl = document.querySelector('#opponent-speech-text');
          if (speechEl) {
            speechEl.textContent = `${msg.data.senderFlag || '💬'} ${msg.data.senderName || 'Opponent'}: "${msg.data.message}"`;
          }
        }
      } else if (msg.type === 'rematch_started') {
        startNewOnlineGame();
      }
    } catch (err) {
      console.error('SSE message processing error:', err);
    }
  };

  sse.onerror = (err) => {
    console.warn('SSE stream error:', err);
  };
}

function handleGuestJoined(guest) {
  onlineState.guestConnected = true;
  onlineState.opponentName = guest.name;
  onlineState.opponentCountry = guest.country;
  onlineState.opponentFlag = guest.flag;
  onlineState.opponentElo = guest.elo;

  const waitingIndicator = document.querySelector('#online-waiting-status');
  if (waitingIndicator) {
    waitingIndicator.style.background = '#e7f5eb';
    waitingIndicator.style.borderLeftColor = '#2b7a4b';
    const waitingText = document.querySelector('#waiting-status-text');
    if (waitingText) waitingText.textContent = `🟢 Connected with ${guest.name} (${guest.country})! Match started.`;
  }

  playSound('place');
  updateOnlineBanner();
  render();
}

function handleRemoteOnlineMove(data) {
  const { moveData } = data;
  if (!moveData) return;

  if (moveData.type === 'place') {
    state.board[moveData.point] = moveData.color;
    state.placed[moveData.color]++;
    state.lastMove = moveData.point;
    playSound('place');
    if (moveData.completesMill) {
      state.pendingCapture = true;
      playSound('mill');
      render(`${onlineState.opponentName} formed a mill and is choosing a cow to capture...`);
    } else {
      finishTurn();
    }
  } else if (moveData.type === 'slide') {
    performSlideMove(moveData.from, moveData.to, () => {
      state.board[moveData.from] = null;
      state.board[moveData.to] = moveData.color;
      state.lastMove = moveData.to;
      if (moveData.completesMill) {
        state.pendingCapture = true;
        playSound('mill');
        render(`${onlineState.opponentName} formed a mill and is choosing a cow to capture...`);
      } else {
        finishTurn();
      }
    });
  } else if (moveData.type === 'capture') {
    state.board[moveData.point] = null;
    state.pendingCapture = false;
    playSound('capture');
    finishTurn();
  }

  if (moveData.boardState && moveData.boardState.winner) {
    state.winner = moveData.boardState.winner;
    state.winReason = moveData.boardState.winReason;
    state.loser = other[state.winner];
    render();
  }
}

async function sendOnlineMove(moveData) {
  if (!onlineState.roomId || !onlineState.playerId) return;
  try {
    await fetch(`/api/online/room/${onlineState.roomId}/move`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerId: onlineState.playerId,
        moveData
      })
    });
  } catch (err) {
    console.error('Failed to broadcast online move:', err);
  }
}

async function sendOnlineChat(text) {
  if (!onlineState.roomId || !onlineState.playerId) return;
  const speechEl = document.querySelector('#opponent-speech-text');
  if (speechEl) speechEl.textContent = `You: "${text}"`;
  try {
    await fetch(`/api/online/room/${onlineState.roomId}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerId: onlineState.playerId,
        senderName: onlineState.myName,
        senderFlag: onlineState.myFlag,
        message: text
      })
    });
  } catch (err) {
    console.error('Failed to send online chat:', err);
  }
}

async function requestOnlineRematch() {
  if (!onlineState.roomId) return;
  try {
    await fetch(`/api/online/room/${onlineState.roomId}/rematch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    console.error('Failed to request rematch:', err);
  }
}

function startNewOnlineGame() {
  celebrationTriggered = false;
  state.board = Array(positions.length).fill(null);
  state.placed = { red: 0, blue: 0 };
  state.current = 'red';
  state.selected = null;
  state.pendingCapture = false;
  state.winner = null;
  state.winReason = null;
  state.turns = 0;
  state.lastMove = null;
  const centerOverlay = document.querySelector('#board-center-overlay');
  if (centerOverlay) centerOverlay.hidden = true;
  startMatchTimer();
  render();
}

async function updateOnlineRoomDisplay(roomId) {
  try {
    const netRes = await fetch('/api/network-info');
    const netData = await netRes.json();
    const hostIp = netData.lanIp || window.location.hostname;
    const port = window.location.port ? `:${window.location.port}` : '';
    const baseUrl = netData.publicUrl || `${window.location.protocol}//${hostIp}${port}`;
    const roomUrl = `${baseUrl}/?room=${roomId}`;
    onlineState.roomUrl = roomUrl;

    const displayCode = document.querySelector('#display-room-code');
    if (displayCode) displayCode.textContent = roomId;

    const displayUrl = document.querySelector('#display-room-url');
    if (displayUrl) displayUrl.value = roomUrl;

    const qrContainer = document.querySelector('#qr-code-container');
    if (qrContainer && typeof QRCode === 'function') {
      qrContainer.replaceChildren(QRCode({
        msg: roomUrl,
        dim: 100,
        pad: 1
      }));
    }
  } catch (e) {
    console.error('Error updating online room display:', e);
  }
}

document.querySelector('#btn-copy-code')?.addEventListener('click', () => {
  const code = onlineState.roomId || document.querySelector('#display-room-code')?.textContent;
  if (!code) return;
  navigator.clipboard.writeText(code).then(() => {
    const btn = document.querySelector('#btn-copy-code');
    if (btn) {
      const orig = btn.textContent;
      btn.textContent = '✓ Copied!';
      setTimeout(() => { btn.textContent = orig; }, 1500);
    }
  });
});

document.querySelector('#btn-copy-link')?.addEventListener('click', () => {
  const url = onlineState.roomUrl || document.querySelector('#display-room-url')?.value;
  if (!url) return;
  navigator.clipboard.writeText(url).then(() => {
    const btn = document.querySelector('#btn-copy-link');
    if (btn) {
      const orig = btn.textContent;
      btn.textContent = '✓ Copied!';
      setTimeout(() => { btn.textContent = orig; }, 1500);
    }
  });
});

document.querySelector('#btn-online-hub')?.addEventListener('click', () => {
  openOnlineHubModal('join');
});

document.querySelector('#btn-leave-online')?.addEventListener('click', () => {
  if (confirm('Leave online match and return to local mode?')) {
    if (onlineState.eventSource) {
      onlineState.eventSource.close();
      onlineState.eventSource = null;
    }
    onlineState.active = false;
    setMode('local');
  }
});

document.querySelector('#btn-close-setup')?.addEventListener('click', () => {
  tournamentSetupModal.hidden = true;
});
document.querySelector('#btn-cancel-setup')?.addEventListener('click', () => {
  tournamentSetupModal.hidden = true;
});
document.querySelector('#btn-start-tournament')?.addEventListener('click', () => {
  startNewTournamentFromModal();
});

// Bracket View Triggers
document.querySelector('#btn-view-bracket')?.addEventListener('click', () => openBracketModal());
document.querySelector('#btn-close-bracket')?.addEventListener('click', () => { bracketModal.hidden = true; });
document.querySelector('#btn-dismiss-bracket')?.addEventListener('click', () => { bracketModal.hidden = true; });
document.querySelector('#btn-play-bracket-match')?.addEventListener('click', () => {
  bracketModal.hidden = true;
});
document.querySelector('#btn-change-tournament')?.addEventListener('click', () => {
  openTournamentSetup();
});

// Round Victory Dialog Triggers
document.querySelector('#btn-close-round')?.addEventListener('click', () => { roundVictoryModal.hidden = true; });
document.querySelector('#btn-inspect-bracket')?.addEventListener('click', () => {
  roundVictoryModal.hidden = true;
  openBracketModal();
});
document.querySelector('#btn-proceed-next-round')?.addEventListener('click', () => {
  roundVictoryModal.hidden = true;
  startNewGame();
});

// Champion Dialog Triggers
document.querySelector('#btn-close-champion')?.addEventListener('click', () => { championModal.hidden = true; });
document.querySelector('#btn-champ-view-bracket')?.addEventListener('click', () => {
  championModal.hidden = true;
  openBracketModal();
});
document.querySelector('#btn-champ-new-tournament')?.addEventListener('click', () => {
  championModal.hidden = true;
  openTournamentSetup();
});

// History Tab Triggers
document.querySelector('#tab-matches')?.addEventListener('click', () => {
  currentHistoryTab = 'matches';
  document.querySelector('#tab-matches').classList.add('active');
  document.querySelector('#tab-tournaments').classList.remove('active');
  document.querySelector('#history-title').textContent = 'Recent games';
  loadHistory();
});
document.querySelector('#tab-tournaments')?.addEventListener('click', () => {
  currentHistoryTab = 'tournaments';
  document.querySelector('#tab-tournaments').classList.add('active');
  document.querySelector('#tab-matches').classList.remove('active');
  document.querySelector('#history-title').textContent = 'Tournament records';
  loadTournamentHistory();
});

function openTournamentSetup() {
  if (tournamentSetupModal) {
    tournamentSetupModal.hidden = false;
  }
}

function startNewTournamentFromModal() {
  const nameInput = document.querySelector('#cfg-player-name');
  const countryInput = document.querySelector('#cfg-player-country');
  const playerName = nameInput?.value.trim() || 'Player 1';
  const countryValue = countryInput?.value || '🇿🇦 South Africa';
  const flag = countryValue.split(' ')[0] || '🇿🇦';
  const country = countryValue.substring(flag.length).trim() || 'South Africa';

  createTournament(selectedTier, {
    name: playerName,
    flag: flag,
    country: country,
    elo: 1520,
    isUser: true
  });

  tournamentSetupModal.hidden = true;
  setMode('tournament');
}

function createTournament(tierKey, userPlayer) {
  const config = TIER_CONFIGS[tierKey] || TIER_CONFIGS['top64'];
  const totalPlayers = config.count;

  // Build competitor pool
  const players = [userPlayer];
  const shuffledPool = [...WORLDWIDE_PLAYERS].sort(() => 0.5 - Math.random());
  
  let poolIndex = 0;
  while (players.length < totalPlayers) {
    const base = shuffledPool[poolIndex % shuffledPool.length];
    const suffix = players.length >= shuffledPool.length ? ` ${Math.floor(players.length / shuffledPool.length) + 1}` : '';
    const ratingVariance = Math.floor(Math.random() * 80) - 40;
    players.push({
      name: `${base.name}${suffix}`,
      flag: base.flag,
      country: base.country,
      city: base.city,
      elo: Math.max(1500, base.elo + ratingVariance),
      taunt: base.taunt,
      isUser: false
    });
    poolIndex++;
  }

  // Build Knockout Bracket Rounds
  const rounds = [];
  let roundParticipants = players;

  config.rounds.forEach((roundTitle, rIndex) => {
    const matchesCount = roundParticipants.length / 2;
    const roundMatches = [];
    for (let i = 0; i < matchesCount; i++) {
      roundMatches.push({
        id: `r${rIndex}_m${i}`,
        player1: roundParticipants[i * 2] || null,
        player2: roundParticipants[i * 2 + 1] || null,
        winner: null,
        score: null
      });
    }
    rounds.push({
      title: roundTitle,
      matches: roundMatches
    });
    roundParticipants = Array(matchesCount).fill(null);
  });

  tournamentState = {
    tier: tierKey,
    tierName: config.name,
    config: config,
    userPlayer: userPlayer,
    rounds: rounds,
    currentRoundIndex: 0,
    matchesWon: 0,
    isFinished: false,
    wonTournament: false
  };

  updateTournamentBanner();
}

function getActiveUserMatch() {
  if (!tournamentState) return null;
  const currentRound = tournamentState.rounds[tournamentState.currentRoundIndex];
  if (!currentRound) return null;
  return currentRound.matches.find(m => m.player1?.isUser || m.player2?.isUser) || null;
}

function updateTournamentBanner() {
  if (!tournamentState || gameMode !== 'tournament') return;

  const currentRound = tournamentState.rounds[tournamentState.currentRoundIndex];
  const activeMatch = getActiveUserMatch();
  if (!currentRound || !activeMatch) return;

  const user = activeMatch.player1.isUser ? activeMatch.player1 : activeMatch.player2;
  const opponent = activeMatch.player1.isUser ? activeMatch.player2 : activeMatch.player1;

  document.querySelector('#banner-stage-text').textContent = `${tournamentState.tierName.toUpperCase()} · ${currentRound.title.toUpperCase()} (ROUND ${tournamentState.currentRoundIndex + 1} OF ${tournamentState.rounds.length})`;
  document.querySelector('#topbar-mode-text').textContent = `🏆 WORLD TOURNAMENT · ${tournamentState.tierName.toUpperCase()}`;

  // User card
  document.querySelector('#user-name').textContent = user.name;
  document.querySelector('#user-flag').textContent = user.flag;
  document.querySelector('#user-elo').textContent = `${user.elo} Elo`;
  document.querySelector('#user-origin').textContent = `${user.country} · Host`;

  // Opponent card
  document.querySelector('#opponent-name').textContent = opponent.name;
  document.querySelector('#opponent-flag').textContent = opponent.flag;
  document.querySelector('#opponent-elo').textContent = `${opponent.elo} Elo`;
  document.querySelector('#opponent-origin').textContent = `${opponent.city}, ${opponent.country}`;

  // Speech bubble
  document.querySelector('#opponent-speech-text').textContent = `${opponent.name}: "${opponent.taunt || 'Good luck, let us play!'}"`;

  // Sidebar piece labels
  document.querySelector('#red-player-label').textContent = `${user.flag} ${user.name}`;
  document.querySelector('#blue-player-label').textContent = `${opponent.flag} ${opponent.name}`;
}

function openBracketModal() {
  if (!tournamentState) return;
  const container = document.querySelector('#bracket-tree-content');
  container.replaceChildren();

  document.querySelector('#bracket-modal-title').textContent = `${tournamentState.tierName} World Tournament Bracket`;
  document.querySelector('#bracket-modal-subtitle').textContent = `Follow ${tournamentState.userPlayer.name}'s path across worldwide competition`;

  tournamentState.rounds.forEach((round, roundIndex) => {
    const col = document.createElement('div');
    col.className = 'bracket-column';

    const header = document.createElement('div');
    header.className = 'bracket-col-header';
    header.textContent = round.title;
    col.append(header);

    const matchesList = document.createElement('div');
    matchesList.className = 'bracket-matches-list';

    const visibleMatches = round.matches.slice(0, 16);

    visibleMatches.forEach(match => {
      const isUserMatch = match.player1?.isUser || match.player2?.isUser;
      const isActive = isUserMatch && roundIndex === tournamentState.currentRoundIndex;

      const node = document.createElement('div');
      node.className = `bracket-match-node ${isUserMatch ? 'is-user-match' : ''} ${isActive ? 'active-match' : ''}`;

      const p1 = match.player1;
      const p2 = match.player2;

      const p1Slot = document.createElement('div');
      p1Slot.className = `bracket-player-slot ${p1?.isUser ? 'is-user' : ''} ${match.winner === p1 ? 'is-winner' : match.winner && match.winner !== p1 ? 'is-loser' : ''}`;
      p1Slot.innerHTML = `<span class="slot-name">${p1 ? `${p1.flag} ${p1.name}` : '<em style="color:#aaa;">TBD</em>'}</span><span class="slot-seed">${p1 ? `${p1.elo}` : ''}</span>`;

      const p2Slot = document.createElement('div');
      p2Slot.className = `bracket-player-slot ${p2?.isUser ? 'is-user' : ''} ${match.winner === p2 ? 'is-winner' : match.winner && match.winner !== p2 ? 'is-loser' : ''}`;
      p2Slot.innerHTML = `<span class="slot-name">${p2 ? `${p2.flag} ${p2.name}` : '<em style="color:#aaa;">TBD</em>'}</span><span class="slot-seed">${p2 ? `${p2.elo}` : ''}</span>`;

      node.append(p1Slot, p2Slot);
      matchesList.append(node);
    });

    if (round.matches.length > 16) {
      const moreNote = document.createElement('div');
      moreNote.style.cssText = 'font-size: 10px; color: #888; text-align: center; padding: 6px;';
      moreNote.textContent = `+ ${round.matches.length - 16} more matches`;
      matchesList.append(moreNote);
    }

    col.append(matchesList);
    container.append(col);
  });

  bracketModal.hidden = false;
}

// ----------------------------------------------------
// Game Board & Core Mechanics
// ----------------------------------------------------
function phase() {
  return state.placed.red === piecesPerPlayer && state.placed.blue === piecesPerPlayer ? 'moving' : 'placing';
}

function pieceCount(color) {
  return state.board.filter(piece => piece === color).length;
}

function isInMill(index, color, board = state.board) {
  return mills.some(mill => mill.includes(index) && mill.every(point => board[point] === color));
}

function capturablePieces(color) {
  const pieces = state.board.map((piece, index) => piece === color ? index : -1).filter(index => index !== -1);
  const outsideMills = pieces.filter(index => !isInMill(index, color));
  return outsideMills.length ? outsideMills : pieces;
}

function hasMove(color) {
  const pieces = state.board.map((piece, index) => piece === color ? index : -1).filter(index => index !== -1);
  const empty = state.board.some(piece => piece === null);
  if (pieces.length === 3 && empty) return true;
  return pieces.some(index => [...neighbors[index]].some(next => state.board[next] === null));
}

function handlePoint(index) {
  if (state.winner || isAnimatingMove) return;

  // If in tournament or AI mode and it is the opponent's turn, ignore human input
  if ((gameMode === 'tournament' || gameMode === 'ai') && state.current === 'blue') return;

  // If in online mode and not your turn or waiting for opponent
  if (gameMode === 'online') {
    if (!onlineState.guestConnected && onlineState.role === 'host') {
      render('Waiting for opponent to connect on phone or computer...');
      return;
    }
    if (state.current !== onlineState.myColor) {
      render(`Waiting for ${onlineState.opponentName}'s move...`);
      return;
    }
  }

  const occupant = state.board[index];

  if (state.pendingCapture) {
    if (occupant === other[state.current] && capturablePieces(occupant).includes(index)) {
      state.board[index] = null;
      state.pendingCapture = false;
      playSound('capture');

      if (gameMode === 'online' && onlineState.roomId) {
        sendOnlineMove({
          type: 'capture',
          point: index,
          color: onlineState.myColor,
          boardState: getBoardStateSnapshot()
        });
      }

      finishTurn();
    }
    return;
  }

  if (phase() === 'placing') {
    if (occupant !== null) return;
    state.board[index] = state.current;
    state.placed[state.current]++;
    state.lastMove = index;
    playSound('place');
    const millFormed = completeMill(index);

    if (gameMode === 'online' && onlineState.roomId) {
      sendOnlineMove({
        type: 'place',
        point: index,
        color: onlineState.myColor,
        completesMill: millFormed,
        boardState: getBoardStateSnapshot()
      });
      if (millFormed) return;
    }

    if (millFormed) return;
    finishTurn();
    return;
  }

  if (state.selected === null) {
    if (occupant === state.current) {
      state.selected = index;
      render();
    }
    return;
  }

  if (occupant === state.current) {
    state.selected = (state.selected === index) ? null : index;
    render();
    return;
  }
  if (occupant !== null || !isLegalDestination(state.selected, index)) return;

  const origin = state.selected;
  executeSlideMove(origin, index);
}

let isAnimatingMove = false;

function performSlideMove(fromIndex, toIndex, callback) {
  if (isAnimatingMove) return;
  isAnimatingMove = true;

  const fromBtn = pointButtons[fromIndex];
  const toBtn = pointButtons[toIndex];
  const movingColor = state.board[fromIndex] || state.current;

  const pointsRect = pointsElement.getBoundingClientRect();
  const fromRect = fromBtn.getBoundingClientRect();
  const toRect = toBtn.getBoundingClientRect();

  const startX = fromRect.left + fromRect.width / 2 - pointsRect.left;
  const startY = fromRect.top + fromRect.height / 2 - pointsRect.top;
  const endX = toRect.left + toRect.width / 2 - pointsRect.left;
  const endY = toRect.top + toRect.height / 2 - pointsRect.top;

  // Temporarily hide origin cow during slide
  const originCow = fromBtn.querySelector('.cow');
  if (originCow) originCow.style.opacity = '0';

  // Create sliding clone element
  const clone = document.createElement('div');
  clone.className = `sliding-cow-clone ${movingColor}`;
  clone.style.width = `${fromRect.width * 0.78}px`;
  clone.style.height = `${fromRect.height * 0.78}px`;
  clone.style.left = `${startX}px`;
  clone.style.top = `${startY}px`;
  pointsElement.appendChild(clone);

  playSound('place');

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      clone.style.left = `${endX}px`;
      clone.style.top = `${endY}px`;
    });
  });

  setTimeout(() => {
    clone.remove();
    isAnimatingMove = false;
    if (callback) callback();
  }, 285);
}

function executeSlideMove(origin, destination) {
  performSlideMove(origin, destination, () => {
    state.board[origin] = null;
    state.board[destination] = state.current;
    state.selected = null;
    state.lastMove = destination;
    const millFormed = completeMill(destination);

    if (gameMode === 'online' && onlineState.roomId) {
      sendOnlineMove({
        type: 'slide',
        from: origin,
        to: destination,
        color: onlineState.myColor,
        completesMill: millFormed,
        boardState: getBoardStateSnapshot()
      });
      if (millFormed) return;
    }

    if (millFormed) return;
    finishTurn();
  });
}

function isLegalDestination(from, to) {
  if (state.board[to] !== null) return false;
  if (pieceCount(state.current) === 3) return true;
  return neighbors[from].has(to);
}

function completeMill(index) {
  if (!isInMill(index, state.current)) return false;
  playSound('mill');
  if (!capturablePieces(other[state.current]).length) return false;
  state.pendingCapture = true;

  if ((gameMode === 'tournament' || gameMode === 'ai') && state.current === 'blue') {
    render('Opponent made a mill! Removing one of your cows...');
    triggerOpponentCapture();
  } else if (gameMode === 'online') {
    const isMe = (state.current === onlineState.myColor);
    render(isMe ? 'Mill formed! Select an opposing cow to remove.' : `${onlineState.opponentName} formed a mill and is choosing a cow to remove...`);
  } else {
    render('Mill! Remove one opposing cow.');
  }
  return true;
}

function checkGameOver() {
  if (phase() !== 'moving' || state.winner) return false;

  const current = state.current;
  const opp = other[current];

  // 1. A player with fewer than 3 cows has lost
  if (pieceCount(current) < 3) {
    state.winner = opp;
    state.winReason = 'elimination';
    state.loser = current;
    saveGame();
    onGameEnded();
    render();
    return true;
  }
  if (pieceCount(opp) < 3) {
    state.winner = current;
    state.winReason = 'elimination';
    state.loser = opp;
    saveGame();
    onGameEnded();
    render();
    return true;
  }

  // 2. The player who cannot move has lost!
  if (!hasMove(current)) {
    state.winner = opp;
    state.winReason = 'blocked';
    state.loser = current;
    saveGame();
    onGameEnded();
    render();
    return true;
  }

  return false;
}

function finishTurn() {
  state.turns++;
  state.current = other[state.current];

  if (checkGameOver()) return;

  render();
  if ((gameMode === 'tournament' || gameMode === 'ai') && state.current === 'blue' && !state.winner) {
    triggerOpponentTurn();
  }
}

function onGameEnded() {
  stopMatchTimer();
  if (gameMode !== 'tournament' || !tournamentState) return;

  const activeMatch = getActiveUserMatch();
  if (!activeMatch) return;

  if (state.winner === 'red') {
    // User won the match!
    playSound('victory');
    activeMatch.winner = activeMatch.player1.isUser ? activeMatch.player1 : activeMatch.player2;
    activeMatch.score = `${pieceCount('red')} - ${pieceCount('blue')}`;
    tournamentState.matchesWon++;
    tournamentState.userPlayer.elo += 28;

    // Simulate other matches in current round
    simulateOtherMatches(tournamentState.currentRoundIndex);

    const isFinalRound = tournamentState.currentRoundIndex === tournamentState.rounds.length - 1;

    if (isFinalRound) {
      // WORLD CHAMPION!
      tournamentState.isFinished = true;
      tournamentState.wonTournament = true;
      launchConfetti();
      saveTournamentRecord(true);
      showChampionModal();
    } else {
      // Advance to next round
      advanceToNextRound();
      showRoundVictoryModal();
    }
  } else {
    // User knocked out
    playSound('defeat');
    activeMatch.winner = activeMatch.player1.isUser ? activeMatch.player2 : activeMatch.player1;
    activeMatch.score = `${pieceCount('blue')} - ${pieceCount('red')}`;
    tournamentState.isFinished = true;
    saveTournamentRecord(false);
    setTimeout(() => {
      alert(`Knocked out in ${tournamentState.rounds[tournamentState.currentRoundIndex].title} by ${activeMatch.winner.name} ${activeMatch.winner.flag}. Well played!`);
    }, 400);
  }
}

function simulateOtherMatches(roundIndex) {
  const round = tournamentState.rounds[roundIndex];
  round.matches.forEach(match => {
    if (match.winner) return;
    if (match.player1 && match.player2) {
      const eloDiff = match.player1.elo - match.player2.elo;
      const probP1 = 1 / (1 + Math.pow(10, -eloDiff / 400));
      const p1Wins = Math.random() < probP1;
      match.winner = p1Wins ? match.player1 : match.player2;
      match.score = p1Wins ? 'W - L' : 'L - W';
    }
  });
}

function advanceToNextRound() {
  const currentRound = tournamentState.rounds[tournamentState.currentRoundIndex];
  const nextRoundIndex = tournamentState.currentRoundIndex + 1;
  const nextRound = tournamentState.rounds[nextRoundIndex];
  if (!nextRound) return;

  for (let i = 0; i < currentRound.matches.length; i += 2) {
    const nextMatchIndex = Math.floor(i / 2);
    const m1 = currentRound.matches[i];
    const m2 = currentRound.matches[i + 1];
    if (nextRound.matches[nextMatchIndex]) {
      nextRound.matches[nextMatchIndex].player1 = m1?.winner || null;
      nextRound.matches[nextMatchIndex].player2 = m2?.winner || null;
    }
  }

  tournamentState.currentRoundIndex = nextRoundIndex;
  updateTournamentBanner();
}

function showRoundVictoryModal() {
  const nextRound = tournamentState.rounds[tournamentState.currentRoundIndex];
  document.querySelector('#advance-heading').textContent = `Advancing to ${nextRound.title}!`;
  document.querySelector('#advance-details').textContent = `You won the match! Next opponent is locked into the bracket.`;
  document.querySelector('#stat-match-turns').textContent = String(state.turns);
  document.querySelector('#stat-match-cows').textContent = String(pieceCount('red'));
  document.querySelector('#stat-match-rating').textContent = '+28 Elo';
  roundVictoryModal.hidden = false;
}

function showChampionModal() {
  document.querySelector('#champ-congrats').textContent = `WORLD CHAMPION! 🥇`;
  document.querySelector('#champ-desc').textContent = `Congratulations ${tournamentState.userPlayer.name}! You conquered all ${tournamentState.rounds.length} knockout rounds of the ${tournamentState.tierName} World Tournament.`;
  document.querySelector('#champ-stat-tier').textContent = tournamentState.tierName;
  document.querySelector('#champ-stat-matches').textContent = String(tournamentState.matchesWon);
  document.querySelector('#champ-stat-title').textContent = 'Grandmaster';
  championModal.hidden = false;
}

async function saveTournamentRecord(won) {
  if (!tournamentState) return;
  try {
    await fetch('/api/tournaments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        player_name: tournamentState.userPlayer.name,
        player_country: `${tournamentState.userPlayer.flag} ${tournamentState.userPlayer.country}`,
        tier: tournamentState.tierName,
        stage_reached: won ? 'Champion 🏆' : tournamentState.rounds[tournamentState.currentRoundIndex]?.title || 'Knockout',
        won_tournament: won ? 1 : 0,
        matches_won: tournamentState.matchesWon
      })
    });
  } catch (e) {
    console.error('Could not save tournament entry:', e);
  }
}

// ----------------------------------------------------
// Smart AI for Worldwide Opponent
// ----------------------------------------------------
function triggerOpponentTurn() {
  const opponentPing = document.querySelector('#opponent-ping');
  const opponentStatus = document.querySelector('#opponent-status-text');
  if (opponentPing) opponentPing.className = 'status-ping-dot thinking';
  if (opponentStatus) opponentStatus.textContent = 'Thinking...';

  const delay = Math.floor(Math.random() * 300) + 550;

  setTimeout(() => {
    if (state.winner || state.current !== 'blue') return;

    if (phase() === 'placing') {
      const bestMove = getBestPlacementIndex('blue');
      state.board[bestMove] = 'blue';
      state.placed.blue++;
      state.lastMove = bestMove;
      playSound('place');

      if (opponentPing) opponentPing.className = 'status-ping-dot';
      if (opponentStatus) opponentStatus.textContent = 'Placed cow';

      if (completeMill(bestMove)) return;
      finishTurn();
    } else {
      const bestMove = getBestMovementMove('blue');
      if (bestMove) {
        if (opponentPing) opponentPing.className = 'status-ping-dot';
        if (opponentStatus) opponentStatus.textContent = 'Sliding cow...';
        executeSlideMove(bestMove.from, bestMove.to);
      } else {
        // No legal move
        state.winner = 'red';
        saveGame();
        onGameEnded();
        render();
      }
    }
  }, delay);
}

function triggerOpponentCapture() {
  const opponentPing = document.querySelector('#opponent-ping');
  const opponentStatus = document.querySelector('#opponent-status-text');
  if (opponentPing) opponentPing.className = 'status-ping-dot thinking';
  if (opponentStatus) opponentStatus.textContent = 'Calculating optimal capture...';

  setTimeout(() => {
    if (!state.pendingCapture || state.current !== 'blue') return;

    const bestTarget = getBestCaptureIndex('blue');
    if (bestTarget !== null) {
      state.board[bestTarget] = null;
      state.pendingCapture = false;
      playSound('capture');
      if (opponentPing) opponentPing.className = 'status-ping-dot';
      if (opponentStatus) opponentStatus.textContent = 'Captured strategic cow';
      finishTurn();
    }
  }, 600);
}

function getBestCaptureIndex(color) {
  const opponentColor = other[color];
  const capturables = capturablePieces(opponentColor);
  if (!capturables.length) return null;

  let bestTarget = capturables[0];
  let highestThreat = -999999;

  for (const target of capturables) {
    let score = 0;

    // 1. Critical: Is this cow part of an imminent opponent mill (2 in a row + 1 open spot)?
    mills.forEach(mill => {
      if (mill.includes(target)) {
        const oppCount = mill.filter(p => state.board[p] === opponentColor).length;
        const emptyCount = mill.filter(p => state.board[p] === null).length;
        if (oppCount === 2 && emptyCount === 1) {
          score += 15000; // Must destroy opponent's mill setup!
        } else if (oppCount === 2) {
          score += 5000;
        } else if (oppCount === 1 && emptyCount === 2) {
          score += 1800;
        }
      }
    });

    // 2. Trapping pressure: does removing this cow further reduce opponent mobility?
    const testBoard = [...state.board];
    testBoard[target] = null;
    let oppMobility = 0;
    testBoard.forEach((p, idx) => {
      if (p === opponentColor) {
        [...neighbors[idx]].forEach(n => {
          if (testBoard[n] === null) oppMobility++;
        });
      }
    });
    score += (24 - oppMobility) * 250;

    // 3. Strategic junction weighting
    const junctionVal = [
      4, 8, 4, 8, 4, 8, 4, 8,
      5, 12, 5, 12, 5, 12, 5, 12,
      6, 10, 6, 10, 6, 10, 6, 10
    ];
    score += (junctionVal[target] || 5) * 120;

    if (score > highestThreat) {
      highestThreat = score;
      bestTarget = target;
    }
  }

  return bestTarget;
}

function getBestPlacementIndex(color) {
  const openPoints = state.board.map((val, idx) => val === null ? idx : -1).filter(idx => idx !== -1);
  if (!openPoints.length) return 0;
  const opponentColor = other[color];

  let bestIndex = openPoints[0];
  let maxScore = -9999999;

  const junctionBonus = [
    400, 800, 400, 800, 400, 800, 400, 800,
    500, 1200, 500, 1200, 500, 1200, 500, 1200,
    600, 1000, 600, 1000, 600, 1000, 600, 1000
  ];

  for (const point of openPoints) {
    let score = junctionBonus[point] || 500;

    // 1. Immediate Mill (Supreme Priority)
    const testBoardMe = [...state.board];
    testBoardMe[point] = color;
    if (isInMill(point, color, testBoardMe)) {
      score += 70000;
    }

    // 2. Must Block Opponent Mill
    const testBoardOpp = [...state.board];
    testBoardOpp[point] = opponentColor;
    if (isInMill(point, opponentColor, testBoardOpp)) {
      score += 50000;
    }

    // 3. Double Threat / Fork Creation
    let myThreats = 0;
    mills.forEach(mill => {
      if (mill.includes(point)) {
        const myCount = mill.filter(p => testBoardMe[p] === color).length;
        const emptyCount = mill.filter(p => testBoardMe[p] === null).length;
        if (myCount === 2 && emptyCount === 1) myThreats++;
      }
    });
    if (myThreats >= 2) {
      score += 24000; // Guaranteed mill next turn!
    } else if (myThreats === 1) {
      score += 5000;
    }

    // 4. Block Opponent Fork
    let oppThreats = 0;
    mills.forEach(mill => {
      if (mill.includes(point)) {
        const oppCount = mill.filter(p => testBoardOpp[p] === opponentColor).length;
        const emptyCount = mill.filter(p => testBoardOpp[p] === null).length;
        if (oppCount === 2 && emptyCount === 1) oppThreats++;
      }
    });
    if (oppThreats >= 2) {
      score += 19000; // Block fork!
    }

    // 5. Box-in pressure: reduce adjacent opponent freedom
    [...neighbors[point]].forEach(n => {
      if (state.board[n] === opponentColor) {
        score += 400;
      }
    });

    if (score > maxScore) {
      maxScore = score;
      bestIndex = point;
    }
  }

  return bestIndex;
}

function getBestMovementMove(color) {
  const opponentColor = other[color];
  const isFlying = pieceCount(color) === 3;
  const oppIsFlying = pieceCount(opponentColor) === 3;
  const myPieces = state.board.map((p, idx) => p === color ? idx : -1).filter(idx => idx !== -1);
  const legalMoves = [];

  myPieces.forEach(from => {
    const destinations = isFlying
      ? state.board.map((val, idx) => val === null ? idx : -1).filter(idx => idx !== -1)
      : [...neighbors[from]].filter(to => state.board[to] === null);

    destinations.forEach(to => {
      legalMoves.push({ from, to });
    });
  });

  if (!legalMoves.length) return null;

  // Scan for imminent opponent mills (can Red complete a mill on their very next turn?)
  const oppImminentDestinations = new Set();
  const oppPieces = state.board.map((p, idx) => p === opponentColor ? idx : -1).filter(idx => idx !== -1);
  oppPieces.forEach(oppFrom => {
    const oppDests = oppIsFlying
      ? state.board.map((val, idx) => val === null ? idx : -1).filter(idx => idx !== -1)
      : [...neighbors[oppFrom]].filter(to => state.board[to] === null);

    oppDests.forEach(oppTo => {
      const tb = [...state.board];
      tb[oppFrom] = null;
      tb[oppTo] = opponentColor;
      if (isInMill(oppTo, opponentColor, tb)) {
        oppImminentDestinations.add(oppTo);
      }
    });
  });

  let bestMove = legalMoves[0];
  let maxScore = -99999999;

  legalMoves.forEach(move => {
    let score = 0;
    const testBoard = [...state.board];
    testBoard[move.from] = null;
    testBoard[move.to] = color;

    // 1. Move forms a mill!
    const formsMill = isInMill(move.to, color, testBoard);
    if (formsMill) {
      score += 45000;
      // If capturing will reduce opponent to 2 cows -> INSTANT GAME WIN!
      if (pieceCount(opponentColor) === 3) {
        score += 200000;
      }
    }

    // 2. Move directly traps/blocks opponent -> INSTANT WIN!
    let oppCanMove = false;
    if (oppIsFlying) {
      oppCanMove = testBoard.some(p => p === null);
    } else {
      oppCanMove = oppPieces.some(oppP => {
        if (oppP === move.from) return false;
        return [...neighbors[oppP]].some(n => testBoard[n] === null);
      });
    }
    if (!oppCanMove) {
      score += 250000; // Immediate win by trapping opponent!
    }

    // 3. Move blocks an imminent opponent mill destination
    if (oppImminentDestinations.has(move.to)) {
      score += 30000; // Crucial defensive block!
    }

    // 4. Rocking Mill ("Open and Close") Setup
    const wasInMill = isInMill(move.from, color, state.board);
    if (wasInMill) {
      if (formsMill) {
        score += 15000; // Transitioned from one mill into another!
      } else {
        // Did we move to an adjacent point that can step right back into 'from'?
        if (neighbors[move.to].has(move.from)) {
          score += 14000; // Rocking mill setup! Can close the mill on next turn!
        } else {
          score -= 7000; // Broke mill without quick recovery
        }
      }
    }

    // 5. Lookahead: Check if opponent can form a mill on their counter-move
    let oppCounterMill = false;
    let oppFutureMovesCount = 0;
    oppPieces.forEach(oppFrom => {
      const oppDests = oppIsFlying
        ? testBoard.map((val, idx) => val === null ? idx : -1).filter(idx => idx !== -1)
        : [...neighbors[oppFrom]].filter(to => testBoard[to] === null);

      oppDests.forEach(oppTo => {
        oppFutureMovesCount++;
        const counterBoard = [...testBoard];
        counterBoard[oppFrom] = null;
        counterBoard[oppTo] = opponentColor;
        if (isInMill(oppTo, opponentColor, counterBoard)) {
          oppCounterMill = true;
        }
      });
    });

    if (oppCounterMill && !formsMill) {
      score -= 32000; // Severe danger: opponent will mill on next turn!
    }

    // 6. Restrict opponent mobility (suffocate their options)
    score += (30 - oppFutureMovesCount) * 180;

    // 7. Maximize Blue's own mobility
    let myFutureMoves = 0;
    testBoard.forEach((p, idx) => {
      if (p === color) {
        [...neighbors[idx]].forEach(n => {
          if (testBoard[n] === null) myFutureMoves++;
        });
      }
    });
    score += myFutureMoves * 60;

    // 8. Fork creation in movement
    let createdThreats = 0;
    mills.forEach(mill => {
      if (mill.includes(move.to)) {
        const myCount = testBoard.filter(p => testBoard[p] === color).length;
        const emptyCount = testBoard.filter(p => testBoard[p] === null).length;
        if (myCount === 2 && emptyCount === 1) createdThreats++;
      }
    });
    if (createdThreats >= 2) score += 11000;

    if (score > maxScore) {
      maxScore = score;
      bestMove = move;
    }
  });

  return bestMove;
}

// ----------------------------------------------------
// UI Render
// ----------------------------------------------------
function render(message) {
  const currentPhase = phase();
  document.querySelector('#phase-label').textContent = state.winner ? 'FINISHED' : state.pendingCapture ? 'CAPTURE' : currentPhase.toUpperCase();
  document.querySelector('#turn-name').textContent = state.winner ? `${capitalize(state.winner)} wins` : `${capitalize(state.current)}'s turn`;
  document.querySelector('#turn-disc').className = `turn-disc ${state.winner || state.current}`;
  document.querySelector('#red-count').textContent = currentPhase === 'placing' ? piecesPerPlayer - state.placed.red : pieceCount('red');
  document.querySelector('#blue-count').textContent = currentPhase === 'placing' ? piecesPerPlayer - state.placed.blue : pieceCount('blue');
  document.querySelector('#red-score-row').classList.toggle('active', !state.winner && state.current === 'red');
  document.querySelector('#blue-score-row').classList.toggle('active', !state.winner && state.current === 'blue');
  document.querySelectorAll('.score-caption').forEach(element => {
    element.textContent = currentPhase === 'placing' ? 'to place' : 'on board';
  });

  // Tournament / Online banner turn highlights
  if (gameMode === 'tournament' || gameMode === 'online') {
    const userCard = document.querySelector('#user-card');
    const oppCard = document.querySelector('#opponent-card');
    const userStatusText = document.querySelector('#user-status-text');
    const oppStatusText = document.querySelector('#opponent-status-text');

    if (userCard && oppCard) {
      const isMyTurn = (gameMode === 'online')
        ? (state.current === onlineState.myColor)
        : (state.current === 'red');

      if (state.winner) {
        userCard.classList.remove('is-turn');
        oppCard.classList.remove('is-turn');
      } else if (isMyTurn) {
        userCard.classList.add('is-turn');
        oppCard.classList.remove('is-turn');
        if (userStatusText) userStatusText.textContent = state.pendingCapture ? 'Choose cow to remove' : 'Your turn';
        if (oppStatusText) oppStatusText.textContent = 'Waiting for your move...';
      } else {
        userCard.classList.remove('is-turn');
        oppCard.classList.add('is-turn');
        if (userStatusText) userStatusText.textContent = 'Waiting for opponent...';
        if (oppStatusText) oppStatusText.textContent = state.pendingCapture ? 'Choosing cow to remove' : 'Opponent is thinking...';
      }
    }
  }

  if (state.winner) {
    if (state.winReason === 'blocked') {
      const loser = state.loser ? capitalize(state.loser) : capitalize(other[state.winner]);
      statusElement.textContent = `${loser} cannot move and has lost! ${capitalize(state.winner)} wins.`;
    } else {
      statusElement.textContent = `${capitalize(state.winner)} wins. Start a new game to play again.`;
    }
  } else if (state.pendingCapture) {
    statusElement.textContent = message || 'Choose an opposing cow to remove.';
  } else if (message) {
    statusElement.textContent = message;
  } else if (currentPhase === 'placing') {
    statusElement.textContent = `Place a ${pieceName} on any open point. ${piecesPerPlayer - state.placed[state.current]} left to place.`;
  } else if (pieceCount(state.current) === 3) {
    statusElement.textContent = state.selected !== null
      ? 'Flying phase: Click any highlighted golden point on the board to fly your cow there.'
      : 'Flying phase (3 cows remaining): Click one of your cows to select it, then fly to any open point!';
  } else {
    statusElement.textContent = state.selected !== null
      ? 'Cow selected! Drag or click any highlighted golden point along the lines to slide your cow.'
      : 'Moving phase: Drag or click one of your cows to slide it along the lines from point to point.';
  }

  // Center Board "YOU WON" Victory Overlay
  const centerOverlay = document.querySelector('#board-center-overlay');
  const victoryH1 = document.querySelector('#board-victory-text');
  const victoryReason = document.querySelector('#board-victory-reason');
  const victoryBtn = document.querySelector('#board-victory-btn');
  const victoryBadge = document.querySelector('#board-victory-badge');

  if (centerOverlay && victoryH1) {
    if (state.winner) {
      centerOverlay.hidden = false;
      const isOnlineWin = (gameMode === 'online' && state.winner === onlineState.myColor);
      const isTournamentWin = (gameMode === 'tournament' && state.winner === 'red');
      const isAiWin = (gameMode === 'ai' && state.winner === 'red');
      const isLocalWin = (gameMode === 'local' && state.winner);
      if ((isOnlineWin || isTournamentWin || isAiWin || isLocalWin) && !celebrationTriggered) {
        celebrationTriggered = true;
        launchFirecrackersAndRedStars();
      }
      if (gameMode === 'online') {
        if (state.winner === onlineState.myColor) {
          if (victoryBadge) victoryBadge.textContent = state.winReason === 'blocked' ? '🚫 OPPONENT CANNOT MOVE' : '🏆 VICTORY';
          victoryH1.textContent = 'YOU WON';
          if (victoryReason) {
            victoryReason.textContent = state.winReason === 'blocked'
              ? `${onlineState.opponentName} cannot move any cows! The one who can't move has lost.`
              : `You reduced ${onlineState.opponentName}'s herd down to 2 cows!`;
          }
          if (victoryBtn) victoryBtn.textContent = 'Request Rematch ⚔️';
        } else {
          const winnerName = onlineState.opponentName;
          if (victoryBadge) victoryBadge.textContent = state.winReason === 'blocked' ? '🚫 YOU CANNOT MOVE' : '⚔️ MATCH ENDED';
          victoryH1.textContent = state.winReason === 'blocked' ? 'BLOCKED' : 'DEFEATED';
          if (victoryReason) {
            victoryReason.textContent = state.winReason === 'blocked'
              ? 'You have no legal moves remaining. The one who can\'t move has lost!'
              : `${winnerName} won this match.`;
          }
          if (victoryBtn) victoryBtn.textContent = 'Request Rematch ⚔️';
        }
      } else if (gameMode === 'tournament' || gameMode === 'ai') {
        if (state.winner === 'red') {
          if (victoryBadge) victoryBadge.textContent = state.winReason === 'blocked' ? '🚫 OPPONENT CANNOT MOVE' : '🏆 VICTORY';
          victoryH1.textContent = 'YOU WON';
          if (victoryReason) {
            victoryReason.textContent = state.winReason === 'blocked'
              ? 'Opponent cannot move any cows! They are completely blocked and have lost.'
              : 'You eliminated the opponent\'s herd down to 2 cows!';
          }
          if (victoryBtn) {
            victoryBtn.textContent = (tournamentState && tournamentState.currentRoundIndex < tournamentState.rounds.length - 1)
              ? 'Next Round ▶'
              : 'Claim Trophy 🏆';
          }
        } else {
          if (victoryBadge) victoryBadge.textContent = state.winReason === 'blocked' ? '🚫 YOU CANNOT MOVE' : '⚔️ MATCH ENDED';
          victoryH1.textContent = state.winReason === 'blocked' ? 'BLOCKED' : 'DEFEATED';
          if (victoryReason) {
            victoryReason.textContent = state.winReason === 'blocked'
              ? 'You have no legal moves remaining. The one who can\'t move has lost!'
              : 'Your herd was reduced below 3 cows.';
          }
          if (victoryBtn) victoryBtn.textContent = 'Try Again';
        }
      } else {
        const winnerName = capitalize(state.winner);
        const loserName = state.loser ? capitalize(state.loser) : capitalize(other[state.winner]);
        if (victoryBadge) victoryBadge.textContent = state.winReason === 'blocked' ? `🚫 ${loserName.toUpperCase()} CANNOT MOVE` : '🏆 VICTORY';
        victoryH1.textContent = state.winner === 'red' ? 'YOU WON' : `${winnerName.toUpperCase()} WON`;
        if (victoryReason) {
          victoryReason.textContent = state.winReason === 'blocked'
            ? `${loserName} cannot move! The one who can't move has lost.`
            : `${loserName} has fewer than 3 cows left and has lost.`;
        }
        if (victoryBtn) victoryBtn.textContent = 'Play Again';
      }
    } else {
      centerOverlay.hidden = true;
    }
  }

  pointButtons.forEach((button, index) => {
    const piece = state.board[index];
    const canCapture = state.pendingCapture && piece === other[state.current] && capturablePieces(piece).includes(index);
    const legal = state.selected !== null && isLegalDestination(state.selected, index);
    button.className = 'point';
    if (piece) {
      button.classList.add('occupied');
      const canDrag = phase() === 'moving' && piece === state.current && (
        gameMode === 'local' ||
        (gameMode === 'ai' && state.current === 'red') ||
        (gameMode === 'tournament' && state.current === 'red') ||
        (gameMode === 'online' && state.current === onlineState.myColor)
      );
      button.innerHTML = `<span class="cow ${piece} ${canDrag ? 'draggable' : ''}"></span>`;
    } else {
      if (legal) {
        button.classList.add('legal-dest');
        button.innerHTML = '<span class="dest-indicator"></span>';
      } else {
        button.replaceChildren();
      }
    }
    if (index === state.selected) button.classList.add('selected');
    if (index === state.lastMove) button.classList.add('last-move');
    if (canCapture) button.classList.add('capture-target');
    button.disabled = Boolean(state.winner);
    button.setAttribute('aria-label', pointLabel(index, piece, canCapture, legal));
  });
}

function pointLabel(index, piece, canCapture, legal) {
  const [row, column] = positions[index];
  const coordinate = `point ${row + 1}, ${column + 1}`;
  if (canCapture) return `${coordinate}, remove ${piece} cow`;
  if (piece) return `${coordinate}, ${piece} cow`;
  return legal ? `${coordinate}, empty, legal move` : `${coordinate}, empty`;
}

function capitalize(value) {
  return value[0].toUpperCase() + value.slice(1);
}

function startNewGame() {
  celebrationTriggered = false;
  state.board = Array(positions.length).fill(null);
  state.placed = { red: 0, blue: 0 };
  state.current = 'red';
  state.selected = null;
  state.pendingCapture = false;
  state.winner = null;
  state.winReason = null;
  state.turns = 0;
  state.lastMove = null;
  const centerOverlay = document.querySelector('#board-center-overlay');
  if (centerOverlay) centerOverlay.hidden = true;
  if (gameMode === 'tournament') {
    startMatchTimer();
  } else {
    stopMatchTimer();
  }
  render();
}

document.querySelector('#board-victory-btn')?.addEventListener('click', () => {
  const centerOverlay = document.querySelector('#board-center-overlay');
  if (centerOverlay) centerOverlay.hidden = true;

  if (gameMode === 'online') {
    requestOnlineRematch();
    return;
  }
  if (gameMode === 'tournament' && tournamentState) {
    if (state.winner === 'red') {
      const isFinalRound = tournamentState.currentRoundIndex === tournamentState.rounds.length - 1;
      if (isFinalRound) {
        showChampionModal();
      } else {
        showRoundVictoryModal();
      }
    } else {
      openTournamentSetup();
    }
  } else {
    startNewGame();
  }
});

async function saveGame() {
  try {
    const response = await fetch('/api/games', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        winner: state.winner,
        variant: gameVariant,
        red_cows: pieceCount('red'),
        blue_cows: pieceCount('blue'),
        turns: state.turns
      })
    });
    if (!response.ok) throw new Error('Could not save this game.');
    if (currentHistoryTab === 'matches') await loadHistory();
  } catch (error) {
    statusElement.textContent = `${capitalize(state.winner)} wins. Match history could not be saved.`;
  }
}

async function loadHistory() {
  try {
    const response = await fetch(`/api/games?variant=${gameVariant}`);
    if (!response.ok) throw new Error('History unavailable');
    const games = await response.json();
    document.querySelector('#history-count').textContent = String(games.length);
    if (!games.length) {
      historyElement.innerHTML = '<p class="empty-history">Your finished games will appear here.</p>';
      return;
    }
    historyElement.replaceChildren(...games.map(game => {
      const item = document.createElement('div');
      item.className = 'history-item';
      const winner = document.createElement('span');
      winner.className = 'history-winner';
      winner.innerHTML = `<span class="score-disc ${game.winner}"></span>${capitalize(game.winner)} wins`;
      const date = document.createElement('span');
      date.className = 'history-date';
      date.textContent = new Date(`${game.finished_at.replace(' ', 'T')}Z`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      const meta = document.createElement('span');
      meta.className = 'history-meta';
      meta.textContent = `${game.red_cows} red · ${game.blue_cows} blue · ${game.turns} turns`;
      item.append(winner, date, meta);
      return item;
    }));
  } catch {
    historyElement.innerHTML = '<p class="empty-history">Start the local server to save match history.</p>';
  }
}

async function loadTournamentHistory() {
  try {
    const response = await fetch('/api/tournaments');
    if (!response.ok) throw new Error('Tournaments unavailable');
    const records = await response.json();
    document.querySelector('#history-count').textContent = String(records.length);
    if (!records.length) {
      historyElement.innerHTML = '<p class="empty-history">Complete tournament runs will appear here.</p>';
      return;
    }
    historyElement.replaceChildren(...records.map(rec => {
      const item = document.createElement('div');
      item.className = 'history-item';
      const winner = document.createElement('span');
      winner.className = 'history-winner';
      winner.innerHTML = `${rec.won_tournament ? '🏆' : '⚔️'} ${rec.player_country} <strong>${rec.player_name}</strong>`;
      const date = document.createElement('span');
      date.className = 'history-date';
      date.textContent = new Date(`${rec.created_at.replace(' ', 'T')}Z`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      const meta = document.createElement('span');
      meta.className = 'history-meta';
      meta.textContent = `${rec.tier} · ${rec.stage_reached} · ${rec.matches_won} matches won`;
      item.append(winner, date, meta);
      return item;
    }));
  } catch {
    historyElement.innerHTML = '<p class="empty-history">Tournament records currently unavailable.</p>';
  }
}

// ----------------------------------------------------
// Theme Management Controller
// ----------------------------------------------------
function applyTheme(themeKey) {
  const normalized = (!themeKey || themeKey === 'default') ? 'default' : themeKey;
  if (normalized === 'default') {
    delete document.documentElement.dataset.theme;
    localStorage.removeItem('morabaraba_theme');
  } else {
    document.documentElement.dataset.theme = normalized;
    localStorage.setItem('morabaraba_theme', normalized);
  }

  // Sync dropdowns
  document.querySelectorAll('.theme-dropdown').forEach(dropdown => {
    dropdown.value = normalized;
  });

  // Sync swatch dots
  document.querySelectorAll('.theme-swatch-dot').forEach(dot => {
    dot.classList.toggle('active', dot.dataset.theme === normalized);
  });
}

function initThemes() {
  const savedTheme = localStorage.getItem('morabaraba_theme') || 'default';
  applyTheme(savedTheme);

  document.querySelectorAll('.theme-dropdown').forEach(dropdown => {
    dropdown.addEventListener('change', (e) => {
      applyTheme(e.target.value);
      playSound('place');
    });
  });

  document.querySelectorAll('.theme-swatch-dot').forEach(dot => {
    dot.addEventListener('click', () => {
      applyTheme(dot.dataset.theme);
      playSound('place');
    });
  });
}

initThemes();

render();
loadHistory();

// Check for URL ?room=CODE to auto-open join online dialog
const urlParams = new URLSearchParams(window.location.search);
const roomParam = urlParams.get('room');
if (roomParam) {
  openOnlineHubModal('join', roomParam.toUpperCase());
}

document.querySelector('#victory-stars-row')?.addEventListener('click', () => {
  launchFirecrackersAndRedStars();
});
document.querySelector('#board-victory-badge')?.addEventListener('click', () => {
  launchFirecrackersAndRedStars();
});
