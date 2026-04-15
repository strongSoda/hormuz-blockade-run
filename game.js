const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayBody = document.getElementById("overlayBody");
const overlayButton = document.getElementById("overlayButton");

const objectiveText = document.getElementById("objectiveText");
const hullText = document.getElementById("hullText");
const cargoText = document.getElementById("cargoText");
const creditsText = document.getElementById("creditsText");
const threatText = document.getElementById("threatText");
const gpsText = document.getElementById("gpsText");
const musicText = document.getElementById("musicText");
const eventFeed = document.getElementById("eventFeed");
const phaseBadge = document.getElementById("phaseBadge");
const passageBadge = document.getElementById("passageBadge");
const hintBadge = document.getElementById("hintBadge");

const holdButtons = Array.from(document.querySelectorAll("[data-hold]"));
const actionButtons = Array.from(document.querySelectorAll("[data-action]"));

// ── Expanded world for longer gameplay ──
const WORLD = {
  width: 5400,
  height: 3200,
};

// ── Much longer route with more nodes ──
const ROUTE_NODES = [
  { x: 220, y: 2780, width: 680 },
  { x: 480, y: 2720, width: 640 },
  { x: 760, y: 2600, width: 580 },
  { x: 1020, y: 2440, width: 520 },
  { x: 1240, y: 2280, width: 460 },
  { x: 1420, y: 2100, width: 420 },
  { x: 1580, y: 1920, width: 400 },
  { x: 1780, y: 1760, width: 380 },
  { x: 2020, y: 1640, width: 360 },
  { x: 2280, y: 1540, width: 340 },
  { x: 2540, y: 1420, width: 320 },
  { x: 2780, y: 1280, width: 310 },
  { x: 3020, y: 1140, width: 300 },
  { x: 3280, y: 1020, width: 295 },
  { x: 3540, y: 920, width: 290 },
  { x: 3800, y: 840, width: 295 },
  { x: 4060, y: 740, width: 310 },
  { x: 4320, y: 620, width: 340 },
  { x: 4580, y: 480, width: 390 },
  { x: 4860, y: 360, width: 460 },
  { x: 5160, y: 280, width: 540 },
];

const PORTS = {
  source: { x: 280, y: 2780, radius: 125, name: "Kharg Island" },
  entry: { x: 1320, y: 2200, radius: 104, name: "Strait of Hormuz" },
  destination: { x: 5120, y: 300, radius: 135, name: "Ningbo Port, China" },
};

const FACTION_TEMPLATES = [
  {
    id: "aster",
    name: "Aster Union Maritime Guard",
    color: "#79d8ff",
    tollCost: 120,
    ceasefireDuration: 24,
    boothProgress: 0.30,
    boothLateral: -78,
  },
  {
    id: "crimson",
    name: "Crimson Sultanate Coastal Army",
    color: "#ff7f73",
    tollCost: 150,
    ceasefireDuration: 22,
    boothProgress: 0.52,
    boothLateral: 84,
  },
  {
    id: "saffron",
    name: "Saffron League Privateers",
    color: "#ffd36e",
    tollCost: 180,
    ceasefireDuration: 20,
    boothProgress: 0.74,
    boothLateral: -88,
  },
];

const CACHE_TEMPLATES = [
  { progress: 0.18, lateral: 74, reward: 35 },
  { progress: 0.34, lateral: -72, reward: 40 },
  { progress: 0.46, lateral: 68, reward: 45 },
  { progress: 0.58, lateral: -66, reward: 50 },
  { progress: 0.70, lateral: 78, reward: 55 },
  { progress: 0.82, lateral: -70, reward: 60 },
];

const MUSIC_TRACKS = {
  title: {
    tempo: 100,
    lead: [69, null, 72, 76, 74, null, 72, null, 67, null, 71, 74, 72, null, 71, null],
    bass: [45, null, 45, null, 48, null, 48, null, 43, null, 43, null, 47, null, 47, null],
    harmony: [81, null, null, 79, null, null, 77, null, 79, null, null, 77, null, null, 76, null],
  },
  loading: {
    tempo: 108,
    lead: [72, null, 74, 76, 77, 76, 74, null, 72, null, 74, 76, 79, 76, 74, null],
    bass: [48, null, 48, null, 55, null, 55, null, 50, null, 50, null, 55, null, 43, null],
    harmony: [79, null, 81, null, 83, null, 81, null, 79, null, 81, null, 84, null, 81, null],
  },
  entry: {
    tempo: 118,
    lead: [74, null, 76, 77, 79, 77, 76, null, 74, null, 77, 81, 79, 77, 76, null],
    bass: [50, null, 50, null, 45, null, 45, null, 52, null, 52, null, 47, null, 47, null],
    harmony: [81, null, null, 83, null, null, 84, null, 83, null, null, 86, null, null, 84, null],
  },
  blockade: {
    tempo: 142,
    lead: [69, 72, null, 74, 72, 69, null, 67, 69, 72, null, 76, 74, 72, null, 69],
    bass: [45, null, 45, null, 40, null, 40, null, 43, null, 43, null, 38, null, 38, null],
    harmony: [81, null, 79, null, 77, null, 79, null, 81, null, 84, null, 79, null, 77, null],
  },
  stealth: {
    tempo: 126,
    lead: [64, null, 67, null, 69, null, 67, null, 64, null, 67, null, 71, null, 67, null],
    bass: [40, null, null, 40, null, null, 43, null, null, 43, null, null, 38, null, null, 38],
    harmony: [76, null, null, 74, null, null, 72, null, 74, null, null, 72, null, null, 71, null],
  },
  delivery: {
    tempo: 124,
    lead: [76, null, 79, 81, 83, 81, 79, 76, 79, null, 81, 83, 86, 83, 81, null],
    bass: [52, null, 52, null, 57, null, 57, null, 48, null, 48, null, 55, null, 55, null],
    harmony: [84, null, 86, null, 88, null, 86, null, 84, null, 86, null, 89, null, 88, null],
  },
  victory: {
    tempo: 132,
    lead: [79, 83, 86, 91, 88, 86, 83, 79, 81, 84, 88, 93, 91, 88, 84, 81],
    bass: [55, null, 55, null, 60, null, 60, null, 57, null, 57, null, 62, null, 62, null],
    harmony: [91, null, 88, null, 93, null, 91, null, 89, null, 86, null, 91, null, 89, null],
  },
  defeat: {
    tempo: 88,
    lead: [67, null, 66, null, 64, null, 62, null, 60, null, 59, null, 57, null, 55, null],
    bass: [43, null, 43, null, 41, null, 41, null, 38, null, 38, null, 36, null, 36, null],
    harmony: [74, null, null, 72, null, null, 71, null, 69, null, null, 67, null, null, 66, null],
  },
};

const audioState = {
  context: null,
  masterGain: null,
  sfxGain: null,
  enabled: true,
  currentTrack: "",
  nextStepTime: 0,
  stepIndex: 0,
};

const routeMeta = buildRouteMeta();

let state = buildState();
let lastFrameTime = 0;

const keys = {
  left: false,
  right: false,
  forward: false,
  reverse: false,
  brake: false,
};

const virtualInput = {
  left: false,
  right: false,
  forward: false,
  reverse: false,
};

// ═══════════════════════════════════════════
//  8-BIT SOUND EFFECTS ENGINE
// ═══════════════════════════════════════════

function ensureSfxGain() {
  if (!audioState.context || !audioState.masterGain) return null;
  if (!audioState.sfxGain) {
    audioState.sfxGain = audioState.context.createGain();
    audioState.sfxGain.gain.value = 0.18;
    audioState.sfxGain.connect(audioState.masterGain);
  }
  return audioState.sfxGain;
}

