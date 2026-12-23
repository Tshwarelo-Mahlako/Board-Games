// =======================================================
// LUDO KING - Royal Edition (Web & Mobile HTML5)
// =======================================================

const svgNamespace = 'http://www.w3.org/2000/svg';
const cellSize = 40;

// Layers in SVG
const yardsLayer = document.querySelector('#yards');
const trackLayer = document.querySelector('#track');
const laneLayer = document.querySelector('#home-lanes');
const tokensLayer = document.querySelector('#tokens');
const previewLayer = document.querySelector('#preview-layer');

// UI Elements
const announcerText = document.getElementById('lk-announcer-text');
const centerDice = document.getElementById('center-dice');
const soundToggleBtn = document.getElementById('sound-toggle-btn');
const soundIcon = document.getElementById('sound-icon');
const showPositionsBtn = document.getElementById('show-positions-btn');
const positionsIcon = document.getElementById('positions-icon');
const quickModeToggle = document.getElementById('quick-mode-toggle');
const rulesBtn = document.getElementById('rules-btn');
const resetBtn = document.getElementById('reset-btn');
const rulesModal = document.getElementById('rules-modal');
const rulesClose = document.getElementById('rules-close');
const rulesOkBtn = document.getElementById('rules-ok-btn');
const victoryModal = document.getElementById('victory-modal');
const playAgainBtn = document.getElementById('play-again-btn');
const winnerTitle = document.getElementById('winner-title');
const winnerSubtitle = document.getElementById('winner-subtitle');
const victoryStats = document.getElementById('victory-stats');
const confettiContainer = document.getElementById('confetti-container');
const modeTabs = document.querySelectorAll('.lk-tab[data-mode]');
const playerColorToggle = document.getElementById('player-color-toggle');
const playerColorPanel = document.getElementById('player-color-panel');
const playerColorFields = document.getElementById('player-color-fields');
const quickChatSelect = document.getElementById('lk-quick-chat-select');
const emojiButtons = document.querySelectorAll('.lk-emoji-btn');

// Custom Chat Modal
const customChatModal = document.getElementById('custom-chat-modal');
const customChatClose = document.getElementById('custom-chat-close');
const customChatCancel = document.getElementById('custom-chat-cancel');
const customChatSend = document.getElementById('custom-chat-send');
const customChatInput = document.getElementById('custom-chat-input');
const charCount = document.getElementById('char-count');

// Online Players Modal
const onlinePlayersModal = document.getElementById('online-players-modal');
const onlinePlayersClose = document.getElementById('online-players-close');
const onlinePlayersCloseBtn = document.getElementById('online-players-close-btn');
const onlinePlayersRefresh = document.getElementById('online-players-refresh');
const onlinePlayersList = document.getElementById('online-players-list');
const noPlayersMessage = document.getElementById('no-players-message');

// Player Profile Modal
const playerProfileModal = document.getElementById('player-profile-modal');
const playerProfileClose = document.getElementById('player-profile-close');
const playerProfileCloseBtn = document.getElementById('player-profile-close-btn');
const playerProfileChallenge = document.getElementById('player-profile-challenge');
const profileAvatar = document.getElementById('profile-avatar');
const profileName = document.getElementById('profile-name');
const profileStatus = document.getElementById('profile-status');
const statMatches = document.getElementById('stat-matches');
const statPoints = document.getElementById('stat-points');
const statWins = document.getElementById('stat-wins');
const statLosses = document.getElementById('stat-losses');
const winrateFill = document.getElementById('winrate-fill');
const winratePercent = document.getElementById('winrate-percent');

// Online Ludo Tournament UI Elements
const playOnlineBtn = document.getElementById('play-online-btn');
const onlineMenu = document.getElementById('online-menu');
const online2pBtn = document.getElementById('online-2p-btn');
const online4pBtn = document.getElementById('online-4p-btn');
const onlineTournamentBtn = document.getElementById('online-tournament-btn');
const onlineLobbyBar = document.getElementById('online-lobby-bar');

// Online Play Options Modal
const onlinePlayOptionsModal = document.getElementById('online-play-options-modal');
const onlineOptionsTitle = document.getElementById('online-options-title');
const onlineOptionsClose = document.getElementById('online-options-close');
const optionRandom = document.getElementById('option-random');
const optionCreate = document.getElementById('option-create');
const optionJoin = document.getElementById('option-join');

// VS Match Lobby
const vsMatchLobby = document.getElementById('vs-match-lobby');
const vsLeftAvatar = document.getElementById('vs-left-avatar');
const vsLeftName = document.getElementById('vs-left-name');
const vsRightAvatar = document.getElementById('vs-right-avatar');
const vsRightName = document.getElementById('vs-right-name');
const vsRightStatus = document.getElementById('vs-right-status');
const vsTimer = document.getElementById('vs-timer');

// 4 Player elements
const vsP1Avatar = document.getElementById('vs-p1-avatar');
const vsP1Name = document.getElementById('vs-p1-name');
const vsP2Avatar = document.getElementById('vs-p2-avatar');
const vsP2Name = document.getElementById('vs-p2-name');
const vsP2Status = document.getElementById('vs-p2-status');
const vsP3Avatar = document.getElementById('vs-p3-avatar');
const vsP3Name = document.getElementById('vs-p3-name');
const vsP3Status = document.getElementById('vs-p3-status');
const vsP4Avatar = document.getElementById('vs-p4-avatar');
const vsP4Name = document.getElementById('vs-p4-name');
const vsP4Status = document.getElementById('vs-p4-status');
const vsTimer4p = document.getElementById('vs-timer-4p');

let selectedPlayerCount = 2; // 2 or 4
let vsLobbyTimer = null;
let vsLobbyTimeLeft = 30;
const onlineTierBadge = document.getElementById('online-tier-badge');
const onlineRoomCodeText = document.getElementById('online-room-code-text');
const onlineMySeatBadge = document.getElementById('online-my-seat-badge');
const onlineStartNowBtn = document.getElementById('online-start-now-btn');
const onlineCopyLinkBtn = document.getElementById('online-copy-link-btn');
const onlineExitBtn = document.getElementById('online-exit-btn');
const onlineSeatsList = document.getElementById('online-seats-list');
const onlineShareUrl = document.getElementById('online-share-url');
const onlineQrBox = document.getElementById('online-qr-box');
const onlineTournamentModal = document.getElementById('online-tournament-modal');
const onlineModalClose = document.getElementById('online-modal-close');
const onlineModalCancel = document.getElementById('online-modal-cancel');
const onlineModalSubmit = document.getElementById('online-modal-submit');
const onlineTabCreate = document.getElementById('online-tab-create');
const onlineTabJoin = document.getElementById('online-tab-join');
const onlineCreateFields = document.getElementById('online-create-fields');
const onlineJoinFields = document.getElementById('online-join-fields');
const onlinePlayerNameInput = document.getElementById('online-player-name');
const onlineTierSelect = document.getElementById('online-tier-select');
const onlinePlayerCountSelect = document.getElementById('online-player-count');
const onlineQuickModeCheckbox = document.getElementById('online-quick-mode');
const onlineJoinCodeInput = document.getElementById('online-join-code');
const onlineModalError = document.getElementById('online-modal-error');

const onlineState = {
  active: false,
  roomId: null,
  playerId: null,
  role: null, // 'host' | 'guest'
  myColor: null,
  myName: 'Player 1',
  tier: 'top16',
  tierName: 'Top 16',
  round: 1,
  status: 'waiting', // 'waiting' | 'playing' | 'finished'
  seatOrder: ['red', 'blue', 'yellow', 'green'],
  seats: {},
  lastSeq: 0,
  eventSource: null,
  pollTimer: null,
  modalAction: 'create',
  applyingRemote: false
};

// =======================================================
// AUDIO SYNTHESIZER (Web Audio API - Zero Dependencies)
// =======================================================
let audioCtx = null;
let soundEnabled = localStorage.getItem('ludo_sound') !== 'false';

function initAudio() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playSynthTone(freq, type, duration, startVol = 0.25, endVol = 0.001) {
  if (!soundEnabled || !audioCtx) return;
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(startVol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(endVol, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    // Ignore audio glitches
  }
}

// 1. Signature Dice Rattle Sound
function playDiceRattleSound() {
  if (!soundEnabled) return;
  initAudio();
  for (let i = 0; i < 5; i++) {
    setTimeout(() => {
      playSynthTone(160 + Math.random() * 140, 'triangle', 0.045, 0.2, 0.001);
    }, i * 55);
  }
  setTimeout(() => {
    playSynthTone(220, 'sine', 0.08, 0.25, 0.01);
  }, 300);
}

// 2. Signature "Tuk... Tuk..." Pawn Hop Sound
function playPawnHopSound() {
  if (!soundEnabled) return;
  initAudio();
  playSynthTone(580, 'sine', 0.05, 0.2, 0.01);
  setTimeout(() => playSynthTone(440, 'triangle', 0.04, 0.1, 0.01), 20);
}

// 3. Signature Knockout Capture Sound
function playPawnCaptureSound() {
  if (!soundEnabled) return;
  initAudio();
  playSynthTone(400, 'sawtooth', 0.1, 0.3, 0.01);
  setTimeout(() => playSynthTone(180, 'triangle', 0.25, 0.35, 0.01), 60);
}

// 4. Safe Star Landing Chime
function playSafeZoneSound() {
  if (!soundEnabled) return;
  initAudio();
  [659, 880].forEach((freq, idx) => {
    setTimeout(() => playSynthTone(freq, 'sine', 0.12, 0.18, 0.01), idx * 80);
  });
}

// 5. Home Landing Fanfare
function playHomeFinishSound() {
  if (!soundEnabled) return;
  initAudio();
  [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
    setTimeout(() => playSynthTone(freq, 'sine', 0.18, 0.25, 0.01), idx * 75);
  });
}

// 6. Rolling a 6 Fanfare
function playSixFanfareSound() {
  if (!soundEnabled) return;
  initAudio();
  playSynthTone(784, 'triangle', 0.09, 0.2, 0.01);
  setTimeout(() => playSynthTone(1046.5, 'sine', 0.18, 0.25, 0.01), 90);
}

// 7. Turn Timer Tick
function playTimerTickSound() {
  if (!soundEnabled) return;
  initAudio();
  playSynthTone(850, 'sine', 0.03, 0.08, 0.001);
}

// 8. Bubble Pop Emoji Sound
function playEmojiPopSound() {
  if (!soundEnabled) return;
  initAudio();
  playSynthTone(600, 'sine', 0.06, 0.2, 0.01);
  setTimeout(() => playSynthTone(900, 'sine', 0.08, 0.18, 0.01), 40);
}

// 9. Championship Victory Fanfare
function playVictorySound() {
  if (!soundEnabled) return;
  initAudio();
  const notes = [523, 659, 784, 1046, 880, 1046, 1318];
  notes.forEach((freq, idx) => {
    setTimeout(() => playSynthTone(freq, 'triangle', 0.25, 0.3, 0.01), idx * 110);
  });
}

// Sound toggle UI
function updateSoundUI() {
  soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
  soundToggleBtn.title = soundEnabled ? 'Mute Sound' : 'Enable Sound';
}
updateSoundUI();

soundToggleBtn.addEventListener('click', () => {
  initAudio();
  soundEnabled = !soundEnabled;
  localStorage.setItem('ludo_sound', soundEnabled);
  updateSoundUI();
});

// Show/Hide position numbers
let showPositionNumbers = false;
const positionLegend = document.getElementById('position-legend');
if (showPositionsBtn) {
  showPositionsBtn.addEventListener('click', () => {
    showPositionNumbers = !showPositionNumbers;
    document.body.classList.toggle('show-position-numbers', showPositionNumbers);
    if (positionLegend) positionLegend.hidden = !showPositionNumbers;
    positionsIcon.textContent = showPositionNumbers ? '🔢' : '🔢';
    showPositionsBtn.title = showPositionNumbers ? 'Hide Position Numbers' : 'Show Position Numbers';
    showPositionsBtn.classList.toggle('active', showPositionNumbers);
  });
}

// =======================================================
// LUDO KING QUADRANT CONFIGURATION
// =======================================================
// Clockwise board layout: Green (NW) -> Red (NE) -> Blue (SE) -> Yellow (SW)
// Red is the default human player.
const playerConfigs = {
  green: {
    name: 'Green',
    color: '#3a923d',
    lightColor: '#c6f6d5',
    seat: 'NORTH WEST',
    yardCol: 0,
    yardRow: 0,
    startTrackIndex: 0,
    yardSlots: [[2.5, 1.05], [3.95, 2.5], [2.5, 3.95], [1.05, 2.5]],
    finishTarget: { x: 265, y: 300 }
  },
  yellow: {
    name: 'Yellow',
    color: '#f3d21b',
    lightColor: '#fefcbf',
    seat: 'SOUTH WEST',
    yardCol: 0,
    yardRow: 9,
    startTrackIndex: 39,
    yardSlots: [[2.5, 10.05], [3.95, 11.5], [2.5, 12.95], [1.05, 11.5]],
    finishTarget: { x: 300, y: 335 }
  },
  blue: {
    name: 'Blue',
    color: '#1e62b5',
    lightColor: '#bee3f8',
    seat: 'SOUTH EAST',
    yardCol: 9,
    yardRow: 9,
    startTrackIndex: 26,
    yardSlots: [[11.5, 10.05], [12.95, 11.5], [11.5, 12.95], [10.05, 11.5]],
    finishTarget: { x: 335, y: 300 }
  },
  red: {
    name: 'Red',
    color: '#cd2b27',
    lightColor: '#fed7d7',
    seat: 'NORTH EAST',
    yardCol: 9,
    yardRow: 0,
    startTrackIndex: 13,
    yardSlots: [[11.5, 1.05], [12.95, 2.5], [11.5, 3.95], [10.05, 2.5]],
    finishTarget: { x: 300, y: 265 }
  }
};

