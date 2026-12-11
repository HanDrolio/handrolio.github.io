/* WIZARDSPIRE BETA 0.1 — Central Asset Registry & Customization Catalog */
window.WS_REGISTRY = (() => {
  const ENVIRONMENTS = {
    tavern:           { name: 'Cozy Tavern',            audio: 'tavern',  sky: '#241a32', ground: '#6d4b3a', rim: '#422c26', accent: '#f5b860', fog: 0.022, props: ['table','chair','barrel','cauldron','torch','bookshelf','food'] },
    village:          { name: 'Medieval Village',       audio: 'village', sky: '#364d78', ground: '#60854e', rim: '#5e5045', accent: '#f4c66a', fog: 0.015, props: ['tree','flowers','crate','barrel','bench','torch','door'] },
    wizard_tower:     { name: 'Wizard Tower',           audio: 'arcane',  sky: '#1a1538', ground: '#4a4268', rim: '#2f2947', accent: '#b784ff', fog: 0.020, props: ['bookshelf','spellbook','potion_rack','cauldron','portal','candle','crystal'] },
    enchanted_forest: { name: 'Enchanted Forest',       audio: 'forest',  sky: '#1d3240', ground: '#3e7351', rim: '#2c4d3a', accent: '#7cf5c4', fog: 0.022, props: ['tree','tree','mushroom','flowers','rock','portal','candle'] },
    academy:          { name: 'Magical Academy',        audio: 'arcane',  sky: '#27244d', ground: '#5e567a', rim: '#3b3452', accent: '#f5d073', fog: 0.016, props: ['bookshelf','table','spellbook','potion_rack','candle','window'] },
    castle:           { name: 'Royal Castle',           audio: 'village', sky: '#242945', ground: '#666b7d', rim: '#3f4454', accent: '#f5c762', fog: 0.017, props: ['weapon_rack','torch','table','chair','chest','window','door'] },
    prison:           { name: 'Underground Prison',     audio: 'dungeon', sky: '#141722', ground: '#444954', rim: '#282c36', accent: '#6be6ff', fog: 0.028, props: ['torch','crate','barrel','bench','door','rock'] },
    dungeon:          { name: 'Ancient Dungeon',        audio: 'dungeon', sky: '#141221', ground: '#484252', rim: '#2b2633', accent: '#fb923c', fog: 0.028, props: ['torch','chest','gold_pile','rock','mushroom','door','cauldron'] },
    graveyard:        { name: 'Moonlit Graveyard',      audio: 'dungeon', sky: '#141a2e', ground: '#3d4c49', rim: '#283033', accent: '#80f0d8', fog: 0.030, props: ['rock','tree','candle','mushroom','portal'] },
    mountains:        { name: 'Highland Mountains',     audio: 'wind',    sky: '#2c3d5e', ground: '#6b7078', rim: '#484d57', accent: '#e0f2fe', fog: 0.016, props: ['rock','rock','tree','torch','chest'] },
    beach:            { name: 'Sunlit Beach',           audio: 'ocean',   sky: '#4c8bc4', ground: '#e6ca8e', rim: '#2d7fb8', accent: '#5eead4', fog: 0.012, water: true, props: ['tree','barrel','crate','chest','flowers','rock'] },
    island:           { name: 'Mystic Island',          audio: 'ocean',   sky: '#32638a', ground: '#59965b', rim: '#246da1', accent: '#7cf5d4', fog: 0.014, water: true, props: ['tree','flowers','portal','chest','rock','torch'] },
    pirate_ship:      { name: 'Pirate Ship',            audio: 'ocean',   sky: '#233c5c', ground: '#785034', rim: '#4a2f1e', accent: '#facc15', fog: 0.015, water: true, deck: true, props: ['barrel','crate','chest','gold_pile','torch','weapon_rack'] },
    airship:          { name: 'Sky Airship',            audio: 'wind',    sky: '#385b8f', ground: '#855c3c', rim: '#4d3726', accent: '#7dd3fc', fog: 0.014, clouds: true, deck: true, props: ['barrel','crate','table','potion_rack','torch'] },
    desert:           { name: 'Desert Settlement',      audio: 'desert',  sky: '#7a4f38', ground: '#d9ad6c', rim: '#9e7242', accent: '#fbbf24', fog: 0.018, props: ['crate','barrel','rock','torch','table','potion_rack'] },
    snow:             { name: 'Snowy Landscape',        audio: 'snow',    sky: '#263854', ground: '#dce9f5', rim: '#8fa9c4', accent: '#7dd3fc', fog: 0.020, props: ['tree','rock','torch','barrel','crate'] },
    magic_shop:       { name: 'Magical Shop',           audio: 'tavern',  sky: '#231936', ground: '#664a52', rim: '#3d2c36', accent: '#e879f9', fog: 0.020, props: ['potion_rack','bookshelf','table','spellbook','gold_pile','candle','cauldron'] },
    library:          { name: 'Arcane Library',         audio: 'arcane',  sky: '#1d1930', ground: '#59423a', rim: '#382926', accent: '#f5cb69', fog: 0.018, props: ['bookshelf','bookshelf','table','chair','spellbook','candle'] },
    arena:            { name: 'Grand Arena',            audio: 'village', sky: '#402930', ground: '#b59369', rim: '#6b5546', accent: '#fb923c', fog: 0.015, props: ['weapon_rack','torch','torch','barrel','rock'] },
    farm:             { name: 'Countryside Farm',       audio: 'forest',  sky: '#4b7aa8', ground: '#6d994c', rim: '#694e38', accent: '#fde047', fog: 0.013, props: ['tree','flowers','crate','barrel','bench','food'] },
    otherworld:       { name: 'Otherworldly Dimension', audio: 'cosmic',  sky: '#170d2e', ground: '#422466', rim: '#24133d', accent: '#e879f9', fog: 0.022, clouds: true, props: ['portal','mushroom','spellbook','candle','rock'] }
  };

  const ARCHETYPES = {
    wizard:      { label: 'Wizard',      skin: '#f2c8a8', outfit: '#54408c', trim: '#e6b85c', hair: '#30283d', hat: 'wizard_hat',   accessory: 'cape',   weapon: 'staff',     body: 'humanoid' },
    witch:       { label: 'Witch',       skin: '#f0c4b8', outfit: '#6e2852', trim: '#f28ca6', hair: '#23192e', hat: 'witch_hat',    accessory: 'cape',   weapon: 'wand',      body: 'humanoid' },
    knight:      { label: 'Knight',      skin: '#ebbf9e', outfit: '#52627a', trim: '#f5b841', hair: '#3a2d28', hat: 'knight_helm',  accessory: 'cape',   weapon: 'sword',     body: 'humanoid' },
    rogue:       { label: 'Rogue',       skin: '#ebc2a4', outfit: '#34524d', trim: '#7dd3c0', hair: '#22262e', hat: 'hood',         accessory: 'scarf',  weapon: 'dagger',    body: 'humanoid' },
    bard:        { label: 'Bard',        skin: '#f2caa8', outfit: '#8c354c', trim: '#f7cf68', hair: '#693c28', hat: 'feather_cap',  accessory: 'cape',   weapon: 'lute',      body: 'humanoid' },
    merchant:    { label: 'Merchant',    skin: '#e6ba95', outfit: '#33595c', trim: '#e8b954', hair: '#4a3d33', hat: 'beret',        accessory: 'pack',   weapon: 'spellbook', body: 'humanoid' },
    bartender:   { label: 'Bartender',   skin: '#e3ac86', outfit: '#7d4132', trim: '#f2c894', hair: '#592820', hat: 'none',         accessory: 'apron',  weapon: 'mug',       body: 'humanoid' },
    guard:       { label: 'Wizard Cop',  skin: '#d9c5b2', outfit: '#284570', trim: '#5ce6ff', hair: '#1d2738', hat: 'visor_helm',   accessory: 'cape',   weapon: 'staff',     body: 'humanoid' },
    necromancer: { label: 'Necromancer', skin: '#d8d5e3', outfit: '#2b1440', trim: '#4ade80', hair: '#1a1426', hat: 'hood',         accessory: 'cape',   weapon: 'staff',     body: 'humanoid' },
    goblin:      { label: 'Goblin',      skin: '#78b856', outfit: '#5e4c36', trim: '#f5c762', hair: '#2a3b20', hat: 'none',         accessory: 'ears_g', weapon: 'dagger',    body: 'small' },
    orc:         { label: 'Orc / Ogre',  skin: '#72945e', outfit: '#4a3d4f', trim: '#d9a452', hair: '#26242b', hat: 'none',         accessory: 'tusks',  weapon: 'axe',       body: 'heavy' },
    elf:         { label: 'Elf',         skin: '#f7d8c1', outfit: '#3c6e59', trim: '#f5d77f', hair: '#e8d79b', hat: 'circlet',      accessory: 'ears_e', weapon: 'wand',      body: 'humanoid' },
    dwarf:       { label: 'Dwarf',       skin: '#e8b48e', outfit: '#7a452e', trim: '#e6b85c', hair: '#9e4724', hat: 'dwarf_helm',   accessory: 'beard',  weapon: 'axe',       body: 'small' },
    skeleton:    { label: 'Skeleton',    skin: '#f2ede4', outfit: '#302c40', trim: '#60f5ff', hair: '#f2ede4', hat: 'crown',        accessory: 'none',   weapon: 'sword',     body: 'skeleton' },
    ghost:       { label: 'Ghost',       skin: '#d4f6ff', outfit: '#89dff5', trim: '#ffffff', hair: '#c4f1ff', hat: 'none',         accessory: 'halo',   weapon: 'lantern',   body: 'ghost' },
    dragon:      { label: 'Dragon',      skin: '#c43131', outfit: '#991b1b', trim: '#fbbf24', hair: '#450a0a', hat: 'none',         accessory: 'wings',  weapon: 'none',      body: 'dragon' },
    elemental:   { label: 'Elemental',   skin: '#38bdf8', outfit: '#0284c7', trim: '#e0f2fe', hair: '#7dd3fc', hat: 'none',         accessory: 'orbit',  weapon: 'none',      body: 'elemental' },
    cat:         { label: 'Cat Familiar',skin: '#f59e0b', outfit: '#d97706', trim: '#fef3c7', hair: '#92400e', hat: 'none',         accessory: 'none',   weapon: 'none',      body: 'quadruped' },
    wolf:        { label: 'Dire Wolf',   skin: '#9ca3af', outfit: '#4b5563', trim: '#facc15', hair: '#1f2937', hat: 'none',         accessory: 'none',   weapon: 'none',      body: 'quadruped' },
    owl:         { label: 'Arcane Owl',  skin: '#c29b70', outfit: '#8f6540', trim: '#fde68a', hair: '#5c3c24', hat: 'none',         accessory: 'wings',  weapon: 'none',      body: 'owl' },
    fairy:       { label: 'Fairy Sprite',skin: '#ffe4e6', outfit: '#f472b6', trim: '#fde047', hair: '#c084fc', hat: 'none',         accessory: 'wings_f',weapon: 'wand',      body: 'fairy' },
    slime:       { label: 'Slime',       skin: '#4ade80', outfit: '#22c55e', trim: '#dcfce7', hair: '#15803d', hat: 'none',         accessory: 'none',   weapon: 'none',      body: 'slime' },
    boss:        { label: 'Boss Monster',skin: '#59182c', outfit: '#2e0c1a', trim: '#f97316', hair: '#18050d', hat: 'horns',        accessory: 'wings',  weapon: 'axe',       body: 'boss' },
    mimic:       { label: 'Mimic Chest', skin: '#92400e', outfit: '#78350f', trim: '#fbbf24', hair: '#b91c1c', hat: 'none',         accessory: 'none',   weapon: 'none',      body: 'mimic' },
    demon:       { label: 'Demon',       skin: '#d14343', outfit: '#4f1626', trim: '#fb923c', hair: '#210910', hat: 'horns',        accessory: 'wings',  weapon: 'sword',     body: 'humanoid' },
    angel:       { label: 'Seraph',      skin: '#f7d6bc', outfit: '#f1f5f9', trim: '#fde047', hair: '#f5d76e', hat: 'halo',         accessory: 'wings_a',weapon: 'staff',     body: 'humanoid' },
    golem:       { label: 'Golem',       skin: '#94a3b8', outfit: '#475569', trim: '#38bdf8', hair: '#334155', hat: 'none',         accessory: 'none',   weapon: 'none',      body: 'heavy' },
    cultist:     { label: 'Cultist',     skin: '#2e1a3d', outfit: '#4c1d95', trim: '#e879f9', hair: '#1e1030', hat: 'hood',         accessory: 'cape',   weapon: 'spellbook', body: 'humanoid' },
    jester:      { label: 'Jester',      skin: '#f5d0b5', outfit: '#9d174d', trim: '#facc15', hair: '#7c3aed', hat: 'jester_cap',   accessory: 'scarf',  weapon: 'dagger',    body: 'humanoid' },
    ratfolk:     { label: 'Ratfolk',     skin: '#9e8f82', outfit: '#5c4637', trim: '#f472b6', hair: '#695c52', hat: 'none',         accessory: 'none',   weapon: 'dagger',    body: 'small' },
    bee_swarm:   { label: 'Bee Swarm',   skin: '#facc15', outfit: '#18181b', trim: '#e0f2fe', hair: '#18181b', hat: 'none',         accessory: 'none',   weapon: 'none',      body: 'swarm' },
    eyeball:     { label: 'Arcane Eye',  skin: '#f8fafc', outfit: '#a855f7', trim: '#38bdf8', hair: '#1e1b4b', hat: 'none',         accessory: 'orbit',  weapon: 'none',      body: 'eyeball' }
  };

  const MAGIC_SCHOOLS = {
    fire:      { color: '#f97316', secondary: '#fde047', label: 'FIRE',      defaultVfx: 'fireball' },
    water:     { color: '#0ea5e9', secondary: '#bae6fd', label: 'WATER',     defaultVfx: 'projectile' },
    ice:       { color: '#38bdf8', secondary: '#e0f2fe', label: 'ICE',       defaultVfx: 'ice_shard' },
    earth:     { color: '#a16207', secondary: '#eab308', label: 'EARTH',     defaultVfx: 'shockwave' },
    nature:    { color: '#22c55e', secondary: '#bef264', label: 'NATURE',    defaultVfx: 'swarm' },
    wind:      { color: '#5eead4', secondary: '#f0fdfa', label: 'WIND',      defaultVfx: 'trail' },
    lightning: { color: '#facc15', secondary: '#7dd3fc', label: 'VOLT',      defaultVfx: 'lightning' },
    arcane:    { color: '#a855f7', secondary: '#f0abfc', label: 'ARCANE',    defaultVfx: 'arcane_beam' },
    cosmic:    { color: '#6366f1', secondary: '#f472b6', label: 'COSMIC',    defaultVfx: 'meteor' },
    shadow:    { color: '#7e22ce', secondary: '#1e1b4b', label: 'SHADOW',    defaultVfx: 'shadow_slash' },
    holy:      { color: '#fde047', secondary: '#ffffff', label: 'HOLY',      defaultVfx: 'heal' },
    sound:     { color: '#ec4899', secondary: '#fbcfe8', label: 'SOUND',     defaultVfx: 'shockwave' },
    chaos:     { color: '#f43f5e', secondary: '#22d3ee', label: 'CHAOS',     defaultVfx: 'bullet_barrage' }
  };

  const CUSTOMIZATION = {
    skinTones: ['#fde2cc', '#f2c8a8', '#e0a980', '#b57c55', '#7c4f34', '#78b856', '#d8d5e3', '#d14343'],
    hairstyles: ['short', 'long', 'spiky', 'bob', 'ponytail', 'curly', 'mohawk', 'bald'],
    hats: ['none', 'wizard_hat', 'witch_hat', 'knight_helm', 'visor_helm', 'hood', 'feather_cap', 'beret', 'circlet', 'crown', 'horns', 'halo', 'jester_cap', 'dwarf_helm'],
    accessories: ['none', 'cape', 'scarf', 'wings', 'wings_a', 'wings_f', 'pack', 'apron', 'beard'],
    weapons: ['none', 'staff', 'wand', 'sword', 'axe', 'dagger', 'pistol', 'spellbook', 'shield', 'potion', 'mug', 'lute', 'fishing_rod', 'pickaxe', 'lantern', 'chains']
  };

  const LEGACY_MAP = { rook: 'wizard', brunna: 'bartender', quill: 'merchant', moss: 'rogue', ogre: 'orc', vesper: 'witch', null: 'ghost' };

  function resolveArchetype(role) {
    let k = String(role || 'wizard').toLowerCase().trim().replace(/\s+/g, '_');
    if (LEGACY_MAP[k]) k = LEGACY_MAP[k];
    return ARCHETYPES[k] ? k : 'wizard';
  }

  function resolveEnv(env, locationName = '') {
    let k = String(env || '').toLowerCase().trim().replace(/\s+/g, '_');
    if (ENVIRONMENTS[k]) return k;
    let blob = (k + ' ' + String(locationName || '')).toLowerCase();
    for (let key of Object.keys(ENVIRONMENTS)) {
      if (blob.includes(key.replace('_', ' ')) || blob.includes(key)) return key;
    }
    if (blob.includes('inn') || blob.includes('pub') || blob.includes('bar')) return 'tavern';
    if (blob.includes('woods') || blob.includes('grove') || blob.includes('forest')) return 'enchanted_forest';
    if (blob.includes('jail') || blob.includes('cell')) return 'prison';
    if (blob.includes('spire') || blob.includes('tower')) return 'wizard_tower';
    if (blob.includes('ship') || blob.includes('sea')) return 'pirate_ship';
    if (blob.includes('void') || blob.includes('portal')) return 'otherworld';
    return 'tavern';
  }

  return { ENVIRONMENTS, ARCHETYPES, MAGIC_SCHOOLS, CUSTOMIZATION, resolveArchetype, resolveEnv };
})();
