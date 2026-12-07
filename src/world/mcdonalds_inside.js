// ============================================================================
// INTERIOR REALISTA DO McDONALD'S DA VILA ARENS (JUNDIAÍ)
// - 3 Totens de Autoatendimento iluminados
// - Balcão de Pedidos/Retirada com Atendente, 5 Telas de Menu e Cozinha aberta
//   (chapa, fritadeira, refrigerante e Máquina de Sorvete McFlurry!)
// - Salão com booths/sofás vermelhos, mesas com bandejas e lixeiras "OBRIGADO"
// ============================================================================

const mcdonaldsInsideGroup = new THREE.Group();
mcdonaldsInsideGroup.visible = false;
scene.add(mcdonaldsInsideGroup);

const mcdonaldsInsideObstacles = [];
let mcdonaldsCrewEntity = null;
const MCDONALDS_INSIDE_BOUNDS = { minX: -7.35, maxX: 7.35, minZ: -2.9, maxZ: 6.35 };
const MCDONALDS_EXIT_POS = new THREE.Vector3(0, 0, 6.35);
const MCDONALDS_COUNTER_POS = new THREE.Vector3(0.5, 0, -2.8);
const MCDONALDS_KIOSK_POS = new THREE.Vector3(-3.5, 0, 2.5);
const MCDONALDS_ICECREAM_POS = new THREE.Vector3(4.5, 0, -2.8);