// Clockwise turn order starting with Red (Player 1): Red (NE) -> Blue (SE) -> Yellow (SW) -> Green (NW)
let playerOrder = ['red', 'blue', 'yellow', 'green'];
const playerColors = ['red', 'blue', 'yellow', 'green'];
const playerColorAssignments = {
  ai: ['red', 'blue', 'yellow', 'green'],
  'pass-4': ['red', 'blue', 'yellow', 'green'],
  'pass-2': ['red', 'yellow']
};
const modePlayers = {
  ai: [
    { type: 'human', label: 'Player 1' },
    { type: 'ai', label: 'Bot 1' },
    { type: 'ai', label: 'Bot 2' },
    { type: 'ai', label: 'Bot 3' }
  ],
  'pass-4': Array.from({ length: 4 }, (_, index) => ({ type: 'human', label: `Player ${index + 1}` })),
  'pass-2': [
    { type: 'human', label: 'Player 1' },
    { type: 'human', label: 'Player 2' }
  ]
};

// Build 52 Track Spaces (Clockwise Loop)
const track = [];
// 1. West arm top row: cols 1 to 5 (row 6) - Index 0 is Green start
for (let col = 1; col <= 5; col++) track.push([6, col]); // 0..4
// 2. North arm left col: rows 5 down to 0 (col 6)
for (let row = 5; row >= 0; row--) track.push([row, 6]); // 5..10 (8: Safe Star)
// 3. North arm top edge: cols 7, 8 (row 0)
for (let col = 7; col <= 8; col++) track.push([0, col]); // 11..12
// 4. North arm right col: rows 1 to 5 (col 8) - Index 13 is Yellow start
for (let row = 1; row <= 5; row++) track.push([row, 8]); // 13..17
// 5. East arm top row: cols 9 to 14 (row 6)
for (let col = 9; col <= 14; col++) track.push([6, col]); // 18..23 (21: Safe Star)
// 6. East arm right edge: rows 7, 8 (col 14)
for (let row = 7; row <= 8; row++) track.push([row, 14]); // 24..25
// 7. East arm bottom row: cols 13 down to 9 (row 8) - Index 26 is Blue start
for (let col = 13; col >= 9; col--) track.push([8, col]); // 26..30
// 8. South arm right col: rows 9 to 14 (col 8)
for (let row = 9; row <= 14; row++) track.push([row, 8]); // 31..36 (34: Safe Star)
// 9. South arm bottom edge: cols 7 down to 6 (row 14)
for (let col = 7; col >= 6; col--) track.push([14, col]); // 37..38
// 10. South arm left col: rows 13 down to 9 (col 6) - Index 39 is Red start
for (let row = 13; row >= 9; row--) track.push([row, 6]); // 39..43
// 11. West arm bottom row: cols 5 down to 0 (row 8)
for (let col = 5; col >= 0; col--) track.push([8, col]); // 44..49 (47: Safe Star)
// 12. West arm left edge: rows 7 down to 6 (col 0)
for (let row = 7; row >= 6; row--) track.push([row, 0]); // 50..51

// Safe spaces
const startSpaces = new Map([
  [0, 'green'],
  [13, 'red'],
  [26, 'blue'],
  [39, 'yellow']
]);
const safeStarSpaces = new Set([8, 21, 34, 47]);
const allSafeSpaces = new Set([0, 8, 13, 21, 26, 34, 39, 47]);

// 4 Colored Home Lanes (5 steps each leading to center finish)
const homeLanes = {
  green: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]],        // West arm row 7
  red: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]],         // North arm col 7
  blue: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]],    // East arm row 7
  yellow: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]]   // South arm col 7
};

// =======================================================
// SVG BOARD RENDERING
// =======================================================
function svgElement(name, attrs, parent) {
  const el = document.createElementNS(svgNamespace, name);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  if (parent) parent.append(el);
  return el;
}

function starPath(cx, cy, outerRadius, innerRadius) {
  const points = [];
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    points.push(`${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`);
  }
  return `M${points.join('L')}Z`;
}

function renderBoard() {
  yardsLayer.innerHTML = '';
  trackLayer.innerHTML = '';
  laneLayer.innerHTML = '';

  const defs = document.querySelector('#ludo-board defs');

  // Render 4 Yards (bare-wood 6x6 quadrant + large crayon circle with 4 cardinal wood cutout holes)
  for (const p of playerOrder) {
    const cfg = playerConfigs[p];
    const centerX = (cfg.yardCol + 3) * cellSize;
    const centerY = (cfg.yardRow + 3) * cellSize;
    const maskId = `yard-mask-${p}`;

    // Rebuild mask for clean wood cutouts
    const oldMask = document.getElementById(maskId);
    if (oldMask) oldMask.remove();
    const mask = svgElement('mask', { id: maskId }, defs);
    svgElement('rect', { x: 0, y: 0, width: 600, height: 600, fill: '#ffffff' }, mask);
    for (const [col, row] of cfg.yardSlots) {
      svgElement('circle', {
        cx: col * cellSize + cellSize / 2,
        cy: row * cellSize + cellSize / 2,
        r: 22,
        fill: '#000000'
      }, mask);
    }

    // Bare-wood 6x6 quadrant outline
    svgElement('rect', {
      x: cfg.yardCol * cellSize,
      y: cfg.yardRow * cellSize,
      width: cellSize * 6,
      height: cellSize * 6,
      rx: 0,
      class: `yard-frame yard-${p}`
    }, yardsLayer);

    // Large colored circular yard with 4 cardinal wood cutouts
    svgElement('circle', {
      cx: centerX,
      cy: centerY,
      r: 100,
      class: `yard-medallion ${p}`,
      mask: `url(#${maskId})`
    }, yardsLayer);

    // Crisp ink rings around the 4 cardinal cutout holes
    for (const [col, row] of cfg.yardSlots) {
      const cx = col * cellSize + cellSize / 2;
      const cy = row * cellSize + cellSize / 2;
      svgElement('circle', {
        cx,
        cy,
        r: 22,
        class: `yard-base-circle ${p}`
      }, yardsLayer);
    }
  }

  // Render 52 Track Spaces (bare wood cells with crisp dark gridlines)
  track.forEach(([row, col], idx) => {
    const startColor = startSpaces.get(idx);
    const isSafeStar = safeStarSpaces.has(idx);
    let classes = 'track-cell';
    if (isSafeStar) classes += ' safe';
    if (startColor) classes += ` start ${startColor}`;

    svgElement('rect', {
      x: col * cellSize,
      y: row * cellSize,
      width: cellSize,
      height: cellSize,
      rx: 0,
      class: classes,
      'data-index': idx,
      'data-pos': idx
    }, trackLayer);

    // Render star on safe spaces
    if (isSafeStar) {
      const cx = col * cellSize + cellSize / 2;
      const cy = row * cellSize + cellSize / 2;
      
      // Determine star color class based on position
      const starColorClass = {
        8: 'safe-star-green',
        21: 'safe-star-red',
        34: 'safe-star-blue',
        47: 'safe-star-yellow'
      }[idx] || 'safe-star-yellow';
      
      const starText = svgElement('text', {
        x: cx,
        y: cy,
        class: `safe-star-icon ${starColorClass}`,
        'text-anchor': 'middle',
        'dominant-baseline': 'central'
      }, trackLayer);
      starText.textContent = '★';
    }

    // Classic Black Start Arrow (shaft + sharp arrowhead)
    if (startColor) {
      const x0 = col * cellSize;
      const y0 = row * cellSize;
      const arrowSpecs = {
        green: {
          line: [x0 + 9, y0 + 20, x0 + 27, y0 + 20],
          head: [[x0 + 23, y0 + 15.5], [x0 + 31, y0 + 20], [x0 + 23, y0 + 24.5]]
        },
        red: {
          line: [x0 + 20, y0 + 9, x0 + 20, y0 + 27],
          head: [[x0 + 15.5, y0 + 23], [x0 + 20, y0 + 31], [x0 + 24.5, y0 + 23]]
        },
        blue: {
          line: [x0 + 31, y0 + 20, x0 + 13, y0 + 20],
          head: [[x0 + 17, y0 + 15.5], [x0 + 9, y0 + 20], [x0 + 17, y0 + 24.5]]
        },
        yellow: {
          line: [x0 + 20, y0 + 31, x0 + 20, y0 + 13],
          head: [[x0 + 15.5, y0 + 17], [x0 + 20, y0 + 9], [x0 + 24.5, y0 + 17]]
        }
      };
      const spec = arrowSpecs[startColor];
      const arrowGroup = svgElement('g', { class: 'start-arrow-group' }, trackLayer);
      svgElement('line', {
        x1: spec.line[0],
        y1: spec.line[1],
        x2: spec.line[2],
        y2: spec.line[3],
        class: 'start-arrow-shaft'
      }, arrowGroup);
      svgElement('polygon', {
        points: spec.head.map(pt => pt.join(',')).join(' '),
        class: 'start-arrow-poly'
      }, arrowGroup);
    }
  });

  // Render Colored Home Lanes (crayon fill, crisp dark borders)
  for (const p of playerOrder) {
    const lane = homeLanes[p];
    lane.forEach(([row, col], stepIdx) => {
      svgElement('rect', {
        x: col * cellSize,
        y: row * cellSize,
        width: cellSize,
        height: cellSize,
        rx: 0,
        class: `home-cell-${p}`,
        'data-player': p,
        'data-step': stepIdx + 1
      }, laneLayer);
    });
  }
}

// =======================================================
// GAME STATE
// =======================================================
let gameGeneration = 0;
let pendingActionTimer = null;

function clearPendingActionTimer() {
  if (pendingActionTimer !== null) {
    clearTimeout(pendingActionTimer);
    pendingActionTimer = null;
  }
}

function schedulePendingAction(callback, delay) {
  clearPendingActionTimer();
  const gen = gameGeneration;
  pendingActionTimer = setTimeout(() => {
    pendingActionTimer = null;
    if (gen !== gameGeneration) return;
    callback();
  }, delay);
}

let gameState = {
  mode: 'ai', // 'ai', 'pass-4', 'pass-2'
  quickMode: false, // if true, first pawn home wins!
  currentPlayerIndex: 0, // 0 is Red
  diceValue: null,
  canRoll: true,
  waitingForMove: false,
  isRolling: false,
  isAnimating: false,
  consecutiveSixes: 0,
  turnTimer: null,
  turnTimeLeft: 15,
  players: {
    red: { type: 'human', active: true, tokens: [], homeCount: 0 },
    green: { type: 'ai', active: true, tokens: [], homeCount: 0 },
    yellow: { type: 'ai', active: true, tokens: [], homeCount: 0 },
    blue: { type: 'ai', active: true, tokens: [], homeCount: 0 }
  },
  stats: { turns: 0, captures: 0 }
};

// =======================================================
// 3D PAWN TOKENS & COORDINATES
// =======================================================
function getTokenCoords(playerKey, tokenIndex, stepCount) {
  const cfg = playerConfigs[playerKey];
  if (stepCount === -1) {
    const [col, row] = cfg.yardSlots[tokenIndex];
    return { x: col * cellSize + cellSize / 2, y: row * cellSize + cellSize / 2 };
  }
  if (stepCount >= 0 && stepCount <= 50) {
    const trackIndex = (cfg.startTrackIndex + stepCount) % 52;
    const [row, col] = track[trackIndex];
    return { x: col * cellSize + cellSize / 2, y: row * cellSize + cellSize / 2 };
  }
  if (stepCount >= 51 && stepCount <= 55) {
    const laneIndex = stepCount - 51;
    const [row, col] = homeLanes[playerKey][laneIndex];
    return { x: col * cellSize + cellSize / 2, y: row * cellSize + cellSize / 2 };
  }
  if (stepCount >= 56) {
    return cfg.finishTarget;
  }
  return { x: 300, y: 300 };
}

// Create Classic Disc ("Coin") Pawn SVG element with inner concentric white ring
function createPawnSVG(playerKey, tokenIndex) {
  const coords = getTokenCoords(playerKey, tokenIndex, -1);
  const g = svgElement('g', {
    class: `pawn-group pawn-${playerKey}`,
    'data-player': playerKey,
    'data-index': tokenIndex,
    transform: `translate(${coords.x}, ${coords.y})`
  }, tokensLayer);

  const disc = svgElement('g', { class: 'pawn-disc' }, g);

  svgElement('circle', {
    cx: 0,
    cy: 0,
    r: 15,
    class: `pawn-token ${playerKey}`
  }, disc);

  svgElement('circle', {
    cx: 0,
    cy: 0,
    r: 11.2,
    class: 'pawn-inner-ring'
  }, disc);

  return g;
}

function initTokens() {
  tokensLayer.innerHTML = '';
  for (const p of playerOrder) {
    gameState.players[p].tokens = [];
    gameState.players[p].homeCount = 0;

    for (let i = 0; i < 4; i++) {
      const g = createPawnSVG(p, i);
      const tokenData = {
        index: i,
        player: p,
        stepCount: -1,
        finished: false,
        element: g
      };

      g.addEventListener('click', () => onPawnClicked(p, i));
      g.addEventListener('mouseenter', () => onPawnHover(p, i, true));
      g.addEventListener('mouseleave', () => onPawnHover(p, i, false));

      gameState.players[p].tokens.push(tokenData);
    }
  }

  repositionAllPawnsVisual();
}

