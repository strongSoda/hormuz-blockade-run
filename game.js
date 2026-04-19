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

const WORLD = { width: 5400, height: 3200 };

const ROUTE_NODES = [
  {x:220,y:2780,width:680},{x:480,y:2720,width:640},{x:760,y:2600,width:580},
  {x:1020,y:2440,width:520},{x:1240,y:2280,width:460},{x:1420,y:2100,width:420},
  {x:1580,y:1920,width:400},{x:1780,y:1760,width:380},{x:2020,y:1640,width:360},
  {x:2280,y:1540,width:340},{x:2540,y:1420,width:320},{x:2780,y:1280,width:310},
  {x:3020,y:1140,width:300},{x:3280,y:1020,width:295},{x:3540,y:920,width:290},
  {x:3800,y:840,width:295},{x:4060,y:740,width:310},{x:4320,y:620,width:340},
  {x:4580,y:480,width:390},{x:4860,y:360,width:460},{x:5160,y:280,width:540},
];

const PORTS = {
  source:{x:280,y:2780,radius:125,name:"Kharg Island"},
  entry:{x:1320,y:2200,radius:104,name:"Strait of Hormuz"},
  destination:{x:5120,y:300,radius:135,name:"Ningbo Port, China"},
};

const FACTION_TEMPLATES = [
  {id:"aster",name:"Aster Union Maritime Guard",color:"#79d8ff",tollCost:1500000,ceasefireDuration:22,boothProgress:0.30,boothLateral:-78},
  {id:"crimson",name:"Crimson Sultanate Coastal Army",color:"#ff7f73",tollCost:2000000,ceasefireDuration:20,boothProgress:0.52,boothLateral:84},
  {id:"saffron",name:"Saffron League Privateers",color:"#ffd36e",tollCost:2500000,ceasefireDuration:18,boothProgress:0.74,boothLateral:-88},
];

const CACHE_TEMPLATES = [
  {progress:0.18,lateral:74,reward:180000},{progress:0.34,lateral:-72,reward:200000},
  {progress:0.46,lateral:68,reward:220000},{progress:0.58,lateral:-66,reward:250000},
  {progress:0.70,lateral:78,reward:280000},{progress:0.82,lateral:-70,reward:300000},
];

function formatCredits(a){if(a>=1000000)return`$${(a/1000000).toFixed(1)}M`;if(a>=1000)return`$${(a/1000).toFixed(0)}K`;return`$${a}`;}

const MUSIC_TRACKS={title:{tempo:100,lead:[69,null,72,76,74,null,72,null,67,null,71,74,72,null,71,null],bass:[45,null,45,null,48,null,48,null,43,null,43,null,47,null,47,null],harmony:[81,null,null,79,null,null,77,null,79,null,null,77,null,null,76,null]},loading:{tempo:108,lead:[72,null,74,76,77,76,74,null,72,null,74,76,79,76,74,null],bass:[48,null,48,null,55,null,55,null,50,null,50,null,55,null,43,null],harmony:[79,null,81,null,83,null,81,null,79,null,81,null,84,null,81,null]},entry:{tempo:118,lead:[74,null,76,77,79,77,76,null,74,null,77,81,79,77,76,null],bass:[50,null,50,null,45,null,45,null,52,null,52,null,47,null,47,null],harmony:[81,null,null,83,null,null,84,null,83,null,null,86,null,null,84,null]},blockade:{tempo:142,lead:[69,72,null,74,72,69,null,67,69,72,null,76,74,72,null,69],bass:[45,null,45,null,40,null,40,null,43,null,43,null,38,null,38,null],harmony:[81,null,79,null,77,null,79,null,81,null,84,null,79,null,77,null]},stealth:{tempo:126,lead:[64,null,67,null,69,null,67,null,64,null,67,null,71,null,67,null],bass:[40,null,null,40,null,null,43,null,null,43,null,null,38,null,null,38],harmony:[76,null,null,74,null,null,72,null,74,null,null,72,null,null,71,null]},delivery:{tempo:124,lead:[76,null,79,81,83,81,79,76,79,null,81,83,86,83,81,null],bass:[52,null,52,null,57,null,57,null,48,null,48,null,55,null,55,null],harmony:[84,null,86,null,88,null,86,null,84,null,86,null,89,null,88,null]},victory:{tempo:132,lead:[79,83,86,91,88,86,83,79,81,84,88,93,91,88,84,81],bass:[55,null,55,null,60,null,60,null,57,null,57,null,62,null,62,null],harmony:[91,null,88,null,93,null,91,null,89,null,86,null,91,null,89,null]},defeat:{tempo:88,lead:[67,null,66,null,64,null,62,null,60,null,59,null,57,null,55,null],bass:[43,null,43,null,41,null,41,null,38,null,38,null,36,null,36,null],harmony:[74,null,null,72,null,null,71,null,69,null,null,67,null,null,66,null]}};

const audioState={context:null,masterGain:null,sfxGain:null,enabled:true,currentTrack:"",nextStepTime:0,stepIndex:0};
const routeMeta = buildRouteMeta();
const isTouchDevice = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
let state = buildState();
let lastFrameTime = 0;
const keys={left:false,right:false,forward:false,reverse:false,brake:false};
const virtualInput={left:false,right:false,forward:false,reverse:false};

// ═══════════════════════════════════════════
//  MOBILE INSTRUCTIONS MODAL (one-time)
// ═══════════════════════════════════════════
let mobileInstructionsDismissed = false;
const mobileInstructionsEl = document.getElementById("mobileInstructions");
const dismissBtn = document.getElementById("dismissInstructions");

function checkShowMobileInstructions() {
  if (mobileInstructionsDismissed || !isTouchDevice) return;
  if (window.innerWidth <= 720 || window.innerHeight <= 500) {
    // Only show in landscape
    if (window.innerWidth > window.innerHeight) {
      mobileInstructionsEl.classList.add("visible");
    }
  }
}

if (dismissBtn) {
  dismissBtn.addEventListener("click", () => {
    mobileInstructionsDismissed = true;
    mobileInstructionsEl.classList.remove("visible");
  });
}

// Check on orientation change
window.addEventListener("resize", () => {
  if (!mobileInstructionsDismissed && isTouchDevice) {
    // If going to landscape for the first time
    if (window.innerWidth > window.innerHeight && (window.innerWidth <= 720 || window.innerHeight <= 500)) {
      if (!mobileInstructionsDismissed) {
        mobileInstructionsEl.classList.add("visible");
      }
    } else {
      mobileInstructionsEl.classList.remove("visible");
    }
  }
});

// Show on load if applicable
setTimeout(checkShowMobileInstructions, 300);

// ═══════════════════════════════════════════
//  FIXED JOYSTICK + CANVAS BUTTON OVERLAY
//  Console-controller style
// ═══════════════════════════════════════════

const touchState = {
  joyId: null,
  joyThumbX: 0,
  joyThumbY: 0,
  // Floating joystick: origin snaps to where you touch down
  joyOriginX: 0,
  joyOriginY: 0,
  joyVisible: false,   // true while thumb is down
  activeBtn: null,
  activeBtnTouchId: null,
};

function getTouchLayout() {
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  const w = canvas.width / dpr, h = canvas.height / dpr;

  // Detect if we're in fullscreen mobile mode
  const isMobileLandscape = (window.innerWidth <= 720 || window.innerHeight <= 500) && window.innerWidth > window.innerHeight;

  // Larger joystick for mobile landscape
  const joyR = isMobileLandscape
    ? Math.min(68, Math.max(48, h * 0.24))
    : Math.min(52, Math.max(36, w * 0.09));

  const padX = joyR + (isMobileLandscape ? 28 : 16);
  const padY = joyR + (isMobileLandscape ? 24 : 16);

  return {
    w, h,
    joyCX: padX,
    joyCY: h - padY,
    joyR,
    joyThumbR: joyR * 0.44,
    isMobileLandscape,
    // Action buttons — right-side vertical stack
    buttons: (() => {
      if (isMobileLandscape) {
        // Vertical stack on right edge — large, easy to tap
        const bw = Math.min(72, Math.max(54, w * 0.11));
        const bh = Math.min(40, Math.max(30, h * 0.13));
        const gap = Math.max(5, h * 0.02);
        const bx = w - bw - 8;
        // Center the stack vertically
        const totalH = bh * 4 + gap * 3;
        const startY = (h - totalH) / 2;
        return [
          { id:"gps",       label:"GPS",       shape:"pill", x:bx, y:startY,                  w:bw, h:bh, color:"#7af0bf" },
          { id:"toll",      label:"TOLL",      shape:"pill", x:bx, y:startY+(bh+gap),        w:bw, h:bh, color:"#ffd36e" },
          { id:"surrender", label:"SURR",      shape:"pill", x:bx, y:startY+(bh+gap)*2,     w:bw, h:bh, color:"#ff816e" },
          { id:"music",     label:"♪",         shape:"pill", x:bx, y:startY+(bh+gap)*3,     w:bw, h:bh, color:"#99b8c3" },
        ];
      } else {
        // Original stacked layout for non-mobile-landscape
        const bw = Math.min(64, Math.max(48, w * 0.12));
        const bh = Math.min(38, Math.max(28, bw * 0.6));
        const gap = 6;
        const bx = w - bw - 10;
        const startY = h * 0.22;
        return [
          { id:"gps",       label:"GPS",   shape:"rect", x:bx, y:startY,                  w:bw, h:bh, color:"#7af0bf" },
          { id:"toll",      label:"TOLL",  shape:"rect", x:bx, y:startY+(bh+gap),        w:bw, h:bh, color:"#ffd36e" },
          { id:"surrender", label:"SURR",  shape:"rect", x:bx, y:startY+(bh+gap)*2,     w:bw, h:bh, color:"#ff816e" },
          { id:"music",     label:"♪",     shape:"rect", x:bx, y:startY+(bh+gap)*3,     w:bw, h:bh, color:"#99b8c3" },
        ];
      }
    })(),
  };
}

function hitTestButton(btn, cx, cy) {
  if (btn.shape === "circle") {
    return Math.hypot(cx - btn.cx, cy - btn.cy) <= btn.r * 1.3;
  }
  // rect or pill — both use x/y/w/h bounding box with generous padding
  const pad = 6;
  return cx >= btn.x - pad && cx <= btn.x + btn.w + pad && cy >= btn.y - pad && cy <= btn.y + btn.h + pad;
}

