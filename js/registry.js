/* WIZARDSPIRE BETA 0.3 — Central HD Pixel Asset Registry (50 Unique Characters · 50 Unique Animals/Monsters · 50 Locations across 10 HD Backgrounds) */
window.WS_REGISTRY = (() => {
  // --- 50 DISTINCT LOCATION BACKGROUNDS ---
  // Built over 10 bespoke 16:9 HD pixel-art scenes (tavern, speakeasy, village, forest, prison, tower, volcano, snow, harbor, cosmic)
  // with rich atmospheric grading and ambient weather overlays!
  const ENVIRONMENTS = {
    // Urban, Mafia & Taverns (12)
    tavern:              { name: 'The Bent Wand Tavern',        bg: 'tavern',    audio: 'tavern',  tint: null,                          weather: 'fireflies',   overlay: 'hearth' },
    syndicate_speakeasy: { name: 'Syndicate Velvet Speakeasy',  bg: 'speakeasy', audio: 'tavern',  tint: null,                          weather: 'embers',      overlay: 'mafia_drapes' },
    dice_den:            { name: 'Cursed Dice Parlor',          bg: 'speakeasy', audio: 'tavern',  tint: 'rgba(115,30,120,0.14)',       weather: 'fireflies',   overlay: 'neon_runes' },
    magic_shop:          { name: 'Curiosity & Potion Emporium', bg: 'village',   audio: 'tavern',  tint: 'rgba(105,45,180,0.14)',       weather: 'fireflies',   overlay: 'arcane_glow' },
    black_market:        { name: 'Understreet Black Market',    bg: 'prison',    audio: 'dungeon', tint: 'rgba(95,35,115,0.22)',        weather: 'ash',         overlay: 'neon_runes' },
    village:             { name: 'Lanternlight Town Square',    bg: 'village',   audio: 'village', tint: null,                          weather: 'fireflies',   overlay: 'lanterns' },
    alleyway:            { name: 'Rain-Slicked Back Alley',     bg: 'prison',    audio: 'wind',    tint: 'rgba(20,38,72,0.30)',         weather: 'rain',        overlay: 'rain_glow' },
    guild_hall:          { name: 'Adventurers\' Guild Hall',    bg: 'tavern',    audio: 'tavern',  tint: 'rgba(210,150,65,0.10)',       weather: 'fireflies',   overlay: 'hearth' },
    bazaar:              { name: 'Grand Arcane Bazaar',         bg: 'village',   audio: 'village', tint: 'rgba(230,155,70,0.14)',       weather: 'petals',      overlay: 'lanterns' },
    clocktower_plaza:    { name: 'Clocktower Plaza',            bg: 'village',   audio: 'village', tint: 'rgba(200,155,80,0.16)',       weather: 'fireflies',   overlay: 'clock_gears' },
    bathhouse:           { name: 'Steaming Mana Bathhouse',     bg: 'tavern',    audio: 'tavern',  tint: 'rgba(56,189,248,0.20)',       weather: 'fog',         overlay: 'steam' },
    opera_house:         { name: 'Phantom Opera House',         bg: 'speakeasy', audio: 'arcane',  tint: 'rgba(155,25,65,0.18)',        weather: 'petals',      overlay: 'mafia_drapes' },
    // Arcane, Towers & Cosmic Dimensions (10)
    wizard_tower:        { name: 'Wizardspire High Observatory',bg: 'tower',     audio: 'arcane',  tint: null,                          weather: 'fireflies',   overlay: 'arcane_glow' },
    academy:             { name: 'Arcane Academy Courtyard',    bg: 'tower',     audio: 'arcane',  tint: 'rgba(120,90,210,0.12)',       weather: 'fireflies',   overlay: 'lanterns' },
    library:             { name: 'Infinite Forbidden Library',  bg: 'tower',     audio: 'arcane',  tint: 'rgba(180,120,45,0.18)',       weather: 'fireflies',   overlay: 'hearth' },
    alchemy_lab:         { name: 'Alchemist\'s Vat Laboratory', bg: 'tavern',    audio: 'arcane',  tint: 'rgba(40,185,95,0.20)',        weather: 'toxic_spores',overlay: 'toxic_mist' },
    astral_nexus:        { name: 'Astral Portal Nexus',         bg: 'cosmic',    audio: 'cosmic',  tint: null,                          weather: 'fireflies',   overlay: 'cosmic_rings' },
    otherworld:          { name: 'Shattered Void Dimension',    bg: 'cosmic',    audio: 'cosmic',  tint: 'rgba(190,40,220,0.20)',       weather: 'toxic_spores',overlay: 'cosmic_rings' },
    mirror_hall:         { name: 'Hall of Endless Mirrors',     bg: 'cosmic',    audio: 'cosmic',  tint: 'rgba(140,220,255,0.18)',      weather: 'fireflies',   overlay: 'crystal_glint' },
    fae_court:           { name: 'Twilight Fae Court',          bg: 'cosmic',    audio: 'forest',  tint: 'rgba(215,90,195,0.16)',       weather: 'petals',      overlay: 'arcane_glow' },
    clockwork_foundry:   { name: 'Clockwork Golem Foundry',     bg: 'volcano',   audio: 'dungeon', tint: 'rgba(210,140,40,0.14)',       weather: 'embers',      overlay: 'clock_gears' },
    soul_vault:          { name: 'Mafia Soul-Contract Vault',   bg: 'speakeasy', audio: 'dungeon', tint: 'rgba(150,20,55,0.22)',        weather: 'embers',      overlay: 'mafia_drapes' },
    // Law, Castles & Dungeons (10)
    prison:              { name: 'Arcane Underground Prison',   bg: 'prison',    audio: 'dungeon', tint: null,                          weather: 'ash',         overlay: 'police_siren' },
    cop_precinct:        { name: 'Wizard Cop Precinct',         bg: 'prison',    audio: 'village', tint: 'rgba(30,115,215,0.22)',       weather: 'clear',       overlay: 'police_siren' },
    castle:              { name: 'Royal Obsidian Castle',       bg: 'tower',     audio: 'village', tint: 'rgba(130,100,70,0.14)',       weather: 'fireflies',   overlay: 'lanterns' },
    throne_room:         { name: 'Shattered Throne Room',       bg: 'speakeasy', audio: 'dungeon', tint: 'rgba(145,35,55,0.18)',        weather: 'ash',         overlay: 'mafia_drapes' },
    dungeon:             { name: 'Ancient Sunken Dungeon',      bg: 'prison',    audio: 'dungeon', tint: 'rgba(90,45,30,0.20)',         weather: 'ash',         overlay: 'hearth' },
    sewers:              { name: 'Bioluminescent City Sewers',  bg: 'prison',    audio: 'dungeon', tint: 'rgba(35,145,110,0.26)',       weather: 'toxic_spores',overlay: 'toxic_mist' },
    catacombs:           { name: 'Whispering Bone Catacombs',   bg: 'prison',    audio: 'dungeon', tint: 'rgba(40,55,95,0.28)',         weather: 'fog',         overlay: 'fog_bank' },
    graveyard:           { name: 'Moonlit Fog Graveyard',       bg: 'forest',    audio: 'dungeon', tint: 'rgba(30,45,95,0.34)',         weather: 'fog',         overlay: 'fog_bank' },
    arena:               { name: 'Blood & Spark Arena',         bg: 'volcano',   audio: 'village', tint: 'rgba(195,85,35,0.12)',        weather: 'embers',      overlay: 'lava_glow' },
    treasure_vault:      { name: 'Gilded Dragon Vault',         bg: 'speakeasy', audio: 'dungeon', tint: 'rgba(235,180,45,0.18)',       weather: 'fireflies',   overlay: 'gold_shimmer' },
    // Nature, Volcanoes, Snow & Ruins (10)
    enchanted_forest:    { name: 'Enchanted Mossy Ruins',       bg: 'forest',    audio: 'forest',  tint: null,                          weather: 'fireflies',   overlay: 'arcane_glow' },
    mushroom_grotto:     { name: 'Glowing Mushroom Grotto',     bg: 'forest',    audio: 'forest',  tint: 'rgba(45,195,215,0.22)',       weather: 'toxic_spores',overlay: 'arcane_glow' },
    swamp:               { name: 'Witchlight Bog',              bg: 'forest',    audio: 'forest',  tint: 'rgba(70,125,45,0.26)',        weather: 'toxic_spores',overlay: 'toxic_mist' },
    waterfall_shrine:    { name: 'Cascade Shrine Bridge',       bg: 'forest',    audio: 'ocean',   tint: 'rgba(50,170,210,0.16)',       weather: 'fireflies',   overlay: 'steam' },
    farm:                { name: 'Pumpkin & Herb Farmstead',    bg: 'village',   audio: 'forest',  tint: 'rgba(235,165,65,0.16)',       weather: 'petals',      overlay: 'lanterns' },
    mountains:           { name: 'Stormcrag Mountain Pass',     bg: 'snow',      audio: 'wind',    tint: 'rgba(85,115,175,0.18)',       weather: 'storm',       overlay: 'rain_glow' },
    volcano:             { name: 'Embermaw Caldera',            bg: 'volcano',   audio: 'wind',    tint: null,                          weather: 'embers',      overlay: 'lava_glow' },
    crystal_caverns:     { name: 'Prism Crystal Caverns',       bg: 'snow',      audio: 'arcane',  tint: 'rgba(80,215,245,0.16)',       weather: 'fireflies',   overlay: 'crystal_glint' },
    snow:                { name: 'Frostveil Tundra',            bg: 'snow',      audio: 'snow',    tint: null,                          weather: 'snow',        overlay: 'frost_rim' },
    frozen_citadel:      { name: 'Glacier Ice Citadel',         bg: 'snow',      audio: 'snow',    tint: 'rgba(145,215,255,0.14)',      weather: 'snow',        overlay: 'frost_rim' },
    // Seas, Harbors, Skies & Deserts (8)
    beach:               { name: 'Moonlit Smuggler\'s Beach',   bg: 'harbor',    audio: 'ocean',   tint: 'rgba(225,185,110,0.14)',      weather: 'fireflies',   overlay: 'ocean_shimmer' },
    island:              { name: 'Mystic Ruin Island',          bg: 'harbor',    audio: 'ocean',   tint: 'rgba(45,185,185,0.16)',       weather: 'fireflies',   overlay: 'ocean_shimmer' },
    harbor:              { name: 'Foggy Lantern Harbor',        bg: 'harbor',    audio: 'ocean',   tint: null,                          weather: 'fog',         overlay: 'ocean_shimmer' },
    pirate_ship:         { name: 'Cursed Pirate Galleon',       bg: 'harbor',    audio: 'ocean',   tint: 'rgba(35,125,170,0.16)',       weather: 'rain',        overlay: 'ocean_shimmer' },
    sunken_reef:         { name: 'Sunken Coral Ruins',          bg: 'harbor',    audio: 'ocean',   tint: 'rgba(20,145,195,0.28)',       weather: 'fireflies',   overlay: 'steam' },
    airship:             { name: 'Cloudbreaker Sky Airship',    bg: 'cosmic',    audio: 'wind',    tint: 'rgba(115,185,245,0.18)',      weather: 'clear',       overlay: 'steam' },
    desert:              { name: 'Sandstone Oasis Settlement',  bg: 'village',   audio: 'desert',  tint: 'rgba(230,150,60,0.28)',       weather: 'ash',         overlay: 'gold_shimmer' },
    pyramid:             { name: 'Sun-Cursed Obsidian Pyramid', bg: 'volcano',   audio: 'desert',  tint: 'rgba(225,165,45,0.22)',       weather: 'ash',         overlay: 'gold_shimmer' }
  };

  // --- 50 UNIQUE HUMANOID CHARACTERS + 50 UNIQUE ANIMALS & MONSTERS ---
  // Every single entry maps to its OWN bespoke, hand-pixelled HD sprite (zero recolor clones, zero procedural placeholders!).
  // Height proportions are pre-calibrated in 256x256 floor-anchored cells.
  const ARCHETYPES = {
    // === 50 UNIQUE CHARACTERS ===
    wizard:           { label: 'Arcane Wizard',      cat: 'character', base: 'wizard',    hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#a855f7' },
    pyromancer:       { label: 'Pyromancer',         cat: 'character', base: 'c1:0',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#f97316' },
    cryomancer:       { label: 'Cryomancer',         cat: 'character', base: 'c1:1',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#38bdf8' },
    storm_mage:       { label: 'Storm Caller',       cat: 'character', base: 'c1:2',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#facc15' },
    chronomancer:     { label: 'Chronomancer',       cat: 'character', base: 'c1:3',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#fbbf24' },
    necromancer:      { label: 'Necromancer',        cat: 'character', base: 'skeleton',  hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#4ade80' },
    illusionist:      { label: 'Illusionist',        cat: 'character', base: 'c1:4',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '#e879f9' },
    blood_mage:       { label: 'Blood Mage',         cat: 'character', base: 'c1:5',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#ef4444' },
    alchemist:        { label: 'Alchemist',          cat: 'character', base: 'c1:6',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '#84cc16' },
    archmage:         { label: 'Grand Archmage',     cat: 'character', base: 'c1:7',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#fde047' },
    witch:            { label: 'Hex Witch',          cat: 'character', base: 'c1:8',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '#d946ef' },
    druid:            { label: 'Moss Druid',         cat: 'character', base: 'c1:9',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#22c55e' },
    warlock:          { label: 'Pact Warlock',       cat: 'character', base: 'c1:10',     hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#a855f7' },
    astrologer:       { label: 'Star Astrologer',    cat: 'character', base: 'c1:11',     hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '#818cf8' },
    summoner:         { label: 'Rift Summoner',      cat: 'character', base: 'c2:0',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#2dd4bf' },

    wizard_cop:       { label: 'Wizard Cop',         cat: 'character', base: 'cop',       hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'police',  aura: '#38bdf8' },
    arcane_detective: { label: 'Arcane Detective',   cat: 'character', base: 'c2:1',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'police',  aura: '#60a5fa' },
    riot_warden:      { label: 'Prison Riot Warden', cat: 'character', base: 'c2:2',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'police',  aura: '#38bdf8' },
    cop_chief:        { label: 'Precinct Chief',     cat: 'character', base: 'c2:3',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'police',  aura: '#facc15' },
    inquisitor:       { label: 'Spell Inquisitor',   cat: 'character', base: 'c2:4',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'police',  aura: '#f43f5e' },

    knight:           { label: 'Iron Knight',        cat: 'character', base: 'c2:5',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '' },
    paladin:          { label: 'Sun Paladin',        cat: 'character', base: 'c2:6',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#fde047' },
    moss_knight:      { label: 'Moss Ruin Knight',   cat: 'character', base: 'knight',    hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#4ade80' },
    dark_knight:      { label: 'Oathbreaker Knight', cat: 'character', base: 'c2:7',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#a855f7' },
    samurai:          { label: 'Arcane Ronin',       cat: 'character', base: 'c2:8',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '#f87171' },
    gladiator:        { label: 'Arena Gladiator',    cat: 'character', base: 'c2:9',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '' },
    barbarian:        { label: 'Berserker',          cat: 'character', base: 'c2:10',     hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#fb923c' },
    ranger:           { label: 'Forest Ranger',      cat: 'character', base: 'c2:11',     hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '' },
    rogue:            { label: 'Shadow Rogue',       cat: 'character', base: 'c3:0',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '' },
    assassin:         { label: 'Syndicate Assassin', cat: 'character', base: 'c3:1',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#f43f5e' },

    goblin_outlaw:    { label: 'Goblin Gunslinger',  cat: 'character', base: 'goblin',    hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '' },
    goblin_boss:      { label: 'Goblin Crime Boss',  cat: 'character', base: 'c3:2',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#facc15' },
    pirate_captain:   { label: 'Pirate Captain',     cat: 'character', base: 'c3:3',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '' },
    smuggler:         { label: 'Alley Smuggler',     cat: 'character', base: 'c3:4',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '' },
    mafia_don:        { label: 'Mafia Syndicate Don',cat: 'character', base: 'c3:5',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#f43f5e' },
    mafia_enforcer:   { label: 'Mafia Enforcer',     cat: 'character', base: 'c3:6',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#ef4444' },
    soul_collector:   { label: 'Soul Collector',     cat: 'character', base: 'c3:7',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#e879f9' },
    loan_shark:       { label: 'Arcane Loan Shark',  cat: 'character', base: 'c3:8',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#fbbf24' },
    card_sharp:       { label: 'Cursed Card Sharp',  cat: 'character', base: 'c3:9',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '#f43f5e' },

    bartender:        { label: 'Tavern Bartender',   cat: 'character', base: 'bartender', hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '' },
    merchant:         { label: 'Scholar Merchant',   cat: 'character', base: 'merchant',  hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '' },
    scholar:          { label: 'Tower Scholar',      cat: 'character', base: 'c3:10',     hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '' },
    bard:             { label: 'Tavern Bard',        cat: 'character', base: 'c3:11',     hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#f472b6' },
    jester:           { label: 'Chaos Jester',       cat: 'character', base: 'c4:0',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '#e879f9' },
    blacksmith:       { label: 'Dwarf Blacksmith',   cat: 'character', base: 'c4:1',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '' },
    chef:             { label: 'Tavern Chef',        cat: 'character', base: 'c4:2',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '' },
    priest:           { label: 'Lantern Cleric',     cat: 'character', base: 'c4:3',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#fde047' },
    cultist:          { label: 'Void Cultist',       cat: 'character', base: 'c4:4',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#a855f7' },
    noble:            { label: 'Gilded Noble',       cat: 'character', base: 'c4:5',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '' },
    prisoner:         { label: 'Cellblock Prisoner', cat: 'character', base: 'c4:6',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '' },

    // === 50 UNIQUE ANIMALS, FAMILIARS & MONSTERS ===
    lantern_fairy:    { label: 'Lantern Fairy',      cat: 'creature',  base: 'fairy',     hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#fbbf24', hover: true },
    frost_sprite:     { label: 'Frost Sprite',       cat: 'creature',  base: 'm1:0',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#38bdf8', hover: true },
    ember_pixie:      { label: 'Ember Pixie',        cat: 'creature',  base: 'm1:1',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '#f97316', hover: true },
    forest_wisp:      { label: 'Forest Wisp',        cat: 'creature',  base: 'm1:2',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#4ade80', hover: true },
    ginger_cat:       { label: 'Ginger Tavern Cat',  cat: 'creature',  base: 'cat',       hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '' },
    black_cat:        { label: 'Hex Black Cat',      cat: 'creature',  base: 'm1:3',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#a855f7' },
    dire_wolf:        { label: 'Dire Wolf',          cat: 'creature',  base: 'm1:4',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '' },
    shadow_hound:     { label: 'Shadow Hound',       cat: 'creature',  base: 'm1:5',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#a855f7' },
    hellhound:        { label: 'Hellhound',          cat: 'creature',  base: 'm1:6',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#f97316' },
    fox_familiar:     { label: 'Ember Fox',          cat: 'creature',  base: 'm1:7',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '' },

    arcane_owl:       { label: 'Arcane Owl',         cat: 'creature',  base: 'm1:8',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '', hover: true },
    raven:            { label: 'Omen Raven',         cat: 'creature',  base: 'm1:9',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '', hover: true },
    phoenix:          { label: 'Solar Phoenix',      cat: 'creature',  base: 'm1:10',     hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#f97316', hover: true },
    baby_dragon:      { label: 'Crimson Dragonet',   cat: 'creature',  base: 'dragon',    hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#fb923c', hover: true },
    emerald_dragon:   { label: 'Emerald Drake',      cat: 'creature',  base: 'm1:11',     hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '#4ade80' },
    frost_wyrm:       { label: 'Frost Wyrm',         cat: 'creature',  base: 'm2:0',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#38bdf8' },
    void_dragon:      { label: 'Astral Void Dragon', cat: 'creature',  base: 'm2:1',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#e879f9' },
    mushroom_beast:   { label: 'Mushroom Beast',     cat: 'creature',  base: 'mushroom',  hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '#22d3ee' },
    toxic_slime:      { label: 'Toxic Slime',        cat: 'creature',  base: 'm2:2',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#4ade80' },
    slime_king:       { label: 'Royal Slime King',   cat: 'creature',  base: 'm2:3',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#38bdf8' },

    bee_swarm:        { label: 'Cursed Bee Swarm',   cat: 'creature',  base: 'm2:4',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#facc15', hover: true },
    blood_bats:       { label: 'Vampire Bat Swarm',  cat: 'creature',  base: 'm2:5',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#a855f7', hover: true },
    giant_spider:     { label: 'Crypt Spider',       cat: 'creature',  base: 'm2:6',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '' },
    arcane_toad:      { label: 'Arcane Toad',        cat: 'creature',  base: 'm2:7',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '' },
    crystal_serpent:  { label: 'Crystal Serpent',    cat: 'creature',  base: 'm2:8',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#38bdf8' },
    moss_rhino:       { label: 'Mossy Spore Rhino',  cat: 'creature',  base: 'm2:9',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '' },
    wild_boar:        { label: 'Tusked Boar',        cat: 'creature',  base: 'm2:10',     hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '' },
    cave_bear:        { label: 'Runed Cave Bear',    cat: 'creature',  base: 'm2:11',     hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '' },
    spirit_stag:      { label: 'Spirit Stag',        cat: 'creature',  base: 'm3:0',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#5eead4' },
    mimic:            { label: 'Mimic Chest',        cat: 'creature',  base: 'm3:1',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#f59e0b' },

    eyeball_beholder: { label: 'Gaze Beholder',      cat: 'creature',  base: 'm3:2',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#a855f7', hover: true },
    crimson_demon:    { label: 'Crimson Demon',      cat: 'creature',  base: 'demon',     hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#f97316' },
    abyssal_lord:     { label: 'Abyssal Boss Lord',  cat: 'creature',  base: 'm3:3',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#e879f9' },
    imp:              { label: 'Chaos Imp',          cat: 'creature',  base: 'm3:4',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#ef4444', hover: true },
    succubus:         { label: 'Velvet Fiend',       cat: 'creature',  base: 'm3:5',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#ec4899' },
    seraph_angel:     { label: 'Radiant Seraph',     cat: 'creature',  base: 'm3:6',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'ally',    aura: '#fde047', hover: true },
    skeleton_warrior: { label: 'Skeleton Knight',    cat: 'creature',  base: 'm3:7',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '' },
    skeleton_mage:    { label: 'Bone Spellcaster',   cat: 'creature',  base: 'm3:8',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#38bdf8' },
    lich_king:        { label: 'Sovereign Lich',     cat: 'creature',  base: 'm3:9',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#c084fc' },
    ghost_phantom:    { label: 'Lantern Phantom',    cat: 'creature',  base: 'm3:10',     hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '#67e8f9', hover: true },

    banshee:          { label: 'Wailing Banshee',    cat: 'creature',  base: 'm3:11',     hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#e879f9', hover: true },
    stone_golem:      { label: 'Rune Stone Golem',   cat: 'creature',  base: 'm4:0',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '#38bdf8' },
    iron_automaton:   { label: 'Clockwork Automaton',cat: 'creature',  base: 'm4:1',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'police',  aura: '#fbbf24' },
    gargoyle:         { label: 'Spire Gargoyle',     cat: 'creature',  base: 'm4:2',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '' },
    orc_bruiser:      { label: 'Orc Enforcer',       cat: 'creature',  base: 'm4:3',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '' },
    troll:            { label: 'Bridge Troll',       cat: 'creature',  base: 'm4:4',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '' },
    minotaur:         { label: 'Labyrinth Minotaur', cat: 'creature',  base: 'm4:5',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '' },
    treant:           { label: 'Ancient Treant',     cat: 'creature',  base: 'm4:6',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'neutral', aura: '#4ade80' },
    kraken_spawn:     { label: 'Kraken Spawn',       cat: 'creature',  base: 'm4:7',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#a855f7' },
    void_horror:      { label: 'Eldritch Void Eye',  cat: 'creature',  base: 'm4:8',      hue: 0, sat: 100, br: 100, sizeMul: 1.00, align: 'enemy',   aura: '#e879f9', hover: true }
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
    if (/ship|galleon|pirate|harbor|dock/.test(blob)) return 'harbor';
    if (/volcano|lava|caldera|forge/.test(blob)) return 'volcano';
    if (/snow|ice|frost|glacier/.test(blob)) return 'snow';
    if (/void|astral|cosmic|portal/.test(blob)) return 'astral_nexus';
    if (/town|village|square|bazaar/.test(blob)) return 'village';
    if (/alley|street/.test(blob)) return 'alleyway';
    return 'tavern';
  }

  return { ENVIRONMENTS, ARCHETYPES, MAGIC_SCHOOLS, AURAS, resolveArchetype, resolveEnv };
})();
