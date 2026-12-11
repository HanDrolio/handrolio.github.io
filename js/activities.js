/* WIZARDSPIRE BETA 0.1 — Deterministic Sandbox Activities Bridge (Server Python + Static Fallback) */
window.WS_ACTIVITIES = (() => {
  const CATALOG = [
    { id: 'blackjack',      icon: '🃏', name: 'Tavern Blackjack',   desc: 'Wager fictional gold against the house dealer (25g bet).', bet: 25 },
    { id: 'fishing',        icon: '🎣', name: 'Arcane Fishing',     desc: 'Cast a line for silver minnows, moonfin trout, or crown koi.' },
    { id: 'bowling',        icon: '🎳', name: 'Enchanted Bowling',  desc: 'Roll a runed sphere down the tavern alley for gold purses.' },
    { id: 'alchemy',        icon: '⚗️', name: 'Alchemy Brewing',    desc: 'Concoct sunfire draughts, liquid luck, or volatile sludge.' },
    { id: 'cooking',        icon: '🍲', name: 'Campfire Cooking',   desc: 'Whip up tavern stews & dragonpepper skewers for tips.' },
    { id: 'mining',         icon: '⛏️', name: 'Crystal Mining',     desc: 'Strike ore veins for iron, aether shards, and starlight opals.' },
    { id: 'spell_research', icon: '📜', name: 'Spell Research',     desc: 'Decode ancient runes to unlock brand-new Move Cards!' },
    { id: 'music',          icon: '🎵', name: 'Bardic Performance', desc: 'Play your lute or sing for tavern crowds and gold tips.' },
    { id: 'business',       icon: '🏪', name: 'Business Ledger',    desc: 'Collect profits (or dodge guild taxes) from your ventures.' }
  ];

  function fallbackRun(activity, difficulty = 'dark_souls', bet = 25) {
    let raw = Math.floor(Math.random() * 20) + 1;
    let tier = raw <= 2 ? 'catastrophic' : raw <= 8 ? 'failure' : raw <= 13 ? 'struggle' : raw >= 19 ? 'critical' : 'success';
    let label = tier === 'critical' ? '👑 CRITICAL TRIUMPH' : tier === 'success' ? '⚔️ HARD-EARNED SUCCESS' : tier === 'struggle' ? '⚠️ GRIM STRUGGLE' : tier === 'failure' ? '🩸 FAILURE' : '☠️ CATASTROPHIC BLUNDER';
    let color = tier === 'critical' ? '#facc15' : tier === 'success' ? '#4ade80' : tier === 'struggle' ? '#eab308' : tier === 'failure' ? '#f97316' : '#ef4444';
    let roll = { raw, modifier: 0, total: raw, tier, label, color, source: 'browser' };

    if (activity === 'blackjack') {
      let win = Math.random() < 0.47;
      let delta = win ? bet : -bet;
      return { ok: true, activity, gold_delta: delta, summary: win ? `🃏 Tavern Blackjack — WINNER! Won +${bet}g.` : `🃏 Tavern Blackjack — House wins. Lost ${bet}g.`, vfx: { type: 'flourish', school: win ? 'holy' : 'shadow' } };
    }
    let gold = (tier === 'success' || tier === 'critical') ? raw * 3 : 0;
    return {
      ok: true, activity, roll, gold_delta: gold,
      item_gained: (tier === 'success' || tier === 'critical') ? `${activity.replace('_', ' ')} trophy` : null,
      summary: `${CATALOG.find(c => c.id === activity)?.icon || '🎲'} ${activity.replace('_', ' ').toUpperCase()} (${label})${gold ? ` · +${gold}g!` : ''}`,
      vfx: { type: 'flourish', school: 'arcane' }
    };
  }

  async function run(activityId, opts = {}) {
    let payload = { activity: activityId, difficulty: opts.difficulty || 'dark_souls', bet: opts.bet || 25, bold: !!opts.bold };
    if (opts.useServer) {
      try {
        let res = await fetch('/api/activity', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) return await res.json();
      } catch {}
    }
    return fallbackRun(activityId, payload.difficulty, payload.bet);
  }

  return { CATALOG, run };
})();
