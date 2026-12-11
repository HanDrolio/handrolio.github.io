/* WIZARDSPIRE BETA 0.1 — Stylized Chibi Cel-Shaded 3D Diorama Engine & Scene Director */
window.WS_RENDERER = (() => {
  const TAU = Math.PI * 2;
  let canvas, renderer, scene, camera;
  let hemiLight, keyLight, rimLight, hearthLight;
  let dioramaGroup = null, propsGroup = null, weatherGroup = null, skyGroup = null;
  let toonRamp = null;
  let texCache = new Map();
  let matCache = new Map();
  let faceTexCache = new Map();

  // Persistent Scene Director Entity Registries
  let characterMap = new Map(); // id -> entry
  let bgMap = new Map();        // id -> entry
  let propMap = new Map();      // id -> entry
  let animatedDecor = [];       // torches, portals, water, clouds, trees
  let weatherParticles = [];

  let activeEnvKey = '';
  let activeTimeOfDay = 'dusk';
  let activeWeather = 'fireflies';
  let quality = 'high';
  let orbitAngle = 0, dragX = null;
  let cameraMode = 'establishing';
  let camPosCurrent = new THREE.Vector3(0, 4.4, 12.2);
  let camLookCurrent = new THREE.Vector3(0, 1.35, 0);
  let lastNow = performance.now(), t0 = lastNow;
  let ready = false;

  // --- Procedural Hand-Painted Texture & Cel-Outline Helpers ---

  function seededRng(seed) {
    let a = (seed | 0) || 1337;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makePainterlyTex(kind) {
    if (texCache.has(kind)) return texCache.get(kind);
    let c = document.createElement('canvas'); c.width = 128; c.height = 128;
    let g = c.getContext('2d');
    let rng = seededRng(kind.length * 997 + 42);
    g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, 128, 128);

    if (kind === 'wood') {
      for (let i = 0; i < 42; i++) {
        let y = rng() * 128;
        g.fillStyle = rng() < 0.5 ? 'rgba(90,60,40,0.12)' : 'rgba(255,245,230,0.12)';
        g.fillRect(0, y, 128, 2 + rng() * 4);
      }
      g.strokeStyle = 'rgba(40,25,18,0.18)'; g.lineWidth = 2;
      for (let y = 24; y < 128; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); }
    } else if (kind === 'stone') {
      for (let i = 0; i < 65; i++) {
        let v = 205 + Math.floor(rng() * 45);
        g.fillStyle = `rgba(${v},${v},${v},0.45)`;
        g.beginPath(); g.arc(rng() * 128, rng() * 128, 4 + rng() * 12, 0, TAU); g.fill();
      }
      g.strokeStyle = 'rgba(45,40,60,0.18)'; g.lineWidth = 2;
      for (let y = 0; y < 128; y += 32) {
        g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke();
        for (let x = (y % 64 ? 16 : 0); x < 128; x += 42) {
          g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke();
        }
      }
    } else if (kind === 'grass') {
      for (let i = 0; i < 120; i++) {
        g.fillStyle = rng() < 0.5 ? 'rgba(255,255,230,0.16)' : 'rgba(40,70,40,0.14)';
        g.beginPath(); g.ellipse(rng() * 128, rng() * 128, 3 + rng() * 9, 2 + rng() * 5, rng() * Math.PI, 0, TAU); g.fill();
      }
    } else {
      // Soft hand-painted fabric/cloth brushstroke
      for (let i = 0; i < 80; i++) {
        g.fillStyle = rng() < 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(30,20,45,0.08)';
        g.fillRect(rng() * 128, rng() * 128, 10 + rng() * 24, 3 + rng() * 6);
      }
    }
    let tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    texCache.set(kind, tex);
    return tex;
  }

  function makeChibiFaceTex(skinHex, emotion = 'neutral', blink = false, isSkeleton = false) {
    let key = `${skinHex}:${emotion}:${blink ? 1 : 0}:${isSkeleton ? 1 : 0}`;
    if (faceTexCache.has(key)) return faceTexCache.get(key);
    let c = document.createElement('canvas'); c.width = 256; c.height = 128;
    let g = c.getContext('2d');
    g.fillStyle = skinHex || '#f2c8a8';
    g.fillRect(0, 0, 256, 128);

    // Center of front face on SphereGeometry UV is x=128, y=68
    let cx = 128, cy = 68;

    // Soft rosy chibi blush cheeks
    if (!isSkeleton) {
      g.fillStyle = emotion === 'angry' ? 'rgba(235,70,70,0.28)' : 'rgba(244,132,152,0.34)';
      g.beginPath(); g.ellipse(cx - 26, cy + 12, 11, 6, 0, 0, TAU); g.fill();
      g.beginPath(); g.ellipse(cx + 26, cy + 12, 11, 6, 0, 0, TAU); g.fill();
    }

    // Expressive oversized chibi eyes
    let drawEye = (ex) => {
      if (blink || emotion === 'sleepy') {
        g.strokeStyle = '#1b1626'; g.lineWidth = 4; g.lineCap = 'round';
        g.beginPath(); g.arc(ex, cy + 2, 10, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
        return;
      }
      if (emotion === 'happy') {
        g.strokeStyle = '#1b1626'; g.lineWidth = 4.5; g.lineCap = 'round';
        g.beginPath(); g.arc(ex, cy + 5, 10, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke();
        return;
      }
      if (isSkeleton) {
        g.fillStyle = '#151220';
        g.beginPath(); g.ellipse(ex, cy, 10, 12, 0, 0, TAU); g.fill();
        g.fillStyle = '#60f5ff';
        g.beginPath(); g.arc(ex, cy, 4.5, 0, TAU); g.fill();
        return;
      }
      // Large glossy anime/chibi iris
      g.fillStyle = '#ffffff';
      g.beginPath(); g.ellipse(ex, cy, 11, 13, 0, 0, TAU); g.fill();
      g.fillStyle = emotion === 'love' ? '#ec4899' : '#241b38';
      g.beginPath(); g.ellipse(ex, cy + 1, 8.5, 10.5, 0, 0, TAU); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(ex - 3, cy - 4, 3.6, 0, TAU); g.fill();
      g.beginPath(); g.arc(ex + 3, cy + 4, 1.8, 0, TAU); g.fill();
      // Upper lash arc
      g.strokeStyle = '#161124'; g.lineWidth = 3.2; g.lineCap = 'round';
      g.beginPath(); g.arc(ex, cy + 1, 11.5, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke();
    };
    drawEye(cx - 20);
    drawEye(cx + 20);

    // Eyebrows
    g.strokeStyle = '#241a2b'; g.lineWidth = 3; g.lineCap = 'round';
    if (emotion === 'angry' || emotion === 'determined') {
      g.beginPath(); g.moveTo(cx - 31, cy - 17); g.lineTo(cx - 10, cy - 11); g.stroke();
      g.beginPath(); g.moveTo(cx + 31, cy - 17); g.lineTo(cx + 10, cy - 11); g.stroke();
    } else if (emotion === 'sad' || emotion === 'shocked') {
      g.beginPath(); g.moveTo(cx - 30, cy - 12); g.lineTo(cx - 12, cy - 19); g.stroke();
      g.beginPath(); g.moveTo(cx + 30, cy - 12); g.lineTo(cx + 12, cy - 19); g.stroke();
    } else if (emotion === 'suspicious' || emotion === 'smug') {
      g.beginPath(); g.moveTo(cx - 30, cy - 14); g.lineTo(cx - 10, cy - 14); g.stroke();
      g.beginPath(); g.moveTo(cx + 10, cy - 17); g.lineTo(cx + 30, cy - 13); g.stroke();
    }

    // Expressive Mouth
    g.strokeStyle = '#5c2a3a'; g.fillStyle = '#8c3148'; g.lineWidth = 3; g.lineCap = 'round';
    if (emotion === 'shocked') {
      g.beginPath(); g.ellipse(cx, cy + 20, 6, 8, 0, 0, TAU); g.fill();
    } else if (emotion === 'happy' || emotion === 'love') {
      g.beginPath(); g.arc(cx, cy + 15, 9, 0.1 * Math.PI, 0.9 * Math.PI); g.fill();
    } else if (emotion === 'angry') {
      g.beginPath(); g.arc(cx, cy + 25, 8, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke();
    } else if (emotion === 'sad') {
      g.beginPath(); g.arc(cx, cy + 24, 7, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke();
    } else if (emotion === 'smug') {
      g.beginPath(); g.moveTo(cx - 7, cy + 19); g.quadraticCurveTo(cx + 2, cy + 22, cx + 10, cy + 15); g.stroke();
    } else {
      g.beginPath(); g.arc(cx, cy + 16, 6, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    }

    let tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    faceTexCache.set(key, tex);
    return tex;
  }

  function makeSpeechBubbleSprite(text) {
    let raw = String(text || '').replace(/\s+/g, ' ').trim();
    if (raw.length > 64) raw = raw.slice(0, 61).trimEnd() + '…';

    let c = document.createElement('canvas');
    let g = c.getContext('2d');
    let fontSize = 20;
    let fontSpec = `700 ${fontSize}px Georgia, serif`;
    g.font = fontSpec;

    // Word-wrap into up to 3 balanced lines that always fit comfortably inside the bubble!
    let maxLineW = 330;
    let words = raw.split(' ');
    let lines = [];
    let cur = '';
    for (let w of words) {
      let test = cur ? (cur + ' ' + w) : w;
      if (g.measureText(test).width <= maxLineW || !cur) {
        cur = test;
      } else {
        lines.push(cur);
        cur = w;
        if (lines.length === 2) break;
      }
    }
    if (cur) lines.push(cur);
    if (lines.length > 3) lines = lines.slice(0, 3);
    // Shrink font slightly if a single unbreakable word is still wider than maxLineW
    let widest = Math.max(...lines.map(l => g.measureText(l).width), 80);
    if (widest > maxLineW) {
      fontSize = Math.max(14, Math.floor(fontSize * (maxLineW / widest)));
      fontSpec = `700 ${fontSize}px Georgia, serif`;
      g.font = fontSpec;
      widest = Math.max(...lines.map(l => g.measureText(l).width), 80);
    }

    let padX = 28, padY = 16, lineH = Math.round(fontSize * 1.32), tailH = 20;
    let boxW = Math.ceil(Math.max(150, widest + padX * 2));
    let boxH = Math.ceil(lines.length * lineH + padY * 2);
    c.width = boxW + 20;
    c.height = boxH + tailH + 16;

    // Re-set font after resizing canvas (resizing clears canvas state!)
    g = c.getContext('2d');
    g.fillStyle = 'rgba(252, 244, 228, 0.96)';
    g.strokeStyle = '#4c3858'; g.lineWidth = 5;
    let bx = 10, by = 8, cx = c.width / 2;
    g.beginPath();
    if (g.roundRect) g.roundRect(bx, by, boxW, boxH, 18);
    else g.rect(bx, by, boxW, boxH);
    g.fill(); g.stroke();

    // Pointer tail cleanly attached to bottom center
    g.beginPath();
    g.moveTo(cx - 12, by + boxH - 2);
    g.lineTo(cx, by + boxH + tailH - 2);
    g.lineTo(cx + 12, by + boxH - 2);
    g.closePath();
    g.fill(); g.stroke();
    // Cover internal stroke seam between bubble and tail
    g.fillStyle = 'rgba(252, 244, 228, 0.98)';
    g.fillRect(cx - 10, by + boxH - 5, 20, 6);

    g.fillStyle = '#1f1829';
    g.font = fontSpec;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    let startY = by + padY + lineH / 2;
    lines.forEach((line, idx) => g.fillText(line, cx, startY + idx * lineH));

    let tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    let mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    let sp = new THREE.Sprite(mat);
    let scaleW = Math.min(3.35, Math.max(1.65, c.width / 135));
    let scaleH = scaleW * (c.height / c.width);
    sp.scale.set(scaleW, scaleH, 1);
    sp.userData.lineCount = lines.length;
    return sp;
  }

  function toonMat(hex, opts = {}) {
    let texKind = opts.tex || 'cloth';
    let glow = Number(opts.glow || 0);
    let opacity = opts.opacity ?? 1;
    let key = `${hex}:${texKind}:${glow.toFixed(2)}:${opacity.toFixed(2)}`;
    if (matCache.has(key)) return matCache.get(key);
    let col = new THREE.Color(hex || '#7c5cbf');
    let m = new THREE.MeshToonMaterial({
      color: col,
      map: opts.noTex ? null : makePainterlyTex(texKind),
      gradientMap: toonRamp,
      emissive: glow > 0 ? col : new THREE.Color(0x000000),
      emissiveIntensity: glow,
      transparent: opacity < 1,
      opacity,
      side: opts.double ? THREE.DoubleSide : THREE.FrontSide
    });
    matCache.set(key, m);
    return m;
  }

  function outlineMat(hex = '#1a1326') {
    let key = `outline:${hex}`;
    if (matCache.has(key)) return matCache.get(key);
    let m = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex), side: THREE.BackSide });
    matCache.set(key, m);
    return m;
  }

  function addOutlined(parent, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], inkHex = '#1a1326', outlineScale = 1.06) {
    let mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    mesh.scale.set(...scale);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (quality !== 'low' && outlineScale > 1) {
      let out = new THREE.Mesh(geo, outlineMat(inkHex));
      out.scale.setScalar(outlineScale);
      out.castShadow = false;
      mesh.add(out);
    }
    parent.add(mesh);
    return mesh;
  }

  // --- Modular Stylized Chibi Character Builder (24+ Archetypes + Full Customization!) ---

  function buildWeaponGroup(weaponKey, trimHex) {
    let g = new THREE.Group();
    let w = String(weaponKey || 'none').toLowerCase();
    if (w === 'none') return g;
    let woodM = toonMat('#6e472b', { tex: 'wood' });
    let steelM = toonMat('#cfd8e3', { tex: 'stone' });
    let glowM = toonMat(trimHex || '#c084fc', { noTex: true, glow: 0.95 });

    if (w === 'staff') {
      addOutlined(g, new THREE.CylinderGeometry(0.045, 0.055, 1.55, 8), woodM, [0, 0.45, 0]);
      addOutlined(g, new THREE.OctahedronGeometry(0.18, 0), glowM, [0, 1.32, 0], [0, 0, 0], [1, 1.25, 1], '#3b1d5e', 1.12);
    } else if (w === 'wand') {
      addOutlined(g, new THREE.CylinderGeometry(0.025, 0.04, 0.65, 8), woodM, [0, 0.12, 0.25], [Math.PI / 2.4, 0, 0]);
      addOutlined(g, new THREE.SphereGeometry(0.08, 10, 8), glowM, [0, 0.22, 0.56], [0, 0, 0], [1, 1, 1], '#3b1d5e', 1.15);
    } else if (w === 'sword') {
      addOutlined(g, new THREE.CylinderGeometry(0.04, 0.04, 0.26, 8), woodM, [0, 0, 0.1]);
      addOutlined(g, new THREE.BoxGeometry(0.28, 0.07, 0.08), toonMat('#e6b85c', { noTex: true }), [0, 0.14, 0.1]);
      addOutlined(g, new THREE.ConeGeometry(0.09, 0.92, 4), steelM, [0, 0.62, 0.1], [0, Math.PI / 4, 0]);
    } else if (w === 'axe') {
      addOutlined(g, new THREE.CylinderGeometry(0.045, 0.05, 1.15, 8), woodM, [0, 0.35, 0.08]);
      addOutlined(g, new THREE.CylinderGeometry(0.22, 0.28, 0.08, 6), steelM, [0, 0.78, 0.24], [0, 0, Math.PI / 2]);
    } else if (w === 'dagger') {
      addOutlined(g, new THREE.ConeGeometry(0.06, 0.46, 4), steelM, [0, 0.16, 0.24], [Math.PI / 2.4, 0, 0]);
    } else if (w === 'pistol') {
      let darkM = toonMat('#232630', { noTex: true });
      addOutlined(g, new THREE.BoxGeometry(0.11, 0.22, 0.12), darkM, [0, -0.02, 0.14], [0.22, 0, 0]);
      addOutlined(g, new THREE.BoxGeometry(0.11, 0.13, 0.40), toonMat('#393f4f', { noTex: true }), [0, 0.10, 0.30]);
    } else if (w === 'spellbook') {
      addOutlined(g, new THREE.BoxGeometry(0.30, 0.38, 0.10), toonMat('#5e2d82'), [0, 0.12, 0.24], [0.25, 0.2, 0]);
      addOutlined(g, new THREE.BoxGeometry(0.16, 0.20, 0.12), glowM, [0, 0.12, 0.24], [0.25, 0.2, 0], [1, 1, 1], '#241438', 1.0);
    } else if (w === 'shield') {
      addOutlined(g, new THREE.CylinderGeometry(0.36, 0.30, 0.08, 6), toonMat('#4f5d75', { tex: 'stone' }), [0, 0.12, 0.22], [Math.PI / 2, 0, 0]);
      addOutlined(g, new THREE.SphereGeometry(0.12, 10, 8), glowM, [0, 0.12, 0.28]);
    } else if (w === 'mug') {
      addOutlined(g, new THREE.CylinderGeometry(0.12, 0.11, 0.24, 10), woodM, [0, 0.1, 0.18]);
      addOutlined(g, new THREE.SphereGeometry(0.12, 10, 8), toonMat('#fff7db', { noTex: true }), [0, 0.22, 0.18], [0, 0, 0], [1, 0.55, 1]);
    } else if (w === 'lute') {
      addOutlined(g, new THREE.SphereGeometry(0.24, 12, 10), toonMat('#b56c3a', { tex: 'wood' }), [0, 0.08, 0.26], [0, 0, 0], [1, 1.2, 0.55]);
      addOutlined(g, new THREE.CylinderGeometry(0.04, 0.04, 0.55, 6), woodM, [0, 0.45, 0.26]);
    } else if (w === 'potion') {
      addOutlined(g, new THREE.SphereGeometry(0.15, 10, 8), toonMat('#4ade80', { noTex: true, glow: 0.85 }), [0, 0.08, 0.18]);
    } else if (w === 'lantern') {
      addOutlined(g, new THREE.CylinderGeometry(0.12, 0.10, 0.24, 6), toonMat('#fde047', { noTex: true, glow: 0.95 }), [0, -0.05, 0.22]);
    } else if (w === 'fishing_rod') {
      addOutlined(g, new THREE.CylinderGeometry(0.02, 0.035, 1.75, 6), woodM, [0, 0.52, 0.45], [0.65, 0, 0]);
    } else if (w === 'pickaxe') {
      addOutlined(g, new THREE.CylinderGeometry(0.035, 0.04, 1.05, 6), woodM, [0, 0.32, 0.12]);
      addOutlined(g, new THREE.TorusGeometry(0.28, 0.055, 6, 12, Math.PI * 0.7), steelM, [0, 0.72, 0.12], [0, Math.PI / 2, -0.35]);
    } else if (w === 'chains') {
      addOutlined(g, new THREE.TorusGeometry(0.12, 0.035, 6, 10), steelM, [0, -0.04, 0.15]);
    }
    return g;
  }

  function buildChibiCharacter(cfg) {
    let reg = window.WS_REGISTRY;
    let archKey = reg.resolveArchetype(cfg.role || cfg.look || 'wizard');
    let arch = reg.ARCHETYPES[archKey] || reg.ARCHETYPES.wizard;

    let outfitHex = cfg.color && /^#[0-9a-fA-F]{6}$/.test(cfg.color) ? cfg.color : arch.outfit;
    let skinHex = cfg.skin || arch.skin;
    let trimHex = cfg.trim || arch.trim;
    let hairHex = cfg.hairColor || arch.hair;
    let hatType = cfg.hat !== undefined ? cfg.hat : arch.hat;
    let accType = cfg.accessory !== undefined ? cfg.accessory : arch.accessory;
    let hairstyle = cfg.hairstyle || 'short';
    let weaponKey = (cfg.held_item && cfg.held_item !== 'none') ? cfg.held_item : arch.weapon;
    let emotion = cfg.emotion || 'neutral';
    let bodyKind = arch.body || 'humanoid';

    let root = new THREE.Group();
    // Grounded soft shadow disc under every chibi character!
    let shad = new THREE.Mesh(
      new THREE.CircleGeometry(bodyKind === 'boss' ? 0.95 : 0.56, 20),
      new THREE.MeshBasicMaterial({ color: 0x0b0714, transparent: true, opacity: 0.36, depthWrite: false })
    );
    shad.rotation.x = -Math.PI / 2; shad.position.y = 0.025;
    root.add(shad);

    let body = new THREE.Group();
    root.add(body);
    let rig = { root, body, head: null, armL: null, armR: null, legL: null, legR: null, wingL: null, wingR: null, cape: null, faceMesh: null, skinHex, isSkeleton: bodyKind === 'skeleton', bodyKind };

    let outfitM = toonMat(outfitHex, { tex: 'cloth' });
    let trimM = toonMat(trimHex, { noTex: true, glow: 0.25 });
    let skinM = toonMat(skinHex, { noTex: true });
    let hairM = toonMat(hairHex, { tex: 'cloth' });

    // --- NON-HUMANOID STYLIZED CHIBI CREATURES & FAMILIARS ---
    if (bodyKind === 'slime') {
      let sMesh = addOutlined(body, new THREE.SphereGeometry(0.56, 18, 14), toonMat(outfitHex, { noTex: true, opacity: 0.86, glow: 0.28 }), [0, 0.46, 0], [0, 0, 0], [1.1, 0.88, 1.05]);
      addOutlined(body, new THREE.SphereGeometry(0.24, 12, 10), toonMat(trimHex, { noTex: true, glow: 0.75 }), [0, 0.42, 0], [0, 0, 0], [1, 1, 1], '#14532d', 1.0);
      let faceMat = new THREE.MeshToonMaterial({ map: makeChibiFaceTex(outfitHex, emotion), gradientMap: toonRamp });
      sMesh.material = faceMat;
      rig.faceMesh = sMesh; rig.head = sMesh;
      return rig;
    }

    if (bodyKind === 'quadruped') {
      let big = archKey === 'wolf' ? 1.15 : 0.85;
      addOutlined(body, new THREE.CapsuleGeometry(0.24 * big, 0.48 * big, 8, 12), outfitM, [0, 0.48 * big, 0], [Math.PI / 2, 0, 0]);
      let head = new THREE.Group(); head.position.set(0, 0.74 * big, 0.42 * big); body.add(head); rig.head = head;
      let faceMat = new THREE.MeshToonMaterial({ map: makeChibiFaceTex(outfitHex, emotion), gradientMap: toonRamp });
      rig.faceMesh = addOutlined(head, new THREE.SphereGeometry(0.32 * big, 16, 12), faceMat, [0, 0, 0], [0, -Math.PI / 2, 0]);
      addOutlined(head, new THREE.ConeGeometry(0.11 * big, 0.24 * big, 6), hairM, [-0.18 * big, 0.28 * big, 0], [0, 0, 0.25]);
      addOutlined(head, new THREE.ConeGeometry(0.11 * big, 0.24 * big, 6), hairM, [0.18 * big, 0.28 * big, 0], [0, 0, -0.25]);
      // Legs & Tail
      let lGeo = new THREE.CapsuleGeometry(0.08 * big, 0.22 * big, 6, 8);
      rig.legL = addOutlined(body, lGeo, outfitM, [-0.18 * big, 0.20 * big, 0.22 * big]);
      rig.legR = addOutlined(body, lGeo, outfitM, [0.18 * big, 0.20 * big, 0.22 * big]);
      addOutlined(body, lGeo, outfitM, [-0.18 * big, 0.20 * big, -0.22 * big]);
      addOutlined(body, lGeo, outfitM, [0.18 * big, 0.20 * big, -0.22 * big]);
      rig.cape = addOutlined(body, new THREE.CapsuleGeometry(0.07 * big, 0.34 * big, 6, 8), hairM, [0, 0.62 * big, -0.45 * big], [0.85, 0, 0]);
      return rig;
    }

    if (bodyKind === 'owl') {
      addOutlined(body, new THREE.SphereGeometry(0.38, 16, 12), outfitM, [0, 0.72, 0], [0, 0, 0], [1, 1.2, 0.92]);
      let head = new THREE.Group(); head.position.set(0, 1.25, 0); body.add(head); rig.head = head;
      let faceMat = new THREE.MeshToonMaterial({ map: makeChibiFaceTex(skinHex, emotion), gradientMap: toonRamp });
      rig.faceMesh = addOutlined(head, new THREE.SphereGeometry(0.34, 16, 12), faceMat, [0, 0, 0], [0, -Math.PI / 2, 0]);
      addOutlined(head, new THREE.ConeGeometry(0.07, 0.16, 5), toonMat('#f59e0b', { noTex: true }), [0, -0.02, 0.34], [Math.PI / 2, 0, 0]);
      rig.wingL = addOutlined(body, new THREE.SphereGeometry(0.28, 10, 8), hairM, [-0.40, 0.80, -0.05], [0, 0, 0.35], [1.4, 0.45, 0.75]);
      rig.wingR = addOutlined(body, new THREE.SphereGeometry(0.28, 10, 8), hairM, [0.40, 0.80, -0.05], [0, 0, -0.35], [1.4, 0.45, 0.75]);
      return rig;
    }

    if (bodyKind === 'dragon') {
      addOutlined(body, new THREE.CapsuleGeometry(0.34, 0.56, 10, 12), outfitM, [0, 1.15, 0], [Math.PI / 2.2, 0, 0]);
      let head = new THREE.Group(); head.position.set(0, 1.56, 0.52); body.add(head); rig.head = head;
      let faceMat = new THREE.MeshToonMaterial({ map: makeChibiFaceTex(skinHex, emotion), gradientMap: toonRamp });
      rig.faceMesh = addOutlined(head, new THREE.SphereGeometry(0.36, 16, 12), faceMat, [0, 0, 0], [0, -Math.PI / 2, 0], [1, 0.92, 1.18]);
      addOutlined(head, new THREE.ConeGeometry(0.08, 0.32, 6), trimM, [-0.20, 0.32, -0.08], [-0.3, 0, 0.3]);
      addOutlined(head, new THREE.ConeGeometry(0.08, 0.32, 6), trimM, [0.20, 0.32, -0.08], [-0.3, 0, -0.3]);
      let wGeo = new THREE.ConeGeometry(0.45, 0.95, 4);
      rig.wingL = addOutlined(body, wGeo, toonMat(skinHex), [-0.62, 1.38, -0.06], [0.2, 0, 1.25], [1, 1, 0.22]);
      rig.wingR = addOutlined(body, wGeo, toonMat(skinHex), [0.62, 1.38, -0.06], [0.2, 0, -1.25], [1, 1, 0.22]);
      addOutlined(body, new THREE.ConeGeometry(0.16, 0.85, 8), outfitM, [0, 0.96, -0.68], [-1.3, 0, 0]);
      return rig;
    }

    if (bodyKind === 'elemental' || bodyKind === 'eyeball' || bodyKind === 'swarm') {
      if (bodyKind === 'swarm') {
        for (let i = 0; i < 6; i++) {
          let a = (i / 6) * TAU;
          let bx = Math.cos(a) * 0.45, by = 1.05 + (i % 3) * 0.25, bz = Math.sin(a) * 0.45;
          addOutlined(body, new THREE.SphereGeometry(0.14, 10, 8), toonMat('#facc15', { noTex: true, glow: 0.45 }), [bx, by, bz], [0, a, 0], [1, 0.85, 1.3]);
          addOutlined(body, new THREE.SphereGeometry(0.09, 8, 6), toonMat('#e0f2fe', { noTex: true, opacity: 0.85 }), [bx, by + 0.12, bz], [0, a, 0], [1.6, 0.3, 0.6], '#18181b', 1.0);
        }
        rig.head = body;
        return rig;
      }
      let core = addOutlined(body, new THREE.SphereGeometry(0.46, 16, 14), toonMat(skinHex, { noTex: true, glow: 0.65 }), [0, 1.32, 0]);
      rig.head = core;
      let orbRing = addOutlined(body, new THREE.TorusGeometry(0.72, 0.055, 8, 20), trimM, [0, 1.32, 0], [0.6, 0.3, 0]);
      rig.wingL = orbRing;
      if (bodyKind === 'eyeball') {
        addOutlined(core, new THREE.SphereGeometry(0.22, 12, 10), toonMat(outfitHex, { noTex: true, glow: 0.85 }), [0, 0, 0.36], [0, 0, 0], [1, 1, 0.35]);
        addOutlined(core, new THREE.SphereGeometry(0.11, 10, 8), toonMat('#0f172a', { noTex: true }), [0, 0, 0.44], [0, 0, 0], [1, 1, 0.3]);
      }
      return rig;
    }

    if (bodyKind === 'mimic') {
      addOutlined(body, new THREE.BoxGeometry(0.85, 0.46, 0.62), toonMat('#78350f', { tex: 'wood' }), [0, 0.34, 0]);
      rig.head = addOutlined(body, new THREE.CylinderGeometry(0.32, 0.32, 0.85, 10, 1, false, 0, Math.PI), toonMat('#92400e', { tex: 'wood' }), [0, 0.64, -0.14], [-0.32, 0, Math.PI / 2]);
      for (let tx of [-0.26, -0.09, 0.09, 0.26]) addOutlined(body, new THREE.ConeGeometry(0.055, 0.14, 5), toonMat('#ffffff', { noTex: true }), [tx, 0.56, 0.28], [Math.PI, 0, 0]);
      addOutlined(body, new THREE.CapsuleGeometry(0.10, 0.26, 6, 8), toonMat('#dc2626', { noTex: true }), [0, 0.50, 0.34], [1.2, 0, 0]);
      return rig;
    }

    // --- STYLIZED CHIBI HUMANOID (Oversized rounded head, cute expressive proportions!) ---
    let isFairy = bodyKind === 'fairy';
    let isGhost = bodyKind === 'ghost';
    let isBoss = bodyKind === 'boss';
    let hMul = isFairy ? 0.68 : bodyKind === 'small' ? 0.82 : isBoss ? 1.32 : bodyKind === 'heavy' ? 1.12 : 1.0;
    let wMul = bodyKind === 'heavy' || isBoss ? 1.18 : 1.0;

    // Legs & Cute Boots
    if (!isGhost) {
      let legGeo = new THREE.CapsuleGeometry(0.11 * wMul, 0.22 * hMul, 6, 10);
      let bootM = toonMat('#241c2c', { tex: 'cloth' });
      rig.legL = new THREE.Group(); rig.legL.position.set(-0.15 * wMul, 0.42 * hMul, 0); body.add(rig.legL);
      rig.legR = new THREE.Group(); rig.legR.position.set(0.15 * wMul, 0.42 * hMul, 0); body.add(rig.legR);
      addOutlined(rig.legL, legGeo, bootM, [0, -0.18 * hMul, 0]);
      addOutlined(rig.legR, legGeo, bootM, [0, -0.18 * hMul, 0]);
      addOutlined(rig.legL, new THREE.SphereGeometry(0.13 * wMul, 10, 8), bootM, [0, -0.34 * hMul, 0.05], [0, 0, 0], [1, 0.65, 1.3]);
      addOutlined(rig.legR, new THREE.SphereGeometry(0.13 * wMul, 10, 8), bootM, [0, -0.34 * hMul, 0.05], [0, 0, 0], [1, 0.65, 1.3]);
    }

    // Sculpted Flared Robe / Tunic Torso
    let torsoY = (isGhost ? 0.88 : 0.72) * hMul;
    addOutlined(body, new THREE.CylinderGeometry(0.24 * wMul, 0.36 * wMul, 0.64 * hMul, 14), outfitM, [0, torsoY, 0]);
    // Waist sash / belt + golden buckle
    addOutlined(body, new THREE.TorusGeometry(0.29 * wMul, 0.055, 8, 16), trimM, [0, torsoY - 0.08 * hMul, 0], [Math.PI / 2, 0, 0]);
    // Cute collar / neckerchief
    addOutlined(body, new THREE.TorusGeometry(0.21 * wMul, 0.05, 8, 16), trimM, [0, torsoY + 0.28 * hMul, 0], [Math.PI / 2, 0, 0]);

    // Articulated Chibi Arms + Hands + Held Weapon
    let armY = torsoY + 0.22 * hMul;
    rig.armL = new THREE.Group(); rig.armL.position.set(-0.34 * wMul, armY, 0); body.add(rig.armL);
    rig.armR = new THREE.Group(); rig.armR.position.set(0.34 * wMul, armY, 0); body.add(rig.armR);
    let sleeveGeo = new THREE.CapsuleGeometry(0.095 * wMul, 0.26 * hMul, 6, 10);
    addOutlined(rig.armL, sleeveGeo, outfitM, [-0.04, -0.16 * hMul, 0], [0, 0, 0.24]);
    addOutlined(rig.armR, sleeveGeo, outfitM, [0.04, -0.16 * hMul, 0], [0, 0, -0.24]);
    addOutlined(rig.armL, new THREE.SphereGeometry(0.095, 10, 8), skinM, [-0.09, -0.33 * hMul, 0.02]);
    addOutlined(rig.armR, new THREE.SphereGeometry(0.095, 10, 8), skinM, [0.09, -0.33 * hMul, 0.02]);

    if (weaponKey && weaponKey !== 'none') {
      let wGrp = buildWeaponGroup(weaponKey, trimHex);
      wGrp.position.set(0.12, -0.32 * hMul, 0.08);
      rig.armR.add(wGrp);
    }

    // Accessories (Cape, Scarf, Wings, Apron, Backpack)
    if (accType === 'cape') {
      rig.cape = new THREE.Group(); rig.cape.position.set(0, torsoY + 0.24 * hMul, -0.22 * wMul); body.add(rig.cape);
      addOutlined(rig.cape, new THREE.ConeGeometry(0.42 * wMul, 0.85 * hMul, 8, 1, true), toonMat(outfitHex), [0, -0.40 * hMul, -0.06], [0.18, 0, 0], [1, 1, 0.45]);
    } else if (accType === 'wings' || accType === 'wings_a' || accType === 'wings_f') {
      let wCol = accType === 'wings_a' ? '#ffffff' : accType === 'wings_f' ? '#fbcfe8' : '#4a1020';
      let wMat = toonMat(wCol, { noTex: true, opacity: accType === 'wings_f' ? 0.78 : 1, glow: accType === 'wings_f' ? 0.7 : 0.2 });
      let wGeo = new THREE.SphereGeometry(0.36 * hMul, 10, 8);
      rig.wingL = addOutlined(body, wGeo, wMat, [-0.44 * wMul, torsoY + 0.16 * hMul, -0.22], [0.1, 0.35, 0.35], [1.4, 0.65, 0.18]);
      rig.wingR = addOutlined(body, wGeo, wMat, [0.44 * wMul, torsoY + 0.16 * hMul, -0.22], [0.1, -0.35, -0.35], [1.4, 0.65, 0.18]);
    } else if (accType === 'apron') {
      addOutlined(body, new THREE.BoxGeometry(0.42 * wMul, 0.48 * hMul, 0.06), toonMat('#f8ebd8'), [0, torsoY - 0.12 * hMul, 0.28 * wMul]);
    } else if (accType === 'pack') {
      addOutlined(body, new THREE.BoxGeometry(0.38, 0.42, 0.24), toonMat('#7a4e32', { tex: 'wood' }), [0, torsoY + 0.05, -0.30]);
    }

    // OVERSIZED EXPRESSIVE CHIBI HEAD!
    let head = new THREE.Group();
    head.position.set(0, torsoY + 0.68 * hMul, 0);
    body.add(head);
    rig.head = head;

    let headR = 0.44 * (isFairy ? 0.85 : isBoss ? 1.15 : 1.0);
    let faceMat = new THREE.MeshToonMaterial({ map: makeChibiFaceTex(skinHex, emotion, false, bodyKind === 'skeleton'), gradientMap: toonRamp });
    rig.faceMesh = addOutlined(head, new THREE.SphereGeometry(headR, 20, 16), faceMat, [0, 0, 0], [0, -Math.PI / 2, 0]);

    // Ears (Elf / Goblin)
    if (accType === 'ears_e' || accType === 'ears_g') {
      let eLen = accType === 'ears_g' ? 0.34 : 0.24;
      addOutlined(head, new THREE.ConeGeometry(0.08, eLen, 6), skinM, [-headR - 0.05, 0.02, 0], [0, 0, 1.3]);
      addOutlined(head, new THREE.ConeGeometry(0.08, eLen, 6), skinM, [headR + 0.05, 0.02, 0], [0, 0, -1.3]);
    }
    if (accType === 'beard') {
      addOutlined(head, new THREE.ConeGeometry(0.28, 0.42, 8), hairM, [0, -0.34, 0.24], [Math.PI, 0, 0]);
    }

    // Sculpted Hairstyles
    if (hairstyle !== 'bald' && bodyKind !== 'skeleton') {
      addOutlined(head, new THREE.SphereGeometry(headR * 1.06, 16, 12, 0, TAU, 0, Math.PI * 0.56), hairM, [0, 0.03, -0.03]);
      if (hairstyle === 'long' || hairstyle === 'bob') {
        addOutlined(head, new THREE.CylinderGeometry(headR * 0.92, headR * 1.04, hairstyle === 'long' ? 0.65 : 0.36, 12, 1, false, Math.PI * 0.65, Math.PI * 1.7), hairM, [0, -0.22, -0.06]);
      } else if (hairstyle === 'ponytail') {
        addOutlined(head, new THREE.ConeGeometry(0.18, 0.56, 8), hairM, [0, -0.06, -headR - 0.10], [-0.45, 0, 0]);
      } else if (hairstyle === 'spiky' || hairstyle === 'mohawk') {
        for (let i = -2; i <= 2; i++) {
          addOutlined(head, new THREE.ConeGeometry(0.11, 0.28, 5), hairM, [hairstyle === 'mohawk' ? 0 : i * 0.14, headR * 0.96, hairstyle === 'mohawk' ? i * 0.12 : 0.05], [0, 0, -i * 0.18]);
        }
      }
    }

    // Signature Headgear / Hats
    if (hatType === 'wizard_hat' || hatType === 'witch_hat') {
      addOutlined(head, new THREE.TorusGeometry(headR * 1.18, 0.085, 8, 22), outfitM, [0, headR * 0.62, 0], [Math.PI / 2, 0, 0], [1, 1, 0.35]);
      addOutlined(head, new THREE.ConeGeometry(headR * 0.95, 0.95, 14), outfitM, [0.05, headR * 1.25, -0.04], [-0.14, 0, -0.14]);
      addOutlined(head, new THREE.TorusGeometry(headR * 0.80, 0.055, 8, 18), trimM, [0, headR * 0.72, 0], [Math.PI / 2, 0, 0]);
    } else if (hatType === 'knight_helm' || hatType === 'visor_helm' || hatType === 'dwarf_helm') {
      addOutlined(head, new THREE.SphereGeometry(headR * 1.10, 16, 12, 0, TAU, 0, Math.PI * 0.65), toonMat('#52627a', { tex: 'stone' }), [0, 0.04, 0]);
      if (hatType === 'visor_helm') {
        addOutlined(head, new THREE.BoxGeometry(headR * 1.4, 0.14, 0.16), toonMat('#5ce6ff', { noTex: true, glow: 0.95 }), [0, 0.04, headR * 0.96]);
      } else if (hatType === 'knight_helm') {
        addOutlined(head, new THREE.ConeGeometry(0.10, 0.42, 6), toonMat('#dc2626'), [0, headR * 1.28, -0.06], [-0.35, 0, 0]);
      }
    } else if (hatType === 'hood') {
      addOutlined(head, new THREE.SphereGeometry(headR * 1.14, 16, 12), outfitM, [0, 0.02, -0.08], [0, 0, 0], [1.02, 1.05, 1.08]);
    } else if (hatType === 'feather_cap' || hatType === 'beret') {
      addOutlined(head, new THREE.SphereGeometry(headR * 1.05, 14, 10), outfitM, [0, headR * 0.76, 0], [0, 0, 0.18], [1.1, 0.42, 1.1]);
      if (hatType === 'feather_cap') addOutlined(head, new THREE.ConeGeometry(0.07, 0.48, 5), trimM, [0.36, headR * 1.06, -0.04], [0, 0, -0.55]);
    } else if (hatType === 'crown' || hatType === 'circlet') {
      addOutlined(head, new THREE.TorusGeometry(headR * 0.84, 0.055, 8, 18), trimM, [0, headR * 0.68, 0], [Math.PI / 2, 0, 0]);
    } else if (hatType === 'horns') {
      let hornM = toonMat('#2e1018', { noTex: true });
      addOutlined(head, new THREE.ConeGeometry(0.11, 0.46, 8), hornM, [-0.28, headR * 0.95, 0.02], [-0.2, 0, 0.45]);
      addOutlined(head, new THREE.ConeGeometry(0.11, 0.46, 8), hornM, [0.28, headR * 0.95, 0.02], [-0.2, 0, -0.45]);
    } else if (hatType === 'halo') {
      addOutlined(head, new THREE.TorusGeometry(0.36, 0.045, 8, 22), toonMat('#fde047', { noTex: true, glow: 0.95 }), [0, headR * 1.38, 0], [Math.PI / 2, 0, 0]);
    } else if (hatType === 'jester_cap') {
      addOutlined(head, new THREE.ConeGeometry(0.18, 0.56, 7), outfitM, [-0.30, headR * 0.98, 0], [0, 0, 0.72]);
      addOutlined(head, new THREE.ConeGeometry(0.18, 0.56, 7), trimM, [0.30, headR * 0.98, 0], [0, 0, -0.72]);
    }

    return rig;
  }

  // --- 24 Stylized Diorama Props (with Damaged / Burning / Broken States!) ---

  function buildPropMesh(kind, state = 'intact', accentHex = '#f5b860') {
    let g = new THREE.Group();
    let woodM = toonMat('#7a5036', { tex: 'wood' });
    let darkWoodM = toonMat('#4a2f22', { tex: 'wood' });
    let stoneM = toonMat('#6e7280', { tex: 'stone' });
    let goldM = toonMat('#f5c84c', { noTex: true, glow: 0.35 });
    let glowM = toonMat(accentHex, { noTex: true, glow: 0.9 });

    if (state === 'broken') {
      // Splintered rubble & debris instead of full prop!
      for (let i = 0; i < 4; i++) {
        addOutlined(g, new THREE.BoxGeometry(0.45, 0.10, 0.18), woodM, [(i - 1.5) * 0.22, 0.08 + (i % 2) * 0.05, (i % 2 - 0.5) * 0.25], [0.2 * i, i * 0.9, 0.15]);
      }
      return g;
    }

    if (kind === 'table') {
      addOutlined(g, new THREE.CylinderGeometry(0.82, 0.82, 0.12, 14), woodM, [0, 0.68, 0]);
      addOutlined(g, new THREE.CylinderGeometry(0.16, 0.26, 0.64, 10), darkWoodM, [0, 0.34, 0]);
      addOutlined(g, new THREE.CylinderGeometry(0.10, 0.09, 0.22, 8), toonMat('#b87846', { tex: 'wood' }), [0.25, 0.85, 0.15]);
    } else if (kind === 'chair' || kind === 'bench') {
      let w = kind === 'bench' ? 1.25 : 0.52;
      addOutlined(g, new THREE.BoxGeometry(w, 0.10, 0.48), woodM, [0, 0.42, 0]);
      addOutlined(g, new THREE.BoxGeometry(w, 0.52, 0.09), darkWoodM, [0, 0.72, -0.20]);
      for (let lx of [-w * 0.38, w * 0.38]) addOutlined(g, new THREE.CylinderGeometry(0.05, 0.05, 0.42, 6), darkWoodM, [lx, 0.21, 0]);
    } else if (kind === 'bed') {
      addOutlined(g, new THREE.BoxGeometry(1.15, 0.36, 1.65), darkWoodM, [0, 0.22, 0]);
      addOutlined(g, new THREE.BoxGeometry(1.04, 0.22, 1.52), toonMat('#9e3348'), [0, 0.44, 0.04]);
      addOutlined(g, new THREE.BoxGeometry(0.76, 0.16, 0.34), toonMat('#f8f0e3'), [0, 0.58, -0.52]);
    } else if (kind === 'bookshelf') {
      addOutlined(g, new THREE.BoxGeometry(1.35, 1.95, 0.44), darkWoodM, [0, 0.98, 0]);
      let bCols = ['#dc2626', '#2563eb', '#16a34a', '#9333ea', '#d97706'];
      for (let row = 0; row < 3; row++) {
        for (let b = 0; b < 5; b++) {
          addOutlined(g, new THREE.BoxGeometry(0.18, 0.36, 0.28), toonMat(bCols[(row + b) % bCols.length]), [-0.44 + b * 0.22, 0.42 + row * 0.52, 0.06], [0, 0, (b === 3 ? 0.14 : 0)], [1, 1, 1], '#1a1326', 1.0);
        }
      }
    } else if (kind === 'potion_rack') {
      addOutlined(g, new THREE.BoxGeometry(1.1, 1.3, 0.32), woodM, [0, 0.65, 0]);
      let pCols = ['#ef4444', '#38bdf8', '#4ade80', '#e879f9'];
      pCols.forEach((pc, i) => addOutlined(g, new THREE.SphereGeometry(0.13, 10, 8), toonMat(pc, { noTex: true, glow: 0.85 }), [-0.36 + i * 0.24, 0.92, 0.06]));
    } else if (kind === 'cauldron') {
      addOutlined(g, new THREE.SphereGeometry(0.56, 14, 12), toonMat('#282a36', { tex: 'stone' }), [0, 0.46, 0], [0, 0, 0], [1, 0.82, 1]);
      addOutlined(g, new THREE.TorusGeometry(0.42, 0.07, 8, 16), toonMat('#36394a', { tex: 'stone' }), [0, 0.82, 0], [Math.PI / 2, 0, 0]);
      let brew = addOutlined(g, new THREE.CircleGeometry(0.39, 14), toonMat('#4ade80', { noTex: true, glow: 0.95 }), [0, 0.82, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], '#14532d', 1.0);
      animatedDecor.push({ kind: 'pulse', mesh: brew, phase: Math.random() * 6 });
    } else if (kind === 'chest') {
      addOutlined(g, new THREE.BoxGeometry(0.86, 0.46, 0.56), woodM, [0, 0.24, 0]);
      addOutlined(g, new THREE.CylinderGeometry(0.28, 0.28, 0.86, 10, 1, false, 0, Math.PI), darkWoodM, [0, 0.46, 0], [0, 0, Math.PI / 2]);
      addOutlined(g, new THREE.BoxGeometry(0.18, 0.16, 0.08), goldM, [0, 0.44, 0.28]);
    } else if (kind === 'gold_pile') {
      for (let i = 0; i < 6; i++) addOutlined(g, new THREE.DodecahedronGeometry(0.18 + (i % 2) * 0.08, 0), goldM, [Math.cos(i) * 0.24, 0.14 + (i % 3) * 0.1, Math.sin(i) * 0.24]);
    } else if (kind === 'tree') {
      addOutlined(g, new THREE.CylinderGeometry(0.18, 0.30, 1.55, 10), woodM, [0, 0.78, 0]);
      let leafM = toonMat('#3d8c52', { tex: 'grass' });
      let leafL = toonMat('#5cb868', { tex: 'grass' });
      let crown = new THREE.Group(); crown.position.set(0, 1.78, 0); g.add(crown);
      addOutlined(crown, new THREE.DodecahedronGeometry(0.95, 1), leafM, [0, 0, 0]);
      addOutlined(crown, new THREE.DodecahedronGeometry(0.68, 1), leafL, [0.55, 0.35, 0.22]);
      addOutlined(crown, new THREE.DodecahedronGeometry(0.64, 1), leafL, [-0.52, 0.25, -0.22]);
      animatedDecor.push({ kind: 'sway', mesh: crown, phase: Math.random() * 6 });
    } else if (kind === 'rock') {
      addOutlined(g, new THREE.DodecahedronGeometry(0.62, 0), stoneM, [0, 0.35, 0], [0.3, 0.8, 0.2], [1.2, 0.8, 1.0]);
    } else if (kind === 'mushroom') {
      addOutlined(g, new THREE.CylinderGeometry(0.10, 0.14, 0.34, 8), toonMat('#f5ecd9'), [0, 0.17, 0]);
      addOutlined(g, new THREE.ConeGeometry(0.36, 0.28, 12), glowM, [0, 0.42, 0]);
    } else if (kind === 'flowers') {
      let cols = ['#f472b6', '#facc15', '#60a5fa'];
      for (let i = 0; i < 4; i++) {
        addOutlined(g, new THREE.CylinderGeometry(0.025, 0.025, 0.24, 5), toonMat('#22c55e'), [Math.cos(i * 1.6) * 0.25, 0.12, Math.sin(i * 1.6) * 0.25]);
        addOutlined(g, new THREE.SphereGeometry(0.10, 8, 6), toonMat(cols[i % cols.length], { noTex: true, glow: 0.4 }), [Math.cos(i * 1.6) * 0.25, 0.26, Math.sin(i * 1.6) * 0.25]);
      }
    } else if (kind === 'portal') {
      addOutlined(g, new THREE.TorusGeometry(1.35, 0.22, 10, 22), stoneM, [0, 1.55, 0]);
      let vortex = addOutlined(g, new THREE.CircleGeometry(1.18, 22), toonMat(accentHex, { noTex: true, opacity: 0.78, glow: 0.95, double: true }), [0, 1.55, 0], [0, 0, 0], [1, 1, 1], '#3b1d5e', 1.0);
      animatedDecor.push({ kind: 'spin', mesh: vortex, phase: 0 });
    } else if (kind === 'torch' || kind === 'candle') {
      let h = kind === 'torch' ? 1.55 : 0.42;
      addOutlined(g, new THREE.CylinderGeometry(0.06, 0.09, h, 8), kind === 'torch' ? woodM : toonMat('#f8f0dc'), [0, h / 2, 0]);
      let fl = addOutlined(g, new THREE.ConeGeometry(0.14, 0.34, 8), toonMat('#fb923c', { noTex: true, glow: 1.0 }), [0, h + 0.18, 0], [0, 0, 0], [1, 1, 1], '#9a3412', 1.0);
      animatedDecor.push({ kind: 'flame', mesh: fl, phase: Math.random() * 6 });
    } else if (kind === 'barrel') {
      addOutlined(g, new THREE.CylinderGeometry(0.36, 0.34, 0.84, 12), woodM, [0, 0.42, 0]);
      addOutlined(g, new THREE.TorusGeometry(0.36, 0.035, 6, 14), stoneM, [0, 0.22, 0], [Math.PI / 2, 0, 0]);
      addOutlined(g, new THREE.TorusGeometry(0.36, 0.035, 6, 14), stoneM, [0, 0.62, 0], [Math.PI / 2, 0, 0]);
    } else if (kind === 'weapon_rack') {
      addOutlined(g, new THREE.BoxGeometry(1.1, 1.25, 0.22), darkWoodM, [0, 0.62, 0]);
      for (let x of [-0.32, 0, 0.32]) addOutlined(g, new THREE.ConeGeometry(0.07, 0.9, 4), toonMat('#cbd5e1'), [x, 0.78, 0.14]);
    } else if (kind === 'door' || kind === 'window') {
      addOutlined(g, new THREE.BoxGeometry(1.25, 2.05, 0.22), kind === 'door' ? darkWoodM : glowM, [0, 1.02, 0]);
      addOutlined(g, new THREE.TorusGeometry(0.62, 0.12, 8, 14, Math.PI), stoneM, [0, 1.98, 0]);
    } else if (kind === 'spellbook' || kind === 'food' || kind === 'lute') {
      let col = kind === 'spellbook' ? '#7c3aed' : kind === 'food' ? '#f59e0b' : '#b45309';
      let ob = addOutlined(g, new THREE.BoxGeometry(0.42, 0.22, 0.34), toonMat(col, { glow: kind === 'spellbook' ? 0.65 : 0.1 }), [0, 0.55, 0]);
      if (kind === 'spellbook') animatedDecor.push({ kind: 'float', mesh: ob, baseY: 0.95, phase: Math.random() * 6 });
    } else {
      // Crate / generic clutter fallback
      addOutlined(g, new THREE.BoxGeometry(0.68, 0.68, 0.68), woodM, [0, 0.34, 0]);
    }

    if (state === 'burning') {
      let fire = addOutlined(g, new THREE.ConeGeometry(0.45, 0.9, 8), toonMat('#f97316', { noTex: true, glow: 1.0 }), [0, 0.85, 0], [0, 0, 0], [1, 1, 1], '#7c2d12', 1.0);
      animatedDecor.push({ kind: 'flame', mesh: fire, phase: Math.random() * 6 });
    } else if (state === 'damaged') {
      g.rotation.z = 0.24;
    }
    return g;
  }

  // --- Miniature Diorama World Builder (21 Distinct Environments!) ---

  function disposeGroup(grp) {
    if (!grp) return;
    grp.traverse(obj => {
      if (obj.geometry && obj.geometry.dispose) obj.geometry.dispose();
    });
    scene.remove(grp);
  }

  function buildDiorama(wg) {
    let reg = window.WS_REGISTRY;
    let envKey = reg.resolveEnv(wg?.environment, wg?.location || '');
    let env = reg.ENVIRONMENTS[envKey] || reg.ENVIRONMENTS.tavern;
    activeEnvKey = envKey;
    activeWeather = wg?.weather || 'fireflies';

    disposeGroup(dioramaGroup);
    disposeGroup(skyGroup);
    animatedDecor = [];
    dioramaGroup = new THREE.Group();
    skyGroup = new THREE.Group();
    scene.add(dioramaGroup);
    scene.add(skyGroup);

    let gHex = wg?.primary_color || env.ground;
    let rHex = wg?.secondary_color || env.rim;
    let aHex = wg?.accent_color || env.accent;
    let groundTex = (envKey === 'tavern' || envKey === 'pirate_ship' || envKey === 'airship' || envKey === 'library') ? 'wood'
      : (envKey === 'enchanted_forest' || envKey === 'village' || envKey === 'farm' || envKey === 'island') ? 'grass' : 'stone';

    // Sculpted Charming Miniature Diorama Plinth Island!
    if (env.deck) {
      // Ship / Airship deck silhouette!
      addOutlined(dioramaGroup, new THREE.BoxGeometry(12.5, 0.9, 7.2), toonMat(gHex, { tex: 'wood' }), [0, -0.45, -0.5], [0, 0, 0], [1, 1, 1], '#1c1210', 1.015);
      addOutlined(dioramaGroup, new THREE.BoxGeometry(13.0, 0.55, 0.35), toonMat(rHex, { tex: 'wood' }), [0, 0.28, -4.0]);
      addOutlined(dioramaGroup, new THREE.CylinderGeometry(0.28, 0.34, 6.5, 10), toonMat('#5c3824', { tex: 'wood' }), [0, 3.2, -3.5]);
      addOutlined(dioramaGroup, new THREE.BoxGeometry(4.8, 2.8, 0.12), toonMat('#f4ead5', { tex: 'cloth' }), [0, 4.1, -3.3]);
    } else {
      addOutlined(dioramaGroup, new THREE.CylinderGeometry(7.6, 7.2, 0.65, 24), toonMat(gHex, { tex: groundTex }), [0, -0.32, -0.4], [0, 0, 0], [1, 1, 1], '#191326', 1.012);
      addOutlined(dioramaGroup, new THREE.CylinderGeometry(7.85, 6.2, 1.35, 24), toonMat(rHex, { tex: 'stone' }), [0, -1.25, -0.4], [0, 0, 0], [1, 1, 1], '#140f1f', 1.01);
      // Decorative central inlay rug / cobblestone medallion
      let inlay = new THREE.Mesh(
        new THREE.CircleGeometry(3.6, 24),
        toonMat(aHex, { tex: 'cloth', opacity: 0.22 })
      );
      inlay.rotation.x = -Math.PI / 2; inlay.position.set(0, 0.015, 0.2);
      dioramaGroup.add(inlay);
    }

    // Surrounding stylized shimmering ocean water ring for beach/island/ship
    if (env.water) {
      let water = new THREE.Mesh(
        new THREE.CylinderGeometry(24, 24, 0.2, 32),
        toonMat('#2589bd', { noTex: true, opacity: 0.84, glow: 0.15 })
      );
      water.position.y = -0.78;
      dioramaGroup.add(water);
      animatedDecor.push({ kind: 'water', mesh: water, phase: 0 });
    }

    // Back diorama wall / mountains / prison bars depending on biome!
    if (envKey === 'tavern' || envKey === 'magic_shop' || envKey === 'library' || envKey === 'academy') {
      addOutlined(dioramaGroup, new THREE.BoxGeometry(11.0, 4.4, 0.45), toonMat(rHex, { tex: 'wood' }), [0, 2.1, -4.6]);
      // Cozy glowing tavern window
      addOutlined(dioramaGroup, new THREE.BoxGeometry(1.7, 1.4, 0.52), toonMat(aHex, { noTex: true, glow: 0.78 }), [0, 2.5, -4.55]);
    } else if (envKey === 'prison') {
      for (let bx = -4.2; bx <= 4.2; bx += 0.85) {
        addOutlined(dioramaGroup, new THREE.CylinderGeometry(0.06, 0.06, 4.2, 8), toonMat('#64748b', { tex: 'stone' }), [bx, 2.1, -4.2]);
      }
      addOutlined(dioramaGroup, new THREE.BoxGeometry(9.6, 0.28, 0.28), toonMat('#334155', { tex: 'stone' }), [0, 4.15, -4.2]);
    } else if (envKey === 'mountains' || envKey === 'snow') {
      for (let [px, pz, ph] of [[-4.8, -4.8, 4.2], [0.2, -5.4, 5.2], [4.6, -4.6, 3.9]]) {
        addOutlined(dioramaGroup, new THREE.ConeGeometry(2.1, ph, 7), toonMat(envKey === 'snow' ? '#e2eef8' : '#5e6678', { tex: 'stone' }), [px, ph / 2 - 0.1, pz]);
      }
    }

    // Default biome perimeter props (cleanly framing the diorama without blocking characters!)
    const ringSlots = [
      [-5.2, -2.6], [5.2, -2.6], [-4.6, 1.8], [4.6, 1.8],
      [-2.8, -3.7], [2.8, -3.7], [0, -3.9]
    ];
    (env.props || []).forEach((pk, idx) => {
      let [px, pz] = ringSlots[idx % ringSlots.length];
      let pm = buildPropMesh(pk, 'intact', aHex);
      pm.position.set(px, 0, pz);
      pm.rotation.y = (idx % 2 ? 0.35 : -0.35);
      dioramaGroup.add(pm);
    });

    // Sky Backdrop: Glowing Moon/Sun, Twinkling Stars & Soft Sculpted Clouds!
    let orb = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(aHex) }));
    orb.position.set(6.5, 7.8, -16);
    skyGroup.add(orb);
    let rng = seededRng(Number(wg?.seed) || 4219);
    for (let i = 0; i < 4; i++) {
      let cg = new THREE.Group();
      let cMat = toonMat('#e8ecf5', { noTex: true, opacity: 0.72 });
      cg.add(new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), cMat));
      let c2 = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 8), cMat); c2.position.set(0.85, -0.1, 0); cg.add(c2);
      let c3 = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), cMat); c3.position.set(-0.82, -0.15, 0); cg.add(c3);
      cg.position.set(-10 + i * 6.5, 5.8 + (i % 2) * 1.1, -13 - (i % 2) * 2.5);
      skyGroup.add(cg);
      animatedDecor.push({ kind: 'cloud', mesh: cg, baseX: cg.position.x, phase: i * 1.3 });
    }
    for (let s = 0; s < 18; s++) {
      let st = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), new THREE.MeshBasicMaterial({ color: 0xfff8dc }));
      st.position.set((rng() - 0.5) * 26, 4.8 + rng() * 5.2, -16.5);
      skyGroup.add(st);
    }

    applyLighting(wg?.sky_color || env.sky, aHex, activeTimeOfDay, env.fog || 0.02);
    rebuildWeather(activeWeather, aHex);
  }

  function applyLighting(skyHex, accentHex, timeOfDay = 'dusk', fogDensity = 0.02) {
    activeTimeOfDay = timeOfDay;
    let skyCol = new THREE.Color(skyHex || '#241a32');
    let keyCol = new THREE.Color('#ffdfb3'), keyInt = 1.85, hemiInt = 1.05;
    if (timeOfDay === 'dawn') { keyCol.set('#ffb88c'); keyInt = 1.75; }
    else if (timeOfDay === 'morning' || timeOfDay === 'noon') { keyCol.set('#fff5e0'); keyInt = 2.05; hemiInt = 1.25; }
    else if (timeOfDay === 'night' || timeOfDay === 'midnight') { keyCol.set('#9bb8ff'); keyInt = 1.35; hemiInt = 0.8; skyCol.multiplyScalar(0.65); }

    scene.background = skyCol;
    scene.fog = new THREE.FogExp2(skyCol, fogDensity);
    keyLight.color.copy(keyCol); keyLight.intensity = keyInt;
    hemiLight.intensity = hemiInt;
    rimLight.color.set(accentHex || '#c084fc');
    hearthLight.color.set(accentHex || '#f5b860');
  }

  function rebuildWeather(weatherKey, accentHex = '#f5b860') {
    activeWeather = weatherKey || 'fireflies';
    disposeGroup(weatherGroup);
    weatherParticles = [];
    if (activeWeather === 'none' || activeWeather === 'clear') return;
    weatherGroup = new THREE.Group();
    scene.add(weatherGroup);

    let count = quality === 'low' ? 14 : quality === 'medium' ? 24 : 40;
    let geo = activeWeather === 'rain' || activeWeather === 'storm'
      ? new THREE.CylinderGeometry(0.015, 0.015, 0.42, 4)
      : new THREE.OctahedronGeometry(0.075, 0);
    let col = activeWeather === 'rain' || activeWeather === 'storm' ? '#93c5fd'
      : activeWeather === 'snow' ? '#f8fafc'
      : activeWeather === 'embers' ? '#fb923c'
      : activeWeather === 'petals' ? '#f9a8d4'
      : activeWeather === 'toxic_spores' ? '#84cc16'
      : activeWeather === 'ash' ? '#9ca3af' : accentHex;
    let mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(col), transparent: true, opacity: 0.85 });

    for (let i = 0; i < count; i++) {
      let m = new THREE.Mesh(geo, mat);
      let x = (Math.random() - 0.5) * 14, y = Math.random() * 5.6 + 0.2, z = (Math.random() - 0.5) * 9;
      m.position.set(x, y, z);
      weatherGroup.add(m);
      weatherParticles.push({ mesh: m, x, y, z, phase: Math.random() * TAU });
    }
  }

  // --- Incremental Scene Director Sync (Persistent Entity IDs!) ---

  function syncEntities(partyList = [], fgNpcs = [], bgNpcs = [], propsList = []) {
    if (!ready) return;

    // 1. Foreground Characters (Party on left, NPCs on right — keeping persistent IDs!)
    let desired = new Map();
    const leftSlots = {
      1: [[fgNpcs.length >= 3 ? -3.1 : fgNpcs.length === 0 ? 0 : -2.2, 0.9]],
      2: [[-3.3, 0.95], [-1.7, 0.35]],
      3: [[-3.8, 0.95], [-2.5, 0.25], [-1.2, 0.9]],
      4: [[-4.1, 0.95], [-2.9, 0.25], [-1.8, 0.9], [-0.7, 0.25]]
    };
    let pSlice = partyList.slice(0, 4);
    let lCoords = leftSlots[pSlice.length] || leftSlots[1];
    pSlice.forEach((p, idx) => {
      let id = p.id || `party_${idx}_${String(p.name || 'hero').toLowerCase()}`;
      let [tx, tz] = lCoords[idx] || [-2.2, 0.9];
      desired.set(id, { ...p, id, tx, tz, trot: fgNpcs.length ? 0.34 : 0, scale: pSlice.length >= 3 ? 0.86 : 0.98 });
    });

    const shift = pSlice.length >= 3 ? 0.55 : 0;
    const rightSlots = {
      1: [[1.9 + shift, 0.85]],
      2: [[0.9 + shift, 0.95], [2.7 + shift, 0.35]],
      3: [[0.3 + shift, 0.95], [1.9 + shift, 0.3], [3.5 + shift, 0.9]],
      4: [[-0.1 + shift, 0.95], [1.3 + shift, 0.25], [2.6 + shift, 0.9], [3.9 + shift, 0.3]]
    };
    let nSlice = fgNpcs.slice(0, 4);
    let rCoords = rightSlots[nSlice.length] || [];
    nSlice.forEach((n, idx) => {
      let id = n.id || `npc_${String(n.name || idx).toLowerCase()}`;
      let [tx, tz] = rCoords[idx] || [2.0, 0.8];
      desired.set(id, { ...n, id, tx, tz, trot: -0.34 - idx * 0.05, scale: n.scale || 0.94 });
    });

    // Remove departed characters cleanly
    for (let [id, entry] of characterMap.entries()) {
      if (!desired.has(id)) {
        disposeGroup(entry.rig.root);
        characterMap.delete(id);
      }
    }

    // Spawn new or incrementally update existing characters (NO teleport flash!)
    for (let [id, cfg] of desired.entries()) {
      let lookSig = `${cfg.role || cfg.look}:${cfg.color}:${cfg.held_item}:${cfg.hat}:${cfg.hairstyle}:${cfg.skin}:${cfg.accessory}`;
      let existing = characterMap.get(id);
      if (!existing || existing.lookSig !== lookSig) {
        let prevPos = existing ? existing.rig.root.position.clone() : new THREE.Vector3(cfg.tx, 0, cfg.tz - 1.2);
        if (existing) disposeGroup(existing.rig.root);
        let rig = buildChibiCharacter(cfg);
        rig.root.position.copy(prevPos);
        rig.root.scale.setScalar(cfg.scale || 0.95);
        scene.add(rig.root);
        existing = { id, name: cfg.name || 'Character', rig, lookSig, tx: cfg.tx, tz: cfg.tz, trot: cfg.trot, anim: cfg.anim || 'idle', emotion: cfg.emotion || 'neutral', speechSprite: null, oneShot: null, scale: cfg.scale || 0.95 };
        characterMap.set(id, existing);
      }
      existing.name = cfg.name || existing.name;
      existing.tx = cfg.tx; existing.tz = cfg.tz; existing.trot = cfg.trot;
      existing.anim = cfg.anim || 'idle';
      existing.scale = cfg.scale || existing.scale;

      // Live facial emotion update without rebuilding mesh!
      if (existing.emotion !== (cfg.emotion || 'neutral')) {
        existing.emotion = cfg.emotion || 'neutral';
        if (existing.rig.faceMesh) {
          existing.rig.faceMesh.material.map = makeChibiFaceTex(existing.rig.skinHex, existing.emotion, false, existing.rig.isSkeleton);
          existing.rig.faceMesh.material.needsUpdate = true;
        }
      }

      // Floating speech bubble indicator!
      if (existing.speechSprite) { existing.rig.root.remove(existing.speechSprite); existing.speechSprite = null; }
      if (cfg.speech) {
        let sp = makeSpeechBubbleSprite(cfg.speech);
        sp.position.set(0, 2.52 + ((sp.userData.lineCount || 1) - 1) * 0.22, 0);
        existing.rig.root.add(sp);
        existing.speechSprite = sp;
      }
    }

    // 2. Ambient Background NPCs strolling calmly behind the main action
    for (let [id, entry] of bgMap.entries()) {
      disposeGroup(entry.rig.root);
    }
    bgMap.clear();
    bgNpcs.slice(0, 4).forEach((bn, idx) => {
      let spread = bgNpcs.length > 1 ? (-3.8 + (idx / (bgNpcs.length - 1)) * 7.6) : 0;
      let rig = buildChibiCharacter({ role: bn.role, color: bn.color, emotion: 'happy' });
      rig.root.scale.setScalar(0.68);
      rig.root.position.set(spread, 0, -2.3 - (idx % 2) * 0.95);
      scene.add(rig.root);
      bgMap.set(bn.id || `bg_${idx}`, { rig, baseX: spread, z: -2.3 - (idx % 2) * 0.95, range: 1.2 + (idx % 3) * 0.4, speed: 0.34 + (idx % 3) * 0.08, phase: idx * 1.9 });
    });

    // 3. Persistent Interactive / Destructible Narrative Props!
    if (!propsGroup) { propsGroup = new THREE.Group(); scene.add(propsGroup); }
    let desiredProps = new Map();
    const propSlots = [[-1.1, -1.6], [1.1, -1.6], [-3.4, -1.5], [3.4, -1.5], [0, -2.1], [-2.2, 2.2], [2.2, 2.2]];
    propsList.slice(0, 7).forEach((pr, idx) => {
      let pid = pr.id || `prop_${idx}`;
      let [px, pz] = propSlots[idx % propSlots.length];
      desiredProps.set(pid, { ...pr, id: pid, px, pz });
    });
    for (let [pid, entry] of propMap.entries()) {
      if (!desiredProps.has(pid)) {
        propsGroup.remove(entry.mesh);
        propMap.delete(pid);
      }
    }
    for (let [pid, pr] of desiredProps.entries()) {
      let sig = `${pr.kind}:${pr.state}`;
      let ex = propMap.get(pid);
      if (!ex || ex.sig !== sig) {
        if (ex) {
          propsGroup.remove(ex.mesh);
          if (pr.state === 'broken' || pr.state === 'damaged') {
            window.WS_VFX?.burst(pr.px, 0.5, pr.pz, '#d6b58d', 14, 3.6, 3.0, 0.2, 'box');
          }
        }
        let pm = buildPropMesh(pr.kind, pr.state, '#f5b860');
        pm.position.set(pr.px, 0, pr.pz);
        propsGroup.add(pm);
        propMap.set(pid, { mesh: pm, sig, px: pr.px, pz: pr.pz });
      }
    }
  }

  function findActorPos(name, fallbackIdx = 0) {
    let arr = Array.from(characterMap.values());
    if (!arr.length) return { x: fallbackIdx === 0 ? -1.8 : 1.8, y: 1.1, z: 0.6, entry: null };
    let q = String(name || '').toLowerCase().trim();
    let hit = q ? arr.find(e => e.name.toLowerCase() === q || e.name.toLowerCase().includes(q)) : null;
    if (!hit) hit = arr[Math.min(fallbackIdx, arr.length - 1)] || arr[0];
    return { x: hit.rig.root.position.x, y: 1.15 * hit.scale, z: hit.rig.root.position.z, entry: hit };
  }

  function triggerAction(actorName, animKind, targetName = '', duration = 1.0) {
    let src = findActorPos(actorName, 0);
    let dst = findActorPos(targetName, 1);
    if (src.entry) {
      src.entry.oneShot = { kind: animKind, start: performance.now(), dur: duration * 1000, tx: dst.x, tz: dst.z };
    }
  }

  function playFx(fx) {
    if (!ready || !fx) return;
    let src = findActorPos(fx.actor, 0);
    let dst = (fx.target && String(fx.target).toLowerCase() === 'center')
      ? { x: 0, y: 1.1, z: 0.4, entry: null }
      : findActorPos(fx.target, characterMap.size > 1 ? 1 : 0);
    if (src.entry && dst.entry && src.entry === dst.entry && characterMap.size > 1) {
      let arr = Array.from(characterMap.values());
      let other = arr.find(e => e !== src.entry);
      if (other) dst = { x: other.rig.root.position.x, y: 1.1, z: other.rig.root.position.z, entry: other };
    }
    window.WS_VFX?.spawn(fx, src, dst);

    let tp = String(fx.type || '').toLowerCase();
    if (tp === 'melee_clash' || tp === 'shadow_slash' || tp === 'impact') {
      triggerAction(fx.actor, 'attack', fx.target, 0.9);
      if (dst.entry && dst.entry !== src.entry) setTimeout(() => triggerAction(dst.entry.name, 'hurt', fx.actor, 0.65), 260);
    } else if (tp === 'shield' || tp === 'shield_block') {
      triggerAction(fx.actor, 'block', fx.target, 1.1);
    } else if (tp === 'dizzy') {
      triggerAction(fx.actor, 'fall', fx.actor, 1.2);
    } else if (tp === 'heal' || tp === 'heal_aura' || tp === 'flourish') {
      triggerAction(fx.actor, 'celebrate', fx.target, 1.0);
    } else {
      triggerAction(fx.actor, 'cast', fx.target, 1.05);
      if (dst.entry && dst.entry !== src.entry && tp !== 'summon' && tp !== 'portal') {
        setTimeout(() => triggerAction(dst.entry.name, 'hurt', fx.actor, 0.65), 380);
      }
    }
  }

  function animateRig(entry, t, now, dt) {
    let rig = entry.rig;
    let root = rig.root;
    // Smooth incremental locomotion toward target position!
    let dx = entry.tx - root.position.x, dz = entry.tz - root.position.z;
    let dist = Math.hypot(dx, dz);
    let moving = dist > 0.06;
    if (moving) {
      let step = Math.min(dist, dt * 3.8);
      root.position.x += (dx / dist) * step;
      root.position.z += (dz / dist) * step;
      root.rotation.y += (Math.atan2(dx, dz) - root.rotation.y) * Math.min(1, dt * 8);
    } else {
      root.rotation.y += (entry.trot - root.rotation.y) * Math.min(1, dt * 6);
    }

    let anim = moving ? 'walk' : (entry.anim || 'idle');
    let bodyY = 0, bodyRotZ = 0, bodyRotX = 0;
    let armLX = 0, armRX = 0, legLX = 0, legRX = 0, headY = 0;

    // Hovering / Bouncing Archetypes
    if (['fairy', 'ghost', 'dragon', 'elemental', 'eyeball', 'swarm'].includes(rig.bodyKind)) {
      bodyY += 0.25 + Math.sin(t * 3.2 + root.position.x) * 0.14;
    } else if (rig.bodyKind === 'slime') {
      let bnc = Math.abs(Math.sin(t * 3.8 + root.position.x));
      bodyY += bnc * 0.22;
      rig.body.scale.set(1.06 - bnc * 0.1, 0.88 + bnc * 0.22, 1.06 - bnc * 0.1);
    }

    // 18 Expressive Character Animations!
    if (anim === 'walk' || anim === 'run') {
      let spd = anim === 'run' ? 11 : 7;
      let w = Math.sin(t * spd + root.position.x);
      bodyY += Math.abs(w) * 0.08;
      legLX = w * 0.65; legRX = -w * 0.65;
      armLX = -w * 0.5; armRX = w * 0.5;
    } else if (anim === 'sit') {
      bodyY -= 0.28; legLX = -1.1; legRX = -1.1;
    } else if (anim === 'talk') {
      bodyY += Math.sin(t * 5.2) * 0.04;
      armRX = -0.65 + Math.sin(t * 6.5) * 0.25;
      headY = Math.sin(t * 3.2) * 0.16;
    } else if (anim === 'laugh') {
      bodyY += Math.abs(Math.sin(t * 8.5)) * 0.12;
      bodyRotX = -0.14; armLX = -0.7; armRX = -0.7;
    } else if (anim === 'dance') {
      bodyY += Math.abs(Math.sin(t * 6.4)) * 0.16;
      bodyRotZ = Math.sin(t * 3.2) * 0.16;
      armLX = -1.2 + Math.sin(t * 6.4) * 0.4; armRX = -1.2 - Math.sin(t * 6.4) * 0.4;
    } else if (anim === 'sleep') {
      bodyY -= 0.25; bodyRotZ = 0.25; headY = 0.2;
    } else if (anim === 'drink' || anim === 'eat') {
      armRX = -1.35 + Math.sin(t * 4.5) * 0.18;
      headY = Math.sin(t * 4.5) * 0.08;
    } else if (anim === 'cast') {
      bodyY += 0.18 + Math.sin(t * 3.5) * 0.06;
      armLX = -1.35; armRX = -1.45;
    } else if (anim === 'attack') {
      bodyY += Math.abs(Math.sin(t * 4.8)) * 0.06;
      armRX = -0.95 + Math.sin(t * 4.8) * 0.25;
      armLX = -0.4;
    } else if (anim === 'block') {
      armLX = -1.05; armRX = -1.05;
    } else if (anim === 'celebrate') {
      bodyY += Math.abs(Math.sin(t * 5.8)) * 0.22;
      armLX = -1.65; armRX = -1.65;
    } else if (anim === 'interact') {
      armRX = -0.85 + Math.sin(t * 5.0) * 0.2;
    } else {
      // Gentle living breathing idle + subtle head look
      bodyY += Math.sin(t * 2.1 + root.position.x) * 0.035;
      headY = Math.sin(t * 0.9 + root.position.x * 2) * 0.12;
      armLX = Math.sin(t * 1.6) * 0.06; armRX = -Math.sin(t * 1.6) * 0.06;
    }

    // One-shot action choreography (lunge, hurt, fall, cast, celebrate)
    if (entry.oneShot) {
      let p = (now - entry.oneShot.start) / entry.oneShot.dur;
      if (p >= 1) {
        entry.oneShot = null;
      } else {
        let wave = Math.sin(p * Math.PI);
        if (entry.oneShot.kind === 'attack') {
          let dash = p < 0.45 ? Math.sin((p / 0.45) * (Math.PI / 2)) : Math.cos(((p - 0.45) / 0.55) * (Math.PI / 2));
          rig.body.position.z = dash * 1.05;
          armRX = -1.75 * wave; bodyY += wave * 0.22;
        } else if (entry.oneShot.kind === 'cast') {
          bodyY += wave * 0.38; armLX = -1.55 * wave; armRX = -1.65 * wave;
        } else if (entry.oneShot.kind === 'hurt') {
          rig.body.position.z = -0.45 * wave; bodyRotX = -0.25 * wave; bodyY += wave * 0.16;
        } else if (entry.oneShot.kind === 'fall') {
          // Amusing Dark Souls trip/stumble animation on Catastrophic Blunder!
          bodyRotX = 0.72 * wave; bodyRotZ = 0.35 * wave; bodyY -= 0.18 * wave;
        } else if (entry.oneShot.kind === 'celebrate') {
          rig.body.rotation.y = p * TAU; bodyY += wave * 0.32; armLX = -1.5 * wave; armRX = -1.5 * wave;
        } else if (entry.oneShot.kind === 'block') {
          armLX = -1.15 * wave; armRX = -1.15 * wave;
        }
      }
    } else {
      rig.body.position.z *= 0.85;
      rig.body.rotation.y *= 0.85;
    }

    rig.body.position.y = bodyY;
    rig.body.rotation.x = bodyRotX;
    rig.body.rotation.z = bodyRotZ;
    if (rig.armL) rig.armL.rotation.x = armLX;
    if (rig.armR) rig.armR.rotation.x = armRX;
    if (rig.legL) rig.legL.rotation.x = legLX;
    if (rig.legR) rig.legR.rotation.x = legRX;
    if (rig.head && rig.head !== rig.body) rig.head.rotation.y = headY;
    if (rig.wingL && rig.wingR) {
      let flap = Math.sin(t * (rig.bodyKind === 'fairy' ? 18 : 7.5) + root.position.x) * 0.38;
      rig.wingL.rotation.y = 0.35 + flap;
      rig.wingR.rotation.y = -0.35 - flap;
    } else if (rig.wingL && rig.bodyKind === 'elemental') {
      rig.wingL.rotation.z = t * 2.2;
    }
    if (rig.cape) rig.cape.rotation.x = Math.sin(t * 2.5 + root.position.x) * 0.12;

    // Periodic cute chibi blinking
    if (rig.faceMesh && !rig.isSkeleton) {
      let shouldBlink = ((t + root.position.x * 0.43 + 8) % 4.4) < 0.12;
      if (shouldBlink !== !!entry.blinking) {
        entry.blinking = shouldBlink;
        rig.faceMesh.material.map = makeChibiFaceTex(rig.skinHex, entry.emotion, shouldBlink, false);
        rig.faceMesh.material.needsUpdate = true;
      }
    }
  }

  function frame(now) {
    if (!ready) return;
    requestAnimationFrame(frame);
    let dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    let t = (now - t0) / 1000;

    let w = canvas.clientWidth, h = canvas.clientHeight;
    if (w < 4 || h < 4) return;
    let asp = w / h;
    let dpr = quality === 'low' ? 1 : quality === 'medium' ? Math.min(devicePixelRatio || 1, 1.25) : Math.min(devicePixelRatio || 1, 1.75);
    if (camera.aspect !== asp || renderer.domElement.width !== Math.round(w * dpr)) {
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = asp;
      camera.updateProjectionMatrix();
    }

    // Smooth, Shake-Free Cinematic Camera Director!
    let baseZ = Math.max(10.8, 13.8 / asp);
    let goalPos = new THREE.Vector3(orbitAngle * 3.2, 4.1, baseZ);
    let goalLook = new THREE.Vector3(0, 1.35, -0.2);
    if (cameraMode === 'closeup') { goalPos.set(orbitAngle * 2.2, 2.7, baseZ * 0.68); goalLook.set(0, 1.45, 0.5); }
    else if (cameraMode === 'duel') { goalPos.set(orbitAngle * 2.8, 3.1, baseZ * 0.86); goalLook.set(0, 1.35, 0.5); }
    else if (cameraMode === 'low_angle') { goalPos.set(orbitAngle * 2.8, 2.1, baseZ * 0.88); goalLook.set(0, 1.75, -0.2); }
    else if (cameraMode === 'overhead') { goalPos.set(orbitAngle * 2.5, 8.2, baseZ * 0.82); goalLook.set(0, 0.4, -0.4); }
    else if (cameraMode === 'orbit') { goalPos.set(Math.sin(t * 0.25) * 4.5, 4.3, baseZ * 0.94); }

    camPosCurrent.lerp(goalPos, Math.min(1, dt * 3.5));
    camLookCurrent.lerp(goalLook, Math.min(1, dt * 3.5));
    camera.position.copy(camPosCurrent);
    camera.lookAt(camLookCurrent);

    // Animate foreground characters
    for (let entry of characterMap.values()) animateRig(entry, t, now, dt);

    // Animate background NPCs strolling calmly
    for (let bg of bgMap.values()) {
      let walk = Math.sin(t * bg.speed + bg.phase);
      let vel = Math.cos(t * bg.speed + bg.phase);
      bg.rig.root.position.x = bg.baseX + walk * bg.range;
      bg.rig.root.rotation.y = vel >= 0 ? 1.35 : -1.35;
      let step = Math.sin(t * 6.5 + bg.phase);
      bg.rig.body.position.y = Math.abs(step) * 0.06;
      if (bg.rig.legL) bg.rig.legL.rotation.x = step * 0.55;
      if (bg.rig.legR) bg.rig.legR.rotation.x = -step * 0.55;
      if (bg.rig.armL) bg.rig.armL.rotation.x = -step * 0.4;
      if (bg.rig.armR) bg.rig.armR.rotation.x = step * 0.4;
    }

    // Animated diorama props (swaying trees, flickering flames, spinning portals, drifting clouds, water)
    for (let d of animatedDecor) {
      if (d.kind === 'flame') {
        let s = 0.88 + Math.sin(t * 8 + d.phase) * 0.16;
        d.mesh.scale.set(s, 0.85 + Math.cos(t * 9 + d.phase) * 0.22, s);
      } else if (d.kind === 'sway') {
        d.mesh.rotation.z = Math.sin(t * 1.4 + d.phase) * 0.06;
      } else if (d.kind === 'spin') {
        d.mesh.rotation.z = t * 1.2;
      } else if (d.kind === 'pulse') {
        let s = 0.94 + Math.sin(t * 3.2 + d.phase) * 0.08;
        d.mesh.scale.set(s, s, 1);
      } else if (d.kind === 'float') {
        d.mesh.position.y = d.baseY + Math.sin(t * 2.2 + d.phase) * 0.18;
        d.mesh.rotation.y = t * 0.8;
      } else if (d.kind === 'cloud') {
        d.mesh.position.x = ((d.baseX + t * 0.35 + 16) % 32) - 16;
      } else if (d.kind === 'water') {
        d.mesh.position.y = -0.78 + Math.sin(t * 1.6) * 0.06;
      }
    }

    // Dynamic weather particles
    for (let wp of weatherParticles) {
      if (activeWeather === 'rain' || activeWeather === 'storm') {
        wp.mesh.position.y = 5.8 - ((wp.y + t * 7.2) % 5.8);
      } else if (activeWeather === 'snow' || activeWeather === 'petals' || activeWeather === 'ash') {
        wp.mesh.position.y = 5.6 - ((wp.y + t * 0.72) % 5.6);
        wp.mesh.position.x = wp.x + Math.sin(t * 1.1 + wp.phase) * 0.45;
      } else {
        wp.mesh.position.y = (wp.y + t * 0.42) % 5.2;
        wp.mesh.position.x = wp.x + Math.sin(t * 0.8 + wp.phase) * 0.25;
      }
    }

    window.WS_VFX?.update(dt, t);
    renderer.render(scene, camera);
  }

  function init(canvasEl) {
    canvas = canvasEl;
    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', e => { dragX = e.clientX; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => {
      if (dragX !== null) {
        orbitAngle = Math.max(-1.6, Math.min(1.6, orbitAngle + (e.clientX - dragX) * 0.008));
        dragX = e.clientX;
      }
    });
    canvas.addEventListener('pointerup', () => dragX = null);
    canvas.addEventListener('pointercancel', () => dragX = null);

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.10;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);

    hemiLight = new THREE.HemisphereLight(0xfff4e6, 0x4c427a, 1.05); scene.add(hemiLight);
    keyLight = new THREE.DirectionalLight(0xffdfb3, 1.85);
    keyLight.position.set(-5.5, 11, 7.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    Object.assign(keyLight.shadow.camera, { left: -11, right: 11, top: 10, bottom: -10, near: 1, far: 30 });
    keyLight.shadow.normalBias = 0.03;
    scene.add(keyLight);

    rimLight = new THREE.DirectionalLight(0xb784ff, 1.15);
    rimLight.position.set(6, 5.5, -5.5);
    scene.add(rimLight);

    hearthLight = new THREE.PointLight(0xffb85c, 6.5, 13, 1.4);
    hearthLight.position.set(0, 3.2, -1.5);
    scene.add(hearthLight);

    toonRamp = new THREE.DataTexture(new Uint8Array([88, 168, 245, 255]), 4, 1, THREE.RedFormat);
    toonRamp.minFilter = THREE.NearestFilter; toonRamp.magFilter = THREE.NearestFilter; toonRamp.needsUpdate = true;

    window.WS_VFX?.init(scene);
    ready = true;
    buildDiorama({ environment: 'tavern', weather: 'fireflies', seed: 4219 });
    requestAnimationFrame(frame);
  }

  function setQuality(q) {
    quality = ['low', 'medium', 'high', 'ultra'].includes(q) ? q : 'high';
    window.WS_VFX?.setQuality(quality);
    if (keyLight) {
      keyLight.castShadow = quality !== 'low';
      let sz = quality === 'ultra' ? 2048 : quality === 'high' ? 1536 : 1024;
      keyLight.shadow.mapSize.set(sz, sz);
    }
  }

  function setCameraMode(mode) { cameraMode = mode || 'establishing'; }

  function applySceneDirector(sceneData, partyList, forceRebuildEnv = false) {
    if (!ready) return;
    let wg = sceneData?.world_gen || {};
    let envKey = window.WS_REGISTRY.resolveEnv(wg.environment, sceneData?.location || '');
    if (forceRebuildEnv || !activeEnvKey || sceneData?.location_changed || envKey !== activeEnvKey) {
      buildDiorama({ ...wg, environment: envKey, location: sceneData?.location });
    } else {
      let env = window.WS_REGISTRY.ENVIRONMENTS[envKey] || window.WS_REGISTRY.ENVIRONMENTS.tavern;
      applyLighting(wg.sky_color || env.sky, wg.accent_color || env.accent, sceneData?.time_of_day || activeTimeOfDay, env.fog || 0.02);
      if (wg.weather && wg.weather !== activeWeather) rebuildWeather(wg.weather, wg.accent_color || env.accent);
    }
    if (sceneData?.camera) setCameraMode(sceneData.camera);
    syncEntities(partyList, sceneData?.npcs || [], sceneData?.background_npcs || [], sceneData?.props || []);
  }

  return { init, setQuality, setCameraMode, buildDiorama, syncEntities, applySceneDirector, playFx, triggerAction, isReady: () => ready };
})();
