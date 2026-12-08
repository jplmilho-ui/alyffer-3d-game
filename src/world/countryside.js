// 1. SÍTIO EM PAU ARCADO (Estrada do Garcia / Zona Rural de Campo Limpo Paulista)
function buildCountrysideEnvironment() {
  // Terreno principal com recorte circular real para a bacia funda do Lago de Pau Arcado!
  const groundShape = new THREE.Shape();
  groundShape.moveTo(-510, -195);
  groundShape.lineTo(235, -195);
  groundShape.lineTo(235, 195);
  groundShape.lineTo(-510, 195);
  groundShape.closePath();
  const lakeHolePath = new THREE.Path();
  // Após rotation.x = -PI/2, shape(x, y) -> world(x, 0, -y), logo worldZ = -10 => shapeY = +10!
  lakeHolePath.absarc(LAKE_CENTER_X, -LAKE_CENTER_Z, LAKE_WATER_RADIUS - 0.05, 0, Math.PI * 2, true);
  groundShape.holes.push(lakeHolePath);
  const grassTexWide = createGrassTexture("#4b8b3b", "#3d7a30", 34, 34);
  const yardGrassTex = createGrassTexture("#599c46", "#4a8a39", 14, 12);
  // Textura 1:1 uniforme para tiling em coordenadas de mundo (ZERO esticamento em estradas horizontais ou verticais!)
  const dirtRoadTileTex = createDirtRoadTexture(1, 1);
  const patioStoneTileTex = createWornConcreteTexture();
  patioStoneTileTex.wrapS = THREE.RepeatWrapping;
  patioStoneTileTex.wrapT = THREE.RepeatWrapping;
  patioStoneTileTex.repeat.set(1, 1);

  const ground = new THREE.Mesh(
    new THREE.ShapeGeometry(groundShape, 36),
    new THREE.MeshStandardMaterial({ map: grassTexWide, roughness: 0.95 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  exteriorGroup.add(ground);

  // Gramado principal (exatamente x = -34..+34, z = -30..+30, y = 0.014 — ZERO sobreposição com expansões e estradas!)
  const yardLawn = new THREE.Mesh(
    new THREE.PlaneGeometry(68, 60),
    new THREE.MeshStandardMaterial({
      map: yardGrassTex,
      roughness: 0.92,
    })
  );
  yardLawn.rotation.x = -Math.PI / 2;
  yardLawn.position.set(0, 0.014, 0);
  yardLawn.receiveShadow = true;
  exteriorGroup.add(yardLawn);

  // Registro automático de áreas livres (estradas, pátios, construções E TODAS AS CERCAS!) p/ ZERO mato/arbusto/árvore fora do lugar!
  const farmClearRects = [];
  const farmFenceRects = [];
  const registerClearRect = (minX, maxX, minZ, maxZ, pad = 0.55) => {
    farmClearRects.push({ minX: minX - pad, maxX: maxX + pad, minZ: minZ - pad, maxZ: maxZ + pad });
  };
  const registerFenceRect = (x1, z1, x2, z2, pad = 1.55) => {
    farmFenceRects.push({
      minX: Math.min(x1, x2) - pad,
      maxX: Math.max(x1, x2) + pad,
      minZ: Math.min(z1, z2) - pad,
      maxZ: Math.max(z1, z2) + pad,
    });
  };

  // Helpers de geometria com UV proporcional ao tamanho real (ZERO esticamento + ZERO Z-fighting!)
  const createWorldTiledPlaneGeo = (w, d, tileSize = 3.6) => {
    const geo = new THREE.PlaneGeometry(w, d);
    const uv = geo.attributes.uv;
    const rw = w / tileSize;
    const rd = d / tileSize;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * rw, uv.getY(i) * rd);
    }
    uv.needsUpdate = true;
    return geo;
  };
  const createWorldTiledTopBoxGeo = (w, h, d, tileSize = 2.6) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    const uv = geo.attributes.uv;
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    for (let i = 0; i < uv.count; i++) {
      if (Math.abs(norm.getY(i)) > 0.5) {
        uv.setXY(i, (pos.getX(i) + w * 0.5) / tileSize, (pos.getZ(i) + d * 0.5) / tileSize);
      }
    }
    uv.needsUpdate = true;
    return geo;
  };

  // Materiais únicos sem sobreposição de altura (Estradas y = 0.036, Pátios de Pedra topo em y = 0.062!)
  const roadMat = new THREE.MeshStandardMaterial({
    map: dirtRoadTileTex,
    roughness: 0.95,
  });
  const stonePatioMat = new THREE.MeshStandardMaterial({
    map: patioStoneTileTex,
    color: 0xc2b9aa,
    roughness: 0.92,
  });

  // Cria segmento de estrada exato [x1..x2] x [z1..z2] em y = 0.036 (borda com borda, ZERO overlap e ZERO flicker!)
  const addRoadRect = (x1, x2, z1, z2, parent = exteriorGroup, y = 0.036) => {
    const w = x2 - x1;
    const d = z2 - z1;
    if (w <= 0.05 || d <= 0.05) return null;
    const r = new THREE.Mesh(createWorldTiledPlaneGeo(w, d, 3.8), roadMat);
    r.rotation.x = -Math.PI / 2;
    r.position.set((x1 + x2) * 0.5, y, (z1 + z2) * 0.5);
    r.receiveShadow = true;
    parent.add(r);
    registerClearRect(x1, x2, z1, z2, 0.75);
    return r;
  };

  // Cria pátio de pedra sólido [x1..x2] x [z1..z2] (topo em y = 0.062, sempre limpo acima das estradas!)
  const addPatioRect = (x1, x2, z1, z2, parent = exteriorGroup) => {
    const w = x2 - x1;
    const d = z2 - z1;
    if (w <= 0.05 || d <= 0.05) return null;
    const p = new THREE.Mesh(createWorldTiledTopBoxGeo(w, 0.062, d, 2.8), stonePatioMat);
    p.position.set((x1 + x2) * 0.5, 0.031, (z1 + z2) * 0.5);
    p.receiveShadow = true;
    parent.add(p);
    registerClearRect(x1, x2, z1, z2, 0.75);
    return p;
  };

  // === ESTRADAS EXTERNAS (Estrada do Garcia & Saída Sul — sem trilha cortando o lago!) ===
  addRoadRect(-106.0, 94.5, 44.0, 50.0);   // Estrada do Garcia até o desfiladeiro das montanhas
  addRoadRect(-146.0, -106.0, 44.8, 49.2); // Trilha estreita escondida entre as montanhas até a Floresta Negra
  addRoadRect(9.5, 15.5, 50.0, 143.0);     // Saída Sul (começa exata em z = 50.0!)

  // Calçada / Recuo pavimentado do Ponto 402 ENCOSTADO ao norte da Estrada do Garcia (z = 38.6..44.0, y = 0.044)
  const bayMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88 });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 });
  const busBay = new THREE.Mesh(new THREE.BoxGeometry(16.9, 0.05, 5.4), bayMat);
  busBay.position.set(23.65, 0.025, 41.3);
  busBay.receiveShadow = true;
  exteriorGroup.add(busBay);
  registerClearRect(15.2, 32.1, 38.5, 44.2, 0.6);

  const busCurb = new THREE.Mesh(new THREE.BoxGeometry(16.9, 0.14, 0.24), curbMat);
  busCurb.position.set(23.65, 0.07, 43.92);
  busCurb.receiveShadow = true;
  exteriorGroup.add(busCurb);

  // === REDE VIÁRIA INTERNA DO SÍTIO PRINCIPAL (SIMÉTRICA, BORDA-COM-BORDA, ZERO CERCA EM CIMA DE CAMINHO!) ===
  // 1) Avenida Norte contínua (z = -12.1..-9.5, x = -34.0..+34.0 — livre da cerca do Galinheiro z=-12.5 e da Horta!)
  addRoadRect(-34.0, 34.0, -12.1, -9.5);
  // 2) Avenida Sul contínua (z = 10.9..13.3, x = -34.0..+34.0 — 1.5m livre do Curral das Vacas z=9.4 e dos currais sul!)
  addRoadRect(-34.0, 34.0, 10.9, 13.3);
  // 3) Alameda Principal da Porteira (x = 10.0..15.0): dividida em 2 trechos exatos entre Av. Norte, Av. Sul e Estrada!
  addRoadRect(10.0, 15.0, -9.5, 10.9);     // Entre Av. Norte e Av. Sul
  addRoadRect(10.0, 15.0, 13.3, 44.0);     // Da Av. Sul passando pelo Portal até a Estrada do Garcia!
  // 4) Corredor Oeste da Horta (x = -15.1..-12.3): trecho exato entre Av. Norte (-9.5) e Av. Sul (10.9)!
  addRoadRect(-15.1, -12.3, -9.5, 10.9);
  // 5) Ramal Central Oeste até a placa do Pasto Oeste (z = -1.2..+1.2, x = -34.0..-20.6)
  addRoadRect(-34.0, -20.6, -1.2, 1.2);
  // 6) Acesso reto ao portão do Curral das Vacas (x = 15.0..17.6, z = 0.6..3.4, centrado em z=2.0!)
  addRoadRect(15.0, 17.6, 0.6, 3.4);
  // 7) Acesso reto ao portão do Galinheiro (x = -17.6..-15.1, z = -18.5..-16.1) ligado à Av. Norte
  addRoadRect(-15.1, -12.3, -18.5, -12.1);
  addRoadRect(-17.6, -15.1, -18.5, -16.1);

  // === PÁTIOS DE PEDRA DO SÍTIO PRINCIPAL (ENCAIXADOS NA BORDA DAS AVENIDAS!) ===
  addPatioRect(-4.0, 4.0, -14.8, -12.1);     // Pátio da Varanda da Casa
  addPatioRect(-20.6, -15.1, -4.6, 8.6);     // Pátio de Trabalho unindo Poço (-18, -2.5) e Baú (-18, 6.5)
  addPatioRect(17.8, 25.2, -15.4, -12.1);    // Pátio da Cooperativa Rural
  addPatioRect(9.2, 15.8, 28.5, 31.5);       // Soleira de pedra sob o Portal "SÍTIO DO MACHO"

  // Helper de Props Rurais Profissionais (Lampião, Mesa Piquenique, Carroça, Árvore Frutífera, Silo!)
  const propWoodMat = new THREE.MeshStandardMaterial({ map: createWoodPlankTexture("#7c4a21", "#4a280e", 2, 2), roughness: 0.84 });
  const propDarkWood = new THREE.MeshStandardMaterial({ color: 0x3f2310, roughness: 0.9 });
  const propIronMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.35 });
  const propGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const propSiloMat = new THREE.MeshStandardMaterial({ map: createCorrugatedMetalTexture("#cbd5e1", 2, 4), metalness: 0.45, roughness: 0.4 });
  const propFoliageMat = new THREE.MeshStandardMaterial({ color: 0x2f7d32, roughness: 0.88 });
  const propOrangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 });
  const propAppleMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });

  const addFarmLanternPost = (lx, lz, rotY = 0, parent = exteriorGroup) => {
    const g = new THREE.Group();
    g.position.set(lx, 0, lz);
    g.rotation.y = rotY;
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.2, 0.16), propDarkWood);
    pole.position.y = 1.6;
    pole.castShadow = true;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.12, 0.12), propDarkWood);
    arm.position.set(0.32, 3.05, 0);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 4), propIronMat);
    cap.position.set(0.62, 2.86, 0);
    cap.rotation.y = Math.PI / 4;
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, 0.2), propGlowMat);
    bulb.position.set(0.62, 2.66, 0);
    g.add(pole, arm, cap, bulb);
    parent.add(g);
    registerClearRect(lx - 0.5, lx + 0.5, lz - 0.5, lz + 0.5, 0.2);
  };

  const addPicnicTable = (tx, tz, rotY = 0, parent = exteriorGroup, activeCheck = null) => {
    const g = new THREE.Group();
    g.position.set(tx, 0, tz);
    g.rotation.y = rotY;
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 1.05), propWoodMat);
    top.position.y = 0.78;
    top.castShadow = true;
    g.add(top);
    [-0.82, 0.82].forEach((bx) => {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.36), propWoodMat);
      bench.position.set(0, 0.44, bx);
      bench.castShadow = true;
      g.add(bench);
    });
    [-0.75, 0.75].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.78, 1.75), propDarkWood);
      leg.position.set(lx, 0.39, 0);
      g.add(leg);
    });
    parent.add(g);
    addObstacleBox(tx, tz, rotY ? 2.1 : 2.3, rotY ? 2.3 : 2.1, obstacles, activeCheck ? { isActive: activeCheck, hitHeight: 0.85 } : { hitHeight: 0.85 });
    registerClearRect(tx - 1.3, tx + 1.3, tz - 1.2, tz + 1.2, 0.2);
  };

  const addOrchardTree = (ox, oz, fruitMat = propOrangeMat, parent = exteriorGroup, activeCheck = null) => {
    const g = new THREE.Group();
    g.position.set(ox, 0, oz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.2, 7), propDarkWood);
    trunk.position.y = 1.1;
    trunk.castShadow = true;
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.55, 1), propFoliageMat);
    crown.position.y = 2.95;
    crown.castShadow = true;
    g.add(trunk, crown);
    for (let f = 0; f < 6; f++) {
      const ang = (f / 6) * Math.PI * 2;
      const fr = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 6), fruitMat);
      fr.position.set(Math.cos(ang) * 1.25, 2.55 + (f % 2) * 0.55, Math.sin(ang) * 1.25);
      g.add(fr);
    }
    parent.add(g);
    addObstacleBox(ox, oz, 0.7, 0.7, obstacles, activeCheck ? { isActive: activeCheck, hitHeight: 4.0 } : { hitHeight: 4.0 });
    registerClearRect(ox - 1.3, ox + 1.3, oz - 1.3, oz + 1.3, 0.2);
  };

  const addGrainSilo = (sx, sz, parent = exteriorGroup, activeCheck = null) => {
    const g = new THREE.Group();
    g.position.set(sx, 0, sz);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, 5.4, 14), propSiloMat);
    cyl.position.y = 2.7;
    cyl.castShadow = true;
    const dome = new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.4, 14), propIronMat);
    dome.position.y = 6.1;
    dome.castShadow = true;
    [1.2, 2.7, 4.2].forEach((ry) => {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(1.69, 1.69, 0.1, 14), propIronMat);
      band.position.y = ry;
      g.add(band);
    });
    g.add(cyl, dome);
    parent.add(g);
    addObstacleBox(sx, sz, 3.3, 3.3, obstacles, activeCheck ? { isActive: activeCheck, hitHeight: 6.5 } : { hitHeight: 6.5 });
    registerClearRect(sx - 2.0, sx + 2.0, sz - 2.0, sz + 2.0, 0.3);
  };

  const addFarmWagon = (wx, wz, rotY = 0, parent = exteriorGroup, activeCheck = null) => {
    const g = new THREE.Group();
    g.position.set(wx, 0, wz);
    g.rotation.y = rotY;
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 1.5), propWoodMat);
    bed.position.y = 0.74;
    bed.castShadow = true;
    const sL = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 0.1), propWoodMat);
    sL.position.set(0, 1.05, 0.72);
    const sR = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 0.1), propWoodMat);
    sR.position.set(0, 1.05, -0.72);
    const sB = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 1.5), propWoodMat);
    sB.position.set(-1.26, 1.05, 0);
    g.add(bed, sL, sR, sB);
    [[-0.85, 0.8], [0.85, 0.8], [-0.85, -0.8], [0.85, -0.8]].forEach(([xw, zw]) => {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 12), propDarkWood);
      wh.rotation.x = Math.PI / 2;
      wh.position.set(xw, 0.42, zw);
      g.add(wh);
    });
    [[-0.6, 0x22c55e], [0.35, 0xf97316]].forEach(([cx, col]) => {
      const cr = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.48, 0.92), propDarkWood);
      cr.position.set(cx, 1.05, 0);
      const vg = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.82), new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 }));
      vg.position.set(cx, 1.32, 0);
      g.add(cr, vg);
    });
    parent.add(g);
    addObstacleBox(wx, wz, 2.7, 1.8, obstacles, activeCheck ? { isActive: activeCheck, hitHeight: 1.5 } : { hitHeight: 1.5 });
    registerClearRect(wx - 1.6, wx + 1.6, wz - 1.3, wz + 1.3, 0.3);
  };

  // Postes de lampião sempre NA GRAMA (folga >= 0.8m fora de toda estrada/pátio — ZERO poste no caminho!)
  [
    [8.8, 27.6, 0],
    [16.2, 27.6, Math.PI],
    [16.2, 14.3, Math.PI],
    [8.8, 14.3, 0],
    [-11.2, -8.5, Math.PI],
    [9.1, -8.5, 0],
    [16.4, -13.2, -Math.PI / 2],
    [-22.2, -8.5, Math.PI / 2],
  ].forEach(([lx, lz, rot]) => addFarmLanternPost(lx, lz, rot));

  // Canto Nordeste (ao lado da Cooperativa Rural): Silo Metálico de Rações!
  addGrainSilo(28.8, -22.2);

  // Largo da Entrada (Canto Sudeste x=17.8..31.5, z=15.5..27.5): Pátio + Carroça + Piquenique + Pomar!
  addPatioRect(19.2, 27.8, 17.2, 23.6);
  addFarmWagon(21.2, 19.6, 0.2);
  addPicnicTable(25.6, 21.0, 0);
  addOrchardTree(30.0, 17.5, propOrangeMat);
  addOrchardTree(30.0, 24.8, propAppleMat);
  addOrchardTree(19.4, 26.2, propOrangeMat);

  // Serra / Hills around Pau Arcado com a mesma textura nova de grama do chão!
  const hillMat = new THREE.MeshStandardMaterial({
    map: createGrassTexture("#4b8b3b", "#3d7a30", 8, 5),
    roughness: 0.96,
  });
  const darkMountainMat = new THREE.MeshStandardMaterial({ color: 0x1a221d, roughness: 0.96 });
  [
    [-92, -92, 34, 15, false],
    [0, -104, 48, 20, false],
    [94, -92, 38, 17, false],
    [136, 16, 36, 16, false],
    [130, 122, 38, 16, false],
    // Cordilheira que ESCONDE a Floresta de Sata e Nás da vista do sítio (deixando o desfiladeiro em z=47 livre!)
    [-112, 4, 32, 26, false],
    [-112, 90, 32, 26, false],
    [-130, 11, 26, 25, true],
    [-130, 83, 26, 25, true],
    // Montanhas negras gigantes cercando a Floresta de Sata e Nás EXPANDIDA (x=-332..-140, z=-8..102)
    [-172, -38, 44, 28, true],
    [-232, -40, 48, 32, true],
    [-294, -38, 48, 32, true],
    [-172, 134, 44, 28, true],
    [-232, 136, 48, 32, true],
    [-294, 134, 48, 32, true],
    [-424, 47, 58, 40, true],
    [-410, -6, 48, 34, true],
    [-410, 100, 48, 34, true],
  ].forEach(([x, z, r, h, isDark]) => {
    const hill = new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), isDark ? darkMountainMat : hillMat);
    hill.position.set(x, h * 0.38, z);
    hill.scale.set(1.28, 1.05, 1.08);
    exteriorGroup.add(hill);
    // Hitbox sólida em TODAS as montanhas (não dá mais pra atravessar!)
    addObstacleBox(x, z, r * 1.48, r * 1.24, obstacles, { hitHeight: h + 6 });
  });

  // Horizonte fiel de Campo Limpo Paulista: APENAS 2 prédios pequenos + sombras/silhuetas de casinhas espalhadas!
  const cityGroup = new THREE.Group();
  cityGroup.position.set(14, 0, 132);
  const smallBldgMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });
  const houseShadowMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.95 });
  const roofShadowMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.95 });
  const tinyWinMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

  // Os 2 únicos prédios pequenos de Campo Limpo Paulista!
  [
    [-8.5, 9.5, 4.4, 4.0],
    [7.5, 11.2, 4.8, 4.2],
  ].forEach(([bx, bh, bw, bd]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), smallBldgMat);
    b.position.set(bx, bh / 2, 0);
    cityGroup.add(b);
    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.3, 0.35, bd + 0.3), roofShadowMat);
    roofCap.position.set(bx, bh + 0.15, 0);
    cityGroup.add(roofCap);
    for (let wy = 2.0; wy < bh - 1.2; wy += 2.2) {
      [-1.0, 1.0].forEach((wx) => {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.75, 0.08), tinyWinMat);
        win.position.set(bx + wx, wy, -bd / 2 - 0.03);
        cityGroup.add(win);
      });
    }
  });

  // Sombras/silhuetas de casinhas baixas ao longo do horizonte
  [
    [-42, -4, 3.6, 2.2, 3.0],
    [-35, 3, 4.2, 2.5, 3.2],
    [-28, -2, 3.4, 2.1, 2.8],
    [-21, 2, 4.0, 2.4, 3.0],
    [-15, -3, 3.2, 2.0, 2.8],
    [-2, 1, 3.8, 2.3, 3.0],
    [2.5, -2, 3.2, 2.0, 2.6],
    [15, 2, 3.8, 2.4, 3.0],
    [22, -3, 4.2, 2.5, 3.2],
    [29, 1, 3.4, 2.1, 2.8],
    [36, -2, 4.0, 2.3, 3.0],
    [44, 3, 3.6, 2.2, 2.8],
  ].forEach(([hx, hz, hw, hh, hd]) => {
    const hBody = new THREE.Mesh(new THREE.BoxGeometry(hw, hh, hd), houseShadowMat);
    hBody.position.set(hx, hh / 2, hz);
    const hRoof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(hw, hd) * 0.78, 1.35, 4), roofShadowMat);
    hRoof.position.set(hx, hh + 0.65, hz);
    hRoof.rotation.y = Math.PI / 4;
    cityGroup.add(hBody, hRoof);
  });
  exteriorGroup.add(cityGroup);

  // Ambientação completa ao longo da Estrada Sul (z = 52..122, dos dois lados da pista!)
  {
    const southEnvGroup = new THREE.Group();
    const sPoleMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 });
    const sWoodMat = new THREE.MeshStandardMaterial({
      map: createWoodPlankTexture("#6b4226", "#3d2312", 1, 2),
      roughness: 0.92,
    });
    const sLeafMat = new THREE.MeshStandardMaterial({ color: 0x1e5e26, roughness: 0.86 });
    const sLeafMat2 = new THREE.MeshStandardMaterial({ color: 0x3b8c3e, roughness: 0.82 });
    const sIpeMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.84 });
    const sIpeMat2 = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.8 });
    const sBushMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.88 });
    const sRockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 });
    const sGrassMat = new THREE.MeshStandardMaterial({ color: 0x3f8f34, roughness: 0.92 });

    // Postes de luz rurais ao longo da estrada sul + cerca baixa lateral
    for (let pz = 68; pz <= 118; pz += 15) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 6.2, 6), sPoleMat);
      pole.position.set(17.2, 3.1, pz);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.12), sPoleMat);
      arm.position.set(16.6, 5.9, pz);
      southEnvGroup.add(pole, arm);
    }

    // Árvores dos dois lados da estrada sul até o horizonte
    const southTrees = [
      [-18, 58, 1.3, false], [32, 57, 1.35, true], [-34, 66, 1.45, false], [44, 68, 1.4, false],
      [-8, 70, 1.25, true], [26, 74, 1.3, false], [-25, 82, 1.5, false], [38, 84, 1.45, true],
      [-4, 88, 1.35, false], [24, 92, 1.4, false], [-18, 98, 1.45, true], [34, 102, 1.5, false],
      [2, 108, 1.35, false], [25, 112, 1.4, true], [-28, 114, 1.5, false], [48, 96, 1.45, false],
    ];
    southTrees.forEach(([tx, tz, ts, isIpe]) => {
      const tr = new THREE.Group();
      tr.position.set(tx, 0, tz);
      tr.scale.setScalar(ts);
      const tk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.44, 2.8, 7), sWoodMat);
      tk.position.y = 1.4;
      const cr = new THREE.Mesh(new THREE.DodecahedronGeometry(1.82, 1), isIpe ? sIpeMat : sLeafMat);
      cr.position.y = 3.65;
      const cr2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.24, 1), isIpe ? sIpeMat2 : sLeafMat2);
      cr2.position.set(0.75, 4.2, 0.35);
      tr.add(tk, cr, cr2);
      southEnvGroup.add(tr);
    });

    // Mato, arbustos e pedras instanciados na área sul (z = 51..122, fora da pista x = 9..16)
    let sSeed = 998123;
    const sRand = () => {
      sSeed = (sSeed * 1664525 + 1013904223) >>> 0;
      return sSeed / 4294967296;
    };
    const sDummy = new THREE.Object3D();

    const sBushPts = [];
    for (let i = 0; i < 65; i++) {
      const bx = -58 + sRand() * 126;
      const bz = 52 + sRand() * 70;
      if (bx > 7.5 && bx < 17.5) continue;
      if (bz < 64 && ((bx > -5.5 && bx < 8.5) || (bx > 16.5 && bx < 30.5))) continue;
      sBushPts.push({ x: bx, z: bz, s: 0.9 + sRand() * 0.85 });
    }
    const sBushInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.72, 1), sBushMat, sBushPts.length);
    sBushPts.forEach((b, i) => {
      sDummy.position.set(b.x, 0.42 * b.s, b.z);
      sDummy.rotation.set(0, sRand() * Math.PI, 0);
      sDummy.scale.set(1.25 * b.s, 0.75 * b.s, 1.15 * b.s);
      sDummy.updateMatrix();
      sBushInst.setMatrixAt(i, sDummy.matrix);
    });
    sBushInst.instanceMatrix.needsUpdate = true;

    const sGrassPts = [];
    for (let i = 0; i < 160; i++) {
      const gx = -58 + sRand() * 126;
      const gz = 51 + sRand() * 72;
      if (gx > 8.5 && gx < 16.5) continue;
      if (gz < 63.5 && ((gx > -5.0 && gx < 8.5) || (gx > 16.5 && gx < 30.0))) continue;
      sGrassPts.push({ x: gx, z: gz, s: 0.8 + sRand() * 0.9 });
    }
    const sGrassInst = new THREE.InstancedMesh(new THREE.ConeGeometry(0.2, 0.56, 4), sGrassMat, sGrassPts.length);
    sGrassPts.forEach((g, i) => {
      sDummy.position.set(g.x, 0.24 * g.s, g.z);
      sDummy.rotation.set(0.15, sRand() * Math.PI, 0.12);
      sDummy.scale.setScalar(g.s);
      sDummy.updateMatrix();
      sGrassInst.setMatrixAt(i, sDummy.matrix);
    });
    sGrassInst.instanceMatrix.needsUpdate = true;

    const sRockPts = [];
    for (let i = 0; i < 36; i++) {
      const rx = -55 + sRand() * 120;
      const rz = 52 + sRand() * 68;
      if (rx > 8.2 && rx < 16.8) continue;
      if (rz < 64 && ((rx > -5.5 && rx < 8.5) || (rx > 16.5 && rx < 30.5))) continue;
      sRockPts.push({ x: rx, z: rz, s: 0.6 + sRand() * 1.1 });
    }
    const sRockInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.48, 0), sRockMat, sRockPts.length);
    sRockPts.forEach((r, i) => {
      sDummy.position.set(r.x, 0.18 * r.s, r.z);
      sDummy.rotation.set(sRand(), sRand(), sRand());
      sDummy.scale.set(1.3 * r.s, 0.65 * r.s, 1.0 * r.s);
      sDummy.updateMatrix();
      sRockInst.setMatrixAt(i, sDummy.matrix);
    });
    sRockInst.instanceMatrix.needsUpdate = true;

    southEnvGroup.add(sBushInst, sGrassInst, sRockInst);
    exteriorGroup.add(southEnvGroup);
  }


  // ===================== LOJAS SIMÉTRICAS EM FRENTE AO SÍTIO (ARMADURAS À ESQUERDA & ENXADAS À DIREITA!) =====================
  {
    const fStoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 });
    const fWoodMat = new THREE.MeshStandardMaterial({ map: createWoodPlankTexture("#7c4a21", "#4a280e", 2, 2), roughness: 0.84 });
    const fDarkWood = new THREE.MeshStandardMaterial({ color: 0x3b200d, roughness: 0.9 });
    const fWallMat = new THREE.MeshStandardMaterial({ map: createStuccoWallTexture("#f3ead8", "#d6c7ac", 3, 2), roughness: 0.86 });
    const fIronMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.32 });
    const fGoldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.76, roughness: 0.25 });
    const fDiamMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.65, roughness: 0.2, emissive: 0x0284c7, emissiveIntensity: 0.35 });
    const fRoofArmMat = new THREE.MeshStandardMaterial({ map: createRoofTileTexture("#1e3a5f", "#0f223d", 5, 3), roughness: 0.76 });
    const fRoofHoeMat = new THREE.MeshStandardMaterial({ map: createRoofTileTexture("#9a3412", "#621d08", 5, 3), roughness: 0.76 });

    const buildRoadsideShop = ({ cx, cz, signTitle, signBg, roofMat, kind }) => {
      addPatioRect(cx - 4.4, cx + 4.4, 50.0, cz + 3.0);

      const g = new THREE.Group();
      g.position.set(cx, 0, cz);
      g.rotation.y = Math.PI;

      const found = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.28, 4.6), fStoneMat);
      found.position.y = 0.14;
      found.receiveShadow = true;
      const backW = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.1, 0.26), fWallMat);
      backW.position.set(0, 1.78, -2.05);
      backW.castShadow = true;
      const sideWL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.1, 4.3), fWallMat);
      sideWL.position.set(-3.12, 1.78, 0);
      sideWL.castShadow = true;
      const sideWR = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.1, 4.3), fWallMat);
      sideWR.position.set(3.12, 1.78, 0);
      sideWR.castShadow = true;
      const counter = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.0, 0.92), fWoodMat);
      counter.position.set(0, 0.76, 1.45);
      counter.castShadow = true;
      g.add(found, backW, sideWL, sideWR, counter);

      [[-3.12, 2.05], [3.12, 2.05]].forEach(([px, pz]) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.15, 0.24), fDarkWood);
        col.position.set(px, 1.82, pz);
        g.add(col);
      });
      const gableShape = new THREE.Shape();
      gableShape.moveTo(-3.25, 0);
      gableShape.lineTo(3.25, 0);
      gableShape.lineTo(0, 1.55);
      gableShape.closePath();
      const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(gableShape, { depth: 4.36, bevelEnabled: false }), fWallMat);
      gable.position.set(0, 3.3, -2.18);
      gable.castShadow = true;
      g.add(gable);

      const sAng = Math.atan2(1.55, 3.25);
      const sLen = Math.hypot(3.25, 1.55) + 0.65;
      const roofL = new THREE.Mesh(new THREE.BoxGeometry(sLen, 0.22, 5.2), roofMat);
      roofL.position.set(-1.76, 4.08, 0);
      roofL.rotation.z = sAng;
      roofL.castShadow = true;
      const roofR = new THREE.Mesh(new THREE.BoxGeometry(sLen, 0.22, 5.2), roofMat);
      roofR.position.set(1.76, 4.08, 0);
      roofR.rotation.z = -sAng;
      roofR.castShadow = true;
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 5.26), fDarkWood);
      ridge.position.set(0, 4.92, 0);
      g.add(roofL, roofR, ridge);

      const sFrame = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.72, 0.12), fDarkWood);
      sFrame.position.set(0, 3.05, 2.18);
      const sFace = new THREE.Mesh(
        new THREE.PlaneGeometry(3.44, 0.58),
        new THREE.MeshBasicMaterial({ map: createWoodSignTexture(signTitle, "", signBg, "#fef08a") })
      );
      sFace.position.set(0, 3.05, 2.25);
      g.add(sFrame, sFace);

      if (kind === "armor") {
        [[-1.7, fIronMat], [0, fGoldMat], [1.7, fDiamMat]].forEach(([mx, mat]) => {
          const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 1.35, 8), fDarkWood);
          stand.position.set(mx, 0.95, -0.35);
          const chest = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.66, 0.36), mat);
          chest.position.set(mx, 1.48, -0.35);
          const helm = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.46), mat);
          helm.position.set(mx, 2.08, -0.35);
          g.add(stand, chest, helm);
        });
        const anvilBase = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.35, 0.42), fIronMat);
        anvilBase.position.set(-2.25, 1.44, 1.45);
        const anvilTop = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.48), fIronMat);
        anvilTop.position.set(-2.25, 1.72, 1.45);
        g.add(anvilBase, anvilTop);
      } else {
        const rackBar = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.12, 0.12), fDarkWood);
        rackBar.position.set(0, 1.65, -0.5);
        g.add(rackBar);
        [[-1.65, 0xf97316], [-0.55, 0x38bdf8], [0.55, 0xfacc15], [1.65, 0x67e8f9]].forEach(([hx, col]) => {
          const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 1.75, 6), fWoodMat);
          handle.position.set(hx, 1.25, -0.45);
          const blade = new THREE.Mesh(
            new THREE.BoxGeometry(0.36, 0.42, 0.06),
            new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35, metalness: 0.65, roughness: 0.25 })
          );
          blade.position.set(hx + 0.14, 2.04, -0.45);
          g.add(handle, blade);
        });
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.18, 12), fStoneMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(2.15, 1.56, 1.45);
        g.add(wheel);
      }

      exteriorGroup.add(g);
      addObstacleBox(cx, cz, 6.7, 4.5, obstacles, { hitHeight: 4.8 });
      addFarmLanternPost(cx - 4.7, 51.2, 0);
      addFarmLanternPost(cx + 4.7, 51.2, Math.PI);
    };

    buildRoadsideShop({
      cx: 1.5,
      cz: 56.2,
      signTitle: "ARMADURAS",
      signBg: "#1e3a5f",
      roofMat: fRoofArmMat,
      kind: "armor",
    });
    buildRoadsideShop({
      cx: 23.5,
      cz: 56.2,
      signTitle: "ENXADAS",
      signBg: "#7c2d12",
      roofMat: fRoofHoeMat,
      kind: "hoe",
    });
  }

  // Pesqueiro / Lago de Pau Arcado COM PROFUNDIDADE REAL 3D (x = 63, z = -10, fundo a -1.68m!)
  const lakeGroup = new THREE.Group();
  lakeGroup.position.set(LAKE_CENTER_X, 0, LAKE_CENTER_Z);

  // Margem de areia/terra seca ao redor da borda do lago (anel furado no centro!)
  const lakeShore = new THREE.Mesh(
    new THREE.RingGeometry(LAKE_WATER_RADIUS - 0.08, 9.8, 36),
    new THREE.MeshStandardMaterial({
      map: createStuccoWallTexture("#c2a378", "#a8895e", 4, 4),
      roughness: 0.94,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  lakeShore.rotation.x = -Math.PI / 2;
  lakeShore.position.y = 0.018;
  lakeShore.receiveShadow = true;
  lakeGroup.add(lakeShore);

  // Bacia 3D escavada (perfil suave exatamente igual a getFloorYAt: fundo plano -1.68m até r=4.2, subindo até y=0 em r=7.45!)
  const basinPts = [new THREE.Vector2(0.01, -LAKE_MAX_DEPTH), new THREE.Vector2(LAKE_DEEP_RADIUS, -LAKE_MAX_DEPTH)];
  for (let si = 1; si <= 10; si++) {
    const t = si / 10;
    const r = LAKE_DEEP_RADIUS + t * (LAKE_WATER_RADIUS + 0.08 - LAKE_DEEP_RADIUS);
    const smooth = t * t * (3 - 2 * t);
    const y = -LAKE_MAX_DEPTH * (1 - smooth) + 0.015 * smooth;
    basinPts.push(new THREE.Vector2(r, y));
  }
  const lakeBasinGeo = new THREE.LatheGeometry(basinPts, 36);
  const lakeBasinMat = new THREE.MeshStandardMaterial({
    color: 0x5c5340,
    roughness: 0.95,
    side: THREE.DoubleSide,
  });
  const lakeBasin = new THREE.Mesh(lakeBasinGeo, lakeBasinMat);
  lakeBasin.receiveShadow = true;
  lakeGroup.add(lakeBasin);

  // Fundo arenoso mais escuro no centro profundo + pedras submersas para dar forte percepção de profundidade!
  const deepMud = new THREE.Mesh(
    new THREE.CircleGeometry(LAKE_DEEP_RADIUS - 0.1, 28),
    new THREE.MeshStandardMaterial({ color: 0x3b3528, roughness: 1.0 })
  );
  deepMud.rotation.x = -Math.PI / 2;
  deepMud.position.y = -LAKE_MAX_DEPTH + 0.025;
  deepMud.receiveShadow = true;
  lakeGroup.add(deepMud);

  const lakeRockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 });
  const subRockMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.95 });
  const reedMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });

  // Pedras submersas no fundo do lago
  [
    [1.8, -LAKE_MAX_DEPTH + 0.15, -1.6, 0.55],
    [-2.4, -LAKE_MAX_DEPTH + 0.18, -2.2, 0.62],
    [2.6, -LAKE_MAX_DEPTH + 0.14, 2.0, 0.48],
    [0.2, -LAKE_MAX_DEPTH + 0.12, -3.1, 0.52],
    [-0.5, -LAKE_MAX_DEPTH + 0.14, 3.2, 0.45],
  ].forEach(([rx, ry, rz, rs]) => {
    const sr = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 0), subRockMat);
    sr.position.set(rx, ry, rz);
    sr.scale.set(1.3, 0.55, 1.0);
    lakeGroup.add(sr);
  });

  // Camada de volume azul profundo a meia-altura + superfície de água translúcida em y = -0.10!
  const deepWaterTint = new THREE.Mesh(
    new THREE.CircleGeometry(5.6, 28),
    new THREE.MeshBasicMaterial({
      color: 0x0369a1,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  deepWaterTint.rotation.x = -Math.PI / 2;
  deepWaterTint.position.y = -0.92;
  lakeGroup.add(deepWaterTint);

  const pondWater = new THREE.Mesh(
    new THREE.CircleGeometry(LAKE_WATER_RADIUS, 36),
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.12,
      metalness: 0.22,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  pondWater.rotation.x = -Math.PI / 2;
  pondWater.position.y = LAKE_WATER_Y;
  pondWater.receiveShadow = true;
  lakeGroup.add(pondWater);

  // Pedras e taboas decorativas na borda seca do lago (r > 7.6)
  [
    [-7.3, 0.2, -4.1, 0.55],
    [-4.8, 0.22, -6.9, 0.65],
    [4.6, 0.26, -6.6, 0.72],
    [7.8, 0.2, 1.4, 0.58],
    [3.8, 0.22, 7.2, 0.62],
    [-4.2, 0.18, 7.1, 0.48],
  ].forEach(([rx, ry, rz, rs]) => {
    const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 0), lakeRockMat);
    rk.position.set(rx, ry, rz);
    rk.scale.set(1.2, 0.65, 1.0);
    rk.castShadow = true;
    lakeGroup.add(rk);
    const lRockTop = Number((ry + rs * 0.52).toFixed(2));
    addObstacleBox(LAKE_CENTER_X + rx, LAKE_CENTER_Z + rz, rs * 1.4, rs * 1.2, obstacles, {
      standableTopY: lRockTop,
      hitHeight: lRockTop,
    });
  });
  [
    [-6.9, -4.7],
    [-6.4, -5.2],
    [7.1, -3.4],
    [7.4, -2.8],
    [5.4, 5.9],
  ].forEach(([tx, tz]) => {
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.45, 6), reedMat);
    stalk.position.set(tx, 0.72, tz);
    const tip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.26, 6),
      new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.9 })
    );
    tip.position.set(tx, 1.38, tz);
    lakeGroup.add(stalk, tip);
  });

  // ===================== LANCHE NA BORDA SECA DO LAGO (fora da água! x global ≈ 57.0, z global ≈ -2.9) =====================
  // Pedra lisa na areia seca (dist = 8.68m > raio da água 7.25m) com a Bolacha da ETEC CLP + Caneca Branca c/ Alça de Leite c/ Chocolate
  const snackGroup = new THREE.Group();
  snackGroup.position.set(-5.6, 0.02, 7.2);

  const snackStone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.8, 0.12, 16),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.88 })
  );
  snackStone.position.y = 0.06;
  snackStone.receiveShadow = true;
  snackGroup.add(snackStone);

  // 1) BOLACHA DA ETEC DE CAMPO LIMPO dentro de um SACO TRANSPARENTE!
  const bagGroup = new THREE.Group();
  bagGroup.position.set(-0.26, 0.12, -0.04);
  bagGroup.rotation.y = 0.3;
  bagGroup.scale.setScalar(1.12);

  const crackerMat = new THREE.MeshStandardMaterial({ color: 0xe6be8a, roughness: 0.78 });
  const crackerDotMat = new THREE.MeshStandardMaterial({ color: 0x9a6b3b, roughness: 0.9 });
  for (let bi = 0; bi < 6; bi++) {
    const cracker = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.032, 0.22), crackerMat);
    cracker.position.set(0, 0.025 + bi * 0.038, 0);
    cracker.rotation.y = (bi % 2) * 0.06 - 0.03;
    cracker.castShadow = true;
    bagGroup.add(cracker);
    if (bi === 5) {
      [[-0.06, -0.05], [0.06, -0.05], [0, 0], [-0.06, 0.05], [0.06, 0.05]].forEach(([dx, dz]) => {
        const dot = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.01, 0.018), crackerDotMat);
        dot.position.set(dx, 0.044 + bi * 0.038, dz);
        bagGroup.add(dot);
      });
    }
  }
  const plasticBagMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.28,
    roughness: 0.12,
    metalness: 0.08,
    depthWrite: false,
  });
  const bagBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.3), plasticBagMat);
  bagBody.position.y = 0.16;
  const bagTopTwist = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.12, 8), plasticBagMat);
  bagTopTwist.position.y = 0.36;
  bagTopTwist.rotation.x = Math.PI;
  const bagTie = new THREE.Mesh(
    new THREE.TorusGeometry(0.048, 0.012, 6, 10),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 })
  );
  bagTie.rotation.x = Math.PI / 2;
  bagTie.position.y = 0.32;
  const etecTag = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.075, 0.01),
    new THREE.MeshBasicMaterial({ color: 0xb91c1c })
  );
  etecTag.position.set(0, 0.17, 0.158);
  const etecTagStripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.022, 0.01),
    new THREE.MeshBasicMaterial({ color: 0xf8fafc })
  );
  etecTagStripe.position.set(0, 0.17, 0.166);
  bagGroup.add(bagBody, bagTopTwist, bagTie, etecTag, etecTagStripe);
  snackGroup.add(bagGroup);

  // 2) CANECA BRANCA COM ALÇA (LOCAL PARA SEGURAR) DE LEITE COM CHOCOLATE ao lado da bolacha!
  const mugGroup = new THREE.Group();
  mugGroup.position.set(0.24, 0.12, 0.08);
  mugGroup.rotation.y = -0.35;
  mugGroup.scale.setScalar(1.15);
  const whiteMugMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.26, metalness: 0.05 });
  const chocoMilkMat = new THREE.MeshStandardMaterial({ color: 0x5c3317, roughness: 0.22, metalness: 0.1 });
  const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.13, 0.27, 18), whiteMugMat);
  mugBody.position.y = 0.135;
  mugBody.castShadow = true;
  const mugRim = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.016, 8, 18), whiteMugMat);
  mugRim.rotation.x = Math.PI / 2;
  mugRim.position.y = 0.27;
  // Alça da caneca em formato "C" bem visível na lateral para segurar!
  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 8, 16, Math.PI), whiteMugMat);
  mugHandle.rotation.z = -Math.PI / 2;
  mugHandle.position.set(0.132, 0.14, 0);
  mugHandle.castShadow = true;
  const chocoLiquid = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.02, 16), chocoMilkMat);
  chocoLiquid.position.y = 0.252;
  const chocoFoam = new THREE.Mesh(
    new THREE.CircleGeometry(0.045, 10),
    new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.4 })
  );
  chocoFoam.rotation.x = -Math.PI / 2;
  chocoFoam.position.set(0.025, 0.266, -0.02);
  mugGroup.add(mugBody, mugRim, mugHandle, chocoLiquid, chocoFoam);
  snackGroup.add(mugGroup);

  lakeGroup.add(snackGroup);

  // ===================== JESSY — HOMEM ALTO (2 METROS!) TOMANDO BANHO NO LAGO =====================
  // Camisa da ETEC (vermelho e preto), bermuda preta e tênis preto dentro da água!
  const jessyGroup = new THREE.Group();
  // Dentro da parte funda do lago (global x = 61.1, z = -8.5, pés no fundo em y = -1.68, água até o peito!)
  jessyGroup.position.set(-1.9, -LAKE_MAX_DEPTH, 1.5);
  jessyGroup.rotation.y = -Math.PI * 0.65;

  const jSkinMat = new THREE.MeshStandardMaterial({ color: 0xf6dac4, roughness: 0.58 });
  const jSkinShade = new THREE.MeshStandardMaterial({ color: 0xe2bda2, roughness: 0.65 });
  const jBlackMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.78 });
  const jEtecRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.65 });
  const jWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
  const jShoeMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.42, metalness: 0.18 });
  const jShoeSoleMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.7 });
  const jHairMat = new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.85 });

  // Escala vertical alta (1.22x altura => ~2m de estatura real frente aos NPCs comuns!)
  const jBodyRoot = new THREE.Group();
  jBodyRoot.scale.set(1.06, 1.24, 1.06);

  // Pernas com BERMUDA PRETA + canelas à mostra + TÊNIS PRETO dentro do lago!
  [-0.2, 0.2].forEach((lx) => {
    // Bermuda preta (coxa até o joelho)
    const shortsLeg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 0.28), jBlackMat);
    shortsLeg.position.set(lx, 0.72, 0);
    shortsLeg.castShadow = true;
    // Canela / perna exposta abaixo da bermuda
    const calf = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.36, 0.22), jSkinMat);
    calf.position.set(lx, 0.34, 0);
    // Tênis preto (usando tênis dentro do lago tomando banho!)
    const sneaker = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.13, 0.38), jShoeMat);
    sneaker.position.set(lx, 0.1, 0.05);
    sneaker.castShadow = true;
    const sneakerSole = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.4), jShoeSoleMat);
    sneakerSole.position.set(lx, 0.02, 0.05);
    jBodyRoot.add(shortsLeg, calf, sneaker, sneakerSole);
  });
  const shortsWaist = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.16, 0.44), jBlackMat);
  shortsWaist.position.set(0, 0.94, 0);
  jBodyRoot.add(shortsWaist);

  // Torso com CAMISA DA ETEC (partes empilhadas sem sobreposição/z-fighting!)
  const jTorso = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.54, 0.44), jBlackMat);
  jTorso.position.set(0, 1.27, 0);
  jTorso.castShadow = true;
  const jWhiteTrim = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.045, 0.45), jWhiteMat);
  jWhiteTrim.position.set(0, 1.56, 0);
  const jRedUpper = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.44, 0.45), jEtecRedMat);
  jRedUpper.position.set(0, 1.8, 0);
  jRedUpper.castShadow = true;
  const jBadgeBg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.13, 0.012), jWhiteMat);
  jBadgeBg.position.set(0.2, 1.8, 0.233);
  const jBadgeDot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.012), jEtecRedMat);
  jBadgeDot.position.set(0.14, 1.8, 0.243);
  const jNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.2, 10), jSkinShade);
  jNeck.position.set(0, 2.09, 0);
  jBodyRoot.add(jTorso, jWhiteTrim, jRedUpper, jBadgeBg, jBadgeDot, jNeck);

  // Braços articulados (mangas vermelhas da ETEC) fazendo movimento de banho/respingo!
  const makeJessyArm = (sx) => {
    const ag = new THREE.Group();
    ag.position.set(sx * 0.55, 1.92, 0);
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.24), jEtecRedMat);
    sleeve.position.y = -0.17;
    sleeve.castShadow = true;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.46, 0.2), jSkinMat);
    arm.position.y = -0.55;
    arm.castShadow = true;
    ag.add(sleeve, arm);
    return ag;
  };
  const jLArm = makeJessyArm(-1);
  const jRArm = makeJessyArm(1);
  jBodyRoot.add(jLArm, jRArm);

  // Cabeça expressiva do Jessy (camadas separadas em Z sem coplanaridade/z-fighting!)
  const jHeadGroup = new THREE.Group();
  jHeadGroup.position.set(0, 2.44, 0);
  const jHead = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.64, 0.6), jSkinMat);
  jHead.castShadow = true;
  jHead.receiveShadow = false;
  jHeadGroup.add(jHead);
  [-0.33, 0.33].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.15, 0.1), jSkinShade);
    ear.position.set(ex, 0, -0.02);
    jHeadGroup.add(ear);
  });
  const jEyeW = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const jEyeP = new THREE.MeshBasicMaterial({ color: 0x4f5d32 });
  const jMouthMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.65 });
  [-0.14, 0.14].forEach((ex) => {
    const sc = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.014), jEyeW);
    sc.position.set(ex, 0.04, 0.312);
    const pu = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.072, 0.014), jEyeP);
    pu.position.set(ex, 0.04, 0.324);
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.016), jHairMat);
    br.position.set(ex, 0.135, 0.316);
    jHeadGroup.add(sc, pu, br);
  });
  const jNose = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, 0.05), jSkinShade);
  jNose.position.set(0, -0.035, 0.326);
  const jSmile = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.032, 0.014), jMouthMat);
  jSmile.position.set(0, -0.15, 0.312);
  // Cabelo curto molhado do banho (claramente deslocado fora das faces da cabeça — zero z-fighting!)
  const jHairTop = new THREE.Mesh(new THREE.BoxGeometry(0.67, 0.17, 0.66), jHairMat);
  jHairTop.position.set(0, 0.345, -0.015);
  const jHairBack = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.34, 0.11), jHairMat);
  jHairBack.position.set(0, 0.13, -0.315);
  jHeadGroup.add(jNose, jSmile, jHairTop, jHairBack);
  jBodyRoot.add(jHeadGroup);

  jessyGroup.add(jBodyRoot);

  // Sabonete na mão direita do Jessy + espuma/bolhas subindo + respingos de água + patinho de borracha!
  const jSoap = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.07, 0.09),
    new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.35 })
  );
  jSoap.position.set(0, -0.78, 0.06);
  jRArm.add(jSoap);

  const jBubbleMat = new THREE.MeshStandardMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0.78, roughness: 0.12 });
  const jBubbles = [];
  for (let b = 0; b < 8; b++) {
    const rad = 0.055 + (b % 3) * 0.025;
    const bub = new THREE.Mesh(new THREE.SphereGeometry(rad, 8, 8), jBubbleMat);
    const ang = (b / 8) * Math.PI * 2;
    bub.userData = {
      ang,
      dist: 0.28 + (b % 3) * 0.14,
      phase: b * 0.78,
      baseY: 1.85 + (b % 2) * 0.35,
    };
    jessyGroup.add(bub);
    jBubbles.push(bub);
  }

  const jSplashMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.85 });
  const jSplashes = [];
  for (let sp = 0; sp < 6; sp++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), jSplashMat);
    drop.userData = {
      ang: (sp / 6) * Math.PI * 2 + 0.3,
      phase: sp * 0.52,
    };
    jessyGroup.add(drop);
    jSplashes.push(drop);
  }

  // Patinho de borracha amarelo boiando ao lado do Jessy no lago!
  const jDuck = new THREE.Group();
  const duckYellow = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
  const duckOrange = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 });
  const dBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.3), duckYellow);
  const dHead = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), duckYellow);
  dHead.position.set(0, 0.14, 0.1);
  const dBeak = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.08), duckOrange);
  dBeak.position.set(0, 0.12, 0.2);
  jDuck.add(dBody, dHead, dBeak);
  jDuck.position.set(0.88, LAKE_MAX_DEPTH + LAKE_WATER_Y + 0.06, 0.55);
  jessyGroup.add(jDuck);

  // Ondinhas animadas na água em volta do Jessy tomando banho!
  const jRippleMat1 = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.7, side: THREE.DoubleSide });
  const jRippleMat2 = new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.45, side: THREE.DoubleSide });
  const jRipple1 = new THREE.Mesh(new THREE.RingGeometry(0.58, 0.76, 22), jRippleMat1);
  jRipple1.rotation.x = -Math.PI / 2;
  jRipple1.position.y = LAKE_MAX_DEPTH + LAKE_WATER_Y + 0.015;
  const jRipple2 = new THREE.Mesh(new THREE.RingGeometry(0.98, 1.16, 22), jRippleMat2);
  jRipple2.rotation.x = -Math.PI / 2;
  jRipple2.position.y = LAKE_MAX_DEPTH + LAKE_WATER_Y + 0.012;
  jessyGroup.add(jRipple1, jRipple2);

  lakeGroup.add(jessyGroup);
  exteriorGroup.add(lakeGroup);

  // Sem bloqueio no lago — agora o jogador pode entrar e nadar/andar na parte funda junto com o Jessy (cuidado com o Jacaré!)
  jessyEntity = {
    mesh: jessyGroup,
    bodyRoot: jBodyRoot,
    headGroup: jHeadGroup,
    lArm: jLArm,
    rArm: jRArm,
    bubbles: jBubbles,
    splashes: jSplashes,
    duck: jDuck,
    waterLocalY: LAKE_MAX_DEPTH + LAKE_WATER_Y,
    ripple1: jRipple1,
    ripple2: jRipple2,
    worldPos: new THREE.Vector3(LAKE_CENTER_X - 1.9, -LAKE_MAX_DEPTH, LAKE_CENTER_Z + 1.5),
  };

  // ===================== JACARÉ 3D DENTRO DO LAGO (ATACA QUANDO O JOGADOR CHEGA PERTO!) =====================
  {
    const gatorGroup = new THREE.Group();
    const gBodyMat = new THREE.MeshStandardMaterial({ color: 0x2d4a22, roughness: 0.78 });
    const gDarkMat = new THREE.MeshStandardMaterial({ color: 0x1b3014, roughness: 0.85 });
    const gBellyMat = new THREE.MeshStandardMaterial({ color: 0xd6cc99, roughness: 0.85 });
    const gEyeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.45 });
    const gPupilMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
    const gToothMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });

    // Corpo blindado + barriga clara + placas dorsais (osteodermos)
    const gTorso = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.46, 2.05), gBodyMat);
    gTorso.position.set(0, 0.28, 0);
    gTorso.castShadow = true;
    const gBelly = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.14, 1.9), gBellyMat);
    gBelly.position.set(0, 0.08, 0);
    gatorGroup.add(gTorso, gBelly);

    [-0.72, -0.36, 0, 0.36, 0.72].forEach((sz) => {
      [-0.22, 0.22].forEach((sx) => {
        const scute = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.24), gDarkMat);
        scute.position.set(sx, 0.54, sz);
        gatorGroup.add(scute);
      });
    });

    // Cabeça + focinho comprido + cristas dos olhos amarelos + dentes superiores
    const gHeadGroup = new THREE.Group();
    gHeadGroup.position.set(0, 0.32, 1.02);
    const gSkull = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.34, 0.62), gBodyMat);
    gSkull.position.set(0, 0.04, 0.28);
    gSkull.castShadow = true;
    const gUpperSnout = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.2, 0.95), gBodyMat);
    gUpperSnout.position.set(0, 0.04, 0.96);
    gUpperSnout.castShadow = true;
    gHeadGroup.add(gSkull, gUpperSnout);

    // Narinas + olhos amarelos de réptil acima da linha d'água
    [-0.14, 0.14].forEach((nx) => {
      const nostril = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.08), gDarkMat);
      nostril.position.set(nx, 0.15, 1.34);
      gHeadGroup.add(nostril);
    });
    [-0.26, 0.26].forEach((ex) => {
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.2), gDarkMat);
      ridge.position.set(ex, 0.23, 0.36);
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 0.12), gEyeMat);
      eye.position.set(ex * 1.12, 0.23, 0.38);
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.08, 0.04), gPupilMat);
      slit.position.set(ex * 1.28, 0.23, 0.39);
      gHeadGroup.add(ridge, eye, slit);
    });
    // Dentes brancos afiados no focinho superior
    [0.64, 0.84, 1.04, 1.24].forEach((tz) => {
      [-0.24, 0.24].forEach((tx) => {
        const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.09, 4), gToothMat);
        tooth.rotation.x = Math.PI;
        tooth.position.set(tx, -0.07, tz);
        gHeadGroup.add(tooth);
      });
    });

    // Mandíbula inferior articulada (abre e fecha mordendo!)
    const gJawGroup = new THREE.Group();
    gJawGroup.position.set(0, -0.06, 0.38);
    const gLowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.98), gBellyMat);
    gLowerJaw.position.set(0, -0.04, 0.5);
    const gJawRim = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.07, 0.98), gBodyMat);
    gJawRim.position.set(0, -0.06, 0.5);
    gJawGroup.add(gLowerJaw, gJawRim);
    [0.24, 0.44, 0.64, 0.84].forEach((tz) => {
      [-0.21, 0.21].forEach((tx) => {
        const bTooth = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.08, 4), gToothMat);
        bTooth.position.set(tx, 0.04, tz);
        gJawGroup.add(bTooth);
      });
    });
    gHeadGroup.add(gJawGroup);
    gatorGroup.add(gHeadGroup);

    // Cauda articulada em 2 segmentos balançando na água
    const gTail1 = new THREE.Group();
    gTail1.position.set(0, 0.24, -1.0);
    const t1Mesh = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 1.05), gBodyMat);
    t1Mesh.position.set(0, 0, -0.5);
    t1Mesh.castShadow = true;
    const t1Ridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.9), gDarkMat);
    t1Ridge.position.set(0, 0.2, -0.5);
    gTail1.add(t1Mesh, t1Ridge);

    const gTail2 = new THREE.Group();
    gTail2.position.set(0, -0.02, -1.0);
    const t2Mesh = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 1.05), gBodyMat);
    t2Mesh.position.set(0, 0, -0.5);
    const t2Fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.95), gDarkMat);
    t2Fin.position.set(0, 0.15, -0.5);
    gTail2.add(t2Mesh, t2Fin);
    gTail1.add(gTail2);
    gatorGroup.add(gTail1);

    // 4 patas abertas laterais nadando
    const gLegs = [];
    [
      [-0.5, 0.18, 0.62],
      [0.5, 0.18, 0.62],
      [-0.5, 0.18, -0.62],
      [0.5, 0.18, -0.62],
    ].forEach(([lx, ly, lz]) => {
      const lg = new THREE.Group();
      lg.position.set(lx, ly, lz);
      const limb = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.22), gDarkMat);
      limb.position.set(lx > 0 ? 0.14 : -0.14, -0.06, 0);
      lg.add(limb);
      gatorGroup.add(lg);
      gLegs.push(lg);
    });

    // Onda na superfície acompanhando o jacaré
    const gRippleMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.45, side: THREE.DoubleSide });
    const gRipple = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.15, 20), gRippleMat);
    gRipple.rotation.x = -Math.PI / 2;
    gRipple.position.set(0, 0.22, 0.2);
    gatorGroup.add(gRipple);

    gatorGroup.position.set(LAKE_CENTER_X + 2.4, LAKE_WATER_Y - 0.16, LAKE_CENTER_Z - 1.4);
    exteriorGroup.add(gatorGroup);

    alligatorEntity = {
      mesh: gatorGroup,
      bodyMat: gBodyMat,
      jawGroup: gJawGroup,
      tail1: gTail1,
      tail2: gTail2,
      legs: gLegs,
      ripple: gRipple,
      hp: 360,
      maxHp: 360,
      alive: true,
      respawnTimer: 0,
      attackCd: 0,
      lungeCd: 3.8,
      provokedTimer: 0,
      biteAnim: 0,
      hitFlash: 0,
      patrolAngle: 0.4,
      aggro: false,
    };

    // === JACARÉ DOMADO DO ALYFFER (COM COLEIRA DOURADA & SELA — PODE GUARDAR NO ESTÁBULO, MONTAR E DEFENDER O SÍTIO!) ===
    const tGator = gatorGroup.clone();
    const tCollar = new THREE.Mesh(
      new THREE.BoxGeometry(1.06, 0.48, 0.22),
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.45 })
    );
    tCollar.position.set(0, 0.34, 0.92);
    const tMedal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.1, 0.05, 10),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7, roughness: 0.25 })
    );
    tMedal.rotation.x = Math.PI / 2;
    tMedal.position.set(0, 0.34, 1.05);
    const tSaddle = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 0.14, 0.74),
      new THREE.MeshStandardMaterial({ color: 0x7c3f1c, roughness: 0.7 })
    );
    tSaddle.position.set(0, 0.62, 0.05);
    tGator.add(tCollar, tMedal, tSaddle);
    tGator.position.set(-43.6, 0.12, -21.0);
    tGator.visible = false;
    exteriorGroup.add(tGator);
    tamedAlligatorEntity = {
      mesh: tGator,
      attackCd: 0,
      target: new THREE.Vector3(-43.6, 0.12, -21.0),
    };
  }

  // Cerca ampliada da fazenda (x: -34..34, z: -30..30, porteira aberta em x: 9.0..16.0, z: 30)
  const fenceMat = new THREE.MeshStandardMaterial({
    map: createWoodPlankTexture("#7c502b", "#4e2f16", 1, 2),
    roughness: 0.85,
  });
  function addFenceSegment(x1, z1, x2, z2, targetGroup = exteriorGroup) {
    registerFenceRect(x1, z1, x2, z2, 1.45);
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.round(len / 3.4));
    for (let i = 0; i <= steps; i++) {
      const px = x1 + (dx * i) / steps;
      const pz = z1 + (dz * i) / steps;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.45, 0.24), fenceMat);
      post.position.set(px, 0.72, pz);
      post.castShadow = true;
      targetGroup.add(post);
    }
    const angle = Math.atan2(dx, dz);
    [0.55, 1.15].forEach((ry) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, len), fenceMat);
      rail.position.set((x1 + x2) / 2, ry, (z1 + z2) / 2);
      rail.rotation.y = angle;
      rail.castShadow = true;
      targetGroup.add(rail);
    });
  }
  addFenceSegment(-34, -30, 34, -30);
  addFenceSegment(-34, 30, 9.0, 30);
  addFenceSegment(16.0, 30, 34, 30);

  // Porteira / Portal de Entrada do Sítio (x = 12.5, z = 30.0) com a placa "SÍTIO DO MACHO"!
  {
    const gateArch = new THREE.Group();
    gateArch.position.set(12.5, 0, 30.0);
    const archWoodMat = new THREE.MeshStandardMaterial({
      map: createWoodPlankTexture("#6b4423", "#422710", 2, 2),
      roughness: 0.8,
    });
    const archStoneMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.94 });
    const archRoofMat = new THREE.MeshStandardMaterial({
      map: createRoofTileTexture("#b4532a", "#7c2d12", 4, 2),
      roughness: 0.74,
    });

    // Dois mourões mais altos (5.6m) com base de pedra p/ passagem folgada sem nunca bater a cabeça!
    [-3.55, 3.55].forEach((px) => {
      const pBase = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.7, 0.72), archStoneMat);
      pBase.position.set(px, 0.35, 0);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.42, 5.45, 0.42), archWoodMat);
      post.position.set(px, 2.95, 0);
      post.castShadow = true;
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.25, 0.18), archWoodMat);
      brace.position.set(px + (px < 0 ? 0.45 : -0.45), 4.75, 0);
      brace.rotation.z = px < 0 ? -0.78 : 0.78;
      gateArch.add(pBase, post, brace);
    });

    // Viga transversal bem alta (y = 5.65) + telhadinho caipira de proteção acima (y = 6.2)
    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.32, 0.38), archWoodMat);
    topBeam.position.set(0, 5.65, 0);
    topBeam.castShadow = true;
    const capL = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.14, 0.98), archRoofMat);
    capL.position.set(0, 6.18, -0.35);
    capL.rotation.x = -0.38;
    capL.castShadow = true;
    const capR = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.14, 0.98), archRoofMat);
    capR.position.set(0, 6.18, 0.35);
    capR.rotation.x = 0.38;
    capR.castShadow = true;
    const capRidge = new THREE.Mesh(new THREE.BoxGeometry(8.25, 0.16, 0.2), archWoodMat);
    capRidge.position.set(0, 6.38, 0);
    gateArch.add(topBeam, capL, capR, capRidge);

    // Placa dupla-face suspensa ABAIXO da viga (y = 4.75, fundo a 4.18m — 100% à mostra dos dois lados e bem acima do chapéu!)
    const signTex = createWoodSignTexture("SÍTIO DO MACHO", "", "#5c3a21", "#fef3c7");
    const hangerMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.35 });
    [-1.85, 1.85].forEach((hx) => {
      const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 8), hangerMat);
      hanger.position.set(hx, 5.36, 0);
      gateArch.add(hanger);
    });
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(5.1, 1.14, 0.2), archWoodMat);
    signBoard.position.set(0, 4.75, 0);
    signBoard.castShadow = true;
    const signFaceS = new THREE.Mesh(new THREE.PlaneGeometry(4.92, 0.98), new THREE.MeshBasicMaterial({ map: signTex }));
    signFaceS.position.set(0, 4.75, 0.115);
    const signFaceN = new THREE.Mesh(new THREE.PlaneGeometry(4.92, 0.98), new THREE.MeshBasicMaterial({ map: signTex }));
    signFaceN.rotation.y = Math.PI;
    signFaceN.position.set(0, 4.75, -0.115);
    gateArch.add(signBoard, signFaceS, signFaceN);

    exteriorGroup.add(gateArch);
  }

  // Todas as cercas agora são PULÁVEIS (Espaço) e só têm colisão quando estão visíveis (zero parede invisível!)
  const fenceOpt = { jumpable: true };
  const westExpFenceOpt = { jumpable: true, isActive: () => state.landLevel >= 1 };
  const eastExpFenceOpt = { jumpable: true, isActive: () => state.landLevel >= 2 };
  const westOrigFenceOpt = { jumpable: true, isActive: () => state.landLevel < 1 };
  const eastOrigFenceOpt = { jumpable: true, isActive: () => state.landLevel < 2 };

  // Colisão da cerca norte e sul principal
  addObstacleBox(0, -30, 68.0, 0.7, obstacles, fenceOpt);
  addObstacleBox(-12.5, 30, 43.0, 0.7, obstacles, fenceOpt);
  addObstacleBox(25.0, 30, 18.0, 0.7, obstacles, fenceOpt);

  // Colisão das cercas de expansão (ativas somente quando o pasto foi comprado!)
  addObstacleBox(-44.0, 30, 20.0, 0.7, obstacles, westExpFenceOpt);
  addObstacleBox(-44.0, -30, 20.0, 0.7, obstacles, westExpFenceOpt);
  addObstacleBox(-54.0, 0, 0.7, 60.0, obstacles, westExpFenceOpt);

  addObstacleBox(44.0, 30, 20.0, 0.7, obstacles, eastExpFenceOpt);
  addObstacleBox(44.0, -30, 20.0, 0.7, obstacles, eastExpFenceOpt);
  addObstacleBox(54.0, -21.9, 0.7, 16.2, obstacles, eastExpFenceOpt);
  addObstacleBox(54.0, 11.1, 0.7, 37.8, obstacles, eastExpFenceOpt);

  westOriginalFenceGroup = new THREE.Group();
  addFenceSegment(-34, -30, -34, 30, westOriginalFenceGroup);
  addObstacleBox(-34, 0, 0.7, 60.0, obstacles, westOrigFenceOpt);
  exteriorGroup.add(westOriginalFenceGroup);

  eastOriginalFenceGroup = new THREE.Group();
  addFenceSegment(34, -30, 34, 30, eastOriginalFenceGroup);
  addObstacleBox(34, 0, 0.7, 60.0, obstacles, eastOrigFenceOpt);
  exteriorGroup.add(eastOriginalFenceGroup);

  // Helper para criar placa rústica com 2 postes embaixo + moldura dupla-face (ZERO madeira atravessando o texto!)
  const createFramedDoubleSign = (w, h, postH, postMat, tex, hitMeta = null) => {
    const sg = new THREE.Group();
    const halfSpan = Math.max(0.45, w * 0.36);
    [-halfSpan, halfSpan].forEach((px) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.15, postH, 0.15), postMat);
      p.position.set(px, postH * 0.5, 0);
      p.castShadow = true;
      sg.add(p);
    });
    const boardY = postH + h * 0.5 - 0.04;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.13), postMat);
    frame.position.set(0, boardY, 0);
    frame.castShadow = true;
    const faceMat = new THREE.MeshBasicMaterial({ map: tex });
    const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), faceMat);
    front.position.set(0, boardY, 0.072);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), faceMat);
    back.rotation.y = Math.PI;
    back.position.set(0, boardY, -0.072);
    sg.add(frame, front, back);
    if (hitMeta) {
      Object.assign(frame.userData, hitMeta);
      Object.assign(front.userData, hitMeta);
      Object.assign(back.userData, hitMeta);
      if (hitMeta.landId) landSignHitMeshes.push(frame, front, back);
      if (hitMeta.structureId) lotSignHitMeshes.push(frame, front, back);
    }
    return sg;
  };

  // Placas 3D "COMPRAR TERRENO" acessíveis direto na borda do quintal (Pasto Oeste & Fazenda Leste)!
  const landSignPostMat = new THREE.MeshStandardMaterial({ color: 0x5c3a1a, roughness: 0.9 });
  westLandForSaleSign = createFramedDoubleSign(
    2.8, 1.08, 1.28, landSignPostMat,
    createWoodSignTexture("PASTO OESTE", "R$ 3.500", "#1d4430", "#fef08a"),
    { landId: 1 }
  );
  westLandForSaleSign.position.set(-33.15, 0, 0);
  westLandForSaleSign.rotation.y = Math.PI / 2;
  exteriorGroup.add(westLandForSaleSign);

  eastLandForSaleSign = createFramedDoubleSign(
    2.8, 1.08, 1.28, landSignPostMat,
    createWoodSignTexture("FAZENDA LESTE", "R$ 8.500", "#1d4430", "#fef08a"),
    { landId: 2 }
  );
  eastLandForSaleSign.position.set(33.15, 0, 12.1);
  eastLandForSaleSign.rotation.y = -Math.PI / 2;
  exteriorGroup.add(eastLandForSaleSign);

  // Helper 3D: Cria Cavalo Articulado com sela, crina, rabo e patas animadas (para o Celeiro Grande!)
  function createHorseMesh(horseDef) {
    const g = new THREE.Group();
    const coatMat = new THREE.MeshStandardMaterial({ color: horseDef.coatColor, roughness: 0.78 });
    const maneMat = new THREE.MeshStandardMaterial({ color: horseDef.maneColor, roughness: 0.88 });
    const sockMat = new THREE.MeshStandardMaterial({ color: horseDef.sockColor, roughness: 0.82 });
    const hoofMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.6 });
    const saddleMat = new THREE.MeshStandardMaterial({ color: 0x7c3f1c, roughness: 0.72 });
    const stirrupMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.3 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x09090b });

    // Corpo alongado de cavalo
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.84, 1.88), coatMat);
    body.position.y = 1.24;
    body.castShadow = true;
    g.add(body);

    // Sela de couro + manta + estribos
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.08, 0.86), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.85 }));
    pad.position.set(0, 1.67, -0.05);
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 0.68), saddleMat);
    saddle.position.set(0, 1.74, -0.06);
    const pommel = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.12), saddleMat);
    pommel.position.set(0, 1.84, 0.2);
    g.add(pad, saddle, pommel);
    [-0.46, 0.46].forEach((sx) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.56, 0.06), saddleMat);
      strap.position.set(sx, 1.38, -0.04);
      const stir = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.14), stirrupMat);
      stir.position.set(sx, 1.08, -0.04);
      g.add(strap, stir);
    });

    // Pescoço erguido + cabeça + focinho + orelhas + crina
    const headGrp = new THREE.Group();
    headGrp.position.set(0, 1.56, 0.84);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.82, 0.48), coatMat);
    neck.position.set(0, 0.28, 0.18);
    neck.rotation.x = 0.36;
    neck.castShadow = true;
    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.84, 0.16), maneMat);
    mane.position.set(0, 0.38, -0.04);
    mane.rotation.x = 0.36;
    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.68), coatMat);
    skull.position.set(0, 0.68, 0.46);
    skull.rotation.x = 0.22;
    skull.castShadow = true;
    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.36), sockMat);
    muzzle.position.set(0, 0.56, 0.84);
    muzzle.rotation.x = 0.22;
    headGrp.add(neck, mane, skull, muzzle);
    [-0.14, 0.14].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.22, 5), coatMat);
      ear.position.set(ex, 0.96, 0.26);
      ear.rotation.x = -0.1;
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.08), eyeMat);
      eye.position.set(ex < 0 ? -0.225 : 0.225, 0.74, 0.48);
      headGrp.add(ear, eye);
    });
    g.add(headGrp);

    // Cauda articulada
    const tail = new THREE.Group();
    tail.position.set(0, 1.46, -0.94);
    const tailMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.88, 0.18), maneMat);
    tailMesh.position.set(0, -0.38, -0.1);
    tailMesh.rotation.x = -0.25;
    tail.add(tailMesh);
    g.add(tail);

    // 4 patas articuladas no quadril/ombro!
    const legs = [];
    [[-0.27, 0.88, 0.68], [0.27, 0.88, 0.68], [-0.27, 0.88, -0.68], [0.27, 0.88, -0.68]].forEach(([lx, ly, lz]) => {
      const lg = new THREE.Group();
      lg.position.set(lx, ly, lz);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.54, 0.22), coatMat);
      upper.position.y = -0.27;
      upper.castShadow = true;
      const lower = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.18), sockMat);
      lower.position.y = -0.66;
      const hoof = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.2), hoofMat);
      hoof.position.y = -0.82;
      lg.add(upper, lower, hoof);
      g.add(lg);
      legs.push(lg);
    });

    return { mesh: g, headGrp, tail, legs, def: horseDef, inBarn: true, pos: new THREE.Vector3(horseDef.stallX, 0.08, horseDef.stallZ) };
  }

  // Expansão de Terreno Nível 1 (Pasto Oeste x: -54..-34, z: -30..30 — exatamente em y = 0.014, ZERO overlap!)
  expansionWestGroup = new THREE.Group();
  expansionWestGroup.visible = false;
  const expLawnMat = new THREE.MeshStandardMaterial({
    map: createGrassTexture("#599c46", "#4a8a39", 4, 12),
    roughness: 0.92,
  });
  const westLawn = new THREE.Mesh(new THREE.PlaneGeometry(20.0, 60.0), expLawnMat);
  westLawn.rotation.x = -Math.PI / 2;
  westLawn.position.set(-44.0, 0.014, 0);
  westLawn.receiveShadow = true;
  expansionWestGroup.add(westLawn);
  addFenceSegment(-54, -30, -34, -30, expansionWestGroup);
  addFenceSegment(-54, -30, -54, 30, expansionWestGroup);
  addFenceSegment(-54, 30, -34, 30, expansionWestGroup);

  // === ESTÁBULO AMPLIADO WALK-IN (-45.6, 0, -24.0 — 14.0m × 9.6m, 4 BAIAS + ESPAÇO P/ ONÇA E JACARÉ!) ===
  {
    const barnCx = -45.6;
    const barnCz = -24.0;
    const barnW = 14.0;
    const barnD = 9.6;
    const barnH = 4.55;
    const barnGroup = new THREE.Group();
    barnGroup.position.set(barnCx, 0, barnCz);

    const barnPlankMat = new THREE.MeshStandardMaterial({
      map: createWoodPlankTexture("#991b1b", "#5c0f0f", 5, 2),
      roughness: 0.82,
    });
    const barnInsideMat = new THREE.MeshStandardMaterial({
      map: createWoodPlankTexture("#7c4a21", "#4a280e", 3, 2),
      roughness: 0.88,
    });
    const barnFloorMat = new THREE.MeshStandardMaterial({
      map: createWoodPlankTexture("#6b4423", "#422710", 5, 4),
      roughness: 0.9,
    });
    const barnTrimW = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });
    const barnRoofMat = new THREE.MeshStandardMaterial({
      map: createRoofTileTexture("#7c2d12", "#451a03", 8, 5),
      roughness: 0.78,
    });
    const hayMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.95 });
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0x7c4a21, roughness: 0.9 });

    // Piso interno amplo de madeira (y = 0.08 — 100% caminhável!)
    const bFloor = new THREE.Mesh(new THREE.BoxGeometry(barnW, 0.16, barnD), barnFloorMat);
    bFloor.position.y = 0.04;
    bFloor.receiveShadow = true;
    barnGroup.add(bFloor);

    // 3 Paredes fechadas + Fachada Sul com VÃO LARGO DE 4.6m (x=-2.3..+2.3)!
    const wBack = new THREE.Mesh(new THREE.BoxGeometry(barnW, barnH, 0.28), barnPlankMat);
    wBack.position.set(0, barnH * 0.5, -barnD * 0.5);
    wBack.castShadow = true;
    const wLeft = new THREE.Mesh(new THREE.BoxGeometry(0.28, barnH, barnD), barnPlankMat);
    wLeft.position.set(-barnW * 0.5, barnH * 0.5, 0);
    wLeft.castShadow = true;
    const wRight = new THREE.Mesh(new THREE.BoxGeometry(0.28, barnH, barnD), barnPlankMat);
    wRight.position.set(barnW * 0.5, barnH * 0.5, 0);
    wRight.castShadow = true;
    const sideW = (barnW - 4.6) * 0.5; // 4.7m cada ala
    const sideOff = 2.3 + sideW * 0.5; // 4.65m
    const wFrontL = new THREE.Mesh(new THREE.BoxGeometry(sideW, barnH, 0.28), barnPlankMat);
    wFrontL.position.set(-sideOff, barnH * 0.5, barnD * 0.5);
    wFrontL.castShadow = true;
    const wFrontR = new THREE.Mesh(new THREE.BoxGeometry(sideW, barnH, 0.28), barnPlankMat);
    wFrontR.position.set(sideOff, barnH * 0.5, barnD * 0.5);
    wFrontR.castShadow = true;
    const wFrontTop = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.15, 0.28), barnPlankMat);
    wFrontTop.position.set(0, barnH - 0.575, barnD * 0.5);
    barnGroup.add(wBack, wLeft, wRight, wFrontL, wFrontR, wFrontTop);

    // Pilastras brancas + portas duplas abertas para fora
    [[-7.0, -4.8], [7.0, -4.8], [-7.0, 4.8], [7.0, 4.8], [-2.32, 4.8], [2.32, 4.8]].forEach(([cx, cz]) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, barnH, 0.24), barnTrimW);
      col.position.set(cx, barnH * 0.5, cz);
      barnGroup.add(col);
    });
    const lintelTrim = new THREE.Mesh(new THREE.BoxGeometry(4.86, 0.16, 0.34), barnTrimW);
    lintelTrim.position.set(0, 3.42, 4.8);
    barnGroup.add(lintelTrim);
    [-1, 1].forEach((side) => {
      const leaf = new THREE.Group();
      leaf.position.set(side * 2.3, 1.7, 4.88);
      leaf.rotation.y = side * -0.55;
      const lPanel = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.25, 0.12), barnPlankMat);
      lPanel.position.x = side * 1.05;
      const lFrame = new THREE.Mesh(new THREE.BoxGeometry(2.18, 3.32, 0.08), barnTrimW);
      lFrame.position.x = side * 1.05;
      leaf.add(lFrame, lPanel);
      barnGroup.add(leaf);
    });

    // Placa limpa SEM subtítulo: somente "ESTÁBULO"!
    const barnSignFrame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.72, 0.12), barnTrimW);
    barnSignFrame.position.set(0, 4.02, 4.94);
    const barnSignFace = new THREE.Mesh(
      new THREE.PlaneGeometry(3.24, 0.6),
      new THREE.MeshBasicMaterial({ map: createWoodSignTexture("ESTÁBULO", "", "#5c0f0f", "#fef08a") })
    );
    barnSignFace.position.set(0, 4.02, 5.01);
    barnGroup.add(barnSignFrame, barnSignFace);

    // Empenas triangulares + Telhado duas águas proporcional + Cupola!
    const bGableH = 2.55;
    const barnGableShape = new THREE.Shape();
    barnGableShape.moveTo(-barnW * 0.5, 0);
    barnGableShape.lineTo(barnW * 0.5, 0);
    barnGableShape.lineTo(0, bGableH);
    barnGableShape.closePath();
    const barnGable = new THREE.Mesh(new THREE.ExtrudeGeometry(barnGableShape, { depth: barnD, bevelEnabled: false }), barnPlankMat);
    barnGable.position.set(0, barnH, -barnD * 0.5);
    barnGable.castShadow = true;
    barnGroup.add(barnGable);

    const bSlope = Math.atan2(bGableH, barnW * 0.5);
    const bLen = Math.hypot(barnW * 0.5, bGableH) + 0.85;
    const bRoofL = new THREE.Mesh(new THREE.BoxGeometry(bLen, 0.24, barnD + 1.0), barnRoofMat);
    bRoofL.position.set(-3.72, barnH + 1.22, 0);
    bRoofL.rotation.z = bSlope;
    bRoofL.castShadow = true;
    const bRoofR = new THREE.Mesh(new THREE.BoxGeometry(bLen, 0.24, barnD + 1.0), barnRoofMat);
    bRoofR.position.set(3.72, barnH + 1.22, 0);
    bRoofR.rotation.z = -bSlope;
    bRoofR.castShadow = true;
    const bRidge = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, barnD + 1.05), barnTrimW);
    bRidge.position.set(0, barnH + bGableH + 0.08, 0);
    const cupolaBase = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.85, 1.25), barnTrimW);
    cupolaBase.position.set(0, barnH + bGableH + 0.45, 0);
    const cupolaRoof = new THREE.Mesh(new THREE.ConeGeometry(1.05, 0.72, 4), barnRoofMat);
    cupolaRoof.position.set(0, barnH + bGableH + 1.22, 0);
    cupolaRoof.rotation.y = Math.PI / 4;
    barnGroup.add(bRoofL, bRoofR, bRidge, cupolaBase, cupolaRoof);

    // Interior espaçoso: 4 Baias grandes ao longo da parede Norte + cantos amplos p/ Onça e Jacaré!
    [-3.35, 0, 3.35].forEach((divX) => {
      const divW = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.52, 3.8), barnInsideMat);
      divW.position.set(divX, 0.84, -2.7);
      const divPost = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.35, 0.22), propDarkWood);
      divPost.position.set(divX, 1.25, -0.78);
      barnGroup.add(divW, divPost);
    });
    [-5.0, -1.7, 1.7, 5.0].forEach((sx, idx) => {
      const hayB = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.56, 0.75), hayMat);
      hayB.position.set(sx, 0.36, -4.25);
      const stallTag = new THREE.Mesh(
        new THREE.PlaneGeometry(1.2, 0.34),
        new THREE.MeshBasicMaterial({ map: createWoodSignTexture(`BAIA ${idx + 1}`, "", "#3f2310", "#fef08a") })
      );
      stallTag.position.set(sx, 2.25, -4.64);
      barnGroup.add(hayB, stallTag);
    });

    // Áreas amplas dos Pets Especiais nas alas Sul (tapete da Onça à esquerda + tanque do Jacaré à direita!)
    const jagRug = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.05, 2.4),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.96 })
    );
    jagRug.position.set(-4.7, 0.14, 2.8);
    const gatorTubFrame = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.24, 2.6), barnInsideMat);
    gatorTubFrame.position.set(4.7, 0.19, 2.8);
    const gatorTubWater = new THREE.Mesh(
      new THREE.BoxGeometry(2.82, 0.16, 2.32),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.18, metalness: 0.15 })
    );
    gatorTubWater.position.set(4.7, 0.26, 2.8);
    barnGroup.add(jagRug, gatorTubFrame, gatorTubWater);

    const barnLight = new THREE.PointLight(0xffedd5, 1.35, 17.0);
    barnLight.position.set(0, 3.85, 0.4);
    barnGroup.add(barnLight);

    expansionWestGroup.add(barnGroup);

    // Colliders das paredes do Estábulo (vão aberto de 4.6m em x=-47.9..-43.3!)
    const isWestOn = () => state.landLevel >= 1;
    addObstacleBox(barnCx, barnCz - barnD * 0.5, barnW + 0.2, 0.42, obstacles, { isActive: isWestOn, hitHeight: 6.2 });
    addObstacleBox(barnCx - barnW * 0.5, barnCz, 0.42, barnD + 0.2, obstacles, { isActive: isWestOn, hitHeight: 6.2 });
    addObstacleBox(barnCx + barnW * 0.5, barnCz, 0.42, barnD + 0.2, obstacles, { isActive: isWestOn, hitHeight: 6.2 });
    addObstacleBox(barnCx - sideOff, barnCz + barnD * 0.5, sideW, 0.42, obstacles, { isActive: isWestOn, hitHeight: 6.2 });
    addObstacleBox(barnCx + sideOff, barnCz + barnD * 0.5, sideW, 0.42, obstacles, { isActive: isWestOn, hitHeight: 6.2 });
    [-3.35, 0, 3.35].forEach((divX) => {
      addObstacleBox(barnCx + divX, barnCz - 2.7, 0.24, 3.8, obstacles, { isActive: isWestOn, hitHeight: 1.55 });
    });
    registerClearRect(barnCx - barnW * 0.5 - 0.5, barnCx + barnW * 0.5 + 0.5, barnCz - barnD * 0.5 - 0.5, barnCz + barnD * 0.5 + 0.5, 0.5);

    // Instancia os 4 Cavalos 3D dentro das baias!
    HORSE_CATALOG.forEach((hDef) => {
      const hEnt = createHorseMesh(hDef);
      hEnt.mesh.position.set(hDef.stallX, 0.08, hDef.stallZ);
      hEnt.mesh.rotation.y = 0;
      hEnt.mesh.visible = false;
      exteriorGroup.add(hEnt.mesh);
      horseEntities[hDef.id] = hEnt;
    });

    // Silo compacto & fardos no canto Leste do Estábulo (x = -36.2, ZERO sobreposição!)
    addGrainSilo(-36.2, -26.6, expansionWestGroup, isWestOn);
    [
      [-36.2, 0.45, -21.8],
      [-36.2, 0.45, -20.5],
      [-36.2, 1.32, -21.15],
    ].forEach(([hx, hy, hz]) => {
      const hay = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.88, 1.1), hayMat);
      hay.position.set(hx, hy, hz);
      hay.castShadow = true;
      const strap1 = new THREE.Mesh(new THREE.BoxGeometry(1.13, 0.9, 0.08), ropeMat);
      strap1.position.set(hx, hy, hz - 0.25);
      const strap2 = new THREE.Mesh(new THREE.BoxGeometry(1.13, 0.9, 0.08), ropeMat);
      strap2.position.set(hx, hy, hz + 0.25);
      expansionWestGroup.add(hay, strap1, strap2);
    });
    registerClearRect(-37.4, -35.0, -23.0, -19.4, 0.5);
  }

  // Rede viária & Praça da Agroindústria do Pasto Oeste (SIMÉTRICA, BORDA-COM-BORDA, ZERO OBSTRUÇÃO NA FRENTE DO CELEIRO!)
  addRoadRect(-49.5, -34.0, -12.1, -9.5, expansionWestGroup);          // Continuação exata da Av. Norte até a frente do Celeiro!
  addRoadRect(-39.0, -36.4, -9.5, 10.9, expansionWestGroup);           // Av. Norte-Sul do Pasto Oeste (simétrica à Leste!)
  addRoadRect(-36.4, -34.0, -1.2, 1.2, expansionWestGroup);            // Continuação exata do ramal z=0
  addRoadRect(-39.0, -34.0, 10.9, 13.3, expansionWestGroup);           // Continuação exata da Av. Sul até a Praça!
  addPatioRect(-49.2, -42.0, -19.2, -12.1, expansionWestGroup);        // Pátio aberto na FRENTE das portas do Estábulo!
  addPatioRect(-45.2, -39.0, 10.2, 24.2, expansionWestGroup);          // Praça pavimentada da Estufa, Queijaria & Moinho!
  // Lampiões na grama (folga >= 0.9m fora das estradas, pátios e cercas!)
  addFarmLanternPost(-35.4, -8.3, Math.PI, expansionWestGroup);
  addFarmLanternPost(-35.4, 9.7, Math.PI, expansionWestGroup);
  addFarmLanternPost(-40.8, -13.2, Math.PI, expansionWestGroup);
  // Pomar fechando o fundo Sul do Pasto Oeste (2.6m de folga da cerca z=30!)
  addOrchardTree(-50.5, 27.2, propAppleMat, expansionWestGroup, () => state.landLevel >= 1);
  addOrchardTree(-44.2, 27.2, propOrangeMat, expansionWestGroup, () => state.landLevel >= 1);
  addOrchardTree(-37.6, 27.2, propAppleMat, expansionWestGroup, () => state.landLevel >= 1);
  exteriorGroup.add(expansionWestGroup);

  // Expansão de Terreno Nível 2 (Fazenda Leste x: 34..54, z: -30..30 — exatamente em y = 0.014, ZERO overlap!)
  expansionEastGroup = new THREE.Group();
  expansionEastGroup.visible = false;
  const eastLawn = new THREE.Mesh(new THREE.PlaneGeometry(20.0, 60.0), expLawnMat);
  eastLawn.rotation.x = -Math.PI / 2;
  eastLawn.position.set(44.0, 0.014, 0);
  eastLawn.receiveShadow = true;
  expansionEastGroup.add(eastLawn);
  addFenceSegment(34, -30, 54, -30, expansionEastGroup);
  addFenceSegment(54, -30, 54, -13.8, expansionEastGroup);
  addFenceSegment(54, -7.8, 54, 30, expansionEastGroup);
  addFenceSegment(34, 30, 54, 30, expansionEastGroup);

  // Rede viária, Área de Churrasco & Praça da Feirinha na Fazenda Leste (100% SIMÉTRICA COM O DECK DE PESCA!)
  addRoadRect(34.0, 37.6, -12.1, -9.5, expansionEastGroup);            // Conexão exata com a Av. Norte principal
  addRoadRect(37.6, 50.6, -12.4, -9.2, expansionEastGroup);            // Caminho alargado (3.2m, centro z=-10.8) 100% simétrico com o Deck de Pesca!
  addRoadRect(35.0, 37.6, -9.5, 10.9, expansionEastGroup);             // Av. Norte-Sul da Fazenda Leste (simétrica à Oeste!)
  addRoadRect(34.0, 37.6, 10.9, 13.3, expansionEastGroup);             // Continuação exata da Av. Sul até a Praça da Feirinha!
  addPatioRect(39.2, 48.8, -20.8, -12.4, expansionEastGroup);          // Pátio da Área de Churrasco (encosta exato no caminho 3.2m!)
  addPatioRect(37.6, 45.8, 10.9, 23.6, expansionEastGroup);            // Praça da Feirinha
  addPicnicTable(41.4, -16.8, 0, expansionEastGroup, () => state.landLevel >= 2);
  addPicnicTable(46.4, -16.8, 0, expansionEastGroup, () => state.landLevel >= 2);
  // Lampiões na grama (folga limpa fora das estradas, praças e cercas!)
  addFarmLanternPost(38.4, -13.2, 0, expansionEastGroup);
  addFarmLanternPost(49.8, -13.2, Math.PI, expansionEastGroup);
  addFarmLanternPost(36.2, 15.0, 0, expansionEastGroup);
  addFarmLanternPost(36.2, 22.8, 0, expansionEastGroup);
  // Pomar & Carroça de Entregas estacionada limpa fora de cercas e estradas!
  addOrchardTree(37.2, -26.2, propOrangeMat, expansionEastGroup, () => state.landLevel >= 2);
  addOrchardTree(51.0, -26.2, propAppleMat, expansionEastGroup, () => state.landLevel >= 2);
  addOrchardTree(37.5, 27.0, propAppleMat, expansionEastGroup, () => state.landLevel >= 2);
  addOrchardTree(44.2, 27.0, propOrangeMat, expansionEastGroup, () => state.landLevel >= 2);
  addOrchardTree(50.6, 27.0, propAppleMat, expansionEastGroup, () => state.landLevel >= 2);
  addOrchardTree(50.6, 7.2, propOrangeMat, expansionEastGroup, () => state.landLevel >= 2);
  addFarmWagon(50.4, 11.8, Math.PI / 2, expansionEastGroup, () => state.landLevel >= 2);
  exteriorGroup.add(expansionEastGroup);

  // ===================== 6 ESTRUTURAS EXCLUSIVAS DOS TERRENOS (ZERO FLICKER, ZERO BLOQUEIO!) =====================
  {
    const stWoodMat = new THREE.MeshStandardMaterial({ map: createWoodPlankTexture("#8b5a2b", "#5c3a1a", 2, 2), roughness: 0.84 });
    const stDarkWood = new THREE.MeshStandardMaterial({ color: 0x4a2c16, roughness: 0.88 });
    const stBrickMat = new THREE.MeshStandardMaterial({ map: createRoofTileTexture("#a84324", "#6e2612", 4, 3), roughness: 0.86 });
    const stStoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 });
    const stGlassMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.44, metalness: 0.2, roughness: 0.12 });
    const stWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 });
    const stCheeseMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 });
    const stRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.65 });
    const stIronMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.35 });
    const stEmberMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.9 });

    const makeBuildLot = (def, parentGrp, signRotY = null) => {
      const lot = new THREE.Group();
      lot.position.set(def.x, 0, def.z);
      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 0.08, 3.4),
        new THREE.MeshStandardMaterial({ color: 0xa68a64, roughness: 0.96 })
      );
      pad.position.y = 0.04;
      pad.receiveShadow = true;
      lot.add(pad);
      [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]].forEach(([px, pz]) => {
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.65, 0.14), stDarkWood);
        st.position.set(px, 0.325, pz);
        lot.add(st);
      });
      const lotSign = createFramedDoubleSign(
        2.35, 0.9, 1.16, stDarkWood,
        createWoodSignTexture(`${def.emoji} ${def.name.split(" ")[0].toUpperCase()}`, `R$ ${def.cost}`, "#245139", "#fef08a"),
        { structureId: def.id }
      );
      lotSign.rotation.y = signRotY !== null ? signRotY : def.x < 0 ? Math.PI / 2 : -Math.PI / 2;
      lot.add(lotSign);
      parentGrp.add(lot);
      registerClearRect(def.x - 2.6, def.x + 2.6, def.z - 2.6, def.z + 2.6, 0.6);
      return lot;
    };

    // --- 1) ESTUFA DE VIDRO (Pasto Oeste: -48.4, 13.0) ---
    {
      const def = LAND_STRUCTURES.estufa;
      const lot = makeBuildLot(def, expansionWestGroup, Math.PI / 2);
      const grp = new THREE.Group();
      grp.position.set(def.x, 0, def.z);
      grp.rotation.y = Math.PI / 2;
      grp.visible = false;
      const base = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.44, 4.4), stStoneMat);
      base.position.y = 0.22;
      const glassBody = new THREE.Mesh(new THREE.BoxGeometry(4.92, 2.24, 4.12), stGlassMat);
      glassBody.position.y = 1.56;
      const roofL = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.12, 4.3), stGlassMat);
      roofL.position.set(-1.25, 3.2, 0);
      roofL.rotation.z = 0.42;
      const roofR = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.12, 4.3), stGlassMat);
      roofR.position.set(1.25, 3.2, 0);
      roofR.rotation.z = -0.42;
      const dJambL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.98, 0.12), stWhiteMat);
      dJambL.position.set(-0.62, 1.44, 2.18);
      const dJambR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.98, 0.12), stWhiteMat);
      dJambR.position.set(0.62, 1.44, 2.18);
      const dTop = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.12, 0.12), stWhiteMat);
      dTop.position.set(0, 2.42, 2.18);
      const dMid = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.08, 0.08), stWhiteMat);
      dMid.position.set(0, 1.38, 2.18);
      const dHandle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.08), stIronMat);
      dHandle.position.set(0.42, 1.35, 2.23);
      grp.add(base, glassBody, roofL, roofR, dJambL, dJambR, dTop, dMid, dHandle);
      [[-2.5, -2.1], [2.5, -2.1], [-2.5, 2.1], [2.5, 2.1]].forEach(([px, pz]) => {
        const fPost = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.72, 0.16), stWhiteMat);
        fPost.position.set(px, 1.42, pz);
        grp.add(fPost);
      });
      [-1.1, 1.1].forEach((bx) => {
        const bed = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.48, 3.1), stWoodMat);
        bed.position.set(bx, 0.68, 0);
        const foliage = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.34, 2.85), new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.85 }));
        foliage.position.set(bx, 1.09, 0);
        grp.add(bed, foliage);
      });
      expansionWestGroup.add(grp);
      addObstacleBox(def.x, def.z, 4.4, 5.2, obstacles, { isActive: () => state.landLevel >= 1 && !!state.landStructures.estufa, hitHeight: 3.7 });
      landStructureMeshes.estufa = { lotGroup: lot, builtGroup: grp };
    }

    // --- 2) QUEIJARIA CAIPIRA (Pasto Oeste: -48.4, 21.4 — virada p/ Leste +X sobre a Praça!) ---
    {
      const def = LAND_STRUCTURES.queijaria;
      const lot = makeBuildLot(def, expansionWestGroup, Math.PI / 2);
      const grp = new THREE.Group();
      grp.position.set(def.x, 0, def.z);
      grp.rotation.y = Math.PI / 2;
      grp.visible = false;
      const floor = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.24, 3.4), stStoneMat);
      floor.position.y = 0.12;
      const backW = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.95, 0.25), stBrickMat);
      backW.position.set(0, 1.65, -1.5);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.24, 3.8), stBrickMat);
      roof.position.set(0, 3.12, 0);
      roof.rotation.x = 0.08;
      roof.castShadow = true;
      const counter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.95, 0.85), stWoodMat);
      counter.position.set(0, 0.7, 0.85);
      grp.add(floor, backW, roof, counter);
      [[-1.8, 1.35], [1.8, 1.35]].forEach(([px, pz]) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.86, 0.18), stDarkWood);
        col.position.set(px, 1.54, pz);
        grp.add(col);
      });
      [-0.95, 0, 0.95].forEach((qx) => {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 14), stCheeseMat);
        wheel.position.set(qx, 1.29, 0.85);
        grp.add(wheel);
      });
      [-1.5, -1.05].forEach((mx) => {
        const can = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.62, 10), propSiloMat);
        can.position.set(mx, 0.55, 1.48);
        grp.add(can);
      });
      const qFrame = new THREE.Mesh(new THREE.BoxGeometry(2.84, 0.62, 0.1), stDarkWood);
      qFrame.position.set(0, 2.42, 1.42);
      const qTexMat = new THREE.MeshBasicMaterial({ map: createWoodSignTexture("QUEIJARIA", "", "#7c2d12", "#fef08a") });
      const qFront = new THREE.Mesh(new THREE.PlaneGeometry(2.72, 0.52), qTexMat);
      qFront.position.set(0, 2.42, 1.476);
      const qBack = new THREE.Mesh(new THREE.PlaneGeometry(2.72, 0.52), qTexMat);
      qBack.rotation.y = Math.PI;
      qBack.position.set(0, 2.42, 1.364);
      grp.add(qFrame, qFront, qBack);
      expansionWestGroup.add(grp);
      addObstacleBox(def.x, def.z, 3.4, 4.0, obstacles, { isActive: () => state.landLevel >= 1 && !!state.landStructures.queijaria, hitHeight: 3.2 });
      landStructureMeshes.queijaria = { lotGroup: lot, builtGroup: grp };
    }

    // --- 3) MOINHO DE TRIGO (Pasto Oeste: -36.8, 21.6 — fora da frente do Celeiro, virado p/ Praça da Agroindústria!) ---
    {
      const def = LAND_STRUCTURES.moinho;
      const lot = makeBuildLot(def, expansionWestGroup, -Math.PI / 2);
      const grp = new THREE.Group();
      grp.position.set(def.x, 0, def.z);
      grp.rotation.y = -Math.PI / 2;
      grp.visible = false;
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.65, 5.2, 8), stWhiteMat);
      tower.position.y = 2.6;
      tower.castShadow = true;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.85, 0.6, 8), stStoneMat);
      base.position.y = 0.3;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.5, 8), stBrickMat);
      cap.position.y = 5.95;
      cap.castShadow = true;
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.85, 0.14), stDarkWood);
      door.position.set(0, 1.05, 1.52);
      grp.add(base, tower, cap, door);
      const bladePivot = new THREE.Group();
      bladePivot.position.set(0, 4.45, 1.38);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.35, 10), stDarkWood);
      hub.rotation.x = Math.PI / 2;
      bladePivot.add(hub);
      for (let b = 0; b < 4; b++) {
        const arm = new THREE.Group();
        arm.rotation.z = (b * Math.PI) / 2;
        const spar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.55, 0.08), stDarkWood);
        spar.position.y = 1.3;
        const sail = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.95, 0.04), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.88 }));
        sail.position.set(0.32, 1.5, 0.03);
        arm.add(spar, sail);
        bladePivot.add(arm);
      }
      grp.add(bladePivot);
      windmillBladePivot = bladePivot;
      expansionWestGroup.add(grp);
      addObstacleBox(def.x, def.z, 3.2, 3.2, obstacles, { isActive: () => state.landLevel >= 1 && !!state.landStructures.moinho, hitHeight: 6.5 });
      landStructureMeshes.moinho = { lotGroup: lot, builtGroup: grp };
    }

    // --- 4) FEIRINHA DO QUINTAL (Fazenda Leste: 48.0, 18.2 — virada p/ Oeste -X sobre a Praça!) ---
    {
      const def = LAND_STRUCTURES.feirinha;
      const lot = makeBuildLot(def, expansionEastGroup, -Math.PI / 2);
      const grp = new THREE.Group();
      grp.position.set(def.x, 0, def.z);
      grp.rotation.y = -Math.PI / 2;
      grp.visible = false;
      const deck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.2, 2.6), stWoodMat);
      deck.position.y = 0.1;
      const counter = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.96, 0.9), stWoodMat);
      counter.position.set(0, 0.65, 0.55);
      grp.add(deck, counter);
      [[-1.95, -1.05], [1.95, -1.05], [-1.95, 1.05], [1.95, 1.05]].forEach(([px, pz]) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.92, 0.16), stDarkWood);
        post.position.set(px, 1.56, pz);
        grp.add(post);
      });
      for (let s = 0; s < 7; s++) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.12, 2.9), s % 2 === 0 ? stRedMat : stWhiteMat);
        stripe.position.set(-1.98 + s * 0.66, 3.04, 0.05);
        stripe.rotation.x = 0.1;
        grp.add(stripe);
      }
      [[-1.3, 0x22c55e], [0, 0xef4444], [1.3, 0xfacc15]].forEach(([cx, col]) => {
        const cr = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.34, 0.62), stDarkWood);
        cr.position.set(cx, 1.28, 0.55);
        const veg = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.24, 0.52), new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 }));
        veg.position.set(cx, 1.44, 0.55);
        grp.add(cr, veg);
      });
      const fFrame = new THREE.Mesh(new THREE.BoxGeometry(3.28, 0.62, 0.1), stDarkWood);
      fFrame.position.set(0, 2.45, 1.08);
      const fTexMat = new THREE.MeshBasicMaterial({ map: createWoodSignTexture("FEIRINHA", "", "#1d4430", "#fef08a") });
      const fFront = new THREE.Mesh(new THREE.PlaneGeometry(3.16, 0.52), fTexMat);
      fFront.position.set(0, 2.45, 1.136);
      const fBack = new THREE.Mesh(new THREE.PlaneGeometry(3.16, 0.52), fTexMat);
      fBack.rotation.y = Math.PI;
      fBack.position.set(0, 2.45, 1.024);
      grp.add(fFrame, fFront, fBack);
      expansionEastGroup.add(grp);
      addObstacleBox(def.x, def.z, 2.7, 4.4, obstacles, { isActive: () => state.landLevel >= 2 && !!state.landStructures.feirinha, hitHeight: 3.1 });
      landStructureMeshes.feirinha = { lotGroup: lot, builtGroup: grp };
    }

    // --- 5) CHURRASQUEIRA CAIPIRA (Fazenda Leste: 44.0, -22.5) ---
    {
      const def = LAND_STRUCTURES.churrasqueira;
      const lot = makeBuildLot(def, expansionEastGroup, 0);
      const grp = new THREE.Group();
      grp.position.set(def.x, 0, def.z);
      grp.visible = false;
      const pitBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.1, 1.5), stBrickMat);
      pitBase.position.set(-0.6, 0.55, 0);
      pitBase.castShadow = true;
      const hood = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.35, 4), stBrickMat);
      hood.position.set(-0.6, 2.55, 0);
      hood.rotation.y = Math.PI / 4;
      const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.6, 0.55), stBrickMat);
      chimney.position.set(-0.6, 3.7, 0);
      const embers = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 0.95), stEmberMat);
      embers.position.set(-0.6, 1.14, 0);
      const grate = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 1.0), stIronMat);
      grate.position.set(-0.6, 1.32, 0);
      const prepTable = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 1.25), stWoodMat);
      prepTable.position.set(1.3, 0.45, 0);
      grp.add(pitBase, hood, chimney, embers, grate, prepTable);
      [[-1.4, -0.6], [0.2, -0.6], [-1.4, 0.6], [0.2, 0.6]].forEach(([px, pz]) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.0, 0.2), stBrickMat);
        leg.position.set(px, 1.55, pz);
        grp.add(leg);
      });
      expansionEastGroup.add(grp);
      addObstacleBox(def.x, def.z, 3.9, 1.7, obstacles, { isActive: () => state.landLevel >= 2 && !!state.landStructures.churrasqueira, hitHeight: 4.2 });
      landStructureMeshes.churrasqueira = { lotGroup: lot, builtGroup: grp };
    }

    // --- 6) DECK DE PESCA DO LAGO (Fazenda Leste: x=50.6..56.2, z=-12.4..-9.2 — 100% SIMÉTRICO COM O CAMINHO DE 3.2m!) ---
    {
      const def = LAND_STRUCTURES.pesca;
      const lot = makeBuildLot(def, expansionEastGroup, -Math.PI / 2);
      const grp = new THREE.Group();
      grp.position.set(def.x, 0, def.z);
      grp.visible = false;
      // Deck com exatos 3.2m de largura (z=-1.6..+1.6) começando EXATO na borda do caminho (x=0 -> x=+5.6)!
      const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.22, 3.2), stWoodMat);
      pierDeck.position.set(2.8, 0.18, 0);
      pierDeck.receiveShadow = true;
      pierDeck.castShadow = true;
      // Degrau de transição suave na entrada do deck (x = 0)
      const entryStep = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.11, 3.2), stDarkWood);
      entryStep.position.set(-0.18, 0.055, 0);
      grp.add(pierDeck, entryStep);
      // Estacas + cabeços laterais perfeitamente simétricos nas duas bordas (z = -1.48 e +1.48)!
      [[0.3, -1.48], [2.8, -1.48], [5.3, -1.48], [0.3, 1.48], [2.8, 1.48], [5.3, 1.48]].forEach(([px, pz]) => {
        const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.5, 8), stDarkWood);
        pile.position.set(px, -0.1, pz);
        const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.28, 8), stDarkWood);
        bollard.position.set(px, 0.42, pz);
        grp.add(pile, bollard);
      });
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 3.2, 6), stDarkWood);
      rod.position.set(4.8, 1.35, -1.05);
      rod.rotation.z = -0.58;
      const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.36, 10), stIronMat);
      bucket.position.set(4.1, 0.46, 1.05);
      // Placa limpa na lateral esquerda fora da passagem do deck!
      const pSign = createFramedDoubleSign(
        1.9, 0.72, 0.88, stDarkWood,
        createWoodSignTexture("DECK DE PESCA", "", "#0c4a6e", "#fef08a")
      );
      pSign.position.set(0.4, 0.0, -2.25);
      pSign.rotation.y = 0;
      grp.add(rod, bucket, pSign);
      expansionEastGroup.add(grp);
      landStructureMeshes.pesca = { lotGroup: lot, builtGroup: grp };
    }
  }

  // Helper para criar Cercados / Currais dos animais dentro da fazenda (com porteira aberta e colisão nas cercas!)
  const troughWoodMat = new THREE.MeshStandardMaterial({
    map: createWoodPlankTexture("#6b4423", "#422710", 2, 1),
    roughness: 0.82,
  });
  const troughWaterMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, metalness: 0.2 });
  const penMudMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 1.0 });
  const penHayMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.95 });

  function addFencedPen({ minX, maxX, minZ, maxZ, gateSide, gateCenter, gateWidth = 4.0, title, sub, bgColor, signPos }) {
    const halfG = gateWidth * 0.5;
    // Norte (z = minZ) — cercados também podem ser pulados com Espaço!
    if (gateSide === "north") {
      addFenceSegment(minX, minZ, gateCenter - halfG, minZ);
      addFenceSegment(gateCenter + halfG, minZ, maxX, minZ);
      addObstacleBox((minX + gateCenter - halfG) * 0.5, minZ, gateCenter - halfG - minX, 0.55, obstacles, fenceOpt);
      addObstacleBox((gateCenter + halfG + maxX) * 0.5, minZ, maxX - (gateCenter + halfG), 0.55, obstacles, fenceOpt);
    } else {
      addFenceSegment(minX, minZ, maxX, minZ);
      addObstacleBox((minX + maxX) * 0.5, minZ, maxX - minX, 0.55, obstacles, fenceOpt);
    }
    // Sul (z = maxZ)
    if (gateSide === "south") {
      addFenceSegment(minX, maxZ, gateCenter - halfG, maxZ);
      addFenceSegment(gateCenter + halfG, maxZ, maxX, maxZ);
      addObstacleBox((minX + gateCenter - halfG) * 0.5, maxZ, gateCenter - halfG - minX, 0.55, obstacles, fenceOpt);
      addObstacleBox((gateCenter + halfG + maxX) * 0.5, maxZ, maxX - (gateCenter + halfG), 0.55, obstacles, fenceOpt);
    } else {
      addFenceSegment(minX, maxZ, maxX, maxZ);
      addObstacleBox((minX + maxX) * 0.5, maxZ, maxX - minX, 0.55, obstacles, fenceOpt);
    }
    // Oeste (x = minX)
    if (gateSide === "west") {
      addFenceSegment(minX, minZ, minX, gateCenter - halfG);
      addFenceSegment(minX, gateCenter + halfG, minX, maxZ);
      addObstacleBox(minX, (minZ + gateCenter - halfG) * 0.5, 0.55, gateCenter - halfG - minZ, obstacles, fenceOpt);
      addObstacleBox(minX, (gateCenter + halfG + maxZ) * 0.5, 0.55, maxZ - (gateCenter + halfG), obstacles, fenceOpt);
    } else {
      addFenceSegment(minX, minZ, minX, maxZ);
      addObstacleBox(minX, (minZ + maxZ) * 0.5, 0.55, maxZ - minZ, obstacles, fenceOpt);
    }
    // Leste (x = maxX)
    if (gateSide === "east") {
      addFenceSegment(maxX, minZ, maxX, gateCenter - halfG);
      addFenceSegment(maxX, gateCenter + halfG, maxX, maxZ);
      addObstacleBox(maxX, (minZ + gateCenter - halfG) * 0.5, 0.55, gateCenter - halfG - minZ, obstacles, fenceOpt);
      addObstacleBox(maxX, (gateCenter + halfG + maxZ) * 0.5, 0.55, maxZ - (gateCenter + halfG), obstacles, fenceOpt);
    } else {
      addFenceSegment(maxX, minZ, maxX, maxZ);
      addObstacleBox(maxX, (minZ + maxZ) * 0.5, 0.55, maxZ - minZ, obstacles, fenceOpt);
    }
    // Placas dos cercados removidas para visual rural mais limpo
  }

  function addWaterTrough(x, z, rotY = 0) {
    const tg = new THREE.Group();
    tg.position.set(x, 0, z);
    tg.rotation.y = rotY;
    const box = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.65, 0.95), troughWoodMat);
    box.position.y = 0.325;
    box.castShadow = true;
    const water = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.72), troughWaterMat);
    water.position.y = 0.63;
    tg.add(box, water);
    exteriorGroup.add(tg);
    addObstacleBox(x, z, rotY ? 1.0 : 2.4, rotY ? 2.4 : 1.0);
  }

  // 1) Curral das Vacas (Leste da fazenda: x 17.6..31.4, z -5.4..9.4 — 1.5m livre da Av. Sul!)
  addFencedPen({
    minX: 17.6,
    maxX: 31.4,
    minZ: -5.4,
    maxZ: 9.4,
    gateSide: "west",
    gateCenter: 2.0,
    gateWidth: 4.2,
    title: "CURRAL DAS VACAS 🐄",
    sub: "Leite Fresco Diário",
    bgColor: "#14532d",
    signPos: [17.6, -1.2, -Math.PI / 2],
  });
  addWaterTrough(29.2, -3.2, 0);
  [
    [28.5, 0.45, 7.6],
    [29.9, 0.45, 7.6],
    [29.2, 1.3, 7.6],
  ].forEach(([hx, hy, hz]) => {
    const h = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.85, 0.95), penHayMat);
    h.position.set(hx, hy, hz);
    h.castShadow = true;
    exteriorGroup.add(h);
  });

  // 2) Chiqueiro dos Porcos (Sudoeste da fazenda: x -31.5..-17.5, z 14.0..27.5)
  addFencedPen({
    minX: -31.5,
    maxX: -17.5,
    minZ: 14.0,
    maxZ: 27.5,
    gateSide: "east",
    gateCenter: 20.8,
    gateWidth: 4.2,
    title: "CHIQUEIRO DOS PORCOS 🐷",
    sub: "Trufas Caipiras",
    bgColor: "#7c2d12",
    signPos: [-17.5, 16.0, Math.PI / 2],
  });
  const mudPool = new THREE.Mesh(new THREE.CircleGeometry(3.1, 16), penMudMat);
  mudPool.rotation.x = -Math.PI / 2;
  mudPool.position.set(-25.8, 0.026, 22.0);
  mudPool.receiveShadow = true;
  exteriorGroup.add(mudPool);
  addWaterTrough(-29.2, 16.2, 0);

  // 3) Cercado das Ovelhas (Centro-Sul da fazenda: x -13.0..6.5, z 15.5..27.5)
  addFencedPen({
    minX: -13.0,
    maxX: 6.5,
    minZ: 15.5,
    maxZ: 27.5,
    gateSide: "north",
    gateCenter: -3.2,
    gateWidth: 4.2,
    title: "CERCADO DAS OVELHAS 🐑",
    sub: "Lã Macia da Mantiqueira",
    bgColor: "#1e3a8a",
    signPos: [1.8, 15.5, 0],
  });
  addWaterTrough(-10.2, 25.0, 0);
  [
    [3.8, 0.45, 25.2],
    [5.1, 0.45, 25.2],
  ].forEach(([hx, hy, hz]) => {
    const h = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.85, 0.95), penHayMat);
    h.position.set(hx, hy, hz);
    h.castShadow = true;
    exteriorGroup.add(h);
  });

  // 4) Cercadinho do Galinheiro (Noroeste da fazenda: x -30.5..-17.5, z -26.5..-12.5)
  addFencedPen({
    minX: -30.5,
    maxX: -17.5,
    minZ: -26.5,
    maxZ: -12.5,
    gateSide: "east",
    gateCenter: -17.5,
    gateWidth: 4.2,
  });

  exteriorGroup.add(livestockGroup);


  // Alyffer's House in Pau Arcado — Exterior Reformulado (reboco texturizado, rodapé de pedra, telha cerâmica, varanda com guarda-corpo, floreiras & torre d'água detalhada!)
  const house = new THREE.Group();
  house.position.set(0, 0, -20.5);

  const wallMat = new THREE.MeshStandardMaterial({
    map: createStuccoWallTexture("#f6eedc", "#dfd0b4", 3, 2),
    roughness: 0.84,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    map: createWoodPlankTexture("#6b4423", "#422710", 2, 2),
    roughness: 0.78,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: createRoofTileTexture("#b4532a", "#7c2d12", 7, 5),
    roughness: 0.72,
  });
  const porchMat = new THREE.MeshStandardMaterial({
    map: createWoodPlankTexture("#8b5a2b", "#5c3a1a", 5, 2),
    roughness: 0.84,
  });
  const houseStoneMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.94 });
  const shutterMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.78 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.35 });
  const houseBrassMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.78, roughness: 0.25 });

  // Fundação de pedra + corpo principal
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(11.15, 0.55, 7.55), houseStoneMat);
  foundation.position.y = 0.275;
  foundation.receiveShadow = true;
  const body = new THREE.Mesh(new THREE.BoxGeometry(10.8, 4.2, 7.2), wallMat);
  body.position.y = 2.45;
  body.castShadow = true;
  body.receiveShadow = true;
  house.add(foundation, body);

  // Pilastras de canto em madeira rústica
  [[-5.38, -3.58], [5.38, -3.58], [-5.38, 3.58], [5.38, 3.58]].forEach(([cx, cz]) => {
    const corner = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.45, 0.24), trimMat);
    corner.position.set(cx, 2.25, cz);
    house.add(corner);
  });

  // Empenas triangulares (oitões) fechando perfeitamente as laterais Oeste/Leste sob o telhado duas águas!
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-3.6, 0);
  gableShape.lineTo(3.6, 0);
  gableShape.lineTo(0, 2.35);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.28, bevelEnabled: false });
  [-5.39, 5.11].forEach((gx) => {
    const gable = new THREE.Mesh(gableGeo, wallMat);
    gable.rotation.y = Math.PI / 2;
    gable.position.set(gx, 4.54, 0);
    gable.castShadow = true;
    house.add(gable);
  });

  // Telhado Duas Águas perfeitamente alinhado ao corpo da casa (zero cantos sobrando, zero sobreposição!)
  const slopeAngle = Math.atan2(2.35, 3.6); // ~0.578 rad
  const slopeLen = Math.hypot(3.6, 2.35) + 0.78; // 5.08m com beiral limpo
  const roofWidth = 11.7;

  const roofFront = new THREE.Mesh(new THREE.BoxGeometry(roofWidth, 0.2, slopeLen), roofMat);
  roofFront.position.set(0, 5.56, 1.98);
  roofFront.rotation.x = slopeAngle;
  roofFront.castShadow = true;
  roofFront.receiveShadow = true;

  const roofBack = new THREE.Mesh(new THREE.BoxGeometry(roofWidth, 0.2, slopeLen), roofMat);
  roofBack.position.set(0, 5.56, -1.98);
  roofBack.rotation.x = -slopeAngle;
  roofBack.castShadow = true;
  roofBack.receiveShadow = true;

  // Cumeeira + testeiras de madeira nas bordas
  const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(roofWidth + 0.12, 0.24, 0.34), trimMat);
  ridgeBeam.position.set(0, 6.94, 0);
  const fasciaFront = new THREE.Mesh(new THREE.BoxGeometry(roofWidth + 0.04, 0.22, 0.14), trimMat);
  fasciaFront.position.set(0, 4.18, 4.08);
  const fasciaBack = new THREE.Mesh(new THREE.BoxGeometry(roofWidth + 0.04, 0.22, 0.14), trimMat);
  fasciaBack.position.set(0, 4.18, -4.08);
  house.add(roofFront, roofBack, ridgeBeam, fasciaFront, fasciaBack);

  // Torre lateral externa da Caixa d'Água Azul com escada metálica e tubulação!
  const towerGroup = new THREE.Group();
  towerGroup.position.set(6.75, 0, -1.6);
  [[-0.72, -0.72], [0.72, -0.72], [-0.72, 0.72], [0.72, 0.72]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.35, 0.18), trimMat);
    leg.position.set(lx, 2.175, lz);
    leg.castShadow = true;
    towerGroup.add(leg);
  });
  [1.4, 2.85].forEach((by) => {
    const braceX1 = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.12, 0.12), trimMat);
    braceX1.position.set(0, by, 0.72);
    const braceX2 = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.12, 0.12), trimMat);
    braceX2.position.set(0, by, -0.72);
    const braceZ1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.55), trimMat);
    braceZ1.position.set(0.72, by, 0);
    const braceZ2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.55), trimMat);
    braceZ2.position.set(-0.72, by, 0);
    towerGroup.add(braceX1, braceX2, braceZ1, braceZ2);
  });
  // Escada metálica lateral + cano PVC descendo para a casa
  [-0.22, 0.22].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 4.4, 6), ironMat);
    rail.position.set(rx, 2.2, 0.88);
    towerGroup.add(rail);
  });
  for (let ry = 0.45; ry <= 4.1; ry += 0.48) {
    const rung = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.04), ironMat);
    rung.position.set(0, ry, 0.88);
    towerGroup.add(rung);
  }
  const pvcPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 4.4, 8),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 })
  );
  pvcPipe.position.set(-0.62, 2.2, 0.0);
  towerGroup.add(pvcPipe);

  const towerPlatform = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.2, 2.05), porchMat);
  towerPlatform.position.y = 4.38;
  towerPlatform.castShadow = true;
  towerGroup.add(towerPlatform);
  const waterTower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 0.78, 1.18, 18),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.38 })
  );
  waterTower.position.set(0, 5.06, 0);
  waterTower.castShadow = true;
  const tankRib = new THREE.Mesh(
    new THREE.TorusGeometry(0.85, 0.035, 6, 18),
    new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.4 })
  );
  tankRib.rotation.x = Math.PI / 2;
  tankRib.position.set(0, 5.18, 0);
  const waterLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.94, 0.94, 0.14, 18),
    new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.4 })
  );
  waterLid.position.set(0, 5.7, 0);
  towerGroup.add(waterTower, tankRib, waterLid);
  house.add(towerGroup);
  addObstacleBox(6.75, -22.1, 2.0, 2.0);

  // Chaminé de tijolo com moldura
  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, 2.55, 0.88),
    new THREE.MeshStandardMaterial({ color: 0x8c3b23, roughness: 0.88 })
  );
  chimney.position.set(-3.0, 6.05, -1.1);
  chimney.castShadow = true;
  const chimneyCap = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.18, 1.12),
    new THREE.MeshStandardMaterial({ color: 0x6b2c1a, roughness: 0.85 })
  );
  chimneyCap.position.set(-3.0, 7.38, -1.1);
  house.add(chimney, chimneyCap);

  // Varanda frontal de madeira com degraus + guarda-corpo lateral!
  const porchDeck = new THREE.Mesh(new THREE.BoxGeometry(11.1, 0.36, 3.25), porchMat);
  porchDeck.position.set(0, 0.18, 5.12);
  porchDeck.receiveShadow = true;
  const porchStep = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.18, 0.65), porchMat);
  porchStep.position.set(0, 0.09, 6.95);
  porchStep.receiveShadow = true;
  house.add(porchDeck, porchStep);

  // Guarda-corpos da varanda à esquerda e direita (deixa o centro aberto para entrada!)
  [-3.4, 3.4].forEach((rx) => {
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.1, 0.12), trimMat);
    topRail.position.set(rx, 1.18, 6.52);
    const botRail = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.08, 0.1), trimMat);
    botRail.position.set(rx, 0.52, 6.52);
    house.add(topRail, botRail);
    for (let bx = rx - 1.25; bx <= rx + 1.26; bx += 0.5) {
      const bal = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.08), trimMat);
      bal.position.set(bx, 0.85, 6.52);
      house.add(bal);
    }
  });

  const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.18, 3.4), roofMat);
  porchRoof.position.set(0, 3.84, 5.22);
  porchRoof.rotation.x = 0.12;
  porchRoof.castShadow = true;
  house.add(porchRoof);

  [-4.9, -1.9, 1.9, 4.9].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.32, 0.24), trimMat);
    pillar.position.set(px, 2.0, 6.5);
    pillar.castShadow = true;
    const pBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.36), houseStoneMat);
    pBase.position.set(px, 0.44, 6.5);
    house.add(pillar, pBase);
  });

  // Porta frontal almofadada com batente, puxador dourado e capacho
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.82, 2.86, 0.2), trimMat);
  doorFrame.position.set(0, 1.72, 3.6);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.56, 2.68, 0.18), porchMat);
  door.position.set(0, 1.68, 3.64);
  const doorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), houseBrassMat);
  doorKnob.position.set(0.56, 1.54, 3.76);
  const doorWin = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.05), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.3 }));
  doorWin.position.set(0, 2.38, 3.74);
  const porchMatRug = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.04, 0.78), new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.95 }));
  porchMatRug.position.set(0, 0.38, 4.35);
  house.add(doorFrame, door, doorKnob, doorWin, porchMatRug);

  // Janelas frontais e laterais com venezianas verdes, travessas e floreiras!
  windowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.3,
    roughness: 0.2,
  });
  const flowerBoxMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.85 });
  const flowerLeafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 });
  const flowerPetMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.65 });

  [-3.25, 3.25].forEach((wx) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.48, 0.16), trimMat);
    frame.position.set(wx, 2.34, 3.61);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.18, 0.18), windowMat);
    glass.position.set(wx, 2.34, 3.63);
    const mullV = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.2, 0.2), trimMat);
    mullV.position.set(wx, 2.34, 3.64);
    const mullH = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.07, 0.2), trimMat);
    mullH.position.set(wx, 2.34, 3.64);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.12, 0.28), trimMat);
    sill.position.set(wx, 1.58, 3.68);
    // Venezianas verdes abertas nas laterais (afastadas da parede p/ zero flickering!)
    [-1.14, 1.14].forEach((sx) => {
      const shut = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.44, 0.08), shutterMat);
      shut.position.set(wx + sx, 2.34, 3.67);
      house.add(shut);
    });
    // Floreira com florzinhas montada abaixo do peitoril (sem sobrepor o peitoril — zero z-fighting!)
    const fBox = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.26, 0.3), flowerBoxMat);
    fBox.position.set(wx, 1.36, 3.84);
    const fLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.11, 0.22), flowerLeafMat);
    fLeaf.position.set(wx, 1.54, 3.86);
    [-0.4, 0, 0.4].forEach((fx) => {
      const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 0), flowerPetMat);
      fl.position.set(wx + fx, 1.65, 3.86);
      house.add(fl);
    });
    house.add(frame, glass, mullV, mullH, sill, fBox, fLeaf);
  });

  // Banco rústico com encosto + mesinha de café na varanda
  const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.68), porchMat);
  benchSeat.position.set(-3.3, 0.84, 4.72);
  benchSeat.castShadow = true;
  const benchBack = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.56, 0.1), porchMat);
  benchBack.position.set(-3.3, 1.24, 4.4);
  [-4.22, -2.38].forEach((bx) => {
    const bLeg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.62), trimMat);
    bLeg.position.set(bx, 0.6, 4.72);
    house.add(bLeg);
  });
  const porchTable = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.52, 0.68), trimMat);
  porchTable.position.set(3.25, 0.62, 4.75);
  const porchMug = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.16, 10), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
  porchMug.position.set(3.25, 0.96, 4.75);
  house.add(benchSeat, benchBack, porchTable, porchMug);

  // Lanterna metálica suspensa na varanda
  lanternMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.45,
  });
  const lanternChain = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.36, 6), ironMat);
  lanternChain.position.set(1.2, 3.55, 6.2);
  const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.16, 4), ironMat);
  lanternCap.position.set(1.2, 3.36, 6.2);
  lanternCap.rotation.y = Math.PI / 4;
  const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.26), lanternMat);
  lantern.position.set(1.2, 3.16, 6.2);
  house.add(lanternChain, lanternCap, lantern);

  // Viga frontal limpa da varanda (placa SÍTIO DO MACHO movida para o portal da entrada do sítio!)
  const porchFascia = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.22, 0.2), trimMat);
  porchFascia.position.set(0, 3.52, 6.52);
  porchFascia.castShadow = true;
  house.add(porchFascia);

  exteriorGroup.add(house);
  addObstacleBox(0, -18.8, 11.0, 10.2);

  // Galinheiro Caipira Reformulado (-24.0, 0, -21.0) — tábuas de madeira, rampa, telhado 2 águas, ninho de palha e comedouro!
  const coop = new THREE.Group();
  coop.position.set(-24.0, 0, -21.0);
  const coopWoodMat = new THREE.MeshStandardMaterial({
    map: createWoodPlankTexture("#9a3412", "#5c1f0a", 2, 2),
    roughness: 0.85,
  });
  const strawMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.96 });
  const coopBody = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.75, 2.55), coopWoodMat);
  coopBody.position.y = 1.05;
  coopBody.castShadow = true;
  coopBody.receiveShadow = true;
  coop.add(coopBody);

  // Pernas elevadas + pilares de canto
  [[-1.54, -1.2], [1.54, -1.2], [-1.54, 1.2], [1.54, 1.2]].forEach(([px, pz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.96, 0.16), trimMat);
    leg.position.set(px, 0.98, pz);
    coop.add(leg);
  });

  // Empenas triangulares fechando o telhado do galinheiro (zero vão!)
  const coopGableShape = new THREE.Shape();
  coopGableShape.moveTo(-1.6, 0);
  coopGableShape.lineTo(1.6, 0);
  coopGableShape.lineTo(0, 0.75);
  coopGableShape.closePath();
  const coopGable = new THREE.Mesh(new THREE.ExtrudeGeometry(coopGableShape, { depth: 2.55, bevelEnabled: false }), coopWoodMat);
  coopGable.position.set(0, 1.9, -1.275);
  coop.add(coopGable);

  const cSlope = Math.atan2(0.75, 1.6);
  const cLen = Math.hypot(1.6, 0.75) + 0.38;
  const coopRoofL = new THREE.Mesh(new THREE.BoxGeometry(cLen, 0.14, 3.0), roofMat);
  coopRoofL.position.set(-0.88, 2.28, 0);
  coopRoofL.rotation.z = cSlope;
  coopRoofL.castShadow = true;
  const coopRoofR = new THREE.Mesh(new THREE.BoxGeometry(cLen, 0.14, 3.0), roofMat);
  coopRoofR.position.set(0.88, 2.28, 0);
  coopRoofR.rotation.z = -cSlope;
  coopRoofR.castShadow = true;
  const coopRidge = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 3.05), trimMat);
  coopRidge.position.set(0, 2.72, 0);
  coop.add(coopRoofL, coopRoofR, coopRidge);

  // Portinha das galinhas + rampa de madeira + janela telada
  const cDoor = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 0.1), new THREE.MeshStandardMaterial({ color: 0x1c1917 }));
  cDoor.position.set(-0.85, 0.62, 1.26);
  const cRamp = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.08, 1.05), porchMat);
  cRamp.position.set(-0.85, 0.24, 1.72);
  cRamp.rotation.x = 0.44;
  const cWireWin = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.62, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, wireframe: true })
  );
  cWireWin.position.set(0.65, 1.28, 1.28);
  coop.add(cDoor, cRamp, cWireWin);

  // Caixa-ninho de madeira com palha + ovos visíveis
  const nestBox = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.34, 0.65), trimMat);
  nestBox.position.set(0.25, 0.17, 1.54);
  const nestStraw = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.12, 0.52), strawMat);
  nestStraw.position.set(0.25, 0.3, 1.54);
  coop.add(nestBox, nestStraw);

  coopEggVisuals = [];
  [-0.22, 0.25, 0.72].forEach((ex) => {
    const egg = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.4 })
    );
    egg.scale.set(1, 1.25, 1);
    egg.position.set(ex, 0.38, 1.54);
    coop.add(egg);
    coopEggVisuals.push(egg);
  });

  // Comedouro vermelho ao lado do galinheiro
  const feederBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.36, 0.14, 12),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 })
  );
  feederBase.position.set(1.95, 0.07, 0.7);
  const feederTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.22, 0.42, 12),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
  );
  feederTop.position.set(1.95, 0.32, 0.7);
  coop.add(feederBase, feederTop);

  exteriorGroup.add(coop);
  addObstacleBox(-24.0, -21.0, 3.4, 2.8);

  // Poço d'Água Caipira Reformulado (-18.0, 0, -2.5) — pedras em anéis, manivela, corda, balde pendurado e telhado de telha!
  const well = new THREE.Group();
  well.position.set(-18.0, 0, -2.5);
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.92 });
  const stoneDarkMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.96 });

  const wellCore = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.38, 1.12, 16), stoneDarkMat);
  wellCore.position.y = 0.56;
  wellCore.castShadow = true;
  well.add(wellCore);

  // Blocos de pedra arredondados formando a parede do poço
  for (let row = 0; row < 3; row++) {
    const count = 12;
    for (let k = 0; k < count; k++) {
      const ang = (k / count) * Math.PI * 2 + (row % 2) * 0.26;
      const rad = 1.34 - row * 0.04;
      const blk = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.32, 0.28), k % 2 === 0 ? stoneMat : stoneDarkMat);
      blk.position.set(Math.cos(ang) * rad, 0.2 + row * 0.35, Math.sin(ang) * rad);
      blk.rotation.y = -ang + Math.PI / 2;
      blk.castShadow = true;
      well.add(blk);
    }
  }
  const wellRimCap = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.16, 8, 20), stoneMat);
  wellRimCap.rotation.x = Math.PI / 2;
  wellRimCap.position.y = 1.14;
  well.add(wellRimCap);

  wellWaterMesh = new THREE.Mesh(
    new THREE.CircleGeometry(1.12, 18),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.35,
      roughness: 0.15,
    })
  );
  wellWaterMesh.rotation.x = -Math.PI / 2;
  wellWaterMesh.position.y = 1.08;
  well.add(wellWaterMesh);

  // Postes de madeira + eixo da manivela + corda + balde pendurado!
  [-1.18, 1.18].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.15, 0.2), trimMat);
    post.position.set(px, 2.08, 0);
    post.castShadow = true;
    well.add(post);
  });
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.5, 10), porchMat);
  axle.rotation.z = Math.PI / 2;
  axle.position.set(0, 2.1, 0);
  const crankArm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.06), ironMat);
  crankArm.position.set(1.34, 2.26, 0);
  const crankHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 8), trimMat);
  crankHandle.rotation.z = Math.PI / 2;
  crankHandle.position.set(1.48, 2.42, 0);
  const rope = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.72, 6),
    new THREE.MeshStandardMaterial({ color: 0xd6b588, roughness: 0.95 })
  );
  rope.position.set(0, 1.72, 0);
  const wellBucket = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.34, 12), porchMat);
  wellBucket.position.set(0, 1.38, 0);
  const wellBucketBand = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 6, 12), ironMat);
  wellBucketBand.rotation.x = Math.PI / 2;
  wellBucketBand.position.set(0, 1.44, 0);
  well.add(axle, crankArm, crankHandle, rope, wellBucket, wellBucketBand);

  // Telhado duas águas do poço
  const wRoofL = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.14, 2.45), roofMat);
  wRoofL.position.set(-0.74, 3.42, 0);
  wRoofL.rotation.z = 0.54;
  wRoofL.castShadow = true;
  const wRoofR = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.14, 2.45), roofMat);
  wRoofR.position.set(0.74, 3.42, 0);
  wRoofR.rotation.z = -0.54;
  wRoofR.castShadow = true;
  const wRidge = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 2.5), trimMat);
  wRidge.position.set(0, 3.86, 0);
  well.add(wRoofL, wRoofR, wRidge);

  exteriorGroup.add(well);
  addObstacleBox(-18.0, -2.5, 2.75, 2.75);

  // Baú de Madeira do Sítio p/ guardar itens (no lugar da antiga composteira em -18.0, 0, 6.5)
  const chestGroup = new THREE.Group();
  chestGroup.position.set(-18.0, 0, 6.5);
  chestGroup.rotation.y = Math.PI / 2;

  const chestWoodMat = new THREE.MeshStandardMaterial({
    map: createWoodPlankTexture("#8b5a2b", "#5c3a1a", 2, 1),
    roughness: 0.78,
  });
  const chestDarkMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85 });
  const chestIronMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.35 });
  const chestGoldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.78, roughness: 0.25 });

  // Base do baú + faixas metálicas
  const chestBase = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.92, 1.32), chestWoodMat);
  chestBase.position.y = 0.46;
  chestBase.castShadow = true;
  chestBase.receiveShadow = true;
  const chestBottomTrim = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.14, 1.4), chestDarkMat);
  chestBottomTrim.position.y = 0.07;
  chestGroup.add(chestBase, chestBottomTrim);

  [-0.92, 0, 0.92].forEach((bx) => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.94, 1.38), chestIronMat);
    strap.position.set(bx, 0.47, 0);
    chestGroup.add(strap);
  });

  // Tampa articulada (pivô na borda traseira z = -0.66 para abrir suavemente!)
  yardChestLidPivot = new THREE.Group();
  yardChestLidPivot.position.set(0, 0.92, -0.66);
  const lidBox = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.36, 1.36), chestWoodMat);
  lidBox.position.set(0, 0.18, 0.66);
  lidBox.castShadow = true;
  const lidTopArch = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.14, 1.02), chestDarkMat);
  lidTopArch.position.set(0, 0.4, 0.66);
  yardChestLidPivot.add(lidBox, lidTopArch);
  [-0.92, 0, 0.92].forEach((bx) => {
    const lStrap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 1.4), chestIronMat);
    lStrap.position.set(bx, 0.19, 0.66);
    yardChestLidPivot.add(lStrap);
  });
  // Fecho dourado na frente da tampa
  const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.1), chestGoldMat);
  clasp.position.set(0, 0.02, 1.36);
  const keyhole = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.12), chestDarkMat);
  keyhole.position.set(0, -0.02, 1.37);
  yardChestLidPivot.add(clasp, keyhole);

  chestGroup.add(yardChestLidPivot);
  exteriorGroup.add(chestGroup);
  addObstacleBox(-18.0, 6.5, 1.65, 2.35);

  // Cooperativa Rural (Sementes & Melhorias do Quintal) no lado nordeste (21.5, 0, -16.5)
  const stand = new THREE.Group();
  stand.position.set(21.5, 0, -16.5);
  stand.rotation.y = -0.25;

  const coopWoodDark = new THREE.MeshStandardMaterial({
    map: createWoodPlankTexture("#52260c", "#321404", 2, 2),
    roughness: 0.84,
  });
  const coopTopMat = new THREE.MeshStandardMaterial({
    map: createWoodPlankTexture("#a45a1e", "#6d380c", 3, 1),
    roughness: 0.74,
  });
  const coopGreenMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.62 });
  const coopCreamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72 });
  const sackMat = new THREE.MeshStandardMaterial({ color: 0xd6b588, roughness: 0.9 });

  const standBase = new THREE.Mesh(new THREE.BoxGeometry(4.28, 0.14, 1.76), coopWoodDark);
  standBase.position.y = 0.07;
  const counter = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.0, 1.66), trimMat);
  counter.position.y = 0.62;
  counter.castShadow = true;
  counter.receiveShadow = true;
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(4.42, 0.12, 1.88), coopTopMat);
  counterTop.position.y = 1.15;
  counterTop.castShadow = true;
  stand.add(standBase, counter, counterTop);

  [
    [-2.02, -0.74, 2.86],
    [2.02, -0.74, 2.86],
    [-2.02, 0.74, 2.6],
    [2.02, 0.74, 2.6],
  ].forEach(([px, pz, ph]) => {
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.15, ph, 0.15), coopWoodDark);
    pole.position.set(px, ph * 0.5, pz);
    pole.castShadow = true;
    stand.add(pole);
  });
  const cBeamF = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 0.12), coopWoodDark);
  cBeamF.position.set(0, 2.55, 0.74);
  const cBeamB = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 0.12), coopWoodDark);
  cBeamB.position.set(0, 2.8, -0.74);
  stand.add(cBeamF, cBeamB);

  const coopRoofGroup = new THREE.Group();
  coopRoofGroup.position.set(0, 2.74, 0.05);
  coopRoofGroup.rotation.x = 0.16;
  const cStripes = 9;
  const cSw = 4.72 / cStripes;
  for (let i = 0; i < cStripes; i++) {
    const stp = new THREE.Mesh(
      new THREE.BoxGeometry(cSw + 0.01, 0.14, 2.34),
      i % 2 === 0 ? coopGreenMat : coopCreamMat
    );
    stp.position.x = -2.36 + cSw * (i + 0.5);
    stp.castShadow = true;
    coopRoofGroup.add(stp);
    const val = new THREE.Mesh(
      new THREE.BoxGeometry(cSw + 0.01, 0.22, 0.06),
      i % 2 === 0 ? coopGreenMat : coopCreamMat
    );
    val.position.set(-2.36 + cSw * (i + 0.5), -0.14, 1.15);
    coopRoofGroup.add(val);
  }
  stand.add(coopRoofGroup);

  [-1.3, -0.55, 0.2].forEach((sx, idx) => {
    const sack = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.23, 0.42, 8), sackMat);
    sack.position.set(sx, 1.41, 0.12);
    const ribbon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.19, 0.06, 8),
      new THREE.MeshStandardMaterial({ color: idx === 0 ? 0x22c55e : idx === 1 ? 0xef4444 : 0xfacc15 })
    );
    ribbon.position.set(sx, 1.54, 0.12);
    stand.add(sack, ribbon);
  });
  const seedCrate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.26, 0.68), coopWoodDark);
  seedCrate.position.set(1.22, 1.34, 0.1);
  stand.add(seedCrate);

  const standSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.72, 0.12),
    new THREE.MeshBasicMaterial({
      map: createWoodSignTexture("COOPERATIVA RURAL", "", "#14532d", "#fef08a"),
    })
  );
  standSign.position.set(0, 3.06, 0.74);
  stand.add(standSign);
  [-1.45, 1.45].forEach((bx) => {
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.42, 0.1), coopWoodDark);
    br.position.set(bx, 2.74, 0.74);
    stand.add(br);
  });

  exteriorGroup.add(stand);
  addObstacleBox(21.5, -16.5, 4.2, 2.2);

  // Ponto / Mini-Terminal do Ônibus 402 ENCOSTADO ao lado da Estrada do Garcia (fora do meio da pista!)
  const stopGroup = new THREE.Group();
  stopGroup.position.set(21.8, 0, 39.8);
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.4 });
  const stopGlassMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.38, roughness: 0.15 });
  const shelterBack = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.45, 0.14), metalMat);
  shelterBack.position.set(0, 1.225, -0.72);
  shelterBack.castShadow = true;
  stopGroup.add(shelterBack);
  // 4 pilares verticais firmes apoiados direto no chão (y = 0)
  [
    [-2.14, -0.68],
    [2.14, -0.68],
    [-2.14, 0.78],
    [2.14, 0.78],
  ].forEach(([px, pz]) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.48, 0.14), metalMat);
    pil.position.set(px, 1.24, pz);
    pil.castShadow = true;
    stopGroup.add(pil);
  });
  [-2.14, 2.14].forEach((sx) => {
    const sidePane = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.1, 1.38), stopGlassMat);
    sidePane.position.set(sx, 1.22, 0.05);
    stopGroup.add(sidePane);
  });
  const shelterRoof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.16, 2.15), metalMat);
  shelterRoof.position.set(0, 2.52, 0.08);
  shelterRoof.castShadow = true;
  stopGroup.add(shelterRoof);
  const benchStop = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 0.54), trimMat);
  benchStop.position.set(0, 0.52, -0.2);
  stopGroup.add(benchStop);
  [-1.35, 1.35].forEach((bx) => {
    const bLeg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 0.44), metalMat);
    bLeg.position.set(bx, 0.25, -0.2);
    stopGroup.add(bLeg);
  });
  // Poste de Parada JundMob 402 ao lado do abrigo (placa dupla-face montada limpa no topo sem o poste atravessar o texto!)
  const stopPole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 2.38, 10), metalMat);
  stopPole.position.set(2.9, 1.19, 0.75);
  stopPole.castShadow = true;
  const stopPlateFrame = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.84, 0.08), metalMat);
  stopPlateFrame.position.set(2.9, 2.74, 0.75);
  stopPlateFrame.castShadow = true;
  const stopPlateTex = createWoodSignTexture("402", "JundMob", "#1d4ed8", "#ffffff");
  const stopPlateMat = new THREE.MeshBasicMaterial({ map: stopPlateTex });
  const stopPlateFront = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.76), stopPlateMat);
  stopPlateFront.position.set(2.9, 2.74, 0.80);
  const stopPlateBack = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.76), stopPlateMat);
  stopPlateBack.rotation.y = Math.PI;
  stopPlateBack.position.set(2.9, 2.74, 0.70);
  stopGroup.add(stopPole, stopPlateFrame, stopPlateFront, stopPlateBack);

  // Relógio/Painel Digital 3D no Ponto 402 indicando o tempo que falta para o ônibus chegar!
  yardBusClock = createBusClockDisplay("PONTO 402 • PAU ARCADO", true);
  yardBusClock.group.position.set(0, 3.24, 0.52);
  stopGroup.add(yardBusClock.group);
  [-0.95, 0.95].forEach((cx) => {
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.24, 0.1), metalMat);
    br.position.set(cx, 2.62, 0.52);
    stopGroup.add(br);
  });

  exteriorGroup.add(stopGroup);
  addObstacleBox(21.8, 39.8, 4.7, 1.65);

  // Ônibus 402 estacionado paralelo à Estrada do Garcia, encostado na calçada do ponto (hidden on rainy days!)
  bus402YardMesh = createBusModel("402 PAU ARCADO", "Via Estrada do Garcia");
  bus402YardMesh.position.set(28.0, 0, 42.9);
  bus402YardMesh.rotation.y = Math.PI / 2;
  exteriorGroup.add(bus402YardMesh);
  addObstacleBox(28.0, 42.9, 6.7, 2.65);

  // Cachorro Orelha 3D ("Orelha") no quintal — nunca tente chutar ele!
  const dog = new THREE.Group();
  const carameloMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.75 });
  const earMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 });
  const dogBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.82), carameloMat);
  dogBody.position.y = 0.46;
  dogBody.castShadow = true;
  dog.add(dogBody);
  const dogHead = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.4), carameloMat);
  dogHead.position.set(0, 0.72, 0.42);
  dog.add(dogHead);
  // Orelhas grandes e caídas do Orelha!
  const leftEar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.22), earMat);
  leftEar.position.set(-0.23, 0.68, 0.42);
  leftEar.rotation.z = 0.18;
  const rightEar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.22), earMat);
  rightEar.position.set(0.23, 0.68, 0.42);
  rightEar.rotation.z = -0.18;
  dog.add(leftEar, rightEar);
  const dogEyeMat = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0x000000, emissiveIntensity: 0 });
  const dogLEye = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 0.04), dogEyeMat);
  dogLEye.position.set(-0.1, 0.78, 0.625);
  const dogREye = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 0.04), dogEyeMat);
  dogREye.position.set(0.1, 0.78, 0.625);
  const dogSnout = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.18, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x451a03 })
  );
  dogSnout.position.set(0, 0.66, 0.66);
  dog.add(dogLEye, dogREye, dogSnout);
  const dogTail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.1), carameloMat);
  dogTail.position.set(0, 0.68, -0.45);
  dogTail.rotation.x = -0.5;
  dog.add(dogTail);
  const dogLegs = [];
  [
    [-0.16, 0.34, 0.28],
    [0.16, 0.34, 0.28],
    [-0.16, 0.34, -0.28],
    [0.16, 0.34, -0.28],
  ].forEach(([lx, ly, lz]) => {
    const lg = new THREE.Group();
    lg.position.set(lx, ly, lz);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.12), carameloMat);
    leg.position.y = -0.17;
    lg.castShadow = true;
    lg.add(leg);
    dog.add(lg);
    dogLegs.push(lg);
  });
  dog.position.set(6.8, 0, -12.5);
  exteriorGroup.add(dog);
  dogOrelha = {
    mesh: dog,
    tail: dogTail,
    leftEar,
    rightEar,
    legs: dogLegs,
    eyeMat: dogEyeMat,
    home: new THREE.Vector3(6.8, 0, -12.5),
    target: new THREE.Vector3(6.8, 0, -12.5),
    wait: 1.5,
    vel: new THREE.Vector3(),
    angVel: new THREE.Vector3(),
    ragdoll: false,
    ragdollTimer: 0,
    kickCount: 0,
    angry: false,
    pendingAngry: false,
    angryTimer: 0,
    barkCd: 0,
  };

  // Textura procedural realista de Onça Pintada (pelagem dourada-ocre com rosetas pretas e miolo âmbar)
  function createJaguarFurTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#d98d1f");
    grad.addColorStop(0.5, "#e6a432");
    grad.addColorStop(1, "#cf8118");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Granulação sutil de pelos
    let s = 4219;
    const rnd = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = rnd() > 0.5 ? "rgba(120,62,12,0.14)" : "rgba(255,228,158,0.16)";
      ctx.fillRect(rnd() * 256, rnd() * 256, 4 + rnd() * 6, 1.5);
    }

    // Rosetas típicas da Onça-Pintada (anel quebrado escuro + centro âmbar + pontinho)
    const rosettes = [
      [34, 36, 15], [96, 28, 17], [164, 42, 16], [224, 34, 14],
      [62, 92, 18], [134, 88, 16], [202, 96, 17], [18, 110, 13],
      [42, 156, 16], [108, 150, 18], [174, 162, 15], [234, 148, 14],
      [76, 214, 17], [146, 218, 16], [212, 214, 17], [22, 224, 14],
    ];
    rosettes.forEach(([rx, ry, r]) => {
      // Centro levemente mais escuro que a pelagem
      ctx.fillStyle = "#b56912";
      ctx.beginPath();
      ctx.arc(rx, ry, r * 0.62, 0, Math.PI * 2);
      ctx.fill();

      // Anel de manchas escuras formando a roseta
      ctx.fillStyle = "#1f1006";
      const petals = 5 + Math.floor(rnd() * 2);
      for (let p = 0; p < petals; p++) {
        const ang = (p / petals) * Math.PI * 2 + rnd() * 0.35;
        const px = rx + Math.cos(ang) * r * 0.68;
        const py = ry + Math.sin(ang) * r * 0.68;
        ctx.beginPath();
        ctx.ellipse(px, py, r * 0.36, r * 0.24, ang + Math.PI / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Pintinha central típica da onça-pintada
      ctx.beginPath();
      ctx.arc(rx + (rnd() - 0.5) * 4, ry + (rnd() - 0.5) * 4, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
    });

    // Pintas sólidas menores entre as rosetas
    ctx.fillStyle = "#241207";
    for (let i = 0; i < 26; i++) {
      ctx.beginPath();
      ctx.ellipse(rnd() * 256, rnd() * 256, 3.5 + rnd() * 3.5, 2.5 + rnd() * 2.5, rnd() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.35, 1.35);
    return tex;
  }

  const jagFurTex = createJaguarFurTexture();
  if (typeof window !== "undefined") window._jaguarFurTexture = jagFurTex;

  // Onça Pintada 3D (Evento aleatório no quintal — Alyffer luta com a Enxada!)
  const jagGroup = new THREE.Group();
  const jagFurMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: jagFurTex, roughness: 0.76 });
  const jagSpotMat = new THREE.MeshStandardMaterial({ color: 0x241207, roughness: 0.88 });
  const jagBellyMat = new THREE.MeshStandardMaterial({ color: 0xf7e6c4, roughness: 0.84 });
  const jagEyeMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

  const jagBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.66, 1.65), jagFurMat);
  jagBody.position.set(0, 0.86, 0);
  jagBody.castShadow = true;
  jagGroup.add(jagBody);

  const jagBelly = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 1.4), jagBellyMat);
  jagBelly.position.set(0, 0.56, 0);
  jagGroup.add(jagBelly);

  // Pintas da Onça Pintada
  [
    [-0.39, 0.96, 0.42],
    [0.39, 0.84, 0.2],
    [-0.39, 0.78, -0.25],
    [0.39, 1.0, -0.45],
    [0, 1.2, 0.35],
    [-0.18, 1.2, -0.15],
    [0.2, 1.2, -0.52],
  ].forEach(([sx, sy, sz]) => {
    const spot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.18), jagSpotMat);
    spot.position.set(sx, sy, sz);
    jagGroup.add(spot);
  });

  const jagHead = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.54, 0.64), jagFurMat);
  jagHead.position.set(0, 1.12, 0.98);
  jagHead.castShadow = true;
  jagGroup.add(jagHead);

  const jagSnout = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.3), jagBellyMat);
  jagSnout.position.set(0, 0.98, 1.34);
  jagGroup.add(jagSnout);

  const jagNose = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.08), jagSpotMat);
  jagNose.position.set(0, 1.06, 1.49);
  jagGroup.add(jagNose);

  [-0.22, 0.22].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.1), jagFurMat);
    ear.position.set(ex, 1.44, 0.9);
    jagGroup.add(ear);
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 0.06), jagEyeMat);
    eye.position.set(ex * 0.75, 1.18, 1.31);
    jagGroup.add(eye);
  });

  const jagLegs = [];
  [
    [-0.26, 0.68, 0.56],
    [0.26, 0.68, 0.56],
    [-0.26, 0.68, -0.56],
    [0.26, 0.68, -0.56],
  ].forEach(([lx, ly, lz]) => {
    const lg = new THREE.Group();
    lg.position.set(lx, ly, lz);
    lg.userData.isJagLeg = true;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.68, 0.22), jagFurMat);
    leg.position.y = -0.34;
    leg.castShadow = true;
    lg.add(leg);
    jagGroup.add(lg);
    jagLegs.push(lg);
  });

  const jagTail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 1.05), jagFurMat);
  jagTail.position.set(0, 0.96, -1.25);
  jagTail.rotation.x = 0.25;
  jagTail.userData.isJagTail = true;
  jagGroup.add(jagTail);

  jagGroup.visible = false;
  exteriorGroup.add(jagGroup);
  jaguarEntity = {
    mesh: jagGroup,
    legs: jagLegs,
    tail: jagTail,
    bodyMat: jagFurMat,
    tagMesh: null,
  };

  // Onça Domada do Alyffer (material clonado para nunca herdar flash emissivo da onça selvagem!)
  const tamedJag = jagGroup.clone();
  const tamedJagFurMat = jagFurMat.clone();
  const tamedJagEyeMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const tamedJagLegs = [];
  let tamedJagTail = null;
  tamedJag.traverse((ch) => {
    if (ch.isMesh) {
      if (ch.material === jagFurMat) ch.material = tamedJagFurMat;
      else if (ch.material === jagEyeMat) ch.material = tamedJagEyeMat;
    }
  });
  tamedJag.children.forEach((ch) => {
    if (ch.userData && ch.userData.isJagLeg) tamedJagLegs.push(ch);
    if (ch.userData && ch.userData.isJagTail) tamedJagTail = ch;
  });
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.27, 0.048, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.55 })
  );
  collar.position.set(0, 0.98, 0.74);
  collar.rotation.x = 0.35;
  tamedJag.add(collar);

  // Sela de couro, cinta, estribos e rédeas na Onça Domada para o Alyffer sentar firme!
  const saddleLeatherMat = new THREE.MeshStandardMaterial({ color: 0x5c3416, roughness: 0.78 });
  const saddleTrimMat = new THREE.MeshStandardMaterial({ color: 0x3b1f0b, roughness: 0.82 });
  const stirrupMetalMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.75, roughness: 0.25 });

  const saddleGroup = new THREE.Group();
  const saddlePad = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.09, 0.68), saddleLeatherMat);
  saddlePad.position.set(0, 1.21, -0.12);
  const saddlePommel = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.11, 0.12), saddleTrimMat);
  saddlePommel.position.set(0, 1.27, 0.18);
  const saddleCantle = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.13, 0.12), saddleTrimMat);
  saddleCantle.position.set(0, 1.28, -0.42);
  const cinchStrap = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.68, 0.13), saddleTrimMat);
  cinchStrap.position.set(0, 0.86, -0.12);
  saddleGroup.add(saddlePad, saddlePommel, saddleCantle, cinchStrap);

  [-0.41, 0.41].forEach((sx) => {
    const sideFlap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 0.44), saddleLeatherMat);
    sideFlap.position.set(sx, 1.04, -0.1);
    const stirrupStrap = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.06), saddleTrimMat);
    stirrupStrap.position.set(sx * 1.04, 0.76, -0.02);
    const stirrupBar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.14), stirrupMetalMat);
    stirrupBar.position.set(sx * 1.06, 0.58, -0.02);
    saddleGroup.add(sideFlap, stirrupStrap, stirrupBar);

    const rein = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.58), saddleTrimMat);
    rein.position.set(sx * 0.72, 1.26, 0.45);
    rein.rotation.x = -0.26;
    saddleGroup.add(rein);
  });
  tamedJag.add(saddleGroup);
  tamedJag.position.set(9.5, 0, -12.0);
  tamedJag.visible = false;
  exteriorGroup.add(tamedJag);
  tamedJaguarEntity = {
    mesh: tamedJag,
    legs: tamedJagLegs,
    tail: tamedJagTail,
    tagMesh: null,
    home: new THREE.Vector3(9.5, 0, -12.0),
    target: new THREE.Vector3(9.5, 0, -12.0),
    wait: 1.5,
    attackCd: 0,
  };

  // Professor Marcelo (professor normal de meia idade — camisa cinza e calça jeans, vende vaselina e luta contra onças!)
  const marceloYard = new THREE.Group();
  const mSkinY = new THREE.MeshStandardMaterial({ color: 0xdca580, roughness: 0.58 });
  const mShirtY = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.72 });
  const mShirtAccentY = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.78 });
  const mPantsY = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.82 });
  const mBootY = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.55 });
  const mHairY = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.85 });
  const mTorsoY = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.06, 0.48), mShirtY);
  mTorsoY.position.y = 1.42;
  mTorsoY.castShadow = true;
  const mPocketY = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.03), mShirtAccentY);
  mPocketY.position.set(0.22, 1.56, 0.255);
  const mBeltY = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.09, 0.5),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65 })
  );
  mBeltY.position.y = 0.89;
  marceloYard.add(mTorsoY, mPocketY, mBeltY);
  const mHeadY = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.66, 0.64), mSkinY);
  mHeadY.position.y = 2.36;
  mHeadY.castShadow = true;
  marceloYard.add(mHeadY);
  // Cabelo grisalho lateral/traseiro + topo calvo de professor de meia idade
  const mSideLY = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.42), mHairY);
  mSideLY.position.set(-0.33, 2.48, -0.08);
  const mSideRY = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.42), mHairY);
  mSideRY.position.set(0.33, 2.48, -0.08);
  const mBackHairY = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.1), mHairY);
  mBackHairY.position.set(0, 2.46, -0.29);
  const mShineY = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 })
  );
  mShineY.scale.set(1.15, 0.24, 1.15);
  mShineY.position.set(0.1, 2.7, 0.08);
  marceloYard.add(mSideLY, mSideRY, mBackHairY, mShineY);
  // Óculos quadrados do Marcelo!
  const mFrameMatY = new THREE.MeshStandardMaterial({ color: 0x09090b, metalness: 0.45, roughness: 0.35 });
  const mLensMatY = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    transparent: true,
    opacity: 0.45,
    metalness: 0.3,
    roughness: 0.15,
  });
  [-0.16, 0.16].forEach((gx) => {
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 0.05), mFrameMatY);
    topBar.position.set(gx, 2.47, 0.36);
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 0.05), mFrameMatY);
    botBar.position.set(gx, 2.27, 0.36);
    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.05), mFrameMatY);
    leftBar.position.set(gx - 0.105, 2.37, 0.36);
    const rightBar = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.05), mFrameMatY);
    rightBar.position.set(gx + 0.105, 2.37, 0.36);
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.17, 0.02), mLensMatY);
    lens.position.set(gx, 2.37, 0.355);
    marceloYard.add(topBar, botBar, leftBar, rightBar, lens);
  });
  const mBridgeY = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.035, 0.05), mFrameMatY);
  mBridgeY.position.set(0, 2.4, 0.36);
  const mTempleLY = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, 0.36), mFrameMatY);
  mTempleLY.position.set(-0.34, 2.4, 0.18);
  const mTempleRY = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, 0.36), mFrameMatY);
  mTempleRY.position.set(0.34, 2.4, 0.18);
  marceloYard.add(mBridgeY, mTempleLY, mTempleRY);
  const mLArmY = new THREE.Group();
  mLArmY.position.set(-0.58, 1.84, 0);
  const mLSleeveY = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.34, 0.25), mShirtY);
  mLSleeveY.position.y = -0.17;
  const mLArmMeshY = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.46, 0.22), mSkinY);
  mLArmMeshY.position.y = -0.55;
  mLArmMeshY.castShadow = true;
  mLArmY.add(mLSleeveY, mLArmMeshY);
  const mRArmY = new THREE.Group();
  mRArmY.position.set(0.58, 1.84, 0);
  const mRSleeveY = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.34, 0.25), mShirtY);
  mRSleeveY.position.y = -0.17;
  const mRArmMeshY = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.46, 0.22), mSkinY);
  mRArmMeshY.position.y = -0.55;
  mRArmMeshY.castShadow = true;
  mRArmY.add(mRSleeveY, mRArmMeshY);
  // Enxada / Bastão caça-onça do Marcelo
  const mClub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.06, 1.5, 8),
    new THREE.MeshStandardMaterial({ color: 0x7c4a21 })
  );
  mClub.rotation.x = Math.PI / 2;
  mClub.position.set(0, -0.68, 0.55);
  const mClubHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.36, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7, roughness: 0.3 })
  );
  mClubHead.position.set(0, -0.82, 1.25);
  mRArmY.add(mClub, mClubHead);
  marceloYard.add(mLArmY, mRArmY);
  const makeMarceloLeg = (sx) => {
    const lg = new THREE.Group();
    lg.position.set(sx * 0.22, 0.84, 0);
    const pant = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.68, 0.32), mPantsY);
    pant.position.y = -0.34;
    pant.castShadow = true;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.44), mBootY);
    boot.position.set(0, -0.74, 0.05);
    lg.add(pant, boot);
    return lg;
  };
  const mLLegY = makeMarceloLeg(-1);
  const mRLegY = makeMarceloLeg(1);
  marceloYard.add(mLLegY, mRLegY);
  marceloYard.position.set(-10.5, 0, -14.5);
  marceloYard.visible = false;
  exteriorGroup.add(marceloYard);
  marceloYardEntity = {
    mesh: marceloYard,
    lArm: mLArmY,
    rArm: mRArmY,
    lLeg: mLLegY,
    rLeg: mRLegY,
    home: new THREE.Vector3(-10.5, 0, -14.5),
    target: new THREE.Vector3(-10.5, 0, -14.5),
    wait: 1.2,
    attackCd: 0,
    swingTimer: 0,
  };

  // Trees around the yard & distant countryside — Reformuladas (raízes, galhos, copa cheia em 2 tons & pétalas no chão!)
  const sharedBarkMat = new THREE.MeshStandardMaterial({
    map: createWoodPlankTexture("#6b4226", "#3d2312", 1, 2),
    roughness: 0.92,
  });
  const sharedLeafDark = new THREE.MeshStandardMaterial({ color: 0x1e5e26, roughness: 0.88 });
  const sharedLeafBright = new THREE.MeshStandardMaterial({ color: 0x3b8c3e, roughness: 0.84 });
  const sharedIpeDeep = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.84 });
  const sharedIpeBright = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.8 });

  function addTree(x, z, scale = 1, type = "round") {
    const tree = new THREE.Group();
    tree.position.set(x, 0, z);
    tree.scale.setScalar(scale);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.46, 2.9, 9), sharedBarkMat);
    trunk.position.y = 1.45;
    trunk.castShadow = true;
    tree.add(trunk);

    // Raízes na base + 2 galhos bifurcados
    for (let r = 0; r < 3; r++) {
      const ang = (r / 3) * Math.PI * 2 + x * 0.1;
      const root = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.62), sharedBarkMat);
      root.position.set(Math.cos(ang) * 0.34, 0.14, Math.sin(ang) * 0.34);
      root.rotation.y = -ang;
      root.rotation.x = 0.45;
      tree.add(root);
    }
    const br1 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 1.35, 6), sharedBarkMat);
    br1.position.set(0.45, 2.75, 0.25);
    br1.rotation.z = -0.58;
    const br2 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 1.25, 6), sharedBarkMat);
    br2.position.set(-0.42, 2.65, -0.2);
    br2.rotation.z = 0.55;
    tree.add(br1, br2);

    const isIpe = type === "ipe";
    const matA = isIpe ? sharedIpeDeep : sharedLeafDark;
    const matB = isIpe ? sharedIpeBright : sharedLeafBright;

    const cMain = new THREE.Mesh(new THREE.DodecahedronGeometry(1.82, 1), matA);
    cMain.position.set(0, 3.7, 0);
    cMain.scale.set(1.12, 0.92, 1.08);
    cMain.castShadow = true;

    const cSide1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.28, 1), matB);
    cSide1.position.set(0.95, 4.15, 0.48);
    cSide1.castShadow = true;

    const cSide2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.18, 1), matA);
    cSide2.position.set(-0.92, 3.85, -0.45);
    cSide2.castShadow = true;

    const cTop = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 1), matB);
    cTop.position.set(-0.15, 4.82, 0.15);
    cTop.castShadow = true;

    tree.add(cMain, cSide1, cSide2, cTop);

    // Pétalas amarelas caídas sob os Ipês!
    if (isIpe) {
      const petalRing = new THREE.Mesh(
        new THREE.CircleGeometry(1.85, 14),
        new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.34 })
      );
      petalRing.rotation.x = -Math.PI / 2;
      petalRing.position.y = 0.028;
      tree.add(petalRing);
    }

    exteriorGroup.add(tree);
    const trunkHit = Math.max(0.85, 0.82 * scale);
    addObstacleBox(x, z, trunkHit, trunkHit);
  }

  [
    [-12.5, -26.2, 1.15, "round"],
    [35.5, -35.5, 1.3, "ipe"],
    [32.0, 34.5, 1.15, "ipe"],
    [-36.0, -36.0, 1.45, "round"],
    [-58.5, 6.0, 1.5, "ipe"],
    [44.0, -35.5, 1.35, "round"],
    [72.0, 8.0, 1.35, "round"],
    [-26.0, 38.0, 1.3, "round"],
    [38.0, 39.0, 1.3, "ipe"],
    [-60.0, -16.0, 1.6, "round"],
    [62.5, -25.0, 1.45, "round"],
    [-46.0, 39.0, 1.35, "round"],
    [57.5, -26.5, 1.25, "ipe"],
    [-10.0, 38.0, 1.2, "round"],
    [73.0, -18.0, 1.4, "ipe"],
  ].forEach(([x, z, s, t]) => addTree(x, z, s, t));

  // ===================== VEGETAÇÃO, MATOS, FLORES & PEDRAS (INSTANCEDMESH — ALTO FPS!) =====================
  {
    let seed = 20261126;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const isClearForProp = (x, z, pad = 1.6) => {
      // Checa TODAS as estradas, pátios de pedra, lampiões, mesas, carroças e estruturas registradas!
      for (let ri = 0; ri < farmClearRects.length; ri++) {
        const r = farmClearRects[ri];
        if (x > r.minX - pad * 0.65 && x < r.maxX + pad * 0.65 && z > r.minZ - pad * 0.65 && z < r.maxZ + pad * 0.65) {
          return false;
        }
      }
      // Checa TODAS as cercas do sítio, expansões e currais (ZERO arbusto ou pedra atravessando cerca!)
      for (let fi = 0; fi < farmFenceRects.length; fi++) {
        const f = farmFenceRects[fi];
        if (x > f.minX - pad * 0.45 && x < f.maxX + pad * 0.45 && z > f.minZ - pad * 0.45 && z < f.maxZ + pad * 0.45) {
          return false;
        }
      }
      // Horta principal + hortas das expansões
      if (x > -11.5 - pad && x < 10.5 + pad && z > -9.5 - pad && z < 9.5 + pad) return false;
      if (x > -51.5 - pad && x < -35.5 + pad && z > -8.5 - pad && z < 8.5 + pad) return false;
      if (x > 35.5 - pad && x < 51.5 + pad && z > -8.5 - pad && z < 8.5 + pad) return false;
      // Casa e varanda
      if (x > -9.5 - pad && x < 9.5 + pad && z > -26.5 - pad && z < -10.0 + pad) return false;
      // Estrada do Garcia, recuo do ponto 402 e trilha do lago
      if (z > 42.5 - pad && z < 51.0 + pad) return false;
      if (x > 13.5 - pad && x < 33.5 + pad && z > 37.0 - pad && z < 45.0 + pad) return false;
      if (x > 52.8 - pad && x < 58.6 + pad && z > -14.0 && z < 47.0) return false;
      // Caminhos internos da fazenda
      if (x > 9.4 - pad && x < 15.6 + pad && z > -12.5 && z < 47.0) return false;
      if (x > -18.5 && x < 22.5 && z > -13.4 - pad && z < -9.6 + pad) return false;
      if (x > -15.0 - pad && x < -11.4 + pad && z > -12.0 && z < 14.0) return false;
      if (x > -18.0 && x < 13.5 && z > 11.4 - pad && z < 14.6 + pad) return false;
      // Estações, pátios de pedra, praças das expansões e construções (zero mato nascendo em cima!)
      if (x > -21.2 - pad && x < -14.8 + pad && z > -5.5 - pad && z < 9.5 + pad) return false;  // Pátio Poço + Baú
      if (x > 17.5 - pad && x < 31.8 + pad && z > 15.0 - pad && z < 28.0 + pad) return false;   // Largo da Entrada (SE)
      if (x > -52.0 - pad && x < -35.5 + pad && z > 8.5 - pad && z < 28.0 + pad) return false;  // Praça Estufa + Queijaria
      if (x > -51.5 - pad && x < -35.5 + pad && z > -26.0 - pad && z < -9.5 + pad) return false;// Celeiro + Silo + Moinho
      if (x > 35.5 - pad && x < 52.0 + pad && z > -26.0 - pad && z < -8.0 + pad) return false;  // Área Churrasco + Deck Pesca
      if (x > 35.5 - pad && x < 52.0 + pad && z > 11.5 - pad && z < 27.5 + pad) return false;   // Praça da Feirinha
      if (Math.hypot(x - -24.0, z - -21.0) < 4.2 + pad) return false;
      if (Math.hypot(x - 21.5, z - -16.5) < 5.0 + pad) return false;
      if (Math.hypot(x - 28.8, z - -22.2) < 3.2 + pad) return false;
      if (Math.abs(z - -11.5) < 2.2 + pad && x > -52 && x < 52) return false;
      if (Math.abs(z - 13.0) < 2.2 + pad && x > -52 && x < 52) return false;
      // Lago e margem seca do lanche do Jessy
      if (Math.hypot(x - 62.0, z - -10.0) < 9.8 + pad) return false;
      // Evita interior central dos currais (mantém animais livres)
      if (x > 18.0 && x < 31.0 && z > -3.5 && z < 11.0) return false;
      if (x > -31.0 && x < -18.0 && z > 14.5 && z < 27.0) return false;
      if (x > -12.5 && x < 6.0 && z > 16.0 && z < 27.0) return false;
      // Evita sobrepor cercas principais
      if (Math.abs(z - 30) < 1.2 || Math.abs(z + 30) < 1.2) return false;
      if (Math.abs(x - 34) < 1.2 || Math.abs(x + 34) < 1.2) return false;
      if (Math.abs(x - 54) < 1.2 || Math.abs(x + 54) < 1.2) return false;
      return true;
    };

    const dummy = new THREE.Object3D();

    // 1) Tufos de Mato / Capim (280 tufos espalhados na fazenda e fora dela — 2 lâminas cruzadas)
    const grassSpots = [];
    for (let tries = 0; tries < 950 && grassSpots.length < 280; tries++) {
      const gx = -64 + rand() * 140;
      const gz = -35 + rand() * 82;
      if (!isClearForProp(gx, gz, 0.7)) continue;
      grassSpots.push({ x: gx, z: gz, s: 0.7 + rand() * 0.85, r: rand() * Math.PI });
    }
    const grassGeo = new THREE.ConeGeometry(0.18, 0.52, 4);
    const grassMat1 = new THREE.MeshStandardMaterial({ color: 0x3f8f34, roughness: 0.92 });
    const grassMat2 = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.9 });
    const grassInst1 = new THREE.InstancedMesh(grassGeo, grassMat1, grassSpots.length * 2);
    const grassInst2 = new THREE.InstancedMesh(grassGeo, grassMat2, grassSpots.length);
    grassInst1.receiveShadow = true;
    grassInst2.receiveShadow = true;
    let gi1 = 0;
    for (let i = 0; i < grassSpots.length; i++) {
      const g = grassSpots[i];
      dummy.position.set(g.x, 0.22 * g.s, g.z);
      dummy.rotation.set(0.18, g.r, 0.14);
      dummy.scale.set(g.s, g.s, g.s);
      dummy.updateMatrix();
      grassInst1.setMatrixAt(gi1++, dummy.matrix);

      dummy.position.set(g.x + 0.14 * g.s, 0.19 * g.s, g.z - 0.1 * g.s);
      dummy.rotation.set(-0.2, g.r + 1.8, -0.15);
      dummy.scale.set(g.s * 0.85, g.s * 0.88, g.s * 0.85);
      dummy.updateMatrix();
      grassInst1.setMatrixAt(gi1++, dummy.matrix);

      dummy.position.set(g.x - 0.12 * g.s, 0.18 * g.s, g.z + 0.12 * g.s);
      dummy.rotation.set(0.15, g.r + 3.4, -0.22);
      dummy.scale.set(g.s * 0.82, g.s * 0.78, g.s * 0.82);
      dummy.updateMatrix();
      grassInst2.setMatrixAt(i, dummy.matrix);
    }
    grassInst1.instanceMatrix.needsUpdate = true;
    grassInst2.instanceMatrix.needsUpdate = true;
    exteriorGroup.add(grassInst1, grassInst2);

    // 2) Arbustos / Moitas rurais (~10% menos arbustos: 55 no total)
    const bushSpots = [];
    [
      [-32.0, -28.0, 1.15], [-32.2, -10.0, 1.0], [-20.0, -28.2, 1.1], [18.0, -28.0, 1.2],
      [32.0, -27.5, 1.15], [32.0, 27.0, 1.1], [-32.0, 28.0, 1.05],
      [36.5, 33.5, 1.25], [-16.0, 34.5, 1.3], [49.0, 35.0, 1.3],
      [51.5, -26.0, 1.25], [69.0, -21.0, 1.35], [72.5, -4.0, 1.3], [67.0, 2.0, 1.25],
      [-57.0, -26.0, 1.35], [-58.5, 22.0, 1.3],
    ].forEach(([bx, bz, bs]) => {
      if (isClearForProp(bx, bz, 1.9)) {
        bushSpots.push({ x: bx, z: bz, s: bs, r: rand() * Math.PI * 2 });
      }
    });
    for (let tries = 0; tries < 750 && bushSpots.length < 50; tries++) {
      const bx = -64 + rand() * 138;
      const bz = -34 + rand() * 80;
      if (!isClearForProp(bx, bz, 1.9)) continue;
      bushSpots.push({ x: bx, z: bz, s: 0.85 + rand() * 0.6, r: rand() * Math.PI * 2 });
    }
    const bushGeo = new THREE.DodecahedronGeometry(0.68, 1);
    const bushMatDark = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.88 });
    const bushMatLight = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.85 });
    const bushInst1 = new THREE.InstancedMesh(bushGeo, bushMatDark, bushSpots.length);
    const bushInst2 = new THREE.InstancedMesh(bushGeo, bushMatLight, bushSpots.length);
    bushInst1.castShadow = true;
    bushInst1.receiveShadow = true;
    bushInst2.castShadow = true;
    for (let i = 0; i < bushSpots.length; i++) {
      const b = bushSpots[i];
      dummy.position.set(b.x, 0.42 * b.s, b.z);
      dummy.rotation.set(0, b.r, 0);
      dummy.scale.set(1.25 * b.s, 0.78 * b.s, 1.15 * b.s);
      dummy.updateMatrix();
      bushInst1.setMatrixAt(i, dummy.matrix);

      dummy.position.set(b.x + Math.cos(b.r) * 0.34 * b.s, 0.52 * b.s, b.z + Math.sin(b.r) * 0.34 * b.s);
      dummy.rotation.set(0.2, b.r + 1.1, 0);
      dummy.scale.set(0.85 * b.s, 0.68 * b.s, 0.85 * b.s);
      dummy.updateMatrix();
      bushInst2.setMatrixAt(i, dummy.matrix);
    }
    bushInst1.instanceMatrix.needsUpdate = true;
    bushInst2.instanceMatrix.needsUpdate = true;
    exteriorGroup.add(bushInst1, bushInst2);

    // 3) Flores silvestres coloridas no gramado (amarelas, brancas e lilás — 96 flores em 3 InstancedMeshes!)
    const flowerGeo = new THREE.DodecahedronGeometry(0.11, 0);
    const flowerColors = [0xfef08a, 0xf8fafc, 0xd8b4fe];
    flowerColors.forEach((hex) => {
      const fSpots = [];
      for (let tries = 0; tries < 260 && fSpots.length < 32; tries++) {
        const fx = -60 + rand() * 132;
        const fz = -32 + rand() * 76;
        if (!isClearForProp(fx, fz, 0.8)) continue;
        fSpots.push({ x: fx, z: fz, s: 0.75 + rand() * 0.65 });
      }
      const fInst = new THREE.InstancedMesh(flowerGeo, new THREE.MeshStandardMaterial({ color: hex, roughness: 0.7 }), fSpots.length);
      for (let i = 0; i < fSpots.length; i++) {
        const f = fSpots[i];
        dummy.position.set(f.x, 0.14 * f.s, f.z);
        dummy.rotation.set(0, rand() * Math.PI, 0);
        dummy.scale.set(f.s, f.s * 0.75, f.s);
        dummy.updateMatrix();
        fInst.setMatrixAt(i, dummy.matrix);
      }
      fInst.instanceMatrix.needsUpdate = true;
      exteriorGroup.add(fInst);
    });

    // 4) Pedras espalhadas (~10% menos pedras: 48 pequenas/médias + 7 rochas grandes)
    const rockGeo = new THREE.DodecahedronGeometry(0.45, 0);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 });
    const rockSpots = [];
    for (let tries = 0; tries < 400 && rockSpots.length < 48; tries++) {
      const rx = -64 + rand() * 138;
      const rz = -35 + rand() * 82;
      if (!isClearForProp(rx, rz, 1.2)) continue;
      rockSpots.push({ x: rx, z: rz, s: 0.45 + rand() * 0.85, r: rand() * Math.PI * 2 });
    }
    const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, rockSpots.length);
    rockInst.castShadow = true;
    rockInst.receiveShadow = true;
    for (let i = 0; i < rockSpots.length; i++) {
      const rk = rockSpots[i];
      dummy.position.set(rk.x, 0.16 * rk.s, rk.z);
      dummy.rotation.set(rand() * 0.5, rk.r, rand() * 0.5);
      dummy.scale.set(1.25 * rk.s, 0.62 * rk.s, 1.0 * rk.s);
      dummy.updateMatrix();
      rockInst.setMatrixAt(i, dummy.matrix);
      if (rk.s >= 0.85) {
        const sTop = Number((0.4 * rk.s).toFixed(2));
        addObstacleBox(rk.x, rk.z, 0.82 * rk.s, 0.72 * rk.s, obstacles, {
          standableTopY: sTop,
          hitHeight: sTop,
          noBulletBlock: true,
        });
      }
    }
    rockInst.instanceMatrix.needsUpdate = true;
    exteriorGroup.add(rockInst);

    // Rochas grandes com colisor nos campos externos e arredores do lago
    const boulderMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.95 });
    [
      [-42.0, 35.5, 1.55],
      [-58.0, -3.5, 1.75],
      [44.5, 36.5, 1.5],
      [71.5, -2.0, 1.65],
      [68.5, -22.5, 1.7],
      [-24.0, -34.0, 1.6],
      [46.0, -33.5, 1.65],
    ].forEach(([bx, bz, bs]) => {
      const boulder = new THREE.Mesh(rockGeo, boulderMat);
      boulder.position.set(bx, 0.36 * bs, bz);
      boulder.scale.set(1.35 * bs, 0.82 * bs, 1.15 * bs);
      boulder.rotation.y = (bx + bz) * 0.3;
      boulder.castShadow = true;
      boulder.receiveShadow = true;
      exteriorGroup.add(boulder);
      const bTop = Number((0.72 * bs).toFixed(2));
      addObstacleBox(bx, bz, 0.98 * bs, 0.88 * bs, obstacles, {
        standableTopY: bTop,
        hitHeight: bTop,
      });
    });
  }

  // Fluffy drifting clouds
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.88 });
  for (let i = 0; i < 10; i++) {
    const cGroup = new THREE.Group();
    for (let j = 0; j < 3; j++) {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6 + (j % 2), 1), cloudMat);
      puff.position.set((j - 1) * 2.5, (j % 2) * 0.7, 0);
      puff.scale.set(1.3, 0.65, 1.0);
      cGroup.add(puff);
    }
    cGroup.position.set((Math.random() - 0.5) * 140, 28 + Math.random() * 12, (Math.random() - 0.5) * 120);
    exteriorGroup.add(cGroup);
    clouds.push({ mesh: cGroup, speed: 0.8 + Math.random() * 0.7 });
  }

  // Backyard Chickens são inicializadas após farm.js carregar (em loop.js / loadSavedGame / resetToNewFarm)

  // Sistema de Irrigação Automática 3D (Aspersores nos cruzamentos da horta — visível após compra na Loja!)
  sprinklerGroup = new THREE.Group();
  sprinklerGroup.visible = false;
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.4, roughness: 0.35 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.65, roughness: 0.3 });
  const spBaseGeo = new THREE.CylinderGeometry(0.22, 0.26, 0.14, 10);
  const spRiserGeo = new THREE.CylinderGeometry(0.06, 0.07, 0.56, 8);
  const spCapGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.08, 10);
  const spBar1Geo = new THREE.BoxGeometry(0.54, 0.045, 0.05);
  const spBar2Geo = new THREE.BoxGeometry(0.05, 0.045, 0.54);
  [
    [-6.7, -4.95, 0], [-0.5, -4.95, 0], [5.7, -4.95, 0],
    [-6.7, 4.35, 0], [-0.5, 4.35, 0], [5.7, 4.35, 0],
    [-47.35, -3.85, 1], [-44.05, -3.85, 1], [-47.35, 2.75, 1], [-44.05, 2.75, 1],
    [41.15, -3.85, 2], [44.45, -3.85, 2], [41.15, 2.75, 2], [44.45, 2.75, 2],
  ].forEach(([sx, sz, landReq]) => {
    const sp = new THREE.Group();
    sp.position.set(sx, 0, sz);
    sp.visible = landReq === 0;
    const base = new THREE.Mesh(spBaseGeo, pipeMat);
    base.position.y = 0.07;
    const riser = new THREE.Mesh(spRiserGeo, pipeMat);
    riser.position.y = 0.36;
    const head = new THREE.Group();
    head.position.y = 0.66;
    head.add(new THREE.Mesh(spCapGeo, brassMat), new THREE.Mesh(spBar1Geo, brassMat), new THREE.Mesh(spBar2Geo, brassMat));
    sp.add(base, riser, head);
    sprinklerGroup.add(sp);
    sprinklerHeads.push({ mesh: sp, head, x: sx, z: sz, landReq });
  });
  exteriorGroup.add(sprinklerGroup);

  // Fireflies for dusk/night atmosphere
  for (let i = 0; i < 24; i++) {
    const ff = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0 })
    );
    ff.position.set((Math.random() - 0.5) * 38, 0.8 + Math.random() * 2.5, (Math.random() - 0.5) * 34);
    exteriorGroup.add(ff);
    fireflies.push({
      mesh: ff,
      base: ff.position.clone(),
      phase: Math.random() * Math.PI * 2,
    });
  }
}
buildCountrysideEnvironment();