canvas.addEventListener("touchstart", onTouchStart, {passive:false});
canvas.addEventListener("touchmove", onTouchMove, {passive:false});
canvas.addEventListener("touchend", onTouchEnd, {passive:false});
canvas.addEventListener("touchcancel", onTouchEnd, {passive:false});

function onTouchStart(e) {
  e.preventDefault();
  initAudioFromGesture();
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  const lay = getTouchLayout();

  for (const t of e.changedTouches) {
    const cx = (t.clientX - rect.left) * (canvas.width / rect.width) / dpr;
    const cy = (t.clientY - rect.top) * (canvas.height / rect.height) / dpr;

    // Check buttons first
    let hitBtn = false;
    for (const btn of lay.buttons) {
      if (hitTestButton(btn, cx, cy)) {
        touchState.activeBtn = btn.id;
        touchState.activeBtnTouchId = t.identifier;
        hitBtn = true;
        if (btn.id === "gps") toggleGps();
        else if (btn.id === "toll") tryPayToll();
        else if (btn.id === "surrender") trySurrender();
        else if (btn.id === "music") toggleMusic();
        break;
      }
    }
    if (hitBtn) continue;

    // Check overlay tap
    if (state.overlayVisible) { startMission(); continue; }

    // Floating joystick: anywhere on left 60% — origin snaps to touch point
    if (cx < lay.w * 0.6 && !state.overlayVisible) {
      touchState.joyId = t.identifier;
      touchState.joyOriginX = cx;
      touchState.joyOriginY = cy;
      touchState.joyThumbX = 0;
      touchState.joyThumbY = 0;
      touchState.joyVisible = true;
    }
  }
}

function onTouchMove(e) {
  e.preventDefault();
  if (touchState.joyId === null) return;
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  const lay = getTouchLayout();

  for (const t of e.changedTouches) {
    if (t.identifier !== touchState.joyId) continue;
    const cx = (t.clientX - rect.left) * (canvas.width / rect.width) / dpr;
    const cy = (t.clientY - rect.top) * (canvas.height / rect.height) / dpr;
    // Offset from where the thumb first touched down
    const dx = cx - touchState.joyOriginX;
    const dy = cy - touchState.joyOriginY;
    const dist = Math.hypot(dx, dy);
    const maxR = lay.joyR;
    if (dist > maxR) {
      touchState.joyThumbX = dx / dist;
      touchState.joyThumbY = dy / dist;
    } else {
      touchState.joyThumbX = dx / maxR;
      touchState.joyThumbY = dy / maxR;
    }
  }
}

function onTouchEnd(e) {
  e.preventDefault();
  for (const t of e.changedTouches) {
    if (t.identifier === touchState.joyId) {
      touchState.joyId = null;
      touchState.joyThumbX = 0;
      touchState.joyThumbY = 0;
      touchState.joyVisible = false;
    }
    if (t.identifier === touchState.activeBtnTouchId) {
      touchState.activeBtn = null;
      touchState.activeBtnTouchId = null;
    }
  }
}