// Multi-pawn stacking offset logic
function repositionAllPawnsVisual() {
  const spaceMap = new Map();

  for (const p of playerOrder) {
    if (!gameState.players[p].active) continue;
    for (const t of gameState.players[p].tokens) {
      if (t.stepCount === -1) {
        const coords = getTokenCoords(p, t.index, -1);
        applyPawnPosition(t, coords.x, coords.y, 1);
        continue;
      }
      if (t.stepCount >= 56) {
        const key = `finish-${p}`;
        if (!spaceMap.has(key)) spaceMap.set(key, []);
        spaceMap.get(key).push(t);
        continue;
      }

      let key;
      if (t.stepCount <= 50) {
        const trackIndex = (playerConfigs[p].startTrackIndex + t.stepCount) % 52;
        key = `track-${trackIndex}`;
      } else {
        const laneIndex = t.stepCount - 51;
        key = `lane-${p}-${laneIndex}`;
      }

      if (!spaceMap.has(key)) spaceMap.set(key, []);
      spaceMap.get(key).push(t);
    }
  }

  for (const [key, pawns] of spaceMap.entries()) {
    if (pawns.length === 1) {
      const p = pawns[0];
      const coords = getTokenCoords(p.player, p.index, p.stepCount);
      applyPawnPosition(p, coords.x, coords.y, 1);
    } else {
      const baseCoords = getTokenCoords(pawns[0].player, pawns[0].index, pawns[0].stepCount);
      const count = pawns.length;
      const scale = count > 2 ? 0.75 : 0.82;
      const offsetDist = count > 2 ? 9 : 8;

      pawns.forEach((p, idx) => {
        const angle = (idx * (2 * Math.PI / count)) - (Math.PI / 2);
        const ox = Math.cos(angle) * offsetDist;
        const oy = Math.sin(angle) * offsetDist;
        applyPawnPosition(p, baseCoords.x + ox, baseCoords.y + oy, scale);
      });
    }
  }
}

function applyPawnPosition(token, x, y, scale = 1) {
  token.element.setAttribute('transform', `translate(${x}, ${y}) scale(${scale})`);
}

// =======================================================
// CORNER DICE SETUP & DOT RENDERING
// =======================================================
const diceFaceDots = {
  1: [[2, 2]],
  2: [[1, 1], [3, 3]],
  3: [[1, 1], [2, 2], [3, 3]],
  4: [[1, 1], [1, 3], [3, 1], [3, 3]],
  5: [[1, 1], [1, 3], [2, 2], [3, 1], [3, 3]],
  6: [[1, 1], [1, 3], [2, 1], [2, 3], [3, 1], [3, 3]]
};

let diceDrag = null;
let suppressDiceClick = false;
let diceRotation = { x: -20, y: -30 };
let diceMotionFrame = null;

function stopDiceInertia() {
  if (diceMotionFrame !== null) {
    cancelAnimationFrame(diceMotionFrame);
    diceMotionFrame = null;
  }
  centerDice.classList.remove('throwing');
}

function getStageDiceBounds() {
  const bounds = centerDice.parentElement.getBoundingClientRect();
  const margin = 4;
  return {
    maxX: Math.max(0, bounds.width / 2 - centerDice.offsetWidth / 2 - margin),
    maxY: Math.max(0, bounds.height / 2 - centerDice.offsetHeight / 2 - margin)
  };
}

function startDiceInertia(velocityX, velocityY) {
  stopDiceInertia();
  let vx = Math.max(-1500, Math.min(1500, velocityX));
  let vy = Math.max(-1500, Math.min(1500, velocityY));
  let previousTime = performance.now();

  if (Math.hypot(vx, vy) < 80) return;

  centerDice.classList.add('throwing');

  const moveFrame = now => {
    const elapsed = Math.min((now - previousTime) / 1000, 0.032);
    previousTime = now;

    const { maxX, maxY } = getStageDiceBounds();
    let x = Number.parseFloat(centerDice.style.getPropertyValue('--dice-offset-x')) || 0;
    let y = Number.parseFloat(centerDice.style.getPropertyValue('--dice-offset-y')) || 0;
    x += vx * elapsed;
    y += vy * elapsed;

    if (x > maxX || x < -maxX) {
      x = Math.max(-maxX, Math.min(maxX, x));
      vx *= -0.78;
    }
    if (y > maxY || y < -maxY) {
      y = Math.max(-maxY, Math.min(maxY, y));
      vy *= -0.78;
    }

    centerDice.style.setProperty('--dice-offset-x', `${x}px`);
    centerDice.style.setProperty('--dice-offset-y', `${y}px`);

    diceRotation.x += vy * elapsed * 0.65;
    diceRotation.y -= vx * elapsed * 0.65;
    const cube = centerDice.querySelector('.lk-dice-cube');
    cube.style.transform = `rotateX(${diceRotation.x}deg) rotateY(${diceRotation.y}deg)`;

    const friction = Math.exp(-0.65 * elapsed);
    vx *= friction;
    vy *= friction;
    if (Math.hypot(vx, vy) < 25) {
      diceMotionFrame = null;
      centerDice.classList.remove('throwing');
      return;
    }
    diceMotionFrame = requestAnimationFrame(moveFrame);
  };

  diceMotionFrame = requestAnimationFrame(moveFrame);
}

function renderCenterDice() {
  const cube = centerDice.querySelector('.lk-dice-cube');
  const faceValues = {
    'dice-front': 1,
    'dice-back': 6,
    'dice-right': 3,
    'dice-left': 4,
    'dice-top': 2,
    'dice-bottom': 5
  };

  for (const [faceClass, val] of Object.entries(faceValues)) {
    const faceEl = cube.querySelector(`.${faceClass}`);
    if (!faceEl) continue;
    for (const [r, c] of diceFaceDots[val]) {
      const dot = document.createElement('span');
      dot.className = val === 1 ? 'dot single-dot' : 'dot';
      dot.style.gridArea = `${r} / ${c}`;
      faceEl.appendChild(dot);
    }
  }

  centerDice.addEventListener('pointerdown', event => {
    const activePlayer = playerOrder[gameState.currentPlayerIndex];
    if (
      !gameState.canRoll
      || !isLocalControlForPlayer(activePlayer)
      || gameState.isRolling
      || gameState.isAnimating
      || event.button !== 0
    ) {
      return;
    }
    stopDiceInertia();
    diceDrag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      lastMoveTime: event.timeStamp,
      velocityX: 0,
      velocityY: 0,
      offsetX: Number.parseFloat(centerDice.style.getPropertyValue('--dice-offset-x')) || 0,
      offsetY: Number.parseFloat(centerDice.style.getPropertyValue('--dice-offset-y')) || 0,
      moved: false
    };
    centerDice.setPointerCapture(event.pointerId);
  });

  centerDice.addEventListener('pointermove', event => {
    if (!diceDrag || event.pointerId !== diceDrag.pointerId) return;
    const deltaX = event.clientX - diceDrag.startX;
    const deltaY = event.clientY - diceDrag.startY;
    if (!diceDrag.moved && Math.hypot(deltaX, deltaY) < 3) return;

    diceDrag.moved = true;
    centerDice.classList.add('dragging');
    diceRotation.x += (event.clientY - diceDrag.lastY) * 2.5;
    diceRotation.y -= (event.clientX - diceDrag.lastX) * 2.5;
    const cube = centerDice.querySelector('.lk-dice-cube');
    cube.style.transform = `rotateX(${diceRotation.x}deg) rotateY(${diceRotation.y}deg)`;
    const moveDuration = Math.max(1, event.timeStamp - diceDrag.lastMoveTime);
    const instantVelocityX = (event.clientX - diceDrag.lastX) / moveDuration * 1000;
    const instantVelocityY = (event.clientY - diceDrag.lastY) / moveDuration * 1000;
    diceDrag.velocityX = diceDrag.velocityX * 0.55 + instantVelocityX * 0.45;
    diceDrag.velocityY = diceDrag.velocityY * 0.55 + instantVelocityY * 0.45;
    diceDrag.lastX = event.clientX;
    diceDrag.lastY = event.clientY;
    diceDrag.lastMoveTime = event.timeStamp;
    const { maxX, maxY } = getStageDiceBounds();
    const offsetX = Math.max(-maxX, Math.min(maxX, diceDrag.offsetX + deltaX));
    const offsetY = Math.max(-maxY, Math.min(maxY, diceDrag.offsetY + deltaY));
    centerDice.style.setProperty('--dice-offset-x', `${offsetX}px`);
    centerDice.style.setProperty('--dice-offset-y', `${offsetY}px`);
    event.preventDefault();
  });

  const endDiceDrag = event => {
    if (!diceDrag || event.pointerId !== diceDrag.pointerId) return;
    const wasMoved = diceDrag.moved;
    const dragStartX = diceDrag.startX;
    const dragStartY = diceDrag.startY;
    const dragLastX = diceDrag.lastX;
    const dragLastY = diceDrag.lastY;
    let velocityX = diceDrag.velocityX;
    let velocityY = diceDrag.velocityY;
    diceDrag = null;
    centerDice.classList.remove('dragging');

    if (wasMoved && event.type === 'pointerup') {
      suppressDiceClick = true;
      setTimeout(() => { suppressDiceClick = false; }, 120);
      if (Math.hypot(velocityX, velocityY) < 220) {
        const dragX = dragLastX - dragStartX;
        const dragY = dragLastY - dragStartY;
        const distance = Math.hypot(dragX, dragY) || 1;
        velocityX = dragX / distance * 300;
        velocityY = dragY / distance * 300;
      }
      startDiceInertia(velocityX, velocityY);
      const activePlayer = playerOrder[gameState.currentPlayerIndex];
      if (gameState.canRoll && isLocalControlForPlayer(activePlayer)) {
        initAudio();
        rollDice({ fromDrag: true });
      }
    }
  };
  centerDice.addEventListener('pointerup', endDiceDrag);
  centerDice.addEventListener('pointercancel', endDiceDrag);

  centerDice.addEventListener('click', event => {
    if (suppressDiceClick && event.detail > 0) {
      event.preventDefault();
      event.stopPropagation();
      suppressDiceClick = false;
      return;
    }
    const activePlayer = playerOrder[gameState.currentPlayerIndex];
    if (gameState.canRoll && isLocalControlForPlayer(activePlayer)) {
      initAudio();
      rollDice();
    }
  });
}
renderCenterDice();

function rotateActiveDiceCube(val, immediate = false) {
  const cube = centerDice.querySelector('.lk-dice-cube');
  const rotations = {
    1: { x: 0, y: 0 },
    2: { x: -90, y: 0 },
    3: { x: 0, y: -90 },
    4: { x: 0, y: 90 },
    5: { x: 90, y: 0 },
    6: { x: 0, y: 180 }
  };
  diceRotation = rotations[val] || rotations[1];
  if (immediate) {
    cube.style.transition = 'none';
    cube.style.transform = `rotateX(${diceRotation.x}deg) rotateY(${diceRotation.y}deg)`;
    cube.offsetWidth;
    cube.style.transition = '';
    return;
  }
  cube.style.transform = `rotateX(${diceRotation.x}deg) rotateY(${diceRotation.y}deg)`;
}

function animateDiceInPlace() {
  const { maxX, maxY } = getStageDiceBounds();
  const offsetX = Math.max(-maxX, Math.min(maxX,
    Number.parseFloat(centerDice.style.getPropertyValue('--dice-offset-x')) || 0));
  const offsetY = Math.max(-maxY, Math.min(maxY,
    Number.parseFloat(centerDice.style.getPropertyValue('--dice-offset-y')) || 0));

  centerDice.animate(
    [
      { transform: `translate(-50%, -50%) translate(${offsetX}px, ${offsetY}px) scale(1)` },
      { transform: `translate(-50%, -50%) translate(${offsetX}px, ${offsetY}px) scale(1.16)` },
      { transform: `translate(-50%, -50%) translate(${offsetX}px, ${offsetY}px) scale(0.96)` },
      { transform: `translate(-50%, -50%) translate(${offsetX}px, ${offsetY}px) scale(1)` }
    ],
    { duration: 650, easing: 'ease-in-out' }
  );
}

// =======================================================
// TURN TIMER (LUDO KING CIRCULAR COUNTDOWN)
// =======================================================
const TIMER_TOTAL = 15;
const TIMER_CIRCUMFERENCE = 213.6; // 2 * PI * 34

function startTurnTimer() {
  stopTurnTimer();
  gameState.turnTimeLeft = TIMER_TOTAL;
  updateTimerVisual(TIMER_TOTAL);

  gameState.turnTimer = setInterval(() => {
    gameState.turnTimeLeft--;
    updateTimerVisual(gameState.turnTimeLeft);

    if (gameState.turnTimeLeft <= 3 && gameState.turnTimeLeft > 0) {
      playTimerTickSound();
    }

    if (gameState.turnTimeLeft <= 0) {
      stopTurnTimer();
      handleTurnTimeout();
    }
  }, 1000);
}

function stopTurnTimer() {
  if (gameState.turnTimer) {
    clearInterval(gameState.turnTimer);
    gameState.turnTimer = null;
  }
}

function updateTimerVisual(timeLeft) {
  const activePlayer = playerOrder[gameState.currentPlayerIndex];
  const bar = document.getElementById(`timer-${activePlayer}`);
  if (!bar) return;

  const fraction = timeLeft / TIMER_TOTAL;
  const offset = TIMER_CIRCUMFERENCE * (1 - fraction);
  bar.style.strokeDashoffset = offset;

  if (timeLeft > 7) {
    bar.style.stroke = 'var(--lk-gold)';
  } else if (timeLeft > 3) {
    bar.style.stroke = '#ff9800';
  } else {
    bar.style.stroke = '#f44336';
  }
}

function handleTurnTimeout() {
  const activePlayer = playerOrder[gameState.currentPlayerIndex];
  if (gameState.mode === 'online' && !isLocalTurnDriver(activePlayer)) return;
  setAnnouncerText(`${getPlayerDisplayName(activePlayer)}'s time ran out!`);
  if (gameState.canRoll && !gameState.isRolling) {
    if (gameState.mode === 'ai' || gameState.mode === 'online') {
      rollDice();
    } else {
      setAnnouncerText(`${getPlayerDisplayName(activePlayer)}'s turn timed out. Turn skipped.`);
      advanceToNextTurn();
    }
  } else if (gameState.waitingForMove) {
    // If waiting for move, pick any movable pawn
    const movable = getMovablePawns(activePlayer, gameState.diceValue);
    if (movable.length > 0) {
      if (gameState.mode === 'online' && !onlineState.applyingRemote) {
        sendOnlineLudoAction({ type: 'move', color: activePlayer, tokenIndex: movable[0] });
      }
      executePawnMove(activePlayer, movable[0]);
    } else {
      advanceToNextTurn();
    }
  }
}

