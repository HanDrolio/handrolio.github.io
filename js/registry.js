/* WIZARDSPIRE BETA 0.3 — Central Pixel Asset Registry (50 Characters · 50 Animals/Monsters · 50 Locations) */
window.WS_REGISTRY = (() => {
  // --- 50 DISTINCT LOCATION BACKGROUNDS ---
  // Built over our 4 ultra-detailed 16:9 HD pixel-art base scenes with rich atmospheric grading, sky layers, and custom ambient overlays!
  const ENVIRONMENTS = {
    // Urban & Taverns (12)
    tavern:              { name: 'The Bent Wand Tavern',        bg: 'tavern', audio: 'tavern',  tint: null,                          weather: 'fireflies',   overlay: 'hearth' },
    syndicate_speakeasy: { name: 'Syndicate Velvet Speakeasy',  bg: 'tavern', audio: 'tavern',  tint: 'rgba(130,20,45,0.28)',        weather: 'embers',      overlay: 'mafia_drapes' },
    dice_den:            { name: 'Cursed Dice Parlor',          bg: 'tavern', audio: 'tavern',  tint: 'rgba(115,30,120,0.24)',       weather: 'fireflies',   overlay: 'neon_runes' },
    magic_shop:          { name: 'Curiosity & Potion Emporium', bg: 'tavern', audio: 'tavern',  tint: 'rgba(105,45,180,0.20)',       weather: 'fireflies',   overlay: 'arcane_glow' },
    black_market:        { name: 'Understreet Black Market',    bg: 'prison', audio: 'dungeon', tint: 'rgba(95,35,115,0.26)',        weather: 'ash',         overlay: 'neon_runes' },
    village:             { name: 'Lanternlight Town Square',    bg: 'forest', audio: 'village', tint: 'rgba(235,175,90,0.14)',       weather: 'fireflies',   overlay: 'lanterns' },
    alleyway:            { name: 'Rain-Slicked Back Alley',     bg: 'prison', audio: 'wind',    tint: 'rgba(20,38,72,0.34)',         weather: 'rain',        overlay: 'rain_glow' },
    guild_hall:          { name: 'Adventurers\' Guild Hall',    bg: 'tavern', audio: 'tavern',  tint: 'rgba(210,150,65,0.12)',       weather: 'fireflies',   overlay: 'hearth' },
    bazaar:              { name: 'Grand Arcane Bazaar',         bg: 'forest', audio: 'village', tint: 'rgba(230,155,70,0.20)',       weather: 'petals',      overlay: 'lanterns' },
    clocktower_plaza:    { name: 'Clocktower Plaza',            bg: 'tower',  audio: 'village', tint: 'rgba(200,155,80,0.18)',       weather: 'fireflies',   overlay: 'clock_gears' },
    bathhouse:           { name: 'Steaming Mana Bathhouse',     bg: 'tavern', audio: 'tavern',  tint: 'rgba(56,189,248,0.22)',       weather: 'fog',         overlay: 'steam' },
    opera_house:         { name: 'Phantom Opera House',         bg: 'tower',  audio: 'arcane',  tint: 'rgba(155,25,65,0.24)',        weather: 'petals',      overlay: 'mafia_drapes' },
    // Arcane, Towers & Academia (10)
    wizard_tower:        { name: 'Wizardspire High Observatory',bg: 'tower',  audio: 'arcane',  tint: null,                          weather: 'fireflies',   overlay: 'arcane_glow' },
    academy:             { name: 'Arcane Academy Courtyard',    bg: 'tower',  audio: 'arcane',  tint: 'rgba(120,90,210,0.14)',       weather: 'fireflies',   overlay: 'lanterns' },
    library:             { name: 'Infinite Forbidden Library',  bg: 'tower',  audio: 'arcane',  tint: 'rgba(180,120,45,0.20)',       weather: 'fireflies',   overlay: 'hearth' },
    alchemy_lab:         { name: 'Alchemist\'s Vat Laboratory', bg: 'tavern', audio: 'arcane',  tint: 'rgba(40,185,95,0.22)',        weather: 'toxic_spores',overlay: 'toxic_mist' },
    astral_nexus:        { name: 'Astral Portal Nexus',         bg: 'tower',  audio: 'cosmic',  tint: 'rgba(75,55,215,0.26)',        weather: 'fireflies',   overlay: 'cosmic_rings' },
    otherworld:          { name: 'Shattered Void Dimension',    bg: 'tower',  audio: 'cosmic',  tint: 'rgba(190,40,220,0.32)',       weather: 'toxic_spores',overlay: 'cosmic_rings' },
    mirror_hall:         { name: 'Hall of Endless Mirrors',     bg: 'tower',  audio: 'cosmic',  tint: 'rgba(140,220,255,0.22)',      weather: 'fireflies',   overlay: 'crystal_glint' },
    fae_court:           { name: 'Twilight Fae Court',          bg: 'forest', audio: 'forest',  tint: 'rgba(215,90,195,0.22)',       weather: 'petals',      overlay: 'arcane_glow' },
    clockwork_foundry:   { name: 'Clockwork Golem Foundry',     bg: 'prison', audio: 'dungeon', tint: 'rgba(210,110,30,0.24)',       weather: 'embers',      overlay: 'clock_gears' },
    soul_vault:          { name: 'Mafia Soul-Contract Vault',   bg: 'prison', audio: 'dungeon', tint: 'rgba(150,20,55,0.30)',        weather: 'embers',      overlay: 'mafia_drapes' },
    // Law, Castles & Dungeons (10)
    prison:              { name: 'Arcane Underground Prison',   bg: 'prison', audio: 'dungeon', tint: null,                          weather: 'ash',         overlay: 'police_siren' },
    cop_precinct:        { name: 'Wizard Cop Precinct',         bg: 'prison', audio: 'village', tint: 'rgba(30,115,215,0.24)',       weather: 'clear',       overlay: 'police_siren' },
    castle:              { name: 'Royal Obsidian Castle',       bg: 'tower',  audio: 'village', tint: 'rgba(130,100,70,0.16)',       weather: 'fireflies',   overlay: 'lanterns' },
    throne_room:         { name: 'Shattered Throne Room',       bg: 'tower',  audio: 'dungeon', tint: 'rgba(145,35,55,0.22)',        weather: 'ash',         overlay: 'mafia_drapes' },
    dungeon:             { name: 'Ancient Sunken Dungeon',      bg: 'prison', audio: 'dungeon', tint: 'rgba(90,45,30,0.22)',         weather: 'ash',         overlay: 'hearth' },
    sewers:              { name: 'Bioluminescent City Sewers',  bg: 'prison', audio: 'dungeon', tint: 'rgba(35,145,110,0.28)',       weather: 'toxic_spores',overlay: 'toxic_mist' },
    catacombs:           { name: 'Whispering Bone Catacombs',   bg: 'prison', audio: 'dungeon', tint: 'rgba(40,55,95,0.32)',         weather: 'fog',         overlay: 'fog_bank' },
    graveyard:           { name: 'Moonlit Fog Graveyard',       bg: 'forest', audio: 'dungeon', tint: 'rgba(30,45,95,0.36)',         weather: 'fog',         overlay: 'fog_bank' },
    arena:               { name: 'Blood & Spark Arena',         bg: 'prison', audio: 'village', tint: 'rgba(195,85,35,0.22)',        weather: 'embers',      overlay: 'lava_glow' },
    treasure_vault:      { name: 'Gilded Dragon Vault',         bg: 'tavern', audio: 'dungeon', tint: 'rgba(235,180,45,0.26)',       weather: 'fireflies',   overlay: 'gold_shimmer' },
    // Nature, Wilds & Ruins (10)
    enchanted_forest:    { name: 'Enchanted Mossy Ruins',       bg: 'forest', audio: 'forest',  tint: null,                          weather: 'fireflies',   overlay: 'arcane_glow' },
    mushroom_grotto:     { name: 'Glowing Mushroom Grotto',     bg: 'forest', audio: 'forest',  tint: 'rgba(45,195,215,0.24)',       weather: 'toxic_spores',overlay: 'arcane_glow' },
    swamp:               { name: 'Witchlight Bog',              bg: 'forest', audio: 'forest',  tint: 'rgba(70,125,45,0.28)',        weather: 'toxic_spores',overlay: 'toxic_mist' },
    waterfall_shrine:    { name: 'Cascade Shrine Bridge',       bg: 'forest', audio: 'ocean',   tint: 'rgba(50,170,210,0.18)',       weather: 'fireflies',   overlay: 'steam' },
    farm:                { name: 'Pumpkin & Herb Farmstead',    bg: 'forest', audio: 'forest',  tint: 'rgba(235,165,65,0.20)',       weather: 'petals',      overlay: 'lanterns' },
    mountains:           { name: 'Stormcrag Mountain Pass',     bg: 'forest', audio: 'wind',    tint: 'rgba(85,115,175,0.24)',       weather: 'storm',       overlay: 'rain_glow' },
    volcano:             { name: 'Embermaw Caldera',            bg: 'prison', audio: 'wind',    tint: 'rgba(220,65,20,0.34)',        weather: 'embers',      overlay: 'lava_glow' },
    crystal_caverns:     { name: 'Prism Crystal Caverns',       bg: 'tower',  audio: 'arcane',  tint: 'rgba(80,215,245,0.24)',       weather: 'fireflies',   overlay: 'crystal_glint' },
    snow:                { name: 'Frostveil Tundra',            bg: 'forest', audio: 'snow',    tint: 'rgba(185,225,255,0.30)',      weather: 'snow',        overlay: 'frost_rim' },
    frozen_citadel:      { name: 'Glacier Ice Citadel',         bg: 'tower',  audio: 'snow',    tint: 'rgba(145,215,255,0.30)',      weather: 'snow',        overlay: 'frost_rim' },
    // Seas, Skies & Deserts (8)
    beach:               { name: 'Moonlit Smuggler\'s Beach',   bg: 'forest', audio: 'ocean',   tint: 'rgba(225,185,110,0.22)',      weather: 'fireflies',   overlay: 'ocean_shimmer' },
    island:              { name: 'Mystic Ruin Island',          bg: 'forest', audio: 'ocean',   tint: 'rgba(45,185,185,0.20)',       weather: 'fireflies',   overlay: 'ocean_shimmer' },
    harbor:              { name: 'Foggy Lantern Harbor',        bg: 'tavern', audio: 'ocean',   tint: 'rgba(45,105,155,0.26)',       weather: 'fog',         overlay: 'ocean_shimmer' },
    pirate_ship:         { name: 'Cursed Pirate Galleon',       bg: 'tavern', audio: 'ocean',   tint: 'rgba(35,125,170,0.24)',       weather: 'rain',        overlay: 'ocean_shimmer' },
    sunken_reef:         { name: 'Sunken Coral Ruins',          bg: 'forest', audio: 'ocean',   tint: 'rgba(20,145,195,0.34)',       weather: 'fireflies',   overlay: 'steam' },
    airship:             { name: 'Cloudbreaker Sky Airship',    bg: 'tower',  audio: 'wind',    tint: 'rgba(115,185,245,0.22)',      weather: 'clear',       overlay: 'steam' },
    desert:              { name: 'Sandstone Oasis Settlement',  bg: 'forest', audio: 'desert',  tint: 'rgba(230,150,60,0.30)',       weather: 'ash',         overlay: 'gold_shimmer' },
    pyramid:             { name: 'Sun-Cursed Obsidian Pyramid', bg: 'prison', audio: 'desert',  tint: 'rgba(225,155,40,0.28)',       weather: 'ash',         overlay: 'gold_shimmer' }
  };

  // --- 50 DISTINCT HUMANOID CHARACTERS + 50 DISTINCT ANIMALS & MONSTERS ---
  // Every entry references a normalized pixel base sprite (already height-calibrated!) + clean palette shift & aura!
  // Base sprites:
  //   6-frame animated: 'wizard', 'cop', 'demon', 'goblin'
  //   HD standalone:    'bartender', 'merchant', 'knight', 'skeleton', 'fairy', 'cat', 'dragon', 'mushroom'
  //   4x4 pixel atlas:  'atlas:0'..'atlas:15' (wolf, owl, slime, bees, spider, toad, serpent, mimic, beholder, ghost, golem, imp, phoenix, kraken, bats, void_horror)
  const ARCHETYPES = {
    // === 50 CHARACTERS ===
    wizard:           { label: 'Arcane Wizard',      cat: 'character', base: 'wizard',    hue: 0,    sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#a855f7' },
    pyromancer:       { label: 'Pyromancer',         cat: 'character', base: 'wizard',    hue: 120,  sat: 145, br: 105, sizeMul: 1.00, align: 'ally',    aura: '#f97316' },
    cryomancer:       { label: 'Cryomancer',         cat: 'character', base: 'wizard',    hue: -45,  sat: 135, br: 112, sizeMul: 1.00, align: 'ally',    aura: '#38bdf8' },
    storm_mage:       { label: 'Storm Caller',       cat: 'character', base: 'wizard',    hue: -85,  sat: 130, br: 108, sizeMul: 1.00, align: 'ally',    aura: '#facc15' },
    chronomancer:     { label: 'Chronomancer',       cat: 'character', base: 'wizard',    hue: 165,  sat: 125, br: 112, sizeMul: 1.00, align: 'ally',    aura: '#fbbf24' },
    necromancer:      { label: 'Necromancer',        cat: 'character', base: 'skeleton',  hue: 0,    sat: 110, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#4ade80' },
    illusionist:      { label: 'Illusionist',        cat: 'character', base: 'wizard',    hue: 60,   sat: 140, br: 108, sizeMul: 0.98, align: 'neutral', aura: '#e879f9' },
    blood_mage:       { label: 'Blood Mage',         cat: 'character', base: 'wizard',    hue: 105,  sat: 160, br: 92,  sizeMul: 1.00, align: 'enemy',   aura: '#ef4444' },
    alchemist:        { label: 'Alchemist',          cat: 'character', base: 'merchant',  hue: 45,   sat: 125, br: 104, sizeMul: 0.98, align: 'neutral', aura: '#84cc16' },
    archmage:         { label: 'Grand Archmage',     cat: 'character', base: 'wizard',    hue: 25,   sat: 130, br: 115, sizeMul: 1.06, align: 'ally',    aura: '#fde047' },
    witch:            { label: 'Hex Witch',          cat: 'character', base: 'wizard',    hue: 80,   sat: 140, br: 98,  sizeMul: 0.96, align: 'neutral', aura: '#d946ef' },
    druid:            { label: 'Moss Druid',         cat: 'character', base: 'merchant',  hue: -20,  sat: 135, br: 102, sizeMul: 1.00, align: 'ally',    aura: '#22c55e' },
    warlock:          { label: 'Pact Warlock',       cat: 'character', base: 'wizard',    hue: 40,   sat: 150, br: 88,  sizeMul: 1.02, align: 'enemy',   aura: '#a855f7' },
    astrologer:       { label: 'Star Astrologer',    cat: 'character', base: 'wizard',    hue: -25,  sat: 135, br: 112, sizeMul: 0.98, align: 'neutral', aura: '#818cf8' },
    summoner:         { label: 'Rift Summoner',      cat: 'character', base: 'wizard',    hue: -115, sat: 135, br: 105, sizeMul: 1.00, align: 'ally',    aura: '#2dd4bf' },

    wizard_cop:       { label: 'Wizard Cop',         cat: 'character', base: 'cop',       hue: 0,    sat: 100, br: 100, sizeMul: 1.00, align: 'police',  aura: '#38bdf8' },
    arcane_detective: { label: 'Arcane Detective',   cat: 'character', base: 'merchant',  hue: -135, sat: 115, br: 95,  sizeMul: 1.00, align: 'police',  aura: '#60a5fa' },
    riot_warden:      { label: 'Prison Riot Warden', cat: 'character', base: 'cop',       hue: -25,  sat: 120, br: 92,  sizeMul: 1.06, align: 'police',  aura: '#38bdf8' },
    cop_chief:        { label: 'Precinct Chief',     cat: 'character', base: 'cop',       hue: 18,   sat: 125, br: 108, sizeMul: 1.04, align: 'police',  aura: '#facc15' },
    inquisitor:       { label: 'Spell Inquisitor',   cat: 'character', base: 'cop',       hue: 140,  sat: 115, br: 96,  sizeMul: 1.02, align: 'police',  aura: '#f43f5e' },

    knight:           { label: 'Iron Knight',        cat: 'character', base: 'knight',    hue: 90,   sat: 65,  br: 108, sizeMul: 1.02, align: 'ally',    aura: '' },
    paladin:          { label: 'Sun Paladin',        cat: 'character', base: 'knight',    hue: -45,  sat: 130, br: 114, sizeMul: 1.04, align: 'ally',    aura: '#fde047' },
    moss_knight:      { label: 'Moss Ruin Knight',   cat: 'character', base: 'knight',    hue: 0,    sat: 100, br: 100, sizeMul: 1.02, align: 'ally',    aura: '#4ade80' },
    dark_knight:      { label: 'Oathbreaker Knight', cat: 'character', base: 'demon',     hue: -115, sat: 85,  br: 88,  sizeMul: 1.00, align: 'enemy',   aura: '#a855f7' },
    samurai:          { label: 'Arcane Ronin',       cat: 'character', base: 'knight',    hue: -120, sat: 125, br: 98,  sizeMul: 1.00, align: 'neutral', aura: '#f87171' },
    gladiator:        { label: 'Arena Gladiator',    cat: 'character', base: 'bartender', hue: -25,  sat: 125, br: 96,  sizeMul: 1.04, align: 'neutral', aura: '' },
    barbarian:        { label: 'Berserker',          cat: 'character', base: 'bartender', hue: 20,   sat: 135, br: 94,  sizeMul: 1.08, align: 'ally',    aura: '#fb923c' },
    ranger:           { label: 'Forest Ranger',      cat: 'character', base: 'knight',    hue: 22,   sat: 125, br: 102, sizeMul: 0.98, align: 'ally',    aura: '' },
    rogue:            { label: 'Shadow Rogue',       cat: 'character', base: 'goblin',    hue: 165,  sat: 75,  br: 92,  sizeMul: 1.18, align: 'ally',    aura: '' },
    assassin:         { label: 'Syndicate Assassin', cat: 'character', base: 'goblin',    hue: -90,  sat: 115, br: 84,  sizeMul: 1.20, align: 'enemy',   aura: '#f43f5e' },

    goblin_outlaw:    { label: 'Goblin Gunslinger',  cat: 'character', base: 'goblin',    hue: 0,    sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '' },
    goblin_boss:      { label: 'Goblin Crime Boss',  cat: 'character', base: 'goblin',    hue: -25,  sat: 130, br: 104, sizeMul: 1.14, align: 'enemy',   aura: '#facc15' },
    pirate_captain:   { label: 'Pirate Captain',     cat: 'character', base: 'bartender', hue: -145, sat: 120, br: 98,  sizeMul: 1.02, align: 'neutral', aura: '' },
    smuggler:         { label: 'Alley Smuggler',     cat: 'character', base: 'goblin',    hue: 45,   sat: 85,  br: 96,  sizeMul: 1.12, align: 'neutral', aura: '' },
    mafia_don:        { label: 'Mafia Syndicate Don',cat: 'character', base: 'demon',     hue: -35,  sat: 90,  br: 95,  sizeMul: 1.02, align: 'enemy',   aura: '#f43f5e' },
    mafia_enforcer:   { label: 'Mafia Enforcer',     cat: 'character', base: 'cop',       hue: 145,  sat: 120, br: 86,  sizeMul: 1.04, align: 'enemy',   aura: '#ef4444' },
    soul_collector:   { label: 'Soul Collector',     cat: 'character', base: 'skeleton',  hue: 130,  sat: 140, br: 95,  sizeMul: 1.04, align: 'enemy',   aura: '#e879f9' },
    loan_shark:       { label: 'Arcane Loan Shark',  cat: 'character', base: 'merchant',  hue: 155,  sat: 125, br: 90,  sizeMul: 1.00, align: 'enemy',   aura: '#fbbf24' },
    card_sharp:       { label: 'Cursed Card Sharp',  cat: 'character', base: 'wizard',    hue: 145,  sat: 130, br: 100, sizeMul: 0.98, align: 'neutral', aura: '#f43f5e' },

    bartender:        { label: 'Tavern Bartender',   cat: 'character', base: 'bartender', hue: 0,    sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '' },
    merchant:         { label: 'Scholar Merchant',   cat: 'character', base: 'merchant',  hue: 0,    sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '' },
    scholar:          { label: 'Tower Scholar',      cat: 'character', base: 'merchant',  hue: -110, sat: 110, br: 106, sizeMul: 0.98, align: 'ally',    aura: '' },
    bard:             { label: 'Tavern Bard',        cat: 'character', base: 'merchant',  hue: 120,  sat: 135, br: 108, sizeMul: 0.98, align: 'ally',    aura: '#f472b6' },
    jester:           { label: 'Chaos Jester',       cat: 'character', base: 'goblin',    hue: 130,  sat: 150, br: 110, sizeMul: 1.12, align: 'neutral', aura: '#e879f9' },
    blacksmith:       { label: 'Dwarf Blacksmith',   cat: 'character', base: 'bartender', hue: 15,   sat: 90,  br: 92,  sizeMul: 0.86, align: 'neutral', aura: '' },
    chef:             { label: 'Tavern Chef',        cat: 'character', base: 'bartender', hue: 170,  sat: 55,  br: 112, sizeMul: 1.00, align: 'neutral', aura: '' },
    priest:           { label: 'Lantern Cleric',     cat: 'character', base: 'merchant',  hue: -60,  sat: 70,  br: 116, sizeMul: 1.00, align: 'ally',    aura: '#fde047' },
    cultist:          { label: 'Void Cultist',       cat: 'character', base: 'skeleton',  hue: 65,   sat: 130, br: 86,  sizeMul: 0.98, align: 'enemy',   aura: '#a855f7' },
    noble:            { label: 'Gilded Noble',       cat: 'character', base: 'merchant',  hue: 95,   sat: 130, br: 106, sizeMul: 1.00, align: 'neutral', aura: '' },
    prisoner:         { label: 'Cellblock Prisoner', cat: 'character', base: 'goblin',    hue: 95,   sat: 40,  br: 96,  sizeMul: 1.14, align: 'neutral', aura: '' },

    // === 50 ANIMALS, FAMILIARS & MONSTERS ===
    lantern_fairy:    { label: 'Lantern Fairy',      cat: 'creature',  base: 'fairy',     hue: 0,    sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#fbbf24', hover: true },
    frost_sprite:     { label: 'Frost Sprite',       cat: 'creature',  base: 'fairy',     hue: 165,  sat: 135, br: 112, sizeMul: 0.95, align: 'ally',    aura: '#38bdf8', hover: true },
    ember_pixie:      { label: 'Ember Pixie',        cat: 'creature',  base: 'fairy',     hue: -25,  sat: 150, br: 108, sizeMul: 0.95, align: 'neutral', aura: '#f97316', hover: true },
    forest_wisp:      { label: 'Forest Wisp',        cat: 'creature',  base: 'fairy',     hue: 85,   sat: 145, br: 110, sizeMul: 0.95, align: 'ally',    aura: '#4ade80', hover: true },
    ginger_cat:       { label: 'Ginger Tavern Cat',  cat: 'creature',  base: 'cat',       hue: 0,    sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '' },
    black_cat:        { label: 'Hex Black Cat',      cat: 'creature',  base: 'cat',       hue: 200,  sat: 35,  br: 48,  sizeMul: 1.00, align: 'ally',    aura: '#a855f7' },
    dire_wolf:        { label: 'Dire Wolf',          cat: 'creature',  base: 'atlas:0',   hue: 0,    sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '' },
    shadow_hound:     { label: 'Shadow Hound',       cat: 'creature',  base: 'atlas:0',   hue: 70,   sat: 140, br: 62,  sizeMul: 1.05, align: 'enemy',   aura: '#a855f7' },
    hellhound:        { label: 'Hellhound',          cat: 'creature',  base: 'atlas:0',   hue: 150,  sat: 180, br: 92,  sizeMul: 1.08, align: 'enemy',   aura: '#f97316' },
    fox_familiar:     { label: 'Ember Fox',          cat: 'creature',  base: 'cat',       hue: -18,  sat: 145, br: 106, sizeMul: 1.04, align: 'ally',    aura: '' },

    arcane_owl:       { label: 'Arcane Owl',         cat: 'creature',  base: 'atlas:1',   hue: 0,    sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '', hover: true },
    raven:            { label: 'Omen Raven',         cat: 'creature',  base: 'atlas:1',   hue: 180,  sat: 30,  br: 42,  sizeMul: 0.94, align: 'neutral', aura: '', hover: true },
    phoenix:          { label: 'Solar Phoenix',      cat: 'creature',  base: 'atlas:12',  hue: 0,    sat: 110, br: 108, sizeMul: 1.05, align: 'ally',    aura: '#f97316', hover: true },
    baby_dragon:      { label: 'Crimson Dragonet',   cat: 'creature',  base: 'dragon',    hue: 0,    sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#fb923c', hover: true },
    emerald_dragon:   { label: 'Emerald Drake',      cat: 'creature',  base: 'dragon',    hue: 110,  sat: 120, br: 104, sizeMul: 1.15, align: 'neutral', aura: '#4ade80', hover: true },
    frost_wyrm:       { label: 'Frost Wyrm',         cat: 'creature',  base: 'dragon',    hue: 195,  sat: 125, br: 112, sizeMul: 1.25, align: 'enemy',   aura: '#38bdf8', hover: true },
    void_dragon:      { label: 'Astral Void Dragon', cat: 'creature',  base: 'dragon',    hue: -75,  sat: 140, br: 88,  sizeMul: 1.32, align: 'enemy',   aura: '#e879f9', hover: true },
    mushroom_beast:   { label: 'Mushroom Beast',     cat: 'creature',  base: 'mushroom',  hue: 0,    sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '#22d3ee' },
    toxic_slime:      { label: 'Toxic Slime',        cat: 'creature',  base: 'atlas:2',   hue: 0,    sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#4ade80' },
    slime_king:       { label: 'Royal Slime King',   cat: 'creature',  base: 'atlas:2',   hue: 135,  sat: 135, br: 112, sizeMul: 1.45, align: 'enemy',   aura: '#38bdf8' },

    bee_swarm:        { label: 'Cursed Bee Swarm',   cat: 'creature',  base: 'atlas:3',   hue: 0,    sat: 110, br: 105, sizeMul: 1.00, align: 'enemy',   aura: '#facc15', hover: true },
    blood_bats:       { label: 'Vampire Bat Swarm',  cat: 'creature',  base: 'atlas:14',  hue: 0,    sat: 115, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#a855f7', hover: true },
    giant_spider:     { label: 'Crypt Spider',       cat: 'creature',  base: 'atlas:4',   hue: 0,    sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '' },
    arcane_toad:      { label: 'Arcane Toad',        cat: 'creature',  base: 'atlas:5',   hue: 0,    sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '' },
    crystal_serpent:  { label: 'Crystal Serpent',    cat: 'creature',  base: 'atlas:6',   hue: 0,    sat: 110, br: 105, sizeMul: 1.00, align: 'enemy',   aura: '#38bdf8' },
    moss_rhino:       { label: 'Mossy Spore Rhino',  cat: 'creature',  base: 'mushroom',  hue: -35,  sat: 90,  br: 92,  sizeMul: 1.24, align: 'neutral', aura: '' },
    wild_boar:        { label: 'Tusked Boar',        cat: 'creature',  base: 'mushroom',  hue: -85,  sat: 95,  br: 85,  sizeMul: 0.96, align: 'neutral', aura: '' },
    cave_bear:        { label: 'Runed Cave Bear',    cat: 'creature',  base: 'mushroom',  hue: -95,  sat: 75,  br: 72,  sizeMul: 1.32, align: 'enemy',   aura: '' },
    spirit_stag:      { label: 'Spirit Stag',        cat: 'creature',  base: 'atlas:0',   hue: -45,  sat: 130, br: 130, sizeMul: 1.28, align: 'ally',    aura: '#5eead4' },
    mimic:            { label: 'Mimic Chest',        cat: 'creature',  base: 'atlas:7',   hue: 0,    sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#f59e0b' },

    eyeball_beholder: { label: 'Gaze Beholder',      cat: 'creature',  base: 'atlas:8',   hue: 0,    sat: 110, br: 105, sizeMul: 1.05, align: 'enemy',   aura: '#a855f7', hover: true },
    crimson_demon:    { label: 'Crimson Demon',      cat: 'creature',  base: 'demon',     hue: 0,    sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#f97316' },
    abyssal_lord:     { label: 'Abyssal Boss Lord',  cat: 'creature',  base: 'demon',     hue: -65,  sat: 130, br: 92,  sizeMul: 1.12, align: 'enemy',   aura: '#e879f9' },
    imp:              { label: 'Chaos Imp',          cat: 'creature',  base: 'atlas:11',  hue: 0,    sat: 110, br: 105, sizeMul: 1.00, align: 'enemy',   aura: '#ef4444', hover: true },
    succubus:         { label: 'Velvet Fiend',       cat: 'creature',  base: 'demon',     hue: -45,  sat: 135, br: 106, sizeMul: 0.90, align: 'enemy',   aura: '#ec4899' },
    seraph_angel:     { label: 'Radiant Seraph',     cat: 'creature',  base: 'wizard',    hue: 160,  sat: 75,  br: 135, sizeMul: 1.06, align: 'ally',    aura: '#fde047', hover: true },
    skeleton_warrior: { label: 'Skeleton Knight',    cat: 'creature',  base: 'skeleton',  hue: 180,  sat: 75,  br: 105, sizeMul: 1.00, align: 'enemy',   aura: '' },
    skeleton_mage:    { label: 'Bone Spellcaster',   cat: 'creature',  base: 'skeleton',  hue: 0,    sat: 115, br: 105, sizeMul: 1.00, align: 'enemy',   aura: '#38bdf8' },
    lich_king:        { label: 'Sovereign Lich',     cat: 'creature',  base: 'skeleton',  hue: 90,   sat: 140, br: 102, sizeMul: 1.12, align: 'enemy',   aura: '#c084fc' },
    ghost_phantom:    { label: 'Lantern Phantom',    cat: 'creature',  base: 'atlas:9',   hue: 0,    sat: 100, br: 108, sizeMul: 1.00, align: 'neutral', aura: '#67e8f9', hover: true },

    banshee:          { label: 'Wailing Banshee',    cat: 'creature',  base: 'atlas:9',   hue: 95,   sat: 145, br: 100, sizeMul: 1.06, align: 'enemy',   aura: '#e879f9', hover: true },
    stone_golem:      { label: 'Rune Stone Golem',   cat: 'creature',  base: 'atlas:10',  hue: 0,    sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '#38bdf8' },
    iron_automaton:   { label: 'Clockwork Automaton',cat: 'creature',  base: 'atlas:10',  hue: -145, sat: 115, br: 104, sizeMul: 1.04, align: 'police',  aura: '#fbbf24' },
    gargoyle:         { label: 'Spire Gargoyle',     cat: 'creature',  base: 'demon',     hue: 180,  sat: 22,  br: 88,  sizeMul: 0.94, align: 'enemy',   aura: '' },
    orc_bruiser:      { label: 'Orc Enforcer',       cat: 'creature',  base: 'bartender', hue: 65,   sat: 115, br: 92,  sizeMul: 1.12, align: 'enemy',   aura: '' },
    troll:            { label: 'Bridge Troll',       cat: 'creature',  base: 'atlas:10',  hue: -85,  sat: 120, br: 88,  sizeMul: 1.12, align: 'enemy',   aura: '' },
    minotaur:         { label: 'Labyrinth Minotaur', cat: 'creature',  base: 'demon',     hue: 25,   sat: 85,  br: 90,  sizeMul: 1.10, align: 'enemy',   aura: '' },
    treant:           { label: 'Ancient Treant',     cat: 'creature',  base: 'atlas:10',  hue: -95,  sat: 125, br: 82,  sizeMul: 1.16, align: 'neutral', aura: '#4ade80' },
    kraken_spawn:     { label: 'Kraken Spawn',       cat: 'creature',  base: 'atlas:13',  hue: 0,    sat: 110, br: 100, sizeMul: 1.04, align: 'enemy',   aura: '#a855f7' },
    void_horror:      { label: 'Eldritch Void Eye',  cat: 'creature',  base: 'atlas:15',  hue: 0,    sat: 115, br: 102, sizeMul: 1.08, align: 'enemy',   aura: '#e879f9', hover: true }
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

  const AURAS = [
    { id: '',        label: 'None' },
    { id: '#a855f7', label: 'Arcane Violet' },
    { id: '#f97316', label: 'Ember Fire' },
    { id: '#38bdf8', label: 'Police / Frost Cyan' },
    { id: '#4ade80', label: 'Emerald Nature' },
    { id: '#fde047', label: 'Holy Gold' },
    { id: '#f43f5e', label: 'Syndicate Crimson' },
    { id: '#e879f9', label: 'Cosmic Void' }
  ];

  const LEGACY_MAP = {
    rook: 'wizard', brunna: 'bartender', quill: 'merchant', moss: 'rogue', ogre: 'orc_bruiser',
    guard: 'wizard_cop', vesper: 'witch', null: 'ghost_phantom', goblin: 'goblin_outlaw',
    skeleton: 'skeleton_warrior', demon: 'crimson_demon', angel: 'seraph_angel', ghost: 'ghost_phantom',
    golem: 'stone_golem', fairy: 'lantern_fairy', cat: 'ginger_cat', wolf: 'dire_wolf',
    dragon: 'baby_dragon', slime: 'toxic_slime', eyeball: 'eyeball_beholder', boss: 'abyssal_lord',
    elf: 'ranger', dwarf: 'blacksmith', orc: 'orc_bruiser', owl: 'arcane_owl', elemental: 'forest_wisp'
  };

  function resolveArchetype(role) {
    let k = String(role || 'wizard').toLowerCase().trim().replace(/[\s-]+/g, '_');
    if (LEGACY_MAP[k]) k = LEGACY_MAP[k];
    if (ARCHETYPES[k]) return k;
    for (let key of Object.keys(ARCHETYPES)) {
      if (k.includes(key) || key.includes(k)) return key;
    }
    return 'wizard';
  }

  function resolveEnv(env, locationName = '') {
    let k = String(env || '').toLowerCase().trim().replace(/[\s-]+/g, '_');
    if (ENVIRONMENTS[k]) return k;
    let blob = (k + ' ' + String(locationName || '')).toLowerCase();
    for (let key of Object.keys(ENVIRONMENTS)) {
      if (blob.includes(key) || blob.includes(key.replace(/_/g, ' '))) return key;
    }
    if (/inn|pub|bar|tavern/.test(blob)) return 'tavern';
    if (/mafia|syndicate|speakeasy/.test(blob)) return 'syndicate_speakeasy';
    if (/dice|casino|parlor/.test(blob)) return 'dice_den';
    if (/jail|cell|prison/.test(blob)) return 'prison';
    if (/forest|woods|ruin|grove/.test(blob)) return 'enchanted_forest';
    if (/tower|spire|observ/.test(blob)) return 'wizard_tower';
    if (/ship|galleon|pirate/.test(blob)) return 'pirate_ship';
    if (/alley|street/.test(blob)) return 'alleyway';
    return 'tavern';
  }

  return { ENVIRONMENTS, ARCHETYPES, MAGIC_SCHOOLS, AURAS, resolveArchetype, resolveEnv };
})();
