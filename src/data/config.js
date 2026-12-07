// Crop & Product Definitions (Alface principalmente + produtos do quintal — tempo maior para valorizar o Adubo do Kaio!)
const CROPS = {
  alface_crespa: {
    id: "alface_crespa",
    name: "Alface Crespa",
    emoji: "🥬",
    seedCost: 5,
    basePrice: 16,
    growTime: 42,
    color: 0x4ade80,
    leafColor: 0x22c55e,
    style: "lettuce_curly",
    plantable: true,
  },
  alface_americana: {
    id: "alface_americana",
    name: "Alface Americana",
    emoji: "🥗",
    seedCost: 10,
    basePrice: 30,
    growTime: 58,
    color: 0xa3e635,
    leafColor: 0x84cc16,
    style: "lettuce_round",
    plantable: true,
  },
  alface_roxa: {
    id: "alface_roxa",
    name: "Alface Roxa",
    emoji: "🟣",
    seedCost: 18,
    basePrice: 52,
    growTime: 75,
    color: 0xa855f7,
    leafColor: 0x7e22ce,
    style: "lettuce_purple",
    plantable: true,
  },
  tomate: {
    id: "tomate",
    name: "Tomate Cereja",
    emoji: "🍅",
    seedCost: 24,
    basePrice: 68,
    growTime: 85,
    color: 0xef4444,
    leafColor: 0x16a34a,
    style: "tomato",
    plantable: true,
  },
  cenoura: {
    id: "cenoura",
    name: "Cenoura",
    emoji: "🥕",
    seedCost: 16,
    basePrice: 42,
    growTime: 60,
    color: 0xf97316,
    leafColor: 0x15803d,
    style: "carrot",
    plantable: true,
  },
  morango: {
    id: "morango",
    name: "Morango",
    emoji: "🍓",
    seedCost: 32,
    basePrice: 92,
    growTime: 100,
    color: 0xf43f5e,
    leafColor: 0x15803d,
    style: "strawberry",
    plantable: true,
  },
  alface_guloso: {
    id: "alface_guloso",
    name: "Alface Guloso",
    emoji: "😋",
    seedCost: 65,
    basePrice: 185,
    growTime: 88,
    color: 0x10b981,
    leafColor: 0x047857,
    style: "lettuce_guloso",
    plantable: true,
  },
  alface_dourado: {
    id: "alface_dourado",
    name: "Alface Dourado",
    emoji: "✨",
    seedCost: 110,
    basePrice: 430,
    growTime: 115,
    color: 0xfef08a,
    leafColor: 0xeab308,
    style: "lettuce_gold",
    plantable: true,
  },
  milho: {
    id: "milho",
    name: "Milho",
    emoji: "🌽",
    seedCost: 14,
    basePrice: 38,
    growTime: 56,
    color: 0xfacc15,
    leafColor: 0x22c55e,
    style: "corn",
    plantable: true,
  },
  trigo: {
    id: "trigo",
    name: "Trigo",
    emoji: "🌾",
    seedCost: 18,
    basePrice: 48,
    growTime: 62,
    color: 0xf59e0b,
    leafColor: 0x84cc16,
    style: "wheat",
    plantable: true,
  },
  batata: {
    id: "batata",
    name: "Batata",
    emoji: "🥔",
    seedCost: 14,
    basePrice: 40,
    growTime: 54,
    color: 0xd4a373,
    leafColor: 0x22c55e,
    style: "potato",
    plantable: true,
  },
  ovo_caipira: {
    id: "ovo_caipira",
    name: "Ovo Caipira",
    emoji: "🥚",
    seedCost: 0,
    basePrice: 24,
    growTime: 0,
    color: 0xfef3c7,
    leafColor: 0xfde68a,
    style: "egg",
    plantable: false,
  },
  leite_fresco: {
    id: "leite_fresco",
    name: "Leite Fresco (Balde)",
    emoji: "🥛",
    seedCost: 0,
    basePrice: 195,
    growTime: 0,
    color: 0xf8fafc,
    leafColor: 0xe2e8f0,
    style: "animal",
    plantable: false,
  },
  la_ovelha: {
    id: "la_ovelha",
    name: "Lã de Ovelha",
    emoji: "🧶",
    seedCost: 0,
    basePrice: 145,
    growTime: 0,
    color: 0xf1f5f9,
    leafColor: 0xcbd5e1,
    style: "animal",
    plantable: false,
  },
  trufa_porco: {
    id: "trufa_porco",
    name: "Trufa da Roça",
    emoji: "🍄",
    seedCost: 0,
    basePrice: 210,
    growTime: 0,
    color: 0xa16207,
    leafColor: 0x713f12,
    style: "animal",
    plantable: false,
  },
  carne_vaca: {
    id: "carne_vaca",
    name: "Carne de Boi (Vaca)",
    emoji: "🥩",
    seedCost: 0,
    basePrice: 215,
    growTime: 0,
    color: 0xb91c1c,
    leafColor: 0xfecaca,
    style: "meat",
    plantable: false,
  },
  pao: {
    id: "pao",
    name: "Pão Caseiro",
    emoji: "🍞",
    seedCost: 0,
    basePrice: 195,
    growTime: 0,
    color: 0xd97706,
    leafColor: 0x92400e,
    style: "bread",
    plantable: false,
  },
  salada_macho: {
    id: "salada_macho",
    name: "Salada Gourmet do Macho",
    emoji: "🥗",
    seedCost: 0,
    basePrice: 185,
    growTime: 0,
    color: 0x4ade80,
    leafColor: 0x16a34a,
    style: "dish",
    plantable: false,
  },
  omelete_caipira: {
    id: "omelete_caipira",
    name: "Omelete Caipira",
    emoji: "🍳",
    seedCost: 0,
    basePrice: 160,
    growTime: 0,
    color: 0xfacc15,
    leafColor: 0xeab308,
    style: "dish",
    plantable: false,
  },
  vitamina_morango: {
    id: "vitamina_morango",
    name: "Vitamina de Morango",
    emoji: "🥤",
    seedCost: 0,
    basePrice: 420,
    growTime: 0,
    color: 0xf43f5e,
    leafColor: 0xfb7185,
    style: "dish",
    plantable: false,
  },
  risoto_trufa: {
    id: "risoto_trufa",
    name: "Risoto Fino de Trufa",
    emoji: "🍲",
    seedCost: 0,
    basePrice: 660,
    growTime: 0,
    color: 0xa855f7,
    leafColor: 0x7e22ce,
    style: "dish",
    plantable: false,
  },
  queijo_mineiro: {
    id: "queijo_mineiro",
    name: "Queijo Mineiro Artesanal",
    emoji: "🧀",
    seedCost: 0,
    basePrice: 390,
    growTime: 0,
    color: 0xfacc15,
    leafColor: 0xd97706,
    style: "dish",
    plantable: false,
    eatEffect: { hp: 100, energy: 90, insanityDelta: -10, msg: "Queijo mineiro da Queijaria! +100 HP + 90s Energia + -10% Insanidade!" },
  },
  espetinho_macho: {
    id: "espetinho_macho",
    name: "Espetinho do Macho",
    emoji: "🍢",
    seedCost: 0,
    basePrice: 580,
    growTime: 0,
    color: 0xb45309,
    leafColor: 0xef4444,
    style: "dish",
    plantable: false,
    eatEffect: { hp: 100, energy: 120, insanityDelta: -15, msg: "Espetinho na brasa! +100 HP + 120s Energia + -15% Insanidade!" },
  },
  churrasco_macho: {
    id: "churrasco_macho",
    name: "Churrasco Completo de Pau Arcado",
    emoji: "🥩",
    seedCost: 0,
    basePrice: 740,
    growTime: 0,
    color: 0x991b1b,
    leafColor: 0xf97316,
    style: "dish",
    plantable: false,
    eatEffect: { hp: 100, energy: 180, insanityDelta: -35, msg: "Churrasco completo! +100 HP + 180s Mega Energia + -35% Insanidade!" },
  },
  tilapia: {
    id: "tilapia",
    name: "Tilápia Caipira",
    emoji: "🐟",
    seedCost: 0,
    basePrice: 115,
    growTime: 0,
    color: 0x38bdf8,
    leafColor: 0x0284c7,
    style: "dish",
    plantable: false,
    eatEffect: { hp: 45, energy: 40, insanityDelta: 0, msg: "Tilápia fresquinha do lago! +45 HP + 40s Energia!" },
  },
  pacu: {
    id: "pacu",
    name: "Pacu do Lago",
    emoji: "🐠",
    seedCost: 0,
    basePrice: 210,
    growTime: 0,
    color: 0xf59e0b,
    leafColor: 0xb45309,
    style: "dish",
    plantable: false,
    eatEffect: { hp: 75, energy: 75, insanityDelta: -8, msg: "Pacu brabo do Lago de Pau Arcado! +75 HP + 75s Energia!" },
  },
  peixe_dourado: {
    id: "peixe_dourado",
    name: "Peixe Dourado Raro",
    emoji: "✨",
    seedCost: 0,
    basePrice: 480,
    growTime: 0,
    color: 0xfde047,
    leafColor: 0xeab308,
    style: "dish",
    plantable: false,
    eatEffect: { hp: 100, energy: 150, insanityDelta: -25, msg: "Peixe Dourado raríssimo! +100 HP + 150s Energia + -25% Insanidade!" },
  },
  bota_velha: {
    id: "bota_velha",
    name: "Bota Velha do Lago",
    emoji: "🥾",
    seedCost: 0,
    basePrice: 15,
    growTime: 0,
    color: 0x57534e,
    leafColor: 0x292524,
    style: "animal",
    plantable: false,
  },
};