// =======================================================
// DICE ROLLING & LOGIC
// =======================================================
function getPlayerDisplayName(playerKey) {
  if (gameState.mode === 'online' && onlineState.seats[playerKey]?.name) {
    return onlineState.seats[playerKey].name;
  }
  return playerConfigs[playerKey].name;
}

function isLocalControlForPlayer(playerKey) {
  const playerData = gameState.players[playerKey];
  if (!playerData || !playerData.active) return false;
  if (gameState.mode === 'online') {
    return onlineState.active
      && onlineState.status === 'playing'
      && playerData.type === 'human'
      && playerKey === onlineState.myColor;
  }
  return playerData.type === 'human';
}

function isLocalTurnDriver(playerKey) {
  const playerData = gameState.players[playerKey];
  if (!playerData || !playerData.active) return false;
  if (gameState.mode === 'online') {
    if (!onlineState.active || onlineState.status !== 'playing') return false;
    if (playerData.type === 'human') return playerKey === onlineState.myColor;
    if (playerData.type === 'ai') return onlineState.role === 'host';
    return false;
  }
  return true;
}

function syncDiceInteractiveState() {
  const activePlayer = playerOrder[gameState.currentPlayerIndex];
  const canHumanRoll = Boolean(
    gameState.canRoll
    && !gameState.isRolling
    && !gameState.isAnimating
    && isLocalControlForPlayer(activePlayer)
  );
  centerDice.disabled = !canHumanRoll;
  centerDice.classList.toggle('dice-locked', !canHumanRoll);
}

function rollDice({ fromDrag = false, remoteRoll = null } = {}) {
  if (!gameState.canRoll || gameState.isRolling || gameState.isAnimating) return;
  if (gameState.mode === 'online' && onlineState.status !== 'playing') return;
  if (!fromDrag) {
    stopDiceInertia();
  }
  stopTurnTimer();
  clearPendingActionTimer();

  const activePlayer = playerOrder[gameState.currentPlayerIndex];
  const playerData = gameState.players[activePlayer];
  const isRemote = remoteRoll !== null && remoteRoll !== undefined;
  const predeterminedRoll = isRemote ? Number(remoteRoll) : (Math.floor(Math.random() * 6) + 1);

  if (gameState.mode === 'online' && !isRemote && isLocalTurnDriver(activePlayer)) {
    sendOnlineLudoAction({
      type: 'roll',
      color: activePlayer,
      roll: predeterminedRoll
    });
  }

  gameState.canRoll = false;
  gameState.isRolling = true;
  syncDiceInteractiveState();
  if (!fromDrag) {
    centerDice.classList.add('rolling');
    animateDiceInPlace();
  }
  setAnnouncerText(`${getPlayerDisplayName(activePlayer)} is rolling the dice...`);
  playDiceRattleSound();

  schedulePendingAction(() => {
    stopDiceInertia();
    centerDice.classList.remove('rolling');
    gameState.isRolling = false;

    const roll = predeterminedRoll;
    gameState.diceValue = roll;
    rotateActiveDiceCube(roll, true);

    if (roll === 6) {
      playSixFanfareSound();
    }
    gameState.consecutiveSixes = 0;

    setAnnouncerText(`${getPlayerDisplayName(activePlayer)} rolled a ${roll}!`);

    // Check movable pawns
    const movable = getMovablePawns(activePlayer, roll);

    if (movable.length === 0) {
      setAnnouncerText(`${getPlayerDisplayName(activePlayer)} rolled a ${roll} — No moves!`);
      schedulePendingAction(() => advanceToNextTurn(), 850);
      return;
    }

    // Auto-Move if only 1 option (Classic Ludo King)
    if (movable.length === 1) {
      highlightMovablePawns(activePlayer, movable);
      if (gameState.mode === 'online' && !isLocalTurnDriver(activePlayer)) {
        return; // Wait for remote player's move event
      }
      schedulePendingAction(() => {
        if (gameState.mode === 'online' && !onlineState.applyingRemote) {
          sendOnlineLudoAction({ type: 'move', color: activePlayer, tokenIndex: movable[0] });
        }
        executePawnMove(activePlayer, movable[0]);
      }, 350);
      return;
    }

    // Multiple options available
    if (playerData.type === 'human') {
      if (gameState.mode !== 'online' || isLocalControlForPlayer(activePlayer)) {
        gameState.waitingForMove = true;
        highlightMovablePawns(activePlayer, movable);
        startTurnTimer();
        setAnnouncerText(`Rolled ${roll}! Choose a pawn to move.`);
      } else {
        setAnnouncerText(`${getPlayerDisplayName(activePlayer)} rolled ${roll} and is choosing a pawn...`);
      }
    } else {
      // AI evaluates best choice
      if (gameState.mode === 'online' && onlineState.role !== 'host') {
        setAnnouncerText(`${getPlayerDisplayName(activePlayer)} is choosing a move...`);
        return;
      }
      setAnnouncerText(`${getPlayerDisplayName(activePlayer)} is choosing a move...`);
      schedulePendingAction(() => {
        const bestIdx = chooseBestAIMove(activePlayer, roll, movable);
        if (gameState.mode === 'online' && !onlineState.applyingRemote) {
          sendOnlineLudoAction({ type: 'move', color: activePlayer, tokenIndex: bestIdx });
        }
        executePawnMove(activePlayer, bestIdx);
      }, 550);
    }
  }, 650);
}

function scheduleAutomaticRoll(playerKey) {
  const canAutoRun = gameState.mode === 'ai'
    || (gameState.mode === 'online' && onlineState.active && onlineState.status === 'playing' && onlineState.role === 'host');
  if (!canAutoRun) return;

  schedulePendingAction(() => {
    const stillAllowed = gameState.mode === 'ai'
      || (gameState.mode === 'online' && onlineState.active && onlineState.status === 'playing' && onlineState.role === 'host');
    if (
      stillAllowed
      && playerOrder[gameState.currentPlayerIndex] === playerKey
      && gameState.players[playerKey].type === 'ai'
      && gameState.canRoll
    ) {
      rollDice();
    }
  }, 650);
}

function getMovablePawns(playerKey, diceVal) {
  const tokens = gameState.players[playerKey].tokens;
  const movable = [];

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.finished) continue;

    if (t.stepCount === -1) {
      // Requires a 6 to exit yard
      if (diceVal === 6) movable.push(i);
    } else {
      const targetStep = t.stepCount + diceVal;
      // Exact roll required for 56
      if (targetStep <= 56) movable.push(i);
    }
  }
  return movable;
}

function highlightMovablePawns(playerKey, indices) {
  clearHighlights();
  const tokens = gameState.players[playerKey].tokens;
  indices.forEach(idx => {
    tokens[idx].element.classList.add('can-move');
  });
}

function clearHighlights() {
  previewLayer.innerHTML = '';
  for (const p of playerOrder) {
    for (const t of gameState.players[p].tokens) {
      t.element.classList.remove('can-move');
    }
  }
}

// Hover destination preview ring
function onPawnHover(playerKey, tokenIndex, isHovering) {
  previewLayer.innerHTML = '';
  if (!isHovering || !gameState.waitingForMove) return;
  if (playerKey !== playerOrder[gameState.currentPlayerIndex]) return;

  const token = gameState.players[playerKey].tokens[tokenIndex];
  if (!token.element.classList.contains('can-move')) return;

  const targetStep = token.stepCount === -1 ? 0 : token.stepCount + gameState.diceValue;
  const coords = getTokenCoords(playerKey, tokenIndex, targetStep);

  svgElement('circle', {
    cx: coords.x,
    cy: coords.y,
    r: 16,
    class: 'ghost-target-ring'
  }, previewLayer);
}

function onPawnClicked(playerKey, tokenIndex) {
  if (!gameState.waitingForMove) return;
  const activePlayer = playerOrder[gameState.currentPlayerIndex];
  if (playerKey !== activePlayer) return;
  if (!isLocalControlForPlayer(playerKey)) return;

  const token = gameState.players[playerKey].tokens[tokenIndex];
  if (!token.element.classList.contains('can-move')) return;

  gameState.waitingForMove = false;
  clearHighlights();
  if (gameState.mode === 'online' && !onlineState.applyingRemote) {
    sendOnlineLudoAction({ type: 'move', color: playerKey, tokenIndex });
  }
  executePawnMove(playerKey, tokenIndex);
}

// =======================================================
// SMOOTH STEP-BY-STEP HOPPING MOVEMENT
// =======================================================
async function executePawnMove(playerKey, tokenIndex) {
  const moveGen = gameGeneration;
  gameState.isAnimating = true;
  stopTurnTimer();
  clearHighlights();

  const token = gameState.players[playerKey].tokens[tokenIndex];
  const startStep = token.stepCount;
  const isLeavingYard = startStep === -1;
  const targetStep = isLeavingYard ? 0 : startStep + gameState.diceValue;

  token.element.classList.add('animating');

  if (isLeavingYard) {
    playPawnHopSound();
    token.stepCount = 0;
    const dest = getTokenCoords(playerKey, tokenIndex, 0);
    applyPawnPosition(token, dest.x, dest.y, 1);
    updateHUDsStatus();
    await delayMs(200);
    if (moveGen !== gameGeneration) return;
  } else {
    for (let s = startStep + 1; s <= targetStep; s++) {
      token.stepCount = s;
      const coords = getTokenCoords(playerKey, tokenIndex, s);
      applyPawnPosition(token, coords.x, coords.y, 1);
      updateHUDsStatus();
      playPawnHopSound();
      await delayMs(110);
      if (moveGen !== gameGeneration) return;
    }
  }

  token.stepCount = targetStep;
  token.element.classList.remove('animating');

  // Evaluate Landing Consequences
  let bonusRoll = gameState.diceValue === 6;
  let bonusReason = bonusRoll ? 'Rolled a 6! ⚡' : '';

  // 1. Reaching Home finish
  if (targetStep === 56) {
    token.finished = true;
    gameState.players[playerKey].homeCount++;
    playHomeFinishSound();
    spawnBubble(playerKey, '👑 Home!');
    setAnnouncerText(`⭐ ${playerConfigs[playerKey].name} pawn entered Home!`);

    // Check Victory
    const requiredWins = gameState.quickMode ? 1 : 4;
    if (gameState.players[playerKey].homeCount >= requiredWins) {
      handleVictory(playerKey);
      gameState.isAnimating = false;
      syncDiceInteractiveState();
      if (gameState.mode === 'online' && !onlineState.applyingRemote && isLocalTurnDriver(playerKey)) {
        sendOnlineLudoAction({ type: 'snapshot', stateSnapshot: buildOnlineStateSnapshot(playerKey) });
      }
      return;
    }
  } else if (targetStep >= 0 && targetStep <= 50) {
    // 2. Check for captures
    const trackIndex = (playerConfigs[playerKey].startTrackIndex + targetStep) % 52;
    if (!allSafeSpaces.has(trackIndex)) {
      const captured = [];
      for (const other of playerOrder) {
        if (other === playerKey || !gameState.players[other].active) continue;
        for (const otherToken of gameState.players[other].tokens) {
          if (otherToken.stepCount >= 0 && otherToken.stepCount <= 50) {
            const otherTrackIndex = (playerConfigs[other].startTrackIndex + otherToken.stepCount) % 52;
            if (otherTrackIndex === trackIndex) {
              captured.push(otherToken);
            }
          }
        }
      }

      if (captured.length > 0) {
        playPawnCaptureSound();
        bonusRoll = true;
        bonusReason = 'Captured Opponent! ⚔️';
        gameState.stats.captures += captured.length;

        for (const vic of captured) {
          vic.stepCount = -1;
          const yardCoords = getTokenCoords(vic.player, vic.index, -1);
          applyPawnPosition(vic, yardCoords.x, yardCoords.y, 1);
          spawnBubble(vic.player, '😡 Oops!');
        }
        spawnBubble(playerKey, '😂 Gotcha!');
        setAnnouncerText(`⚔️ ${playerConfigs[playerKey].name} captured ${playerConfigs[captured[0].player].name}!`);
      }
    } else {
      // Landed on safe star
      playSafeZoneSound();
    }
  }

  repositionAllPawnsVisual();
  updateHUDsStatus();
  gameState.isAnimating = false;

  if (bonusRoll) {
    gameState.diceValue = null;
    gameState.waitingForMove = false;
    gameState.canRoll = true;
    syncDiceInteractiveState();
    setAnnouncerText(`${bonusReason} ${getPlayerDisplayName(playerKey)} rolls again!`);
    startTurnTimer();

    if (gameState.players[playerKey].type === 'ai') {
      scheduleAutomaticRoll(playerKey);
    }
  } else {
    advanceToNextTurn();
  }

  if (gameState.mode === 'online' && !onlineState.applyingRemote && isLocalTurnDriver(playerKey)) {
    sendOnlineLudoAction({ type: 'snapshot', stateSnapshot: buildOnlineStateSnapshot(null) });
  }
}

function delayMs(ms) {
  return new Promise(r => setTimeout(r, ms));
}

