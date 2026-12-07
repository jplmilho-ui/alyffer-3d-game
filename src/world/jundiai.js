// ============================================================================
// ESTAÇÃO JUNDIAÍ + VILA ARENS + MCDONALD'S DA VILA ARENS (LINHA 7-RUBI)
// Versão Arquitetônica Detalhada: Tijolinho inglês, Complexo FEPASA com arcos,
// McDonald's moderno com ripado, interior iluminado, cadeiras e Drive-Thru,
// comércios da Vila Arens com vitrines/toldos, prédios c/ sacadas e Serra do Japi!
// ============================================================================

const jundiaiGroup = new THREE.Group();
jundiaiGroup.visible = false;
scene.add(jundiaiGroup);

const jundiaiObstacles = [];
const JUNDIAI_BOUNDS = { minX: -66.0, maxX: 30.0, minZ: -42.0, maxZ: 42.0 };
const JUNDIAI_TRAIN_BACK_POS = new THREE.Vector3(16.5, 0.95, 0.0);
const JUNDIAI_GRAPE_STALL_POS = new THREE.Vector3(-12.5, 0.2, -9.0);
const JUNDIAI_CAFE_POS = new THREE.Vector3(-12.5, 0.2, 9.0);
const JUNDIAI_MCDONALDS_POS = new THREE.Vector3(-39.5, 0.2, -1.5);

function getJundiaiFloorY(x, z, refY = null) {
  const effY = refY !== null ? refY : (typeof player !== "undefined" && player ? player.pos.y : 0);
  const roofTop = typeof getStandableObstacleTop === "function" ? getStandableObstacleTop(x, z, jundiaiObstacles) : -999;
  if (roofTop > 3.0 && effY >= roofTop - 0.18) {
    return roofTop;
  }
  if (x >= 8.5 && x <= 18.8 && z >= -24.0 && z <= 24.0) return 0.95;
  if (x >= 4.5 && x < 8.5 && z >= -4.5 && z <= 4.5) {
    return 0.2 + ((x - 4.5) / 4.0) * 0.75;
  }
  if (x >= -5.5 && x <= 4.2 && z >= -42.0 && z <= 42.0) return 0.08;
  if (x >= -65.0 && x < -5.5 && z >= -40.0 && z <= 40.0) return 0.2;
  return 0.05;
}