const KITCHEN_RECIPES = [
  {
    id: "pao",
    emoji: "🍞",
    name: "Pão Caseiro Quentinho",
    req: { trigo: 3 },
    reqLabel: "3x Trigo 🌾",
    eatEffect: { hp: 55, energy: 50, insanityDelta: -5, msg: "Pão caseiro quentinho! +55 HP + 50s de Energia!" },
  },
  {
    id: "salada_macho",
    emoji: "🥗",
    name: "Salada Gourmet do Macho",
    req: { alface_crespa: 2, tomate: 1 },
    reqLabel: "2x Alface Crespa 🥬 + 1x Tomate 🍅",
    eatEffect: { hp: 100, energy: 70, insanityDelta: 0, msg: "Vida cheia + 70s de Energia!" },
  },
  {
    id: "omelete_caipira",
    emoji: "🍳",
    name: "Omelete Caipira de Pau Arcado",
    req: { ovo_caipira: 2, alface_americana: 1 },
    reqLabel: "2x Ovo Caipira 🥚 + 1x Alface Americana 🥗",
    eatEffect: { hp: 100, energy: 85, insanityDelta: -5, msg: "Vida cheia + 85s de Energia + -5% Insanidade!" },
  },
  {
    id: "vitamina_morango",
    emoji: "🥤",
    name: "Vitamina de Morango c/ Leite",
    req: { morango: 1, leite_fresco: 1 },
    reqLabel: "1x Morango 🍓 + 1x Leite Fresco 🥛",
    eatEffect: { hp: 100, energy: 105, insanityDelta: -15, msg: "+105s de Energia + -15% Insanidade!" },
  },
  {
    id: "risoto_trufa",
    emoji: "🍲",
    name: "Risoto Fino de Trufa & Alface Roxa",
    req: { alface_roxa: 1, trufa_porco: 1, leite_fresco: 1 },
    reqLabel: "1x Alface Roxa 🟣 + 1x Trufa 🍄 + 1x Leite 🥛",
    eatEffect: { hp: 100, energy: 140, insanityDelta: -25, msg: "+140s Mega Energia + -25% Insanidade!" },
  },
];