// =======================================================
// ADVANCING TURNS & HUD UPDATES
// =======================================================
function advanceToNextTurn() {
  gameState.stats.turns++;
  gameState.diceValue = null;
  gameState.canRoll = false;
  gameState.waitingForMove = false;
  gameState.consecutiveSixes = 0;
  clearHighlights();

  // Find next active player
  let nextIdx = (gameState.currentPlayerIndex + 1) % 4;
  let attempts = 0;
  while (!gameState.players[playerOrder[nextIdx]].active && attempts < 4) {
    nextIdx = (nextIdx + 1) % 4;
    attempts++;
  }

  gameState.currentPlayerIndex = nextIdx;
  const currentKey = playerOrder[nextIdx];
  const playerData = gameState.players[currentKey];

  updateActiveTurnHUD();

  gameState.canRoll = true;
  syncDiceInteractiveState();
  startTurnTimer();

  if (playerData.type === 'ai') {
    setAnnouncerText(`${getPlayerDisplayName(currentKey)} (Bot) is rolling...`);
    scheduleAutomaticRoll(currentKey);
  } else if (gameState.mode === 'online') {
    setAnnouncerText(
      currentKey === onlineState.myColor
        ? `Your turn (${getPlayerDisplayName(currentKey)})! Click or drag the dice to roll.`
        : `Waiting for ${getPlayerDisplayName(currentKey)} to roll...`
    );
  } else {
    setAnnouncerText(`${getPlayerDisplayName(currentKey)}'s turn! Click your dice to roll.`);
  }
}

function updateActiveTurnHUD() {
  const currentKey = playerOrder[gameState.currentPlayerIndex];
  for (const p of playerOrder) {
    const hud = document.getElementById(`hud-${p}`);
    if (hud) hud.classList.toggle('active-turn', p === currentKey);
  }
  centerDice.dataset.player = currentKey;
  centerDice.style.setProperty('--active-dice-color', playerConfigs[currentKey].color);
  centerDice.setAttribute('aria-label', `Roll ${playerConfigs[currentKey].name}'s dice`);
}

function getPlayerProgressPercent(playerKey) {
  const playerData = gameState.players[playerKey];
  if (!playerData || !playerData.active || playerData.tokens.length === 0) return 0;

  const pawnSteps = playerData.tokens.map(t => (t.stepCount < 0 ? 0 : Math.min(57, t.stepCount + 1)));
  if (gameState.quickMode) {
    const maxSteps = Math.max(...pawnSteps);
    if (maxSteps === 0) return 0;
    return Math.max(1, Math.min(100, Math.round((maxSteps / 57) * 100)));
  }

  const totalSteps = pawnSteps.reduce((sum, steps) => sum + steps, 0);
  if (totalSteps === 0) return 0;
  return Math.max(1, Math.min(100, Math.round((totalSteps / 228) * 100)));
}

function getProgressBarColor(pct) {
  if (pct >= 100) return 'rgb(102, 194, 245)'; // Sky blue (100%)
  if (pct >= 80) return 'rgb(32, 208, 170)';   // Greenish aqua (80-99%)
  if (pct >= 60) return 'rgb(154, 205, 50)';   // Yellowish green (60-79%)
  if (pct >= 40) return 'rgb(255, 72, 16)';    // Reddish orange (40-59%)
  if (pct >= 20) return 'rgb(227, 38, 54)';    // Alizarin crimson (20-39%)
  return 'rgb(92, 12, 24)';                    // Blackish crimson (0-19%)
}

function updateHUDsStatus() {
  const targetHome = gameState.quickMode ? 1 : 4;
  for (const p of playerOrder) {
    const statusEl = document.getElementById(`status-${p}`);
    if (statusEl) {
      statusEl.textContent = `★ ${gameState.players[p].homeCount}/${targetHome} Home`;
    }
    const pct = getPlayerProgressPercent(p);
    const fillEl = document.getElementById(`progress-${p}`);
    const pctEl = document.getElementById(`progress-pct-${p}`);
    if (fillEl) {
      fillEl.style.width = `${pct}%`;
      fillEl.style.backgroundColor = getProgressBarColor(pct);
    }
    if (pctEl) {
      pctEl.textContent = `${pct}%`;
    }
  }
}

function setAnnouncerText(text) {
  if (announcerText) announcerText.textContent = text;
}

// =======================================================
// SMART AI STRATEGY
// =======================================================
function chooseBestAIMove(playerKey, roll, movableIndices) {
  const tokens = gameState.players[playerKey].tokens;
  let bestIdx = movableIndices[0];
  let highestScore = -Infinity;

  for (const idx of movableIndices) {
    const t = tokens[idx];
    let score = 0;
    const isLeavingYard = t.stepCount === -1;
    const targetStep = isLeavingYard ? 0 : t.stepCount + roll;

    // 1. Finish into Home: highest priority
    if (targetStep === 56) score += 2000;

    // 2. Safe Home Corridor
    if (targetStep >= 51 && targetStep < 56) score += 600 + targetStep;

    // 3. Capture opponent
    if (targetStep >= 0 && targetStep <= 50) {
      const targetTrackIndex = (playerConfigs[playerKey].startTrackIndex + targetStep) % 52;
      if (!allSafeSpaces.has(targetTrackIndex)) {
        for (const other of playerOrder) {
          if (other === playerKey || !gameState.players[other].active) continue;
          for (const otherToken of gameState.players[other].tokens) {
            if (otherToken.stepCount >= 0 && otherToken.stepCount <= 50) {
              const otherTrackIndex = (playerConfigs[other].startTrackIndex + otherToken.stepCount) % 52;
              if (otherTrackIndex === targetTrackIndex) {
                score += 1200; // Knockout capture!
              }
            }
          }
        }
      }

      // Safe star landing
      if (allSafeSpaces.has(targetTrackIndex)) {
        score += 400;
      }
    }

    // 4. Leaving yard onto board
    if (isLeavingYard) score += 500;

    // 5. Escaping danger
    if (t.stepCount >= 0 && t.stepCount <= 50) {
      const curTrackIndex = (playerConfigs[playerKey].startTrackIndex + t.stepCount) % 52;
      if (!allSafeSpaces.has(curTrackIndex)) {
        for (const other of playerOrder) {
          if (other === playerKey || !gameState.players[other].active) continue;
          for (const otherToken of gameState.players[other].tokens) {
            if (otherToken.stepCount >= 0 && otherToken.stepCount <= 50) {
              const otherTrackIndex = (playerConfigs[other].startTrackIndex + otherToken.stepCount) % 52;
              const dist = (curTrackIndex - otherTrackIndex + 52) % 52;
              if (dist >= 1 && dist <= 6) {
                score += 350; // Escape threat!
              }
            }
          }
        }
      }
    }

    score += targetStep * 2;

    if (score > highestScore) {
      highestScore = score;
      bestIdx = idx;
    }
  }

  return bestIdx;
}

// =======================================================
// SPEECH & EMOJI BUBBLE REACTIONS
// =======================================================
function spawnBubble(playerKey, content) {
  const bubble = document.getElementById(`bubble-${playerKey}`);
  if (!bubble) return;
  bubble.textContent = content;
  bubble.hidden = false;
  playEmojiPopSound();

  // Reset animation
  bubble.style.animation = 'none';
  bubble.offsetHeight; // Trigger reflow
  bubble.style.animation = 'bubbleFloat 2.4s ease-out forwards';

  setTimeout(() => {
    bubble.hidden = true;
  }, 2400);
}

// Emoji buttons event listener
emojiButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    initAudio();
    const targetPlayer = gameState.mode === 'online' && onlineState.myColor
      ? onlineState.myColor
      : playerOrder[gameState.currentPlayerIndex];
    spawnBubble(targetPlayer, btn.dataset.emoji);
    if (gameState.mode === 'online' && onlineState.active) {
      sendOnlineLudoAction({ type: 'chat', color: targetPlayer, content: btn.dataset.emoji });
    }
  });
});

if (quickChatSelect) {
  quickChatSelect.addEventListener('change', () => {
    if (quickChatSelect.value) {
      if (quickChatSelect.value === 'custom') {
        // Open custom chat modal
        openCustomChatModal();
        quickChatSelect.value = '';
      } else {
        // Send predefined message
        initAudio();
        const targetPlayer = gameState.mode === 'online' && onlineState.myColor
          ? onlineState.myColor
          : playerOrder[gameState.currentPlayerIndex];
        const text = quickChatSelect.value;
        spawnBubble(targetPlayer, text);
        if (gameState.mode === 'online' && onlineState.active) {
          sendOnlineLudoAction({ type: 'chat', color: targetPlayer, content: text });
        }
        quickChatSelect.value = '';
      }
    }
  });
}

// Custom Chat Modal functions
function openCustomChatModal() {
  if (!customChatModal) return;
  customChatInput.value = '';
  updateCharCount();
  customChatModal.hidden = false;
  customChatInput.focus();
}

function closeCustomChatModal() {
  if (customChatModal) customChatModal.hidden = true;
}

function updateCharCount() {
  if (!customChatInput || !charCount) return;
  const length = customChatInput.value.length;
  charCount.textContent = `${length}/100`;
}

function sendCustomMessage() {
  const message = customChatInput.value.trim();
  if (!message) return;

  initAudio();
  const targetPlayer = gameState.mode === 'online' && onlineState.myColor
    ? onlineState.myColor
    : playerOrder[gameState.currentPlayerIndex];

  spawnBubble(targetPlayer, message);
  if (gameState.mode === 'online' && onlineState.active) {
    sendOnlineLudoAction({ type: 'chat', color: targetPlayer, content: message });
  }

  closeCustomChatModal();
}

// Custom chat modal event listeners
if (customChatClose) {
  customChatClose.addEventListener('click', closeCustomChatModal);
}

if (customChatCancel) {
  customChatCancel.addEventListener('click', closeCustomChatModal);
}

if (customChatSend) {
  customChatSend.addEventListener('click', sendCustomMessage);
}

if (customChatInput) {
  customChatInput.addEventListener('input', updateCharCount);
  customChatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendCustomMessage();
    } else if (e.key === 'Escape') {
      closeCustomChatModal();
    }
  });
}

if (customChatModal) {
  customChatModal.addEventListener('click', (e) => {
    if (e.target === customChatModal) {
      closeCustomChatModal();
    }
  });
}

// Online Players Modal functions
function openOnlinePlayersModal() {
  if (!onlinePlayersModal) return;
  loadOnlinePlayers();
  onlinePlayersModal.hidden = false;
}

function closeOnlinePlayersModal() {
  if (onlinePlayersModal) onlinePlayersModal.hidden = true;
}

function loadOnlinePlayers() {
  if (!onlinePlayersList || !noPlayersMessage) return;

  // TODO: Fetch actual online players from server
  // For now, simulate online players with stats
  const simulatedPlayers = [
    { name: 'Player1', avatar: '👑', status: 'online', matches: 45, points: 1250, wins: 28, losses: 17 },
    { name: 'GamerPro', avatar: '🎮', status: 'in-game', matches: 89, points: 2340, wins: 52, losses: 37 },
    { name: 'LudoKing', avatar: '🦁', status: 'online', matches: 156, points: 4520, wins: 98, losses: 58 },
    { name: 'DiceMaster', avatar: '🎲', status: 'idle', matches: 23, points: 680, wins: 12, losses: 11 },
    { name: 'Winner99', avatar: '🏆', status: 'online', matches: 67, points: 1890, wins: 41, losses: 26 },
    { name: 'Champion', avatar: '👑', status: 'in-game', matches: 234, points: 6890, wins: 145, losses: 89 }
  ];

  onlinePlayersList.innerHTML = '';

  if (simulatedPlayers.length === 0) {
    noPlayersMessage.hidden = false;
    return;
  }

  noPlayersMessage.hidden = true;

  simulatedPlayers.forEach(player => {
    const playerItem = document.createElement('div');
    playerItem.className = 'online-player-item';

    const statusText = {
      'online': '🟢 Online',
      'in-game': '🟡 In Game',
      'idle': '⚪ Idle'
    }[player.status] || '🟢 Online';

    playerItem.innerHTML = `
      <div class="online-player-avatar">${player.avatar}</div>
      <div class="online-player-info">
        <h3 class="online-player-name">${player.name}</h3>
        <p class="online-player-status ${player.status}">${statusText}</p>
      </div>
      <div class="online-player-action">
        <button class="btn-challenge">Challenge</button>
        <button class="btn-view">View</button>
      </div>
    `;

    // Add click handlers for buttons
    const challengeBtn = playerItem.querySelector('.btn-challenge');
    challengeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      challengePlayer(player.name);
    });

    const viewBtn = playerItem.querySelector('.btn-view');
    viewBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      viewPlayerProfile(player);
    });

    onlinePlayersList.appendChild(playerItem);
  });
}

function challengePlayer(playerName) {
  setAnnouncerText(`Challenging ${playerName}...`);
  // TODO: Implement actual challenge logic
  closeOnlinePlayersModal();
  closePlayerProfileModal();
  // For now, open the random match with the player's name
  openVsLobby(playerName, 2);
}

let currentViewedPlayer = null;

function viewPlayerProfile(player) {
  if (!playerProfileModal) return;

  // Store current viewed player
  currentViewedPlayer = player;

  // Update profile modal with player data
  if (profileAvatar) profileAvatar.textContent = player.avatar;
  if (profileName) profileName.textContent = player.name;

  const statusText = {
    'online': '🟢 Online',
    'in-game': '🟡 In Game',
    'idle': '⚪ Idle'
  }[player.status] || '🟢 Online';
  if (profileStatus) profileStatus.textContent = statusText;

  // Update stats
  if (statMatches) statMatches.textContent = player.matches || 0;
  if (statPoints) statPoints.textContent = player.points || 0;
  if (statWins) statWins.textContent = player.wins || 0;
  if (statLosses) statLosses.textContent = player.losses || 0;

  // Calculate and update win rate
  const totalGames = (player.wins || 0) + (player.losses || 0);
  const winRate = totalGames > 0 ? Math.round((player.wins / totalGames) * 100) : 0;
  if (winrateFill) winrateFill.style.width = `${winRate}%`;
  if (winratePercent) winratePercent.textContent = `${winRate}%`;

  // Show modal
  playerProfileModal.hidden = false;
  setAnnouncerText(`Viewing ${player.name}'s profile...`);
}

