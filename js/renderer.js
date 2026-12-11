/* WIZARDSPIRE BETA 0.3 — Calibrated 2D HD Pixel-Art Engine (50 Characters · 50 Creatures · 50 Locations) */
window.WS_RENDERER = (() => {
  const TAU = Math.PI * 2;
  let canvas, ctx;
  let ready = false;
  let quality = 'high';
  let cameraMode = 'establishing';
  let panX = 0, targetPanX = 0, dragX = null;
  let zoomCur = 1.0, zoomTarget = 1.0;
  let lastNow = performance.now(), t0 = lastNow;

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

  const BG_FILES = {
    tavern:    './assets/bg_tavern.jpg',
    speakeasy: './assets/bg_speakeasy.jpg',
    village:   './assets/bg_village.jpg',
    forest:    './assets/bg_forest.jpg',
    prison:    './assets/bg_prison.jpg',
    tower:     './assets/bg_tower.jpg',
    volcano:   './assets/bg_volcano.jpg',
    snow:      './assets/bg_snow.jpg',
    harbor:    './assets/bg_harbor.jpg',
    cosmic:    './assets/bg_cosmic.jpg'
  };

  // All 100 sprites are bespoke HD pixel art pre-normalized to 256x256 cells with feet planted at y=250
  // and true relative body heights baked directly into pixel dimensions!
  const BASE_SHEETS = {
    wizard:    { src: './assets/sprite_wizard.png',      frames: 6 },
    cop:       { src: './assets/sprite_cop.png',         frames: 6 },
    demon:     { src: './assets/sprite_demon.png',       frames: 6 },
    goblin:    { src: './assets/sprite_goblin.png',      frames: 6 },
    bartender: { src: './assets/npc_bartender.png',      frames: 1 },
    merchant:  { src: './assets/npc_merchant.png',       frames: 1 },
    knight:    { src: './assets/npc_knight.png',         frames: 1 },
    skeleton:  { src: './assets/npc_skeleton.png',       frames: 1 },
    fairy:     { src: './assets/npc_fairy.png',          frames: 1 },
    cat:       { src: './assets/npc_cat.png',            frames: 1 },
    dragon:    { src: './assets/npc_dragon.png',         frames: 1 },
    mushroom:  { src: './assets/npc_mushroom.png',       frames: 1 },
    c1:        { src: './assets/atlas_chars_1.png',      frames: 1, cols: 4 },
    c2:        { src: './assets/atlas_chars_2.png',      frames: 1, cols: 4 },
    c3:        { src: './assets/atlas_chars_3.png',      frames: 1, cols: 4 },
    c4:        { src: './assets/atlas_chars_4.png',      frames: 1, cols: 4 },
    m1:        { src: './assets/atlas_creatures_1.png',  frames: 1, cols: 4 },
    m2:        { src: './assets/atlas_creatures_2.png',  frames: 1, cols: 4 },
    m3:        { src: './assets/atlas_creatures_3.png',  frames: 1, cols: 4 },
    m4:        { src: './assets/atlas_creatures_4.png',  frames: 1, cols: 3 }
  };

  let activeEnv = 'tavern';
  let activeTimeOfDay = 'dusk';
  let activeWeather = 'fireflies';
  let fgActors = new Map();
  let bgActors = new Map();
  let weatherBits = [];
  let vfxList = [];
  let sparks = [];

  function preloadAssets() {
    for (let src of Object.values(BG_FILES)) loadImg(src);
    for (let s of Object.values(BASE_SHEETS)) loadImg(s.src);
  }

  function resolveVisualSpec(cfg) {
    let reg = window.WS_REGISTRY;
    let key = reg ? reg.resolveArchetype(cfg.look || cfg.role || 'wizard') : 'wizard';
    let arch = reg?.ARCHETYPES?.[key] || { base: 'wizard', hue: 0, sat: 100, br: 100, sizeMul: 1.0, aura: '', hover: false };
    let base = arch.base || 'wizard';
    let atlasIdx = -1;
    if (base.includes(':')) {
      let parts = base.split(':');
      base = parts[0];
      atlasIdx = Number(parts[1]) || 0;
    }
    return {
      archKey: key,
      base,
      atlasIdx,
      frames: BASE_SHEETS[base]?.frames || 1,
      hue: cfg.spriteHue !== undefined ? Number(cfg.spriteHue) : (arch.hue || 0),
      sat: cfg.spriteSat !== undefined ? Number(cfg.spriteSat) : (arch.sat || 100),
      br:  cfg.spriteBr  !== undefined ? Number(cfg.spriteBr)  : (arch.br  || 100),
      sizeMul: (arch.sizeMul || 1.0) * (cfg.stature ? Number(cfg.stature) : 1.0),
      aura: cfg.aura !== undefined ? cfg.aura : (arch.aura || ''),
      hover: !!arch.hover
    };
  }

  function buildFilterString(hue, sat, br, isBg = false) {
    let parts = [];
    if (hue) parts.push(`hue-rotate(${Math.round(hue)}deg)`);
    let finalSat = Math.round((sat || 100) * (isBg ? 0.88 : 1.0));
    let finalBr = Math.round((br || 100) * (isBg ? 0.80 : 1.0));
    if (finalSat !== 100) parts.push(`saturate(${finalSat}%)`);
    if (finalBr !== 100) parts.push(`brightness(${finalBr}%)`);
    return parts.length ? parts.join(' ') : 'none';
  }

  function drawSpriteCell(targetCtx, spec, frameIdx, cx, footY, cellPx, facing, tilt, t, isBg = false) {
    let sheet = BASE_SHEETS[spec.base] || BASE_SHEETS.wizard;
    let rec = loadImg(sheet.src);

    // Optional animated pixel aura ring behind character!
    if (spec.aura && !isBg) {
      targetCtx.save();
      let pulse = 0.22 + 0.14 * Math.sin(t * 4.0);
      targetCtx.fillStyle = spec.aura;
      targetCtx.globalAlpha = pulse;
      targetCtx.beginPath();
      targetCtx.ellipse(cx, footY - cellPx * 0.28, cellPx * 0.24, cellPx * 0.30, 0, 0, TAU);
      targetCtx.fill();
      targetCtx.strokeStyle = spec.aura;
      targetCtx.globalAlpha = 0.55;
      targetCtx.lineWidth = 2;
      targetCtx.beginPath();
      targetCtx.ellipse(cx, footY - 2, cellPx * 0.25, cellPx * 0.065, 0, 0, TAU);
      targetCtx.stroke();
      targetCtx.restore();
    }

    // Grounded soft shadow proportional to sprite size
    targetCtx.save();
    targetCtx.fillStyle = isBg ? 'rgba(6, 5, 16, 0.36)' : 'rgba(6, 5, 16, 0.52)';
    targetCtx.beginPath();
    targetCtx.ellipse(cx, footY + 2, cellPx * 0.24, cellPx * 0.058, 0, 0, TAU);
    targetCtx.fill();
    targetCtx.restore();

    if (!rec.loaded) return;
    targetCtx.save();
    targetCtx.imageSmoothingEnabled = false;
    targetCtx.translate(Math.round(cx), Math.round(footY));
    if (tilt) targetCtx.rotate(tilt);
    targetCtx.scale(facing, 1);
    targetCtx.filter = buildFilterString(spec.hue, spec.sat, spec.br, isBg);

    if (sheet.cols > 1 && spec.atlasIdx >= 0) {
      let col = spec.atlasIdx % sheet.cols, row = Math.floor(spec.atlasIdx / sheet.cols);
      targetCtx.drawImage(rec.img, col * 256, row * 256, 256, 256, -cellPx / 2, -cellPx, cellPx, cellPx);
    } else if (sheet.frames > 1) {
      let fw = rec.img.width / sheet.frames;
      let fh = rec.img.height;
      targetCtx.drawImage(rec.img, (frameIdx % sheet.frames) * fw, 0, fw, fh, -cellPx / 2, -cellPx, cellPx, cellPx);
    } else {
      targetCtx.drawImage(rec.img, -cellPx / 2, -cellPx, cellPx, cellPx);
    }
    targetCtx.restore();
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
        vy: (activeWeather === 'rain' || activeWeather === 'storm') ? 0.65 + Math.random() * 0.35
          : (activeWeather === 'snow' || activeWeather === 'petals' || activeWeather === 'ash') ? 0.07 + Math.random() * 0.08
          : -(0.04 + Math.random() * 0.06),
        size: 2 + Math.floor(Math.random() * 3),
        phase: Math.random() * TAU
      });
    }
  }

  function buildDiorama(wg) {
    let reg = window.WS_REGISTRY;
    activeEnv = reg ? reg.resolveEnv(wg?.environment, wg?.location || '') : (wg?.environment || 'tavern');
    let envDef = reg?.ENVIRONMENTS?.[activeEnv] || { bg: 'tavern', weather: 'fireflies' };
    loadImg(BG_FILES[envDef.bg] || BG_FILES.tavern);
    rebuildWeather(wg?.weather || envDef.weather || 'fireflies');
  }

  function syncEntities(partyList = [], fgNpcs = [], bgNpcs = []) {
    if (!ready) return;

    let desiredFg = new Map();
    const pSlice = (partyList || []).slice(0, 4);
    const leftX = { 1: [0.23], 2: [0.15, 0.30], 3: [0.11, 0.23, 0.35], 4: [0.09, 0.19, 0.29, 0.39] }[pSlice.length] || [0.23];
    pSlice.forEach((p, idx) => {
      let id = p.id || `party_${idx}_${String(p.name || 'hero').toLowerCase()}`;
      let spec = resolveVisualSpec(p);
      desiredFg.set(id, {
        id, name: p.name || 'Rook', spec,
        tx: leftX[idx] ?? 0.23, ty: 0.89 + (idx % 2 ? 0.015 : -0.01),
        facing: 1, crowdMul: pSlice.length >= 3 ? 0.90 : 1.0,
        anim: p.anim || 'idle', speech: '', isParty: true
      });
    });

    const nSlice = (fgNpcs || []).slice(0, 4);
    const rightX = { 1: [0.74], 2: [0.64, 0.82], 3: [0.58, 0.73, 0.87], 4: [0.53, 0.65, 0.77, 0.89] }[nSlice.length] || [];
    nSlice.forEach((n, idx) => {
      let id = n.id || `npc_${String(n.name || idx).toLowerCase().replace(/\s+/g, '_')}`;
      let spec = resolveVisualSpec(n);
      desiredFg.set(id, {
        id, name: n.name || 'Stranger', spec,
        tx: rightX[idx] ?? 0.74, ty: 0.89 + (idx % 2 ? -0.012 : 0.012),
        facing: -1, crowdMul: nSlice.length >= 3 ? 0.90 : 1.0,
        anim: n.anim || 'idle', speech: n.speech || '', isParty: false
      });
    });

    for (let id of Array.from(fgActors.keys())) {
      if (!desiredFg.has(id)) fgActors.delete(id);
    }

    for (let [id, cfg] of desiredFg.entries()) {
      let ex = fgActors.get(id);
      if (!ex) {
        // Pull-in smoothly from mid-ground walkway if this NPC was wandering in the background!
        let bgMatch = null;
        for (let [bid, b] of bgActors.entries()) {
          if (b.name.toLowerCase() === cfg.name.toLowerCase() || bid === id) {
            bgMatch = b; bgActors.delete(bid); break;
          }
        }
        let startX = bgMatch ? bgMatch.x : (cfg.isParty ? cfg.tx : Math.min(0.95, cfg.tx + 0.14));
        let startY = bgMatch ? bgMatch.y : (cfg.isParty ? cfg.ty : 0.68);
        let startDepth = bgMatch ? 0.56 : (cfg.isParty ? 1.0 : 0.66);
        ex = { ...cfg, x: startX, y: startY, depthScale: startDepth, oneShot: null, phase: Math.random() * TAU };
        fgActors.set(id, ex);
      } else {
        ex.name = cfg.name; ex.spec = cfg.spec;
        ex.tx = cfg.tx; ex.ty = cfg.ty; ex.facing = cfg.facing;
        ex.crowdMul = cfg.crowdMul; ex.anim = cfg.anim; ex.speech = cfg.speech;
      }
      loadImg((BASE_SHEETS[ex.spec.base] || BASE_SHEETS.wizard).src);
    }

    let fgNames = new Set(Array.from(fgActors.values()).map(a => a.name.toLowerCase()));
    let nextBg = new Map();
    (bgNpcs || []).slice(0, 4).forEach((bn, idx) => {
      if (fgNames.has(String(bn.name || '').toLowerCase())) return;
      let bid = bn.id || `bg_${String(bn.name || idx).toLowerCase().replace(/\s+/g, '_')}`;
      let old = bgActors.get(bid);
      let baseX = 0.19 + idx * 0.21;
      let spec = resolveVisualSpec(bn);
      loadImg((BASE_SHEETS[spec.base] || BASE_SHEETS.merchant).src);
      nextBg.set(bid, {
        id: bid, name: bn.name || 'Local', spec,
        x: old ? old.x : baseX, y: 0.67 + (idx % 2) * 0.03,
        baseX, range: 0.10 + (idx % 3) * 0.035, speed: 0.34 + (idx % 3) * 0.11,
        phase: old ? old.phase : (idx * 1.9 + 0.5), facing: old ? old.facing : (idx % 2 ? 1 : -1)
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
      let a = Math.random() * TAU, s = (0.3 + Math.random() * 0.85) * speed;
      sparks.push({ x: nx, y: ny, vx: Math.cos(a) * s * 0.75, vy: Math.sin(a) * s - 0.18, color: i % 3 === 0 ? '#ffffff' : color, size: 3 + Math.floor(Math.random() * 4), age: 0, life: 0.5 + Math.random() * 0.55 });
    }
    if (sparks.length > 180) sparks = sparks.slice(-180);
  }

  function triggerAction(actorName, kind, targetName = '', dur = 0.95) {
    let a = findActor(actorName, 0), b = findActor(targetName, 1);
    if (a) a.oneShot = { kind, start: performance.now(), dur: dur * 1000, tx: b ? b.x : a.x };
  }

  function playFx(fx) {
    if (!ready || !fx) return;
    let reg = window.WS_REGISTRY?.MAGIC_SCHOOLS || {};
    let sc = reg[String(fx.school || 'arcane').toLowerCase()] || { color: '#a855f7', secondary: '#f0abfc' };
    let color = (fx.color && /^#[0-9a-fA-F]{6}$/.test(fx.color)) ? fx.color : sc.color;
    let secondary = sc.secondary || '#ffffff';

    let src = findActor(fx.actor, 0);
    let dst = (fx.target && String(fx.target).toLowerCase() === 'center') ? null : findActor(fx.target, fgActors.size > 1 ? 1 : 0);
    if (src && dst && src === dst && fgActors.size > 1) dst = Array.from(fgActors.values()).find(x => x !== src) || dst;

    let sx = src ? src.x : 0.24, sy = src ? src.y - 0.15 : 0.74;
    let dx = dst ? dst.x : 0.52, dy = dst ? dst.y - 0.15 : 0.74;
    let tp = String(fx.type || 'flourish').toLowerCase();

    vfxList.push({ type: tp, color, secondary, sx, sy, dx, dy, age: 0, dur: 1.15, impacted: false });
    if (tp === 'dizzy') triggerAction(fx.actor, 'fall', fx.actor, 1.3);
    else if (tp === 'shield' || tp === 'shield_block' || tp === 'heal' || tp === 'heal_aura' || tp === 'flourish') {
      triggerAction(fx.actor, 'cast', fx.actor, 1.0);
      burst2D(sx, sy, color, 16, 0.28);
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
    let fontSize = Math.max(12, Math.min(14.5, Math.round(maxCanvasW / 80)));
    ctx.font = `700 ${fontSize}px Georgia, serif`;
    let maxW = Math.min(230, maxCanvasW * 0.34);
    let words = raw.split(' '), lines = [], cur = '';
    for (let w of words) {
      let test = cur ? (cur + ' ' + w) : w;
      if (ctx.measureText(test).width <= maxW || !cur) cur = test;
      else { lines.push(cur); cur = w; if (lines.length === 2) break; }
    }
    if (cur) lines.push(cur);
    let widest = Math.max(...lines.map(l => ctx.measureText(l).width), 60);
    let padX = 12, padY = 6, lineH = Math.round(fontSize * 1.3);
    let bw = Math.ceil(widest + padX * 2), bh = Math.ceil(lines.length * lineH + padY * 2);
    let bx = Math.max(10, Math.min(maxCanvasW - bw - 10, Math.round(px - bw / 2)));
    let by = Math.max(10, Math.round(py - bh - 12));

    ctx.fillStyle = 'rgba(250, 241, 224, 0.96)';
    ctx.strokeStyle = '#332442'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 8);
    else ctx.rect(bx, by, bw, bh);
    ctx.fill(); ctx.stroke();

    let tx = Math.max(bx + 14, Math.min(bx + bw - 14, px));
    ctx.beginPath(); ctx.moveTo(tx - 6, by + bh - 1); ctx.lineTo(tx, by + bh + 9); ctx.lineTo(tx + 6, by + bh - 1); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(250, 241, 224, 0.98)'; ctx.fillRect(tx - 5, by + bh - 3, 10, 4);

    ctx.fillStyle = '#1b1426'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    lines.forEach((l, i) => ctx.fillText(l, bx + bw / 2, by + padY + lineH * (i + 0.5)));
    ctx.restore();
  }

  function drawBiomeOverlay(overlay, W, H, t) {
    if (!overlay || quality === 'low') return;
    ctx.save();
    if (overlay === 'mafia_drapes') {
      // Rich crimson velvet side curtains for Syndicate Speakeasy / Soul Vault!
      ctx.fillStyle = 'rgba(95, 12, 32, 0.42)';
      ctx.fillRect(0, 0, W * 0.06, H);
      ctx.fillRect(W * 0.94, 0, W * 0.06, H);
      ctx.fillStyle = 'rgba(230, 188, 120, 0.35)';
      ctx.fillRect(W * 0.06, 0, 3, H);
      ctx.fillRect(W * 0.94 - 3, 0, 3, H);
    } else if (overlay === 'lava_glow') {
      let g = ctx.createLinearGradient(0, H * 0.65, 0, H);
      g.addColorStop(0, 'rgba(249,115,22,0)');
      g.addColorStop(1, `rgba(239,68,68,${0.22 + Math.sin(t * 3) * 0.06})`);
      ctx.fillStyle = g; ctx.fillRect(0, H * 0.65, W, H * 0.35);
    } else if (overlay === 'frost_rim') {
      let g = ctx.createLinearGradient(0, 0, 0, H * 0.25);
      g.addColorStop(0, 'rgba(186,230,253,0.22)'); g.addColorStop(1, 'rgba(186,230,253,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.25);
    } else if (overlay === 'cosmic_rings') {
      ctx.strokeStyle = 'rgba(232,121,249,0.28)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(W * 0.5, H * 0.34, 65 + Math.sin(t * 2) * 8, t, t + Math.PI * 1.4); ctx.stroke();
      ctx.strokeStyle = 'rgba(56,189,248,0.26)';
      ctx.beginPath(); ctx.arc(W * 0.5, H * 0.34, 42, -t * 1.3, -t * 1.3 + Math.PI * 1.3); ctx.stroke();
    } else if (overlay === 'police_siren') {
      let leftA = 0.08 + 0.07 * Math.sin(t * 3.5);
      let rightA = 0.08 - 0.07 * Math.sin(t * 3.5);
      ctx.fillStyle = `rgba(56,189,248,${leftA})`; ctx.fillRect(0, 0, W * 0.35, H * 0.28);
      ctx.fillStyle = `rgba(244,63,94,${rightA})`; ctx.fillRect(W * 0.65, 0, W * 0.35, H * 0.28);
    } else if (overlay === 'fog_bank' || overlay === 'steam' || overlay === 'toxic_mist') {
      let col = overlay === 'toxic_mist' ? 'rgba(132,204,22,0.16)' : 'rgba(203,213,225,0.16)';
      let g = ctx.createLinearGradient(0, H * 0.58, 0, H);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, col);
      ctx.fillStyle = g; ctx.fillRect(0, H * 0.58, W, H * 0.42);
    } else if (overlay === 'ocean_shimmer') {
      ctx.fillStyle = `rgba(56,189,248,${0.12 + Math.sin(t * 2.2) * 0.04})`;
      ctx.fillRect(0, H * 0.72, W, H * 0.28);
    }
    ctx.restore();
  }

  function drawActor(a, W, H, t, now, dt, isBg = false) {
    let spec = a.spec;
    let baseCell = Math.min(H * 0.44, 178); // Unified calibrated cell scale so ALL sprites have true relative heights!
    let drawX, drawY, cellPx, facing = a.facing || 1, frameIdx = 0;
    let bobY = 0, tilt = 0, hopY = 0;

    if (isBg) {
      let walk = Math.sin(t * a.speed + a.phase), vel = Math.cos(t * a.speed + a.phase);
      a.x = Math.max(0.08, Math.min(0.92, a.baseX + walk * a.range));
      facing = vel >= 0 ? 1 : -1; a.facing = facing;
      drawX = a.x * W; drawY = a.y * H;
      cellPx = baseCell * 0.56 * spec.sizeMul;
      if (spec.frames === 6) frameIdx = Math.floor(t * 4.5 + a.phase) % 2 === 0 ? 1 : 2;
      bobY = spec.hover ? Math.sin(t * 3.8 + a.phase) * 6 + 10 : Math.abs(Math.sin(t * 5.2 + a.phase)) * 3.5;
    } else {
      let dx = a.tx - a.x, dy = a.ty - a.y, dist = Math.hypot(dx, dy), moving = dist > 0.008;
      if (moving) {
        let step = Math.min(dist, dt * 0.44);
        a.x += (dx / dist) * step; a.y += (dy / dist) * step;
        facing = dx >= 0 ? 1 : -1;
      }
      a.depthScale += (1.0 - a.depthScale) * Math.min(1, dt * 5.5);
      drawX = a.x * W; drawY = a.y * H;
      cellPx = baseCell * a.depthScale * (a.crowdMul || 1.0) * spec.sizeMul;

      if (moving) {
        frameIdx = spec.frames === 6 ? (Math.floor(t * 7) % 2 === 0 ? 1 : 2) : 0;
        bobY = Math.abs(Math.sin(t * 9)) * 4.5;
      } else if (a.oneShot) {
        let p = (now - a.oneShot.start) / a.oneShot.dur;
        if (p >= 1) a.oneShot = null;
        else {
          let wave = Math.sin(p * Math.PI);
          if (a.oneShot.kind === 'attack') {
            let dash = p < 0.45 ? (p / 0.45) : (1 - (p - 0.45) / 0.55);
            drawX += (a.oneShot.tx - a.x) * W * 0.28 * dash;
            if (spec.frames === 6) frameIdx = p < 0.26 ? 3 : p < 0.78 ? 4 : 0;
            else { hopY = wave * 12; tilt = facing * 0.14 * wave; }
          } else if (a.oneShot.kind === 'cast') {
            if (spec.frames === 6) frameIdx = p < 0.48 ? 3 : 4;
            hopY = wave * 14;
          } else if (a.oneShot.kind === 'hurt' || a.oneShot.kind === 'fall') {
            drawX -= facing * 16 * wave;
            if (spec.frames === 6) frameIdx = 5;
            else { tilt = -facing * 0.2 * wave; hopY = wave * 7; }
          }
        }
      } else {
        if (spec.hover) bobY = Math.sin(t * 3.4 + a.phase) * 8 + 14;
        else bobY = Math.sin(t * 2.3 + a.phase) * 2.0;
        if (a.anim === 'dance' || a.anim === 'celebrate') hopY = Math.abs(Math.sin(t * 6.5)) * 10;
        else if (a.anim === 'laugh') bobY = Math.abs(Math.sin(t * 9)) * 4.5;
      }
    }

    drawSpriteCell(ctx, spec, frameIdx, drawX, drawY - bobY - hopY, cellPx, facing, tilt, t, isBg);
    if (!isBg && a.speech) {
      drawSpeechBubble(drawX, drawY - cellPx * 0.82 - bobY - 4, a.speech, W);
    }
  }

  function render2DVfx(W, H, dt, t) {
    for (let i = sparks.length - 1; i >= 0; i--) {
      let sp = sparks[i]; sp.age += dt;
      if (sp.age >= sp.life) { sparks.splice(i, 1); continue; }
      sp.vy += 0.95 * dt; sp.x += sp.vx * dt; sp.y += sp.vy * dt;
      if (sp.y > 0.90) { sp.y = 0.90; sp.vy = -Math.abs(sp.vy) * 0.45; }
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - sp.age / sp.life);
      ctx.fillStyle = sp.color; ctx.fillRect(Math.round(sp.x * W), Math.round(sp.y * H), sp.size, sp.size);
      ctx.restore();
    }
    for (let i = vfxList.length - 1; i >= 0; i--) {
      let fx = vfxList[i]; fx.age += dt;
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
          let rad = fx.type === 'meteor' ? 28 : 16;
          ctx.fillStyle = fx.color; ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.arc(cx, cy, rad * 1.7, 0, TAU); ctx.fill();
          ctx.fillStyle = fx.secondary; ctx.globalAlpha = 0.95; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, TAU); ctx.fill();
        } else {
          if (!fx.impacted) { fx.impacted = true; burst2D(fx.dx, fx.dy, fx.color, 26, 0.48); }
          let imp = (p - 0.55) / 0.45;
          ctx.strokeStyle = fx.color; ctx.lineWidth = 5 * (1 - imp);
          ctx.beginPath(); ctx.arc(dx, dy, 16 + imp * 95, 0, TAU); ctx.stroke();
        }
      } else if (fx.type === 'lightning' || fx.type === 'arcane_beam' || fx.type === 'bullet_barrage') {
        ctx.strokeStyle = fx.color; ctx.lineWidth = fx.type === 'arcane_beam' ? 13 * wave : 5 * wave;
        ctx.beginPath(); ctx.moveTo(sx, sy);
        let segs = fx.type === 'lightning' ? 7 : 3;
        for (let k = 1; k < segs; k++) {
          let u = k / segs;
          ctx.lineTo(sx + (dx - sx) * u, sy + (dy - sy) * u + (fx.type === 'lightning' ? Math.sin(k * 9 + t * 28) * 24 : 0));
        }
        ctx.lineTo(dx, dy); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(2, ctx.lineWidth * 0.4); ctx.stroke();
        if (!fx.impacted && p > 0.22) { fx.impacted = true; burst2D(fx.dx, fx.dy, fx.color, 22, 0.45); }
      } else if (fx.type === 'swarm' || fx.type === 'dizzy' || fx.type === 'toxic_cloud') {
        let cx = fx.type === 'dizzy' ? sx : dx, cy = fx.type === 'dizzy' ? sy - 42 : dy;
        for (let k = 0; k < 8; k++) {
          let a = t * 7 + k * (TAU / 8);
          let rx = cx + Math.cos(a) * (fx.type === 'dizzy' ? 28 : 44), ry = cy + Math.sin(a) * (fx.type === 'dizzy' ? 10 : 24);
          ctx.fillStyle = k % 2 ? fx.color : fx.secondary; ctx.globalAlpha = wave;
          let sz = fx.type === 'toxic_cloud' ? 14 : 6;
          ctx.fillRect(Math.round(rx - sz / 2), Math.round(ry - sz / 2), sz, sz);
        }
      } else if (fx.type === 'shield' || fx.type === 'shield_block') {
        ctx.strokeStyle = fx.color; ctx.lineWidth = 4; ctx.globalAlpha = 0.85 * wave;
        ctx.beginPath(); ctx.arc(sx, sy, 46 + wave * 12, 0, TAU); ctx.stroke();
        ctx.fillStyle = fx.color; ctx.globalAlpha = 0.22 * wave; ctx.fill();
      } else if (fx.type === 'time_rewind') {
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4; ctx.globalAlpha = 0.85 * wave;
        ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, 55 + wave * 45, -t * 5, -t * 5 + Math.PI * 1.5); ctx.stroke();
        ctx.strokeStyle = '#38bdf8';
        ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, 35 + wave * 28, t * 6, t * 6 + Math.PI * 1.4); ctx.stroke();
      } else {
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
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;

    zoomTarget = cameraMode === 'closeup' ? 1.14 : cameraMode === 'duel' ? 1.06 : 1.0;
    zoomCur += (zoomTarget - zoomCur) * Math.min(1, dt * 4);
    let autoPan = cameraMode === 'orbit' ? Math.sin(t * 0.35) * 26 : targetPanX;
    panX += (autoPan - panX) * Math.min(1, dt * 5);

    ctx.save();
    ctx.translate(W / 2 + panX, H / 2); ctx.scale(zoomCur, zoomCur); ctx.translate(-W / 2, -H / 2);

    let envDef = window.WS_REGISTRY?.ENVIRONMENTS?.[activeEnv] || { bg: 'tavern', tint: null, overlay: null };
    let bgRec = loadImg(BG_FILES[envDef.bg] || BG_FILES.tavern);
    ctx.fillStyle = '#12101f'; ctx.fillRect(0, 0, W, H);
    if (bgRec.loaded) {
      let iw = bgRec.img.width, ih = bgRec.img.height, sc = Math.max(W / iw, H / ih);
      let dw = iw * sc, dh = ih * sc;
      ctx.drawImage(bgRec.img, (W - dw) / 2, (H - dh) * 0.65, dw, dh);
    }

    if (envDef.tint) { ctx.fillStyle = envDef.tint; ctx.fillRect(0, 0, W, H); }
    if (activeTimeOfDay === 'night' || activeTimeOfDay === 'midnight') {
      ctx.fillStyle = 'rgba(10, 16, 40, 0.22)'; ctx.fillRect(0, 0, W, H);
    } else if (activeTimeOfDay === 'dawn') {
      ctx.fillStyle = 'rgba(235, 130, 85, 0.12)'; ctx.fillRect(0, 0, W, H);
    }
    drawBiomeOverlay(envDef.overlay, W, H, t);

    for (let bg of bgActors.values()) drawActor(bg, W, H, t, now, dt, true);
    let sortedFg = Array.from(fgActors.values()).sort((a, b) => a.y - b.y);
    for (let fg of sortedFg) drawActor(fg, W, H, t, now, dt, false);
    render2DVfx(W, H, dt, t);

    for (let wp of weatherBits) {
      wp.x = (wp.x + wp.vx * dt + 1) % 1; wp.y = (wp.y + wp.vy * dt + 1) % 1;
      let px = Math.round(wp.x * W), py = Math.round(wp.y * H);
      if (activeWeather === 'rain' || activeWeather === 'storm') {
        ctx.fillStyle = 'rgba(147, 197, 253, 0.65)'; ctx.fillRect(px, py, 2, 11);
      } else if (activeWeather === 'snow') {
        ctx.fillStyle = 'rgba(248, 250, 252, 0.85)'; ctx.fillRect(px + Math.round(Math.sin(t * 2 + wp.phase) * 6), py, wp.size, wp.size);
      } else if (activeWeather === 'embers') {
        ctx.fillStyle = wp.phase > 3 ? '#fb923c' : '#fde047'; ctx.fillRect(px, py, wp.size, wp.size);
      } else if (activeWeather === 'petals') {
        ctx.fillStyle = '#f9a8d4'; ctx.fillRect(px + Math.round(Math.sin(t * 2 + wp.phase) * 7), py, wp.size + 1, wp.size);
      } else if (activeWeather === 'toxic_spores') {
        ctx.fillStyle = wp.phase > 3 ? '#84cc16' : '#c084fc'; ctx.fillRect(px, py, wp.size, wp.size);
      } else {
        let glow = 0.45 + 0.55 * Math.sin(t * 3.2 + wp.phase);
        ctx.fillStyle = wp.phase > 3.1 ? `rgba(103, 232, 249, ${glow})` : `rgba(253, 224, 71, ${glow})`;
        ctx.fillRect(px + Math.round(Math.sin(t + wp.phase) * 5), py, wp.size, wp.size);
      }
    }
    ctx.restore();
  }

  // Live 2D Pixel Sprite Preview Renderer for the Pixel Character Studio & Picker Tiles!
  function renderSpritePreview(pCanvas, cfg, animMode = 'idle', t = 0) {
    if (!pCanvas) return;
    let pCtx = pCanvas.getContext('2d');
    let W = pCanvas.width, H = pCanvas.height;
    pCtx.clearRect(0, 0, W, H);
    let bg = pCtx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#1e1936'); bg.addColorStop(1, '#120f21');
    pCtx.fillStyle = bg; pCtx.fillRect(0, 0, W, H);
    let floorH = Math.max(6, Math.round(H * 0.14));
    pCtx.fillStyle = 'rgba(230, 188, 120, 0.16)';
    pCtx.fillRect(0, H - floorH, W, floorH);
    let spec = resolveVisualSpec(cfg);
    let fIdx = 0;
    if (spec.frames === 6) {
      if (animMode === 'walk') fIdx = Math.floor(t * 5) % 2 === 0 ? 1 : 2;
      else if (animMode === 'attack') fIdx = [0, 3, 4, 4, 5][Math.floor(t * 5) % 5];
    }
    let isThumb = H <= 64;
    let bob = isThumb ? 0 : (spec.hover ? Math.sin(t * 3.5) * 6 + 8 : Math.sin(t * 2.5) * 2);
    let cellSz = isThumb ? Math.round(H * 0.96) : Math.round(H * 0.86 * spec.sizeMul);
    let footY = Math.round(H - Math.max(4, H * 0.10) - bob);
    drawSpriteCell(pCtx, spec, fIdx, W / 2, footY, cellSz, 1, 0, t, false);
  }

  function init(canvasEl) {
    canvas = canvasEl; ctx = canvas.getContext('2d');
    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', e => { dragX = e.clientX; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => {
      if (dragX !== null) { targetPanX = Math.max(-70, Math.min(70, targetPanX + (e.clientX - dragX) * 0.45)); dragX = e.clientX; }
    });
    canvas.addEventListener('pointerup', () => dragX = null);
    canvas.addEventListener('pointercancel', () => dragX = null);
    preloadAssets();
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

  return { init, setQuality, setCameraMode, buildDiorama, syncEntities, applySceneDirector, playFx, triggerAction, renderSpritePreview, isReady: () => ready };
})();