const GRILL_RECIPES = [
  {
    id: "espetinho_macho",
    emoji: "🍢",
    name: "Espetinho do Macho",
    req: { leite_fresco: 1, tomate: 2, milho: 2 },
    reqLabel: "1x Leite Fresco 🥛 + 2x Tomate 🍅 + 2x Milho 🌽",
    eatEffect: CROPS.espetinho_macho.eatEffect,
  },
  {
    id: "churrasco_macho",
    emoji: "🥩",
    name: "Churrasco Completo de Pau Arcado",
    req: { pao: 1, cenoura: 2, trufa_porco: 1 },
    reqLabel: "1x Pão Caseiro 🍞 + 2x Cenoura 🥕 + 1x Trufa Negra 🍄",
    eatEffect: CROPS.churrasco_macho.eatEffect,
  },
];

// Estruturas exclusivas compráveis em cada Terreno desbloqueado (sem inutilizar nenhum NPC!)
const HORSE_CATALOG = [
  {
    id: "alazao",
    name: "Pé de Pano",
    breed: "Alazão",
    emoji: "🐎",
    cost: 1600,
    speedBoost: 1.42,
    coatColor: 0x8b4513,
    maneColor: 0x2b170a,
    sockColor: 0xf5f5f4,
    stallX: -50.6,
    stallZ: -26.2,
    desc: "+42% velocidade",
  },
  {
    id: "tordilho",
    name: "Relâmpago",
    breed: "Tordilho",
    emoji: "🐴",
    cost: 2100,
    speedBoost: 1.48,
    coatColor: 0xe7e5e4,
    maneColor: 0x94a3b8,
    sockColor: 0x57534e,
    stallX: -47.3,
    stallZ: -26.2,
    desc: "+48% velocidade",
  },
  {
    id: "negro",
    name: "Trovão",
    breed: "Mangalarga",
    emoji: "🏇",
    cost: 2600,
    speedBoost: 1.54,
    coatColor: 0x1c1917,
    maneColor: 0x09090b,
    sockColor: 0xd6d3d1,
    stallX: -43.9,
    stallZ: -26.2,
    desc: "+54% velocidade",
  },
  {
    id: "caramelo",
    name: "Caramelo",
    breed: "Quarto de Milha",
    emoji: "🐎",
    cost: 3200,
    speedBoost: 1.58,
    coatColor: 0xd97706,
    maneColor: 0xfef3c7,
    sockColor: 0xfef3c7,
    stallX: -40.6,
    stallZ: -26.2,
    desc: "+58% velocidade",
  },
];