function closePlayerProfileModal() {
  if (playerProfileModal) playerProfileModal.hidden = true;
  currentViewedPlayer = null;
}

// Online players modal event listeners
if (onlinePlayersClose) {
  onlinePlayersClose.addEventListener('click', closeOnlinePlayersModal);
}

if (onlinePlayersCloseBtn) {
  onlinePlayersCloseBtn.addEventListener('click', closeOnlinePlayersModal);
}

if (onlinePlayersRefresh) {
  onlinePlayersRefresh.addEventListener('click', () => {
    loadOnlinePlayers();
    setAnnouncerText('Refreshing player list...');
  });
}

if (onlinePlayersModal) {
  onlinePlayersModal.addEventListener('click', (e) => {
    if (e.target === onlinePlayersModal) {
      closeOnlinePlayersModal();
    }
  });
}

// Player profile modal event listeners
if (playerProfileClose) {
  playerProfileClose.addEventListener('click', closePlayerProfileModal);
}

if (playerProfileCloseBtn) {
  playerProfileCloseBtn.addEventListener('click', closePlayerProfileModal);
}

if (playerProfileChallenge) {
  playerProfileChallenge.addEventListener('click', () => {
    if (currentViewedPlayer) {
      closePlayerProfileModal();
      closeOnlinePlayersModal();
      challengePlayer(currentViewedPlayer.name);
    }
  });
}

if (playerProfileModal) {
  playerProfileModal.addEventListener('click', (e) => {
    if (e.target === playerProfileModal) {
      closePlayerProfileModal();
    }
  });
}

// =======================================================
// VICTORY CELEBRATION MODAL
// =======================================================
function handleVictory(winnerKey) {
  stopTurnTimer();
  playVictorySound();
  const cfg = playerConfigs[winnerKey];
  const winnerName = getPlayerDisplayName(winnerKey);
  winnerTitle.textContent = `${winnerName} Wins!`;
  winnerTitle.style.color = cfg.color;
  winnerSubtitle.textContent = gameState.mode === 'online'
    ? `${onlineState.tierName} · Round ${onlineState.round} won by ${winnerName} in ${gameState.stats.turns} turns!`
    : `Crown awarded to ${winnerName} in ${gameState.stats.turns} turns with ${gameState.stats.captures} total captures!`;

  victoryStats.innerHTML = `
    <div>👑 Winner: <strong>${winnerName}</strong> (${gameState.players[winnerKey].type.toUpperCase()})</div>
    <div>🎲 Total Turns: <strong>${gameState.stats.turns}</strong></div>
    <div>⚔️ Total Captures: <strong>${gameState.stats.captures}</strong></div>
  `;

  if (gameState.mode === 'online') {
    onlineState.status = 'finished';
    playAgainBtn.textContent = onlineState.role === 'host' ? 'NEXT TOURNAMENT ROUND' : 'REMATCH / NEXT ROUND';
    if (winnerKey === onlineState.myColor) {
      fetch('/api/tournaments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player_name: onlineState.myName || winnerName,
          player_country: '🏆 Ludo',
          tier: onlineState.tier,
          stage_reached: `${onlineState.tierName} R${onlineState.round}`,
          won_tournament: 1,
          matches_won: onlineState.round
        })
      }).catch(() => {});
    }
  } else {
    playAgainBtn.textContent = 'PLAY AGAIN';
  }

  spawnConfetti();
  victoryModal.hidden = false;
}

function spawnConfetti() {
  confettiContainer.innerHTML = '';
  const colors = ['#e52d27', '#00a859', '#f6c400', '#0072ce', '#ffc800', '#ff4757'];
  for (let i = 0; i < 45; i++) {
    const div = document.createElement('div');
    div.style.position = 'absolute';
    div.style.width = `${Math.random() * 8 + 6}px`;
    div.style.height = `${Math.random() * 8 + 6}px`;
    div.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    div.style.left = `${Math.random() * 100}%`;
    div.style.top = `${Math.random() * -20}%`;
    div.style.opacity = Math.random();
    div.style.transform = `rotate(${Math.random() * 360}deg)`;
    div.style.animation = `confettiFall ${Math.random() * 2 + 1.5}s ease-in forwards`;
    div.style.animationDelay = `${Math.random() * 0.4}s`;
    confettiContainer.appendChild(div);
  }
}

// Dynamic Confetti Animation Keyframes
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes confettiFall {
    0% { transform: translateY(0) rotate(0deg); opacity: 1; }
    100% { transform: translateY(350px) rotate(720deg); opacity: 0; }
  }
`;
document.head.appendChild(styleSheet);

// =======================================================
// GAME MODES & RESET
// =======================================================
function setGameMode(mode, { keepOnline = false } = {}) {
  if (mode !== 'online' && !keepOnline && onlineState.active) {
    cleanupOnlineConnections();
  }
  // Close VS lobby when switching modes
  if (vsMatchLobby && !vsMatchLobby.hidden) {
    closeVsLobby();
  }
  // Close online players modal when switching modes
  if (onlinePlayersModal && !onlinePlayersModal.hidden) {
    closeOnlinePlayersModal();
  }
  // Close player profile modal when switching modes
  if (playerProfileModal && !playerProfileModal.hidden) {
    closePlayerProfileModal();
  }
  gameState.mode = mode;
  modeTabs.forEach(btn => btn.classList.toggle('active', btn.dataset.mode === mode));
  if (playOnlineBtn) {
    playOnlineBtn.classList.toggle('active', mode === 'online');
  }
  if (onlineLobbyBar) {
    onlineLobbyBar.hidden = mode !== 'online';
  }

  if (mode === 'ai') {
    // Red (Human) vs 3 Bots
    gameState.players.red = { type: 'human', active: true, tokens: [], homeCount: 0 };
    gameState.players.green = { type: 'ai', active: true, tokens: [], homeCount: 0 };
    gameState.players.yellow = { type: 'ai', active: true, tokens: [], homeCount: 0 };
    gameState.players.blue = { type: 'ai', active: true, tokens: [], homeCount: 0 };
  } else if (mode === 'pass-4') {
    // 4 Humans
    gameState.players.red = { type: 'human', active: true, tokens: [], homeCount: 0 };
    gameState.players.green = { type: 'human', active: true, tokens: [], homeCount: 0 };
    gameState.players.yellow = { type: 'human', active: true, tokens: [], homeCount: 0 };
    gameState.players.blue = { type: 'human', active: true, tokens: [], homeCount: 0 };
  } else if (mode === 'pass-2') {
    // 2 Humans (Opposite corners: Red & Yellow)
    gameState.players.red = { type: 'human', active: true, tokens: [], homeCount: 0 };
    gameState.players.green = { type: 'ai', active: false, tokens: [], homeCount: 0 };
    gameState.players.yellow = { type: 'human', active: true, tokens: [], homeCount: 0 };
    gameState.players.blue = { type: 'ai', active: false, tokens: [], homeCount: 0 };
  } else if (mode === 'online') {
    for (const p of playerOrder) {
      const seat = onlineState.seats[p];
      gameState.players[p] = {
        type: seat && seat.type === 'human' ? 'human' : 'ai',
        active: Boolean(seat && seat.active),
        tokens: [],
        homeCount: 0
      };
    }
  }

  updateHUDPlayerTags();
  resetGame();
}

modeTabs.forEach(btn => {
  btn.addEventListener('click', () => setGameMode(btn.dataset.mode));
});

// Quick Mode Toggle (1 pawn to win)
quickModeToggle.addEventListener('click', () => {
  if (gameState.mode === 'online') {
    setAnnouncerText('Quick/Classic mode is locked by the Online Tournament host.');
    return;
  }
  gameState.quickMode = !gameState.quickMode;
  quickModeToggle.classList.toggle('active', gameState.quickMode);
  quickModeToggle.textContent = gameState.quickMode ? '⚡ QUICK (1 WIN)' : '⚡ CLASSIC';
  updateHUDsStatus();
  setAnnouncerText(gameState.quickMode ? 'Quick Mode Active: First pawn home wins!' : 'Classic Mode Active: All 4 pawns home to win!');
});

function updateHUDPlayerTags() {
  for (const p of playerOrder) {
    const tag = document.getElementById(`tag-${p}`);
    const hud = document.getElementById(`hud-${p}`);
    const nameEl = document.getElementById(`name-${p}`);
    const data = gameState.players[p];
    if (nameEl) {
      nameEl.textContent = getPlayerDisplayName(p);
    }
    if (tag) {
      if (!data.active) {
        tag.textContent = 'OFF';
      } else if (gameState.mode === 'online') {
        const seat = onlineState.seats[p];
        if (!seat || seat.type === 'open') tag.textContent = 'OPEN';
        else if (seat.type === 'ai') tag.textContent = 'BOT';
        else tag.textContent = p === onlineState.myColor ? 'YOU' : 'LIVE';
      } else {
        tag.textContent = data.type === 'human' ? 'YOU' : 'BOT';
      }
    }
    if (hud) {
      hud.style.opacity = data.active ? '1' : '0.25';
    }
  }
}

function resetGame() {
  gameGeneration++;
  clearPendingActionTimer();
  stopTurnTimer();
  centerDice.classList.remove('rolling');
  gameState.currentPlayerIndex = 0; // Red starts
  gameState.diceValue = null;
  gameState.canRoll = gameState.mode !== 'online' || onlineState.status === 'playing';
  gameState.waitingForMove = false;
  gameState.isRolling = false;
  gameState.isAnimating = false;
  gameState.consecutiveSixes = 0;
  gameState.stats = { turns: 0, captures: 0 };

  victoryModal.hidden = true;
  rulesModal.hidden = true;

  rotateActiveDiceCube(1, true);
  initTokens();
  updateActiveTurnHUD();
  updateHUDsStatus();
  updateHUDPlayerTags();
  syncDiceInteractiveState();

  if (gameState.mode === 'online' && onlineState.status === 'waiting') {
    setAnnouncerText(`Tournament Room ${onlineState.roomId} ready — waiting for players or click START WITH BOTS.`);
  } else {
    startTurnTimer();
    const firstName = getPlayerDisplayName(playerOrder[0]);
    setAnnouncerText(
      gameState.mode === 'online'
        ? `${onlineState.tierName} Round ${onlineState.round} started! ${firstName}'s turn to roll.`
        : `New Game Started! Red's turn to roll.`
    );
  }
}

// Keyboard Spacebar rolls dice
window.addEventListener('keydown', e => {
  if (e.code === 'Space' && !e.target.matches('input, textarea, select')) {
    const activePlayer = playerOrder[gameState.currentPlayerIndex];
    if (gameState.canRoll && isLocalControlForPlayer(activePlayer)) {
      e.preventDefault();
      initAudio();
      rollDice();
    }
  }
});

resetBtn.addEventListener('click', () => {
  // Close VS lobby if open
  if (vsMatchLobby && !vsMatchLobby.hidden) {
    closeVsLobby();
  }
  // Close online players modal if open
  if (onlinePlayersModal && !onlinePlayersModal.hidden) {
    closeOnlinePlayersModal();
  }
  // Close player profile modal if open
  if (playerProfileModal && !playerProfileModal.hidden) {
    closePlayerProfileModal();
  }
  if (gameState.mode === 'online') {
    requestOnlineRematch(false);
  } else {
    resetGame();
  }
});
playAgainBtn.addEventListener('click', () => {
  if (gameState.mode === 'online') {
    requestOnlineRematch(true);
  } else {
    resetGame();
  }
});

// =======================================================
// ONLINE LUDO TOURNAMENT ENGINE
// =======================================================
function cleanupOnlineConnections() {
  if (onlineState.eventSource) {
    onlineState.eventSource.close();
    onlineState.eventSource = null;
  }
  if (onlineState.pollTimer) {
    clearInterval(onlineState.pollTimer);
    onlineState.pollTimer = null;
  }
  if (vsLobbyTimer) {
    clearInterval(vsLobbyTimer);
    vsLobbyTimer = null;
  }
  if (playerProfileModal && !playerProfileModal.hidden) {
    closePlayerProfileModal();
  }
  onlineState.active = false;
  onlineState.roomId = null;
  onlineState.playerId = null;
  onlineState.role = null;
  onlineState.myColor = null;
  onlineState.status = 'waiting';
  onlineState.seats = {};
  onlineState.lastSeq = 0;
}

function openOnlineTournamentModal(defaultAction = 'create', roomCode = '', isTournament = false) {
  if (!onlineTournamentModal) return;

  // Close player profile modal if open
  closePlayerProfileModal();

  setOnlineModalAction(defaultAction);
  if (roomCode && onlineJoinCodeInput) {
    onlineJoinCodeInput.value = roomCode.toUpperCase();
  }
  if (onlineModalError) onlineModalError.hidden = true;

  // Update modal title based on context
  const modalTitle = onlineTournamentModal.querySelector('.modal-header h2');
  if (modalTitle) {
    modalTitle.textContent = isTournament ? '🌐 Online Ludo Tournament' : '🌐 Online Ludo';
  }

  // Hide tournament-specific fields for regular play
  if (!isTournament && onlineCreateFields) {
    const tierSelect = onlineCreateFields.querySelector('#online-tier-select');
    const tierField = tierSelect?.closest('.lk-online-field');
    if (tierField) tierField.hidden = true;

    const playerCountSelect = onlineCreateFields.querySelector('#online-player-count');
    const playerCountField = playerCountSelect?.closest('.lk-online-field');
    if (playerCountField) playerCountField.hidden = true;

    // Also hide quick mode checkbox for regular play
    const quickModeCheckbox = onlineCreateFields.querySelector('#online-quick-mode');
    const quickModeField = quickModeCheckbox?.closest('.lk-online-checkbox');
    if (quickModeField) quickModeField.hidden = true;
  } else if (isTournament && onlineCreateFields) {
    const tierSelect = onlineCreateFields.querySelector('#online-tier-select');
    const tierField = tierSelect?.closest('.lk-online-field');
    if (tierField) tierField.hidden = false;

    const playerCountSelect = onlineCreateFields.querySelector('#online-player-count');
    const playerCountField = playerCountSelect?.closest('.lk-online-field');
    if (playerCountField) playerCountField.hidden = false;

    const quickModeCheckbox = onlineCreateFields.querySelector('#online-quick-mode');
    const quickModeField = quickModeCheckbox?.closest('.lk-online-checkbox');
    if (quickModeField) quickModeField.hidden = false;
  }

  onlineTournamentModal.hidden = false;
}

