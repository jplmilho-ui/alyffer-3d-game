// ============================================================================
// INTERIOR DO SOBRADO EM FRENTE À ETECAMP — CASA DO MONARK & MAUHE
// - Sala aconchegante com sofá, TV exibindo Mortal Kombat (assets/mk_screen.webp)
//   e Xbox Series X na estante
// - Monark e Mauhe sentados no sofá jogando com controles na mão
// ============================================================================

const monarkHouseGroup = new THREE.Group();
monarkHouseGroup.visible = false;
scene.add(monarkHouseGroup);

const monarkHouseObstacles = [];
const monarkHouseNpcs = [];
const MONARK_HOUSE_BOUNDS = { minX: -5.85, maxX: 5.85, minZ: -4.25, maxZ: 4.35 };
const MONARK_HOUSE_GATE_POS = new THREE.Vector3(-4.02, 0, 34.1);
const MONARK_HOUSE_EXIT_POS = new THREE.Vector3(0, 0, 4.35);
const MONARK_POS = new THREE.Vector3(-1.12, 0, 0.92);
const MAUHE_POS = new THREE.Vector3(1.12, 0, 0.92);
const MONARK_TV_POS = new THREE.Vector3(0, 0, -3.55);

const monarkHouseAnim = {
  monarkArms: [],
  mauheArms: [],
  monarkHead: null,
  mauheHead: null,
  tvLight: null,
  xboxLed: null,
};

function createMonarkHouseNameSprite(labelText, accentHex = "#facc15") {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "rgba(15, 23, 42, 0.86)";
  ctx.beginPath();
  ctx.roundRect(16, 10, 224, 44, 14);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = accentHex;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 28px Inter, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(labelText, 128, 33);

  const tex = new THREE.CanvasTexture(c);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.scale.set(1.65, 0.42, 1);
  sp.renderOrder = 20;
  return sp;
}

function createMonarkHousePosterTex(title, subtitle, bg, accent) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 320);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 236, 300);
  ctx.fillStyle = accent;
  ctx.font = "bold 28px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(title, 128, 120);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 18px Inter, sans-serif";
  ctx.fillText(subtitle, 128, 175);
  return new THREE.CanvasTexture(c);
}

function createMkFallbackTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 288;
  const ctx = c.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 512, 288);
  grad.addColorStop(0, "#1c1917");
  grad.addColorStop(0.5, "#7c2d12");
  grad.addColorStop(1, "#0f172a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 288);

  // Barras de vida estilo Mortal Kombat
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(28, 22, 190, 18);
  ctx.fillStyle = "#22c55e";
  ctx.fillRect(28, 22, 130, 18);
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(294, 22, 190, 18);
  ctx.fillStyle = "#22c55e";
  ctx.fillRect(344, 22, 140, 18);

  // Brilho de golpe especial no centro
  const rad = ctx.createRadialGradient(256, 150, 10, 256, 150, 95);
  rad.addColorStop(0, "rgba(224, 242, 254, 0.95)");
  rad.addColorStop(0.5, "rgba(56, 189, 248, 0.55)");
  rad.addColorStop(1, "rgba(56, 189, 248, 0)");
  ctx.fillStyle = rad;
  ctx.fillRect(140, 50, 232, 200);

  ctx.fillStyle = "#facc15";
  ctx.font = "bold 34px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("MORTAL KOMBAT", 256, 256);

  return new THREE.CanvasTexture(c);
}

function createXboxControllerMesh() {
  const ctrl = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45, metalness: 0.15 });
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.6 });
  const guideMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const btnA = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  const btnB = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const btnX = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
  const btnY = new THREE.MeshBasicMaterial({ color: 0xeab308 });

  const center = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.14), bodyMat);
  const gripL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.055, 0.16), gripMat);
  gripL.position.set(-0.11, -0.01, 0.04);
  gripL.rotation.y = 0.28;
  const gripR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.055, 0.16), gripMat);
  gripR.position.set(0.11, -0.01, 0.04);
  gripR.rotation.y = -0.28;

  const guide = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.015, 10), guideMat);
  guide.position.set(0, 0.032, -0.025);

  const stickL = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.025, 8), gripMat);
  stickL.position.set(-0.075, 0.038, -0.01);
  const stickR = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.025, 8), gripMat);
  stickR.position.set(0.04, 0.038, 0.025);

  const bA = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.012, 0.016), btnA);
  bA.position.set(0.08, 0.032, 0.01);
  const bB = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.012, 0.016), btnB);
  bB.position.set(0.10, 0.032, -0.008);
  const bX = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.012, 0.016), btnX);
  bX.position.set(0.06, 0.032, -0.008);
  const bY = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.012, 0.016), btnY);
  bY.position.set(0.08, 0.032, -0.026);

  ctrl.add(center, gripL, gripR, guide, stickL, stickR, bA, bB, bX, bY);
  return ctrl;
}

function buildSeatedGamer({
  name,
  skinHex,
  shirtHex,
  pantsHex,
  shoeHex,
  hairHex,
  isShorts = false,
  longHair = false,
  topete = false,
  roundGlasses = false,
  mustacheAndLightBeard = false,
  rightArmDoubleBandTattoo = false,
  accentHex = "#facc15",
}) {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.58 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.72 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsHex, roughness: 0.78 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: shoeHex, roughness: 0.55 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.85 });
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });

  // Tronco sentado sobre o assento do sofá (assento em y = 0.54)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.74, 0.34), shirtMat);
  torso.position.set(0, 0.94, 0.04);
  torso.castShadow = true;
  g.add(torso);

  // Quadril + Coxas (horizontais para frente, +Z local)
  const hip = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.36), pantsMat);
  hip.position.set(0, 0.57, 0.08);
  g.add(hip);

  [-0.17, 0.17].forEach((lx) => {
    const thighLen = isShorts ? 0.38 : 0.48;
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, thighLen), pantsMat);
    thigh.position.set(lx, 0.57, 0.18 + thighLen * 0.5);
    thigh.castShadow = true;
    g.add(thigh);

    if (isShorts) {
      // Joelho/coxa exposta para shorts
      const knee = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.18, 0.16), skinMat);
      knee.position.set(lx, 0.56, 0.58);
      g.add(knee);
    }

    // Canela descendo até o tapete
    const calfMat = isShorts ? skinMat : pantsMat;
    const calf = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.44, 0.2), calfMat);
    calf.position.set(lx, 0.32, 0.62);
    calf.castShadow = true;
    g.add(calf);

    // Sapato / Tênis
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.13, 0.34), shoeMat);
    shoe.position.set(lx, 0.08, 0.68);
    shoe.castShadow = true;
    g.add(shoe);

    if (isShorts) {
      // Sola fina esportiva de tênis
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.035, 0.35), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 }));
      sole.position.set(lx, 0.02, 0.68);
      g.add(sole);
    }
  });

  // Cabeça
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.56, 0.06);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.18), skinMat);
  neck.position.set(0, -0.22, 0);
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  // Olhos
  [-0.1, 0.1].forEach((ex) => {
    const ew = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.055, 0.02), eyeWhiteMat);
    ew.position.set(ex, 0.03, 0.232);
    const ep = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.042, 0.024), pupilMat);
    ep.position.set(ex, 0.03, 0.236);
    headGroup.add(ew, ep);
  });

  // Óculos redondo bem fino preto (Monark)
  if (roundGlasses) {
    const glassFrameMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.25, metalness: 0.75 });
    const lensMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.22, roughness: 0.1 });
    [-0.105, 0.105].forEach((gx) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.009, 8, 20), glassFrameMat);
      ring.position.set(gx, 0.03, 0.246);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.066, 16), lensMat);
      lens.position.set(gx, 0.03, 0.244);
      headGroup.add(ring, lens);

      // Hastes laterais bem finas
      const stem = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.34), glassFrameMat);
      stem.position.set(gx < 0 ? -0.235 : 0.235, 0.035, 0.08);
      headGroup.add(stem);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.011, 0.011), glassFrameMat);
    bridge.position.set(0, 0.035, 0.246);
    headGroup.add(bridge);
  }

  // Bigode e barba rala (Monark)
  if (mustacheAndLightBeard) {
    const stacheMat = new THREE.MeshStandardMaterial({ color: 0x2c1d14, roughness: 0.9 });
    const stubbleMat = new THREE.MeshStandardMaterial({ color: 0x4a3528, roughness: 0.95, transparent: true, opacity: 0.52 });
    const mustache = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.042, 0.03), stacheMat);
    mustache.position.set(0, -0.075, 0.236);
    const chinStubble = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.025), stubbleMat);
    chinStubble.position.set(0, -0.165, 0.232);
    const jawL = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.15, 0.24), stubbleMat);
    jawL.position.set(-0.232, -0.135, 0.11);
    const jawR = jawL.clone();
    jawR.position.x = 0.232;
    headGroup.add(mustache, chinStubble, jawL, jawR);
  } else {
    // Sorriso leve do Mauhe
    const smile = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.02), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
    smile.position.set(0, -0.1, 0.232);
    headGroup.add(smile);
  }

  // Cabelo
  if (longHair) {
    // Cabelo longo (topo + laterais longas + costas caindo abaixo dos ombros)
    const topHair = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.5), hairMat);
    topHair.position.set(0, 0.23, -0.01);
    const backLong = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.86, 0.15), hairMat);
    backLong.position.set(0, -0.18, -0.24);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.72, 0.28), hairMat);
    sideL.position.set(-0.24, -0.11, -0.04);
    const sideR = sideL.clone();
    sideR.position.x = 0.24;
    const bangsL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.08), hairMat);
    bangsL.position.set(-0.15, 0.15, 0.21);
    const bangsR = bangsL.clone();
    bangsR.position.x = 0.15;
    headGroup.add(topHair, backLong, sideL, sideR, bangsL, bangsR);
  } else if (topete) {
    // Topete estiloso (Mauhe)
    const hairBase = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.12, 0.47), hairMat);
    hairBase.position.set(0, 0.22, -0.01);
    const quiffMain = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.17, 0.34), hairMat);
    quiffMain.position.set(0, 0.31, 0.09);
    quiffMain.rotation.x = -0.22;
    const quiffWave = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.11, 0.22), hairMat);
    quiffWave.position.set(0, 0.36, 0.18);
    quiffWave.rotation.x = -0.35;
    const backTrim = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.26, 0.08), hairMat);
    backTrim.position.set(0, 0.08, -0.22);
    headGroup.add(hairBase, quiffMain, quiffWave, backTrim);
  }

  g.add(headGroup);

  // Braços segurando o controle de Xbox na frente do corpo
  const armPivots = [];
  [-1, 1].forEach((side) => {
    const isRightArm = side === -1; // Olhando para +Z local, o braço direito do personagem fica em X negativo!
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.39, 1.18, 0.05);

    // Manga curta da camisa
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.2), shirtMat);
    sleeve.position.set(0, -0.08, 0.03);
    armPivot.add(sleeve);

    // Braço / antebraço estendido para frente até o controle
    const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.28, 0.15), skinMat);
    upperArm.position.set(0, -0.24, 0.07);
    upperArm.rotation.x = -0.55;
    armPivot.add(upperArm);

    const foreArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.34), skinMat);
    foreArm.position.set(-side * 0.1, -0.33, 0.26);
    foreArm.rotation.y = -side * 0.42;
    armPivot.add(foreArm);

    // Tatuagem no braço direito do Mauhe: dois riscos meio grossos que percorrem em volta do braço!
    if (rightArmDoubleBandTattoo && isRightArm) {
      const tatMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.78 });
      const band1 = new THREE.Mesh(new THREE.BoxGeometry(0.162, 0.048, 0.162), tatMat);
      band1.position.set(0, -0.22, 0.06);
      band1.rotation.x = -0.55;
      const band2 = new THREE.Mesh(new THREE.BoxGeometry(0.162, 0.048, 0.162), tatMat);
      band2.position.set(0, -0.295, 0.105);
      band2.rotation.x = -0.55;
      armPivot.add(band1, band2);
    }

    g.add(armPivot);
    armPivots.push(armPivot);
  });

  // Controle de Xbox nas mãos
  const controller = createXboxControllerMesh();
  controller.position.set(0, 0.85, 0.47);
  controller.rotation.x = 0.24;
  g.add(controller);

  // Plaquinha com nome acima da cabeça
  const nameTag = createMonarkHouseNameSprite(name, accentHex);
  nameTag.position.set(0, 2.08, 0.04);
  g.add(nameTag);

  return { group: g, headGroup, armPivots, controller };
}