const LAND_STRUCTURES = {
  estufa: {
    id: "estufa",
    landReq: 1,
    zoneName: "Pasto Oeste",
    emoji: "🏡",
    name: "Estufa de Vidro",
    cost: 1800,
    x: -48.4,
    z: 13.0,
    interactDist: 4.5,
    desc: "+25% crescimento e 2x umidade na horta.",
  },
  queijaria: {
    id: "queijaria",
    landReq: 1,
    zoneName: "Pasto Oeste",
    emoji: "🧀",
    name: "Queijaria Caipira",
    cost: 2200,
    x: -48.4,
    z: 21.4,
    interactDist: 4.2,
    desc: "1x Leite → 1x Queijo Mineiro (~R$ 390).",
  },
  moinho: {
    id: "moinho",
    landReq: 1,
    zoneName: "Pasto Oeste",
    emoji: "🌬️",
    name: "Moinho de Trigo",
    cost: 1950,
    x: -36.8,
    z: 21.6,
    interactDist: 4.2,
    desc: "2x Trigo → 1x Pão Caseiro em lote.",
  },
  feirinha: {
    id: "feirinha",
    landReq: 2,
    zoneName: "Fazenda Leste",
    emoji: "🧺",
    name: "Feirinha do Quintal",
    cost: 2800,
    x: 48.0,
    z: 18.2,
    interactDist: 4.2,
    desc: "Renda diária passiva + venda rápida (80%).",
  },
  churrasqueira: {
    id: "churrasqueira",
    landReq: 2,
    zoneName: "Fazenda Leste",
    emoji: "🍖",
    name: "Churrasqueira Caipira",
    cost: 2400,
    x: 44.0,
    z: -22.5,
    interactDist: 4.0,
    desc: "Assa Espetinho e Churrasco Completo.",
  },
  pesca: {
    id: "pesca",
    landReq: 2,
    zoneName: "Fazenda Leste",
    emoji: "🎣",
    name: "Deck de Pesca do Lago",
    cost: 3200,
    x: 50.6,
    z: -10.8,
    interactDist: 4.4,
    desc: "Pesque Tilápia, Pacu e Peixe Dourado no lago.",
  },
};
const LAND_STRUCTURE_KEYS = Object.keys(LAND_STRUCTURES);

const SEED_KEYS = [
  "alface_crespa",
  "alface_americana",
  "alface_roxa",
  "tomate",
  "cenoura",
  "morango",
  "alface_guloso",
  "alface_dourado",
  "milho",
  "trigo",
  "batata",
];
const CROP_KEYS = Object.keys(CROPS);