function closeOnlineTournamentModal() {
  if (onlineTournamentModal) onlineTournamentModal.hidden = true;
}

function closeOnlinePlayOptionsModal() {
  if (onlinePlayOptionsModal) onlinePlayOptionsModal.hidden = true;
}

function openVsLobby(playerName, playerCount) {
  if (!vsMatchLobby) return;

  // Close player profile modal if open
  closePlayerProfileModal();

  // Show correct layout based on player count
  const layout2p = vsMatchLobby.querySelector('.vs-layout-2p');
  const layout4p = vsMatchLobby.querySelector('.vs-layout-4p');

  if (playerCount === 4) {
    layout2p.hidden = true;
    layout4p.hidden = false;

    // Set player 1 (you)
    if (vsP1Name) vsP1Name.textContent = playerName || 'Player 1';

    // Reset other players
    if (vsP2Name) vsP2Name.textContent = '???';
    if (vsP2Status) vsP2Status.textContent = 'Searching...';
    if (vsP2Avatar) vsP2Avatar.textContent = '❓';

    if (vsP3Name) vsP3Name.textContent = '???';
    if (vsP3Status) vsP3Status.textContent = 'Searching...';
    if (vsP3Avatar) vsP3Avatar.textContent = '❓';

    if (vsP4Name) vsP4Name.textContent = '???';
    if (vsP4Status) vsP4Status.textContent = 'Searching...';
    if (vsP4Avatar) vsP4Avatar.textContent = '❓';

    // Use 4p timer
    vsLobbyTimeLeft = 30;
    updateVsTimer4p();
  } else {
    layout2p.hidden = false;
    layout4p.hidden = true;

    // Set left player (you)
    if (vsLeftName) vsLeftName.textContent = playerName || 'Player 1';

    // Reset right player (opponent)
    if (vsRightName) vsRightName.textContent = '???';
    if (vsRightStatus) vsRightStatus.textContent = 'Searching...';
    if (vsRightAvatar) vsRightAvatar.textContent = '❓';

    // Use 2p timer
    vsLobbyTimeLeft = 30;
    updateVsTimer();
  }

  // Start countdown
  startVsTimer();

  // Show lobby
  vsMatchLobby.hidden = false;
}

function closeVsLobby() {
  if (vsLobbyTimer) {
    clearInterval(vsLobbyTimer);
    vsLobbyTimer = null;
  }
  if (vsMatchLobby) vsMatchLobby.hidden = true;
}

function startVsTimer() {
  if (vsLobbyTimer) clearInterval(vsLobbyTimer);
  vsLobbyTimer = setInterval(() => {
    vsLobbyTimeLeft--;
    updateVsTimer();
    updateVsTimer4p();
    if (vsLobbyTimeLeft <= 0) {
      clearInterval(vsLobbyTimer);
      vsLobbyTimer = null;
      // Timer expired - could cancel matchmaking or auto-start
      setAnnouncerText('Matchmaking timed out. Try again.');
      closeVsLobby();
    }
  }, 1000);
}

function updateVsTimer() {
  if (!vsTimer) return;
  const minutes = Math.floor(vsLobbyTimeLeft / 60);
  const seconds = vsLobbyTimeLeft % 60;
  vsTimer.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function updateVsTimer4p() {
  if (!vsTimer4p) return;
  const minutes = Math.floor(vsLobbyTimeLeft / 60);
  const seconds = vsLobbyTimeLeft % 60;
  vsTimer4p.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function updateVsOpponent(name, avatar = '👤', playerIndex = 2) {
  if (selectedPlayerCount === 4) {
    // 4 player mode
    if (playerIndex === 2) {
      if (vsP2Name) vsP2Name.textContent = name;
      if (vsP2Status) vsP2Status.textContent = 'Ready';
      if (vsP2Avatar) vsP2Avatar.textContent = avatar;
    } else if (playerIndex === 3) {
      if (vsP3Name) vsP3Name.textContent = name;
      if (vsP3Status) vsP3Status.textContent = 'Ready';
      if (vsP3Avatar) vsP3Avatar.textContent = avatar;
    } else if (playerIndex === 4) {
      if (vsP4Name) vsP4Name.textContent = name;
      if (vsP4Status) vsP4Status.textContent = 'Ready';
      if (vsP4Avatar) vsP4Avatar.textContent = avatar;
    }
  } else {
    // 2 player mode
    if (vsRightName) vsRightName.textContent = name;
    if (vsRightStatus) vsRightStatus.textContent = 'Ready';
    if (vsRightAvatar) vsRightAvatar.textContent = avatar;
  }
}

function startRandomMatchGame(playerCount, playerName) {
  // Set game mode based on player count
  const mode = playerCount === 2 ? 'pass-2' : 'pass-4';
  setGameMode(mode);

  // Close online lobby if open
  if (onlineLobbyBar) onlineLobbyBar.hidden = true;

  // Update HUD names (simulating random opponents)
  document.getElementById('name-red').textContent = playerName;
  document.getElementById('avatar-red').textContent = '👑';
  if (playerCount === 2) {
    document.getElementById('name-yellow').textContent = 'Random Player';
    document.getElementById('avatar-yellow').textContent = '🎮';
  } else {
    document.getElementById('name-blue').textContent = 'Random Player 2';
    document.getElementById('avatar-blue').textContent = '🎮';
    document.getElementById('name-yellow').textContent = 'Random Player 3';
    document.getElementById('avatar-yellow').textContent = '🎮';
    document.getElementById('name-green').textContent = 'Random Player 4';
    document.getElementById('avatar-green').textContent = '🎮';
  }

  // Initialize tokens and start game
  initTokens();
  setAnnouncerText(`Game started! ${playerName}'s turn to roll!`);
}

// Close VS lobby on click outside
if (vsMatchLobby) {
  vsMatchLobby.addEventListener('click', (e) => {
    if (e.target === vsMatchLobby) {
      closeVsLobby();
    }
  });
}

// Close VS lobby on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (vsMatchLobby && !vsMatchLobby.hidden) {
      closeVsLobby();
    }
    if (playerProfileModal && !playerProfileModal.hidden) {
      closePlayerProfileModal();
    }
    if (onlinePlayersModal && !onlinePlayersModal.hidden) {
      closeOnlinePlayersModal();
    }
  }
});

function setOnlineModalAction(action) {
  onlineState.modalAction = action;
  const isCreate = action === 'create';
  if (onlineTabCreate) onlineTabCreate.classList.toggle('active', isCreate);
  if (onlineTabJoin) onlineTabJoin.classList.toggle('active', !isCreate);
  if (onlineCreateFields) onlineCreateFields.hidden = !isCreate;
  if (onlineJoinFields) onlineJoinFields.hidden = isCreate;
  if (onlineModalSubmit) {
    onlineModalSubmit.textContent = isCreate ? '🚀 Create Room' : '🎮 Join Room';
  }
  if (onlineModalError) onlineModalError.hidden = true;
}

function buildOnlineStateSnapshot(winnerKey = null) {
  const playersSnap = {};
  for (const p of playerOrder) {
    playersSnap[p] = {
      type: gameState.players[p].type,
      active: gameState.players[p].active,
      homeCount: gameState.players[p].homeCount,
      steps: gameState.players[p].tokens.map(t => t.stepCount)
    };
  }
  return {
    currentPlayerIndex: gameState.currentPlayerIndex,
    diceValue: gameState.diceValue,
    canRoll: gameState.canRoll,
    stats: { ...gameState.stats },
    winner: winnerKey,
    players: playersSnap
  };
}

function applyOnlineStateSnapshot(snap) {
  if (!snap || !snap.players) return;
  gameGeneration++;
  clearPendingActionTimer();
  stopTurnTimer();
  stopDiceInertia();
  centerDice.classList.remove('rolling');

  gameState.currentPlayerIndex = Number(snap.currentPlayerIndex) || 0;
  gameState.diceValue = snap.diceValue ?? null;
  gameState.canRoll = Boolean(snap.canRoll);
  gameState.waitingForMove = false;
  gameState.isRolling = false;
  gameState.isAnimating = false;
  if (snap.stats) {
    gameState.stats = { ...snap.stats };
  }

  for (const p of playerOrder) {
    const pSnap = snap.players[p];
    if (!pSnap) continue;
    gameState.players[p].type = pSnap.type;
    gameState.players[p].active = Boolean(pSnap.active);
    gameState.players[p].homeCount = Number(pSnap.homeCount) || 0;
    if (Array.isArray(pSnap.steps)) {
      gameState.players[p].tokens.forEach((tok, idx) => {
        const s = Number(pSnap.steps[idx]);
        tok.stepCount = Number.isFinite(s) ? s : -1;
        tok.finished = tok.stepCount >= 56;
      });
    }
  }

  repositionAllPawnsVisual();
  updateActiveTurnHUD();
  updateHUDsStatus();
  updateHUDPlayerTags();
  syncDiceInteractiveState();
  if (snap.winner) {
    handleVictory(snap.winner);
  } else if (onlineState.status === 'playing') {
    startTurnTimer();
  }
}

function applyRoomMetadata(room) {
  if (!room) return;
  const prevStatus = onlineState.status;
  onlineState.tier = room.tier || onlineState.tier;
  onlineState.tierName = room.tierName || onlineState.tierName;
  onlineState.round = room.round || 1;
  onlineState.status = room.status || 'waiting';
  onlineState.seatOrder = room.seatOrder || onlineState.seatOrder;
  onlineState.seats = room.seats || onlineState.seats;
  if (typeof room.quickMode === 'boolean') {
    gameState.quickMode = room.quickMode;
    quickModeToggle.classList.toggle('active', gameState.quickMode);
    quickModeToggle.textContent = gameState.quickMode ? '⚡ QUICK (1 WIN)' : '⚡ CLASSIC';
  }

  for (const p of playerOrder) {
    const seat = onlineState.seats[p];
    if (gameState.players[p] && seat) {
      gameState.players[p].type = seat.type === 'human' ? 'human' : 'ai';
      gameState.players[p].active = Boolean(seat.active);
    }
  }

  updateOnlineLobbyUI();
  updateHUDPlayerTags();
  updateHUDsStatus();

  if (prevStatus === 'waiting' && onlineState.status === 'playing') {
    gameState.canRoll = true;
    syncDiceInteractiveState();
    startTurnTimer();
    const firstKey = playerOrder[gameState.currentPlayerIndex];
    setAnnouncerText(`Match Started! ${getPlayerDisplayName(firstKey)}'s turn to roll!`);
    if (gameState.players[firstKey].type === 'ai' && onlineState.role === 'host') {
      scheduleAutomaticRoll(firstKey);
    }
  }
}

function updateOnlineLobbyUI() {
  if (!onlineLobbyBar || !onlineState.active) return;
  if (onlineTierBadge) {
    onlineTierBadge.textContent = `🏆 ${String(onlineState.tierName || 'TOP 16').toUpperCase()} · ROUND ${onlineState.round}`;
  }
  if (onlineRoomCodeText) {
    onlineRoomCodeText.textContent = onlineState.roomId || '';
  }
  if (onlineMySeatBadge) {
    const colorName = onlineState.myColor ? playerConfigs[onlineState.myColor].name.toUpperCase() : 'SPECTATOR';
    onlineMySeatBadge.textContent = `YOU: ${colorName}`;
  }
  if (onlineStartNowBtn) {
    const hasOpenSeats = onlineState.seatOrder.some(c => onlineState.seats[c]?.type === 'open');
    onlineStartNowBtn.hidden = !(onlineState.role === 'host' && onlineState.status === 'waiting' && hasOpenSeats);
  }
  if (onlineSeatsList) {
    onlineSeatsList.innerHTML = '';
    for (const color of onlineState.seatOrder) {
      const seat = onlineState.seats[color] || { name: 'Waiting...', type: 'open' };
      const chip = document.createElement('span');
      chip.className = 'lk-seat-chip';
      const dot = document.createElement('span');
      dot.className = 'lk-seat-dot';
      dot.style.background = playerConfigs[color].color;
      const roleText = seat.type === 'human' ? (color === onlineState.myColor ? ' (You)' : '') : (seat.type === 'ai' ? ' (Bot)' : ' (Open)');
      chip.append(dot, `${playerConfigs[color].name}: ${seat.name}${roleText}`);
      onlineSeatsList.appendChild(chip);
    }
  }
}

async function renderOnlineInviteInfo(roomId) {
  try {
    const res = await fetch('/api/network-info');
    const net = await res.json();
    const hostIp = net.lanIp || window.location.hostname;
    const port = window.location.port ? `:${window.location.port}` : '';
    const baseUrl = net.publicUrl || `${window.location.protocol}//${hostIp}${port}`;
    const inviteUrl = `${baseUrl}/ludo?room=${roomId}`;
    if (onlineShareUrl) onlineShareUrl.value = inviteUrl;
    if (onlineQrBox && typeof QRCode === 'function') {
      onlineQrBox.replaceChildren(QRCode({ msg: inviteUrl, dim: 56, pad: 1 }));
    }
  } catch (e) {
    const fallback = `${window.location.origin}/ludo?room=${roomId}`;
    if (onlineShareUrl) onlineShareUrl.value = fallback;
  }
}