(function buildMcDonaldsInterior() {
  const roomW = 16.0;
  const roomD = 14.0;
  const roomH = 4.3;

  // Textura de piso porcelanato moderno cinza-claro
  const flC = document.createElement("canvas");
  flC.width = 256;
  flC.height = 256;
  const fc = flC.getContext("2d");
  fc.fillStyle = "#e2e0dc";
  fc.fillRect(0, 0, 256, 256);
  fc.strokeStyle = "#c7c3bc";
  fc.lineWidth = 3;
  for (let i = 0; i <= 256; i += 64) {
    fc.beginPath(); fc.moveTo(i, 0); fc.lineTo(i, 256); fc.stroke();
    fc.beginPath(); fc.moveTo(0, i); fc.lineTo(256, i); fc.stroke();
  }
  const floorTex = new THREE.CanvasTexture(flC);
  floorTex.wrapS = THREE.RepeatWrapping;
  floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(6, 5);

  // Ripado de madeira quente
  const slC = document.createElement("canvas");
  slC.width = 256;
  slC.height = 256;
  const sc = slC.getContext("2d");
  sc.fillStyle = "#45230e";
  sc.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 16) {
    sc.fillStyle = x % 32 === 0 ? "#a15c24" : "#8c4c1b";
    sc.fillRect(x + 2, 0, 12, 256);
  }
  const slatTex = new THREE.CanvasTexture(slC);
  slatTex.wrapS = THREE.RepeatWrapping;
  slatTex.wrapT = THREE.RepeatWrapping;
  slatTex.repeat.set(4, 1);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x2c2e33, roughness: 0.8 });
  const warmWallMat = new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.85 });
  const woodSlatMat = new THREE.MeshStandardMaterial({ map: slatTex, roughness: 0.72 });
  const ceilMat = new THREE.MeshStandardMaterial({ color: 0x1f2126, roughness: 0.9 });
  const mcRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42 });
  const mcYellow = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.35, roughness: 0.3 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45, metalness: 0.35 });
  const inoxMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.78, roughness: 0.22 });
  const tableWoodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 });

  // Piso, teto e paredes
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.65 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), ceilMat);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.y = roomH;

  const wallN = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.24), wallMat);
  wallN.position.set(0, roomH * 0.5, -roomD * 0.5);
  const wallS = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.24), warmWallMat);
  wallS.position.set(0, roomH * 0.5, roomD * 0.5);
  const wallW = new THREE.Mesh(new THREE.BoxGeometry(0.24, roomH, roomD), warmWallMat);
  wallW.position.set(-roomW * 0.5, roomH * 0.5, 0);
  const wallE = new THREE.Mesh(new THREE.BoxGeometry(0.24, roomH, roomD), warmWallMat);
  wallE.position.set(roomW * 0.5, roomH * 0.5, 0);
  mcdonaldsInsideGroup.add(floor, ceil, wallN, wallS, wallW, wallE);

  // Painéis ripados de madeira decorativos nas paredes laterais + faixa amarela
  [-7.84, 7.84].forEach((wx) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.8, 9.0), woodSlatMat);
    panel.position.set(wx, 1.5, 0);
    mcdonaldsInsideGroup.add(panel);
  });

  // Porta de vidro dupla de saída na parede Sul (z = +6.85)
  const exitGlass = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 2.55, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.45, roughness: 0.1 })
  );
  exitGlass.position.set(0, 1.3, 6.84);
  const exitFrame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.7, 0.12), darkMetal);
  exitFrame.position.set(0, 1.35, 6.87);
  const exitSign = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.46, 0.08),
    new THREE.MeshBasicMaterial({ map: createWoodSignTexture("SAÍDA • PRAÇA VILA ARENS", "Aperte E para sair", "#b91c1c", "#facc15") })
  );
  exitSign.position.set(0, 2.95, 6.82);
  exitSign.rotation.y = Math.PI;
  const welcomeMat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.03, 1.0), new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.95 }));
  welcomeMat.position.set(0, 0.015, 6.1);
  mcdonaldsInsideGroup.add(exitFrame, exitGlass, exitSign, welcomeMat);

  // ================= BALCÃO DE PEDIDOS + 5 TELAS DE MENU + COZINHA ABERTA =================
  const counterFront = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.08, 0.95), woodSlatMat);
  counterFront.position.set(0.5, 0.54, -3.5);
  counterFront.castShadow = true;
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.09, 1.08), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 }));
  counterTop.position.set(0.5, 1.12, -3.5);
  const counterRedAccent = new THREE.Mesh(new THREE.BoxGeometry(11.65, 0.14, 0.98), mcRed);
  counterRedAccent.position.set(0.5, 0.95, -3.5);
  mcdonaldsInsideGroup.add(counterFront, counterTop, counterRedAccent);
  addObstacleBox(0.5, -3.5, 11.8, 1.15, mcdonaldsInsideObstacles);

  // Caixas registradoras + placa PEÇA AQUI / RETIRE AQUI
  [-1.8, 0.5, 2.8].forEach((cx) => {
    const posTerm = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.26), darkMetal);
    posTerm.position.set(cx, 1.33, -3.55);
    mcdonaldsInsideGroup.add(posTerm);
  });

  // 5 Telas digitais de cardápio iluminadas acima do balcão!
  const menuItems = [
    ["BIG MAC COMBO", "R$ 28,00 • +HP & Sanidade"],
    ["CHEDDAR McMELT", "R$ 22,00 • Molho Cheddar"],
    ["BATATA GRANDE", "R$ 11,00 • Crocante"],
    ["McFLURRY", "R$ 13,00 • Ovomaltine"],
    ["McDONALD'S", "Vila Arens • Jundiaí"],
  ];
  menuItems.forEach(([t1, t2], idx) => {
    const mx = -4.2 + idx * 2.35;
    const scrFrame = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.05, 0.1), darkMetal);
    scrFrame.position.set(mx, 3.15, -4.45);
    const scrFace = new THREE.Mesh(
      new THREE.PlaneGeometry(2.02, 0.92),
      new THREE.MeshBasicMaterial({ map: createWoodSignTexture(t1, t2, idx === 4 ? "#b91c1c" : "#18181b", "#facc15") })
    );
    scrFace.position.set(mx, 3.15, -4.39);
    mcdonaldsInsideGroup.add(scrFrame, scrFace);
  });

  // MENINO DE VÓ (MENINO DE VÓ) — Inspirado na foto real (pele clara/oliva quente, sobrancelhas marcadas,
  // sorriso tranquilo, cabelo curto escuro ondulado sob a touca protetora capilar + uniforme McDonald's!)
  const crew = new THREE.Group();
  crew.position.set(0.5, 0, -4.45);
  const cSkin = new THREE.MeshStandardMaterial({ color: 0xcfa07a, roughness: 0.56 });
  const cSkinShade = new THREE.MeshStandardMaterial({ color: 0xb6845e, roughness: 0.65 });
  const cHairDark = new THREE.MeshStandardMaterial({ color: 0x1f1b18, roughness: 0.85 });
  const cHairnetMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.8, transparent: true, opacity: 0.72 });
  const cHairnetRim = new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.85 });
  const cApronMat = new THREE.MeshStandardMaterial({ color: 0x111215, roughness: 0.72 });

  const cTorso = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.82, 0.34), darkMetal);
  cTorso.position.y = 1.32;
  const cCollar = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.14, 0.36), mcRed);
  cCollar.position.y = 1.66;
  const cNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.16, 10), cSkinShade);
  cNeck.position.y = 1.76;
  const cApron = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.76, 0.04), cApronMat);
  cApron.position.set(0, 1.15, 0.18);
  const cApronM = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.03), mcYellow);
  cApronM.position.set(0, 1.4, 0.2);

  [-0.4, 0.4].forEach((ax) => {
    const sl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.2), darkMetal);
    sl.position.set(ax, 1.54, 0.02);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.38, 0.15), cSkin);
    arm.position.set(ax, 1.24, 0.12);
    arm.rotation.x = -0.45;
    crew.add(sl, arm);
  });
  const fryBasket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.22), inoxMat);
  fryBasket.position.set(0.4, 1.12, 0.34);
  const friesInBask = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.06, 0.18), mcYellow);
  friesInBask.position.set(0.4, 1.19, 0.34);
  crew.add(fryBasket, friesInBask);

  // Cabeça expressiva com traços inspirados na foto real
  const cHead = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 0.45), cSkin);
  cHead.position.y = 2.0;
  [-0.24, 0.24].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.08), cSkinShade);
    ear.position.set(ex, 1.99, -0.02);
    crew.add(ear);
  });
  const cNose = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.09, 0.05), cSkinShade);
  cNose.position.set(0, 1.97, 0.24);
  const cSmile = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.026, 0.018), new THREE.MeshStandardMaterial({ color: 0x7c4330, roughness: 0.7 }));
  cSmile.position.set(0, 1.87, 0.232);
  cSmile.rotation.z = 0.06; // sorrisinho de canto tranquilo!
  [-0.1, 0.1].forEach((ex) => {
    const ew = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.05, 0.02), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
    ew.position.set(ex, 2.03, 0.228);
    const ep = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.042, 0.024), new THREE.MeshBasicMaterial({ color: 0x1a1410 }));
    ep.position.set(ex, 2.03, 0.232);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.028, 0.022), cHairDark);
    brow.position.set(ex, 2.095, 0.232);
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.018, 0.016), new THREE.MeshStandardMaterial({ color: 0xa67456, roughness: 0.9 }));
    bag.position.set(ex, 1.99, 0.227);
    crew.add(ew, ep, brow, bag);
  });

  // Cabelo curto escuro ondulado penteado pra trás visível sob a touca protetora capilar!
  const cHairUnder = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 0.47), cHairDark);
  cHairUnder.position.set(0, 2.22, -0.02);
  const cHairSideL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.28), cHairDark);
  cHairSideL.position.set(-0.23, 2.1, -0.06);
  const cHairSideR = cHairSideL.clone();
  cHairSideR.position.x = 0.23;
  const hairnetDome = new THREE.Mesh(new THREE.SphereGeometry(0.31, 14, 10), cHairnetMat);
  hairnetDome.scale.set(1.06, 0.7, 1.06);
  hairnetDome.position.set(0, 2.25, -0.02);
  const hairnetBand = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.055, 16), cHairnetRim);
  hairnetBand.position.set(0, 2.18, -0.01);
  crew.add(cTorso, cCollar, cNeck, cApron, cApronM, cHead, cNose, cSmile, cHairUnder, cHairSideL, cHairSideR, hairnetDome, hairnetBand);

  // Plaquinha de nome "Menino de Vó" acima da cabeça
  const fvNameC = document.createElement("canvas");
  fvNameC.width = 256;
  fvNameC.height = 64;
  const fvc = fvNameC.getContext("2d");
  fvc.fillStyle = "rgba(15,23,42,0.88)";
  fvc.beginPath();
  fvc.roundRect(14, 10, 228, 44, 14);
  fvc.fill();
  fvc.lineWidth = 3;
  fvc.strokeStyle = "#facc15";
  fvc.stroke();
  fvc.fillStyle = "#f8fafc";
  fvc.font = "bold 26px Inter, Arial, sans-serif";
  fvc.textAlign = "center";
  fvc.textBaseline = "middle";
  fvc.fillText("Menino de Vó", 128, 33);
  const fvTag = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(fvNameC), transparent: true, depthTest: false }));
  fvTag.scale.set(1.75, 0.44, 1);
  fvTag.position.set(0, 2.75, 0);
  fvTag.renderOrder = 20;
  crew.add(fvTag);
  mcdonaldsInsideGroup.add(crew);
  mcdonaldsCrewEntity = {
    id: "mcdonalds_crew",
    name: "Menino de Vó",
    mesh: crew,
    home: new THREE.Vector3(0.5, 0, -4.45),
    baseYaw: 0,
    blastVel: null,
    blastTimer: 0,
  };

  // PLACA "FUNCIONÁRIO DO MÊS" COM O NOVO RETRATO DO MENINO DE VÓ NA PAREDE!
  const eomC = document.createElement("canvas");
  eomC.width = 256;
  eomC.height = 320;
  const ec = eomC.getContext("2d");
  ec.fillStyle = "#fefce8";
  ec.fillRect(0, 0, 256, 320);
  ec.strokeStyle = "#ca8a04";
  ec.lineWidth = 14;
  ec.strokeRect(7, 7, 242, 306);
  ec.fillStyle = "#b91c1c";
  ec.fillRect(14, 14, 228, 56);
  ec.fillStyle = "#facc15";
  ec.font = "bold 20px Inter, Arial, sans-serif";
  ec.textAlign = "center";
  ec.fillText("★ FUNCIONÁRIO DO MÊS ★", 128, 48);
  // Fundo de foto de retrato
  const pGrad = ec.createLinearGradient(46, 84, 46, 226);
  pGrad.addColorStop(0, "#e2e8f0");
  pGrad.addColorStop(1, "#cbd5e1");
  ec.fillStyle = pGrad;
  ec.fillRect(46, 84, 164, 142);
  // Uniforme McDonald's + gola vermelha + M dourado
  ec.fillStyle = "#18181b";
  ec.fillRect(72, 180, 112, 46);
  ec.fillStyle = "#dc2626";
  ec.fillRect(92, 180, 72, 12);
  ec.fillStyle = "#facc15";
  ec.font = "bold 18px Georgia, serif";
  ec.fillText("M", 128, 214);
  // Pescoço e rosto (tom oliva-claro da foto, formato ovalado)
  ec.fillStyle = "#b6845e";
  ec.fillRect(114, 166, 28, 18);
  ec.fillStyle = "#cfa07a";
  ec.beginPath(); ec.ellipse(128, 142, 33, 38, 0, 0, Math.PI * 2); ec.fill();
  // Cabelo curto escuro ondulado nas têmporas e topo sob a touca
  ec.fillStyle = "#1f1b18";
  ec.beginPath(); ec.ellipse(128, 114, 34, 16, 0, Math.PI, 0); ec.fill();
  ec.fillRect(94, 114, 7, 22);
  ec.fillRect(155, 114, 7, 22);
  // Touca protetora capilar translúcida sobre o cabelo
  ec.fillStyle = "rgba(224, 242, 254, 0.72)";
  ec.beginPath(); ec.ellipse(128, 112, 37, 20, 0, Math.PI, 0); ec.fill();
  ec.strokeStyle = "#7dd3fc";
  ec.lineWidth = 3.5;
  ec.beginPath(); ec.moveTo(91, 114); ec.lineTo(165, 114); ec.stroke();
  // Sobrancelhas marcadas + olhos castanhos escuros + nariz + sorriso de canto!
  ec.fillStyle = "#1f1b18";
  ec.fillRect(106, 129, 16, 4);
  ec.fillRect(134, 129, 16, 4);
  ec.fillStyle = "#1a1410";
  ec.beginPath(); ec.arc(114, 140, 3.6, 0, Math.PI * 2); ec.fill();
  ec.beginPath(); ec.arc(142, 140, 3.6, 0, Math.PI * 2); ec.fill();
  ec.strokeStyle = "#9c6b4b";
  ec.lineWidth = 2;
  ec.beginPath(); ec.moveTo(128, 142); ec.lineTo(126, 152); ec.lineTo(132, 152); ec.stroke();
  ec.strokeStyle = "#6e3828";
  ec.lineWidth = 2.6;
  ec.beginPath(); ec.moveTo(116, 161); ec.quadraticCurveTo(129, 167, 142, 158); ec.stroke();
  // Nome e legenda
  ec.fillStyle = "#111827";
  ec.font = "bold 24px Inter, Arial, sans-serif";
  ec.fillText("MENINO DE VÓ", 128, 258);
  ec.fillStyle = "#475569";
  ec.font = "bold 14px Inter, Arial, sans-serif";
  ec.fillText("(Menino de Vó • Vila Arens)", 128, 282);
  ec.fillStyle = "#b91c1c";
  ec.font = "bold 13px Inter, Arial, sans-serif";
  ec.fillText("TCC + Vovó + Chapa 24h", 128, 302);

  const eomPlaque = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 1.55, 1.25),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(eomC) })
  );
  eomPlaque.position.set(-7.76, 2.25, -3.5);
  mcdonaldsInsideGroup.add(eomPlaque);

  // Cozinha atrás do balcão: Chapa Inox, Fritadeira de Batatas, Dispenser Refri e Máquina de Sorvete McFlurry!
  const kitchenBench = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.96, 1.2), inoxMat);
  kitchenBench.position.set(0.5, 0.48, -6.2);
  const fryHood = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.75, 1.35), inoxMat);
  fryHood.position.set(-1.2, 3.1, -6.15);
  const sodaMachine = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.05, 0.8), darkMetal);
  sodaMachine.position.set(2.8, 1.48, -6.15);
  // Máquina de Sorvete McFlurry (ao lado direito do balcão, x = 4.8!)
  const iceMachine = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.55, 0.85), inoxMat);
  iceMachine.position.set(4.8, 1.25, -4.65);
  const iceScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.66, 0.42),
    new THREE.MeshBasicMaterial({ map: createWoodSignTexture("McFLURRY", "FUNCIONANDO!", "#15803d", "#fef08a") })
  );
  iceScreen.position.set(4.8, 1.65, -4.21);
  mcdonaldsInsideGroup.add(kitchenBench, fryHood, sodaMachine, iceMachine, iceScreen);

  // ================= 3 TOTENS DE AUTOATENDIMENTO =================
  [-5.2, -3.5, -1.8].forEach((kx) => {
    const kBase = new THREE.Mesh(new THREE.BoxGeometry(0.72, 2.05, 0.42), darkMetal);
    kBase.position.set(kx, 1.025, 2.5);
    kBase.castShadow = true;
    const kScr = new THREE.Mesh(
      new THREE.PlaneGeometry(0.58, 1.02),
      new THREE.MeshBasicMaterial({ map: createWoodSignTexture("PEÇA AQUI", "Toque p/ pedir • McDonald's", "#b91c1c", "#facc15") })
    );
    kScr.position.set(kx, 1.35, 2.72);
    const kScrBack = kScr.clone();
    kScrBack.position.z = 2.28;
    kScrBack.rotation.y = Math.PI;
    mcdonaldsInsideGroup.add(kBase, kScr, kScrBack);
    addObstacleBox(kx, 2.5, 0.85, 0.58, mcdonaldsInsideObstacles);
  });

  // ================= SALÃO DE REFEIÇÕES: BOOTHS VERMELHOS, MESAS C/ BANDEJAS & LIXEIRAS "OBRIGADO" =================
  const addDiningBooth = (bx, bz) => {
    // Mesa
    const tTop = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 1.0), tableWoodMat);
    tTop.position.set(bx, 0.78, bz);
    const tLeg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.76, 0.22), darkMetal);
    tLeg.position.set(bx, 0.38, bz);
    // Bandeja com hambúrguer, batata e copo de refri
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.02, 0.4), darkMetal);
    tray.position.set(bx, 0.83, bz);
    const fries = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.07), mcRed);
    fries.position.set(bx - 0.14, 0.91, bz);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.16, 10), mcRed);
    cup.position.set(bx + 0.16, 0.92, bz - 0.05);
    const burger = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.07, 10), new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.75 }));
    burger.position.set(bx, 0.875, bz + 0.04);
    mcdonaldsInsideGroup.add(tTop, tLeg, tray, fries, cup, burger);

    // 2 bancos estofados vermelhos (Norte e Sul da mesa)
    [-0.95, 0.95].forEach((oz) => {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.45, 0.56), mcRed);
      seat.position.set(bx, 0.24, bz + oz);
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.72, 0.14), mcRed);
      back.position.set(bx, 0.72, bz + oz + (oz > 0 ? 0.24 : -0.24));
      mcdonaldsInsideGroup.add(seat, back);
    });
    addObstacleBox(bx, bz, 1.65, 2.65, mcdonaldsInsideObstacles);
  };

  addDiningBooth(5.6, 0.5);
  addDiningBooth(5.6, 4.2);
  addDiningBooth(-5.6, -0.5);

  // Lixeiras clássicas de bandeja "OBRIGADO"
  [[-6.8, 5.2], [6.8, -1.6]].forEach(([tx, tz]) => {
    const bin = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.15, 0.75), woodSlatMat);
    bin.position.set(tx, 0.575, tz);
    const binFlap = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.34),
      new THREE.MeshBasicMaterial({ map: createWoodSignTexture("OBRIGADO", "Jogue aqui", "#18181b", "#facc15") })
    );
    binFlap.position.set(tx, 0.85, tz + 0.39);
    mcdonaldsInsideGroup.add(bin, binFlap);
    addObstacleBox(tx, tz, 0.88, 0.88, mcdonaldsInsideObstacles);
  });

  // Luminárias pendentes + iluminação quente aconchegante
  [[-3.5, 0], [0, -1.5], [3.5, 1.5]].forEach(([lx, lz]) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.7, 6), darkMetal);
    cord.position.set(lx, 3.95, lz);
    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.26, 12),
      new THREE.MeshStandardMaterial({ color: 0x18181b, emissive: 0xfde68a, emissiveIntensity: 0.35 })
    );
    shade.position.set(lx, 3.55, lz);
    mcdonaldsInsideGroup.add(cord, shade);
  });

  const mcLight1 = new THREE.PointLight(0xfff4d6, 1.25, 22);
  mcLight1.position.set(0, 3.6, -1.5);
  const mcLight2 = new THREE.PointLight(0xffe8b6, 0.95, 18);
  mcLight2.position.set(0, 3.6, 3.2);
  mcdonaldsInsideGroup.add(mcLight1, mcLight2);
})();