const STATION_TOOLS = {
  balde: {
    id: "balde",
    name: "Balde Vazio",
    emoji: "🪣",
    cost: 35,
    stackable: true,
    desc: "Necessário para tirar leite das vacas e vender o balde de leite no Terminal CLP!",
  },
  tesoura: {
    id: "tesoura",
    name: "Tesoura de Tosa",
    emoji: "✂️",
    cost: 260,
    stackable: false,
    desc: "Ferramenta permanente para cortar lã das ovelhas (elas ficam tosquiadas!).",
  },
};

// Catálogo de Enxadas Especiais (disponível na Loja da Estação CLP!)
const HOES = {
  comum: {
    id: "comum",
    name: "Enxada Comum",
    shortName: "Enxada",
    emoji: "⛏️",
    cost: 0,
    damage: 15,
    knockback: 2.8,
    bladeColor: 0x94a3b8,
    emissive: 0x000000,
    emissiveIntensity: 0,
    effectDesc: "15 de dano • Ara 1 canteiro",
  },
  fogo: {
    id: "fogo",
    name: "Enxada de Fogo",
    shortName: "Enxada Fogo",
    emoji: "🔥",
    cost: 320,
    damage: 24,
    knockback: 3.1,
    burnDamage: 11,
    bladeColor: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 0.75,
    effectDesc: "24 de dano + Queimadura (+11 dano) • Ara 1 vizinho grátis!",
  },
  gelo: {
    id: "gelo",
    name: "Enxada de Gelo",
    shortName: "Enxada Gelo",
    emoji: "❄️",
    cost: 480,
    damage: 21,
    knockback: 3.0,
    slowDuration: 4.5,
    bladeColor: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.7,
    effectDesc: "21 de dano + Congela/desacelera em 60% • Canteiro já nasce úmido!",
  },
  relampago: {
    id: "relampago",
    name: "Enxada Relâmpago",
    shortName: "Enxada Raio",
    emoji: "⚡",
    cost: 750,
    damage: 33,
    knockback: 4.8,
    speedBoost: 1.22,
    bladeColor: 0xfacc15,
    emissive: 0xeab308,
    emissiveIntensity: 0.85,
    effectDesc: "33 de dano + Empurrão duplo • +22% velocidade andando enquanto segura!",
  },
  diamante: {
    id: "diamante",
    name: "Enxada de Diamante",
    shortName: "Enxada Diam.",
    emoji: "💎",
    cost: 1400,
    damage: 45,
    knockback: 4.2,
    aoeTill: true,
    doubleBonus: 0.25,
    bladeColor: 0x67e8f9,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.9,
    effectDesc: "45 de dano • Ara em área 3x3 + +25% colheita dupla!",
  },
};
const HOE_KEYS = Object.keys(HOES);

// Catálogo de Armaduras estilo Minecraft (4 slots: Capacete, Peitoral, Calça, Botas -> aumentam Vida Máxima!)
const ARMOR_SLOTS = [
  { key: "head", label: "Capacete", emoji: "🪖" },
  { key: "chest", label: "Peitoral", emoji: "🛡️" },
  { key: "legs", label: "Calça", emoji: "👖" },
  { key: "boots", label: "Botas", emoji: "🥾" },
];

const ARMOR_TIERS = [
  { id: "couro", name: "Couro", emoji: "🟫", color: 0x8b4513, accent: 0x5c2e0e, metalness: 0.08, roughness: 0.88, emissive: 0x000000, emissiveIntensity: 0 },
  { id: "ferro", name: "Ferro", emoji: "⬜", color: 0xcbd5e1, accent: 0x64748b, metalness: 0.72, roughness: 0.3, emissive: 0x000000, emissiveIntensity: 0 },
  { id: "ouro", name: "Ouro", emoji: "🟨", color: 0xfacc15, accent: 0xb45309, metalness: 0.78, roughness: 0.24, emissive: 0xca8a04, emissiveIntensity: 0.16 },
  { id: "diamante", name: "Diamante", emoji: "💎", color: 0x38bdf8, accent: 0x0284c7, metalness: 0.62, roughness: 0.2, emissive: 0x0284c7, emissiveIntensity: 0.35 },
];