(function buildMonarkHouseInterior() {
  const roomW = 13.0;
  const roomD = 10.0;
  const roomH = 4.2;

  // Piso de cerâmica / madeira aconchegante
  const flCanvas = document.createElement("canvas");
  flCanvas.width = 256;
  flCanvas.height = 256;
  const flCtx = flCanvas.getContext("2d");
  flCtx.fillStyle = "#b08968";
  flCtx.fillRect(0, 0, 256, 256);
  flCtx.strokeStyle = "#8d684a";
  flCtx.lineWidth = 3;
  for (let y = 0; y < 256; y += 32) {
    flCtx.beginPath();
    flCtx.moveTo(0, y);
    flCtx.lineTo(256, y);
    flCtx.stroke();
  }
  for (let x = 0; x < 256; x += 64) {
    flCtx.beginPath();
    flCtx.moveTo(x, 0);
    flCtx.lineTo(x, 256);
    flCtx.stroke();
  }
  const floorTex = new THREE.CanvasTexture(flCanvas);
  floorTex.wrapS = THREE.RepeatWrapping;
  floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(6, 5);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(roomW, roomD),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.82 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  monarkHouseGroup.add(floor);

  // Paredes (bege claro combinando com a fachada do sobrado) e teto
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf3e8d2, roughness: 0.9 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x7c4a27, roughness: 0.8 });
  const ceilMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.95 });

  const wallN = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.25), wallMat);
  wallN.position.set(0, roomH * 0.5, -roomD * 0.5);
  const wallS = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.25), wallMat);
  wallS.position.set(0, roomH * 0.5, roomD * 0.5);
  const wallW = new THREE.Mesh(new THREE.BoxGeometry(0.25, roomH, roomD), wallMat);
  wallW.position.set(-roomW * 0.5, roomH * 0.5, 0);
  const wallE = new THREE.Mesh(new THREE.BoxGeometry(0.25, roomH, roomD), wallMat);
  wallE.position.set(roomW * 0.5, roomH * 0.5, 0);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), ceilMat);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.y = roomH;
  monarkHouseGroup.add(wallN, wallS, wallW, wallE, ceil);

  // Rodapés
  const baseN = new THREE.Mesh(new THREE.BoxGeometry(roomW - 0.2, 0.18, 0.06), trimMat);
  baseN.position.set(0, 0.09, -roomD * 0.5 + 0.14);
  const baseW = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, roomD - 0.2), trimMat);
  baseW.position.set(-roomW * 0.5 + 0.14, 0.09, 0);
  const baseE = baseW.clone();
  baseE.position.x = roomW * 0.5 - 0.14;
  monarkHouseGroup.add(baseN, baseW, baseE);

  // Porta de saída na parede Sul (z = +4.85)
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.65, 2.55, 0.14), trimMat);
  doorFrame.position.set(0, 1.28, roomD * 0.5 - 0.12);
  const doorLeaf = new THREE.Mesh(
    new THREE.BoxGeometry(1.38, 2.38, 0.1),
    new THREE.MeshStandardMaterial({ color: 0x5c3416, roughness: 0.78 })
  );
  doorLeaf.position.set(0, 1.2, roomD * 0.5 - 0.14);
  const doorKnob = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7, roughness: 0.25 })
  );
  doorKnob.position.set(0.52, 1.12, roomD * 0.5 - 0.21);
  const doormat = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.03, 0.85),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.95 })
  );
  doormat.position.set(0, 0.015, roomD * 0.5 - 0.75);
  monarkHouseGroup.add(doorFrame, doorLeaf, doorKnob, doormat);

  // Tapete grande da sala
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 0.03, 4.4),
    new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.94 })
  );
  rug.position.set(0, 0.016, -0.65);
  const rugInner = new THREE.Mesh(
    new THREE.BoxGeometry(5.1, 0.032, 3.7),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.94 })
  );
  rugInner.position.set(0, 0.018, -0.65);
  monarkHouseGroup.add(rug, rugInner);

  // ================= RACK + TV COM MORTAL KOMBAT + XBOX SERIES X =================
  const rackMat = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.72 });
  const rackBody = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.72, 0.85), rackMat);
  rackBody.position.set(0, 0.36, -4.25);
  rackBody.castShadow = true;
  rackBody.receiveShadow = true;
  monarkHouseGroup.add(rackBody);
  addObstacleBox(0, -4.25, 4.4, 1.05, monarkHouseObstacles);

  // TV 4K Grande
  const tvBezelMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.3, metalness: 0.4 });
  const tvStandBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.42), tvBezelMat);
  tvStandBase.position.set(-0.32, 0.75, -4.28);
  const tvStandNeck = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.32, 0.14), tvBezelMat);
  tvStandNeck.position.set(-0.32, 0.9, -4.34);
  const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(2.85, 1.66, 0.1), tvBezelMat);
  tvFrame.position.set(-0.32, 1.82, -4.32);
  tvFrame.castShadow = true;
  monarkHouseGroup.add(tvStandBase, tvStandNeck, tvFrame);

  // Tela da TV com a foto real de Mortal Kombat embutida em Data URI (funciona inclusive abrindo via file://!)
  const fallbackMkTex = createMkFallbackTexture();
  const tvScreenMat = new THREE.MeshBasicMaterial({ map: fallbackMkTex });
  try {
    const mkImg = new Image();
    mkImg.onload = () => {
      const loadedTex = new THREE.Texture(mkImg);
      if (THREE.sRGBEncoding) loadedTex.encoding = THREE.sRGBEncoding;
      loadedTex.needsUpdate = true;
      tvScreenMat.map = loadedTex;
      tvScreenMat.needsUpdate = true;
    };
    mkImg.src = "data:image/webp;base64,UklGRoAwAQBXRUJQVlA4WAoAAAAIAAAAQwMA1QEAVlA4IKAvAQAQHASdASpEA9YBPnUylEckoqI3qpPM0vAOiWVqd779GGMg/gPQHfp/vPILzHrR/NwIL+fR8wPm31t/maYn/Dvu+N8vP4Pvc//L2If0fpP+sP/B9Cxp9WnZ6OD828ffz7+k/53g7+d/bf8z/He1N+tYy/hf8rzK+8CeX+7/bLx3/Xf5z0C/ePoe/rfuB37HCf8j9xPYU+AfxfoA/qeb/8Z/xfYE8yP/P4oP5b/u/up8Bv9W/0P/u9pH/m8uv7l6jXj///P4mfvF////N8S/7voJR3eD8JqvSq3I/CgesBHSMc6pH++QR2myp8O/ehOd9TslhFmrg5EnA0qs6gU6jifDXkvR+SKhwkqY+UswI9XiJ5c9QU0ttbW62zZU9G76CWMJwWinjISpzwJnmfmiSNAcBECO+RNXNIwbCAbEGDDYme6LaJbT9QSwrhtba6WrGjoQmXtNx2QlvywIqminfblLbZctCs87xfWb0rgsCHqLHwObHfxvzlTFbxmyuj4RFHngspG69m5ivvrF9JeBsRz0++LCcV9qnLWQgvGYnTJnAetxOLvQKjYbjVJ1fiwUBYV55IffE+OGZy2esjR3OxtvtW3j5/423cdC3SorIY6K7wd6/jAMBhoFNbZsf8axTb+iV1H1YgFuQinNTzKQrmye9//nwjYi7wGyn6GhTrcmjFtIs2WIvAYzG9rjZrQW5+niqDsNg20iDARwRulGwqYeVZ0/hMBS67czqPZDRRa0CEozshnWFYkT1fC7reJ2XEfTeGWi5IPlrYaP1a45oqo8Kea9XjvM9vSMO87gGc7Vwavzt3IMZx/slAkonUs7YGkkNUUhALywpNunDy+tu9NG6UB55ZiqFOzukcXmE4wVL1KCA3SeI7oSStiKn72d8pmO/xx64mJhGtpe8BLO3IJplJ8xcZJ8NcUDjvYfDF4pVxsKF2RBFHltWybCYneDvkLQjo6m4m4aGUqqg3kBF/Zs53w8N5Al+1FbTLPvm4haODUNtNunWXTkFn6PMmJyEyKxsjVWLf0e91YnBHES93sJkxGdFDGgMRQsIr9PzNRMAvuFKkvoReBDgMSDbQsJXs+KJbqm/ItQ0habKeXrrU3rHQMaw6/i/53L5mamQfrPDlkdMQnleLhPlVBLLvDEs5MUo8LDoalYr7z/JmpcZHS7nd6kJiqx8/TtJtQNMHeye8j24c7yydHqjRDbNoPpnimUtVu77fs7xcd3AeR7EVviAR5OM+mBylOmStA38r2H/pDdkgV8NpTATr1sOiSOHSIan0rc33dwVRuCdTuK/wzZB/ElAF+NM5IdM4QuudHSnSMkh7/u9nmB9UOJkNd5r2G5FNUcBCwN23wqBajHruEw882BFlk7qyN/uARYDROr4SpzsvUdZDp5mAqtCnY6ejAf8TbF7WQd0ggeLqr65OxF6UWRdZ0k8hfpdnueNoOecPjclpkIuVHh2k3/ZFYJsTmS/A0u02h872VipT4OSlYlduVf8dvnE95oMY44ahn89WWBfh+SNONWAV+TPc56LWVC8WzfNYSAC3XYpbITnjCeZyMUofddI/KAdeKKS0RWhwcan4C6Sjys0iYLL0caPZhuaz2+14cSekasPubRuH10wUTwF+1N7FBhkEBW6fabeesq4J7duK2e07PZpMTrzuLnEyaZQ7oCEQ/teCSSOUvehmk4Fpz7n+qauD3T9nIOjkc+Rlx7whV7xWkEdBjx0AT7kN2UPumNBQqCa+deg7VMNrm4KxZnw0CL3vOd8++65JTvwiQLta8ZYdBWaHsiwiAHeQ7vzPD/6mBTikZ/ITp2q6m1bjF/dOjPGWt76BJ43siwwXlTXpW+oFieb1p+pjxYc1/RaRAVvAtpZSjYF/eyeMyqS1T8WLr+pwTtFg5luuyeC9iI43cl/6InZ5dZiLKfjpHZDKk8GnzmGx9/ahhSzCqOFasAI2JYVulWfiuNclDDfHUf/uniAyxpIK7DZNCaI5Hf22Lv68FAl6SJ86jcHabW/GTlAARnIMguJfRx2olur8xjDmVw5bYaNwPXvYwOrftS0VsqD96S7fldBg2bHA0ijkBzlwy8o682Z4ViHRdhrHdC7ZvEJPcuGhOdu/kfreqD2ueQeBwU/OJ+na83/C/wizC+nYRgrN2azgCQ4bdmkDxAL51Yj5kuYUVF3A++IeiqzKP6MMUtm27xVC22F7V28ekbFkXosY20VCIcqKiuL96yVDLuay9ROO0DWUNtqBQjWR3u1KciWiZytj4HX/mYBSS3fwasW4nas1cntN0grRF2BwHb7YSm/gfJvcz5txRcovz5PPPS9Cg/WgDLvm1EbaqZ/pjRXlrrLOJe4n8ye7FaDh1tRpBaJhFkCOa0ZjCHUSV4CWbrjL6ShcPjtsxCFE+PAIxZDaDZHHSd/zmdH0CbYEOoqV1VVcXrr5bowHVXmKZuDP3UcriQfGGJF6D9iayzITEF6io5HmqeXf6jUD+qfEobmP7Wz9ez72qNa6tQ0xkYeaZsW+GIqChhEvjiCxxhtGorKhoUkRgogcE0vkx3qiewwJ35hTv0az/b6bc0NzbSEHEj43xUWPegN+7c13BGmxW+qU89jRBnz0GJ5FiqY0U5qwsHkMFpwN8xxfqmyi7rlW10MmSOWl8t9dx+y1QxmtfHKoaMrNbyBSoRjMtFDAIRtehtOm/H+XvXIyS/SKYEXS6gBK2lE2HGz8ksOklc2aQWtfG9uLaJ7AwctlzsHk7Y2+TKZ4SGgkFOn373OLfdRb+bPsSQy3eEltcQe2yEXuGp1VjXxL2E53Z8u1dip2P7YG7PeFHmNS8xr5/MNXkDZ4waIaie2niOAXkjb7Ju3OsICVsbM6+aSvXvyT6yFBcLl9PoRL+r68YgY95XLbz3kclzH55w3Dumaz0L8lopsy0VUYU7lzy3sSgCovRT2hN7S39cj7n4Igr9MjPXSEsqZa4HohV0zksVTAzGWm6STX0Ebg8TVKyx/LZSQ+EIVQScH0thGluH97BYPIAHYvMIsZgIdH5GiD2Yu449ORrhWwyKtP+GGK8yM3a+gHfTHCLVH0m+8+iqvvlcI+FkeLbdR2RuKaxmocwPnxVziDVEPnvF8HvDukTvMCA28pAdv9v5c+Ad4l+FlL3gKjvWClm58dDfhMeUtHgFjHT52K5oLNfuZqSAIc4q1WkyZ02SKGwbdzjBVJfYTkwqdz0vmqXqQ9pNpoxX8M5jf8LPuQdFdKJMgcAJyLf5jiHbFWpMiWwex4oiUbdoB42KYP1HFEYRs5uhPnMQw6T2CYumojnLCd7LlN5Xn7shLwVT5FjEQGa7Cii5z3gdLSTcIAItctWuvHRDj5q1/+C0cDSBtNKz7zLFF+Nzy+ziqmTqqgh9ujhOK675ZE7xkJ3E6vkzqNSdxaubcA8zeeHehjJD7FtfxDTg5srDlEQh3j1vLluTVq7rB5/QD/L/0zpc473qX5IIStqQjFBNmiLLL4Ng5vRhQ5U8BYYUWkGnBWKXK2mHNrbeIZ14YfIDsT1yxCJwPAf/crngd4L62nSEB2vESq4aBoDdWJt3QqSZybHmJmHcGRFtC/qLbxXcpUzlXnGzsxsrxNUzY7l1OJR/kMuvOVFKyxrCqmkr324BFm1Bg4Is1kqoYnLFjgxYkeD5oClOQABZM/O8VpSrCmc1R5uYgwl+OtxOXE1LhFYAMrZ4SyjlcR98ix+ez1VxahyQ7sTgR2WoMZ6S7Da493uF+mXC4UZWpuHCWWArJ/Kdx/hxUrOtdfmItjnIfN4k0a3y5Fu4QabXA7sJomqaYSsXvileM+9RGkPWMQHBq0Avq93bkCASKHFS5VHIPs9ZUE/j488++H8k91LWQ2OLH98qWGHE13Sbs9xr+7dUei0xDiqUnQrr4Qvqek9HksNpe6w44nvoJV5OLvorYLJgbBS4iAgUz5E3swzuqFGt7ehFG3VcwRdcWJW08Qv5G667zHuW1HqiUmihyBTpTJLbC9ym8qzKD7AUj1CKTS2GltVm5CT9fYTDWr3G+7cR4Tx8uE9ZXtPDLswK1RuJK8U/88+4GNzBobPK6Yzs2RVmepBB78iolyB+i7VhRkxsl0OBS4GKUARmG/ryDH1iupBAS7SaEg1Yeh99MwzqqyU6wDVU4/3aNtuRkNh4Z9wN2LmOKgefUwBvUWE4v0FGsaz0PPawUpkJUycBmwznbyKqgXvnwfgXt5wedGa2XJRHGnZzA1edzyHDRZm++aO1WahZ3S84RMhS3u/tLfMv+++rfuqJ4WqKbkfFIcQ76XGJ/3sHS2oXkGIXkgYYPSn3Nq0YRd/U2eI5Iz2e9rvLS/pr0afZxpsVx2OEOXvw3TKnTc5lOibwIfASfX1oXCCIXPpe6mdCD7i1xMcHeEWTbp6ffMX/2OMBPf6xem3bniSrLA0SjTrGg13xW6sfAdyZ6mXH13eXTQhzQ5hFrKtjM6HnTPdqTHPHiP7WJv7v4+zLjAQervBCL4HGfbRvZ1M3pqwj/DthXl7TJpUi7zVFmWKNqTpdXjScCLFs3K+L8ecfylim/cQ4vS0TMPK9AZEVEsI0y0ATmJu24adJggMsJG5ZkgqxLdd1MWdrQOZff09JNwk8JLBRkUwcIe8zkGRj5QB8mb6p1AEaA0/uhQ2WIbd8PyGWVjlA31HphDABPqZeV4UbW0OdaCWjwSPo+U6577HuF2CaX/S9ghMmpaJocuRzIIJI31evnpwT+lSfADbuzFIHAvFbbE4owryQ3glo30+lLTeikssx5hF8mMv3cNRfRi0eCO9pC8MY3QTtj8phVpBNqC1Awpf5PKbgrdHdteA9G7gdKXTsmjWtTlJ0IXjXYyGXhTikOT5dxrYXglgU0MHvCLikhGkOFW18v0FQw+IlRrhsHGwt0ipTjkUF0WF0QNhdfGuAHnczbKCdGkSCtt9V2ZbcNff7Yg3hrT93jlQ+q8APHBS3OGGl/0F6IWwDMrirDh8FLtTwBUME6hvvU0CHbk3l7UNrfaa7ogMCWu4kKy1mvH6wTKwHJ89P7Dz3fQGu5ycpdKOPE568LFASYtAIkaf+N3nJYGA74WxoZwoU5d6Y8SHWvlx3KdXeTroAOnSQBihuR7PBjtHf8HKJp7OaY7ak6FJQh1TUQWjpZao3fBDxgTkwYAxo9SZ8riFMDjHf2DVY2Iz9kZpf+YIOBmGIRRn+8xUma6w/rT3W2Nf67ldtnd2NSA9bzWOELs/tsaMl4CcbD1c5u5inZctBq6eDqa6IoD1QfQJJJ5fM51oM2LIhOPTVC9s0aTm+nngoWdlG0axTQkLLk5dscuSrPMYrHlBo5QTKC8eI3imdrsDUBK0g6AhIgkQ8gPe+WzTP/2DBBCPC9U3oUdfDJL5jY7SINqf55KkEPz/3jhRhP7IwWcafNbKBzyyU2kEfBARjlmG8rRm9OmwTBhJi7pW3XdKpNHU8HkMy2pCf0sdxM0tX7I45ZYDmuYknXguFoSt8etXz2TIcsZ+MGw2uLK9CFfEsjaA0fpgws8wUwbcl/0wysi3bRm93h4Y6WdQRtlvpECwPT7xjCTxl6mbcuPcZXpzYa16shzNtuk1KP0lKyjxS21GY+liL0NQwZpcrphkvvizPb41DcBGB3ho1cfekn+D74GG7LxJZUnUz8gM74GuHLkbfUTucLsldoJzYDRci6H5+0Z0BTreTClx27ucWl6aHqsOVM/hkbx+ret8GeP//TwkN53TXXcg9ot4Z4+Si0ERTouveTd5QUfgaHoe9WUCYFEszrv3pxxTTaS3i5Elg1FuwPb+4hpUywwcKBmStyN3zh/HnGI3p+W5gIlBa4sMGiZrS/o68GHK25bx5ujw5VwMJT6Uv7Jn+6MH3iOoOi+ByuDSGFnr6BtoqMROQbHxgCMRUtomHI1VyhYo+Dg6Uk6rYHCubpE4kB5oWxCG7ywcpR7R5P1md7sU0M3sYcwHm9HDqxYyS+4S7Hb3jQCfkwnhfP5j4i211/rOvsvbkdVKtsxdvBq52c5yfmx1dmpExBG/rukd0Lqs2BostENTADSATZHQ0wio65TlpZ/RPhIgxIZhlzip9Ox9i3u0My1/QGuRtC3472aA/gI8e+qk87w35GGlDi9T2TlfE+X6vBmsm+a90DmnWZS4pKyjctT8YONA5+VtXYdTM2CsH3nXvCpGCTb+Cr6/wWqdbH42rhMsfKAswcDXwJu92jJZCIYrbrllKWZ22qNrsfNXuAxXnoKVVGRZm0iJEwBh8w5yxAQtgaRwMBY7ccGWqT2Qd3a4OBoygAFhQYvLOyeE1Szp09c7sGtdfdPsR4DZR5Ylcjmvx1mTAdAWSOGp4XMealJsgOGn+x/zWup9jhAR//3vZIs23U4s5jUadqPA5gUHy+KvRTwW+xqPa+Jq1VZBkrqAioQyWCGwYekXHx+hUuFkFDLWEiQsKjjH9EL39GhDjZacx6QdHmvBspmuPmsHBxWkF3BfHm4bJm/KTad+7LQIPyYEuUOSMjXIMsyecaXBhizT+nnxVB0Z2WTTA4HpZDsCwdAHj11jx0aNKYGnzuUEpDzetq2D7KYcIqTJCC4xy88vIdDVlgpdof6MT6yoiJWGY8fwWuoy7xPFQsGVUleXr6WhoqEuuIeqkkpEplkdH2Mjwz2Ovr+UhCln8LVvfBIxu/xGA+wG/A6hYIwcSRoNQVI1XXhcM1g94PBTHJNkIykltUvsPzPc7I7YLa1WI0C1eg5cbZ2hc9T4Ytii6BI1wI2QqgGtJ6e7roMITP6Ha8vYx5L33Z85gz6jlzkTB7bRclDa/gj+TB2ANskEHLaEdGqKn54AyE7Rkaeujv0093FSIIxU00zNMfhaEAR6jKx7qucgW3EGMdVE9++53Fe2YzIxoCIHgvo6pb6JdpUxMBnJKYVZcqzHCgwpOCoFDuKfFtg7wkNumM4joMnZjzX1ipyjq7/4I3m4E/v6LVkSQXCjTgZKr7ztntM2umKI6mnCFqpS2t/cZsNx0BzWUCqxujZP88jeqopCk2SLtjTYQeVPzG0qe9Di05FuJR3uPpuOdPwoJdU9170FAjWjbc8Mkq2DmtirOzASVCDhbb1gjrXsN1CNqtkvJWPcsyhTiasRakeIZbX4hpvCrwGhL3Jsx8Gu0A+FBJQ+3rLhFrVRL802faiL4zsK4h8gVg7zn9uSm6nfswUcWSuAj3iNdYUYgvHEyFECdGRK3bwhyieL2NZ+ehWucW+gZVbkv0doc5a9gZkmzMp+F6lm0Ln1h4sv+szU3U6X+KC4tHjFLBm7yJ8FrAkzRQjZDHhcJ20MCKtoGNv7ulNQqHkPoujdW/CmeDEVyzf7CpgCorrV/+R+EL3fgJaJ8TTyEFIYk7/JGNLcW1Q7rEyLaS4iSU/UGRBKpNDMinV2scl50nHO1Ct9dfjQE2+ZmvFnlJpbmQgR//3PGZi3beEkm5RZf1GWy/zwZ4dR7SXM1wKppUixyEnP8iWxw8kB9ZzecWX9reE04H0WPluVeZRkVbwGKF9nHecf8qnbfVtImsk0+q6VuosJvGxMHmCAEqYXoeyj2feSX3Po5iYEXp1OCK7Vm/P4MbWG0cGF/LRB7VdMTkpOPS3ORRPW/kvuczwWblfZklBdWsj90id6JO1MMuEhwol72BPLZuEinJVsN4ZYLjiTBpGhG5WAGSUyO7eIyTx+kRu/cuZZTQBasNBD1Tg94LvWqpUFMDSp5upF9w3f/6E51BnFyEiWhg/WMPPnZKVn6fG1dhMxW4F2+vwzI+upWwbb8VUmNavM7d45L72pS/N6PfQgaXtF06PC3C8mt1sVr3/Gt16hajLXYy3S93o447OC+Ff/7FhMFquWJrFBbYnYZZV/f/XONLpJ1sLTTQ9qh575Dn4bwOS1MmP49Cs1ruSbHE1cLkIVJQlHckRSDGLtFEs7h666bQ1Iy8ZZ6SsgimwTs0UWlvYX8qB1nZLEVQzxynB0gT06cxXoDQ7IrqOywhKld0iOSjyze9vbGiTpXl/nWauV8u9XTWbF4VQnQ72IF6BzSUoHmjGsSbvqYfx5ZzH14jr9kyIylHcA6r1RjmoqiGhsSQYOdVMqjxIQojBLfiDZgmQC+kL+use3j2VhlpdNGa0Kv1m5Nxc6ZmtQke/+fwmTK334ZCAf53DxZUgo4boYU6TRIuxSCa1uyFMUUbCEcetyTtiBsn6aRGddoT2aKH8y+hT4EI2lymRl9l2FT0G5oZkob0cn84wepQRUp1bNDQuOcj7BGxuc2UN0VsSFnzxtEJ/xGASXs+NUqkIPXML+Y55ZoLNBtrD+/cxhDcR/BASMkW/sDsrIyh0FrLI36+furALvYV3B3QOdb895nMZCfKFG56zheexDa00IwwJwOEY8gjO9OmSMpHuxqbSkk7YdM0scoAOWxFLa2051NFa5+rV6bKbMNK0thFZ82AYRYK1/fTBnxdjnaUrgEVKizdFboxK/7borH3zjOduhPVPCvY0MSzwQUcSnaluqb9oMmajBYeBpp3QIpxTyXic8uPktea6U8BIIh917VBlHpjPnYcul2EBpTTOJ3cgp5N+AKOgmtBlM2e8avSGsqUay4vZ6thPM2XvSjV3RQp/wpnpgb7eNHr1/+U0iDMt0G/03EeJjE/4s/jEpto68EsGLhZh5qGoODl6NF6+mb+mkN+j9N2zXFZBBcf14KQx47fcE4Gls7puLx+NpHYgQcR4xol7oap1z0fNUmOpy23MsLeJqff1oWJlt2UuaGGof1Ht+RbFrSQJVdU1Kz5lgLj2WvrPw4vVZ+BeHZaab7vQ0waHcQo3Y74qXd+rMNGP4cd2lCV3M40QmSJTBxeFjB6nPvOFTecT/HYvFc2hCAG8/HrWtFWoATF8XQTcXZJ+4dNMYh7RgbQLJ/Ew0Er8F+AuGVj50DSPZJBqMKFpBkWvlf+oJTRjjCjUVNw1v+j/r7Z2djjHHdMn0fU02bYuXEgjFAIYkBxhLWitquiVDc168OSLHER1oe2YmDwCH2/DYkEm4dzOA2YiXwSHrxaVWIUyXk6PFGPPlOQ21rtIdaAsf1Yw6Etlsk5Gt26TY6kiD6Ak5f4rPgpF2NnPRjHON+/Ql73qmXfBPKLMNHGpN1tZIyYTdcH4rkyBMGXfuO6dphM5MV074oWF9dldKzRkVp0xwZpPTf8CvyZ7rp/9/vK/12Q3C8EIlkCpNsh/nHVp78qEm+qEGHVFGmSUa33YM/IKXkDyXx/LIjfNdNeW/2zI/f+IeZ49xvHaesmAw+0CquU+3X04SAr8KwBQjajyfu56LphO7OEXY4Fk/2+mQMlcKb7rod4UvAu/5rqt7tZ3CN4qFOjVZtO8s3bnoVNRfl5emRJad1FskddmzXKlQqLmyd3hNKB/P57EsiUhDyLZ7XsPmoRuajda9YdVPr3Z1sasDsEn4g+qdY3WrNjEzlyKXpfrFOIxwYaN13j+XFXop+gXzd9J18vp47e8c1xslEzdlgY319k6/n2qIXLQiPPCfUd2YX7M7PtMqdximLmnctufXCI/Aa+t1Br5Un1638+WPxl0ajuigY637/RVGxmjMh0Lz3PAbJLU6d2cB6PbcpGVJ21FVcvxsJSTTBAEjNy5s8gF++5/KFc7Few0Rc4Qd4p04FUCgPXMtNxuroLGSODzojoIimwWF5102dvXyilSclAw3VCyh6lw9gEvwVaxCza/92c5uuK1MX3zaI+c6PNvvXgmJkoaEos6dVSo8Cuky8iqucalF/+K++qily4hJ1cQeIByl9kqrCws4Gc98A0Y8j0Una6juf7muBkNCaqoPT526f9bml+FpmGUqMmU+IirAaS6wVpgSLoCseTmmlTr5p8JJOfNfTdJGPBPPv5dBKeN597fwZzHAwvLBDWlsK5cTgk2bvD6/0nUQHw5rUbV0UGh5X/u4SHi6anKBVCKARv+pnPEF4Ao36Qh4kAOYrULrlvCmwhtxPu9LGX6cj42Ah3iXpdCWUQYrIyftxhSRdqcO8yJqQU1BPyluodIOdHzlpLnH772UeGlGOW+g6F0psV+sPRbdnl4HHwo3DEUd3fNYgGybiARoELdhaYUo/HSuLpchORfZpvQOZOKufikPGiv0/MGvYwxbefARFuySO8VcbLp/eslwIdzlIyNaiKqnPDZR+M+lZuKr/Yfr/M/g776RSZa+EJbC8vfad+Q1+q2i3FJWQvxcxiSY8AVxm8audw2zqk8ZIYWItMqraJ0ifXzcCI8gT8LEcyUq/iihzcGl341Kuv0dSlGpW/FlW2v2zLN+jR4/eZh7AOAMhVBCfcx3Nuv2Qcm8ZGJkkyvMwwz/A8LoWtWKPCObRP7zaB4UchdzWHgfVbgfvuGhjXdqks27ZhlJfQ2zKNmVehBHN6sKKssoI7C4JLD9oe7NwVMvJYqaRMLcYl596W4CWXQJgr2D+gbtiJymSoa/0SOoI/Afs0HorX9RYHdqKBw2WWtPqsjTvu323BQ8kl9sFXywTfRrGe1PAsheNus2rwmUv8af9wxxUqibWiMgoTLGaXnUk5JOxa7jGFzekCb48zsQtaZWe4nwO1G4zQ3ADg0A8rHJlc1qLME89OJHNrxe9RdU1yvFQeBP/CWPyGHeW2Nu2csuHMM6/zyrB3gTVlpLG/AN9gegYNDOeGEwMAPE8y70gvioLBh+S8pW+MNW3RepmKUGIWueasl5I7c7TaqlpX9eRSpu1WciNJCpl9vlPWrdcg+vvRvd04EZyNnyXrCbzQIfjEKGNuBClCT/zRe6gYQTdLauu1NH+wQE1aaJ3FjVLhg1DfcCijCQy9+lyOUyIrIG2DsjA7qztyrOcZ9IOx6RRbvLZyTpD2eIQ+wiOWpigp7HgE8m7+U1Nx+gkQI8RrGpRBTW5lK+QH2SuIaoR6geFPigoGdZbazRFTTVviWwVElJv2Keqo4R6OCIEf9aIgYalGK0dSlRDA3//e6c+08ese5hhQgN3rTNBAjiCPaoDhOBskTmwAvnKZDwwxGKqQYlwTsTmQwnuLQn0o7CyWD2ZwPB/157kCvcsGixmME2YgmtzuQc3O5YpRW67wTHEiBg9vaFv19XTLrDNF7ImeGpM+GzhXnTqOUBtTHXSPqrT6310InjWrzO4cvuqe+utdPMNkVdePM8I4zj0dRvLhsx8dWSNZ9PFJf01323ngczYgn9t1FEYVVdkPj3Qzvyvdv3EGHLNp+u/882WM6OfERSLlkzM7mWKnHo9jB5x9TPpKiBlIzxMqodDzDogAP7668nsDj+lUs26GVuAiKTO6zPiSdD6bbg4ZYNV7ke1zna05woPF1XA6NG4M+8mDBsTRBmk1GSq+ruZo91mj3L9HB2J70vZZdH+2celBZjKxdLvOyYqwPjKUy7Uv/FCVMi3H5YbKo8hscWspmzQKHA9pZx9Nzj3vTPwjGWOhyZ5xNi4UumbG8YvUngCAUtrUa5e4LDx17Pi6OrmCGjv7yEA9fe9iXkX2xkuY/CuJ5R0W9BfiMFugUPC+sSY16LNTbz4W/W+J2Ho3xG+giq84jbao1gVmC+a+1evjQr4jH7qEQfeV1Em0UZ2J6eVhwqOqWa1zkcFs39/3QlhYCgSfi1J8afEGaQ7LsHCulo+9ik/R73QKNprb+nyQIq8k6oo9C0Q8/yJolkLMCJFTd7GX+vfw7KoK0J1ZgSWeSsxLBgkvBVOlJFgfK2L9xKQ2suvLHFoO+g3qC2+BhO8jljZJIz9LUmUl5+noEmj6oUdE/pPImJLEkUyt71XS6ojNmwVbuFZZ7OGtfzS/oS73PvsScKWlqspx+nqVNabCYR9CNi/Kiw7h+sY+zdBBof4zMmsD9Fll3+97teBXFlQM3cfqu/1nZLBICo9TxS9vU17Cy0KY73ZpcyYRGRYtkBaGmqBS2yAtvZY/QN1h+y5vpBXUylkXB5zizGOOVDjwJ6TTnMH/dK1f/6nA/zK3/mkeC96a6j/ab+jaWyh5LxbMdThOfaHF8nECvrvj4oCuC+6fw2tipf8OqgQahsmHptPH4t7byho7R5pV4tH7iFKIKTMhGt1dp6MZN5TgIaM+OfTqrURNLvhMjv8JW5r5HojIpQEdvEAIir3jXDn88ViO7Aj/oMkxkLvNwmBhebiqObyw99gF1i2ZZenvKMFw8hH7xzR7CSlvNkTh2GrzyC5Ek6flRIak+DcAUSWJHffehPzivta0WT/OGClghJ8aDfax7CssAck1i2r6Cmb5s1CkO808SbU/Lehcd8Dh0ZmcPhIykktbbsdDm7HhHueSUqt0z4cdiFGW42b/YhOIfWeOqV6XHkScUZj7COtH5tCRebLpxA11K03QJ9SIoeNXqmmo13GcEIaJyFe8rPnp4JYye6OdmxkFSyE18vBC3IDi+YoXm2EWmQHEp5pvzEcwsdK4YttYiC+Bi5u3I1hYLtmLcWm3xnB3qDOL1ZHVfhgTr4cDzSQbRB98mfo3ddIEsbvJBRYtmJaBn4K13WxLqH3LHxxbxaywFP3RqU6KAWMCcIR9r+h/fIZ4ygitTkEsiE5Im+8TTpTKDMLoLUJatGje4VxMHA9Zb0pHSqq5400DtOzagM/u2B2w8mR2ll12ShLFlY/twkbccNfitgakasZC0dq4iJ7iehnAFBj10D0YvEw6VVm7P7igJYxS25lYFl/Mj4dJkLNY58yUpABeWFav3d4CrmorEtjmX2xdxrJ0+tyB7MD6udg1QETUTTpksCM43SyVJaY0MDXZ39ZomdDx2vKbLNQh+tfXUTcNVjYPwN+77XTsthhVgJla2ttSYNw3reTzVIn7IxfiN0ZBMnsKvULuSphG6LQ7vI39jRykrbPqX37ZHhwtc0yt3xE6LBoqswdgIOErGXE0flqDVl+BPibE+oQexGvS63coZVL1gTWBA7HZdWJyNJXTxx3DkCUcrfHXQC0Kw6G12NdRG/E/zR+hhLAoTUzYRZvDmU4FsVz2Db3Fjy1lMOb0lE6pPgPdwwCpOoS5tYTQjtKhHDMfJNgk5926nJgtx+Bv/HH0I/jKfn8/lyldT6VQ8o+aT9OBpQJ8q7EFTbJu49Z29tzsWTu3sIFkhk3GwMhmB51WaXkxF14vVdV04owjXUl66KjKHXmihx3qDgSM03IMvq90QbIcEpc4ORFLkLn5W6IvMOaf/Tqrf7jWJvAPrgdoTgtys3hophw84oQO0O1waFMKgUmnW35tPORSKgtpYnbwOFBal+DpMLMRVsKAs4Pb3/nJCEtwwkvct8xFznPNcLAf+scBX+Z9f1K+1tVn/FElEU+SWM34blix7wgGgsAmBESpmn2eRhp43Eu1ZCoxBMkhZpsG9vnX6bNsilbbfxT0Q7vdAd3KFu/F5YVp1ih8e2nuMZop2tou/zkPric53zUzBe8tFdFj0WC72iU2+AxxIz5wjmNCG5eFRpn+rfSA77LBxpj9iq2eSGjyJ+4S+dXc/z+L643POy9tXg53VYQBSQjjJO1vtqjYC7ogBbrcNfN0mw8QKk0VdJxSGtJhtqIIM7Uvi2ne68k+Zo1QGIQL4FsftQiaWiwDWb3PYs6USn+vuGL3o5D2nINU1nRfq61m8NWmLrG/RN7FJSrMtmbyFyxAfZhmhVMNkDMnUfvW4x4JHwYoLJ6g501lLzOfZenhb19l75ojzu3ru6rY8DJlYqSQIW9uh6i6wU23KA8iV2L8vlklVmPTQNwfOUh/elyAcror8kekrxmzmVKLpJxS3Da4y03bbji/sd5zxdWTz/zj+dDZQZ1hAGLKdxZki8f+hIMv+qN1972q+dc6ZEE+EGyLcKvg6zyC/G0w281oxtXjBb3cpcAzEyTUO/G8fHJpHc1w0w0bClII6MiV4V+WjQL9f9xIAqBygouJYC947CBy6sq/JbiL+G+iAzLLE6LHvWQp7DTvX++KG5/5SN/ss65/+OkQ3J6W5dIYBs28Ib8e0SvlNRg4yOn3TeImqWvPNzgRzDsBw6EtQrB+QlZxAmKtPLNYzFCTJayXFu/gvI9m3xQxKZKYg2ONsOR5n4BT4510zSNsXbApsAIjT7PtY7X69iuOhPkmq1Ver10CyXJgFFcELKbN20ElRQr1aOT1FZAevUlUdyaQkxYsVUpOKSvUX7zhGzg9BvZyhUpi9x6nEJwcClnJ8cs/XD/HWdhpNRgrUxbVoHM1ktq0HdjGZvecns76ap20kAWjrDXBpEC6JXUMz2hmKzPW371n2VkGVJrXnwsJa2qoF/Q9tWlP+GBCS0x2NcHDs0neeypUDnulE6zpg1bnxAogKsEn5oSXhU3xXX5/MouJQ7YZBOtxbpnDsayBUOixqi0Apnjkuh7mRmGS/s8JEG0STnaa/JbjSxTLzWv8DDPzA+ZbSa1CuErNvaZRvoA9fgLYRQRcgg63kmb+eBXn8q9ffSfMSdep0fBrm6fUcBzJIP+6CH/D5gJy6/gDfj9BBxBMpKCzhEKT0yT/oegUvuofx0TcBkdNVUhWW6NYW8q+WolHWVFozj+59EQRkGyJUZOT07zjJovlFLSnuA86bV6GDMi3uIFgdeZuB9V2dI5EK2WED1+0F5lS2FeNPUFqBhYAS12meNfo9vYHd5NvUF3Llp/CRNJIcAF6DR2ZpgDjeTOL4S6HoJKdEDragkjYCnHREBICtjyyYduiteGdWf/Fx8KZ9NSDA7BdteE6fAEUn7hlpYCk1xU9BBV0+Ak6wiYWkz0Nt2THs5/HJCHCkRyKipz88PLoZplHA67VH333aDSdKUMOuqHaxEisUcBWy8MbI+pL04Kv9NOt9tAgd71do88MKKdyxTzchTKwO3OLEITuStjaHaoeRRi8nZIsEZ1sPVxRHTarKhKyVsO1Q6HFZFsvBarRWILDbP2Jah7kKYO0nMzAvbKiVjF1q4FGfhEGDvCyEcrTJ8AURq7s6ixNWaedNn/aCvVPqqrXCqAw4kksf5+Nb6dzakemXRPOpz/XyuPb8/ywritLe2g7z0J//Lw9O939qCaEqSbiihdUMWFowLaTCVXt3Q2MXx5i4wv4HjPh33ogrJI0VSs0CWa/D7QavTwXqM9/9tuT/rEIMoMeagbBiCVd7OPq4MNbxFvYIvmPYrsqm32bm8RnlE9OKk5etg+HTHNpTOSF8VEVzdRBWwYVDf9xejOem+9WpiG5c1vqRCXTTMzkP2ctnPRGXVKMcfLPW+n/hn+YO4dbO6kCFmMIuqh2dLO0JPHhWU+jS5j5t1PV9ZPgELQ/FgdRnEGCp2V+UWSd0Cboh9Riw46cFynHJmK5S8R7jCugWgO13oJkUI4ixqM1GWPavUHG7zbglCd4eCX0rC41NhL4DKdZKwxyCB9fdZMpZ3AHm5AgHZRoXb2rOlu9+Vpat48UZpThmKuPJzqOsmZpUYuFxtA+pdN78BLFva3LD6WUPQR5ArEwNatCOm7GG2HUgpum4ySGhU4BgHzzHyGnL6eLkXY4b+3DxmbIEwBt02q5kmdty7rbWJbSAZsWF/7etsYUZPvu1mecMsIQyMjEZMK0VPCE111pMuR6clFBoKmd7Yy61kBVM4LsQbvJ7L9rd6dW/n/uE390RjUx9uJepAjM9oVzgY/XngMVFgLe4EefCY+et/pM+BdH9fPiSn9WCkiz0K1WHX3v0fPlaXVD03u0GbVKvcuCDmCrF/ZVkxNSC5MIyWB3SIAS9LR9CjJQy7vTZ9Y9wY8d9cjjB3qUed1Y7dL07AJS6V89f9gfmGkhVY2Sf/R/TZr3SWlLlhCn0/NnaMWRM68xPK2fQ41shgs93dBe7WJiHlNvqA8SUTpPCCzgHVyqVaLGJLGE+zmTONL4Et0QC0m4iMW0uNs7KdiETfC1HxvCN9HbUasrWPL/btDtE+en8WzXun0eTQRZ0Aox4X/Gikn3z3Gp/wlGCEIxOP2W16cgftR+84nm249MJFcjq1EglegeiNwk/4sMfuFyKVhC+8KMY3dBYDfTyBdQ8ieyd5LmW+IiLGpd38Mjngp3jsiotrqpJEL0gEPAglDuIWk8cWYq81Taqp3IAvH5g023kPxMkDiABQhdLX28aX12UMSgzTUo2EdEW62YS+Ip7aYbYGBzpd+RGJfUe+Quwz6ecVl6oSVKCKAYYAio25blU2kT1I+sdEb02oyomvoW+soUxd9bZW4kb0Mx3rVDNVcYhWg6yIyhshVuRcfKr7kf7syV0K/U12ssIvGtRhr8RwtGOlnc9RYSW5G3mWU48wxs2XZPXMi08UEF4+0VkUy/4GYy7XIQFbSKin09CoJawopR/kNDHflM7mMseYUZBSvpWJCHbzBIMa+lNbte+xYGabyREarTdbNdacldFnNAUDIQy5DXC/ciNio/+anCZUWtwifdf2WOhUHaaq72e3Duvq6rNfm718OW7fhwGK3UvAlgxtxc78hO5IJxwHOsBU74VogIoXd5hzbsNnz8oc6Bnma8pSfwEzuNhvNXyGk51y7vzXrs1C2dFsTPBjNwINuI/tiaDPYFjWuBnGQdipZMf//nV+bx4upV+qBXmb8mOYzcb2yaJRvn4wDDJtMrM2ELI2k6kt4FvqQ6UbPPNVkbRdrBuYH+2514cSyjQ/R+LHCddaqTT1g19yIcWQMW4xDFXabFTGP8CmkfhIg5mS0PC2pBEnsraV0KwhQ+NGviz8xxys5A5EtHxy01FYwUD7E1r3yPYrG/zzU5JkWgJ4ChgMKy0R9Wicq7LiRf5gNPSNu707q2nKw/7Dmh+aLU7/wOg+iyBH9zxUdJ0MaPxo/bpe+Z5nSr9afVwbhxK3XEa0qEKzHbC7LIfdT6zfi7KlBrC5sqTi03D11cSTwApcZ6NvABDTOM78wqmoa1Vwm4+amd+7m9YwqL08q53pzKBLJJJob+9z7f3EAV54Ar+mJ2fP/JyCfsKSqa8At5bYvdCeov451biettFiIAmBMCwYpVgIanN14ClVjTjFDvmW5pOuG8/5CZUk5bMB+prWR0If9+LnafPA95oPmY9aj7vtDFxKoP0TWv40LBCAan5gkem1jXQE1yw5wzAn6kod+a4JEJlwR697Z8OzEWKgmD21LbQq70No1LFm6qFBuJCmxGx/tOydUQOMQHAdzxamu9SiwDwNaWT8bcxER5pJzRUhhE5Rzbl6c2Zu6zZluui2+gghK+v8YDAcCNct3LLeC2ovPqhiVzvwrNt5IKO4x4BUxKqq3kALZTOR/6qTXCp883OlqAHZl38zK8GoeAUq5QxexSR3CMonD4fAH4YGs1AQFOlk/hyBKl3TJCC/QgbjbJNqIg+9IJ11LucM+vUgI0qW7zNpv6Ve2VgKifC7hogBqdn86aQcMzJOncUo+89QGUjoHW9vuQalR9etLPLhczXm+lSgRogCHYD8up78RFuvW27CaSZHUJDahlASHuu2k/BtU7dSCEFsqQb3/mlmigyI8RALgPke9pKiq4DzTKwf/jYJnnwrBk5vilNNTcoqAGZ9emYELCY4GoqIwF9OLYe+I5c7nvowUZ5K4/4AIIQxBRu74BxlHOi5fujvZQag70csUSdzr5ccot6jhLoVG0U7CJPkY3HN9iEF0Zh/XxD/BxjDBgm2n0lKm66FBd4v2u4ZMGYs+yFYz8NTGPnepaJnC8yEDnpN6SO7uP85MA3e1cmGtawH3eFFU4cXSNmniXqhoBzYun482QOhEVdN0ZSNk/fCAksD1y+IiJ0Vaj6ldgcqEnANFMy/CoKrGi/+Aeb5nvbSVgK3gs1/8LrdPgR4P7ZmvuxnWGkMl+uRxLj943TAJyVr1VwyQBcsVKuvIUzHzIMcDde2moU7vlzATMCcUaX07DZR44FTJDh2EkNeyHPHhG4m2iRixSt5gKpQWcVdD1YQ5NzYWQly7+IAY3b2Tcxok1yfnWcmM87o8Lh7S3S+QKh7spXpL5vWvO192bYhf9YgqyTtbjlsooyLoj1Zba01F66Kwl9OIqExmP4UoBlRBEO+mDPd7LAIrYRgQNqG+v/pYfBlGiSgaEe9VBKGmSFZtoGUOF68ZNc4rBXKnwZVVrxKY0SvhKd2bhyTd1kcIYa115u3Zii5FcoHeOr3he60y4SWDyQ9MuDBZjPu0zFFm7Ib8+wfXlstVIGq0/YFPQmC7PzWV31TdpoUKCASyBhRWRGxblol97/5vZxN/KTPlnjlYHyjs19W3h6mFV9DmgslSrIvSDSzWskaYpqVYJ5Qgtlr9rPMEIOZ0Ihp7Rqqbmne9IDWLlFhpPpglcjnNnlX95BjVs51e0l7txzxW8w8AILLnqSo0+UPDxqJANnjldJ5OY1gChWEK68XG13fcZ0VamsapKjdVwUtW7hyArpLmgKg0p7Cgmi6V12jTg2BeQ9YuGpPH95Ncfhx5x4nrpptXx5ebKzlBhAD5SAGISXnf4DABlqmNczjn37b7bp+NAbxzYYQmULG6yXv9yu8kYhNrpCOphmtNxGr9fL10uKT5kDjQVRR62moeRtnEschEypspwV61k06ruMKQeXwxoxe9fpaQyBZ/USpLODHeYmDrI57pMgIozZRFJ18yzbWbSQg99E5Qihoey6ZLbV9oZN0RuhHnOyi7OzFEB2T7r8IPFC5HtZxu7WVCPkh7nnmTkSPIRmxEUprz/2H4gVuW/eLekJIsIjau1mv83Tq1qi6kFM9U0YvaG0YRuMlEkav2swLp2AOEhJm/GBxuJMKbJgp5jjfvQP/QTP3igoEOEGnfAMTSypQzL0n+YYkOUSWpfI9nzZhkd94Td+exMywyVmNjARIsIACpAezMRuFDkC+p2vdwFyvWfiILDiK0EQxWsG+ltxRrAFppPxhxgzrrvpe/HIgkGH3sSqvPmFVVYXUsUaMk/5VuNUsHA+tGQHR4xvt3qX1oQbLRzdxv5fNCrjVYYANfZkqibxKGq9xrKD3PKYvxeHIcWCSVYXwC0AaQHTRZpPz9mO91qMdrbplVs1p8q0xybDHxXcgxY2B9W0Sx/CBFCOf8+W6b1k2/asR1dylPsjvTL1GbMe+Xbi9f/oxw7Ccqyi3dnyyYLsjTOV72dEhTZXZByrOkM3gaH67ZgIOcuU+TLJ9N2vDTfJzGyL2AskA+NGr8oJgdoAWr6fRbRTDg+L5K777K53RUQMEygqrE4uhCNmpP9aJyzaxM+N0Y7W5hRn+lRlQhc5g8m8Nj2VzTh+/T03SLcYrsew3xGze7t1lYtph22JDPXJhnqqX/G+J0Ylmfz/YTfCOO6DXJOjkOiCLGU7jNQZAt5XKDloWOQwFMU/oZ7kwnro3Rvdrhe4dFKCudtEMbzkWoZ9jbBEZH6O61Ef3gpEK7zWrfzpmiwosqV1l7ekQbuSbWI2wui9+DSEu344QYoyPvxqDKskSrwIH4etAOEqlQVAk+87CMDTRC7Elyq2JAlc/OnfAoRuUaIvOi0FOEl+8O/Z9f0nRlUNc/6AFyXIXoU/zLEeWQGnuxtCrM3IrvJKnLlCaTipPr92iqwUbPmfSjOMHlxp7jRagxnH4Rxup9QyrnEgwWGYAqoZYBEuPhq6znjs7prWw3QavvI2gjG/FH8ceR5NRzWNx2QBSiFRnzOKb/cqg8g/qFKOmBEeNWJ0ETpPhlGR5enF3PBAUq0wfQrru1Ink66Q8BrruwDW2CjWRkECZDgEkwgSaA/yE9LoHgvp495jnLKB26g3LHYbGRQRwm3ECRyhgCiaHubEKyF4qdc7n+p7+eoo2DHVrJpxqylBRLJFRibUSQAsBSDVOnJxDMFQgsiZITHltGdZhFxKb97ITwHciyodpt4KMnflwCFNvJDg6XzKX4s4FM7f5WZrMACBi08lMX2ZXiGiRkaYTCNszc16N5FPMcM4lKmn4wrUSupxbBoEoDsJ8Kvy+iyeVcG9Uqit9bq29uRYaVH64peCaJ9nc2j0n/yexQLco0VS32bh5pkGYKM3l57S5ldEuW/Hd1WtcUnF3+Nw9GlTwNBJBTPB2sAnXFGDVgJnImrnpNVBEgOOj2tb/ce5I/xHfoFZ5gKZ2Z9xAG9mGOMswPntmne82NG+NUQaVrlaZ/z6hbGut4LVYCuuI284lwgLyXu/9al+kNgwpZB+ZmTJas5XIu8pE0Ndxv/nmQcbli6odtUcmPiyGzbzozP0k7n36aQYpM3e+3xHo5qGJFHIe/DJSpnzEmKJgX2us0rqW8Zb8YZORhjWfzOWCYNt35QVEWDTIyd3rgepr0qQj3U8JghniB7Jp6t4op4JWpGGcCfbPnkxWBryV9GaQZZicCNZlSiU+lM5IGTPsLG4Xv1ZY8JRR7Smr24EN1YaM1LPpuII3puCTkhSzAFx9RONtAg00D6Z2SYeWgvY3Uso2wLA2y0Bm+89rxMf2uqMYbkmsQE225oDQ3/TD4tLk0pCVWeONMYDkxyqw7jvfHii/yLQXLZvA1eyrUb7By2kVsdzcEzAIfeRBXk9me8urcKH1Mm4dBxn+kY3005WHJYU04Xn2bYc1mwQsc/aa9O0UlzBWI0WAuqzEpH2KO4ACE1Gcicu1lSu/A9EsbwSwVVOxsjvuLS7XLe0e9PZk9bQw/CtX9wk5SznjkTU+q0IiLjhvfbWtoaayV/jFsk3w/oMn3Nd6X58o9goTZPCRyptWsNyUQDeNXciDPmZvSzyvAoTKwAFIhSh+fCk2iZw7Zwjs2qc2XVinIcy68mxngwTuZTR07YeZApxf/psfM2Q3k63nnrs95EYE+iWTXi4SH+EI5F5052F0bNV7hqt4NCWo0XFCxG3k9bQ1ittIoJ2OOQFoVrlTLjoIyCrf0TZal/XFw2UauCOmnPQWdGFkCGqNcdDar+xmrlrVtiQnXXHbhwE+2osCSMTzeTeP1kpXO2KcXELocUEFnk15Po6TgGchFqLkg7be76PH1T3iw8GzPNx8eNgu8tTyGgrwO94eD+P3Ft9c3/sA1sT9h/9EZ1fh7wHsnz/8EyTVUe42Z74eGO39uc/n0MpQygz6GwCPY5szdIfe6hMtLUqiSUuCL0PCh3rLNH1mg8H/UHnAueW2pI4/TzONy4jtyEi0B8N0PdfefJb07Uv+ZEdiWoTiXYZ777PEVlrBGgChXX9cTql8ks+GtM+zKkUVieFbcRsQdRywH37qVIBkx5bkRKnE9Pcbf91FIoLQSW//jg+ZwqQrDVRbvh8ZvD3wec3tRyuo6vGu4pcFA/OXJ5PVjJuSSTR57wbiSIr4UT2eMvShtGOet9aWRSiYDXQN+uuC5GCwZgWoxq4xI+5Dv8FW6dmxKmqep2/oK843OJUdNIVvah2DtPn+mKQHFxzkMgNi8S3qXvh6Z2HRQzqqAZvolSnREW/yRGUaJreXen/tJDVYF/4bxvKfCY9Tq3SYGDmz9TFlRMBK3TP/R9F+spTubbD4LYp9CsFoC6QFWmBcxMM85UEthdBNEPCUk9/tQY/d6x/YuNAGbAQxp6dy94cVz+n40QgD2+NWFBDs2hstrymV6PMWI2QZe51lMr8lTrdDEzNrsKOid4i2n1o6rIqICIcpl31ON+MzfEzztxFJ6vZghbLiHAT4QeggIdzIfVoPxpIqXTotS267qaWiSNKDFl5egfQlqigyJvKdklQY6coywNm2g2ini3z+Ty4DigFdQZCKG8RzWL8yE37isKOOG4OfTLy+8IjrlAiZm3cXGt7D2tXHkfhv++c6wAflbuFffmHer3Hz0kmLNvYJctxu3YdyXr531FkjvA8wuvQypSivnnm0b+tZzmsCEyPMAvlFqdLvxk8K3K/8DGh54Dd7yERNLIJQkfdh6OoBmBTZMpAsyDeprMOoMnEXGWPtzBBbjVqdPfFzu7OflfhZWEcAo538WrpsX6hSaMqQrg3X2LglRqqBS93IGaPMxnqNqtw6lCXZ5V1vITExEeWYA1gzCLUZGQKFoZczpNHLVz2o+WiqXjZ2up6WXWCaQo2tiC53ud4jtPOAjrELmOr5xGoNAaR0KXnttqNKRwpbKWMfyX/5odBPbDXkL/RxEOUNU+upIOTBPVzx2IUzPg5oQuULdoYB7rQ8s1zSI+uhpVzvndslc2X2u/FtD5C516JdeG8abyQWe3/7BCj2GG+esqD2XStPAf+qSSUbkjc/S6HN93CMwX+oZvAsRWS5bsWMEepGEnlDLXD02gj+OoBNsVGkIbOZloPyRzKScz5mlRdWbPAiP4Z0GIvHOMNS53QJBtpBtF7OXeVZWk6CuCUg3G8HudYLdoDiWOxWn7f4NPvdH4EkalVfsoAGvgbfjlnCxXGqwOOEw/cNBOn5akUWSmT5dAxY64Xv2a2JtYiKAdxzcRCnwUJ7GbYT0piA9UkJ65P1+s/WdIC+PYB7A8jeCK9DfncU1hUXlYgHXRBvrzPQ+2Re25fLmTCZr9msn5D/4deAK/WVmuSBVpgLBN59jSv+cPZhvXubPo86tBTol73bfbESaDq9FQTUOsUmvsmwx3Q6Ba2twdZHIZYR28+zOeMBWmrQPm67HURPPX/oH0X0ohYZ+VJgRp7//1iJ6sQoLb0lINF6JHaFl7jlomHyR7NxYRNHKmqcAIbUFje6O3nMubX+qVlagIzXGLIko+GfUvNc5gU1v57vmAsg1hO5z3fIaid9ZHsoFf3QJrGoZ0FcwrrSzqzqyYuJM/vNBovJTKnrYsYhgW0GAvNJLcIKkkiX8eE3D68wJLbXifDevinmBxJvaN+gNTcSMmHWi/6yPsCtw/AmUy6EHQf/y2zeeH/6i3boiLi+ZOnxgne9SqN+xZNB2j3R0rdx+hGdONG0rMauQxp7l52b5RjFSOIxBy8z7Q7Ks5cW61NefC1iQUGLvHGR0nAt13RTdGUWkZ/wsaDtcdDFSHoAJq/IWDpBPiH0YQixRhVBSQUvBrqfZo9BzVlC2UPUFLRVPGY+9M0lkFydzccaxZ9sGzx4HwLGiRiryPqGBF/c101EkTOBI7HzNUT03+7AjORFylQ/m/2gzqbGh0ry0Qx+jnSTOQorTG5CugJB3URH8NOMR6RgDmEaxsx43N02QrhX0xQzk1rLehwkZHVlQz2QsrLLLaHv3he0fg7J53cCAkMjk75Aef5EHjwAPurGmVEJ5WbLF13BASOV1hNQ5JYR8TeM9giC51j96hcUz6ayb5R9DcAWV8dNOzf7HTjk75eeADkHenWa4F5Z+7MZCkhKU966yaTHa87gqP9A3UONXh3PxBWrsKmF4FvbEo453DSRABC8FmSMGT3u7hiPgBHbwDiqccrTJRhsqVii4A5gdnmlot0+GAMMb4GAHGyrKp4CWh6aKOt7w7649TQjyuBCfYYA3QEQFChaWvib4y5B3CJ/Aux2u2Vzxs0nokzlLoqRhb+1k/swmPZ4EDP4biruGSGUy9ONmKGiq3X/4Csr0PDxS4fVf+lzjOP95Ejircu4QzAayq/1HSUhCrH8Y3mHK4uG91bBLvmAb9lhaBBTVtmALQHLIYwM0hZFM5GMHL1VkqUyulJTxw+W07WPzmCC31q1Kbl6Gv4ka4bfEv0UHIX2jYHtkjE3O2lP5Q20waMJVH0I+NuoLbQNqFMnjqg2cjHws3oLILp780sgNRxFHrqftM8Tl7WkVr4FHVdSZISkRzdi8n/Q2OXFKI0RRrHayFmrm9s7yie0LbD8SgU0l+932SwDUcrHSeLzR2sFSIk/QV743ViREbgquAmqfp3ry0sVOrzc8tEEleHfl98CM437GCgjmkaOKm3RaIPsZ2yrMwudrPeMX6kP0Cw7P3iQW7n/+L5gFKG2EahWAVq7viXjyYc0XQ9wOUV8MaEPaphhP7gHbB5id0Kcqvs6xYmRUxdMqXZV0n5NjEYhJt91cRyEFS86Lz/RApiAyaWdzu8JKQmyUTWh4Plp+JQqexBXufrmxHW1VwbYUO2xI+D55XUr2bD8b0Cfz3rFnRy9vNKhENQ4DVUC7RjN53TstBElDUlN8AIe/5NA5aaAS8GPUXxCNG7ArJPod8Ajzitcw8EizEcUgKb8juySs7PeJehfzC6gf486ga4Pg3PuP+LdRN/ucPE65VzkWv5N5MLv3BRT4desRIx4tgOuIXnDXg3ISOhWj+Jx3zgQWHHMbRjtLMECjR2DkOO9I+QTzkGbUoW5VXTHh+DaPezZmjpGyYT7dkV6So0DB9nRG8T7elbFPolxEGvaktXQ2sRAD+p3EXta6U/vq6qOkgVsZ57uH/w2mYD35XFh0ip310BODtOyMN31UaahdYHsd3HQ+tuEwEdFtseBmQzyYEWsW9wJdMEUDjIvSFrPDgyd/wQ7AhptdAkV3n5bE8E8n6fLt7Jujh59CvU6gfUIDNeFbfRpRHMbQqEVHIfV7VGJWqNRBnbKdlDuZSHhADF/hiWmM33QlyAgnDGSKOsr7D9oKFNhGOpFMU0rJghXpp1UX04myc1PtVSwzdtmKQaz1gGs8ds9T+qKvvuNC6cvO58KmSq1a9dhS4LeEadm4aS+DEWrdEVD7kWyWcaRSOGTADNmjjifBB8bTg763r/+Ey4VHjp4kr8ht/z/y2k8IyJQCF9cJG7L7kKcpRYjDQbYA3Yth6N3wPX6F9gbDxwffG7QQURaytm7Z0e5dKbj5/S1EHej1aRzZh3XyZ4YkRjw58nKhLj+JXD8zWmye58cFwnx4u1KCvmimCuF0aN/ZKiyd+v4Hb8ajx0GMmo/dwSMhBKNR0tJHBwliSYf4Mt2sN3LAhHKw59xinyJlRCS/4m57oD09sp/Hsx1BImC1KyPjb7jODowBR3JVfdQKl7Y713CBcs8/RTm0F0WIyMUPlck4N/C5uO7M8ocbbRuAzNGLEk896Kz72XShyYdrR03L5zgR83Iuns8FrxLPdRK6L34UcRMxJfHcD/laPU4y4lN2hpITEII1SIPnHZQ1lIFLC+mMDJrv0+YJpvuyPBXM51h4zhK+rf9KJ4q+XpfOFOKgLZIGJaFcDpvk+Xg4RkI85rMCubzkCfdgTapDr3b2KvwozVcUR6yGha8D9UATAfdDXDlKgnY5DDlBaLj7qFa6SwFay6qA77TL8gWelXYaPv1MiozUIExvpc9KnhlEPbukSgcME40/ODJb8RIcTyxOCRislAdQJK931VthhMRomTq0axBRCPxOMpJg8SenFyn6PXTiZd6a91/gszXMY/1db2+WEdHb+Rilu+HiFOSDAJ83PumKeflYMXB8kA4cH7vU6/ox+JNZLnJT/cJpJDASFMuYTSxrCwB9P/qgRSV+ePy/5hplRkLiFQMeb85F6l3qtvJGeBrBCvO9xO+3S8c3+6yyl3gde6kYZiVRTUFRLq5cpRlXhIG0K4xFerQyYwH9IMqZwsCm6O6wNIX5ay+6NyqwGv3CIHnHyS7DClA84l9cr7NI0lqiHlzh0iZ9HVewdxmr8r0wIP+r2M92iPTO6SWrDRaUmsZPnbbFlZ+WXD5jub+rslAToJWBYJn1QRAvxhOH74oyIBIHTm12kI/kEo+c9ItoI5tDaaU1yRX/BzLY2iwHW/Vy54R0S25vLwjNT791TShnatnVbRFZouO20upYQsnyZBfGKk7kimNymcDAK9EZlHMVG9cP1lEjxivKqD+cpLbTHGsRuzu8eopxG/vsq98QRR2z0NTMvNVXV54gEDZNBxsVqcHCb0BkkafwC6eqohz9/aeiyyPZl3gMzj2fyRMqxTyqnHNVziaK7eYHkkHT0+30+UxMw2HhhGaAcrbTtXBVMm1JYmwYX5RNGWNnW9Rp04Z2nmaOrazAJhgRDWGu2PDfjjly7gMj7ZA6bUNibDrE0jvh9aRynRZXtT4jObVceegGdhyz3mmh/nm5X/CP7gzjoEBd3bukz+w1FySN/ymuZZ2o/gu0VmfS0NyhPBkowgAA5TebEZFma4qLprJXAeOYL3jDAVwo6MAvnbvK02sfi/Q/0xlgPcSePciddiX+pXBh36++zOMOZWNj2A9nYvB0oG1m4bBaN6FAN7WEZQN2qg0tviZaZ7oK9fHaTGGwTZxXf+UPYYThqwX2etHHvwlys8FCZnpQ7Maw4tHuw9uPdMdYIurSkRyPIhd3uP+zjdmtmvGj3QWj3JPKEtv/88tbPjf3kgPUpW/DgHa5AIXMuaP4UttCXJx4XL1zFOK7CUP1neDZqNKcNKz22fFsyPM4/cisgbOIH5Do3k6QOLWqlUEHwYNlKvdaiPjLTM1SUTbWRDlawg+eSuvAgPYh/zPAbgVn6VLwVb3hGFECUreJEaxx6db0qrtt8l4/n8dzZDtWAkLRDbkxVUTYWzqVdv50bG4tqfehExW+21F8CP6SVphs7KeBB65URCVlERC3K/+9n5HCQdCfbHKuD9DhwPxmyYWRB3+0JkR4kG7VIaA6Pg8oLj4YF8DXXTXxIibiS6jf47wCmqq/VTc/BlvkVtkx/bfbzz+viMk2EbCOADTQAagzsTDVHX3Y2hn4B2aO5P7oQ/VWZbH0z8v6hIc0kGxYrUVvm4UH74ltWqHBzs/v5CkiovjRSZWs2/43DZCv75rUDc4L5sZCHJjdne6jZsjY9rP+EeWybEN8PRnHmBiStdlYIsYiGTIzVQw3Sx2yTSSd+AzX7BjE1+coM7JJx2adBWaSVUtLmGUv5OSx42PJBcEB8LYyk40KI2vsrZ6W6AgHJHg8TzJ1hDAA+HZYyVoWEk32eSWugN9rUrdEIj9o9XMaqtdzMU1rJkrmonVyAobBQZWEoZMKEjueBakrvNGLsjbWDt4Z64fr9pSUfFjBE86/n6M+INaMzTbqzichLgEm35r40eivHku1Cgfmo3IlxZwha0OE0UyLpRZDRdfmhBXYZ1NsXGp6O2+XmDhRynj5KuAtpjXAeLH4AyxAA9EyQG01sf3j4kFvaJz57oH6QLpaqOS6H3FrS9OeP3OvIGwNYIZ+UcRn/bQ3xNfAIlFzTBJ8HETlSBgGmbGUxTjPBUc7snv+x3mOjSDL2llnIjptgtLtlT0qN4thDj2Xzu2JRESX3qM14YQvTEnF277zTnfs+FrtN77iEFn4u3MT3wxYT0XViUk/xlISNmtmRdEglguJdAf01JR9igUsgGGbHyjR7P6NdgH27pZGO9R4N0TSNEANs/PT7cPINDM0Sh8CXvtVcvB/YqZCzaWQXK2jqMAeHhIv1/n8C/zF7xOWZ7/eR8EA+d35mBA4p0rXGylPm4NFYMJFzXtaD9hvmByAP8jSCSO5UqnR7kTFCyWvMYbvCG6SMJg8DqsvTJl07oXZRxM3gNZXml2Hd4Ga0kyPQw/nGpMbDxKpCZ/Lg+eFipvR6KMEug+0C7yi5jFH+Sbai1hq7ZcgkmPcgMq70fqdOr/qu2syv+cD/OR5C7x0LKcWp7sDiJpk1MBI7NRHJTABVJQGOcNPk6qGZlWAffhrMth0oFyQ7uI7I39VrlbcBCGFnzRxXaTHlZ3A4eHfM5AtGpaPPG/2uJrjX+qJtoCYPYwpFbDEhT8P0NhNHkwvluPGjuE7lS1P3EEm8LhUUU4ghJVSDSj4R1lM9Q9QIhbvKxp+ebs3h6t6hnBGEMH/ltiVUvbhunQeg29jhyo/9UEM2xS1kk2QwIcKAdfn9WjTu6MqjSNl9kJHT4jdR3jRXO0YkTu2hVS0UMgnXqtcGgJtZBYEvs5emZlAdF4jrdk4ytEkahMR+ia3+EesZ5e77/NtKwqokhz5K3FZ5B4mGnjGbSBtFpEdud5xeyeiFFy1CQgCaIgY7Wzzfe4oexUFhVj+ld8pP/EAXHkUgUphxZ9obYQ2HG3005SCYew+ScNUM7aRugagnGUBws7epCvEXP+bXtChC22OEed209Mq59Jc2D/OdrWa9ET0ekO7Kg2qDHVdEgM1yCQSN5HiBwMsMk8xV/hYnytIaBRMOkgTT2ds68aolCTQgzyuYDvc7rxDoi35u55MIAEL7dzuD6d4YHF6rFj/gXsur02g8W0Z/slQc0A4b1EC4nrm8NTcqqNS/WYWlAhEtUPkv5ELrNkSsqn3UDR9QPrFYDlBhQ0BdQv+JmMMnhg0o2Y5yj0MH9FuRc7sC8vLb54xgDXKNiSvqUlyu1xaRiRVLAYn2d8Uwdj8dAcGhSUvJrd564b1oyIeG4GG+um6cSyLZSpf4ZhXw264IfVLQkVsa+y8oNBqLs/Ky2uXt6CEpBCmeX9irs6WNk7s2m0V24K+cKUm64KAYAsP4nEb6ot5jl0Ofh3OPFmfYuSJzu3yJEywHHiQa6OCct91+UjEqdtfijG56pRsT/ocolvNeIvIyQRuyU2+1FMGM7T+4nN9WkBLw7OdIpiPJkOb8mbveDPEX0YpXaHe3q3YelY+dxU2nlGaJApCu47fgIMPTmd70vxZBUDSJ/J/vS3B7602/48D7tdbPDfIpsxEQd1gMlWVEQGV8mkL2gS7F5aPrLjJzzZ/RSSkpHk12opM4VbCBgNRojtDtY3N6E+gLY7hEpK9BCEY/DgW8GighVN77jbh+fxfZaE9upx3dcJu9cZoocTzP3ake5Dun3hEVLKDGMsBKUPQzXf+0txBNMwi3FTnCPrPFirDQLnuFm7i6OsI+TDteTTpBneYEE7fWB3CkCkAqsEUdPPNq8eoy1xxZIqqX7Jmi0tTUSL1aIaZX4OJtat8Hlmf7Xwq2xyC1asK8hh1F7imNkr+dk4yzDRTLE8PpsD6awvrJVSd3PrLQ6VxNEIb1oqPTO5k771A5rmnF3FUTHdxdqR4SZxLqiRlmtRYfROXwh1nnMCxlSoi79d+cNUnZDCb2vx1E4bkwc5EC0jK8UtQx9h4EDFoP2sUjt2Aqin70HJPLk/CipayKNVMYoTTL49EYjYQ0BvFxpzu0Y75wvkQPpgO6JG0cak7dzVus8ipIiuF+YfiAmEWVthN2QgKuie0cDot/+WuuyGhpizwUDGDgSQt48x42tZmpfJJMdXztCsjvK4KjtlpCBph6UP0JOgYT4OrvrPxzb6ASOqGn4LzsVvDrJiyoP221rA9534bYcMl7I4pLnLiaBl1vy+SsKcgYRT28li2wLLbqoYfzslUrjduBn6KXu0lT6DT6gUN0D35Mv1/RkgnAqkZGO5CwcYQZtbzmn1ffAyo8FU+MZBBz30+5DrkI2YtscRC291bBmtJ4xx+V+rdEV/aw4x93bjSqOW0hJdAPtrBf3ciceN1/khIcB7tNY2zqlwDy/oBRqxLsTnUqPm+fnuUFDvXSn0ZCR5lhpcHEt7iFiIxxpavaJy7A8medAvU1ZBoY5dEsbeF9LSUlpQs1cwVakV4VmnI9Fu7bV6RJe4AZ2wWDuPgcF10TOSmbo/WLz9mWAwaciN/HER9V+W0tbK7E8r2b2jxoDcZHNI/X7SSYpdl5ds0tzfqls/xmP0619Dm49lBAu9K0xoI5LW1I5j+qhxXpDxzEWIjv3vQZKFLIHh7PVgue3R782s9NuFBpzwar5scM9fa7bsc+Vv47jLAB6j88aOnBgOEa0jKPQL73jut2ld/K39UfNScvOgiYuPzeANAfxGGfJFqQIc2LymVN3PRmyTzzxjitmXIjbfp2O2qvjXOFRSGyIguVrTyZyo/ZkiqGi1qSHjnE9Uv8ZJhIOFSCR8zpYA54Cq8E6uVI9FySqFwNOFxk4CMoMs2AxoudE31PhmeP88+6gKGTgL7GeuRoWig7fkYfwEYBFSp4NV348owqoCK0mISYoa//UTJUgnr9IQb3Ss0oKfrGqFAsALbIuuPVpMqfsBA2umvV+eUr6iQ6Tg6za/tuHlA63+tjhipkUI7csajktmJsoXQw5N+FBbQVF9WQJaz1E1SIQzCK9m2vW3TZlqUkzAzN6a+wKNxFqU7/iP+EnIWShrt80JDPjqu5/iuq32fehh+0sNZE5vBeJh9OePWtGMvrgXdCMNOwD2+abzsqvL9kaIyFzEVYvcn6Kra6OD2ZAvtqE0FkkmSUGiCx+pb8cKFJqMUYUp5M9Z6Md1kuqoIq6YVa+uZyOHIaAIyHihJb/rgPLwPXPGJ/kA6ZrCzDmIKwN2hF2Ags/SKrQE/+UjzdIV0UMbA6uWZQl3233zj7/LWpJmcGf3rtucTHrPk4hR1sWfzx8g6Ol3fhSkj009rpUFsZuUPfRtHmS4NQ4byiGcq70HpCDMtemRY+bECIGMDXzPgdp3LsK7NSmoDKhWtEboMnZaGlRN9Mi6wW2mVeQsZ8S9iw1UI4+salCPniKJSxBV72pn7pD1g5DqMc01UrN5OsGpq2dpHXz8dHNqw4tRboGnyIBbBgHx9s/6Yx2ENvaet3vRrwLWM+h5iGhQXaOzHqNX3GwcYsoAecEDSNX6w0dEGxryO8ThOrO8Gn4C7bHIOskSVWdvHVgVZQXjwfGM1gF9CxIDtFQJXxUM9xQkThLyY0pqhuhk0bd/TMmn1LEA8d/mCfPyAPV3GCUvN+WXdRTrHYfohrSIKGhMUkcfXwEWJhw9nawBGjvh5DsofQ/PQrt07rVj3Km2f+xw03dlv1y4m5A2xmC4WGAjMs4BgOQ50/LHb1TXNr5nXNR1naSSR3uhGsGscIUT0aW+byHuf9jNljq2rpmIpw5RN7QVAoBIeZV2LWjKxtRC7oDZUyrBGk9fNevbrjdttIRhdVhCmZiRFx3AtgLFex9Ere+pDOykr9j15yR+ZewaVnUF+j6jmYxANKCSuoUdPE+wGH6BAg/T2VlmryajcCgsCbe5D0OxKbH47jYUBUI3eEZmDH94912wS5Z6NFu3BjZc6qeBpQIKrMOBBqryK2Wg0KLTxRbs3tsepIa1VHlmUGu4+A0tioHSTDyzvbWach/7ibLM+suEVCOy/NSEFogRh4zH85inUeeH54C5fb2r6xabOqtv5Vb70ZsJJfUBdgEM/6uaTYmjkWvgoXPK6xPfg7aw2al4PxchsqVURsiasq3uNZbFW2qO59JxR7S7LXJbsISctXoqb/Si3hYRHvkvnG+/m7l7JpQonEa8wiTiNqDBBhyvkpTATWDyDsk6dwfq7UwNYED2n5M1p+xW+6msqS7GfrZ4xY1DvWXRJ4yEAX3SfX+hZDNQX4yrcEMZrmODHIRt/XaTZWuqMK95EJYZEQ1JnnKkwcts2GhqXv2iPIoBIKd1i75AFo3msOvoYRXHXNz5gjEDVJaeqp7Sg+R5zC1Xs2eJmFdxIST1wL6G3hpo6MaA4NPDaitHUfXVtbEOdtDgj+tIfaGW+4zaI80A2Jzmg6n4fBUg/IAOLJ0DyJxOnX8riseCK0RRyXhvniu6UVqEQOLRUiaTXJ9dW1QoAYiOb+DN6OoE92yhe9O/2s4IkaofNza90V5Ns0d/f2zvAG1w+yvioBj5FVd5x+3B1GZ1LX7rBDRfUaeJT/hLmAQrVsyfjOXDGIgXZ9OoPZaf3TTlLXJaR/1arw+IlasqiYqD5C9JFIB2jgzl6Kt7ceYimzHGC0p9EXDE788itG+Gxw4TJVuOd5dCCbOhNELwC0Su7mP9vwb0pzbjBguz1fMMeUvGMjkjIt/DoFtcLQQeojfKdcYiFDYS/WzEpM0JZ4TzH0NlPzMTqixXRGLI2QNlc0k8BuI6XVWe1yzBZLB2qrUVu/XHFXgrhJfLKGFxHufKkhmwW0K6nsij/jNDNTh0I0n8XhNZCmVYpUdN8BmRE1EVpMUkZ2BYLE+HXGQl3Gcs3Z6EHDp+y+oi+hZ9rtM7DHvzVy5aVa9VOGLo1fl4dcyjTGnvsjhfbzwMYoNxU3s3YuvYwx13GKkZxx2RfXml9wmgs7ZQvOUPfFV1XiUyKeSITzhvgomutHTW6djnpHHPMnvp4np6v2ihOSw1bys+ysDQHNBA1pY7RysJ2FZG/Tcvi+EPU4OhnxaziHOEQrDZUTigDYqqnWlaIjG4n+ZC4mgKnZ5bzr7pDJqfgIkKv/Op3zzi0Ln8ZDxVX1HSwu3pCymlvdBNODKVktjJZUaDGoMwXzAjx33YHpj0PV8kGyJDgNP1x7FDgk6k3UV1XYCLai+jWkGy6U9ks6TOE3MUUY2xDdSv6gfk8cCVKBGTaHnASvegEmg/iqA6UsU/a0qAWizEljDGVB+8P3fy8lm7/kXDuHMt4KahtyirM4tuhVR46DLvECKA3xD7e1u2AxWDNl/AckNaLs0gsbUiQaeGVLg9PBhdvMM/IsZqM/0Hjs+x/bRRCVK8vzVytx2uMMcMP/qR5BS8jg2WkvjH8tfrGO3ja6GuKUxVTH3o7Ms40eWddcQsFSXSCSyilnGDyCc6E48+0DbkizcWW/gOn3n+d4PaEZ2ymX40X8l8mThP+DJCxWe3VlJvaaEliqsJxjEuGbvx6HlAMUvLx33aChKLwTJnOGVC8jJufmSlzCoMnn3xef/8XNiMStdH8BACluzIsaWlH3bYcHuzEUkeP8HxP7Z2+U/VrrS8fcObQmGZX8njl3BGjfluvxjTr+p1pK487EeaTqc47TVql8iYuxi3l0eaKHP9RifXEPtavVmBWZcIORpg2JX6srFg38fUJ1tsA240pGV5XI8lkJLjwgvIlCK6FCI6MMFVtn5Sl+GxwHzjOZ4MnhGG3MEgUl2TQfuwTh5VUX7d+QLI9oY+MwdWVx0h3kIesQuYv6yQ2S1ScURMXLQtg3g73a4jmFmu51+26E/vQtmPDt5MAFK7HRMSXiECQoAQxYccOBqAFj4Klk++tK8ntVWhgK7XEwUzRteUzVUBhwbFMmmjOucIWN7SQ7IJCxA2ZqRijgFhkA9EFk3Bzsj0BXZA4C55GoBLenczRaYWHoVA7furquC+KN/jyEfw0ep9Ynr/my4tSczXPPSyRdbhjDernwH8atJfPIiK95JeadX0uLGJGWP26Ix1U9jjdAXmRfTIiZtkXgReVTkyJW6h67R3m3jCvUqVw8xKrxdsV0Hn4VCYqEcdfsRH3KyqDHLx4l8h3PIQXUBl0ji5YHpmxjByUuNXDIsO6BN2DK/y+DbEsHhjIt1n58QjYUicZHU4UQEGdXPy5BBiwjarrr525XuUkHHiVJwfEr15S/+TIPT51Wra6KsdO4nCTlQUb4SwP8ODgKEoKttlWGJ0Rg/BDlU2mdJFSFoqTraaOENtyVfI4pYmPhVzTwnyTWIPXNyigSvYzFZTNF7V2CBgR3dDJt4LDJYEVSraR5cj4psWuCqoeKY+401mMr9hWfCngHcdOI91dfaquHLjood+jUrlpwIYtC2+LIUOGrRxk5qvl1ak4YlSnt5fgcgyY2YacFIYeztqV9AbnfqpNLfmx7LA1E0jRPaySac4X0fNB33ckGZrf9Go6lmG8hjnnZcxWaCuumUw8aqoqGLu9UfrQtx753tzOh/nXxN1Ghvww8OwI6ZmwBkbpmc3lZ1fjXu1e9zmesZC5wjIeLxEXHVEtmYBe3fXauvo0vkNYv+0Qq9c8oDZKx5BtE7E9MUQHwwnMe3L/3YF6zzB1lLvG+VtxNyR6uxCVS5VPReLnbZVN0CfK8GQLffehnWb4ajN+/COZ+yapst6AFRc84Pl0ZDJ6BuQK8vHtcc+8wyG8Spf2D+cdBFUk7AB3jG3+oaaHe6FVtASkh8KBcwuTpHY2sVwhd7BZ1/kLKWj97k/G0wdT1hj8N9cqJO3cum78ziZ1b7+2368La3o9h3VrqTvZ5TEVl9MAqHnBf0FzIubg+DMgA1gxMF7rV6TUO5p7IL+FhfrkXWnHBeghnS7U6SvQq9/NBVY0VxPq8dExWENd6G9+651y5Rjb7aDdHQA+0Bh5Z0ybXSSncZUTs99zGIrXOZVdnCWHv3GYDYGw91Ab/UEnR74DvAaXNAewN2Z9pFm9sKqDrlJIO+KaoZLo/+jMOM2LvTHL8X8AM3/uqIISRAUE0nB5ldNRxCSx08PmHT59/hYDwn7fTDLVz5DY9HVEnWGWD/msCK0YwW/8YY7LGfCsnsgktRmffP+86DFLfJn6oJy2CGR94CMhQuo1VHGuLnC5VhxDOPw/+Bop+JynFKxCO0bwNH2kYgMmkUTzGZOWmtcBxC4opA7NRh67N5WfiQl/p+uCcXcCcJwqSlAVkoj25J1fKrrQRTcYJuwxGFbuRXXumQZ49Yi/b5MLOzqYk0PTCPmEb6P+j8Rz0JoC1vB5PfI5vjaBCx6fQBPb3sIdVhAjZIB1JQKwvWk6vXp9UFwoES97y/HZNph4FtIQueNEVj0tGVDVxfD8HGmdK/TB88VPlCpV7bu78x4ZZzXF+vMaT/Ewn/o6W45TvwwejngjQx8ZIdikVCt6onGFrPZb8LX1lKGmZJicLgEzS/9VsG7bJrGI0zBk3x9bajc5g5G4uFDa3CbMwSqc51ex4mWED+GLLTEN7ylXIJt+0EfUM5sVTQX8IGT/HFSeCZVq2aIzOpVdW0d/kWqzkidaNj6eT7ltQBheaMV5hC/qnYEnXWm2S+P9uA8xlPqbkwwjPbRddBwxDrlnjoeUBkZeZP4vrvC3pvijR2BXfSU7Q8zQ0U7gkzjLlMo+kJpjKaHcA34/BK3hG+0QKaPuNWUQTo1j0ElM1Y26AbCX1dzJ0CRC+ckErUMouobUcsBRY4NcBnnEwhRCkr6zY8AUpWQZqb8HcRRu7lX7rYKFiiY5LfxDlcv/FYodUIhYrb6dMIeacifOhzP0x3DYL/E3LcyiW0xQW8KjvQsh2SrMcRmXBPrtMTXnyfEC9BAng+jZuaFhm3D/jJiZiXEn4SKDUBTs4yO5ZsFTOeuAXv/o7LqYeMGWVA7HZEfekHhLay7yQ4dLEhSWTyo2oH+nezeV0jehD5s8+Le+p6nxbiJBUhWXtCCAgKokzi5GRsNChK8slbq6xb2MPB/2KdSyPwsRTUgEyZMMp269YaolrPgG9gfp0t4L38HHKI90qFoi3F5HP6AyXiW+9HLrP1cdQDgF5mKujhJZMJ7XK6eGuBwFPpwRTxOz7+JKsYUQI/Nu8OYcX2GRRfqr2bW81hSISm79CSm/ugInBuA4301sS31WjiPPwE7DcuB+PonY95VMEs3O856ItlnhNxk9ZWR3ia1GKOCy03KINv4lUoBnObaPKj8xbUIrFK+c+ND4fjZMy1HvRr60g8cW1x9wDLjKQMAzRHtsIY3LhenbfnwUogtJDPIQNoKS63CyPSOKpsV0JKKS4rU7CcquMrkohrSkG6oXBqfh3SwUJ+UWaWrNydvVp11YVsjPZnwBJf3xyYg7gVHZegDkDMEOg/gW/ZcpLpyBzFst4XfA7ePdojzys8L/wESOUQqGXh7WJ1QlRxL7pApgazWLsNtlmwEIH1RZnKoYWwxUPBUG64YxKstyvRgsQ4c3b1HZjdlieF2O+DFYRy6FbLMoj8uXdCAkSKj9VrWbfHrk/Tce7iBP7SSNdXYvDLjfWxEv2Suh61BSoMF/jVLpkepRzzjdBTXQUuv2hS76CTZcwW0DouWpUaQlTk+pV3AfZ8Tu6ELie2uYMAYIbK98PgnKTpYKKxCf7BlevvSOSUML24CQG2OSBWvnyBgjlcYNIljZ8K5hP1ZQ1XV4S2JyCiLxS9gWlxoOjwtJHAFgSSubYN3Vq0+wK64dh0eZzyUjIo9wwPkV2uMB7L5n1oSm5KL2pskC2l87Mk/u7cQeba01DCGSvlxl8+lY9R0tagvf/6v1KLAJIyxJJwsUbIvujtB/zZDUU3BMAdvOYID23bgbdkXtSL0gwAx556+8DPfjYQyM/X1VKUC1Q9DFitD892WlKo3zC0Q6Q2ibXnxYvWwCMIVVIP2HPfVl0ajLsTCo2CcLLrIiXz6FquJrbLBrUiMWdLomFt6CiHMg1IZXXQwlRFvkgQAbjDrli+Mgy3puDqkyVekPoafS+fPV9zlW1aGtvRye++2qdP5fUB9vM4jwlAJdksLYypkXCRWxYLAttoZAjSgHFE1PxtGoWTQc1D94LdbOcUvmgIwItpDrL5+NgjNblmJ4ohhMs10nJDjttdRzLZkZfCxeb9LfPW04Zgro0H7FY44yFaMwu8EPebwJblWbDebEyhu6QDiYDlODJL9YIjLNIr/dIg2rlwnv4ZPIRPjny2KsSkxBiC/CT7d0YYJMTgm6shjjVA3qn1+LqtmBYn9bmYd/5+q31+vP2jx3A7/hkkhbNQ8rBlWoivcEtySWJruBD+19jjvcac1X/hrNw6jNwzoLCj693hR5wkasfSSmnw2QcOHEJa4OL9wqx7pT55ctxi76pJ+kFzcvbH2zyL154ASuQ7rBxaIMgNDLvGtAHvt31CVq+fa951Ue0DXF1t0OVPa+yMZ7j5SPaY48bz0ors/0O6ua0kSpXunOQ6AK7rFHVdQVWD8uiQkTrQUKaW1M8zkhcV/DEpxr3WU9LmEXpkacxiX3h3qjqDUBmTNmAn+ex643i4hCu4frd1QwAMounwlbzwYopoy3NeSXL5pxMJ6EUug/pXnyQl6/T8WbeqpU2w2w8q5+PwQ48QRN6JXX25IvMXHn4w7qCwG57J0borWPyIJHvvAzf8Hxu3G9nZPlzQGMWyBMh017dJOTvu3s9gtT/NwvbOI/yAfhS6JTT236VovG2Glete/M6N7h083+VBgM7z3DAJ2XGKiUbGyqH2OJDxpwOavYp8zY+VvX42sp0qN+/m4MEZpcY7M/CTg+oRzKqYHfR9slWBrMtteOGzB7TzD6VqHl0Os2NIUT5VTchf8Vy+VD15ndkJU1tK27jkS5cmcJz6KCBQhoNiXhxhUz+9CZPUYl8RvsXo4JpZMwGdtQFVbVkkYzVMobp8C5FTn7p3M1PP+ZtPOg+o9wEvzQdrEr2Z4brqq2mbbZDbSFPc2dVBWDGC0U+Gu94lzKNBauAeEM3RuABRgiHHj5T9oFVy6D1Z71GdNrcnmwJjpUcIn+nbSSYnvxqTMWuURtfXISYO+FK3NAmmVa5I/8wdTPxz12nsqOcqjY4fpxni50BT3WaunS5+lz8yfH8UKN//+DA0z5G8ye7qa5RwzY+iqSc7BH5RHHWzgxgUs3Ydo5XJQ1j3SvfteTj6xmfbi8uIK6NT2jQqSz8UGdPzr6ovLzidtarwP7TL69MD8loUEDLcnXKi0e8Zo2hQAThBMSA1brio3WUdN/qEXp+wP/94w5scXjwn+PkwmlGww/MlCDAca2McOG7+epr6bGouYlbqZRJPO5gzr0A1c5nf2tJaJB7RSuD8e1q7E95Qp3+v3yxtx35SmUqwbx7BiH6n3aVNF/2e6R0xD9hGsfo/eBwgI9MJRCjlyYM3eUzGBdXuziefebrdhDLf/ubS+HrdM3aXFU0U0sadH4qwm+zaHhoXomXkSkjiqvhxZ4DtAS4rr5jPS0U1pE0TFPcdYwzcEv5jjcfrzkLJX35TlBukD61H94q+AOJ7uvT+OrhWI8WYk4ZJ+PbKZpvOPAJeaphiI6vf7Lwi9DjNoZqxMtYGyr36rPyfPq1BP2EFHZpvY8pl/XDt6ORiU/3O9bUttYOh3z7G7epQmMEnxmP05M6mFL4NO6BScwlSh30mkstpL0lIT99iiLhsnvCKTpU/PySogxNqaj3iqDR/1/rTv38zKkvY7UTP45W/i3rCFStbQxC3Tl3MM2UhC7iscyru5xT2ravfuXdvhPC8ZJszJiSpmhY/OP1NN2KA0hvpnvkjC0Z2/W0V05laTxAyJFlqO9GzfpW7QuU7Y/ZS+t5q276AcSfma0Pogp4qyKtGtZjTDTntP/5TxIXOmvoylubCiMHizIT5CESefmUdor/lem2CAAgAkIZOKxAO8xb5Anw/w7Qr4QsFvnzl0JfpFJ7Jp2NHZV2Yt+ynVEXp0j9jwbSLvF4WDE6RqYdL4WjSgwF/mL9KN5oj1D/QU4JSo2+BLKVQ6IKtl7ZLWn/+S7ncol4i6bmFu77HAzyM4CMGTmfRn3ejKyKR5T98U2aU0rT0dAMXMm2FTG9KJ5+VUTeobobxAznr8noO2pt2NUr5JQfeMUPmaPCLdawdhnXb7XWPOaBmRb5O8ic/Oy/kdvHdlgPtTI434XZMz6X+fEAV0TKb6+ITl1Qu2s78E9KKMwSI+zbTT2T8Tm7CWOuuoVaXDgm6owsL6oSkU1oyrDzoGPyr6lTfGjHov27ESbhaybJPYV2ZPsIKNnQAqsxSz/ZnVyjqoGfKC1ixbY1j2dt1VV0AJdwW2Ho5re7KbyVUurzrzee00Bg1YpbnHrZ17cAnBlF/z7zJylWrL3rRKvd3feWd9g3Lqw5+pvUKpm1gQkva8S1PEA/jBI/544GZGrNK2FsmrAlVZjPCU9kTPQ3EBT8AZq3KE9s/fNviAU6ZQtNrrCXvrCIVMh8OZR4O4DJdjW7VeiPRU9n8VpWZaWa7u/dfxcgOF21d9oTSor8dnVbySTQJwwd5S9o8Gv1xvBntm8e20vG73GgEGbIOpfGtfM5uoqXTNCB++Fwz/4fwVDVnkQQs4o/knsXd6c4aElvcereKMex2L02iJYFinLW2BW/bt41yfTxN32cGgD9JG1gEM+PCmHnuxcYm6Dp16/Gtkc2PGVJULrL+GfluPSb7ur8CKdhTT6QUTaQ9qtqUHJxjVe0oy3uK1AFC2OAO9JbEiaN7b9WLwTGlLlFK7AjIDsc+w+CNWsFzcVyiA4Bix9g2tAdVuzgmwdBvo4Kz+74H43a182psnC1OJQsEL5Aj7AjnQ5gi6GdhAZ/DERP+ipLaywCaTvszEUD+yffqk1MoVvBA92lFv56mEQiHquVobqCkH5iA/qnEkvarDFSDykxvgqwHUaQWMIyMcVMTyVKF8K/JXyxclEXzKLS4GN9cZ9o64C/WFo3REjktUQMXQV/g88OTANjf1akghbvxFoSPD8LB53WpYec20OLy5kMTfnJ4pwAnHwgEscvdZiYzJt9kXBEjZT/5W/hu7k7uloihEv7X357JlX6s+e/4yedLsKfsnVNHRe/gbAIC+UsqrmH3vi0WKlCbGRgo0vG/2dgd/JH4glNp+iOLi8iIr5ta85KYcO4F/2VhoHzOpx2RHPtKFAFTU7p5CvqlEYpHAXL0OgA56YuONa97JvFcJyXr4mcREsJLgF2ct8r8vfozVtNcWLwNLdZGJOVRFd9+3/SzPCWpW0AntKWRqIP5NlAb0WMbDFr7CCNcrMdafZY9qoC0Qn2Nl0dAdcPsjjfp2b9A2t+2wdlgXN/ZDscarZWuUkKYya1vWhq8WsrApB2T5/YNZ9XNUiM6JDFihkP6xRVHnaqjErbYh7gytJKn0R0tLWexcsbam6O8cFu1JcnhuPZlVUd2bo6rKPnkC/zLFRTMiBhmMw23kINLQa4eUTMIkCrr2YHKQO0xfnFu9Pdb9lxILVH2McSCZ4xdTpvAnDkyLAsLHTKioHQ0QUG33MOABozNCkwKuVf/oiI65dli0NT6S/tMghin8zBRXjoYsUgybot51Jns7QpcAF0LGHajAQMvQ6d/2S7Ydw1lXjS24TZVf/YX0UqCTcDje26PQtD6jaOB0VlH/W19bHlTQTGCtxzkj/mVCUN63RQfCIeEXoCerXWM5fPHVp62LIP1OwYbE+pPoNIyr5gYsxkaKNuxHX+f4uXlDwzO/H3i5V+KB2x8sEffpAlaCcpc92ZtQGq38mFBeCN6SZ5OfuJtJ30hvXHJiYy7teUo5YqmXVpYtB2q7DI0/VGCkLw/llx87p6iLhMtfWgRTq+DBEQEmi830MKkSaJojDYQBN3JYO+GVklzWvc0AS4y6IhMReMw5elVkFcEcPIgiilXZZ5djFFWnDZcHHUYFdOKJ7EehTmJZfjFgPGfXI6WGpaCmoagKGbofGRixVPSkMJk1iLosggRRB3nV8JZVP2hBlUMMezvDdHfXO9fWmFnUHkTpbrabQ1cWEykJEje5KD6v9/M+ls3IaVrFw4OKZUNcSjbZ25j7nGEnxhbkaJPCZh6SLJpWYBW3KJcztdHZjtgqXKT7MlPMTdq7/jqseXqYcA4N0jklVhRcPnibRJ7SMm7+6dbub9jAuO4VAHLgRKrnjzSw3XEqWUiM5KBdv7xya+hKUZ5uyNc76EWzjTRyLOYvAV8ks+nn+wkJyB+HeKCBVndN2EQEi1Bbg5G9iXNaIEfBuUa8OvDpyn2EjPaSyz+FNqftfCmFAJ+xjMfgY/Qgv9UDwGTSQWExEKsJbQa/WcmihckUGFF5qZWHDKW0phkBL6kAFGceEpARCqynJD5rTArU7FFVngIPjfttobxiahlNYxamTKisXELQnPMHgytO+OZxXg+LfrUOfhf4OnXjwigpTaGPCYcEzaziEmtsKntbFnwFHarsCEf/+2Sovw7jXrRbEtGqgVCr5SXNjYXHIrxmo70e24I6mTnae+NlVYFeW0FWzdl1x/WNCbEiUe2kspD9MB5ctc9WIYOaW8+Lr+1CuPESGUqx//EJIn2H6ZDJRW3Y40eSv95kD9/8Mr/HYonW2VUyLv3HXuyV0uFQB5rbvPBnCljcb5AW2KrZrTWVUpFCVbfS+gDcXiG5AscsIScKyHTX+JsG/hxOTgyqbYaOy67lW2o5xtShQ+F64efmflYJlNL8tu/XMTUqmcZEtDsPtVU4yovvxWnPBfa+ortsvlXLI9pVVJdA/bO5O5C4Fd7GYz5t+1qWyQrMm1V+yrlDArEeWCHGRPT3OhM/9UHpkuv9dzd0Fi15FNBqWz+h0PsOPxO8krimUdvfb/CI6YGKyBLx2Z385P2Ov+PRYBv9/jU9iZqhaJ8iLjhasglUJ8Z4LXrCS4ZCUvtExN7m3nuM4jqyjDuwnwsFw6zmmiI4BPF6FjFqDZY0pL7Kqg0aR2xbw1Og/V7rjHPcbRCbTqkcFO076NVA4lBdNZpnrF0tm2RsxwfNH7q/Kks5gBjAEUd4JoiFfieNU4Hd4d/8HdR22CyHF9BteZNTtZ5mutBZZjc35d/kHKuVqM7Uny/z9+Y6G5Bd471//ulmj1gmVekIOBtkqm4S1vciqSQqPt2fsZSkZNpCIfxtGwK8vm+w7bvBKbF/LL7xpl6rCHdw14BxuAlcjE/+0j+PhPEpsNFFW8CKOjkzAi5Ex94FpR+B6x90zBOlITYGH7vzkfDZSZNM1iUpPQI9dW/Ye8AJ6A29kH8m2Y87DuhimvpZbEoS39JCbEuWESu7Hlztv9NTPSO0oJw39pV4+ZqvzIhFJSfPNCR1m3mHSzX+JQ99WBptRyPKLhiu+2inOn82a8tjEzrFWEPkJ2Ypj40SFct6ikbkM2sybxOByTted9RPCn5JTGm+S7yIDnrxFcjGBJTem4ujA4jTVXh9VdraqhbAqYlxobwGWzxnRnljSe2fB0GPyvxp56ik3A9FtqUOkOBnrcvcBhrZQGyrEulFWRYuYLnNprpU+irmv7MSkjtwXlCvCJ2HyC5W/yFeXFPP0fobzwFEZP0bxBA0aW8KZVhKP5WtTZaC/5E4/KHujYfXZZ+VhtpCGfgwZ9qs4WO1v/HtBh2wGZs6Lmr5G9vFuQde66M3gTuYQwlEfJXIp9Gwr0jA8H23htAP9sfhBRZnUOEbaa15z6GG6OhqEryphxI0ifJpNdnEL6zpUDoXkEVq0U0jyfav5DzTN9pxaO6k6a5qcyW77MzLdmSC29aLdkkIOLAiNoTkomiPZHSOMXFy0bZCVffh3gHvcchENvD+MeutHDH0QCnKEzg7kbwNNfMjc7qVqjSoDljkE0vQ+HqPW6h4po56RihWfmSyuSwrRArABEH6vJkMkkuLUdwPFfFQ4k5svriQDGrnVX6Qo91iBRXA5pm7x2ko6s4+kj23lhvLDGmPCwbpFPQkt5aoUu/EKdRmTt2u+zQ1TX9PozHX1jIg6icDlYGEz/xE27Tw/mkZGJAycLBw0ROava45Mtz0KIOZA1bibYSsAbugXkHaYJocvwu3JH634Jzfum11JbgjEbqw5fE6o75VptIcgc70W4/hEI4ACVo2t5mveiG3iU6Gj09pE7OQfzE9IYBzhlxNuzkzK+s8xrGGcEx/tU/3lHIAdn7OdOUcikCUctsiYgb0gLf6zqnLuCUGetiKKl+ADbrxFCejipFvh9EC4RJF0BfGXToqPGIFuQqmLdk/Ruh3+aGQRQw8WRTcfmUGdNUZm3uFpqyL6ecfsZoDtGynvL6Wwo3xCksYR4AqLmYr0ajWLmgY6C12GkylNdVnIlB4yjXkYxk4iHMAEPEV5PHrO4qNC6v4dSMvgE7SbcmM8ejGH+eB6uFJf12cRzNAW4Xh5eqqirZvY+Kd1zIzulg+pSN57n5xHO52cDRZiGd1sePWCoU1JzA1nN/9UN5N3WLzDtHgqK04MHlIoUUs/h/Yljnf09AJ4RMIXWxXCpJskAicwYB0sD7rGj+j2oAVJjWiWNzRBt9mdO7UFbjy+nCgnOQQ2x1VmrIZDatNLIyvD9zNHntyyeaoGe58vdJG5Q/BoYTpgqASQ/UzvovF506VqWMyBzMkk+TbGAT9L3EF1sBlPJNwGQdxV2PKvW/t/95svCZ0ya6b6P3Z0lGdIJiheILPxwFwqZVgp5dmbrOgPDTTOqJ9ZM/jQqMHpf8+i6sjT2WdKCrBRgZJcCdFlmnjz+JlcdVn03gpeJT7oIkHcrWle9+Mdk6Is3xP99cVSFLstVx+EslAqVJ06HoLAOMn1taH4ELCPr0knz/SJFxL/dZJxk3GwFv6dX5RywHxrkwnNKgDyAD4VJG2J1vNoGxY4Vsy5DobRZY/y2asWWvEveC69BzBOkospXEER2/6Bw9wH5Tpk9VGlICrs2R797BcGFfIs/ugBa4Tzgmt61i44ddOm067dwFMg+7XI1BW7AQMMgCOwCT7HEqHeDjhjZTI1aD4vc8BR2C8LY0c59TjRPJ9NRYCK6iuKAM64AiaePCevLyXtDx9S3ChztQ4ZuX/N/vl5BtEuF4aIy7XkWC4LKOdIbJ/SELarb1qU8sft89a2maXRlenUAbkqV5CLjrwimpb+ikqXsYgfprZtC0QpD9sjRuGmcNFAtjPAaImAfZudOq6Lk7blmqqsU3wLzF1fVbiejitNtWtoz1JXHTKMeL2dcxl+FbgcsYe6K/DbLRBJ2c4WLy/KU5qjA81M3FmeSbZRjN2pA8PIXnEG+e8ru3t35epV3gYOqd81fMBCYHpb1s9wT7Wv24q0grL6D6B/xG9OVHtU7YXkFq43RXZLU/yBItmxcnEn6AJ484+7+a5CoCyczdm7UpmdsA2mU4CNfVz8kCTmYSSXwAzRF0LKLe91szSwH3n820agVSTZcvPlcWE+KUaTbyGXnjxKbYvru+uGIwRHa+wezWzE0JVH8fcRSQJSQ2yqcGzct2yheGEAxrRSGd+1oTC4BF2liD3FPDmuC/7rG3vD0Roj/o+FExejXpxt0ZZIYbQKnJxHZjhBDQk8iT4QYgC5aGr+hssTcDa90KawK6LuMZls7emBWYve0gknzxQW9DZjD39SU2se3Wk1FZKkXwe6S8xWJpih2LgeaLN6d5vRvU5nfHaNbiHnC8EdKv2lCvh1sWNPWBeNWws9qkFoIY/9yupuCc+xXg0aVpJrKAfXXN3JxLbwY3P66gmqSlzu3RG4ir5DmXut8ykFeqN+O5cjNBUwxsltqzj7Q9cTf+oN13jfV12mnvnl2S4mKyqTXWlZuaq5NqMNyMCPz8fZpxabV8qBntnJgqikChm+cqmcRnrWseFoMfQf1ySR2GPCmV6VSCWB0T6VJTaJGClZ02xKVBzOpDKaiybKofsL28vKjVovYSJ2blD24Wd40z7hrhGTvd3cSzTpCf5EoAlGyYEJLjirprqxHSOGJwK00SHaL3LHE8jiuilF9bRcSjb/Q7Aci4o9qYbT7xYHbxLsFjzsxQPRzpglyq6tPFSPvPMH6uANaewFKK8Bi0iHfx3Ut0Hf0+Kuhlu02677hyxG5MOS1o4Ayht8NYbq40Zivyzl77I8KJdcCNtjn3r6l8iASBmMSr37PUQImxx+qcWUA+DsLrarFhkE12iocy1vh8592OznFMvGfkwi3C3cKcoEdivoEeaiUr3mzTVBl96kM7dxpEFPbxNE0+Zt97e2E4xB6F5M1D0DtxfMd9H/gYf7UcfSpY4oVD2IZYReyZOW8mzogYovLjV6KwATJDylMZu+Si05zDh9/YLzAoWikpUyDD82ESLfLBx2xl4/1J7Pp8qcjb1crPfZb2lS7d+bu9ZA/srs7vMtI9cfyonEIbSg2y+uZoQ6N6KEDdqPtDoOhWrfouv7mSLQN+cHOd72EYFN9WerGxwoVXHSp9Glcm21BJi2R2XogiTgC42U3v4qcONlfwXJnxW0IEP6H6YMxljqKrcUOl1Ek9uGVvISuNqgKBUXdUSp/yPwE36N2CbWff1J82mWF7HKaE4hrRndLrr6DyTYaaQwIM7gWuSbk8RT+4qLhhXbbZ9HxEF8m470s36Qz+Ns8nxfdzBHZsdWwVH9Y2oPdTMFJsOWOx8xL5xW1VHTJ7DADqdJCw7/pKznv4Lkr9aJ3pTwd/42dVjsOHtcQCjidhcs43DP8i9S85oc7sGGz2IgYz69Rcgumh9fix9FiBIpjiRhF1dAj7JykPzyogJfjwHo9RI0HsArz7+WZ3idjVDFU3dMVocY6hPASzgRmRmcXmthzS4l1nNc4TcHqcQrcn/22TcegLzq2rGaqsyZBy5hwCWz8yUNlBINX3+sW8VukLfZ1ca/T9InMYEZqsbY3BKqj/gNUc0dNzNqj1BeRBQcjfvXiyhBfZQaPwWPiIVKbii6bp2pEj5yo5dgapvFBEcHHDjDm3FJUiH99AAjFfZHpHzsY0uWyNK0UQNo+QoGa8P++1cuKNV0swgymuDv/jSu+8/SEWYWkWoFF7JcKmmo7t8QWeFwDCDUGgcaECSAT9EUB+Fbd+opUKpiv7zwQmUzNX4iBB2UUbP4dK5Yz1WQLBc+lqTlOKx+goSTp+8DO3Hwsxdt5HQ9becnA1lmpltiDP87NQv//ivAtAW+z1h/pzzsq502EtUzn3cnxFOJzKp56LTTHcLJr0nAKjniUVn2unRwjIPX6R/af5gHgWQ0sNZPx+AKTRGNuZMUVpIxaZz+/WxLWAbPVBZY5iHIuNNu9B8tjtTFfRxYrCG5ywiRWuFOy/fu+uonrTrQE6TyZtUYK/F95L8OG1uQgfycSNCLH8poZ72Mcl5Dy2SaFdHmKbDhuHsrqRF76wKozNvP5r0H1EyTEOqSZY95b+avFUxaE2VZRADnOlBqVhAKN3TvXNIgyTaSMsHLbR85keH/gw3nfNyjrCKaYArJ80LJ9i/wmto/AKieV591bCjxMG0efOcM69qquITyEX8RVD1y2x8u9rEe5MlmPV1TrpcFL/TjisCA38RqOLlGZTQMXPoftYKtocAyVRrEA9dTvlUMxM2NDsldLIrmjIQy6lijyKfLDXsYT89q0dBsKrxooW57ezPSZ8E0b9iWpggQn/ekC8oDeQlgiDukxbvSN1fR0aNHwL8Rkg92JCe858kmcvqxRtTo29ckOs+1lqMoatB+DOJmcaeipwbaaN2c/Ci35f2+bv/PJs1aHbSrx++4noeGWMKgapfAsdECHywy45XCy0MckG9fzDWIGn8Rk4SzyAqw41X62bR9mf5XYUeos3qMHaXs/g5twB6Ez+nPiuQAuEFZmCYtRsSvt+LFTefMn3s4G3zhukPPHmhAvCdQjZFwQyyFA2o3Ijy5Ma7kOaerFhYnHcEqbWOsdgMivRUajlWtveYh6fIoEmdI1IESwAFL2ldstQKGQw6cnXYsVyoOvXD8NP7iuGVuaMS+T8CM4yyyyWK8znz1nWaYe4YlntpSQgxgXIme/Uz2/1CZiJnm/0JYlGRDO1LaDZwy8+cwUmoYjXrEn3VgHqN9NKHj3rySXW9zhFPUDb2IXWBXXLMrSvhpftKEriOQugL6czc4nJClE/Q6RLl+2EYCIPziF7jvJIaOsWGs8z7KeFTi8duUsLO3Fjvfkqmx7pK41sKbPJe7oVbMcBU6H6ZpBMMD5SN7Jp/we7TiJ3U5SJp9w0t6KdNK0MqNQm1Qf0sQifXLFv/YVsfZMMFYCybSdgKi4gJN98wxK14gJDttMSE+UP5ssMUEgMN+B8NvCs7TUl+MU6J8gefdxkI9bYI2tLZU9t7+N/6KrRlRg6LWiVh1gtLs/Yb/1Qha0r3NqAwU98Q+irn1a+94VkuzyeWdb7A9uksryo4vLH5ESwWC2v86PIz76cRYqSO78yRYCWTpW58AnGoP7GXdE8HVkJQ0bp2tak+TDjAvNfbQx+5JlHcx3LrJezuxS5LX1nD7sTGBxNJAxe8RSqmOyNL4XgY1rKMelu+krx2zeqfB/u2pNMK5VRL3/t6LJKct2wTjN6k4l6H08Ew6on7EFEqPmd1v776+vj92pjMN6R8q9DhHELiPB5592LVq8gIvaxBKQ38bFaTjL0PEhR0vYrNwSo/UUuxBnoa/xg4dDSX6E0ueB1Hkk1SRJ3U8hziH9i9wkuF6WfSjpOon8VEjBkZtM7hKVBiBjkrFUIobZU8CnrZUTSG3ZgZfDmorjSkGRIT3czM9wg0/Lp/ayLHJKTJqRwxA5epQCTCULfVXx9fJS3POjTKvA9uFpdTmHS96EOfpodcVcsSA146rz+ikhFRItwCiwdJmKkieCQsKNXrq52yG4FT/gDicUAmLo5Nd8o34/073sMq1pVDIKMyRWSFWREJx2tMYUbvZBEt3oE127G6E7M7CVTjWyRwLA8XF9p5fkQgAIJTG/5wKAcKyOa+7lSbqorMxPM7Cd9t5YUsa911Xm0+/jrTFSZhxqmpCwGN220grYsuiMllKF017GXSeQYH7P0CQQxQeCHjDzbmD9WPkEIOqbaKJ1UDpvxGlw8+esRsGL6GfBnBwP+puMAkA5j/9rIYMtUrWodyz1nJIPruoOwXQlIcpYocuU0H5nQWrG9hoCAtNJSRM/c8IRe0iL8DJruinvsY5AU8HXedQldny6GvUfEBmLdHwY8PoKXc8320DDz/fZt/HhMOVE35LUbv6ZI+c3HR8vwoEXstGqCGBR5JAYLb7VV7yb7qGJOnC0j1g4YSNs6K5jjfXNHexSt6n/MLF2yfkVbcCUhRhzJ+GyHm7F4bRJjg46fFYO0w3Gepcse4myNJ4Ktwp8HErTLgDrjfoSyc1KUFTb2hy+W071VW8rAGEUOzU7a+OR/0TsGdPyBrba/TXoUA4W6HEBkfaIL7dzJf0mITNE44yo0cbW1t6HMqXVrBCBwaYkV6Nu6gZHepZlEs8oCEYWbeC4IzNq0OAobEym91m3q2lgcxSZtFsmDkrG9sOi2if1JOeu8ZmCd8pm+PjCHEGsZxntVpgbA/RZmmEiFE+2abtWwyY2UEU55ByA3FUqVWP4FQADKdNGcSzv/lw+phVVuj2/IAZhKqF5fLk0iN1LUvRShYNbIH0VcojfPYXm1phLRyNHaWDL6v8B5t/9NMPOYoQfyLPv14HVxxOO/cCTg2RLSfcOqf6rNHEaFj9PhKggtkwhfXCMyoVwDd0agxsBUXS6xWDHFsjg5LoyMBX+wrA6rKjHjCk7WNCI0kPtCxIuLVB1F+GGC3gLql+2FRb2r4z7g/WljBCuKWexpxTXV6ipvQ2EdoSn8Bgnoa7BSdwFl0ql3C2A/n/PVDVyWZjyK1hJSUOE/MuxBZp0XoTOw4VwvUQ/FiBdqkngBSyt1QhoK8r4A0MvjonKpsNgmjOpAgEV6pw4xD3m5g3qbiBvsVfO7eXbRM7/4sLKjEtJr6RQapq1Nb5E/zBs8E/XtWmrXUdWywWCI2fOlQJ1FT2biqy4+R3nu7T7+xYvXOI+NdT91QEj5CDcyrrlENzzpHQbyzVDrKJ4eXGmw0WjrrJ13Bu2+fXsTQHMX/Uo0aypRybcF1krN5Lp8keEeLjZ0OFuRpP0NwtzxE8UeCK/FEXzSvZXTVFvwAoSHaUj4nDlGwT4po9SIg5tuHbzamMj8FPHm996tpGER7oi3gcXO1P8/vdewKHeWRBYTBd5WtdPBXVFbcgSFBdoFL7Pf+wSSy9/wRGlhJTY6L3yCVduobtUEkFqDFW2YJ2T0bN9/6cng49Mg0Vuex98Iuoz+b5PDZ7Zjq8Q84B7crDguqhrbed1Y1H3Vty0u6Py6KOSoBTNWsbcmr9zmwqXKcjTUTLFak1HB7m/mgFriP79jhHX+hG5sTgdDWOkBI6THCLRvivN0NQGhKjatL/DNdJbrHV04KjBMyJ1N9C1FALyWxWaHZdDBQ6maMF4fdXDJ+mSYRw1kTkXjYfx4U1/4J+yC8CnvDWv4x3yxl1Om3rBUQWoDw2pWc4lcNmtafPDxE29++7rKWl48NuiTl1GDit4CJItsSur4V18AImrfZZv/6Tn323ZnVs/KKp+KtbflFwJFDMIGl6Wuo29ObyvztKUve1CPf2kgFE2upa9LXnv7IPX2G1ztb91pTJ8yByHk7akxew6wDuTJyzQh5sXj/h3aeLDXFKQF9SkO3OtBNT/femR37WVyvSHj+V3zRTyLfH30VvR597fZoznPEOfwGrs9+7HWEUUUWtoQcNoh1cMVw3Dd1G8BsVemfQagialx9wdUEpZ5tObaG1u7PBsbyYbYy/FVbIzPTI+YxoQPbe0UL4GbUCGRMs7Db395Sw3fntnzmaB0AdgWjNeUl8iGXI2/0CG9zOqDoR9K+i8zEjB9CgYeUhOR6Uh2OUVtWnV6WaXkTtEyfSgmhwf7GipyS7Mfi3aNdj/VCWZ+nvYv5YSSTIOe8XgNX5GlEBCBVdKzu280c63rDS+Ql8js+Dqt8QT9xsTpAmQUrhNE/4lV8PMT0ZvWnUzMioCrcqCaLoUocHTZEwNPf+dX1DVKJXpxbj1tfd8fAf3kmkzJPuKzd/IxsRm/R+bMZ/JMGnVTfiooNgmoiNxcxAJkcdZkq/wozMpJNcY/aEJ8fbgCoJ0N2Hddi2kJEWDAVjePD4SQnuxmJ9Ines3TD8JXyvw6uiMYyXzjOj6bVj4yV6BTcmpjb+l1NJz6NtL0SPKzD09LijnqSYz9ni/NVrnFygJMuJ98ZGCjNYTrupJQTmymtFNJVyvLNtIPYKDQKrPHQG4ym6Yiv+jn0o+m5jBx0V5ndFewYfk3FffStAxVbJYLbXlQx+PJtoGN/7iVwHw5wkkEqdkjMVVthjCBpn7vmiDnKwDFfKcyucI/qyUX9A0bcNwpeQLbg+5X2B/l9y5M7nk0iTNIrkEBoRz+Yn7x/+jKjdRl7Ov8/7ohOLOJFcWsSqoTCnCNRNEOLsQKo/UWBGxNPIe0TPNE8aZgacylMyHdnhXqGxfaI+zW8IIXCvdtrMsx02eCfy0G0aDnaskbNKWZHCXy4UcyiR4DIFnkuPnSdBOVM5JxQB/6gZ2jfUUnZBoJ5japk5xm2DWeglI1DYOOBTqR9v9mjetqRFQcQ5Ni2BVcBOzq1xfzkx7nJ2syLgFELvctAqUMT9SdEfL2KYJq2XPbviCt9yl4AlCNJlBkU9Awq2D4cvGwaxBQOeur7tpABiy//axb2w2IR+8WOmp1bPry8ZUOE/4W7ui4WokJ+uVgqAx9OPC3P7oUT24sjA0lpiN3Sak7tT2RhN1uCxisjAeohxce0XpYkheRb5yUoZJlOHjWUB7YtMhSRg5hD6Y1TZ4BX5iahIJooO6rOkRu0dr5jja8KaaxrhJ+c5uNfDdRRkwkFi0EmHl+8HfJSt2HHw9IS8c8Gdf4XssaD6zzLP8DyVcUsKOnT9YLqkgOcwta0IHhNroBoD4M9vHXPjzJcaRtDF9Rhti0Z4wpG3Yk848Q/vkHIaC2uhJqpOv7uJ6egvTOS3Z9XPhijuS545o5ysNDXI387fPPmBYWm/0/2EG5noOTKrTxCiwGn7M0W/iLojd59khO7rSedhqMgidIGnVIEEI8jaM9UsGYNfLUSjz4lysNSUPPELH/GZvh1OAIJKoYgtMNzXmiK8KkIGD8atwv4wCW+Xs9or5SYSjxSg+umO3DNeVwjbVD2yoCXgI3lOWpGA6KVqWfP0RgERj3MuChLbTJT+0hD1CLYtwzbNJNZnNW/n/KZKPzNr22oDgskXCAfxhi/jCLnTHuiJduRJnWHkSZYJr/jmVUwmgMBKKpPQuSLZEfycedbtUkdH8bYB5hmtVU1r0xc+mSRdy5tPg/YKrjOsZtyaPm8NTdy2chU2KmTi9I2ra9/KgL/4niGVPwHrJhF/0JQRmn/9JDEqsKm2uTSLKPsbj/dfk64ng1ww+0O5iDLNs9pfP9pA4YiSkiYXgJVX01DIiJbr338QlgiAmnKXQE4uBQ5Rb5OkGFQzwvP9iRMQso+1dSsThOUpK6nI9rUHKEmEJc0kr/N8sqPDqaA5SQ7nXKlfMbmndUuWNtBoZ5gP2K78omvAhoSb/07pPrbX42G3IB7E3tbsDZEQ0wFHfs84+iTYF8OI1f7tWaFvba1z+5xHwRKqlBzAsSDFRO8jYmKZhpX7PjGsvpD/33U3ofJ8j3SXzHPn8P0Py88sPuQbwS+sJlw2nqpu6yF8HIKMtVOFOjxSYOrUfQ6PsON5x+AT1jo/tJN5zL5MjdNTFVk0ugVejVFfJYFrvH8fG75XqnZtdy9NA4KanpTTdKtmpLcz7Injilrvmr71O+g8EhL4kcNEm9JdjOd7D5Qr+Yijig6joccU2mWuqIFblrxmxUXrWKP+YmObSUc5TsTlUzZIlh3Y1C692fvOGYJIXjRecldZ7EysUyqgA4ESsc4mpk4U2Hi9XVr2z2BeVh03eeCTnn7S4MDpC5H8kGP3XAe2+NmdsBEpm5uB0lgxFzTTvCUAdLKR7kgJtiNSkRicbbCmd7UXdUTr60f6Y6+Ef1GliYo8H+gTmHNYkjC5kb506wKyi6O/4JUSbwcaoXBUdRj61ANR9AO2fgZKDKG7kimlKmBcdiGMt4bAkp9i4Mn26rhuNMZnHkJKzYxvTfNT8DZCjDNbhid5WmecD5KqXnrQ2pkPbSeum2v50nnEHNBQ4xHwqL6/CLiWrtdaDy4seaWnsMc1uAtW0ModuqDJnNGlDmRAn2WssnyhTlXLKTEFB92ryZkEfX8OCVXFio/OnUtAByYngA6PaxjkmL4kU9TBZZE3R1d5RR7cjaYpOHEIDyz6SbuReDGRbj3fit8phCN9Ujb5Dp7BoOtCUxxv0vD0yNF+eVqdcVEYXwXDNwecBVT8wWthbosWbEp+YltzYed5prDPK1RY4xKGMn6uBI7whMmLwRLAa/oyYKcchsIQdIHXeQmT4bCFH/Sp+SMiiLP3ucbQ+Ret4TzO1H7S2is6RGHhbkql6k6zvYoNKVtO3yFo2M6GlA1SzwkiClkphQa0rL5Z/R/uaVfpYcii7UxakcB6a6Qe3hE/iwdXanhO+VhF/tlkxFmQHMOJgOiv2f0FuQHgwMwTZh18gKTHsAmcGKWS79Q/HqR3zk9qC6EmfjqflOOZ5q2RgJjq2+5Wrk7/OCoJBJAXcJHNbBfszhu+/8aGjEzLo+vasg00M8XkprqHvo2W/7D4zgYTs6wr6ULVMaaa1yvcTNoCfLuLj9HpFTdMsFb5PTqHXVvSAdFWy8ZK1Rpb4jFwY5IMSu5Wvrvp78O8JQZvw8nHS5p/7iM0VlLOrBn3g0wzphSPKqDF6EBTZSk7YtPOzIFUndMN7aMsrz/bQaFcWRsqwI6YcDNsUF3SYK5RjsQSML39pT1xtsLmwRT6f6aObOlK+/qbgzNX1SzkphSPx10n0Q3oM15IMRaYTZjo6VbKicc1TH5r0De/vh69WhngUVItxpyVDLzdQH+JVxifQYLDyluAw1Ve5scR8mXn0kBLFyBVnjM80YtT0g4Xm2UknrtdBqN4tovSWGesH01govFHpcv8jZFDfcDAM0T5SbTUn3nKA8LwO7bpo8G6Ju4tEoIwBnWFtehIFnybIifjQp3vzBw0CXJUo5HQ4AJMnwFvTTj4ij/YZQySnCZ+XuMRHyE5DPi6QQtTA2DMRLDBEDJPE1XKifkKQ8tievB0LjQ0A5rZCJ4SOYQ58FCxDtPP7tcbSGxIhgSqZcr/GnZZXVF/W70kbRk1gdfvVjgYfY9eCfiyMuxvpdXbZUVkpKayfj3hnocg2ZsCXnuxcDtN2xf7zMozu/0lNTW7I6Wa9sWykJODMBLb78P2mBj4oWploV2viGeiJ8Un0nQQOavjEkBiRsowKN5VP46fLZWzTGfsaYhSEuguupiqMB41ByARWVSPVSzXpg9rQKNlKGcNnY0286awRGYGQfOmyQjr2oS4J7U7sya9ES7KueSI9XZAgmeRWKTAM8pdfL+N70qS9OKsoEOlFU+d9KxlgHrMLflwIlXjnwpjTLxVBfAcHhwsI4jnZ69WhJ2R8nKEWmH+CR9yULfuQCi3NHwHX8qIeqhFcwlVzetYUCbQhsj17iHVr6onbpwdx2hVbysJ8PrzJpgXnlhaBfhrSGQDtnal44TSVtyBNzET861Lak2Ga1Q4n5waBjY+374iwHzQb+0jqVu4PGaRQbP9AFRRc4kyqszw1TtPdEc4zV3/e8cABmezdSGlz3sGB9yzRd1D4uY1X8E87G2n9zLkqRBpk1ZAjcOVTEyPj+5xQPr730m7EKBxIrhONyLUwIIDTC+Q4yp6lhMRJZfpgWXd/2Fn1VguwbkzrYtBc1pBiiRIh+RqJHwCIx8ctTyHRofwrOgUUr5sQhdHCA0Lt/Nr6P/0q636PbeIdxNIyGys6ZUj96QwNIr4gu7K5gXLIcZI27QwOHiVR1hZpFfV4WXIXw0naHzEf8X/xMAZDjRdljppkTMWmQJAJe24PtSUKMWFMGmafiXKtYsGsKrbbD35ePymNOBTiF+iETOV91ahSCq8DfPXKYzB6/iQPvevo+yQlh8u3I/pdiAf5j3vSCxTa0WYV8moVS/G9/U5396jH91hFIBt31pnhQGXPECKc3E23cxYzw7egtjERCaGMDGRKwWd7obpxxm1igniAm3qLhbhsltTrz8ESolZYmYFNlr5HYPIamjzKLlA+CklVocWDpi432i+zPwkzSeKJeDvJdc2yPzEVgItBDM7RgMVAF0LmTEaA5HciSfuNSs+4OjdjnQ1cwkOWyB9n/HmqFMNRat69486OCi9IrXjecBbq8joT9f99Y6j7c0sXZI+K2LWcs9J+OqveQcdwoys0LpBcQS881xl2gqxf7jA5wirwy0n6QxWoiJBrAI2YobZeUTiHbdUsX88fbUMkvkbJDomenD8w6YpgaIlMcIZKONFrSifzU5Sivkh5/MeRrAkpeDFy7Zwzdi/oleXVOB3HwwyjClFDcNhHYe2F71osgptuwHa9UxmeVjLijhPot3M185QmMqrZZuDI+p/mJ4Xm+fJ1bvrkdDVjRuh1oF3gPOH9zLD+OYyanC/tBzwfg8uTwtigMJ5gSD/oAnUBHh+YEArglOXF2gj8fe9jZTlfrxGnBu7KUSQ/+QPXS9IJyFouGe6D9LngxwGTYF1vektbjgbokG+A+ZTIE2V4V4UF6fKk+sj7LYoKG9WclHGFONkEnddPnEZivc2qB9i4kQp9ZP/JTvSsZKYI5Y0MJs3c8fjAnTH+ysC6zrhniKVcSRDL/v8Lic1oJK6FKmuDLsC+/cxZoZvoCLddyRgDD49Ps5hR/JLhAbwAiy8iy82QjXdJhX5Znvfgb2xRhWii2K/fPwZ5AEwGaYJ751n+T1e8dHxuFkWXiskgeIfixKsHROqwWazd3z3HItbMXty+Yrpk7e7eYGJvEc+7rpf7qYFHOmxJ7atSEjzBvbhHjEbNOIo0/CZA5K/ggX42OEl508vgWhcPDXQiAdA3qLQ5Mhny/Q5dXZelya4RyyM8qDNufYBUoFI03rY5VtodldEd1H6ImMxjHf8vAX3Q5xLSg1QKsKDfqAQhW1PhiZTWoVi5gHLrCL4AjMxEsG4fUDdt0zwIek9zTozfF/uEPMiqKTkiPnyaVtTKQaWNnAShCHWb0w5LNGCNLIeXvV0dIDrP/Bb9B3YSOoyEBVbzZJu3UZQYzYPyOIhcQJwP95AJ6TItD/dg7XTgFhSjAKp3ABtdN/7Ib5o9BW8Jpygo2D8ERdxic0dmfZMspXJIv1Z2bro05O7vf00yEgDTfqcIP1x/afovZDQ/RnGlgYZ412V9vt4PYZbtP4kW/gWrpOOO2SHQwrZrBDo9TFZ95NuSW5zykA2TW5+mFG2xLHlU/fEgzldKAIWQ2jPT377g21YUDh6C+unW5IMeuf4FB1vgoP4V4lFL2DMbMPG6n1Z/OsRm/95b62ECv9pu5soBCTqerxUuaJoFfIVpZICtbmmSrbZqgKtvVTnGk4+4IMjdttBcXIZw849GWgBD+A10Kkmg600vuOLu2rZ0hqXxdIVPy4vu0VUJNqBz5vpM6ScLBi+nlBUCQBJ4nn7wL+1U6EsG1h3GvZ5aIlRDfMF1A9PiYvhGpHCGsnsZB97Tzei6kKZpr40IYTgFJ3hi3USsqQ9ZCTQdU6kXcmaK6aMpZPkFgdVUIQw+KuVwSkJ3SqDxVYNoVq3Ai7OyytMjYRvRuxoxHbO57NCRMnYnoqLFiOCwWs7KaxBxtVh4TN6UcoOxddmYRXzttRgMy1WJVy3IsiNyqrOLf+0XOfEzP2JZICbqH31wxghVl6una4mcNhzE4qkfBhi3cQblOo4TLFxSyQNdYxeVPUosY5JQZDr966tsk6AEw2PFF8Ng/OCI3afFBr5xOf1tQk4EToF2AFO1GPbWg6thTn3hjTQ487Y4uQI5SCV23rNbpArj6CG37rax3ayyPLhc3jonPCgCAClR2B6jNTLAFX/HhHTusHqPgTFbpulJjaqHRc/e/rvTDuvgzLhJfLGiGdTbVFnv7yLTIS9XjVPhLFVtPcT2C9TkDpiKY+B2NiW+qB6px6w8/a04QbRUIZxmdmR/XM2/dmHWTJ4L1sVnCxnV6TsDx9YxfHeri3yQ3YPgAlz7fpTSx5DCr/ELt2cCgvF9iyR+LabqW8U7NMKSS49ubY+21Xi6wt2lae7h+w3X9xb+4PKUgry5drZNmj7j7gAIO0l3blGo6WZOj+Xj6p6yRADauiwA4OGjPv/gNTZsqDc90HPgY/9wCDhV6i4Vi6/RCqYG74MZtgxni48yvc90bz5kVFjyCP2QXaetbhA1jdVaXXjgOe1B57vfzzpYp491cI9iSlQtyujOQAbPzFYwMxPORLOWxhrI9piRfPzQpx8OpHPJa5oWv8u0pUdsTC8wLZP5gJB9nhMsc02Z1SeNWE1Skxca5mKB8g5RvbfI66z2t7fowzawjoGTA7Lu8Ozy2EPxQJVBntmGclBnSDfucvxDsT9NEbL9xxznXL1z+SWys3cjkYAvxuedPBbl8EFLnxLmLnv5DYgzgdQPZM9f1F31d7dYw0muOiIqdtzb7LOv1Q+l/65X/Vo4PpntSJ8yqtrr/WD4QuhpXAvufeGKPZ5x8yKDFUQm4N4AICQIgL30qHLA12VQgPUTA6ybL85InSaTObIOM0xir0j+uNWM7479CYCTnWzdrdgMaw06+p6yr+XCrG+6ktfZH+7MsB5hk4CEKjmhHbexauzYyfMa7ZD6noHjsU1lydg9GrpCJ2O4+lcffVQdnRYB+rLHclexB1n0NrM2qN7Hm9U+M+8TayESnVvzO17FBTuvJNjiksOiKekydB8vjVZQyg5Qnk5o2uTRW8MqB5gHldMLtgBXqjni61oy45sKsIIF9+Ni1cC79TvMBfc7btx+F/xBRlJ7wkhkrU2tH+bepA42xgzf8cII67ohZtRyX8i23IxFZ9d7r17w48cQ7nhJAUdqfqH6DlQ06z5Ygmadi3MMEC6LM0y7jmf7R9XkfX0RoAsT4xO0Ogr0d2wqXHWWN09Tq04Wc3e0XiaTsprYB0C2W2C4cqHQaLKLmBmwGJ//55zEkcRaQfMxc0VAGWlcrYnYxHLgZIro6itG691K1P2o+EILS2Mxj/n696EwK/39NCbTKP0Y/q/7/IVG2F/0SbY3/Mqo1N6a1G62z6zPvR4Wy06sEUZX0ztUKxVfWrCmdHTr6ZjnFRiE3IdcBCWSp0MlqGv6QqW65JRWrA6Tg9uNTtBbZVWGcg9wOKWhfqL88PJhimPB3TrOqhNXJWVoPwmin6TsGMoNqTIicfO2OHuwueAICZRnOFfXAEkYB8btjUgc8VkqtrDqILOXvfADz9QEF4NOGyVuvUDwdaXackubtkuE2dDgBILmdM3mm6vIIxqY9YKFchqNSxpHeh29nxrBLkbMUN6tkXbBPNM3nqlhbPaLmv9ewbo1JIMAsVN8Eu2op472L96gXZEXpexOZyJ80JouRKJ9Q4begqpEiqYiyYTa7O5JKwIlFWxK02XxXjc6Bp+gu0gwMeQxBsQaj2mGlZ+PjKwkOKLRlhXtUlDLsSYjRR5M/jORC/71QluHEmYuSrWZxks7/hPZx0hEVyvsG0lJVDFaBrMw7WhyxYFzhluj9GriZaWUGntQfLHEgfAEKhicqdJg3Skz0YLrD6eHk/vvr/4mw/+nEgHe38klYmz0vn5Vx99RyoYxurl2MowU/zAZZ8BrxRaWRDf2EHK0xKq7uia4rrE7AGBP0csDD0o8b3ac/3VfbJreD2Y3KEiljoCMoFcnyllB0Iupz/X8e9XULzqQh74ie0g7A+yh9mv52sciaD05ASWAPprl9o4qD1ir5nZG0XNlMPn2cyFDCVxbxIUIkPll/Y1D6ZEi8tVIvVDliZLdNrdoleDHhGHT77J1CR95eKQVaW+PyVV/SaW5OOATSNuzLRbT+Iz+mLiwoDYnkIhr66XMYA1fW2dTLQgHtU/aR1/0gCxwY8irE+cVDo15bmYI1iXwxEDBX5UTyKqh7irT9U/pWNTO45styV//2WoftR2iHMqPOYUxNO+hHBoNhSs5qUJB+bz9obzfsUUFcEOnaZeAEVzTFAhZTkZDYY20u7zTsz4RSfYNAR5a11xk/mj89VENzFZJ3VGYst9ieoiLip4alr1JUmR5aMJ61Rf4bTQimDhDfcOxaJPNPyvf3nEI8XQB2EorYOAyV9ANYBN4vKYNsQfez2nPyzvVdpOsOuq966jmyMWAqZI3idYnpgUd5aX8M+fiLBGV2urRzKNC1HW7pWnhvoBTvsxJe0tUfFKWeNeL291tn4r9Mdx+QpVg/rtrBu404K2frxB5TCodKfbohYqZcFmrjuT4W+DD7WdzbIsZiN2MVV87MIF288nWQG6HWmp2wyIklKEN/wxTWHiDjGprvDyPazvSvJf4qDORtCJIWFSRBVCEHsHQgDtdU0EJ3ygXqLTSrucwzU4Borbu3dYRqqu3DGLMD6lVcr1xlZ7dvbEvgBmJMmxPbdYYQuvXrZVM3qscLhubVMFAfrW8kka1CMfhcsjddcDIFCdTNu4YT3uxH0tFPqXGBvs/yIzc0VRHkynoKQnuKqzjGn/dJR2cLiksoPVdygLkM2O7PJjjhdWO6C2FrBjYriyYuLvqgHDQkPXtYwvDVugiwLHms2SO38XBF7IcgZ9VVS/HoRQk8saw7a4d/jqv367Z6MUKmBSuXbDYcSvo/rkFddn0OTyJDK5XKRmFSqeEfgxfFKAYFnmnJbSgD/KK5XLbX2T4cN5HPG4VwK00vFJOFUQ8rbsjzhVsokQCx6hfdP5VQAvOJwD6OmwMnoyT2XD01hh1o4OWlHWwTij4a1XGkX0fpP3MwDT3VFwF99+1FjMmUrJ5kzvrA1RaBsSB0h402zUvmGhXF3kLJcS/VJxvbDoK9neqBOnT9fdZaETAZUU+5tfAnJjZBY5+AX6yeAB1nHuiVQ+U00huCK+aPcYyQrTYxoBjQR0nJuch9U3dvR7Hs1NBy0QNBMA8KQxJe+uSRxGzGuhMdVvV9JUNTAjrl5x6s3auqVeDPN6yBHx1Brr4tbW/+294eaOxh32RTE4tj7lQKFiA8pRazrvF1hYGWJAS4lMHxS8foK+nmgRux/7r5sZoluury9U4eQProWYZU4umLxP0XmiW/DmrqxW6NdzgYhSO7YMCE9qpg5A8YQ0TGuxXg4kqmOHEU6xGlKa/XDU7yE60rCrvlj+28I05hkkRC15KnK4DxQU/cknGAow7ihswvMRttwVL3sGcDiolxdOhzuSnx48OV8e5i+0SSgKAD4xB3ZGVJb9SeDfUklaFTqAlosSxQ5kVkoLVddqMJX8JNEuGpq9dpsaeRt8e19Ib7knlGYXKhxmilPj//t+leN+KoS9yDpRifVDQWbiEzVYGuLFzT5KXf5f5v7y0jqRMHtYzuIdO8SQQSUuyif3j9hGbKVJPFyw1ahipvQlNl5Dl3i0syx6PjSR42HZoTFIjktwcNdz7DKxVHiBO2k7s0phj0qlnnHErIBlX6yileNCt3dPP71N/e4VOiCMOHvHsAbAQ0zP47UzvyIdqkx7JHORVuLKiPv3R7UudCVTnPJrmYxLCf5Es5cMcgjceZXgxhtNVVakUpnUwyhPmEDt+ZMKyuo2te4Nu5zxuRfmGo6rcR+SqFTDJ7PO+zrb6jSuPSLA3Mkc8zG0mVV/sD+J2t8M2RlFsvMOJaNVB99sOvbQjy9Tp81JxK67d4G9HRZfRhTecIzUp/F2DOAXmfJcvKEQfEYZWtf7CHeDgt9roneXshgJMPgCHlWAoqg/Fq0PLpVOat8cB/Om7euYdHkA9WoZDwD/Pr1SUUSFKYXBxh1MtWmvui3UmWZIozcUVmOKcD4YjdaUSJjf3GehsbxGvBdePZeowObXd2AhrC2nQnlnd+r4BZ4KlStvI04LxPdLNuky0PsUKNeKEx1A7d3hWaE9aGZF9YZEaePDy6DIzi2ys+W6zpWa7dCc6Aw4k4P+NFl0oiP2u2/c90kYPZ7W8Rzb6wzm/+tzO8N1n+RVxdvEANjLRc7Ah9k1u5Um3iKcj4PL0hABp3Q6Nk/+spatWQg8IEJR3HX19d/LY8M4dMRl/yM4s8SolJBD5V1kj8sIwKQfU+6up792+6pizMINAcKiaDSlw5wUSp/cploXyqqTDlV6HshelfETyoWdn1S/ATEKoMd4++Ng0QlvujWLXmq8ceam1LclawnXGinRoqEb8YSJdUuHC1+jNXfT3/RPJusXsRtUU+ixfmIy6Akv++IJKAb31A1ijuNTj+XK8DBjyC6QiZaMxQAvarDtOP4yO4YP2cJdYlNyFGz8UXbMQW7bKZP8uGlJOtgMTptDPfoPoltFTo47hOcXW0iN8OyzzhNiOhO6Aqw90ORrQu9ywI3zIvvAG9dw9fz9YjSwOr8mJBE+7SU6EFxlJga2BtKZLtjLyc2Qk+3hffmdL3btqWQHim4f8hAE1FDhXBKPhR+/duNvQ1eyfK8X4/CfpK7vcBz8aX+41aAZ9kW8O/OG0OvttzrZbnZsyxtd00vAsBKK4YXLLLeD05UyyvaEARQBR5M6DDY9EfERtZNy+XaLISGzoS0EOyC0Z5txpXmN4zPy/lwc13N1lCH80YKUWzRblwPe0H6BSr1IZxYLgl4l2WG3KQt10muk/rl9oHVH9diXhA8UhPuAKZ/D7YIMvhpFpzLxhDudlXxQXTmHtbr6u12O7xaYUBQiBY3zKA6HrsaIEn6EvLDzeXjI0izQNfUDED2cXnMHPjOuq4hPz5NuipU1Fv158qikbB2Z72MNR7eOeLAHPepuSnZnbWMdwmht9OeHzXMKOJN60cfxSFr5UtDfNSoEqERMWz7oiahk1NsO8sn/3OidfVET5AtP2Zm5ZoQ0IY9+aN6SsiBgLWcrqHmw94nJJxTs/NfiWga/aVhtKwB5slSZUYIRWuwsi1vnjzV+QK6bdxWF3qC+x1J99uC1Hlzs7bA4xP4tcofK/TMVzjKGivnxgkG7bdHcYyt75RlpfI5IG7M7BAqMM9PEX5jO7REGq+l5M3tSF156kWXzQW1/26KT/o0lYysTYXfC0OkePbpVSf8O2J5jiZs/IoiBUl9PgvNuhISjivqM8J7Rn2bseCh4c6GtSJR7w4QpzssBT/+8ZhA8zMHdZnryhJNPcWCVQa2WCJuToi03NlfrG6beQv60XdknC2unZ8911CuoggFBPTWrPxTtytV06GZvWmztUG+lyZmoyhGa1yu1OStTV/LVL+/qUQzHuQdpSApHqBHqY2brpkwpmA2gwDyhOBqkeorS4ytD+xlCX3OjX8p3EjMuurzkWE+561jgMmOUht0RVaK+nBSMsrrT3V9xNhSqIREY5efqXs0UmfEYDqp4CLIXQsrQHsLYbCZwX3o1wroh2mgJ6v4op8qumlFHUrTOBiF/XfxLOooDqusvKozrN9NDLymoEvyF+7iPRp5OqDLgufqnUSuwl4/90qf+wq6b+K4nds4KZi2kunr0BHVoueqZdvjBh9NvcOERuOyP2Gv5enjxTqZ88KG+McGgPW3eKo10xKQeRFyx9cR214K2CuYxle1m43nsPTd4RZzEndDtF59emuIJk7+B0UKBBjqOodT9Jq11Mq5enFTMUXiIEyq4XWgDq/4AniyOTgEDfFg1pYVgbXipc8/Gxvod9yTjn/yt+6GxJhAHDgJKXslgHCXz5xfYWnpkvEXK/87sb2+gvrrZWoEcRSSQCNAL+84qbU1pI1JXTZdeZtf6jry5BZVH93Ocm/QOX3ZXv7cgQWHncvZV+PE7PJYLfAztUZMQOCZltbfvYXwdj17kiR3UX5XPi2Fnzvuw2geDv6/h2VdncMLOlEd82eLeLJDkcjMrQaTOclbVp/z0qXqFiQJnADHYc6C3ngK5thEVc1hy53Q9rCNJhj/j4kn7QCJsD7fMI9b/tIjFdD5cPI81DBkPRl8JztcRFJZdxfbGhVtux12obtV18LJWHLQFTm/9+1qifEghVZSuMhYCttlnuroxTLMvCIA5Wpn5QbBXtfhNmLwOti/pb9DHPasUzpXpIDrOkLuahy3zcAub+pgTyOu6TvqeZIzDkKzSO4NWtUa61wPyR+YRQavTp68cRV2tqxdjpx/UDL39KHWzkPr8AKX6RGZOaBwuUSQ79G4RRR3QnzD1EHTpoyzNIuK/ztg+BAfsGJvs5PVK0OqWqxqYv8CFbUVSLp+z86Axy3KgVyVTD/QIeCR7G218ap9L0fMPImGWik5ofkn+MiBeGpQAtoJ9MfdrOPfYBkDeLWGlI6XMNTaa4tZWclLtOl5Vo081dyVi2C9xU0PI3FdSEUnasRN4bOJpM0kI9SXczNfwVwuWr27M1VDhuIIU5vGglqmLJU6ZJxcmqUbe4GRSgextThJNXO0aunVGelXdUPTycg/azRxQ8hj8ojYAlC8kkZ28TBs1jIDKrx6yb2k550/rz4oJTGDZo3bMAClhvZMm0iCA4ccv+4jWjuQ8WpSoT+84rdIB9vvRphF5guTRRFVHefV2oZCk9S3aTD0L5F170WbARJ33s20TJqtf11Jlzij0r67ZGlbg3Ta/RoG5YMD7S0hSzF914WxN3N6YX+1Hl7EpkjDMDpzUKvIHB+U5m1bVcpbyHoFKMqVDQtBxTChKulp4aJX6AXqU7oF6Exn0b8AUzwRROVz+NVVbVe22HugWK69qAuhpJMcVmajcAe47AQFfN1fhNqQ+I+swB2ZKlD08mOjGjrPshTxSyduBQ7sXZgbRFanvheLnlu+BjDnaRmzhuDyj0SWhrRm2GZ3Kx6x2MeKVyvRYLZ8chNIDNsoYLMpMRSK1Nmn81pB+Jz+kXtzx/3j7G2fzwpnjrvhSaUw0B3zo1NNBqQXiHr71RMA7LciXME1/fhH1PJa32+mcBP3s31CnN/I6zfgkHdUyCr9ZD1jm0dIB8MBkH2BoF3bJqw+VeByBI6jFtHFzfWWtVTYe2HTyK3h6OFvfAAjlkc+pH0WMi+TvNuDHP96ajbpHDp8eyNeVKZYfQboMSOGXYKumLMlGxzVLecvehUVqvby2qWiKOcIWy0hdWOzX37UGhgx401d9f2rOr7OR8KOPsiRARy8Hokkv1Cdp77LG5hA2bXbT3wQcFHm6a8Cd0pxzQHfhdMtnf3fYlC8LeWt4yiE1eSjH7bOg7xJ+xBZeQLa8TwK6Vb8hEEekdDi/gLpB4x67k6JVne3wn77FP0S23nHsO06pupIM7a7eFZ3qhcDSqm6TURdS2rY+ExyKaYOhLkaWari6vXDlJOZcegVwnBCSC4q5XHU36L3SRTCG/4DlRn3xb36jIPkj/SU96TbSMVFojE9AQt1IveCjY/E88aW/JRKp2c/R+IoHPrRg56FX7Bok66ykDIrW3AMxSOvPXqR0ZnxeAlvHc16ZgUu3ypMeenx2tgkO5M29/ldJerze6fw7uKnN/GcbjRq6O6KeJSOJyxxR8RuqqDzP1MNgJrhBGlWNFrahzydgwf42mkW6Xe0SdXqrNbOVP207wVokJ8cF1xhlvsNkbHn+AvFp48231v9eIEXrBI9p7VHFGe/g8c5wfq3SK1QLSUGF1UkfIVVJzAiLPiWIlSqnCmvX0WMvdH6ifEtlHviVm9bH4x5Kkva8RMlVGTM/SY7wQlo3uvJyNp3o0+P7kMKKHFB/EYv5s31LQNRLpH/5tVYQXAQ0fx4DGmsR87IwJyEqCBpKjMDhmJ4IikFVN9Vqjse3PohOtRLDKwYcNbZ6Y8JJGQEJ+JgDH7xzblHWE/oXVJyt38eYQzbT9KWcLwgFYmAYVNF9YzCCodyPlLMn1CleaeIBVuhwUvWhfVMu/rQgIOZwSBVcQSnBBgC6weH2SsLKp+f9hw11obr8sA3FZFmTaWqFIj8ayi5B2Nc0/Lxlttai1AJDAnxKYDlL4t6B8xbJXHdV3Zd5Sc8jwH+A/VTZTM6Q4qBbHCtYsCaPvY7TmnYTEWGYLQe1OmJxRt7vc5TMEFvVtVV5TKrdiWH+WmPPZRQmIqgEe2nVgaGW9orZHGJ4nmhJhwRfOpa7SunBe6t1IoQqOuRs04i103YI+vFzDjGkdeemUtrlUX7p7g/GPljb5a/NABzrC/cma4/ywcJ/+WHTF7tOBqP9WyEG2HEAoFMEU1jkzaeRSqrQNcgH+3p8hyzRkaCg+rXNxAPfFR2FAZwsulMVAFI+DS5cSZu4NYLCY3zoJiqwLwnNVpBgmFHj8bqVK8aRzTtz4nWnpo8AhmtLW4h/CBIEIkcfcyGeIfXYGWbyz07Nxf8XaQuNV5nsTLwmUh/1GoSUGxnbAyBo93jQ0PS9yIRIb12CVolKRbP3YIuxs41y4rBJFR5T7ykuq2oZkD0GowT8GzPoAtdpxhoI2OyXrWTxVvcg87llSSYysH351ehcRGRGlN4lP8IOSlypuGg9VjmNeS+56yE0Sh0zYfB12OdeVqKWfbJGW8usHfvRv0NyTpXI63W8laZhTzgk1zJOU/m/OUGgIVPJjYK4JBEzffMWJKrEHI7d0imFK1w+3USuFt/CsFARp0/1/H+EFLbpcKbTXA+8blDMe8cAluol4lDN4tgSQ2F5Te0NaMxg8LkBCsGwVDxTgMIGuYifPMJPmr3u67H32hJK6qk1erszsn8Z48yoBBcN8yVJ0tSxHIW9EEBsYWe2CqciOqyVcq7Q1QRb+UQSp+T6xG011OwWo3QwPARLdrzDXRxk5C57tl3UPLXi74U1V118AmsNLsnXCxVvbpT7fgFXEvDFDAJhRQWHtEG+9O1yKanpnCM+fK8JICRZR9VrPIBSy43WT9h8n4SwR5MlYLEJxZ8cTvzQl426Gi+VFt9WYhvCrCUZIPd3GTTQ2vcjLI/UcxpLk0QBgpOp5Ji7AfodwONEm069KgfcCy6jTaMXSY/oKS8Rvcg08/C6vcjyzBNl0LyHXZus88CA+kBE7E7nyKsmN4HrCep+vIpTvXh9eKVyE6feRT6PxXX6uX4yxAGRK5mZ9hpICr6vy8aMcGb7b51tHbrJw8Bm1Xls3BtegcH7ExVou8DqbUgE48uVkDcGOba/PSsF/qVNO29abU4zU/EGTzXuQmQjC2d94ScvD6udXN7zUiuwXDAAmvWKYt1aWgY1fiUbucTmErZaSR9nxBrOfs/bl1g4LjKa29RIxjifSU07TwgfM6pE1hY/OXIYjqH9k3Sxn3J0/JY6/pk4wmQXgbuzjmzyTlF9/IzGF0uoG+w78Zf0F203grU+eWfx46YquQ94vREee8tH9ZTC4/qDaP2cQ/i5JUaP5xYaOwNwgpV3wgz6egdV0Zh+posns6+76WprtdYuum7NSpjah/RImgITeKn/vM+OQpP5lY2HHhwnRpyyxrxpRP+fMt2J4KVgM9fd17sihEcSSqxVPVz0BAUQfwzHfPOW/h6T6GH71akngIl6yPIOGD92AHJNNYaZugY67XQkrmtvQ8BVf1us7hWpD1Ro9TgFiaRb2e3cXJZggKFNwNgNMKnM6/7Z3jGO0SaAKnUpYN7eV4sodwNNxlwJmYIUxxmmpx3eQyfIUx81DxLd+0p1SArexyFA4lYIoVJ5QKte7rC0IyottoXj/jZ2H3gGkHrutNc/p/XukyLHwMUSYJxjtdIZ4Kx6dJgftMcp9J7OURa4BJYfX9VlPLh6VXNHDC7PRg4pZUtjzrbUfs6mGjrlJ++v8q6q3KAGNIWM0DcBhJB8bBi3K6y5XdrSkmGdxWMe4b3UZ83SxwNPwD+i4riXxgGVivfGT30qzdYNhuJow9X7QNqzyGX7ovmgr8HWUkU+1c6b9saJxsMaftreWPmXqFvUtdzmIDWSJ1uYOXjX3LEmOLkWAOxUJGG6/NXkok4/+749JoCtuPYvmXOQ2FrTdfEz68IMv98v2Flv4gEZPaXNFU2ODgmzlC2TXvgWELm9kg9Ez3U8WR+zqpVyQ1sH/sOr28l/c5n9q14HpsvBEJxeKk5U4NhxzULhHdzx/1DL89ZXRtv39aKYAbWf9FXuUJG/Pksthe6NlrlDnMq+yGyTCRvC+JJ3c81vjEbgNbMniN/gGxOCSzAYQlbWvSEzrojmuOGTX4rHrsbGiyt3G4qUrHMfstFrz1VQKQECCxobS6M1JSnokfhiVtiVGPKmQXZL+TTeHyBHb0+zlO+0mq/FTv+p1LDdWNq4aKxbmYZDTpmYeDMnb1Xt/ucJZ8z58uvPSV86BJvt68ddul0qlA8HV74YQzdhjo0LEvQ5zzD/iwtyy2RqI2nq2PxIL0bY6SCnmZbi4J/cdrmRs9eaHwQxp1xqKJ4lPhstKsXC6pbjSNWlTf507fHvnGl3la7igiJcz/n7b8XXzm6YxVhoqHW4MlBR6LWsQWpDkan7ZGCNvLs1rbi6VwS8U5UT7f83Ze2DfXE1fc3HjvDUkyB+/Ho539ePzvj0BWbavYzReA92NUa36bazUVXurcOz7WWb8v/fyFu+6t5kBLphlXXLNBEd5YLLv8+jnTW7ir8N9tbfEFplik0eHEX98ZW8t5Z07cQThSGUAvmjjpHINWrOK+HS0e+o7gOS78PZm0L0ECYi1shXfDF2Wc8voAiMwqFZg5LoRZgrb0LvdOsL1VbsbAZYqZrViSfUKoYVMfBui2y+Mde3wRUeV/VtKyJpyYev36/6b+P8D1j/XkyuPKFRQEqLHCU8UDfwEP7xtKJpQ9jLMeEdw2rwluk7SgPhH+eoTVP42+nn8MvrwdXjuNo4E9BaBb8SbTBTuhIYovGmIOMsn8e1h8QclVs9yaW3dC9DMIg9Y/O/mlP+uOLGOhoi3ESZmUuYiM27k05rzuyHNW9PwbS3P3U2ipByp1iILqcBv9ize7TqsRxS0H8UjJAh2sCiG+Nq+P5jAgvXsvLUGnstKesq5hIwFZqA66IioUs6GK4gX73KiVFV/KNHGAKOV3zo/+8NZ1WUnmXl3BOcJfj/M0L+oSiBq9m+OPBMgyLeM0vcRdEnvdWAQ61rUPymIU7RqndOFxQluk8jDIAMsfkWGsnGZ0V2UmLEPRizowGyScqeEiSgPiizrwrmDjz2Qps6wRvbDgf39SBIUQfG/qWVrr4DcpZCdyzz8IM/w9Kk1nO5QDr/9giLJWhVHfzVLJ9BlKMLJE9qDYggzzCAjJec5cKcuMk169eQCtzNNo3RERAFPw1P7koYR2sj95uDQCBLpUNm/W0/zt+yxhgQzob/4F2hxBGgwrnxKaUYrLPi0BR8SsyKrNDwHlO/szIGbFkk68IsX6N3FISJIi6F9sipu4AVDv2WrF23Q0Q40uWZ1czoKRHBu6rUrd9+A97Uip80Rr3/EH4nbIaA0vAtxv/0oEbhov8g+EpXoePhvwMUcKShh6Z4Lfzq3Y3+X1wBh5eX3B8fBh8Uz3Eyu41eOa5ZuR4PAH5YUh8vA28bUpQ0b75IpekQTl6sUx5Z66uMObNzVc1y4v/hGxTa9x+P1ohU6huu83g9i9Sd0eU48x64VH5IfDTOo8+bswUjWkRNxj2yA4o8m8fuOZ8gPv++7JtOIfdEVTVbzpXa2Ta20YdWh+NN/bcBVztKlt53EwkZ0u3IejBresT/1x13xVU2xKDtzx3k6hGqjGpZqcFFWhTNy2d5OojOQ1FaSkGLM+0/Uiv2FkQFggfXzSbxWi3B9vxTDikXLdtzCNbmk8etsHyy+gALRZOO1TLV+RgUmdeU4Ird5MZUoaU4asrYveTUR9OFVzNsxuIzOHl057hy/gBLoWQvyqWhSzlWFm8u/WJyZcebCgwS+iZ8aDVXPOX58ov4id0UikiAg0h+2Eq1cGr7MlsZBJX7sd6cpzNP8gfq5dekbL+XVH+PwXXCNFgvGpFjwrGlCUoEDtF9nUg0q77IdVMwtaesCyeFPWFckeVO+XRTFlX3g93wLZA1rvpn96pBCyUIxMcDEG4rExXkgmsjAkz+vu7ByfVp/EsLH5/X7fgd4aQKoGSh9EJIAyXhpYJEV3hXovR+xBVZHVapIakyUmgS/EBEPPMdY7RizgUA+qiCDBmbNt3eEWXkoQnW8JSnPVEskfVEdkx4DUnNlAPNaQHxyZ5cOgio7kjT9K8MF36apQG9OvxpdC1Y0sGX3MCISIVpflyAoqueBoJ64K+yRW3pNLT5H9hlaQndQ+7Nn7W0g2/QIK/0VmHU1IfdIUElwCvd9MZ6b0hQm4Dck3zBFcytmEFaQi08d9PqOdKWcRhCeunyoa01b+KrhIJSQvgIVvSvsdOQcXTA8axSc0zvnF8FNWSV0JpxO7D4NOK8YuHiI4leun//L9+keMxN8uw0N6+xIeK4CkDPNJIc3/swlfUAz2AOrsc0iMlI+HNvNzV3NKu9ztFfRGtCgKcOemggZaSJKLPZp3io7ADlW+Eo6qG7qzneHyfE1EgZ07W+JubmZ13mu7+Wncez4KoSr+w11ksJftU0+KHIIT+j22Lx+Nooa5uTynm9MzLY7RbCEy1LsiVcIo3kp2FG238OZ/ffHNi8Hwq5Gbufv5xOeTDjP+DpyqI85V/jRbyvXbU0e5RMmEa8lUJxYOsAQZXf8j66TdHMUKch3xxyNdXt1sAVKcq8voByZGrB4aSYocOpQhAsbL3tpU1b/8xF2Y+baNALe4RvONRZ5LbRpNh/6mAPxBMBhxxAyw5GMh4AeQC13+r688QiDK6pM6+dUIAyUs0L2gLmwCUIEbmRJy6qOORYOygzGdD9QlrtGaoITwsEOeFz77U1O+mBtEdRCdN6dFqfvAJuqNV6t3JFcthwSDPOu+pHRYMw+rBx7fwkgW9xehGzkR2rvFTdrAkrMSawGbwQzAVhNfeHra1ybUjkNyOBvR5h9LNzn1bHw2hpPRbU7MRWJYi/PfgbgfaTIi92+K5PMNaPxeMFYaNdkONg1Mi2No31YaV5EVcsuQhCxviOyQyV0fhG270583fYsJonzmPepvpxmKUG37Bn7KEdQm332fHV/ah+JCqYdnlzwjRzmdmKXCFY3oVjYT57tLySiOSndtw6j0ZxdNH2D9J6jrlUI+noX8rAT10MaJYiju59j7835nVZB/XUHckUo8Nvyse/Ya6HHKj+JO8ywbo+4uGmiGbH9NVLk6rh75ClZUx2gXxTnsPStlITy8a5nESVYTYdN1rgQkLTCZ2hLwKxcNpVKY7jx1RtAxC/zl20VTycGLtg/waXjlrx6v21g3Qi0AwS7A6Q0DBdPv++mdOwQVQRyp+eMLbKl/IdSnAxWsxYTwl9zkvCK2p04QWy4JCazSlRZnHN1GFIMI5jCHcRO50fyAJh+k+H7Yv2E40NX4oacTkqspcWO9vKCTWQizFGJqxGBUhGbV1EHeUCSFlms3a7KCIObt1NUkSgfbZBfnQoFOQc7FmnHaAMCnNA5SPmFzHokve9C/mqsKkbZ/i/bwwR1eoE4EuNQMFfNFdRR9vNr2aASljtUPQZf47SWORop0ToiV5WcMuznFA9H+9ou86aOBV22bcfimiDZbKtWQHytexNz6OgQS2p1wmBgan51iUSXZ0N7bw73uFvhcQkQhgDsYFqlqKph045IuH7ir56e5jOuQSa1jpfI3aEg9dZxosWprEF3Lcqm5PYAX9lWv0t7Vbs4X+9Zdt4XXyubYeXEwfpH9SJQ2elr32vtyIwpsvF777GU4SCggCqsNbSI4xq3VgwT/BgFfoLMsMhJt8QIH2pDVyLGCKxeAdEyPMo3v3OWo/egMIiTrhCWyhb61dA+CBLRaUVNKVuUamVu61hVYBg3wfOrVi+tFgEGVh+BBQlJZDpqAZ55vAerWJxTFq+oPF0+4hVeDB6ivNh38ui33Uqnl3p9YlfZctPnCiVmYefJubyHVsilhs9JZrnPELIsvNk22XcgOem4cjoNppglTKKbnn0zqT2YJdDkZLEKVRIPiVGDYODUhWnK0EvlVnbDb1+wDP5xcsvcJ6JouhWck2u3xWjzVuo7vDaU516kVrq8WFtjKtpHBYbB4y031H0Zf2MSLSih8XeIx1SYmG8OdnSN+8Aytq5zwQ+Ik0rraI5eau5MX94Wx1SlP+xfXB+MxR0fpJYDmQDwq06A2rBCvsBGa9N0D88VdwRuy1WRZvzM32AoOm+ug1lJES2RJIN+/zRHkb9ZE6MmbQN0rVb9XPxGEamuQpZ55D8hJQ3JP1pRn+zHV+1Q/CrN4zWSumVeGg6rhV3pjINxhQmvTRHKBAiqb/wTkFIhbg57lcgRxUxeOv8XXB0cgZnLjam1GgnFz5FM4L/lk7XEQL6PPd7ysE1iNtuIGQBcS2Yuv8gMH2sF5bzxBWMjJUaOITnuLCVDA/v+ROprvuX8HPgE4wi+xQdIj8vTzjOD//tZgrUiitrTcvzVFQoh9HjMz97f8q072ItyzKNCNsb+O2hn7hedCa+5IsZIrWLltSxAOGEVi+Z3IecxzE6I1IpmKxBvMofRAaFPb+syzn6r1OfX1FM/OK0z5bP8vK1X0QQG939s+Hx207uYfaZChlXG+eWlkJexLZX0AnGdSfH7wjSWV5VZoZcqtdk8jzXu45rdD0cpLBUXihHjIJhG63ioBWDGz8EewvDSbkFO42r2iF1u/fZHU3z8XX9fsWhN8eAJ3enW8sHj+IIiOF9AiW2eNGQBGnEdXZHEOCM59uRK08rjH9UsgA+PpGQ5w/TStDYHQOg4x9D48DXA9OcYNASVxMiR0OJAxySKp0S3BNDO51CaF0CFOU9RafLHhIA5A2tMInx2+/Oj4hkE1MVe/1kANOKHq2iKDy2nJPeXqLi5NYW12iG4QfaAR4PU8lxZLxo61epSp2n5H0UT6zPHQyVB4eJuf9jhvOnKReuDdMrB9ebQz/taewZUEjiYxlJf8b7myLNihsYIHWzuO2gl1wcHJya2ttKoowuHnMOCqAvgdyJ3AtTnXRxYrEH7Hhb0PqwRYEparaemCCSw8FcVUC0EutBAU8ZsC0eG9GPjzJaHdXoqSinFaUCyIgXEHGU/aQ+X56+6Jkrw0yqD8+kGxVJw/75c7pBZBxiQhyMw08mof1qiNCcYyqvh6ssCFqfEg6sE2gTn7nUqBd/el4T6Cr70l5TZlxJ9UWbiTIiQAttAcHomsO8c3BKzFZYKh/5UxXWiCcECeYnrNIY9BH5UigqPmZsidcTIfTcJs8oOZL6nIM9etn4XVa5tf/AbBcSJUWEiEbW5d6jYg66JcPDLy0Owvum1DY6Adw4IVLlqmNmt5dBecIjfHIRXOzNRPmyNrEjwfsYR4YouZFXvughVMXf6UOLkYCYL/vxqDYaTPS9O+AsG/w40wsq/bTAL1Gd7elbpHWa3i+E0WQnodu2SPh891Yc2+S6wUKFRHdhKMWQsxx66fPaHOFZenN2SJGq4v0hd1rWGPsAuTaREjOAWyDMz0lFFJNjMRx41LtAOt/ILn2/RINSMtCkZf5Z7U41F1Z9V2WuFeHT6mtfXdRvon/Z3KWME97iKwQFjf+uz2xSDtxg9+OqlEKkuRh/QDVTTgdxalSrFH0gbukjEqe5lCDSQUV/zC0gH9RI+2RRgTxFp3hogujnUh0V4FhX+pxZCb/mv6v7VpKgu3lmWfeP7+HuVEbl00eQpQXLsOHSRSCD6iee8zrO7lBEQ86YSmyTmY7GF9Cg/RsxvKapIZhiWZ9b9R9BYZ7ND2GmhRF09o5o0IVN7Tj/yNzymqLZVe2D2IFyrFqn57llZtksbZsV+VHLz/lgkbIJYfBlWRrvWwK7ynWWV+l6Zz6sva9YSuqMxP/GKx/9d0U6AJzpiBK8RlYURElOeb0qFUbq5jFEkjvF/DHkAhlPYr/UqsR3VaOnaHK0iF5z7fnb+qUQRIPhKh7cOtbxOJiyG3xwCU/reM+5QH2AIZ7oxFLEEXsWA/nKg7zxPl/4CNkB4EOEw1mkHGTivIjTkAaZVSd1JSvmjZ6ClN0BgfZJjKdj93rmP74H9ewFVkAQn9jQJgDAEQWkd5VoyfJJLAZI7DepSisuAJJ5wlpxYu2ChL0i1G8s9lFpE7o+RSbiw/nYFFV8Lv8hlADhQRzOB0mU9pedO2uSppQWYcjAABFI+jRNCKI/LyfzbaIFMdBxTlZVx0mla0cbro9lmlOA9WVXyRT3LuOQWfiuTkYodvAOjQkSTbD2UFs38H+2DkywIs7Y5tZHcgLSvWj1Wn1fn9aIZ4up5+ysgCMewsm+7NcFy592gqiZhhInzE+trbqsrWWl+Bx0HmeI2992VPKoZ2Am6Ek50WCklbNzxV14mF4N89hLRXQGlV6/s6eEgFOBDzALYTDZgDcmTlLKxDhKzYLsbKk3wEp3oHQErxhJY5JxvgMNs2aNWo8lzMt1tR41H5NizBOKlugDLzc8EJdb1p2UyH6G++InjalzxeDniDSA1MKnbRF20POuzGM0lYZQAroEbS+yQToBqgyi6rA7b/zNy/+dl7NdH0Kh0B/d97Vf79h1XIrHXxY7O2/FmzNlBLfg64Jz0LfVvJe52TuiaXsJ97GVP/uNQhVZv2zwUzC5v11QeM7/36Sg+ykdqh/qi6Jvlo8zN5/N5vVE6uQ9oh2nznpHiU9UpLD/L6Xz3+YhmkOAZcVCZH63FiqMYiaH2fs7R80K5IhWqbXgXemaZrNZSluAcv41YYXQs469uKjSHGXL83NRwgjENay3Fwp+DXiFCO60BOA223ekuhmhxGwIadVvwqL2WbuDsiIlH/MjWLHm3UTxc42XiKtm2esWAYzHexi6+Aq2hq+rfOsS+OuMOYCgENDILgvOjN6Lp09FVcQmn1eiSYVoH+wvOEFTykpHZ8dGWcQnUodgauzOa5jVH5ng4QAUrvEfZkLhzemMMCqMEGQ9BuBeHcmpUd+Yn5i5p9VLa27XHrPUa4mU+f6QVReYgh03fhxPIZlJCI+1wdbZwbatQCkWcglvngqrsLhjhDRzeBHryNvXr0sU+5CYwwfKhjyVpBLogMTgRyLtb+3TaiM1Ks6XFA8L0HyDNjs9QT/GjHNywFeY2obrmxYT0S9KcJz7e1q+1q6KYt3LTvyl1JNKIAxoPI46C/zceHKLQ5atT+bvfMEHhuAxhHioFv+p/SYT+5OzbPUPghWab08B+KcBICxH+SgigZj46CZba3uOi3XdMjp/Ztt7GGHWSN13OD4e/cHQoz/FJy6Dy/b9v/VukjftxpX6Wh9qXlJ27lucvWfhQWHetbra3ttewmcRPNGEQ4IgbqEAWaQaaBO2BKNbLJyD6e7qXEXc8xfbwcsfEJUu+8HnWde/AFTIaAnQY0vTnCiAo19FjK8U3+YrmZ4UhVLPkRWWtrlZ6glAIuhuDBxKqvhsdeqJfl20vz0a1fPkWbjXyhDqFKLSWCxqXzV4f1kfSLlTWvRRJc+Or3ovP7t+9DEIOFciCjld/unMwSkcZv89HzikBbKrYZoDePu/F3VpNhhXQqFnW3O9M9K+r0YvqAXgs+dQXxAqfN9g4s3jgi/WVde0LGwlBbfY5zmzSylF9X7S0NmufPkvqxkQVINvlD0JSRki3R1Q+3+wyg8f7GQ2/2bS5wJUDwWKv6Fa0+h31du/JiGeLiVeeZdUWBrj34+dD7Dmd9NrZZQGibK8lwYadaXApxuvAX0x0GKInulU9IDcoFuZFbpJ7MuHFGK0lsANgrDIbi1X6uq7lub/R2wZzkDDzsvVjhnNhiTnmc4LrcQZLggKZP+7MsLQ8G/pABdGhijAlWFr6QIOSoB/a2XxiOQwxr6lTbSjIG/J3R69VDvTG3J15Y14e1iOJYu/EzZ0C9U9HrCnh6xqcv1btyYxUctHhKJQ0ZSw4JfBMfIdGMzPd5h4LVA/bKkfj7CEW9jBgnXanNBujsN3iL+5WZcIcFBdjvb5ikvoHywmmgcOWW70EqFdL1BGZGx/9SEPVdeIPOArZMkkSoios/Pu6qtdUTjhHfBYxUpg8kR5Nha5Ekimvi4wSJlRQvsuAhygCcVUj/Ji5p0kds4xf4PDq1JeO4Jzr5S81u0bPQYbzjdWRzkUw3Rv9FPZCFudNUlr3nFYVMSRtG+z70WihOJISHABAT77NYfx6Ba9DiKX56VgaDVgeXQxFKqyjiJB03cYZwM0MDHguBLI3fPKeRDfJBkNbpV8mz6REIjsFWmnx5R1j4Ke1EfjKFzLM39RdP68Cfhtbb3GAW3WDdIBxn0NmTQT9parxFARTwXyTm9pK02CCn/3YT37atEK8N20SEdpADihwM1dVgrPLH5inbsdS+JrXMgxX8R59xV1qnqXv/0g3zVTeKtxguEJXL6qm2k5bJuXrOeXi1OUrtav7FAbzw6BKqEDad9ncTJgpcMa9HnqNQjV9W3Opnln6VOeMyWC2OlcERjJw/Wsc6bdyFfjrrbm2+Vzym4TEJ2KFwGzvq9k2QbWa+2s2k0dhbgxT163v9ZKgPwljWtqR3JFII6ziAbZfj5WzzJIw1oMBtMk3JvMNfQvQJAuGO5f3Cl79E6u/dYgF1aEMICIQKVMUrx2c8aL1cN2dNXQwOuBU6h+IuwEEQJ0VHChluGRCmgVGVfVjLix10tlhmKVLLSoBCnuz7hDYo0rUiXujwWCzebtM1EIlEM4Kk4fY4dmLLApok0974AhcCvPYBgox48PmjGp8mJy/uLHYfHgxt43XQPbZMAlxX3SvkkHHXBfrE6DGRgL6g0NNXpYqjYt1Mc31s8jLvwOoCJfJ7OQuASxVrJGsARVt3S3zGDLtQQdktH/WB7EmdESUIDrCco3bRpqg5pcQWwghNFiFLe2hall1Fbgy28HCnPU2cVGuTttrEfA1KcpvhRN2DMgxSOWFn+a+SnDahOB6Mc+7TrUg9RN+i+A9OaC3TW4Piazg9/jptE69YY27Pb8kzrwPnQUdltrzD8IGecuk0vYyGXwWW66YfzZ2NYCmjdNFK2kxBMLd3WPRvba/u6iBS477pNqj9Cxbi+7Zq5t6gCjGWU6xEl6Tb48nmanZS+2dqw3ZljS2Ms7lqQPlVOf3hpsk+phxPl3Q52gk7Q22P8ekF9UdoYlMU/CqfxZCldVICkqjF3F93lVj6efQCXRS/zKQPmq+jLUlYrV6TNCulD3ABn9yTu/kFoQ35A9nF/On2rOfnoJELpjVn8VDokcQDMc9eT9JH0YoAroivedJA+zpZ9CrVoWixRQecnrzfRRi5f+tmeqwem3q0aCzLFB/68h1rfMiihA8W4BZKlCqe3j6OZ3Qjc2Z2bHXesLLkl5Ep01NFkl2jFpNFN5JWrAOMiYxabOIDbKiUdXVUkj+1meSSewjJ8kA2bCKjrKFPytZ9LFwYQOX9WqVVcnJjPNAin3VtpyeqRscH8DyCGoMrncO2WBBVN+1umqKURAzqBhkQ+LDcwcH3e4OqmX4UQSlXMuZOWc2qfMeIY9M/IQn8E1BQDNGzPEv+eG7Uuuh0Kml8fGcvYIseri+7dN6cy5PZKzp3KM3iL34AjPAGNLwz0F5yc9CK7bc9DsGkxf9OaNnCvEiaymuYzfbYTtxv+5K8NYwvo9bJGnBUFtmGlVdpFqatvHec6XkNJnK+DWeKLuoCm2NIxWrYydRhtGmxW+oaGJLHzsB9VTR9jqfaP3gS8T3u2rKEEmBUFpgSfM44Lu3Qp/WyjYpCXEoP+H78gbe2kN68cV/3qcWbVpyweYFelWK3M+GcmDd0SkvmPZJFA/LXiLh0kbzv3AbgXaH/GODOESR1P6qRZHEmRTbeoGkhkbQPo/T6i3AGZwEj5Zz3VM0a9Oy7zzBbZbSdQnvZxXZlA4UVd0PfA2APQkn9bTDfLidkEfRqkEGOsjTKiXgRIiR3CqDOb/bAkXZ2Xf6G+OjWYkRhImziirDkkG7FQlhsEOgbfE4gUXyTZzBOefgg1HeAIcyrfZhqLulxgRKnSHJaY/E8OG9hDkrxcSVuzb6YF9xJ3mSNj733UfqpSIxEi5qRJHyFZfrn8ZJn8V+FBmdQLPIbV0oL6Bek6P7JhvQ3c+F7o0nRy5y6OZU/JqwqWEANP10tXJvQ2XqtxtGF6/Q1jnIoVcTstTy40mfBZVs0fdEd2SQRVs5S3O8xn2mzV9afLVsSlWJlKOof2XcH8xoVFfkUGo+BXuLwTxQC+17QIAYRuC4iu1OWnbaEfJltFFauN+UDsPAjYBpiQu9nTEdyRnWwl3SPHktAQPGOqjGRdwVRqA8g2pJXxnF1idWzSNjrllEu5NdNr8k1ls4tNjN7PeHL6mFUStjlqXx+pQFVtWKSUa7pIm+cL6qY0GO4y1s/cP2a6hhyKPLTu0PbzoW/4PMYfLM+0hhJ590Mc/u/nx0bL8pW774O9DtyfHjyOU5JXMXS9va5Pvde601kHdMT4YYllMYshXGXt05kfFQJCoN0cu9U7A/wHBBOQGQQ+unKFFp8/P6GTShhtwt5/w/MGby+C+l/QUtgFHHXtniT4F7AzuR9VThtmcqdLC6+zi8n1wvW2joMO/ddadY7zZoh2BxV5DbFCrPJNjoYce2LUFiXPvo8mpps+/QzR9m/idnY4Y79EyuoLT2eJsunlZ33z5WW5+7aAIY06UipVnozNdVFfOJGJWWDtHoWa9r1fPrWDsN7G53CxH3/jvD/KUIdQO13W6q6xt7zfgT9QAGn6SBNHlLEkk8F8pLr17f0E3Zu30W/Qtx088izx5uFOO98x0wq65zIp2hSZ+UXOx7Okgg2SQuSQTa0F87VCeGcdLWXyI3SP4ol5VNxd99acvpNkY6bdbugFSME8TtsoXBvs7MMrFDJeN9TxjlXjF/iX4sGE+2NBpeeWu60KuNBoKf81QC+uFMBo8YqI/C9UdG7Himc8ZHxdzinA1wghELU1mBuqngEJNiedvppf1v7gLOQ5aSfSkYrlMOKCh0M0ygYyen4kvCq+lHD9gU4otXkbtJNql0DdJbecRXsdsMyioWZxCQxigyjyvvuY+kNMaa3fi0o2GS2lkIOzVPa7xZKsGnEftntPF6HnWr4TLGQCkcEpbwqXZYWuIuVeVyMfYxBs9cRN+ec+gwrCyNCV7jE223cT146j0OHwdBwWnyF4qEA+1q0cJAIqJdsbUSmz/93pbJKrWYf46HFYLAwazVkTc4ESTB67NLwCfa8W42O8QucFWFQ2oPSVomgTRf0TmbMIY08a4k/sj4H/D0v5wLG6VFAYljKWBRZkkbw8D9V7+wS0QqIJ4YjDUF/KuMCrZ70TOz2v+gRIj65eOGxpzN6Gp2W0sT1+YEe+7PP2XkYi/aKD2SD9Buw8/QVoMwQmxQl3xXgKUwsgH1ftsnL+IaqtruKw75DqYguknXEmkqvOzi2lqhYRVCyUCV0Wg6gds/2zRtuwfS5nMe0ymBP0QhsB8JumkIfMRSHOkSAAi/BNl5+vGKWVFXYVjnWHtGsEKVCu66Tv1gKEhgN3QsjZK318Xy2m1QJCp+eMNhY+CA2VYVlsck5jxDkW6u+Rzpx0jaohSvbE+tVzNO+t289gX1NCSVAGATpOQq3MGu8TLECe8TmqVkh8gMCog7L7revyH/W+68qb1vwTKx6FEFLeizGUEHbw9TsH4qqo6AAnuXx306FDzDBQfC3ycgo9iZSluvcEAB1yKHsq+Tfyo7DvX8kmUQyc1Qqs2Geo6DXpab9kudAf/7VImxki6gP5X5ehOP6yWY/hTJduhUgg5gzSTt2qP5/TTUHEEYqmIR9Pug+7P3ZdcCovw4iYY/8wHehshpovq0TRQzXocYifDv3edjQKrejWeDFfsMybhVd0LYE1uwzR2XYM+PFSTabKv6jOyAHHyWjgnD8driE0Eq7pAULHHprWZ4ue/aXJynL6+uImbDji98ePA9uNwGynmSCWBN0dyaW07vt16a0C43GR+zSzcapx7HpCUSlFbNFYX/jRY9lhMCPczxMK9gQdEfoCExX+mj73Xh+rUa5XX4SLwqJXy9uoChq6PE8YzWzTKmW/sBORfqewBTNqxgPWl2dvOKkcF0XLlNykcTyvhfnPSQCYwfqx95T1hGmicog1NO5czdvwcCo2AE/5qWu4WJAq4XubtwU6Pmo1PV+TPHP0mEJBFiW9Sg4mBnyAHDs5JDERQD33G3AjJmyV7bqDBXdxzVUoIhNcvElSHA7okS3BFVEh1KphrHbA9W5kHS304dSINaA5x4Umy1YGRLHK9Ioecjac/RmjveE/SZGkkdLQmFPm+PZa2ZfyEf2CvqMPi3qt2TbTyuMRlCiSOnzAdMCaEPbv40fq7p6sJ1keGhqUsQdkajBpsnMsgJvzcCcJXPPjCE9nidq9UA1xp1Capho8/3jSrt4k0FN1L2XenNpc+H0UnjNBYs/3pBrZDOf8O2VKAncX2McguOzmfD1/PwWUqqapmLoyBOdL9PJeS1nkNr5X2uEu7eZKec/NoQllcKsZURD/sY4UnqG+mpw5u1GT53+/Oj8SUyL5vkZtAcK9Lwx+ZZkn8zz8SwsXwhp2NKDdC2cUrX7DuzFrueSQOsWgpgvkcqn1HoB812SZ/qRy4cWlwau3bO3KXLLIq9tcyAm3W+9kcbRBZJnQWX6iVwguR/ZizJLxO6Xc3oV/FrNqPVIhG1qk6LisY2eQA1yZf6LhnjFWAkO+HPXg1qEcqp1arpt+JBJIPyTaKHdUx81ghVmlJy31gM9EiC/z0wwUIjtFM7mtK8Z9LWqHvG8/hBk90dmoFhJdRLwW0PeApWTqxjoixLmzIQkZkI132Gqci98eUhYAyUcSd8Oln3ZtjhSVnEgY0rms9wrd45MCsqa1vVExhOLPAE4XbcrZQEaiZ1w6Wm0NeGllS3RtNy2pdrgQAGc/V+fioFqCwR88226k21uTMHAOOEugEMPQYHHD45QYPNbRU30IxUeOzEtTo8R1NBVjjnSKy2Un/pjPkoZ8yTmO+WnsgOpjI2497FXbcbbCv/oXEwZr5EYjo2vO9+WxIaEgMqtAMhUNBkEzXCvr0zUF62aNyttdgv3CaNpbjBjU6F8l/d1KyOpMro0F7ZuxgQSUPirRxKJHo3eQY5vRY+zftfKUZ8A5MjuxKZT7+RRoBP/4OR4eBInBzfCDkocjm9jb5YyY1kXi3OMlIfl7vGrBRYsn03Ez/GdF7OOlgET/UCX+azqEqz9S0OQh0v3BCVzvDnKpdcUB5T7b5gipkeHZxtwUe2OeoZ1xFVZEbnMmzjXeyTkQIgRWDIv3Fr1/Ee8WsnnbOK7kyW2dRJmz8GQ4Ne6vzdvx7CLD/QSr4TkI9FcTOikM1lvdfpzo+Z3pRmNLbYbc0AuyvmW10J8GMjH93k2UBurHbV4KxoEDp8qWdUq6UdJ2F2UIDThaavGxUI+Sw50aGLaDhnb3MmOB891LcmeLm1Mn4eiVzqc3aRyLBiYL9DxMyQH3k0h5YJuD5J34WTWkPqp9ElbsIiuZB/fsSpG+vcQt1FXzvfB5+YdZEW3tT9KYBVA2zwDn+Yy+btlerF0cVoCuWR7KlighpOY1jn54FwDshUltgDZFd2WMDud63bVRBaXrRKAQcqlsETgMp/d22k0ztQvB7uDbLEoNKwsrLKeqMzH2KqX9cHmQ3q2Qzr/+Jfdbxe7SFYPP9hc++jvqPAB/9U2JVO+1nULanNAMD2UPJbSMRuLPO+UwwCLKrNEfUMiaqqGKZdswg82s6FC2VhB9nhgLjHkoySyzK+gJseNgHi99wro4adEaADQqTeleTzaWT3jx9Vh5LzKkXoPmrZhbreZEbewKxh2Hxb6fAJUqqqSKOstmc36jyOLFuTqVf/SlMNeV1Ot/Y6pg6uGLoQNptFmFKM4dFg2draqGuWcfySktPC3gaC/+WHkKWaEVF0/a73T9LTNkwfTXZ1f/Ll+eZRfdaTgKV4TQy5eeo8obTs5Fk2dxrNTrE+ZZQX2WHg9vJKGipbKz/K/5cgi9KA0yrBWPuWUDYkeGlIJ0pzuVSxWngvMriMNXJfOId3/OLE+jYOyrKRmljZ4oTSn7YIx2IMlAHw8GdxExTm+yo44Lzro05R/KmD0Qh2tcmklT+ZeOy43/XzoqNbJzJCn2SNAJObAPzprvoc/vcvyVhae32v1KGUFU0pkH6TlfbA1WxlqY+W7BVE3d5evjsieO9dt9mMpggE5sG9UoUVg93G2uH4x+iUY5K5C2B26IuyXHyaKyl7AHPTY5U35iutaXP8cDfa4j9j9uXpwHwTGBLS6L7ySVi0+I7kEzMmH5oAh5YZDYrzeH+jzR0nLiSnsdvLBAXGduKTFL8Da9/F5QKhrBu9JM7QTPOmF+p8DY2ZbdzwUrfbc9WtEQh0HksZaDgL+n+U9jd2YTXPAR2HZ05tWsod1thMOX+y38LF4NULVfwm47EVjmoVV5RrjL12L1kTPsF5jd1DyZ5HoFHN4RDkXCfGb5k4l+f8evj1F1S4fAFxznp/n3DSK3zL5BoQHZku+sYVV/SxmznusEY334EqBirWabm//4xZPg/QqGSDn9VONE115g04Dbag8nswq7GwDMbILTv5Jy9Xz9nuN2gFBv5Ea1VL+p2sDCvh5mB9wPGNU4HsVCyyKPfK7X11vO27o/vKJV2eeOUqqyq8Qr7GWvrTERhOJkZTD53e56G0A9SQk4QYfMc83WLr6Z8ZZ2EjjOG8fH7veFBjtsIQXckNO4tq+A1lW7iNU6qOrhYD8coOkQ+H8lTsUm+9WJPgUKX5evm/jzCjNIJGV8ilKvvf/5MX8UzblMeBWYEpEh08Krib0ZFmNoBTpqD6ap5JRd5cSvRgrV1qg8C0bRVSOvbyJpfsoIQCii8GnyR+wV+Qfaka0KyATlSLHTgK6QljKcag3rlkRuI6eobP5ryv2Up0kWWQrvjAlbC9UGcGCRuXiAEpf2/5QdxVM8eZPVWAaAeOJXIJaRwcY4X5u+o7G4sRfYf4XBTSFh6UgBhO8SSdmakIyXsHiU8ZklCqx41Iv9iY5It/3WLzSu4UbbdNdWFFHgbKl5W66gZH4UVhtw3bfMIdbk0PKv8+18b3fkxMs61Eydzit7FBQFfN7wsqDzz6dElg+gP6DfOFHB2lK2ZALIADtislz+vTOtsq6C3rzZOSy5cN0yXz71FynHWL0o+UZgswgbjtOfu68CcBZGDnqnB7AiQPScWWSxDMNMEA5cNO54PEss3FsYUgxZRHvxi+5zw7ol9zyHUsN+YJJV+bccgsH3xq8hQe7AUdZ4qFWLIq0N+UWW70TVC4mkWRhaBy3NmmPt5k+pAvjhTSz52Zg4V1PoHxdECml2KMUDLgdMFDnlIc9HZ3Li9vUWIgqvbWPYcX3VY7jOWhw9GCBCpSXlIKsAy0ct+dhDyxl79fmh4MwmqVxI4P9cmhotcxuZKLis2Aq3d/ZpGRGeB6PN5VsEjUGbTEF6fdT/uDtHobiD5z7jG9xV3SId27cblmBu/GgN3anXPCnDjrNYwmbuilBzmV8ip4jCBhUi/kv12h/31Vq1jiNi48bjJ5M+Sirii67AdJ78Zjc4M0ks4mkBOs5azklkMmw7oGN6xD7iyy8WE+spb/dhX0SUVVZKT8pk9k1l5QTjpdXxV4kED/BY1b3KWP4JhkZ8KCpPrkhlovDJEUbhhfNABTpEqsI5qkRt3rXyBcGBAdIEVm0ncoZ5PkKA9mY+udO7AWbuUTntqYqxKl7jZJC9cPHCD9PvpLWWoFCk36Go306kwbVH9lL+0tAZ5twumWK9P4ZizgKhmK5rzLGghf+ZlChd0aXrKb6fRrb5utdj8+5M7utieHS7J+tCGaxeULtyDknXjklr7BD+AXioIsQb8YSZh0RTwa1GGxjXRTNr8tDtmvNmjtx66/G6vpME1GwUNHR+m0tCdZtbkbjpmGmjLniWq42nd9hti1T/XOB3kC0B1NI8i8iPVn8v6lQE/WoUjiuhI1pM42DTxXebfHsqnN0Q5nUN5I5TWaaK8osmEIt/tGle9YBIw/3uqufocei49m5NW9O+Pp+GMTZCbCBkkFl5K56ZwgXWK16PoFO8j8iaVlQvOX3DOtGUS14d5hmcYa6paAApYK2TFAKe8X3ac2TTuNUpiIwKsVYAEN6cTW98+V7y+7abK2E7Fc+s4AGYJuk3w1GDIfD4p0F9RLk9GAcaSoAmK4nitx2QlDkn/WL1Pljk8ju6Pw6uZ0yBwHNsaHdedxIPqJJHdJut00aL4OWvcPpXFT9nQN1bid9UWRH/pMHNP6/MkCeKQTw6OxCcLQzNZz00ffrAoXdRKff42gq5aeU31JA9BP8yNyDn4dHjgIRKtYQ3uvEPZiqZZ51KsI+36zsbOv4fFO5Rktwiq3VMsoyfc6bZJpHq4IGbINCPYZ+LxEwWnot+nLGJcO2pflflyFYEBSig/mStUCxBlOd/8nMH7Sj+uDqfuO7LuejIW8U4zyJvqxRvir6KV7m5s6f2+vsBEkJvQyx5D1b0Y0948wcc0CTFPZIg3cqm19sQ36e0dZr+4UfoB8eBfSFn/vtsN4Foy/WqginyZLA4PUcrys2jUzwgcUlWH6s4Y39TRG6VmW/4IblWpLrxEVKOhH0O8B2JTDBRsEenBdsU7jWZmpzBy6cNsZDaFieNp3smwIkDlaiNmPDYfpIXu8eJ1a3y5+awbn4LQdU4TfaekpvDetMLecO4hLKnMlq24Tgsn4EifvgxGU2WgWfwcWReDd3iMDVvOYbC3dJNxD0yltk+gvwixTrkGXah+YHuH5FUK1G/h1hU2RLiiKXdce32urPNx2jJyxp8AoXVR17pvpYcxY8siAdTBvoA+ULYdQECsA23LtrO7OobmJ7ARtDZ1d0wIclsXo3L5x+VmJaOExDVc2Q0175qsmJYmjRtPAyW5DtgTEsq4wbJ5v78ZXfY5/i9SeB2rIWzBfVGW6VK7TMdtG5MdjbgwfSbCFKOZqeAkllqtjCcZVycqYD3WxSw8lC1JIBbRpZcjhaOWkPB6L9bSLWIoV/p6uQh3n591/KRviE8LxQZMwk9ATJnViX2UCWTxWUHLE8DOyhGMYLJTdFmlvArS7H3oPlFP/RlaWt9sH3N/ivk6RfytXpMbBlFt6rxsXEsCbYVFR9QWTkXlwvFTyYAwNXIyMzjU5M4PyzeKTKWSp0auAwqrAwq2l662G18Qqk7Gn2N/MJE9zB4HrwqYhGCRHHhYIGuq7lK6cy4OQRg0JUMXBGU92NzerDs15GlyXVJ6AAMNHoEaE9PXy7g7M5RZL9G6BFSl/7cZise6kbV9rxlffBcnkBZYWlEaFxBlyl7Wyc1Ylvr8URqGmjmXAIZQe+sehtmSp+5QgutIujpY6dUDrXR8/vHkOIvqk/qdKtDAVZk69j6ZHk3LlRm+PeoaDe5p76sURzKSKe0abwxM2TJNOlmnUYsoWoO5DhQ9DP8QU1wxZegkqGAj3ku9c/FL9j0vSk/87lsetMlTlGsYTdYMt3hVY5OC5dWzk3iIjYrRUmmvy/jIKMfyezR9rhff0zysqTgLrwFGUNBaTsCsLGr1MINAl7/1REtTt+4LIjmt3yr9+85glk+RLLLfAnXOJVnMHZLPH2fFt5zq2daHSxO/NSUl0muI701GO25VTn/v89Qx8SU7WcAm+Ol9JsVwXZOs9iA36Fxm60+luiQiYbGyJDOhPWxcA7RQSeu5AT50ewZYJgb/53lUspmB5jz+yzyJuuESqjXk4a/BnHGOIN51k/S7xMFhRXzQnnTaEcVqaxVVqgKXNZ/Mmr3pXzBqa5TsxGd/JFEmsrbL1P6dDqIWn9TZIQRK5HsssQBZJZGlcIknciRbvLqUxxtH3ZziUB3567m3ahiEBG2dghUMA85JJcHaJbtDMiO3wmUDMz+CPPVr9DsEkYswNziMGpZeRQ2w6gxLtH50cP6Y86aYGi9AapNNqwnbEtV1O5Yew92Q5LKq9e5LNN4YixRDPm4l8kopb97EmKJObYvb8LZbSta85kRtrEXHANvvU8nFgn2eEywt8y/6DD7XP8kd/15K1qP2zKmzSmbBDbs01K2SG3zrq5fh32+a3fBK7rmulTRVekPINfDCjdnkdr+GWtbsH9NFnhewyPk2xc49wg8CjvaU99LLR6D90bmZQFnotNmEFNUwX3z6QoXf69IGlFhSB9GygHq532Buix5NRdJFdDMxyDJ3PrsPtp57x72QtyxU0VG3z1sEDuR0sJg0ZtW7FhMYyly3l807PuARwUuHgHiIZZAkHCuT157lgFeLqz793to6fHbnsTU+2ArJXoue7YV9NTurlLudMsHk/HYAe2TvERfxoxJECfbBOuq8fdbMEGigADfdvtH+A+t0EdI9YLC4YASDHAp0cdcHidqhpmZQxw2/P/31jOUFR8eIjGK4+Zjz5O9gMr4bdQj/CqL6MUwRYqK2AcbfxOrp1dVHNm0sH6xL9vS+sdy0vOJam0cPbhAIXJGJ6OrNv6JCfouKIaC5FRY6Z9+tWwQrUUqjdWU2GAK9wMOQB/Jsd6MmGYSGl8da46OOQxUBlTyzPNei/nFExS2dAA3gxB5udCgtMbuGTezjsk7g/Dh5OrZ+V+SRckVhRPZBBlL2s/ct1Q+smMs4T7ascKxsuHioGHAqtqFzcDX0oAWMO9pCVax9TNf9yFlLWQl56/OTSaEwoygeWqXOhKPChmkFrL85sj/eOhH6RzxErOxXlot/k65IEt3lOuXhP2bFCDMA5L1WoMcE8dCtxJ5O5FeOd+QGXcmMKdMjigaNEhK1ggnj1oRlgEPap2H2vwo6A2GFXuVdrtN1o+NspB7mKCi18BFuXKpv8nPAyMFebxjcPc9sZ8CY3euzHiTeDhVlxtuhvJp+abN91hqgcFKXvC/V59NllIUg6KIQCGLzd6rbl8/Bdbq8927N953XZWDb4G0TI9JIa5z/q4yu3xyehclO6svC12t0kEEwvqiXewltmpcgIFnkgZdub6pWvqNqwH4Mg/lCtm5ynDZ0d9extCgqzsAoTLwmKvbGovw2NelOVjlgM9wDlDWQLMZCSv8tyGOlwk2SCB8FmOWfjurjPGL/t4CMBBBdXFy4Dhc3lRcSmy6D12e9lkhwnnHHnt2U8JwapMsbubN29SRiTbzDJnoKAG55y8xkbOAECk9BpMzxaqYLpKeiv5iu+48lR5l1hynMRDrFlqUec/HCKGxFRqcIjXxNt7stkJaFs5Pllp28PU/fIoYaLopnr1qRrrjodJYdmMwzaNwQbD0d7Qlg+DAhkILwltYWFdhUxu6y7nC7J1ISSHpveZ+myL/qf6x/HM3jpTMa3VcQ3fyomt4yUczBJsbAZlp4RqAooVw3ZGiGWi2Ba3V+DMK5OhoO7Fq9EBQVsDsvRWB7skpmd4xzq0s2MG+jxWYBx549ijPdn8J3WUfqKj9EuKcV8JgCGO48BgwsWYesTh5Lx7nM12Se/zwV8P+7UWshI4N9/2ZK00ZEmazobwrLfIKWoGydkH5x15jvqgpG/N7lmE7fGMHDBfGMs62XzETe9icIMF6UnRlWI2gQHjxVgVIVSUxHnogrS/Q77IShW62CXlE18yDRv8WzFuxgzcSZ8660NZdcvnJeXft1pA93nazqN9OTwVGQilN6OED5S1VWdorigWFMPueKqQ9yGd6V29zZfIERVUJq92T9a3LD7zAMtr4DkC7xWXNCWTYyzZx1PAWrp9nHlUsFOxFPcpxJ7jLm4N4cRIX0SGblAaWMJn7iza5hAOiyNcw2XyxcQtg+vK4T2N0daio3H+J6SoUaoTRi2qasvri8GEltks7OMGPsTyR/eiwZuQ6eIz+dJ+iKBAy/JQs1ucfebK57VYxMxMsvZF6K1MCIMPwfKZug2oQA5iFAuMpu4x2Zf6SK0s/XtCyylUJh1kxgSWCLb1Vfny6QjkJvC3acLTSddfWIuW+Ouiy6NBdlfyAU/WKn4pEbxNXeTJp7o5k1Nixi8SRu41hLgrlJtjsEqTO4Fxevb05BL4x1UuI6D3z5dlZQGrVS5DvE1ZNnhE84SHw1syeQNmJtHK0pFjDBzSQm5M7N7BD80F5L5Od7Hdn38jfdVUTFA6bYSzdX6VNczG7/aC3LpgvtaoY86nuoQ9W8h+dclmlcnSpfezuRiIjOaSavODtTirrHkMzP2EP1p0dxArhSYlw+NI+2LtvRQeMil7MN6EIl9gosK7nzI5mD0qiM9caGRr/fIbIJB2Ach4qK0oGPEaj5IrH2k1nmXYzzaC6oXhTFYHBqHwbowSLnAAwtZVxpPXUUKUV5eUU0OWpzrDJmvBdmyaSbl51JWNy+FjLJgMuL5XJxhWb3bvMdEGN3uouR7FFvZ7+URNcDP0sXP1cknA8bewwVbmiJ0kMtTa3k+rlm89LbpeDa6bSfxtkYx5bIgv2qcrCvZuEYZxNyLmuBC8zNBi+EXm6HrRYtY7RHiQA/SjUZaHOBlq4AsoI5Iu2CQq098zEUUZednZsKDSCLKkHzNDagQgx8zzv432o/un+wzr7EimTorRJzqZX865I9ChFK+w1YdFAB0ZSIrrr7cEDTVXWdcukzgF/Q9YxHPdoL5Ix6Y4bOUtKKaU7j+lPHMQQffOAv/rIJlI0V43tpufWOkPvmDqebKm5qrpmY6NKssZxTRIZNrYSTLAjlq4qYDDwBNfposINvZD2Qs32zDp95wMXMUq8kii37TzRNaZhKsCVFJLCXf9sUpvvFlIxa+XKmg1pf3jpKQAJB8qmI9jeP91E+l8TOhUDeMCnR+eDkLC1vT0FNp1LM0OjSbojhog1xGjTI+DzJftmpcw6NfegH0OxJ5TU9RAkjLpOhEAAJZ56uvPf5k+ku1uMj4WLI321ucaFqBB1MaeDZ1RG6vZi2ogagzKeo6V2QHVI1QS8gHRhyrTt4RWSzptp3m1SOXAbcqlzbD5M81uwH12stHqHQQK6w7FhXq+V9ywNXqvroo3WLXubZ9XdKjpJJ/6d/LiIeeMZIrV84tTsX6WETXZFFTjVONbDtknjM0IQ9PHuLCHpCsiG6dGjQIaKiBowJJx92V6ViQBlcpZ3e8mhpWaVEbzctAhfXE4Nq69LwmszMSE0m/X6vSsfz28e5zcMtfTlSKW44GXo5Oq8/W9uSPuTiZoHS3P9GQPnTosd9eK9TY9M68isYNrD+kBvKisRIMpHLrFaCPmHq/eCUCUDpz2WLhq1oS6w4RjQUdGZt33K0/sIh/ANI8H6Z5SZrkKXKYoCvxn7Hccgfoo7+tYef+8STOCDlu6J+3naJlc2/uVe07YdN35TuyHApKzsKrOFhjkdIM6MOvtyLmTGhHvPQOzcAEdZmfBTUrODd1yjI5cuI2uSD2qOVYp2K1WXFmrVE+qEgABHz2fPLdrjaQAe0KlTAEf8EEeLrCFbMFO1ARWVtrCj3/5eNoKzs+GwIt95/bfLXkZvj2GqhO3hbt5c/cFo2/EQBIjcA4nWMkeXLYMqt4x14UWNR+DMsHN0eTC8gDMPm/W4CakB5t6YxV63CDXz/GjMvblSSjCyIJnhLP1DFqWHIJdbkd5l7spdvdTpwvLKzntaU5g00KzUI5m9x9BSuabaY2i0p5r0hi0Tk7HB7RfRAKh5QT5evCma0pIhFAlX1bPspDP7WiAdCddU6w+1Ovt4fo3jBKjDgXJlEfnS0jg8o/FFYJ52CRZJcy4mQVpSYzAjsPvtHcku6SXI+ixC4IWX22lo1NnvlRPW0csTjNigpLemsBlsQK+YNTR15WPv06NyLWpW66h4IvMKKGaUOCmdBMOp55nJWsMUv0iEJSjYIKMsRmkC/yUDmdx275Fl8RO5vnZSeWWeGzuwzY5JvylwZM2VAYV9cKmc6xW+1XV8pRN7znRwSM1/XwTsc0DNqbYQ6jwInRb4rcpgklXBWNui3bUOKGdgy/D7HhYbC67VVF5dFFtCX5cGcWZiaeQSVwm+J9utf0z44e1NubeXX4PNJDA4mnrewhX0DbtExmZH6SrYwor3bj1rzL+x5ME9otUvMFF01WzfDWY/YAS4/jK1kmN8lAXQmI4BpIMkKj+9S/ZwYPU9npLmRelXv9gVNxSm7O0P0nzldk2MjVtq61i8gDi/JTpJJAFAmmUqbu6A8T1IzDoSJv0rsGETbGEyMwCjaB3MFVQGjJFwQjOgcOUuhQFP96uSorNOdY0/UAMpUI1KvslMsvffkQljDz6NR4lCJDsWC0bw2GBYQtxV2YcN9XdbqdDKDz2Uqa0l1bbZXXojH2mOxAiqsGSNEDe7EtD6nbMWavC/vFH4xUkNYiggmAoh2SX+i8gg+Zwjat6VMLchEt2ra2PRGLlrCccR9W2vVQI8CFeqXpTbgm8rMp2gTapNUOvdlpW2bmvPSABRKdrv7gZoyvuWBUtqIsTrorO5D0C183CRjGGlR5rDlQf+iXa0C8AOQ8/ffdD45jT4OuQWjCvBnay1Elyq8uHnDPykjMVtpPaRfA8JkjaGgAGHBiTXiJyD4P1AsdZi1qNk/vcj4cYv2kX20HPy0bajmWhqiVq0ZZA27EA1I52E1zlmVMi3uHBteoTxN/efXeSXU3DFpBqVAZIOLqZokZSE8A9lQ1/iyg6Nx5RNK78BniAE/xwtIPAwoNSoiWZtHfxPEzW9CdmcOIJgp8h9g6cLAkOxXKPn/zCnGPa/1CSyJtdv3r0TJh5vHCtxx8GeihJARXkE/huLuIT5+ln+sPlxRFhvtQF8Ghv2n5Xl4RdxPt/dOyHkx936Ib6fZNoEnk8u5XEwqIzvKkhtshmKQn9t63b1fDo93K4TM4W1i/Xfd9QVLWZG2hxRbmvVJe9ECwvTE7B1m9zwvxRO8WfvZqSFOMIzVTQhmaRbowkDzIs7ng4bzX7OR/Gx3PrEECSq0478MDrsh01j53+wOnjplpokPzdeXzuxRdxOOs4xTgW6ezUmOA96WQFZROWMU689QUUge1tpynBeT5QAv1x6uhHaW4PW43IfpgrJYqRrkF/LjWF3CNrpPXX7TFhS0fHlLPWxcyug0AxFvYcRU+oSwU5PCfDb6VjQ2BDd7nGNtdRLNP5GuSkdJZwr1quZ/6sI6NliXsFwjk9RMJicgqEjg3lexntJhT6JkaRbXckRONgFhtEfwkAhxOjLkDpNZDi1ma9okCJ/FPR6TAjiz5nvwW4X15gcPGcR0tiVwmoiEzaO1VSKR0O8Gx0xWGvrgQBtoZH5hlB0/NPjE187XtXioD/9+2G/Ltb2I9TQjrw1tUd+pPRwO2omrey3vmFcLFwKP3OuGp4QZTZCD6ml+8tiE4akb9804dAcFRmswW7INST127jFkIoOJcEEcvMxBK7UC6qlRMSdu+bDUcotfieoi4OA6++6GtMH+9Rj9zAbjZou7wP8zwtCiDIIxSN2F4jWcKtglP9LdoAJB7ru00VGTm+ByTIhY3Lcu8PteVjpv0ZnFd63Q2QBC4Kt+hl1Dg84ok2c8Li1Vp/YX5TILurOa+zcsAxoSDkMk4e0X19sjcNT2vZb0XXI/FC/4Pj0bZRedodNnVGIgy6oiTY0ZvKeXBMALKHjHTAXpO/xHu8m2Mzq6CbjNYsGDQ/ZEvohpjKZOYzdgxZYKFaDrQWNS+qrCo3Y7PGgea/bR0KiNrDUEPVlqKgPti+DI9uA8Bhf0VjhoHozIjfKtQCeA5FDu9cAmR7LAoXTCo7yawUEbmBthb7mKe+8l81mijxoaPdfPIvSWcva/toMK9yU1Oq4Znka7nmuGaq1tFGZCjKyis5SGF5BgTkf6CliWwZkwBw5wNbQu6PjDObiYfagkOCbuRY6qS+zBAF3R7eNk0pM0+k0g728hBE+jC8ruhbeEWF8QZVEtw17hZ1tQAfPJ+7ZV+KSAJ/dcc4EmxA/pzvKro5KQV+8vIHVyQJWzPD3zHBTLbWr4vYAlxU07J5Y6OAlZFDzZUVkqgTiAmpYJRAM80gJ1klUlAEI9+htbFTB8kbULLOZ3/qMCOaYz9kOqmcUMsHq7WK3Yo7BwpH364lpf6+PkZzQbOwIh6ybjV28hUVXuD7JNzKg+Dh8CgMujVlCHjyqEykLp1/OlFhR4ZrGswHe4KXYPeY5pYEE9oqdnk0YQqz57bCO3iWF8RDwJr151d35CvmU2jt8gRHGeiwgtisx1izamWPbecEhtqoYp0i+FmNaxscKZL8TztyQ3OeH0tW3WIim/ddUBLjhvP4bOVNFwdA/izPRqSOg38l7TGe0oWqyUaxO2blIXt6on0p1Y2KDZ0UASlkwZxr4ZRGAOeCJzkcJkw62ospuWx/TXVTBGfzxU/PcCXTQWzgeAgyowJ0wZYvpMcIWJ/ogEymM9wWQ2RfMRBkezr5k+FmaE2tEBaQBEJFdlG9wfPBjtXg4XYA+gDWeMIwBiRbwGOaiIw+soxL35Sm2+fqkdU9N6oN+Lb0PLjy2/vA7BY/TjNF/Nuw+SdPPmfv70AToGKxhenay0s1l8c8i8sbf4u7mTA3rzTUSp4uHe4uWqxZh0IBWjarF2qjBPDprruHS1FiClAJp0Fv/WolMIgdd2kyXstpEVDYzbD06PsCS+LwZzaYT+YJmo8U20A0grSV7e87XmnK1X5XDxi2nKn7xzKfdlAsQ5e4IiaGq/6p/xYm4RG6/RlBT+omTiOUBAZRjJtaicwi/mKL4AFPeDqMRA2ErUVisMXiEuLgVoBAm2LjoyrQn69pMk6YM3pTLT1sgLGpFwS+bZVvJfWwveum8EHjayGrRRslRIloFzgGdxpYYEm5BjCFya2jhOThtlq/DTDuvQT2bE6tUOzr14rl7iP6/Y84/iOBf6iNVhmFjzTpUQCqQhxxfwGEdfJEMAZ+bC7kOm+zBp+Zx9ek4x7hsyhUw7mpym64jCEZtUtM8rDCyK32WyP1lcL7N9ESdfFaFm8Y4wnVKTGLLPTUCx2jK8nGk/9IS5dqDAZdp9FLksR8P1x62+M043YKrBNy3a5cRAP1CXddWBq9cLnlzHxU/A5XOPkVdVNYIOfSMvG+QRlsUeg4zHAHKJTFRusVI+xcl+tJyhW+8L7Cb3TSb8VfBN405hWHFFXIyz45iQesyNlZZ/4nh8DajzSYNW/sDI6mlqF9X1E8NKRaaGTbksrOW9Wz0ida9MP819WocljUF/06P/tkEPmbKIpYGtCGNvOkhLBvzUCDoB0H6BmuUuMZosxjV2TYNoGykehMefcWC+CZOul7T+a6Bv1+RUDagCuBiOFQTTaNKLL2FImD//8xi4HhmCADpQxJwxCbAkDHZ7ge5aPQT8r0kBCy5uIHLnpKHuJ+tQuslaK1+oLUkPZHWnT1gh4go23Ea2q7LQR9WDMWZiEXak9Ktu1deLFqWuvaa4u24SuuzzZVx2Wxznqs3DnnUCcIOWURF3S53wbOhlOgOlM8JYRraUUkgBrJVur1xoHFiJI+WyjIxhfO6TEbB45a6fCL8Yq/TDpiw6ljtKsvzcijTVKHrtPGIJZho9gZh2At8rLm17nHjbN7MhTyhtS/JKy1s5EZMxoZrX801wH4FhCao2dZGy4h0spEl8iqCrxG37OKntwHQsKXoieXeDTYuWR3eo1jBEkzFE0GYusQLzFTdhA/eapWH9EquiVr3e0jVtYTZvtCaud1MoNM2saO+aT6XsjcHIZTQirR3QlwEH8G03AT3IgI+vC9D6EYTIfljSIIERNnMGXr+9gJeWc0oVHyLU3Jwxtx2uRIpDljv1alavx/Hfgjgnkpo3dLH7yOOBpbjxOr+d2q4ugKESgVvHdV4NIRgqmUSjLUOqyh+CPJrH2jcgZGfEMxX6dQzzRUfjPXnyQLp/4H4rzv2+HQZZSM5pmiDspHBJNQW2EOlyRwVUUewoJpGv7FxBrTJKS+ue+V7N2fU2HJqjzaIdSwbi8VrOLykNWQQIxVOp06WRvzZikyXJW2pmDAX3P6x9Ydyo7FFahBJqxDteW9WII7t09EomGSef02RTS/CsC2w4YqC3SW0N1dF19N0GtSOtyLJ/sVCJ/gIcQ94RL7uGqlveHkLIepCYqyKsOSVnUoPeNzHMcu3/nxRZK4qbMkePxcGLoXWvmc9Qa1/x4Uq1zTz+XmEkIGST/NYbjMiuWJZ/jX4yXqXlbQCrDhZ5b/9+nx7QDvL3LxABZrtDsAQR12zqLSSQ7fwngEf+4jK6T8YtCkvm6CQrA08S/Zt/3Mj71xz/S5jMRZo6mFe65tgOi/SR3bQYVneGo3gPS9szKFhOjWweORYe/yyAqlkMlm17Nmsor3JOFWTJoQy1Q0RtlK0wFyQlNdIOSYkx8RHSa2ahyZuR5jWDIGUWKxsBSMzLL6C7Yqbbsf7xaTRF0cNWnCtuOzgPkgTJbs29uZFyDFjUnIRf5/mDjzgIX9Pm1qe2ZOfhMezGOsLObL7JIVp9+OommKIAXRjtEaSevdtsU0H/TOfZZHw+KgqhdeajJ2+nYntjM4yfgzfldddJ9jrWTXmVcwblq3TOgFB8HHdAhWA5RLPd6GbUTuT3rYjF2YkPaUgtbJ005dYFc3NrhbHybiVKlz8e3joZH0FPsxXh1BdBstaknsYRgKYdiZAB0YlJ70IXS7ydzE6x2MOY6q4j/Ouns/B2jSyWyJBs8DoVTlzB0vWjGuzhz4X+To2SEXRtMplxJ7y5NaaxI5L5TSU7OxmYQYmfek1EZDzRGHys1FhdUSq8MxzWAqSwnF3jQB7rgZYHNS/dOsMlf/Pp0zVgZ8x89rkWt+yjvQh/wEfp3ewsJrN6TjtW1CxyfCmbHOyUq++fM5Cai8MYR+2ZzQyQTLJL824B78bkHICP6+po3/QhSqCBJCAOP0VOdlg01p/+4DFdg6HwPT3OvhyR2yPjj4DSBwE75Y8ROaZQFkkiBU9zbxaulthWAHER5oiEisZE0GR9cgs70FYAAbAlX97/dI4ZEJ0h7ma0LFOZoYtS5HnwrUVQXOWvaAA+R3zwQynmRDGCjJ5j7L1nFl8KYxuSq6YvE8QXkURwomun6wZ2DXYw+aDoZANn2w6P0XinGvpUPc22XM6LzxkYtGOF/Emq45R6heJGFHHtg7gQu+gSfDRVcZYG78L/u98KlxQB0xgkH8sHifdDdyKHolm42EW38A4jk8R/APGgky5vdCQC0rbBEeK/2bkZvQWm4R80PzUmmmK7cNZC1UJNA51mezLA06MMjF0TI3pLe1z41ZoTcioJzwPdg+4z9U8YAvvOFsQh3zCNY3OQceFbcRSgR7Lw4gxP7+ZExXKYPFUMqA/sKdP+a50bjaAVs3cfwB0waY9Loepofp0OuROxnVRmoDZXn+fJnioRLjvhA+j90e+DGPJ8YA5CpbQFio5qceE3MpghivRiPgcent6ysEtRsp2dUUQK82H6f9dG7y/e04ft3q/l3h1ditEm5A+/yIuW62KLr2NSGDZYiDTZP/YHXELQq7C76U/C0Ey6GpWNUQ3kFAsxsONUMTZpr5ZCnplvX1qd2S0BzEQ00o5LZiOT9ycmxxfwJMXFCsoXMX6B3lPn1KHZSWk5V3w4WXlXvzidi09v30fHf4LaTwaLBiDkFQkF914FS0FX6oKtkR7IHDJ6142xWZc/msNjErMWAeHQ1pWi4m++KXier84XiEyMHAWujlBo9FCAFtWCaDWRqnxWs8qo3B9a2NaPUZ93zdNIExxehJhXcgWhxTdNebUFI67LJ1U9pPWPNDBDvUYniXQvHkCCuP3VUQ3EZ/d5uo7Swj3zFhw/WJxZ6St9tSctYAqMoKyeKyQIFLAlk2wXAQQfSDsVGARZjVKaxjmwiyJDlkBchDwWbngiXZ+j8c9nwr30h44oQnm0sS5LUvAlbjciiuUAHG+zuyaNbWiazbxFTRbi66QLorUzMDOCluzhAvbXSTjjuTCJnZLS85pi8dZ/pCEJdU2v9h8gnGYBUU/fhFCJ8XJfOEWr666aoBS+y2P8f3xaABbVhOwBEL61eBTF6o9JcPRUvf+Xpsmgbav7u6Vnl+wkLMjZqf4k9Utu8gyAevEREEsOITj64cA/UpJLqqJL8V3TPkT5Na3F9rYZLaVNMLwotY/1VV+OPGvQeSeb1xIGyN7zVfeo9jXCq8mA0ofWoEDlldTME9RWnKQOiyDQsdmwRmZcZiWoa8Ntxx78gDHGTUqRE+Yd1sgA/J0KiOsgXqqCFYv9Kx/H+uMIE3tAquyaJfqm8EX4p8y22SChyOVtWbH16LJKJWarHv0meGVw6P71bh2/oLwXU4wsV5A5fh4P+Pm+A2hq5SYbL+/ah8X3rri5unO3AcUGmp0nXlgwdd4wfRTI51Q/hw9B3VeyngLPqpkdhU6k2U1fcm1/vYj2RQ5cOWmUmq9HOMOHJs0IkUpEMK2uAtWxTdgmIh/19BTpH5Qteh5DibD6lc+R1oJEp+2Y96B7BUYcmkwB45T7KdmeEEl3Itj7SnTHnstXA6XFOmyWxox6KqeaFamlMYD7LKU2Md42lZ11AcG6QiUS27OE+YYBQQ0iBY9+bo2VuL1oOcv3QIv/sc2tm8uLVs2IAutGMTJStGMu6P8ZR/3QhZfj/jOf/QlS1EFG5a6Brk5ApYLqJteuvFlTsON+7WX+K9fySHiDC0zraLkdmOHIDjkDVeqH6mEw5RNde0jmXSASxQh/GBW5IGXmyQM4NMW7EyJprMjhNUKUd4JNJjzSvcpTV9Ke/uECEumtf+k1aXcCvC8ImOr9DAc+Ye227NLiy1JMByqmELxcH8FyOUeAs/VfvMQ6rKaRu1Y1ZwiD84ER/RC/tlwcOd0DkisfNsLp42xjIBB/D5WfjbT2R5fseEbWMaymJg9u52ENMNMi7cuvlo1r+MB8JNEZtLBPF4eGq1HXvNRh29dZ66dXa0cojsMoWGYtpCQeAGiIIjbuV0Q2gUUPEZhaUyhaZs+2SdD/WLcAYhQ1m82AoO0nJr0CusI9uLNlnBqYdfIVRUohXDAVInaQT8k539qbVwNpnG9VPfXQqk1rn0HW1l44a0TkfhQRtcb/lOdIf3sHOIgyIO3iOCpOJ5FAoUzXbIkYSdKRsFcWeKmoKislbCpi+13H6K0/6XHzoE0pOc6rcG+H8rM3/yHVEfRq8+tUK/x8dFMQV6X9oKSA8IcYfcNLF1Cgajsk1yf5j5QHxJKZ50SyqDyidjUSWVaiGpC4CasTCDxNYBvzth3nt9diVNUEUvOceiWcoh722ZJmxmyxd+s+eC5hM+o7X79TXC8TBMaKuqLdN5/o+KReA7bakYd/KX1W3ryh9RvwT7CVvc1NYzYTJixuz8j7/yBNfgDF6Fok8FR3QDdt2cGFQJIID2zSlTF0xi+RMtiGcEkZ8ArH7XR3YRrhDvtdtlYLcXtKmAza+HKjc9F0N8J9oCIeWECEHHDsNH0kozyijO/++7O+dXjeSWNGGvJJgYvBPdbHK8SnBchD27elnUa/2zIQWSw/SY1U7LSux2LXR2VCFKyKXeXJAg/zxdR9u/8otPBvnPzTbBjqZgfyHkCYjVCySDob4c5TEQb647r9M5lE80ZIcvK4/otil8q3WgMfUiiT5AyUHIf/7z2GUqZ/RVAPrzJH/R/+JznHIR6G32a3jcFDHznSHwBxeu6jJY73d/oOtHKhqgTJ9R4bQIYWeDXvm9FHwTWc6knZuq0ovLKIUxc66SlR7LJ64b0x0kQJiwh//7sxtNrub/vpIjzRRTYHXTkayZ/x+ub2B1x90ZLEIh2C9Zit1c8kEyVkAPL3pMvpT+7wbjcSI4wKR69DhDI20D9xWZPl5XUWwP3wX1REpKJw1CuxdHs9U+IaAIxhQe9lAHaZIQc+8BIOai8Vran5OC4mNPyLMyKpjMFrWvSFdWpCBLpW3ZoTiqRcOcxLmEfKZYqRexTN4hn5i+m5RsQ07ijdlaSr8o6RPD6k2uSKdc1piTThRmkbbNk3IbIPyXMNPmsEPRYgxJLahLgN9zNVrmuasmx/EnxNd79kQI1mBf1/pw2+IeBlAax7/F1dPBkbQUuF/eSh8kMP/FAQtWKwH25bBYUiyXdozcDtsPvjqE8WyHjJkaztZHHARCcKwQHkxbAoe0b1l/B+Ci6Yai2zu30RqnYvLSaM+f5n05KbvKkp/0tDDxnrZ5GNJzFVlSVQtitV+ZF3ymsrDS/oiFYzyw4UsDys3SJGri8bvSUYxnqrBnBddiwpyqVJ01tvMeLsgzRg44w/MNSPLZUwtDPEldmL5n9WgRoy++5hbUl3U/ZOCaH896I16vji3HWtkW2onUOvoj7hQHRZWeneQtB1fwgBT1AQLlBC7smFa9GmTnvNHqN68UEHJS1niPXnOpMFSnE2fB8D1YaLPfK7Ov5hHnLVcGYChxiFyWfwKPz0FEsUovURE98YY0uE47vaEqcuavKZifto1RerAylLBlsFk4yO3PAMQwqi4wyY3LUEw24ea1vmJ6GpoRdLKRYYCuSglhVRs1WQnZffPtX58ybsDvJlWi5vjcqjzUZeOyWiMufnRw7ZxZZGZWpqs4Tgy9UnQZ/yvXYxdcPOdAp9V+1VfdYAYcAtmI+IwDPlnjNDJlo5f4FRqFxbXuXP2osWKHLO+6LVggl1K7fueSSvgPI3m5pXd9iRmfg1GNBaJ5EJjymvQzVo5Gl9CFS5GBW17Dp9q1FuwWtiZQdNv/5CYvpsEPUka0AgqboXAH8ZQRHwbHoID6dQBroEOvp5ykKIZXrdHYA0x4zhxfyvWmV5FhtkFMeANTX2mXfci+vDKm5ElnXOOeKNjKPIKD4refpWrpLi0imk9cd+l8cIEI/VSYNNYUDGnBh7mMfQeEbrMmLCLq0GrHwVZScpSOGV2jIlhhDrBk/Abmr8/8uxagPVn6ppUFKzTOeGAjlc6MXXce50nH7c3eXwyi5vQToXgPs1Dm+VxT9EGCU536uCzbIa1T9xn6Qh7tsZF9g4G74CA6OsVHDryfBBsj3PLgkwF8so1OqsHNMyHEzZcPKpJBrL6LLIkbDOk55xlI67KCVreaJeLUJi2gg6h56yLgnm5mHiRhrowrwJXt2YEU+RJNM/7OpfZbR1DKw/Vl3YJ3eHztaAt480poGQDugWRWO7QOge1f2cD21IPadM3wKRtZSNqhkAybK00mNdzgunbArGZhxOAgmrNTCLENgKOGxpOdY9JPT+BBmM9/pqkfZzeiBWMqN+TMn60JGBAq/a/6FvT+yWsktrd00ZQU6tnOCaQ0OOrgWNCnJfFdIX5oq8n4Rn3vdAKVga9JRHbPq0iYXFdhWOeyeSfl1xHqQIr5ErlsQ/nuRQjQL53G7yQp38SkrTxVEaVteJayneXJrqoka5E8e0icCgy/2vedjJ+HgJzaIKSXlXjJLCVlR6TOOAOaNKbGvs79Oo+Za0bmnhLjGyYj3QIapnhsLEXabkQoJJvYG4K61ILVfiYDV+XCw1sd8j8Urx+fKVkr5rO/I+FIvZn8kzfxA7IuFya17U76Zw1x2ApRi2x5HgwIlpF+PYQW6wz3bceccXHK2BkPq/k5PRxN/aG88TICdWiNO0hs4SqnR5F7Ep8fvk8rqY14LkfzBqnyrCJA6GHPapYLLMZbtUiT+FW/ctn5L4tWcYhBvLbr57izVBLZ1rdrefHkuuESy3S/11sc+ZbZYi3w6NW9xD8+ylsB73A+D3c2272a8O/SBesSjHlzG8+1F8SCBTlj6FzErtFOpAzxuaVARErBMv5QE7fv4tShwGSgHn92PhYpUP+T9l9ixxBuq4FLolSf3qGLdyQpT6YB/AUaydoFfQC1+1MyKKt27k3q8UX9n6dCQqsKQXifrA+yMnRLWXwkC2KKzYdh6SWvjP1Zgv5qhar9h9ZWZg2LThpzHiMqqaS2zsDcTLByEktym8UoC0KR+IDN1vTpEuEacPg1SzTR5niAVkTGlwMN5+i/CGMbDUiec9GsvJ5IORBXWB4Vp6cGrgeH8L3l53NM+lWtuNY9qqmCKkiivwZHlt/T3UBaoVyRrgrq3DrCPD5sKZaqqTcGqoF3yNemO3JQSKBxMFfi4+nd3UP4sYwSi78qwbFk5SryJVF5D0uEznEz6/9Qm70V3T3q0WvaEsR48Q6uLBdy34f4pHDiPC3FpaM7de+1cxy5XdUsiIZa9UFHbcA75VlEnq/MF3ghV9gt0/CVNQPJe7JZ0CCh4pvUdJ+4fBPI4biOXJ9RVwrNInjNOwntp6htvoD+1l+s1dgoUw1K0QIFCCZI151EG+2Ns+zFHQz9rNscrKavzlDvARilm740TJ6avWJmyCuOZDUFm+uxSRpBJmtj9ndEgjAI5IqoGMpIgxCULgx9Y9pd/51AEOSBw4Zrg+VtQJkp8j8M6IuEInTT6jl8G+qEN94D9uNqgvuTEmJcLURfrG/Da8P6heRUuLgNqb7px6d1LI2c3JjxMboiygVDriWyp1Tw+OsV4rD0eNOzf4s0kG00WPs4m5qYFhkiKr71+MdWnYR0LQSBVR9C0mcHDeiDIHH5uci997r6Gdwjj8E9srhIdIKgaUyDa3KPt/fHtLN/rWVU7VyL63ufTCHWX9qZP2pit/RjHyC+W1WACFkbj1pWGgrTeJ6hC0/m3xFIgHUbbEp3vhjtTmPRQGbVi7nzcvrd+jHFUJfXyiOfnYSV9C0Yy64SsuOjabactdzJhc2Qbm4w9n58KRy8SXA3hO8/MnlovizJOuQ4GA4j8QN1CFz09dnr9yJwvyGtFOADFEj2+5ASMapRBsjV9m47DxkKD00y3bR+uBc9U1WG1Uz5H7TZGWQjK7ajlwAimI35LBMIedRU7pJePFBsJnjeb6o/5iTDJwkhYXRsDHHhl6UiD9Gw41Aa2AFcnbP8WfTHYvJlXzHtKP4Gt7cogX2JwyVTcVheE2X1PZwH0Xr7T7a4fMcFcYVecPkTwHOnwKVrA3Lp4jXPkeF+3gr3MmLzzvIrAzHwo5fTC5shbITdJLZL2M/dO0zUL9mOsA0htpnkVgY4ray0m6qeNDpUCZvy9q2YIrBYT/25zJfxhc4HANhR1tKIsA5Q65+UQD7UWqT258GJeeyaArfzKbuvidnv5N9ivNcFJcH3a9mIllfIAolfyf7hd9Nj0jNRb+6MOrKVXvLcaHgYBhROYpzTgix4FWFpstx5Xt+YpOPOKgW4dBbEGlC3d1o0kMG2SvA4oSUH/k9i/Woozh4bGkZxfRaND/UrK3GRohggXf4YUxAc/WIMp2vSS5RgEjIH6e4zgHA/DUv9feBKL/Cp/Q2EEupPxLPDgd6l9ueq8xHBqoEP0nOJXNgTAKgK4INRbMVTn8HtbcDa8wdb8D6yx+uSzJyYfDVznO/OzsXjkGXWeshM3wiW+aUAWdcwNJMpAxjW0n4R1kI3vDVkC2Gd4LWVPLX9R/NhvRGeiqkWIY5Ubac3yBAVuqiVQf0aUKFfyiBRgfH+mvQyg5AD6gbai7Izx5EcM3vk1cMSeHzxrklBzE9LQVJ8P9JHFmFhKpQJyITrmunvkWuQaYuequIB7xsKYkiR+i/2aRPd3VTS5/5BIX08JrPaBhOPiTIFtTcwfj/Ke2Eu7vAVc/FKDrNXS9Dxhyxu2HoyIXhBZSddy7I7iWaxUglbnZbqixAF+l1zgpoe96bks0r7gylQx8yG6aZ3yJWtCrd5piv9zKJmOhmrPDD67FQLJKPVtpkGGUTlLcqh//51yQ7KR2ub9pAmN4dViyloSvCGB/lXs8CasU9FWXPDqAJImFydzzw82G3H2rMgdgcS1/59jQeuZGb1mxemSri+lPFAV9PmhoFTcZFDpXey/OsybwbYm0nyPRm+gVCIiQzNeMS2pB7pm3fjMmpiTU4h/ANeZPzRfqwIF8YyMWihof6jQWvLqK7InnLQLK6XjPtwZ3/Mdpp4IywWsJeshI/ytwJdspiA6k2Z0c58oWAjwDyaxZXuM8e/JClpiXwYQFjsNFfbexGssbzxpHIvow9Kv2OigMV4gHqpZ1bEvXSrxiUfGPP6WT+6N7CuF2jElA9sMSAFGgJcQzepe7XLh4e4W72563n55hFS+PYIAfGttMOFjjzepBSoPAdHIxyS5UVCuKDE8x5HxSjFufv/5rkobQRVH/I2jPciFAqIWGL0lWsNLqXM+KXK/HFYebBe1l1zqUv20fg9ftzCrbg/L0zA1+QHzr+oUi0XZRaVz7i6Q9E8DQaIyAuRkfXSLHt7MfsI/ldnYcm1wxpcxOg6oZ2XrJPtmItish+cYZqg+hKje5gVjKxt3CJbtlxRIFgRuYG9pW5G2hcIxnEyBHZZIdqyjSlJ9q9lRQ5QiNnnrYosopPMjrmEWzlCcab0FN3VIpnyOYgOwXintE8JzAOgWjwxqnhsM+MmoRfFWIhMfi4KV93LGGX0mU6BoDgzW43CkP9TSgtVDFP0pqZv1SzJQ5zDJFnChUh8Gyn9p93LMbhe/kxg4jXyqpygzLorR8TGkymOLtfakAUaxAvJxl3ebaKSStgR2lgK46J4hPWHGZicDYuu1khh1W11k3AI3j4RQG6+DWyGRfFfA6UTodCxe9fBxo9xLJh/YMkxuiQTIHe5Eh0/BNqfj61sQ1kvfNVYtLfHpvEFTwkTAVL0jQGBFMhfTUE0bwME63EATJgBqOvsvw7JlCDuMYpe669QeIZGV4hm9HgR1dqtseBKynoNmvYMpRz4QNv3nCHlgz1OWDQRQ3T6A0eRUvzYpUwD/zFQe0eVgQ037KYz+6DIOpoO/ZZgzRVTi1D2ZbKdldgsUpLYX6+mS2bh9r1m6bpvVujTYqYl3prQAFJ8uGtgjV+RGGM0Mr40J2XdDnhWqZcEvQiuPLiRHbCbA2GIpN6iLi52+YgsrELon7MlK/4YZ9vAiMqPhAnO6BeIeAjrNNoym2trpm7sa860CV+B/8uDueCa32NDrFexP2niY6GbjOGIAS60SU3zOfwmZqm7tcmLTKFeYgRdjLisYP3PKltFVVQPalsN29urA9yMZ6oj9toIwoLb+9hMtRloExipv3kxB/3FXgxTIKSynLTjMZW/s+AKfDvdj1OIx8b7hA+evwEWpmnImWzG+6K6Xch2OoIJrcpnKv+xu7xcNQ2K9J4Ttt6cwt78Yb1K0M7NIVKtfcW29ZPspBfk8fDYzwki8dUg4Mqmivi1YzP+OBMuMYSCvFHvKwhqV2eYTQFQEg9FZsEXzvqvczwvxFykzAMp6IqkylAz7zMtjJyBGzlAkFveBMWEo3jFZsezmsOvqyqLbAqPrR1avILLAenIHCn2VNGWD2MpHr1Ln4bQ/B+2oOMQaQ/hmpHSVrD49aKSG9DqYbtwXt/7MpRv5HyQG8DfcXF+MDBLRSieC/cnHYDCKn8c2X9LEGMDU/utLnuDi+SvxJph+TJMlON5nnEjPw2mlbi7nkt9ZQy6UTeTq+T+Nz5aCTrznB9SDFpR1+PihiFNTZQMQuCIqXZk0mhOJAQm59wEJih0uuCIjDaKtWt91V75J2it/4+pPntZyTiPqtqAs09hi4PYtf6nA7PVmGpmg4e1w9571lmBZz8ILmeA+OpMrM9aVZaX0qo/+ke8MAIt6E9G8DoBPW7NnTyXhpKKhdcCrmOYxKd2DMOmUS6W4Qnl5Lvubn/Mls9kU0Blunk37rSQ4vFcxpV+/E8uuvBtk64Or7zl57Io/hdxT5lPcM8jrX5NtnWy4zX1AMkGtT5CaQMQu22lhnZie+n1pa1xfCRpcFWpmg07yw4MjZLmQS4LPAskyUrU8awTw3ZR6bgdjAbRFRaal7nzaNRoCkelFBYX6l5GFX9uBTdzbKGXWFqnYTpeBE9bk7y8wH7IUVrmpYhgOg7CEMbnOZdwKXaVxGbxafakirWU9WRydSZ218NluLsRG6R0u8NEHcbxtkZSMgrBZFH+4hP89uaEQKTg2mLDJ14d9NmQn1o1mcFLZawvy2mnkqBmlnx6PP8HcSaE7x8zuWyZu4RIkilZqbHlkui1yCYXZ3PZeGtFJHsMdqx9uAYBcn1tDLZWZL3BLqlGDHUgku/uRwO7ZjJLlTibyntm1UVOUL6LgLSISpE4FNVjqJqPvTQN/AEn7zqTY9fXAgBs2XXgEOnzDxIexwlCswjU+w9WGTWALeO28vTfpLRh1FZJv6AHyFtw6jtkjShECCvt15eg3gVsx2J2f9zudWx6ZaMleoZDoUXJAKW6XI/ueuvYtI9zf2BKIiy7vmnmMwDW46WTbfeJXBY6Qc/sf5BW/AQbAQAgdihq4giNK+e6nUkJoNnrrTj9zggX8699InTdc5RoWYMuRzMCkgPlu5e9u0pIgb8dkpbo9Je5YQRH5EsSGixDAnWF56qSMqp91cpIY0xIinNUN6LQ4wCCPqs0Ca46yqH7puZ1RJBv9BNTJoDqGg5HzROzsCR9PgPVhf+7W3rDaYwuEvOwmAZ8NcgAwChiu4MkFFxqsGfUFJyT+5TLQayVcXttwpVSqZL4UPiWAeZaJHwSBPB4vu5BjbFK4oc7/yNEUrJs+ZQGu+0LaZBMkGyaZgtHrRWEZckc4+tVK9OJAtWbpM6pVZ/ZpciRWviM1ETLG7z4IyifV/WEQ1ZpYBT0L3zNkf/RzrlN4MTrF9eWBuq9AMcvfbTD7WXQx23XcFT4QhEd0vJgDhi2d/MaAIvG18/RtvTsJOxSgifZF9abAsNqvbmLH5Aepevt4XImxUgGZbiXBBhJnJP6VT2R1qISqA3AAva6XtRYcSpwWQw4HBgDpapqcdUeVT5Gtj5b6E3kl7eOeR+7MDaLKD2kgPCjvil+EgLNjbxCG12+38kTE+LyeG5VWbLm6P4XwQJ7Ixr0LpF6WAjPPFevt2WeKQCPusvV01sgY2El44muSjxuw2xLHBQTMpzPyrKh+zhevlGvYTsj74x4cI9dRJi04/S1oAjs6ysZ88JsdkjEH1yUBGeHa18mqCWZmuszy5fU8vRM5rYSNkkhAgsq8W7YS9EihSCniS80Tl+3I/FEzOnr1uu06GY5QKiwmQBZKKzS67J3IUFUDp9chQGlQxSujH2n2gGWWpK/mKdLcRGcnLUlUG8tqQFrqKfSkfFUmFGujNjzGvtSe3UP3TJ8ySChNOkak7T+b/FQ9IjfjzRUH3PhKun0XmxoUrvj/0VxmyTs/PEZ1m3SQV4TBETpep4VKL6Fub7upmrlXlvuCWn4+AdYrarLxHai2Nw8JGtAVMXfkyFlRYMBwmJM6ce9xjcDW2rC4pHasQ2i4pzRCOXkjyjk4nj8gIg/YYu+FcFB48RtfR33Z4WpcleXgGKWhYSurGlMSu7HlSZ5N+jT083/LFRQp9VECa1PPAOWa+FyoZR74dxcYcpDLogAuNxJ8lMP5cxsPQzN68mey2nxkpdUCV0Qt5G7SCGaJ1GEa36TrCWERkoJbDe2epmTWtxjnmPIYAwAsUEWRIkGiEuBaPBdxgYU0QfEGG9XAUix9hPRwKvs35cUVvf8YWRVvuXSLfdstVwDIDuJp/RTnvzZlWF80nnMEVnC0GfnJMAWprIJwOlnz2ofTFL1TaVB9y1hmDd7+V7IXzWvMzmOjQ4vOoaJhAGnHE3aVmpYE7vLMAXESRoOG/MBZoyFUWpkFi8LMSlRdfPQ5iDrZccfzsJjRgpWtLOybBPwRo2jVJPX8x49w01OqhCoypQT55AnXzFgRwxvLvA4EehdAXrYbnQ4vqj7JjAeAbLrgB2Y1+rYDzjYzRpnpiUkdcAjszr2FoN0t13Rh3bWgWBYyRDw3SrnOcUfvLidi9DbZOINOPEAf7asdk4DVuDJhe2g4gFluOf1utuMeaITuFHhf5kSJsikRg9wd70BtIP62WjZH4D7NwKn2aEo18GJF6kYtXaVCaldyYDROmiD/NsH7mRSUqfWNcSRA2UDN2J9M36welWELDsm8NehjAA3qw9JzQAn4BRG/vjOMxufz1F9iC5xU3b5UEfkmoj0kE0zhX8Sqxb1xfRsZi+sLjD3uIkjMPXrRV6ggvKDZJOXRRCU3qQ7KErYN1osZIziXrMqHACxc1u0Nc7jUR+gDDxGPbQtgbVhLAkBDSA2m2fwepvaKT+ISOVzsIi/xmhEEvpH104pCS0arDVb87AeWk6yEkbxSPQQ9CMu2RqqZaciGhl19/EBon2ZkcqoMRUc8iGByc9L59JOPAuzhu0a1wFJiDpSAHkhzZYFDhb95+a8CwxqjBiWsAaQXgjWbCgpZoYBLEpBBlBc0MLZ6ADM3BH3TKU4HeE+4VUEmkvzY+GQs0Ul5fvqfjN5WsGhWKQ8fbhvkCE3oI72URiSgvXA75P5+Qe1xMMRWuebm/eFVH8xjRPiBbbwf3nDUZWZr61qXWFJDgSRDsnAG5Wr3TcBb0VQAHhmr+NTzr6Bzue/VNUnmZ/SePG++c1UvMoahVE4y+762ZgkNQogJBOa4rgUADbbiko4gbq1tM4L9+eaBzyISwCCLJuNiaanniXPkpsZ7kmTYkJNwz59WH+6ON7hh+fK32rMAc80HEtl9OHxI2btOqs7V8J/1qYjZf4gHz1sYk9MUfN/fPewG6OZ5o6M22+R0RI8Zt2AiAWuDAO5mVCdo+zto8fIor7d64U26whOSj1AxAz1ipub0eIqIst+a1l8KgNZ/mrHBA2rEQkbA6eXGfBjWj7UgN4XqpywA8LoPccAGEuhdlIYr5o9eqICF4MYTyT+CmsquqRn38vl3X4Pq1vbJFGHauP5NCnWz8s1fkE6m5rhivhH7fJJYX3Z0pRWAu8Y/WQd5+BykNPNmV0d/mPNbvANSCcnStVonY1C1XobAJYGMABGExFqmC2Jz2ryCeXNse5ifEsigF7xjIxJnaHat8AYB8zsyMzYQ0lZAODQIDzyBRoFKQJn6oB/Yosh34IR93t2oGbwKeOH6Dby4SAUB2ONzLULfksKsspCdyfBVhZ69xDZXhVmUxRwyULKyvawuAuGsq6/5Zy7E6V5O2MiVY9IpcxYAhUVrfhmtGFigD+JonNhRCrekKWdkTbW/zt1hNzZHls3Td9utIjLa2eMkq/rQIFY7UuLO5sYxX7mYX+W1/4kqD0Gw34jCUZn/zsURoucdHJBf/JFFhuaGsITI+DjS7/oRnpeXlZAXoF4Ut15HC7rYrnO8dgBlqAAAARVhJRroAAABFeGlmAABJSSoACAAAAAYAEgEDAAEAAAABAAAAGgEFAAEAAABWAAAAGwEFAAEAAABeAAAAKAEDAAEAAAACAAAAEwIDAAEAAAABAAAAaYcEAAEAAABmAAAAAAAAAEgAAAABAAAASAAAAAEAAAAGAACQBwAEAAAAMDIxMAGRBwAEAAAAAQIDAACgBwAEAAAAMDEwMAGgAwABAAAA//8AAAKgBAABAAAARAMAAAOgBAABAAAA1gEAAAAAAAA=";
  } catch (_) {
    // mantém fallbackMkTex
  }

  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.68, 1.5), tvScreenMat);
  tvScreen.position.set(-0.32, 1.82, -4.265);
  monarkHouseGroup.add(tvScreen);

  // Xbox Series X em pé ao lado da TV no rack (x = +1.48)
  const xboxGroup = new THREE.Group();
  xboxGroup.position.set(1.48, 0.72, -4.22);
  const xboxMat = new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.42, metalness: 0.25 });
  const xboxTower = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.64, 0.32), xboxMat);
  xboxTower.position.y = 0.32;
  xboxTower.castShadow = true;
  // Base circular discreta
  const xboxFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.15, 0.02, 16), xboxMat);
  xboxFoot.position.y = 0.01;
  // Topo côncavo com brilho verde clássico do Xbox Series X
  const xboxTopGreen = new THREE.Mesh(
    new THREE.CylinderGeometry(0.135, 0.135, 0.014, 20),
    new THREE.MeshBasicMaterial({ color: 0x22c55e })
  );
  xboxTopGreen.position.y = 0.642;
  const xboxTopRim = new THREE.Mesh(
    new THREE.RingGeometry(0.12, 0.155, 20),
    new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.5, side: THREE.DoubleSide })
  );
  xboxTopRim.rotation.x = -Math.PI / 2;
  xboxTopRim.position.y = 0.65;
  // Botão luminoso branco do logo Xbox na frente
  const xboxPower = new THREE.Mesh(
    new THREE.CircleGeometry(0.022, 12),
    new THREE.MeshBasicMaterial({ color: 0xf8fafc })
  );
  xboxPower.position.set(-0.095, 0.56, 0.162);
  monarkHouseAnim.xboxLed = xboxPower;
  // Slot de disco vertical na parte inferior esquerda
  const xboxDiscSlot = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.22, 0.008),
    new THREE.MeshBasicMaterial({ color: 0x020617 })
  );
  xboxDiscSlot.position.set(-0.1, 0.16, 0.162);
  xboxGroup.add(xboxTower, xboxFoot, xboxTopGreen, xboxTopRim, xboxPower, xboxDiscSlot);
  monarkHouseGroup.add(xboxGroup);

  // ================= MESA DE CENTRO (Itaipava, Água c/ Gelo, Brigadeiros e Vó-Drive!) =================
  const tableMat = new THREE.MeshStandardMaterial({ color: 0x5c3416, roughness: 0.72 });
  const cTableTop = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 1.05), tableMat);
  cTableTop.position.set(0, 0.48, -1.65);
  cTableTop.castShadow = true;
  monarkHouseGroup.add(cTableTop);
  [[-1.0, -0.4], [1.0, -0.4], [-1.0, 0.4], [1.0, 0.4]].forEach(([tx, tz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.46, 0.1), tableMat);
    leg.position.set(tx, 0.23, -1.65 + tz);
    monarkHouseGroup.add(leg);
  });
  addObstacleBox(0, -1.65, 2.45, 1.2, monarkHouseObstacles);

  // Copo de "Water on the rocks" (lado do Mauhe)
  const glassCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.05, 0.16, 12),
    new THREE.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.65, roughness: 0.15 })
  );
  glassCup.position.set(0.65, 0.6, -1.62);
  // Latinha de Itaipava (lado do Monark)
  const canMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.048, 0.16, 12),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.55, roughness: 0.28 })
  );
  canMesh.position.set(-0.72, 0.6, -1.64);
  // Pratinho com 2 brigadeiros (R$ 5,00!)
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.13, 0.025, 14),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
  );
  plate.position.set(-0.1, 0.535, -1.68);
  [-0.05, 0.05].forEach((bx) => {
    const brig = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x2b160a, roughness: 0.8 })
    );
    brig.position.set(-0.1 + bx, 0.575, -1.68);
    monarkHouseGroup.add(brig);
  });
  // Misterioso Vó-Drive em cima da mesa
  const voDrive = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.028, 0.048),
    new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.4 })
  );
  voDrive.position.set(0.32, 0.535, -1.45);
  voDrive.rotation.y = 0.45;
  monarkHouseGroup.add(glassCup, canMesh, plate, voDrive);

  // ================= SOFÁ GRANDE (VIRADO PARA A TV) =================
  const sofaMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88 });
  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.48, 1.35), sofaMat);
  sofaBase.position.set(0, 0.24, 0.95);
  sofaBase.castShadow = true;
  sofaBase.receiveShadow = true;
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.88, 0.34), sofaMat);
  sofaBack.position.set(0, 0.78, 1.46);
  sofaBack.castShadow = true;
  const sofaArmL = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.72, 1.35), sofaMat);
  sofaArmL.position.set(-1.92, 0.46, 0.95);
  const sofaArmR = sofaArmL.clone();
  sofaArmR.position.x = 1.92;
  [-0.95, 0.95].forEach((cx) => {
    const cush = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.16, 1.05), cushionMat);
    cush.position.set(cx, 0.54, 0.84);
    monarkHouseGroup.add(cush);
  });
  monarkHouseGroup.add(sofaBase, sofaBack, sofaArmL, sofaArmR);
  addObstacleBox(0, 0.95, 4.35, 1.6, monarkHouseObstacles);

  // ================= MONARK E MAUHE SENTADOS NO SOFÁ =================
  const monarkModel = buildSeatedGamer({
    name: "Monark",
    skinHex: 0xe8bfa0,
    shirtHex: 0xf8fafc,
    pantsHex: 0x2563eb,
    shoeHex: 0x111827,
    hairHex: 0x2c1d14,
    isShorts: false,
    longHair: true,
    roundGlasses: true,
    mustacheAndLightBeard: true,
    accentHex: "#facc15",
  });
  monarkModel.group.position.set(MONARK_POS.x, 0, MONARK_POS.z);
  monarkModel.group.rotation.y = Math.PI; // Virado para a TV (-Z)
  monarkHouseGroup.add(monarkModel.group);
  monarkHouseAnim.monarkArms = monarkModel.armPivots;
  monarkHouseAnim.monarkHead = monarkModel.headGroup;

  const mauheModel = buildSeatedGamer({
    name: "Mauhe",
    skinHex: 0x5c3824,
    shirtHex: 0x18181b,
    pantsHex: 0x1d4ed8,
    shoeHex: 0x111827,
    hairHex: 0x141110,
    isShorts: true,
    topete: true,
    rightArmDoubleBandTattoo: true,
    accentHex: "#38bdf8",
  });
  mauheModel.group.position.set(MAUHE_POS.x, 0, MAUHE_POS.z);
  mauheModel.group.rotation.y = Math.PI; // Virado para a TV (-Z)
  monarkHouseGroup.add(mauheModel.group);
  monarkHouseAnim.mauheArms = mauheModel.armPivots;
  monarkHouseAnim.mauheHead = mauheModel.headGroup;
  monarkHouseNpcs.push(
    { id: "monark", name: "Monark", mesh: monarkModel.group, home: MONARK_POS.clone(), baseYaw: Math.PI, blastVel: null, blastTimer: 0 },
    { id: "mauhe", name: "Mauhe", mesh: mauheModel.group, home: MAUHE_POS.clone(), baseYaw: Math.PI, blastVel: null, blastTimer: 0 }
  );

  // ================= DECORAÇÃO LATERAL (ESTANTE, QUADROS, JANELA & LUZ) =================
  // Estante de livros de História & Inglês na parede Oeste
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.35, 1.9), rackMat);
  shelf.position.set(-6.05, 1.18, -1.2);
  monarkHouseGroup.add(shelf);
  addObstacleBox(-6.05, -1.2, 0.9, 2.1, monarkHouseObstacles);
  [0.55, 1.15, 1.75].forEach((sy, rIdx) => {
    const bookColors = [0xdc2626, 0x2563eb, 0x16a34a, 0xd97706, 0x7c3aed];
    for (let b = 0; b < 5; b++) {
      const bk = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.36, 0.14),
        new THREE.MeshStandardMaterial({ color: bookColors[(b + rIdx) % bookColors.length], roughness: 0.75 })
      );
      bk.position.set(-5.85, sy, -1.78 + b * 0.28);
      monarkHouseGroup.add(bk);
    }
  });

  // Quadros nas paredes (Only Resenha 3AI + Império Romano)
  const poster1 = new THREE.Mesh(
    new THREE.PlaneGeometry(1.25, 1.55),
    new THREE.MeshBasicMaterial({ map: createMonarkHousePosterTex("GRÉCIA ANTIGA", "Atenas & Esparta", "#1e3a5f", "#facc15") })
  );
  poster1.position.set(-3.9, 2.25, -4.84);
  const poster2 = new THREE.Mesh(
    new THREE.PlaneGeometry(1.25, 1.55),
    new THREE.MeshBasicMaterial({ map: createMonarkHousePosterTex("ROMA 476 d.C.", "Júlio César & Itaipava", "#450a0a", "#fde047") })
  );
  poster2.position.set(3.9, 2.25, -4.84);
  monarkHouseGroup.add(poster1, poster2);

  // Janela com cortina na parede Leste
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.5, 2.2), trimMat);
  winFrame.position.set(6.35, 2.2, -0.5);
  const winGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(2.0, 1.32),
    new THREE.MeshBasicMaterial({ color: 0xbae6fd })
  );
  winGlass.rotation.y = -Math.PI / 2;
  winGlass.position.set(6.28, 2.2, -0.5);
  monarkHouseGroup.add(winFrame, winGlass);

  // Luminária de teto + iluminação interna aconchegante + brilho suave da TV
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.48, 0.28, 12),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 0.55 })
  );
  lampShade.position.set(0, 3.85, -0.4);
  monarkHouseGroup.add(lampShade);

  const warmLight = new THREE.PointLight(0xfff1d6, 1.15, 18);
  warmLight.position.set(0, 3.55, -0.4);
  const tvGlow = new THREE.PointLight(0x7dd3fc, 0.55, 8.5);
  tvGlow.position.set(-0.32, 1.85, -3.5);
  monarkHouseAnim.tvLight = tvGlow;
  monarkHouseGroup.add(warmLight, tvGlow);
})();

