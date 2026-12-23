const express = require('express');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const initSqlJs = require('sql.js');

const app = express();
const port = Number(process.env.PORT) || 3000;
const databasePath = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(__dirname, 'morabaraba.sqlite');
const schemaPath = path.join(__dirname, 'schema.sql');

function getLanIp() {
  const ifaces = os.networkInterfaces();
  for (const name of Object.keys(ifaces)) {
    for (const net of ifaces[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return '127.0.0.1';
}

app.use(express.json({ limit: '32kb' }));

// Static Routes
app.get('/', (_request, response) => response.sendFile(path.join(__dirname, 'index.html')));
app.get('/ludo', (_request, response) => response.sendFile(path.join(__dirname, 'ludo.html')));
app.get('/ludo.html', (_request, response) => response.sendFile(path.join(__dirname, 'ludo.html')));
app.get('/styles.css', (_request, response) => response.sendFile(path.join(__dirname, 'styles.css')));
app.get('/game.js', (_request, response) => response.sendFile(path.join(__dirname, 'game.js')));
app.get('/qrcode.js', (_request, response) => response.sendFile(path.join(__dirname, 'qrcode.js')));
app.get('/ludo.css', (_request, response) => response.sendFile(path.join(__dirname, 'ludo.css')));
app.get('/ludo.js', (_request, response) => response.sendFile(path.join(__dirname, 'ludo.js')));

// ----------------------------------------------------
// Real-Time Online Multiplayer Rooms Engine
// ----------------------------------------------------
const onlineRooms = new Map();

function cleanOldRooms() {
  const now = Date.now();
  for (const [roomId, room] of onlineRooms.entries()) {
    if (now - room.createdAt > 24 * 60 * 60 * 1000) {
      onlineRooms.delete(roomId);
    }
  }
}
setInterval(cleanOldRooms, 60 * 60 * 1000);

function broadcastRoomEvent(roomId, eventType, data) {
  const room = onlineRooms.get(roomId);
  if (!room || !room.subscribers) return;
  const payload = `data: ${JSON.stringify({ type: eventType, data })}\n\n`;
  room.subscribers.forEach(res => {
    try {
      res.write(payload);
    } catch (e) {
      room.subscribers.delete(res);
    }
  });
}

function sanitizeRoom(room) {
  if (!room) return null;
  return {
    id: room.id,
    tier: room.tier,
    tierName: room.tierName,
    createdAt: room.createdAt,
    status: room.status,
    host: room.host,
    guest: room.guest,
    boardState: room.boardState,
    turns: room.boardState?.turns || 0
  };
}

// Network info
app.get('/api/network-info', (_req, res) => {
  const lanIp = getLanIp();
  const lanUrl = `http://${lanIp}:${port}`;
  res.json({
    lanIp,
    port,
    lanUrl,
    localUrl: `http://localhost:${port}`,
    publicUrl: lanUrl
  });
});

// Create Online Tournament Room
app.post('/api/online/create', (req, res) => {
  const { playerName, playerCountry, tier } = req.body || {};
  const randNum = Math.floor(100 + Math.random() * 900);
  const roomId = `MORA-${randNum}`;
  const playerId = `p1_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  const hostPlayer = {
    id: playerId,
    name: String(playerName || 'Host Player').trim().slice(0, 30),
    country: String(playerCountry || '🇿🇦 South Africa').slice(0, 30),
    flag: (playerCountry || '🇿🇦').split(' ')[0] || '🇿🇦',
    elo: 1550,
    color: 'red'
  };

  const room = {
    id: roomId,
    tier: tier || 'top64',
    tierName: (tier === 'top128' ? 'Top 128' : tier === 'top32' ? 'Top 32' : tier === 'top16' ? 'Top 16' : tier === 'top8' ? 'Top 8' : tier === 'top4' ? 'Top 4' : tier === 'head-to-head' ? 'Head to Head' : 'Top 64'),
    createdAt: Date.now(),
    status: 'waiting', // 'waiting', 'playing', 'finished'
    host: hostPlayer,
    guest: null,
    subscribers: new Set(),
    boardState: {
      board: Array(24).fill(null),
      placed: { red: 0, blue: 0 },
      current: 'red',
      selected: null,
      pendingCapture: false,
      winner: null,
      winReason: null,
      turns: 0,
      lastMove: null
    }
  };

  onlineRooms.set(roomId, room);

  res.status(201).json({
    roomId,
    playerId,
    role: 'host',
    color: 'red',
    room: sanitizeRoom(room)
  });
});

// Join Online Tournament Room
app.post('/api/online/join', (req, res) => {
  const { roomId, playerName, playerCountry } = req.body || {};
  const normalizedId = String(roomId || '').trim().toUpperCase();
  const room = onlineRooms.get(normalizedId);

  if (!room) {
    return res.status(404).json({ error: `Tournament room "${normalizedId}" not found. Please check code.` });
  }

  if (room.guest && room.status !== 'waiting') {
    return res.status(409).json({ error: `Tournament room "${normalizedId}" is already full.` });
  }

  const playerId = `p2_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const guestPlayer = {
    id: playerId,
    name: String(playerName || 'Online Competitor').trim().slice(0, 30),
    country: String(playerCountry || '🇧🇼 Botswana').slice(0, 30),
    flag: (playerCountry || '🇧🇼').split(' ')[0] || '🇧🇼',
    elo: 1550,
    color: 'blue'
  };

  room.guest = guestPlayer;
  room.status = 'playing';

  // Notify host and all subscribers
  broadcastRoomEvent(room.id, 'player_joined', {
    room: sanitizeRoom(room),
    guest: guestPlayer
  });

  res.json({
    roomId: room.id,
    playerId,
    role: 'guest',
    color: 'blue',
    room: sanitizeRoom(room)
  });
});

// Room Details
app.get('/api/online/room/:id', (req, res) => {
  const roomId = String(req.params.id).trim().toUpperCase();
  const room = onlineRooms.get(roomId);
  if (!room) return res.status(404).json({ error: 'Room not found' });
  res.json(sanitizeRoom(room));
});

// SSE Stream for Real-Time Sync
app.get('/api/online/stream/:id', (req, res) => {
  const roomId = String(req.params.id).trim().toUpperCase();
  const room = onlineRooms.get(roomId);
  if (!room) return res.status(404).send('Room not found');

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no',
    'Access-Control-Allow-Origin': '*'
  });

  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  // 2KB padding to immediately bypass Cloudflare & cellular reverse proxy buffering
  res.write(': ' + ' '.repeat(2048) + '\n\n');
  res.write(`data: ${JSON.stringify({ type: 'init', room: sanitizeRoom(room) })}\n\n`);
  room.subscribers.add(res);

  // Keep-alive heartbeat ping every 15s to keep phone connection alive
  const heartbeat = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch (e) {
      clearInterval(heartbeat);
    }
  }, 15000);

  req.on('close', () => {
    clearInterval(heartbeat);
    room.subscribers.delete(res);
  });
});