const ARMOR_CATALOG = {
  // COURO (+55 HP set completo)
  armor_couro_head:  { id: "armor_couro_head",  tier: "couro", slot: "head",  name: "Capacete de Couro",  shortName: "Cap. Couro",  emoji: "🪖", subEmoji: "🟫", cost: 140,  hpBonus: 10 },
  armor_couro_chest: { id: "armor_couro_chest", tier: "couro", slot: "chest", name: "Peitoral de Couro",  shortName: "Peit. Couro", emoji: "🛡️", subEmoji: "🟫", cost: 220,  hpBonus: 20 },
  armor_couro_legs:  { id: "armor_couro_legs",  tier: "couro", slot: "legs",  name: "Calça de Couro",     shortName: "Cal. Couro",  emoji: "👖", subEmoji: "🟫", cost: 180,  hpBonus: 15 },
  armor_couro_boots: { id: "armor_couro_boots", tier: "couro", slot: "boots", name: "Botas de Couro",     shortName: "Bot. Couro",  emoji: "🥾", subEmoji: "🟫", cost: 120,  hpBonus: 10 },
  // FERRO (+110 HP set completo)
  armor_ferro_head:  { id: "armor_ferro_head",  tier: "ferro", slot: "head",  name: "Capacete de Ferro",  shortName: "Cap. Ferro",  emoji: "🪖", subEmoji: "⬜", cost: 380,  hpBonus: 20 },
  armor_ferro_chest: { id: "armor_ferro_chest", tier: "ferro", slot: "chest", name: "Peitoral de Ferro",  shortName: "Peit. Ferro", emoji: "🛡️", subEmoji: "⬜", cost: 580,  hpBonus: 40 },
  armor_ferro_legs:  { id: "armor_ferro_legs",  tier: "ferro", slot: "legs",  name: "Calça de Ferro",     shortName: "Cal. Ferro",  emoji: "👖", subEmoji: "⬜", cost: 480,  hpBonus: 30 },
  armor_ferro_boots: { id: "armor_ferro_boots", tier: "ferro", slot: "boots", name: "Botas de Ferro",     shortName: "Bot. Ferro",  emoji: "🥾", subEmoji: "⬜", cost: 320,  hpBonus: 20 },
  // OURO (+185 HP set completo)
  armor_ouro_head:   { id: "armor_ouro_head",   tier: "ouro",  slot: "head",  name: "Capacete de Ouro",   shortName: "Cap. Ouro",   emoji: "🪖", subEmoji: "🟨", cost: 750,  hpBonus: 35 },
  armor_ouro_chest:  { id: "armor_ouro_chest",  tier: "ouro",  slot: "chest", name: "Peitoral de Ouro",   shortName: "Peit. Ouro",  emoji: "🛡️", subEmoji: "🟨", cost: 1150, hpBonus: 65 },
  armor_ouro_legs:   { id: "armor_ouro_legs",   tier: "ouro",  slot: "legs",  name: "Calça de Ouro",      shortName: "Cal. Ouro",   emoji: "👖", subEmoji: "🟨", cost: 950,  hpBonus: 50 },
  armor_ouro_boots:  { id: "armor_ouro_boots",  tier: "ouro",  slot: "boots", name: "Botas de Ouro",      shortName: "Bot. Ouro",   emoji: "🥾", subEmoji: "🟨", cost: 650,  hpBonus: 35 },
  // DIAMANTE (+295 HP set completo -> 395 HP total!)
  armor_diamante_head:  { id: "armor_diamante_head",  tier: "diamante", slot: "head",  name: "Capacete de Diamante", shortName: "Cap. Diam.",  emoji: "🪖", subEmoji: "💎", cost: 1500, hpBonus: 55 },
  armor_diamante_chest: { id: "armor_diamante_chest", tier: "diamante", slot: "chest", name: "Peitoral de Diamante", shortName: "Peit. Diam.", emoji: "🛡️", subEmoji: "💎", cost: 2300, hpBonus: 105 },
  armor_diamante_legs:  { id: "armor_diamante_legs",  tier: "diamante", slot: "legs",  name: "Calça de Diamante",    shortName: "Cal. Diam.",  emoji: "👖", subEmoji: "💎", cost: 1900, hpBonus: 80 },
  armor_diamante_boots: { id: "armor_diamante_boots", tier: "diamante", slot: "boots", name: "Botas de Diamante",    shortName: "Bot. Diam.",  emoji: "🥾", subEmoji: "💎", cost: 1300, hpBonus: 55 },
};
const ARMOR_KEYS = Object.keys(ARMOR_CATALOG);