function updateMonarkHouseAmbient(t) {
  if (!monarkHouseGroup.visible) return;
  // Animação sutil dos braços apertando botões e cabeças reagindo à luta de Mortal Kombat
  monarkHouseAnim.monarkArms.forEach((a, idx) => {
    a.rotation.x = Math.sin(t * 7.5 + idx * 1.4) * 0.045;
  });
  monarkHouseAnim.mauheArms.forEach((a, idx) => {
    a.rotation.x = Math.sin(t * 8.8 + idx * 1.7 + 0.9) * 0.055;
  });
  if (monarkHouseAnim.monarkHead) {
    monarkHouseAnim.monarkHead.rotation.y = Math.sin(t * 1.3) * 0.08;
    monarkHouseAnim.monarkHead.rotation.x = Math.sin(t * 2.4) * 0.035;
  }
  if (monarkHouseAnim.mauheHead) {
    monarkHouseAnim.mauheHead.rotation.y = Math.sin(t * 1.6 + 1.1) * 0.1;
    monarkHouseAnim.mauheHead.rotation.x = Math.cos(t * 2.8) * 0.04;
  }
  if (monarkHouseAnim.tvLight) {
    monarkHouseAnim.tvLight.intensity = 0.5 + Math.sin(t * 9.0) * 0.08 + Math.cos(t * 5.3) * 0.05;
  }
}