// Execute Online Move
app.post('/api/online/room/:id/move', (req, res) => {
  const roomId = String(req.params.id).trim().toUpperCase();
  const room = onlineRooms.get(roomId);
  if (!room) return res.status(404).json({ error: 'Room not found' });

  const { playerId, moveData } = req.body || {};
  if (!moveData) return res.status(400).json({ error: 'Missing move data' });

  // Update server room state accurately with next turn
  if (moveData.boardState) {
    const nextCurrent = moveData.completesMill ? moveData.color : (moveData.color === 'red' ? 'blue' : 'red');
    room.boardState = {
      ...moveData.boardState,
      current: nextCurrent,
      turns: (moveData.boardState.turns || 0) + (moveData.completesMill ? 0 : 1)
    };
    if (moveData.boardState.winner) {
      room.status = 'finished';
    }
  }

  // Push move to both players immediately
  broadcastRoomEvent(roomId, 'game_move', {
    playerId,
    moveData
  });

  res.json({ ok: true, room: sanitizeRoom(room) });
});

// Send Online Quick Chat
app.post('/api/online/room/:id/chat', (req, res) => {
  const roomId = String(req.params.id).trim().toUpperCase();
  const room = onlineRooms.get(roomId);
  if (!room) return res.status(404).json({ error: 'Room not found' });

  const { playerId, message, senderName, senderFlag } = req.body || {};
  broadcastRoomEvent(roomId, 'chat_message', {
    playerId,
    senderName,
    senderFlag,
    message
  });

  res.json({ ok: true });
});