// Catálogo de Animais da Fazenda (Vacas, Ovelhas, Porcos)
const ANIMAL_TYPES = {
  cow: {
    type: "cow",
    label: "Vaca Leiteira",
    emoji: "🐄",
    cost: 520,
    maxHp: 100,
    productId: "leite_fresco",
    breedCrop: "trigo",
    actionText: "Tirar Leite (c/ Balde) 🥛",
    names: ["Mimosa", "Estrela", "Malhada", "Pintada", "Bela", "Aurora"],
  },
  sheep: {
    type: "sheep",
    label: "Ovelha",
    emoji: "🐑",
    cost: 420,
    maxHp: 75,
    productId: "la_ovelha",
    breedCrop: "trigo",
    actionText: "Cortar Lã (c/ Tesoura) ✂️",
    names: ["Nuvem", "Algodão", "Fofinha", "Neve", "Branca", "Lãzinha"],
  },
  pig: {
    type: "pig",
    label: "Porco Caipira",
    emoji: "🐷",
    cost: 600,
    maxHp: 90,
    productId: "trufa_porco",
    breedCrop: "cenoura",
    actionText: "Recolher Trufa da Roça 🍄",
    names: ["Torresmo", "Bacon", "Pipo", "Roncador", "Gorducho", "Bolinha"],
  },
  bull: {
    type: "bull",
    label: "Boi de Corte",
    emoji: "🐂",
    cost: 620,
    maxHp: 120,
    productId: "carne_vaca",
    breedCrop: "trigo",
    noPassiveProduct: true,
    actionText: "Abater c/ Enxada/Escopeta/Bomba p/ Carne 🥩",
    names: ["Nelore", "Bandido", "Picanha", "Touro", "Bruto", "Caramelo"],
  },
};
const ALL_TITLES = ["Estudante ETEC", "PAC", "Homem Guloso", "Airfryer", "Macho"];
const STORAGE_KEY = "macho_horta_3d_save_v2";
const WORK_END_MINUTES = 19 * 60; // Depois das 19:00 (7 da noite) não pode mais trabalhar!

// Calendário Rural (Dia 1 = Segunda-feira, 01 de Março, Ano 1)
const WEEKDAYS_FULL = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];
const WEEKDAYS_SHORT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MONTHS_INFO = [
  { name: "Março", short: "Mar", days: 31 },
  { name: "Abril", short: "Abr", days: 30 },
  { name: "Maio", short: "Mai", days: 31 },
  { name: "Junho", short: "Jun", days: 30 },
  { name: "Julho", short: "Jul", days: 31 },
  { name: "Agosto", short: "Ago", days: 31 },
  { name: "Setembro", short: "Set", days: 30 },
  { name: "Outubro", short: "Out", days: 31 },
  { name: "Novembro", short: "Nov", days: 30 },
  { name: "Dezembro", short: "Dez", days: 31 },
  { name: "Janeiro", short: "Jan", days: 31 },
  { name: "Fevereiro", short: "Fev", days: 28 },
];

function getCalendarInfo(dayNum) {
  const zeroIdx = Math.max(0, Math.floor(dayNum) - 1);
  // Dia 1 = Segunda (1)
  const dayOfWeek = (1 + zeroIdx) % 7;
  let rem = zeroIdx;
  let monthCursor = 0;
  let year = 1;
  while (rem >= MONTHS_INFO[monthCursor].days) {
    rem -= MONTHS_INFO[monthCursor].days;
    monthCursor++;
    if (monthCursor >= MONTHS_INFO.length) {
      monthCursor = 0;
      year++;
    }
  }
  const month = MONTHS_INFO[monthCursor];
  const dayOfMonth = rem + 1;
  const firstDayOfMonthWeek = (dayOfWeek - (dayOfMonth - 1) % 7 + 7) % 7;
  const scheduleType = dayOfWeek === 0 ? "sunday" : dayOfWeek === 6 ? "saturday" : "weekday";
  const scheduleLabel =
    scheduleType === "weekday" ? "Dias Úteis" : scheduleType === "saturday" ? "Sábados" : "Domingos e Feriados";

  return {
    dayNum,
    dayOfWeek,
    weekdayFull: WEEKDAYS_FULL[dayOfWeek],
    weekdayShort: WEEKDAYS_SHORT[dayOfWeek],
    dayOfMonth,
    monthName: month.name,
    monthShort: month.short,
    daysInMonth: month.days,
    firstDayOfMonthWeek,
    year,
    scheduleType,
    scheduleLabel,
    isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
  };
}