function playSfx(type) {
  const sfxGain = ensureSfxGain();
  if (!sfxGain || !audioState.enabled) return;
  const ac = audioState.context;
  const now = ac.currentTime;

  switch (type) {
    case "hit": {
      // Crunchy noise burst + descending tone
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.15);
      g.gain.setValueAtTime(0.35, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(g);
      g.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.2);
      // Noise layer
      const noiseDur = 0.12;
      const bufSize = ac.sampleRate * noiseDur;
      const buf = ac.createBuffer(1, bufSize, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = ac.createBufferSource();
      noise.buffer = buf;
      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.25, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + noiseDur);
      noise.connect(ng);
      ng.connect(sfxGain);
      noise.start(now);
      noise.stop(now + noiseDur + 0.01);
      break;
    }
    case "missile": {
      // Rising sweep + rapid pulse
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(900, now + 0.25);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.4);
      g.gain.setValueAtTime(0.2, now);
      g.gain.linearRampToValueAtTime(0.28, now + 0.1);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(g);
      g.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.44);
      break;
    }
    case "shell": {
      // Short punchy pop
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.08);
      g.gain.setValueAtTime(0.3, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(g);
      g.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.12);
      break;
    }
    case "pickup": {
      // Cheerful ascending arpeggio
      [0, 0.06, 0.12, 0.18].forEach((t, i) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = "square";
        const freqs = [523, 659, 784, 1047];
        osc.frequency.setValueAtTime(freqs[i], now + t);
        g.gain.setValueAtTime(0.18, now + t);
        g.gain.exponentialRampToValueAtTime(0.001, now + t + 0.12);
        osc.connect(g);
        g.connect(sfxGain);
        osc.start(now + t);
        osc.stop(now + t + 0.14);
      });
      break;
    }
    case "toll": {
      // Cash register: two bright tones
      [0, 0.08].forEach((t, i) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(i === 0 ? 880 : 1320, now + t);
        g.gain.setValueAtTime(0.22, now + t);
        g.gain.exponentialRampToValueAtTime(0.001, now + t + 0.18);
        osc.connect(g);
        g.connect(sfxGain);
        osc.start(now + t);
        osc.stop(now + t + 0.2);
      });
      break;
    }
    case "scrape": {
      // Gritty low crunch
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(80, now);
      osc.frequency.linearRampToValueAtTime(60, now + 0.2);
      g.gain.setValueAtTime(0.15, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(g);
      g.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.24);
      break;
    }
    case "nearmiss": {
      // Quick whoosh: filtered noise sweep
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(200, now + 0.15);
      g.gain.setValueAtTime(0.12, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g);
      g.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.18);
      break;
    }
    case "cargo": {
      // Triumphant fanfare
      [0, 0.1, 0.2, 0.35].forEach((t, i) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = "square";
        const freqs = [392, 494, 588, 784];
        osc.frequency.setValueAtTime(freqs[i], now + t);
        g.gain.setValueAtTime(0.2, now + t);
        g.gain.exponentialRampToValueAtTime(0.001, now + t + 0.22);
        osc.connect(g);
        g.connect(sfxGain);
        osc.start(now + t);
        osc.stop(now + t + 0.24);
      });
      break;
    }
    case "phase": {
      // Phase transition swoosh
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(330, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.2);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.35);
      g.gain.setValueAtTime(0.2, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.connect(g);
      g.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.4);
      break;
    }
    case "gps": {
      // Electronic toggle blip
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(1046, now);
      osc.frequency.setValueAtTime(784, now + 0.05);
      g.gain.setValueAtTime(0.15, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(g);
      g.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.12);
      break;
    }
    case "explosion": {
      // Big boom for missile impacts
      const noiseDur = 0.35;
      const bufSize = ac.sampleRate * noiseDur;
      const buf = ac.createBuffer(1, bufSize, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = ac.createBufferSource();
      noise.buffer = buf;
      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.35, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + noiseDur);
      const filter = ac.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(800, now);
      filter.frequency.exponentialRampToValueAtTime(80, now + noiseDur);
      noise.connect(filter);
      filter.connect(ng);
      ng.connect(sfxGain);
      noise.start(now);
      noise.stop(now + noiseDur + 0.01);
      // Sub thump
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(80, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.25);
      g.gain.setValueAtTime(0.4, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(g);
      g.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.3);
      break;
    }
  }
}

// ═══════════════════════════════════════════

function buildState() {
  const factions = FACTION_TEMPLATES.map((template) => {
    const booth = routeOffset(template.boothProgress, template.boothLateral);
    return {
      ...template,
      booth,
      ceasefireUntil: 0,
    };
  });

  const factionById = Object.fromEntries(factions.map((faction) => [faction.id, faction]));

  const playerSpawn = routeOffset(0.01, 0);
  const phase = "loading";
  const newState = {
    active: false,
    overlayVisible: true,
    gameOver: false,
    victory: false,
    time: 0,
    score: 0,
    credits: 80,
    threatLevel: "Low",
    phase,
    loadProgress: 0,
    passageProgress: 0,
    camera: {
      x: playerSpawn.x,
      y: playerSpawn.y,
      shake: 0,
    },
    damageFlash: 0,
    gpsOn: true,
    gpsCooldown: 0,
    tollCooldown: 0,
    blockadeGraceUntil: 0,
    lastBankHitAt: -99,
    lastNearMissAt: -99,
    log: [],
    particles: [],
    projectiles: [],
    tutorial: {
      gpsPrompted: false,
      tollPrompted: false,
    },
    caches: CACHE_TEMPLATES.map((template, index) => {
      const point = routeOffset(template.progress, template.lateral);
      return {
        id: `cache-${index}`,
        x: point.x,
        y: point.y,
        radius: 18,
        reward: template.reward,
        collected: false,
      };
    }),
    factions,
    factionById,
    enemies: buildEnemies(),
    player: {
      x: playerSpawn.x,
      y: playerSpawn.y,
      angle: routeFrameAt(0.01).angle,
      speed: 0,
      throttle: 0,
      vx: 0,
      vy: 0,
      hull: 100,
      cargo: 0,
      routeProgress: 0.01,
      wakeTimer: 0,
    },
  };

  registerMessage(
    newState,
    "Briefing",
    "Ease into Kharg Island and hold position inside the blue ring to load crude."
  );
  registerMessage(
    newState,
    "Intel",
    "The gold arrow at the top of the screen points to your next checkpoint."
  );
  registerMessage(
    newState,
    "Navigation",
    "Checkpoint rings and toll circles are labeled on the water. Follow the callouts."
  );
  syncHud(newState);
  return newState;
}

function buildEnemies() {
  return [
    // Aster faction enemies (early-mid blockade)
    createEnemy({
      id: "aster-patrol-1",
      faction: "aster",
      label: "Aster Patrol Boat",
      drawType: "patrol",
      progress: 0.28,
      lateral: -35,
      detectRange: 275,
      fireRange: 300,
      weapon: "shell",
      fireRate: 2.2,
      damage: 8,
      mobile: true,
      patrol: [
        [0.24, -40],
        [0.34, 48],
      ],
      maxSpeed: 96,
      radius: 16,
    }),
    createEnemy({
      id: "aster-gun-1",
      faction: "aster",
      label: "Aster Coastal Gun",
      drawType: "gun",
      progress: 0.31,
      lateral: -195,
      detectRange: 310,
      fireRange: 340,
      weapon: "shell",
      fireRate: 2.9,
      damage: 10,
      mobile: false,
      radius: 18,
    }),
    createEnemy({
      id: "aster-patrol-2",
      faction: "aster",
      label: "Aster Scout Boat",
      drawType: "patrol",
      progress: 0.35,
      lateral: 50,
      detectRange: 260,
      fireRange: 280,
      weapon: "shell",
      fireRate: 2.0,
      damage: 7,
      mobile: true,
      patrol: [
        [0.32, 55],
        [0.38, -30],
      ],
      maxSpeed: 100,
      radius: 14,
    }),
    createEnemy({
      id: "aster-missile-1",
      faction: "aster",
      label: "Aster Missile Frigate",
      drawType: "frigate",
      progress: 0.38,
      lateral: 74,
      detectRange: 320,
      fireRange: 480,
      weapon: "missile",
      fireRate: 4.8,
      damage: 18,
      mobile: true,
      patrol: [
        [0.36, 80],
        [0.42, 32],
      ],
      maxSpeed: 70,
      radius: 18,
    }),
    // Crimson faction enemies (mid blockade)
    createEnemy({
      id: "crimson-patrol-1",
      faction: "crimson",
      label: "Crimson Interceptor",
      drawType: "patrol",
      progress: 0.48,
      lateral: 36,
      detectRange: 290,
      fireRange: 300,
      weapon: "shell",
      fireRate: 2.0,
      damage: 8,
      mobile: true,
      patrol: [
        [0.45, 52],
        [0.55, -40],
      ],
      maxSpeed: 102,
      radius: 15,
    }),
    createEnemy({
      id: "crimson-gun-1",
      faction: "crimson",
      label: "Crimson Artillery Nest",
      drawType: "battery",
      progress: 0.52,
      lateral: 202,
      detectRange: 330,
      fireRange: 360,
      weapon: "shell",
      fireRate: 2.5,
      damage: 11,
      mobile: false,
      radius: 19,
    }),
    createEnemy({
      id: "crimson-patrol-2",
      faction: "crimson",
      label: "Crimson Raider",
      drawType: "patrol",
      progress: 0.56,
      lateral: -42,
      detectRange: 280,
      fireRange: 290,
      weapon: "shell",
      fireRate: 1.9,
      damage: 9,
      mobile: true,
      patrol: [
        [0.53, -50],
        [0.60, 44],
      ],
      maxSpeed: 105,
      radius: 15,
    }),
    createEnemy({
      id: "crimson-missile-1",
      faction: "crimson",
      label: "Crimson Missile Truck",
      drawType: "battery",
      progress: 0.60,
      lateral: -214,
      detectRange: 340,
      fireRange: 520,
      weapon: "missile",
      fireRate: 5.0,
      damage: 20,
      mobile: false,
      radius: 17,
    }),
    // Saffron faction enemies (late blockade)
    createEnemy({
      id: "saffron-patrol-1",
      faction: "saffron",
      label: "Saffron Raider",
      drawType: "patrol",
      progress: 0.68,
      lateral: -32,
      detectRange: 300,
      fireRange: 300,
      weapon: "shell",
      fireRate: 1.8,
      damage: 9,
      mobile: true,
      patrol: [
        [0.65, -38],
        [0.74, 46],
      ],
      maxSpeed: 108,
      radius: 15,
    }),
    createEnemy({
      id: "saffron-gun-1",
      faction: "saffron",
      label: "Saffron Shore Battery",
      drawType: "gun",
      progress: 0.73,
      lateral: -208,
      detectRange: 320,
      fireRange: 348,
      weapon: "shell",
      fireRate: 2.2,
      damage: 10,
      mobile: false,
      radius: 18,
    }),
    createEnemy({
      id: "saffron-patrol-2",
      faction: "saffron",
      label: "Saffron Stalker",
      drawType: "patrol",
      progress: 0.78,
      lateral: 48,
      detectRange: 290,
      fireRange: 300,
      weapon: "shell",
      fireRate: 2.0,
      damage: 9,
      mobile: true,
      patrol: [
        [0.75, 52],
        [0.82, -36],
      ],
      maxSpeed: 104,
      radius: 15,
    }),
    createEnemy({
      id: "saffron-frigate-1",
      faction: "saffron",
      label: "Saffron Blockade Frigate",
      drawType: "frigate",
      progress: 0.83,
      lateral: 82,
      detectRange: 350,
      fireRange: 520,
      weapon: "missile",
      fireRate: 4.6,
      damage: 19,
      mobile: true,
      patrol: [
        [0.80, 76],
        [0.88, -18],
      ],
      maxSpeed: 72,
      radius: 19,
    }),
  ];
}