// Reset / Rematch
app.post('/api/online/room/:id/rematch', (req, res) => {
  const roomId = String(req.params.id).trim().toUpperCase();
  const room = onlineRooms.get(roomId);
  if (!room) return res.status(404).json({ error: 'Room not found' });

  room.status = 'playing';
  room.boardState = {
    board: Array(24).fill(null),
    placed: { red: 0, blue: 0 },
    current: 'red',
    selected: null,
    pendingCapture: false,
    winner: null,
    winReason: null,
    turns: 0,
    lastMove: null
  };

  broadcastRoomEvent(roomId, 'rematch_started', {
    room: sanitizeRoom(room)
  });

  res.json({ ok: true, room: sanitizeRoom(room) });
});

// ----------------------------------------------------
// Ludo Real-Time Online Tournament Rooms Engine
// ----------------------------------------------------
const ludoOnlineRooms = new Map();
const LUDO_TIER_NAMES = {
  'head-to-head': 'Head to Head',
  top4: 'Top 4',
  top8: 'Top 8',
  top16: 'Top 16',
  top32: 'Top 32',
  top64: 'Top 64'
};

function cleanOldLudoRooms() {
  const now = Date.now();
  for (const [roomId, room] of ludoOnlineRooms.entries()) {
    if (now - room.createdAt > 24 * 60 * 60 * 1000) {
      ludoOnlineRooms.delete(roomId);
    }
  }
}
setInterval(cleanOldLudoRooms, 60 * 60 * 1000);

function broadcastLudoEvent(roomId, eventType, data) {
  const room = ludoOnlineRooms.get(roomId);
  if (!room || !room.subscribers) return;
  const payload = `data: ${JSON.stringify({ type: eventType, data })}\n\n`;
  room.subscribers.forEach(res => {
    try {
      res.write(payload);
    } catch (e) {
      room.subscribers.delete(res);
    }
  });
}

function sanitizeLudoRoom(room) {
  if (!room) return null;
  return {
    id: room.id,
    tier: room.tier,
    tierName: room.tierName,
    playerCount: room.playerCount,
    quickMode: room.quickMode,
    round: room.round,
    createdAt: room.createdAt,
    status: room.status,
    seatOrder: room.seatOrder,
    seats: room.seats,
    stateSnapshot: room.stateSnapshot,
    actionSeq: room.actionSeq
  };
}

app.post('/api/ludo/online/create', (req, res) => {
  const { playerName, tier, playerCount, quickMode } = req.body || {};
  let roomId = `LUDO-${Math.floor(100 + Math.random() * 900)}`;
  while (ludoOnlineRooms.has(roomId)) {
    roomId = `LUDO-${Math.floor(100 + Math.random() * 900)}`;
  }

  const maxPlayers = Number(playerCount) === 2 ? 2 : 4;
  const seatOrder = maxPlayers === 2 ? ['red', 'yellow'] : ['red', 'blue', 'yellow', 'green'];
  const tierKey = LUDO_TIER_NAMES[tier] ? tier : 'top16';
  const playerId = `lp1_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  const seats = {};
  for (const color of ['red', 'blue', 'yellow', 'green']) {
    seats[color] = {
      active: seatOrder.includes(color),
      type: 'open',
      playerId: null,
      name: seatOrder.includes(color) ? 'Waiting...' : 'OFF'
    };
  }

  seats.red = {
    active: true,
    type: 'human',
    playerId,
    name: String(playerName || 'Host Player').trim().slice(0, 24) || 'Host Player',
    isHost: true
  };

  const room = {
    id: roomId,
    tier: tierKey,
    tierName: LUDO_TIER_NAMES[tierKey],
    playerCount: maxPlayers,
    quickMode: Boolean(quickMode),
    round: 1,
    createdAt: Date.now(),
    status: 'waiting',
    seatOrder,
    seats,
    subscribers: new Set(),
    stateSnapshot: null,
    actionSeq: 0
  };

  ludoOnlineRooms.set(roomId, room);

  res.status(201).json({
    roomId,
    playerId,
    role: 'host',
    color: 'red',
    room: sanitizeLudoRoom(room)
  });
});

app.post('/api/ludo/online/join', (req, res) => {
  const { roomId, playerName } = req.body || {};
  const normalizedId = String(roomId || '').trim().toUpperCase();
  const room = ludoOnlineRooms.get(normalizedId);

  if (!room) {
    return res.status(404).json({ error: `Ludo tournament room "${normalizedId}" not found.` });
  }
  if (room.status === 'finished') {
    return res.status(409).json({ error: `Tournament room "${normalizedId}" has already finished.` });
  }

  const openColor = room.seatOrder.find(c => room.seats[c] && room.seats[c].type === 'open');
  if (!openColor) {
    return res.status(409).json({ error: `Tournament room "${normalizedId}" is already full.` });
  }

  const playerId = `lp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const cleanName = String(playerName || `Player ${room.seatOrder.indexOf(openColor) + 1}`).trim().slice(0, 24);
  room.seats[openColor] = {
    active: true,
    type: 'human',
    playerId,
    name: cleanName || `Player ${room.seatOrder.indexOf(openColor) + 1}`,
    isHost: false
  };

  const remainingOpen = room.seatOrder.some(c => room.seats[c].type === 'open');
  if (!remainingOpen) {
    room.status = 'playing';
  }

  broadcastLudoEvent(room.id, 'player_joined', {
    color: openColor,
    player: room.seats[openColor],
    room: sanitizeLudoRoom(room)
  });

  res.json({
    roomId: room.id,
    playerId,
    role: 'guest',
    color: openColor,
    room: sanitizeLudoRoom(room)
  });
});