// Horários Oficiais Linha 402 (Pau Arcado ↔ Terminal Central) — Fonte: JundMob
const BUS_402_RAW = {
  weekday: {
    terminal: [
      "03:50", "05:00", "05:30", "06:20", "07:00", "07:40", "08:20", "09:50",
      "10:40", "12:00", "12:50", "14:00", "15:30", "17:00", "18:40", "20:05",
      "21:30", "22:50", "00:00",
    ],
    pauArcado: [
      "04:20", "05:40", "06:10", "07:00", "07:40", "08:20", "09:00", "10:30",
      "11:20", "12:40", "13:25", "14:40", "16:10", "17:45", "19:20", "20:45",
      "22:10", "23:30",
    ],
  },
  saturday: {
    terminal: [
      "03:50", "05:00", "06:10", "07:20", "08:30", "10:35", "11:45", "13:10",
      "14:25", "15:40", "16:50", "18:00", "20:10", "22:25", "00:00",
    ],
    pauArcado: [
      "04:30", "05:40", "06:50", "08:00", "09:10", "11:15", "12:30", "13:55",
      "15:10", "16:20", "17:30", "18:40", "20:50", "23:05",
    ],
  },
  sunday: {
    terminal: [
      "03:50", "05:00", "06:10", "07:20", "08:30", "10:35", "11:45", "13:10",
      "14:25", "15:40", "16:50", "18:00", "20:10", "22:25", "00:00",
    ],
    pauArcado: [
      "04:30", "05:40", "06:50", "08:00", "09:10", "11:15", "12:30", "13:55",
      "15:10", "16:20", "17:30", "18:40", "20:50", "23:05",
    ],
  },
};

function parseHHMM(str) {
  const [h, m] = str.split(":").map(Number);
  return h === 0 && m === 0 ? 24 * 60 : h * 60 + m;
}

function formatHHMM(totalMin) {
  const norm = ((Math.floor(totalMin) % 1440) + 1440) % 1440;
  const hh = String(Math.floor(norm / 60)).padStart(2, "0");
  const mm = String(norm % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

// Janela de embarque do ônibus no ponto: de -3 min até +17 min do horário programado
const BUS_BOARD_BEFORE = 3;
const BUS_BOARD_AFTER = 17;

function getBus402Status(direction, dayNum = state.day, nowMin = state.dayMinutes) {
  const cal = getCalendarInfo(dayNum);
  const rawList = BUS_402_RAW[cal.scheduleType][direction] || [];
  let activeTime = null;
  let nextTime = null;
  let minsUntilNext = Infinity;

  for (const label of rawList) {
    const dep = parseHHMM(label);
    const isMidnightWrap = dep === 24 * 60 && nowMin <= BUS_BOARD_AFTER;
    if ((nowMin >= dep - BUS_BOARD_BEFORE && nowMin <= dep + BUS_BOARD_AFTER) || isMidnightWrap) {
      activeTime = label;
    }
    if (dep > nowMin && dep - nowMin < minsUntilNext) {
      minsUntilNext = dep - nowMin;
      nextTime = label;
    }
  }

  return {
    cal,
    rawList,
    available: !state.isRainy && activeTime !== null,
    activeTime,
    nextTime,
    minsUntilNext: Number.isFinite(minsUntilNext) ? Math.ceil(minsUntilNext) : null,
  };
}

function isAfterWorkHours() {
  return state.dayMinutes >= WORK_END_MINUTES || state.dayMinutes < 6 * 60;
}

function formatBRL(value) {
  return `R$ ${value.toFixed(2).replace(".", ",")}`;
}