function createEnemy(config) {
  const origin = routeOffset(config.progress, config.lateral);
  return {
    ...config,
    x: origin.x,
    y: origin.y,
    homeX: origin.x,
    homeY: origin.y,
    angle: origin.angle,
    speed: 0,
    alert: 0,
    nextFireAt: 0,
    waypointIndex: 0,
    wakeTimer: 0,
    lastAlertMessageAt: -99,
  };
}

function buildRouteMeta() {
  let totalLength = 0;
  const segments = [];

  for (let index = 0; index < ROUTE_NODES.length - 1; index += 1) {
    const start = ROUTE_NODES[index];
    const end = ROUTE_NODES[index + 1];
    const length = Math.hypot(end.x - start.x, end.y - start.y);
    segments.push({
      start,
      end,
      length,
      accumulated: totalLength,
    });
    totalLength += length;
  }

  return {
    totalLength,
    segments,
  };
}

function routeFrameAt(progress) {
  const targetLength = clamp(progress, 0, 1) * routeMeta.totalLength;
  const segment =
    routeMeta.segments.find(
      (candidate) => targetLength <= candidate.accumulated + candidate.length
    ) ?? routeMeta.segments.at(-1);
  const local = clamp((targetLength - segment.accumulated) / segment.length, 0, 1);
  const x = lerp(segment.start.x, segment.end.x, local);
  const y = lerp(segment.start.y, segment.end.y, local);
  const width = lerp(segment.start.width, segment.end.width, local);
  const angle = Math.atan2(segment.end.y - segment.start.y, segment.end.x - segment.start.x);
  const nx = -Math.sin(angle);
  const ny = Math.cos(angle);
  return { x, y, width, angle, nx, ny };
}

function routeOffset(progress, lateral) {
  const frame = routeFrameAt(progress);
  return {
    x: frame.x + frame.nx * lateral,
    y: frame.y + frame.ny * lateral,
    angle: frame.angle,
  };
}

function closestPointOnRoute(x, y) {
  let best = null;

  for (const segment of routeMeta.segments) {
    const dx = segment.end.x - segment.start.x;
    const dy = segment.end.y - segment.start.y;
    const denom = dx * dx + dy * dy;
    const t = clamp(
      ((x - segment.start.x) * dx + (y - segment.start.y) * dy) / denom,
      0,
      1
    );
    const px = segment.start.x + dx * t;
    const py = segment.start.y + dy * t;
    const distance = Math.hypot(x - px, y - py);

    if (!best || distance < best.distance) {
      const width = lerp(segment.start.width, segment.end.width, t);
      const progress =
        (segment.accumulated + segment.length * t) / routeMeta.totalLength;
      const angle = Math.atan2(dy, dx);
      best = {
        x: px,
        y: py,
        distance,
        width,
        progress,
        angle,
      };
    }
  }

  return best;
}