app.post('/api/ludo/online/room/:id/start', (req, res) => {
  const roomId = String(req.params.id).trim().toUpperCase();
  const room = ludoOnlineRooms.get(roomId);
  if (!room) return res.status(404).json({ error: 'Room not found' });

  const { playerId, fillBots = true } = req.body || {};
  if (room.seats.red?.playerId !== playerId) {
    return res.status(403).json({ error: 'Only the tournament host can start early.' });
  }

  let botNum = 1;
  for (const color of room.seatOrder) {
    if (room.seats[color].type === 'open') {
      if (fillBots) {
        room.seats[color] = {
          active: true,
          type: 'ai',
          playerId: `bot_${color}`,
          name: `Bot ${botNum++}`,
          isHost: false
        };
      } else {
        room.seats[color] = {
          active: false,
          type: 'ai',
          playerId: null,
          name: 'OFF',
          isHost: false
        };
      }
    }
  }

  room.status = 'playing';
  broadcastLudoEvent(room.id, 'match_started', {
    room: sanitizeLudoRoom(room)
  });

  res.json({ ok: true, room: sanitizeLudoRoom(room) });
});

app.get('/api/ludo/online/room/:id', (req, res) => {
  const roomId = String(req.params.id).trim().toUpperCase();
  const room = ludoOnlineRooms.get(roomId);
  if (!room) return res.status(404).json({ error: 'Room not found' });
  res.json({ room: sanitizeLudoRoom(room) });
});

app.get('/api/ludo/online/stream/:id', (req, res) => {
  const roomId = String(req.params.id).trim().toUpperCase();
  const room = ludoOnlineRooms.get(roomId);
  if (!room) return res.status(404).send('Room not found');

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no',
    'Access-Control-Allow-Origin': '*'
  });

  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  res.write(': ' + ' '.repeat(2048) + '\n\n');
  res.write(`data: ${JSON.stringify({ type: 'init', room: sanitizeLudoRoom(room) })}\n\n`);
  room.subscribers.add(res);

  const heartbeat = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch (e) {
      clearInterval(heartbeat);
    }
  }, 15000);

  req.on('close', () => {
    clearInterval(heartbeat);
    room.subscribers.delete(res);
  });
});

app.post('/api/ludo/online/room/:id/action', (req, res) => {
  const roomId = String(req.params.id).trim().toUpperCase();
  const room = ludoOnlineRooms.get(roomId);
  if (!room) return res.status(404).json({ error: 'Room not found' });

  const { playerId, action } = req.body || {};
  if (!action || typeof action !== 'object') {
    return res.status(400).json({ error: 'Missing action payload' });
  }

  room.actionSeq++;
  if (action.stateSnapshot) {
    room.stateSnapshot = action.stateSnapshot;
    if (action.stateSnapshot.winner) {
      room.status = 'finished';
    }
  }

  broadcastLudoEvent(roomId, 'ludo_action', {
    seq: room.actionSeq,
    playerId,
    action,
    room: sanitizeLudoRoom(room)
  });

  res.json({ ok: true, seq: room.actionSeq });
});