(function buildJundiaiStation() {
  // ================= TEXTURAS ARQUITETÔNICAS PROCEDURAIS =================
  function createFepasaBrickTex(baseA = "#9e3a28", baseB = "#822d1e") {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#c9bfb0"; // argamassa
    ctx.fillRect(0, 0, 256, 256);
    const rows = 12;
    const cols = 6;
    const rh = 256 / rows;
    const cw = 256 / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let col = -1; col <= cols; col++) {
        ctx.fillStyle = (r + col) % 3 === 0 ? baseB : baseA;
        ctx.fillRect(col * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    return t;
  }

  function createMcWoodSlatsTex() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#3f220e";
    ctx.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 16) {
      ctx.fillStyle = x % 32 === 0 ? "#a15c24" : "#8f4e1c";
      ctx.fillRect(x + 2, 0, 12, 256);
      ctx.fillStyle = "rgba(255,220,160,0.12)";
      ctx.fillRect(x + 3, 0, 3, 256);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 1);
    return t;
  }

  function createCalcadaoTex() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#d8d1c4";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "#b5aca0";
    ctx.lineWidth = 3;
    for (let i = 0; i <= 256; i += 32) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
    }
    ctx.fillStyle = "#c4bbb0";
    for (let x = 0; x < 256; x += 64) {
      for (let y = 0; y < 256; y += 64) {
        ctx.fillRect(x + 3, y + 3, 26, 26);
        ctx.fillRect(x + 35, y + 35, 26, 26);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(16, 20);
    return t;
  }

  function createStationClockTex() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fefce8";
    ctx.beginPath(); ctx.arc(128, 128, 122, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 10;
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = i % 3 === 0 ? 6 : 3;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(a) * 90, 128 + Math.sin(a) * 90);
      ctx.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110);
      ctx.stroke();
    }
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 24px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("XII", 128, 52);
    ctx.fillText("III", 204, 128);
    ctx.fillText("VI", 128, 204);
    ctx.fillText("IX", 52, 128);
    // Ponteiros
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(128, 66); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(178, 146); ctx.stroke();
    ctx.fillStyle = "#b91c1c";
    ctx.beginPath(); ctx.arc(128, 128, 9, 0, Math.PI * 2); ctx.fill();
    return new THREE.CanvasTexture(c);
  }

  function createTowerWindowsTex(wallHexStr, rows, cols) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = wallHexStr;
    ctx.fillRect(0, 0, 256, 512);
    const padX = 22;
    const padY = 26;
    const cellW = (256 - padX * 2) / cols;
    const cellH = (512 - padY * 2) / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const wx = padX + col * cellW + 7;
        const wy = padY + r * cellH + 8;
        const ww = cellW - 14;
        const wh = cellH - 18;
        ctx.fillStyle = "#334155";
        ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
        ctx.fillStyle = (r + col) % 4 === 0 ? "#fde68a" : "#7dd3fc";
        ctx.fillRect(wx, wy, ww, wh);
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        ctx.fillRect(wx, wy, ww, wh * 0.35);
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(wx - 3, wy + wh + 2, ww + 6, 5);
      }
    }
    return new THREE.CanvasTexture(c);
  }

  const brickTex = createFepasaBrickTex("#9e3a28", "#802b1c");
  brickTex.repeat.set(3, 1.5);
  const fepasaBrickTex = createFepasaBrickTex("#852f20", "#692216");
  fepasaBrickTex.repeat.set(4, 2);

  const groundMat = new THREE.MeshStandardMaterial({ color: 0x3b6930, roughness: 0.96 });
  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x262a30, roughness: 0.92 });
  const plazaMat = new THREE.MeshStandardMaterial({ map: createCalcadaoTex(), roughness: 0.88 });
  const concreteMat = new THREE.MeshStandardMaterial({ map: createWornConcreteTexture(), color: 0x9ca3af, roughness: 0.9 });
  const brickMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.85 });
  const fepasaMat = new THREE.MeshStandardMaterial({ map: fepasaBrickTex, roughness: 0.88 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf5ebd6, roughness: 0.8 });
  const roofBlueMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.52 });
  const roofTopMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.65 });
  const clayRoofMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.78 });
  const underRoofMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.42 });
  const yellowTact = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 });
  const ledMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.52, roughness: 0.12 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b3f20, roughness: 0.82 });

  // Solo + Serra do Japi no horizonte
  const baseGround = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), groundMat);
  baseGround.rotation.x = -Math.PI / 2;
  baseGround.receiveShadow = true;
  jundiaiGroup.add(baseGround);

  const hillMat1 = new THREE.MeshStandardMaterial({ color: 0x2b5926, roughness: 0.96 });
  const hillMat2 = new THREE.MeshStandardMaterial({ color: 0x1e4620, roughness: 0.98 });
  [
    [-112, -52, 46, 24, 58, hillMat1],
    [-118, 8, 52, 30, 64, hillMat2],
    [-108, 66, 48, 25, 56, hillMat1],
    [-46, 98, 62, 22, 42, hillMat2],
    [-42, -96, 58, 20, 40, hillMat1],
  ].forEach(([hx, hz, hw, hh, hd, hmat]) => {
    const hill = new THREE.Mesh(new THREE.ConeGeometry(Math.max(hw, hd) * 0.65, hh, 8), hmat);
    hill.position.set(hx, hh * 0.45, hz);
    hill.scale.set(1, 1, hd / hw);
    jundiaiGroup.add(hill);
  });

  // ================= AV. UNIÃO DOS FERROVIÁRIOS =================
  const avenue = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.08, 120.0), asphaltMat);
  avenue.position.set(-0.6, 0.04, 0);
  avenue.receiveShadow = true;
  jundiaiGroup.add(avenue);

  const lineWhiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const lineYellowMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  for (let lz = -52; lz <= 52; lz += 6.5) {
    if (Math.abs(lz) < 5.5) continue;
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 3.0), lineYellowMat);
    dash.position.set(-0.6, 0.09, lz);
    jundiaiGroup.add(dash);
  }
  for (let cz = -3.6; cz <= 3.6; cz += 1.2) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.02, 0.55), lineWhiteMat);
    stripe.position.set(-0.6, 0.09, cz);
    jundiaiGroup.add(stripe);
  }

  // Ônibus urbano SIT Jundiaí (detalhado com faróis, retrovisores e letreiro!)
  const sitBus = new THREE.Group();
  sitBus.position.set(-2.9, 0.08, -16.5);
  const sbBody = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.55, 9.4), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }));
  sbBody.position.y = 1.65;
  sbBody.castShadow = true;
  const sbBlue = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.85, 9.44), new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.42 }));
  sbBlue.position.y = 0.86;
  const sbRoofAc = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.28, 3.4), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 }));
  sbRoofAc.position.set(0, 3.05, 0.4);
  const sbWin = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.92, 7.8), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.14 }));
  sbWin.position.y = 2.06;
  const sbWindshield = new THREE.Mesh(new THREE.BoxGeometry(2.26, 1.12, 0.08), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.12 }));
  sbWindshield.position.set(0, 2.02, 4.71);
  const sbDest = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 0.34),
    new THREE.MeshBasicMaterial({ map: createWoodSignTexture("913 • VILA ARENS / TERMINAL", "SIT Jundiaí", "#09090b", "#facc15") })
  );
  sbDest.position.set(0, 2.74, 4.73);
  [-0.85, 0.85].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.06), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    hl.position.set(hx, 0.85, 4.73);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.06), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    tl.position.set(hx, 0.92, -4.73);
    sitBus.add(hl, tl);
  });
  sitBus.add(sbBody, sbBlue, sbRoofAc, sbWin, sbWindshield, sbDest);
  [[-1.25, 3.0], [1.25, 3.0], [-1.25, -3.0], [1.25, -3.0]].forEach(([wx, wz]) => {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.32, 14), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 }));
    wh.rotation.z = Math.PI / 2;
    wh.position.set(wx, 0.45, wz);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.35, 10), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6 }));
    hub.rotation.z = Math.PI / 2;
    hub.position.set(wx, 0.45, wz);
    sitBus.add(wh, hub);
  });
  jundiaiGroup.add(sitBus);
  addObstacleBox(-2.9, -16.5, 2.8, 9.7, jundiaiObstacles);

  // ================= PRAÇA DA VILA ARENS + CALÇADÃO =================
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(58.0, 0.2, 76.0), plazaMat);
  plaza.position.set(-34.6, 0.1, 0);
  plaza.receiveShadow = true;
  jundiaiGroup.add(plaza);

  // Canteiros gramados + bancos de praça + postes coloniais iluminados!
  [[-21.0, -14.0], [-21.0, 14.0]].forEach(([gx, gz]) => {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.26, 7.6), concreteMat);
    curb.position.set(gx, 0.16, gz);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(9.9, 0.3, 6.9), groundMat);
    bed.position.set(gx, 0.2, gz);
    jundiaiGroup.add(curb, bed);
  });

  // Bancos de madeira e ferro na praça
  [[-16.5, -5.0], [-16.5, 5.0], [-28.5, -5.5], [-28.5, 5.5]].forEach(([bx, bz]) => {
    const bg = new THREE.Group();
    bg.position.set(bx, 0.2, bz);
    bg.rotation.y = bx < -22 ? Math.PI / 2 : -Math.PI / 2;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.52), woodMat);
    seat.position.y = 0.46;
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.38, 0.07), woodMat);
    back.position.set(0, 0.74, -0.22);
    [-0.9, 0.9].forEach((ox) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.46, 0.48), steelMat);
      leg.position.set(ox, 0.23, 0);
      bg.add(leg);
    });
    bg.add(seat, back);
    jundiaiGroup.add(bg);
    addObstacleBox(bx, bz, 0.7, 2.3, jundiaiObstacles);
  });

  // Postes coloniais com globo luminoso na Praça da Vila Arens
  [[-7.5, -12], [-7.5, 12], [-33.5, -14], [-33.5, 14]].forEach(([lx, lz]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 4.4, 8), steelMat);
    pole.position.set(lx, 2.4, lz);
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfde047, emissiveIntensity: 0.75 })
    );
    globe.position.set(lx, 4.72, lz);
    jundiaiGroup.add(pole, globe);
    addObstacleBox(lx, lz, 0.35, 0.35, jundiaiObstacles);
  });

  // ================= MCDONALD'S DA VILA ARENS (MODELO ARQUITETÔNICO DETALHADO!) =================
  {
    const mcX = -46.8;
    const mcZ = -1.5;
    const mcCharcoal = new THREE.MeshStandardMaterial({ color: 0x222428, roughness: 0.58 });
    const mcDarkTrim = new THREE.MeshStandardMaterial({ color: 0x111215, roughness: 0.45, metalness: 0.3 });
    const mcWoodSlats = new THREE.MeshStandardMaterial({ map: createMcWoodSlatsTex(), roughness: 0.7 });
    const mcRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
    const mcYellow = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.42, roughness: 0.26 });
    const mcGlass = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 0.25, transparent: true, opacity: 0.42, roughness: 0.1 });

    const mcGrp = new THREE.Group();
    mcGrp.position.set(mcX, 0.2, mcZ);

    // Base elevada / deck de calçada do McDonald's
    const mcDeck = new THREE.Mesh(new THREE.BoxGeometry(18.5, 0.14, 18.8), concreteMat);
    mcDeck.position.set(1.6, 0.07, 0);
    mcGrp.add(mcDeck);

    // Corpo principal recuado com interior visível atrás da vitrine!
    const mcBackBox = new THREE.Mesh(new THREE.BoxGeometry(10.2, 5.1, 15.6), mcCharcoal);
    mcBackBox.position.set(-1.4, 2.65, 0);
    mcBackBox.castShadow = true;
    mcBackBox.receiveShadow = true;
    // Parede interna iluminada + balcão de pedidos vermelho + 3 telas de menu luminosas visíveis pelo vidro!
    const mcInteriorFloor = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 14.8), creamMat);
    mcInteriorFloor.position.set(4.8, 0.14, 0);
    const mcCounter = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.05, 8.4), mcRed);
    mcCounter.position.set(4.3, 0.68, 0);
    const mcCounterTop = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 8.6), creamMat);
    mcCounterTop.position.set(4.3, 1.24, 0);
    mcGrp.add(mcBackBox, mcInteriorFloor, mcCounter, mcCounterTop);

    [-2.4, 0, 2.4].forEach((mz) => {
      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.95, 1.8),
        new THREE.MeshBasicMaterial({ map: createWoodSignTexture("McOFERTA", "Big Mac • McFlurry", "#18181b", "#facc15") })
      );
      screen.position.set(3.76, 2.65, mz);
      mcGrp.add(screen);
    });

    // Colunas laterais ripadas de madeira (fachada contemporânea do McDonald's!)
    [-6.7, 6.7].forEach((wz) => {
      const sideCol = new THREE.Mesh(new THREE.BoxGeometry(3.2, 5.0, 2.2), mcWoodSlats);
      sideCol.position.set(5.1, 2.6, wz);
      sideCol.castShadow = true;
      mcGrp.add(sideCol);
    });

    // Teto + platibanda escalonada com faixa LED amarela e topo vermelho
    const mcRoofSlab = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.65, 16.0), mcCharcoal);
    mcRoofSlab.position.set(0.2, 5.1, 0);
    mcRoofSlab.castShadow = true;
    const mcYellowLed = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.16, 16.2), mcYellow);
    mcYellowLed.position.set(0.2, 4.74, 0);
    const mcRedCrown = new THREE.Mesh(new THREE.BoxGeometry(13.4, 0.55, 15.8), mcRed);
    mcRedCrown.position.set(0.2, 5.65, 0);
    mcGrp.add(mcRoofSlab, mcYellowLed, mcRedCrown);

    // Vitrine frontal envidraçada com montantes de alumínio preto + porta dupla automática!
    const mcGlassPane = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.8, 11.2), mcGlass);
    mcGlassPane.position.set(6.45, 2.1, 0);
    mcGrp.add(mcGlassPane);
    [-5.5, -3.2, -1.1, 1.1, 3.2, 5.5].forEach((mz) => {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.0, 0.12), mcDarkTrim);
      mullion.position.set(6.48, 2.1, mz);
      mcGrp.add(mullion);
    });
    const doorBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 11.2), mcDarkTrim);
    doorBar.position.set(6.48, 2.55, 0);
    mcGrp.add(doorBar);

    // Marquise moderna com forro de madeira ripada + 2 pilares metálicos
    const mcCanopy = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.24, 7.6), mcDarkTrim);
    mcCanopy.position.set(8.0, 3.65, 0);
    const mcCanopyWood = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 7.4), mcWoodSlats);
    mcCanopyWood.position.set(8.0, 3.5, 0);
    const mcCanopyEdge = new THREE.Mesh(new THREE.BoxGeometry(3.06, 0.1, 7.66), mcYellow);
    mcCanopyEdge.position.set(8.0, 3.74, 0);
    [-3.5, 3.5].forEach((cz) => {
      const cPost = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.55, 0.18), mcDarkTrim);
      cPost.position.set(9.3, 1.85, cz);
      mcGrp.add(cPost);
    });
    mcGrp.add(mcCanopy, mcCanopyWood, mcCanopyEdge);

    // Letreiro luminoso "McDonald's • VILA ARENS"
    const mcSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 1.05, 7.8),
      new THREE.MeshBasicMaterial({ map: createWoodSignTexture("McDonald's • VILA ARENS", "Aberto 24h • Drive-Thru • Jundiaí", "#b91c1c", "#facc15") })
    );
    mcSign.position.set(6.95, 4.25, 0);
    mcGrp.add(mcSign);

    // Arcos Dourados 3D ("M" esculpido) no topo da fachada e no totem alto!
    const buildGoldenArches = (scale = 1.0) => {
      const mGrp = new THREE.Group();
      [-0.54, 0.54].forEach((oz) => {
        const arch = new THREE.Mesh(new THREE.TorusGeometry(0.56 * scale, 0.145 * scale, 12, 22, Math.PI), mcYellow);
        arch.rotation.y = Math.PI / 2;
        arch.position.set(0, 0, oz * scale);
        arch.scale.set(1, 1.6, 1);
        mGrp.add(arch);
      });
      return mGrp;
    };
    const roofM = buildGoldenArches(1.25);
    roofM.position.set(6.75, 5.95, 0);
    mcGrp.add(roofM);

    // 3 Mesinhas externas com guarda-sóis E cadeirinhas ao redor no terraço!
    [-6.2, 0, 6.2].forEach((tz, idx) => {
      if (idx === 1) return; // mantém entrada central livre!
      const tx = 8.9;
      const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.08, 14), creamMat);
      tTop.position.set(tx, 0.88, tz);
      const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.85, 8), mcDarkTrim);
      tLeg.position.set(tx, 0.45, tz);
      const uPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.7, 8), steelMat);
      uPole.position.set(tx, 1.65, tz);
      const uTop = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.52, 8), tz < 0 ? mcRed : mcYellow);
      uTop.position.set(tx, 3.0, tz);
      mcGrp.add(tTop, tLeg, uPole, uTop);
      // 2 cadeirinhas por mesa
      [-1.05, 1.05].forEach((czOff) => {
        const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.42), mcRed);
        cSeat.position.set(tx, 0.5, tz + czOff);
        const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.4, 0.06), mcRed);
        cBack.position.set(tx, 0.72, tz + czOff + (czOff > 0 ? 0.18 : -0.18));
        const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.46, 6), mcDarkTrim);
        cLeg.position.set(tx, 0.25, tz + czOff);
        mcGrp.add(cSeat, cBack, cLeg);
      });
      addObstacleBox(mcX + tx, mcZ + tz, 1.6, 2.4, jundiaiObstacles);
    });

    // Totem alto do McDonald's na esquina da praça
    const totemPole = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 11.2, 12), mcDarkTrim);
    totemPole.position.set(11.6, 5.6, -10.5);
    const totemBox = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.0, 0.75), mcRed);
    totemBox.position.set(11.6, 10.2, -10.5);
    const totemM = buildGoldenArches(0.92);
    totemM.rotation.y = Math.PI / 2;
    totemM.position.set(11.6, 9.55, -10.08);
    const totemMBack = totemM.clone();
    totemMBack.position.z = -10.92;
    const driveSign = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.8, 0.78),
      new THREE.MeshBasicMaterial({ map: createWoodSignTexture("DRIVE-THRU 24H", "Vila Arens", "#18181b", "#facc15") })
    );
    driveSign.position.set(11.6, 8.1, -10.5);
    mcGrp.add(totemPole, totemBox, totemM, totemMBack, driveSign);
    addObstacleBox(mcX + 11.6, mcZ - 10.5, 0.9, 0.9, jundiaiObstacles);

    // Pista Drive-Thru com pórtico de altura máxima + totem de menu iluminado com cobertura + janela de retirada!
    const driveLane = new THREE.Mesh(new THREE.BoxGeometry(20.0, 0.04, 4.6), asphaltMat);
    driveLane.position.set(-1.2, 0.03, 10.8);
    const dtPostL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.2, 0.16), mcYellow);
    dtPostL.position.set(5.0, 1.6, 8.6);
    const dtPostR = dtPostL.clone();
    dtPostR.position.z = 13.0;
    const dtBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.45, 4.6),
      new THREE.MeshBasicMaterial({ map: createWoodSignTexture("DRIVE-THRU • MÁX 2,80m", "Siga em frente →", "#facc15", "#111827") })
    );
    dtBar.position.set(5.0, 3.05, 10.8);
    const menuCanopy = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.16, 3.2), mcRed);
    menuCanopy.position.set(-5.5, 2.75, 10.8);
    const menuBoard = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 2.0, 2.6),
      new THREE.MeshBasicMaterial({ map: createWoodSignTexture("MENU McDONALD'S", "Big Mac • Cheddar • McFlurry", "#18181b", "#facc15") })
    );
    menuBoard.position.set(-5.5, 1.35, 10.8);
    const dtWindowAwning = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 1.1), mcRed);
    dtWindowAwning.position.set(1.2, 2.6, 8.3);
    mcGrp.add(driveLane, dtPostL, dtPostR, dtBar, menuCanopy, menuBoard, dtWindowAwning);

    jundiaiGroup.add(mcGrp);
    addObstacleBox(mcX + 0.2, mcZ, 13.6, 16.0, jundiaiObstacles, { hitHeight: 5.9, standableTopY: 5.9 });
  }

  // ================= COMPLEXO FEPASA (GALPÕES HISTÓRICOS DETALHADOS COM TELHADO DUAS ÁGUAS & ARCOS!) =================
  [
    { x: 10.5, z: -34.0, w: 15.0, d: 12.0, title: "COMPLEXO FEPASA", sub: "Patrimônio Histórico • Jundiaí" },
    { x: 10.5, z: 34.0, w: 15.0, d: 12.0, title: "OFICINAS FEPASA", sub: "Museu da Cia. Paulista" },
  ].forEach(({ x, z, w, d, title, sub }) => {
    const shed = new THREE.Mesh(new THREE.BoxGeometry(w, 6.0, d), fepasaMat);
    shed.position.set(x, 3.0, z);
    shed.castShadow = true;
    // Pilastras de tijolinho em relevo + cimalha creme
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.32, d + 0.35), creamMat);
    cornice.position.set(x, 6.05, z);
    // Telhado duas águas industrial clássico
    const roofL = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.28, d * 0.58), clayRoofMat);
    roofL.position.set(x, 7.1, z - d * 0.26);
    roofL.rotation.x = -0.32;
    const roofR = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.28, d * 0.58), clayRoofMat);
    roofR.position.set(x, 7.1, z + d * 0.26);
    roofR.rotation.x = 0.32;
    // 3 janelões industriais arqueados voltados para a avenida
    [-3.6, 0, 3.6].forEach((oz) => {
      const archWin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.4, 1.8), steelMat);
      archWin.position.set(x - w * 0.5 - 0.05, 2.8, z + oz);
      const archGlass = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.1, 1.5), glassMat);
      archGlass.position.set(x - w * 0.5 - 0.06, 2.8, z + oz);
      jundiaiGroup.add(archWin, archGlass);
    });
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 1.0, 6.8),
      new THREE.MeshBasicMaterial({ map: createWoodSignTexture(title, sub, "#7c2d12", "#fef3c7") })
    );
    sign.position.set(x - w * 0.5 - 0.14, 5.1, z);
    jundiaiGroup.add(shed, cornice, roofL, roofR, sign);
    addObstacleBox(x, z, w + 0.4, d + 0.4, jundiaiObstacles, { hitHeight: 7.4 });
  });

  // ================= COMÉRCIO & PRÉDIOS DETALHADOS DA VILA ARENS =================
  const addVilaArensShop = (x, z, w, h, d, wallHex, trimHex, awningHex, signTitle, signSub, face = "south") => {
    const dirZ = face === "south" ? 1 : -1;
    const frontZ = z + dirZ * (d * 0.5);
    const bMat = new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.8 });
    const tMat = new THREE.MeshStandardMaterial({ color: trimHex, roughness: 0.55 });
    const aMat = new THREE.MeshStandardMaterial({ color: awningHex, roughness: 0.65 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bMat);
    body.position.set(x, h * 0.5 + 0.2, z);
    body.castShadow = true;
    // Platibanda escalonada + faixa superior
    const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.28, 0.48, d + 0.28), tMat);
    band.position.set(x, h + 0.1, z);
    const stepTop = new THREE.Mesh(new THREE.BoxGeometry(w * 0.65, 0.55, 0.45), tMat);
    stepTop.position.set(x, h + 0.5, frontZ - dirZ * 0.15);
    // Vitrine térrea iluminada com montantes metálicos
    const shopGlass = new THREE.Mesh(
      new THREE.BoxGeometry(w - 1.6, 2.5, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 0.24, roughness: 0.14 })
    );
    shopGlass.position.set(x, 1.55, frontZ + dirZ * 0.04);
    const shopFrame = new THREE.Mesh(new THREE.BoxGeometry(w - 1.35, 2.7, 0.08), steelMat);
    shopFrame.position.set(x, 1.55, frontZ + dirZ * 0.02);
    // Toldo inclinado sobre a calçada
    const awning = new THREE.Mesh(new THREE.BoxGeometry(w - 0.8, 0.16, 1.45), aMat);
    awning.position.set(x, 3.05, frontZ + dirZ * 0.65);
    awning.rotation.x = dirZ * 0.28;
    jundiaiGroup.add(body, band, stepTop, shopFrame, shopGlass, awning);

    // Janelas do 2º andar com moldura e peitoril
    if (h >= 6.0) {
      [-w * 0.28, 0, w * 0.28].forEach((ox) => {
        const wf = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.4, 0.14), creamMat);
        wf.position.set(x + ox, 5.15, frontZ + dirZ * 0.04);
        const wp = new THREE.Mesh(new THREE.BoxGeometry(1.28, 1.18, 0.16), glassMat);
        wp.position.set(x + ox, 5.15, frontZ + dirZ * 0.06);
        jundiaiGroup.add(wf, wp);
      });
    }

    const sMesh = new THREE.Mesh(
      new THREE.BoxGeometry(Math.min(w - 1.2, 6.8), 0.92, 0.16),
      new THREE.MeshBasicMaterial({ map: createWoodSignTexture(signTitle, signSub, "#" + trimHex.toString(16).padStart(6, "0"), "#ffffff") })
    );
    sMesh.position.set(x, 3.85, frontZ + dirZ * 0.14);
    if (face === "north") sMesh.rotation.y = Math.PI;
    jundiaiGroup.add(sMesh);
    addObstacleBox(x, z, w + 0.3, d + 0.3, jundiaiObstacles, { hitHeight: h + 0.8 });
  };

  addVilaArensShop(-18.0, -34.0, 12.0, 6.4, 9.0, 0xf1f5f9, 0x1d4ed8, 0x2563eb, "DROGARIA VILA ARENS", "24 Horas • Jundiaí", "south");
  addVilaArensShop(-33.0, -34.0, 13.0, 7.6, 9.0, 0xfef3c7, 0xb45309, 0xd97706, "PADARIA ARENS", "Pães, Café & Salgados", "south");
  addVilaArensShop(-49.0, -34.0, 14.0, 9.2, 9.0, 0xe2e8f0, 0x0f766e, 0x14b8a6, "GALERIA VILA ARENS", "Lojas & Serviços", "south");

  addVilaArensShop(-18.0, 34.0, 12.0, 6.2, 9.0, 0xf5ebd6, 0x15803d, 0x16a34a, "SACOLÃO JUNDIAÍ", "Frutas & Uva Niagara", "north");
  addVilaArensShop(-34.0, 34.0, 14.0, 8.2, 9.0, 0xe7dfd1, 0x991b1b, 0xdc2626, "MERCADO VILA ARENS", "Atacarejo & Padaria", "north");
  addVilaArensShop(-51.0, 34.0, 14.0, 9.6, 9.0, 0xdbeafe, 0x1e3a8a, 0x1d4ed8, "EDIFÍCIO JUNDIAÍ", "Comercial & Residencial", "north");

  // Torres residenciais detalhadas de Jundiaí ao fundo Oeste (com textura de janelas + caixa d'água no topo!)
  [
    { x: -64.0, z: -18.0, w: 8.4, h: 15.5, d: 14.0, col: "#e2e8f0", trim: 0x475569 },
    { x: -64.0, z: 16.0, w: 8.4, h: 18.0, d: 14.0, col: "#f3e8d2", trim: 0x7c2d12 },
  ].forEach(({ x, z, w, h, d, col, trim }) => {
    const winTex = createTowerWindowsTex(col, 6, 3);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ map: winTex, roughness: 0.78 }));
    tower.position.set(x, h * 0.5 + 0.2, z);
    tower.castShadow = true;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.55, d + 0.35), new THREE.MeshStandardMaterial({ color: trim, roughness: 0.6 }));
    crown.position.set(x, h + 0.3, z);
    const penthouse = new THREE.Mesh(new THREE.BoxGeometry(w * 0.55, 2.2, d * 0.45), creamMat);
    penthouse.position.set(x, h + 1.5, z);
    jundiaiGroup.add(tower, crown, penthouse);
    addObstacleBox(x, z, w + 0.3, d + 0.3, jundiaiObstacles, { hitHeight: h + 2.5 });
  });

  // ================= PRÉDIO HISTÓRICO DE TIJOLINHO DA ESTAÇÃO JUNDIAÍ =================
  [
    { cz: -13.4, len: 17.2 },
    { cz: 13.4, len: 17.2 },
  ].forEach(({ cz, len }) => {
    const bBody = new THREE.Mesh(new THREE.BoxGeometry(4.2, 5.4, len), brickMat);
    bBody.position.set(6.4, 2.9, cz);
    bBody.castShadow = true;
    bBody.receiveShadow = true;
    const bBaseTrim = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.55, len + 0.2), creamMat);
    bBaseTrim.position.set(6.4, 0.45, cz);
    const bTrimTop = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.38, len + 0.3), creamMat);
    bTrimTop.position.set(6.4, 5.58, cz);
    // Telhado duas águas colonial
    const bRoofW = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, len + 0.5), clayRoofMat);
    bRoofW.position.set(5.3, 6.25, cz);
    bRoofW.rotation.z = 0.34;
    const bRoofE = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, len + 0.5), clayRoofMat);
    bRoofE.position.set(7.5, 6.25, cz);
    bRoofE.rotation.z = -0.34;
    jundiaiGroup.add(bBody, bBaseTrim, bTrimTop, bRoofW, bRoofE);
    addObstacleBox(6.4, cz, 4.4, len + 0.2, jundiaiObstacles, { hitHeight: 6.6 });

    [-5.0, 0, 5.0].forEach((oz) => {
      const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.25, 1.55), creamMat);
      winFrame.position.set(4.26, 2.75, cz + oz);
      const winPane = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.92, 1.24), glassMat);
      winPane.position.set(4.22, 2.75, cz + oz);
      const archTopWin = new THREE.Mesh(new THREE.CylinderGeometry(0.77, 0.77, 0.16, 14, 1, false, 0, Math.PI), creamMat);
      archTopWin.rotation.z = Math.PI / 2;
      archTopWin.rotation.y = Math.PI / 2;
      archTopWin.position.set(4.25, 3.85, cz + oz);
      jundiaiGroup.add(winFrame, winPane, archTopWin);
    });
  });

  // Pórtico central + Torre do Relógio Histórico com Relógio Romano & Telhado Piramidal!
  const archTop = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.2, 10.0), brickMat);
  archTop.position.set(6.4, 5.9, 0);
  const clockTower = new THREE.Mesh(new THREE.BoxGeometry(3.9, 3.8, 4.4), brickMat);
  clockTower.position.set(6.4, 8.7, 0);
  const clockTrim = new THREE.Mesh(new THREE.BoxGeometry(4.25, 0.34, 4.75), creamMat);
  clockTrim.position.set(6.4, 10.65, 0);
  const towerCap = new THREE.Mesh(new THREE.ConeGeometry(3.2, 2.4, 4), clayRoofMat);
  towerCap.rotation.y = Math.PI / 4;
  towerCap.position.set(6.4, 12.0, 0);
  const clockTex = createStationClockTex();
  const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.14, 22), new THREE.MeshBasicMaterial({ map: clockTex }));
  clockFace.rotation.z = Math.PI / 2;
  clockFace.position.set(4.42, 8.85, 0);
  const clockRim = new THREE.Mesh(new THREE.TorusGeometry(1.13, 0.09, 8, 22), creamMat);
  clockRim.rotation.y = Math.PI / 2;
  clockRim.position.set(4.38, 8.85, 0);
  jundiaiGroup.add(archTop, clockTower, clockTrim, towerCap, clockFace, clockRim);

  const mainSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 1.25, 8.6),
    new THREE.MeshBasicMaterial({
      map: createWoodSignTexture("ESTAÇÃO JUNDIAÍ • VILA ARENS", "Linha 7-Rubi • Fim da Linha", "#991b1b", "#fef08a"),
    })
  );
  mainSign.position.set(4.12, 6.1, 0);
  jundiaiGroup.add(mainSign);

  const rampMesh = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.25, 8.8), concreteMat);
  rampMesh.position.set(6.5, 0.46, 0);
  rampMesh.rotation.z = Math.atan2(0.75, 4.0);
  rampMesh.receiveShadow = true;
  jundiaiGroup.add(rampMesh);

  // ================= PLATAFORMA 1 + COBERTURA COM HITBOX SÓLIDA =================
  const platDeck = new THREE.Mesh(new THREE.BoxGeometry(10.3, 0.95, 48.0), concreteMat);
  platDeck.position.set(13.65, 0.475, 0);
  platDeck.receiveShadow = true;
  const platTact = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 47.4), yellowTact);
  platTact.position.set(18.35, 0.97, 0);
  jundiaiGroup.add(platDeck, platTact);

  addObstacleBox(20.6, 0, 3.6, 50.0, jundiaiObstacles, { maxY: 4.5, hitHeight: 4.5 });
  addObstacleBox(13.65, -24.2, 10.6, 0.7, jundiaiObstacles, { hitHeight: 6.5 });
  addObstacleBox(13.65, 24.2, 10.6, 0.7, jundiaiObstacles, { hitHeight: 6.5 });

  const pSoffit = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.14, 38.0), underRoofMat);
  pSoffit.position.set(13.8, 6.95, 0);
  const pRoof = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.24, 38.4), roofTopMat);
  pRoof.position.set(13.8, 7.28, 0);
  pRoof.castShadow = true;
  const pFasW = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 38.5), roofBlueMat);
  pFasW.position.set(8.72, 7.14, 0);
  const pFasE = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 38.5), roofBlueMat);
  pFasE.position.set(18.88, 7.14, 0);
  jundiaiGroup.add(pSoffit, pRoof, pFasW, pFasE);
  addObstacleBox(13.8, 0, 10.2, 38.4, jundiaiObstacles, { minY: 6.82, maxY: 7.45, standableTopY: 7.41, hitHeight: 7.45 });

  [-14, -5, 5, 14].forEach((pz) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, 6.0, 0.28), steelMat);
    col.position.set(10.2, 3.95, pz);
    col.castShadow = true;
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 3.2), ledMat);
    led.position.set(14.0, 6.86, pz);
    jundiaiGroup.add(col, led);
    addObstacleBox(10.2, pz, 0.48, 0.48, jundiaiObstacles);
  });

  const platSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 1.0, 7.8),
    new THREE.MeshBasicMaterial({
      map: createWoodSignTexture("PLATAFORMA 1 • JUNDIAÍ", "Sentido Campo Limpo Pta • Barra Funda", "#1e3a8a", "#ffffff"),
    })
  );
  platSign.position.set(14.4, 5.85, 0);
  jundiaiGroup.add(platSign);

  // ================= VIA FÉRREA + TREM 7-RUBI =================
  const ballast = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.14, 180), new THREE.MeshStandardMaterial({ color: 0x6b6258, roughness: 1 }));
  ballast.position.set(23.2, 0.08, 0);
  jundiaiGroup.add(ballast);

  const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.78, roughness: 0.28 });
  [20.4, 21.8, 24.4, 25.8].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 180), railMat);
    rail.position.set(rx, 0.2, 0);
    jundiaiGroup.add(rail);
  });

  const bumper = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, 1.2), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 }));
  bumper.position.set(21.1, 0.85, 24.5);
  jundiaiGroup.add(bumper);

  const trainReturn = createTrain7RubiModel("CAMPO LIMPO • BARRA FUNDA", { lowPantograph: true });
  trainReturn.position.set(21.1, 0.14, 0);
  jundiaiGroup.add(trainReturn);

  // ================= PRAÇA: BANCA DA UVA, CAFÉ & FONTE DA UVA =================
  const grapeGrp = new THREE.Group();
  grapeGrp.position.set(JUNDIAI_GRAPE_STALL_POS.x, 0.2, JUNDIAI_GRAPE_STALL_POS.z);
  const gBase = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.15, 2.0), woodMat);
  gBase.position.y = 0.58;
  const gAwning = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.22, 2.6), new THREE.MeshStandardMaterial({ color: 0x7e22ce, roughness: 0.7 }));
  gAwning.position.set(0, 2.85, 0);
  [-2.0, 2.0].forEach((px) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.8, 0.14), woodMat);
    p.position.set(px, 1.4, -0.8);
    const p2 = p.clone();
    p2.position.z = 0.8;
    grapeGrp.add(p, p2);
  });
  [-1.2, 0, 1.2].forEach((gx, idx) => {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.25, 0.7), woodMat);
    crate.position.set(gx, 1.28, 0);
    const grapes = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.28, 1),
      new THREE.MeshStandardMaterial({ color: idx === 1 ? 0x84cc16 : 0x9333ea, roughness: 0.4 })
    );
    grapes.position.set(gx, 1.48, 0);
    grapeGrp.add(crate, grapes);
  });
  const gSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.65, 0.12),
    new THREE.MeshBasicMaterial({ map: createWoodSignTexture("🍇 UVA NIAGARA • JUNDIAÍ", "Suco R$ 10 (+Sanidade)", "#581c87", "#fef08a") })
  );
  gSign.position.set(0, 3.25, 1.1);
  grapeGrp.add(gBase, gAwning, gSign);
  jundiaiGroup.add(grapeGrp);
  addObstacleBox(JUNDIAI_GRAPE_STALL_POS.x, JUNDIAI_GRAPE_STALL_POS.z, 4.6, 2.2, jundiaiObstacles);

  const cafeGrp = new THREE.Group();
  cafeGrp.position.set(JUNDIAI_CAFE_POS.x, 0.2, JUNDIAI_CAFE_POS.z);
  const cBase = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.15, 2.0), brickMat);
  cBase.position.y = 0.58;
  const cAwning = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.22, 2.6), new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.72 }));
  cAwning.position.set(0, 2.85, 0);
  [-2.0, 2.0].forEach((px) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.8, 0.14), steelMat);
    p.position.set(px, 1.4, -0.8);
    const p2 = p.clone();
    p2.position.z = 0.8;
    cafeGrp.add(p, p2);
  });
  const cSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.65, 0.12),
    new THREE.MeshBasicMaterial({ map: createWoodSignTexture("☕ CAFÉ DA ESTAÇÃO JUNDIAÍ", "Café + Pão de Queijo • R$ 8", "#78350f", "#fef3c7") })
  );
  cSign.position.set(0, 3.25, -1.1);
  cSign.rotation.y = Math.PI;
  cafeGrp.add(cBase, cAwning, cSign);
  jundiaiGroup.add(cafeGrp);
  addObstacleBox(JUNDIAI_CAFE_POS.x, JUNDIAI_CAFE_POS.z, 4.6, 2.2, jundiaiObstacles);

  // Fonte / Monumento Central "Cacho de Uva" com bacia de água azul na Praça da Vila Arens
  const monBasin = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.95, 0.55, 20), concreteMat);
  monBasin.position.set(-22.5, 0.45, 0);
  const monWater = new THREE.Mesh(
    new THREE.CylinderGeometry(2.45, 2.45, 0.12, 20),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.8, roughness: 0.12 })
  );
  monWater.position.set(-22.5, 0.7, 0);
  const monPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 2.2, 14), creamMat);
  monPillar.position.set(-22.5, 1.9, 0);
  const grapeMat = new THREE.MeshStandardMaterial({ color: 0x7e22ce, roughness: 0.28, metalness: 0.18 });
  [
    [0, 3.85, 0, 0.52], [-0.44, 3.45, 0.25, 0.44], [0.44, 3.45, -0.25, 0.44],
    [0.44, 3.45, 0.25, 0.44], [-0.44, 3.45, -0.25, 0.44], [0, 3.0, 0, 0.46],
  ].forEach(([gx, gy, gz, r]) => {
    const g = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), grapeMat);
    g.position.set(-22.5 + gx, gy, gz);
    jundiaiGroup.add(g);
  });
  jundiaiGroup.add(monBasin, monWater, monPillar);
  addObstacleBox(-22.5, 0, 5.6, 5.6, jundiaiObstacles);

  // Árvores e palmeiras imperiais na Praça da Vila Arens
  [
    [-21, -14.0], [-21, 14.0], [-31, -21], [-31, 21],
    [-10, -22], [-10, 22], [-44, -22], [-44, 22],
  ].forEach(([tx, tz], idx) => {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.38, idx % 2 === 0 ? 5.2 : 3.5, 8), woodMat);
    tr.position.set(tx, (idx % 2 === 0 ? 5.2 : 3.5) * 0.5 + 0.2, tz);
    const cr = new THREE.Mesh(
      new THREE.DodecahedronGeometry(idx % 2 === 0 ? 1.85 : 2.15, 1),
      new THREE.MeshStandardMaterial({ color: idx % 2 === 0 ? 0x15803d : 0x2e7d32, roughness: 0.9 })
    );
    cr.position.set(tx, idx % 2 === 0 ? 5.9 : 4.5, tz);
    jundiaiGroup.add(tr, cr);
    addObstacleBox(tx, tz, 1.0, 1.0, jundiaiObstacles);
  });
})();
