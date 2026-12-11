/* WIZARDSPIRE BETA 0.1 — Procedural Web Audio Engine (Zero External Audio Dependencies!) */
window.WS_AUDIO = (() => {
  let ctx = null;
  let masterGain, musicGain, ambGain, sfxGain;
  let vols = { master: 0.45, music: 0.35, ambience: 0.40, sfx: 0.65 };
  let activeBiome = 'tavern';
  let ambNodes = [];
  let musicTimer = null;
  let unlocked = false;

  function ensureCtx() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return true;
    }
    let AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    masterGain = ctx.createGain(); masterGain.gain.value = vols.master; masterGain.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = vols.music; musicGain.connect(masterGain);
    ambGain = ctx.createGain(); ambGain.gain.value = vols.ambience; ambGain.connect(masterGain);
    sfxGain = ctx.createGain(); sfxGain.gain.value = vols.sfx; sfxGain.connect(masterGain);
    unlocked = true;
    startAmbience(activeBiome);
    startFantasyMusic();
    return true;
  }

  function unlock() {
    if (!unlocked) ensureCtx();
    else if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  function setVolume(channel, val) {
    let v = Math.max(0, Math.min(1, Number(val)));
    vols[channel] = v;
    if (!ctx) return;
    let now = ctx.currentTime;
    if (channel === 'master') masterGain.gain.setTargetAtTime(v, now, 0.05);
    else if (channel === 'music') musicGain.gain.setTargetAtTime(v, now, 0.05);
    else if (channel === 'ambience') ambGain.gain.setTargetAtTime(v, now, 0.05);
    else if (channel === 'sfx') sfxGain.gain.setTargetAtTime(v, now, 0.05);
  }

  function getVolumes() { return { ...vols }; }

  function makeNoiseBuffer(seconds = 3) {
    let len = ctx.sampleRate * seconds;
    let buf = ctx.createBuffer(1, len, ctx.sampleRate);
    let data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      let white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 3.0;
    }
    return buf;
  }

  function stopAmbience() {
    let now = ctx ? ctx.currentTime : 0;
    for (let n of ambNodes) {
      try {
        if (n.gain) n.gain.gain.setTargetAtTime(0.0001, now, 0.25);
        if (n.src) n.src.stop(now + 0.8);
      } catch {}
    }
    ambNodes = [];
  }

  function startAmbience(biome = 'tavern') {
    activeBiome = biome || 'tavern';
    if (!ctx) return;
    stopAmbience();
    let now = ctx.currentTime;

    let src = ctx.createBufferSource();
    src.buffer = makeNoiseBuffer(4);
    src.loop = true;

    let filt = ctx.createBiquadFilter();
    let g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);

    if (biome === 'ocean') {
      filt.type = 'lowpass'; filt.frequency.value = 380;
      g.gain.setTargetAtTime(0.24, now, 0.6);
    } else if (biome === 'forest') {
      filt.type = 'bandpass'; filt.frequency.value = 720; filt.Q.value = 1.4;
      g.gain.setTargetAtTime(0.16, now, 0.6);
    } else if (biome === 'dungeon') {
      filt.type = 'lowpass'; filt.frequency.value = 160;
      g.gain.setTargetAtTime(0.20, now, 0.6);
    } else if (biome === 'wind' || biome === 'snow' || biome === 'desert') {
      filt.type = 'bandpass'; filt.frequency.value = 520; filt.Q.value = 2.6;
      g.gain.setTargetAtTime(0.18, now, 0.6);
    } else if (biome === 'arcane' || biome === 'cosmic') {
      filt.type = 'bandpass'; filt.frequency.value = 980; filt.Q.value = 3.2;
      g.gain.setTargetAtTime(0.12, now, 0.6);
    } else {
      // Cozy tavern hearth crackle / warm low murmur
      filt.type = 'lowpass'; filt.frequency.value = 280;
      g.gain.setTargetAtTime(0.18, now, 0.6);
    }

    src.connect(filt); filt.connect(g); g.connect(ambGain);
    src.start();
    ambNodes.push({ src, gain: g });
  }

  function startFantasyMusic() {
    if (musicTimer) return;
    // Gentle procedural fantasy harp/lute pentatonic arpeggio!
    const scales = {
      tavern:  [261.6, 293.7, 329.6, 392.0, 440.0, 523.3],
      dungeon: [220.0, 246.9, 261.6, 329.6, 349.2, 440.0],
      arcane:  [293.7, 349.2, 440.0, 523.3, 587.3, 659.3],
      forest:  [261.6, 329.6, 392.0, 493.9, 523.3, 659.3]
    };
    let step = 0;
    musicTimer = setInterval(() => {
      if (!ctx || ctx.state !== 'running' || vols.master <= 0.01 || vols.music <= 0.01) return;
      let sc = scales[activeBiome] || scales.tavern;
      let freq = sc[(step * 2 + Math.floor(Math.random() * 2)) % sc.length];
      step++;
      let now = ctx.currentTime;
      let osc = ctx.createOscillator();
      let g = ctx.createGain();
      osc.type = activeBiome === 'arcane' || activeBiome === 'cosmic' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.12, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);
      osc.connect(g); g.connect(musicGain);
      osc.start(now); osc.stop(now + 1.5);
    }, 1350);
  }

  function playTone(freq, dur = 0.2, type = 'triangle', vol = 0.25, slideTo = null) {
    if (!ctx || ctx.state !== 'running') return;
    let now = ctx.currentTime;
    let osc = ctx.createOscillator();
    let g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g); g.connect(sfxGain);
    osc.start(now); osc.stop(now + dur + 0.02);
  }

  function sfxClick() { unlock(); playTone(520, 0.06, 'sine', 0.14, 720); }
  function sfxDice(tier = 'struggle') {
    unlock();
    // Crisp dice rattle + outcome chord!
    for (let i = 0; i < 3; i++) setTimeout(() => playTone(240 + Math.random() * 220, 0.05, 'square', 0.08), i * 55);
    setTimeout(() => {
      if (tier === 'critical') {
        playTone(523.3, 0.35, 'triangle', 0.28);
        setTimeout(() => playTone(659.3, 0.35, 'triangle', 0.28), 90);
        setTimeout(() => playTone(784.0, 0.55, 'triangle', 0.32), 180);
      } else if (tier === 'success') {
        playTone(440, 0.24, 'triangle', 0.24);
        setTimeout(() => playTone(554.4, 0.35, 'triangle', 0.24), 90);
      } else if (tier === 'catastrophic' || tier === 'failure') {
        // Low Dark Souls tolling gong
        playTone(130.8, 0.75, 'sawtooth', 0.22, 82.4);
      } else {
        playTone(311.1, 0.28, 'triangle', 0.18);
      }
    }, 180);
  }
  function sfxMagic(school = 'arcane') {
    unlock();
    if (school === 'fire' || school === 'chaos') playTone(180, 0.38, 'sawtooth', 0.22, 65);
    else if (school === 'lightning' || school === 'sound') playTone(880, 0.26, 'square', 0.16, 220);
    else if (school === 'holy' || school === 'nature') { playTone(587.3, 0.35, 'sine', 0.22, 880); }
    else playTone(380, 0.35, 'triangle', 0.22, 740);
  }
  function sfxImpact() { unlock(); playTone(140, 0.22, 'sawtooth', 0.28, 48); }

  return { unlock, setVolume, getVolumes, setBiome: startAmbience, sfxClick, sfxDice, sfxMagic, sfxImpact };
})();