app.post('/api/ludo/online/room/:id/rematch', (req, res) => {
  const roomId = String(req.params.id).trim().toUpperCase();
  const room = ludoOnlineRooms.get(roomId);
  if (!room) return res.status(404).json({ error: 'Room not found' });

  const { advanceRound } = req.body || {};
  if (advanceRound) {
    room.round = (room.round || 1) + 1;
  }
  room.status = 'playing';
  room.stateSnapshot = null;
  room.actionSeq++;

  broadcastLudoEvent(roomId, 'rematch_started', {
    room: sanitizeLudoRoom(room)
  });

  res.json({ ok: true, room: sanitizeLudoRoom(room) });
});

// ----------------------------------------------------
// Database & Standard Endpoints
// ----------------------------------------------------
async function start() {
  const SQL = await initSqlJs({
    locateFile: filename => path.join(path.dirname(require.resolve('sql.js')), filename)
  });
  const database = fs.existsSync(databasePath)
    ? new SQL.Database(fs.readFileSync(databasePath))
    : new SQL.Database();
  database.run(fs.readFileSync(schemaPath, 'utf8'));

  function ensureColumn(table, column, definition) {
    const info = database.exec(`PRAGMA table_info(${table})`)[0]?.values ?? [];
    if (!info.some(row => row[1] === column)) {
      database.run(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
    }
  }

  ensureColumn('games', 'variant', "TEXT NOT NULL DEFAULT '12-piece' CHECK (variant IN ('12-piece'))");
  ensureColumn('games', 'red_player', "TEXT NOT NULL DEFAULT 'Red'");
  ensureColumn('games', 'blue_player', "TEXT NOT NULL DEFAULT 'Blue'");

  function persist() {
    fs.writeFileSync(databasePath, Buffer.from(database.export()));
  }

  function queryAll(sql, parameters = []) {
    const statement = database.prepare(sql);
    statement.bind(parameters);
    const rows = [];
    while (statement.step()) rows.push(statement.getAsObject());
    statement.free();
    return rows;
  }

  function cleanPlayerName(value, fallback) {
    const name = String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, 40);
    return name || fallback;
  }

  const validResults = new Set(['win', 'loss', 'draw']);

  function validatePlayerEntries(players, fallbackOpponent) {
    if (!Array.isArray(players)) return [];
    const rows = [];
    for (const entry of players.slice(0, 8)) {
      if (!entry || typeof entry !== 'object') continue;
      const name = cleanPlayerName(entry.name, '');
      const result = String(entry.result || '').toLowerCase();
      if (!name || !validResults.has(result)) continue;
      rows.push({
        name,
        opponent: cleanPlayerName(entry.opponent_name, null) || fallbackOpponent || null,
        result
      });
    }
    return rows;
  }

  function insertPlayerMatches(game, mode, turns, players, fallbackOpponent) {
    const entries = validatePlayerEntries(players, fallbackOpponent);
    const safeTurns = Number.isInteger(turns) && turns > 0 ? turns : 0;
    for (const entry of entries) {
      database.run(
        'INSERT INTO player_matches (game, mode, player_name, opponent_name, result, turns) VALUES (?, ?, ?, ?, ?, ?)',
        [game, String(mode || 'local').slice(0, 20), entry.name, entry.opponent, entry.result, safeTurns]
      );
    }
    return entries.length;
  }

  app.get('/api/games', (_request, response) => {
    response.json(queryAll(
      `SELECT id, winner, variant, red_cows, blue_cows, turns, red_player, blue_player, finished_at FROM games WHERE variant = ? ORDER BY id DESC LIMIT 20`,
      ['12-piece']
    ));
  });

  app.post('/api/games', (request, response) => {
    const { winner, variant = '12-piece', red_cows: redCows, blue_cows: blueCows, turns, mode } = request.body || {};
    const maximumCows = 12;
    const valid = ['red', 'blue'].includes(winner)
      && variant === '12-piece'
      && Number.isInteger(redCows) && redCows >= 0 && redCows <= maximumCows
      && Number.isInteger(blueCows) && blueCows >= 0 && blueCows <= maximumCows
      && Number.isInteger(turns) && turns > 0;
    if (!valid) return response.status(400).json({ error: 'Invalid game result.' });

    const redPlayer = cleanPlayerName(request.body?.red_player, 'Red');
    const bluePlayer = cleanPlayerName(request.body?.blue_player, 'Blue');

    database.run(
      `INSERT INTO games (winner, variant, red_cows, blue_cows, turns, red_player, blue_player) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [winner, variant, redCows, blueCows, turns, redPlayer, bluePlayer]
    );
    insertPlayerMatches(variant, mode || 'local', turns, request.body?.players, bluePlayer);

    persist();
    response.status(201).json({ saved: true });
  });

  // Generic match recorder used by other board games (e.g. Ludo).
  app.post('/api/matches', (request, response) => {
    const { game, mode, turns, players } = request.body || {};
    const gameName = String(game || '').replace(/[^a-zA-Z0-9 -]/g, '').trim().slice(0, 30);
    if (!gameName) return response.status(400).json({ error: 'Missing game name.' });
    if (!Array.isArray(players) || !players.length) {
      return response.status(400).json({ error: 'Missing players.' });
    }

    const recorded = insertPlayerMatches(gameName, mode || 'local', turns, players, null);
    if (!recorded) return response.status(400).json({ error: 'Invalid player results.' });

    persist();
    response.status(201).json({ saved: true, players: recorded });
  });

  // Player leaderboard: total games, wins, losses, draws and win rate.
  app.get('/api/players', (_request, response) => {
    const players = queryAll(`
      SELECT player_name AS name,
             COUNT(*) AS games,
             SUM(CASE WHEN result = 'win' THEN 1 ELSE 0 END) AS wins,
             SUM(CASE WHEN result = 'loss' THEN 1 ELSE 0 END) AS losses,
             SUM(CASE WHEN result = 'draw' THEN 1 ELSE 0 END) AS draws,
             MAX(played_at) AS last_played
      FROM player_matches
      GROUP BY player_name
      ORDER BY wins DESC, games DESC, player_name ASC
      LIMIT 100
    `).map(row => ({
      ...row,
      win_rate: row.games ? Math.round((row.wins / row.games) * 1000) / 10 : 0
    }));
    response.json(players);
  });

  // A single player's personal match history.
  app.get('/api/players/:name', (request, response) => {
    const name = cleanPlayerName(request.params.name, '');
    if (!name) return response.status(400).json({ error: 'Missing player name.' });

    const summary = queryAll(`
      SELECT player_name AS name,
             COUNT(*) AS games,
             SUM(CASE WHEN result = 'win' THEN 1 ELSE 0 END) AS wins,
             SUM(CASE WHEN result = 'loss' THEN 1 ELSE 0 END) AS losses,
             SUM(CASE WHEN result = 'draw' THEN 1 ELSE 0 END) AS draws,
             MAX(played_at) AS last_played
      FROM player_matches
      WHERE player_name = ?
      GROUP BY player_name
    `, [name])[0];
    if (!summary) return response.status(404).json({ error: 'No history for that player.' });

    summary.win_rate = summary.games ? Math.round((summary.wins / summary.games) * 1000) / 10 : 0;
    const matches = queryAll(
      `SELECT game, mode, opponent_name, result, turns, played_at FROM player_matches WHERE player_name = ? ORDER BY id DESC LIMIT 25`,
      [name]
    );
    response.json({ player: summary, matches });
  });

  app.get('/api/tournaments', (_request, response) => {
    response.json(queryAll('SELECT id, player_name, player_country, tier, stage_reached, won_tournament, matches_won, created_at FROM tournament_records ORDER BY id DESC LIMIT 20'));
  });

  app.post('/api/tournaments', (request, response) => {
    const { player_name, player_country, tier, stage_reached, won_tournament, matches_won } = request.body || {};
    if (!player_name || !tier) return response.status(400).json({ error: 'Invalid tournament entry.' });
    database.run(
      'INSERT INTO tournament_records (player_name, player_country, tier, stage_reached, won_tournament, matches_won) VALUES (?, ?, ?, ?, ?, ?)',
      [String(player_name).slice(0, 50), String(player_country || '🌍').slice(0, 10), String(tier), String(stage_reached || 'Top 128'), won_tournament ? 1 : 0, Number(matches_won) || 0]
    );
    persist();
    response.status(201).json({ saved: true });
  });

  // Listen on 0.0.0.0 so computers, phones, and tablets everywhere on the network can connect!
  app.listen(port, '0.0.0.0', () => {
    const lanIp = getLanIp();
    console.log(`=======================================================`);
    console.log(`Morabaraba International Tournament Server is LIVE!`);
    console.log(`- Computer: http://localhost:${port}`);
    console.log(`- Phones & Network Devices: http://${lanIp}:${port}`);
    console.log(`=======================================================`);
  });
}

start().catch(error => {
  console.error('Could not start Morabaraba:', error);
  process.exitCode = 1;
});