function drawTouchOverlay() {
  if (!isTouchDevice) return;
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const lay = getTouchLayout();
  const isActive = touchState.joyVisible;

  // ── JOYSTICK — always visible ──
  // When idle: show at default position. When active: show at floating origin.
  const joyCX = isActive ? touchState.joyOriginX : lay.joyCX;
  const joyCY = isActive ? touchState.joyOriginY : lay.joyCY;
  const joyAlpha = isActive ? 1.0 : 0.55; // visible even when idle

  ctx.save();

  // Outer glow
  ctx.globalAlpha = joyAlpha * 0.15;
  const joyGlow = ctx.createRadialGradient(joyCX, joyCY, lay.joyR * 0.4, joyCX, joyCY, lay.joyR * 1.35);
  joyGlow.addColorStop(0, "rgba(116, 216, 255, 0.25)");
  joyGlow.addColorStop(1, "rgba(116, 216, 255, 0)");
  ctx.fillStyle = joyGlow;
  ctx.beginPath(); ctx.arc(joyCX, joyCY, lay.joyR * 1.35, 0, Math.PI * 2); ctx.fill();

  // Base circle fill
  ctx.globalAlpha = joyAlpha * 0.35;
  ctx.fillStyle = "rgba(6, 18, 26, 0.92)";
  ctx.beginPath(); ctx.arc(joyCX, joyCY, lay.joyR, 0, Math.PI * 2); ctx.fill();

  // Outer ring
  ctx.globalAlpha = joyAlpha * 0.6;
  ctx.strokeStyle = "#74d8ff";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(joyCX, joyCY, lay.joyR, 0, Math.PI * 2); ctx.stroke();

  // Cardinal direction ticks
  ctx.globalAlpha = joyAlpha * 0.35;
  ctx.strokeStyle = "#74d8ff";
  ctx.lineWidth = 1.5;
  const tickLen = lay.joyR * 0.18;
  for (let i = 0; i < 4; i++) {
    const a = (Math.PI / 2) * i;
    const inner = lay.joyR * 0.7;
    const outer = inner + tickLen;
    ctx.beginPath();
    ctx.moveTo(joyCX + Math.cos(a) * inner, joyCY + Math.sin(a) * inner);
    ctx.lineTo(joyCX + Math.cos(a) * outer, joyCY + Math.sin(a) * outer);
    ctx.stroke();
  }

  // Crosshair lines (subtle)
  ctx.globalAlpha = joyAlpha * 0.12;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(joyCX - lay.joyR * 0.55, joyCY); ctx.lineTo(joyCX + lay.joyR * 0.55, joyCY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(joyCX, joyCY - lay.joyR * 0.55); ctx.lineTo(joyCX, joyCY + lay.joyR * 0.55);
  ctx.stroke();

  // Thumb stick
  const thumbX = joyCX + touchState.joyThumbX * lay.joyR;
  const thumbY = joyCY + touchState.joyThumbY * lay.joyR;

  // Thumb shadow
  ctx.globalAlpha = joyAlpha * 0.25;
  ctx.fillStyle = "#000";
  ctx.beginPath(); ctx.arc(thumbX + 1, thumbY + 2, lay.joyThumbR, 0, Math.PI * 2); ctx.fill();

  // Thumb body
  ctx.globalAlpha = joyAlpha * (isActive ? 0.85 : 0.5);
  const thumbGrad = ctx.createRadialGradient(thumbX - lay.joyThumbR * 0.3, thumbY - lay.joyThumbR * 0.3, 0, thumbX, thumbY, lay.joyThumbR);
  thumbGrad.addColorStop(0, isActive ? "#b8f0ff" : "#8ad4ee");
  thumbGrad.addColorStop(1, isActive ? "#5cc4e8" : "#4a9ab8");
  ctx.fillStyle = thumbGrad;
  ctx.beginPath(); ctx.arc(thumbX, thumbY, lay.joyThumbR, 0, Math.PI * 2); ctx.fill();

  // Thumb ring
  ctx.globalAlpha = joyAlpha * 0.4;
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(thumbX, thumbY, lay.joyThumbR, 0, Math.PI * 2); ctx.stroke();

  // Thumb inner highlight
  ctx.globalAlpha = joyAlpha * 0.35;
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(thumbX - lay.joyThumbR * 0.22, thumbY - lay.joyThumbR * 0.25, lay.joyThumbR * 0.3, 0, Math.PI * 2); ctx.fill();

  ctx.restore();

  // ── ACTION BUTTONS — right side ──
  for (const btn of lay.buttons) {
    const pressed = touchState.activeBtn === btn.id;
    ctx.save();

    if (btn.shape === "pill") {
      const r = btn.h / 2; // pill corner radius

      // Button background
      ctx.globalAlpha = pressed ? 0.75 : 0.5;
      ctx.fillStyle = "rgba(6, 18, 26, 0.92)";
      roundRect(ctx, btn.x, btn.y, btn.w, btn.h, r);
      ctx.fill();

      // Colored left accent bar
      ctx.globalAlpha = pressed ? 0.9 : 0.65;
      ctx.fillStyle = btn.color;
      roundRect(ctx, btn.x, btn.y, 4, btn.h, 2);
      ctx.fill();

      // Border
      ctx.globalAlpha = pressed ? 0.85 : 0.5;
      ctx.strokeStyle = btn.color;
      ctx.lineWidth = pressed ? 2 : 1.2;
      roundRect(ctx, btn.x, btn.y, btn.w, btn.h, r);
      ctx.stroke();

      // Inner glow when pressed
      if (pressed) {
        ctx.globalAlpha = 0.15;
        ctx.fillStyle = btn.color;
        roundRect(ctx, btn.x, btn.y, btn.w, btn.h, r);
        ctx.fill();
      }

      // Label text
      ctx.globalAlpha = pressed ? 1.0 : 0.85;
      ctx.fillStyle = btn.color;
      ctx.font = `bold ${Math.max(11, btn.h * 0.42)}px "Avenir Next","Segoe UI",sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 0.5);

    } else if (btn.shape === "circle") {
      const r = btn.r;
      ctx.globalAlpha = 0.15;
      ctx.fillStyle = "#000";
      ctx.beginPath(); ctx.arc(btn.cx + 1, btn.cy + 2, r, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = pressed ? 0.6 : 0.28;
      ctx.fillStyle = "rgba(14, 32, 42, 0.95)";
      ctx.beginPath(); ctx.arc(btn.cx, btn.cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = pressed ? 0.8 : 0.45;
      ctx.strokeStyle = btn.color;
      ctx.lineWidth = pressed ? 2.5 : 1.5;
      ctx.beginPath(); ctx.arc(btn.cx, btn.cy, r, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = pressed ? 0.95 : 0.75;
      ctx.fillStyle = btn.color;
      ctx.font = `bold ${Math.max(9, r * 0.52)}px "Avenir Next",sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(btn.label, btn.cx, btn.cy + 0.5);

    } else {
      // rect fallback
      ctx.globalAlpha = pressed ? 0.65 : 0.35;
      ctx.fillStyle = "rgba(8, 20, 28, 0.85)";
      roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 8);
      ctx.fill();
      ctx.strokeStyle = btn.color;
      ctx.lineWidth = pressed ? 2.5 : 1.5;
      roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 8);
      ctx.stroke();
      ctx.globalAlpha = pressed ? 0.9 : 0.7;
      ctx.fillStyle = btn.color;
      ctx.font = `bold ${Math.max(11, btn.h * 0.38)}px "Avenir Next",sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2);
    }

    ctx.restore();
  }
}

// ═══════════════════════════════════════════
//  8-BIT SFX (unchanged)
// ═══════════════════════════════════════════
function ensureSfxGain(){if(!audioState.context||!audioState.masterGain)return null;if(!audioState.sfxGain){audioState.sfxGain=audioState.context.createGain();audioState.sfxGain.gain.value=0.55;audioState.sfxGain.connect(audioState.context.destination);}return audioState.sfxGain;}

function playSfx(type){const sfx=ensureSfxGain();if(!sfx||!audioState.enabled)return;const ac=audioState.context,now=ac.currentTime;
switch(type){
case "hit":{const o=ac.createOscillator(),g=ac.createGain();o.type="square";o.frequency.setValueAtTime(260,now);o.frequency.exponentialRampToValueAtTime(45,now+0.18);g.gain.setValueAtTime(0.6,now);g.gain.exponentialRampToValueAtTime(0.001,now+0.2);o.connect(g);g.connect(sfx);o.start(now);o.stop(now+0.22);const b=ac.createBuffer(1,ac.sampleRate*0.15,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const n=ac.createBufferSource();n.buffer=b;const ng=ac.createGain();ng.gain.setValueAtTime(0.5,now);ng.gain.exponentialRampToValueAtTime(0.001,now+0.15);n.connect(ng);ng.connect(sfx);n.start(now);n.stop(now+0.16);break;}
case "missile":{const o=ac.createOscillator(),g=ac.createGain();o.type="sawtooth";o.frequency.setValueAtTime(200,now);o.frequency.exponentialRampToValueAtTime(1100,now+0.3);o.frequency.exponentialRampToValueAtTime(500,now+0.5);g.gain.setValueAtTime(0.4,now);g.gain.linearRampToValueAtTime(0.5,now+0.12);g.gain.exponentialRampToValueAtTime(0.001,now+0.52);o.connect(g);g.connect(sfx);o.start(now);o.stop(now+0.54);break;}
case "shell":{const o=ac.createOscillator(),g=ac.createGain();o.type="square";o.frequency.setValueAtTime(520,now);o.frequency.exponentialRampToValueAtTime(100,now+0.09);g.gain.setValueAtTime(0.55,now);g.gain.exponentialRampToValueAtTime(0.001,now+0.11);o.connect(g);g.connect(sfx);o.start(now);o.stop(now+0.13);break;}
case "pickup":{[0,0.06,0.12,0.18].forEach((t,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type="square";o.frequency.setValueAtTime([523,659,784,1047][i],now+t);g.gain.setValueAtTime(0.35,now+t);g.gain.exponentialRampToValueAtTime(0.001,now+t+0.14);o.connect(g);g.connect(sfx);o.start(now+t);o.stop(now+t+0.16);});break;}
case "toll":{[0,0.09,0.18].forEach((t,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type="triangle";o.frequency.setValueAtTime([880,1175,1320][i],now+t);g.gain.setValueAtTime(0.4,now+t);g.gain.exponentialRampToValueAtTime(0.001,now+t+0.2);o.connect(g);g.connect(sfx);o.start(now+t);o.stop(now+t+0.22);});break;}
case "scrape":{const o=ac.createOscillator(),g=ac.createGain();o.type="sawtooth";o.frequency.setValueAtTime(90,now);o.frequency.linearRampToValueAtTime(55,now+0.25);g.gain.setValueAtTime(0.35,now);g.gain.exponentialRampToValueAtTime(0.001,now+0.28);o.connect(g);g.connect(sfx);o.start(now);o.stop(now+0.3);break;}
case "nearmiss":{const o=ac.createOscillator(),g=ac.createGain();o.type="sawtooth";o.frequency.setValueAtTime(1400,now);o.frequency.exponentialRampToValueAtTime(180,now+0.18);g.gain.setValueAtTime(0.3,now);g.gain.exponentialRampToValueAtTime(0.001,now+0.2);o.connect(g);g.connect(sfx);o.start(now);o.stop(now+0.22);break;}
case "cargo":{[0,0.1,0.2,0.35,0.5].forEach((t,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type="square";o.frequency.setValueAtTime([392,494,588,784,1047][i],now+t);g.gain.setValueAtTime(0.35,now+t);g.gain.exponentialRampToValueAtTime(0.001,now+t+0.25);o.connect(g);g.connect(sfx);o.start(now+t);o.stop(now+t+0.27);});break;}
case "phase":{const o=ac.createOscillator(),g=ac.createGain();o.type="triangle";o.frequency.setValueAtTime(330,now);o.frequency.exponentialRampToValueAtTime(990,now+0.22);o.frequency.exponentialRampToValueAtTime(660,now+0.4);g.gain.setValueAtTime(0.38,now);g.gain.exponentialRampToValueAtTime(0.001,now+0.42);o.connect(g);g.connect(sfx);o.start(now);o.stop(now+0.44);break;}
case "gps":{const o=ac.createOscillator(),g=ac.createGain();o.type="sine";o.frequency.setValueAtTime(1200,now);o.frequency.setValueAtTime(880,now+0.05);g.gain.setValueAtTime(0.3,now);g.gain.exponentialRampToValueAtTime(0.001,now+0.12);o.connect(g);g.connect(sfx);o.start(now);o.stop(now+0.14);break;}
case "explosion":{const b=ac.createBuffer(1,ac.sampleRate*0.45,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const n=ac.createBufferSource();n.buffer=b;const ng=ac.createGain();ng.gain.setValueAtTime(0.65,now);ng.gain.exponentialRampToValueAtTime(0.001,now+0.45);const f=ac.createBiquadFilter();f.type="lowpass";f.frequency.setValueAtTime(900,now);f.frequency.exponentialRampToValueAtTime(60,now+0.4);n.connect(f);f.connect(ng);ng.connect(sfx);n.start(now);n.stop(now+0.46);const o=ac.createOscillator(),g=ac.createGain();o.type="sine";o.frequency.setValueAtTime(90,now);o.frequency.exponentialRampToValueAtTime(25,now+0.3);g.gain.setValueAtTime(0.6,now);g.gain.exponentialRampToValueAtTime(0.001,now+0.35);o.connect(g);g.connect(sfx);o.start(now);o.stop(now+0.37);break;}
case "alert":{[0,0.12,0.24].forEach(t=>{const o=ac.createOscillator(),g=ac.createGain();o.type="square";o.frequency.setValueAtTime(880,now+t);g.gain.setValueAtTime(0.25,now+t);g.gain.exponentialRampToValueAtTime(0.001,now+t+0.08);o.connect(g);g.connect(sfx);o.start(now+t);o.stop(now+t+0.1);});break;}
case "lowHull":{[0,0.2,0.4].forEach(t=>{const o=ac.createOscillator(),g=ac.createGain();o.type="square";o.frequency.setValueAtTime(440,now+t);o.frequency.setValueAtTime(330,now+t+0.08);g.gain.setValueAtTime(0.3,now+t);g.gain.exponentialRampToValueAtTime(0.001,now+t+0.15);o.connect(g);g.connect(sfx);o.start(now+t);o.stop(now+t+0.17);});break;}
case "denied":{[0,0.1].forEach(t=>{const o=ac.createOscillator(),g=ac.createGain();o.type="square";o.frequency.setValueAtTime(200,now+t);o.frequency.exponentialRampToValueAtTime(120,now+t+0.12);g.gain.setValueAtTime(0.3,now+t);g.gain.exponentialRampToValueAtTime(0.001,now+t+0.14);o.connect(g);g.connect(sfx);o.start(now+t);o.stop(now+t+0.16);});break;}
case "surrender":{[0,0.15,0.3].forEach((t,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type="triangle";o.frequency.setValueAtTime([440,330,220][i],now+t);g.gain.setValueAtTime(0.3,now+t);g.gain.exponentialRampToValueAtTime(0.001,now+t+0.2);o.connect(g);g.connect(sfx);o.start(now+t);o.stop(now+t+0.22);});break;}
}}

// ═══════════════════════════════════════════

function buildState() {
  const factions = FACTION_TEMPLATES.map(t=>{const b=routeOffset(t.boothProgress,t.boothLateral);return{...t,booth:b,ceasefireUntil:0};});
  const factionById = Object.fromEntries(factions.map(f=>[f.id,f]));
  const spawn = routeOffset(0.01,0);
  const s = {
    active:false,overlayVisible:true,gameOver:false,victory:false,
    time:0,score:0,credits:500000,threatLevel:"Low",phase:"loading",
    loadProgress:0,passageProgress:0,surrenderCount:0,
    camera:{x:spawn.x,y:spawn.y,shake:0},
    damageFlash:0,gpsOn:true,gpsCooldown:0,tollCooldown:0,
    blockadeGraceUntil:0,lastBankHitAt:-99,lastNearMissAt:-99,lastLowHullAt:-99,
    log:[],particles:[],projectiles:[],
    tutorial:{gpsPrompted:false,tollPrompted:false},
    caches:CACHE_TEMPLATES.map((t,i)=>{const p=routeOffset(t.progress,t.lateral);return{id:`cache-${i}`,x:p.x,y:p.y,radius:18,reward:t.reward,collected:false};}),
    factions,factionById,enemies:buildEnemies(),
    player:{x:spawn.x,y:spawn.y,angle:routeFrameAt(0.01).angle,speed:0,throttle:0,vx:0,vy:0,hull:100,cargo:0,routeProgress:0.01,wakeTimer:0},
  };
  registerMessage(s,"Briefing","Ease into Kharg Island and hold inside the blue ring to load crude.");
  registerMessage(s,"Intel","GPS off slows you down and missiles still track — use stealth tactically.");
  registerMessage(s,"Economy","Tolls cost $1.5M–$2.5M. You can only afford 2 of 3.");
  syncHud(s);
  return s;
}

function buildEnemies(){return[
  createEnemy({id:"aster-patrol-1",faction:"aster",label:"Aster Patrol",drawType:"patrol",progress:0.28,lateral:-35,detectRange:275,fireRange:300,weapon:"shell",fireRate:2.2,damage:8,mobile:true,patrol:[[0.24,-40],[0.34,48]],maxSpeed:96,radius:16}),
  createEnemy({id:"aster-gun-1",faction:"aster",label:"Aster Coastal Gun",drawType:"gun",progress:0.31,lateral:-195,detectRange:310,fireRange:340,weapon:"shell",fireRate:2.9,damage:10,mobile:false,radius:18}),
  createEnemy({id:"aster-patrol-2",faction:"aster",label:"Aster Scout",drawType:"patrol",progress:0.35,lateral:50,detectRange:260,fireRange:280,weapon:"shell",fireRate:2.0,damage:7,mobile:true,patrol:[[0.32,55],[0.38,-30]],maxSpeed:100,radius:14}),
  createEnemy({id:"aster-missile-1",faction:"aster",label:"Aster Missile Frigate",drawType:"frigate",progress:0.38,lateral:74,detectRange:380,fireRange:520,weapon:"missile",fireRate:4.8,damage:18,mobile:true,patrol:[[0.36,80],[0.42,32]],maxSpeed:70,radius:18}),
  createEnemy({id:"crimson-patrol-1",faction:"crimson",label:"Crimson Interceptor",drawType:"patrol",progress:0.48,lateral:36,detectRange:290,fireRange:300,weapon:"shell",fireRate:2.0,damage:8,mobile:true,patrol:[[0.45,52],[0.55,-40]],maxSpeed:102,radius:15}),
  createEnemy({id:"crimson-gun-1",faction:"crimson",label:"Crimson Artillery",drawType:"battery",progress:0.52,lateral:202,detectRange:330,fireRange:360,weapon:"shell",fireRate:2.5,damage:11,mobile:false,radius:19}),
  createEnemy({id:"crimson-patrol-2",faction:"crimson",label:"Crimson Raider",drawType:"patrol",progress:0.56,lateral:-42,detectRange:280,fireRange:290,weapon:"shell",fireRate:1.9,damage:9,mobile:true,patrol:[[0.53,-50],[0.60,44]],maxSpeed:105,radius:15}),
  createEnemy({id:"crimson-missile-1",faction:"crimson",label:"Crimson Missile Truck",drawType:"battery",progress:0.60,lateral:-214,detectRange:400,fireRange:560,weapon:"missile",fireRate:5.0,damage:20,mobile:false,radius:17}),
  createEnemy({id:"saffron-patrol-1",faction:"saffron",label:"Saffron Raider",drawType:"patrol",progress:0.68,lateral:-32,detectRange:300,fireRange:300,weapon:"shell",fireRate:1.8,damage:9,mobile:true,patrol:[[0.65,-38],[0.74,46]],maxSpeed:108,radius:15}),
  createEnemy({id:"saffron-gun-1",faction:"saffron",label:"Saffron Shore Battery",drawType:"gun",progress:0.73,lateral:-208,detectRange:320,fireRange:348,weapon:"shell",fireRate:2.2,damage:10,mobile:false,radius:18}),
  createEnemy({id:"saffron-patrol-2",faction:"saffron",label:"Saffron Stalker",drawType:"patrol",progress:0.78,lateral:48,detectRange:290,fireRange:300,weapon:"shell",fireRate:2.0,damage:9,mobile:true,patrol:[[0.75,52],[0.82,-36]],maxSpeed:104,radius:15}),
  createEnemy({id:"saffron-frigate-1",faction:"saffron",label:"Saffron Blockade Frigate",drawType:"frigate",progress:0.83,lateral:82,detectRange:400,fireRange:560,weapon:"missile",fireRate:4.6,damage:19,mobile:true,patrol:[[0.80,76],[0.88,-18]],maxSpeed:72,radius:19}),
];}

function createEnemy(c){const o=routeOffset(c.progress,c.lateral);return{...c,x:o.x,y:o.y,homeX:o.x,homeY:o.y,angle:o.angle,speed:0,alert:0,nextFireAt:0,waypointIndex:0,wakeTimer:0,lastAlertMessageAt:-99};}

// ═══ ROUTE MATH ═══
function buildRouteMeta(){let tot=0;const segs=[];for(let i=0;i<ROUTE_NODES.length-1;i++){const s=ROUTE_NODES[i],e=ROUTE_NODES[i+1],l=Math.hypot(e.x-s.x,e.y-s.y);segs.push({start:s,end:e,length:l,accumulated:tot});tot+=l;}return{totalLength:tot,segments:segs};}
function routeFrameAt(p){const t=clamp(p,0,1)*routeMeta.totalLength;const s=routeMeta.segments.find(s=>t<=s.accumulated+s.length)??routeMeta.segments.at(-1);const l=clamp((t-s.accumulated)/s.length,0,1);const x=lerp(s.start.x,s.end.x,l),y=lerp(s.start.y,s.end.y,l),w=lerp(s.start.width,s.end.width,l),a=Math.atan2(s.end.y-s.start.y,s.end.x-s.start.x);return{x,y,width:w,angle:a,nx:-Math.sin(a),ny:Math.cos(a)};}
function routeOffset(p,lat){const f=routeFrameAt(p);return{x:f.x+f.nx*lat,y:f.y+f.ny*lat,angle:f.angle};}
function closestPointOnRoute(x,y){let best=null;for(const s of routeMeta.segments){const dx=s.end.x-s.start.x,dy=s.end.y-s.start.y,dn=dx*dx+dy*dy;const t=clamp(((x-s.start.x)*dx+(y-s.start.y)*dy)/dn,0,1);const px=s.start.x+dx*t,py=s.start.y+dy*t,d=Math.hypot(x-px,y-py);if(!best||d<best.distance)best={x:px,y:py,distance:d,width:lerp(s.start.width,s.end.width,t),progress:(s.accumulated+s.length*t)/routeMeta.totalLength,angle:Math.atan2(dy,dx)};}return best;}

function registerMessage(s,title,text){s.log.unshift({id:`${s.time.toFixed(2)}-${Math.random().toString(36).slice(2,7)}`,title,text});s.log=s.log.slice(0,6);syncEventFeed(s);}
function syncEventFeed(s){eventFeed.innerHTML=s.log.map(e=>`<div class="event-row"><strong>${e.title}</strong><span>${e.text}</span></div>`).join("");}

function startMission(){initAudioFromGesture();state=buildState();state.active=true;state.overlayVisible=false;hideOverlay();}
function hideOverlay(){overlay.classList.remove("visible");}
function showOverlay(t,b,btn){overlayTitle.textContent=t;overlayBody.textContent=b;overlayButton.textContent=btn;overlay.classList.add("visible");state.overlayVisible=true;}

function endMission(victory){
  state.active=false;state.gameOver=true;state.victory=victory;
  if(victory){playSfx("cargo");showOverlay("Cargo Delivered","You slipped through the Strait of Hormuz and delivered crude to Ningbo Port, China.","Run It Again");}
  else showOverlay("Tanker Lost","The blockade closed around you. Try a different strategy.","Retry Mission");
}

// ═══ SURRENDER MODE ═══
function trySurrender(){
  if(!state.active||state.phase==="loading") return;
  playSfx("surrender");
  state.player.cargo=0;
  state.credits=Math.max(0,state.credits-300000);
  state.phase="loading";
  state.loadProgress=0;
  state.surrenderCount++;
  state.projectiles=[];
  for(const e of state.enemies){e.alert=0;e.nextFireAt=state.time+5;}
  const spawn=routeOffset(0.02,0);
  state.player.x=spawn.x;state.player.y=spawn.y;state.player.angle=spawn.angle;
  state.player.speed=0;state.player.routeProgress=0.02;
  state.camera.x=spawn.x;state.camera.y=spawn.y;
  registerMessage(state,"Surrender","White flag raised. Cargo jettisoned. Return to Kharg Island to reload. (-$300K penalty)");
}

function resizeCanvas(){const r=canvas.getBoundingClientRect();const d=Math.max(1,window.devicePixelRatio||1);canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);}

function getInput(){
  const jx=touchState.joyThumbX, jy=touchState.joyThumbY;
  return{
    left:keys.left||virtualInput.left||jx<-0.2,
    right:keys.right||virtualInput.right||jx>0.2,
    forward:keys.forward||virtualInput.forward||jy<-0.15,
    reverse:keys.reverse||virtualInput.reverse||jy>0.35,
    brake:keys.brake,
    steerAmount:Math.abs(jx)>0.2?jx:0,
    throttleAmount:Math.abs(jy)>0.15?-jy:0,
  };
}

function toggleGps(){
  if(state.gpsCooldown>0||!state.active)return;
  state.gpsOn=!state.gpsOn;state.gpsCooldown=0.45;playSfx("gps");
  if(!state.gpsOn)for(const e of state.enemies)if(e.weapon==="shell")e.alert*=0.6;
  registerMessage(state,state.gpsOn?"GPS Online":"GPS Silent",
    state.gpsOn?"Navigation back — full speed restored.":"Stealth mode: slower speed, reduced earnings. Missiles still track you.");
}

function toggleMusic(){audioState.enabled=!audioState.enabled;updateMusicGain();syncHud(state);}

function tryPayToll(){
  if(!state.active||state.tollCooldown>0)return;
  const f=getNearbyTollFaction();state.tollCooldown=0.35;
  if(!f){registerMessage(state,"Toll","No toll broker nearby.");return;}
  if(state.time<f.ceasefireUntil-1){registerMessage(state,"Toll",`${f.name} already granted passage.`);return;}
  if(state.credits<f.tollCost){playSfx("denied");registerMessage(state,"Toll",`${f.name} demands ${formatCredits(f.tollCost)}. You have ${formatCredits(state.credits)}.`);return;}
  state.credits-=f.tollCost;f.ceasefireUntil=state.time+f.ceasefireDuration;state.score+=40;playSfx("toll");
  registerMessage(state,"Safe Passage",`${f.name} stands down for ${f.ceasefireDuration}s. Cost: ${formatCredits(f.tollCost)}.`);
}

function getNearbyTollFaction(s=state){const{x,y}=s.player;return s.factions.find(f=>Math.hypot(f.booth.x-x,f.booth.y-y)<110)??null;}
function getEnemySafetyStatus(e,s){const f=s.factionById[e.faction];if(s.time<f.ceasefireUntil)return"ceasefire";if(s.credits>=f.tollCost)return"affordable";return"hostile";}

// ═══ GAME LOOP ═══
function frame(ts){if(!lastFrameTime)lastFrameTime=ts;const dt=Math.min(0.033,(ts-lastFrameTime)/1000);lastFrameTime=ts;if(state.active)update(dt);updateMusic();render();requestAnimationFrame(frame);}

function update(dt){
  state.time+=dt;state.gpsCooldown=Math.max(0,state.gpsCooldown-dt);state.tollCooldown=Math.max(0,state.tollCooldown-dt);state.damageFlash=Math.max(0,state.damageFlash-dt*1.7);
  updatePlayer(dt);updateMission(dt);updateTutorials();updateCaches();updateEnemies(dt);updateProjectiles(dt);updateParticles(dt);updateCamera(dt);syncHud(state);
  if(state.player.hull<30&&state.player.hull>0&&state.time>state.lastLowHullAt+4){state.lastLowHullAt=state.time;playSfx("lowHull");}
  if(state.player.hull<=0&&!state.gameOver)endMission(false);
}

function updatePlayer(dt){
  const input=getInput();const p=state.player;
  const maxSpd = state.gpsOn ? 128 : 78;
  const thrustMul = state.gpsOn ? 58 : 38;

  let throttleTarget;
  if(input.throttleAmount!==0)throttleTarget=input.throttleAmount>0?input.throttleAmount:input.throttleAmount*0.72;
  else throttleTarget=input.forward?1:input.reverse?-0.72:0;
  p.throttle+=(throttleTarget-p.throttle)*Math.min(1,dt*3.4);
  p.speed+=p.throttle*thrustMul*dt;
  const drag=input.brake?3.5:0.8;
  p.speed*=Math.max(0,1-drag*dt);
  p.speed=clamp(p.speed,-36,maxSpd);

  let steer;if(input.steerAmount!==0)steer=input.steerAmount;else steer=(input.right?1:0)-(input.left?1:0);
  const sf=(0.5+Math.min(1,Math.abs(p.speed)/90))*1.4;
  p.angle+=steer*dt*sf*(p.speed>=0?1:-0.55);
  const cur=sampleCurrent(p.routeProgress);
  p.vx=Math.cos(p.angle)*p.speed+cur.x;p.vy=Math.sin(p.angle)*p.speed+cur.y;
  p.x=clamp(p.x+p.vx*dt,0,WORLD.width);p.y=clamp(p.y+p.vy*dt,0,WORLD.height);
  const ri=closestPointOnRoute(p.x,p.y);p.routeProgress=ri.progress;state.passageProgress=p.routeProgress;
  const safe=ri.width*0.5-22;
  if(ri.distance>safe){
    const nx=ri.distance?(p.x-ri.x)/ri.distance:0,ny=ri.distance?(p.y-ri.y)/ri.distance:0;
    const ov=ri.distance-safe;p.x-=nx*ov*0.18;p.y-=ny*ov*0.18;
    p.speed*=Math.max(0.44,1-dt*2.8);p.hull=clamp(p.hull-ov*dt*1.6,0,100);
    state.camera.shake=Math.min(18,state.camera.shake+ov*0.07);state.damageFlash=Math.min(0.6,state.damageFlash+ov*0.005);
    if(state.time>state.lastBankHitAt+1.8){state.lastBankHitAt=state.time;playSfx("scrape");registerMessage(state,"Hull Scrape","Stay in the deep channel.");}
  }
  p.wakeTimer+=dt*Math.max(0.4,Math.abs(p.speed)/36);
  if(p.wakeTimer>0.08){p.wakeTimer=0;spawnWake(p);}
}

function sampleCurrent(pr){const ph=pr*Math.PI*5;return{x:Math.cos(ph)*2,y:Math.sin(ph*0.7)*1.8};}

function updateMission(dt){
  const p=state.player;
  const srcD=Math.hypot(p.x-PORTS.source.x,p.y-PORTS.source.y);
  const entD=Math.hypot(p.x-PORTS.entry.x,p.y-PORTS.entry.y);
  const dstD=Math.hypot(p.x-PORTS.destination.x,p.y-PORTS.destination.y);
  if(state.phase==="loading"){
    if(srcD<PORTS.source.radius&&Math.abs(p.speed)<16){
      state.loadProgress=clamp(state.loadProgress+dt/2.7,0,1);
      if(state.loadProgress>=1){p.cargo=100;state.credits+=1500000;state.score+=120;state.phase="entry";playSfx("cargo");registerMessage(state,"Cargo Secure","Crude loaded (+$1.5M). Head for the Strait of Hormuz.");}
    }else state.loadProgress=Math.max(0,state.loadProgress-dt*0.35);
  }else if(state.phase==="entry"&&entD<PORTS.entry.radius){
    state.phase="blockade";state.blockadeGraceUntil=state.time+6;state.credits+=400000;state.score+=90;playSfx("phase");
    registerMessage(state,"Strait Entered","Inside the Strait of Hormuz (+$0.4M). Grace window active.");
  }else if(state.phase==="blockade"&&p.routeProgress>0.92){
    state.phase="delivery";playSfx("phase");registerMessage(state,"Clear Water","Past the last blockade. Head for Ningbo Port.");
  }else if(state.phase==="delivery"&&dstD<PORTS.destination.radius&&Math.abs(p.speed)<20){
    state.score+=Math.round(p.hull*2.4)+Math.round(state.credits/10000);endMission(true);
  }
  if(state.phase==="blockade"){const fires=state.projectiles.filter(p=>p.enemy).length;const al=state.enemies.filter(e=>e.alert>0.35).length;const ct=al+fires*0.65;state.threatLevel=ct>8?"Critical":ct>5?"Hot":ct>2?"Guarded":"Low";}
  else state.threatLevel=state.phase==="delivery"?"Fading":"Low";
}

function updateTutorials(){
  if(state.phase==="blockade"&&!state.tutorial.gpsPrompted&&state.player.routeProgress>0.22){state.tutorial.gpsPrompted=true;registerMessage(state,"Stealth Warning","GPS off slows you to 60% speed. Missiles and frigates still detect you. Use it tactically, not permanently.");}
  if(state.phase==="blockade"&&!state.tutorial.tollPrompted&&getNearbyTollFaction(state)){state.tutorial.tollPrompted=true;registerMessage(state,"Toll Broker",isTouchDevice?"Tap TOLL button to buy safe passage.":"Press T near the toll circle for safe passage.");}
}

function updateCaches(){
  for(const c of state.caches){
    if(c.collected)continue;
    if(Math.hypot(c.x-state.player.x,c.y-state.player.y)<c.radius+18){
      c.collected=true;
      const reward = state.gpsOn ? c.reward : Math.round(c.reward * 0.4);
      state.credits+=reward;state.score+=Math.round(reward/1000);playSfx("pickup");
      registerMessage(state,"Trade Cache",`Recovered ${formatCredits(reward)} in credits.${state.gpsOn?"":""}`);
    }
  }
}

// ═══════════════════════════════════════════
//  ENEMY AI
// ═══════════════════════════════════════════
function updateEnemies(dt){
  const p=state.player;
  const blockadeLive=state.phase==="blockade"||state.phase==="delivery";
  const graceActive=state.time<state.blockadeGraceUntil;

  for(const e of state.enemies){
    const f=state.factionById[e.faction];
    const dist=Math.hypot(e.x-p.x,e.y-p.y);
    const isMissile = e.weapon === "missile";

    let sig, spdFactor, fireCtrl, alertThresh;
    if (state.gpsOn) {
      sig = 1.18;
      spdFactor = 0.74 + Math.abs(p.speed) / 85;
      fireCtrl = 1;
      alertThresh = 0.38;
    } else {
      if (isMissile) {
        sig = 1.35;
        spdFactor = 0.9 + Math.abs(p.speed) / 70;
        fireCtrl = 0.95;
        alertThresh = 0.32;
      } else if (!e.mobile) {
        sig = 0.65;
        spdFactor = 0.6 + Math.abs(p.speed) / 120;
        fireCtrl = 0.7;
        alertThresh = 0.55;
      } else {
        sig = 0.7;
        spdFactor = 0.65 + Math.abs(p.speed) / 100;
        fireCtrl = 0.72;
        alertThresh = 0.58;
      }
    }

    const ceasefire=state.time<f.ceasefireUntil;
    const sector=p.routeProgress>e.progress-0.11&&p.routeProgress<e.progress+0.2;
    const hostile=blockadeLive&&!graceActive&&sector;

    if(hostile&&!ceasefire&&dist<e.detectRange*sig*spdFactor){
      const prev=e.alert;
      const alertGain = isMissile ? (state.gpsOn ? 1.2 : 1.0) : (state.gpsOn ? 1.2 : 0.6);
      e.alert=Math.min(1.5,e.alert+dt*alertGain);
      if(prev<0.4&&e.alert>=0.4&&state.time>e.lastAlertMessageAt+5){e.lastAlertMessageAt=state.time;playSfx("alert");registerMessage(state,"Detected",`${e.label} has spotted your tanker!`);}
    }else{
      const alertDecay = state.gpsOn ? 0.45 : (isMissile ? 0.35 : 0.7);
      e.alert=Math.max(0,e.alert-dt*alertDecay);
    }

    if(e.mobile){
      const tp=e.alert>0.4&&hostile&&!ceasefire?{x:p.x+p.vx*0.7,y:p.y+p.vy*0.7}:getEnemyWaypoint(e);
      const ta=Math.atan2(tp.y-e.y,tp.x-e.x);
      e.angle=turnToward(e.angle,ta,dt*(e.alert>0.4?1.8:1.05));
      const spdBoost = state.gpsOn ? 1.0 : 1.35;
      const ds=e.alert>0.4&&hostile&&!ceasefire?e.maxSpeed*spdBoost:e.maxSpeed*0.56*spdBoost;
      e.speed+=(ds-e.speed)*Math.min(1,dt*1.2);
      e.x+=Math.cos(e.angle)*e.speed*dt;e.y+=Math.sin(e.angle)*e.speed*dt;
      if(e.alert<=0.4){const wp=e.patrol[e.waypointIndex];const wpos=routeOffset(wp[0],wp[1]);if(Math.hypot(wpos.x-e.x,wpos.y-e.y)<25)e.waypointIndex=(e.waypointIndex+1)%e.patrol.length;}
      e.wakeTimer+=dt*Math.max(0.4,e.speed/42);if(e.wakeTimer>0.13){e.wakeTimer=0;spawnEnemyWake(e,f.color);}
    }else if(e.alert>0.1){e.angle=turnToward(e.angle,Math.atan2(p.y-e.y,p.x-e.x),dt*1.8);}

    if(e.alert>alertThresh&&hostile&&!ceasefire&&dist<e.fireRange*fireCtrl&&state.time>e.nextFireAt){
      e.nextFireAt=state.time+e.fireRate+Math.random()*0.8;fireEnemyWeapon(e,p);
    }
  }
}

function getEnemyWaypoint(e){const w=e.patrol[e.waypointIndex];return routeOffset(w[0],w[1]);}

function fireEnemyWeapon(e,p){
  const f=state.factionById[e.faction];const lf=e.weapon==="missile"?0.55:0.36;const tx=p.x+p.vx*lf,ty=p.y+p.vy*lf;const a=Math.atan2(ty-e.y,tx-e.x);
  if(e.weapon==="missile"){state.projectiles.push({kind:"missile",x:e.x+Math.cos(a)*(e.radius+10),y:e.y+Math.sin(a)*(e.radius+10),vx:Math.cos(a)*110,vy:Math.sin(a)*110,ttl:8.5,radius:7,damage:e.damage,faction:e.faction,color:f.color,enemy:true});playSfx("missile");if(state.time>e.lastAlertMessageAt+4.2){e.lastAlertMessageAt=state.time;registerMessage(state,"Missile Lock",`${e.label} launched a guided strike.`);}return;}
  state.projectiles.push({kind:"shell",x:e.x+Math.cos(a)*(e.radius+8),y:e.y+Math.sin(a)*(e.radius+8),vx:Math.cos(a)*220,vy:Math.sin(a)*220,ttl:2.6,radius:4,damage:e.damage,faction:e.faction,color:f.color,enemy:true});playSfx("shell");
}

function updateProjectiles(dt){
  const p=state.player;const surv=[];
  for(const pr of state.projectiles){
    pr.ttl-=dt;
    if(pr.kind==="missile"){const da=Math.atan2(p.y-pr.y,p.x-pr.x);const ca=Math.atan2(pr.vy,pr.vx);const na=turnToward(ca,da,dt*2.2);const sp=clamp(Math.hypot(pr.vx,pr.vy)+dt*38,110,245);pr.vx=Math.cos(na)*sp;pr.vy=Math.sin(na)*sp;spawnTrail(pr);}
    pr.x+=pr.vx*dt;pr.y+=pr.vy*dt;
    const ri=closestPointOnRoute(pr.x,pr.y);
    if(ri.distance>ri.width*0.62||pr.ttl<=0){handleNearMiss(pr);spawnImpact(pr.x,pr.y,pr.color,pr.kind==="missile");continue;}
    if(Math.hypot(pr.x-p.x,pr.y-p.y)<pr.radius+21){p.hull=clamp(p.hull-pr.damage,0,100);state.damageFlash=Math.min(0.9,state.damageFlash+0.28);state.camera.shake=Math.min(20,state.camera.shake+pr.damage*0.4);spawnImpact(pr.x,pr.y,pr.color,true);playSfx(pr.kind==="missile"?"explosion":"hit");registerMessage(state,"Direct Hit",`${pr.damage}% hull damage from ${state.factionById[pr.faction].name}.`);continue;}
    surv.push(pr);
  }
  state.projectiles=surv;
}

function handleNearMiss(pr){
  if(state.time<state.lastNearMissAt+2.8)return;
  const d=Math.hypot(pr.x-state.player.x,pr.y-state.player.y);
  if(d<90){state.lastNearMissAt=state.time;
    const reward = state.gpsOn ? 50000 : 20000;
    state.credits+=reward;state.score+=12;playSfx("nearmiss");
    registerMessage(state,"Near Miss",`Evasive work earned ${formatCredits(reward)}.`);
  }
}

function updateParticles(dt){const s=[];for(const p of state.particles){p.life-=dt;if(p.life<=0)continue;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=0.98;p.vy*=0.98;s.push(p);}state.particles=s;}
function updateCamera(dt){const p=state.player;state.camera.x+=(p.x-state.camera.x)*Math.min(1,dt*2.8);state.camera.y+=(p.y-state.camera.y)*Math.min(1,dt*2.8);state.camera.shake=Math.max(0,state.camera.shake-dt*16);}
function spawnWake(e){const a=e.angle+Math.PI,sp=0.48;for(let i=0;i<2;i++){const off=i===0?-sp:sp;state.particles.push({x:e.x+Math.cos(a+off)*18,y:e.y+Math.sin(a+off)*18,vx:Math.cos(a+off)*(18+Math.random()*12),vy:Math.sin(a+off)*(18+Math.random()*12),life:0.7,maxLife:0.7,size:4+Math.random()*4,color:"rgba(154,236,255,0.45)"});}}
function spawnEnemyWake(e,c){const a=e.angle+Math.PI;state.particles.push({x:e.x+Math.cos(a)*15,y:e.y+Math.sin(a)*15,vx:Math.cos(a)*14,vy:Math.sin(a)*14,life:0.55,maxLife:0.55,size:3.5,color:`${c}66`});}
function spawnTrail(pr){state.particles.push({x:pr.x,y:pr.y,vx:-pr.vx*0.06,vy:-pr.vy*0.06,life:0.35,maxLife:0.35,size:4,color:"rgba(255,210,150,0.4)"});}
function spawnImpact(x,y,c,big){const n=big?14:8;for(let i=0;i<n;i++){const a=(Math.PI*2*i)/n+Math.random()*0.3,sp=(big?70:44)+Math.random()*42;state.particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:0.8+Math.random()*0.35,maxLife:1.1,size:big?5+Math.random()*6:3+Math.random()*2,color:c});}}

// ═══ RENDER ═══
function render(){
  const dpr=Math.max(1,window.devicePixelRatio||1);const w=canvas.width/dpr,h=canvas.height/dpr;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const tvw=w<700?700:920,tvh=w<700?540:620;const zoom=state.gpsOn?1:1.32;
  const scale=Math.min(w/tvw,h/tvh)*zoom;
  const sx=state.camera.shake?(Math.random()-0.5)*state.camera.shake:0;const sy=state.camera.shake?(Math.random()-0.5)*state.camera.shake:0;
  ctx.save();ctx.translate(w/2,h/2);ctx.scale(scale,scale);ctx.translate(-state.camera.x+sx,-state.camera.y+sy);
  drawWorld();drawZones();drawCachesAndBooths();drawEnemies();drawProjectiles();drawParticles();drawPlayer();drawMissionCallouts();
  ctx.restore();
  drawMinimap(w,h,dpr);drawHeadingArrow(w,dpr);drawDamageOverlay(w,h,dpr);
  if(!state.gpsOn)drawGpsFog(w,h,scale,dpr);
  // Touch overlay on top
  if(isTouchDevice&&!state.overlayVisible)drawTouchOverlay();
}

function drawWorld(){const bg=ctx.createLinearGradient(0,0,0,WORLD.height);bg.addColorStop(0,"#071720");bg.addColorStop(0.55,"#0b2027");bg.addColorStop(1,"#081116");ctx.fillStyle=bg;ctx.fillRect(-120,-120,WORLD.width+240,WORLD.height+240);for(let i=0;i<42;i++){const x=(i*137)%WORLD.width,y=(i*173)%WORLD.height,sz=80+(i%5)*20;const g=ctx.createRadialGradient(x,y,0,x,y,sz);g.addColorStop(0,"rgba(244,185,96,0.12)");g.addColorStop(1,"rgba(3,14,20,0)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,sz,0,Math.PI*2);ctx.fill();}drawRouteLayers();drawPorts();}
function drawRouteLayers(){ctx.lineCap="round";ctx.lineJoin="round";for(const s of routeMeta.segments){const w=(s.start.width+s.end.width)*0.5;strokeSeg(s,w+96,"rgba(120,233,255,0.08)");strokeSeg(s,w+48,"#0f2630");strokeSeg(s,w,"#0f4254");strokeSeg(s,w*0.68,"#12627a");strokeSeg(s,w*0.68*0.36,"rgba(183,244,255,0.18)");}ctx.setLineDash([16,24]);ctx.lineWidth=4;ctx.strokeStyle="rgba(205,244,255,0.18)";ctx.beginPath();ctx.moveTo(ROUTE_NODES[0].x,ROUTE_NODES[0].y);for(const p of ROUTE_NODES.slice(1))ctx.lineTo(p.x,p.y);ctx.stroke();ctx.setLineDash([]);}
function strokeSeg(s,w,c){ctx.beginPath();ctx.moveTo(s.start.x,s.start.y);ctx.lineTo(s.end.x,s.end.y);ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke();}
function drawPorts(){drawPort(PORTS.source,"#65c8ff",state.phase==="loading",state.loadProgress);drawBeacon(PORTS.entry,"#ffd27f",state.phase==="entry");drawPort(PORTS.destination,"#8df0c6",state.phase==="delivery",1);}
function drawPort(port,c,active,pr){ctx.save();ctx.translate(port.x,port.y);ctx.strokeStyle=`${c}55`;ctx.fillStyle="rgba(8,26,34,0.85)";ctx.lineWidth=6;ctx.beginPath();ctx.arc(0,0,port.radius,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle="rgba(173,240,255,0.18)";ctx.fillRect(-54,-26,108,52);ctx.fillStyle="rgba(245,208,128,0.36)";ctx.fillRect(-12,-26,24,52);if(active){ctx.strokeStyle=c;ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,port.radius+12,-Math.PI/2,-Math.PI/2+Math.PI*2*pr);ctx.stroke();}ctx.restore();}
function drawBeacon(port,c,active){ctx.save();ctx.translate(port.x,port.y);ctx.strokeStyle=`${c}bb`;ctx.fillStyle="rgba(7,20,26,0.78)";ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,port.radius,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(0,-30);ctx.lineTo(26,16);ctx.lineTo(-26,16);ctx.closePath();ctx.fillStyle=active?c:"rgba(255,210,127,0.3)";ctx.fill();ctx.restore();}
function drawZones(){for(const f of state.factions){const pr=clamp((f.ceasefireUntil-state.time)/f.ceasefireDuration,0,1);const r=160;const g=ctx.createRadialGradient(f.booth.x,f.booth.y,12,f.booth.x,f.booth.y,r);g.addColorStop(0,`${f.color}44`);g.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(f.booth.x,f.booth.y,r,0,Math.PI*2);ctx.fill();ctx.strokeStyle=`${f.color}${pr>0?"cc":"55"}`;ctx.lineWidth=2;ctx.setLineDash([8,10]);ctx.beginPath();ctx.arc(f.booth.x,f.booth.y,88,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);}}
function drawCachesAndBooths(){for(const c of state.caches){if(c.collected)continue;const pulse=1+Math.sin(state.time*4+c.reward)*0.08;ctx.save();ctx.translate(c.x,c.y);ctx.scale(pulse,pulse);ctx.fillStyle="rgba(255,212,123,0.24)";ctx.beginPath();ctx.arc(0,0,c.radius+8,0,Math.PI*2);ctx.fill();ctx.fillStyle="#ffd27f";ctx.beginPath();ctx.arc(0,0,c.radius,0,Math.PI*2);ctx.fill();ctx.fillStyle="#0a1c23";ctx.fillRect(-5,-10,10,20);ctx.restore();}for(const f of state.factions){ctx.save();ctx.translate(f.booth.x,f.booth.y);ctx.fillStyle=f.color;ctx.beginPath();ctx.arc(0,0,12,0,Math.PI*2);ctx.fill();ctx.strokeStyle="rgba(5,17,22,0.7)";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(0,14);ctx.stroke();ctx.restore();}}
function drawMissionCallouts(){drawWorldCallout(PORTS.source.x,PORTS.source.y-PORTS.source.radius-34,"KHARG ISLAND",state.phase==="loading"?"Stop inside ring to load oil":"Cargo source","#65c8ff",state.phase==="loading");drawWorldCallout(PORTS.entry.x,PORTS.entry.y-PORTS.entry.radius-34,"STRAIT OF HORMUZ",state.phase==="entry"?"Sail through this ring":state.phase==="loading"?"Next checkpoint":"Blockade entry","#ffd27f",state.phase==="entry");drawWorldCallout(PORTS.destination.x,PORTS.destination.y-PORTS.destination.radius-34,"NINGBO PORT, CHINA",state.phase==="delivery"?"Stop inside to deliver":"Final destination","#8df0c6",state.phase==="delivery");for(const f of state.factions){const near=Math.hypot(f.booth.x-state.player.x,f.booth.y-state.player.y)<240;if(state.phase!=="blockade"&&state.phase!=="delivery"&&!near)continue;drawWorldCallout(f.booth.x,f.booth.y-46,`${f.name.split(" ")[0].toUpperCase()} TOLL`,state.credits>=f.tollCost?`${formatCredits(f.tollCost)} safe passage`:`Need ${formatCredits(f.tollCost)}`,f.color,near);}}
function drawWorldCallout(x,y,title,sub,c,active){ctx.save();ctx.translate(x,y);ctx.font='700 12px "Avenir Next","Segoe UI",sans-serif';const tw=ctx.measureText(title).width;ctx.font='600 11px "Avenir Next","Segoe UI",sans-serif';const sw=sub?ctx.measureText(sub).width:0;const w=Math.max(tw,sw)+22,h=sub?42:24;ctx.fillStyle=active?"rgba(7,24,31,0.92)":"rgba(5,16,22,0.78)";ctx.strokeStyle=active?c:`${c}88`;ctx.lineWidth=active?2.4:1.4;roundRect(ctx,-w/2,-h/2,w,h,10);ctx.fill();ctx.stroke();ctx.fillStyle=c;ctx.font='700 12px "Avenir Next","Segoe UI",sans-serif';ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(title,0,sub?-8:0);if(sub){ctx.fillStyle="rgba(235,248,255,0.9)";ctx.font='600 11px "Avenir Next","Segoe UI",sans-serif';ctx.fillText(sub,0,9);}ctx.restore();}

function drawEnemies(){for(const e of state.enemies){const f=state.factionById[e.faction];const c=f.color;const ss=getEnemySafetyStatus(e,state);ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.angle);if(e.drawType==="gun"||e.drawType==="battery"){ctx.fillStyle="rgba(8,14,18,0.85)";ctx.beginPath();ctx.arc(0,0,e.radius+6,0,Math.PI*2);ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,e.radius,0,Math.PI*2);ctx.fill();ctx.fillStyle="#09212b";ctx.fillRect(-4,-e.radius-2,8,e.radius+14);}else{const len=e.drawType==="frigate"?42:30,w=e.drawType==="frigate"?16:12;ctx.fillStyle="rgba(7,19,24,0.55)";ctx.beginPath();ctx.ellipse(0,5,w+6,len/2.2,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(len/2,0);ctx.lineTo(-len/2,-w);ctx.lineTo(-len/2-4,0);ctx.lineTo(-len/2,w);ctx.closePath();ctx.fill();ctx.fillStyle="#0b1c24";ctx.fillRect(-4,-6,8,12);}if(e.alert>0.45){ctx.strokeStyle=`${c}99`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,e.radius+12+Math.sin(state.time*7)*2,0,Math.PI*2);ctx.stroke();}ctx.restore();if(state.gpsOn&&(state.phase==="blockade"||state.phase==="delivery"))drawSafetyIndicator(e,ss);}}
function drawSafetyIndicator(e,st){ctx.save();ctx.translate(e.x,e.y-(e.radius+28));if(st==="ceasefire"){const p=1+Math.sin(state.time*3)*0.08;ctx.scale(p,p);ctx.fillStyle="rgba(122,240,191,0.2)";ctx.beginPath();ctx.arc(0,0,14,0,Math.PI*2);ctx.fill();ctx.fillStyle="#7af0bf";ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(8,-5);ctx.lineTo(8,3);ctx.quadraticCurveTo(0,12,0,12);ctx.quadraticCurveTo(0,12,-8,3);ctx.lineTo(-8,-5);ctx.closePath();ctx.fill();ctx.strokeStyle="#041017";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-3,1);ctx.lineTo(-1,4);ctx.lineTo(4,-3);ctx.stroke();}else if(st==="affordable"){const p=1+Math.sin(state.time*2.5+1)*0.06;ctx.scale(p,p);ctx.fillStyle="rgba(255,211,110,0.18)";ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);ctx.fill();ctx.fillStyle="#ffd36e";ctx.beginPath();ctx.arc(0,0,9,0,Math.PI*2);ctx.fill();ctx.fillStyle="#041017";ctx.font='bold 11px "Avenir Next",sans-serif';ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("$",0,0.5);}else{const p=1+Math.sin(state.time*5)*0.1;ctx.scale(p,p);ctx.fillStyle="rgba(255,129,110,0.2)";ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);ctx.fill();ctx.fillStyle="#ff816e";ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(8,0);ctx.lineTo(0,9);ctx.lineTo(-8,0);ctx.closePath();ctx.fill();ctx.fillStyle="#041017";ctx.font='bold 10px "Avenir Next",sans-serif';ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("!",0,0.5);}ctx.restore();}

function drawProjectiles(){for(const p of state.projectiles){ctx.save();ctx.translate(p.x,p.y);ctx.fillStyle=p.color;ctx.strokeStyle=`${p.color}55`;ctx.lineWidth=p.kind==="missile"?3:2;ctx.beginPath();ctx.arc(0,0,p.radius,0,Math.PI*2);ctx.fill();if(p.kind==="missile"){ctx.beginPath();ctx.moveTo(-10,0);ctx.lineTo(-18,0);ctx.stroke();}ctx.restore();}}
function drawParticles(){for(const p of state.particles){ctx.fillStyle=p.color;ctx.globalAlpha=clamp(p.life/p.maxLife,0,1);ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;}
function drawPlayer(){const p=state.player;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.fillStyle="rgba(4,12,18,0.35)";ctx.beginPath();ctx.ellipse(-4,8,28,44,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#cfd6da";ctx.beginPath();ctx.moveTo(38,0);ctx.lineTo(-26,-18);ctx.lineTo(-38,0);ctx.lineTo(-26,18);ctx.closePath();ctx.fill();ctx.fillStyle="#17242d";ctx.fillRect(-16,-16,36,32);ctx.fillStyle="#d78f52";ctx.fillRect(-8,-10,12,20);ctx.fillStyle="#2c4f5f";ctx.fillRect(10,-8,16,16);ctx.fillStyle=state.gpsOn?"#7af0bf":"#ff986e";ctx.beginPath();ctx.arc(22,0,4,0,Math.PI*2);ctx.fill();ctx.restore();}
function drawMinimap(w,h,dpr){const mw=w<700?156:192,mh=w<700?96:118,mx=w-mw-18,my=h-mh-18;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.save();ctx.translate(mx,my);ctx.fillStyle="rgba(4,16,22,0.76)";ctx.strokeStyle="rgba(116,216,255,0.18)";ctx.lineWidth=1;roundRect(ctx,0,0,mw,mh,14);ctx.fill();ctx.stroke();ctx.save();ctx.translate(12,12);const iw=mw-24,ih=mh-24;ctx.fillStyle="rgba(7,25,32,0.95)";ctx.fillRect(0,0,iw,ih);ctx.strokeStyle="rgba(126,232,255,0.22)";ctx.lineWidth=10;ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();ROUTE_NODES.forEach((p,i)=>{const px=(p.x/WORLD.width)*iw,py=(p.y/WORLD.height)*ih;i===0?ctx.moveTo(px,py):ctx.lineTo(px,py);});ctx.stroke();if(state.gpsOn){for(const e of state.enemies){const ex=(e.x/WORLD.width)*iw,ey=(e.y/WORLD.height)*ih;const ss=getEnemySafetyStatus(e,state);ctx.fillStyle=ss==="ceasefire"?"#7af0bf":ss==="affordable"?"#ffd36e":state.factionById[e.faction].color;ctx.fillRect(ex-2,ey-2,4,4);}}for(const c of state.caches){if(c.collected)continue;const cx=(c.x/WORLD.width)*iw,cy=(c.y/WORLD.height)*ih;ctx.fillStyle="#ffd27f";ctx.beginPath();ctx.arc(cx,cy,2.4,0,Math.PI*2);ctx.fill();}const px=(state.player.x/WORLD.width)*iw,py=(state.player.y/WORLD.height)*ih;ctx.fillStyle=state.gpsOn?"#9ef7c3":"#ffb58f";ctx.beginPath();ctx.arc(px,py,4,0,Math.PI*2);ctx.fill();ctx.restore();ctx.fillStyle="rgba(235,248,255,0.76)";ctx.font='700 11px "Avenir Next","Segoe UI",sans-serif';ctx.fillText(state.gpsOn?"TACTICAL MAP":"GPS DARK",12,18);ctx.restore();}
function drawHeadingArrow(w,dpr){const obj=getObjectiveTarget();if(!obj)return;const a=Math.atan2(obj.y-state.player.y,obj.x-state.player.x);const rel=normalizeAngle(a-state.player.angle);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.save();ctx.translate(w/2,26);ctx.rotate(rel);ctx.fillStyle="rgba(255,210,127,0.9)";ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(7,10);ctx.lineTo(-7,10);ctx.closePath();ctx.fill();ctx.restore();}
function drawDamageOverlay(w,h,dpr){if(state.damageFlash<=0)return;ctx.setTransform(dpr,0,0,dpr,0,0);const g=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*0.15,w/2,h/2,Math.max(w,h)*0.65);g.addColorStop(0,"rgba(255,120,90,0)");g.addColorStop(1,`rgba(255,120,90,${state.damageFlash*0.45})`);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);}
function drawGpsFog(w,h,scale,dpr){const sp=worldToScreen(state.player.x,state.player.y,w,h,scale);const r=w<700?56:78,cl=w<700?150:220,ca=Math.PI/5.6;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.save();ctx.fillStyle="rgba(2,8,12,0.86)";ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation="destination-out";const ll=ctx.createRadialGradient(sp.x,sp.y,r*0.2,sp.x,sp.y,r);ll.addColorStop(0,"rgba(255,255,255,1)");ll.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=ll;ctx.beginPath();ctx.arc(sp.x,sp.y,r,0,Math.PI*2);ctx.fill();ctx.save();ctx.translate(sp.x,sp.y);ctx.rotate(state.player.angle);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(-ca)*cl,Math.sin(-ca)*cl);ctx.arc(0,0,cl,-ca,ca);ctx.closePath();ctx.clip();const cg=ctx.createRadialGradient(0,0,r*0.3,0,0,cl);cg.addColorStop(0,"rgba(255,255,255,0.95)");cg.addColorStop(0.38,"rgba(255,255,255,0.4)");cg.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=cg;ctx.beginPath();ctx.arc(0,0,cl,0,Math.PI*2);ctx.fill();ctx.restore();ctx.restore();}
function worldToScreen(x,y,w,h,sc){return{x:w/2+(x-state.camera.x)*sc,y:h/2+(y-state.camera.y)*sc};}
function getObjectiveTarget(){if(state.phase==="loading")return PORTS.source;if(state.phase==="entry")return PORTS.entry;return PORTS.destination;}

function syncHud(s){objectiveText.textContent=getObjectiveText(s);hullText.textContent=`${Math.max(0,Math.round(s.player.hull))}%`;cargoText.textContent=`${Math.round(s.player.cargo)}%`;creditsText.textContent=formatCredits(s.credits);threatText.textContent=s.threatLevel;gpsText.textContent=s.gpsOn?"Online":`Silent (${state.gpsOn?"":"60% spd"})`;musicText.textContent=(window.AudioContext||window.webkitAudioContext)?(audioState.enabled?"On":"Off"):"N/A";phaseBadge.textContent=getPhaseBadge(s);passageBadge.textContent=getPassageText(s);hintBadge.textContent=getHintText(s);}
function getObjectiveText(s){switch(s.phase){case"loading":return`Load crude at ${PORTS.source.name} (${Math.round(s.loadProgress*100)}%).`;case"entry":return`Reach the ${PORTS.entry.name} to begin the blockade.`;case"blockade":return`Run the blockade through Hormuz. Protect the tanker.`;case"delivery":return`Stop inside ${PORTS.destination.name} to deliver.`;default:return"Mission complete.";}}
function getPhaseBadge(s){return({loading:"Phase 1/4 Load Cargo",entry:"Phase 2/4 Reach Hormuz",blockade:"Phase 3/4 Break Blockade",delivery:"Phase 4/4 Deliver to Ningbo"})[s.phase]??"Mission End";}
function getPassageText(s){const a=s.factions.filter(f=>f.ceasefireUntil>s.time).map(f=>`${f.name.split(" ")[0]} ${Math.ceil(f.ceasefireUntil-s.time)}s`);return a.length>0?`Safe: ${a.join(" | ")}`:"No active passage";}
function getHintText(s){const nf=getNearbyTollFaction(s);if(nf)return`${isTouchDevice?"Tap TOLL":"Press T"} for ${formatCredits(nf.tollCost)} safe passage.`;if(s.phase==="blockade"&&s.time<s.blockadeGraceUntil)return`Contact in ${Math.max(1,Math.ceil(s.blockadeGraceUntil-s.time))}s.`;if(!s.gpsOn)return"GPS off: 60% speed, 40% credits. Missiles still track you.";if(s.phase==="loading")return isTouchDevice?"Use joystick to steer into the blue ring.":"Stop inside the blue ring.";if(s.phase==="entry")return"Head for the Strait of Hormuz ring.";if(s.phase==="blockade")return"Tolls buy safety. GPS off only hides you from patrol boats.";if(s.phase==="delivery")return"Stop inside the green Ningbo ring.";return"Plan your line.";}

// ═══ AUDIO ═══
function initAudioFromGesture(){if(audioState.context){if(audioState.context.state==="suspended")audioState.context.resume();updateMusicGain();return;}const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audioState.context=new AC();audioState.masterGain=audioState.context.createGain();audioState.masterGain.gain.value=0.0001;audioState.masterGain.connect(audioState.context.destination);audioState.nextStepTime=audioState.context.currentTime+0.05;audioState.stepIndex=0;if(audioState.context.state==="suspended")audioState.context.resume();updateMusicGain();}
function updateMusic(){if(!audioState.context||!audioState.enabled||audioState.context.state==="suspended")return;const n=getMusicTrackName();if(!n)return;if(n!==audioState.currentTrack){audioState.currentTrack=n;audioState.stepIndex=0;audioState.nextStepTime=audioState.context.currentTime+0.05;}const t=MUSIC_TRACKS[n];const sd=60/t.tempo/2;if(audioState.context.currentTime-audioState.nextStepTime>1)audioState.nextStepTime=audioState.context.currentTime+0.05;while(audioState.nextStepTime<audioState.context.currentTime+0.18){scheduleTrackStep(t,audioState.stepIndex,audioState.nextStepTime);audioState.nextStepTime+=sd;audioState.stepIndex++;}}
function getMusicTrackName(){if(state.gameOver)return state.victory?"victory":"defeat";if(!state.active)return"title";if(state.phase==="loading")return"loading";if(state.phase==="entry")return"entry";if(state.phase==="blockade")return state.gpsOn?"blockade":"stealth";if(state.phase==="delivery")return"delivery";return"title";}
function scheduleTrackStep(t,step,when){const i=step%t.lead.length;scheduleNote(t.lead[i],when,0.14,"square",0.08);scheduleNote(t.harmony[i],when+0.01,0.11,"square",0.035);scheduleNote(t.bass[i],when,0.18,"triangle",0.07);}
function scheduleNote(midi,when,dur,type,vol){if(!audioState.context||midi==null)return;const o=audioState.context.createOscillator(),g=audioState.context.createGain();o.type=type;o.frequency.setValueAtTime(440*2**((midi-69)/12),when);g.gain.setValueAtTime(0.0001,when);g.gain.linearRampToValueAtTime(vol,when+0.01);g.gain.exponentialRampToValueAtTime(0.0001,when+dur);o.connect(g);g.connect(audioState.masterGain);o.start(when);o.stop(when+dur+0.02);}
function updateMusicGain(){if(!audioState.masterGain||!audioState.context)return;const now=audioState.context.currentTime;const cur=Math.max(audioState.masterGain.gain.value,0.0001);const target=audioState.enabled?0.18:0.0001;audioState.masterGain.gain.cancelScheduledValues(now);audioState.masterGain.gain.setValueAtTime(cur,now);audioState.masterGain.gain.exponentialRampToValueAtTime(target,now+0.18);}

// ═══ UTILITIES ═══
function roundRect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();}
function clamp(v,mn,mx){return Math.max(mn,Math.min(mx,v));}
function lerp(a,b,t){return a+(b-a)*t;}
function turnToward(c,t,a){return c+clamp(normalizeAngle(t-c),-a,a);}
function normalizeAngle(a){let n=a;while(n>Math.PI)n-=Math.PI*2;while(n<-Math.PI)n+=Math.PI*2;return n;}

// ═══ INPUT BINDINGS ═══
overlayButton.addEventListener("click",startMission);
overlay.addEventListener("click",e=>{if(state.overlayVisible){e.stopPropagation();startMission();}});

window.addEventListener("keydown",e=>{const k=e.key.toLowerCase();if(["arrowup","arrowdown","arrowleft","arrowright"," ","g","t","m","r","x"].includes(k))e.preventDefault();if(k==="arrowleft"||k==="a")keys.left=true;else if(k==="arrowright"||k==="d")keys.right=true;else if(k==="arrowup"||k==="w")keys.forward=true;else if(k==="arrowdown"||k==="s")keys.reverse=true;else if(k===" ")keys.brake=true;else if(k==="g"&&!e.repeat)toggleGps();else if(k==="t"&&!e.repeat)tryPayToll();else if(k==="x"&&!e.repeat)trySurrender();else if(k==="m"&&!e.repeat){initAudioFromGesture();toggleMusic();}else if(k==="r"&&!e.repeat)startMission();else if(e.key==="Enter"&&state.overlayVisible)startMission();});
window.addEventListener("keyup",e=>{const k=e.key.toLowerCase();if(k==="arrowleft"||k==="a")keys.left=false;else if(k==="arrowright"||k==="d")keys.right=false;else if(k==="arrowup"||k==="w")keys.forward=false;else if(k==="arrowdown"||k==="s")keys.reverse=false;else if(k===" ")keys.brake=false;});

for(const btn of holdButtons){const ctrl=btn.dataset.hold;const act=a=>{virtualInput[ctrl]=a;btn.classList.toggle("active",a);};btn.addEventListener("pointerdown",()=>act(true));btn.addEventListener("pointerup",()=>act(false));btn.addEventListener("pointerleave",()=>act(false));btn.addEventListener("pointercancel",()=>act(false));}
for(const btn of actionButtons){const action=btn.dataset.action;btn.addEventListener("click",()=>{if(action==="gps")toggleGps();else if(action==="toll")tryPayToll();else if(action==="surrender")trySurrender();else if(action==="music"){initAudioFromGesture();toggleMusic();}});}

window.addEventListener("resize",resizeCanvas);
resizeCanvas();syncEventFeed(state);
showOverlay("Break the Blockade","Load oil at Kharg Island, enter the Strait of Hormuz, and weave through rival blockades. GPS off slows you and missiles still track — use it tactically. You can only afford 2 of 3 tolls.","Launch Mission");
requestAnimationFrame(frame);