function registerMessage(currentState, title, text) {
  currentState.log.unshift({
    id: `${currentState.time.toFixed(2)}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    text,
  });
  currentState.log = currentState.log.slice(0, 6);
  syncEventFeed(currentState);
}

function syncEventFeed(currentState) {
  eventFeed.innerHTML = currentState.log
    .map(
      (entry) =>
        `<div class="event-row"><strong>${entry.title}</strong><span>${entry.text}</span></div>`
    )
    .join("");
}

function startMission() {
  initAudioFromGesture();
  state = buildState();
  state.active = true;
  state.overlayVisible = false;
  hideOverlay();
}

function hideOverlay() {
  overlay.classList.remove("visible");
}

function showOverlay(title, body, buttonLabel) {
  overlayTitle.textContent = title;
  overlayBody.textContent = body;
  overlayButton.textContent = buttonLabel;
  overlay.classList.add("visible");
  state.overlayVisible = true;
}

function endMission(victory) {
  state.active = false;
  state.gameOver = true;
  state.victory = victory;

  if (victory) {
    showOverlay(
      "Cargo Delivered",
      "You slipped through the Strait of Hormuz, kept the tanker afloat, and delivered the crude to Ningbo Port, China.",
      "Run It Again"
    );
  } else {
    showOverlay(
      "Tanker Lost",
      "The blockade in the Strait of Hormuz closed around you before the cargo could clear. Restart and try a different blend of stealth, tolls, and timing.",
      "Retry Mission"
    );
  }
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
}

function getInput() {
  return {
    left: keys.left || virtualInput.left,
    right: keys.right || virtualInput.right,
    forward: keys.forward || virtualInput.forward,
    reverse: keys.reverse || virtualInput.reverse,
    brake: keys.brake,
  };
}

function toggleGps() {
  if (state.gpsCooldown > 0 || !state.active) {
    return;
  }

  state.gpsOn = !state.gpsOn;
  state.gpsCooldown = 0.45;
  playSfx("gps");
  if (!state.gpsOn) {
    for (const enemy of state.enemies) {
      enemy.alert *= 0.42;
    }
  }
  registerMessage(
    state,
    state.gpsOn ? "GPS Online" : "GPS Silent",
    state.gpsOn
      ? "Long-range navigation is back, but your signature is easier to detect."
      : "You are harder to spot, but visibility and tactical awareness just narrowed."
  );
}

function toggleMusic() {
  audioState.enabled = !audioState.enabled;
  updateMusicGain();
  syncHud(state);
  registerMessage(
    state,
    "Music",
    audioState.enabled
      ? "Chiptune convoy radio is back online."
      : "Music muted."
  );
}

function tryPayToll() {
  if (!state.active || state.tollCooldown > 0) {
    return;
  }

  const faction = getNearbyTollFaction();
  state.tollCooldown = 0.35;

  if (!faction) {
    registerMessage(state, "Toll", "No toll broker is close enough to negotiate.");
    return;
  }

  if (state.time < faction.ceasefireUntil - 1) {
    registerMessage(state, "Toll", `${faction.name} already granted a temporary safe lane.`);
    return;
  }

  if (state.credits < faction.tollCost) {
    registerMessage(
      state,
      "Toll",
      `${faction.name} demands ${faction.tollCost} credits. You only have ${state.credits}.`
    );
    return;
  }

  state.credits -= faction.tollCost;
  faction.ceasefireUntil = state.time + faction.ceasefireDuration;
  state.score += 40;
  playSfx("toll");
  registerMessage(
    state,
    "Safe Passage",
    `${faction.name} stands down for ${Math.round(faction.ceasefireDuration)} seconds.`
  );
}

function getNearbyTollFaction(currentState = state) {
  const { x, y } = currentState.player;
  return (
    currentState.factions.find(
      (faction) => Math.hypot(faction.booth.x - x, faction.booth.y - y) < 110
    ) ?? null
  );
}

// ═══════════════════════════════════════════
//  ENEMY SAFETY STATUS HELPERS
// ═══════════════════════════════════════════

function getEnemySafetyStatus(enemy, currentState) {
  const faction = currentState.factionById[enemy.faction];
  // Active ceasefire = safe
  if (currentState.time < faction.ceasefireUntil) {
    return "ceasefire"; // green - actively safe
  }
  // Can afford toll = potentially safe
  if (currentState.credits >= faction.tollCost) {
    return "affordable"; // yellow - can buy safety
  }
  // Can't afford = hostile
  return "hostile"; // red - danger
}

// ═══════════════════════════════════════════

function frame(timestamp) {
  if (!lastFrameTime) {
    lastFrameTime = timestamp;
  }

  const dt = Math.min(0.033, (timestamp - lastFrameTime) / 1000);
  lastFrameTime = timestamp;

  if (state.active) {
    update(dt);
  }

  updateMusic();
  render();
  requestAnimationFrame(frame);
}

function update(dt) {
  state.time += dt;
  state.gpsCooldown = Math.max(0, state.gpsCooldown - dt);
  state.tollCooldown = Math.max(0, state.tollCooldown - dt);
  state.damageFlash = Math.max(0, state.damageFlash - dt * 1.7);

  updatePlayer(dt);
  updateMission(dt);
  updateTutorials();
  updateCaches();
  updateEnemies(dt);
  updateProjectiles(dt);
  updateParticles(dt);
  updateCamera(dt);
  syncHud(state);

  if (state.player.hull <= 0 && !state.gameOver) {
    endMission(false);
  }
}

function updatePlayer(dt) {
  const input = getInput();
  const player = state.player;

  const throttleTarget = input.forward ? 1 : input.reverse ? -0.72 : 0;
  player.throttle += (throttleTarget - player.throttle) * Math.min(1, dt * 3.4);
  player.speed += player.throttle * 58 * dt;

  const drag = input.brake ? 3.5 : 0.8;
  player.speed *= Math.max(0, 1 - drag * dt);
  player.speed = clamp(player.speed, -36, 128);

  const steer =
    (input.right ? 1 : 0) -
    (input.left ? 1 : 0);
  const steerForce = (0.5 + Math.min(1, Math.abs(player.speed) / 90)) * 1.4;
  player.angle += steer * dt * steerForce * (player.speed >= 0 ? 1 : -0.55);

  const current = sampleCurrent(player.routeProgress);
  player.vx = Math.cos(player.angle) * player.speed + current.x;
  player.vy = Math.sin(player.angle) * player.speed + current.y;
  player.x = clamp(player.x + player.vx * dt, 0, WORLD.width);
  player.y = clamp(player.y + player.vy * dt, 0, WORLD.height);

  const routeInfo = closestPointOnRoute(player.x, player.y);
  player.routeProgress = routeInfo.progress;
  state.passageProgress = player.routeProgress;

  const safeDistance = routeInfo.width * 0.5 - 22;
  if (routeInfo.distance > safeDistance) {
    const nx = routeInfo.distance
      ? (player.x - routeInfo.x) / routeInfo.distance
      : 0;
    const ny = routeInfo.distance
      ? (player.y - routeInfo.y) / routeInfo.distance
      : 0;
    const overflow = routeInfo.distance - safeDistance;

    player.x -= nx * overflow * 0.18;
    player.y -= ny * overflow * 0.18;
    player.speed *= Math.max(0.44, 1 - dt * 2.8);
    player.hull = clamp(player.hull - overflow * dt * 1.6, 0, 100);
    state.camera.shake = Math.min(18, state.camera.shake + overflow * 0.07);
    state.damageFlash = Math.min(0.6, state.damageFlash + overflow * 0.005);

    if (state.time > state.lastBankHitAt + 1.8) {
      state.lastBankHitAt = state.time;
      playSfx("scrape");
      registerMessage(
        state,
        "Hull Scrape",
        "The tanker kissed the shoreline. Keep to the deepest part of the lane."
      );
    }
  }

  player.wakeTimer += dt * Math.max(0.4, Math.abs(player.speed) / 36);
  if (player.wakeTimer > 0.08) {
    player.wakeTimer = 0;
    spawnWake(player);
  }
}

function sampleCurrent(progress) {
  const phase = progress * Math.PI * 5;
  return {
    x: Math.cos(phase) * 2,
    y: Math.sin(phase * 0.7) * 1.8,
  };
}

function updateMission(dt) {
  const player = state.player;
  const sourceDistance = Math.hypot(player.x - PORTS.source.x, player.y - PORTS.source.y);
  const entryDistance = Math.hypot(player.x - PORTS.entry.x, player.y - PORTS.entry.y);
  const destinationDistance = Math.hypot(
    player.x - PORTS.destination.x,
    player.y - PORTS.destination.y
  );

  if (state.phase === "loading") {
    if (sourceDistance < PORTS.source.radius && Math.abs(player.speed) < 16) {
      state.loadProgress = clamp(state.loadProgress + dt / 2.7, 0, 1);
      if (state.loadProgress >= 1) {
        player.cargo = 100;
        state.credits += 70;
        state.score += 120;
        state.phase = "entry";
        playSfx("cargo");
        registerMessage(
          state,
          "Cargo Secure",
          "Crude loaded. Follow the amber Strait of Hormuz ring and sail through it to begin the blockade run."
        );
      }
    } else {
      state.loadProgress = Math.max(0, state.loadProgress - dt * 0.35);
    }
  } else if (state.phase === "entry" && entryDistance < PORTS.entry.radius) {
    state.phase = "blockade";
    state.blockadeGraceUntil = state.time + 6;
    state.credits += 40;
    state.score += 90;
    playSfx("phase");
    registerMessage(
      state,
      "Strait Entered",
      "The tanker is inside the Strait of Hormuz. You have a short grace window before the blockade fully locks on."
    );
    registerMessage(
      state,
      "First Contact",
      "Use G to dim your signature, and watch for toll circles labeled on the route."
    );
  } else if (state.phase === "blockade" && player.routeProgress > 0.92) {
    state.phase = "delivery";
    playSfx("phase");
    registerMessage(
      state,
      "Clear Water Ahead",
      "You slipped past the last blockade line. Follow the green Ningbo Port ring and stop inside it to finish the run."
    );
  } else if (
    state.phase === "delivery" &&
    destinationDistance < PORTS.destination.radius &&
    Math.abs(player.speed) < 20
  ) {
    state.score += Math.round(player.hull * 2.4) + state.credits;
    endMission(true);
  }

  if (state.phase === "blockade") {
    const activeFires = state.projectiles.filter((projectile) => projectile.enemy).length;
    const alerted = state.enemies.filter((enemy) => enemy.alert > 0.35).length;
    const combinedThreat = alerted + activeFires * 0.65;
    state.threatLevel =
      combinedThreat > 8
        ? "Critical"
        : combinedThreat > 5
          ? "Hot"
          : combinedThreat > 2
            ? "Guarded"
            : "Low";
  } else {
    state.threatLevel = state.phase === "delivery" ? "Fading" : "Low";
  }
}

function updateTutorials() {
  if (
    state.phase === "blockade" &&
    !state.tutorial.gpsPrompted &&
    state.player.routeProgress > 0.22
  ) {
    state.tutorial.gpsPrompted = true;
    registerMessage(
      state,
      "Stealth Tip",
      "Press G near hostile sectors to reduce detection. You will lose most of the tactical map while GPS is silent."
    );
  }

  if (
    state.phase === "blockade" &&
    !state.tutorial.tollPrompted &&
    getNearbyTollFaction(state)
  ) {
    state.tutorial.tollPrompted = true;
    registerMessage(
      state,
      "Toll Broker",
      "You are beside a safe-passage broker. Stop near the labeled circle and press T if you can afford it."
    );
  }
}

function updateCaches() {
  for (const cache of state.caches) {
    if (cache.collected) {
      continue;
    }

    if (Math.hypot(cache.x - state.player.x, cache.y - state.player.y) < cache.radius + 18) {
      cache.collected = true;
      state.credits += cache.reward;
      state.score += cache.reward;
      playSfx("pickup");
      registerMessage(
        state,
        "Trade Cache",
        `Recovered hidden charter credits worth ${cache.reward}.`
      );
    }
  }
}

function updateEnemies(dt) {
  const player = state.player;
  const blockadeLive = state.phase === "blockade" || state.phase === "delivery";
  const graceActive = state.time < state.blockadeGraceUntil;

  for (const enemy of state.enemies) {
    const faction = state.factionById[enemy.faction];
    const distToPlayer = Math.hypot(enemy.x - player.x, enemy.y - player.y);
    const signature = state.gpsOn ? 1.18 : 0.34;
    const speedFactor = state.gpsOn
      ? 0.74 + Math.abs(player.speed) / 85
      : 0.54 + Math.abs(player.speed) / 170;
    const fireControl = state.gpsOn ? 1 : 0.58;
    const alertThreshold = state.gpsOn ? 0.38 : 0.74;
    const ceasefireActive = state.time < faction.ceasefireUntil;
    const sectorActive =
      player.routeProgress > enemy.progress - 0.11 &&
      player.routeProgress < enemy.progress + 0.2;
    const hostileWindow = blockadeLive && !graceActive && sectorActive;

    if (
      hostileWindow &&
      !ceasefireActive &&
      distToPlayer < enemy.detectRange * signature * speedFactor
    ) {
      enemy.alert = Math.min(1.5, enemy.alert + dt * (state.gpsOn ? 1.2 : 0.48));
    } else {
      enemy.alert = Math.max(0, enemy.alert - dt * (state.gpsOn ? 0.45 : 0.92));
    }

    if (enemy.mobile) {
      const targetPoint =
        enemy.alert > 0.4 && hostileWindow && !ceasefireActive
          ? { x: player.x + player.vx * 0.7, y: player.y + player.vy * 0.7 }
          : getEnemyWaypoint(enemy);

      const targetAngle = Math.atan2(targetPoint.y - enemy.y, targetPoint.x - enemy.x);
      enemy.angle = turnToward(enemy.angle, targetAngle, dt * (enemy.alert > 0.4 ? 1.8 : 1.05));

      const desiredSpeed =
        enemy.alert > 0.4 && hostileWindow && !ceasefireActive
          ? enemy.maxSpeed
          : enemy.maxSpeed * 0.56;
      enemy.speed += (desiredSpeed - enemy.speed) * Math.min(1, dt * 1.2);
      enemy.x += Math.cos(enemy.angle) * enemy.speed * dt;
      enemy.y += Math.sin(enemy.angle) * enemy.speed * dt;

      if (enemy.alert <= 0.4) {
        const waypoint = enemy.patrol[enemy.waypointIndex];
        const waypointPos = routeOffset(waypoint[0], waypoint[1]);
        if (Math.hypot(waypointPos.x - enemy.x, waypointPos.y - enemy.y) < 25) {
          enemy.waypointIndex = (enemy.waypointIndex + 1) % enemy.patrol.length;
        }
      }

      enemy.wakeTimer += dt * Math.max(0.4, enemy.speed / 42);
      if (enemy.wakeTimer > 0.13) {
        enemy.wakeTimer = 0;
        spawnEnemyWake(enemy, faction.color);
      }
    } else if (enemy.alert > 0.1) {
      const targetAngle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
      enemy.angle = turnToward(enemy.angle, targetAngle, dt * 1.8);
    }

    if (
      enemy.alert > alertThreshold &&
      hostileWindow &&
      !ceasefireActive &&
      distToPlayer < enemy.fireRange * fireControl &&
      state.time > enemy.nextFireAt
    ) {
      enemy.nextFireAt = state.time + enemy.fireRate + Math.random() * 0.8;
      fireEnemyWeapon(enemy, player);
    }
  }
}

function getEnemyWaypoint(enemy) {
  const waypoint = enemy.patrol[enemy.waypointIndex];
  return routeOffset(waypoint[0], waypoint[1]);
}

function fireEnemyWeapon(enemy, player) {
  const faction = state.factionById[enemy.faction];
  const leadFactor = enemy.weapon === "missile" ? 0.55 : 0.36;
  const targetX = player.x + player.vx * leadFactor;
  const targetY = player.y + player.vy * leadFactor;
  const angle = Math.atan2(targetY - enemy.y, targetX - enemy.x);

    if (enemy.weapon === "missile") {
      state.projectiles.push({
        kind: "missile",
      x: enemy.x + Math.cos(angle) * (enemy.radius + 10),
      y: enemy.y + Math.sin(angle) * (enemy.radius + 10),
      vx: Math.cos(angle) * 110,
      vy: Math.sin(angle) * 110,
      ttl: 8.5,
      radius: 7,
      damage: enemy.damage,
      faction: enemy.faction,
        color: faction.color,
        enemy: true,
      });
      playSfx("missile");
      if (state.time > enemy.lastAlertMessageAt + 4.2) {
        enemy.lastAlertMessageAt = state.time;
        registerMessage(state, "Missile Lock", `${enemy.label} launched a guided strike.`);
      }
      return;
    }

  state.projectiles.push({
    kind: "shell",
    x: enemy.x + Math.cos(angle) * (enemy.radius + 8),
    y: enemy.y + Math.sin(angle) * (enemy.radius + 8),
    vx: Math.cos(angle) * 220,
    vy: Math.sin(angle) * 220,
    ttl: 2.6,
    radius: 4,
    damage: enemy.damage,
    faction: enemy.faction,
    color: faction.color,
    enemy: true,
  });
  playSfx("shell");
}

function updateProjectiles(dt) {
  const player = state.player;
  const survivors = [];

  for (const projectile of state.projectiles) {
    projectile.ttl -= dt;

    if (projectile.kind === "missile") {
      const desiredAngle = Math.atan2(player.y - projectile.y, player.x - projectile.x);
      const currentAngle = Math.atan2(projectile.vy, projectile.vx);
      const nextAngle = turnToward(currentAngle, desiredAngle, dt * 2.2);
      const speed = clamp(Math.hypot(projectile.vx, projectile.vy) + dt * 38, 110, 245);
      projectile.vx = Math.cos(nextAngle) * speed;
      projectile.vy = Math.sin(nextAngle) * speed;
      spawnTrail(projectile);
    }

    projectile.x += projectile.vx * dt;
    projectile.y += projectile.vy * dt;

    const routeInfo = closestPointOnRoute(projectile.x, projectile.y);
    if (routeInfo.distance > routeInfo.width * 0.62 || projectile.ttl <= 0) {
      handleNearMiss(projectile);
      spawnImpact(projectile.x, projectile.y, projectile.color, projectile.kind === "missile");
      continue;
    }

    if (
      Math.hypot(projectile.x - player.x, projectile.y - player.y) <
      projectile.radius + 21
    ) {
      player.hull = clamp(player.hull - projectile.damage, 0, 100);
      state.damageFlash = Math.min(0.9, state.damageFlash + 0.28);
      state.camera.shake = Math.min(20, state.camera.shake + projectile.damage * 0.4);
      spawnImpact(projectile.x, projectile.y, projectile.color, true);
      playSfx(projectile.kind === "missile" ? "explosion" : "hit");
      registerMessage(
        state,
        "Direct Hit",
        `${projectile.damage}% hull damage from ${state.factionById[projectile.faction].name}.`
      );
      continue;
    }

    survivors.push(projectile);
  }

  state.projectiles = survivors;
}

function handleNearMiss(projectile) {
  if (state.time < state.lastNearMissAt + 2.8) {
    return;
  }

  const distance = Math.hypot(projectile.x - state.player.x, projectile.y - state.player.y);
  if (distance < 90) {
    state.lastNearMissAt = state.time;
    state.credits += 8;
    state.score += 12;
    playSfx("nearmiss");
    registerMessage(
      state,
      "Near Miss",
      "Tight evasive work earned 8 charter credits."
    );
  }
}

function updateParticles(dt) {
  const survivors = [];
  for (const particle of state.particles) {
    particle.life -= dt;
    if (particle.life <= 0) {
      continue;
    }
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vx *= 0.98;
    particle.vy *= 0.98;
    survivors.push(particle);
  }
  state.particles = survivors;
}

function updateCamera(dt) {
  const player = state.player;
  const targetX = player.x;
  const targetY = player.y;
  state.camera.x += (targetX - state.camera.x) * Math.min(1, dt * 2.8);
  state.camera.y += (targetY - state.camera.y) * Math.min(1, dt * 2.8);
  state.camera.shake = Math.max(0, state.camera.shake - dt * 16);
}

function spawnWake(entity) {
  const angle = entity.angle + Math.PI;
  const spread = 0.48;
  for (let index = 0; index < 2; index += 1) {
    const offset = index === 0 ? -spread : spread;
    state.particles.push({
      x: entity.x + Math.cos(angle + offset) * 18,
      y: entity.y + Math.sin(angle + offset) * 18,
      vx: Math.cos(angle + offset) * (18 + Math.random() * 12),
      vy: Math.sin(angle + offset) * (18 + Math.random() * 12),
      life: 0.7,
      maxLife: 0.7,
      size: 4 + Math.random() * 4,
      color: "rgba(154, 236, 255, 0.45)",
    });
  }
}

function spawnEnemyWake(enemy, color) {
  const angle = enemy.angle + Math.PI;
  state.particles.push({
    x: enemy.x + Math.cos(angle) * 15,
    y: enemy.y + Math.sin(angle) * 15,
    vx: Math.cos(angle) * 14,
    vy: Math.sin(angle) * 14,
    life: 0.55,
    maxLife: 0.55,
    size: 3.5,
    color: `${color}66`,
  });
}

function spawnTrail(projectile) {
  state.particles.push({
    x: projectile.x,
    y: projectile.y,
    vx: -projectile.vx * 0.06,
    vy: -projectile.vy * 0.06,
    life: 0.35,
    maxLife: 0.35,
    size: 4,
    color: "rgba(255, 210, 150, 0.4)",
  });
}

function spawnImpact(x, y, color, big) {
  const count = big ? 14 : 8;
  for (let index = 0; index < count; index += 1) {
    const angle = (Math.PI * 2 * index) / count + Math.random() * 0.3;
    const speed = (big ? 70 : 44) + Math.random() * 42;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.8 + Math.random() * 0.35,
      maxLife: 1.1,
      size: big ? 5 + Math.random() * 6 : 3 + Math.random() * 2,
      color,
    });
  }
}

function render() {
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  const width = canvas.width / dpr;
  const height = canvas.height / dpr;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const targetViewWidth = width < 700 ? 700 : 920;
  const targetViewHeight = width < 700 ? 540 : 620;
  const zoom = state.gpsOn ? 1 : 1.32;
  const scale = Math.min(width / targetViewWidth, height / targetViewHeight) * zoom;

  const shakeX = state.camera.shake ? (Math.random() - 0.5) * state.camera.shake : 0;
  const shakeY = state.camera.shake ? (Math.random() - 0.5) * state.camera.shake : 0;

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(scale, scale);
  ctx.translate(-state.camera.x + shakeX, -state.camera.y + shakeY);

  drawWorld();
  drawZones();
  drawCachesAndBooths();
  drawEnemies();
  drawProjectiles();
  drawParticles();
  drawPlayer();
  drawMissionCallouts();
  ctx.restore();

  drawMinimap(width, height, dpr);
  drawHeadingArrow(width, dpr);
  drawDamageOverlay(width, height, dpr);

  if (!state.gpsOn) {
    drawGpsFog(width, height, scale, dpr);
  }
}

function drawWorld() {
  const background = ctx.createLinearGradient(0, 0, 0, WORLD.height);
  background.addColorStop(0, "#071720");
  background.addColorStop(0.55, "#0b2027");
  background.addColorStop(1, "#081116");
  ctx.fillStyle = background;
  ctx.fillRect(-120, -120, WORLD.width + 240, WORLD.height + 240);

  for (let index = 0; index < 42; index += 1) {
    const x = (index * 137) % WORLD.width;
    const y = (index * 173) % WORLD.height;
    const size = 80 + (index % 5) * 20;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, size);
    glow.addColorStop(0, "rgba(244, 185, 96, 0.12)");
    glow.addColorStop(1, "rgba(3, 14, 20, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }

  drawRouteLayers();
  drawPorts();
}

function drawRouteLayers() {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (const segment of routeMeta.segments) {
    const width = (segment.start.width + segment.end.width) * 0.5;
    const shoreGlow = width + 96;
    const outer = width + 48;
    const inner = width;
    const core = width * 0.68;

    strokeSegment(segment, shoreGlow, "rgba(120, 233, 255, 0.08)");
    strokeSegment(segment, outer, "#0f2630");
    strokeSegment(segment, inner, "#0f4254");
    strokeSegment(segment, core, "#12627a");
    strokeSegment(segment, core * 0.36, "rgba(183, 244, 255, 0.18)");
  }

  ctx.setLineDash([16, 24]);
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(205, 244, 255, 0.18)";
  ctx.beginPath();
  ctx.moveTo(ROUTE_NODES[0].x, ROUTE_NODES[0].y);
  for (const point of ROUTE_NODES.slice(1)) {
    ctx.lineTo(point.x, point.y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
}

function strokeSegment(segment, width, color) {
  ctx.beginPath();
  ctx.moveTo(segment.start.x, segment.start.y);
  ctx.lineTo(segment.end.x, segment.end.y);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

function drawPorts() {
  drawPort(PORTS.source, "#65c8ff", state.phase === "loading", state.loadProgress);
  drawBeacon(PORTS.entry, "#ffd27f", state.phase === "entry");
  drawPort(PORTS.destination, "#8df0c6", state.phase === "delivery", 1);
}

function drawPort(port, color, active, progress) {
  ctx.save();
  ctx.translate(port.x, port.y);
  ctx.strokeStyle = `${color}55`;
  ctx.fillStyle = "rgba(8, 26, 34, 0.85)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, port.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "rgba(173, 240, 255, 0.18)";
  ctx.fillRect(-54, -26, 108, 52);
  ctx.fillStyle = "rgba(245, 208, 128, 0.36)";
  ctx.fillRect(-12, -26, 24, 52);

  if (active) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, port.radius + 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBeacon(port, color, active) {
  ctx.save();
  ctx.translate(port.x, port.y);
  ctx.strokeStyle = `${color}bb`;
  ctx.fillStyle = "rgba(7, 20, 26, 0.78)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, port.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.lineTo(26, 16);
  ctx.lineTo(-26, 16);
  ctx.closePath();
  ctx.fillStyle = active ? color : "rgba(255, 210, 127, 0.3)";
  ctx.fill();
  ctx.restore();
}

function drawZones() {
  for (const faction of state.factions) {
    const progress = clamp((faction.ceasefireUntil - state.time) / faction.ceasefireDuration, 0, 1);
    const radius = 160;
    const gradient = ctx.createRadialGradient(
      faction.booth.x,
      faction.booth.y,
      12,
      faction.booth.x,
      faction.booth.y,
      radius
    );
    gradient.addColorStop(0, `${faction.color}44`);
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(faction.booth.x, faction.booth.y, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `${faction.color}${progress > 0 ? "cc" : "55"}`;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 10]);
    ctx.beginPath();
    ctx.arc(faction.booth.x, faction.booth.y, 88, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawCachesAndBooths() {
  for (const cache of state.caches) {
    if (cache.collected) {
      continue;
    }

    const pulse = 1 + Math.sin(state.time * 4 + cache.reward) * 0.08;
    ctx.save();
    ctx.translate(cache.x, cache.y);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = "rgba(255, 212, 123, 0.24)";
    ctx.beginPath();
    ctx.arc(0, 0, cache.radius + 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffd27f";
    ctx.beginPath();
    ctx.arc(0, 0, cache.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0a1c23";
    ctx.fillRect(-5, -10, 10, 20);
    ctx.restore();
  }

  for (const faction of state.factions) {
    ctx.save();
    ctx.translate(faction.booth.x, faction.booth.y);
    ctx.fillStyle = faction.color;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(5, 17, 22, 0.7)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(0, 14);
    ctx.stroke();
    ctx.restore();
  }
}

function drawMissionCallouts() {
  drawWorldCallout(
    PORTS.source.x,
    PORTS.source.y - PORTS.source.radius - 34,
    "KHARG ISLAND",
    state.phase === "loading"
      ? "Stop inside ring to load oil"
      : "Cargo source",
    "#65c8ff",
    state.phase === "loading"
  );

  drawWorldCallout(
    PORTS.entry.x,
    PORTS.entry.y - PORTS.entry.radius - 34,
    "STRAIT OF HORMUZ",
    state.phase === "entry"
      ? "Sail through this ring"
      : state.phase === "loading"
        ? "Next checkpoint"
        : "Blockade entry",
    "#ffd27f",
    state.phase === "entry"
  );

  drawWorldCallout(
    PORTS.destination.x,
    PORTS.destination.y - PORTS.destination.radius - 34,
    "NINGBO PORT, CHINA",
    state.phase === "delivery"
      ? "Stop inside ring to deliver cargo"
      : "Final destination",
    "#8df0c6",
    state.phase === "delivery"
  );

  for (const faction of state.factions) {
    const nearby = Math.hypot(faction.booth.x - state.player.x, faction.booth.y - state.player.y) < 240;
    if (state.phase !== "blockade" && state.phase !== "delivery" && !nearby) {
      continue;
    }

    drawWorldCallout(
      faction.booth.x,
      faction.booth.y - 46,
      `${faction.name.split(" ")[0].toUpperCase()} TOLL`,
      state.credits >= faction.tollCost
        ? `Press T for ${faction.tollCost} credit safe passage`
        : `Need ${faction.tollCost} credits`,
      faction.color,
      nearby
    );
  }
}

function drawWorldCallout(x, y, title, subtitle, color, active) {
  ctx.save();
  ctx.translate(x, y);

  ctx.font = '700 12px "Avenir Next", "Segoe UI", sans-serif';
  const titleWidth = ctx.measureText(title).width;
  ctx.font = '600 11px "Avenir Next", "Segoe UI", sans-serif';
  const subtitleWidth = subtitle ? ctx.measureText(subtitle).width : 0;
  const width = Math.max(titleWidth, subtitleWidth) + 22;
  const height = subtitle ? 42 : 24;

  ctx.fillStyle = active ? "rgba(7, 24, 31, 0.92)" : "rgba(5, 16, 22, 0.78)";
  ctx.strokeStyle = active ? color : `${color}88`;
  ctx.lineWidth = active ? 2.4 : 1.4;
  roundRect(ctx, -width / 2, -height / 2, width, height, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.font = '700 12px "Avenir Next", "Segoe UI", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, 0, subtitle ? -8 : 0);

  if (subtitle) {
    ctx.fillStyle = "rgba(235, 248, 255, 0.9)";
    ctx.font = '600 11px "Avenir Next", "Segoe UI", sans-serif';
    ctx.fillText(subtitle, 0, 9);
  }

  ctx.restore();
}

// ═══════════════════════════════════════════
//  ENEMY DRAWING WITH SAFETY INDICATORS
// ═══════════════════════════════════════════

function drawEnemies() {
  for (const enemy of state.enemies) {
    const faction = state.factionById[enemy.faction];
    const color = faction.color;
    const safetyStatus = getEnemySafetyStatus(enemy, state);
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    ctx.rotate(enemy.angle);

    if (enemy.drawType === "gun" || enemy.drawType === "battery") {
      ctx.fillStyle = "rgba(8, 14, 18, 0.85)";
      ctx.beginPath();
      ctx.arc(0, 0, enemy.radius + 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#09212b";
      ctx.fillRect(-4, -enemy.radius - 2, 8, enemy.radius + 14);
    } else {
      const length = enemy.drawType === "frigate" ? 42 : 30;
      const width = enemy.drawType === "frigate" ? 16 : 12;
      ctx.fillStyle = "rgba(7, 19, 24, 0.55)";
      ctx.beginPath();
      ctx.ellipse(0, 5, width + 6, length / 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(length / 2, 0);
      ctx.lineTo(-length / 2, -width);
      ctx.lineTo(-length / 2 - 4, 0);
      ctx.lineTo(-length / 2, width);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#0b1c24";
      ctx.fillRect(-4, -6, 8, 12);
    }

    // Alert ring
    if (enemy.alert > 0.45) {
      ctx.strokeStyle = `${color}99`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, enemy.radius + 12 + Math.sin(state.time * 7) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();

    // ── Draw safety indicator (non-rotated, above enemy) ──
    if (state.gpsOn && (state.phase === "blockade" || state.phase === "delivery")) {
      drawSafetyIndicator(enemy, safetyStatus);
    }
  }
}

function drawSafetyIndicator(enemy, status) {
  const indicatorY = enemy.y - (enemy.radius + 28);
  const indicatorX = enemy.x;

  ctx.save();
  ctx.translate(indicatorX, indicatorY);

  if (status === "ceasefire") {
    // Green shield icon — actively safe
    const pulse = 1 + Math.sin(state.time * 3) * 0.08;
    ctx.scale(pulse, pulse);

    // Glow
    ctx.fillStyle = "rgba(122, 240, 191, 0.2)";
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();

    // Shield shape
    ctx.fillStyle = "#7af0bf";
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(8, -5);
    ctx.lineTo(8, 3);
    ctx.quadraticCurveTo(0, 12, 0, 12);
    ctx.quadraticCurveTo(0, 12, -8, 3);
    ctx.lineTo(-8, -5);
    ctx.closePath();
    ctx.fill();

    // Checkmark
    ctx.strokeStyle = "#041017";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-3, 1);
    ctx.lineTo(-1, 4);
    ctx.lineTo(4, -3);
    ctx.stroke();

  } else if (status === "affordable") {
    // Yellow coin icon — can buy safety
    const pulse = 1 + Math.sin(state.time * 2.5 + 1) * 0.06;
    ctx.scale(pulse, pulse);

    // Glow
    ctx.fillStyle = "rgba(255, 211, 110, 0.18)";
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();

    // Coin
    ctx.fillStyle = "#ffd36e";
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();

    // Dollar sign
    ctx.fillStyle = "#041017";
    ctx.font = 'bold 11px "Avenir Next", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("$", 0, 0.5);

  } else {
    // Red skull/danger icon — hostile, can't afford toll
    const pulse = 1 + Math.sin(state.time * 5) * 0.1;
    ctx.scale(pulse, pulse);

    // Glow
    ctx.fillStyle = "rgba(255, 129, 110, 0.2)";
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();

    // Red diamond
    ctx.fillStyle = "#ff816e";
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(8, 0);
    ctx.lineTo(0, 9);
    ctx.lineTo(-8, 0);
    ctx.closePath();
    ctx.fill();

    // Exclamation mark
    ctx.fillStyle = "#041017";
    ctx.font = 'bold 10px "Avenir Next", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("!", 0, 0.5);
  }

  ctx.restore();
}

// ═══════════════════════════════════════════

function drawProjectiles() {
  for (const projectile of state.projectiles) {
    ctx.save();
    ctx.translate(projectile.x, projectile.y);
    ctx.fillStyle = projectile.color;
    ctx.strokeStyle = `${projectile.color}55`;
    ctx.lineWidth = projectile.kind === "missile" ? 3 : 2;
    ctx.beginPath();
    ctx.arc(0, 0, projectile.radius, 0, Math.PI * 2);
    ctx.fill();
    if (projectile.kind === "missile") {
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(-18, 0);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawParticles() {
  for (const particle of state.particles) {
    const alpha = clamp(particle.life / particle.maxLife, 0, 1);
    ctx.fillStyle = particle.color;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPlayer() {
  const player = state.player;
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.angle);

  ctx.fillStyle = "rgba(4, 12, 18, 0.35)";
  ctx.beginPath();
  ctx.ellipse(-4, 8, 28, 44, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#cfd6da";
  ctx.beginPath();
  ctx.moveTo(38, 0);
  ctx.lineTo(-26, -18);
  ctx.lineTo(-38, 0);
  ctx.lineTo(-26, 18);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#17242d";
  ctx.fillRect(-16, -16, 36, 32);
  ctx.fillStyle = "#d78f52";
  ctx.fillRect(-8, -10, 12, 20);
  ctx.fillStyle = "#2c4f5f";
  ctx.fillRect(10, -8, 16, 16);

  ctx.fillStyle = state.gpsOn ? "#7af0bf" : "#ff986e";
  ctx.beginPath();
  ctx.arc(22, 0, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawMinimap(width, height, dpr) {
  const mapWidth = width < 700 ? 156 : 192;
  const mapHeight = width < 700 ? 96 : 118;
  const x = width - mapWidth - 18;
  const y = height - mapHeight - 18;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = "rgba(4, 16, 22, 0.76)";
  ctx.strokeStyle = "rgba(116, 216, 255, 0.18)";
  ctx.lineWidth = 1;
  roundRect(ctx, 0, 0, mapWidth, mapHeight, 14);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.translate(12, 12);
  const innerWidth = mapWidth - 24;
  const innerHeight = mapHeight - 24;
  ctx.fillStyle = "rgba(7, 25, 32, 0.95)";
  ctx.fillRect(0, 0, innerWidth, innerHeight);

  ctx.strokeStyle = "rgba(126, 232, 255, 0.22)";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ROUTE_NODES.forEach((point, index) => {
    const px = (point.x / WORLD.width) * innerWidth;
    const py = (point.y / WORLD.height) * innerHeight;
    if (index === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  });
  ctx.stroke();

  if (state.gpsOn) {
    for (const enemy of state.enemies) {
      const ex = (enemy.x / WORLD.width) * innerWidth;
      const ey = (enemy.y / WORLD.height) * innerHeight;
      // Color minimap dots by safety status
      const safetyStatus = getEnemySafetyStatus(enemy, state);
      if (safetyStatus === "ceasefire") {
        ctx.fillStyle = "#7af0bf";
      } else if (safetyStatus === "affordable") {
        ctx.fillStyle = "#ffd36e";
      } else {
        ctx.fillStyle = state.factionById[enemy.faction].color;
      }
      ctx.fillRect(ex - 2, ey - 2, 4, 4);
    }
  }

  for (const cache of state.caches) {
    if (cache.collected) {
      continue;
    }
    const cx = (cache.x / WORLD.width) * innerWidth;
    const cy = (cache.y / WORLD.height) * innerHeight;
    ctx.fillStyle = "#ffd27f";
    ctx.beginPath();
    ctx.arc(cx, cy, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  const playerX = (state.player.x / WORLD.width) * innerWidth;
  const playerY = (state.player.y / WORLD.height) * innerHeight;
  ctx.fillStyle = state.gpsOn ? "#9ef7c3" : "#ffb58f";
  ctx.beginPath();
  ctx.arc(playerX, playerY, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "rgba(235, 248, 255, 0.76)";
  ctx.font = '700 11px "Avenir Next", "Segoe UI", sans-serif';
  ctx.fillText(state.gpsOn ? "TACTICAL MAP" : "GPS DARK", 12, 18);
  ctx.restore();
}

function drawHeadingArrow(width, dpr) {
  const objective = getObjectiveTarget();
  if (!objective) {
    return;
  }

  const angle = Math.atan2(objective.y - state.player.y, objective.x - state.player.x);
  const relative = normalizeAngle(angle - state.player.angle);
  const arrowX = width / 2;
  const arrowY = 26;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.save();
  ctx.translate(arrowX, arrowY);
  ctx.rotate(relative);
  ctx.fillStyle = "rgba(255, 210, 127, 0.9)";
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(7, 10);
  ctx.lineTo(-7, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawDamageOverlay(width, height, dpr) {
  if (state.damageFlash <= 0) {
    return;
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const glow = ctx.createRadialGradient(
    width / 2,
    height / 2,
    Math.min(width, height) * 0.15,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.65
  );
  glow.addColorStop(0, "rgba(255, 120, 90, 0)");
  glow.addColorStop(1, `rgba(255, 120, 90, ${state.damageFlash * 0.45})`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);
}

function drawGpsFog(width, height, scale, dpr) {
  const screenPosition = worldToScreen(state.player.x, state.player.y, width, height, scale);
  const radius = width < 700 ? 56 : 78;
  const coneLength = width < 700 ? 150 : 220;
  const coneAngle = Math.PI / 5.6;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.save();
  ctx.fillStyle = "rgba(2, 8, 12, 0.86)";
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = "destination-out";

  const localLight = ctx.createRadialGradient(
    screenPosition.x,
    screenPosition.y,
    radius * 0.2,
    screenPosition.x,
    screenPosition.y,
    radius
  );
  localLight.addColorStop(0, "rgba(255, 255, 255, 1)");
  localLight.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = localLight;
  ctx.beginPath();
  ctx.arc(screenPosition.x, screenPosition.y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(screenPosition.x, screenPosition.y);
  ctx.rotate(state.player.angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(-coneAngle) * coneLength, Math.sin(-coneAngle) * coneLength);
  ctx.arc(0, 0, coneLength, -coneAngle, coneAngle);
  ctx.closePath();
  ctx.clip();

  const coneLight = ctx.createRadialGradient(0, 0, radius * 0.3, 0, 0, coneLength);
  coneLight.addColorStop(0, "rgba(255, 255, 255, 0.95)");
  coneLight.addColorStop(0.38, "rgba(255, 255, 255, 0.4)");
  coneLight.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = coneLight;
  ctx.beginPath();
  ctx.arc(0, 0, coneLength, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function worldToScreen(x, y, width, height, scale) {
  const shakeX = 0;
  const shakeY = 0;
  return {
    x: width / 2 + (x - state.camera.x + shakeX) * scale,
    y: height / 2 + (y - state.camera.y + shakeY) * scale,
  };
}

function getObjectiveTarget() {
  if (state.phase === "loading") {
    return PORTS.source;
  }
  if (state.phase === "entry") {
    return PORTS.entry;
  }
  return PORTS.destination;
}

function syncHud(currentState) {
  objectiveText.textContent = getObjectiveText(currentState);
  hullText.textContent = `${Math.max(0, Math.round(currentState.player.hull))}%`;
  cargoText.textContent = `${Math.round(currentState.player.cargo)}%`;
  creditsText.textContent = String(currentState.credits);
  threatText.textContent = currentState.threatLevel;
  gpsText.textContent = currentState.gpsOn ? "Online" : "Silent";
  musicText.textContent = getMusicStatusText();
  phaseBadge.textContent = getPhaseBadge(currentState);
  passageBadge.textContent = getPassageText(currentState);
  hintBadge.textContent = getHintText(currentState);
}

function getMusicStatusText() {
  if (!(window.AudioContext || window.webkitAudioContext)) {
    return "N/A";
  }
  return audioState.enabled ? "On" : "Off";
}

function getObjectiveText(currentState) {
  switch (currentState.phase) {
    case "loading":
      return `Load crude at ${PORTS.source.name}. Hold inside the berth ring (${Math.round(
        currentState.loadProgress * 100
      )}%).`;
    case "entry":
      return `Reach the ${PORTS.entry.name} to start the blockade transit.`;
    case "blockade":
      return `Run the blockade through the Strait of Hormuz and protect the tanker until the route opens to Ningbo.`;
    case "delivery":
      return `Ease into ${PORTS.destination.name} and stop to complete the delivery.`;
    default:
      return "Mission complete.";
  }
}

function getPhaseBadge(currentState) {
  const phaseNames = {
    loading: "Phase 1 / 4  Load Cargo",
    entry: "Phase 2 / 4  Reach Hormuz Entry",
    blockade: "Phase 3 / 4  Break the Blockade",
    delivery: "Phase 4 / 4  Deliver to Ningbo",
  };
  return phaseNames[currentState.phase] ?? "Mission End";
}

function getPassageText(currentState) {
  const active = currentState.factions
    .filter((faction) => faction.ceasefireUntil > currentState.time)
    .map(
      (faction) =>
        `${faction.name.split(" ")[0]} ${Math.ceil(faction.ceasefireUntil - currentState.time)}s`
    );

  return active.length > 0 ? `Safe passage: ${active.join("  |  ")}` : "No active passage deal";
}

function getHintText(currentState) {
  const nearbyFaction = getNearbyTollFaction(currentState);
  if (nearbyFaction) {
    return `Press T to pay ${nearbyFaction.tollCost} credits for ${nearbyFaction.name}.`;
  }

  if (currentState.phase === "blockade" && currentState.time < currentState.blockadeGraceUntil) {
    return `Contact in ${Math.max(1, Math.ceil(currentState.blockadeGraceUntil - currentState.time))}s. Line up your route, or toggle GPS off before the first patrol sees you.`;
  }

  if (!currentState.gpsOn) {
    return "GPS silent: detection drops hard, but you only see a short cone ahead of the tanker.";
  }

  if (currentState.phase === "loading") {
    return "Follow the blue Kharg Island label, stop inside the ring, and hold steady until the cargo bar fills.";
  }

  if (currentState.phase === "entry") {
    return "Follow the amber Strait of Hormuz label and sail through that ring when you are ready.";
  }

  if (currentState.phase === "blockade") {
    return "Stay inside the channel, use labeled toll circles for safe passage, and toggle GPS off to slip past hot sectors.";
  }

  if (currentState.phase === "delivery") {
    return "Follow the green Ningbo Port label and come to a near stop inside the destination ring.";
  }

  return "Use the tactical map to set up your line through the next bend.";
}

function initAudioFromGesture() {
  if (audioState.context) {
    if (audioState.context.state === "suspended") {
      audioState.context.resume();
    }
    updateMusicGain();
    return;
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    return;
  }

  audioState.context = new AudioContextClass();
  audioState.masterGain = audioState.context.createGain();
  audioState.masterGain.gain.value = 0.0001;
  audioState.masterGain.connect(audioState.context.destination);
  audioState.currentTrack = "";
  audioState.nextStepTime = audioState.context.currentTime + 0.05;
  audioState.stepIndex = 0;

  if (audioState.context.state === "suspended") {
    audioState.context.resume();
  }
  updateMusicGain();
}

function updateMusic() {
  if (!audioState.context || !audioState.enabled) {
    return;
  }

  if (audioState.context.state === "suspended") {
    return;
  }

  const trackName = getMusicTrackName();
  if (!trackName) {
    return;
  }

  if (trackName !== audioState.currentTrack) {
    audioState.currentTrack = trackName;
    audioState.stepIndex = 0;
    audioState.nextStepTime = audioState.context.currentTime + 0.05;
  }

  const track = MUSIC_TRACKS[trackName];
  const stepDuration = 60 / track.tempo / 2;

  if (audioState.context.currentTime - audioState.nextStepTime > 1) {
    audioState.nextStepTime = audioState.context.currentTime + 0.05;
  }

  while (audioState.nextStepTime < audioState.context.currentTime + 0.18) {
    scheduleTrackStep(track, audioState.stepIndex, audioState.nextStepTime);
    audioState.nextStepTime += stepDuration;
    audioState.stepIndex += 1;
  }
}

function getMusicTrackName() {
  if (state.gameOver) {
    return state.victory ? "victory" : "defeat";
  }
  if (!state.active) {
    return "title";
  }
  if (state.phase === "loading") {
    return "loading";
  }
  if (state.phase === "entry") {
    return "entry";
  }
  if (state.phase === "blockade") {
    return state.gpsOn ? "blockade" : "stealth";
  }
  if (state.phase === "delivery") {
    return "delivery";
  }
  return "title";
}

function scheduleTrackStep(track, absoluteStep, when) {
  const index = absoluteStep % track.lead.length;
  scheduleNote(track.lead[index], when, 0.14, "square", 0.06);
  scheduleNote(track.harmony[index], when + 0.01, 0.11, "square", 0.025);
  scheduleNote(track.bass[index], when, 0.18, "triangle", 0.055);
}

function scheduleNote(midi, when, duration, type, volume) {
  if (!audioState.context || midi == null) {
    return;
  }

  const oscillator = audioState.context.createOscillator();
  const gain = audioState.context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(midiToFrequency(midi), when);

  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(volume, when + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);

  oscillator.connect(gain);
  gain.connect(audioState.masterGain);
  oscillator.start(when);
  oscillator.stop(when + duration + 0.02);
}

function midiToFrequency(midi) {
  return 440 * 2 ** ((midi - 69) / 12);
}

function updateMusicGain() {
  if (!audioState.masterGain || !audioState.context) {
    return;
  }

  const now = audioState.context.currentTime;
  const currentGain = Math.max(audioState.masterGain.gain.value, 0.0001);
  const target = audioState.enabled ? 0.11 : 0.0001;
  audioState.masterGain.gain.cancelScheduledValues(now);
  audioState.masterGain.gain.setValueAtTime(currentGain, now);
  audioState.masterGain.gain.exponentialRampToValueAtTime(target, now + 0.18);
}

function roundRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + radius);
  context.lineTo(x + width, y + height - radius);
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  context.lineTo(x + radius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.closePath();
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function lerp(start, end, amount) {
  return start + (end - start) * amount;
}

function turnToward(current, target, amount) {
  const delta = normalizeAngle(target - current);
  return current + clamp(delta, -amount, amount);
}

function normalizeAngle(angle) {
  let next = angle;
  while (next > Math.PI) {
    next -= Math.PI * 2;
  }
  while (next < -Math.PI) {
    next += Math.PI * 2;
  }
  return next;
}

overlayButton.addEventListener("click", startMission);

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();

  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "g", "t", "m", "r"].includes(key)) {
    event.preventDefault();
  }

  if (key === "arrowleft" || key === "a") {
    keys.left = true;
  } else if (key === "arrowright" || key === "d") {
    keys.right = true;
  } else if (key === "arrowup" || key === "w") {
    keys.forward = true;
  } else if (key === "arrowdown" || key === "s") {
    keys.reverse = true;
  } else if (key === " ") {
    keys.brake = true;
  } else if (key === "g" && !event.repeat) {
    toggleGps();
  } else if (key === "t" && !event.repeat) {
    tryPayToll();
  } else if (key === "m" && !event.repeat) {
    initAudioFromGesture();
    toggleMusic();
  } else if (key === "r" && !event.repeat) {
    startMission();
  } else if (event.key === "Enter" && state.overlayVisible) {
    startMission();
  }
});

window.addEventListener("keyup", (event) => {
  const key = event.key.toLowerCase();
  if (key === "arrowleft" || key === "a") {
    keys.left = false;
  } else if (key === "arrowright" || key === "d") {
    keys.right = false;
  } else if (key === "arrowup" || key === "w") {
    keys.forward = false;
  } else if (key === "arrowdown" || key === "s") {
    keys.reverse = false;
  } else if (key === " ") {
    keys.brake = false;
  }
});

for (const button of holdButtons) {
  const control = button.dataset.hold;
  const activate = (active) => {
    virtualInput[control] = active;
    button.classList.toggle("active", active);
  };

  button.addEventListener("pointerdown", () => activate(true));
  button.addEventListener("pointerup", () => activate(false));
  button.addEventListener("pointerleave", () => activate(false));
  button.addEventListener("pointercancel", () => activate(false));
}

for (const button of actionButtons) {
  const action = button.dataset.action;
  button.addEventListener("click", () => {
    if (action === "gps") {
      toggleGps();
    } else if (action === "toll") {
      tryPayToll();
    } else if (action === "music") {
      initAudioFromGesture();
      toggleMusic();
    }
  });
}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
syncEventFeed(state);
showOverlay(
  "Break the Blockade",
  "Load oil at Kharg Island, enter the Strait of Hormuz, and weave through rival armies using stealth, timing, and paid passage to deliver crude to Ningbo Port, China.",
  "Launch Mission"
);
requestAnimationFrame(frame);