// ============================================================================
// FLORESTA NEGRA & OBSCURA (ESCONDIDA ATRÁS DAS MONTANHAS: x = -224..-140, z = 6..88)
// Acesso pelo desfiladeiro rochoso no final da Estrada do Garcia (x = -104..-142, z = 47)
// Mobs Demônios Fortes: Cleides (580 HP) & Abelhas Rainhas (720 HP)
// ============================================================================
const DARK_FOREST_BOUNDS = { minX: -332, maxX: -140, minZ: -8, maxZ: 102 };
const wildWestJaguars = [];
const darkForestMobs = [];
const darkForestEmbers = [];
const darkForestProjectiles = [];

function drawDarkForestMobTagCanvas(mob) {
  if (!mob || !mob.tagCanvas || !mob.tagTex) return;
  const c = mob.tagCanvas;
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.fillStyle = "rgba(12, 4, 14, 0.90)";
  ctx.fillRect(6, 4, c.width - 12, c.height - 8);
  const borderCol = mob.kind === "abelha_rainha" ? "#f59e0b" : "#ef4444";
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 3;
  ctx.strokeRect(6, 4, c.width - 12, c.height - 8);
  ctx.fillStyle = mob.kind === "abelha_rainha" ? "#fde68a" : "#fca5a5";
  ctx.font = "900 18px sans-serif";
  ctx.textAlign = "center";
  const label = mob.kind === "abelha_rainha" ? "👑🐝 ABELHA RAINHA" : "😈 CLEIDE";
  ctx.fillText(label, c.width / 2, 26);

  // Barra de vida
  const bx = 22, by = 36, bw = c.width - 44, bh = 14;
  ctx.fillStyle = "#1f1024";
  ctx.fillRect(bx, by, bw, bh);
  const pct = Math.max(0, Math.min(1, (mob.hp || 0) / (mob.maxHp || 1)));
  ctx.fillStyle = mob.kind === "abelha_rainha" ? "#f59e0b" : "#dc2626";
  ctx.fillRect(bx, by, Math.round(bw * pct), bh);
  ctx.strokeStyle = "rgba(255,255,255,0.28)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(bx, by, bw, bh);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 11px sans-serif";
  ctx.fillText(`${Math.ceil(mob.hp)} / ${mob.maxHp} HP`, c.width / 2, by + 11);
  mob.tagTex.needsUpdate = true;
}