async function sendOnlineLudoAction(action) {
  if (!onlineState.active || !onlineState.roomId || !onlineState.playerId) return;
  try {
    const res = await fetch(`/api/ludo/online/room/${onlineState.roomId}/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerId: onlineState.playerId,
        action
      })
    });
    const data = await res.json();
    if (data && data.seq) {
      onlineState.lastSeq = Math.max(onlineState.lastSeq, data.seq);
    }
  } catch (e) {
    console.error('Online Ludo action failed:', e);
  }
}

function handleRemoteLudoAction(payload) {
  if (!payload || !payload.action) return;
  if (payload.seq && payload.seq <= onlineState.lastSeq) return;
  if (payload.seq) onlineState.lastSeq = payload.seq;
  if (payload.playerId === onlineState.playerId) return;

  const { action } = payload;
  onlineState.applyingRemote = true;
  try {
    if (action.type === 'roll') {
      const idx = playerOrder.indexOf(action.color);
      if (idx !== -1 && idx !== gameState.currentPlayerIndex) {
        gameState.currentPlayerIndex = idx;
        updateActiveTurnHUD();
      }
      gameState.canRoll = true;
      gameState.isRolling = false;
      gameState.isAnimating = false;
      rollDice({ remoteRoll: action.roll });
    } else if (action.type === 'move') {
      gameState.waitingForMove = false;
      clearHighlights();
      executePawnMove(action.color, action.tokenIndex);
    } else if (action.type === 'chat') {
      spawnBubble(action.color, action.content);
    } else if (action.type === 'snapshot' && action.stateSnapshot) {
      if (!gameState.isRolling && !gameState.isAnimating) {
        applyOnlineStateSnapshot(action.stateSnapshot);
      }
    }
  } finally {
    onlineState.applyingRemote = false;
  }
}

function connectLudoOnlineSSE(roomId) {
  if (onlineState.eventSource) {
    onlineState.eventSource.close();
    onlineState.eventSource = null;
  }
  if (onlineState.pollTimer) {
    clearInterval(onlineState.pollTimer);
    onlineState.pollTimer = null;
  }

  const sse = new EventSource(`/api/ludo/online/stream/${roomId}`);
  onlineState.eventSource = sse;

  sse.onmessage = event => {
    try {
      const msg = JSON.parse(event.data);
      if (msg.type === 'init' && msg.room) {
        applyRoomMetadata(msg.room);
      } else if ((msg.type === 'player_joined' || msg.type === 'match_started') && msg.data?.room) {
        applyRoomMetadata(msg.data.room);
      } else if (msg.type === 'ludo_action' && msg.data) {
        if (msg.data.room) applyRoomMetadata(msg.data.room);
        handleRemoteLudoAction(msg.data);
      } else if (msg.type === 'rematch_started' && msg.data?.room) {
        onlineState.lastSeq = Math.max(onlineState.lastSeq, msg.data.room.actionSeq || 0);
        applyRoomMetadata(msg.data.room);
        resetGame();
      }
    } catch (e) {
      console.error('Ludo SSE parse error:', e);
    }
  };

  onlineState.pollTimer = setInterval(async () => {
    if (!onlineState.active || gameState.mode !== 'online' || !onlineState.roomId) return;
    try {
      const res = await fetch(`/api/ludo/online/room/${onlineState.roomId}`);
      if (!res.ok) return;
      const data = await res.json();
      if (!data?.room) return;
      const room = data.room;
      applyRoomMetadata(room);
      if (room.stateSnapshot && room.actionSeq > onlineState.lastSeq && !gameState.isRolling && !gameState.isAnimating) {
        onlineState.lastSeq = room.actionSeq;
        applyOnlineStateSnapshot(room.stateSnapshot);
      }
    } catch (e) {}
  }, 1500);
}

async function requestOnlineRematch(advanceRound = false) {
  if (!onlineState.active || !onlineState.roomId) return;
  try {
    const res = await fetch(`/api/ludo/online/room/${onlineState.roomId}/rematch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ advanceRound })
    });
    const data = await res.json();
    if (data?.room) {
      applyRoomMetadata(data.room);
      resetGame();
    }
  } catch (e) {
    console.error('Online rematch failed:', e);
  }
}

function enterOnlineRoomSession(data) {
  cleanupOnlineConnections();
  onlineState.active = true;
  onlineState.roomId = data.roomId;
  onlineState.playerId = data.playerId;
  onlineState.role = data.role;
  onlineState.myColor = data.color;
  onlineState.myName = data.room?.seats?.[data.color]?.name || 'Player';
  onlineState.lastSeq = data.room?.actionSeq || 0;

  applyRoomMetadata(data.room);
  closeOnlineTournamentModal();
  setGameMode('online', { keepOnline: true });
  if (data.room?.stateSnapshot) {
    applyOnlineStateSnapshot(data.room.stateSnapshot);
  }
  updateOnlineLobbyUI();
  renderOnlineInviteInfo(data.roomId);
  connectLudoOnlineSSE(data.roomId);
}

// Play Online dropdown toggle
if (playOnlineBtn) {
  playOnlineBtn.addEventListener('click', () => {
    const isExpanded = playOnlineBtn.getAttribute('aria-expanded') === 'true';
    playOnlineBtn.setAttribute('aria-expanded', !isExpanded);
    onlineMenu.hidden = isExpanded;
  });

  // Close dropdown when clicking outside
  document.addEventListener('click', (e) => {
    if (!playOnlineBtn.contains(e.target) && !onlineMenu.contains(e.target)) {
      onlineMenu.hidden = true;
      playOnlineBtn.setAttribute('aria-expanded', 'false');
    }
  });
}

// Online menu items - open options modal
if (online2pBtn) {
  online2pBtn.addEventListener('click', () => {
    selectedPlayerCount = 2;
    onlineOptionsTitle.textContent = '🎮 2 Players Online';
    closePlayerProfileModal();
    onlinePlayOptionsModal.hidden = false;
    onlineMenu.hidden = true;
    playOnlineBtn.setAttribute('aria-expanded', 'false');
  });
}

if (online4pBtn) {
  online4pBtn.addEventListener('click', () => {
    selectedPlayerCount = 4;
    onlineOptionsTitle.textContent = '🎮 4 Players Online';
    closePlayerProfileModal();
    onlinePlayOptionsModal.hidden = false;
    onlineMenu.hidden = true;
    playOnlineBtn.setAttribute('aria-expanded', 'false');
  });
}

if (onlineTournamentBtn) {
  onlineTournamentBtn.addEventListener('click', () => {
    closePlayerProfileModal();
    openOnlineTournamentModal('create', '', true); // isTournament = true
    onlineMenu.hidden = true;
    playOnlineBtn.setAttribute('aria-expanded', 'false');
  });
}

// Available Online Players
const onlinePlayersBtn = document.getElementById('online-players-btn');
if (onlinePlayersBtn) {
  onlinePlayersBtn.addEventListener('click', () => {
    closePlayerProfileModal();
    openOnlinePlayersModal();
    onlineMenu.hidden = true;
    playOnlineBtn.setAttribute('aria-expanded', 'false');
  });
}

// Online options modal handlers
if (onlineOptionsClose) {
  onlineOptionsClose.addEventListener('click', () => {
    onlinePlayOptionsModal.hidden = true;
  });
}

if (onlinePlayOptionsModal) {
  onlinePlayOptionsModal.addEventListener('click', (e) => {
    if (e.target === onlinePlayOptionsModal) {
      onlinePlayOptionsModal.hidden = true;
    }
  });
}

// Random Players option
if (optionRandom) {
  optionRandom.addEventListener('click', () => {
    onlinePlayOptionsModal.hidden = true;
    // Show VS lobby for random matching
    const playerName = (onlinePlayerNameInput?.value || 'Player 1').trim() || 'Player 1';
    openVsLobby(playerName, selectedPlayerCount);
    setAnnouncerText('Searching for random players...');

    // TODO: Implement actual matchmaking logic
    // For now, simulate opponent(s) joining and start game directly
    if (selectedPlayerCount === 4) {
      // 4 player mode - simulate 3 opponents joining
      setTimeout(() => {
        if (!vsMatchLobby || vsMatchLobby.hidden) return;
        updateVsOpponent('Player 2', '🎮', 2);
        setAnnouncerText('Player 2 joined!');
      }, 2000);

      setTimeout(() => {
        if (!vsMatchLobby || vsMatchLobby.hidden) return;
        updateVsOpponent('Player 3', '🎮', 3);
        setAnnouncerText('Player 3 joined!');
      }, 4000);

      setTimeout(() => {
        if (!vsMatchLobby || vsMatchLobby.hidden) return;
        updateVsOpponent('Player 4', '🎮', 4);
        setAnnouncerText('All players ready! Starting game...');

        // Start game after 2 more seconds
        setTimeout(() => {
          if (!vsMatchLobby || vsMatchLobby.hidden) return;
          closeVsLobby();
          // Start game directly on board
          startRandomMatchGame(4, playerName);
        }, 2000);
      }, 6000);
    } else {
      // 2 player mode - simulate 1 opponent joining
      setTimeout(() => {
        if (!vsMatchLobby || vsMatchLobby.hidden) return;
        updateVsOpponent('Random Player', '🎮');
        setAnnouncerText('Opponent found! Starting game...');

        // Start game after 2 more seconds
        setTimeout(() => {
          if (!vsMatchLobby || vsMatchLobby.hidden) return;
          closeVsLobby();
          // Start game directly on board
          startRandomMatchGame(2, playerName);
        }, 2000);
      }, 3000);
    }
  });
}

// Create Room option
if (optionCreate) {
  optionCreate.addEventListener('click', () => {
    onlinePlayOptionsModal.hidden = true;
    openOnlineTournamentModal('create', '', false); // isTournament = false
    if (onlinePlayerCountSelect) {
      onlinePlayerCountSelect.value = selectedPlayerCount.toString();
    }
  });
}

// Join Room option
if (optionJoin) {
  optionJoin.addEventListener('click', () => {
    onlinePlayOptionsModal.hidden = true;
    openOnlineTournamentModal('join', '', false); // isTournament = false
  });
}

if (onlineModalClose) onlineModalClose.addEventListener('click', closeOnlineTournamentModal);
if (onlineModalCancel) onlineModalCancel.addEventListener('click', closeOnlineTournamentModal);
if (onlineTabCreate) onlineTabCreate.addEventListener('click', () => setOnlineModalAction('create'));
if (onlineTabJoin) onlineTabJoin.addEventListener('click', () => setOnlineModalAction('join'));
if (onlineTournamentModal) {
  onlineTournamentModal.addEventListener('click', e => {
    if (e.target === onlineTournamentModal) closeOnlineTournamentModal();
  });
}

if (onlineModalSubmit) {
  onlineModalSubmit.addEventListener('click', async () => {
    const playerName = (onlinePlayerNameInput?.value || 'Player 1').trim() || 'Player 1';
    if (onlineModalError) onlineModalError.hidden = true;
    onlineModalSubmit.disabled = true;

    try {
      if (onlineState.modalAction === 'create') {
        onlineModalSubmit.textContent = 'Creating...';
        const res = await fetch('/api/ludo/online/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerName,
            tier: onlineTierSelect?.value || 'top16',
            playerCount: Number(onlinePlayerCountSelect?.value || 4),
            quickMode: Boolean(onlineQuickModeCheckbox?.checked)
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not create room');
        enterOnlineRoomSession(data);
      } else {
        const roomId = (onlineJoinCodeInput?.value || '').trim().toUpperCase();
        if (!roomId) throw new Error('Please enter a room code (e.g. LUDO-482).');
        onlineModalSubmit.textContent = 'Joining...';
        const res = await fetch('/api/ludo/online/join', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ roomId, playerName })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not join room');
        enterOnlineRoomSession(data);
      }
    } catch (err) {
      if (onlineModalError) {
        onlineModalError.textContent = err.message;
        onlineModalError.hidden = false;
      }
    } finally {
      onlineModalSubmit.disabled = false;
      setOnlineModalAction(onlineState.modalAction);
    }
  });
}

if (onlineStartNowBtn) {
  onlineStartNowBtn.addEventListener('click', async () => {
    if (!onlineState.active || !onlineState.roomId || onlineState.role !== 'host') return;
    try {
      const res = await fetch(`/api/ludo/online/room/${onlineState.roomId}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: onlineState.playerId, fillBots: true })
      });
      const data = await res.json();
      if (res.ok && data?.room) {
        applyRoomMetadata(data.room);
      }
    } catch (e) {
      console.error('Could not start online match:', e);
    }
  });
}

if (onlineCopyLinkBtn) {
  onlineCopyLinkBtn.addEventListener('click', async () => {
    const url = onlineShareUrl?.value || window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      onlineCopyLinkBtn.textContent = '✅ COPIED!';
      setTimeout(() => { onlineCopyLinkBtn.textContent = '📋 COPY INVITE'; }, 1600);
    } catch (e) {
      if (onlineShareUrl) onlineShareUrl.select();
    }
  });
}

if (onlineExitBtn) {
  onlineExitBtn.addEventListener('click', () => setGameMode('ai'));
}

// Rules Modal
rulesBtn.addEventListener('click', () => { rulesModal.hidden = false; });
rulesClose.addEventListener('click', () => { rulesModal.hidden = true; });
rulesOkBtn.addEventListener('click', () => { rulesModal.hidden = true; });
rulesModal.addEventListener('click', e => {
  if (e.target === rulesModal) rulesModal.hidden = true;
});

// Initialize Ludo King Board & Match
renderBoard();
resetGame();

// Auto-open Join modal if invited via ?room=LUDO-XXX
const initialRoomParam = new URLSearchParams(window.location.search).get('room');
if (initialRoomParam) {
  openOnlineTournamentModal('join', initialRoomParam);
}
