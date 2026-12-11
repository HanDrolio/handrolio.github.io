/* WIZARDSPIRE: THE ARCANE EXPERIMENT — BETA 0.3 (HD Pixel Living World Update) */
(() => {
  const $ = id => document.getElementById(id);
  const SAVE_KEY = 'wizardspire-beta-save-v4';
  const LEGACY_KEYS = ['wizardspire-voxel-save-v3', 'magic-town-3d-dm-save-v2'];
  const DM_KEY_STORAGE = 'magic-town-gemini-key';
  const DM_MODEL_STORAGE = 'magic-town-gemini-model';

  const FALLBACK_SYSTEM_INSTRUCTION = `# WIZARDSPIRE: THE ARCANE EXPERIMENT — BETA 0.3
Simulate a living dark-fantasy HD pixel-art sandbox. Players can do anything in ordinary language (combat optional).
- Never offer multiple choices, numbered options, or closing questions. Never control any player character.
- Begin every response with **🔮 PARTY | ...**. When a [DICE ROLL] is provided, strictly obey its outcome; when a turn is a [FREE NARRATIVE TURN], resolve routine exploration or conversation naturally without forcing artificial failures. No HP/damage logs in prose.
- Write 150-240 words of vivid sensory prose, then append ONE JSON object wrapped in <<<STATE>>>...<<<END>>> with keys: party, location, time, time_of_day, location_changed, camera, world_gen (seed, environment, sky_color, primary_color, secondary_color, accent_color, weather, glitch_decor), npcs (id, name, role, alignment, color, scale, anim, emotion, held_item, speech, occupation, relationship, memory_note), background_npcs, props (id, kind, state, label), action_fx (type, school, actor, target, color), ledger (possessions, gold, wanted, factions, quests, businesses, threads, injuries), new_card (optional), recap_line.`;

  // --- Pokémon BW2 Move Card Deck & 3/3 Energy ---
  const EL_COLORS = {
    FIRE: '#f97316', WATER: '#0ea5e9', ICE: '#38bdf8', EARTH: '#a16207', NATURE: '#22c55e',
    WIND: '#5eead4', VOLT: '#facc15', ARCANE: '#a855f7', COSMIC: '#6366f1', SHADOW: '#7e22ce',
    HOLY: '#fde047', SOUND: '#ec4899', CHAOS: '#f43f5e', STRIKE: '#ef4444', GUARD: '#3b82f6',
    SWARM: '#eab308', LIFE: '#22c55e', TRICK: '#14b8a6'
  };
  const EL_SCHOOL = {
    FIRE: 'fire', WATER: 'water', ICE: 'ice', EARTH: 'earth', NATURE: 'nature', WIND: 'wind',
    VOLT: 'lightning', ARCANE: 'arcane', COSMIC: 'cosmic', SHADOW: 'shadow', HOLY: 'holy',
    SOUND: 'sound', CHAOS: 'chaos', STRIKE: 'earth', GUARD: 'holy', SWARM: 'nature', LIFE: 'holy', TRICK: 'wind'
  };
  const EL_VFX = {
    FIRE: 'fireball', WATER: 'projectile', ICE: 'ice_shard', EARTH: 'shockwave', NATURE: 'swarm',
    WIND: 'trail', VOLT: 'lightning', ARCANE: 'arcane_beam', COSMIC: 'meteor', SHADOW: 'shadow_slash',
    HOLY: 'heal', SOUND: 'shockwave', CHAOS: 'bullet_barrage', STRIKE: 'melee_clash', GUARD: 'shield_block',
    SWARM: 'swarm', LIFE: 'heal', TRICK: 'teleport'
  };
  const STARTER_DECK = () => ([
    { id: 'c1', name: 'Arcane Bolt',      element: 'ARCANE', cost: 1, bonus: 1, vfx: 'arcane_beam',    desc: 'Focus a gleaming lance of pure violet spellcraft.' },
    { id: 'c2', name: 'Cinder Nova',      element: 'FIRE',   cost: 2, bonus: 2, vfx: 'fireball',       desc: 'Hurl a roaring fireball that scorches everything nearby.' },
    { id: 'c3', name: 'Storm Fork',       element: 'VOLT',   cost: 2, bonus: 2, vfx: 'lightning',      desc: 'Call down jagged chain lightning to stagger your foe.' },
    { id: 'c4', name: 'Void Cleave',      element: 'SHADOW', cost: 1, bonus: 1, vfx: 'shadow_slash',   desc: 'Carve a dark crescent arc through guard and shadow.' },
    { id: 'c5', name: 'Aegis Ward',       element: 'GUARD',  cost: 1, bonus: 2, vfx: 'shield_block',   desc: 'Raise a shimmering hexagonal barrier against harm.' },
    { id: 'c6', name: 'Frost Lance',      element: 'ICE',    cost: 1, bonus: 1, vfx: 'ice_shard',      desc: 'Unleash razor-sharp crystal shards of winter frost.' },
    { id: 'c7', name: 'Conjure Glock',    element: 'CHAOS',  cost: 2, bonus: 2, vfx: 'bullet_barrage', desc: 'Summon an illicit arcane sidearm and unload rounds.' },
    { id: 'c8', name: 'Bee Swarm Hex',    element: 'SWARM',  cost: 1, bonus: 1, vfx: 'swarm',          desc: 'Unleash a furious cloud of buzzing cursed bees.' },
    { id: 'c9', name: 'Brawler Haymaker', element: 'STRIKE', cost: 0, bonus: 0, vfx: 'melee_clash',    desc: 'Throw heavy hands at zero Energy cost—pure grit.' },
    { id: 'c10',name: 'Blink Step',       element: 'TRICK',  cost: 0, bonus: 1, vfx: 'teleport',       desc: 'Phase-warp out of danger or behind a blind spot.' },
    { id: 'c11',name: 'Starfall Meteor',  element: 'COSMIC', cost: 3, bonus: 4, vfx: 'meteor',         desc: 'Spend full Energy to summon a flaming meteor.' },
    { id: 'c12',name: 'Radiant Mend',     element: 'HOLY',   cost: 1, bonus: 1, vfx: 'heal',           desc: 'Weave warm golden light to mend wounds and spirits.' }
  ]);

  function shuffle(arr) {
    let a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function makeFreshDeck() {
    let d = shuffle(STARTER_DECK());
    return { energy: 3, maxEnergy: 3, hand: d.slice(0, 4), drawPile: d.slice(4), discardPile: [], movesCollapsed: false, lastRoll: null };
  }

  function freshState() {
    return {
      version: 4,
      active: false,
      turn: 0,
      interactionId: null,
      hook: '',
      difficulty: 'dark_souls',
      tone: 'whimsical_grit',
      quality: 'high',
      crt: false,
      party: [{
        id: 'party_0_rook', emoji: '🧙', name: 'Rook', role: 'Wizard', look: 'wizard',
        color: '#54408c', spriteHue: 0, spriteSat: 100, spriteBr: 100, aura: '#a855f7', stature: 1,
        held_item: 'staff', emotion: 'determined', anim: 'idle'
      }],
      location: 'The Bent Wand Tavern',
      time: 'Golden Dusk',
      time_of_day: 'dusk',
      camera: 'establishing',
      world_gen: { seed: 4219, environment: 'tavern', sky_color: '#241a32', primary_color: '#6d4b3a', secondary_color: '#422c26', accent_color: '#f5b860', weather: 'fireflies', glitch_decor: false },
      npcs: [],
      background_npcs: [],
      props: [],
      ledger: { possessions: ['Brass signet ring', 'Worn arcane staff'], gold: '45g', goldNum: 45, wanted: 'Clean', factions: [], quests: [], businesses: [], threads: [], injuries: 'None' },
      npcArchive: {},
      worldMap: [{ name: 'The Bent Wand Tavern', env: 'tavern', x: 50, y: 52 }],
      lastProse: '',
      feed: [],
      history: [],
      deckState: makeFreshDeck()
    };
  }

  let state = freshState();
  let deckState = state.deckState;
  let serverHealth = { ok: false, sdk_installed: false, has_key: false, streaming: false };
  let streamingNow = false;
  let lastActivitySummary = '';
  let activeCodexTab = 'inv';
  let studioSelectedLook = 'wizard';
  let studioAnimMode = 'idle';
  let studioFilterCat = 'all';
  let studioPreviewRaf = null;
  let lastStreamBroadcast = 0;
  let lastActionHash = '', lastActionAt = 0;

  // --- Multiplayer P2P State (Host Authoritative over PeerJS + Group Voting!) ---
  let mp = {
    mode: 'solo', roomCode: '', peer: null, hostConn: null, conns: new Map(),
    players: [], selfId: '', turnIndex: 0, turnMode: 'round_robin',
    vote: null // { prompt, options: [str], votes: { peerId: optIdx } }
  };

  function notice(msg, thinking = false) {
    let el = $('notice');
    el.textContent = msg;
    el.classList.toggle('thinking', !!thinking);
  }

  function getSelectedModel() { return localStorage.getItem(DM_MODEL_STORAGE) || 'gemini-4-hydrogen'; }
  function getBrowserApiKey() { return (sessionStorage.getItem(DM_KEY_STORAGE) || '').trim(); }
  function dmReady() { return (serverHealth.ok && serverHealth.sdk_installed && serverHealth.has_key) || !!getBrowserApiKey(); }

  async function checkServerHealth() {
    if (location.protocol === 'file:') {
      serverHealth = { ok: false, sdk_installed: false, has_key: false, streaming: false };
      updateSettingsStatus();
      return;
    }
    try {
      let res = await fetch('/api/health', { cache: 'no-store' });
      if (res.ok) serverHealth = await res.json();
    } catch {
      serverHealth = { ok: false, sdk_installed: false, has_key: false, streaming: false };
    }
    updateSettingsStatus();
  }

  function updateSettingsStatus() {
    let el = $('dmStatus'), kw = $('apiKeyWrap');
    if (serverHealth.ok && serverHealth.sdk_installed && serverHealth.has_key) {
      let reg = serverHealth.registry || {};
      el.className = 'dm-status ok';
      el.textContent = `Connected to local Python server · .env key active · ${reg.environments || 50} locations, ${reg.character_archetypes || 100} pixel sprites, Smart Conditional Python d20 + Activities ready!`;
      kw.style.opacity = '0.55';
    } else if (getBrowserApiKey()) {
      el.className = 'dm-status ok';
      el.textContent = 'Browser-direct streaming active (Gemini v1 Interactions API with your session key).';
      kw.style.opacity = '1';
    } else {
      el.className = 'dm-status warn';
      el.textContent = 'Launch via play.bat (uses .env automatically) or enter a session Gemini API key below (never stored on GitHub).';
      kw.style.opacity = '1';
    }
  }

  function autoSave() {
    if (!state.active) return;
    state.deckState = deckState;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch {}
  }
  function hasSavedCampaign() {
    return !!(localStorage.getItem(SAVE_KEY) || LEGACY_KEYS.some(k => localStorage.getItem(k)));
  }

  // --- Multiplayer Helpers ---
  function activeTurnPlayer() { return (mp.mode === 'solo' || !mp.players.length) ? null : mp.players[mp.turnIndex % mp.players.length]; }
  function isMyTurn() {
    if (mp.mode === 'solo' || mp.turnMode === 'free_for_all') return true;
    let cur = activeTurnPlayer();
    return !cur || cur.id === mp.selfId;
  }
  function selfProfile() {
    let lead = state.party[0] || freshState().party[0];
    return {
      name: ($('mpCharName')?.value || lead.name || 'Rook').trim().slice(0, 24) || 'Rook',
      emoji: ($('mpCharEmoji')?.value || lead.emoji || '🧙').trim().slice(0, 4) || '🧙',
      title: ($('mpCharTitle')?.value || lead.role || 'Wizard').trim().slice(0, 24) || 'Wizard',
      look: $('mpCharLook')?.value || lead.look || 'wizard',
      color: $('mpCharColor')?.value || lead.color || '#54408c',
      spriteHue: lead.spriteHue ?? 0,
      spriteSat: lead.spriteSat ?? 100,
      spriteBr: lead.spriteBr ?? 100,
      aura: lead.aura ?? '',
      stature: lead.stature ?? 1,
      held_item: lead.held_item || 'staff'
    };
  }
  function peerIdFromCode(code) { return 'wizardspire-room-' + String(code || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function broadcastToGuests(msg) {
    if (mp.mode !== 'host') return;
    for (let c of mp.conns.values()) { if (c && c.open) try { c.send(msg); } catch {} }
  }
  function mergePlayersIntoParty() {
    if (mp.mode === 'solo' || !mp.players.length) return;
    let hNames = new Set(mp.players.map(p => p.name.toLowerCase()));
    let npcs = (state.party || []).filter(m => !hNames.has(String(m.name || '').toLowerCase()));
    state.party = [
      ...mp.players.map((p, i) => ({
        id: `mp_${p.id}`, emoji: p.emoji, name: p.name, role: p.title, look: p.look, color: p.color,
        spriteHue: p.spriteHue, spriteSat: p.spriteSat, spriteBr: p.spriteBr, aura: p.aura, stature: p.stature,
        held_item: p.held_item || 'staff'
      })),
      ...npcs
    ].slice(0, 6);
  }
  function syncRoomToAll(actionFx = null) {
    if (mp.mode !== 'host') return;
    mergePlayersIntoParty();
    window.WS_RENDERER?.applySceneDirector(state, state.party, false);
    broadcastToGuests({
      type: 'sync', state, players: mp.players, turnIndex: mp.turnIndex, turnMode: mp.turnMode, vote: mp.vote, action_fx: actionFx
    });
    renderUI();
  }
  function leaveRoom(silent = false) {
    try {
      if (mp.mode === 'host') broadcastToGuests({ type: 'room_closed' });
      if (mp.hostConn) mp.hostConn.close();
      for (let c of mp.conns.values()) c.close();
      if (mp.peer) mp.peer.destroy();
    } catch {}
    mp = { mode: 'solo', roomCode: '', peer: null, hostConn: null, conns: new Map(), players: [], selfId: '', turnIndex: 0, turnMode: 'round_robin', vote: null };
    if (state.active) window.WS_RENDERER?.applySceneDirector(state, state.party, false);
    renderUI();
    if (!silent) notice('Left multiplayer room.');
  }

  function hostRoom() {
    if (typeof Peer === 'undefined') { $('mpStatus').textContent = 'PeerJS offline — check internet.'; return; }
    if (!dmReady()) { $('mpDialog').close(); openSettings(); notice('Host needs a Gemini API key (.env via play.bat or Settings).'); return; }
    leaveRoom(true);
    let code = 'WIZ-' + Math.floor(1000 + Math.random() * 9000);
    let prof = selfProfile();
    $('mpStatus').textContent = `Opening room ${code}…`;
    let peer = new Peer(peerIdFromCode(code));
    mp.peer = peer;

    peer.on('open', id => {
      mp.mode = 'host'; mp.roomCode = code; mp.selfId = id;
      mp.players = [{ id, ...prof }];
      mp.turnIndex = 0; mp.turnMode = 'round_robin'; mp.vote = null;
      $('mpDialog').close();
      mergePlayersIntoParty();
      renderUI();
      notice(`Hosting room ${code} — click Copy Invite to share with friends!`);
      if (!state.active) startNewWorld(`Multiplayer party led by ${prof.name} (${prof.emoji} ${prof.title}).`);
      else syncRoomToAll();
    });

    peer.on('connection', conn => {
      conn.on('open', () => {
        if (mp.players.length >= 4) { conn.send({ type: 'error', error: 'Room full (max 4 players).' }); setTimeout(() => conn.close(), 300); return; }
        mp.conns.set(conn.peer, conn);
      });
      conn.on('data', msg => {
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'hello' || msg.type === 'profile_update') {
          let p = msg.profile || {};
          let joined = {
            id: conn.peer,
            name: String(p.name || 'Traveler').slice(0, 24),
            emoji: String(p.emoji || '🗡️').slice(0, 4),
            title: String(p.title || 'Adventurer').slice(0, 24),
            look: window.WS_REGISTRY.resolveArchetype(p.look),
            color: p.color || '#4f7a6e',
            spriteHue: p.spriteHue, spriteSat: p.spriteSat, spriteBr: p.spriteBr, aura: p.aura, stature: p.stature,
            held_item: p.held_item || 'wand'
          };
          mp.players = mp.players.filter(x => x.id !== conn.peer);
          mp.players.push(joined);
          if (msg.type === 'hello') notice(`${joined.emoji} ${joined.name} joined the party!`);
          syncRoomToAll(msg.type === 'hello' ? [{ type: 'portal', school: 'arcane', actor: joined.name, target: joined.name, color: joined.color }] : null);
        } else if (msg.type === 'action') {
          let sender = mp.players.find(x => x.id === conn.peer);
          if (!sender || streamingNow) return;
          let cur = activeTurnPlayer();
          if (mp.turnMode === 'round_robin' && cur && cur.id !== sender.id) {
            conn.send({ type: 'notice', text: `Wait for ${cur.name}'s turn.` }); return;
          }
          sendPlayerInput(String(msg.text || ''), sender.name, {
            roll_modifier: Number(msg.roll_modifier || 0), card_name: String(msg.card_name || ''),
            vfx: String(msg.vfx || ''), school: String(msg.school || 'arcane'), alreadyPaidEnergy: true
          });
        } else if (msg.type === 'vote_cast' && mp.vote) {
          mp.vote.votes[conn.peer] = Number(msg.choice);
          syncRoomToAll();
        }
      });
      conn.on('close', () => {
        let left = mp.players.find(x => x.id === conn.peer);
        mp.conns.delete(conn.peer);
        mp.players = mp.players.filter(x => x.id !== conn.peer);
        if (mp.turnIndex >= mp.players.length) mp.turnIndex = 0;
        if (left) notice(`${left.name} disconnected.`);
        syncRoomToAll();
      });
    });
    peer.on('error', err => { $('mpStatus').textContent = 'Connection error: ' + (err?.message || err?.type); });
  }

  function joinRoom() {
    if (typeof Peer === 'undefined') { $('mpStatus').textContent = 'PeerJS offline.'; return; }
    let code = ($('mpRoomCode').value || '').trim().toUpperCase();
    if (!code) { $('mpStatus').textContent = 'Enter a Room Code like WIZ-4821.'; return; }
    leaveRoom(true);
    let prof = selfProfile();
    $('mpStatus').textContent = `Connecting to ${code}…`;
    let peer = new Peer();
    mp.peer = peer;
    peer.on('open', id => {
      mp.selfId = id;
      let conn = peer.connect(peerIdFromCode(code), { reliable: true });
      mp.hostConn = conn;
      conn.on('open', () => {
        mp.mode = 'guest'; mp.roomCode = code;
        conn.send({ type: 'hello', profile: prof });
        $('mpDialog').close();
        notice(`Joined room ${code} as ${prof.emoji} ${prof.name}!`);
        renderUI();
      });
      conn.on('data', msg => {
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'sync') {
          let prevTurn = state.turn;
          let prevEnv = state.world_gen?.environment;
          if (msg.state) state = { ...freshState(), ...msg.state, quality: state.quality, crt: state.crt, deckState };
          mp.players = Array.isArray(msg.players) ? msg.players : mp.players;
          mp.turnIndex = Number(msg.turnIndex || 0);
          mp.turnMode = msg.turnMode || 'round_robin';
          mp.vote = msg.vote || null;
          streamingNow = false;
          if (state.active) {
            window.WS_RENDERER?.applySceneDirector(state, state.party, prevEnv !== state.world_gen?.environment);
            window.WS_AUDIO?.setBiome(window.WS_REGISTRY.ENVIRONMENTS[state.world_gen?.environment]?.audio || 'tavern');
            if (Array.isArray(msg.action_fx)) msg.action_fx.forEach((fx, i) => setTimeout(() => window.WS_RENDERER?.playFx(fx), i * 420));
          }
          renderStoryFeed(null, state.turn !== prevTurn);
          renderUI();
        } else if (msg.type === 'turn_start') {
          streamingNow = true;
          notice(`${msg.actorName || 'Player'} acts — rolling Python d20…`, true);
          if (msg.vfx) window.WS_RENDERER?.playFx({ type: msg.vfx, school: msg.school || 'arcane', actor: msg.actorName, target: state.npcs?.[0]?.name || 'center' });
          renderStoryFeed({ actor: msg.actorName || 'Player', action: msg.text || '', prose: '' }, true);
          renderUI();
        } else if (msg.type === 'roll' && msg.roll) {
          let isMine = mp.players.find(p => p.id === mp.selfId)?.name === msg.actorName;
          showDiceRoll(msg.roll, isMine);
        } else if (msg.type === 'no_roll') {
          showNoRollNotice(msg.reason);
        } else if (msg.type === 'stream_delta') {
          if (msg.partyHud) $('partyHud').textContent = msg.partyHud;
          updateLiveBeatProse(msg.text || '');
        } else if (msg.type === 'notice') {
          notice(msg.text || '');
        } else if (msg.type === 'room_closed') {
          leaveRoom(true); notice('Host closed the room.');
        }
      });
      conn.on('close', () => { if (mp.mode === 'guest') { leaveRoom(true); notice('Disconnected from host.'); } });
    });
    peer.on('error', err => { $('mpStatus').textContent = 'Could not join: ' + (err?.message || err?.type); });
  }

  // --- Smart Conditional Dice (Combat / Magic / Teleport / Risky Deeds Only!) ---
  const ROLL_REQUIRED_RE = /\b(attack|fight|hit|punch|kick|slap|stab|slash|shoot|fire at|blast|strike|duel|ambush|kill|murder|brawl|tackle|choke|throw hands|sucker punch|smack|smash|break|destroy|shatter|dodge|parry|block|flee|escape|run away|sprint|chase|grapple|disarm|throw|hurl|yeet|detonate|explode|cast|spell|magic|teleport|blink|warp|portal|summon|conjure|transmute|curse|hex|enchant|heal|mend|rewind|reverse time|time travel|freeze|burn|incinerate|shock|zap|lightning|fireball|meteor|beam|levitate|telekinesis|transform|polymorph|invisible|vanish|ritual|banish|resurrect|necromanc|steal|pickpocket|lockpick|sneak|hide|creep|infiltrate|heist|rob|bribe|persuade|convince|bluff|lie|deceive|intimidate|threaten|seduce|charm|gamble|bet|wager|cheat|investigate|interrogate|hack|forge|climb|leap|jump across|defuse|resist|negotiate|bargain|unleash)\b/i;
  const ROUTINE_NO_ROLL_RE = /^\s*(i\s+)?(step\s+out|walk\s+out|leave\s+the|exit\s+the|go\s+outside|head\s+outside|go\s+out|walk\s+to|walk\s+over|go\s+to|head\s+to|enter\s+the|sit\s+down|stand\s+up|look\s+around|examine|check\s+my|order\s+a|drink|eat|sleep|rest|wait|listen|ask\s+|say\s+|tell\s+|greet|wave|nod|smile|laugh|talk\s+to|chat\s+with)\b/i;

  function isInCombatNow() {
    return (state.npcs || []).some(n =>
      ['attack', 'hurt'].includes(String(n.anim || '').toLowerCase()) ||
      /combat|fighting|attacking|brawl|duel/i.test(String(n.relationship || ''))
    );
  }

  function shouldRollClient(actionText, cardName = '', inCombat = false) {
    if (cardName && String(cardName).trim()) return { roll: true, reason: `Move Card (${cardName})` };
    let txt = String(actionText || '').trim();
    if (!txt) return { roll: false, reason: 'Idle' };
    if (ROLL_REQUIRED_RE.test(txt)) return { roll: true, reason: 'Combat / Magic / Risky Action' };
    if (ROUTINE_NO_ROLL_RE.test(txt)) return { roll: false, reason: 'Routine Exploration / Social' };
    if (inCombat) return { roll: true, reason: 'Active Combat Encounter' };
    return { roll: false, reason: 'Free Roleplay' };
  }

  function showNoRollNotice(reason = 'Routine Action') {
    $('diceStagePill').classList.add('hidden');
    $('lastRollMini').textContent = `✨ Free Narrative Turn (${reason})`;
    $('lastRollMini').style.color = '#6fe3c4';
  }

  // --- Dice Roll UI, Move Cards & Energy ---
  function formatRollLine(r) {
    if (!r) return '';
    let modStr = r.modifier ? ` ${r.modifier > 0 ? '+' : ''}${r.modifier}` : '';
    return `${r.source === 'python' ? '🐍' : '🎲'} d20(${r.raw})${modStr} = ${r.total} · ${r.label}`;
  }

  function showDiceRoll(roll, grantRefund = false) {
    if (!roll) return;
    deckState.lastRoll = roll;
    let line = formatRollLine(roll);
    let pill = $('diceStagePill');
    pill.classList.remove('hidden');
    pill.style.setProperty('--roll-col', roll.color || '#e6bc78');
    pill.textContent = line;
    $('lastRollMini').textContent = line;
    $('lastRollMini').style.color = roll.color || '#e6bc78';
    window.WS_AUDIO?.sfxDice(roll.tier);

    // Amusing failure stumble & dizzy stars on catastrophic blunder!
    let lead = (mp.mode !== 'solo' ? activeTurnPlayer()?.name : state.party?.[0]?.name) || 'Rook';
    if (roll.tier === 'catastrophic') {
      window.WS_RENDERER?.playFx({ type: 'dizzy', school: 'chaos', actor: lead, target: lead });
    } else if (roll.tier === 'critical') {
      window.WS_RENDERER?.playFx({ type: 'flourish', school: 'holy', actor: lead, target: lead, color: '#facc15' });
    }

    if (grantRefund && roll.energy_refund > 0) {
      deckState.energy = Math.min(deckState.maxEnergy, deckState.energy + roll.energy_refund);
    }
    let liveWrap = $('liveBeatWrap');
    if (liveWrap) {
      let rb = liveWrap.querySelector('.beat-roll');
      if (!rb) { rb = document.createElement('div'); rb.className = 'beat-roll'; liveWrap.insertBefore(rb, $('liveBeatProse')); }
      rb.style.setProperty('--roll-col', roll.color || '#e6bc78');
      rb.textContent = line;
    }
  }

  function drawReplacement(slotIdx) {
    if (!deckState.drawPile.length && deckState.discardPile.length) {
      deckState.drawPile = shuffle(deckState.discardPile); deckState.discardPile = [];
    }
    let next = deckState.drawPile.shift();
    if (next) deckState.hand[slotIdx] = next;
    else deckState.hand.splice(slotIdx, 1);
  }

  function playMoveCard(slotIdx) {
    if (streamingNow || !isMyTurn()) return;
    let card = deckState.hand[slotIdx];
    if (!card) return;
    if (deckState.energy < card.cost) {
      notice(`Need ${card.cost}⚡ Energy for ${card.name}. Click ⚡ Recharge 3/3 or play a 0⚡ move!`); return;
    }
    window.WS_AUDIO?.sfxMagic(EL_SCHOOL[card.element] || 'arcane');
    deckState.energy = Math.max(0, deckState.energy - card.cost);
    deckState.discardPile.push(card);
    drawReplacement(slotIdx);
    let note = $('dmInput').value.trim();
    let txt = note ? `I unleash [${card.name}] (${card.element}): ${note}` : `I unleash [${card.name}] (${card.element}) — ${card.desc}`;
    $('dmInput').value = ''; $('dmInput').style.height = '24px';
    sendPlayerInput(txt, '', {
      roll_modifier: card.bonus || 0, card_name: card.name,
      vfx: card.vfx || EL_VFX[card.element] || 'flourish',
      school: EL_SCHOOL[card.element] || 'arcane', alreadyPaidEnergy: true
    });
  }

  function rechargeEnergy() {
    if (streamingNow) return;
    window.WS_AUDIO?.sfxMagic('holy');
    deckState.energy = deckState.maxEnergy;
    deckState.discardPile.push(...deckState.hand);
    deckState.hand = [];
    for (let i = 0; i < 4; i++) {
      if (!deckState.drawPile.length && deckState.discardPile.length) {
        deckState.drawPile = shuffle(deckState.discardPile); deckState.discardPile = [];
      }
      let c = deckState.drawPile.shift();
      if (c) deckState.hand.push(c);
    }
    let me = (mp.mode !== 'solo' ? mp.players.find(p => p.id === mp.selfId)?.name : state.party?.[0]?.name) || 'Rook';
    window.WS_RENDERER?.playFx({ type: 'heal', school: 'water', actor: me, target: me, color: '#38bdf8' });
    autoSave(); renderUI();
    notice('⚡ Recharged 3/3 Energy & drew 4 fresh Move Cards!');
  }

  function rollBrowserFallback(modifier = 0, cardName = '') {
    let mod = Math.max(-3, Math.min(4, Number(modifier) || 0));
    let raw = Math.floor(Math.random() * 20) + 1;
    let total = raw + mod;
    let d = state.difficulty || 'dark_souls';
    let [cMax, fMax, sMax, critMin] = d === 'story' ? [1, 4, 8, 18] : d === 'standard' ? [1, 6, 11, 19] : [2, 8, 13, 19];
    let tier, label, color, energy_refund = 0, directive;
    if (raw === 1 || total <= cMax) { tier = 'catastrophic'; label = '☠️ CATASTROPHIC BLUNDER'; color = '#ef4444'; directive = 'Brutal Dark Souls punishment; still fail forward.'; }
    else if (total <= fMax) { tier = 'failure'; label = '🩸 FAILURE'; color = '#f97316'; directive = 'Clean failure; opponent counters or spell fizzles.'; }
    else if (total <= sMax) { tier = 'struggle'; label = '⚠️ GRIM STRUGGLE'; color = '#eab308'; directive = 'Costly partial success at a steep price.'; }
    else if (raw === 20 || total >= critMin) { tier = 'critical'; label = '👑 CRITICAL TRIUMPH'; color = '#facc15'; energy_refund = 1; directive = 'Glorious earned critical triumph!'; }
    else { tier = 'success'; label = '⚔️ HARD-EARNED SUCCESS'; color = '#4ade80'; directive = 'Crisp earned success with real impact.'; }
    return { raw, modifier: mod, total, tier, label, color, card_name: cardName, energy_refund, directive, source: 'browser' };
  }

  // --- UI Rendering ---
  function renderUI() {
    let inWorld = state.active;
    $('titleCard').classList.toggle('hidden', inWorld);
    $('titleActions').classList.toggle('hidden', inWorld);
    $('resumeBtn').classList.toggle('hidden', !hasSavedCampaign());
    $('sceneLabel').classList.toggle('hidden', !inWorld);
    $('camPills').classList.toggle('hidden', !inWorld);
    $('actor').classList.toggle('hidden', !inWorld);
    $('partyHud').classList.toggle('hidden', !inWorld);
    $('dmForm').classList.toggle('hidden', !inWorld);
    $('bw2Dock').classList.toggle('hidden', !inWorld);
    $('bgStrip').classList.toggle('hidden', !(inWorld && state.background_npcs.length > 0));

    let envObj = window.WS_REGISTRY.ENVIRONMENTS[state.world_gen?.environment] || window.WS_REGISTRY.ENVIRONMENTS.tavern;
    $('modeBadge').textContent = inWorld ? `TURN ${state.turn} · ${state.difficulty.replace('_', ' ').toUpperCase()}` : 'BETA 0.3 · HD PIXEL WORLD';
    $('chapter').textContent = `${(state.time || 'DUSK').toUpperCase()} · ${envObj.name.toUpperCase()} · ${(state.world_gen?.weather || 'CLEAR').toUpperCase()}`;
    $('location').textContent = state.location || 'The Bent Wand Tavern';

    let leadName = (state.party?.[0]?.name || 'ROOK').toUpperCase();
    let fgNames = (state.npcs || []).map(n => n.name.toUpperCase());
    $('actor').textContent = fgNames.length ? `${leadName} · WITH ${fgNames.join(', ')}` : `${leadName} · SOLO`;

    // Party HUD with Portrait Chips!
    let ph = $('partyHud'); ph.innerHTML = '<span style="color:var(--brass);margin-right:4px">🔮 PARTY</span>';
    for (let m of (state.party || [])) {
      let chip = document.createElement('span');
      chip.className = 'portrait-chip';
      chip.innerHTML = `<span class="portrait-dot"></span><span></span>`;
      let dot = chip.querySelector('.portrait-dot');
      dot.style.background = m.color || '#54408c';
      dot.textContent = m.emoji || '🧙';
      chip.querySelector('span:last-child').textContent = `${m.name}${m.role ? ' · ' + m.role : ''}`;
      ph.appendChild(chip);
    }

    // Sidebar Continuity Ledger
    $('ledgerLoc').textContent = inWorld ? `${state.location} · ${state.time} (${state.world_gen?.weather || 'clear'})` : '—';
    $('ledgerGold').textContent = state.ledger?.gold ? `💰 ${state.ledger.gold}` : `💰 ${state.ledger?.goldNum ?? 45}g`;
    let iUl = $('ledgerItems'); iUl.innerHTML = '';
    for (let it of (state.ledger?.possessions?.length ? state.ledger.possessions.slice(0, 6) : ['—'])) {
      let li = document.createElement('li'); li.textContent = it; iUl.appendChild(li);
    }
    let wTxt = (state.ledger?.wanted || 'Clean').trim();
    $('ledgerWanted').textContent = wTxt;
    $('ledgerWanted').style.color = (wTxt && wTxt.toLowerCase() !== 'clean') ? '#ff7b89' : '#a9ecd6';

    let fUl = $('ledgerFactions'); fUl.innerHTML = '';
    let combined = [
      ...(state.ledger?.factions || []).map(f => typeof f === 'string' ? f : `⚑ ${f.name}: ${f.standing}`),
      ...(state.ledger?.quests || []).slice(0, 2).map(q => typeof q === 'string' ? q : `📜 ${q.title} (${q.status || 'Active'})`)
    ];
    for (let line of (combined.length ? combined : ['—'])) { let li = document.createElement('li'); li.textContent = line; fUl.appendChild(li); }

    $('ledgerInjuries').textContent = (state.ledger?.injuries && state.ledger.injuries !== 'None') ? `Condition: ${state.ledger.injuries}` : '';
    let tUl = $('ledgerThreads'); tUl.innerHTML = '';
    for (let th of (state.ledger?.threads?.length ? state.ledger.threads.slice(0, 4) : ['—'])) { let li = document.createElement('li'); li.textContent = th; tUl.appendChild(li); }

    // Background NPCs
    let bgBox = $('bgPills'); bgBox.innerHTML = '';
    for (let bn of (state.background_npcs || [])) {
      let b = document.createElement('button');
      b.type = 'button'; b.className = 'bg-pill';
      b.innerHTML = `👀 <b></b> <span></span>`;
      b.querySelector('b').textContent = bn.name;
      b.querySelector('span').textContent = bn.activity ? `· ${bn.activity}` : '';
      b.onclick = () => { $('dmInput').value = `I walk over to ${bn.name} and `; $('dmInput').focus(); };
      bgBox.appendChild(b);
    }

    // Multiplayer Bar & Group Vote Bar
    let inMp = mp.mode !== 'solo';
    $('mpBar').classList.toggle('hidden', !inMp);
    if (inMp) {
      $('mpCodeBadge').textContent = `ROOM ${mp.roomCode}`;
      $('mpModeBtn').classList.toggle('hidden', mp.mode !== 'host');
      $('mpSkipBtn').classList.toggle('hidden', mp.mode !== 'host' || mp.turnMode !== 'round_robin');
      $('mpModeBtn').textContent = mp.turnMode === 'round_robin' ? 'Mode: Take Turns' : 'Mode: Free-for-All';
      let pl = $('mpPlayersList'); pl.innerHTML = '';
      let cur = activeTurnPlayer();
      mp.players.forEach(p => {
        let sp = document.createElement('span');
        let act = mp.turnMode === 'round_robin' && cur && cur.id === p.id;
        sp.className = 'mp-chip' + (act ? ' active' : '');
        sp.textContent = `${act ? '🎯 ' : ''}${p.emoji} ${p.name}${p.id === mp.selfId ? ' (You)' : ''}`;
        pl.appendChild(sp);
      });
    }
    $('voteBar').classList.toggle('hidden', !(inMp && mp.vote));
    if (inMp && mp.vote) {
      $('votePrompt').textContent = `🗳️ ${mp.vote.prompt}`;
      let vo = $('voteOptions'); vo.innerHTML = '';
      mp.vote.options.forEach((opt, idx) => {
        let cnt = Object.values(mp.vote.votes || {}).filter(v => v === idx).length;
        let btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = `${opt} (${cnt})`;
        btn.onclick = () => {
          if (mp.mode === 'host') { mp.vote.votes[mp.selfId] = idx; syncRoomToAll(); }
          else if (mp.hostConn?.open) mp.hostConn.send({ type: 'vote_cast', choice: idx });
        };
        vo.appendChild(btn);
      });
      if (mp.mode === 'host') {
        let endBtn = document.createElement('button');
        endBtn.type = 'button'; endBtn.textContent = 'Close Vote';
        endBtn.onclick = () => { mp.vote = null; syncRoomToAll(); };
        vo.appendChild(endBtn);
      }
    }

    // Pokémon BW2 Deck & Energy Gauge
    if (inWorld) {
      $('energyText').textContent = `${deckState.energy}/${deckState.maxEnergy}`;
      let pips = $('energyPips'); pips.innerHTML = '';
      for (let i = 0; i < deckState.maxEnergy; i++) {
        let sp = document.createElement('span');
        sp.className = 'energy-pip' + (i < deckState.energy ? ' on' : '');
        pips.appendChild(sp);
      }
      $('deckCount').textContent = String(deckState.hand.length + deckState.drawPile.length + deckState.discardPile.length);
      $('bw2Grid').classList.toggle('hidden', !!deckState.movesCollapsed);
      $('toggleMovesBtn').textContent = deckState.movesCollapsed ? 'Show Moves ▴' : 'Hide Moves ▾';

      let canAct = !streamingNow && isMyTurn();
      $('rechargeBtn').disabled = streamingNow;
      let grid = $('bw2Grid'); grid.innerHTML = '';
      deckState.hand.slice(0, 4).forEach((card, idx) => {
        let btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bw2-move' + (deckState.energy < card.cost ? ' cant-afford' : '');
        btn.style.setProperty('--el-col', EL_COLORS[card.element] || '#a855f7');
        btn.title = `${card.desc} (${card.cost}⚡ · +${card.bonus} d20)`;
        btn.disabled = !canAct;
        btn.innerHTML = `<div class="bw2-move-top"><span class="bw2-move-name"></span><span class="bw2-cost"></span></div><div class="bw2-move-meta"><span class="bw2-type"></span><span class="bw2-bonus"></span></div>`;
        btn.querySelector('.bw2-move-name').textContent = card.name;
        btn.querySelector('.bw2-cost').textContent = `${card.cost}⚡`;
        btn.querySelector('.bw2-type').textContent = card.element;
        btn.querySelector('.bw2-bonus').textContent = card.bonus ? `+${card.bonus} d20` : 'd20';
        btn.onclick = () => playMoveCard(idx);
        grid.appendChild(btn);
      });
    }

    let canAct = !streamingNow && isMyTurn();
    let curP = activeTurnPlayer();
    $('dmInput').disabled = !canAct;
    $('dmActBtn').disabled = !canAct;
    $('dmActBtn').textContent = streamingNow ? 'Streaming…' : (!canAct && inMp ? 'Waiting' : 'Send ↵');
    if (inMp && !canAct && curP) $('dmInput').placeholder = `⏳ Waiting for ${curP.name}'s turn…`;
    else $('dmInput').placeholder = 'Click a Move Card above OR type anything — explore, socialize, craft, cast, or fight…';

    document.body.classList.toggle('crt', !!state.crt);
  }

  // --- Color-Coded Character Names in Chat (Green=Allies, Red=Enemies, Blue=Police, Gold=Neutral) ---
  function inferAlignment(npc) {
    if (!npc) return 'neutral';
    let explicit = String(npc.alignment || '').toLowerCase();
    if (['ally', 'enemy', 'police', 'neutral'].includes(explicit)) return explicit;
    let role = String(npc.role || npc.look || '').toLowerCase();
    let name = String(npc.name || '').toLowerCase();
    let rel = String(npc.relationship || '').toLowerCase();
    if (role === 'guard' || /cop|police|constable|marshal|guard|warden|sheriff|inquisitor|detective/.test(name + ' ' + role + ' ' + (npc.occupation || '').toLowerCase())) return 'police';
    if (/mafia|syndicate|collector|loan_shark|demon|boss|skeleton|necromancer|goblin|lich|horror/.test(role + ' ' + name) || /hostile|enemy|rival|furious|attack/.test(rel)) return 'enemy';
    if (/ally|friend|companion|loyal|trusted/.test(rel)) return 'ally';
    let archKey = window.WS_REGISTRY?.resolveArchetype?.(role);
    if (archKey && window.WS_REGISTRY?.ARCHETYPES?.[archKey]?.align) return window.WS_REGISTRY.ARCHETYPES[archKey].align;
    return 'neutral';
  }

  function buildNameColorMap() {
    let entries = [];
    let seen = new Set();
    const addName = (name, align) => {
      let clean = String(name || '').trim();
      if (clean.length < 2) return;
      let key = clean.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      entries.push({ name: clean, align });
    };
    // 1. Party members & allies -> GREEN
    for (let m of (state.party || [])) addName(m.name, 'ally');
    // 2. Foreground & archived NPCs -> inferred or explicit alignment
    for (let n of (state.npcs || [])) addName(n.name, inferAlignment(n));
    for (let bn of (state.background_npcs || [])) addName(bn.name, inferAlignment(bn));
    for (let an of Object.values(state.npcArchive || {})) addName(an.name, inferAlignment(an));
    // 3. Common faction keywords for law enforcement (BLUE) & Arcane Syndicate mafia (RED)
    for (let kw of ['Wizard Cops', 'Wizard Cop', 'Arcane Constables', 'Arcane Constable', 'Arcane Marshals', 'Arcane Police']) {
      addName(kw, 'police');
    }
    for (let kw of ['Arcane Syndicate', 'Soul Collectors', 'Soul Collector', 'Magical Mafia']) {
      addName(kw, 'enemy');
    }
    // Sort longest first so multi-word names match before substrings
    entries.sort((a, b) => b.name.length - a.name.length);
    return entries;
  }

  function setColorCodedText(el, text) {
    let str = String(text || '');
    el.textContent = '';
    if (!str) return;
    let entries = buildNameColorMap();
    if (!entries.length) { el.textContent = str; return; }
    let esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    let lookup = new Map(entries.map(e => [e.name.toLowerCase(), e.align]));
    let re = new RegExp('\\b(' + entries.map(e => esc(e.name)).join('|') + ')\\b', 'gi');
    let lastIdx = 0, m;
    while ((m = re.exec(str)) !== null) {
      if (m.index > lastIdx) el.appendChild(document.createTextNode(str.slice(lastIdx, m.index)));
      let sp = document.createElement('span');
      let al = lookup.get(m[0].toLowerCase()) || 'neutral';
      sp.className = 'name-' + al;
      sp.textContent = m[0];
      el.appendChild(sp);
      lastIdx = re.lastIndex;
    }
    if (lastIdx < str.length) el.appendChild(document.createTextNode(str.slice(lastIdx)));
  }

  function renderStoryFeed(liveBeat = null, scrollBottom = true) {
    let el = $('story'); el.innerHTML = '';
    let beats = Array.isArray(state.feed) && state.feed.length
      ? state.feed
      : (state.lastProse ? [{ turn: state.turn, actor: '', action: '', prose: state.lastProse }] : []);
    for (let b of beats) {
      let w = document.createElement('div'); w.className = 'beat';
      if (b.action) { let a = document.createElement('div'); a.className = 'beat-action'; setColorCodedText(a, b.actor ? `${b.actor}: ${b.action}` : b.action); w.appendChild(a); }
      if (b.roll) { let r = document.createElement('div'); r.className = 'beat-roll'; r.style.setProperty('--roll-col', b.roll.color || '#e6bc78'); r.textContent = formatRollLine(b.roll); w.appendChild(r); }
      let p = document.createElement('div'); p.className = 'beat-prose'; setColorCodedText(p, b.prose || ''); w.appendChild(p);
      el.appendChild(w);
    }
    if (liveBeat) {
      let w = document.createElement('div'); w.className = 'beat'; w.id = 'liveBeatWrap';
      if (liveBeat.action) { let a = document.createElement('div'); a.className = 'beat-action'; setColorCodedText(a, liveBeat.actor ? `${liveBeat.actor}: ${liveBeat.action}` : liveBeat.action); w.appendChild(a); }
      let p = document.createElement('div'); p.className = 'beat-prose'; p.id = 'liveBeatProse'; setColorCodedText(p, liveBeat.prose || '…'); w.appendChild(p);
      el.appendChild(w);
    }
    if (scrollBottom) el.scrollTop = el.scrollHeight;
  }

  function updateLiveBeatProse(text) {
    let el = $('story');
    let near = (el.scrollHeight - el.scrollTop - el.clientHeight) < 85;
    let pr = $('liveBeatProse');
    if (!pr) { renderStoryFeed({ actor: '', action: '', prose: text }, true); return; }
    setColorCodedText(pr, text);
    if (near) el.scrollTop = el.scrollHeight;
  }

  // --- Streaming + Narrative Scene Director ---
  function visibleProseFromBuffer(buf) {
    let m = '<<<STATE>>>';
    let idx = buf.indexOf(m);
    if (idx !== -1) return buf.slice(0, idx).trimEnd();
    for (let len = m.length - 1; len >= 1; len--) if (buf.endsWith(m.slice(0, len))) return buf.slice(0, buf.length - len);
    return buf;
  }
  function parseClientTrailer(buf) {
    let m = buf.match(/<<<STATE>>>([\s\S]*?)<<<END>>>/);
    if (!m) return null;
    try { return JSON.parse(m[1].trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim()); } catch { return null; }
  }
  function stripPartyLine(prose) {
    let lines = prose.split('\n');
    return (lines.length && /(?:PARTY|PATH)\s*\|/i.test(lines[0])) ? lines.slice(1).join('\n').trimStart() : prose.trim();
  }

  function applySceneUpdate(st, actionLabel, cleanProse, turnRoll = null) {
    let prevLoc = state.location;
    if (st && typeof st === 'object') {
      if (Array.isArray(st.party) && st.party.length) {
        // Preserve player custom 2D pixel sprite visuals on party[0] while incorporating AI companions!
        let oldLead = state.party[0] || {};
        state.party = st.party.slice(0, 6).map((m, i) => i === 0 ? {
          ...oldLead, ...m,
          look: oldLead.look || m.look || 'wizard',
          spriteHue: oldLead.spriteHue ?? 0,
          spriteSat: oldLead.spriteSat ?? 100,
          spriteBr: oldLead.spriteBr ?? 100,
          aura: oldLead.aura ?? '',
          stature: oldLead.stature ?? 1
        } : m);
      }
      let newLoc = String(st.location || state.location || 'The Bent Wand Tavern').trim();
      let locChanged = (state.turn <= 1) || !!st.location_changed || (newLoc.toLowerCase() !== (prevLoc || '').toLowerCase());
      state.location = newLoc;
      if (st.time) state.time = String(st.time);
      if (st.time_of_day) state.time_of_day = String(st.time_of_day);
      if (st.camera) state.camera = String(st.camera);
      if (Array.isArray(st.npcs)) {
        state.npcs = st.npcs.slice(0, 4);
        // Persist living NPC memories & relationships into world database!
        for (let n of state.npcs) {
          let key = (n.id || n.name || '').toLowerCase();
          if (!key) continue;
          let prev = state.npcArchive[key] || { name: n.name, role: n.role, occupation: n.occupation || 'Local', relationship: n.relationship || 'Neutral', memories: [] };
          prev.name = n.name || prev.name; prev.role = n.role || prev.role;
          if (n.occupation) prev.occupation = n.occupation;
          if (n.relationship) prev.relationship = n.relationship;
          if (n.memory_note && !prev.memories.includes(n.memory_note)) prev.memories.push(n.memory_note);
          if (prev.memories.length > 8) prev.memories = prev.memories.slice(-8);
          state.npcArchive[key] = prev;
        }
      }
      if (Array.isArray(st.background_npcs)) state.background_npcs = st.background_npcs.slice(0, 4);
      if (Array.isArray(st.props)) state.props = st.props.slice(0, 8);
      if (st.world_gen && typeof st.world_gen === 'object') {
        let envKey = window.WS_REGISTRY.resolveEnv(st.world_gen.environment, state.location);
        state.world_gen = { ...state.world_gen, ...st.world_gen, environment: envKey };
        if (locChanged) {
          // Record newly discovered location on World Map!
          if (!state.worldMap.some(p => p.name.toLowerCase() === state.location.toLowerCase())) {
            let ang = state.worldMap.length * 1.45;
            let rad = Math.min(36, 14 + state.worldMap.length * 5);
            state.worldMap.push({ name: state.location, env: envKey, x: Math.round(50 + Math.cos(ang) * rad), y: Math.round(50 + Math.sin(ang) * rad) });
          }
          window.WS_AUDIO?.setBiome(window.WS_REGISTRY.ENVIRONMENTS[envKey]?.audio || 'tavern');
        }
      }
      if (st.ledger && typeof st.ledger === 'object') {
        let lg = st.ledger;
        if (Array.isArray(lg.possessions)) state.ledger.possessions = lg.possessions;
        if (lg.gold !== null && lg.gold !== undefined) state.ledger.gold = String(lg.gold);
        if (lg.wanted !== null && lg.wanted !== undefined) state.ledger.wanted = String(lg.wanted);
        if (Array.isArray(lg.factions)) state.ledger.factions = lg.factions;
        if (Array.isArray(lg.quests)) state.ledger.quests = lg.quests;
        if (Array.isArray(lg.businesses)) state.ledger.businesses = lg.businesses;
        if (Array.isArray(lg.threads)) state.ledger.threads = lg.threads;
        if (lg.injuries !== null && lg.injuries !== undefined) state.ledger.injuries = String(lg.injuries);
      }
      if (st.new_card && st.new_card.name) {
        let nc = st.new_card;
        let el = EL_COLORS[String(nc.element || '').toUpperCase()] ? String(nc.element).toUpperCase() : 'ARCANE';
        if (![...deckState.hand, ...deckState.drawPile, ...deckState.discardPile].some(c => c.name.toLowerCase() === nc.name.toLowerCase())) {
          deckState.drawPile.unshift({ id: 'rew-' + Date.now(), name: nc.name, element: el, cost: Number(nc.cost ?? 1), bonus: Number(nc.bonus ?? 1), vfx: nc.vfx || EL_VFX[el], desc: nc.desc || '' });
          notice(`🃏 Unlocked Move Card: ${nc.name}!`);
        }
      }
      state.history.push({ turn: state.turn, location: state.location, action: actionLabel.slice(0, 120), recap: st.recap_line || state.location });
      if (state.history.length > 50) state.history = state.history.slice(-50);
      window.WS_RENDERER?.applySceneDirector({ ...state, location_changed: locChanged }, state.party, false);
    }

    let fxOut = (st && Array.isArray(st.action_fx) && st.action_fx.length) ? st.action_fx : [];
    fxOut.forEach((fx, i) => setTimeout(() => window.WS_RENDERER?.playFx(fx), i * 420));

    state.lastProse = cleanProse;
    state.feed.push({ turn: state.turn, actor: '', action: state.turn === 1 ? '' : actionLabel, roll: turnRoll, prose: cleanProse });
    if (state.feed.length > 26) state.feed = state.feed.slice(-26);
    renderStoryFeed(null, true);
    autoSave();

    if (mp.mode === 'host') {
      if (mp.players.length > 1 && state.turn > 1) mp.turnIndex = (mp.turnIndex + 1) % mp.players.length;
      syncRoomToAll(fxOut);
    } else {
      renderUI();
    }
  }

  async function streamServer(payload, onDelta, onRoll, onNoRoll, onValidated) {
    let res = await fetch('/api/dm/stream', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!res.ok) { let e = await res.json().catch(() => ({})); throw new Error(e.error || ('HTTP ' + res.status)); }
    let reader = res.body.getReader(), dec = new TextDecoder(), buf = '', finalId = null;
    while (true) {
      let { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let lines = buf.split('\n'); buf = lines.pop() || '';
      for (let line of lines) {
        if (!line.startsWith('data: ')) continue;
        let ev = JSON.parse(line.slice(6));
        if (ev.type === 'roll' && ev.roll) onRoll(ev.roll);
        else if (ev.type === 'no_roll') onNoRoll(ev.reason || 'Routine Action');
        else if (ev.type === 'delta' && ev.text) onDelta(ev.text);
        else if (ev.type === 'validated_state' && ev.state) onValidated(ev.state);
        else if (ev.type === 'done') finalId = ev.interaction_id || finalId;
        else if (ev.type === 'error') throw new Error(ev.error || 'Stream error');
      }
    }
    return finalId;
  }

  async function streamBrowser(payload, onDelta, onRoll, onNoRoll) {
    let apiKey = getBrowserApiKey();
    if (!apiKey) throw new Error('No API key. Run play.bat or add a session key in Settings.');
    let inp = payload.input, fb = payload.fallback_input;
    let check = payload.skip_roll ? { roll: false, reason: 'Opening Scene' } : shouldRollClient(payload.raw_action || inp, payload.card_name, payload.in_combat);
    if (check.roll) {
      let roll = rollBrowserFallback(payload.roll_modifier, payload.card_name);
      roll.reason = check.reason;
      onRoll(roll);
      let hdr = `[DICE ROLL — ${check.reason}] d20(${roll.raw}) = ${roll.total} -> ${roll.label}. ${roll.directive}\n\n`;
      inp = hdr + inp; fb = hdr + fb;
    } else {
      onNoRoll(check.reason);
      let hdr = `[FREE NARRATIVE TURN — NO DICE ROLL NEEDED (${check.reason})]\nResolve this routine exploration or conversation naturally without forcing an artificial roll failure.\n\n`;
      inp = hdr + inp; fb = hdr + fb;
    }
    async function go(txt, prevId) {
      let body = { model: payload.model, input: txt, system_instruction: FALLBACK_SYSTEM_INSTRUCTION, generation_config: { temperature: 1.0, thinking_level: payload.model === 'gemini-3.5-flash-lite' ? 'minimal' : 'low', max_output_tokens: 2400 }, stream: true };
      if (prevId) body.previous_interaction_id = prevId;
      let res = await fetch('https://generativelanguage.googleapis.com/v1/interactions', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey }, body: JSON.stringify(body) });
      if (!res.ok) { let e = await res.json().catch(() => ({})); throw new Error(e?.error?.message || ('HTTP ' + res.status)); }
      let reader = res.body.getReader(), dec = new TextDecoder(), buf = '', finalId = null;
      while (true) {
        let { done, value } = await reader.read(); if (done) break;
        buf += dec.decode(value, { stream: true });
        let lines = buf.split('\n'); buf = lines.pop() || '';
        for (let line of lines) {
          if (!line.startsWith('data: ')) continue;
          let ev = JSON.parse(line.slice(6));
          if ((ev.event_type === 'interaction.created' || ev.event_type === 'interaction.completed') && ev.interaction?.id) finalId = ev.interaction.id;
          else if (ev.event_type === 'step.delta' && ev.delta?.type === 'text' && ev.delta.text) onDelta(ev.delta.text);
        }
      }
      return finalId;
    }
    try { return await go(inp, payload.previous_interaction_id); }
    catch (err) { if (payload.previous_interaction_id) return await go(fb, null); throw err; }
  }

  function rollingMemoryContext() {
    let recent = state.history.slice(-8).map(h => `T${h.turn} [${h.location}]: ${h.action} -> ${h.recap}`).join('\n') || 'New campaign.';
    let npcsMem = Object.values(state.npcArchive).slice(0, 6).map(n => `${n.name} (${n.occupation}, ${n.relationship}): ${n.memories.slice(-2).join('; ')}`).join(' | ');
    return `Location: ${state.location} (${state.world_gen.environment}, ${state.time}). Gold: ${state.ledger.gold}. Wanted: ${state.ledger.wanted}.\nNPC Memories: ${npcsMem || 'none'}\nRecent Chronicle:\n${recent}`;
  }

  async function runTurn(actionLabel, promptText, fallbackText, opts = {}) {
    if (streamingNow) return;
    if (!dmReady()) { openSettings(); notice('Launch via play.bat (.env) or enter a Gemini API key in Settings.'); return; }
    window.WS_AUDIO?.unlock();
    streamingNow = true; state.active = true;
    $('dmInput').value = '';
    renderUI();
    notice(opts.skip_roll ? 'Summoning HD Pixel Living World…' : (opts.expect_roll ? 'Rolling Python d20…' : '✨ Narrative turn — streaming…'), true);
    renderStoryFeed({ actor: '', action: state.turn === 0 ? '' : actionLabel, prose: '' }, true);

    let rawBuf = '', turnRoll = null, serverValidated = null;
    let payload = {
      model: getSelectedModel(), input: promptText, fallback_input: fallbackText,
      raw_action: String(opts.raw_action || ''), in_combat: !!opts.in_combat,
      previous_interaction_id: state.interactionId, skip_roll: !!opts.skip_roll,
      roll_modifier: Number(opts.roll_modifier || 0), card_name: String(opts.card_name || ''),
      difficulty: state.difficulty, tone: state.tone
    };
    let onRoll = r => {
      turnRoll = r;
      let selfAct = !opts.actorName || mp.mode === 'solo' || mp.players.find(p => p.id === mp.selfId)?.name === opts.actorName;
      showDiceRoll(r, selfAct);
      if (mp.mode === 'host') broadcastToGuests({ type: 'roll', roll: r, actorName: opts.actorName || '' });
      notice(`${formatRollLine(r)} — streaming…`, true);
    };
    let onNoRoll = reason => {
      showNoRollNotice(reason);
      if (mp.mode === 'host') broadcastToGuests({ type: 'no_roll', reason });
      notice(`✨ Free Narrative Turn (${reason}) — streaming…`, true);
    };
    let onDelta = chunk => {
      rawBuf += chunk;
      let vis = visibleProseFromBuffer(rawBuf);
      let lines = vis.split('\n');
      let hud = '', body = vis;
      if (lines[0] && lines[0].includes('PARTY |')) { hud = lines[0].replace(/\*\*/g, '').trim(); body = lines.slice(1).join('\n').trimStart(); }
      updateLiveBeatProse(body);
      if (mp.mode === 'host' && performance.now() - lastStreamBroadcast > 70) {
        lastStreamBroadcast = performance.now();
        broadcastToGuests({ type: 'stream_delta', text: body, partyHud: hud });
      }
    };

    try {
      let useSrv = serverHealth.ok && serverHealth.sdk_installed && serverHealth.has_key;
      let newId = useSrv ? await streamServer(payload, onDelta, onRoll, onNoRoll, v => { serverValidated = v; }) : await streamBrowser(payload, onDelta, onRoll, onNoRoll);
      state.interactionId = newId || state.interactionId;
      state.turn += 1;
      let cleanProse = stripPartyLine(visibleProseFromBuffer(rawBuf));
      let parsed = serverValidated || parseClientTrailer(rawBuf);
      streamingNow = false;
      applySceneUpdate(parsed, actionLabel, cleanProse, turnRoll);
      notice(`Auto-saved · Turn ${state.turn}${turnRoll ? ' · ' + formatRollLine(turnRoll) : ' · ✨ Free Turn'}`);
    } catch (err) {
      streamingNow = false; renderUI(); notice('Gemini DM error: ' + err.message);
    }
  }

  function localAmnesiaRunSeed() {
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    const [don_name, don_role, don_desc] = pick([
      ['Don Vespero the Gilded', 'mafia_don', 'an ivory-horned arch-fiend who collects souls in crystal hourglasses'],
      ['Madame Belladonna', 'witch', 'the velvet-voiced queenpin of the Arcane Syndicate who never loses a wager'],
      ["Boss Skrix 'Seven-Eyes'", 'goblin_boss', 'a ruthless goblin crime lord who rigged the enchanted bone dice'],
      ['Lord Malakor the Creditor', 'crimson_demon', 'a towering demonic syndicate enforcer who brands debtors with glowing runes']
    ]);
    const clue = pick([
      'a cracked obsidian die still warm with forbidden luck magic',
      "a blood-signed cocktail napkin reading 'DOUBLE OR NOTHING — MEET AT THE OBSERVATORY'",
      'a stolen Wizard Cop badge with teeth marks on the brass star',
      'a whispering brass locket containing half of a torn soul-contract',
      "a glowing tavern receipt for 14 barrels of dragon-pepper whiskey and one 'lightly used soul'"
    ]);
    const [witness_name, witness_role, witness_desc] = pick([
      ['Barnaby', 'merchant', 'claims he watched you roll snake-eyes against a Syndicate lieutenant at midnight'],
      ['Pip', 'lantern_fairy', 'swears someone slipped a loaded chaos-die into your cup before the final throw'],
      ['Marmalade', 'ginger_cat', 'keeps pawing nervously at the glowing crimson debt-mark burned into your palm'],
      ['Sera', 'ranger', "whispers that the Syndicate's Soul Collectors are already blocking the alley outside"]
    ]);
    const debt_gold = pick([85000, 120000, 150000, 200000, 250000]);
    return {
      don_name, don_role, don_desc, debt_gold, clue, witness_name, witness_role, witness_desc,
      main_quest: {
        title: 'The Soul-Debt of the Arcane Syndicate',
        status: 'Active — Main Quest',
        summary: `You woke with amnesia owing ${debt_gold.toLocaleString()}g—and your own soul lost in a rigged dice game—to ${don_name}. Uncover last night's truth and reclaim your soul.`
      }
    };
  }

  async function fetchAmnesiaRunSeed() {
    if (serverHealth.ok) {
      try {
        let r = await fetch('/api/new-seed', { cache: 'no-store' });
        if (r.ok) {
          let data = await r.json();
          let s = data.seed || data;
          if (s && s.don_name && s.debt_gold) return s;
        }
      } catch {}
    }
    return localAmnesiaRunSeed();
  }

  async function startNewWorld(customHook = '') {
    let keepLead = state.party?.[0];
    let diff = state.difficulty, tone = state.tone, q = state.quality, crt = state.crt;
    state = freshState();
    if (keepLead) state.party[0] = keepLead;
    state.difficulty = diff; state.tone = tone; state.quality = q; state.crt = crt;
    deckState = state.deckState;
    state.hook = customHook.trim();

    let seed = await fetchAmnesiaRunSeed();
    state.ledger.quests = [seed.main_quest];
    state.ledger.factions = [
      { name: 'Arcane Syndicate (Magical Mafia)', standing: `Blood-Debt (${seed.debt_gold.toLocaleString()}g + Your Soul)` },
      { name: 'Wizard Cops', standing: 'Watching' }
    ];
    state.ledger.possessions = ['Glowing Crimson Debt-Mark on Palm', seed.clue, 'Worn arcane staff'];
    state.ledger.threads = [`Reclaim your lost soul from ${seed.don_name}`, `Figure out who rigged last night's dice game`];

    let lead = state.party[0];
    let extraTwist = state.hook ? `\nADDITIONAL PLAYER TWIST: "${state.hook}". Weave this naturally into the amnesia opening.` : '';
    let prompt = `START CAMPAIGN (Turn 1 — MAIN QUEST SEED).
Protagonist: ${lead.name} (${lead.emoji} ${lead.role}, look: ${lead.look}).
CORE OPENING SEED (every run starts here, but branches uniquely!):
- ${lead.name} jolts awake face-down at a scarred booth in **The Bent Wand Tavern** (environment: "tavern") with total **amnesia** about last night and a pulsing crimson debt-sigil seared into their palm.
- Brunna the bartender (role: "bartender", alignment: "neutral") slaps down a smoldering Arcane Syndicate ledger: according to witnesses, ${lead.name} owes the **Magical Mafia (Arcane Syndicate)** under **${seed.don_name}** (${seed.don_desc}) an astronomical **${seed.debt_gold.toLocaleString()} gold**—AND allegedly wagered and LOST their own **soul** in a high-stakes enchanted dice game last night, so Syndicate Soul Collectors are already hunting them!
- In ${lead.name}'s pocket is a fresh clue: **${seed.clue}**.
- Present in the tavern: Brunna plus a nervous Syndicate envoy/enforcer (role: "mafia_enforcer", alignment: "enemy") or watching Wizard Cop (role: "wizard_cop", alignment: "police"), AND background NPC **${seed.witness_name}** (role: "${seed.witness_role}", ${seed.witness_desc}) plus 2 lively background tavern patrons wandering behind the tables!${extraTwist}
- Include the Main Quest "The Soul-Debt of the Arcane Syndicate" in ledger.quests, set location_changed=true in <<<STATE>>>, set alignment ("ally"|"enemy"|"police"|"neutral") on every NPC, and write 180-240 words of atmospheric dark-fantasy prose with NO multiple choices or closing questions.`;
    await runTurn('Awakened at The Bent Wand', prompt, prompt, { skip_roll: true });
  }

  async function sendPlayerInput(text, actingPlayerName = '', opts = {}) {
    let clean = String(text || '').trim();
    if (!clean || streamingNow) return;
    // Duplicate action spam guard (800ms)
    let now = Date.now();
    if (clean === lastActionHash && now - lastActionAt < 800) return;
    lastActionHash = clean; lastActionAt = now;

    let inCombat = isInCombatNow();
    let rollCheck = shouldRollClient(clean, opts.card_name || '', inCombat);
    // Only spend 1 Energy on free-form actions when they actually trigger a combat/magic/risky dice roll!
    if (!opts.alreadyPaidEnergy && !actingPlayerName && rollCheck.roll && deckState.energy > 0) {
      deckState.energy = Math.max(0, deckState.energy - 1);
    }

    if (mp.mode === 'guest') {
      if (!isMyTurn()) { notice(`Wait for ${activeTurnPlayer()?.name}'s turn.`); return; }
      if (!mp.hostConn?.open) { notice('Disconnected from host.'); return; }
      $('dmInput').value = '';
      mp.hostConn.send({ type: 'action', text: clean, roll_modifier: opts.roll_modifier || 0, card_name: opts.card_name || '', vfx: opts.vfx || '', school: opts.school || 'arcane' });
      renderUI(); notice(rollCheck.roll ? 'Sent to Host for Python d20 roll…' : 'Sent to Host…', true);
      return;
    }

    let actorName = actingPlayerName || (mp.mode === 'host' ? (mp.players.find(p => p.id === mp.selfId)?.name || state.party[0].name) : state.party[0].name);
    if (mp.mode === 'host' && !actingPlayerName && !isMyTurn()) { notice(`It is ${activeTurnPlayer()?.name}'s turn.`); return; }

    if (opts.vfx) window.WS_RENDERER?.playFx({ type: opts.vfx, school: opts.school || 'arcane', actor: actorName, target: state.npcs?.[0]?.name || 'center' });
    if (mp.mode === 'host') broadcastToGuests({ type: 'turn_start', actorName, text: clean, vfx: opts.vfx || '', school: opts.school || 'arcane' });

    let mpNote = (mp.mode === 'host' && mp.players.length > 1)
      ? `MULTIPLAYER PARTY: ${mp.players.map(p => `${p.emoji} ${p.name} (${p.title})`).join(', ')}. ACTING PLAYER: ${actorName}.` : '';
    let prompt = `PLAYER ACTION (Turn ${state.turn + 1}) [${actorName}]: ${clean}\n\n[${mpNote} Location: "${state.location}" (${state.world_gen.environment}). Keep persistent NPC/prop IDs, set alignment on all NPCs, and set location_changed=false unless traveling.]`;
    let fallback = `RESUME CAMPAIGN (Turn ${state.turn + 1}).\n${rollingMemoryContext()}\n${mpNote}\nPLAYER ACTION [${actorName}]: ${clean}\nObey the dice roll (if any) honestly and include <<<STATE>>>...<<<END>>>.`;
    await runTurn(`${actorName}: ${clean}`, prompt, fallback, {
      raw_action: clean, in_combat: inCombat, expect_roll: rollCheck.roll,
      roll_modifier: opts.roll_modifier || 0, card_name: opts.card_name || '', actorName
    });
  }

  // --- 2D Pixel Sprite Character Studio, Sandbox Activities, World Map, Codex & Settings UI ---
  function populateSelects() {
    let reg = window.WS_REGISTRY;
    // Populate Multiplayer 100-sprite picker grouped into Characters (50) and Animals & Monsters (50)
    let mpSel = $('mpCharLook');
    mpSel.innerHTML = '';
    let ogChar = document.createElement('optgroup'); ogChar.label = 'Characters (50)';
    let ogCrea = document.createElement('optgroup'); ogCrea.label = 'Animals & Monsters (50)';
    for (let [k, v] of Object.entries(reg.ARCHETYPES)) {
      let o = document.createElement('option');
      o.value = k; o.textContent = v.label;
      (v.cat === 'creature' ? ogCrea : ogChar).appendChild(o);
    }
    mpSel.appendChild(ogChar); mpSel.appendChild(ogCrea);

    // Populate Pixel Aura Glow picker
    let auraSel = $('stAura');
    auraSel.innerHTML = '';
    for (let a of (reg.AURAS || [])) {
      let o = document.createElement('option');
      o.value = a.id; o.textContent = a.label;
      auraSel.appendChild(o);
    }

    // Populate World Map 50-Realm selector
    let realmSel = $('mapRealmSelect');
    realmSel.innerHTML = '';
    let defOpt = document.createElement('option');
    defOpt.value = ''; defOpt.textContent = `— Pick from ${Object.keys(reg.ENVIRONMENTS).length} Living Realms —`;
    realmSel.appendChild(defOpt);
    for (let [k, env] of Object.entries(reg.ENVIRONMENTS)) {
      let o = document.createElement('option');
      let lbl = env.name || k.replace(/_/g, ' ');
      o.value = lbl; o.textContent = `✦ ${lbl}`;
      realmSel.appendChild(o);
    }
  }

  function getStudioDraftConfig() {
    return {
      look: studioSelectedLook,
      spriteHue: Number($('stHue').value || 0),
      spriteSat: Number($('stSat').value || 100),
      spriteBr: Number($('stBr').value || 100),
      aura: $('stAura').value || '',
      stature: Number($('stStature').value || 1)
    };
  }

  function syncStudioSliderLabels() {
    $('stHueTxt').textContent = `${$('stHue').value}°`;
    $('stSatTxt').textContent = `${$('stSat').value}%`;
    $('stBrTxt').textContent = `${$('stBr').value}%`;
  }

  function applyArchetypeDefaultsToStudio(archKey) {
    let arch = window.WS_REGISTRY.ARCHETYPES[archKey] || window.WS_REGISTRY.ARCHETYPES.wizard;
    $('stHue').value = String(arch.hue || 0);
    $('stSat').value = String(arch.sat || 100);
    $('stBr').value = String(arch.br || 100);
    let auraVal = arch.aura || '';
    let hasOpt = Array.from($('stAura').options).some(o => o.value === auraVal);
    $('stAura').value = hasOpt ? auraVal : '';
    syncStudioSliderLabels();
  }

  function renderStudioSpriteGrid() {
    let grid = $('studioSpriteGrid');
    grid.innerHTML = '';
    let q = ($('stSearch').value || '').trim().toLowerCase();
    let entries = Object.entries(window.WS_REGISTRY.ARCHETYPES).filter(([k, v]) => {
      if (studioFilterCat !== 'all' && v.cat !== studioFilterCat) return false;
      if (q && !v.label.toLowerCase().includes(q) && !k.includes(q)) return false;
      return true;
    });
    for (let [key, arch] of entries) {
      let btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sprite-tile' + (key === studioSelectedLook ? ' active' : '');
      btn.title = `${arch.label} (${arch.cat === 'creature' ? 'Animal / Monster' : 'Character'})`;
      let thumb = document.createElement('canvas');
      thumb.width = 48; thumb.height = 48;
      let lbl = document.createElement('span');
      lbl.textContent = arch.label;
      btn.appendChild(thumb); btn.appendChild(lbl);
      btn.onclick = () => {
        studioSelectedLook = key;
        applyArchetypeDefaultsToStudio(key);
        grid.querySelectorAll('.sprite-tile').forEach(el => el.classList.toggle('active', el === btn));
      };
      grid.appendChild(btn);
      // Render crisp mini pixel preview onto each tile
      window.WS_RENDERER?.renderSpritePreview(thumb, { look: key }, 'idle', 0);
    }
    if (!entries.length) {
      grid.innerHTML = '<div style="grid-column:1/-1;color:var(--muted);padding:12px;text-align:center;font-size:12px">No sprites match that filter.</div>';
    }
  }

  function stopStudioPreviewLoop() {
    if (studioPreviewRaf) { cancelAnimationFrame(studioPreviewRaf); studioPreviewRaf = null; }
  }

  function startStudioPreviewLoop() {
    stopStudioPreviewLoop();
    const tick = now => {
      if (!$('studioDialog').open) { studioPreviewRaf = null; return; }
      window.WS_RENDERER?.renderSpritePreview($('studioPreviewCanvas'), getStudioDraftConfig(), studioAnimMode, now * 0.001);
      studioPreviewRaf = requestAnimationFrame(tick);
    };
    studioPreviewRaf = requestAnimationFrame(tick);
  }

  function openCharacterStudio() {
    let lead = state.party[0] || freshState().party[0];
    studioSelectedLook = window.WS_REGISTRY.resolveArchetype(lead.look || 'wizard');
    let arch = window.WS_REGISTRY.ARCHETYPES[studioSelectedLook] || window.WS_REGISTRY.ARCHETYPES.wizard;
    $('stName').value = lead.name || 'Rook';
    $('stEmoji').value = lead.emoji || '🧙';
    $('stTitle').value = lead.role || 'Wizard';
    $('stHue').value = String(lead.spriteHue !== undefined ? lead.spriteHue : (arch.hue || 0));
    $('stSat').value = String(lead.spriteSat !== undefined ? lead.spriteSat : (arch.sat || 100));
    $('stBr').value = String(lead.spriteBr !== undefined ? lead.spriteBr : (arch.br || 100));
    let auraVal = lead.aura !== undefined ? lead.aura : (arch.aura || '');
    $('stAura').value = Array.from($('stAura').options).some(o => o.value === auraVal) ? auraVal : '';
    $('stStature').value = String(lead.stature || 1);
    syncStudioSliderLabels();
    studioAnimMode = 'idle';
    $('studioAnimBtns').querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.anim === 'idle'));
    $('stSearch').value = '';
    studioFilterCat = 'all';
    $('studioFilterTabs').querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.cat === 'all'));
    $('studioDialog').showModal();
    renderStudioSpriteGrid();
    startStudioPreviewLoop();
    // Re-draw thumbnails shortly after opening in case sprite atlases just finished decoding
    setTimeout(() => { if ($('studioDialog').open) renderStudioSpriteGrid(); }, 250);
    setTimeout(() => { if ($('studioDialog').open) renderStudioSpriteGrid(); }, 900);
  }

  function applyCharacterStudio() {
    let lead = state.party[0] || freshState().party[0];
    let arch = window.WS_REGISTRY.ARCHETYPES[studioSelectedLook] || window.WS_REGISTRY.ARCHETYPES.wizard;
    Object.assign(lead, {
      name: ($('stName').value || 'Rook').trim().slice(0, 24),
      emoji: ($('stEmoji').value || '🧙').trim().slice(0, 4),
      role: ($('stTitle').value || 'Wizard').trim().slice(0, 24),
      look: studioSelectedLook,
      spriteHue: Number($('stHue').value || 0),
      spriteSat: Number($('stSat').value || 100),
      spriteBr: Number($('stBr').value || 100),
      aura: $('stAura').value || '',
      stature: Number($('stStature').value || 1),
      color: $('stAura').value || lead.color || '#54408c'
    });
    // Sync to multiplayer lobby fields too!
    $('mpCharName').value = lead.name; $('mpCharEmoji').value = lead.emoji;
    $('mpCharTitle').value = lead.role; $('mpCharLook').value = lead.look;
    if (lead.color && /^#[0-9a-f]{6}$/i.test(lead.color)) $('mpCharColor').value = lead.color;

    if (mp.mode === 'host') {
      let me = mp.players.find(p => p.id === mp.selfId);
      if (me) Object.assign(me, { ...lead, title: lead.role });
      syncRoomToAll();
    } else if (mp.mode === 'guest' && mp.hostConn?.open) {
      mp.hostConn.send({ type: 'profile_update', profile: { ...lead, title: lead.role } });
    } else if (state.active) {
      window.WS_RENDERER?.syncEntities(state.party, state.npcs, state.background_npcs);
    } else {
      showTitle();
    }
    autoSave(); renderUI();
    stopStudioPreviewLoop();
    $('studioDialog').close();
    notice(`🎨 Applied Pixel Sprite: ${lead.emoji} ${lead.name} (${arch.label})!`);
  }

  function openActivities() {
    let grid = $('activitiesGrid'); grid.innerHTML = '';
    window.WS_ACTIVITIES.CATALOG.forEach(act => {
      let card = document.createElement('div');
      card.className = 'info-card';
      card.style.cursor = 'pointer';
      card.innerHTML = `<b><span>${act.icon} ${act.name}</span><span style="color:var(--brass)">Play →</span></b><small>${act.desc}</small>`;
      card.onclick = async () => {
        window.WS_AUDIO?.sfxClick();
        let res = await window.WS_ACTIVITIES.run(act.id, { useServer: serverHealth.ok, difficulty: state.difficulty, bet: act.bet || 25 });
        let out = $('activityOutput');
        out.className = 'dm-status ' + ((res.gold_delta || 0) >= 0 ? 'ok' : 'warn');
        out.textContent = res.summary || 'Done!';
        lastActivitySummary = res.summary || '';
        $('weaveActivityBtn').classList.toggle('hidden', !state.active || !lastActivitySummary);

        if (res.roll) showDiceRoll(res.roll, true);
        if (typeof res.gold_delta === 'number' && res.gold_delta !== 0) {
          state.ledger.goldNum = Math.max(0, (state.ledger.goldNum ?? 45) + res.gold_delta);
          state.ledger.gold = `${state.ledger.goldNum}g`;
        }
        if (res.item_gained) {
          state.ledger.possessions = [...(state.ledger.possessions || []), res.item_gained].slice(-16);
        }
        if (res.new_card && res.new_card.name) {
          deckState.drawPile.unshift({ id: 'res-' + Date.now(), ...res.new_card });
        }
        if (res.vfx) window.WS_RENDERER?.playFx({ ...res.vfx, actor: state.party[0]?.name || 'Rook', target: 'center' });
        autoSave(); renderUI();
      };
      grid.appendChild(card);
    });
    $('activitiesDialog').showModal();
  }

  function openWorldMap() {
    let canvas = $('worldMapCanvas'); canvas.innerHTML = '';
    for (let node of (state.worldMap || [])) {
      let btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'map-pin' + (node.name.toLowerCase() === state.location.toLowerCase() ? ' current' : '');
      btn.style.left = `${Math.max(12, Math.min(88, node.x || 50))}%`;
      btn.style.top = `${Math.max(14, Math.min(86, node.y || 50))}%`;
      btn.textContent = `✦ ${node.name}`;
      btn.onclick = () => {
        $('mapDialog').close();
        if (state.active) sendPlayerInput(`I travel to ${node.name}.`, '', { alreadyPaidEnergy: true });
      };
      canvas.appendChild(btn);
    }
    $('mapDialog').showModal();
  }

  function renderCodexBody() {
    let body = $('codexBody'); body.innerHTML = '';
    if (activeCodexTab === 'inv') {
      let wrap = document.createElement('div');
      wrap.innerHTML = `<div class="dm-status ok">💰 Treasury: <b>${state.ledger.gold || (state.ledger.goldNum + 'g')}</b> · Wanted: <b>${state.ledger.wanted || 'Clean'}</b></div>`;
      let list = document.createElement('div'); list.className = 'card-list';
      for (let it of (state.ledger.possessions || [])) {
        let c = document.createElement('div'); c.className = 'info-card';
        c.innerHTML = `<b><span>🎒 ${it}</span></b><small>Click to equip/use in narration</small>`;
        c.style.cursor = 'pointer';
        c.onclick = () => { $('codexDialog').close(); $('dmInput').value = `I pull out my ${it} and `; $('dmInput').focus(); };
        list.appendChild(c);
      }
      wrap.appendChild(list); body.appendChild(wrap);
    } else if (activeCodexTab === 'quests') {
      let list = document.createElement('div'); list.className = 'card-list';
      for (let q of (state.ledger.quests || [])) {
        let c = document.createElement('div'); c.className = 'info-card';
        c.innerHTML = `<b><span>📜 ${q.title || q}</span><span>${q.status || 'Active'}</span></b><small>${q.summary || ''}</small>`;
        list.appendChild(c);
      }
      for (let b of (state.ledger.businesses || [])) {
        let c = document.createElement('div'); c.className = 'info-card'; c.style.setProperty('--el-col', '#facc15');
        c.innerHTML = `<b><span>🏪 ${b.name || b}</span><span>Property</span></b><small>${b.status || 'Operating'}</small>`;
        list.appendChild(c);
      }
      if (!list.children.length) list.innerHTML = '<div class="dm-status">No formal quests or businesses yet—talk to locals or open a tavern!</div>';
      body.appendChild(list);
    } else if (activeCodexTab === 'npcs') {
      let list = document.createElement('div'); list.className = 'card-list';
      for (let n of Object.values(state.npcArchive || {})) {
        let c = document.createElement('div'); c.className = 'info-card'; c.style.setProperty('--el-col', '#6fe3c4');
        c.innerHTML = `<b><span>${n.name} (${n.occupation || n.role})</span><span>${n.relationship || 'Neutral'}</span></b><small>${(n.memories || []).join(' · ') || 'Recently met.'}</small>`;
        list.appendChild(c);
      }
      if (!list.children.length) list.innerHTML = '<div class="dm-status">Meet NPCs in the world to record their relationships &amp; memories here!</div>';
      body.appendChild(list);
    } else {
      let list = document.createElement('div'); list.style.cssText = 'display:flex;flex-direction:column;gap:7px;max-height:300px;overflow-y:auto';
      for (let h of (state.history || [])) {
        let c = document.createElement('div'); c.className = 'info-card';
        c.innerHTML = `<b><span>TURN ${h.turn} · ${h.location}</span></b><small>${h.action} — ${h.recap}</small>`;
        list.appendChild(c);
      }
      if (!list.children.length) list.innerHTML = '<div class="dm-status">Your chronicle begins on Turn 1.</div>';
      body.appendChild(list);
    }
  }

  function openCodex(tab = 'inv') {
    activeCodexTab = tab;
    $('codexTabs').querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    renderCodexBody();
    $('codexDialog').showModal();
  }

  function openDeckDialog() {
    let total = deckState.hand.length + deckState.drawPile.length + deckState.discardPile.length;
    $('deckSummary').textContent = `Total: ${total} · Hand: ${deckState.hand.length} · Draw: ${deckState.drawPile.length} · Discard: ${deckState.discardPile.length}`;
    let list = $('deckCardList'); list.innerHTML = '';
    for (let c of [...deckState.hand.map(x => ({ ...x, z: 'HAND' })), ...deckState.drawPile.map(x => ({ ...x, z: 'DRAW' })), ...deckState.discardPile.map(x => ({ ...x, z: 'DISCARD' }))]) {
      let d = document.createElement('div'); d.className = 'info-card'; d.style.setProperty('--el-col', EL_COLORS[c.element] || '#a855f7');
      d.innerHTML = `<b><span>${c.name} (${c.element})</span><span>${c.cost}⚡ +${c.bonus} · ${c.z}</span></b><small>${c.desc || ''}</small>`;
      list.appendChild(d);
    }
    $('deckDialog').showModal();
  }

  function openSettings() {
    $('dmModel').value = getSelectedModel();
    $('dmApiKey').value = getBrowserApiKey();
    $('setDifficulty').value = state.difficulty || 'dark_souls';
    $('setTone').value = state.tone || 'whimsical_grit';
    $('setQuality').value = state.quality || 'high';
    $('setCrt').checked = !!state.crt;
    $('dmHook').value = state.hook || '';
    updateSettingsStatus();
    $('settingsDialog').showModal();
  }

  function saveSettings() {
    localStorage.setItem(DM_MODEL_STORAGE, $('dmModel').value);
    let k = $('dmApiKey').value.trim();
    if (k) sessionStorage.setItem(DM_KEY_STORAGE, k); else sessionStorage.removeItem(DM_KEY_STORAGE);
    state.difficulty = $('setDifficulty').value;
    state.tone = $('setTone').value;
    state.quality = $('setQuality').value;
    state.crt = $('setCrt').checked;
    window.WS_RENDERER?.setQuality(state.quality);
    autoSave(); renderUI(); updateSettingsStatus();
  }

  // --- Save / Load / Export / Migration ---
  function exportSave() {
    if (!state.active) { notice('Enter the world before exporting.'); return; }
    autoSave();
    let blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    let a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `wizardspire-beta-turn-${state.turn}.json`; a.click();
    URL.revokeObjectURL(a.href);
    notice(`Exported Beta 0.1 save (Turn ${state.turn}).`);
  }

  function loadCampaignObject(rawObj) {
    let next = freshState();
    next.active = true;
    next.turn = Number(rawObj.turn || rawObj.dmTurn || 1);
    next.interactionId = rawObj.interactionId || rawObj.dmInteractionId || null;
    next.hook = String(rawObj.hook || rawObj.dmHook || '');
    next.difficulty = rawObj.difficulty || 'dark_souls';
    next.tone = rawObj.tone || 'whimsical_grit';
    if (Array.isArray(rawObj.party) && rawObj.party.length) {
      next.party = rawObj.party.map((m, i) => ({
        ...next.party[0], ...m,
        look: window.WS_REGISTRY.resolveArchetype(m.look || (i === 0 ? 'wizard' : 'rogue'))
      }));
    }
    next.location = String(rawObj.location || rawObj.dmScene?.title || 'The Bent Wand Tavern');
    next.time = String(rawObj.time || 'Golden Dusk');
    next.time_of_day = String(rawObj.time_of_day || 'dusk');
    let wg = rawObj.world_gen || rawObj.dmScene?.world_gen || {};
    next.world_gen = { ...next.world_gen, ...wg, environment: window.WS_REGISTRY.resolveEnv(wg.environment || wg.terrain, next.location) };
    if (Array.isArray(rawObj.npcs)) next.npcs = rawObj.npcs.slice(0, 4);
    if (Array.isArray(rawObj.background_npcs)) next.background_npcs = rawObj.background_npcs.slice(0, 4);
    if (Array.isArray(rawObj.props)) next.props = rawObj.props.slice(0, 8);
    if (rawObj.ledger) next.ledger = { ...next.ledger, ...rawObj.ledger };
    if (rawObj.npcArchive) next.npcArchive = rawObj.npcArchive;
    next.worldMap = Array.isArray(rawObj.worldMap) && rawObj.worldMap.length ? rawObj.worldMap : [{ name: next.location, env: next.world_gen.environment, x: 50, y: 50 }];
    next.lastProse = String(rawObj.lastProse || rawObj.dmScene?.narration || 'Campaign resumed.');
    next.feed = Array.isArray(rawObj.feed) && rawObj.feed.length ? rawObj.feed.slice(-26) : [{ turn: next.turn, actor: '', action: '', prose: next.lastProse }];
    next.history = Array.isArray(rawObj.history) ? rawObj.history : (Array.isArray(rawObj.dmHistory) ? rawObj.dmHistory : []);
    deckState = (rawObj.deckState && Array.isArray(rawObj.deckState.hand)) ? { ...makeFreshDeck(), ...rawObj.deckState } : makeFreshDeck();
    next.deckState = deckState;

    state = next;
    window.WS_RENDERER?.applySceneDirector(state, state.party, true);
    window.WS_AUDIO?.setBiome(window.WS_REGISTRY.ENVIRONMENTS[state.world_gen.environment]?.audio || 'tavern');
    renderStoryFeed(null, true);
    autoSave();
    if (mp.mode === 'host') syncRoomToAll();
    else renderUI();
    notice(`Resumed & migrated campaign at Turn ${state.turn} (${state.location}).`);
  }

  function resumeFromBrowser() {
    let raw = localStorage.getItem(SAVE_KEY);
    if (!raw) for (let k of LEGACY_KEYS) { raw = localStorage.getItem(k); if (raw) break; }
    if (!raw) { notice('No saved campaign found—click Load to import a JSON save.'); return; }
    try { loadCampaignObject(JSON.parse(raw)); } catch (e) { notice('Could not load save: ' + e.message); }
  }

  function showTitle() {
    state.active = false;
    state.npcs = [
      { id: 'title_bartender', name: 'Brunna', role: 'bartender', alignment: 'neutral', anim: 'talk', speech: '' },
      { id: 'title_cop', name: 'Constable Vance', role: 'wizard_cop', alignment: 'police', anim: 'idle', speech: '' }
    ];
    state.background_npcs = [
      { id: 't_fairy', name: 'Pip', role: 'lantern_fairy', alignment: 'ally' },
      { id: 't_cat', name: 'Marmalade', role: 'ginger_cat', alignment: 'neutral' },
      { id: 't_goblin', name: 'Skrix', role: 'goblin_outlaw', alignment: 'enemy' }
    ];
    window.WS_RENDERER?.buildDiorama({ environment: 'tavern', weather: 'fireflies', seed: 4219 });
    window.WS_RENDERER?.syncEntities([state.party[0]], state.npcs, state.background_npcs);
    let storyEl = $('story');
    storyEl.innerHTML = '';
    let intro = document.createElement('div');
    intro.className = 'beat-prose';
    setColorCodedText(intro, 'Welcome to WIZARDSPIRE — HD Pixel Living World!\n\nYou wake in the Bent Wand Tavern with amnesia, owing the Arcane Syndicate a fortune—and allegedly having lost your own soul in a dice game last night! Brunna glares from behind the bar while Constable Vance of the Wizard Cops keeps watch, and Pip, Marmalade, and Skrix wander in the background.');
    storyEl.appendChild(intro);
    renderUI();
  }

  // --- Event Wiring & Gamepad Support ---
  function bindEvents() {
    populateSelects();
    $('startFreshBtn').onclick = () => startNewWorld($('dmHook').value || '');
    $('resumeBtn').onclick = resumeFromBrowser;
    $('newRun').onclick = () => startNewWorld('');
    $('save').onclick = exportSave;
    $('load').onclick = () => { if (hasSavedCampaign() && !state.active) resumeFromBrowser(); else $('importFile').click(); };
    $('importFile').addEventListener('change', async e => {
      let f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
      try { loadCampaignObject(JSON.parse(await f.text())); } catch (err) { notice('Invalid JSON save: ' + err.message); }
    });

    $('studioBtn').onclick = openCharacterStudio;
    $('studioTitleBtn').onclick = openCharacterStudio;
    $('studioAnimBtns').querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        studioAnimMode = b.dataset.anim || 'idle';
        $('studioAnimBtns').querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b));
      };
    });
    $('studioFilterTabs').querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        studioFilterCat = b.dataset.cat || 'all';
        $('studioFilterTabs').querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b));
        renderStudioSpriteGrid();
      };
    });
    $('stSearch').addEventListener('input', renderStudioSpriteGrid);
    ['stHue', 'stSat', 'stBr'].forEach(id => $(id).addEventListener('input', syncStudioSliderLabels));
    $('stResetBtn').onclick = () => {
      applyArchetypeDefaultsToStudio(studioSelectedLook);
      $('stStature').value = '1';
    };
    $('studioDialog').addEventListener('close', stopStudioPreviewLoop);
    $('closeStudio').onclick = () => { stopStudioPreviewLoop(); $('studioDialog').close(); };
    $('applyStudioBtn').onclick = applyCharacterStudio;

    $('activitiesBtn').onclick = openActivities;
    $('openActivitiesMini').onclick = openActivities;
    $('closeActivities').onclick = () => $('activitiesDialog').close();
    $('weaveActivityBtn').onclick = () => {
      if (!lastActivitySummary) return;
      $('activitiesDialog').close();
      sendPlayerInput(`After doing an activity (${lastActivitySummary}), I look around the room.`, '', { alreadyPaidEnergy: true });
    };

    $('mapBtn').onclick = openWorldMap;
    $('openMapMini').onclick = openWorldMap;
    $('closeMap').onclick = () => $('mapDialog').close();
    $('travelGoBtn').onclick = () => {
      let d = ($('travelDestInput').value || '').trim() || ($('mapRealmSelect').value || '').trim();
      if (!d) return;
      $('travelDestInput').value = ''; $('mapRealmSelect').value = ''; $('mapDialog').close();
      if (state.active) sendPlayerInput(`I travel to ${d}.`, '', { alreadyPaidEnergy: true });
      else startNewWorld(`Start in ${d}.`);
    };

    $('codexBtn').onclick = () => openCodex('inv');
    $('openCodexSide').onclick = () => openCodex('inv');
    $('mobCodexBtn').onclick = () => openCodex('inv');
    $('closeCodex').onclick = () => $('codexDialog').close();
    $('codexTabs').querySelectorAll('button').forEach(b => b.onclick = () => openCodex(b.dataset.tab));

    $('deckBtn').onclick = openDeckDialog;
    $('closeDeck').onclick = () => $('deckDialog').close();
    $('rechargeBtn').onclick = rechargeEnergy;
    $('toggleMovesBtn').onclick = () => { deckState.movesCollapsed = !deckState.movesCollapsed; renderUI(); };
    $('forgeCardBtn').onclick = () => {
      let name = ($('newCardName').value || '').trim().slice(0, 28);
      if (!name) return;
      let el = $('newCardEl').value || 'ARCANE';
      let cost = Number($('newCardCost').value || 1);
      let bonus = { 0: 0, 1: 1, 2: 2, 3: 4 }[cost] ?? 1;
      deckState.drawPile.unshift({ id: 'forge-' + Date.now(), name, element: el, cost, bonus, vfx: EL_VFX[el] || 'flourish', desc: ($('newCardDesc').value || '').trim().slice(0, 90) || `Custom ${el} spell.` });
      $('newCardName').value = ''; $('newCardDesc').value = '';
      autoSave(); renderUI(); openDeckDialog();
      notice(`🃏 Forged Move Card: ${name}!`);
    };

    $('mpBtn').onclick = () => $('mpDialog').showModal();
    $('joinTitleBtn').onclick = () => $('mpDialog').showModal();
    $('closeMp').onclick = () => $('mpDialog').close();
    $('mpHostBtn').onclick = hostRoom;
    $('mpJoinBtn').onclick = joinRoom;
    $('mpResumeHostBtn').onclick = () => { if (!state.active && hasSavedCampaign()) resumeFromBrowser(); if (state.active) hostRoom(); else $('mpStatus').textContent = 'No save found—import JSON or click Host New Room.'; };
    $('mpLeaveBtn').onclick = () => leaveRoom(false);
    $('mpSkipBtn').onclick = () => { if (mp.mode === 'host' && mp.players.length > 1) { mp.turnIndex = (mp.turnIndex + 1) % mp.players.length; syncRoomToAll(); } };
    $('mpModeBtn').onclick = () => { if (mp.mode === 'host') { mp.turnMode = mp.turnMode === 'round_robin' ? 'free_for_all' : 'round_robin'; syncRoomToAll(); } };
    $('mpCopyBtn').onclick = () => {
      let isLocal = location.protocol === 'file:' || location.hostname === '127.0.0.1' || location.hostname === 'localhost';
      let link = `${isLocal ? 'https://handrolio.github.io/' : (location.origin + location.pathname)}?room=${encodeURIComponent(mp.roomCode)}`;
      navigator.clipboard?.writeText(link).then(() => notice(`Copied invite: ${link}`), () => notice(`Room: ${link}`));
    };
    $('mpVoteStartBtn').onclick = () => {
      if (mp.mode !== 'host') { notice('Only the Host can start a group vote.'); return; }
      let q = prompt('Group Vote Question (e.g. Where to next?):', 'Next move for the party?');
      if (!q) return;
      let o1 = prompt('Option 1:', 'Explore & socialize') || 'Option 1';
      let o2 = prompt('Option 2:', 'Start chaos / fight') || 'Option 2';
      mp.vote = { prompt: q.slice(0, 60), options: [o1.slice(0, 30), o2.slice(0, 30)], votes: {} };
      syncRoomToAll();
    };

    $('settingsBtn').onclick = openSettings;
    $('closeSettings').onclick = () => { saveSettings(); $('settingsDialog').close(); };
    $('saveDmStart').onclick = () => { saveSettings(); $('settingsDialog').close(); startNewWorld($('dmHook').value.trim()); };

    // Audio mixer controls
    const bindSlider = (id, txtId, ch) => {
      $(id).addEventListener('input', e => {
        window.WS_AUDIO?.unlock();
        let v = Number(e.target.value);
        $(txtId).textContent = `${v}%`;
        window.WS_AUDIO?.setVolume(ch, v / 100);
      });
    };
    bindSlider('volMaster', 'volMasterTxt', 'master');
    bindSlider('volMusic', 'volMusicTxt', 'music');
    bindSlider('volAmb', 'volAmbTxt', 'ambience');
    bindSlider('volSfx', 'volSfxTxt', 'sfx');
    let muted = false;
    $('audioMuteBtn').onclick = () => {
      window.WS_AUDIO?.unlock();
      muted = !muted;
      window.WS_AUDIO?.setVolume('master', muted ? 0 : Number($('volMaster').value) / 100);
      $('audioMuteBtn').textContent = muted ? '🔇 Muted' : '🔊 Sound';
    };

    // Camera pills & Cinematic Fullscreen toggle
    $('camPills').querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        $('camPills').querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b));
        window.WS_RENDERER?.setCameraMode(b.dataset.cam);
      };
    });
    $('cinematicBtn').onclick = () => $('stage').classList.toggle('cinematic');

    // Mobile drawer controls
    $('mobMenuBtn').onclick = e => { e.stopPropagation(); $('toolbar').classList.toggle('menu-open'); };
    document.addEventListener('click', e => { if ($('toolbar').classList.contains('menu-open') && !$('toolbar').contains(e.target)) $('toolbar').classList.remove('menu-open'); });
    $('mobStageBtn').onclick = () => { let c = $('stage').classList.toggle('collapsed'); $('mobStageBtn').textContent = c ? '🎬' : '🎥'; };

    // Composer form
    const autoSize = () => { let el = $('dmInput'); el.style.height = 'auto'; el.style.height = Math.min(92, Math.max(24, el.scrollHeight)) + 'px'; };
    $('dmInput').addEventListener('input', autoSize);
    $('dmForm').addEventListener('submit', e => { e.preventDefault(); let v = $('dmInput').value; $('dmInput').style.height = '24px'; sendPlayerInput(v); });
    $('dmInput').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); let v = $('dmInput').value; $('dmInput').style.height = '24px'; sendPlayerInput(v); } });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && $('stage').classList.contains('cinematic')) { $('stage').classList.remove('cinematic'); return; }
      if (document.querySelector('dialog[open]')) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'Escape') { autoSave(); showTitle(); }
    });

    // Optional Gamepad Polling (A/B/X/Y -> 4 Move Cards, Start -> Recharge!)
    let gpLatch = 0;
    setInterval(() => {
      let pads = navigator.getGamepads ? navigator.getGamepads() : [];
      let gp = pads && pads[0];
      if (!gp || !state.active || streamingNow || performance.now() - gpLatch < 450) return;
      for (let i = 0; i < 4; i++) {
        if (gp.buttons[i]?.pressed) { gpLatch = performance.now(); playMoveCard(i); return; }
      }
      if (gp.buttons[9]?.pressed) { gpLatch = performance.now(); rechargeEnergy(); }
    }, 120);

    // Auto-open multiplayer lobby on ?room=WIZ-XXXX invite link
    let q = new URLSearchParams(location.search).get('room');
    if (q) {
      $('mpRoomCode').value = q.trim().toUpperCase();
      $('mpStatus').textContent = `Invite detected for ${q.trim().toUpperCase()}! Pick your chibi avatar and click Join Room.`;
      setTimeout(() => $('mpDialog').showModal(), 250);
    }
  }

  // Boot!
  try { window.WS_RENDERER.init($('world')); } catch (e) { console.error(e); }
  bindEvents();
  checkServerHealth();
  showTitle();
})();