(function buildDarkForest() {
  const dfGroup = new THREE.Group();
  exteriorGroup.add(dfGroup);

  const darkSoilMat = new THREE.MeshStandardMaterial({ color: 0x09060e, roughness: 0.98 });
  const darkPathMat = new THREE.MeshStandardMaterial({ color: 0x15101d, roughness: 0.96 });
  const barkDarkMat = new THREE.MeshStandardMaterial({ color: 0x110e16, roughness: 0.95 });
  const canopyBlackMat = new THREE.MeshStandardMaterial({ color: 0x080a0f, roughness: 0.92, flatShading: true });
  const canopyIndigoMat = new THREE.MeshStandardMaterial({ color: 0x130c22, roughness: 0.92, flatShading: true });
  // Textura estilizada de paredão de pedra com rachaduras e camadas geológicas
  function createCliffTexture(baseHex, strataHex, crackHex) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 22) {
      ctx.fillStyle = strataHex;
      ctx.globalAlpha = 0.22 + ((y * 7) % 10) * 0.025;
      ctx.fillRect(0, y, 256, 8 + (y % 7));
    }
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = crackHex;
    ctx.lineWidth = 2.5;
    for (let k = 0; k < 14; k++) {
      const sx = (k * 43) % 240;
      const sy = (k * 67) % 230;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 18, sy + 24);
      ctx.lineTo(sx + 8, sy + 48);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }
  const cliffOuterMat = new THREE.MeshStandardMaterial({
    map: createCliffTexture("#464d56", "#2f353d", "#1c2026"),
    roughness: 0.94,
    flatShading: true,
  });
  const cliffInnerMat = new THREE.MeshStandardMaterial({
    map: createCliffTexture("#23202e", "#16121f", "#0b0812"),
    roughness: 0.95,
    flatShading: true,
  });
  const cliffMossMat = new THREE.MeshStandardMaterial({ color: 0x264428, roughness: 0.92, flatShading: true });
  const cliffDarkMossMat = new THREE.MeshStandardMaterial({ color: 0x16241f, roughness: 0.94, flatShading: true });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x1c1926, roughness: 0.92, flatShading: true });
  const crimsonGlowMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.5, roughness: 0.28 });
  const violetGlowMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x9333ea, emissiveIntensity: 1.45, roughness: 0.28 });

  // Desfiladeiro rochoso estilizado (paredões angulares em camadas com musgo e pedras na base — SEM bolonas e SEM placa!)
  const canyonClusters = [
    [-104, 38.6, 8.2, false, 0.3], [-114, 39.2, 10.4, false, 1.1], [-125, 39.4, 12.2, true, 2.0], [-135, 38.8, 11.4, true, 2.8],
    [-104, 55.4, 8.2, false, 0.8], [-114, 54.8, 10.4, false, 1.7], [-125, 54.6, 12.2, true, 2.5], [-135, 55.2, 11.4, true, 3.3],
  ];
  canyonClusters.forEach(([cx, cz, ch, isDark, rotSeed], ci) => {
    const cg = new THREE.Group();
    cg.position.set(cx, 0, cz);
    const rockM = isDark ? cliffInnerMat : cliffOuterMat;
    const mossM = isDark ? cliffDarkMossMat : cliffMossMat;
    const towardRoad = cz < 47 ? 1 : -1;

    // Pilar principal facetado (penhasco angular em vez de bola)
    const mainSpire = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 4.4, ch, 6), rockM);
    mainSpire.position.set(0, ch * 0.5, 0);
    mainSpire.rotation.y = rotSeed;
    mainSpire.rotation.z = ((ci % 2) * 2 - 1) * 0.05;
    mainSpire.castShadow = true;
    mainSpire.receiveShadow = true;
    cg.add(mainSpire);

    // Topo inclinado de musgo/grama escura no penhasco
    const cap = new THREE.Mesh(new THREE.ConeGeometry(2.45, 1.35, 6), mossM);
    cap.position.set(0, ch + 0.55, 0);
    cap.rotation.y = rotSeed;
    cg.add(cap);

    // Contraforte rochoso lateral escalonado (dá silhueta de cânion real!)
    const ledgeH = ch * 0.58;
    const ledge = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 3.2, ledgeH, 5), rockM);
    ledge.position.set(2.3, ledgeH * 0.5, towardRoad * 1.45);
    ledge.rotation.y = rotSeed + 0.8;
    ledge.castShadow = true;
    const ledgeCap = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.65, 0.42, 5), mossM);
    ledgeCap.position.set(2.3, ledgeH + 0.16, towardRoad * 1.45);
    ledgeCap.rotation.y = rotSeed + 0.8;
    cg.add(ledge, ledgeCap);

    // Espigão rochoso traseiro pontudo
    const spire2H = ch * 0.78;
    const spire2 = new THREE.Mesh(new THREE.ConeGeometry(2.8, spire2H, 5), rockM);
    spire2.position.set(-2.2, spire2H * 0.48, -towardRoad * 1.6);
    spire2.rotation.y = rotSeed + 1.5;
    cg.add(spire2);

    // Pedras angulares pequenas na base junto à estrada (detail = 0 = facetado!)
    for (let b = 0; b < 3; b++) {
      const br = 0.65 + (b % 2) * 0.42;
      const bld = new THREE.Mesh(new THREE.DodecahedronGeometry(br, 0), rockM);
      bld.position.set((b - 1) * 2.1, br * 0.55, towardRoad * (2.6 + (b % 2) * 0.6));
      bld.scale.set(1.25, 0.72, 1.0);
      bld.rotation.set(b * 0.7, rotSeed + b, b * 0.4);
      cg.add(bld);
    }

    // Pinheiro seco/sombrio no alto de alguns penhascos
    if (ci % 2 === 1) {
      const pTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 2.2, 5), barkDarkMat);
      pTrunk.position.set(0.3, ch + 1.2, -towardRoad * 0.4);
      const pCone1 = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.5, 6), isDark ? canopyBlackMat : mossM);
      pCone1.position.set(0.3, ch + 2.7, -towardRoad * 0.4);
      const pCone2 = new THREE.Mesh(new THREE.ConeGeometry(0.82, 2.0, 6), isDark ? canopyIndigoMat : mossM);
      pCone2.position.set(0.3, ch + 4.0, -towardRoad * 0.4);
      cg.add(pTrunk, pCone1, pCone2);
    }

    dfGroup.add(cg);
    // Hitboxes sólidas cobrindo o pilar principal, o contraforte lateral e o espigão traseiro!
    addObstacleBox(cx, cz, 8.2, 7.6, obstacles, { hitHeight: ch + 2 });
    addObstacleBox(cx + 2.3, cz + towardRoad * 1.45, 5.6, 5.4, obstacles, { hitHeight: ledgeH + 2 });
    addObstacleBox(cx - 2.2, cz - towardRoad * 1.6, 5.2, 5.2, obstacles, { hitHeight: spire2H + 2 });
  });

  // === MATA OESTE, NORTE & ÁREAS PAGAS BLOQUEADAS (USANDO O MESMO MODELO NATIVO DE ÁRVORES DO SÍTIO!) ===
  window.lockedWestWildGroup = new THREE.Group();
  window.lockedEastWildGroup = new THREE.Group();
  exteriorGroup.add(window.lockedWestWildGroup, window.lockedEastWildGroup);

  (function buildWesternWilderness() {
    const wwGroup = new THREE.Group();
    exteriorGroup.add(wwGroup);

    // Mesmos materiais e modelo 100% nativo das árvores, arbustos e pedras do sítio (ZERO árvore com modelo estranho!)
    const nBarkMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.92 });
    const nLeafDark = new THREE.MeshStandardMaterial({ color: 0x3b8c47, roughness: 0.85 });
    const nLeafBright = new THREE.MeshStandardMaterial({ color: 0x6abf69, roughness: 0.84 });
    const nIpeDeep = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.82 });
    const nIpeBright = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.8 });
    const nBushMat1 = new THREE.MeshStandardMaterial({ color: 0x4ead68, roughness: 0.88 });
    const nBushMat2 = new THREE.MeshStandardMaterial({ color: 0x358c52, roughness: 0.9 });
    const nRockMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9 });
    const nLogMat = new THREE.MeshStandardMaterial({ color: 0x5c3a1e, roughness: 0.94 });

    // Geometrias compartilhadas (zero alocação duplicada = muito mais FPS!)
    const gTrunk = new THREE.CylinderGeometry(0.28, 0.46, 2.9, 7);
    const gCanopyMain = new THREE.DodecahedronGeometry(1.82, 1);
    const gCanopySide = new THREE.DodecahedronGeometry(1.24, 1);
    const gCanopyTop = new THREE.DodecahedronGeometry(1.04, 1);
    const gBush1 = new THREE.DodecahedronGeometry(0.62, 1);
    const gBush2 = new THREE.DodecahedronGeometry(0.44, 1);
    const gRock = new THREE.DodecahedronGeometry(0.58, 0);

    function makeNativeTree(x, z, scale = 1.0, isIpe = false) {
      const tree = new THREE.Group();
      tree.position.set(x, 0, z);
      tree.scale.setScalar(scale);
      const trunk = new THREE.Mesh(gTrunk, nBarkMat);
      trunk.position.y = 1.45;
      trunk.castShadow = true;
      tree.add(trunk);

      const matA = isIpe ? nIpeDeep : nLeafDark;
      const matB = isIpe ? nIpeBright : nLeafBright;
      const cMain = new THREE.Mesh(gCanopyMain, matA);
      cMain.position.set(0, 3.7, 0); cMain.scale.set(1.12, 0.92, 1.08);
      cMain.castShadow = true;
      const cSide1 = new THREE.Mesh(gCanopySide, matB);
      cSide1.position.set(0.95, 4.15, 0.48);
      const cSide2 = new THREE.Mesh(gCanopySide, matA);
      cSide2.position.set(-0.92, 3.85, -0.45);
      const cTop = new THREE.Mesh(gCanopyTop, matB);
      cTop.position.set(-0.15, 4.82, 0.15);
      tree.add(cMain, cSide1, cSide2, cTop);
      return tree;
    }

    function makeNativeBush(x, z, scale = 1.0, idx = 0) {
      const bg = new THREE.Group();
      bg.position.set(x, 0, z);
      bg.scale.setScalar(scale);
      const b1 = new THREE.Mesh(gBush1, idx % 2 === 0 ? nBushMat1 : nBushMat2);
      b1.position.y = 0.36; b1.scale.set(1.22, 0.78, 1.12);
      const b2 = new THREE.Mesh(gBush2, nBushMat2);
      b2.position.set(0.42, 0.28, 0.2);
      bg.add(b1, b2);
      return bg;
    }

    function makeNativeRock(x, z, scale = 1.0, rot = 0) {
      const rk = new THREE.Mesh(gRock, nRockMat);
      rk.position.set(x, 0.28 * scale, z);
      rk.scale.set(1.3 * scale, 0.68 * scale, 1.05 * scale);
      rk.rotation.set(rot * 0.3, rot, rot * 0.2);
      return rk;
    }

    let wSeed = 4219;
    const wRand = () => { wSeed = (wSeed * 16807) % 2147483647; return (wSeed - 1) / 2147483646; };

    // Helper de espaçamento uniforme (evita aglomeração em um canto e vazios em outro!)
    const placedTrees = [];
    const placedProps = [];
    function canPlace(list, x, z, minD) {
      for (let k = 0; k < list.length; k++) {
        if (Math.hypot(x - list[k][0], z - list[k][1]) < minD) return false;
      }
      return true;
    }
    function scatterZone(group, cfg) {
      const { xMin, xMax, zMin, zMax, trees, bushes, rocks, logs, treeDist, propDist, filterFn, obsOpts } = cfg;
      let tCount = 0;
      for (let tries = 0; tries < trees * 18 && tCount < trees; tries++) {
        const x = xMin + wRand() * (xMax - xMin);
        const z = zMin + wRand() * (zMax - zMin);
        if (filterFn && !filterFn(x, z)) continue;
        if (!canPlace(placedTrees, x, z, treeDist)) continue;
        placedTrees.push([x, z]);
        const s = 0.92 + wRand() * 0.45;
        group.add(makeNativeTree(x, z, s, tCount % 5 === 0));
        addObstacleBox(x, z, Math.max(0.85, 0.82 * s), Math.max(0.85, 0.82 * s), obstacles, {
          hitHeight: 3.2 * s,
          ...(obsOpts || {}),
        });
        tCount++;
      }
      let bCount = 0;
      for (let tries = 0; tries < bushes * 14 && bCount < bushes; tries++) {
        const x = xMin + wRand() * (xMax - xMin);
        const z = zMin + wRand() * (zMax - zMin);
        if (filterFn && !filterFn(x, z)) continue;
        if (!canPlace(placedTrees, x, z, 3.2) || !canPlace(placedProps, x, z, propDist)) continue;
        placedProps.push([x, z]);
        group.add(makeNativeBush(x, z, 0.82 + wRand() * 0.42, bCount));
        bCount++;
      }
      let rCount = 0;
      for (let tries = 0; tries < rocks * 14 && rCount < rocks; tries++) {
        const x = xMin + wRand() * (xMax - xMin);
        const z = zMin + wRand() * (zMax - zMin);
        if (filterFn && !filterFn(x, z)) continue;
        if (!canPlace(placedTrees, x, z, 3.0) || !canPlace(placedProps, x, z, propDist)) continue;
        placedProps.push([x, z]);
        group.add(makeNativeRock(x, z, 0.78 + wRand() * 0.48, wRand() * 6));
        rCount++;
      }
      let lCount = 0;
      for (let tries = 0; tries < (logs || 0) * 14 && lCount < (logs || 0); tries++) {
        const x = xMin + wRand() * (xMax - xMin);
        const z = zMin + wRand() * (zMax - zMin);
        if (filterFn && !filterFn(x, z)) continue;
        if (!canPlace(placedTrees, x, z, 4.0) || !canPlace(placedProps, x, z, propDist + 1.5)) continue;
        placedProps.push([x, z]);
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 2.5, 7), nLogMat);
        log.rotation.z = Math.PI / 2;
        log.rotation.y = wRand() * Math.PI;
        log.position.set(x, 0.22, z);
        group.add(log);
        lCount++;
      }
    }

    const avoidRoadAndHills = (x, z) => {
      if (Math.abs(z - 47.0) < 6.5) return false; // Estrada do Garcia livre
      if (Math.abs(x - 12.5) < 7.5 && z > 46) return false; // Estrada Sul livre
      if (Math.hypot(x - (-112), z - 4) < 30 || Math.hypot(x - (-112), z - 90) < 30) return false;
      return true;
    };

    // 1A) SUDOESTE (Sul da Estrada do Garcia — antes vazio, agora bem distribuído!)
    scatterZone(wwGroup, {
      xMin: -96, xMax: -10, zMin: 55, zMax: 92,
      trees: 20, bushes: 18, rocks: 12, logs: 4,
      treeDist: 9.2, propDist: 5.2,
      filterFn: avoidRoadAndHills,
    });

    // 1B) NOROESTE (entre Pasto Oeste e as montanhas — espaçado sem aglomerar!)
    scatterZone(wwGroup, {
      xMin: -96, xMax: -65, zMin: -44, zMax: 39,
      trees: 14, bushes: 12, rocks: 9, logs: 3,
      treeDist: 9.2, propDist: 5.2,
      filterFn: avoidRoadAndHills,
    });

    // 1C) FAIXA NORTE (atrás do sítio)
    scatterZone(wwGroup, {
      xMin: -62, xMax: 72, zMin: -64, zMax: -34,
      trees: 16, bushes: 14, rocks: 10, logs: 3,
      treeDist: 9.8, propDist: 5.5,
      filterFn: avoidRoadAndHills,
    });

    // 2A) PASTO OESTE (área paga: mato bem distribuído que SOME ao comprar state.landLevel >= 1!)
    scatterZone(window.lockedWestWildGroup, {
      xMin: -60, xMax: -36, zMin: -26, zMax: 26,
      trees: 10, bushes: 12, rocks: 8, logs: 2,
      treeDist: 8.4, propDist: 4.8,
      filterFn: (x, z) => Math.hypot(x - (-33.15), z) > 5.5,
      obsOpts: { isActive: () => (state.landLevel || 0) < 1 },
    });

    // 2B) FAZENDA LESTE (área paga: mato bem distribuído que SOME ao comprar state.landLevel >= 2!)
    scatterZone(window.lockedEastWildGroup, {
      xMin: 36, xMax: 64, zMin: -26, zMax: 26,
      trees: 9, bushes: 11, rocks: 7, logs: 2,
      treeDist: 8.4, propDist: 4.8,
      filterFn: (x, z) => Math.hypot(x - 53.5, z - 0.5) > 17.5 && Math.hypot(x - 33.15, z - 12.1) > 5.2,
      obsOpts: { isActive: () => (state.landLevel || 0) < 2 },
    });

    // 2 ONÇAS-PINTADAS SELVAGENS rondando a Mata Oeste (agora são ELAS que têm chance de invadir o sítio!)
    function createWildWestJaguarMesh() {
      const g = new THREE.Group();
      const furMat = new THREE.MeshStandardMaterial({ color: 0xd9942a, roughness: 0.72 });
      const spotMat = new THREE.MeshStandardMaterial({ color: 0x261508, roughness: 0.85 });
      const bellyMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.8 });
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.62, 1.52), furMat);
      body.position.set(0, 0.78, 0);
      body.castShadow = true;
      const belly = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 1.32), bellyMat);
      belly.position.set(0, 0.48, 0);
      g.add(body, belly);
      [[-0.36, 0.82, 0.3], [0.36, 0.84, -0.2], [-0.36, 0.76, -0.45], [0.36, 0.78, 0.42], [0, 1.09, 0.2], [0, 1.09, -0.35]].forEach(([sx, sy, sz]) => {
        const sp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.14), spotMat);
        sp.position.set(sx, sy, sz);
        g.add(sp);
      });
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.46, 0.56), furMat);
      head.position.set(0, 0.98, 0.92);
      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.24), bellyMat);
      snout.position.set(0, 0.86, 1.24);
      const lEye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.04), eyeMat);
      lEye.position.set(-0.15, 1.04, 1.20);
      const rEye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.04), eyeMat);
      rEye.position.set(0.15, 1.04, 1.20);
      const lEar = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 4), furMat);
      lEar.position.set(-0.2, 1.25, 0.85);
      const rEar = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 4), furMat);
      rEar.position.set(0.2, 1.25, 0.85);
      const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.95, 6), furMat);
      tail.position.set(0, 0.72, -1.05);
      tail.rotation.x = 0.85;
      g.add(head, snout, lEye, rEye, lEar, rEar, tail);
      const legs = [];
      [[-0.24, 0.52], [0.24, 0.52], [-0.24, -0.52], [0.24, -0.52]].forEach(([lx, lz]) => {
        const lg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.18), furMat);
        lg.position.set(lx, 0.31, lz);
        g.add(lg);
        legs.push(lg);
      });
      const tc = document.createElement("canvas");
      tc.width = 256; tc.height = 56;
      const tctx = tc.getContext("2d");
      tctx.fillStyle = "rgba(24,14,4,0.88)"; tctx.fillRect(6, 4, 244, 48);
      tctx.strokeStyle = "#f59e0b"; tctx.lineWidth = 3; tctx.strokeRect(6, 4, 244, 48);
      tctx.fillStyle = "#fde68a"; tctx.font = "900 18px sans-serif"; tctx.textAlign = "center";
      tctx.fillText("🐆 ONÇA SELVAGEM", 128, 34);
      const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(tc), transparent: true, depthTest: false }));
      tag.scale.set(2.2, 0.48, 1);
      tag.position.set(0, 1.85, 0);
      g.add(tag);
      return { mesh: g, legs, tail, bodyMat: furMat, tag };
    }

    [[-78, -14], [-86, 22]].forEach(([jx, jz], idx) => {
      const jm = createWildWestJaguarMesh();
      jm.mesh.position.set(jx, 0, jz);
      wwGroup.add(jm.mesh);
      wildWestJaguars.push({
        id: `wild_jag_${idx}`,
        name: "Onça Selvagem",
        emoji: "🐆",
        mesh: jm.mesh,
        legs: jm.legs,
        tail: jm.tail,
        bodyMat: jm.bodyMat,
        tag: jm.tag,
        home: new THREE.Vector3(jx, 0, jz),
        hp: 200,
        maxHp: 200,
        reward: 180,
        alive: true,
        invading: false,
        respawnTimer: 0,
        attackCd: 0,
        hitFlash: 0,
        phase: idx * 2.4,
      });
    });
  })();

  // Chão sombrio EXPANDIDO da Floresta de Sata e Nás (194m x 114m até o Santuário do Ritual!)
  const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(218, 120), darkSoilMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set(-246, 0.032, 47);
  floorMesh.receiveShadow = true;
  dfGroup.add(floorMesh);

  // Trilhas sinuosas e longas até o fundo da floresta (Santuário do Círculo de Davi em x = -305, z = 47)
  const trail1 = new THREE.Mesh(new THREE.PlaneGeometry(148, 4.2), darkPathMat);
  trail1.rotation.x = -Math.PI / 2;
  trail1.position.set(-216, 0.04, 47);
  const trail2 = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 74), darkPathMat);
  trail2.rotation.x = -Math.PI / 2;
  trail2.position.set(-192, 0.04, 47);
  const trail3 = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 78), darkPathMat);
  trail3.rotation.x = -Math.PI / 2;
  trail3.position.set(-248, 0.04, 47);
  dfGroup.add(trail1, trail2, trail3);

  // === RUÍNAS SOMBRIAS INTERMEDIÁRIAS (x = -246, z = 47) — Aumentando a dificuldade do trajeto! ===
  [
    [-238, 39], [-238, 55], [-256, 39], [-256, 55],
  ].forEach(([rx, rz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, 6.2, 6), stoneMat);
    col.position.set(rx, 3.1, rz);
    const fire = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), violetGlowMat);
    fire.position.set(rx, 6.55, rz);
    dfGroup.add(col, fire);
    addObstacleBox(rx, rz, 1.5, 1.5, obstacles, { hitHeight: 6.2 });
  });

  // === SANTUÁRIO DO FINAL DA FLORESTA: CÍRCULO DE DAVI ENORME (CÍRCULO DE RITUAL) EM x = -305, z = 47! ===
  (function buildRitualStarOfDavid() {
    const ritualG = new THREE.Group();
    ritualG.position.set(-305, 0.06, 47);
    dfGroup.add(ritualG);

    // Textura brilhante de Círculo de Ritual com Estrela de Davi gigante (6 pontas) + runas místicas
    const rc = document.createElement("canvas");
    rc.width = 1024; rc.height = 1024;
    const ctx = rc.getContext("2d");
    ctx.clearRect(0, 0, 1024, 1024);
    const cx = 512, cy = 512;

    // Fundo escuro de obsidiana circular
    const bgGrad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 490);
    bgGrad.addColorStop(0, "rgba(127, 29, 29, 0.42)");
    bgGrad.addColorStop(0.65, "rgba(59, 7, 100, 0.34)");
    bgGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = bgGrad;
    ctx.beginPath(); ctx.arc(cx, cy, 490, 0, Math.PI * 2); ctx.fill();

    // Anéis concêntricos externos e internos brilhantes
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(cx, cy, 465, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#c084fc";
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(cx, cy, 430, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#f87171";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cx, cy, 225, 0, Math.PI * 2); ctx.stroke();

    // ESTRELA DE DAVI ENORME (2 triângulos equiláteros entrelaçados de 6 pontas!)
    function drawTri(startAng, color, lw) {
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.beginPath();
      for (let i = 0; i <= 3; i++) {
        const a = startAng + (i * Math.PI * 2) / 3;
        const px = cx + Math.cos(a) * 426;
        const py = cy + Math.sin(a) * 426;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
    drawTri(-Math.PI / 2, "#ff1e42", 18);
    drawTri(Math.PI / 2, "#ff1e42", 18);
    drawTri(-Math.PI / 2, "#fecaca", 6);
    drawTri(Math.PI / 2, "#fecaca", 6);

    // Runas ao redor entre os dois anéis externos
    ctx.fillStyle = "#f0abfc";
    ctx.font = "900 28px serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const glyphs = "✦❖✧☽⛧☀☥◈";
    for (let g = 0; g < 24; g++) {
      const a = (g / 24) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * 447, cy + Math.sin(a) * 447);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillText(glyphs[g % glyphs.length], 0, 0);
      ctx.restore();
    }

    const rTex = new THREE.CanvasTexture(rc);
    const rDisc = new THREE.Mesh(
      new THREE.PlaneGeometry(32, 32),
      new THREE.MeshBasicMaterial({ map: rTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    rDisc.rotation.x = -Math.PI / 2;
    ritualG.add(rDisc);

    // 6 Obeliscos de obsidiana em chamas nas 6 pontas da Estrela de Davi!
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      const ox = Math.cos(a) * 16.5;
      const oz = Math.sin(a) * 16.5;
      const ob = new THREE.Mesh(new THREE.ConeGeometry(1.15, 7.2, 5), stoneMat);
      ob.position.set(ox, 3.6, oz);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), p % 2 === 0 ? crimsonGlowMat : violetGlowMat);
      orb.position.set(ox, 7.6, oz);
      ritualG.add(ob, orb);
      addObstacleBox(-305 + ox, 47 + oz, 2.0, 2.0, obstacles, { hitHeight: 7.2 });
    }

    // Luz mística vermelha/roxa iluminando o círculo de ritual!
    const rLight = new THREE.PointLight(0xef4444, 2.8, 36);
    rLight.position.set(0, 4.5, 0);
    ritualG.add(rLight);
  })();

  // Portal sinistro na boca do vale oculto (x = -142.0, z = 47)
  [43.2, 50.8].forEach((pz) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 5.8, 7), barkDarkMat);
    post.position.set(-142.0, 2.9, pz);
    post.castShadow = true;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 1.15), barkDarkMat);
    arm.position.set(-142.0, 5.1, pz + (pz < 47 ? 0.5 : -0.5));
    const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), crimsonGlowMat);
    lantern.position.set(-142.0, 4.72, pz + (pz < 47 ? 0.92 : -0.92));
    dfGroup.add(post, arm, lantern);
    addObstacleBox(-142.0, pz, 0.95, 0.95, obstacles, { hitHeight: 5.8 });
  });
  const archBeam = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 8.2), barkDarkMat);
  archBeam.position.set(-142.0, 5.8, 47.0);
  dfGroup.add(archBeam);

  // Placa "FLORESTA NEGRA"
  const dfSignC = document.createElement("canvas");
  dfSignC.width = 512;
  dfSignC.height = 128;
  const dfCtx = dfSignC.getContext("2d");
  dfCtx.fillStyle = "#100614";
  dfCtx.fillRect(0, 0, 512, 128);
  dfCtx.strokeStyle = "#dc2626";
  dfCtx.lineWidth = 8;
  dfCtx.strokeRect(6, 6, 500, 116);
  dfCtx.fillStyle = "#fca5a5";
  dfCtx.font = "900 34px sans-serif";
  dfCtx.textAlign = "center";
  dfCtx.fillText("FLORESTA DE SATA E NÁS", 256, 76);
  const dfSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 1.15, 4.8),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(dfSignC) })
  );
  dfSign.position.set(-141.7, 6.25, 47.0);
  dfGroup.add(dfSign);

  // Grupo interno da Floresta de Sata e Nás (ocultado automaticamente quando o jogador está longe no sítio = +FPS!)
  window.darkForestInnerGroup = new THREE.Group();
  dfGroup.add(window.darkForestInnerGroup);

  // Árvores negras góticas usando THREE.InstancedMesh (135 árvores em APENAS 3 draw calls!)
  let dfSeed = 7713;
  const dfRand = () => {
    dfSeed = (dfSeed * 16807) % 2147483647;
    return (dfSeed - 1) / 2147483646;
  };
  const dfTreeSpecs = [];
  for (let i = 0; i < 135; i++) {
    const tx = -326.0 + dfRand() * 181.0;
    const tz = -4.0 + dfRand() * 102.0;
    if (Math.hypot(tx - (-305), tz - 47) < 21.5) continue;
    if (Math.abs(tz - 47.0) < 4.6 && tx > -295) continue;
    if (Math.abs(tx - (-192.0)) < 4.4 && tz > 10 && tz < 84) continue;
    if (Math.abs(tx - (-248.0)) < 4.4 && tz > 8 && tz < 86) continue;
    const hScale = 1.2 + dfRand() * 1.05;
    const tiltZ = (dfRand() - 0.5) * 0.16;
    const rotY = dfRand() * Math.PI * 2;
    dfTreeSpecs.push({ tx, tz, hScale, tiltZ, rotY, isIndigo: i % 3 === 0 });
    addObstacleBox(tx, tz, 0.98 * hScale, 0.98 * hScale, obstacles, { hitHeight: 5.8 * hScale });
  }

  const dfN = dfTreeSpecs.length;
  const dummy = new THREE.Object3D();
  const trunkInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.28, 0.62, 5.8, 6), barkDarkMat, dfN);
  const blackSpecs = dfTreeSpecs.filter((s) => !s.isIndigo);
  const indigoSpecs = dfTreeSpecs.filter((s) => s.isIndigo);
  const coneGeo = new THREE.ConeGeometry(2.6, 3.4, 6);
  const blackConeInst = new THREE.InstancedMesh(coneGeo, canopyBlackMat, Math.max(1, blackSpecs.length * 3));
  const indigoConeInst = new THREE.InstancedMesh(coneGeo, canopyIndigoMat, Math.max(1, indigoSpecs.length * 3));

  dfTreeSpecs.forEach((sp, idx) => {
    dummy.position.set(sp.tx, 2.9 * sp.hScale, sp.tz);
    dummy.rotation.set(0, sp.rotY, sp.tiltZ);
    dummy.scale.set(sp.hScale, sp.hScale, sp.hScale);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);
  });
  trunkInst.instanceMatrix.needsUpdate = true;

  let bi = 0;
  blackSpecs.forEach((sp) => {
    const baseY = 5.8 * sp.hScale * 0.72;
    [[1.08, 1.05, 1.2], [0.83, 0.94, 2.9], [0.52, 0.74, 4.4]].forEach(([sx, sy, dy], ti) => {
      dummy.position.set(sp.tx, baseY + dy * sp.hScale, sp.tz);
      dummy.rotation.set(0, sp.rotY + ti * 0.8, 0);
      dummy.scale.set(sx * sp.hScale, sy * sp.hScale, sx * sp.hScale);
      dummy.updateMatrix();
      blackConeInst.setMatrixAt(bi++, dummy.matrix);
    });
  });
  blackConeInst.instanceMatrix.needsUpdate = true;

  let ii = 0;
  indigoSpecs.forEach((sp) => {
    const baseY = 5.8 * sp.hScale * 0.72;
    [[1.08, 1.05, 1.2], [0.83, 0.94, 2.9], [0.52, 0.74, 4.4]].forEach(([sx, sy, dy], ti) => {
      dummy.position.set(sp.tx, baseY + dy * sp.hScale, sp.tz);
      dummy.rotation.set(0, sp.rotY + ti * 0.8, 0);
      dummy.scale.set(sx * sp.hScale, sy * sp.hScale, sx * sp.hScale);
      dummy.updateMatrix();
      indigoConeInst.setMatrixAt(ii++, dummy.matrix);
    });
  });
  indigoConeInst.instanceMatrix.needsUpdate = true;

  window.darkForestInnerGroup.add(trunkInst, blackConeInst, indigoConeInst);

  // Monólitos sombrios & brasas flutuantes pela floresta
  [
    [-162, 30], [-196, 26], [-164, 68], [-200, 66], [-182, 16], [-212, 47],
  ].forEach(([sx, sz]) => {
    const mono = new THREE.Mesh(new THREE.ConeGeometry(1.05, 4.4, 5), stoneMat);
    mono.position.set(sx, 2.2, sz);
    const rune = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), violetGlowMat);
    rune.position.set(sx, 4.6, sz);
    dfGroup.add(mono, rune);
    addObstacleBox(sx, sz, 1.6, 1.6, obstacles, { hitHeight: 4.4 });
  });

  for (let e = 0; e < 58; e++) {
    const emb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.12, 0),
      e % 2 === 0 ? crimsonGlowMat : violetGlowMat
    );
    const bx = -325 + dfRand() * 180;
    const by = 0.8 + dfRand() * 5.5;
    const bz = -2 + dfRand() * 98;
    emb.position.set(bx, by, bz);
    window.darkForestInnerGroup.add(emb);
    darkForestEmbers.push({ mesh: emb, base: new THREE.Vector3(bx, by, bz), phase: dfRand() * Math.PI * 2 });
  }

  // Textura de asa demoníaca translúcida com nervuras vermelhas/douradas (para Abelha Rainha)
  function createDemonWingTexture() {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 128;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 256, 128);
    // Silhueta pontiaguda de asa de vespa demoníaca
    ctx.beginPath();
    ctx.moveTo(6, 56);
    ctx.bezierCurveTo(60, 8, 175, 4, 248, 30);
    ctx.bezierCurveTo(232, 62, 205, 86, 175, 96);
    ctx.lineTo(155, 84);
    ctx.lineTo(128, 108);
    ctx.lineTo(100, 92);
    ctx.bezierCurveTo(62, 114, 25, 92, 6, 56);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, 20, 248, 100);
    grad.addColorStop(0, "rgba(220, 38, 38, 0.72)");
    grad.addColorStop(0.55, "rgba(147, 51, 234, 0.45)");
    grad.addColorStop(1, "rgba(245, 158, 11, 0.58)");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = "rgba(254, 202, 202, 0.88)";
    ctx.lineWidth = 4;
    ctx.stroke();
    // Nervuras brilhantes
    ctx.strokeStyle = "rgba(251, 191, 36, 0.85)";
    ctx.lineWidth = 2.4;
    [
      [12, 56, 238, 32],
      [18, 56, 198, 68],
      [22, 60, 134, 96],
      [74, 38, 148, 22],
      [122, 42, 185, 58],
      [88, 66, 126, 100],
    ].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
    return new THREE.CanvasTexture(c);
  }
  const demonWingTex = createDemonWingTexture();

  // Textura de olho composto hexagonal (Abelha Rainha)
  function createCompoundEyeTexture() {
    const c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(54, 54, 8, 64, 64, 64);
    g.addColorStop(0, "#fde047");
    g.addColorStop(0.45, "#ef4444");
    g.addColorStop(1, "#7f1d1d");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = "rgba(20, 4, 10, 0.52)";
    ctx.lineWidth = 2;
    for (let y = 0; y < 128; y += 14) {
      for (let x = 0; x < 128; x += 14) {
        ctx.strokeRect(x + ((y / 14) % 2) * 7, y, 12, 12);
      }
    }
    return new THREE.CanvasTexture(c);
  }
  const compoundEyeTex = createCompoundEyeTexture();

  // ===================== CONSTRUTOR 3D ALTA QUALIDADE: CLEIDE (DEMÔNIO DAS SOMBRAS) =====================
  function createCleideDemonMesh() {
    const g = new THREE.Group();
    const voidMat = new THREE.MeshStandardMaterial({ color: 0x09030b, roughness: 0.92 });
    const cloakMat = new THREE.MeshStandardMaterial({ color: 0x1a0714, roughness: 0.85, side: THREE.DoubleSide });
    const boneMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.55, metalness: 0.1 });
    const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x181020, roughness: 0.35, metalness: 0.45 });
    const heartMat = new THREE.MeshStandardMaterial({ color: 0xff1e42, emissive: 0xdc2626, emissiveIntensity: 1.7, roughness: 0.25 });
    const hornMat = new THREE.MeshStandardMaterial({ color: 0x450a0a, emissive: 0x2a0505, emissiveIntensity: 0.4, roughness: 0.38, metalness: 0.35 });
    const clawMat = new THREE.MeshStandardMaterial({ color: 0xff2a55, emissive: 0xb91c1c, emissiveIntensity: 1.15, metalness: 0.35, roughness: 0.22 });
    const haloMat = new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.82 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff1e42 });

    // Anel sombrio flutuante nos pés
    const auraRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.95, 24), new THREE.MeshBasicMaterial({ color: 0x7e22ce, transparent: true, opacity: 0.42, side: THREE.DoubleSide }));
    auraRing.rotation.x = -Math.PI / 2;
    auraRing.position.y = 0.08;
    g.add(auraRing);

    // Núcleo sombrio inferior + 8 tiras rasgadas de manto que balançam
    const coreVoid = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.14, 1.35, 10), voidMat);
    coreVoid.position.y = 0.92;
    g.add(coreVoid);

    const cloakStrips = [];
    for (let s = 0; s < 8; s++) {
      const ang = (s / 8) * Math.PI * 2;
      const pivot = new THREE.Group();
      pivot.position.set(Math.cos(ang) * 0.34, 1.52, Math.sin(ang) * 0.34);
      pivot.rotation.y = -ang + Math.PI / 2;
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 1.25 + (s % 2) * 0.22), cloakMat);
      strip.position.set(0, -0.62, 0.08);
      strip.rotation.x = -0.14;
      pivot.add(strip);
      g.add(pivot);
      cloakStrips.push({ pivot, baseAng: ang, idx: s });
    }

    // Tronco curvado com COSTELAS DE OSSO EXPOSTAS + CORAÇÃO DEMONÍACO PULSANTE
    const torsoG = new THREE.Group();
    torsoG.position.set(0, 1.85, 0.04);
    torsoG.rotation.x = 0.14; // postura predadora curvada para frente
    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.96, 8), obsidianMat);
    spine.position.set(0, 0, -0.16);
    torsoG.add(spine);

    // 4 pares de costelas curvas envolvendo o peito
    for (let r = 0; r < 4; r++) {
      const ry = -0.26 + r * 0.19;
      const rad = 0.34 + (r === 2 ? 0.06 : r === 3 ? 0.04 : 0);
      const rib = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.042, 6, 14, Math.PI * 1.45), boneMat);
      rib.position.set(0, ry, 0.02);
      rib.rotation.x = Math.PI / 2;
      rib.rotation.z = -Math.PI * 0.22;
      torsoG.add(rib);
    }

    // Coração demoníaco brilhante batendo dentro das costelas
    const heart = new THREE.Mesh(new THREE.OctahedronGeometry(0.19, 1), heartMat);
    heart.position.set(0, 0.06, 0.06);
    torsoG.add(heart);

    // Ombreiras pontiagudas de obsidiana com espinhos
    [-1, 1].forEach((sx) => {
      const pauldron = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), obsidianMat);
      pauldron.position.set(sx * 0.56, 0.36, -0.02);
      pauldron.scale.set(1.15, 0.78, 0.95);
      const spk1 = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.48, 5), hornMat);
      spk1.position.set(sx * 0.68, 0.62, -0.04);
      spk1.rotation.z = sx * -0.45;
      const spk2 = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.34, 5), clawMat);
      spk2.position.set(sx * 0.52, 0.62, -0.14);
      spk2.rotation.x = -0.35;
      torsoG.add(pauldron, spk1, spk2);
    });

    // 4 Tentáculos/Asas Esqueléticas arqueando nas costas
    const backTendrils = [];
    [[-1, 0.34, 1.35], [1, 0.34, 1.35], [-1, 0.04, 1.05], [1, 0.04, 1.05]].forEach(([sx, ty, tLen], ti) => {
      const tg = new THREE.Group();
      tg.position.set(sx * 0.22, ty, -0.22);
      const seg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, tLen * 0.6, 6), obsidianMat);
      seg1.position.set(sx * 0.34, 0.22, -0.22);
      seg1.rotation.z = sx * -0.95;
      seg1.rotation.x = -0.4;
      const seg2 = new THREE.Mesh(new THREE.ConeGeometry(0.055, tLen * 0.72, 5), clawMat);
      seg2.position.set(sx * 0.88, 0.48, -0.36);
      seg2.rotation.z = sx * -1.25;
      seg2.rotation.x = -0.25;
      tg.add(seg1, seg2);
      torsoG.add(tg);
      backTendrils.push({ group: tg, side: sx, idx: ti });
    });

    // Cabeça demoníaca esculpida (crânio angular + mandíbula articulada + 6 presas + 3 olhos + chifres curvados + auréola)
    const headG = new THREE.Group();
    headG.position.set(0, 0.74, 0.14);
    const cranium = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 1), boneMat);
    cranium.scale.set(0.92, 1.08, 1.02);
    cranium.castShadow = true;
    headG.add(cranium);

    // Órbitas oculares fundas + 3 olhos vermelhos flamejantes
    [[-0.12, 0.05, 0.27, 0.22], [0.12, 0.05, 0.27, -0.22]].forEach(([ex, ey, ez, rz]) => {
      const socket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.06), voidMat);
      socket.position.set(ex, ey, ez - 0.01);
      socket.rotation.z = rz;
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.036, 0.04), eyeMat);
      eye.position.set(ex, ey, ez + 0.015);
      eye.rotation.z = rz;
      headG.add(socket, eye);
    });
    // Terceiro olho vertical na testa
    const thirdSocket = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.12, 0.05), voidMat);
    thirdSocket.position.set(0, 0.19, 0.27);
    const thirdEye = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.09, 0.04), eyeMat);
    thirdEye.position.set(0, 0.19, 0.295);
    headG.add(thirdSocket, thirdEye);

    // Mandíbula inferior articulada com 6 presas afiadas
    const jawG = new THREE.Group();
    jawG.position.set(0, -0.14, 0.06);
    const jawBone = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.11, 0.26), boneMat);
    jawBone.position.set(0, -0.05, 0.12);
    const mouthVoid = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.09, 0.14), voidMat);
    mouthVoid.position.set(0, 0.02, 0.16);
    jawG.add(jawBone, mouthVoid);
    for (let f = -1; f <= 1; f++) {
      const lowFang = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.085, 4), boneMat);
      lowFang.position.set(f * 0.085, 0.04, 0.23);
      jawG.add(lowFang);
      const upFang = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.095, 4), boneMat);
      upFang.position.set(f * 0.085, -0.12, 0.28);
      upFang.rotation.x = Math.PI;
      headG.add(upFang);
    }
    headG.add(jawG);

    // Chifres demoníacos curvados em 3 segmentos
    [-1, 1].forEach((sx) => {
      const h1 = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.095, 0.36, 6), hornMat);
      h1.position.set(sx * 0.22, 0.32, -0.02);
      h1.rotation.z = sx * -0.55;
      h1.rotation.x = -0.22;
      const h2 = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.065, 0.38, 6), hornMat);
      h2.position.set(sx * 0.42, 0.56, -0.10);
      h2.rotation.z = sx * -0.22;
      h2.rotation.x = -0.32;
      const h3 = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.34, 6), clawMat);
      h3.position.set(sx * 0.44, 0.84, -0.18);
      h3.rotation.z = sx * 0.18;
      h3.rotation.x = -0.18;
      headG.add(h1, h2, h3);
    });

    // Auréola roxa flutuando atrás da cabeça
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.026, 6, 20), haloMat);
    halo.position.set(0, 0.18, -0.26);
    headG.add(halo);
    torsoG.add(headG);

    // Braços demoníacos articulados com 4 garras-foice gigantes brilhantes!
    const makeCleideArm = (sx) => {
      const ag = new THREE.Group();
      ag.position.set(sx * 0.58, 0.28, 0.02);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.07, 0.64, 7), obsidianMat);
      upper.position.set(sx * 0.05, -0.32, 0.04);
      upper.rotation.x = -0.25;
      const elbow = new THREE.Mesh(new THREE.DodecahedronGeometry(0.095, 0), boneMat);
      elbow.position.set(sx * 0.08, -0.64, 0.12);
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.68, 7), obsidianMat);
      fore.position.set(sx * 0.08, -0.94, 0.28);
      fore.rotation.x = -0.58;
      ag.add(upper, elbow, fore);
      for (let c = 0; c < 4; c++) {
        const cx = (c - 1.5) * 0.055;
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.44, 5), clawMat);
        claw.position.set(sx * 0.08 + cx, -1.32, 0.52);
        claw.rotation.x = Math.PI * 0.72;
        ag.add(claw);
      }
      return ag;
    };
    const lArm = makeCleideArm(-1);
    const rArm = makeCleideArm(1);
    torsoG.add(lArm, rArm);
    g.add(torsoG);

    const tagCanvas = document.createElement("canvas");
    tagCanvas.width = 256; tagCanvas.height = 60;
    const tagTex = new THREE.CanvasTexture(tagCanvas);
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTex, transparent: true, depthTest: false }));
    tag.scale.set(2.45, 0.58, 1);
    tag.position.set(0, 3.65, 0);
    g.add(tag);

    return {
      mesh: g, headGroup: headG, jawG, heart, halo, auraRing, cloakStrips, backTendrils,
      lArm, rArm, bodyMat: heartMat, tag, tagCanvas, tagTex,
    };
  }

  // ===================== CONSTRUTOR 3D ALTA QUALIDADE: ABELHA RAINHA (DEMÔNIO RAINHA) =====================
  function createQueenBeeDemonMesh() {
    const g = new THREE.Group();
    const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x0d0b14, roughness: 0.28, metalness: 0.55 });
    const lavaStripeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xdc2626, emissiveIntensity: 0.95, roughness: 0.32, metalness: 0.35 });
    const crimsonArmorMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, emissive: 0x450a0a, emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.45 });
    const goldCrownMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xb45309, emissiveIntensity: 0.75, metalness: 0.85, roughness: 0.2 });
    const stingerMat = new THREE.MeshStandardMaterial({ color: 0xd946ef, emissive: 0xa21caf, emissiveIntensity: 1.5, roughness: 0.2, metalness: 0.3 });
    const wingMat = new THREE.MeshBasicMaterial({ map: demonWingTex, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false });
    const eyeMat = new THREE.MeshBasicMaterial({ map: compoundEyeTex });

    // Abdômen blindado segmentado em 5 placas curvas alternadas (obsidiana + lava demoníaca)
    const abdGroup = new THREE.Group();
    abdGroup.position.set(0, -0.02, -0.22);
    abdGroup.rotation.x = -0.22; // curvado para baixo como uma vespa rainha real!
    const segs = [
      { z: -0.18, r: 0.54, mat: obsidianMat },
      { z: -0.44, r: 0.62, mat: lavaStripeMat },
      { z: -0.74, r: 0.58, mat: obsidianMat },
      { z: -1.04, r: 0.46, mat: lavaStripeMat },
      { z: -1.30, r: 0.31, mat: obsidianMat },
    ];
    segs.forEach((s, si) => {
      const plate = new THREE.Mesh(new THREE.SphereGeometry(s.r, 14, 10), s.mat);
      plate.scale.set(0.95, 0.88, 0.66);
      plate.position.set(0, -si * 0.04, s.z);
      plate.castShadow = true;
      abdGroup.add(plate);
      // Cristas dorsais de quitina
      const ridge = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 4), crimsonArmorMat);
      ridge.position.set(0, s.r * 0.85 - si * 0.04, s.z);
      ridge.rotation.x = -0.45;
      abdGroup.add(ridge);
    });

    // Ferrão gigantesco serrilhado com gota de veneno brilhante
    const stingerBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.09, 0.34, 8), obsidianMat);
    stingerBase.position.set(0, -0.22, -1.56);
    stingerBase.rotation.x = Math.PI / 2 - 0.14;
    const stingerBlade = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.92, 6), stingerMat);
    stingerBlade.position.set(0, -0.34, -2.08);
    stingerBlade.rotation.x = -Math.PI / 2 - 0.16;
    const venomOrb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), stingerMat);
    venomOrb.position.set(0, -0.44, -2.56);
    abdGroup.add(stingerBase, stingerBlade, venomOrb);
    g.add(abdGroup);

    // Tórax blindado + colar real dourado + 6 pernas articuladas de inseto
    const thorax = new THREE.Mesh(new THREE.DodecahedronGeometry(0.54, 1), obsidianMat);
    thorax.scale.set(0.96, 0.94, 1.12);
    thorax.position.set(0, 0.10, 0.28);
    thorax.castShadow = true;
    const ruff = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.085, 7, 14), goldCrownMat);
    ruff.position.set(0, 0.12, 0.62);
    g.add(thorax, ruff);

    const legs = [];
    [-1, 1].forEach((sx) => {
      [0.48, 0.26, 0.04].forEach((lz, li) => {
        const lg = new THREE.Group();
        lg.position.set(sx * 0.38, -0.14, lz);
        const femur = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.56, 6), obsidianMat);
        femur.position.set(sx * 0.18, -0.24, 0.04);
        femur.rotation.z = sx * 0.65;
        const tibia = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.64, 5), crimsonArmorMat);
        tibia.position.set(sx * 0.24, -0.74, 0.06);
        tibia.rotation.x = Math.PI;
        tibia.rotation.z = sx * -0.18;
        lg.add(femur, tibia);
        g.add(lg);
        legs.push({ group: lg, side: sx, idx: li });
      });
    });

    // Cabeça demoníaca de vespa + olhos compostos hexagonais + mandíbulas articuladas + COROA REAL
    const headG = new THREE.Group();
    headG.position.set(0, 0.22, 0.90);
    const skull = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 1), obsidianMat);
    skull.scale.set(0.95, 1.05, 0.95);
    headG.add(skull);

    // Olhos compostos gigantes
    [-1, 1].forEach((sx) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), eyeMat);
      eye.scale.set(0.72, 1.35, 0.85);
      eye.position.set(sx * 0.22, 0.05, 0.22);
      eye.rotation.y = sx * 0.35;
      headG.add(eye);

      // Antenas segmentadas curvas com ponta brilhante
      const ant1 = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.34, 5), obsidianMat);
      ant1.position.set(sx * 0.14, 0.34, 0.20);
      ant1.rotation.x = 0.55;
      ant1.rotation.z = sx * -0.35;
      const ant2 = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.36, 5), lavaStripeMat);
      ant2.position.set(sx * 0.24, 0.44, 0.42);
      ant2.rotation.x = 1.15;
      headG.add(ant1, ant2);
    });

    // Mandíbulas curvadas animadas
    const mandibles = [];
    [-1, 1].forEach((sx) => {
      const mg = new THREE.Group();
      mg.position.set(sx * 0.14, -0.22, 0.22);
      const pinch = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.34, 5), obsidianMat);
      pinch.position.set(sx * -0.04, -0.10, 0.12);
      pinch.rotation.x = Math.PI * 0.65;
      pinch.rotation.z = sx * 0.45;
      mg.add(pinch);
      headG.add(mg);
      mandibles.push({ group: mg, side: sx });
    });

    // Coroa Real Demoníaca de Ouro e Rubi
    const crownBand = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.23, 0.14, 8), goldCrownMat);
    crownBand.position.set(0, 0.38, -0.02);
    headG.add(crownBand);
    for (let k = 0; k < 6; k++) {
      const ca = (k / 6) * Math.PI * 2;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.06, k === 0 ? 0.34 : 0.24, 4), goldCrownMat);
      spire.position.set(Math.cos(ca) * 0.23, 0.56 + (k === 0 ? 0.04 : 0), Math.sin(ca) * 0.23 - 0.02);
      headG.add(spire);
    }
    const ruby = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), stingerMat);
    ruby.position.set(0, 0.44, 0.24);
    headG.add(ruby);
    g.add(headG);

    // 4 Asas Demoníacas Veiadas Translúcidas (2 dianteiras enormes + 2 traseiras)
    const wings = [];
    [
      [-1, 0.38, 0.34, 1.85, 0.82],
      [1, 0.38, 0.34, 1.85, 0.82],
      [-1, 0.30, -0.02, 1.32, 0.60],
      [1, 0.30, -0.02, 1.32, 0.60],
    ].forEach(([sx, wy, wz, wl, ww]) => {
      const wg = new THREE.Group();
      wg.position.set(sx * 0.34, wy, wz);
      const blade = new THREE.Mesh(new THREE.PlaneGeometry(wl, ww), wingMat);
      blade.position.set(sx * (wl * 0.5), 0, -0.14);
      blade.rotation.x = -Math.PI / 2 + 0.18;
      if (sx < 0) blade.scale.x = -1;
      wg.add(blade);
      g.add(wg);
      wings.push({ group: wg, side: sx });
    });

    const tagCanvas = document.createElement("canvas");
    tagCanvas.width = 256; tagCanvas.height = 60;
    const tagTex = new THREE.CanvasTexture(tagCanvas);
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTex, transparent: true, depthTest: false }));
    tag.scale.set(2.65, 0.60, 1);
    tag.position.set(0, 1.55, 0);
    g.add(tag);

    return {
      mesh: g, headGroup: headG, wings, legs, mandibles, venomOrb,
      bodyMat: lavaStripeMat, tag, tagCanvas, tagTex,
    };
  }

  const cleideSpawns = [
    [-158, 44], [-178, 26], [-194, 66], [-216, 42], [-236, 20],
    [-254, 68], [-274, 38], [-286, 58], [-305, 36],
  ];
  cleideSpawns.forEach(([cx, cz], idx) => {
    const m = createCleideDemonMesh();
    m.mesh.position.set(cx, 0, cz);
    dfGroup.add(m.mesh);
    const mob = {
      id: `cleide_${idx}`,
      kind: "cleide",
      name: "Cleide (Demônio)",
      emoji: "😈",
      mesh: m.mesh,
      headGroup: m.headGroup,
      jawG: m.jawG,
      heart: m.heart,
      halo: m.halo,
      auraRing: m.auraRing,
      cloakStrips: m.cloakStrips,
      backTendrils: m.backTendrils,
      lArm: m.lArm,
      rArm: m.rArm,
      bodyMat: m.bodyMat,
      tag: m.tag,
      tagCanvas: m.tagCanvas,
      tagTex: m.tagTex,
      home: new THREE.Vector3(cx, 0, cz),
      hp: 580,
      maxHp: 580,
      reward: 260,
      alive: true,
      respawnTimer: 0,
      attackCd: 0,
      specialCd: 2.5 + idx * 0.7,
      lungePrep: 0,
      lungeTimer: 0,
      lungeDir: new THREE.Vector3(),
      lungeHitDone: false,
      hitFlash: 0,
      phase: idx * 1.3,
      blastVel: null,
      blastTimer: 0,
    };
    drawDarkForestMobTagCanvas(mob);
    darkForestMobs.push(mob);
  });

  const beeSpawns = [
    [-168, 56], [-192, 18], [-222, 68], [-246, 47],
    [-268, 24], [-288, 62], [-305, 58],
  ];
  beeSpawns.forEach(([bx, bz], idx) => {
    const m = createQueenBeeDemonMesh();
    m.mesh.position.set(bx, 2.35, bz);
    dfGroup.add(m.mesh);
    const mob = {
      id: `abelha_rainha_${idx}`,
      kind: "abelha_rainha",
      name: "Abelha Rainha (Demônio)",
      emoji: "👑🐝",
      mesh: m.mesh,
      headGroup: m.headGroup,
      wings: m.wings,
      legs: m.legs,
      mandibles: m.mandibles,
      venomOrb: m.venomOrb,
      bodyMat: m.bodyMat,
      tag: m.tag,
      tagCanvas: m.tagCanvas,
      tagTex: m.tagTex,
      home: new THREE.Vector3(bx, 2.35, bz),
      hp: 720,
      maxHp: 720,
      reward: 340,
      alive: true,
      respawnTimer: 0,
      attackCd: 0,
      specialCd: 2.2 + idx * 0.8,
      hitFlash: 0,
      phase: idx * 1.7,
      blastVel: null,
      blastTimer: 0,
    };
    drawDarkForestMobTagCanvas(mob);
    darkForestMobs.push(mob);
  });
})();
