/* WIZARDSPIRE BETA 0.2 — 2D HD Pixel-Art Sprite & Parallax Background Engine */
window.WS_RENDERER = (() => {
  const TAU = Math.PI * 2;
  let canvas, ctx;
  let ready = false;
  let quality = 'high';
  let cameraMode = 'establishing';
  let panX = 0, targetPanX = 0, dragX = null;
  let zoomCur = 1.0, zoomTarget = 1.0;
  let lastNow = performance.now(), t0 = lastNow;

  // Asset Cache
  const imgCache = new Map();
  function loadImg(src) {
    if (imgCache.has(src)) return imgCache.get(src);
    let img = new Image();
    img.src = src;
    let rec = { img, loaded: false };
    img.onload = () => { rec.loaded = true; };
    imgCache.set(src, rec);
    return rec;
  }

  // Background mapping across all 21 biomes (using our 4 bespoke HD pixel-art scenes + atmospheric color grading!)
  const ENV_BG_MAP = {
    tavern:           { src: './assets/bg_tavern.jpg', tint: null },
    magic_shop:       { src: './assets/bg_tavern.jpg', tint: 'rgba(130, 50, 190, 0.14)' },
    library:          { src: './assets/bg_tower.jpg',  tint: 'rgba(200, 140, 60, 0.12)' },
    enchanted_forest: { src: './assets/bg_forest.jpg', tint: null },
    village:          { src: './assets/bg_forest.jpg', tint: 'rgba(240, 180, 90, 0.10)' },
    farm:             { src: './assets/bg_forest.jpg', tint: 'rgba(235, 195, 90, 0.14)' },
    island:           { src: './assets/bg_forest.jpg', tint: 'rgba(40, 190, 200, 0.14)' },
    beach:            { src: './assets/bg_forest.jpg', tint: 'rgba(240, 200, 110, 0.16)' },
    mountains:        { src: './assets/bg_forest.jpg', tint: 'rgba(110, 150, 210, 0.18)' },
    snow:             { src: './assets/bg_forest.jpg', tint: 'rgba(190, 230, 255, 0.24)' },
    prison:           { src: './assets/bg_prison.jpg', tint: null },
    dungeon:          { src: './assets/bg_prison.jpg', tint: 'rgba(90, 35, 25, 0.16)' },
    graveyard:        { src: './assets/bg_forest.jpg', tint: 'rgba(35, 50, 95, 0.30)' },
    castle:           { src: './assets/bg_prison.jpg', tint: 'rgba(160, 120, 70, 0.12)' },
    arena:            { src: './assets/bg_prison.jpg', tint: 'rgba(190, 95, 45, 0.16)' },
    desert:           { src: './assets/bg_forest.jpg', tint: 'rgba(220, 145, 60, 0.22)' },
    pirate_ship:      { src: './assets/bg_tavern.jpg', tint: 'rgba(35, 130, 175, 0.18)' },
    airship:          { src: './assets/bg_tower.jpg',  tint: 'rgba(90, 170, 240, 0.16)' },
    wizard_tower:     { src: './assets/bg_tower.jpg',  tint: null },
    academy:          { src: './assets/bg_tower.jpg',  tint: 'rgba(180, 130, 235, 0.10)' },
    otherworld:       { src: './assets/bg_tower.jpg',  tint: 'rgba(185, 50, 230, 0.24)' }
  };

  // Sprite sheet registry (6-frame animated strips vs standalone crisp pixel sprites)
  const SPRITES = {
    wizard:    { src: './assets/sprite_wizard.png', frames: 6, hover: false, scale: 1.04 },
    cop:       { src: './assets/sprite_cop.png',    frames: 6, hover: false, scale: 1.06 },
    demon:     { src: './assets/sprite_demon.png',  frames: 6, hover: false, scale: 1.12 },
    goblin:    { src: './assets/sprite_goblin.png', frames: 6, hover: false, scale: 0.94 },
    bartender: { src: './assets/npc_bartender.png', frames: 1, hover: false, scale: 0.98 },
    merchant:  { src: './assets/npc_merchant.png',  frames: 1, hover: false, scale: 0.96 },
    knight:    { src: './assets/npc_knight.png',    frames: 1, hover: false, scale: 1.02 },
    skeleton:  { src: './assets/npc_skeleton.png',  frames: 1, hover: false, scale: 1.02 },
    fairy:     { src: './assets/npc_fairy.png',     frames: 1, hover: true,  scale: 0.80 },
    cat:       { src: './assets/npc_cat.png',       frames: 1, hover: false, scale: 0.68 },
    dragon:    { src: './assets/npc_dragon.png',    frames: 1, hover: true,  scale: 0.92 },
    mushroom:  { src: './assets/npc_mushroom.png',  frames: 1, hover: false, scale: 0.86 }
  };

  function resolveSpriteKey(role) {
    let r = String(role || 'wizard').toLowerCase().trim();
    if (['wizard', 'witch', 'cultist', 'mage', 'rook', 'vesper', 'angel'].includes(r)) return 'wizard';
    if (['guard', 'cop', 'police', 'constable', 'marshal'].includes(r)) return 'cop';
    if (['demon', 'boss', 'orc', 'ogre', 'golem'].includes(r)) return 'demon';
    if (['goblin', 'rogue', 'ratfolk', 'jester', 'moss', 'bandit'].includes(r)) return 'goblin';
    if (['bartender', 'brunna', 'dwarf', 'innkeeper'].includes(r)) return 'bartender';
    if (['merchant', 'quill', 'bard', 'scholar'].includes(r)) return 'merchant';
    if (['knight', 'elf', 'paladin', 'ranger'].includes(r)) return 'knight';
    if (['skeleton', 'necromancer', 'ghost', 'null', 'lich'].includes(r)) return 'skeleton';
    if (['fairy', 'sprite', 'owl', 'bee_swarm', 'eyeball', 'elemental'].includes(r)) return 'fairy';
    if (['cat', 'wolf', 'hound'].includes(r)) return 'cat';
    if (['dragon', 'wyvern', 'drake'].includes(r)) return 'dragon';
    if (['slime', 'mimic', 'mushroom'].includes(r)) return 'mushroom';
    return 'knight';
  }

  // Persistent Scene State (normalized stage coordinates: x in [0..1], y in [0..1])
  let activeEnv = 'tavern';
  let activeTimeOfDay = 'dusk';
  let activeWeather = 'fireflies';
  let accentHex = '#f5b860';
  let fgActors = new Map(); // id -> actor (smoothly walks/pulls in from background!)
  let bgActors = new Map(); // id -> ambient wandering background NPC
  let weatherBits = [];
  let vfxList = [];
  let sparks = [];

  function preloadCoreAssets() {
    for (let v of Object.values(ENV_BG_MAP)) loadImg(v.src);
    for (let v of Object.values(SPRITES)) loadImg(v.src);
  }

  function rebuildWeather(wKey) {
    activeWeather = wKey || 'fireflies';
    weatherBits = [];
    if (activeWeather === 'none' || activeWeather === 'clear') return;
    let cnt = quality === 'low' ? 16 : quality === 'medium' ? 28 : 44;
    for (let i = 0; i < cnt; i++) {
      weatherBits.push({
        x: Math.random(), y: Math.random(),
        vx: (Math.random() - 0.5) * 0.03,
        vy: activeWeather === 'rain' || activeWeather === 'storm' ? 0.65 + Math.random() * 0.35
          : activeWeather === 'snow' || activeWeather === 'petals' || activeWeather === 'ash' ? 0.08 + Math.random() * 0.08
          : -(0.04 + Math.random() * 0.06),
        size: 2 + Math.floor(Math.random() * 3),
        phase: Math.random() * TAU
      });
    }
  }

  function buildDiorama(wg) {
    let reg = window.WS_REGISTRY;
    activeEnv = reg ? reg.resolveEnv(wg?.environment, wg?.location || '') : (wg?.environment || 'tavern');
    accentHex = wg?.accent_color || '#f5b860';
    let bgInfo = ENV_BG_MAP[activeEnv] || ENV_BG_MAP.tavern;
    loadImg(bgInfo.src);
    rebuildWeather(wg?.weather || 'fireflies');
  }

  // Smooth Pull-In + Persistent Foreground / Background Entity Director!
  function syncEntities(partyList = [], fgNpcs = [], bgNpcs = []) {
    if (!ready) return;

    // 1. Foreground Characters (Left: Party 1..4 facing RIGHT, Right: Active NPCs 1..4 facing LEFT)
    let desiredFg = new Map();
    const pSlice = (partyList || []).slice(0, 4);
    const leftX = { 1: [0.24], 2: [0.16, 0.31], 3: [0.12, 0.24, 0.35], 4: [0.10, 0.20, 0.30, 0.39] }[pSlice.length] || [0.24];
    pSlice.forEach((p, idx) => {
      let id = p.id || `party_${idx}_${String(p.name || 'hero').toLowerCase()}`;
      desiredFg.set(id, {
        id, name: p.name || 'Rook', spriteKey: resolveSpriteKey(p.look || p.role || 'wizard'),
        tx: leftX[idx] ?? 0.24, ty: 0.87 + (idx % 2 ? 0.02 : -0.01),
        facing: 1, scale: pSlice.length >= 3 ? 0.88 : 1.0,
        anim: p.anim || 'idle', speech: '', isParty: true
      });
    });

    const nSlice = (fgNpcs || []).slice(0, 4);
    const rightX = { 1: [0.73], 2: [0.64, 0.81], 3: [0.58, 0.72, 0.86], 4: [0.53, 0.65, 0.77, 0.89] }[nSlice.length] || [];
    nSlice.forEach((n, idx) => {
      let id = n.id || `npc_${String(n.name || idx).toLowerCase().replace(/\s+/g, '_')}`;
      desiredFg.set(id, {
        id, name: n.name || 'Stranger', spriteKey: resolveSpriteKey(n.role || n.archetype || 'bartender'),
        tx: rightX[idx] ?? 0.74, ty: 0.87 + (idx % 2 ? -0.015 : 0.015),
        facing: -1, scale: Math.max(0.76, Math.min(1.18, Number(n.scale) || 0.96)),
        anim: n.anim || 'idle', speech: n.speech || '', isParty: false
      });
    });

    // Remove departed foreground actors
    for (let id of Array.from(fgActors.keys())) {
      if (!desiredFg.has(id)) fgActors.delete(id);
    }

    // Spawn or smoothly PULL IN from background walkway!
    for (let [id, cfg] of desiredFg.entries()) {
      let ex = fgActors.get(id);
      if (!ex) {
        // Check if this NPC was wandering in the background — if so, smoothly walk them forward from their exact bg position!!
        let bgMatch = null;
        for (let [bid, b] of bgActors.entries()) {
          if (b.name.toLowerCase() === cfg.name.toLowerCase() || bid === id) {
            bgMatch = b;
            bgActors.delete(bid);
            break;
          }
        }
        let startX = bgMatch ? bgMatch.x : (cfg.isParty ? cfg.tx : Math.min(0.95, cfg.tx + 0.14));
        let startY = bgMatch ? bgMatch.y : (cfg.isParty ? cfg.ty : 0.69);
        let startScale = bgMatch ? 0.56 : (cfg.isParty ? cfg.scale : 0.65);
        ex = {
          ...cfg, x: startX, y: startY, curScale: startScale,
          oneShot: null, phase: Math.random() * TAU
        };
        fgActors.set(id, ex);
      } else {
        ex.name = cfg.name;
        ex.spriteKey = cfg.spriteKey;
        ex.tx = cfg.tx; ex.ty = cfg.ty;
        ex.facing = cfg.facing;
        ex.scale = cfg.scale;
        ex.anim = cfg.anim;
        ex.speech = cfg.speech;
      }
      loadImg(SPRITES[ex.spriteKey].src);
    }

    // 2. Ambient Wandering Background NPCs (strolling along the mid-ground promenade at y ~ 0.67!)
    let fgNames = new Set(Array.from(fgActors.values()).map(a => a.name.toLowerCase()));
    let nextBg = new Map();
    (bgNpcs || []).slice(0, 4).forEach((bn, idx) => {
      if (fgNames.has(String(bn.name || '').toLowerCase())) return; // Already pulled into foreground!
      let bid = bn.id || `bg_${String(bn.name || idx).toLowerCase().replace(/\s+/g, '_')}`;
      let old = bgActors.get(bid);
      let baseX = 0.20 + idx * 0.21;
      let spriteKey = resolveSpriteKey(bn.role || 'merchant');
      loadImg(SPRITES[spriteKey].src);
      nextBg.set(bid, {
        id: bid,
        name: bn.name || 'Local',
        spriteKey,
        x: old ? old.x : baseX,
        y: 0.66 + (idx % 2) * 0.035,
        baseX,
        range: 0.10 + (idx % 3) * 0.04,
        speed: 0.35 + (idx % 3) * 0.12,
        phase: old ? old.phase : (idx * 1.9 + 0.5),
        facing: old ? old.facing : (idx % 2 ? 1 : -1)
      });
    });
    bgActors = nextBg;
  }

  function findActor(name, fallbackIdx = 0) {
    let arr = Array.from(fgActors.values());
    if (!arr.length) return null;
    let q = String(name || '').toLowerCase().trim();
    if (q) {
      let hit = arr.find(a => a.name.toLowerCase() === q || a.name.toLowerCase().includes(q));
      if (hit) return hit;
    }
    return arr[Math.min(fallbackIdx, arr.length - 1)] || arr[0];
  }

  function burst2D(nx, ny, color, count = 20, speed = 0.35) {
    let mult = quality === 'low' ? 0.4 : quality === 'medium' ? 0.7 : 1.0;
    let n = Math.max(5, Math.round(count * mult));
    for (let i = 0; i < n; i++) {
      let a = Math.random() * TAU;
      let s = (0.3 + Math.random() * 0.85) * speed;
      sparks.push({
        x: nx, y: ny,
        vx: Math.cos(a) * s * 0.75,
        vy: Math.sin(a) * s - 0.18,
        color: i % 3 === 0 ? '#ffffff' : color,
        size: 3 + Math.floor(Math.random() * 4),
        age: 0, life: 0.5 + Math.random() * 0.55
      });
    }
    if (sparks.length > 180) sparks = sparks.slice(-180);
  }

  function triggerAction(actorName, kind, targetName = '', dur = 0.95) {
    let a = findActor(actorName, 0);
    let b = findActor(targetName, 1);
    if (!a) return;
    a.oneShot = { kind, start: performance.now(), dur: dur * 1000, tx: b ? b.x : a.x };
  }

  function playFx(fx) {
    if (!ready || !fx) return;
    let reg = window.WS_REGISTRY?.MAGIC_SCHOOLS || {};
    let sc = reg[String(fx.school || 'arcane').toLowerCase()] || { color: '#a855f7', secondary: '#f0abfc' };
    let color = (fx.color && /^#[0-9a-fA-F]{6}$/.test(fx.color)) ? fx.color : sc.color;
    let secondary = sc.secondary || '#ffffff';

    let src = findActor(fx.actor, 0);
    let dst = (fx.target && String(fx.target).toLowerCase() === 'center') ? null : findActor(fx.target, fgActors.size > 1 ? 1 : 0);
    if (src && dst && src === dst && fgActors.size > 1) {
      dst = Array.from(fgActors.values()).find(x => x !== src) || dst;
    }

    let sx = src ? src.x : 0.25, sy = src ? src.y - 0.14 : 0.74;
    let dx = dst ? dst.x : 0.52, dy = dst ? dst.y - 0.14 : 0.74;
    let tp = String(fx.type || 'flourish').toLowerCase();

    vfxList.push({ type: tp, color, secondary, sx, sy, dx, dy, age: 0, dur: 1.15, impacted: false });

    // Trigger crisp 6-frame sprite choreography!
    if (tp === 'dizzy') {
      triggerAction(fx.actor, 'fall', fx.actor, 1.3);
    } else if (tp === 'shield' || tp === 'shield_block') {
      triggerAction(fx.actor, 'cast', fx.actor, 1.0);
      burst2D(sx, sy, color, 16, 0.25);
    } else if (tp === 'heal' || tp === 'heal_aura' || tp === 'flourish') {
      triggerAction(fx.actor, 'cast', fx.actor, 1.0);
      burst2D(sx, sy, color, 18, 0.28);
    } else {
      triggerAction(fx.actor, 'attack', fx.target, 1.05);
      if (dst && dst !== src && tp !== 'summon' && tp !== 'portal') {
        setTimeout(() => triggerAction(dst.name, 'hurt', fx.actor, 0.75), 320);
      }
    }
  }

  function drawSpeechBubble(px, py, text, maxCanvasW) {
    let raw = String(text || '').replace(/\s+/g, ' ').trim();
    if (!raw) return;
    if (raw.length > 64) raw = raw.slice(0, 61).trimEnd() + '…';

    ctx.save();
    let fontSize = Math.max(12, Math.min(15, Math.round(maxCanvasW / 78)));
    ctx.font = `700 ${fontSize}px Georgia, serif`;
    let maxW = Math.min(230, maxCanvasW * 0.34);

    // Word wrap cleanly up to 3 lines!
    let words = raw.split(' '), lines = [], cur = '';
    for (let w of words) {
      let test = cur ? (cur + ' ' + w) : w;
      if (ctx.measureText(test).width <= maxW || !cur) cur = test;
      else { lines.push(cur); cur = w; if (lines.length === 2) break; }
    }
    if (cur) lines.push(cur);
    let widest = Math.max(...lines.map(l => ctx.measureText(l).width), 60);
    let padX = 12, padY = 7, lineH = Math.round(fontSize * 1.32);
    let bw = Math.ceil(widest + padX * 2);
    let bh = Math.ceil(lines.length * lineH + padY * 2);
    let bx = Math.max(10, Math.min(maxCanvasW - bw - 10, Math.round(px - bw / 2)));
    let by = Math.max(10, Math.round(py - bh - 12));

    // Crisp pixel-parchment speech bubble
    ctx.fillStyle = 'rgba(250, 241, 224, 0.96)';
    ctx.strokeStyle = '#332442';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 8);
    else ctx.rect(bx, by, bw, bh);
    ctx.fill(); ctx.stroke();

    // Tail pointing to speaker
    let tx = Math.max(bx + 14, Math.min(bx + bw - 14, px));
    ctx.beginPath();
    ctx.moveTo(tx - 6, by + bh - 1);
    ctx.lineTo(tx, by + bh + 9);
    ctx.lineTo(tx + 6, by + bh - 1);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(250, 241, 224, 0.98)';
    ctx.fillRect(tx - 5, by + bh - 3, 10, 4);

    ctx.fillStyle = '#1b1426';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    lines.forEach((l, i) => ctx.fillText(l, bx + bw / 2, by + padY + lineH * (i + 0.5)));
    ctx.restore();
  }

  function drawSpriteActor(a, W, H, t, now, dt, isBg = false) {
    let spec = SPRITES[a.spriteKey] || SPRITES.wizard;
    let rec = loadImg(spec.src);

    let drawX, drawY, scale, facing = a.facing || 1, frameIdx = 0;
    let bobY = 0, tilt = 0, hopY = 0;

    if (isBg) {
      let walk = Math.sin(t * a.speed + a.phase);
      let vel = Math.cos(t * a.speed + a.phase);
      a.x = Math.max(0.08, Math.min(0.92, a.baseX + walk * a.range));
      facing = vel >= 0 ? 1 : -1;
      a.facing = facing;
      drawX = a.x * W;
      drawY = a.y * H;
      scale = 0.54 * spec.scale;
      if (spec.frames === 6) frameIdx = Math.floor(t * 4.5 + a.phase) % 2 === 0 ? 1 : 2;
      bobY = spec.hover ? Math.sin(t * 3.8 + a.phase) * 7 : Math.abs(Math.sin(t * 5.2 + a.phase)) * 4;
    } else {
      // Smooth foreground locomotion & pull-in scaling from mid-ground!
      let dx = a.tx - a.x, dy = a.ty - a.y;
      let dist = Math.hypot(dx, dy);
      let moving = dist > 0.008;
      if (moving) {
        let step = Math.min(dist, dt * 0.42);
        a.x += (dx / dist) * step;
        a.y += (dy / dist) * step;
        facing = dx >= 0 ? 1 : -1;
      }
      a.curScale += ((a.scale || 1.0) - a.curScale) * Math.min(1, dt * 5.5);

      drawX = a.x * W;
      drawY = a.y * H;
      scale = a.curScale * spec.scale;

      // Determine frame & motion
      if (moving) {
        frameIdx = spec.frames === 6 ? (Math.floor(t * 7) % 2 === 0 ? 1 : 2) : 0;
        bobY = Math.abs(Math.sin(t * 9)) * 5;
      } else if (a.oneShot) {
        let p = (now - a.oneShot.start) / a.oneShot.dur;
        if (p >= 1) {
          a.oneShot = null;
        } else {
          let wave = Math.sin(p * Math.PI);
          if (a.oneShot.kind === 'attack') {
            let dash = p < 0.45 ? (p / 0.45) : (1 - (p - 0.45) / 0.55);
            drawX += (a.oneShot.tx - a.x) * W * 0.28 * dash;
            if (spec.frames === 6) frameIdx = p < 0.28 ? 3 : p < 0.78 ? 4 : 0;
            else { hopY = wave * 14; tilt = facing * 0.16 * wave; }
          } else if (a.oneShot.kind === 'cast') {
            if (spec.frames === 6) frameIdx = p < 0.5 ? 3 : 4;
            hopY = wave * 16;
          } else if (a.oneShot.kind === 'hurt' || a.oneShot.kind === 'fall') {
            drawX -= facing * 18 * wave;
            if (spec.frames === 6) frameIdx = 5;
            else { tilt = -facing * 0.22 * wave; hopY = wave * 8; }
          }
        }
      } else {
        // Living idle animation!
        if (spec.hover) bobY = Math.sin(t * 3.4 + a.phase) * 9 + 10;
        else bobY = Math.sin(t * 2.4 + a.phase) * 2.5;
        if (a.anim === 'dance' || a.anim === 'celebrate') hopY = Math.abs(Math.sin(t * 6.5)) * 12;
        else if (a.anim === 'laugh') bobY = Math.abs(Math.sin(t * 9)) * 5;
      }
    }

    let basePx = Math.min(H * 0.36, 152) * scale;
    // Soft grounded shadow ellipse
    ctx.save();
    ctx.fillStyle = isBg ? 'rgba(8, 6, 18, 0.38)' : 'rgba(8, 6, 18, 0.52)';
    ctx.beginPath();
    ctx.ellipse(drawX, drawY + 2, basePx * 0.34, basePx * 0.09, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    if (rec.loaded) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(Math.round(drawX), Math.round(drawY - bobY - hopY));
      if (tilt) ctx.rotate(tilt);
      ctx.scale(facing, 1);
      if (isBg) ctx.filter = 'brightness(0.82) saturate(0.9)';
      if (spec.frames > 1) {
        let fw = rec.img.width / spec.frames;
        let fh = rec.img.height;
        ctx.drawImage(rec.img, frameIdx * fw, 0, fw, fh, -basePx / 2, -basePx, basePx, basePx);
      } else {
        ctx.drawImage(rec.img, -basePx / 2, -basePx, basePx, basePx);
      }
      ctx.restore();
    }

    // Floating auto-wrapping speech bubble above foreground NPC!
    if (!isBg && a.speech) {
      drawSpeechBubble(drawX, drawY - basePx - bobY - 4, a.speech, W);
    }
  }

  function render2DVfx(W, H, dt, t) {
    // Physics pixel sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      let sp = sparks[i];
      sp.age += dt;
      if (sp.age >= sp.life) { sparks.splice(i, 1); continue; }
      sp.vy += 0.95 * dt;
      sp.x += sp.vx * dt; sp.y += sp.vy * dt;
      if (sp.y > 0.90) { sp.y = 0.90; sp.vy = -Math.abs(sp.vy) * 0.45; }
      let alpha = Math.max(0, 1 - sp.age / sp.life);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = sp.color;
      ctx.fillRect(Math.round(sp.x * W), Math.round(sp.y * H), sp.size, sp.size);
      ctx.restore();
    }

    // Active choreographed 2D pixel magic & combat effects!
    for (let i = vfxList.length - 1; i >= 0; i--) {
      let fx = vfxList[i];
      fx.age += dt;
      let p = fx.age / fx.dur;
      if (p >= 1) { vfxList.splice(i, 1); continue; }
      let wave = Math.sin(p * Math.PI);
      let sx = fx.sx * W, sy = fx.sy * H, dx = fx.dx * W, dy = fx.dy * H;

      ctx.save();
      if (fx.type === 'fireball' || fx.type === 'projectile' || fx.type === 'ice_shard' || fx.type === 'meteor') {
        let fly = Math.min(1, p / 0.55);
        if (fly < 1) {
          let cx = fx.type === 'meteor' ? (dx + (1 - fly) * 240) : (sx + (dx - sx) * fly);
          let cy = fx.type === 'meteor' ? (dy - (1 - fly) * 320) : (sy + (dy - sy) * fly - Math.sin(fly * Math.PI) * 58);
          let rad = fx.type === 'meteor' ? 30 : 18;
          ctx.fillStyle = fx.color; ctx.globalAlpha = 0.45;
          ctx.beginPath(); ctx.arc(cx, cy, rad * 1.7, 0, TAU); ctx.fill();
          ctx.fillStyle = fx.secondary; ctx.globalAlpha = 0.95;
          ctx.beginPath(); ctx.arc(cx, cy, rad, 0, TAU); ctx.fill();
        } else {
          if (!fx.impacted) { fx.impacted = true; burst2D(fx.dx, fx.dy, fx.color, 26, 0.48); }
          let imp = (p - 0.55) / 0.45;
          ctx.strokeStyle = fx.color; ctx.lineWidth = 5 * (1 - imp);
          ctx.beginPath(); ctx.arc(dx, dy, 16 + imp * 95, 0, TAU); ctx.stroke();
        }
      } else if (fx.type === 'lightning' || fx.type === 'arcane_beam' || fx.type === 'bullet_barrage') {
        ctx.strokeStyle = fx.color; ctx.lineWidth = fx.type === 'arcane_beam' ? 14 * wave : 5 * wave;
        ctx.beginPath(); ctx.moveTo(sx, sy);
        let segs = fx.type === 'lightning' ? 7 : 3;
        for (let k = 1; k < segs; k++) {
          let u = k / segs;
          let jx = sx + (dx - sx) * u;
          let jy = sy + (dy - sy) * u + (fx.type === 'lightning' ? Math.sin(k * 9 + t * 28) * 24 : 0);
          ctx.lineTo(jx, jy);
        }
        ctx.lineTo(dx, dy); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(2, ctx.lineWidth * 0.4); ctx.stroke();
        if (!fx.impacted && p > 0.22) { fx.impacted = true; burst2D(fx.dx, fx.dy, fx.color, 22, 0.45); }
      } else if (fx.type === 'swarm' || fx.type === 'dizzy' || fx.type === 'toxic_cloud') {
        let cx = fx.type === 'dizzy' ? sx : dx;
        let cy = fx.type === 'dizzy' ? sy - 42 : dy;
        for (let k = 0; k < 8; k++) {
          let a = t * 7 + k * (TAU / 8);
          let rx = cx + Math.cos(a) * (fx.type === 'dizzy' ? 28 : 44);
          let ry = cy + Math.sin(a) * (fx.type === 'dizzy' ? 10 : 24);
          ctx.fillStyle = k % 2 ? fx.color : fx.secondary;
          ctx.globalAlpha = wave;
          let sz = fx.type === 'toxic_cloud' ? 14 : 6;
          ctx.fillRect(Math.round(rx - sz / 2), Math.round(ry - sz / 2), sz, sz);
        }
      } else if (fx.type === 'shield' || fx.type === 'shield_block') {
        ctx.strokeStyle = fx.color; ctx.lineWidth = 4; ctx.globalAlpha = 0.85 * wave;
        ctx.beginPath(); ctx.arc(sx, sy, 48 + wave * 12, 0, TAU); ctx.stroke();
        ctx.fillStyle = fx.color; ctx.globalAlpha = 0.22 * wave; ctx.fill();
      } else if (fx.type === 'time_rewind') {
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4; ctx.globalAlpha = 0.85 * wave;
        ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, 55 + wave * 45, -t * 5, -t * 5 + Math.PI * 1.5); ctx.stroke();
        ctx.strokeStyle = '#38bdf8';
        ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, 35 + wave * 28, t * 6, t * 6 + Math.PI * 1.4); ctx.stroke();
      } else {
        // Shockwave / portal / heal / flourish
        let cx = (fx.type === 'heal' || fx.type === 'flourish') ? sx : dx;
        let cy = (fx.type === 'heal' || fx.type === 'flourish') ? sy : dy;
        ctx.strokeStyle = fx.color; ctx.lineWidth = 4; ctx.globalAlpha = wave;
        ctx.beginPath(); ctx.ellipse(cx, cy + 28, 22 + p * 65, 10 + p * 20, 0, 0, TAU); ctx.stroke();
        if (!fx.impacted && p > 0.18) { fx.impacted = true; burst2D(cx / W, cy / H, fx.color, 20, 0.4); }
      }
      ctx.restore();
    }
  }

  function frame(now) {
    if (!ready) return;
    requestAnimationFrame(frame);
    let dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    let t = (now - t0) / 1000;

    let W = canvas.clientWidth, H = canvas.clientHeight;
    if (W < 4 || H < 4) return;
    let dpr = Math.min(window.devicePixelRatio || 1, quality === 'low' ? 1 : 1.75);
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;

    // Smooth Shake-Free Camera Pan & Zoom
    zoomTarget = cameraMode === 'closeup' ? 1.14 : cameraMode === 'duel' ? 1.06 : 1.0;
    zoomCur += (zoomTarget - zoomCur) * Math.min(1, dt * 4);
    let autoPan = cameraMode === 'orbit' ? Math.sin(t * 0.35) * 28 : targetPanX;
    panX += (autoPan - panX) * Math.min(1, dt * 5);

    ctx.save();
    ctx.translate(W / 2 + panX, H / 2);
    ctx.scale(zoomCur, zoomCur);
    ctx.translate(-W / 2, -H / 2);

    // 1. Crisp 16:9 HD Pixel Art Background (object-fit: cover cleanly!)
    let bgInfo = ENV_BG_MAP[activeEnv] || ENV_BG_MAP.tavern;
    let bgRec = loadImg(bgInfo.src);
    ctx.fillStyle = '#12101f';
    ctx.fillRect(0, 0, W, H);
    if (bgRec.loaded) {
      let iw = bgRec.img.width, ih = bgRec.img.height;
      let sc = Math.max(W / iw, H / ih);
      let dw = iw * sc, dh = ih * sc;
      // Anchor slightly toward bottom so foreground floor & mid-ground walkway always stay framed!
      let ox = (W - dw) / 2;
      let oy = (H - dh) * 0.65;
      ctx.drawImage(bgRec.img, ox, oy, dw, dh);
    }

    // Subtle biome / time-of-day atmospheric color grade
    if (bgInfo.tint) { ctx.fillStyle = bgInfo.tint; ctx.fillRect(0, 0, W, H); }
    if (activeTimeOfDay === 'night' || activeTimeOfDay === 'midnight') {
      ctx.fillStyle = 'rgba(10, 16, 40, 0.24)'; ctx.fillRect(0, 0, W, H);
    } else if (activeTimeOfDay === 'dawn') {
      ctx.fillStyle = 'rgba(235, 130, 85, 0.12)'; ctx.fillRect(0, 0, W, H);
    }

    // 2. Wandering Mid-Ground Background NPCs (strolling behind the action!)
    for (let bg of bgActors.values()) drawSpriteActor(bg, W, H, t, now, dt, true);

    // 3. Foreground Actors (depth-sorted by y so closer characters cleanly overlap!)
    let sortedFg = Array.from(fgActors.values()).sort((a, b) => a.y - b.y);
    for (let fg of sortedFg) drawSpriteActor(fg, W, H, t, now, dt, false);

    // 4. 2D Pixel Magic & Combat VFX
    render2DVfx(W, H, dt, t);

    // 5. Atmospheric Pixel Weather & Floating Fireflies
    for (let wp of weatherBits) {
      wp.x = (wp.x + wp.vx * dt + 1) % 1;
      wp.y = (wp.y + wp.vy * dt + 1) % 1;
      let px = Math.round(wp.x * W), py = Math.round(wp.y * H);
      if (activeWeather === 'rain' || activeWeather === 'storm') {
        ctx.fillStyle = 'rgba(147, 197, 253, 0.65)';
        ctx.fillRect(px, py, 2, 11);
      } else if (activeWeather === 'snow') {
        ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
        ctx.fillRect(px + Math.round(Math.sin(t * 2 + wp.phase) * 6), py, wp.size, wp.size);
      } else if (activeWeather === 'embers') {
        ctx.fillStyle = wp.phase > 3 ? '#fb923c' : '#fde047';
        ctx.fillRect(px, py, wp.size, wp.size);
      } else if (activeWeather === 'toxic_spores') {
        ctx.fillStyle = wp.phase > 3 ? '#84cc16' : '#c084fc';
        ctx.fillRect(px, py, wp.size, wp.size);
      } else {
        // Warm glowing cyan/amber pixel fireflies matching the inspiration!
        let glow = 0.45 + 0.55 * Math.sin(t * 3.2 + wp.phase);
        ctx.fillStyle = wp.phase > 3.1 ? `rgba(103, 232, 249, ${glow})` : `rgba(253, 224, 71, ${glow})`;
        ctx.fillRect(px + Math.round(Math.sin(t + wp.phase) * 5), py, wp.size, wp.size);
      }
    }

    ctx.restore();
  }

  function init(canvasEl) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', e => { dragX = e.clientX; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => {
      if (dragX !== null) {
        targetPanX = Math.max(-70, Math.min(70, targetPanX + (e.clientX - dragX) * 0.45));
        dragX = e.clientX;
      }
    });
    canvas.addEventListener('pointerup', () => dragX = null);
    canvas.addEventListener('pointercancel', () => dragX = null);

    preloadCoreAssets();
    ready = true;
    buildDiorama({ environment: 'tavern', weather: 'fireflies' });
    requestAnimationFrame(frame);
  }

  function setQuality(q) { quality = q || 'high'; rebuildWeather(activeWeather); }
  function setCameraMode(mode) { cameraMode = mode || 'establishing'; if (mode === 'establishing') targetPanX = 0; }

  function applySceneDirector(sceneData, partyList, forceRebuildEnv = false) {
    if (!ready) return;
    let wg = sceneData?.world_gen || {};
    let envKey = window.WS_REGISTRY ? window.WS_REGISTRY.resolveEnv(wg.environment, sceneData?.location || '') : (wg.environment || 'tavern');
    activeTimeOfDay = sceneData?.time_of_day || activeTimeOfDay;
    if (forceRebuildEnv || !activeEnv || sceneData?.location_changed || envKey !== activeEnv) {
      buildDiorama({ ...wg, environment: envKey, location: sceneData?.location });
    } else if (wg.weather && wg.weather !== activeWeather) {
      rebuildWeather(wg.weather);
    }
    if (sceneData?.camera) setCameraMode(sceneData.camera);
    syncEntities(partyList, sceneData?.npcs || [], sceneData?.background_npcs || []);
  }

  return { init, setQuality, setCameraMode, buildDiorama, syncEntities, applySceneDirector, playFx, triggerAction, isReady: () => ready };
})();
