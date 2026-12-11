/* WIZARDSPIRE BETA 0.1 — 13-School Cinematic Magic & Combat VFX Engine (Shake-Free!) */
window.WS_VFX = (() => {
  const TAU = Math.PI * 2;
  let scene = null;
  let activeFx = [];
  let sparks = [];
  let sharedGeos = {};
  let matCache = new Map();
  let quality = 'high';

  function init(threeScene) {
    scene = threeScene;
    sharedGeos = {
      orb: new THREE.SphereGeometry(0.5, 12, 10),
      shard: new THREE.OctahedronGeometry(0.42, 0),
      ring: new THREE.TorusGeometry(1.0, 0.06, 8, 28),
      runeRing: new THREE.RingGeometry(0.85, 1.05, 24),
      beam: new THREE.CylinderGeometry(0.14, 0.14, 1.0, 10),
      cone: new THREE.ConeGeometry(0.4, 1.1, 10),
      star: new THREE.DodecahedronGeometry(0.24, 0),
      box: new THREE.BoxGeometry(0.25, 0.25, 0.25)
    };
  }

  function setQuality(q) { quality = q || 'high'; }

  function getMat(hex, opacity = 0.95, additive = false) {
    let k = `${hex}:${opacity.toFixed(2)}:${additive ? 1 : 0}`;
    if (matCache.has(k)) return matCache.get(k);
    let col = new THREE.Color(hex || '#c084fc');
    let m = new THREE.MeshBasicMaterial({
      color: col,
      transparent: opacity < 1 || additive,
      opacity,
      side: THREE.DoubleSide,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      depthWrite: !additive && opacity >= 0.98
    });
    matCache.set(k, m);
    return m;
  }

  function makeMesh(geoKey, hex, opacity = 0.95, additive = false) {
    return new THREE.Mesh(sharedGeos[geoKey] || sharedGeos.orb, getMat(hex, opacity, additive));
  }

  function burst(x, y, z, color, count = 20, speed = 4.2, upward = 3.2, size = 0.22, geoKey = 'shard') {
    if (!scene) return;
    let mult = quality === 'low' ? 0.35 : quality === 'medium' ? 0.65 : 1.0;
    let n = Math.max(4, Math.round(count * mult));
    for (let i = 0; i < n; i++) {
      let ang = Math.random() * TAU;
      let spd = (0.35 + Math.random() * 0.85) * speed;
      let m = makeMesh(geoKey, i % 3 === 0 ? '#ffffff' : color, 0.92, true);
      m.position.set(x, y, z);
      m.scale.setScalar(size * (0.6 + Math.random() * 0.8));
      scene.add(m);
      sparks.push({
        mesh: m,
        vx: Math.cos(ang) * spd,
        vy: (0.25 + Math.random() * 0.85) * upward,
        vz: Math.sin(ang) * spd,
        age: 0,
        life: 0.55 + Math.random() * 0.55,
        spin: (Math.random() - 0.5) * 9
      });
    }
    while (sparks.length > 180) {
      let old = sparks.shift();
      scene.remove(old.mesh);
    }
  }

  function resolveColors(fx) {
    let reg = window.WS_REGISTRY?.MAGIC_SCHOOLS || {};
    let sc = reg[String(fx.school || 'arcane').toLowerCase()] || reg.arcane || { color: '#a855f7', secondary: '#f0abfc' };
    let primary = (fx.color && /^#[0-9a-fA-F]{6}$/.test(fx.color)) ? fx.color : sc.color;
    return [primary, sc.secondary || '#ffffff'];
  }

  function spawn(fx, srcPos, dstPos) {
    if (!scene || !fx) return;
    let [primary, secondary] = resolveColors(fx);
    let type = String(fx.type || 'flourish').toLowerCase();
    let grp = new THREE.Group();
    scene.add(grp);

    let sx = srcPos.x, sy = srcPos.y, sz = srcPos.z;
    let dx = dstPos.x, dy = dstPos.y, dz = dstPos.z;
    let dur = 1.2;
    let objs = {};

    // Always place a stylish rotating floor magic circle for magical casts!
    let isMagic = !['melee_clash', 'bullet_barrage', 'impact', 'dizzy'].includes(type);
    if (isMagic && quality !== 'low') {
      let circle = makeMesh('runeRing', primary, 0.72, true);
      circle.rotation.x = -Math.PI / 2;
      circle.position.set(sx, 0.08, sz);
      grp.add(circle);
      objs.circle = circle;
    }

    if (type === 'fireball' || type === 'projectile' || type === 'ice_shard' || type === 'telekinesis') {
      let gKey = type === 'ice_shard' ? 'cone' : type === 'telekinesis' ? 'star' : 'orb';
      let core = makeMesh(gKey, primary, 0.96, true);
      let halo = makeMesh('orb', secondary, 0.45, true);
      halo.scale.setScalar(1.45);
      core.add(halo);
      core.position.set(sx, sy, sz);
      grp.add(core);
      objs.proj = core;
      objs.ring = makeMesh('ring', primary, 0.75, true);
      objs.ring.rotation.x = Math.PI / 2;
      objs.ring.position.set(dx, 0.14, dz);
      objs.ring.visible = false;
      grp.add(objs.ring);
      dur = 1.15;
    } else if (type === 'arcane_beam' || type === 'lightning' || type === 'trail') {
      let dist = Math.max(0.5, Math.hypot(dx - sx, dy - sy, dz - sz));
      let segs = type === 'lightning' ? 7 : 1;
      objs.segs = [];
      for (let i = 0; i < segs; i++) {
        let b = makeMesh('beam', i % 2 ? '#ffffff' : primary, 0.92, true);
        b.scale.set(type === 'arcane_beam' ? 1.5 : 0.75, dist / segs, type === 'arcane_beam' ? 1.5 : 0.75);
        grp.add(b);
        objs.segs.push(b);
      }
      objs.ring = makeMesh('ring', secondary, 0.8, true);
      objs.ring.position.set(dx, dy, dz);
      grp.add(objs.ring);
      dur = 1.25;
    } else if (type === 'shield' || type === 'shield_block') {
      let dome = makeMesh('orb', primary, 0.34, true);
      dome.scale.set(2.3, 2.5, 2.3);
      dome.position.set(sx, sy, sz);
      grp.add(dome);
      let r1 = makeMesh('ring', secondary, 0.85, true);
      r1.position.set(sx, sy, sz);
      grp.add(r1);
      objs.dome = dome; objs.ring = r1;
      dur = 1.3;
    } else if (type === 'heal' || type === 'heal_aura' || type === 'flourish' || type === 'magic_circle' || type === 'transform') {
      let r1 = makeMesh('ring', primary, 0.85, true);
      r1.rotation.x = Math.PI / 2; r1.position.set(sx, 0.2, sz);
      let r2 = makeMesh('ring', secondary, 0.7, true);
      r2.rotation.x = Math.PI / 2; r2.position.set(sx, 0.6, sz);
      grp.add(r1, r2);
      objs.r1 = r1; objs.r2 = r2;
      burst(sx, sy, sz, primary, 18, 2.4, 4.2, 0.2, 'star');
      dur = 1.25;
    } else if (type === 'portal' || type === 'portal_rift' || type === 'summon' || type === 'teleport' || type === 'teleport_blink') {
      let px = (type === 'teleport' || type === 'teleport_blink') ? sx : dx;
      let pz = (type === 'teleport' || type === 'teleport_blink') ? sz : dz;
      let r1 = makeMesh('ring', primary, 0.9, true);
      r1.position.set(px, 1.3, pz);
      let core = makeMesh('orb', secondary, 0.45, true);
      core.scale.set(1.6, 2.6, 0.25);
      core.position.set(px, 1.3, pz);
      grp.add(r1, core);
      objs.r1 = r1; objs.core = core;
      burst(px, 1.3, pz, primary, 22, 3.6, 3.8, 0.2, 'shard');
      dur = 1.35;
    } else if (type === 'meteor') {
      let rock = makeMesh('star', '#572814', 1.0, false);
      let fire = makeMesh('orb', primary, 0.72, true);
      fire.scale.setScalar(1.8);
      rock.add(fire);
      rock.scale.setScalar(2.4);
      rock.position.set(dx + 3, dy + 8, dz - 2);
      grp.add(rock);
      let sw = makeMesh('ring', secondary, 0.85, true);
      sw.rotation.x = Math.PI / 2; sw.position.set(dx, 0.16, dz); sw.visible = false;
      grp.add(sw);
      objs.meteor = rock; objs.ring = sw;
      dur = 1.4;
    } else if (type === 'time_rewind') {
      let r1 = makeMesh('ring', '#fbbf24', 0.9, true);
      let r2 = makeMesh('ring', '#38bdf8', 0.85, true);
      r1.position.set(0, 1.4, 0.4); r2.position.set(0, 1.4, 0.4);
      r1.scale.setScalar(2.2); r2.scale.setScalar(1.4);
      grp.add(r1, r2);
      objs.r1 = r1; objs.r2 = r2;
      dur = 1.45;
    } else if (type === 'swarm' || type === 'toxic_cloud') {
      objs.swarm = [];
      let cnt = quality === 'low' ? 6 : 12;
      for (let i = 0; i < cnt; i++) {
        let m = makeMesh(type === 'swarm' ? 'shard' : 'orb', i % 2 ? primary : secondary, type === 'toxic_cloud' ? 0.55 : 0.95, type === 'toxic_cloud');
        m.scale.setScalar(type === 'toxic_cloud' ? 0.65 : 0.25);
        grp.add(m);
        objs.swarm.push({ m, phase: i * (TAU / cnt) });
      }
      dur = 1.4;
    } else if (type === 'bullet_barrage') {
      objs.bullets = [];
      for (let i = 0; i < 4; i++) {
        let b = makeMesh('beam', i % 2 ? '#ffffff' : primary, 0.95, true);
        b.rotation.z = Math.PI / 2;
        b.scale.set(0.35, 0.9, 0.35);
        grp.add(b);
        objs.bullets.push(b);
      }
      dur = 0.95;
    } else if (type === 'dizzy') {
      // Amusing Dark Souls failure dizzy stars orbiting above head!
      objs.swarm = [];
      for (let i = 0; i < 4; i++) {
        let m = makeMesh('star', i % 2 ? '#fde047' : '#fb923c', 0.95, true);
        m.scale.setScalar(0.35);
        grp.add(m);
        objs.swarm.push({ m, phase: i * (TAU / 4) });
      }
      dur = 1.4;
    } else {
      // melee_clash, shadow_slash, explosion, shockwave, impact, chaos_glitch
      let sw = makeMesh('ring', primary, 0.9, true);
      sw.rotation.x = Math.PI / 2; sw.position.set(dx, 0.2, dz);
      let sw2 = makeMesh('ring', secondary, 0.85, true);
      sw2.position.set(dx, dy, dz);
      grp.add(sw, sw2);
      objs.r1 = sw; objs.r2 = sw2;
      burst(dx, dy, dz, primary, 24, 5.2, 3.8, 0.24, 'shard');
      dur = 1.05;
    }

    activeFx.push({ type, grp, objs, primary, secondary, sx, sy, sz, dx, dy, dz, age: 0, dur, impacted: false });
  }

  function update(dt, t) {
    if (!scene) return;
    // Update physics sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      let sp = sparks[i];
      sp.age += dt;
      if (sp.age >= sp.life) {
        scene.remove(sp.mesh);
        sparks.splice(i, 1);
        continue;
      }
      sp.vy -= 8.4 * dt;
      sp.mesh.position.x += sp.vx * dt;
      sp.mesh.position.y += sp.vy * dt;
      sp.mesh.position.z += sp.vz * dt;
      if (sp.mesh.position.y < 0.08) {
        sp.mesh.position.y = 0.08;
        sp.vy = Math.abs(sp.vy) * 0.42;
        sp.vx *= 0.72; sp.vz *= 0.72;
      }
      sp.mesh.rotation.x += sp.spin * dt;
      sp.mesh.rotation.y += sp.spin * dt;
      let fade = 1 - sp.age / sp.life;
      sp.mesh.scale.multiplyScalar(0.985);
      if (fade < 0.25) sp.mesh.visible = fade > 0.05;
    }

    // Update choreographed VFX
    for (let i = activeFx.length - 1; i >= 0; i--) {
      let fx = activeFx[i];
      fx.age += dt;
      let p = fx.age / fx.dur;
      if (p >= 1) {
        scene.remove(fx.grp);
        activeFx.splice(i, 1);
        continue;
      }
      let o = fx.objs;
      let wave = Math.sin(p * Math.PI);
      if (o.circle) {
        o.circle.rotation.z = t * 2.5;
        o.circle.scale.setScalar(0.5 + wave * 1.15);
      }

      if (o.proj) {
        let fly = Math.min(1, p / 0.52);
        if (fly < 1) {
          let cx = fx.sx + (fx.dx - fx.sx) * fly;
          let cy = fx.sy + (fx.dy - fx.sy) * fly + Math.sin(fly * Math.PI) * 1.1;
          let cz = fx.sz + (fx.dz - fx.sz) * fly;
          o.proj.position.set(cx, cy, cz);
          o.proj.rotation.y = t * 9; o.proj.rotation.x = t * 6;
        } else {
          o.proj.visible = false;
          if (!fx.impacted) {
            fx.impacted = true;
            burst(fx.dx, fx.dy, fx.dz, fx.primary, 28, 5.5, 4.0, 0.24, 'shard');
          }
          if (o.ring) {
            let imp = (p - 0.52) / 0.48;
            o.ring.visible = true;
            o.ring.scale.setScalar(0.4 + imp * 2.8);
          }
        }
      } else if (o.segs) {
        let mid = new THREE.Vector3();
        let a = new THREE.Vector3(fx.sx, fx.sy, fx.sz);
        let b = new THREE.Vector3(fx.dx, fx.dy, fx.dz);
        let dir = new THREE.Vector3().subVectors(b, a);
        let up = new THREE.Vector3(0, 1, 0);
        let quat = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize());
        o.segs.forEach((seg, idx) => {
          let u0 = idx / o.segs.length, u1 = (idx + 1) / o.segs.length;
          let uMid = (u0 + u1) * 0.5;
          mid.lerpVectors(a, b, uMid);
          if (fx.type === 'lightning') {
            mid.x += Math.sin(idx * 6 + t * 25) * 0.22;
            mid.y += Math.cos(idx * 5 + t * 25) * 0.22;
          }
          seg.position.copy(mid);
          seg.quaternion.copy(quat);
          seg.scale.x = (fx.type === 'arcane_beam' ? 1.6 : 0.8) * wave;
          seg.scale.z = seg.scale.x;
        });
        if (o.ring) { o.ring.rotation.z = t * 8; o.ring.scale.setScalar(0.5 + wave * 1.4); }
        if (!fx.impacted && p > 0.25) {
          fx.impacted = true;
          burst(fx.dx, fx.dy, fx.dz, fx.primary, 22, 5.0, 3.4, 0.22, 'star');
        }
      } else if (o.dome) {
        o.dome.scale.setScalar(1.6 + wave * 0.9);
        o.ring.rotation.y = t * 4; o.ring.rotation.x = t * 2.5;
        o.ring.scale.setScalar(1.0 + wave * 0.4);
      } else if (o.meteor) {
        let fall = Math.min(1, p / 0.55);
        if (fall < 1) {
          o.meteor.position.set(fx.dx + (1 - fall) * 3.0, fx.dy + (1 - fall) * 7.5, fx.dz - (1 - fall) * 2.0);
          o.meteor.rotation.x = t * 5; o.meteor.rotation.y = t * 6;
        } else {
          o.meteor.visible = false;
          if (!fx.impacted) {
            fx.impacted = true;
            burst(fx.dx, fx.dy, fx.dz, fx.primary, 36, 6.8, 5.0, 0.28, 'shard');
            burst(fx.dx, fx.dy, fx.dz, fx.secondary, 16, 4.8, 3.8, 0.22, 'star');
          }
          if (o.ring) {
            let imp = (p - 0.55) / 0.45;
            o.ring.visible = true;
            o.ring.scale.setScalar(0.5 + imp * 3.6);
          }
        }
      } else if (o.swarm) {
        o.swarm.forEach((it, idx) => {
          let ang = t * (fx.type === 'dizzy' ? 5.5 : 8.5) + it.phase;
          let rad = fx.type === 'dizzy' ? 0.65 : (0.7 + Math.sin(t * 4 + idx) * 0.35);
          let bx = (fx.type === 'dizzy' ? fx.sx : fx.dx) + Math.cos(ang) * rad;
          let by = (fx.type === 'dizzy' ? fx.sy + 0.9 : fx.dy + (fx.type === 'toxic_cloud' ? p * 1.4 : Math.sin(t * 7 + idx) * 0.45));
          let bz = (fx.type === 'dizzy' ? fx.sz : fx.dz) + Math.sin(ang) * rad;
          it.m.position.set(bx, by, bz);
          it.m.rotation.y = ang;
          it.m.scale.setScalar((fx.type === 'toxic_cloud' ? 0.7 : 0.28) * Math.max(0.15, wave));
        });
      } else if (o.bullets) {
        o.bullets.forEach((b, idx) => {
          let bp = p * 2.4 - idx * 0.28;
          b.visible = bp >= 0 && bp <= 1;
          if (b.visible) {
            b.position.set(fx.sx + (fx.dx - fx.sx) * bp, fx.sy + (fx.dy - fx.sy) * bp + (idx - 1.5) * 0.08, fx.sz + (fx.dz - fx.sz) * bp);
          }
        });
        if (!fx.impacted && p > 0.28) {
          fx.impacted = true;
          burst(fx.dx, fx.dy, fx.dz, fx.primary, 20, 5.5, 2.8, 0.16, 'shard');
        }
      } else if (o.core && o.r1) {
        o.r1.rotation.z = t * 5;
        o.r1.scale.setScalar(0.5 + wave * 1.1);
        o.core.scale.set(1.4 * wave, 2.3 * wave, 0.2);
      } else if (o.r1 && o.r2) {
        if (fx.type === 'time_rewind') {
          o.r1.rotation.z = -t * 5.5; o.r2.rotation.z = t * 7.5;
          o.r1.scale.setScalar(1.8 * wave + 0.4); o.r2.scale.setScalar(1.2 * wave + 0.3);
        } else if (fx.type === 'heal' || fx.type === 'heal_aura' || fx.type === 'flourish' || fx.type === 'magic_circle' || fx.type === 'transform') {
          o.r1.position.y = 0.2 + p * 1.8; o.r1.rotation.z = t * 4;
          o.r2.position.y = 0.2 + (1 - p) * 1.5; o.r2.rotation.z = -t * 5;
          o.r1.scale.setScalar(0.7 + wave * 0.8); o.r2.scale.setScalar(0.5 + wave * 0.7);
        } else {
          o.r1.scale.setScalar(0.35 + p * 3.1);
          o.r2.scale.setScalar(0.3 + p * 2.2);
          o.r2.rotation.z = t * 6;
        }
      }
    }
  }

  return { init, setQuality, spawn, burst, update };
})();
