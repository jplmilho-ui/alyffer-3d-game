// 4. CAMPUS COMPLETO DA ETECAMP (Fiel à foto aérea: muros, entrada principal, estacionamento com portão automático, quadra aberta, fundos, entrada aberta do corredor e sala de automação!)
function buildEtecCampus() {
  const concreteMat = new THREE.MeshStandardMaterial({
    map: createWornConcreteTexture(),
    color: 0xd4d8de,
    roughness: 0.88,
  });
  const yardMat = new THREE.MeshStandardMaterial({
    map: createWornConcreteTexture(),
    color: 0xbcc4ce,
    roughness: 0.9,
  });
  const asphaltMat = new THREE.MeshStandardMaterial({ map: createAsphaltTexture(12, 2), roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const parkingFloorMat = new THREE.MeshStandardMaterial({ map: createAsphaltTexture(4, 6), color: 0x94a3b8, roughness: 0.88, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const grassMat = new THREE.MeshStandardMaterial({ map: createGrassTexture("#4b8b3b", "#3d7a30", 24, 24), roughness: 0.95 });
  const buildingMat = new THREE.MeshStandardMaterial({ map: createStuccoWallTexture("#f1f5f9", "#cbd5e1", 5, 2), roughness: 0.8 });
  const roofCorrugMat = new THREE.MeshStandardMaterial({ map: createCorrugatedMetalTexture("#9ca3af", 6, 4), roughness: 0.72, metalness: 0.28 });
  const cpsRedMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.54 });
  const salmonWallMat = new THREE.MeshStandardMaterial({ map: createStuccoWallTexture("#d98a76", "#bd6f5b", 6, 2), roughness: 0.84 });
  const grayWallMat = new THREE.MeshStandardMaterial({
    map: createStuccoWallTexture("#8f969e", "#767e87", 6, 2),
    roughness: 0.88,
  });
  const wallCapMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 });
  const blueGateMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.3, roughness: 0.5 });
  const pillarBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.65 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5, roughness: 0.4 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.45, roughness: 0.45 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.4, roughness: 0.2 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });
  const woodMat = new THREE.MeshStandardMaterial({
    map: createWoodPlankTexture("#8b4a18", "#582c0b", 2, 2),
    roughness: 0.78,
  });

  // Terreno amplo do vale de Botujuru (340m x 320m) com leito ESCAVADO e sinuoso para o riozinho fundo ao lado da escola!
  {
    const xs = [-225, -160, -100, -50, -34, 0, 34];
    for (let x = 34.6; x <= 53.0; x += 0.75) xs.push(Number(x.toFixed(2)));
    xs.push(53.8, 68, 84, 94, 122, 180, 245);

    const zs = [-200, -150, -128];
    for (let z = -118; z <= 118; z += 2.5) zs.push(z);
    zs.push(128, 160, 215);

    const nx = xs.length;
    const nz = zs.length;
    const posArr = new Float32Array(nx * nz * 3);
    const uvArr = new Float32Array(nx * nz * 2);
    const colArr = new Float32Array(nx * nz * 3);
    let vi = 0;
    for (let iz = 0; iz < nz; iz++) {
      const zv = zs[iz];
      for (let ix = 0; ix < nx; ix++) {
        const xv = xs[ix];
        const yv = getEtecCreekFloorY(xv, zv);
        posArr[vi * 3] = xv;
        posArr[vi * 3 + 1] = yv;
        posArr[vi * 3 + 2] = zv;
        uvArr[vi * 2] = (xv + 160) / 340;
        uvArr[vi * 2 + 1] = (zv + 160) / 320;
        // Gradiente de cor nos vértices: grama viva -> barranco de terra -> leito úmido fundo!
        if (yv > -0.14) {
          colArr[vi * 3] = 1.0;
          colArr[vi * 3 + 1] = 1.0;
          colArr[vi * 3 + 2] = 1.0;
        } else if (yv > -1.15) {
          const t = (-yv - 0.14) / 1.01;
          colArr[vi * 3] = 1.0 - t * 0.36;
          colArr[vi * 3 + 1] = 1.0 - t * 0.48;
          colArr[vi * 3 + 2] = 1.0 - t * 0.62;
        } else {
          const t = Math.min(1, (-yv - 1.15) / 1.3);
          colArr[vi * 3] = 0.64 - t * 0.28;
          colArr[vi * 3 + 1] = 0.52 - t * 0.22;
          colArr[vi * 3 + 2] = 0.38 - t * 0.16;
        }
        vi++;
      }
    }
    const idxArr = [];
    for (let iz = 0; iz < nz - 1; iz++) {
      for (let ix = 0; ix < nx - 1; ix++) {
        const a = iz * nx + ix;
        const b = a + 1;
        const c = a + nx;
        const d = c + 1;
        idxArr.push(a, c, b, b, c, d);
      }
    }
    const terrainGeo = new THREE.BufferGeometry();
    terrainGeo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
    terrainGeo.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));
    terrainGeo.setAttribute("color", new THREE.BufferAttribute(colArr, 3));
    terrainGeo.setIndex(idxArr);
    terrainGeo.computeVertexNormals();
    const terrainMat = new THREE.MeshStandardMaterial({
      map: createGrassTexture("#4b8b3b", "#3d7a30", 30, 30),
      vertexColors: true,
      roughness: 0.95,
    });
    const ground = new THREE.Mesh(terrainGeo, terrainMat);
    ground.receiveShadow = true;
    etecGroup.add(ground);
  }

  // Pátio cimentado interno dentro de todos os muros (x = -33.6..33.6, z = -28.6..19.6)
  const campusFloor = new THREE.Mesh(new THREE.BoxGeometry(67.2, 0.12, 48.2), concreteMat);
  campusFloor.position.set(0, 0.06, -4.5);
  campusFloor.receiveShadow = true;
  etecGroup.add(campusFloor);

  // Calçada externa dividida em 3 trechos (deixando abertos os cruzamentos da Rua Oeste x=-42 e Rua Leste x=88.6 — sem calçada no meio da rua!)
  [
    [-72.55, 54.9],  // x = -100.0 .. -45.1
    [23.05, 123.9],  // x =  -38.9 .. +85.0
    [114.1, 43.8],   // x =  +92.2 .. +136.0
  ].forEach(([sx, sw]) => {
    const swMesh = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.14, 3.2), yardMat);
    swMesh.position.set(sx, 0.07, 21.6);
    swMesh.receiveShadow = true;
    etecGroup.add(swMesh);
  });

  const street = new THREE.Mesh(new THREE.PlaneGeometry(260, 6.8), asphaltMat);
  street.rotation.x = -Math.PI / 2;
  street.position.set(15, 0.04, 26.5);
  street.receiveShadow = true;
  etecGroup.add(street);

  const streetDashMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.55,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const crosswalkMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.7,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  for (let dx = -108; dx <= 136; dx += 5.0) {
    if (Math.abs(dx) < 3.6 || (dx > 26.0 && dx < 33.0) || (dx > 84.5 && dx < 92.5)) continue;
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.18), streetDashMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(dx, 0.06, 26.5);
    etecGroup.add(dash);
  }
  [0, 29.5].forEach((cwCenterX) => {
    for (let cx = cwCenterX - 2.8; cx <= cwCenterX + 2.81; cx += 0.8) {
      const cw = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 5.2), crosswalkMat);
      cw.rotation.x = -Math.PI / 2;
      cw.position.set(cx, 0.06, 26.5);
      etecGroup.add(cw);
    }
  });

  // ===================== MUROS CERCANDO TODA A ETECAMP =====================
  function addCampusWall(cx, cz, w, d, h = 2.9, mat = grayWallMat, collide = true) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    wall.position.set(cx, h * 0.5, cz);
    wall.castShadow = true;
    wall.receiveShadow = true;
    etecGroup.add(wall);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.14, d + 0.08), wallCapMat);
    cap.position.set(cx, h + 0.07, cz);
    etecGroup.add(cap);
    if (collide) addObstacleBox(cx, cz, w + 0.1, d + 0.1, etecObstacles);
  }

  // Muro dos fundos (Norte), Oeste e Leste
  addCampusWall(0, -29.0, 68.4, 0.6, 3.0, grayWallMat, true);
  addCampusWall(-34.0, -4.5, 0.6, 49.4, 3.0, grayWallMat, true);
  addCampusWall(34.0, -4.5, 0.6, 49.4, 3.0, grayWallMat, true);

  // Muro Frontal da Rua (Salmão/Terracota) em z = +20.0 — Lados Invertidos!
  // Seg 1: x = -34..-26 | Portão Azul: x = -26..-18 | Seg 2: x = -18..-4 | Portão Principal: x = -4..+4 | Seg 3: x = +4..+20 | Portão Automático: x = +20..+28 | Seg 4: x = +28..+34
  addCampusWall(-30.0, 20.0, 8.0, 0.6, 2.8, salmonWallMat, true);
  addCampusWall(-11.0, 20.0, 14.0, 0.6, 2.8, salmonWallMat, true);
  addCampusWall(12.0, 20.0, 16.0, 0.6, 2.8, salmonWallMat, true);
  addCampusWall(31.0, 20.0, 6.0, 0.6, 2.8, salmonWallMat, true);

  // Portão Azul da Quadra encaixado no muro frontal (lado ESQUERDO: x = -26..-18)
  const blueCourtGate = new THREE.Mesh(new THREE.BoxGeometry(8.0, 2.65, 0.28), blueGateMat);
  blueCourtGate.position.set(-22.0, 1.325, 20.0);
  blueCourtGate.castShadow = true;
  etecGroup.add(blueCourtGate);
  addObstacleBox(-22.0, 20.0, 8.0, 0.65, etecObstacles);

  // Portão Principal — ENTRADA PRINCIPAL (FRENTE) (x = -4..+4, z = 20.0 — aberto!)
  [-4.1, 4.1].forEach((px) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.75, 3.8, 0.75), buildingMat);
    col.position.set(px, 1.9, 20.0);
    col.castShadow = true;
    etecGroup.add(col);
  });
  const mainGateArch = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.75, 0.8), cpsRedMat);
  mainGateArch.position.set(0, 3.85, 20.0);
  etecGroup.add(mainGateArch);
  const mainGateSign = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.85, 0.14),
    new THREE.MeshBasicMaterial({
      map: createWoodSignTexture("ETECAMP", "", "#991b1b", "#fef08a"),
    })
  );
  mainGateSign.position.set(0, 4.55, 20.38);
  etecGroup.add(mainGateSign);

  // Floreiras ajardinadas flanqueando a Entrada Principal + postes de iluminação na rua!
  [-6.2, 6.2].forEach((fx) => {
    const planter = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.52, 0.85), buildingMat);
    planter.position.set(fx, 0.32, 20.85);
    const bush = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.42, 0.62), new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 }));
    bush.position.set(fx, 0.72, 20.85);
    etecGroup.add(planter, bush);
  });
  [-28, -10, 10, 28].forEach((lx) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 6.2, 8), steelMat);
    pole.position.set(lx, 3.1, 22.8);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.6), steelMat);
    arm.position.set(lx, 6.1, 23.5);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.62), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
    bulb.position.set(lx, 6.02, 24.1);
    etecGroup.add(pole, arm, bulb);
  });

  // Caixa d'água cilíndrica branca icônica Reformulada (anéis de reforço, faixa CPS, escada lateral e cúpula!)
  const wtGroup = new THREE.Group();
  wtGroup.position.set(-6.0, 0, 17.8);
  const wtBase = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.62, 0.42, 20), steelMat);
  wtBase.position.y = 0.21;
  const waterTower = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.38, 9.5, 22), whiteMat);
  waterTower.position.y = 4.95;
  waterTower.castShadow = true;
  const wtBand = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.36, 0.62, 22), cpsRedMat);
  wtBand.position.y = 7.8;
  wtGroup.add(wtBase, waterTower, wtBand);
  [2.4, 5.0, 7.2, 9.4].forEach((ry) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.37, 0.04, 6, 22), steelMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = ry;
    wtGroup.add(ring);
  });
  // Escada vertical de manutenção na lateral leste da caixa d'água (virada p/ o acesso central)
  [-0.18, 0.18].forEach((rz) => {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 9.3, 6), darkMetalMat);
    rail.position.set(1.46, 4.85, rz);
    wtGroup.add(rail);
  });
  for (let ly = 0.8; ly <= 9.2; ly += 0.55) {
    const rung = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.38), darkMetalMat);
    rung.position.set(1.46, ly, 0);
    wtGroup.add(rung);
  }
  const towerCap = new THREE.Mesh(new THREE.CylinderGeometry(1.44, 1.44, 0.26, 22), steelMat);
  towerCap.position.y = 9.78;
  const towerDome = new THREE.Mesh(new THREE.ConeGeometry(1.36, 0.55, 22), steelMat);
  towerDome.position.y = 10.18;
  wtGroup.add(towerCap, towerDome);
  etecGroup.add(wtGroup);
  addObstacleBox(-6.0, 17.8, 3.0, 3.0, etecObstacles);

  // Portão Automático do Estacionamento (lado DIREITO: x = +20..+28, z = 20.0 — abre sozinho ao chegar perto!)
  const autoGateGroup = new THREE.Group();
  autoGateGroup.position.set(24.0, 0, 20.0);
  const gatePanel = new THREE.Mesh(new THREE.BoxGeometry(7.9, 2.55, 0.22), steelMat);
  gatePanel.position.y = 1.32;
  gatePanel.castShadow = true;
  autoGateGroup.add(gatePanel);
  for (let gx = -3.4; gx <= 3.4; gx += 0.85) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.45, 0.28), darkMetalMat);
    bar.position.set(gx, 1.32, 0);
    autoGateGroup.add(bar);
  }
  const warnStripe = new THREE.Mesh(new THREE.BoxGeometry(7.92, 0.28, 0.26), yellowMat);
  warnStripe.position.y = 0.45;
  autoGateGroup.add(warnStripe);
  etecGroup.add(autoGateGroup);
  etecAutoGateMesh = autoGateGroup;
  etecAutoGateOpen = 0;
  etecAutoGateCollider = { minX: 20.0, maxX: 28.0, minZ: 19.65, maxZ: 20.35 };
  etecObstacles.push(etecAutoGateCollider);

  // Motor + Farolete sensor do Portão Automático (lado direito)
  const gateMotor = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.7, 0.55), darkMetalMat);
  gateMotor.position.set(28.4, 0.35, 19.3);
  etecGroup.add(gateMotor);
  etecAutoGateLightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 0.7,
  });
  const gateBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.26, 10), etecAutoGateLightMat);
  gateBeacon.position.set(19.8, 3.05, 20.0);
  etecGroup.add(gateBeacon);

  // ===================== ESTACIONAMENTO (DIREITA — ABERTO E DENTRO DO MURO!) =====================
  const parkingLot = new THREE.Mesh(new THREE.PlaneGeometry(19.5, 29.0), parkingFloorMat);
  parkingLot.rotation.x = -Math.PI / 2;
  parkingLot.position.set(23.2, 0.135, 2.5);
  parkingLot.receiveShadow = true;
  etecGroup.add(parkingLot);

  // Vagas pintadas no estacionamento (lado direito encostado no muro leste)
  for (let pz = -9.0; pz <= 11.0; pz += 4.0) {
    const stallLine = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.14), whiteMat);
    stallLine.rotation.x = -Math.PI / 2;
    stallLine.position.set(30.0, 0.145, pz);
    etecGroup.add(stallLine);
  }

  // Helper de carro estacionado 3D (usado no estacionamento e na rua)
  function addParkedCar(cx, cz, yaw, colorHex, collide = true) {
    const car = new THREE.Group();
    car.position.set(cx, 0.12, cz);
    car.rotation.y = yaw;
    const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.42, roughness: 0.36 });
    const winGlass = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.15 });
    const headLightMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
    const tailLightMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });
    const hubMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8, roughness: 0.2 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.68, 4.15), bodyMat);
    body.position.y = 0.62;
    body.castShadow = true;
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.16, 1.15), bodyMat);
    hood.position.set(0, 0.96, 1.38);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.62, 2.08), winGlass);
    cabin.position.set(0, 1.24, -0.15);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.1, 1.92), bodyMat);
    roof.position.set(0, 1.56, -0.15);
    const bumperF = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.2, 0.2), darkMetalMat);
    bumperF.position.set(0, 0.38, 2.08);
    const bumperR = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.2, 0.2), darkMetalMat);
    bumperR.position.set(0, 0.38, -2.08);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.06), darkMetalMat);
    grille.position.set(0, 0.64, 2.08);
    car.add(body, hood, cabin, roof, bumperF, bumperR, grille);

    [-0.68, 0.68].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.06), headLightMat);
      hl.position.set(lx, 0.68, 2.08);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.06), tailLightMat);
      tl.position.set(lx, 0.72, -2.08);
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.12), bodyMat);
      mirror.position.set(lx > 0 ? 1.0 : -1.0, 1.06, 0.52);
      car.add(hl, tl, mirror);
    });

    [[-0.95, 0.34, 1.26], [0.95, 0.34, 1.26], [-0.95, 0.34, -1.26], [0.95, 0.34, -1.26]].forEach(([wx, wy, wz]) => {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 12), wheelMat);
      wh.rotation.z = Math.PI / 2;
      wh.position.set(wx, wy, wz);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.26, 10), hubMat);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(wx, wy, wz);
      car.add(wh, hub);
    });
    etecGroup.add(car);
    if (collide) {
      const horiz = Math.abs(Math.sin(yaw)) > 0.7;
      const bw = horiz ? 4.25 : 2.02;
      const bd = horiz ? 2.02 : 4.25;
      const rw = horiz ? 2.08 : 1.76;
      const rd = horiz ? 1.76 : 2.08;
      const rOffX = horiz ? -Math.sin(yaw) * 0.15 : 0;
      const rOffZ = horiz ? 0 : -Math.cos(yaw) * 0.15;
      // Hitbox sólida na lateral + altura pulável p/ subir no capô (1.08m) e no teto (1.72m)!
      addObstacleBox(cx, cz, bw, bd, etecObstacles, { standableTopY: 1.08, hitHeight: 1.08 });
      addObstacleBox(cx + rOffX, cz + rOffZ, rw, rd, etecObstacles, { standableTopY: 1.72, hitHeight: 1.72 });
      etecCarPlatforms.push(
        { minX: cx - bw * 0.5, maxX: cx + bw * 0.5, minZ: cz - bd * 0.5, maxZ: cz + bd * 0.5, topY: 1.08 },
        { minX: cx + rOffX - rw * 0.5, maxX: cx + rOffX + rw * 0.5, minZ: cz + rOffZ - rd * 0.5, maxZ: cz + rOffZ + rd * 0.5, topY: 1.72 }
      );
    }
  }

  // Carros estacionados encostados no muro leste (lado direito, com hitbox sólida + pulável em cima!)
  addParkedCar(30.2, -7.0, -Math.PI / 2, 0x991b1b, true);
  addParkedCar(30.2, -3.0, -Math.PI / 2, 0x1d4ed8, true);
  addParkedCar(30.2, 5.0, -Math.PI / 2, 0xe2e8f0, true);
  addParkedCar(30.2, 9.0, -Math.PI / 2, 0x1f2937, true);

  // ===================== NPC GORDÃO NO CANTO DO ESTACIONAMENTO (CAMPO GRAVITACIONAL!) =====================
  {
    const gPos = new THREE.Vector3(15.6, 0.14, -9.8);
    const gGrp = new THREE.Group();
    gGrp.position.copy(gPos);
    const gBaseYaw = Math.PI * 0.25; // Do outro lado do estacionamento, virado pro meio
    gGrp.rotation.y = gBaseYaw;

    const gHoodieMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.86 });
    const gHoodieShade = new THREE.MeshStandardMaterial({ color: 0x090b0f, roughness: 0.9 });
    const gCordMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });
    const gSkinMat = new THREE.MeshStandardMaterial({ color: 0xf4d2b8, roughness: 0.62 });
    const gSkinShade = new THREE.MeshStandardMaterial({ color: 0xdfb292, roughness: 0.68 });
    const gHairMat = new THREE.MeshStandardMaterial({ color: 0x1c1511, roughness: 0.92 });
    const gPantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
    const gShoeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });
    const gSoleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 });
    const gGlassFrameMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.35, metalness: 0.75 });
    const gLensMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.12, metalness: 0.2, transparent: true, opacity: 0.34 });

    // Pernas curtas e firmes + tênis
    const makeGLeg = (sx) => {
      const lg = new THREE.Group();
      lg.position.set(sx * 0.36, 0.66, 0);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.56, 10), gPantsMat);
      thigh.position.y = -0.26;
      thigh.castShadow = true;
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.38), gShoeMat);
      shoe.position.set(0, -0.58, 0.06);
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.04, 0.4), gSoleMat);
      sole.position.set(0, -0.64, 0.06);
      lg.add(thigh, shoe, sole);
      return lg;
    };
    // Pivot central de massa (y = 1.44) para cambalhota girar perfeitamente sem afundar no chão!
    const gRollPivot = new THREE.Group();
    gRollPivot.position.set(0, 1.44, 0);
    const gBodyInner = new THREE.Group();
    gBodyInner.position.set(0, -1.44, 0);
    gRollPivot.add(gBodyInner);
    gGrp.add(gRollPivot);

    const gLLeg = makeGLeg(-1);
    const gRLeg = makeGLeg(1);
    gBodyInner.add(gLLeg, gRLeg);

    // Corpo BEM REDONDO e GRANDE com blusa de frio preta (moletom canguru!)
    const gBelly = new THREE.Mesh(new THREE.SphereGeometry(1.06, 22, 18), gHoodieMat);
    gBelly.scale.set(1.12, 1.0, 1.08);
    gBelly.position.set(0, 1.44, 0);
    gBelly.castShadow = true;
    gBelly.receiveShadow = true;
    gBodyInner.add(gBelly);

    // Barra inferior do moletom + bolso canguru frontal + capuz nas costas + cordinhas
    const gHem = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.84, 0.24, 18), gHoodieShade);
    gHem.position.set(0, 0.68, 0);
    const gPocket = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.38, 0.16), gHoodieShade);
    gPocket.position.set(0, 1.12, 1.05);
    gPocket.rotation.x = 0.24;
    const gHoodBack = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), gHoodieShade);
    gHoodBack.scale.set(1.1, 0.72, 0.85);
    gHoodBack.position.set(0, 2.28, -0.44);
    const gCollar = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.09, 8, 16), gHoodieShade);
    gCollar.rotation.x = Math.PI / 2;
    gCollar.position.set(0, 2.38, 0.02);
    [-0.1, 0.1].forEach((cx) => {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.42, 6), gCordMat);
      cord.position.set(cx, 2.16, 0.68);
      cord.rotation.x = -0.58;
      gBodyInner.add(cord);
    });
    gBodyInner.add(gHem, gPocket, gHoodBack, gCollar);

    // Braços grossos de moletom preto
    const makeGArm = (sx) => {
      const ag = new THREE.Group();
      ag.position.set(sx * 1.12, 1.88, 0.04);
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.78, 10), gHoodieMat);
      sleeve.position.set(sx * 0.08, -0.34, 0);
      sleeve.rotation.z = sx * 0.22;
      sleeve.castShadow = true;
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.17, 0.1, 10), gHoodieShade);
      cuff.position.set(sx * 0.17, -0.72, 0);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), gSkinMat);
      hand.position.set(sx * 0.18, -0.84, 0.02);
      ag.add(sleeve, cuff, hand);
      return ag;
    };
    const gLArm = makeGArm(-1);
    const gRArm = makeGArm(1);
    gBodyInner.add(gLArm, gRArm);

    // Cabeça branca redonda + papada + rosto + óculos retângulo fino + cabelo cacheado!
    const gHeadGroup = new THREE.Group();
    gHeadGroup.position.set(0, 2.74, 0.05);

    const gHead = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 14), gSkinMat);
    gHead.scale.set(1.06, 0.98, 1.0);
    gHead.castShadow = true;
    const gChin = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), gSkinShade);
    gChin.scale.set(1.22, 0.56, 0.95);
    gChin.position.set(0, -0.27, 0.08);
    const gNose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), gSkinShade);
    gNose.position.set(0, -0.02, 0.38);
    const gMouth = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.036, 0.03), new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.7 }));
    gMouth.position.set(0, -0.15, 0.355);
    gMouth.rotation.z = 0.08;
    gHeadGroup.add(gHead, gChin, gNose, gMouth);

    // Olhos + sobrancelhas + ÓCULOS RETÂNGULO FINO!
    const gEyeWMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const gEyePMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
    [-0.135, 0.135].forEach((ex) => {
      const ew = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.048, 0.02), gEyeWMat);
      ew.position.set(ex, 0.06, 0.355);
      const ep = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.042, 0.024), gEyePMat);
      ep.position.set(ex, 0.06, 0.36);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.026, 0.022), gHairMat);
      brow.position.set(ex, 0.125, 0.358);
      brow.rotation.z = ex < 0 ? -0.14 : 0.14;

      // Armação retangular fina dos óculos
      const fTop = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.014, 0.018), gGlassFrameMat);
      fTop.position.set(ex, 0.095, 0.385);
      const fBot = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.014, 0.018), gGlassFrameMat);
      fBot.position.set(ex, 0.025, 0.385);
      const fL = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.082, 0.018), gGlassFrameMat);
      fL.position.set(ex - 0.078, 0.06, 0.385);
      const fR = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.082, 0.018), gGlassFrameMat);
      fR.position.set(ex + 0.078, 0.06, 0.385);
      const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.148, 0.062), gLensMat);
      lens.position.set(ex, 0.06, 0.385);
      const temple = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.34), gGlassFrameMat);
      temple.position.set(ex < 0 ? -0.22 : 0.22, 0.07, 0.22);
      gHeadGroup.add(ew, ep, brow, fTop, fBot, fL, fR, lens, temple);
    });
    const gBridge = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.014, 0.018), gGlassFrameMat);
    gBridge.position.set(0, 0.072, 0.388);
    gHeadGroup.add(gBridge);

    // Cabelo cacheado volumoso (cachinhos 3D no topo, laterais e nuca!)
    const curlCoords = [
      [0, 0.36, 0.12, 0.14], [-0.14, 0.35, 0.14, 0.13], [0.14, 0.35, 0.14, 0.13],
      [-0.26, 0.28, 0.08, 0.12], [0.26, 0.28, 0.08, 0.12],
      [0, 0.4, -0.04, 0.15], [-0.16, 0.38, -0.04, 0.14], [0.16, 0.38, -0.04, 0.14],
      [-0.3, 0.26, -0.08, 0.13], [0.3, 0.26, -0.08, 0.13],
      [-0.34, 0.12, -0.04, 0.12], [0.34, 0.12, -0.04, 0.12],
      [0, 0.34, -0.22, 0.14], [-0.18, 0.3, -0.22, 0.13], [0.18, 0.3, -0.22, 0.13],
      [0, 0.18, -0.32, 0.13], [-0.2, 0.14, -0.28, 0.12], [0.2, 0.14, -0.28, 0.12],
      [-0.08, 0.32, 0.24, 0.11], [0.09, 0.31, 0.24, 0.11],
    ];
    curlCoords.forEach(([cx, cy, cz, cr]) => {
      const curl = new THREE.Mesh(new THREE.DodecahedronGeometry(cr, 1), gHairMat);
      curl.position.set(cx, cy, cz);
      curl.castShadow = true;
      gHeadGroup.add(curl);
    });
    gBodyInner.add(gHeadGroup);

    // Anéis visuais da Gravidade no chão do estacionamento!
    const gAuraRing1 = new THREE.Mesh(
      new THREE.RingGeometry(2.0, 2.35, 36),
      new THREE.MeshBasicMaterial({ color: 0xa855f7, side: THREE.DoubleSide, transparent: true, opacity: 0.42 })
    );
    gAuraRing1.rotation.x = -Math.PI / 2;
    gAuraRing1.position.y = 0.05;
    const gAuraRing2 = new THREE.Mesh(
      new THREE.RingGeometry(4.4, 4.75, 40),
      new THREE.MeshBasicMaterial({ color: 0x7e22ce, side: THREE.DoubleSide, transparent: true, opacity: 0.25 })
    );
    gAuraRing2.rotation.x = -Math.PI / 2;
    gAuraRing2.position.y = 0.045;
    gGrp.add(gAuraRing1, gAuraRing2);

    // Plaquinha de nome "GORDÃO 🌀" acima da cabeça
    const gNameC = document.createElement("canvas");
    gNameC.width = 256;
    gNameC.height = 56;
    const gnc = gNameC.getContext("2d");
    gnc.fillStyle = "rgba(15, 23, 42, 0.86)";
    gnc.fillRect(10, 6, 236, 42);
    gnc.strokeStyle = "#a855f7";
    gnc.lineWidth = 3;
    gnc.strokeRect(10, 6, 236, 42);
    gnc.fillStyle = "#f3e8ff";
    gnc.font = "900 22px sans-serif";
    gnc.textAlign = "center";
    gnc.fillText("GORDÃO 🌀", 128, 35);
    const gTag = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gNameC), transparent: true, depthTest: false }));
    gTag.scale.set(2.3, 0.5, 1);
    gTag.position.set(0, 3.65, 0);
    gTag.visible = false;
    gGrp.add(gTag);

    etecGroup.add(gGrp);
    gordaoEntity = {
      id: "gordao",
      name: "Gordão",
      mesh: gGrp,
      pos: gPos.clone(),
      home: gPos.clone(),
      baseYaw: gBaseYaw,
      headGroup: gHeadGroup,
      lArm: gLArm,
      rArm: gRArm,
      lLeg: gLLeg,
      rLeg: gRLeg,
      rollPivot: gRollPivot,
      bellyMesh: gBelly,
      hoodieMat: gHoodieMat,
      auraRing1: gAuraRing1,
      auraRing2: gAuraRing2,
      tag: gTag,
      calmTimer: 0,
      tauntCd: 0,
      blastVel: null,
      blastTimer: 0,
      bossMode: false,
      hp: 1250,
      maxHp: 1250,
      hitFlash: 0,
      bossState: "chase",
      stateTimer: 0,
      slamCd: 1.6,
      rollCd: 5.5,
      specialCd: 10.5,
      rollDirX: 0,
      rollDirZ: 1,
      rollHitDone: false,
      slamHitDone: false,
      specialBlastDone: false,
    };
  }
  // Carros na Rua João Julião Moreira (com hitbox sólida + pulável em cima, sem bloquear a faixa da escada!)
  addParkedCar(-18.0, 28.6, Math.PI / 2, 0xcbd5e1, true);
  addParkedCar(18.0, 28.6, -Math.PI / 2, 0x991b1b, true);
  addParkedCar(24.6, 28.6, -Math.PI / 2, 0x475569, true);

  // ===================== QUADRA POLIESPORTIVA (CHÃO DESGASTADO SEM COR + REDE COLADA NA PAREDE!) =====================
  const wornCourtMat = new THREE.MeshStandardMaterial({
    map: createWornConcreteTexture(),
    color: 0xd4d6d2,
    roughness: 0.96,
    metalness: 0.02,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const court = new THREE.Mesh(new THREE.PlaneGeometry(16.5, 19.5), wornCourtMat);
  court.rotation.x = -Math.PI / 2;
  court.position.set(-23.2, 0.145, 6.2);
  court.receiveShadow = true;
  etecGroup.add(court);

  // Marcações bem desgastadas/apagadas no cimento cru (lado esquerdo)
  const fadedLineMat = new THREE.MeshStandardMaterial({
    color: 0xe2e4e0,
    transparent: true,
    opacity: 0.36,
    roughness: 0.95,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  [
    [-23.2, 15.6, 15.4, 0.16],
    [-23.2, -3.2, 15.4, 0.16],
    [-15.5, 6.2, 0.16, 18.8],
    [-30.9, 6.2, 0.16, 18.8],
    [-23.2, 6.2, 15.4, 0.16],
  ].forEach(([lx, lz, lw, ld]) => {
    const ln = new THREE.Mesh(new THREE.PlaneGeometry(lw, ld), fadedLineMat);
    ln.rotation.x = -Math.PI / 2;
    ln.position.set(lx, 0.155, lz);
    etecGroup.add(ln);
  });
  const centerRing = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.26, 28), fadedLineMat);
  centerRing.rotation.x = -Math.PI / 2;
  centerRing.position.set(-23.2, 0.155, 6.2);
  etecGroup.add(centerRing);

  // Aro + rede de basquete colado direto na parede oeste do prédio (x = -11.0, z = 1.6 — sem poste nem tabela!)
  const hoopGroup = new THREE.Group();
  hoopGroup.position.set(-11.0, 0.12, 1.6);
  const rimOrangeMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.42 });
  const wallBracket = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.24), darkMetalMat);
  wallBracket.position.set(-0.04, 3.12, 0);
  const hoopRim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 10, 20), rimOrangeMat);
  hoopRim.rotation.x = Math.PI / 2;
  hoopRim.position.set(-0.38, 3.12, 0);
  const hoopNet = new THREE.Mesh(
    new THREE.CylinderGeometry(0.30, 0.19, 0.46, 12, 2, true),
    new THREE.MeshBasicMaterial({ color: 0xf8fafc, wireframe: true })
  );
  hoopNet.position.set(-0.38, 2.87, 0);
  hoopGroup.add(wallBracket, hoopRim, hoopNet);
  etecGroup.add(hoopGroup);


  // Bola de Basquete 3D interativa no centro da Quadra Aberta (lado esquerdo)!
  const ballGroup = new THREE.Group();
  ballGroup.position.set(-23.2, 0.405, 6.2);
  const bballMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.62 });
  const ballSphere = new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 16), bballMat);
  ballSphere.castShadow = true;
  ballGroup.add(ballSphere);
  const seamMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
  const seamRingGeo = new THREE.TorusGeometry(0.261, 0.011, 6, 24);
  const seam1 = new THREE.Mesh(seamRingGeo, seamMat);
  const seam2 = new THREE.Mesh(seamRingGeo, seamMat);
  seam2.rotation.y = Math.PI / 2;
  const seam3 = new THREE.Mesh(seamRingGeo, seamMat);
  seam3.rotation.x = Math.PI / 2;
  ballGroup.add(seam1, seam2, seam3);
  etecGroup.add(ballGroup);
  etecBall = { mesh: ballGroup, vx: 0, vy: 0, vz: 0, scoredCd: 0 };

  // ===================== NPC MURILO (ATRÁS DA ETEC: SENTADO NO BANCO COM GUITARRA & MICROFONE!) =====================
  (function buildMuriloBehindEtec() {
    const mPos = new THREE.Vector3(7.5, 0.12, -24.5);
    const mg = new THREE.Group();
    mg.position.copy(mPos);
    mg.rotation.y = 0; // Sentado exatamente no banco do meio dos fundos da ETEC, virado para o pátio (+Z)!

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.85 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.65 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x8d5524, roughness: 0.72 }); // Moreno igual o Pão!
    const afroMat = new THREE.MeshStandardMaterial({ color: 0x14110f, roughness: 0.95 }); // Black power médio
    const hoodieMat = new THREE.MeshStandardMaterial({ color: 0x121318, roughness: 0.86 }); // Blusa de frio preta
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.82 }); // Calça cinza
    const sneakerMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 }); // Tênis branco
    const soleMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });
    const guitarRedMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.25, metalness: 0.35 }); // Red Special / Queen!
    const guitarPickMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    const guitarNeckMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 });
    const micSilverMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.25, metalness: 0.85 });

    // Sentado direto no banco existente dos fundos da ETEC (7.5, -24.5)!

    // Amplificadorzinho de guitarra do lado do banco!
    const amp = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 0.34), ironMat);
    amp.position.set(-1.55, 0.24, 0.05);
    amp.rotation.y = 0.28;
    amp.castShadow = true;
    const ampGrill = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.32, 0.02), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 }));
    ampGrill.position.set(-1.55, 0.20, 0.22);
    ampGrill.rotation.y = 0.28;
    const ampLed = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.03), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    ampLed.position.set(-1.38, 0.41, 0.19);
    mg.add(amp, ampGrill, ampLed);

    // Corpo do Murilo sentado no banco
    const mBody = new THREE.Group();
    // Coxas sentadas (calça cinza) + pernas dobradas + tênis branco!
    [-0.18, 0.18].forEach((sx) => {
      const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.52), pantsMat);
      thigh.position.set(sx, 0.66, 0.18);
      const shin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.22), pantsMat);
      shin.position.set(sx, 0.36, 0.42);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.15, 0.36), sneakerMat);
      shoe.position.set(sx, 0.09, 0.48);
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.04, 0.37), soleMat);
      sole.position.set(sx, 0.02, 0.48);
      mBody.add(thigh, shin, shoe, sole);
    });

    // Tronco com blusa de frio preta (capuz atrás + bolso canguru na frente)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.78, 0.38), hoodieMat);
    torso.position.set(0, 1.12, -0.04);
    torso.castShadow = true;
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.22, 0.20), hoodieMat);
    hood.position.set(0, 1.44, -0.24);
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.06), hoodieMat);
    pocket.position.set(0, 0.88, 0.17);
    mBody.add(torso, hood, pocket);

    // Cabeça do Murilo (moreno igual o Pão + Black Power médio bem modelado!)
    const headG = new THREE.Group();
    headG.position.set(0, 1.76, -0.02);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 0.46), skinMat);
    head.castShadow = true;
    headG.add(head);

    // Olhos, sobrancelhas e boca cantando
    const eyeW = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const eyeD = new THREE.MeshBasicMaterial({ color: 0x1a120b });
    [-0.10, 0.10].forEach((ex) => {
      const ew = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.02), eyeW);
      ew.position.set(ex, 0.04, 0.232);
      const ep = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.042, 0.024), eyeD);
      ep.position.set(ex, 0.04, 0.236);
      const br = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.025, 0.02), afroMat);
      br.position.set(ex, 0.11, 0.234);
      headG.add(ew, ep, br);
    });
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.065, 0.02), new THREE.MeshBasicMaterial({ color: 0x3b0f12 }));
    mouth.position.set(0, -0.11, 0.234);
    headG.add(mouth);

    // Cabelo Black Power MÉDIO (cúpula cacheada volumosa e equilibrada)
    const afroMain = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 1), afroMat);
    afroMain.position.set(0, 0.22, -0.04);
    afroMain.scale.set(1.18, 0.96, 1.12);
    afroMain.castShadow = true;
    const afroL = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 1), afroMat);
    afroL.position.set(-0.28, 0.14, -0.04);
    const afroR = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 1), afroMat);
    afroR.position.set(0.28, 0.14, -0.04);
    const afroBack = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), afroMat);
    afroBack.position.set(0, 0.10, -0.26);
    headG.add(afroMain, afroL, afroR, afroBack);
    mBody.add(headG);

    // Braços (esquerdo segura o braço da guitarra; direito palheta as cordas!)
    const lArm = new THREE.Group();
    lArm.position.set(-0.42, 1.38, -0.02);
    const lSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.56, 0.20), hoodieMat);
    lSleeve.position.set(0.06, -0.22, 0.22);
    lSleeve.rotation.set(-0.85, 0, 0.35);
    const lHand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), skinMat);
    lHand.position.set(0.18, -0.36, 0.46);
    lArm.add(lSleeve, lHand);

    const rArm = new THREE.Group();
    rArm.position.set(0.42, 1.38, -0.02);
    const rSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.54, 0.20), hoodieMat);
    rSleeve.position.set(-0.10, -0.24, 0.20);
    rSleeve.rotation.set(-0.78, 0, -0.45);
    const rHand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), skinMat);
    rHand.position.set(-0.24, -0.40, 0.42);
    rArm.add(rSleeve, rHand);
    mBody.add(lArm, rArm);

    // GUITARRA ELÉTRICA estilizada apoiada no colo/peito do Murilo!
    const guitarG = new THREE.Group();
    guitarG.position.set(0.06, 0.96, 0.28);
    guitarG.rotation.set(0.12, 0.08, -0.34);
    const gBody1 = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.34, 0.08), guitarRedMat);
    gBody1.position.set(0.12, 0, 0);
    const gBody2 = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.08, 12), guitarRedMat);
    gBody2.rotation.x = Math.PI / 2;
    gBody2.position.set(0.24, -0.02, 0);
    const gPickguard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.20, 0.09), guitarPickMat);
    gPickguard.position.set(0.10, -0.02, 0.005);
    const gNeck = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.085, 0.055), guitarNeckMat);
    gNeck.position.set(-0.46, 0.02, 0.01);
    const gHeadstock = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.13, 0.055), guitarRedMat);
    gHeadstock.position.set(-0.96, 0.04, 0.01);
    guitarG.add(gBody1, gBody2, gPickguard, gNeck, gHeadstock);
    mBody.add(guitarG);

    // Pedestal com MICROFONE na frente do Murilo!
    const micStandBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.05, 10), ironMat);
    micStandBase.position.set(0.12, 0.03, 0.92);
    const micPole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.52, 8), ironMat);
    micPole.position.set(0.12, 0.78, 0.92);
    const micBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.62, 6), ironMat);
    micBoom.position.set(0.06, 1.58, 0.68);
    micBoom.rotation.x = 1.25;
    const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), micSilverMat);
    micHead.position.set(0.01, 1.66, 0.42);
    mg.add(micStandBase, micPole, micBoom, micHead);

    // Tag flutuante "🎸🎤 MUROLA"
    const mc = document.createElement("canvas");
    mc.width = 256; mc.height = 56;
    const mctx = mc.getContext("2d");
    mctx.fillStyle = "rgba(18, 16, 28, 0.88)"; mctx.fillRect(6, 6, 244, 44);
    mctx.strokeStyle = "#f43f5e"; mctx.lineWidth = 3; mctx.strokeRect(6, 6, 244, 44);
    mctx.fillStyle = "#fda4af"; mctx.font = "900 20px sans-serif"; mctx.textAlign = "center";
    mctx.fillText("🎸🎤 MUROLA", 128, 35);
    const mTag = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(mc), transparent: true, depthTest: false }));
    mTag.scale.set(2.2, 0.48, 1);
    mTag.position.set(0, 2.55, 0);
    mTag.visible = false;
    mg.add(mBody, mTag);

    etecGroup.add(mg);

    muriloEntity = {
      id: "murilo",
      name: "Murola",
      mesh: mg,
      pos: mPos.clone(),
      headGroup: headG,
      rArm,
      mouth,
      tag: mTag,
      singCd: 2.2,
    };
  })();

  // ===================== PRÉDIO PRINCIPAL DA ETECAMP (BLOCOS + CORREDOR CENTRAL) =====================
  // Prédio central x = -11..+11, z = -16..+8 (corredor comprido no meio + blocos de salas nas laterais igual à foto!)
  const schoolBody = new THREE.Mesh(new THREE.BoxGeometry(22.0, 4.6, 24.0), buildingMat);
  schoolBody.position.set(0, 2.3, -4.0);
  schoolBody.castShadow = true;
  schoolBody.receiveShadow = true;
  etecGroup.add(schoolBody);
  addObstacleBox(0, -4.0, 22.0, 24.0, etecObstacles);

  // Telhado comprido de duas águas do corredor central (correndo de frente a fundos, fiel à foto!)
  const corridorRoofL = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.18, 25.4), roofCorrugMat);
  corridorRoofL.position.set(-1.55, 5.25, -4.0);
  corridorRoofL.rotation.z = 0.26;
  const corridorRoofR = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.18, 25.4), roofCorrugMat);
  corridorRoofR.position.set(1.55, 5.25, -4.0);
  corridorRoofR.rotation.z = -0.26;
  etecGroup.add(corridorRoofL, corridorRoofR);

  // Blocos de telhado das salas (faixa vermelha deslocada 0.16m para fora da parede — ZERO z-fighting/tremida!)
  [-11.8, -4.0, 3.8].forEach((bz) => {
    [-7.12, 7.12].forEach((bx) => {
      const blkBand = new THREE.Mesh(new THREE.BoxGeometry(8.08, 0.44, 7.26), cpsRedMat);
      blkBand.position.set(bx, 4.62, bz);
      const blkRoof = new THREE.Mesh(new THREE.BoxGeometry(7.86, 0.28, 7.04), roofCorrugMat);
      blkRoof.position.set(bx, 4.96, bz);
      blkRoof.castShadow = true;
      etecGroup.add(blkBand, blkRoof);
    });
  });

  // Base cimentada + pilastras arquitetônicas separando os blocos da ETECAMP!
  const schoolPlinth = new THREE.Mesh(new THREE.BoxGeometry(22.25, 0.55, 24.25), grayWallMat);
  schoolPlinth.position.set(0, 0.275, -4.0);
  etecGroup.add(schoolPlinth);
  [-11.04, 11.04].forEach((px) => {
    [-15.8, -8.0, 0.0, 7.8].forEach((pz) => {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.6, 0.42), wallCapMat);
      pil.position.set(px, 2.3, pz);
      etecGroup.add(pil);
    });
  });

  // Janelas emolduradas com divisórias de alumínio e peitoril nas fachadas frente, fundos e laterais!
  const addFacadeWindow = (x, y, z, w, rotY = 0) => {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    wg.rotation.y = rotY;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, 1.36, 0.14), steelMat);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(w, 1.18, 0.16), glassMat);
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.2, 0.18), steelMat);
    const barH = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.06, 0.18), steelMat);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.1, 0.28), whiteMat);
    sill.position.set(0, -0.7, 0.08);
    wg.add(frame, pane, barV, barH, sill);
    etecGroup.add(wg);
  };
  [-8.0, -5.0, 5.0, 8.0].forEach((wx) => {
    addFacadeWindow(wx, 2.55, 8.04, 2.1, 0);
    addFacadeWindow(wx, 2.55, -16.04, 2.1, Math.PI);
  });
  [-11.5, -6.5, 5.0].forEach((wz) => {
    addFacadeWindow(-11.04, 2.55, wz, 2.4, -Math.PI / 2);
    addFacadeWindow(11.04, 2.55, wz, 2.4, Math.PI / 2);
  });

  // 1) ENTRADA FRONTAL DO CORREDOR COM AS SALAS (marquise apoiada em pilares metálicos + porta dupla envidraçada!)
  const frontAwning = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.28, 2.7), cpsRedMat);
  frontAwning.position.set(0, 3.68, 9.25);
  frontAwning.castShadow = true;
  etecGroup.add(frontAwning);
  [-2.85, 2.85].forEach((px) => {
    const fCol = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.6, 10), steelMat);
    fCol.position.set(px, 1.8, 10.35);
    fCol.castShadow = true;
    etecGroup.add(fCol);
  });
  const frontDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(3.48, 3.52, 0.18), steelMat);
  frontDoorFrame.position.set(0, 1.76, 8.06);
  const frontDoor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.4, 0.2), darkMetalMat);
  frontDoor.position.set(0, 1.7, 8.07);
  [-0.78, 0.78].forEach((dx) => {
    const dGlass = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.0, 0.22), glassMat);
    dGlass.position.set(dx, 2.1, 8.08);
    const pushBar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.26), whiteMat);
    pushBar.position.set(dx, 1.25, 8.09);
    etecGroup.add(dGlass, pushBar);
  });
  etecGroup.add(frontDoorFrame, frontDoor);

  // 2) ENTRADA LATERAL DO ESTACIONAMENTO PARA O CORREDOR (parede leste x = +11.0, z = 1.0)
  const parkAwning = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.25, 4.2), cpsRedMat);
  parkAwning.position.set(12.0, 3.62, 1.0);
  etecGroup.add(parkAwning);
  const parkDoor = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.35, 2.6), blueGateMat);
  parkDoor.position.set(11.06, 1.675, 1.0);
  etecGroup.add(parkDoor);

  // 3) ENTRADA ABERTA (CORREDOR) NOS FUNDOS (z = -16.0 — pilares azuis + cobertura igual à foto!)
  const backArchGroup = new THREE.Group();
  backArchGroup.position.set(0, 0, -16.0);
  [-2.15, 2.15].forEach((px) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.42, 3.55, 0.42), pillarBlueMat);
    col.position.set(px, 1.775, -2.1);
    col.castShadow = true;
    backArchGroup.add(col);
  });
  const backHeader = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.42, 2.5), whiteMat);
  backHeader.position.set(0, 3.72, -1.2);
  const backBlueTrim = new THREE.Mesh(new THREE.BoxGeometry(5.14, 0.2, 2.54), pillarBlueMat);
  backBlueTrim.position.set(0, 3.5, -1.2);
  const backGableL = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.16, 2.7), roofCorrugMat);
  backGableL.position.set(-1.3, 4.25, -1.2);
  backGableL.rotation.z = 0.34;
  const backGableR = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.16, 2.7), roofCorrugMat);
  backGableR.position.set(1.3, 4.25, -1.2);
  backGableR.rotation.z = -0.34;
  const backOpenVoid = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.4, 0.16), darkMetalMat);
  backOpenVoid.position.set(0, 1.7, -0.06);
  backArchGroup.add(backHeader, backBlueTrim, backGableL, backGableR, backOpenVoid);
  etecGroup.add(backArchGroup);

  // ===================== PARTE EXTERNA (FUNDOS) =====================

  // Bancos de pátio com encosto de madeira na parte externa dos fundos (espelhados p/ liberar a Sala de Automação à esquerda!)
  [-8.5, 7.5, 15.5].forEach((bx) => {
    const bg = new THREE.Group();
    bg.position.set(bx, 0.12, -24.5);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 0.56), woodMat);
    seat.position.y = 0.46;
    seat.castShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.42, 0.08), woodMat);
    back.position.set(0, 0.78, -0.26);
    [-0.95, 0.95].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.46, 0.52), yardMat);
      leg.position.set(lx, 0.23, 0);
      bg.add(leg);
    });
    bg.add(seat, back);
    etecGroup.add(bg);
    addObstacleBox(bx, -24.5, 2.5, 0.8, etecObstacles);
  });

  // Árvores frondosas em 2 tons na parte externa dos fundos e atrás dos muros!
  const trunkMat = new THREE.MeshStandardMaterial({ map: createWoodPlankTexture("#6b4423", "#3d2312", 1, 2), roughness: 0.95 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x245d3c, roughness: 0.86 });
  const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x3b8c54, roughness: 0.82 });
  const treeCoords = [
    [-30.0, -34.0, false],
    [-14.0, -34.5, false],
    [2.0, -34.2, false],
    [18.0, -34.5, false],
    [31.0, -33.5, false],
    [-39.0, -12.0, false],
    [-39.0, 6.0, false],
    [39.0, -10.0, false],
  ];
  treeCoords.forEach(([tx, tz, inside]) => {
    const tr = new THREE.Group();
    tr.position.set(tx, 0, tz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.42, 2.9, 8), trunkMat);
    trunk.position.y = 1.45;
    trunk.castShadow = true;
    const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.05, 1), leafMat);
    crown1.position.y = 3.7;
    crown1.castShadow = true;
    const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.38, 1), leafMat2);
    crown2.position.set(0.85, 4.35, 0.4);
    crown2.castShadow = true;
    const crown3 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 1), leafMat2);
    crown3.position.set(-0.8, 4.15, -0.35);
    tr.add(trunk, crown1, crown2, crown3);
    etecGroup.add(tr);
    addObstacleBox(tx, tz, 1.05, 1.05, etecObstacles);
  });

  // ===================== SALA DE AUTOMAÇÃO REFORMULADA (BORDA-A-BORDA, ZERO Z-FIGHTING, PORTA SUL P/ QUADRA!) =====================
  // Limites externos exatos: x = -32.5..-16.5 (16.0m), z = -27.0..-14.5 (12.5m), centro (-24.5, -20.75)
  {
    const autoFloorMat = new THREE.MeshStandardMaterial({
      map: createWornConcreteTexture(),
      color: 0x3f4c5e,
      roughness: 0.62,
      metalness: 0.12,
    });
    // Piso industrial nivelado em y = 0.22 (com rampa de soleira na porta!)
    const autoFloor = new THREE.Mesh(new THREE.BoxGeometry(15.58, 0.22, 12.08), autoFloorMat);
    autoFloor.position.set(-24.5, 0.11, -20.75);
    autoFloor.receiveShadow = true;
    const autoThreshold = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.1, 0.72), darkMetalMat);
    autoThreshold.position.set(-24.5, 0.16, -14.35);
    autoThreshold.receiveShadow = true;
    etecGroup.add(autoFloor, autoThreshold);

    // Faixa amarela de segurança industrial em volta da célula robótica (anti-z-fighting!)
    const safetyMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.55,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const safetyZone = new THREE.Mesh(new THREE.RingGeometry(2.25, 2.48, 4), safetyMat);
    safetyZone.rotation.x = -Math.PI / 2;
    safetyZone.rotation.z = Math.PI / 4;
    safetyZone.position.set(-24.5, 0.235, -20.75);
    etecGroup.add(safetyZone);

    // Paredes construídas EXATAMENTE borda-a-borda (ZERO sobreposição nos 4 cantos e ZERO overlap no vão da porta!)
    // Pilastras metálicas de acabamento nos 4 cantos fechando perfeitamente as juntas!
    const wallT = 0.42;
    const wallH = 3.8;
    const addAutoWall = (cx, cz, w, d) => {
      const wM = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, d), buildingMat);
      wM.position.set(cx, wallH * 0.5, cz);
      wM.castShadow = true;
      wM.receiveShadow = true;
      etecGroup.add(wM);
      addObstacleBox(cx, cz, w, d, etecObstacles, { hitHeight: 4.2 });
    };
    // Norte: x = -32.29..-16.71 (15.58m), z = -27.0
    addAutoWall(-24.5, -27.0, 15.58, wallT);
    // Oeste & Leste: z = -26.79..-14.71 (12.08m), x = -32.5 e -16.5
    addAutoWall(-32.5, -20.75, wallT, 12.08);
    addAutoWall(-16.5, -20.75, wallT, 12.08);
    // Sul dividida com vão aberto exato de 4.20m (x = -26.60..-22.40):
    // Ala esquerda: x = -32.29..-26.60 (5.69m, centro -29.445)
    addAutoWall(-29.445, -14.5, 5.69, wallT);
    // Ala direita: x = -22.40..-16.71 (5.69m, centro -19.555)
    addAutoWall(-19.555, -14.5, 5.69, wallT);

    // 4 Pilastras de canto exatas (0.46 x 3.84 x 0.46) eliminando qualquer fresta ou z-fighting!
    [[-32.5, -27.0], [-16.5, -27.0], [-32.5, -14.5], [-16.5, -14.5]].forEach(([cx, cz]) => {
      const corner = new THREE.Mesh(new THREE.BoxGeometry(0.46, wallH + 0.04, 0.46), wallCapMat);
      corner.position.set(cx, (wallH + 0.04) * 0.5, cz);
      corner.castShadow = true;
      etecGroup.add(corner);
    });

    // Verga superior do vão da porta EXATAMENTE entre x = -26.60 e -22.40 (w = 4.20, d = 0.42 — ZERO overlap!)
    const autoLint = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.92, wallT), buildingMat);
    autoLint.position.set(-24.5, wallH - 0.46, -14.5);
    etecGroup.add(autoLint);

    // Batente metálico azul/escuro emoldurando a entrada aberta (x = -26.6..-22.4, altura 2.88m)
    [-26.54, -22.46].forEach((jx) => {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.88, 0.48), darkMetalMat);
      jamb.position.set(jx, 1.44, -14.5);
      etecGroup.add(jamb);
    });
    const doorHead = new THREE.Mesh(new THREE.BoxGeometry(4.22, 0.12, 0.48), darkMetalMat);
    doorHead.position.set(-24.5, 2.88, -14.5);
    etecGroup.add(doorHead);

    // Placa limpa com moldura e face única (SEM texto espelhado/esticado nas laterais!)
    const autoSignFrame = new THREE.Mesh(new THREE.BoxGeometry(3.86, 0.64, 0.1), darkMetalMat);
    autoSignFrame.position.set(-24.5, 3.38, -14.23);
    const autoSignFace = new THREE.Mesh(
      new THREE.PlaneGeometry(3.72, 0.52),
      new THREE.MeshBasicMaterial({ map: createWoodSignTexture("SALA DE AUTOMAÇÃO", "", "#1e3a8a", "#fef08a") })
    );
    autoSignFace.position.set(-24.5, 3.38, -14.175);
    etecGroup.add(autoSignFrame, autoSignFace);

    // Janelas industriais emolduradas na fachada Sul (dos dois lados da entrada) e na parede Leste!
    const addAutoWin = (wx, wy, wz, w, rotY = 0) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      wg.rotation.y = rotY;
      const fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 1.24, 0.12), steelMat);
      const pn = new THREE.Mesh(new THREE.BoxGeometry(w, 1.08, 0.14), glassMat);
      const bv = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.1, 0.16), steelMat);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.08, 0.22), whiteMat);
      sill.position.set(0, -0.64, 0.04);
      wg.add(fr, pn, bv, sill);
      etecGroup.add(wg);
    };
    addAutoWin(-29.45, 2.25, -14.26, 2.6, 0);
    addAutoWin(-19.55, 2.25, -14.26, 2.6, 0);
    addAutoWin(-16.26, 2.25, -20.75, 3.4, Math.PI / 2);

    // Faixa vermelha CPS no topo + Telhado ondulado + Iluminação interna (oculta teto ao entrar!)
    etecAutoRoofGroup = new THREE.Group();
    const autoBandN = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.34, 0.14), cpsRedMat);
    autoBandN.position.set(-24.5, 3.92, -27.26);
    const autoBandS = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.34, 0.14), cpsRedMat);
    autoBandS.position.set(-24.5, 3.92, -14.24);
    const autoBandW = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 13.02), cpsRedMat);
    autoBandW.position.set(-32.76, 3.92, -20.75);
    const autoBandE = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 13.02), cpsRedMat);
    autoBandE.position.set(-16.24, 3.92, -20.75);
    const autoRoof = new THREE.Mesh(new THREE.BoxGeometry(16.9, 0.24, 13.3), roofCorrugMat);
    autoRoof.position.set(-24.5, 4.18, -20.75);
    autoRoof.castShadow = true;
    const autoSoffit = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.08, 12.1), whiteMat);
    autoSoffit.position.set(-24.5, 3.84, -20.75);
    etecAutoRoofGroup.add(autoBandN, autoBandS, autoBandW, autoBandE, autoRoof, autoSoffit);
    etecGroup.add(etecAutoRoofGroup);

    const autoIntLight = new THREE.PointLight(0xe0f2fe, 0.95, 16.0);
    autoIntLight.position.set(-24.5, 3.55, -20.75);
    etecGroup.add(autoIntLight);

    // --- Equipamentos 3D do Laboratório de Automação Industrial (Célula Integrada: Esteira + Braço Robótico 6-Eixos + Mesa de Inspeção!) ---
    const robotYellowMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.45, roughness: 0.35 });
    const hmiScreenMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.65 });
    const ledGreenMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 0.8 });
    const ledYellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.65 });
    const ledRedMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.7 });

    // 1. Braço Robótico Industrial Articulado (ombro + cotovelo reais no pivô — nunca desencaixa!)
    const robotBasePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.98, 0.08, 16), steelMat);
    robotBasePlate.position.set(-24.5, 0.26, -20.75);
    const robotPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.74, 0.6, 16), darkMetalMat);
    robotPedestal.position.set(-24.5, 0.58, -20.75);
    robotPedestal.castShadow = true;
    etecGroup.add(robotBasePlate, robotPedestal);

    etecRobotPivot = new THREE.Group();
    etecRobotPivot.position.set(-24.5, 0.88, -20.75);
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.32, 14), robotYellowMat);
    turret.position.y = 0.16;
    const shoulderClevisL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.34), darkMetalMat);
    shoulderClevisL.position.set(-0.22, 0.38, 0);
    const shoulderClevisR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.34), darkMetalMat);
    shoulderClevisR.position.set(0.22, 0.38, 0);
    const shoulderAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.52, 12), darkMetalMat);
    shoulderAxle.rotation.z = Math.PI / 2;
    shoulderAxle.position.set(0, 0.44, 0);
    etecRobotPivot.add(turret, shoulderClevisL, shoulderClevisR, shoulderAxle);

    // Braço inferior articulado no eixo exato do ombro (y = 0.44 local)!
    etecRobotArm = new THREE.Group();
    etecRobotArm.position.set(0, 0.44, 0);
    const lowerBoom = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.18, 0.28), robotYellowMat);
    lowerBoom.position.set(0, 0.58, 0);
    lowerBoom.castShadow = true;
    const pistonRod = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.86, 8), steelMat);
    pistonRod.position.set(0, 0.46, -0.19);
    const elbowJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.42, 12), darkMetalMat);
    elbowJoint.rotation.z = Math.PI / 2;
    elbowJoint.position.set(0, 1.16, 0);
    etecRobotArm.add(lowerBoom, pistonRod, elbowJoint);

    // Antebraço articulado no eixo exato do cotovelo (y = 1.16 local) + punho + garra pneumática!
    etecRobotForearm = new THREE.Group();
    etecRobotForearm.position.set(0, 1.16, 0);
    const upperBoom = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 1.12), robotYellowMat);
    upperBoom.position.set(0, 0, 0.54);
    upperBoom.castShadow = true;
    const wristMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.24, 10), darkMetalMat);
    wristMotor.rotation.x = Math.PI / 2;
    wristMotor.position.set(0, 0, 1.16);
    const gripBar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.08), darkMetalMat);
    gripBar.position.set(0, 0, 1.3);
    const clawL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.11, 0.28), steelMat);
    clawL.position.set(-0.15, -0.02, 1.44);
    const clawR = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.11, 0.28), steelMat);
    clawR.position.set(0.15, -0.02, 1.44);
    etecRobotForearm.add(upperBoom, wristMotor, gripBar, clawL, clawR);

    etecRobotArm.add(etecRobotForearm);
    etecRobotPivot.add(etecRobotArm);
    etecGroup.add(etecRobotPivot);
    addObstacleBox(-24.5, -20.75, 1.9, 1.9, etecObstacles);

    // 2. Esteira Transportadora Industrial posicionada ao alcance do Braço Robótico (x = -27.4, com roletes, motor e portal óptico!)
    const beltX = -27.4;
    const beltFrame = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.16, 6.2), steelMat);
    beltFrame.position.set(beltX, 0.92, -20.75);
    beltFrame.castShadow = true;
    const beltTrack = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.06, 6.0), darkMetalMat);
    beltTrack.position.set(beltX, 1.02, -20.75);
    // Guias laterais + roletes metálicos nas duas extremidades + motor lateral!
    [-0.56, 0.56].forEach((rx) => {
      const guideRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 6.1), robotYellowMat);
      guideRail.position.set(beltX + rx, 1.08, -20.75);
      etecGroup.add(guideRail);
    });
    [-23.82, -17.68].forEach((rz) => {
      const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.06, 12), steelMat);
      roller.rotation.z = Math.PI / 2;
      roller.position.set(beltX, 0.95, rz);
      etecGroup.add(roller);
    });
    const driveMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.42, 10), blueGateMat);
    driveMotor.rotation.z = Math.PI / 2;
    driveMotor.position.set(beltX - 0.84, 0.86, -18.4);
    etecGroup.add(beltFrame, beltTrack, driveMotor);
    // 8 pés firmes com sapatas apoiadas exatamente no piso (y = 0.22..0.86)
    [-23.5, -21.7, -19.8, -18.0].forEach((lz) => {
      [-0.54, 0.54].forEach((ox) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.64, 0.09), darkMetalMat);
        leg.position.set(beltX + ox, 0.54, lz);
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.16), steelMat);
        foot.position.set(beltX + ox, 0.24, lz);
        etecGroup.add(leg, foot);
      });
    });
    // Portal Óptico apoiado firmemente no CHÃO por fora da esteira (x = beltX ± 0.72, y = 0.22..1.98) + torre luminosa 3 cores!
    [-0.72, 0.72].forEach((ox) => {
      const archPost = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.76, 0.16), robotYellowMat);
      archPost.position.set(beltX + ox, 1.1, -20.75);
      const sensorEye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), ledRedMat);
      sensorEye.position.set(beltX + ox * 0.84, 1.32, -20.75);
      etecGroup.add(archPost, sensorEye);
    });
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.14, 0.18), robotYellowMat);
    archTop.position.set(beltX, 1.98, -20.75);
    const lampMast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.28, 8), steelMat);
    lampMast.position.set(beltX - 0.62, 2.18, -20.75);
    const tlRed = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.1, 10), ledRedMat);
    tlRed.position.set(beltX - 0.62, 2.34, -20.75);
    const tlYel = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.1, 10), ledYellowMat);
    tlYel.position.set(beltX - 0.62, 2.45, -20.75);
    const tlGrn = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.1, 10), ledGreenMat);
    tlGrn.position.set(beltX - 0.62, 2.56, -20.75);
    etecGroup.add(archTop, lampMast, tlRed, tlYel, tlGrn);
    addObstacleBox(beltX, -20.75, 1.55, 6.4, etecObstacles);

    // Caixas deslizando limpas sobre a esteira (y = 1.27, passando com folga sob o portal óptico 1.91!)
    etecConveyorBoxes.length = 0;
    [-2.0, 0.0, 2.0].forEach((oz) => {
      const crate = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.42, 0.54),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.75 })
      );
      crate.position.set(beltX, 1.27, -20.75 + oz);
      crate.castShadow = true;
      etecGroup.add(crate);
      etecConveyorBoxes.push(crate);
    });

    // 2B. Mesa / Palete de Saída & Inspeção do outro lado do Braço Robótico (x = -21.7, z = -20.75)!
    const palTop = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.12, 2.0), woodMat);
    palTop.position.set(-21.7, 0.92, -20.75);
    palTop.castShadow = true;
    [[-0.54, -0.86], [0.54, -0.86], [-0.54, 0.86], [0.54, 0.86]].forEach(([px, pz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.66, 0.09), darkMetalMat);
      leg.position.set(-21.7 + px, 0.55, -20.75 + pz);
      etecGroup.add(leg);
    });
    const outBox1 = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.42, 0.54), new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.75 }));
    outBox1.position.set(-21.7, 1.19, -21.25);
    const outBox2 = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.42, 0.54), new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75 }));
    outBox2.position.set(-21.7, 1.19, -20.3);
    etecGroup.add(palTop, outBox1, outBox2);
    addObstacleBox(-21.7, -20.75, 1.4, 2.1, etecObstacles);

    // 3. Painéis Elétricos de CLP & Telas IHM encostados limpos na parede Norte (z = -26.35)
    [-21.2, -24.5, -27.8].forEach((px) => {
      const cab = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.2, 0.72), steelMat);
      cab.position.set(px, 1.32, -26.35);
      cab.castShadow = true;
      const hmiFrame = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.68, 0.05), darkMetalMat);
      hmiFrame.position.set(px + 0.28, 1.72, -25.98);
      const hmi = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.58, 0.06), hmiScreenMat);
      hmi.position.set(px + 0.28, 1.72, -25.97);
      const eStop = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.08, 10), ledRedMat);
      eStop.rotation.x = Math.PI / 2;
      eStop.position.set(px - 0.55, 1.44, -25.96);
      const okLed = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), ledGreenMat);
      okLed.position.set(px - 0.55, 1.82, -25.96);
      etecGroup.add(cab, hmiFrame, hmi, eStop, okLed);
      addObstacleBox(px, -26.35, 2.2, 0.88, etecObstacles);
    });

    // 4. Bancadas Didáticas de Pneumática & Eletrônica encostadas na parede Leste (-17.45), com pés & osciloscópio voltado p/ sala!
    [-18.2, -23.1].forEach((bz) => {
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 3.3), woodMat);
      top.position.set(-17.45, 1.04, bz);
      top.castShadow = true;
      [-1.48, 1.48].forEach((oz) => {
        [-0.46, 0.46].forEach((ox) => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.78, 0.09), darkMetalMat);
          leg.position.set(-17.45 + ox, 0.61, bz + oz);
          etecGroup.add(leg);
        });
      });
      const backPanel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, 3.16), whiteMat);
      backPanel.position.set(-16.92, 1.53, bz);
      const scopeBody = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.62), darkMetalMat);
      scopeBody.position.set(-17.32, 1.3, bz + 0.65);
      const scopeScr = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 0.42), hmiScreenMat);
      scopeScr.position.set(-17.51, 1.32, bz + 0.65);
      etecGroup.add(top, backPanel, scopeBody, scopeScr);
      addObstacleBox(-17.45, bz, 1.2, 3.4, etecObstacles);
    });
  }

  // ===================== NPC SILVIO SANTOS BEM NO CANTO AO LADO DA SALA DE AUTOMAÇÃO (-14.8, 0, -27.2)! =====================
  {
    const sGrp = new THREE.Group();
    const sPos = new THREE.Vector3(-14.8, 0.12, -27.2);
    sGrp.position.copy(sPos);
    sGrp.rotation.y = 0.62; // Virado do canto p/ o pátio dos fundos!

    const sSkin = new THREE.MeshStandardMaterial({ color: 0xe6b58f, roughness: 0.6 });
    const sSkinShade = new THREE.MeshStandardMaterial({ color: 0xcf9a74, roughness: 0.68 });
    const sSuitMat = new THREE.MeshStandardMaterial({ color: 0x172033, roughness: 0.58, metalness: 0.1 }); // Terno azul-marinho clássico dos programas!
    const sLapelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
    const sShirtMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
    const sTieMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.48 }); // Gravata vermelha clássica!
    const sHairMat = new THREE.MeshStandardMaterial({ color: 0x52525b, roughness: 0.55 }); // Cabelo grisalho/penteado p/ trás!
    const sSilverMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.55 });
    const sShoeMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35, metalness: 0.2 });
    const sMicMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.4, metalness: 0.45 });
    const sEyeWhite = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const sEyeDark = new THREE.MeshBasicMaterial({ color: 0x2c1b10 });
    const sMouthBg = new THREE.MeshBasicMaterial({ color: 0x7f1d1d });

    // Terno + camisa branca + gravata vermelha + icônico microfone de lapela no peito!
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.04, 0.46), sSuitMat);
    torso.position.y = 1.44;
    torso.castShadow = true;
    const shirtV = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.56, 0.04), sShirtMat);
    shirtV.position.set(0, 1.66, 0.226);
    const lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.05), sLapelMat);
    lapelL.position.set(-0.2, 1.64, 0.23);
    lapelL.rotation.z = -0.18;
    const lapelR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.05), sLapelMat);
    lapelR.position.set(0.2, 1.64, 0.23);
    lapelR.rotation.z = 0.18;
    const tieKnot = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.06), sTieMat);
    tieKnot.position.set(0, 1.88, 0.242);
    const tieBody = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.46, 0.05), sTieMat);
    tieBody.position.set(0, 1.62, 0.242);
    // Clássico microfone quadrado de peito do Silvio Santos!
    const chestMic = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.18, 0.07), sMicMat);
    chestMic.position.set(0, 1.68, 0.265);
    const micGrid = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.02), sSilverMat);
    micGrid.position.set(0, 1.72, 0.3);
    const micCord = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.28, 0.02), sMicMat);
    micCord.position.set(0, 1.48, 0.255);
    // Lenço branco no bolso do paletó
    const pocketSq = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.03), sShirtMat);
    pocketSq.position.set(0.26, 1.72, 0.235);
    sGrp.add(torso, shirtV, lapelL, lapelR, tieKnot, tieBody, chestMic, micGrid, micCord, pocketSq);

    // Cabeça articulada com topete penteado p/ trás e SORRISÃO clássico do Silvio!
    const sHeadGrp = new THREE.Group();
    sHeadGrp.position.set(0, 2.34, 0);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.18, 8), sSkinShade);
    neck.position.y = -0.34;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.64, 0.6), sSkin);
    head.castShadow = true;

    // Cabelo volumoso penteado para trás (topete grisalho/escuro característico!)
    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.2, 0.68), sHairMat);
    hairTop.position.set(0, 0.34, -0.02);
    const hairWave = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 0.26), sSilverMat);
    hairWave.position.set(0, 0.42, 0.16);
    hairWave.rotation.x = -0.22;
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.46, 0.14), sHairMat);
    hairBack.position.set(0, 0.08, -0.3);
    const hairSideL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.34, 0.48), sSilverMat);
    hairSideL.position.set(-0.33, 0.12, -0.06);
    const hairSideR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.34, 0.48), sSilverMat);
    hairSideR.position.set(0.33, 0.12, -0.06);
    sHeadGrp.add(neck, head, hairTop, hairWave, hairBack, hairSideL, hairSideR);

    // Olhos alegres + sobrancelhas + nariz + SORRISÃO LARGO COM DENTES BRANCOS!
    [-0.14, 0.14].forEach((ex) => {
      const scl = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.015), sEyeWhite);
      scl.position.set(ex, 0.06, 0.305);
      const pup = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.062, 0.016), sEyeDark);
      pup.position.set(ex, 0.06, 0.312);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.032, 0.018), sHairMat);
      brow.position.set(ex, 0.145, 0.308);
      brow.rotation.z = ex < 0 ? 0.1 : -0.1;
      sHeadGrp.add(scl, pup, brow);
    });
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.09, 0.05), sSkinShade);
    nose.position.set(0, -0.02, 0.318);
    // Sorrisão bem largo e radiante!
    const bigSmileBg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.13, 0.02), sMouthBg);
    bigSmileBg.position.set(0, -0.155, 0.304);
    const bigSmileTeeth = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.085, 0.022), sEyeWhite);
    bigSmileTeeth.position.set(0, -0.145, 0.309);
    [-0.175, 0.175].forEach((cx) => {
      const corner = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.055, 0.02), sMouthBg);
      corner.position.set(cx, -0.125, 0.304);
      sHeadGrp.add(corner);
    });
    sHeadGrp.add(nose, bigSmileBg, bigSmileTeeth);
    sGrp.add(sHeadGrp);

    // Braços articulados de terno (com maço de dinheiro na mão direita para jogar!)
    const makeSilvioArm = (sx) => {
      const ag = new THREE.Group();
      ag.position.set(sx * 0.54, 1.82, 0);
      const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.68, 0.25), sSuitMat);
      sleeve.position.y = -0.34;
      sleeve.castShadow = true;
      const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, 0.23), sShirtMat);
      cuff.position.y = -0.7;
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.18), sSkin);
      hand.position.y = -0.8;
      ag.add(sleeve, cuff, hand);
      sGrp.add(ag);
      return ag;
    };
    const sLArm = makeSilvioArm(-1);
    const sRArm = makeSilvioArm(1);

    // Maço de notas verdes na mão direita do Silvio!
    const wad = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.06, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.55 })
    );
    wad.position.set(0, -0.84, 0.1);
    sRArm.add(wad);

    // Calça social + sapatos sociais
    [-0.2, 0.2].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.78, 0.3), sSuitMat);
      leg.position.set(lx, 0.54, 0);
      leg.castShadow = true;
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.42), sShoeMat);
      shoe.position.set(lx, 0.08, 0.05);
      sGrp.add(leg, shoe);
    });

    // Sem balão/placa de nome acima do Silvio Santos para ele ficar bem escondido no canto!
    etecGroup.add(sGrp);
    addObstacleBox(sPos.x, sPos.z, 1.15, 1.15, etecObstacles);

    silvioEntity = {
      mesh: sGrp,
      pos: sPos.clone(),
      headGroup: sHeadGrp,
      lArm: sLArm,
      rArm: sRArm,
      tag: null,
      throwCd: 10.0,
      throwAnim: 0,
      waveAnim: 0,
      baseYaw: 0.62,
    };
  }

  // ===================== ESTAÇÃO BOTUJURU + ESCADARIA DE CONCRETO + RAMPA DE CADEIRANTE (2 PLATAFORMAS & PASSARELA!) =====================
  {
    const stGroup = new THREE.Group();
    const rawConcMat = new THREE.MeshStandardMaterial({
      map: createWornConcreteTexture(),
      color: 0xc2c7ce,
      roughness: 0.9,
    });
    const darkConcMat = new THREE.MeshStandardMaterial({
      map: createWornConcreteTexture(),
      color: 0x9ca3af,
      roughness: 0.94,
    });
    const railPipeMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.3 });
    const blueRailMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.35, roughness: 0.42 });
    const meshSideMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.5,
      roughness: 0.45,
      transparent: true,
      opacity: 0.42,
    });
    const hillSlopeMat = new THREE.MeshStandardMaterial({
      map: createGrassTexture("#4b8b3b", "#3d7a30", 16, 8),
      roughness: 0.95,
    });
    const stairTileMat = new THREE.MeshStandardMaterial({
      map: createTileFloorTexture("#cfd5dd", "#bcc4ce", 12),
      roughness: 0.85,
    });
    const ledWhiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });

    // 1. Calçada Sul CONTÍNUA da Rua João Julião Moreira (x = -66..+136, passando firme sobre a ponte do riozinho!)
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 });
    const southWalkFull = new THREE.Mesh(new THREE.BoxGeometry(202.0, 0.14, 2.9), yardMat);
    southWalkFull.position.set(35.0, 0.07, 31.35);
    southWalkFull.receiveShadow = true;
    const southCurbFull = new THREE.Mesh(new THREE.BoxGeometry(202.0, 0.16, 0.18), curbMat);
    southCurbFull.position.set(35.0, 0.08, 29.95);
    stGroup.add(southWalkFull, southCurbFull);

    // Guarda-corpo de contenção unindo o muro da rampa (x=32.8) direto ao guarda-corpo sul da ponte do riozinho (x=38.9)!
    const bridgeWing = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.95, 0.32), rawConcMat);
    bridgeWing.position.set(35.9, 0.475, 32.85);
    bridgeWing.castShadow = true;
    stGroup.add(bridgeWing);
    // Muro baixo da calçada agora é pulável e subível para descer até a margem do riozinho e entrar sob a ponte!
    addObstacleBox(35.9, 32.85, 6.2, 0.42, etecObstacles, { jumpable: true, standableTopY: 0.96, hitHeight: 0.96 });

    // 2. MONTE / TALUDE GRAMADO DA ESTAÇÃO BOTUJURU (COM VALA REBAIXADA p/ OS TRILHOS NÃO SUMIREM + ATÉ O HORIZONTE!)
    const buildHillPrism = (xMin, xMax, zFootN, zTopN, zTopS, zFootS, topY) => {
      const w = xMax - xMin;
      const shape = new THREE.Shape();
      shape.moveTo(zFootN, 0);
      shape.lineTo(zTopN, topY);
      shape.lineTo(zTopS, topY);
      shape.lineTo(zFootS, 0);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false });
      const mesh = new THREE.Mesh(geo, hillSlopeMat);
      mesh.rotation.y = -Math.PI / 2;
      mesh.position.set(xMax, 0, 0);
      mesh.receiveShadow = true;
      stGroup.add(mesh);
    };
    // Talude Norte (x = -222..+26.25, z = 46.0..60.35): para ANTES dos trilhos, nunca enterra a ferrovia!
    buildHillPrism(-222.0, 26.25, 46.0, 51.8, 60.35, 60.35, 4.18);
    // Talude Sul (x = -222..+26.25, z = 68.45..85.8): sustenta Plataforma 2 e fundo sul sem cobrir os trilhos!
    buildHillPrism(-222.0, 26.25, 68.45, 68.45, 76.8, 85.8, 4.18);
    // Base rebaixada da via férrea no lado Oeste (x = -222..+34.2, topo em y = 3.22 — abaixo da brita 3.25, ZERO flicker!)
    const westTrackEmbank = new THREE.Mesh(new THREE.BoxGeometry(256.2, 3.22, 8.16), darkConcMat);
    westTrackEmbank.position.set(-93.9, 1.61, 64.4);
    westTrackEmbank.receiveShadow = true;
    stGroup.add(westTrackEmbank);
    // Muros de contenção laterais da vala ferroviária no lado Oeste (acabamento limpo entre a grama 4.18 e os trilhos 3.35!)
    [60.32, 68.48].forEach((cz) => {
      const trenchWall = new THREE.Mesh(new THREE.BoxGeometry(232.0, 1.0, 0.24), darkConcMat);
      trenchWall.position.set(-106.0, 3.72, cz);
      stGroup.add(trenchWall);
    });
    // Muro de arrimo do lado do riozinho (x = 34.4) com ABERTURA para entrar no buraco embaixo da estação (z = 52.0..55.4)!
    const creekRetWallS = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.3, 21.5), darkConcMat);
    creekRetWallS.position.set(34.4, 2.1, 66.15);
    creekRetWallS.castShadow = true;
    const creekRetLintel = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.3, 3.6), darkConcMat);
    creekRetLintel.position.set(34.4, 3.6, 53.6);
    stGroup.add(creekRetWallS, creekRetLintel);
    addObstacleBox(34.4, 66.15, 0.55, 21.6, etecObstacles, { maxY: 3.9, hitHeight: 3.9 });
    addObstacleBox(34.4, 53.6, 0.55, 3.6, etecObstacles, { minY: 2.9, hitHeight: 7.5 });
    // Aterro ferroviário elevado continuando no lado Leste até o horizonte (x = 49.5..+242.0, y = 3.25 sob a brita!)
    buildHillPrism(50.2, 242.0, 53.0, 59.5, 70.0, 79.0, 3.22);

    // 3. ESCADARIA DE CONCRETO + RAMPA DE CADEIRANTE UNIFICADAS (x = 26.2..32.8, z = 32.0..51.8, y = 0.14 -> 4.20)
    {
      const z0 = 32.0;
      const z1 = 51.8;
      const runZ = z1 - z0; // 19.8m
      const y0 = 0.14;
      const y1 = 4.20;
      const riseY = y1 - y0; // 4.06m
      const slopeAng = Math.atan2(riseY, runZ);
      const slopeLen = Math.hypot(runZ, riseY);
      const midZ = (z0 + z1) * 0.5;
      const midY = (y0 + y1) * 0.5;

      // Base maciça de concreto embaixo de toda a estrutura (abraça o monte, zero vão flutuando!)
      const underShape = new THREE.Shape();
      underShape.moveTo(z0, 0);
      underShape.lineTo(z1, y1);
      underShape.lineTo(z1, 0);
      underShape.closePath();
      const underGeo = new THREE.ExtrudeGeometry(underShape, { depth: 6.6, bevelEnabled: false });
      const underMesh = new THREE.Mesh(underGeo, darkConcMat);
      underMesh.rotation.y = -Math.PI / 2;
      underMesh.position.set(32.8, 0, 0);
      underMesh.receiveShadow = true;
      stGroup.add(underMesh);

      // A) ESCADA DE CONCRETO (Lado Oeste: x = 26.5..29.4, 28 degraus nítidos!)
      const numSteps = 28;
      const stepD = runZ / numSteps;
      const stepH = riseY / numSteps;
      for (let i = 0; i < numSteps; i++) {
        const sz = z0 + (i + 0.5) * stepD;
        const sy = y0 + (i + 0.5) * stepH;
        const step = new THREE.Mesh(new THREE.BoxGeometry(2.9, stepH + 0.08, stepD + 0.06), rawConcMat);
        step.position.set(27.95, sy, sz);
        step.castShadow = true;
        step.receiveShadow = true;
        stGroup.add(step);
      }

      // B) RAMPA DE CADEIRANTE AO LADO DA ESCADA (Lado Leste: x = 29.6..32.5, piso liso contínuo!)
      const rampSlab = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.22, slopeLen + 0.2), stairTileMat);
      rampSlab.position.set(31.05, midY - 0.04, midZ);
      rampSlab.rotation.x = -slopeAng;
      rampSlab.castShadow = true;
      rampSlab.receiveShadow = true;
      stGroup.add(rampSlab);

      const pcdSign = new THREE.Mesh(
        new THREE.PlaneGeometry(1.1, 1.1),
        new THREE.MeshBasicMaterial({ map: createWoodSignTexture("♿", "RAMPA", "#1d4ed8", "#ffffff") })
      );
      pcdSign.rotation.x = -Math.PI / 2 - slopeAng;
      pcdSign.position.set(31.05, y0 + 0.34, z0 + 1.1);
      stGroup.add(pcdSign);

      // C) MUROS PEQUENOS NAS DUAS LATERAIS (~1.05m = meia altura do personagem) + CORRIMÃO METÁLICO EM CIMA DOS MUROS!
      [26.35, 32.65].forEach((wx) => {
        const wallH = 1.05;
        const wallShape = new THREE.Shape();
        wallShape.moveTo(z0, 0);
        wallShape.lineTo(z0, y0 + wallH);
        wallShape.lineTo(z1, y1 + wallH);
        wallShape.lineTo(z1, 0);
        wallShape.closePath();
        const wallGeo = new THREE.ExtrudeGeometry(wallShape, { depth: 0.28, bevelEnabled: false });
        const sideWall = new THREE.Mesh(wallGeo, rawConcMat);
        sideWall.rotation.y = -Math.PI / 2;
        sideWall.position.set(wx + 0.14, 0, 0);
        sideWall.castShadow = true;
        sideWall.receiveShadow = true;
        stGroup.add(sideWall);

        // Corrimão tubular metálico fixado EM CIMA do muro pequeno ao longo de todo o trajeto!
        const topRail = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, slopeLen + 0.2, 8), railPipeMat);
        topRail.rotation.x = Math.PI / 2 - slopeAng;
        topRail.position.set(wx, midY + wallH + 0.16, midZ);
        stGroup.add(topRail);

        for (let k = 0; k <= 10; k++) {
          const t = k / 10;
          const pz = z0 + t * runZ;
          const py = y0 + t * riseY + wallH;
          const sup = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.18, 6), railPipeMat);
          sup.position.set(wx, py + 0.08, pz);
          stGroup.add(sup);
        }
        const outShift = wx < 29.5 ? -0.22 : 0.22;
        addObstacleBox(wx + outShift, midZ, 0.78, runZ + 0.4, etecObstacles, { hitHeight: 6.5 });
      });

      // D) GRADE DIVISÓRIA CENTRAL SEPARANDO A ESCADA E A RAMPA AO LONGO DE TODO O TRAJETO (x = 29.5)!
      {
        const divX = 29.5;
        const railTop = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, slopeLen + 0.1, 8), railPipeMat);
        railTop.rotation.x = Math.PI / 2 - slopeAng;
        railTop.position.set(divX, midY + 1.02, midZ);
        const railMid = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, slopeLen + 0.1, 8), railPipeMat);
        railMid.rotation.x = Math.PI / 2 - slopeAng;
        railMid.position.set(divX, midY + 0.56, midZ);
        const railLow = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, slopeLen + 0.1), darkConcMat);
        railLow.rotation.x = -slopeAng;
        railLow.position.set(divX, midY + 0.08, midZ);
        stGroup.add(railTop, railMid, railLow);

        for (let k = 0; k <= 15; k++) {
          const t = k / 15;
          const pz = z0 + t * runZ;
          const py = y0 + t * riseY;
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.04, 6), railPipeMat);
          post.position.set(divX, py + 0.52, pz);
          stGroup.add(post);
        }
        addObstacleBox(divX, midZ, 0.16, runZ - 0.5, etecObstacles);
      }

      // Postes de iluminação acompanhando a subida da escadaria
      [36.5, 44.5, 51.2].forEach((lz) => {
        const lt = (lz - z0) / runZ;
        const ly = y0 + lt * riseY;
        const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.6, 8), steelMat);
        lp.position.set(26.35, ly + 2.6, lz);
        const lHead = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.1, 0.28), ledWhiteMat);
        lHead.position.set(26.65, ly + 4.35, lz);
        stGroup.add(lp, lHead);
      });
    }

    // 4. ESTAÇÃO BOTUJURU NO FINAL DA ESCADARIA (z = 51.8 .. 76.4, piso das plataformas em y = 4.20!)
    const pY = 4.20;

    // A) Saguão de Entrada / Bilheteria & Catracas no topo da escada (x = 18.2..34.4, z = 51.8..55.6)
    const concFloor = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.36, 3.8), stairTileMat);
    concFloor.position.set(26.3, pY - 0.18, 53.7);
    concFloor.receiveShadow = true;
    const concRoof = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.22, 3.8), roofCorrugMat);
    concRoof.position.set(26.3, pY + 3.92, 53.6);
    concRoof.castShadow = true;
    const concBeamN = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.34, 0.2), blueRailMat);
    concBeamN.position.set(26.3, pY + 3.82, 51.72);
    stGroup.add(concFloor, concRoof, concBeamN);
    // Hitbox sólida e subível do teto do Saguão de Botujuru (termina limpo em z=55.5 — nunca toca na escada!)
    addObstacleBox(26.3, 53.6, 16.2, 3.8, etecObstacles, { minY: pY + 3.72, maxY: pY + 4.18, standableTopY: pY + 4.08, hitHeight: pY + 4.18 });

    // Placa frontal "ESTAÇÃO BOTUJURU" removida

    const ticketBooth = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.3, 3.2), buildingMat);
    ticketBooth.position.set(33.2, pY + 1.65, 53.6);
    ticketBooth.castShadow = true;
    const tbWin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.15, 1.8), darkMetalMat);
    tbWin.position.set(32.08, pY + 1.75, 53.6);
    const tbBand = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.35, 3.26), blueRailMat);
    tbBand.position.set(33.2, pY + 3.1, 53.6);
    stGroup.add(ticketBooth, tbWin, tbBand);
    addObstacleBox(33.2, 53.6, 2.3, 3.3, etecObstacles, { minY: 3.6, hitHeight: 8.2 });

    [25.6, 27.1, 31.3].forEach((tx) => {
      const turn = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.02, 0.9), steelMat);
      turn.position.set(tx, pY + 0.51, 54.4);
      const tTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.94), blueRailMat);
      tTop.position.set(tx, pY + 1.04, 54.4);
      stGroup.add(turn, tTop);
    });
    const concGuardN = new THREE.Mesh(new THREE.BoxGeometry(8.0, 1.1, 0.2), rawConcMat);
    concGuardN.position.set(22.2, pY + 0.55, 51.85);
    stGroup.add(concGuardN);
    addObstacleBox(22.2, 51.85, 8.0, 0.32, etecObstacles, { minY: 3.6, hitHeight: 7.5 });

    // B) PLATAFORMA 1 (LADO DA ESCADA — SENTIDO FRANCISCO MORATO / BARRA FUNDA: x = 10.2..34.4, z = 55.6..60.4, y = 4.20)
    // Plataforma 1 estendida até x=39.6 p/ recuar a passarela bem para trás (sem atrapalhar saguão, caminhos nem barracas!)
    const plat1Deck = new THREE.Mesh(new THREE.BoxGeometry(29.4, 0.95, 4.8), yardMat);
    plat1Deck.position.set(24.9, pY - 0.475, 58.0);
    plat1Deck.receiveShadow = true;
    const plat1Tact = new THREE.Mesh(new THREE.BoxGeometry(29.0, 0.04, 0.38), yellowMat);
    plat1Tact.position.set(24.9, pY + 0.02, 60.06);
    // Cobertura da Plataforma 1 termina limpa em x=29.6 (bem antes da escada em x=31.4 -> ZERO teto em cima da escada!)
    const plat1Roof = new THREE.Mesh(new THREE.BoxGeometry(19.4, 0.22, 4.9), roofCorrugMat);
    plat1Roof.position.set(19.9, pY + 3.92, 58.0);
    plat1Roof.castShadow = true;
    const plat1Beam = new THREE.Mesh(new THREE.BoxGeometry(19.4, 0.34, 0.2), blueRailMat);
    plat1Beam.position.set(19.9, pY + 3.82, 60.38);
    stGroup.add(plat1Deck, plat1Tact, plat1Roof, plat1Beam);
    // Hitbox sólida e subível do teto da Plataforma 1 de Botujuru
    addObstacleBox(19.9, 58.0, 19.4, 4.9, etecObstacles, { minY: pY + 3.72, maxY: pY + 4.18, standableTopY: pY + 4.08, hitHeight: pY + 4.18 });

    [11.8, 17.5, 23.2, 28.8].forEach((px) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.92, 0.24), steelMat);
      col.position.set(px, pY + 1.96, 59.35);
      col.castShadow = true;
      stGroup.add(col);
      addObstacleBox(px, 59.35, 0.42, 0.42, etecObstacles, { minY: 3.6, hitHeight: 8.4 });
    });
    [14.5, 21.0, 27.5].forEach((lx) => {
      const led = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 0.25), ledWhiteMat);
      led.position.set(lx, pY + 3.79, 58.0);
      stGroup.add(led);
    });
    [14.5, 22.0].forEach((bx) => {
      const bg = new THREE.Group();
      bg.position.set(bx, pY, 56.3);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.5), blueRailMat);
      seat.position.y = 0.45;
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.4, 0.08), blueRailMat);
      back.position.set(0, 0.74, -0.22);
      [-0.95, 0.95].forEach((ox) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 0.46), steelMat);
        leg.position.set(ox, 0.225, 0);
        bg.add(leg);
      });
      bg.add(seat, back);
      stGroup.add(bg);
      addObstacleBox(bx, 56.3, 2.5, 0.65, etecObstacles, { minY: 3.6, hitHeight: 5.5 });
    });

    const p1Sign = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 0.92, 0.18),
      new THREE.MeshBasicMaterial({
        map: createWoodSignTexture("PLATAFORMA 1 • BOTUJURU", "Sentido Fco. Morato • Barra Funda", "#1e3a8a", "#ffffff"),
      })
    );
    p1Sign.position.set(22.5, pY + 3.55, 58.8);
    stGroup.add(p1Sign);
    [20.2, 24.8].forEach((hx) => {
      const hr = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.35, 6), steelMat);
      hr.position.set(hx, pY + 3.76, 58.8);
      stGroup.add(hr);
    });

    // Barreiras sólidas da Plataforma 1 (estendida até x=39.6; ZERO parede invisível no topo da escada!)
    addObstacleBox(24.9, 61.02, 29.8, 1.25, etecObstacles, { minY: 3.4, maxY: 6.2, hitHeight: 6.2 });
    addObstacleBox(40.1, 58.0, 0.8, 5.2, etecObstacles, { minY: 3.4, maxY: 6.2, hitHeight: 6.2 });
    addObstacleBox(9.85, 58.0, 0.85, 5.2, etecObstacles, { minY: 3.4, hitHeight: 8.4 });

    // C) PLATAFORMA 2 (OUTRO LADO DOS TRILHOS — SENTIDO CAMPO LIMPO PAULISTA / JUNDIAÍ: x = 10.2..34.4, z = 68.4..73.2, y = 4.20)
    const plat2Deck = new THREE.Mesh(new THREE.BoxGeometry(29.4, 0.95, 4.8), yardMat);
    plat2Deck.position.set(24.9, pY - 0.475, 70.8);
    plat2Deck.receiveShadow = true;
    const plat2Tact = new THREE.Mesh(new THREE.BoxGeometry(29.0, 0.04, 0.38), yellowMat);
    plat2Tact.position.set(24.9, pY + 0.02, 68.74);
    // Cobertura da Plataforma 2 termina limpa em x=29.6 (bem antes da escada em x=31.4!)
    const plat2Roof = new THREE.Mesh(new THREE.BoxGeometry(19.4, 0.22, 4.9), roofCorrugMat);
    plat2Roof.position.set(19.9, pY + 3.92, 70.8);
    plat2Roof.castShadow = true;
    const plat2Beam = new THREE.Mesh(new THREE.BoxGeometry(19.4, 0.34, 0.2), blueRailMat);
    plat2Beam.position.set(19.9, pY + 3.82, 68.42);
    stGroup.add(plat2Deck, plat2Tact, plat2Roof, plat2Beam);
    // Hitbox sólida e subível do teto da Plataforma 2 de Botujuru
    addObstacleBox(19.9, 70.8, 19.4, 4.9, etecObstacles, { minY: pY + 3.72, maxY: pY + 4.18, standableTopY: pY + 4.08, hitHeight: pY + 4.18 });

    const p2WallE = new THREE.Mesh(new THREE.BoxGeometry(12.8, 1.35, 0.26), rawConcMat);
    p2WallE.position.set(28.0, pY + 0.675, 73.25);
    const p2WallW = new THREE.Mesh(new THREE.BoxGeometry(8.0, 1.35, 0.26), rawConcMat);
    p2WallW.position.set(14.2, pY + 0.675, 73.25);
    const p2WallEastEnd = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.35, 5.0), rawConcMat);
    p2WallEastEnd.position.set(39.5, pY + 0.675, 70.8);
    stGroup.add(p2WallE, p2WallW, p2WallEastEnd);
    // Barreiras sólidas da Plataforma 2 (impossível cair nos trilhos ou para fora; sem bloquear a passarela acima!)
    addObstacleBox(28.0, 73.65, 13.0, 1.0, etecObstacles, { minY: 3.4, hitHeight: 8.4 });
    addObstacleBox(14.2, 73.65, 8.2, 1.0, etecObstacles, { minY: 3.4, maxY: 7.2, hitHeight: 7.2 });
    addObstacleBox(40.1, 70.8, 0.8, 5.2, etecObstacles, { minY: 3.4, maxY: 6.2, hitHeight: 6.2 });
    addObstacleBox(24.9, 67.78, 29.8, 1.25, etecObstacles, { minY: 3.4, maxY: 6.2, hitHeight: 6.2 });
    addObstacleBox(9.85, 70.8, 0.85, 5.2, etecObstacles, { minY: 3.4, hitHeight: 8.4 });

    [11.8, 17.5, 23.2, 28.8].forEach((px) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.92, 0.24), steelMat);
      col.position.set(px, pY + 1.96, 71.2);
      col.castShadow = true;
      stGroup.add(col);
      addObstacleBox(px, 71.2, 0.42, 0.42, etecObstacles, { minY: 3.6, hitHeight: 8.4 });
    });
    [17.0, 24.0, 30.5].forEach((lx) => {
      const led = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 0.25), ledWhiteMat);
      led.position.set(lx, pY + 3.79, 70.8);
      stGroup.add(led);
    });
    [15.8, 28.5].forEach((bx) => {
      const bg = new THREE.Group();
      bg.position.set(bx, pY, 72.3);
      bg.rotation.y = Math.PI;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.5), blueRailMat);
      seat.position.y = 0.45;
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.4, 0.08), blueRailMat);
      back.position.set(0, 0.74, -0.22);
      [-0.95, 0.95].forEach((ox) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 0.46), steelMat);
        leg.position.set(ox, 0.225, 0);
        bg.add(leg);
      });
      bg.add(seat, back);
      stGroup.add(bg);
      addObstacleBox(bx, 72.3, 2.5, 0.65, etecObstacles);
    });

    const p2Sign = new THREE.Mesh(
      new THREE.BoxGeometry(6.6, 0.92, 0.18),
      new THREE.MeshBasicMaterial({
        map: createWoodSignTexture("PLATAFORMA 2 • BOTUJURU", "Sentido Campo Limpo Pta • Jundiaí", "#1e3a8a", "#fef08a"),
      })
    );
    p2Sign.position.set(22.5, pY + 3.55, 70.0);
    stGroup.add(p2Sign);
    [20.0, 25.0].forEach((hx) => {
      const hr = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.35, 6), steelMat);
      hr.position.set(hx, pY + 3.76, 70.0);
      stGroup.add(hr);
    });

    // D) PASSARELA ELEVADA RECUADA PARA TRÁS NO LADO LESTE (x=39.4..43.0) — LIVRE DE TELHADOS, CAMINHOS E PAREDES INVISÍVEIS!
    {
      const topY = 8.40;
      const stairX0 = 31.4; // Base da escada (bem depois do fim do telhado em x=29.6!)
      const stairX1 = 39.4; // Topo da escada encaixado limpo na passarela Leste
      const stSteps = 18;
      const stRun = stairX1 - stairX0; // 8.0m
      const stRise = topY - pY;
      const stAng = Math.atan2(stRise, stRun);
      const stHyp = Math.hypot(stRun, stRise);

      const buildOverpassStair = (cz, outerZ, innerZ) => {
        for (let i = 0; i < stSteps; i++) {
          const sx = stairX0 + (i + 0.5) * (stRun / stSteps);
          const sy = pY + (i + 0.5) * (stRise / stSteps);
          const step = new THREE.Mesh(new THREE.BoxGeometry(stRun / stSteps + 0.08, stRise / stSteps + 0.12, 2.8), rawConcMat);
          step.position.set(sx, sy, cz);
          step.castShadow = true;
          step.receiveShadow = true;
          stGroup.add(step);
        }
        [outerZ, innerZ].forEach((rz) => {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(stHyp + 0.2, 0.1, 0.1), blueRailMat);
          rail.position.set((stairX0 + stairX1) * 0.5, (pY + topY) * 0.5 + 1.05, rz);
          rail.rotation.z = stAng;
          const midR = new THREE.Mesh(new THREE.BoxGeometry(stHyp + 0.2, 0.06, 0.06), steelMat);
          midR.position.set((stairX0 + stairX1) * 0.5, (pY + topY) * 0.5 + 0.58, rz);
          midR.rotation.z = stAng;
          stGroup.add(rail, midR);
          for (let k = 0; k <= 6; k++) {
            const t = k / 6;
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.08, 0.08), steelMat);
            post.position.set(stairX0 + t * stRun, pY + t * stRise + 0.54, rz);
            stGroup.add(post);
          }
        });
        const midSup = new THREE.Mesh(new THREE.BoxGeometry(0.38, 2.2, 2.6), steelMat);
        midSup.position.set(35.6, pY + 1.1, cz);
        stGroup.add(midSup);
      };

      // Escada Norte (z = 56.0..58.8) e Escada Sul (z = 70.0..72.8) — totalmente livres!
      buildOverpassStair(57.4, 56.02, 58.78);
      buildOverpassStair(71.4, 72.78, 70.02);

      // PONTEZINHA ELEVADA NO LADO LESTE (x = 39.4..43.0, z = 55.8..73.0)
      const bridgeLen = 17.2;
      const bridgeCz = 64.4;
      const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.34, bridgeLen), rawConcMat);
      bridgeDeck.position.set(41.2, topY - 0.17, bridgeCz);
      bridgeDeck.castShadow = true;
      bridgeDeck.receiveShadow = true;
      stGroup.add(bridgeDeck);

      const railEast = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.35, bridgeLen), meshSideMat);
      railEast.position.set(42.95, topY + 0.68, bridgeCz);
      const railEastTop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, bridgeLen), blueRailMat);
      railEastTop.position.set(42.95, topY + 1.36, bridgeCz);
      const railWestMid = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.35, 11.2), meshSideMat);
      railWestMid.position.set(39.45, topY + 0.68, bridgeCz);
      const railWestTop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 11.2), blueRailMat);
      railWestTop.position.set(39.45, topY + 1.36, bridgeCz);
      [55.85, 72.95].forEach((ez) => {
        const endG = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.35, 0.12), meshSideMat);
        endG.position.set(41.2, topY + 0.68, ez);
        const endT = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 0.14), blueRailMat);
        endT.position.set(41.2, topY + 1.36, ez);
        stGroup.add(endG, endT);
      });
      stGroup.add(railEast, railEastTop, railWestMid, railWestTop);

      [56.0, 60.2, 68.6, 72.8].forEach((pz) => {
        [39.52, 42.88].forEach((px) => {
          const underSup = new THREE.Mesh(new THREE.BoxGeometry(0.28, 5.2, 0.28), steelMat);
          underSup.position.set(px, topY - 2.9, pz);
          underSup.castShadow = true;
          stGroup.add(underSup);
          const railPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.38, 0.14), steelMat);
          railPost.position.set(px, topY + 0.69, pz);
          stGroup.add(railPost);
        });
      });

      // Hitboxes exatas nas grades externas da passarela (ZERO parede invisível nos topos das escadas!)
      addObstacleBox(43.25, bridgeCz, 0.6, bridgeLen + 0.4, etecObstacles, { minY: 7.2, hitHeight: 11.2 });
      addObstacleBox(39.15, bridgeCz, 0.55, 10.6, etecObstacles, { minY: 7.2, hitHeight: 11.2 });
      addObstacleBox(41.2, 55.55, 4.0, 0.55, etecObstacles, { minY: 7.2, hitHeight: 11.2 });
      addObstacleBox(41.2, 73.25, 4.0, 0.55, etecObstacles, { minY: 7.2, hitHeight: 11.2 });
      // Corrimãos internos das escadas (finos, fora do vão da escada)
      addObstacleBox(35.4, 59.0, 7.6, 0.3, etecObstacles, { minY: 4.8, hitHeight: 11.2 });
      addObstacleBox(35.4, 69.8, 7.6, 0.3, etecObstacles, { minY: 4.8, hitHeight: 11.2 });
    }

    // E) DUAS VIAS FÉRREAS 100% SIMÉTRICAS E SEM FLICKER (x = -222..+242, centro z = 64.4, camadas Y separadas!)
    {
      const trY = 3.35;
      const ballastMat = new THREE.MeshStandardMaterial({ map: createWornConcreteTexture(), color: 0x6b6258, roughness: 1 });
      // Brita encaixada borda-a-borda com a ponte (Oeste -222..34.2, Ponte 34.2..50.2, Leste 50.2..242 -> ZERO sobreposição!)
      const ballastW = new THREE.Mesh(new THREE.BoxGeometry(256.2, 0.2, 8.2), ballastMat);
      ballastW.position.set(-93.9, trY, 64.4); // y = 3.25..3.45
      const ballastE = new THREE.Mesh(new THREE.BoxGeometry(191.8, 0.2, 8.2), ballastMat);
      ballastE.position.set(146.1, trY, 64.4); // y = 3.25..3.45
      stGroup.add(ballastW, ballastE);

      const railBrCx = 42.2;
      const railBrSpan = 16.0; // exatamente x = 34.2..50.2!
      const railBrDeck = new THREE.Mesh(new THREE.BoxGeometry(railBrSpan, 0.34, 8.2), steelMat);
      railBrDeck.position.set(railBrCx, 3.28, 64.4); // y = 3.11..3.45 (nivelado exato com a brita, zero overlap!)
      railBrDeck.castShadow = true;
      stGroup.add(railBrDeck);
      // Vigas laterais strictly FORA da largura 8.2 (z = 60.12 e 68.68) e viga central ABAIXO do deck (y = 2.74 < 3.11) -> ZERO Z-fighting!
      [60.12, 68.68].forEach((gz) => {
        const girder = new THREE.Mesh(new THREE.BoxGeometry(railBrSpan, 1.05, 0.32), darkMetalMat);
        girder.position.set(railBrCx, 2.91, gz); // topo 3.435
        stGroup.add(girder);
      });
      const centerGirder = new THREE.Mesh(new THREE.BoxGeometry(railBrSpan, 0.72, 0.36), darkMetalMat);
      centerGirder.position.set(railBrCx, 2.74, 64.4); // topo 3.10 < deck 3.11!
      stGroup.add(centerGirder);
      // Pilares da ponte terminando estritamente abaixo do deck (topo 3.10 < 3.11)!
      [34.85, 49.55].forEach((px) => {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(1.1, 5.7, 8.1), darkConcMat);
        pier.position.set(px, 0.25, 64.4);
        stGroup.add(pier);
      });

      // Dormentes simétricos (1.40m exatos ao longo de todo o trecho -221.2..+240.8, y = 3.455..3.535 -> ZERO flicker!)
      const bSleepGeo = new THREE.BoxGeometry(0.24, 0.08, 2.36);
      const bSleepMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.95 });
      const bSleepCount = 331;
      const bSleepInst = new THREE.InstancedMesh(bSleepGeo, bSleepMat, bSleepCount * 2);
      const _bsd = new THREE.Object3D();
      let bsi = 0;
      for (let i = 0; i < bSleepCount; i++) {
        const sx = -221.2 + i * 1.4;
        [62.2, 66.6].forEach((sz) => {
          _bsd.position.set(sx, 3.495, sz);
          _bsd.updateMatrix();
          bSleepInst.setMatrixAt(bsi++, _bsd.matrix);
        });
      }
      bSleepInst.instanceMatrix.needsUpdate = true;
      stGroup.add(bSleepInst);

      // 4 trilhos de aço simétricos (64.4 ± 2.9 e ± 1.5, y = 3.535..3.675 — apoiados limpos sobre os dormentes!)
      [61.5, 62.9, 65.9, 67.3].forEach((rz) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(464, 0.14, 0.12), steelMat);
        rail.position.set(10.0, 3.605, rz);
        stGroup.add(rail);
      });

      // Rede aérea simétrica com espaçamento uniforme de 28m, passando limpa abaixo da passarela (y = 7.85)
      const wireY = 7.85;
      const mastXs = [-204, -176, -148, -120, -92, -64, -36, -8, 56, 84, 112, 140, 168, 196, 224];
      mastXs.forEach((mx) => {
        const mast = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.1, 0.24), steelMat);
        mast.position.set(mx, 5.9, 69.2);
        const cant = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 8.2), steelMat);
        cant.position.set(mx, wireY + 0.14, 65.2);
        stGroup.add(mast, cant);
      });
      [62.2, 66.6].forEach((wz) => {
        const wire = new THREE.Mesh(new THREE.BoxGeometry(464, 0.036, 0.036), darkMetalMat);
        wire.position.set(10.0, wireY, wz);
        const underInsulator = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.24, 6), steelMat);
        underInsulator.position.set(8.4, wireY + 0.12, wz);
        stGroup.add(wire, underInsulator);
      });

      const trainMorato = createTrain7RubiModel("BOTUJURU • MORATO", { lowPantograph: true });
      trainMorato.rotation.y = Math.PI / 2;
      trainMorato.position.set(22.0, trY + 0.12, 62.2);
      stGroup.add(trainMorato);
      addObstacleBox(22.0, 62.2, 27.2, 3.25, etecObstacles, { minY: trY, maxY: trY + 4.4, hitHeight: trY + 4.4 });

      const trainClp = createTrain7RubiModel("BOTUJURU • CAMPO LIMPO", { lowPantograph: true });
      trainClp.rotation.y = -Math.PI / 2;
      trainClp.position.set(22.0, trY + 0.12, 66.6);
      stGroup.add(trainClp);
      addObstacleBox(22.0, 66.6, 27.2, 3.25, etecObstacles, { minY: trY, maxY: trY + 4.4, hitHeight: trY + 4.4 });
    }
      // F) GRADES METÁLICAS FERROVIÁRIAS BLOQUEANDO TODO ACESSO AOS TRILHOS (Leste, Oeste, Ponte e Leito do Riozinho!)
      {
        const fenceCurbMat = darkConcMat;
        const fenceMetalMat = railPipeMat;
        const fenceBarPositions = [];

        const addRailSecurityFence = (x1, z1, x2, z2, yBase = 0, height = 2.05, withCollider = true) => {
          const dx = x2 - x1;
          const dz = z2 - z1;
          const len = Math.hypot(dx, dz);
          if (len < 0.2) return;
          const cx = (x1 + x2) * 0.5;
          const cz = (z1 + z2) * 0.5;
          const isX = Math.abs(dx) >= Math.abs(dz);

          // Mureta baixa de concreto na base da grade
          const curb = new THREE.Mesh(
            new THREE.BoxGeometry(isX ? len : 0.24, 0.36, isX ? 0.24 : len),
            fenceCurbMat
          );
          curb.position.set(cx, yBase + 0.18, cz);
          curb.castShadow = true;
          stGroup.add(curb);

          // 3 travessas metálicas horizontais (superior, meio e inferior)
          [0.44, height * 0.58, height - 0.06].forEach((ry) => {
            const bar = new THREE.Mesh(
              new THREE.BoxGeometry(isX ? len : 0.08, 0.07, isX ? 0.08 : len),
              fenceMetalMat
            );
            bar.position.set(cx, yBase + ry, cz);
            stGroup.add(bar);
          });

          // Postes principais reforçados a cada 2.6m + barras verticais finas (instanciadas!) a cada 0.45m
          const postCount = Math.max(2, Math.round(len / 2.6));
          for (let i = 0; i <= postCount; i++) {
            const t = i / postCount;
            const px = x1 + dx * t;
            const pz = z1 + dz * t;
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, height, 0.11), fenceMetalMat);
            post.position.set(px, yBase + height * 0.5, pz);
            post.castShadow = true;
            stGroup.add(post);
          }

          const picketCount = Math.floor(len / 0.48);
          for (let i = 1; i < picketCount; i++) {
            const t = i / picketCount;
            fenceBarPositions.push([x1 + dx * t, yBase + 0.36 + (height - 0.42) * 0.5, z1 + dz * t, height - 0.42]);
          }

          // Collider AABB sólido (não-pulável!) impedindo o jogador de atravessar ou pular para os trilhos
          if (withCollider) {
            addObstacleBox(cx, cz, isX ? len + 0.2 : 0.48, isX ? 0.48 : len + 0.2, etecObstacles);
          }
        };

        // 1. Lado LESTE do riozinho (acompanhando o aterro até longe!)
        addRailSecurityFence(49.6, 52.5, 175.0, 52.5, 0, 2.1, true);   // Frente Norte do aterro leste
        addRailSecurityFence(49.6, 76.6, 175.0, 76.6, 0, 2.1, true);   // Fundo Sul do aterro leste
        addRailSecurityFence(49.6, 52.5, 49.6, 76.6, 0, 2.1, true);    // Fechamento lateral junto à ponte do riozinho

        // 2. Lado OESTE da escadaria (acompanhando os trilhos até longe!)
        addRailSecurityFence(-175.0, 45.7, 26.1, 45.7, 0, 2.0, true);      // Base norte do monte atrás das casas
        addRailSecurityFence(-175.0, 59.8, 6.35, 59.8, 4.18, 1.9, true);   // Trilho Norte (collider para antes da passarela!)
        addRailSecurityFence(6.35, 59.8, 10.1, 59.8, 4.18, 1.9, false);    // Trecho visual sob a passarela (não bloqueia em cima!)
        addRailSecurityFence(-175.0, 69.0, 6.35, 69.0, 4.18, 1.9, true);   // Trilho Sul (collider para antes da passarela!)
        addRailSecurityFence(6.35, 69.0, 10.1, 69.0, 4.18, 1.9, false);    // Trecho visual sob a passarela (não bloqueia em cima!)

        // 3. Fechamento visual nas pontas abertas das Plataformas 1 e 2 (x = 10.15 e x = 34.35)
        addRailSecurityFence(10.15, 55.7, 10.15, 60.3, 4.2, 1.5, false);
        addRailSecurityFence(39.55, 55.7, 39.55, 60.3, 4.2, 1.5, false);
        addRailSecurityFence(10.15, 68.5, 10.15, 73.1, 4.2, 1.5, false);

        // 4. Grade metálica sobre o córrego com PASSAGEM ABERTA na margem oeste (x=34.6..38.2) p/ entrar sob a ponte do Francelino!
        {
          const cx1 = 38.2;
          const cx2 = 49.6;
          const cz = 52.8;
          const cLen = cx2 - cx1;
          const cMid = (cx1 + cx2) * 0.5;
          [-1.05, 0.2, 1.15, 1.95].forEach((ry) => {
            const hBar = new THREE.Mesh(new THREE.BoxGeometry(cLen, 0.09, 0.1), fenceMetalMat);
            hBar.position.set(cMid, ry, cz);
            stGroup.add(hBar);
          });
          // Portãozinho enferrujado entreaberto na passagem oeste (visual de entrada secreta!)
          const ajarGate = new THREE.Group();
          ajarGate.position.set(38.2, 0, cz);
          ajarGate.rotation.y = 1.25;
          const agPost = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.0, 0.11), fenceMetalMat);
          agPost.position.set(-1.35, 1.0, 0);
          [0.35, 1.1, 1.85].forEach((ry) => {
            const agBar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.07, 0.07), fenceMetalMat);
            agBar.position.set(-0.7, ry, 0);
            ajarGate.add(agBar);
          });
          ajarGate.add(agPost);
          stGroup.add(ajarGate);

          for (let px = cx1; px <= cx2 + 0.05; px += 2.85) {
            const fY = Math.min(-0.1, getEtecCreekFloorY(px, cz) - 0.15);
            const pH = 2.0 - fY;
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, pH, 0.14), fenceMetalMat);
            post.position.set(px, fY + pH * 0.5, cz);
            post.castShadow = true;
            stGroup.add(post);
          }
          for (let bx = cx1 + 0.45; bx < cx2 - 0.2; bx += 0.52) {
            const fY = Math.min(-0.1, getEtecCreekFloorY(bx, cz) - 0.1);
            const bH = 1.95 - fY;
            fenceBarPositions.push([bx, fY + bH * 0.5, cz, bH]);
          }
          // Trecho sobre a água também pulável (sem bloquear a passagem livre em x=34.6..38.2!)
          addObstacleBox(cMid, cz, cLen, 0.44, etecObstacles, { jumpable: true, hitHeight: 2.0 });
        }

        // 5. BURACO / TOCA EMBAIXO DA ESTAÇÃO BOTUJURU (x = 26.3..34.3, z = 51.8..60.2) + SLIDES DE MATEMÁTICA + FRANCELINO ("PICA-PAU")!
        {
          const createMathSlideTex = (title, eq1, eq2, footer, bg1, bg2, accent) => {
            const c = document.createElement("canvas");
            c.width = 512;
            c.height = 320;
            const ctx = c.getContext("2d");
            const grad = ctx.createLinearGradient(0, 0, 512, 320);
            grad.addColorStop(0, bg1);
            grad.addColorStop(1, bg2);
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 512, 320);

            // Moldura decorativa de slide animado bonito
            ctx.strokeStyle = accent;
            ctx.lineWidth = 10;
            ctx.strokeRect(10, 10, 492, 300);
            ctx.fillStyle = "rgba(255,255,255,0.12)";
            ctx.beginPath();
            ctx.arc(455, 65, 48, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(58, 268, 36, 0, Math.PI * 2);
            ctx.fill();

            // Cabeçalho do slide
            ctx.fillStyle = accent;
            ctx.font = "900 28px 'Space Grotesk', sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(title, 256, 56);

            // Equações impossíveis no centro
            ctx.fillStyle = "#ffffff";
            ctx.font = "800 34px 'Space Grotesk', monospace";
            ctx.fillText(eq1, 256, 138, 460);
            ctx.fillStyle = "#fef08a";
            ctx.font = "700 26px 'Space Grotesk', monospace";
            ctx.fillText(eq2, 256, 198, 460);

            // Rodapé com selo de animação PowerPoint
            ctx.fillStyle = "rgba(0,0,0,0.38)";
            ctx.fillRect(24, 244, 464, 46);
            ctx.fillStyle = "#e2e8f0";
            ctx.font = "700 20px 'Inter', sans-serif";
            ctx.fillText(footer, 256, 274, 450);

            const tex = new THREE.CanvasTexture(c);
            if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
            return tex;
          };

          const shGrp = new THREE.Group();
          const caveWallMat = new THREE.MeshStandardMaterial({
            map: createWornConcreteTexture(),
            color: 0x6b7280,
            roughness: 0.94,
          });
          const caveFloorMat = new THREE.MeshStandardMaterial({
            map: createWornConcreteTexture(),
            color: 0x8a8f96,
            roughness: 0.92,
          });

          // Piso contínuo de concreto do buraco embaixo da estação (x = 26.25..34.4, z = 51.4..60.35, y = 0.12)
          const caveFloor = new THREE.Mesh(new THREE.BoxGeometry(8.3, 0.24, 9.0), caveFloorMat);
          caveFloor.position.set(30.35, 0.0, 55.9);
          caveFloor.receiveShadow = true;
          shGrp.add(caveFloor);

          // Teto baixo de concreto sob o saguão/plataforma (y = 3.55)
          const caveCeil = new THREE.Mesh(new THREE.BoxGeometry(8.3, 0.22, 8.6), darkConcMat);
          caveCeil.position.set(30.35, 3.62, 56.05);
          shGrp.add(caveCeil);

          // Paredes internas do buraco (Oeste x=26.3, Sul z=60.2, Norte z=51.8 fechando atrás da rampa x=26.3..32.8)
          const caveWallW = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.6, 8.6), caveWallMat);
          caveWallW.position.set(26.3, 1.85, 56.05);
          const caveWallS = new THREE.Mesh(new THREE.BoxGeometry(8.3, 3.6, 0.32), caveWallMat);
          caveWallS.position.set(30.35, 1.85, 60.22);
          const caveWallN = new THREE.Mesh(new THREE.BoxGeometry(6.5, 3.6, 0.32), caveWallMat);
          caveWallN.position.set(29.55, 1.85, 51.82);
          // Arco/viga sobre a entrada Norte (x = 32.8..34.4, z = 51.82) — o buraco aberto ao lado da rampa!
          const northArchBeam = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.95, 0.36), darkConcMat);
          northArchBeam.position.set(33.6, 3.28, 51.82);
          shGrp.add(caveWallW, caveWallS, caveWallN, northArchBeam);

          // Colliders internos do buraco (apenas no andar de baixo maxY = 3.5 p/ não interferir na estação em cima!)
          addObstacleBox(26.2, 56.05, 0.42, 8.6, etecObstacles, { maxY: 3.5, hitHeight: 3.5 });
          addObstacleBox(30.35, 60.25, 8.4, 0.42, etecObstacles, { maxY: 3.5, hitHeight: 3.5 });
          addObstacleBox(29.55, 51.82, 6.5, 0.42, etecObstacles, { maxY: 3.5, hitHeight: 3.5 });

          // Lâmpada quente + iluminação suave dentro do buraco para enxergar perfeitamente os slides e o Francelino!
          const caveLight = new THREE.PointLight(0xffedd5, 1.45, 14.5);
          caveLight.position.set(30.4, 3.1, 56.2);
          const bulbCord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.55, 6), darkMetalMat);
          bulbCord.position.set(30.4, 3.35, 56.2);
          const bulbMesh = new THREE.Mesh(
            new THREE.SphereGeometry(0.12, 10, 8),
            new THREE.MeshBasicMaterial({ color: 0xfef08a })
          );
          bulbMesh.position.set(30.4, 3.05, 56.2);
          shGrp.add(caveLight, bulbCord, bulbMesh);

          // === 6 SLIDES BONITOS E ANIMADOS DE MATEMÁTICA ESPALHADOS PELAS PAREDES DO BURACO! ===
          const slideSpecs = [
            {
              pos: [29.6, 1.95, 59.98], rotY: Math.PI, w: 3.1, h: 1.95,
              args: ["★ AULA 01 • CÁLCULO IMPOSSÍVEL ★", "∫ e^(x²) · sen(x⁹) dx = ???", "Resolva de cabeça em 30s!", "Slide Animado 3D • Prof. Francelino", "#1e1b4b", "#4338ca", "#facc15"],
            },
            {
              pos: [26.54, 1.95, 54.4], rotY: Math.PI / 2, w: 2.8, h: 1.78,
              args: ["✨ SLIDE PREMIUM • ÁLGEBRA ✨", "2 + 2 = √(−47) + π³", "Se errar o sinal tira I !", "Transição Estrela Giratória ★", "#701a75", "#be185d", "#fde047"],
            },
            {
              pos: [26.54, 1.95, 57.7], rotY: Math.PI / 2, w: 2.8, h: 1.78,
              args: ["🔥 PROVA FÁCIL DA ETECAMP 🔥", "lim(x→∞) [ln(x!) / cos(0/0)]", "Cai na prova amanhã!", "Feito com muito carinho no PowerPoint", "#064e3b", "#0f766e", "#67e8f9"],
            },
            {
              pos: [34.12, 1.95, 57.9], rotY: -Math.PI / 2, w: 2.8, h: 1.78,
              args: ["🐦 MÉTODO PICA-PAU 🐦", "x² + 7x + ∞ = Batata", "Aplica Bhaskara 4 vezes!", "Animação: Zoom + Explosão ✨", "#7c2d12", "#c2410c", "#fef08a"],
            },
            {
              pos: [29.6, 1.95, 52.04], rotY: 0, w: 3.0, h: 1.88,
              args: ["🎓 CONCURSO ETECAMP 🎓", "Prompt: 'Me passa na prova'", "Nota 10 sem saber tabuada!", "Powered by ChatGPT + Slides Lindos", "#0c4a6e", "#0369a1", "#38bdf8"],
            },
            {
              pos: [32.95, 1.95, 59.98], rotY: Math.PI, w: 2.2, h: 1.45,
              args: ["⚡ GEOMETRIA 5D ⚡", "Área do triângulo = 360 km/h", "Confia no Pica-Pau!", "Slide 47 de 128 ★", "#3b0764", "#6d28d9", "#f472b6"],
            },
          ];
          const caveSlides = [];
          slideSpecs.forEach((sp, sIdx) => {
            const frame = new THREE.Mesh(
              new THREE.BoxGeometry(sp.w + 0.14, sp.h + 0.14, 0.08),
              new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
            );
            frame.position.set(sp.pos[0], sp.pos[1], sp.pos[2]);
            frame.rotation.y = sp.rotY;
            const screen = new THREE.Mesh(
              new THREE.PlaneGeometry(sp.w, sp.h),
              new THREE.MeshBasicMaterial({ map: createMathSlideTex(...sp.args) })
            );
            screen.position.set(0, 0, 0.048);
            frame.add(screen);
            shGrp.add(frame);
            caveSlides.push({ mesh: frame, baseY: sp.pos[1], phase: sIdx * 1.1 });
          });

          // Mini projetor antigo no chão apontando pra parede dos slides!
          const projBody = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 0.42), steelMat);
          projBody.position.set(30.3, 0.24, 57.1);
          const projLens = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.08, 0.08, 10),
            new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
          );
          projLens.rotation.x = Math.PI / 2;
          projLens.position.set(30.3, 0.25, 57.33);
          shGrp.add(projBody, projLens);

          // Papelão estendido + cobertor surrado + latinha de moedas onde o Francelino fica sentado dentro do buraco!
          const cardboardMat = new THREE.MeshStandardMaterial({ color: 0xa67c52, roughness: 0.96 });
          const blanketMat = new THREE.MeshStandardMaterial({ color: 0x5c4738, roughness: 0.95 });
          const cardboard = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.04, 1.95), cardboardMat);
          cardboard.position.set(29.8, 0.14, 57.85);
          cardboard.rotation.y = 0.1;
          const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.055, 1.4), blanketMat);
          blanket.position.set(29.75, 0.17, 57.95);
          blanket.rotation.y = -0.06;
          const tinCan = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.11, 0.2, 10), steelMat);
          tinCan.position.set(30.65, 0.22, 57.15);
          shGrp.add(cardboard, blanket, tinCan);

          // === MODELO 3D DO MENDIGO FRANCELINO (SENTADO NO BURACO, ROUPAS DE MENDIGO REMENDADAS & CABELO RALO!) ===
          const fRoot = new THREE.Group();
          fRoot.position.set(29.75, 0.19, 58.0);
          fRoot.rotation.y = Math.PI + 0.35; // Virado para a entrada do buraco!

          const fSkin = new THREE.MeshStandardMaterial({ color: 0xdfb18a, roughness: 0.7 });
          const fSkinShade = new THREE.MeshStandardMaterial({ color: 0xc8956e, roughness: 0.75 });
          const fRagCoat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.96 });
          const fRagInner = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.94 });
          const fPatch1 = new THREE.MeshStandardMaterial({ color: 0x7c532d, roughness: 0.96 });
          const fPatch2 = new THREE.MeshStandardMaterial({ color: 0x3f4f3c, roughness: 0.96 });
          const fPants = new THREE.MeshStandardMaterial({ color: 0x3f3a34, roughness: 0.95 });
          const fShoe = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.9 });
          const fThinHair = new THREE.MeshStandardMaterial({ color: 0x3f3a36, roughness: 0.88 });
          const fStubble = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.95 });

          // Pernas sentadas esticadas/dobradas para frente sobre o papelão!
          [-0.22, 0.22].forEach((lx) => {
            const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.68), fPants);
            thigh.position.set(lx, 0.18, 0.34);
            thigh.rotation.y = lx < 0 ? 0.22 : -0.22;
            thigh.castShadow = true;
            const shin = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.24, 0.44), fPants);
            shin.position.set(lx * 1.45, 0.14, 0.76);
            shin.rotation.y = lx < 0 ? -0.35 : 0.35;
            const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.34), fShoe);
            shoe.position.set(lx * 1.3, 0.1, 0.98);
            fRoot.add(thigh, shin, shoe);
          });

          // Torso com roupas de mendigo surradas e remendos costurados!
          const torso = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.92, 0.46), fRagCoat);
          torso.position.set(0, 0.72, 0);
          torso.castShadow = true;
          const innerShirt = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.84, 0.04), fRagInner);
          innerShirt.position.set(0, 0.74, 0.225);
          const patchA = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.03), fPatch1);
          patchA.position.set(-0.24, 0.56, 0.232);
          patchA.rotation.z = 0.12;
          const patchB = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.03), fPatch2);
          patchB.position.set(0.24, 0.84, 0.232);
          patchB.rotation.z = -0.15;
          const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 0.52), fPatch2);
          scarf.position.set(0, 1.16, 0.02);
          const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.18, 8), fSkinShade);
          neck.position.set(0, 1.24, 0);
          fRoot.add(torso, innerShirt, patchA, patchB, scarf, neck);

          // Braços apoiados nos joelhos / gesticulando
          const fLArm = new THREE.Group();
          fLArm.position.set(-0.52, 1.06, 0.04);
          fLArm.rotation.x = -0.82;
          fLArm.rotation.z = 0.16;
          const lSlv = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.22), fRagCoat);
          lSlv.position.y = -0.26;
          const lHand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.18), fSkin);
          lHand.position.y = -0.6;
          fLArm.add(lSlv, lHand);

          const fRArm = new THREE.Group();
          fRArm.position.set(0.52, 1.06, 0.04);
          fRArm.rotation.x = -0.95;
          fRArm.rotation.z = -0.16;
          const rSlv = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.22), fRagCoat);
          rSlv.position.y = -0.26;
          const rHand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.18), fSkin);
          rHand.position.y = -0.6;
          fRArm.add(rSlv, rHand);
          fRoot.add(fLArm, fRArm);

          // Cabeça + barba por fazer + CABELO RALO!
          const fHeadGrp = new THREE.Group();
          fHeadGrp.position.set(0, 1.58, 0.02);
          const head = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.64, 0.6), fSkin);
          head.castShadow = true;
          fHeadGrp.add(head);
          const ewMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
          const epMat = new THREE.MeshBasicMaterial({ color: 0x3f2a1d });
          [-0.14, 0.14].forEach((ex) => {
            const sc = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.085, 0.02), ewMat);
            sc.position.set(ex, 0.04, 0.308);
            const pu = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.068, 0.024), epMat);
            pu.position.set(ex, 0.04, 0.314);
            const br = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.026, 0.024), fThinHair);
            br.position.set(ex, 0.125, 0.314);
            fHeadGrp.add(sc, pu, br);
          });
          const nose = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.085, 0.06), fSkinShade);
          nose.position.set(0, -0.04, 0.325);
          const beard = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.2, 0.04), fStubble);
          beard.position.set(0, -0.22, 0.295);
          const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.028, 0.02), new THREE.MeshBasicMaterial({ color: 0x7c2d12 }));
          mouth.position.set(0, -0.17, 0.32);
          fHeadGrp.add(nose, beard, mouth);

          const sideHL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.19, 0.4), fThinHair);
          sideHL.position.set(-0.33, 0.11, -0.07);
          const sideHR = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.19, 0.4), fThinHair);
          sideHR.position.set(0.33, 0.11, -0.07);
          const backH = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.22, 0.06), fThinHair);
          backH.position.set(0, 0.09, -0.325);
          fHeadGrp.add(sideHL, sideHR, backH);
          [
            [-0.18, 0.335, 0.06, 0.06, 0.32],
            [-0.06, 0.34, -0.04, 0.05, 0.36],
            [0.08, 0.335, 0.02, 0.055, 0.34],
            [0.2, 0.33, -0.08, 0.05, 0.28],
            [0.01, 0.345, 0.17, 0.045, 0.18],
          ].forEach(([hx, hy, hz, hw, hd]) => {
            const strand = new THREE.Mesh(new THREE.BoxGeometry(hw, 0.04, hd), fThinHair);
            strand.position.set(hx, hy, hz);
            fHeadGrp.add(strand);
          });

          fRoot.add(fHeadGrp);
          shGrp.add(fRoot);
          stGroup.add(shGrp);

          addObstacleBox(29.75, 58.0, 1.15, 1.15, etecObstacles, { maxY: 2.5, hitHeight: 1.9 });
          francelinoEntity = {
            mesh: fRoot,
            headGroup: fHeadGrp,
            lArm: fLArm,
            rArm: fRArm,
            slides: caveSlides,
            pos: new THREE.Vector3(29.75, 0.19, 58.0),
          };
        }

        // InstancedMesh único para TODAS as barras verticais das grades ferroviárias (desempenho máximo!)
        if (fenceBarPositions.length) {
          const picketGeo = new THREE.BoxGeometry(0.036, 1.0, 0.036);
          const picketInst = new THREE.InstancedMesh(picketGeo, fenceMetalMat, fenceBarPositions.length);
          const _fd = new THREE.Object3D();
          fenceBarPositions.forEach(([fx, fy, fz, fh], i) => {
            _fd.position.set(fx, fy, fz);
            _fd.scale.set(1, fh, 1);
            _fd.updateMatrix();
            picketInst.setMatrixAt(i, _fd.matrix);
          });
          picketInst.instanceMatrix.needsUpdate = true;
          stGroup.add(picketInst);
        }
      }

    etecGroup.add(stGroup);
  }

  // ===================== CENÁRIO COMPLETO EM VOLTA DA ETECAMP (RIOZINHO FUNDO, PRAÇA C/ PARQUINHO, RUA LESTE & BAIRRO) =====================
  {
    const botEnv = new THREE.Group();
    const bHillMat = new THREE.MeshStandardMaterial({
      map: createGrassTexture("#4b8b3b", "#3d7a30", 8, 5),
      roughness: 0.96,
    });
    const bRoofTileMat = new THREE.MeshStandardMaterial({
      map: createRoofTileTexture("#a84824", "#6e270e", 4, 3),
      roughness: 0.78,
    });
    const bRoofDarkMat = new THREE.MeshStandardMaterial({
      map: createRoofTileTexture("#7c2d12", "#471708", 4, 3),
      roughness: 0.82,
    });
    const bWinWarm = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.18,
      roughness: 0.25,
    });
    const bBarkMat = new THREE.MeshStandardMaterial({
      map: createWoodPlankTexture("#6b4226", "#3d2312", 1, 2),
      roughness: 0.94,
    });
    const bLeaf1 = new THREE.MeshStandardMaterial({ color: 0x245d3c, roughness: 0.86 });
    const bLeaf2 = new THREE.MeshStandardMaterial({ color: 0x3b8c54, roughness: 0.82 });
    const bIpeMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.82 });
    const bRockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 });
    const bMossRockMat = new THREE.MeshStandardMaterial({ color: 0x4b5d4e, roughness: 0.94 });
    const bWoodDarkMat = new THREE.MeshStandardMaterial({
      map: createWoodPlankTexture("#6b4226", "#422610", 2, 1),
      roughness: 0.82,
    });
    const bLampGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });

    // 1. Serras e morros verdes no horizonte (100% afastados de TODAS as ruas, praça, estação e casas!)
    [
      [-130, -135, 42, 24],
      [-32, -142, 48, 27],
      [58, -142, 48, 26],
      [155, -135, 44, 25],
      [-178, 12, 40, 21],
      [192, 14, 42, 25],
      [-120, 150, 42, 20],
      [10, 158, 48, 22],
      [145, 148, 44, 22],
    ].forEach(([hx, hz, hr, hh]) => {
      const hill = new THREE.Mesh(new THREE.ConeGeometry(hr, hh, 14), bHillMat);
      hill.position.set(hx, hh * 0.36, hz);
      hill.scale.set(1.35, 1, 1.12);
      botEnv.add(hill);
    });

    // 2. RIOZINHO FUNDO E SINUOSO AO LADO DA ESCOLA (x ≈ 38..51, z = -120..+120, leito a -2.45m, água a -1.12m!)
    {
      etecCreekWaterTex = createCreekWaterTexture();
      const creekWaterMat = new THREE.MeshStandardMaterial({
        map: etecCreekWaterTex,
        color: 0x38bdf8,
        roughness: 0.14,
        metalness: 0.22,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      });

      const segs = 120;
      const zStart = -120;
      const zEnd = 120;
      const wPos = new Float32Array((segs + 1) * 2 * 3);
      const wUv = new Float32Array((segs + 1) * 2 * 2);
      const wIdx = [];
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const zv = zStart + (zEnd - zStart) * t;
        const cx = getEtecCreekCenterX(zv);
        const hw = getEtecCreekHalfWidth(zv) + 1.15;
        const base = i * 2;
        wPos[base * 3] = cx - hw;
        wPos[base * 3 + 1] = ETEC_CREEK_WATER_Y;
        wPos[base * 3 + 2] = zv;
        wPos[(base + 1) * 3] = cx + hw;
        wPos[(base + 1) * 3 + 1] = ETEC_CREEK_WATER_Y;
        wPos[(base + 1) * 3 + 2] = zv;
        wUv[base * 2] = 0;
        wUv[base * 2 + 1] = t;
        wUv[(base + 1) * 2] = 1;
        wUv[(base + 1) * 2 + 1] = t;
        if (i < segs) {
          const a = base;
          const b = base + 1;
          const c = base + 2;
          const d = base + 3;
          wIdx.push(a, c, b, b, c, d);
        }
      }
      const wGeo = new THREE.BufferGeometry();
      wGeo.setAttribute("position", new THREE.BufferAttribute(wPos, 3));
      wGeo.setAttribute("uv", new THREE.BufferAttribute(wUv, 2));
      wGeo.setIndex(wIdx);
      wGeo.computeVertexNormals();
      const creekWaterMesh = new THREE.Mesh(wGeo, creekWaterMat);
      botEnv.add(creekWaterMesh);

      // Pedras naturais discretas e escuras (sem excesso de bolas brancas no rio!) + taboas esparsas nas margens
      let rSeed = 44291;
      const rRand = () => {
        rSeed = (rSeed * 1664525 + 1013904223) >>> 0;
        return rSeed / 4294967296;
      };
      const wetDarkStoneMat = new THREE.MeshStandardMaterial({ color: 0x3b423c, roughness: 0.88 });
      const creekRockGeo = new THREE.DodecahedronGeometry(0.45, 0);
      const bankRockPts = [];
      const reedPts = [];
      for (let z = -72; z <= 78; z += 5.5) {
        const cx = getEtecCreekCenterX(z);
        const hw = getEtecCreekHalfWidth(z);
        const underRoadBridge = z > 19.2 && z < 30.8;
        const underRailBridge = z > 58.0 && z < 71.0;
        const underFootBridge = z > 0.2 && z < 3.8;

        [-1, 1].forEach((side) => {
          if (!underRoadBridge && !underRailBridge && rRand() < 0.32) {
            const rx = cx + side * (hw * (0.88 + rRand() * 0.45));
            const ry = getEtecCreekFloorY(rx, z);
            bankRockPts.push([rx, ry + 0.04, z, 0.48 + rRand() * 0.55, rRand() * Math.PI]);
          }
          if (!underRoadBridge && !underRailBridge && !underFootBridge && rRand() < 0.48) {
            const tx = cx + side * (hw * (0.9 + rRand() * 0.35));
            const ty = getEtecCreekFloorY(tx, z);
            if (ty > -1.35 && ty < -0.15) {
              reedPts.push([tx, ty, z, 0.78 + rRand() * 0.48, rRand() * Math.PI]);
            }
          }
        });
      }

      const _cd = new THREE.Object3D();
      if (bankRockPts.length) {
        const brInst = new THREE.InstancedMesh(creekRockGeo, wetDarkStoneMat, bankRockPts.length);
        bankRockPts.forEach(([x, y, z, s, rot], i) => {
          _cd.position.set(x, y, z);
          _cd.rotation.set(rot * 0.3, rot, rot * 0.2);
          _cd.scale.set(1.25 * s, 0.48 * s, 1.0 * s);
          _cd.updateMatrix();
          brInst.setMatrixAt(i, _cd.matrix);
        });
        brInst.instanceMatrix.needsUpdate = true;
        botEnv.add(brInst);
      }

      // Taboas (caules verdes + espigas marrons) balançando nas margens do riozinho!
      if (reedPts.length) {
        const stalkGeo = new THREE.CylinderGeometry(0.03, 0.045, 1.45, 5);
        const stalkMat = new THREE.MeshStandardMaterial({ color: 0x3f7a2c, roughness: 0.9 });
        const headGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.28, 6);
        const headMat = new THREE.MeshStandardMaterial({ color: 0x5c361a, roughness: 0.95 });
        const stalkInst = new THREE.InstancedMesh(stalkGeo, stalkMat, reedPts.length * 2);
        const headInst = new THREE.InstancedMesh(headGeo, headMat, reedPts.length);
        reedPts.forEach(([x, y, z, s, rot], i) => {
          _cd.position.set(x, y + 0.65 * s, z);
          _cd.rotation.set(Math.sin(rot) * 0.14, rot, Math.cos(rot) * 0.14);
          _cd.scale.setScalar(s);
          _cd.updateMatrix();
          stalkInst.setMatrixAt(i * 2, _cd.matrix);

          _cd.position.set(x + 0.18, y + 0.52 * s, z - 0.12);
          _cd.rotation.set(-0.18, rot + 1.0, 0.14);
          _cd.scale.setScalar(s * 0.85);
          _cd.updateMatrix();
          stalkInst.setMatrixAt(i * 2 + 1, _cd.matrix);

          _cd.position.set(x, y + 1.24 * s, z);
          _cd.rotation.set(Math.sin(rot) * 0.14, rot, Math.cos(rot) * 0.14);
          _cd.scale.setScalar(s);
          _cd.updateMatrix();
          headInst.setMatrixAt(i, _cd.matrix);
        });
        stalkInst.instanceMatrix.needsUpdate = true;
        headInst.instanceMatrix.needsUpdate = true;
        botEnv.add(stalkInst, headInst);
      }

      // 2A. PONTE DE CONCRETO DA RUA JOÃO JULIÃO MOREIRA & CALÇADAS NORTE/SUL SOBRE O RIOZINHO (z = 19.7..33.1)
      const bridgeCx = getEtecCreekCenterX(25.0);
      const bridgeW = 13.6;
      const roadBridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(bridgeW, 0.42, 13.4), concreteMat);
      roadBridgeDeck.position.set(bridgeCx, -0.18, 26.4);
      roadBridgeDeck.castShadow = true;
      roadBridgeDeck.receiveShadow = true;
      botEnv.add(roadBridgeDeck);
      // Pilares de concreto firmes descendo até o fundo do leito (-2.5m)!
      [bridgeCx - 5.4, bridgeCx + 5.4].forEach((px) => {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.6, 13.2), grayWallMat);
        pier.position.set(px, -1.35, 26.4);
        botEnv.add(pier);
      });
      // Mureta baixa + guarda-corpo azul nas bordas externas das calçadas norte (19.95) e sul (32.85)!
      [19.95, 32.85].forEach((rz) => {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(bridgeW, 0.48, 0.34), concreteMat);
        curb.position.set(bridgeCx, 0.28, rz);
        const topRail = new THREE.Mesh(new THREE.BoxGeometry(bridgeW, 0.1, 0.12), pillarBlueMat);
        topRail.position.set(bridgeCx, 1.12, rz);
        const midRail = new THREE.Mesh(new THREE.BoxGeometry(bridgeW, 0.07, 0.09), pillarBlueMat);
        midRail.position.set(bridgeCx, 0.78, rz);
        botEnv.add(curb, topRail, midRail);
        for (let bx = bridgeCx - 6.2; bx <= bridgeCx + 6.3; bx += 2.05) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.8, 0.12), steelMat);
          post.position.set(bx, 0.78, rz);
          botEnv.add(post);
        }
        addObstacleBox(bridgeCx, rz, bridgeW, 0.45, etecObstacles);
      });

      // 2C. PASSARELA DE MADEIRA EM ARCO LIGANDO A MARGEM DA ESCOLA DIRETO À PRAÇA (z = 2.0)!
      const footCx = getEtecCreekCenterX(2.0);
      const footSpan = 12.6;
      const numPlanks = 22;
      for (let i = 0; i <= numPlanks; i++) {
        const t = i / numPlanks;
        const px = footCx - footSpan * 0.5 + t * footSpan;
        const archY = 0.06 + Math.sin(t * Math.PI) * 0.46;
        const plank = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 2.75), bWoodDarkMat);
        plank.position.set(px, archY, 2.0);
        plank.castShadow = true;
        plank.receiveShadow = true;
        botEnv.add(plank);
        if (i % 4 === 0) {
          [0.72, 3.28].forEach((rz) => {
            const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.05, 0.14), bWoodDarkMat);
            p.position.set(px, archY + 0.52, rz);
            botEnv.add(p);
          });
        }
      }
      [0.72, 3.28].forEach((rz) => {
        const hrL = new THREE.Mesh(new THREE.BoxGeometry(footSpan * 0.52, 0.1, 0.12), bWoodDarkMat);
        hrL.position.set(footCx - footSpan * 0.25, 0.86, rz);
        hrL.rotation.z = 0.075;
        const hrR = new THREE.Mesh(new THREE.BoxGeometry(footSpan * 0.52, 0.1, 0.12), bWoodDarkMat);
        hrR.position.set(footCx + footSpan * 0.25, 0.86, rz);
        hrR.rotation.z = -0.075;
        botEnv.add(hrL, hrR);
        addObstacleBox(footCx, rz, footSpan, 0.24, etecObstacles);
      });
      [footCx - 5.8, footCx + 5.8].forEach((ax) => {
        const abut = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.8, 3.0), grayWallMat);
        abut.position.set(ax, -0.82, 2.0);
        botEnv.add(abut);
      });
    }

    // 3. PRAÇA GRANDE COM PARQUINHO AO LADO DO RIOZINHO ("PRAÇA BOTUJURU": x = 53.0..83.5, z = -26.5..+19.6)!
    {
      const plazaGrp = new THREE.Group();
      const parkLawnMat = new THREE.MeshStandardMaterial({
        map: createGrassTexture("#569643", "#437d33", 8, 12),
        roughness: 0.92,
      });
      const parkPaverMat = new THREE.MeshStandardMaterial({
        map: createTileFloorTexture("#d6cfc2", "#c3baa9", 10),
        roughness: 0.86,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const sandMat = new THREE.MeshStandardMaterial({
        map: createStuccoWallTexture("#e7d2a7", "#d3b984", 5, 4),
        roughness: 0.96,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      const playRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42 });
      const playBlueMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.42 });
      const playYellowMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.42 });
      const playGreenMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.45 });

      // Base gramada elevada com meio-fio de concreto em volta de toda a praça (30.5m x 46.0m!)
      const pBase = new THREE.Mesh(new THREE.BoxGeometry(30.5, 0.16, 46.0), parkLawnMat);
      pBase.position.set(68.25, 0.08, -3.45);
      pBase.receiveShadow = true;
      plazaGrp.add(pBase);

      // Caminhos em blocos SEM sobreposição (zero z-fighting e textura limpa sem listras esticadas!)
      const walkStoneMat = new THREE.MeshStandardMaterial({
        map: createWornConcreteTexture(),
        color: 0xd6cfc2,
        roughness: 0.86,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const addParkWalk = (cx, cz, w, d) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.18, d), walkStoneMat);
        m.position.set(cx, 0.09, cz);
        m.receiveShadow = true;
        plazaGrp.add(m);
      };
      addParkWalk(68.25, 18.4, 30.5, 2.4);    // Sul: z = 17.2..19.6
      addParkWalk(68.25, -25.4, 30.5, 2.2);   // Norte: z = -26.5..-24.3
      addParkWalk(54.1, -3.55, 2.2, 41.5);    // Oeste: z = -24.3..17.2 (sem sobrepor N/S!)
      addParkWalk(82.4, -3.55, 2.2, 41.5);    // Leste: z = -24.3..17.2 (sem sobrepor N/S!)
      addParkWalk(74.8, -17.9, 2.8, 12.8);    // Eixo N-S norte da rotatória
      addParkWalk(74.8, 8.3, 2.8, 17.8);      // Eixo N-S sul da rotatória
      addParkWalk(62.2, -6.0, 14.0, 2.8);     // Eixo L-O oeste da rotatória
      addParkWalk(80.65, -6.0, 1.3, 2.8);     // Eixo L-O leste da rotatória
      addParkWalk(51.25, 2.0, 3.5, 2.8);      // Ligação da passarela de madeira até walkW

      // Rotatória central calçada + Pergolado / Coreto sombreado em (74.8, -6.0)!
      const centerDisc = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 0.2, 24), parkPaverMat);
      centerDisc.position.set(74.8, 0.1, -6.0);
      centerDisc.receiveShadow = true;
      const gazeboFloor = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.25, 0.36, 8), concreteMat);
      gazeboFloor.position.set(74.8, 0.28, -6.0);
      const gazeboRoof = new THREE.Mesh(new THREE.ConeGeometry(3.85, 1.75, 8), bRoofTileMat);
      gazeboRoof.position.set(74.8, 4.15, -6.0);
      gazeboRoof.castShadow = true;
      plazaGrp.add(centerDisc, gazeboFloor, gazeboRoof);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const gx = 74.8 + Math.cos(a) * 2.65;
        const gz = -6.0 + Math.sin(a) * 2.65;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 3.1, 8), whiteMat);
        post.position.set(gx, 1.9, gz);
        post.castShadow = true;
        plazaGrp.add(post);
        // Colisão somente nos 6 pilares finos — interior do coreto 100% caminhável e sem parede invisível p/ tiros!
        addObstacleBox(gx, gz, 0.28, 0.28, etecObstacles, { hitHeight: 3.4, noBulletBlock: true });
      }

      // Entrada sul da praça 100% livre (placa removida!)

      // ==================== PARQUINHO INFANTIL COMPLETO (x = 56.0..72.2, z = 2.0..16.2) ====================
      const sandPad = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.2, 14.2), sandMat);
      sandPad.position.set(64.1, 0.1, 9.1);
      sandPad.receiveShadow = true;
      plazaGrp.add(sandPad);
      // Bordas de tora de madeira contornando a caixa de areia do parquinho
      [
        [64.1, 2.0, 16.4, 0.24],
        [64.1, 16.2, 16.4, 0.24],
        [56.0, 9.1, 0.24, 14.2],
        [72.2, 9.1, 0.24, 14.2],
      ].forEach(([bx, bz, bw, bd]) => {
        const log = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.28, bd), bWoodDarkMat);
        log.position.set(bx, 0.24, bz);
        plazaGrp.add(log);
      });

      // 1) BALANÇO DUPLO (Swing Set) em (59.6, 12.6)
      {
        const sw = new THREE.Group();
        sw.position.set(59.6, 0.2, 12.6);
        [-1.85, 1.85].forEach((sx) => {
          const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.1, 8), playRedMat);
          leg1.position.set(sx, 1.45, -0.58);
          leg1.rotation.x = 0.36;
          leg1.castShadow = true;
          const leg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.1, 8), playRedMat);
          leg2.position.set(sx, 1.45, 0.58);
          leg2.rotation.x = -0.36;
          leg2.castShadow = true;
          sw.add(leg1, leg2);
        });
        const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 4.0, 8), playYellowMat);
        topBar.rotation.z = Math.PI / 2;
        topBar.position.y = 2.85;
        sw.add(topBar);
        [-0.75, 0.75].forEach((cx) => {
          [-0.24, 0.24].forEach((ox) => {
            const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.05, 5), steelMat);
            chain.position.set(cx + ox, 1.8, 0);
            sw.add(chain);
          });
          const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.07, 0.34), playBlueMat);
          seat.position.set(cx, 0.78, 0);
          sw.add(seat);
        });
        plazaGrp.add(sw);
        // Somente as 2 hastes laterais do balanço (meio aberto p/ andar por baixo e atirar sem bater no nada!)
        addObstacleBox(59.6 - 1.85, 12.6, 0.34, 1.25, etecObstacles, { hitHeight: 2.8, noBulletBlock: true });
        addObstacleBox(59.6 + 1.85, 12.6, 0.34, 1.25, etecObstacles, { hitHeight: 2.8, noBulletBlock: true });
      }

      // 2) ESCORREGADOR GRANDE (Slide) em (67.8, 12.4)
      {
        const sl = new THREE.Group();
        sl.position.set(67.8, 0.2, 12.4);
        // Torre com 4 postes e plataforma superior
        [[-0.65, -0.65], [0.65, -0.65], [-0.65, 0.65], [0.65, 0.65]].forEach(([px, pz]) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.75, 0.12), playBlueMat);
          post.position.set(px, 1.375, pz);
          post.castShadow = true;
          sl.add(post);
        });
        const deck = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 1.45), bWoodDarkMat);
        deck.position.y = 1.95;
        const topRoof = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.75, 4), playRedMat);
        topRoof.position.y = 3.12;
        topRoof.rotation.y = Math.PI / 4;
        // Escada traseira (-X)
        [-0.36, 0.36].forEach((rz) => {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.35, 0.08), playBlueMat);
          rail.position.set(-1.12, 1.0, rz);
          rail.rotation.z = -0.38;
          sl.add(rail);
        });
        for (let r = 0; r < 5; r++) {
          const rung = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.72), playYellowMat);
          rung.position.set(-1.42 + r * 0.16, 0.36 + r * 0.38, 0);
          sl.add(rung);
        }
        // Rampa amarela do escorregador (+X)
        const chute = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.1, 0.82), playYellowMat);
        chute.position.set(1.92, 1.04, 0);
        chute.rotation.z = -0.64;
        chute.castShadow = true;
        [-0.4, 0.4].forEach((sz) => {
          const rim = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.24, 0.07), playRedMat);
          rim.position.set(1.92, 1.14, sz);
          rim.rotation.z = -0.64;
          sl.add(rim);
        });
        sl.add(deck, topRoof, chute);
        plazaGrp.add(sl);
        // Escorregador subível! Colisão apenas nos 4 postes finos da torre (sem parede invisível!)
        [[-0.65, -0.65], [0.65, -0.65], [-0.65, 0.65], [0.65, 0.65]].forEach(([px, pz]) => {
          addObstacleBox(67.8 + px, 12.4 + pz, 0.2, 0.2, etecObstacles, { hitHeight: 2.8, noBulletBlock: true });
        });
      }

      // 3) GANGORRA (Seesaw) em (60.4, 6.2)
      {
        const see = new THREE.Group();
        see.position.set(60.4, 0.2, 6.2);
        const pivot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.65, 0.42), playRedMat);
        pivot.position.y = 0.325;
        const beam = new THREE.Group();
        beam.position.y = 0.64;
        beam.rotation.z = 0.18;
        const plank = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.1, 0.38), playGreenMat);
        plank.castShadow = true;
        beam.add(plank);
        [-1.6, 1.6].forEach((sx) => {
          const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.44), playYellowMat);
          seat.position.set(sx, 0.08, 0);
          const hbar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.32), steelMat);
          hbar.position.set(sx * 0.78, 0.22, 0);
          beam.add(seat, hbar);
        });
        see.add(pivot, beam);
        plazaGrp.add(see);
        addObstacleBox(60.4, 6.2, 3.7, 0.44, etecObstacles, { standableTopY: 0.9, hitHeight: 0.9 });
      }

      // 4) GIRA-GIRA (Merry-Go-Round) em (68.5, 6.2)
      {
        const mg = new THREE.Group();
        mg.position.set(68.5, 0.2, 6.2);
        const basePost = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.34, 10), steelMat);
        basePost.position.y = 0.17;
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.42, 0.12, 18), playBlueMat);
        disc.position.y = 0.36;
        disc.castShadow = true;
        const centerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.95, 8), playYellowMat);
        centerCol.position.y = 0.84;
        const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 6, 14), playRedMat);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.y = 1.24;
        mg.add(basePost, disc, centerCol, wheel);
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI * 2;
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.06), playRedMat);
          bar.position.set(Math.cos(a) * 1.18, 0.76, Math.sin(a) * 1.18);
          mg.add(bar);
        }
        plazaGrp.add(mg);
        addObstacleBox(68.5, 6.2, 2.55, 2.55, etecObstacles, { standableTopY: 0.62, hitHeight: 0.64 });
        addObstacleBox(68.5, 6.2, 0.26, 0.26, etecObstacles, { hitHeight: 1.45, noBulletBlock: true });
      }

      // 5) TREPA-TREPA (Monkey Bars) em (63.8, 9.5)
      {
        const mb = new THREE.Group();
        mb.position.set(63.8, 0.2, 9.5);
        [[-1.3, -0.45], [-1.3, 0.45], [1.3, -0.45], [1.3, 0.45]].forEach(([px, pz]) => {
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.1, 8), playGreenMat);
          p.position.set(px, 1.05, pz);
          p.castShadow = true;
          mb.add(p);
        });
        [-0.45, 0.45].forEach((rz) => {
          const topR = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.7, 8), playYellowMat);
          topR.rotation.z = Math.PI / 2;
          topR.position.set(0, 2.08, rz);
          mb.add(topR);
        });
        for (let bx = -1.0; bx <= 1.01; bx += 0.4) {
          const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.92, 6), playRedMat);
          rung.rotation.x = Math.PI / 2;
          rung.position.set(bx, 2.08, 0);
          mb.add(rung);
        }
        plazaGrp.add(mb);
        // Trepa-trepa aberto por baixo (sem parede invisível no meio!)
        [[-1.3, -0.45], [-1.3, 0.45], [1.3, -0.45], [1.3, 0.45]].forEach(([px, pz]) => {
          addObstacleBox(63.8 + px, 9.5 + pz, 0.2, 0.2, etecObstacles, { hitHeight: 2.2, noBulletBlock: true });
        });
      }

      // 6) Bancos de praça com encosto + mesas de piquenique + postes ornamentais + canteiros de flores!
      [
        [55.6, 9.2, Math.PI / 2],
        [72.6, 9.2, -Math.PI / 2],
        [63.5, -4.4, 0],
        [63.5, -7.6, Math.PI],
        [80.8, 6.0, -Math.PI / 2],
        [80.8, -16.0, -Math.PI / 2],
      ].forEach(([bx, bz, ry]) => {
        const bg = new THREE.Group();
        bg.position.set(bx, 0.18, bz);
        bg.rotation.y = ry;
        const seat = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.09, 0.54), bWoodDarkMat);
        seat.position.y = 0.45;
        seat.castShadow = true;
        const back = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.4, 0.08), bWoodDarkMat);
        back.position.set(0, 0.74, -0.24);
        [-0.9, 0.9].forEach((lx) => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 0.5), darkMetalMat);
          leg.position.set(lx, 0.225, 0);
          bg.add(leg);
        });
        bg.add(seat, back);
        plazaGrp.add(bg);
        const horiz = Math.abs(Math.sin(ry)) > 0.7;
        addObstacleBox(bx, bz, horiz ? 0.58 : 2.3, horiz ? 2.3 : 0.58, etecObstacles, { standableTopY: 0.68, hitHeight: 0.92 });
      });

      // 2 Mesas de piquenique na parte norte da praça
      [[62.0, -16.5], [79.0, -19.5]].forEach(([tx, tz]) => {
        const pt = new THREE.Group();
        pt.position.set(tx, 0.16, tz);
        const top = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 1.05), bWoodDarkMat);
        top.position.y = 0.78;
        top.castShadow = true;
        [-0.82, 0.82].forEach((bzOff) => {
          const bench = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 0.36), bWoodDarkMat);
          bench.position.set(0, 0.44, bzOff);
          pt.add(bench);
        });
        [-0.85, 0.85].forEach((lx) => {
          const frame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.76, 1.65), darkMetalMat);
          frame.position.set(lx, 0.38, 0);
          pt.add(frame);
        });
        pt.add(top);
        plazaGrp.add(pt);
        addObstacleBox(tx, tz, 2.4, 1.15, etecObstacles, { standableTopY: 0.96, hitHeight: 0.96 });
      });

      // Postes ornamentais nas bordas gramadas ao lado dos caminhos (NUNCA no meio da passagem!)
      [
        [55.7, 16.6], [80.8, 16.6], [55.7, -4.1], [80.8, -4.1],
        [55.7, -23.7], [80.8, -23.7], [72.9, 1.2], [76.7, -15.5],
      ].forEach(([lx, lz]) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 3.8, 8), darkMetalMat);
        pole.position.set(lx, 2.05, lz);
        const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), bLampGlowMat);
        globe.position.set(lx, 4.05, lz);
        plazaGrp.add(pole, globe);
      });

      // Canteiros de flores coloridas na praça
      const flowerCols = [0xf43f5e, 0xfacc15, 0xa855f7, 0xfb923c];
      [
        [62.0, -10.8], [66.5, -18.5], [79.0, 13.5], [79.0, -12.0], [58.0, -21.0],
      ].forEach(([fx, fz], fi) => {
        const bed = new THREE.Mesh(
          new THREE.CylinderGeometry(1.55, 1.65, 0.22, 12),
          new THREE.MeshStandardMaterial({ color: 0x5c3d22, roughness: 1 })
        );
        bed.position.set(fx, 0.24, fz);
        plazaGrp.add(bed);
        addObstacleBox(fx, fz, 2.7, 2.7, etecObstacles, { standableTopY: 0.42, hitHeight: 0.46 });
        for (let k = 0; k < 7; k++) {
          const a = (k / 7) * Math.PI * 2 + fi;
          const r = k === 0 ? 0 : 0.85;
          const fl = new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.22, 0),
            new THREE.MeshStandardMaterial({ color: flowerCols[(fi + k) % flowerCols.length], roughness: 0.7 })
          );
          fl.position.set(fx + Math.cos(a) * r, 0.44, fz + Math.sin(a) * r);
          plazaGrp.add(fl);
        }
      });

      botEnv.add(plazaGrp);
      // ===================== NPC FILIPE (MEIA ALTURA, CABELO CURTO SIMÉTRICO, CAMISA BRANCA, JEANS & ALL STAR!) =====================
      {
        const fRoot = new THREE.Group();
        const fBody = new THREE.Group();
        // Meia altura real (~0.56x altura dos NPCs/jogador) com proporção bem definida!
        fBody.scale.set(0.64, 0.56, 0.64);
        fRoot.add(fBody);

        const fSkinMat = new THREE.MeshStandardMaterial({ color: 0xf1cba8, roughness: 0.62 });
        const fSkinShade = new THREE.MeshStandardMaterial({ color: 0xdfb28b, roughness: 0.68 });
        const fShirtMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 });
        const fCollarMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75 });
        const fJeansMat = new THREE.MeshStandardMaterial({ color: 0x254b80, roughness: 0.84 });
        const fBeltMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
        const fHairMat = new THREE.MeshStandardMaterial({ color: 0x1c1816, roughness: 0.85 });
        // Materiais do tênis All Star (lona preta + biqueira branca + sola branca c/ listra preta + cadarço branco!)
        const fAllStarCanvas = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.78 });
        const fAllStarWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.48 });
        const fAllStarStripe = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.6 });

        // Torso com Camisa Branca + gola discreta + cintura/cinto do jeans
        const fTorso = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.96, 0.44), fShirtMat);
        fTorso.position.y = 1.44;
        fTorso.castShadow = true;
        const fCollar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.46), fCollarMat);
        fCollar.position.set(0, 1.9, 0);
        const fBelt = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.1, 0.45), fBeltMat);
        fBelt.position.y = 0.94;
        const fPelvis = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.14, 0.43), fJeansMat);
        fPelvis.position.y = 0.84;
        const fNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.18, 10), fSkinShade);
        fNeck.position.y = 2.02;
        fBody.add(fTorso, fCollar, fBelt, fPelvis, fNeck);

        // Cabeça + Rosto + Cabelo Curto e Perfeitamente Simétrico (zero z-fighting!)
        const fHeadGroup = new THREE.Group();
        fHeadGroup.position.set(0, 2.38, 0);
        const fHead = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.64, 0.62), fSkinMat);
        fHead.castShadow = true;
        fHeadGroup.add(fHead);
        [-0.34, 0.34].forEach((ex) => {
          const ear = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.1), fSkinShade);
          ear.position.set(ex, -0.02, -0.02);
          fHeadGroup.add(ear);
        });
        const fEyeW = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
        const fEyeP = new THREE.MeshBasicMaterial({ color: 0x6b3a1e }); // Olhos marrons (brilham fogo no modo Boss!)
        const fMouthMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.65 });
        const fBrows = [];
        [-0.14, 0.14].forEach((ex) => {
          const sc = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.014), fEyeW);
          sc.position.set(ex, 0.02, 0.322);
          const pu = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.074, 0.014), fEyeP);
          pu.position.set(ex, 0.02, 0.334);
          const br = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.032, 0.016), fHairMat);
          br.position.set(ex, 0.105, 0.328);
          br.rotation.z = ex < 0 ? -0.24 : 0.24;
          fBrows.push({ mesh: br, side: ex < 0 ? -1 : 1 });
          fHeadGroup.add(sc, pu, br);
        });
        const fNose = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.075, 0.045), fSkinShade);
        fNose.position.set(0, -0.05, 0.334);
        const fSmile = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.032, 0.014), fMouthMat);
        fSmile.position.set(0, -0.155, 0.322);

        // Cabelo curto e 100% simétrico (topo certinho, franja reta centralizada, laterais idênticas e nuca!)
        const fHairTop = new THREE.Mesh(new THREE.BoxGeometry(0.69, 0.16, 0.67), fHairMat);
        fHairTop.position.set(0, 0.35, -0.005);
        fHairTop.castShadow = true;
        const fHairBangs = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.12, 0.06), fHairMat);
        fHairBangs.position.set(0, 0.24, 0.322);
        const fHairBack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.38, 0.08), fHairMat);
        fHairBack.position.set(0, 0.11, -0.325);
        [-0.335, 0.335].forEach((sx) => {
          const fHairSide = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.56), fHairMat);
          fHairSide.position.set(sx, 0.17, -0.02);
          fHeadGroup.add(fHairSide);
        });
        fHeadGroup.add(fNose, fSmile, fHairTop, fHairBangs, fHairBack);
        fBody.add(fHeadGroup);

        // Braços articulados com manga branca curta + antebraço pele
        const makeFilipeArm = (sx) => {
          const ag = new THREE.Group();
          ag.position.set(sx * 0.54, 1.82, 0);
          const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.24), fShirtMat);
          sleeve.position.y = -0.15;
          sleeve.castShadow = true;
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.48, 0.19), fSkinMat);
          arm.position.y = -0.52;
          arm.castShadow = true;
          ag.add(sleeve, arm);
          return ag;
        };
        const fLArm = makeFilipeArm(-1);
        const fRArm = makeFilipeArm(1);
        fBody.add(fLArm, fRArm);

        // Pernas de Jeans + Tênis All Star detalhado em ambos os pés!
        const makeFilipeLeg = (sx) => {
          const lg = new THREE.Group();
          lg.position.set(sx * 0.2, 0.82, 0);
          const pant = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.64, 0.27), fJeansMat);
          pant.position.y = -0.32;
          pant.castShadow = true;

          // Tênis All Star (cano preto, biqueira de borracha branca, sola branca com listra preta, cadarço branco e logo lateral!)
          const shoeUpper = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.16, 0.34), fAllStarCanvas);
          shoeUpper.position.set(0, -0.7, 0.03);
          shoeUpper.castShadow = true;
          const shoeToeCap = new THREE.Mesh(new THREE.BoxGeometry(0.275, 0.12, 0.13), fAllStarWhite);
          shoeToeCap.position.set(0, -0.72, 0.21);
          const shoeSole = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.055, 0.45), fAllStarWhite);
          shoeSole.position.set(0, -0.79, 0.06);
          const shoeStripe = new THREE.Mesh(new THREE.BoxGeometry(0.298, 0.016, 0.458), fAllStarStripe);
          shoeStripe.position.set(0, -0.785, 0.06);
          const lace1 = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.022, 0.03), fAllStarWhite);
          lace1.position.set(0, -0.615, 0.11);
          const lace2 = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.022, 0.03), fAllStarWhite);
          lace2.position.set(0, -0.615, 0.04);
          const anklePatch = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.015, 10), fAllStarWhite);
          anklePatch.rotation.z = Math.PI / 2;
          anklePatch.position.set(sx * 0.14, -0.69, 0.01);

          lg.add(pant, shoeUpper, shoeToeCap, shoeSole, shoeStripe, lace1, lace2, anklePatch);
          return lg;
        };
        const fLLeg = makeFilipeLeg(-1);
        const fRLeg = makeFilipeLeg(1);
        fBody.add(fLLeg, fRLeg);

        // Ciclo contínuo passando entre todos os brinquedos do Parquinho Infantil (areia x=56..72.2, z=2..16.2)!
        const filipeWaypoints = [
          [57.2, 3.8],
          [64.5, 3.5],
          [71.2, 3.8],
          [71.2, 9.5],
          [66.1, 9.5],
          [65.4, 10.9],
          [63.8, 10.9],
          [63.8, 14.9],
          [71.3, 14.9],
          [63.8, 15.0],
          [57.0, 14.9],
          [57.0, 9.5],
          [61.0, 8.0],
          [64.8, 7.6],
          [64.8, 4.0],
          [60.4, 3.8],
        ];
        // Aura flamejante do Modo Boss (invisível até o chute 50!)
        const fBossAura = new THREE.Group();
        fBossAura.visible = false;
        const fAuraRingMat = new THREE.MeshBasicMaterial({
          color: 0xf97316,
          transparent: true,
          opacity: 0.78,
          side: THREE.DoubleSide,
        });
        const fAuraOuter = new THREE.Mesh(new THREE.RingGeometry(0.65, 1.05, 20), fAuraRingMat);
        fAuraOuter.rotation.x = -Math.PI / 2;
        fAuraOuter.position.y = 0.08;
        const fAuraShell = new THREE.Mesh(
          new THREE.SphereGeometry(0.95, 14, 12),
          new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.22, wireframe: true })
        );
        fAuraShell.position.y = 0.9;
        const fAuraLight = new THREE.PointLight(0xf97316, 1.8, 12);
        fAuraLight.position.y = 1.0;
        fBossAura.add(fAuraOuter, fAuraShell, fAuraLight);
        fRoot.add(fBossAura);

        // Super Bola de Fogo Enorme carregando acima da cabeça do Filipe!
        const fSuperCharge = new THREE.Group();
        fSuperCharge.visible = false;
        fSuperCharge.position.set(0, 2.75, 0.25);
        const fScCore = new THREE.Mesh(
          new THREE.SphereGeometry(0.95, 14, 12),
          new THREE.MeshBasicMaterial({ color: 0xfef08a })
        );
        const fScOuter = new THREE.Mesh(
          new THREE.SphereGeometry(1.38, 14, 12),
          new THREE.MeshBasicMaterial({ color: 0xdc2626, transparent: true, opacity: 0.72 })
        );
        const fScRing = new THREE.Mesh(
          new THREE.TorusGeometry(1.52, 0.08, 8, 22),
          new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.8 })
        );
        fSuperCharge.add(fScCore, fScOuter, fScRing);
        fRoot.add(fSuperCharge);

        fRoot.position.set(filipeWaypoints[0][0], 0.2, filipeWaypoints[0][1]);
        etecGroup.add(fRoot);

        filipeEntity = {
          mesh: fRoot,
          bodyGroup: fBody,
          headGroup: fHeadGroup,
          lArm: fLArm,
          rArm: fRArm,
          lLeg: fLLeg,
          rLeg: fRLeg,
          skinMat: fSkinMat,
          skinShadeMat: fSkinShade,
          shirtMat: fShirtMat,
          eyePupilMat: fEyeP,
          eyeWhiteMat: fEyeW,
          brows: fBrows,
          bossAura: fBossAura,
          auraOuter: fAuraOuter,
          auraShell: fAuraShell,
          waypoints: filipeWaypoints,
          wpIndex: 1,
          jumpOffset: 0,
          jumpVy: 0,
          jumpCd: 1.8,
          shoutCd: 5.5,
          ragdoll: false,
          ragdollTimer: 0,
          returning: false,
          returnTimer: 0,
          vel: new THREE.Vector3(),
          angVel: new THREE.Vector3(),
          kickCount: 0,
          // Estado do Boss Filipe (ativa no chute 50!)
          bossMode: false,
          hp: 500,
          maxHp: 500,
          hitFlash: 0,
          fireballCd: 1.6,
          shotCount: 0,
          flyAngle: 0,
          swoopClock: 0,
          slowTimer: 0,
          burnTimer: 0,
          bossDefeats: 0,
          superChargeOrb: fSuperCharge,
          superChargeTimer: 0,
          attackPhase: "ranged",
          phaseTimer: 3.5,
          meleeCd: 0,
          specialCd: 6.5,
        };
      }

      // ===================== PROFESSOR MARCELO VOADOR (750 HP — KAMEHAMEHA, RAJADAS DE KI & SOCO NO AR!) =====================
      {
        const mFight = new THREE.Group();
        const mBody = new THREE.Group();
        mFight.add(mBody);

        const mSkin = new THREE.MeshStandardMaterial({ color: 0xdca580, roughness: 0.58 });
        const mShirt = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.72 });
        const mShirtAcc = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.78 });
        const mPants = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.82 });
        const mBoot = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.55 });
        const mHair = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.85 });
        const mBelt = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65 });
        const mFrame = new THREE.MeshStandardMaterial({ color: 0x09090b, metalness: 0.45, roughness: 0.35 });
        const mLens = new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.52, metalness: 0.35, roughness: 0.15 });

        const mTorso = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.06, 0.48), mShirt);
        mTorso.position.y = 1.42;
        mTorso.castShadow = true;
        const mPocket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.03), mShirtAcc);
        mPocket.position.set(0.22, 1.56, 0.255);
        const mBeltM = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.09, 0.5), mBelt);
        mBeltM.position.y = 0.89;
        const mHead = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.66, 0.64), mSkin);
        mHead.position.y = 2.36;
        mHead.castShadow = true;
        const mSideL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.42), mHair);
        mSideL.position.set(-0.33, 2.48, -0.08);
        const mSideR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.42), mHair);
        mSideR.position.set(0.33, 2.48, -0.08);
        const mBackH = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.1), mHair);
        mBackH.position.set(0, 2.46, -0.29);
        const mShine = new THREE.Mesh(
          new THREE.SphereGeometry(0.13, 10, 10),
          new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 })
        );
        mShine.scale.set(1.15, 0.24, 1.15);
        mShine.position.set(0.1, 2.7, 0.08);
        mBody.add(mTorso, mPocket, mBeltM, mHead, mSideL, mSideR, mBackH, mShine);

        [-0.16, 0.16].forEach((gx) => {
          const topB = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 0.05), mFrame);
          topB.position.set(gx, 2.47, 0.36);
          const botB = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 0.05), mFrame);
          botB.position.set(gx, 2.27, 0.36);
          const lB = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.05), mFrame);
          lB.position.set(gx - 0.105, 2.37, 0.36);
          const rB = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.05), mFrame);
          rB.position.set(gx + 0.105, 2.37, 0.36);
          const lens = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.17, 0.02), mLens);
          lens.position.set(gx, 2.37, 0.355);
          mBody.add(topB, botB, lB, rB, lens);
        });
        const mBridge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.035, 0.05), mFrame);
        mBridge.position.set(0, 2.4, 0.36);
        mBody.add(mBridge);

        const makeMArm = (sx) => {
          const ag = new THREE.Group();
          ag.position.set(sx * 0.58, 1.84, 0);
          const sl = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.34, 0.25), mShirt);
          sl.position.y = -0.17;
          const am = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.48, 0.22), mSkin);
          am.position.y = -0.56;
          am.castShadow = true;
          ag.add(sl, am);
          return ag;
        };
        const mLArm = makeMArm(-1);
        const mRArm = makeMArm(1);
        const makeMLeg = (sx) => {
          const lg = new THREE.Group();
          lg.position.set(sx * 0.22, 0.84, 0);
          const pt = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.68, 0.32), mPants);
          pt.position.y = -0.34;
          pt.castShadow = true;
          const bt = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.44), mBoot);
          bt.position.set(0, -0.74, 0.05);
          lg.add(pt, bt);
          return lg;
        };
        const mLLeg = makeMLeg(-1);
        const mRLeg = makeMLeg(1);
        mBody.add(mLArm, mRArm, mLLeg, mRLeg);

        // Aura de Ki Azul/Ciano do Super Professor Marcelo!
        const mAura = new THREE.Group();
        const mAuraRing = new THREE.Mesh(
          new THREE.RingGeometry(0.75, 1.22, 22),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
        );
        mAuraRing.rotation.x = -Math.PI / 2;
        mAuraRing.position.y = 0.08;
        const mAuraShell = new THREE.Mesh(
          new THREE.SphereGeometry(1.18, 14, 12),
          new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.22, wireframe: true })
        );
        mAuraShell.position.y = 1.35;
        const mAuraLight = new THREE.PointLight(0x38bdf8, 1.8, 14);
        mAuraLight.position.y = 1.4;
        mAura.add(mAuraRing, mAuraShell, mAuraLight);
        mFight.add(mAura);

        // Esfera de carga do Kamehameha nas mãos do Marcelo!
        const mChargeOrb = new THREE.Group();
        mChargeOrb.visible = false;
        mChargeOrb.position.set(0, 1.45, 0.78);
        const mOrbCore = new THREE.Mesh(
          new THREE.SphereGeometry(0.36, 12, 10),
          new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        const mOrbHalo = new THREE.Mesh(
          new THREE.SphereGeometry(0.62, 12, 10),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 })
        );
        mChargeOrb.add(mOrbCore, mOrbHalo);
        mFight.add(mChargeOrb);

        mFight.position.set(0, 3.0, 12.0);
        mFight.visible = false;
        etecGroup.add(mFight);

        // Raio 3D gigante do KAMEHAMEHA do Professor Marcelo!
        const kBeamGrp = new THREE.Group();
        kBeamGrp.visible = false;
        const kCoreGeo = new THREE.CylinderGeometry(0.32, 0.38, 1, 12);
        kCoreGeo.rotateX(Math.PI / 2);
        kCoreGeo.translate(0, 0, 0.5);
        const kOuterGeo = new THREE.CylinderGeometry(0.62, 0.72, 1, 14);
        kOuterGeo.rotateX(Math.PI / 2);
        kOuterGeo.translate(0, 0, 0.5);
        const kCore = new THREE.Mesh(kCoreGeo, new THREE.MeshBasicMaterial({ color: 0xf0f9ff }));
        const kOuter = new THREE.Mesh(
          kOuterGeo,
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.68 })
        );
        const kHead = new THREE.Mesh(
          new THREE.SphereGeometry(0.95, 12, 10),
          new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.75 })
        );
        kHead.position.z = 1.0;
        kBeamGrp.add(kCore, kOuter, kHead);
        etecGroup.add(kBeamGrp);
        marceloBeamMesh = kBeamGrp;

        marceloFightEntity = {
          mesh: mFight,
          bodyGroup: mBody,
          lArm: mLArm,
          rArm: mRArm,
          lLeg: mLLeg,
          rLeg: mRLeg,
          shirtMat: mShirt,
          skinMat: mSkin,
          auraRing: mAuraRing,
          auraShell: mAuraShell,
          chargeOrb: mChargeOrb,
          active: false,
          victoryTimer: 0,
          hp: 750,
          maxHp: 750,
          hitFlash: 0,
          phase: "ranged", // "melee" | "ranged" | "kamehameha_charge" | "kamehameha_fire" | "victory"
          phaseTimer: 3.0,
          kiBurstLeft: 0,
          kiCd: 0.9,
          meleeCd: 0,
          specialCd: 6.0,
          kameTimer: 0,
          kameHitDone: false,
          shoutCd: 2.0,
          orbitAngle: 0,
        };
      }
      // ===================== PDF LUTADOR (5 LUTAS PROGRESSIVAS P/ DESBLOQUEAR PDF ULTIMATE!) =====================
      {
        const pdfFighterMesh = createNpcModel({
          id: "pdf_boss",
          name: "PDF",
          skinColor: 0xdca580,
          shirtColor: 0x111214,
          pantsColor: 0x4b5338,
          shoeColor: 0x111111,
          hairStyle: "curly_middle_part",
          hairColor: 0x1a1512,
          smallMustache: true,
          athleticBody: true,
          cargoPants: true,
        });
        const pAura = new THREE.Group();
        pAura.visible = false;
        const pAuraRing = new THREE.Mesh(
          new THREE.RingGeometry(0.7, 1.15, 22),
          new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
        );
        pAuraRing.rotation.x = -Math.PI / 2;
        pAuraRing.position.y = 0.08;
        pAura.add(pAuraRing);
        pdfFighterMesh.add(pAura);
        pdfFighterMesh.position.set(-23.0, 0.14, 1.5);
        pdfFighterMesh.visible = false;
        etecGroup.add(pdfFighterMesh);

        const pu = pdfFighterMesh.userData || {};
        pdfFightEntity = {
          mesh: pdfFighterMesh,
          headGroup: pu.headGroup,
          lArm: pu.lArm,
          rArm: pu.rArm,
          lLeg: pu.lLeg,
          rLeg: pu.rLeg,
          shirtMat: pu.shirtMat,
          skinMat: pu.skinMat,
          aura: pAura,
          auraRing: pAuraRing,
          active: false,
          round: 1,
          hp: 160,
          maxHp: 160,
          hitFlash: 0,
          attackCd: 0,
          throwCd: 2.2,
          slamCd: 4.5,
          punchAnim: 0,
          slowTimer: 0,
          burnTimer: 0,
          shoutCd: 2.5,
        };
      }

    }

    // 4. RUAS TRANSVERSAIS: Rua Oeste (-42.0) + NOVA RUA DO LADO DIREITO DA PRAÇA (x = 88.6)!
    {
      // Rua lateral Oeste da ETEC conectando limpa na Rua João Julião Moreira (z = -32..23.2)
      const westSideRd = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 56.0), asphaltMat);
      westSideRd.rotation.x = -Math.PI / 2;
      westSideRd.position.set(-42.0, 0.036, -4.4);
      botEnv.add(westSideRd);

      // NOVA RUA DO LADO DIREITO DA PRAÇA (x = 85.0..92.2, z = -50..+23.2, conectada limpa sem calçada cruzando!)
      const rightRoad = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 74.0), asphaltMat);
      rightRoad.rotation.x = -Math.PI / 2;
      rightRoad.position.set(88.6, 0.038, -13.4);
      rightRoad.receiveShadow = true;
      botEnv.add(rightRoad);

      // Calçadas laterais da rua direita (lado da praça x=84.3 e lado das casas x=93.2)
      const rightWalkW = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.14, 68.0), yardMat);
      rightWalkW.position.set(84.2, 0.07, -14.2);
      const rightWalkE = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 68.0), yardMat);
      rightWalkE.position.set(93.3, 0.07, -14.2);
      botEnv.add(rightWalkW, rightWalkE);

      // Faixa amarela central tracejada na rua direita + faixa de pedestres no cruzamento!
      for (let dz = -45; dz <= 18; dz += 4.8) {
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 2.3), streetDashMat);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(88.6, 0.06, dz);
        botEnv.add(dash);
      }
      for (let cx = 85.8; cx <= 91.5; cx += 0.8) {
        const cw = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 3.0), crosswalkMat);
        cw.rotation.x = -Math.PI / 2;
        cw.position.set(cx, 0.062, 21.4);
        botEnv.add(cw);
      }
      // Postes de rua ao longo da nova rua direita + rua principal
      [-72, -52, 60, 78, 102].forEach((lx) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 6.2, 8), steelMat);
        pole.position.set(lx, 3.1, 22.8);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.6), steelMat);
        arm.position.set(lx, 6.1, 23.5);
        const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.62), bLampGlowMat);
        bulb.position.set(lx, 6.02, 24.1);
        botEnv.add(pole, arm, bulb);
      });
      [-22, -6, 10].forEach((lz) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 6.2, 8), steelMat);
        pole.position.set(92.7, 3.1, lz);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.12), steelMat);
        arm.position.set(91.9, 6.1, lz);
        const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.32), bLampGlowMat);
        bulb.position.set(91.3, 6.02, lz);
        botEnv.add(pole, arm, bulb);
      });

      // 2 carros estacionados na nova rua à direita da praça
      [
        [90.5, 4.5, 0, 0x1d4ed8],
        [90.5, -13.0, Math.PI, 0xdc2626],
      ].forEach(([cx, cz, ry, col]) => {
        const car = new THREE.Group();
        car.position.set(cx, 0.05, cz);
        car.rotation.y = ry;
        const cMat = new THREE.MeshStandardMaterial({ color: col, metalness: 0.4, roughness: 0.38 });
        const cb = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.64, 3.9), cMat);
        cb.position.y = 0.56;
        cb.castShadow = true;
        const cc = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.56, 1.95), darkMetalMat);
        cc.position.set(0, 1.12, -0.1);
        const cr = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.09, 1.8), cMat);
        cr.position.set(0, 1.42, -0.1);
        car.add(cb, cc, cr);
        [[-0.9, 0.3, 1.15], [0.9, 0.3, 1.15], [-0.9, 0.3, -1.15], [0.9, 0.3, -1.15]].forEach(([wx, wy, wz]) => {
          const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 10), darkMetalMat);
          wh.rotation.z = Math.PI / 2;
          wh.position.set(wx, wy, wz);
          car.add(wh);
        });
        botEnv.add(car);
        // Hitbox sólida na lateral + pulável no capô (0.96m) e no teto (1.52m)!
        addObstacleBox(cx, cz, 1.96, 4.02, etecObstacles, { standableTopY: 0.96, hitHeight: 0.96 });
        addObstacleBox(cx, cz - Math.cos(ry) * 0.1, 1.68, 2.02, etecObstacles, { standableTopY: 1.52, hitHeight: 1.52 });
        etecCarPlatforms.push(
          { minX: cx - 0.98, maxX: cx + 0.98, minZ: cz - 2.01, maxZ: cz + 2.01, topY: 0.96 },
          { minX: cx - 0.84, maxX: cx + 0.84, minZ: cz - Math.cos(ry) * 0.1 - 1.01, maxZ: cz - Math.cos(ry) * 0.1 + 1.01, topY: 1.52 }
        );
      });
    }

    // Pequeno ponto de ônibus escolar na calçada à esquerda do portão principal (x = -12.5, z = 21.15)
    const busSh = new THREE.Group();
    busSh.position.set(-12.5, 0.14, 21.15);
    const bsBack = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.2, 0.12), steelMat);
    bsBack.position.set(0, 1.1, -0.45);
    const bsRoof = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 1.5), pillarBlueMat);
    bsRoof.position.set(0, 2.25, 0.15);
    const bsBench = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 0.42), woodMat);
    bsBench.position.set(0, 0.48, -0.1);
    [-1.55, 1.55].forEach((px) => {
      const bp = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.25, 0.1), steelMat);
      bp.position.set(px, 1.12, 0.72);
      busSh.add(bp);
    });
    busSh.add(bsBack, bsRoof, bsBench);
    botEnv.add(busSh);
    addObstacleBox(-12.5, 20.8, 3.5, 0.6, etecObstacles);

    // 5. Casas e Comércios Reformulados do Bairro Botujuru (arquitetura limpa, sem bugs de sobreposição, com janelas emolduradas, varandas reais, sacadas apoiadas e quintal cercado!)
    const botWallMatCache = new Map();
    const botTrimMatCache = new Map();
    const botUnitBox = new THREE.BoxGeometry(1, 1, 1);
    const botUnitGableShape = new THREE.Shape();
    botUnitGableShape.moveTo(-0.5, 0);
    botUnitGableShape.lineTo(0.5, 0);
    botUnitGableShape.lineTo(0, 1);
    botUnitGableShape.closePath();
    const botUnitGableGeo = new THREE.ExtrudeGeometry(botUnitGableShape, { depth: 1, bevelEnabled: false });

    const bWinFrameW = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
    const bWinFrameD = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.45, roughness: 0.35 });
    const bWinGlassDay = new THREE.MeshStandardMaterial({ color: 0x93c5fd, metalness: 0.48, roughness: 0.16 });
    const bShutterGreen = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.78 });
    const bDoorHandleMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8, roughness: 0.25 });
    const bChimneyMat = new THREE.MeshStandardMaterial({ color: 0x8c3b23, roughness: 0.88 });
    const bYardFloorMat = new THREE.MeshStandardMaterial({
      map: createTileFloorTexture("#cbd5e1", "#b8c3cf", 4),
      roughness: 0.88,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const bGarageMat = new THREE.MeshStandardMaterial({
      map: createCorrugatedMetalTexture("#64748b", 3, 2),
      metalness: 0.42,
      roughness: 0.48,
    });

    const getStuccoMat = (hex) => {
      let m = botWallMatCache.get(hex);
      if (!m) {
        m = new THREE.MeshStandardMaterial({
          map: createStuccoWallTexture(hex, "#d6ccb8", 2, 2),
          roughness: 0.85,
        });
        botWallMatCache.set(hex, m);
      }
      return m;
    };
    const getTrimMat = (hex) => {
      let m = botTrimMatCache.get(hex);
      if (!m) {
        m = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.68 });
        botTrimMatCache.set(hex, m);
      }
      return m;
    };

    // Helper: Janela emoldurada com vidro, travessas, peitoril e venezianas opcionais (zero z-fighting!)
    const addHouseWindow = (parent, x, y, z, w, h, rotY = 0, darkFrame = false, withShutters = false) => {
      const wg = new THREE.Group();
      wg.position.set(x, y, z);
      wg.rotation.y = rotY;
      const fMat = darkFrame ? bWinFrameD : bWinFrameW;
      const frame = new THREE.Mesh(botUnitBox, fMat);
      frame.scale.set(w + 0.16, h + 0.16, 0.08);
      const pane = new THREE.Mesh(botUnitBox, darkFrame ? bWinGlassDay : bWinWarm);
      pane.scale.set(w, h, 0.1);
      const barV = new THREE.Mesh(botUnitBox, fMat);
      barV.scale.set(0.055, h + 0.02, 0.12);
      const barH = new THREE.Mesh(botUnitBox, fMat);
      barH.scale.set(w + 0.02, 0.055, 0.12);
      const sill = new THREE.Mesh(botUnitBox, fMat);
      sill.scale.set(w + 0.28, 0.09, 0.2);
      sill.position.set(0, -h * 0.5 - 0.09, 0.05);
      wg.add(frame, pane, barV, barH, sill);
      if (withShutters) {
        [-w * 0.5 - 0.24, w * 0.5 + 0.24].forEach((sx) => {
          const sh = new THREE.Mesh(botUnitBox, bShutterGreen);
          sh.scale.set(0.32, h + 0.1, 0.06);
          sh.position.set(sx, 0, 0.02);
          wg.add(sh);
        });
      }
      parent.add(wg);
    };

    // Helper: Porta emoldurada com batente, detalhe superior de vidro, maçaneta e degrau!
    const addHouseDoor = (parent, x, yBase, z, w, h, frameMat, doorMat) => {
      const dg = new THREE.Group();
      dg.position.set(x, yBase, z);
      const frame = new THREE.Mesh(botUnitBox, frameMat);
      frame.scale.set(w + 0.18, h + 0.1, 0.1);
      frame.position.y = h * 0.5 + 0.04;
      const leaf = new THREE.Mesh(botUnitBox, doorMat);
      leaf.scale.set(w, h, 0.12);
      leaf.position.y = h * 0.5;
      const win = new THREE.Mesh(botUnitBox, bWinWarm);
      win.scale.set(w * 0.52, h * 0.24, 0.14);
      win.position.y = h * 0.74;
      const knob = new THREE.Mesh(botUnitBox, bDoorHandleMat);
      knob.scale.set(0.08, 0.08, 0.18);
      knob.position.set(w * 0.34, h * 0.46, 0.03);
      const step = new THREE.Mesh(botUnitBox, grayWallMat);
      step.scale.set(w + 0.34, 0.12, 0.42);
      step.position.set(0, 0.04, 0.2);
      dg.add(frame, leaf, win, knob, step);
      parent.add(dg);
    };

    // Helper: Telhado Duas Águas com cimalha horizontal, empenas recuadas (zero z-fighting!), cumeeira e chaminé opcional!
    const addHouseGableRoof = (parent, hw, hd, topY, peakH, wallMat, roofMat, addChimney = false) => {
      const cornice = new THREE.Mesh(botUnitBox, bWinFrameW);
      cornice.scale.set(hw + 0.18, 0.14, hd + 0.18);
      cornice.position.y = topY + 0.04;
      parent.add(cornice);

      // Empena recuada 2cm em Z p/ nunca gerar z-fighting com a parede abaixo!
      const gable = new THREE.Mesh(botUnitGableGeo, wallMat);
      gable.scale.set(hw - 0.04, peakH, hd - 0.04);
      gable.position.set(0, topY + 0.06, -(hd - 0.04) * 0.5);
      gable.castShadow = true;

      const rSlope = Math.atan2(peakH, hw * 0.5);
      const eave = 0.48;
      const roofT = 0.16;
      const rLen = Math.hypot(hw * 0.5, peakH) + eave + 0.12;
      const midAlong = (eave - 0.12) * 0.5;
      const lx = -hw * 0.25 - Math.cos(rSlope) * midAlong - Math.sin(rSlope) * (roofT * 0.5);
      const ly = topY + 0.06 + peakH * 0.5 - Math.sin(rSlope) * midAlong + Math.cos(rSlope) * (roofT * 0.5);

      const rl = new THREE.Mesh(botUnitBox, roofMat);
      rl.scale.set(rLen, roofT, hd + 0.72);
      rl.position.set(lx, ly, 0);
      rl.rotation.z = rSlope;
      rl.castShadow = true;
      const rr = new THREE.Mesh(botUnitBox, roofMat);
      rr.scale.set(rLen, roofT, hd + 0.72);
      rr.position.set(-lx, ly, 0);
      rr.rotation.z = -rSlope;
      rr.castShadow = true;

      const ridge = new THREE.Mesh(botUnitBox, woodMat);
      ridge.scale.set(0.24, 0.2, hd + 0.78);
      ridge.position.set(0, topY + peakH + 0.16, 0);
      parent.add(gable, rl, rr, ridge);

      if (addChimney) {
        const ch = new THREE.Mesh(botUnitBox, bChimneyMat);
        ch.scale.set(0.58, 1.35, 0.58);
        ch.position.set(-hw * 0.26, topY + peakH * 0.75 + 0.45, -hd * 0.22);
        const chCap = new THREE.Mesh(botUnitBox, grayWallMat);
        chCap.scale.set(0.72, 0.12, 0.72);
        chCap.position.set(-hw * 0.26, topY + peakH * 0.75 + 1.15, -hd * 0.22);
        parent.add(ch, chCap);
      }
    };

    // Helper: Quintal cercado em U (muros laterais ligados à casa, mureta frontal com pilastras e portão metálico gradeado — zero muro flutuando!)
    const addHouseYardWall = (parent, hw, hd, yardDepth, gateX, gateW, gateMat) => {
      const zWall = hd * 0.5 + yardDepth;
      const wallH = 1.08;
      // Piso cimentado do quintal frontal
      const yPad = new THREE.Mesh(botUnitBox, bYardFloorMat);
      yPad.scale.set(hw + 0.1, 0.1, yardDepth);
      yPad.position.set(0, 0.05, hd * 0.5 + yardDepth * 0.5);
      yPad.receiveShadow = true;
      parent.add(yPad);

      // Muros laterais fechando o quintal da casa até a frente (nunca parece chapa solta!)
      [-hw * 0.5, hw * 0.5].forEach((sx) => {
        const sideW = new THREE.Mesh(botUnitBox, grayWallMat);
        sideW.scale.set(0.2, wallH, yardDepth + 0.2);
        sideW.position.set(sx, wallH * 0.5, hd * 0.5 + yardDepth * 0.5);
        const sideCap = new THREE.Mesh(botUnitBox, wallCapMat);
        sideCap.scale.set(0.26, 0.08, yardDepth + 0.24);
        sideCap.position.set(sx, wallH + 0.04, hd * 0.5 + yardDepth * 0.5);
        parent.add(sideW, sideCap);
      });

      // Segmentos do muro frontal à esquerda e à direita do portão + pilastras
      const gMin = gateX - gateW * 0.5;
      const gMax = gateX + gateW * 0.5;
      const leftLen = gMin - -hw * 0.5;
      const rightLen = hw * 0.5 - gMax;
      if (leftLen > 0.25) {
        const lw = new THREE.Mesh(botUnitBox, grayWallMat);
        lw.scale.set(leftLen, wallH, 0.2);
        lw.position.set(-hw * 0.5 + leftLen * 0.5, wallH * 0.5, zWall);
        const lc = new THREE.Mesh(botUnitBox, wallCapMat);
        lc.scale.set(leftLen + 0.06, 0.08, 0.26);
        lc.position.set(-hw * 0.5 + leftLen * 0.5, wallH + 0.04, zWall);
        parent.add(lw, lc);
      }
      if (rightLen > 0.25) {
        const rw = new THREE.Mesh(botUnitBox, grayWallMat);
        rw.scale.set(rightLen, wallH, 0.2);
        rw.position.set(gMax + rightLen * 0.5, wallH * 0.5, zWall);
        const rc = new THREE.Mesh(botUnitBox, wallCapMat);
        rc.scale.set(rightLen + 0.06, 0.08, 0.26);
        rc.position.set(gMax + rightLen * 0.5, wallH + 0.04, zWall);
        parent.add(rw, rc);
      }
      // Pilastras nos cantos e flanqueando o portão
      [-hw * 0.5, gMin, gMax, hw * 0.5].forEach((px) => {
        const pil = new THREE.Mesh(botUnitBox, wallCapMat);
        pil.scale.set(0.28, wallH + 0.24, 0.28);
        pil.position.set(px, (wallH + 0.24) * 0.5, zWall);
        parent.add(pil);
      });

      // Portão metálico estruturado com travessas (alinhado limpo entre as pilastras!)
      const gPanel = new THREE.Mesh(botUnitBox, gateMat);
      gPanel.scale.set(Math.max(0.4, gateW - 0.24), wallH + 0.08, 0.08);
      gPanel.position.set(gateX, (wallH + 0.08) * 0.5 + 0.04, zWall);
      const gTop = new THREE.Mesh(botUnitBox, darkMetalMat);
      gTop.scale.set(Math.max(0.4, gateW - 0.2), 0.07, 0.11);
      gTop.position.set(gateX, wallH + 0.11, zWall);
      const gMid = new THREE.Mesh(botUnitBox, darkMetalMat);
      gMid.scale.set(Math.max(0.4, gateW - 0.2), 0.06, 0.11);
      gMid.position.set(gateX, wallH * 0.52, zWall);
      parent.add(gPanel, gTop, gMid);
    };

    // Construtor Unificado de Comércios & Casas de Bairro (estilos: "shop" | "varanda" | "sobrado" | "moderna" | "terrea")
    const addVariedHouse = (hx, hz, style, hw, hh, hd, wallHex, trimHex, rotY = Math.PI, shopName = "") => {
      const hg = new THREE.Group();
      hg.position.set(hx, 0, hz);
      hg.rotation.y = rotY;

      const hMat = getStuccoMat(wallHex);
      const trimMatV = getTrimMat(trimHex);
      const isShop = style === "shop";
      const actualH = style === "sobrado" ? Math.max(hh, 5.4) : isShop ? 3.8 : style === "moderna" ? Math.max(hh, 3.8) : Math.min(hh, 3.6);

      // Fundação / Rodapé cimentado + Corpo principal
      const base = new THREE.Mesh(botUnitBox, grayWallMat);
      base.scale.set(hw + 0.16, 0.34, hd + 0.16);
      base.position.y = 0.17;
      const body = new THREE.Mesh(botUnitBox, hMat);
      body.scale.set(hw, actualH, hd);
      body.position.y = actualH * 0.5 + 0.32;
      body.castShadow = true;
      body.receiveShadow = true;
      hg.add(base, body);

      let yardDepth = 1.95;
      let gateLocalX = hw * 0.24;
      let gateWidth = Math.min(2.1, hw * 0.32);

      if (isShop) {
        yardDepth = 0.45;
        // Comércio de bairro detalhado: platibanda escalonada, faixa colorida, toldo listrado c/ hastes, vitrine c/ balcão interno e porta dupla!
        const parapet = new THREE.Mesh(botUnitBox, grayWallMat);
        parapet.scale.set(hw + 0.24, 0.38, hd + 0.24);
        parapet.position.y = actualH + 0.48;
        const colorBand = new THREE.Mesh(botUnitBox, trimMatV);
        colorBand.scale.set(hw + 0.28, 0.24, hd + 0.28);
        colorBand.position.y = actualH + 0.18;
        const awn = new THREE.Mesh(botUnitBox, trimMatV);
        awn.scale.set(hw * 0.9, 0.14, 1.35);
        awn.position.set(0, 2.86, hd * 0.5 + 0.62);
        awn.rotation.x = 0.22;
        awn.castShadow = true;
        const awnTrim = new THREE.Mesh(botUnitBox, bWinFrameW);
        awnTrim.scale.set(hw * 0.9, 0.16, 0.08);
        awnTrim.position.set(0, 2.66, hd * 0.5 + 1.24);
        [-hw * 0.4, hw * 0.4].forEach((sx) => {
          const strut = new THREE.Mesh(botUnitBox, steelMat);
          strut.scale.set(0.06, 0.06, 1.15);
          strut.position.set(sx, 2.52, hd * 0.5 + 0.52);
          strut.rotation.x = -0.35;
          hg.add(strut);
        });
        // Vitrine emoldurada + porta envidraçada
        addHouseWindow(hg, -hw * 0.18, 1.48, hd * 0.5 + 0.02, hw * 0.44, 1.85, 0, true, false);
        addHouseDoor(hg, hw * 0.28, 0.34, hd * 0.5 + 0.02, 1.15, 2.18, bWinFrameD, bWinGlassDay);
        // Janela lateral
        addHouseWindow(hg, -hw * 0.5 - 0.02, 1.9, 0, 1.4, 1.0, -Math.PI / 2, true, false);
        hg.add(parapet, colorBand, awn, awnTrim);
        if (shopName) {
          const signBack = new THREE.Mesh(botUnitBox, darkMetalMat);
          signBack.scale.set(Math.min(hw - 0.7, 4.6), 0.76, 0.12);
          signBack.position.set(0, 3.48, hd * 0.5 + 0.06);
          const sign = new THREE.Mesh(
            new THREE.PlaneGeometry(Math.min(hw - 0.85, 4.45), 0.66),
            new THREE.MeshBasicMaterial({ map: createWoodSignTexture(shopName, "", trimHex, "#fef08a") })
          );
          sign.position.set(0, 3.48, hd * 0.5 + 0.13);
          hg.add(signBack, sign);
        }
      } else if (style === "moderna") {
        // Casa moderna com platibanda em 2 níveis, moldura em L, garagem metálica separada da porta e marquise!
        const topY = actualH + 0.32;
        const parapet = new THREE.Mesh(botUnitBox, bWinFrameW);
        parapet.scale.set(hw + 0.24, 0.32, hd + 0.24);
        parapet.position.y = topY + 0.12;
        const accentFrameTop = new THREE.Mesh(botUnitBox, trimMatV);
        accentFrameTop.scale.set(hw * 0.62, 0.22, 0.24);
        accentFrameTop.position.set(hw * 0.19, topY - 0.18, hd * 0.5 + 0.08);
        const accentPillar = new THREE.Mesh(botUnitBox, trimMatV);
        accentPillar.scale.set(0.24, actualH, 0.24);
        accentPillar.position.set(hw * 0.49, actualH * 0.5 + 0.32, hd * 0.5 + 0.08);
        const roofInner = new THREE.Mesh(botUnitBox, darkMetalMat);
        roofInner.scale.set(hw - 0.3, 0.08, hd - 0.3);
        roofInner.position.y = topY + 0.04;

        // Garagem à esquerda (-0.24 * hw) bem separada da porta de entrada (+0.16 * hw)!
        const garW = hw * 0.38;
        const garFrame = new THREE.Mesh(botUnitBox, bWinFrameD);
        garFrame.scale.set(garW + 0.18, 2.38, 0.1);
        garFrame.position.set(-hw * 0.24, 1.52, hd * 0.5 + 0.02);
        const garDoor = new THREE.Mesh(botUnitBox, bGarageMat);
        garDoor.scale.set(garW, 2.26, 0.12);
        garDoor.position.set(-hw * 0.24, 1.46, hd * 0.5 + 0.03);
        const garLamp = new THREE.Mesh(botUnitBox, bLampGlowMat);
        garLamp.scale.set(0.55, 0.08, 0.12);
        garLamp.position.set(-hw * 0.24, 2.86, hd * 0.5 + 0.06);

        // Porta social + pequena marquise + janela vertical moderna à direita (ZERO sobreposição com a garagem!)
        addHouseDoor(hg, hw * 0.14, 0.32, hd * 0.5 + 0.02, 0.9, 2.1, bWinFrameD, woodMat);
        const doorMarq = new THREE.Mesh(botUnitBox, trimMatV);
        doorMarq.scale.set(1.45, 0.12, 0.72);
        doorMarq.position.set(hw * 0.14, 2.66, hd * 0.5 + 0.34);
        addHouseWindow(hg, hw * 0.35, 1.85, hd * 0.5 + 0.02, 0.95, 1.55, 0, true, false);
        // Janelas laterais
        addHouseWindow(hg, -hw * 0.5 - 0.02, 2.0, 0, 1.4, 1.0, -Math.PI / 2, true, false);
        addHouseWindow(hg, hw * 0.5 + 0.02, 2.0, 0, 1.4, 1.0, Math.PI / 2, true, false);
        hg.add(parapet, accentFrameTop, accentPillar, roofInner, garFrame, garDoor, garLamp, doorMarq);

        // Portão largo de garagem alinhado exatamente na frente da garagem!
        yardDepth = 1.95;
        gateLocalX = -hw * 0.24;
        gateWidth = Math.min(3.0, garW + 0.45);
        addHouseYardWall(hg, hw, hd, yardDepth, gateLocalX, gateWidth, trimMatV);
      } else if (style === "sobrado") {
        // Sobrado 2 andares com faixa divisória, sacada apoiada em colunas, porta-balcão envidraçada e guarda-corpo completo!
        const belt = new THREE.Mesh(botUnitBox, bWinFrameW);
        belt.scale.set(hw + 0.16, 0.16, hd + 0.16);
        belt.position.y = 3.12;
        hg.add(belt);

        // Térreo
        addHouseDoor(hg, hw * 0.24, 0.32, hd * 0.5 + 0.02, 1.0, 2.08, bWinFrameW, woodMat);
        addHouseWindow(hg, -hw * 0.22, 1.78, hd * 0.5 + 0.02, 1.55, 1.15, 0, false, false);

        // 2º Andar + Sacada real (z = hd*0.5 .. hd*0.5 + 1.15, bem recuada do muro frontal em hd*0.5 + 2.0!)
        const balW = hw * 0.58;
        const balD = 1.12;
        const balX = -hw * 0.12;
        const balFloor = new THREE.Mesh(botUnitBox, grayWallMat);
        balFloor.scale.set(balW, 0.18, balD);
        balFloor.position.set(balX, 3.15, hd * 0.5 + balD * 0.5);
        balFloor.castShadow = true;
        // 2 colunas sustentando a sacada até o piso do quintal (nunca flutua!)
        [balX - balW * 0.45, balX + balW * 0.45].forEach((cx) => {
          const sup = new THREE.Mesh(botUnitBox, bWinFrameW);
          sup.scale.set(0.2, 3.05, 0.2);
          sup.position.set(cx, 1.58, hd * 0.5 + balD - 0.12);
          sup.castShadow = true;
          hg.add(sup);
        });
        // Guarda-corpo frontal + laterais da sacada com corrimão superior
        const balFront = new THREE.Mesh(botUnitBox, trimMatV);
        balFront.scale.set(balW, 0.72, 0.1);
        balFront.position.set(balX, 3.6, hd * 0.5 + balD - 0.05);
        const balHand = new THREE.Mesh(botUnitBox, bWinFrameD);
        balHand.scale.set(balW + 0.06, 0.08, 0.14);
        balHand.position.set(balX, 4.0, hd * 0.5 + balD - 0.05);
        [balX - balW * 0.5 + 0.05, balX + balW * 0.5 - 0.05].forEach((rx) => {
          const sideR = new THREE.Mesh(botUnitBox, trimMatV);
          sideR.scale.set(0.1, 0.72, balD);
          sideR.position.set(rx, 3.6, hd * 0.5 + balD * 0.5);
          hg.add(sideR);
        });
        // Porta-balcão envidraçada abrindo p/ sacada + janela do quarto ao lado
        addHouseDoor(hg, balX, 3.24, hd * 0.5 + 0.02, 1.4, 2.02, bWinFrameW, bWinGlassDay);
        addHouseWindow(hg, hw * 0.3, 4.35, hd * 0.5 + 0.02, 1.15, 1.15, 0, false, false);
        // Janelas laterais (térreo e 2º andar)
        [-1, 1].forEach((side) => {
          const sx = side * (hw * 0.5 + 0.02);
          const sy = side * Math.PI * 0.5;
          addHouseWindow(hg, sx, 1.8, 0, 1.25, 1.0, sy, false, false);
          addHouseWindow(hg, sx, 4.35, 0, 1.25, 1.0, sy, false, false);
        });
        hg.add(balFloor, balFront, balHand);

        addHouseGableRoof(hg, hw, hd, actualH + 0.32, 1.55, hMat, bRoofDarkMat, false);
        yardDepth = 2.05;
        gateLocalX = hw * 0.24;
        gateWidth = 1.95;
        addHouseYardWall(hg, hw, hd, yardDepth, gateLocalX, gateWidth, trimMatV);
      } else if (style === "varanda") {
        // Casa com varanda acolhedora SEPARADA do muro frontal (deck + degrau + telhadinho + 3 pilares com base de pedra!)
        const porchD = 1.28;
        const porchDeck = new THREE.Mesh(botUnitBox, bYardFloorMat);
        porchDeck.scale.set(hw * 0.94, 0.28, porchD);
        porchDeck.position.set(0, 0.14, hd * 0.5 + porchD * 0.5);
        porchDeck.receiveShadow = true;
        const porchRoof = new THREE.Mesh(botUnitBox, bRoofTileMat);
        porchRoof.scale.set(hw * 0.96, 0.13, porchD + 0.38);
        porchRoof.position.set(0, 2.94, hd * 0.5 + porchD * 0.55);
        porchRoof.rotation.x = 0.2;
        porchRoof.castShadow = true;
        const porchFascia = new THREE.Mesh(botUnitBox, woodMat);
        porchFascia.scale.set(hw * 0.96, 0.14, 0.12);
        porchFascia.position.set(0, 2.74, hd * 0.5 + porchD + 0.16);
        hg.add(porchDeck, porchRoof, porchFascia);

        // 3 pilares de madeira apoiados na varanda (z = hd*0.5 + 1.16 -> 0.94m de folga antes do muro em hd*0.5 + 2.1!)
        [-hw * 0.43, -hw * 0.04, hw * 0.43].forEach((px) => {
          const pBase = new THREE.Mesh(botUnitBox, grayWallMat);
          pBase.scale.set(0.24, 0.34, 0.24);
          pBase.position.set(px, 0.45, hd * 0.5 + porchD - 0.1);
          const col = new THREE.Mesh(botUnitBox, woodMat);
          col.scale.set(0.15, 2.2, 0.15);
          col.position.set(px, 1.66, hd * 0.5 + porchD - 0.1);
          col.castShadow = true;
          hg.add(pBase, col);
        });
        // Guarda-corpo de madeira apenas no lado esquerdo da varanda (lado direito livre p/ porta!)
        const pRail = new THREE.Mesh(botUnitBox, woodMat);
        pRail.scale.set(hw * 0.39, 0.08, 0.08);
        pRail.position.set(-hw * 0.235, 1.02, hd * 0.5 + porchD - 0.1);
        const pRailLow = new THREE.Mesh(botUnitBox, woodMat);
        pRailLow.scale.set(hw * 0.39, 0.48, 0.06);
        pRailLow.position.set(-hw * 0.235, 0.62, hd * 0.5 + porchD - 0.1);
        hg.add(pRail, pRailLow);

        addHouseDoor(hg, hw * 0.22, 0.28, hd * 0.5 + 0.02, 0.98, 2.06, bWinFrameW, woodMat);
        addHouseWindow(hg, -hw * 0.24, 1.72, hd * 0.5 + 0.02, 1.25, 1.05, 0, false, true);
        addHouseWindow(hg, -hw * 0.5 - 0.02, 1.8, 0, 1.2, 1.0, -Math.PI / 2, false, false);
        addHouseWindow(hg, hw * 0.5 + 0.02, 1.8, 0, 1.2, 1.0, Math.PI / 2, false, false);

        addHouseGableRoof(hg, hw, hd, actualH + 0.32, 1.38, hMat, bRoofTileMat, true);
        yardDepth = 2.1;
        gateLocalX = hw * 0.22;
        gateWidth = 1.9;
        addHouseYardWall(hg, hw, hd, yardDepth, gateLocalX, gateWidth, trimMatV);
      } else {
        // "terrea" — Casa térrea clássica de bairro com 2 janelas emolduradas, porta c/ marquise e quintal cercado!
        addHouseDoor(hg, hw * 0.22, 0.32, hd * 0.5 + 0.02, 0.98, 2.06, bWinFrameW, woodMat);
        const smallEave = new THREE.Mesh(botUnitBox, trimMatV);
        smallEave.scale.set(1.5, 0.12, 0.72);
        smallEave.position.set(hw * 0.22, 2.64, hd * 0.5 + 0.34);
        smallEave.rotation.x = 0.18;
        hg.add(smallEave);
        addHouseWindow(hg, -hw * 0.22, 1.8, hd * 0.5 + 0.02, 1.35, 1.08, 0, false, true);
        addHouseWindow(hg, -hw * 0.5 - 0.02, 1.8, 0, 1.2, 1.0, -Math.PI / 2, false, false);
        addHouseWindow(hg, hw * 0.5 + 0.02, 1.8, 0, 1.2, 1.0, Math.PI / 2, false, false);

        addHouseGableRoof(hg, hw, hd, actualH + 0.32, 1.38, hMat, bRoofTileMat, false);
        yardDepth = 1.85;
        gateLocalX = hw * 0.22;
        gateWidth = 1.9;
        addHouseYardWall(hg, hw, hd, yardDepth, gateLocalX, gateWidth, trimMatV);
      }

      // Entrada pavimentada alinhada EXATAMENTE com o portão da casa ligando até a calçada sul (z = 32.6)!
      if (!isShop && Math.abs(rotY - Math.PI) < 0.05 && hz > 35 && hz < 46) {
        const gateWorldZ = hz - (hd * 0.5 + yardDepth);
        const walkLen = Math.max(0.6, gateWorldZ - 32.6);
        const dwW = gateWidth + 0.35;
        const dwX = hx - gateLocalX; // rotY = PI inverte local X -> -X!
        const dwZ = 32.6 + walkLen * 0.5;
        const driveWalk = new THREE.Mesh(botUnitBox, yardMat);
        driveWalk.scale.set(dwW, 0.12, walkLen);
        driveWalk.position.set(dwX, 0.06, dwZ);
        driveWalk.receiveShadow = true;
        botEnv.add(driveWalk);
        etecDriveways.push({
          minX: dwX - dwW * 0.5,
          maxX: dwX + dwW * 0.5,
          minZ: 32.6,
          maxZ: 32.6 + walkLen,
        });
      }

      botEnv.add(hg);

      // Hitbox sólida alinhada à rotação cobrindo casa + varanda/sacada + muro/portão do quintal!
      const vSin = Math.sin(rotY);
      const vCos = Math.cos(rotY);
      const vHoriz = Math.abs(vSin) > 0.7;
      const vFrontExtra = yardDepth + 0.15;
      const vOff = vFrontExtra * 0.5;
      addObstacleBox(
        hx + vSin * vOff,
        hz + vCos * vOff,
        vHoriz ? hd + vFrontExtra + 0.22 : hw + 0.26,
        vHoriz ? hw + 0.26 : hd + vFrontExtra + 0.22,
        etecObstacles
      );
    };

    // Comércios e casas a Oeste (além da rua lateral x = -42)
    addVariedHouse(-52.5, 14.5, "shop",    7.8, 3.8, 6.8, "#f5ead6", "#b91c1c", 0, "PADARIA BOTUJURU");
    addVariedHouse(-53.2,  2.0, "terrea",  6.8, 3.5, 5.8, "#dbeafe", "#1d4ed8", Math.PI / 2);
    addVariedHouse(-53.2,-10.5, "sobrado", 7.2, 5.4, 6.0, "#fef3c7", "#9a3412", Math.PI / 2);
    addVariedHouse(-53.2,-23.0, "varanda", 6.8, 3.4, 5.6, "#e7dfd1", "#166534", Math.PI / 2);
    addVariedHouse(-66.0, 14.5, "moderna", 7.2, 3.9, 5.8, "#f3d5c0", "#0f766e", 0);
    addVariedHouse(-66.0,  1.5, "varanda", 6.8, 3.5, 5.6, "#f5ead6", "#b4532a", Math.PI / 2);
    addVariedHouse(-66.0,-11.5, "terrea",  7.2, 3.5, 5.8, "#e2e8f0", "#1e3a8a", Math.PI / 2);

    // Mercado e casas ao Leste (outro lado da Rua Direita x = 88.6, bem recuados da calçada x = 94.4!)
    addVariedHouse(101.2, 14.5, "shop",    7.8, 3.8, 6.8, "#e2e8f0", "#1d4ed8", 0, "MERCADO DA ESTAÇÃO");
    addVariedHouse(102.0,  2.0, "sobrado", 7.2, 5.4, 5.8, "#f5ead6", "#9a3412", -Math.PI / 2);
    addVariedHouse(102.0,-10.5, "varanda", 6.8, 3.4, 5.6, "#e6c7a8", "#7c2d12", -Math.PI / 2);
    addVariedHouse(102.0,-23.0, "moderna", 7.2, 3.9, 5.8, "#dbeafe", "#0f766e", -Math.PI / 2);
    addVariedHouse(115.2, 14.5, "terrea",  7.0, 3.5, 5.8, "#fef3c7", "#166534", 0);
    addVariedHouse(115.6, -3.5, "sobrado", 7.0, 5.4, 5.6, "#f3d5c0", "#1e3a8a", -Math.PI / 2);

    // Fileira principal de casas variadas em frente à ETEC (z = 39.2..39.5: quintal bonito até a calçada z=32.8 e 3m livres atrás!)
    addVariedHouse(-56.0, 39.2, "varanda", 7.4, 3.5, 5.8, "#f5ead6", "#9a3412", Math.PI);
    addVariedHouse(-43.0, 39.4, "sobrado", 7.2, 5.4, 5.8, "#e7dfd1", "#166534", Math.PI);
    addVariedHouse(-30.0, 39.2, "varanda", 6.8, 3.4, 5.8, "#f5ead6", "#b4532a", Math.PI);
    addVariedHouse(-20.8, 39.5, "sobrado", 8.0, 5.6, 6.0, "#dbeafe", "#1d4ed8", Math.PI);
    addVariedHouse(-11.4, 39.2, "moderna", 6.8, 3.9, 5.6, "#f1f5f9", "#0f766e", Math.PI);
    addVariedHouse(-2.2,  39.5, "sobrado", 7.6, 5.4, 5.8, "#fef3c7", "#9a3412", Math.PI);
    addVariedHouse(7.2,   39.2, "varanda", 7.2, 3.5, 5.8, "#f3d5c0", "#7c2d12", Math.PI);
    addVariedHouse(16.6,  39.4, "moderna", 7.8, 4.0, 5.8, "#e2e8f0", "#1e3a8a", Math.PI);

    // Casas ao Sul no lado Leste (além do riozinho) e atrás do monte da Estação Botujuru
    [
      [60.0, 41.5, "varanda", 7.2, 3.5, 5.8, "#e6c7a8", "#9a3412"],
      [75.0, 42.0, "sobrado", 7.6, 5.4, 6.0, "#f5ead6", "#1d4ed8"],
      [91.0, 41.5, "moderna", 7.2, 3.9, 5.8, "#dbeafe", "#0f766e"],
      [-34.0, 90.0, "varanda", 7.0, 3.5, 5.6, "#fef3c7", "#7c2d12"],
      [-12.0, 91.0, "sobrado", 7.4, 5.4, 5.8, "#e7dfd1", "#1e3a8a"],
      [14.0,  90.5, "moderna", 7.2, 4.0, 5.8, "#e2e8f0", "#b4532a"],
      [64.0,  88.5, "terrea",  7.0, 3.5, 5.6, "#f3d5c0", "#166534"],
      [84.0,  89.0, "sobrado", 7.2, 5.4, 5.8, "#f5ead6", "#1d4ed8"],
    ].forEach(([hx, hz, st, hw, hh, hd, col, trm]) => {
      addVariedHouse(hx, hz, st, hw, hh, hd, col, trm, Math.PI);
    });

    // 6. Mata Atlântica, árvores da Praça (sombreando o parquinho e bancos!), mata ciliar no riozinho & arbustos!
    let eSeed = 88123;
    const eRand = () => {
      eSeed = (eSeed * 1664525 + 1013904223) >>> 0;
      return eSeed / 4294967296;
    };
    const eTrees = [];
    // Mata nos fundos da escola e da praça (z = -36..-78) — mantendo o leito do riozinho aberto!
    for (let i = 0; i < 48; i++) {
      const tx = -82 + eRand() * 204;
      const tz = -37 - eRand() * 42;
      if (Math.abs(tx - getEtecCreekCenterX(tz)) < 7.2) continue;
      if (Math.abs(tx - 88.6) < 5.5) continue;
      eTrees.push([tx, tz, 1.15 + eRand() * 0.65, eRand() < 0.22]);
    }
    // Árvores na Praça Botujuru, mata ciliar nas margens do riozinho e bairro
    [
      // Praça (em torno da área verde, parquinho e mesas de piquenique)
      [56.8, -14.5, 1.25, true], [69.0, -21.5, 1.3, false], [80.2, -22.5, 1.25, true],
      [57.2, -2.0, 1.15, false], [79.8, 1.2, 1.2, false], [79.6, 16.5, 1.15, true],
      [56.6, -23.5, 1.2, false], [68.2, -13.2, 1.18, true],
      // Mata ciliar acompanhando as curvas do riozinho (100% fora da bilheteria, estação e casas!)
      [36.6, -34.0, 1.15, false], [51.5, -31.0, 1.2, true], [51.2, -18.0, 1.15, false],
      [51.2, 44.0, 1.2, true], [51.6, 80.0, 1.25, false],
      // Laterais e sul (limpos das casas novas!)
      [-49.5, 34.8, 1.1, false], [22.8, 44.2, 1.05, true],
      [67.5, 35.5, 1.1, false], [83.0, 35.5, 1.15, true],
      [-64, -22, 1.35, false], [-76, -6, 1.4, true], [118, -18, 1.35, false], [124, 2, 1.4, true],
      [-52, 85, 1.35, false], [-22, 85, 1.25, true], [28, 85, 1.3, false], [74, 83, 1.25, false],
    ].forEach((t) => eTrees.push(t));

    const normalTrees = eTrees.filter((t) => !t[3]);
    const ipeTrees = eTrees.filter((t) => t[3]);
    const _ed = new THREE.Object3D();

    const buildInstTrees = (list, cMat1, cMat2) => {
      if (!list.length) return;
      const tk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.24, 0.4, 2.9, 7), bBarkMat, list.length);
      const c1 = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.95, 1), cMat1, list.length);
      const c2 = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.32, 1), cMat2, list.length);
      list.forEach(([tx, tz, ts], i) => {
        if (tx >= -35 && tx <= 95 && tz >= -30 && tz <= 78) {
          addObstacleBox(tx, tz, 0.85 * ts, 0.85 * ts, etecObstacles);
        }
        _ed.position.set(tx, 1.45 * ts, tz);
        _ed.rotation.set(0, i * 0.9, 0);
        _ed.scale.setScalar(ts);
        _ed.updateMatrix();
        tk.setMatrixAt(i, _ed.matrix);

        _ed.position.set(tx, 3.7 * ts, tz);
        _ed.updateMatrix();
        c1.setMatrixAt(i, _ed.matrix);

        _ed.position.set(tx + 0.72 * ts, 4.35 * ts, tz + 0.35 * ts);
        _ed.updateMatrix();
        c2.setMatrixAt(i, _ed.matrix);
      });
      tk.instanceMatrix.needsUpdate = true;
      c1.instanceMatrix.needsUpdate = true;
      c2.instanceMatrix.needsUpdate = true;
      botEnv.add(tk, c1, c2);
    };
    buildInstTrees(normalTrees, bLeaf1, bLeaf2);
    buildInstTrees(ipeTrees, bIpeMat, bIpeMat);

    // Poucos arbustos espaçados e naturais nas margens (sem fila de bolinhas repetidas!)
    const eBushes = [];
    for (let z = -54; z <= 52; z += 17.5) {
      if (z > 16 && z < 36) continue;
      if (z > -2 && z < 6) continue;
      const cx = getEtecCreekCenterX(z);
      const hw = getEtecCreekHalfWidth(z);
      const side = eRand() > 0.5 ? 1 : -1;
      const bx = cx + side * (hw + 2.65 + eRand() * 0.9);
      if (bx >= 35.2) eBushes.push([bx, z + (eRand() - 0.5) * 3.0, 0.75 + eRand() * 0.45]);
    }
    for (let i = 0; i < 20; i++) {
      const bx = -76 + eRand() * 196;
      const bz = -68 + eRand() * 150;
      if (bx > -36 && bx < 96 && bz > -31 && bz < 82) continue;
      if (bz > 20 && bz < 80) continue;
      if (Math.abs(bx + 42) < 4.5 || Math.abs(bx - 88.6) < 6.0) continue;
      if (Math.abs(bx - getEtecCreekCenterX(bz)) < 7.5) continue;
      eBushes.push([bx, bz, 0.85 + eRand() * 0.65]);
    }
    const eBushInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.7, 1), bLeaf1, eBushes.length);
    eBushes.forEach(([bx, bz, bs], i) => {
      _ed.position.set(bx, 0.4 * bs, bz);
      _ed.rotation.set(0, i, 0);
      _ed.scale.set(1.25 * bs, 0.75 * bs, 1.15 * bs);
      _ed.updateMatrix();
      eBushInst.setMatrixAt(i, _ed.matrix);
    });
    eBushInst.instanceMatrix.needsUpdate = true;
    botEnv.add(eBushInst);

    const eRocks = [];
    for (let i = 0; i < 26; i++) {
      const rx = -74 + eRand() * 190;
      const rz = -66 + eRand() * 130;
      if (rx > -36 && rx < 96 && rz > -31 && rz < 40) continue;
      if (rz > 20 && rz < 40) continue;
      if (Math.abs(rx - getEtecCreekCenterX(rz)) < 7.0) continue;
      eRocks.push([rx, rz, 0.55 + eRand() * 0.9]);
    }
    const eRockInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.45, 0), bRockMat, eRocks.length);
    eRocks.forEach(([rx, rz, rs], i) => {
      _ed.position.set(rx, 0.16 * rs, rz);
      _ed.rotation.set(eRand(), eRand(), eRand());
      _ed.scale.set(1.25 * rs, 0.62 * rs, 1.0 * rs);
      _ed.updateMatrix();
      eRockInst.setMatrixAt(i, _ed.matrix);
    });
    eRockInst.instanceMatrix.needsUpdate = true;
    botEnv.add(eRockInst);

    etecGroup.add(botEnv);
  }
}
buildEtecCampus();

// 5. INTERIOR EXPANDIDO DA ETECAMP (40m x 102m — Corredor largo 9m, 8 setores/ala, TV em todas as salas, Sala Maker, Sala dos Professores & Refeitório!)
function buildEtecInside() {
  const concreteTex = createTileFloorTexture("#9aa09c", "#8d938f", 38);
  const floorMat = new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.72 });
  const corridorTileMat = new THREE.MeshStandardMaterial({
    map: createTileFloorTexture("#e2e8f0", "#cbd5e1", 32),
    roughness: 0.65,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const hallWallMat = new THREE.MeshStandardMaterial({
    map: createStuccoWallTexture("#f6f8fa", "#e2e8f0", 5, 2),
    roughness: 0.85,
  });
  const classGreenWallMat = new THREE.MeshStandardMaterial({
    map: createStuccoWallTexture("#52804c", "#426b3d", 4, 2),
    roughness: 0.86,
  });
  const woodTrimMat = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.72 });
  const blueDoorMat = new THREE.MeshStandardMaterial({ color: 0x1e4b8f, roughness: 0.55 });
  const silverMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7, roughness: 0.28 });
  const whiteboardMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });
  const deskTopMat = new THREE.MeshStandardMaterial({ color: 0xeaece7, roughness: 0.5 });
  const greenSteelMat = new THREE.MeshStandardMaterial({ color: 0x165a31, metalness: 0.35, roughness: 0.45 });
  const chairWoodMat = new THREE.MeshStandardMaterial({ color: 0x824822, roughness: 0.6 });
  const orangeGrateMat = new THREE.MeshStandardMaterial({
    color: 0xd07d24,
    metalness: 0.3,
    roughness: 0.45,
    wireframe: true,
  });
  const fanBladeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
  const cpsRedMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 });
  const labGranite = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 });
  const pcScreenMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.55 });
  const tvScreenMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0x0ea5e9, emissiveIntensity: 0.28, roughness: 0.2 });
  const pcCaseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 });
  const nurseWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4 });
  const nurseMintMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.5 });
  const lockerMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.4, roughness: 0.5 });
  const lockerDoorMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.42, roughness: 0.42 });
  const audBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.55 });
  const audFrameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.5, roughness: 0.4 });
  const bathroomTileMat = new THREE.MeshStandardMaterial({
    map: createTileFloorTexture("#e0f2fe", "#bae6fd", 26),
    roughness: 0.45,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const refeitorioTileMat = new THREE.MeshStandardMaterial({
    map: createTileFloorTexture("#fef3c7", "#fde68a", 20),
    roughness: 0.55,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const waterJetMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78 });

  // Geometrias compartilhadas para carteiras + cadeiras atrás (alta performance via InstancedMesh!)
  const gDeskTop = new THREE.BoxGeometry(1.12, 0.05, 0.66);
  const gDeskLegV = new THREE.BoxGeometry(0.05, 0.74, 0.05);
  const gDeskFoot = new THREE.BoxGeometry(0.05, 0.04, 0.62);
  const gDeskBasket = new THREE.BoxGeometry(0.92, 0.14, 0.48);
  const gChairSeat = new THREE.BoxGeometry(0.48, 0.04, 0.44);
  const gChairBack = new THREE.BoxGeometry(0.48, 0.28, 0.04);
  const gChairLeg = new THREE.BoxGeometry(0.04, 0.44, 0.04);
  const gChairUp = new THREE.BoxGeometry(0.04, 0.42, 0.04);
  const gMonitor = new THREE.BoxGeometry(0.54, 0.36, 0.06);
  const gMonStand = new THREE.BoxGeometry(0.14, 0.14, 0.12);
  const gKeyboard = new THREE.BoxGeometry(0.44, 0.025, 0.16);
  const gCpu = new THREE.BoxGeometry(0.18, 0.38, 0.36);

  // 4 luzes estratégicas + luminárias fluorescentes em InstancedMesh ao longo dos 102m
  [-24.0, 2.0, 28.0, 54.0].forEach((lz) => {
    const ptC = new THREE.PointLight(0xffffff, 0.58, 52);
    ptC.position.set(0, 4.4, lz);
    etecInsideGroup.add(ptC);
  });
  const lampZs = [-30, -18, -6, 7, 16.5, 25, 37, 49, 60.5];
  const lampInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.8, 0.08, 0.4),
    new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
    lampZs.length * 3
  );
  const _lampDummy = new THREE.Object3D();
  let lampIdx = 0;
  lampZs.forEach((lz) => {
    [-12.25, 0, 12.25].forEach((lx) => {
      _lampDummy.position.set(lx, 4.74, lz);
      _lampDummy.updateMatrix();
      lampInst.setMatrixAt(lampIdx++, _lampDummy.matrix);
    });
  });
  lampInst.instanceMatrix.needsUpdate = true;
  etecInsideGroup.add(lampInst);

  // Piso Geral Expandido (40m x 102m: x = -20..+20, z = -36..+66)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(40.4, 0.24, 102.4), floorMat);
  floor.position.set(0, -0.12, 15.0);
  floor.receiveShadow = true;
  etecInsideGroup.add(floor);

  // Piso claro no Corredor Principal amplo (9m de largura: x = -4.5..+4.5)
  const corridorFloor = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 102.0), corridorTileMat);
  corridorFloor.rotation.x = -Math.PI / 2;
  corridorFloor.position.set(0, 0.012, 15.0);
  etecInsideGroup.add(corridorFloor);

  // Teto interno contínuo da ETEC (selado em y = 4.80, claro e sem vãos!)
  const ceilMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    emissive: 0xcbd5e1,
    emissiveIntensity: 0.35,
    roughness: 0.9,
    side: THREE.FrontSide,
  });
  const ceilMesh = new THREE.Mesh(new THREE.PlaneGeometry(40.6, 102.6), ceilMat);
  ceilMesh.rotation.x = Math.PI / 2;
  ceilMesh.position.set(0, 4.8, 15.0);
  etecInsideGroup.add(ceilMesh);

  // Paredes Externas contínuas (Norte, Oeste, Leste e Sul)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(40.4, 4.84, 0.3), hallWallMat);
  backWall.position.set(0, 2.42, -36.15);
  const redStripeBack = new THREE.Mesh(new THREE.BoxGeometry(40.2, 0.5, 0.34), cpsRedMat);
  redStripeBack.position.set(0, 4.18, -36.12);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.84, 102.4), classGreenWallMat);
  leftWall.position.set(-20.15, 2.42, 15.0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.84, 102.4), classGreenWallMat);
  rightWall.position.set(20.15, 2.42, 15.0);
  const frontWall = new THREE.Mesh(
    new THREE.PlaneGeometry(40.4, 4.84),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85, side: THREE.FrontSide })
  );
  frontWall.rotation.y = Math.PI;
  frontWall.position.set(0, 2.42, 66.15);
  etecInsideGroup.add(backWall, redStripeBack, leftWall, rightWall, frontWall);

  // Corredor Horizontal Contínuo dedicado (z = 14.0..19.0, x = -20..+20) atravessando os DOIS lados!
  const fullCrossFloor = new THREE.Mesh(new THREE.PlaneGeometry(40.0, 5.0), corridorTileMat);
  fullCrossFloor.rotation.x = -Math.PI / 2;
  fullCrossFloor.position.set(0, 0.015, 16.5);
  etecInsideGroup.add(fullCrossFloor);

  // Janelões claros nas duas pontas do Corredor Horizontal (Oeste e Leste)
  const crossWinMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd });
  [-19.96, 19.96].forEach((wx) => {
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.45, 4.3), silverMat);
    winFrame.position.set(wx, 2.5, 16.5);
    const winPane = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 4.0), crossWinMat);
    winPane.position.set(wx, 2.5, 16.5);
    const winBarH = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 4.1), silverMat);
    winBarH.position.set(wx, 2.5, 16.5);
    etecInsideGroup.add(winFrame, winPane, winBarH);
  });

  function addInteriorWall(cx, cz, w, d, mat = classGreenWallMat) {
    const wMesh = new THREE.Mesh(new THREE.BoxGeometry(w, 4.82, d), mat);
    wMesh.position.set(cx, 2.41, cz);
    wMesh.receiveShadow = true;
    etecInsideGroup.add(wMesh);
    addObstacleBox(cx, cz, w, d, etecInsideObstacles);
  }

  // Textura compartilhada p/ todas as TVs das salas & laboratórios (alta nitidez + zero peso extra!)
  const sharedRoomTvMat = new THREE.MeshBasicMaterial({
    map: createTvScreenTexture("ETECAMP • CPS", "Campo Limpo Paulista", "#38bdf8"),
  });

  // Helper de TV de parede detalhada (bezel fino, tela viva, soundbar inferior e suporte!)
  function addRoomWallTV(x, y, z, rotY = 0, scale = 1.0) {
    const tv = new THREE.Group();
    tv.position.set(x, y, z);
    tv.rotation.y = rotY;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.22 * scale, 1.28 * scale, 0.09), audFrameMat);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.04 * scale, 1.1 * scale), sharedRoomTvMat);
    screen.position.z = 0.052;
    const soundbar = new THREE.Mesh(new THREE.BoxGeometry(1.4 * scale, 0.11 * scale, 0.12), audFrameMat);
    soundbar.position.set(0, -0.74 * scale, 0.04);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.02), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
    led.position.set(0.86 * scale, -0.58 * scale, 0.052);
    const mount = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.1), silverMat);
    mount.position.z = -0.06;
    tv.add(frame, screen, soundbar, led, mount);
    etecInsideGroup.add(tv);
  }

  // Armários escolares CPS no Corredor Principal
  function addCorridorLockerBank(xWall, zCenter, count = 6) {
    const step = 0.72;
    const totalLen = count * step;
    const isEast = xWall > 0;
    const lx = xWall + (isEast ? -0.34 : 0.34);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.98, totalLen), lockerMat);
    body.position.set(lx, 0.99, zCenter);
    body.castShadow = true;
    etecInsideGroup.add(body);
    for (let i = 0; i < count; i++) {
      const dz = zCenter - totalLen * 0.5 + (i + 0.5) * step;
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.82, step - 0.06), lockerDoorMat);
      door.position.set(lx + (isEast ? -0.27 : 0.27), 0.99, dz);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.04), silverMat);
      handle.position.set(lx + (isEast ? -0.31 : 0.31), 1.05, dz + 0.18);
      etecInsideGroup.add(door, handle);
    }
    addObstacleBox(lx, zCenter, 0.6, totalLen + 0.08, etecInsideObstacles);
  }

  // Bancos de madeira e vasos de planta no corredor amplo
  function addCorridorBench(x, z, rotY = 0) {
    const bg = new THREE.Group();
    bg.position.set(x, 0, z);
    bg.rotation.y = rotY;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.09, 0.54), chairWoodMat);
    seat.position.y = 0.46;
    seat.castShadow = true;
    const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.44, 0.48), audFrameMat);
    leg1.position.set(-0.82, 0.22, 0);
    const leg2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.44, 0.48), audFrameMat);
    leg2.position.set(0.82, 0.22, 0);
    bg.add(seat, leg1, leg2);
    etecInsideGroup.add(bg);
    const horiz = Math.abs(Math.sin(rotY)) > 0.7;
    addObstacleBox(x, z, horiz ? 0.56 : 2.15, horiz ? 2.15 : 0.56, etecInsideObstacles, { standableTopY: 0.52, hitHeight: 0.85 });
  }

  function addIndoorPlant(x, z) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.48, 10), woodTrimMat);
    pot.position.set(x, 0.24, z);
    const bush = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.46, 1),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 })
    );
    bush.position.set(x, 0.78, z);
    etecInsideGroup.add(pot, bush);
    addObstacleBox(x, z, 0.6, 0.6, etecInsideObstacles);
  }

  // Pias enormes com várias torneiras de apertar
  function buildDrinkingSinkTrough(cx, cz, rotY = 0) {
    const grp = new THREE.Group();
    grp.position.set(cx, 0, cz);
    grp.rotation.y = rotY;
    const pedestal = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.74, 0.72), hallWallMat);
    pedestal.position.y = 0.37;
    const basinRim = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.14, 0.84), silverMat);
    basinRim.position.y = 0.81;
    const basinWell = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.06, 0.6), labGranite);
    basinWell.position.y = 0.86;
    const splash = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.52, 0.1), silverMat);
    splash.position.set(0, 1.12, 0.36);
    grp.add(pedestal, basinRim, basinWell, splash);

    [-1.3, -0.65, 0, 0.65, 1.3].forEach((tx) => {
      const mount = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.08), silverMat);
      mount.position.set(tx, 1.16, 0.28);
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.22, 8), silverMat);
      spout.rotation.x = Math.PI / 3;
      spout.position.set(tx, 1.18, 0.16);
      const pushBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 8), cpsRedMat);
      pushBtn.position.set(tx, 1.28, 0.23);
      const waterStream = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.24, 0.032), waterJetMat);
      waterStream.position.set(tx, 1.0, 0.07);
      grp.add(mount, spout, pushBtn, waterStream);
    });

    etecInsideGroup.add(grp);
    addObstacleBox(cx, cz, 3.55, 0.92, etecInsideObstacles);
  }

  // Fila de carteiras/cadeiras/PCs para InstancedMesh (12 carteiras por sala!)
  const deskPlacements = [];
  function createPhotoDeskAndChair(x, z, withPC = false) {
    deskPlacements.push({ x, z, withPC });
    // Hitbox justa apenas na carteira (sem travar nas cadeiras!) + pulável em cima + tiros passam por cima!
    addObstacleBox(x, z, 0.92, 0.56, etecInsideObstacles, { standableTopY: 0.78, hitHeight: 0.82 });
  }

  function flushInstancedDesks() {
    const n = deskPlacements.length;
    if (!n) return;
    const pcDesks = deskPlacements.filter((d) => d.withPC);
    const mPc = pcDesks.length;
    const dummy = new THREE.Object3D();

    const makeInst = (geo, mat, count, castShadow = false) => {
      const im = new THREE.InstancedMesh(geo, mat, count);
      im.castShadow = castShadow;
      im.receiveShadow = true;
      etecInsideGroup.add(im);
      return im;
    };

    const imTop = makeInst(gDeskTop, deskTopMat, n, true);
    const imLegV = makeInst(gDeskLegV, greenSteelMat, n * 2);
    const imFoot = makeInst(gDeskFoot, greenSteelMat, n * 2);
    const imBasket = makeInst(gDeskBasket, greenSteelMat, n);
    const imSeat = makeInst(gChairSeat, chairWoodMat, n);
    const imBack = makeInst(gChairBack, chairWoodMat, n);
    const imChairLeg = makeInst(gChairLeg, greenSteelMat, n * 4);
    const imChairUp = makeInst(gChairUp, greenSteelMat, n * 2);

    const setM = (im, idx, x, y, z) => {
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      im.setMatrixAt(idx, dummy.matrix);
    };

    let legIdx = 0, clIdx = 0, upIdx = 0;
    const cz = 0.56;
    for (let i = 0; i < n; i++) {
      const { x, z } = deskPlacements[i];
      setM(imTop, i, x, 0.76, z);
      setM(imBasket, i, x, 0.62, z);
      setM(imLegV, legIdx, x - 0.48, 0.38, z);
      setM(imFoot, legIdx++, x - 0.48, 0.02, z);
      setM(imLegV, legIdx, x + 0.48, 0.38, z);
      setM(imFoot, legIdx++, x + 0.48, 0.02, z);

      setM(imSeat, i, x, 0.45, z + cz);
      setM(imBack, i, x, 0.78, z + cz + 0.21);
      setM(imChairLeg, clIdx++, x - 0.21, 0.22, z + cz - 0.18);
      setM(imChairLeg, clIdx++, x + 0.21, 0.22, z + cz - 0.18);
      setM(imChairLeg, clIdx++, x - 0.21, 0.22, z + cz + 0.18);
      setM(imChairLeg, clIdx++, x + 0.21, 0.22, z + cz + 0.18);
      setM(imChairUp, upIdx++, x - 0.21, 0.65, z + cz + 0.21);
      setM(imChairUp, upIdx++, x + 0.21, 0.65, z + cz + 0.21);
    }
    [imTop, imLegV, imFoot, imBasket, imSeat, imBack, imChairLeg, imChairUp].forEach((im) => {
      im.instanceMatrix.needsUpdate = true;
    });

    if (mPc > 0) {
      const imMon = makeInst(gMonitor, pcScreenMat, mPc);
      const imStand = makeInst(gMonStand, pcCaseMat, mPc);
      const imKb = makeInst(gKeyboard, pcCaseMat, mPc);
      const imCpu = makeInst(gCpu, pcCaseMat, mPc);
      for (let i = 0; i < mPc; i++) {
        const { x, z } = pcDesks[i];
        setM(imMon, i, x - 0.08, 1.06, z - 0.14);
        setM(imStand, i, x - 0.08, 0.84, z - 0.14);
        setM(imKb, i, x - 0.08, 0.8, z + 0.14);
        setM(imCpu, i, x + 0.38, 0.98, z - 0.06);
      }
      [imMon, imStand, imKb, imCpu].forEach((im) => {
        im.instanceMatrix.needsUpdate = true;
      });
    }
  }

  // 8 Faixas Z bem espaçosas (12m/14m) + Corredor Horizontal (z = 14..19)
  const BAND_RANGES = [
    [-36, -24], // 0: Lab Info 24 / Sala 3AI (12m)
    [-24, -12], // 1: Lab Info 15 / Sala 2AI (12m)
    [-12, 0],   // 2: Lab Info 7  / Sala 1AI (12m)
    [0, 14],    // 3: Lab Química (14m) / Banheiros F/M (14m)
    [19, 31],   // 4: Lab Enfermagem / Sala 3A (12m) — abaixo do Corredor Horizontal (z = 14..19)
    [31, 43],   // 5: Auditório / Sala 2A (12m)
    [43, 55],   // 6: Sala Maker / Sala 1A (12m)
    [55, 66],   // 7: Refeitório ETECAMP / Sala dos Professores (11m)
  ];

  // Construtor de Salas, Labs, Auditório, Sala Maker, Sala dos Professores, Refeitório e Banheiros (15.5m largura!)
  function buildPhotoRoom({ side, bandIndex, code, subtitle, isComputerLab = false, customKind = null }) {
    const isWest = side === "west";
    const dir = isWest ? -1 : 1;
    const [zMin, zMax] = BAND_RANGES[bandIndex];
    const zCenter = (zMin + zMax) * 0.5;
    const roomW = 15.5;
    const xCenter = isWest ? -12.25 : 12.25;
    const corrX = isWest ? -4.5 : 4.5;
    const outerX = isWest ? -19.95 : 19.95;

    if (bandIndex === 4) {
      addInteriorWall(xCenter, zMin, roomW - 0.1, 0.26, classGreenWallMat);
    }
    if (bandIndex < 7) {
      addInteriorWall(xCenter, zMax, roomW - 0.1, 0.26, classGreenWallMat);
    }

    // --- SETOR ESPECIAL: BANHEIROS F/M (z = 0..14, x = 4.5..20.0 — fiel ao croqui!) ---
    if (customKind === "open_restrooms") {
      const zLeftWall = zMin + 3.8;   // 3.8
      const zMuro = zMin + 7.0;       // 7.0
      const zRightWall = zMin + 10.2; // 10.2

      const vestibuleFloor = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 6.4), corridorTileMat);
      vestibuleFloor.rotation.x = -Math.PI / 2;
      vestibuleFloor.position.set(6.3, 0.015, zMuro);
      etecInsideGroup.add(vestibuleFloor);

      const bathCenterFloor = new THREE.Mesh(new THREE.PlaneGeometry(12.0, 6.4), bathroomTileMat);
      bathCenterFloor.rotation.x = -Math.PI / 2;
      bathCenterFloor.position.set(14.0, 0.014, zMuro);
      const bathFemFloor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, 3.8), bathroomTileMat);
      bathFemFloor.rotation.x = -Math.PI / 2;
      bathFemFloor.position.set(xCenter, 0.014, zMin + 1.9);
      const bathMascFloor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, 3.8), bathroomTileMat);
      bathMascFloor.rotation.x = -Math.PI / 2;
      bathMascFloor.position.set(xCenter, 0.014, zRightWall + 1.9);
      etecInsideGroup.add(bathCenterFloor, bathFemFloor, bathMascFloor);

      addInteriorWall(corrX, zMin + 1.9, 0.26, 3.8, hallWallMat);
      addInteriorWall(corrX, zRightWall + 1.9, 0.26, 3.8, hallWallMat);

      // Paredes internas deixando entradas largas de 3.4m no fundo (x = 16.6..20.0)
      addInteriorWall(10.55, zLeftWall, 12.1, 0.26, hallWallMat);
      addInteriorWall(10.55, zRightWall, 12.1, 0.26, hallWallMat);

      // Muro central encostado na parede do fundo (x = 20.0) até x = 8.0
      addInteriorWall(14.0, zMuro, 12.0, 0.32, hallWallMat);

      // Duas pias grandes com torneiras + espelhos
      buildDrinkingSinkTrough(11.8, zLeftWall + 0.56, Math.PI);
      const mirrorL = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.95, 0.04), silverMat);
      mirrorL.position.set(11.8, 1.72, zLeftWall + 0.16);
      etecInsideGroup.add(mirrorL);

      buildDrinkingSinkTrough(11.8, zRightWall - 0.56, 0);
      const mirrorR = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.95, 0.04), silverMat);
      mirrorR.position.set(11.8, 1.72, zRightWall - 0.16);
      etecInsideGroup.add(mirrorR);

      // Cabines Feminino (Esquerda)
      [6.4, 8.4, 10.4, 12.4, 14.4].forEach((sx, idx) => {
        const part = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.0, 1.45), hallWallMat);
        part.position.set(sx - 0.92, 1.0, zMin + 0.85);
        const toilet = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.6), nurseWhiteMat);
        toilet.position.set(sx, 0.22, zMin + 0.72);
        const tank = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.48, 0.22), nurseWhiteMat);
        tank.position.set(sx, 0.62, zMin + 0.42);
        etecInsideGroup.add(part, toilet, tank);
        if (idx % 2 === 1) addObstacleBox(sx - 0.4, zMin + 0.85, 1.9, 1.45, etecInsideObstacles);
      });

      // Cabines + mictórios Masculino (Direita)
      [6.4, 8.4, 10.4].forEach((sx) => {
        const part = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.0, 1.45), hallWallMat);
        part.position.set(sx - 0.92, 1.0, zMax - 0.85);
        const toilet = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.6), nurseWhiteMat);
        toilet.position.set(sx, 0.22, zMax - 0.72);
        const tank = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.48, 0.22), nurseWhiteMat);
        tank.position.set(sx, 0.62, zMax - 0.42);
        etecInsideGroup.add(part, toilet, tank);
        addObstacleBox(sx, zMax - 0.85, 1.4, 1.45, etecInsideObstacles);
      });
      [12.4, 13.7, 15.0].forEach((ux) => {
        const uri = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.72, 0.32), nurseWhiteMat);
        uri.position.set(ux, 0.88, zMax - 0.3);
        etecInsideGroup.add(uri);
      });

      const femPlaque = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.34, 1.15),
        new THREE.MeshBasicMaterial({ map: createWoodSignTexture("FEMININO", "← Esquerda", "#9d174d", "#ffffff") })
      );
      femPlaque.position.set(corrX - 0.17, 3.15, zLeftWall - 0.9);
      const mascPlaque = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.34, 1.15),
        new THREE.MeshBasicMaterial({ map: createWoodSignTexture("MASCULINO", "Direita →", "#1e40af", "#ffffff") })
      );
      mascPlaque.position.set(corrX - 0.17, 3.15, zRightWall + 0.9);
      etecInsideGroup.add(femPlaque, mascPlaque);
      return;
    }

    const roomZMax = zMax;
    const roomZCenter = zCenter;

    // Parede do Corredor com porta alta de 3.45m + verga até o teto (4.82m)
    const doorZ1 = zMin + 1.0;
    const doorZ2 = zMin + 3.8;
    const doorMidZ = (doorZ1 + doorZ2) * 0.5;
    addInteriorWall(corrX, zMin + 0.5, 0.26, 1.0, hallWallMat);
    addInteriorWall(corrX, (doorZ2 + roomZMax) * 0.5, 0.26, roomZMax - doorZ2, hallWallMat);

    const doorHeaderWall = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.37, doorZ2 - doorZ1), hallWallMat);
    doorHeaderWall.position.set(corrX, 4.135, doorMidZ);
    doorHeaderWall.receiveShadow = true;
    const doorFrameTop = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, doorZ2 - doorZ1 + 0.06), woodTrimMat);
    doorFrameTop.position.set(corrX, 3.45, doorMidZ);
    etecInsideGroup.add(doorHeaderWall, doorFrameTop);

    const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(1.18, 3.38, 0.08), blueDoorMat);
    doorPanel.position.set(corrX + (isWest ? -0.66 : 0.66), 1.69, doorZ1 + 0.08);
    const doorVision = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.85, 0.095),
      new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.15, metalness: 0.2 })
    );
    doorVision.position.set(corrX + (isWest ? -0.78 : 0.78), 2.25, doorZ1 + 0.08);
    const doorKick = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.24, 0.09), silverMat);
    doorKick.position.set(corrX + (isWest ? -0.66 : 0.66), 0.14, doorZ1 + 0.08);
    const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.055, 0.15), silverMat);
    doorHandle.position.set(corrX + (isWest ? -1.02 : 1.02), 1.48, doorZ1 + 0.12);
    const jamb1 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.45, 0.08), woodTrimMat);
    jamb1.position.set(corrX, 1.725, doorZ1 + 0.02);
    const jamb2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.45, 0.08), woodTrimMat);
    jamb2.position.set(corrX, 1.725, doorZ2 - 0.02);
    etecInsideGroup.add(doorPanel, doorVision, doorKick, doorHandle, jamb1, jamb2);

    const plaqueBg =
      isComputerLab ? "#1e3a8a" :
      customKind === "chem" ? "#0f766e" :
      customKind === "nurse" ? "#065f46" :
      customKind === "auditorium" ? "#1e40af" :
      customKind === "maker" ? "#7c2d12" :
      customKind === "refeitorio" ? "#991b1b" :
      customKind === "teachers" ? "#4c1d95" : "#14532d";

    const hallPlaque = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.36, 1.32),
      new THREE.MeshBasicMaterial({ map: createWoodSignTexture(code, "", plaqueBg, "#fef08a") })
    );
    hallPlaque.position.set(corrX + (isWest ? 0.17 : -0.17), 3.9, doorMidZ);
    etecInsideGroup.add(hallPlaque);

    // ===================== REFEITÓRIO DA ETECAMP (ANTIGA CANTINA — CARDÁPIO POR DIA DA SEMANA!) =====================
    if (customKind === "refeitorio") {
      const refFloor = new THREE.Mesh(new THREE.PlaneGeometry(roomW - 0.3, zMax - zMin - 0.2), refeitorioTileMat);
      refFloor.rotation.x = -Math.PI / 2;
      refFloor.position.set(xCenter, 0.014, zCenter);
      etecInsideGroup.add(refFloor);

      // TV na parede oeste do Refeitório
      addRoomWallTV(outerX + 0.16, 2.7, zCenter, Math.PI / 2, 1.15);

      // Balcão comprido de servir merenda na parede Norte (x = -14.2, z = 57.2) + vidro protetor + geladeira industrial!
      const cX = xCenter - dir * 1.4; // -13.65
      const cZ = zMin + 2.1; // 57.1
      const counterBase = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.02, 1.35), cpsRedMat);
      counterBase.position.set(cX, 0.51, cZ);
      counterBase.castShadow = true;
      const counterTop = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.1, 1.48), silverMat);
      counterTop.position.set(cX, 1.06, cZ);
      const sneezeGlass = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 0.55, 0.06),
        new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.38, roughness: 0.1 })
      );
      sneezeGlass.position.set(cX, 1.42, cZ + 0.55);
      etecInsideGroup.add(counterBase, counterTop, sneezeGlass);
      addObstacleBox(cX, cZ, 7.4, 1.5, etecInsideObstacles);

      // Geladeira de inox & armário de bandejas no fundo
      const fridge = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 1.1), silverMat);
      fridge.position.set(outerX + 1.1, 1.2, zMin + 1.0);
      etecInsideGroup.add(fridge);
      addObstacleBox(outerX + 1.1, zMin + 1.0, 1.5, 1.2, etecInsideObstacles);

      // Vitrine 3D DINÂMICA da Merenda do Dia sobre o balcão!
      refeitorioDisplay = new THREE.Group();
      refeitorioDisplay.position.set(cX, 1.12, cZ);

      // 1) Seg/Ter: Pilha de Bolachas (Madeira Prensada) + Copos de Leite c/ Chocolate
      const monTueGrp = new THREE.Group();
      const woodCrackerMat = new THREE.MeshStandardMaterial({ color: 0xb6895b, roughness: 0.96 });
      const cupWMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
      const chocoM = new THREE.MeshStandardMaterial({ color: 0x5c3317, roughness: 0.25 });
      [-1.8, -0.4, 1.0].forEach((ox) => {
        const tray = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.65), audFrameMat);
        tray.position.set(ox, 0.02, 0);
        monTueGrp.add(tray);
        for (let b = 0; b < 4; b++) {
          const plank = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.24), woodCrackerMat);
          plank.position.set(ox - 0.18, 0.06 + b * 0.045, 0);
          monTueGrp.add(plank);
        }
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.24, 12), cupWMat);
        cup.position.set(ox + 0.22, 0.16, 0);
        const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.02, 12), chocoM);
        liq.position.set(ox + 0.22, 0.27, 0);
        monTueGrp.add(cup, liq);
      });

      // Helper para Pote Circular Pequeno + Colher Azul (usado Quarta e Quinta!)
      const buildSmallBowlShowcase = (fillHex, hasCereal) => {
        const grp = new THREE.Group();
        const bMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
        const fMat = new THREE.MeshStandardMaterial({ color: fillHex, roughness: 0.35 });
        const sMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 });
        const cMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.8 });
        [-1.8, -0.4, 1.0, 2.2].forEach((ox) => {
          const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.14, 14), bMat);
          bowl.position.set(ox, 0.07, 0);
          const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.03, 14), fMat);
          fill.position.set(ox, 0.13, 0);
          const sp = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.26, 0.018), sMat);
          sp.position.set(ox + 0.12, 0.2, 0.02);
          sp.rotation.z = -0.5;
          grp.add(bowl, fill, sp);
          if (hasCereal) {
            [[-0.06, 0.03], [0.05, -0.04], [0, 0.02], [-0.04, -0.05]].forEach(([fx, fz]) => {
              const flk = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.018, 0.04), cMat);
              flk.position.set(ox + fx, 0.15, fz);
              grp.add(flk);
            });
          }
        });
        return grp;
      };

      const wedGrp = buildSmallBowlShowcase(0xf8fafc, true);
      const thuCanjicaGrp = buildSmallBowlShowcase(0xfef3c7, false);
      const thuArrozGrp = buildSmallBowlShowcase(0xf5efe6, false);

      // 5) Sexta: Bolo de Cenoura Recheado com Chocolate!
      const friGrp = new THREE.Group();
      const cOr = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.78 });
      const cCh = new THREE.MeshStandardMaterial({ color: 0x3f1d0b, roughness: 0.32 });
      [-1.5, 0.2, 1.8].forEach((ox) => {
        const pan = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.05, 0.72), silverMat);
        pan.position.set(ox, 0.025, 0);
        const bot = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.1, 0.56), cOr);
        bot.position.set(ox, 0.1, 0);
        const mid = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.05, 0.58), cCh);
        mid.position.set(ox, 0.175, 0);
        const top = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.1, 0.56), cOr);
        top.position.set(ox, 0.25, 0);
        const glaze = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.045, 0.6), cCh);
        glaze.position.set(ox, 0.32, 0);
        friGrp.add(pan, bot, mid, top, glaze);
      });

      refeitorioDisplay.add(monTueGrp, wedGrp, thuCanjicaGrp, thuArrozGrp, friGrp);
      refeitorioDisplay.userData = { monTueGrp, wedGrp, thuCanjicaGrp, thuArrozGrp, friGrp };
      etecInsideGroup.add(refeitorioDisplay);

      // 3 mesas longas de refeitório com bancos dos dois lados!
      [zMin + 5.2, zMin + 7.5, zMin + 9.7].forEach((tz) => {
        const tbl = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.09, 1.15), deskTopMat);
        tbl.position.set(xCenter - 0.5, 0.78, tz);
        tbl.castShadow = true;
        const b1 = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.07, 0.36), chairWoodMat);
        b1.position.set(xCenter - 0.5, 0.45, tz - 0.85);
        const b2 = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.07, 0.36), chairWoodMat);
        b2.position.set(xCenter - 0.5, 0.45, tz + 0.85);
        [-2.8, 2.8].forEach((lx) => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.76, 1.9), greenSteelMat);
          leg.position.set(xCenter - 0.5 + lx, 0.38, tz);
          etecInsideGroup.add(leg);
        });
        etecInsideGroup.add(tbl, b1, b2);
        addObstacleBox(xCenter - 0.5, tz, 6.6, 1.14, etecInsideObstacles, { standableTopY: 0.82, hitHeight: 0.84 });
      });
      return;
    }

    // ===================== SALA MAKER (SALA DE ESTUDO COLABORATIVA: MESAS RETANGULARES, MESAS CIRCULARES, MESA DO PROFESSOR & TV!) =====================
    if (customKind === "maker") {
      // Acabamento de sala de estudo normal (parede verde frontal, frisos de madeira, lousa, relógio, TV na parede & ventilador)
      const frontGreenM = new THREE.Mesh(new THREE.PlaneGeometry(roomW - 0.2, 4.8), classGreenWallMat);
      frontGreenM.position.set(xCenter, 2.4, zMin + 0.16);
      const trimFrontM = new THREE.Mesh(new THREE.BoxGeometry(roomW - 0.2, 0.13, 0.06), woodTrimMat);
      trimFrontM.position.set(xCenter, 0.96, zMin + 0.18);
      const trimOuterM = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.13, roomZMax - zMin - 0.4), woodTrimMat);
      trimOuterM.position.set(outerX + 0.05, 0.96, roomZCenter);
      const trimBackM = new THREE.Mesh(new THREE.BoxGeometry(roomW - 0.2, 0.13, 0.06), woodTrimMat);
      trimBackM.position.set(xCenter, 0.96, roomZMax - 0.18);
      etecInsideGroup.add(frontGreenM, trimFrontM, trimOuterM, trimBackM);

      // Lousa Branca com bandeja/apagador + Relógio + TV de parede ao lado!
      const mWbX = xCenter + 1.4;
      const wbFrameM = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.5, 0.08), silverMat);
      wbFrameM.position.set(mWbX, 2.2, zMin + 0.22);
      const wbSurfM = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.34), whiteboardMat);
      wbSurfM.position.set(mWbX, 2.2, zMin + 0.27);
      const wbTrayM = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.06, 0.14), silverMat);
      wbTrayM.position.set(mWbX, 1.44, zMin + 0.3);
      const clockRimM = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.06, 16), audFrameMat);
      clockRimM.rotation.x = Math.PI / 2;
      clockRimM.position.set(mWbX, 3.42, zMin + 0.24);
      const clockFaceM = new THREE.Mesh(new THREE.CircleGeometry(0.21, 16), whiteboardMat);
      clockFaceM.position.set(mWbX, 3.42, zMin + 0.275);
      etecInsideGroup.add(wbFrameM, wbSurfM, wbTrayM, clockRimM, clockFaceM);

      addRoomWallTV(xCenter - 3.6, 2.42, zMin + 0.24, 0, 1.08);

      // Quadro de avisos + Armário + Lixeira + Ventilador de parede
      const noticeM = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.15, 1.9), whiteboardMat);
      noticeM.position.set(outerX + 0.08, 2.1, zCenter - 1.2);
      const roomCabM = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.95, 1.5), lockerMat);
      roomCabM.position.set(outerX + 0.45, 0.975, zMax - 1.4);
      const trashM = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.48, 8), audFrameMat);
      trashM.position.set(corrX - 0.65, 0.24, zMax - 0.75);
      etecInsideGroup.add(noticeM, roomCabM, trashM);
      addObstacleBox(outerX + 0.45, zMax - 1.4, 0.8, 1.6, etecInsideObstacles);

      // Mesa do Professor completa na frente da Sala Maker
      const mPdX = xCenter - 4.4;
      const mPdZ = zMin + 2.1;
      const mProfTop = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.08, 0.88), deskTopMat);
      mProfTop.position.set(mPdX, 0.78, mPdZ);
      mProfTop.castShadow = true;
      const mProfFront = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.64, 0.07), chairWoodMat);
      mProfFront.position.set(mPdX, 0.41, mPdZ + 0.35);
      [-0.86, 0.86].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.736, 0.76), greenSteelMat);
        leg.position.set(mPdX + lx, 0.368, mPdZ);
        etecInsideGroup.add(leg);
      });
      const mLapB = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.34), audFrameMat);
      mLapB.position.set(mPdX - 0.32, 0.835, mPdZ);
      const mLapT = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.03), pcScreenMat);
      mLapT.position.set(mPdX - 0.32, 0.98, mPdZ + 0.16);
      const mProfChairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.07, 0.5), audBlueMat);
      mProfChairSeat.position.set(mPdX, 0.46, mPdZ - 0.62);
      const mProfChairBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.5, 0.07), audBlueMat);
      mProfChairBack.position.set(mPdX, 0.74, mPdZ - 0.85);
      etecInsideGroup.add(mProfTop, mProfFront, mLapB, mLapT, mProfChairSeat, mProfChairBack);
      addObstacleBox(mPdX, mPdZ, 1.95, 0.95, etecInsideObstacles);

      // Materiais distintos para as mesas e cadeiras modernas da Sala Maker!
      const makerTableTopMat = new THREE.MeshStandardMaterial({
        map: createWoodPlankTexture("#d8b88a", "#b08b57", 2, 1),
        roughness: 0.52,
      });
      const makerLegMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.55, roughness: 0.38 });
      const makerChairColors = [0x0284c7, 0x0f766e, 0xea580c, 0x2563eb];

      const addMakerChair = (cx, cz, rotY, colorHex) => {
        const ch = new THREE.Group();
        ch.position.set(cx, 0, cz);
        ch.rotation.y = rotY;
        const cMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.52 });
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.46), cMat);
        seat.position.y = 0.46;
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.06), cMat);
        back.position.set(0, 0.74, -0.21);
        [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]].forEach(([lx, lz]) => {
          const l = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.02, 0.46, 6), makerLegMat);
          l.position.set(lx, 0.23, lz);
          ch.add(l);
        });
        ch.add(seat, back);
        etecInsideGroup.add(ch);
      };

      // 4 MESAS RETANGULARES GRANDES p/ grupos de 6 alunos (colunas Oeste e Centro com corredores livres de >= 1.4m!)
      [
        [xCenter - 4.6, zMin + 5.6],
        [xCenter + 0.0, zMin + 5.6],
        [xCenter - 4.6, zMin + 9.4],
        [xCenter + 0.0, zMin + 9.4],
      ].forEach(([tx, tz], ti) => {
        const tW = 3.05;
        const tD = 1.15;
        const top = new THREE.Mesh(new THREE.BoxGeometry(tW, 0.08, tD), makerTableTopMat);
        top.position.set(tx, 0.77, tz);
        top.castShadow = true;
        top.receiveShadow = true;
        const frame = new THREE.Mesh(new THREE.BoxGeometry(tW - 0.2, 0.08, tD - 0.2), makerLegMat);
        frame.position.set(tx, 0.7, tz);
        etecInsideGroup.add(top, frame);
        [[-1.35, -0.45], [1.35, -0.45], [-1.35, 0.45], [1.35, 0.45]].forEach(([lx, lz]) => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.08), makerLegMat);
          leg.position.set(tx + lx, 0.36, tz + lz);
          etecInsideGroup.add(leg);
        });
        [-0.96, 0, 0.96].forEach((ox, ci) => {
          const col = makerChairColors[(ti + ci) % makerChairColors.length];
          addMakerChair(tx + ox, tz - 0.78, 0, col);
          addMakerChair(tx + ox, tz + 0.78, Math.PI, col);
        });
        addObstacleBox(tx, tz, tW, tD, etecInsideObstacles, { standableTopY: 0.80, hitHeight: 0.82 });
      });

      // 2 MESAS CIRCULARES GRANDES p/ grupos de 5 alunos na coluna Leste (100% livres das mesas retangulares e da porta!)
      [
        [xCenter + 4.4, zMin + 6.0],
        [xCenter + 4.4, zMin + 9.6],
      ].forEach(([cx, cz], ci) => {
        const rad = 0.9;
        const top = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 0.08, 22), makerTableTopMat);
        top.position.set(cx, 0.77, cz);
        top.castShadow = true;
        top.receiveShadow = true;
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.73, 12), makerLegMat);
        ped.position.set(cx, 0.365, cz);
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.52, 0.05, 16), makerLegMat);
        foot.position.set(cx, 0.025, cz);
        etecInsideGroup.add(top, ped, foot);
        for (let k = 0; k < 5; k++) {
          const ang = (k / 5) * Math.PI * 2 + ci * 0.4;
          const chX = cx + Math.sin(ang) * (rad + 0.3);
          const chZ = cz + Math.cos(ang) * (rad + 0.3);
          addMakerChair(chX, chZ, ang + Math.PI, makerChairColors[(ci + k) % makerChairColors.length]);
        }
        addObstacleBox(cx, cz, rad * 1.9, rad * 1.9, etecInsideObstacles, { standableTopY: 0.80, hitHeight: 0.82 });
      });
      return;
    }

    // ===================== SALA DOS PROFESSORES (MESA DE REUNIÃO, CAFÉ, SOFÁ, ARMÁRIOS & TV!) =====================
    if (customKind === "teachers") {
      const tFloor = new THREE.Mesh(new THREE.PlaneGeometry(roomW - 0.3, zMax - zMin - 0.2), corridorTileMat);
      tFloor.rotation.x = -Math.PI / 2;
      tFloor.position.set(xCenter, 0.014, zCenter);
      etecInsideGroup.add(tFloor);

      // TV + Quadro de avisos na parede Norte
      addRoomWallTV(xCenter - 2.2, 2.45, zMin + 0.24, 0, 1.1);
      const cork = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.3, 0.08), woodTrimMat);
      cork.position.set(xCenter + 2.4, 2.2, zMin + 0.22);
      etecInsideGroup.add(cork);

      // Grande mesa de reuniões central com 8 cadeiras
      const mtX = xCenter - 0.8;
      const mtZ = zCenter + 0.5;
      const meetTop = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.1, 2.0), chairWoodMat);
      meetTop.position.set(mtX, 0.82, mtZ);
      meetTop.castShadow = true;
      [-2.3, 2.3].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.8, 1.6), audFrameMat);
        leg.position.set(mtX + lx, 0.4, mtZ);
        etecInsideGroup.add(leg);
      });
      etecInsideGroup.add(meetTop);
      addObstacleBox(mtX, mtZ, 6.4, 2.2, etecInsideObstacles);

      [-2.2, -0.75, 0.75, 2.2].forEach((cx) => {
        [-1.32, 1.32].forEach((czOff) => {
          const ch = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.46, 0.52), audBlueMat);
          ch.position.set(mtX + cx, 0.23, mtZ + czOff);
          const bk = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.1), audBlueMat);
          bk.position.set(mtX + cx, 0.72, mtZ + czOff + (czOff > 0 ? 0.22 : -0.22));
          etecInsideGroup.add(ch, bk);
        });
      });

      // Cantinho do Café + Armários dos Professores na parede Leste (outerX = +19.95)
      const cofDesk = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.92, 3.6), hallWallMat);
      cofDesk.position.set(outerX - 0.65, 0.46, zMin + 2.8);
      const cofMach = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.52, 0.42), audFrameMat);
      cofMach.position.set(outerX - 0.65, 1.18, zMin + 2.2);
      const cooler = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.05, 0.55), nurseWhiteMat);
      cooler.position.set(outerX - 0.65, 0.525, zMin + 5.2);
      const jug = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 0.55, 10),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.6 })
      );
      jug.position.set(outerX - 0.65, 1.32, zMin + 5.2);
      const tLockers = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.1, 3.6), lockerMat);
      tLockers.position.set(outerX - 0.55, 1.05, zMin + 8.4);
      etecInsideGroup.add(cofDesk, cofMach, cooler, jug, tLockers);
      addObstacleBox(outerX - 0.65, zCenter, 1.15, 9.2, etecInsideObstacles);

      // Sofá confortável no fundo Sul
      const sofa = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.52, 1.05), audBlueMat);
      sofa.position.set(xCenter - 2.2, 0.26, zMax - 0.9);
      const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.68, 0.22), audBlueMat);
      sofaBack.position.set(xCenter - 2.2, 0.72, zMax - 0.45);
      etecInsideGroup.add(sofa, sofaBack);
      addObstacleBox(xCenter - 2.2, zMax - 0.9, 3.5, 1.15, etecInsideObstacles);
      return;
    }

    // ===================== AUDITÓRIO ETECAMP =====================
    if (customKind === "auditorium") {
      const audFloor = new THREE.Mesh(
        new THREE.PlaneGeometry(roomW - 0.3, zMax - zMin - 0.3),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78 })
      );
      audFloor.rotation.x = -Math.PI / 2;
      audFloor.position.set(xCenter, 0.015, zCenter);
      etecInsideGroup.add(audFloor);

      const audWallGreen = new THREE.Mesh(new THREE.PlaneGeometry(roomW - 0.2, 4.8), classGreenWallMat);
      audWallGreen.position.set(xCenter, 2.4, zMin + 0.16);
      etecInsideGroup.add(audWallGreen);

      // Palco de madeira elevado + púlpito + painéis acústicos laterais + TV gigante + caixas de som!
      const audStage = new THREE.Mesh(new THREE.BoxGeometry(roomW - 0.8, 0.26, 2.6), chairWoodMat);
      audStage.position.set(xCenter, 0.13, zMin + 1.45);
      audStage.receiveShadow = true;
      const podium = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.15, 0.65), woodTrimMat);
      podium.position.set(xCenter + 4.4, 0.82, zMin + 2.0);
      [-4.4, 4.4].forEach((px) => {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.2, 0.08), woodTrimMat);
        panel.position.set(xCenter + px, 2.45, zMin + 0.2);
        etecInsideGroup.add(panel);
      });
      etecInsideGroup.add(audStage, podium);

      // TV gigante centralizada + caixas de som
      const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.3, 0.14), audFrameMat);
      tvFrame.position.set(xCenter, 2.55, zMin + 0.26);
      const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 2.02), pcScreenMat);
      tvScreen.position.set(xCenter, 2.55, zMin + 0.34);
      const mediaRack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.56, 0.55), audFrameMat);
      mediaRack.position.set(xCenter, 0.28, zMin + 0.55);
      [-3.1, 3.1].forEach((sx) => {
        const spk = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.45, 0.55), audFrameMat);
        spk.position.set(xCenter + sx, 0.725, zMin + 0.65);
        etecInsideGroup.add(spk);
      });
      etecInsideGroup.add(tvFrame, tvScreen, mediaRack);
      addObstacleBox(xCenter, zMin + 0.55, 6.8, 0.7, etecInsideObstacles);

      const rowZList = [zMin + 4.3, zMin + 6.0, zMin + 7.7, zMin + 9.4];
      [xCenter - 4.0, xCenter + 4.0].forEach((bankX) => {
        rowZList.forEach((rz) => {
          const bank = new THREE.Group();
          bank.position.set(bankX, 0, rz);
          const linkBar = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.09, 0.1), audFrameMat);
          linkBar.position.set(0, 0.35, 0.02);
          bank.add(linkBar);
          [-1.8, 1.8].forEach((lx) => {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.44), audFrameMat);
            leg.position.set(lx, 0.17, 0.02);
            bank.add(leg);
          });
          [-1.65, -0.55, 0.55, 1.65].forEach((sx) => {
            const seat = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.52), audBlueMat);
            seat.position.set(sx, 0.46, 0);
            const back = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.68, 0.1), audBlueMat);
            back.position.set(sx, 0.86, 0.22);
            bank.add(seat, back);
          });
          etecInsideGroup.add(bank);
          addObstacleBox(bankX, rz + 0.02, 4.35, 0.48, etecInsideObstacles, { standableTopY: 0.50, hitHeight: 0.88 });
        });
      });
      return;
    }

    // ===================== SALAS DE AULA & LABORATÓRIOS (COM TV EM TODAS + MAIS CARTEIRAS!) =====================
    const frontGreen = new THREE.Mesh(new THREE.PlaneGeometry(roomW - 0.2, 4.8), classGreenWallMat);
    frontGreen.position.set(xCenter, 2.4, zMin + 0.16);
    etecInsideGroup.add(frontGreen);

    const trimFront = new THREE.Mesh(new THREE.BoxGeometry(roomW - 0.2, 0.13, 0.06), woodTrimMat);
    trimFront.position.set(xCenter, 0.96, zMin + 0.18);
    const trimOuterLen = roomZMax - zMin - 0.4;
    const trimOuter = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.13, trimOuterLen), woodTrimMat);
    trimOuter.position.set(outerX + (isWest ? 0.05 : -0.05), 0.96, roomZCenter);
    const trimBack = new THREE.Mesh(new THREE.BoxGeometry(roomW - 0.2, 0.13, 0.06), woodTrimMat);
    trimBack.position.set(xCenter, 0.96, roomZMax - 0.18);
    etecInsideGroup.add(trimFront, trimOuter, trimBack);

    // Lousa Branca + TV de parede ao lado em TODAS as salas e laboratórios!
    const wbX = xCenter - dir * 1.4;
    const wbFrame = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.55, 0.08), silverMat);
    wbFrame.position.set(wbX, 2.2, zMin + 0.22);
    const wbSurface = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.38), whiteboardMat);
    wbSurface.position.set(wbX, 2.2, zMin + 0.27);
    const wbTray = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.06, 0.14), silverMat);
    wbTray.position.set(wbX, 1.42, zMin + 0.3);
    const wbEraser = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.09), audBlueMat);
    wbEraser.position.set(wbX - 0.85, 1.48, zMin + 0.31);
    const wbPen1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.18, 6), cpsRedMat);
    wbPen1.rotation.z = Math.PI / 2;
    wbPen1.position.set(wbX + 0.25, 1.46, zMin + 0.31);
    const wbPen2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.18, 6), audFrameMat);
    wbPen2.rotation.z = Math.PI / 2;
    wbPen2.position.set(wbX + 0.62, 1.46, zMin + 0.31);
    // Relógio escolar redondo acima da lousa
    const clockRim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 16), audFrameMat);
    clockRim.rotation.x = Math.PI / 2;
    clockRim.position.set(wbX, 3.45, zMin + 0.24);
    const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), whiteboardMat);
    clockFace.position.set(wbX, 3.45, zMin + 0.275);
    etecInsideGroup.add(wbFrame, wbSurface, wbTray, wbEraser, wbPen1, wbPen2, clockRim, clockFace);

    addRoomWallTV(xCenter + dir * 3.6, 2.45, zMin + 0.24, 0, 1.08);

    const noticeBoard = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.15, 1.9), whiteboardMat);
    noticeBoard.position.set(outerX + (isWest ? 0.08 : -0.08), 2.1, zCenter - 1.2);
    etecInsideGroup.add(noticeBoard);

    // Ventilador de parede giratório
    const fanX = outerX + (isWest ? 0.36 : -0.36);
    const fanZ = zMin + 1.25;
    const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.3, 6), silverMat);
    conduit.position.set(fanX, 2.0, fanZ);
    const switchBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 0.14), silverMat);
    switchBox.position.set(fanX, 1.55, fanZ);
    const fanGrate = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 14), orangeGrateMat);
    fanGrate.rotation.z = Math.PI / 2;
    fanGrate.position.set(fanX + (isWest ? 0.18 : -0.18), 3.18, fanZ);
    const fanSpinner = new THREE.Group();
    fanSpinner.position.copy(fanGrate.position);
    for (let b = 0; b < 3; b++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.08), fanBladeMat);
      bl.rotation.x = (b * Math.PI * 2) / 3;
      fanSpinner.add(bl);
    }
    classroomFans.push(fanSpinner);
    etecInsideGroup.add(conduit, switchBox, fanGrate, fanSpinner);

    if (customKind === "chem") {
      // Lab Química ampliado (15.5m x 14m): Bancada NPK do Kaio + 2 bancadas de alunos + capela + armário reagentes
      const reagentCab = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 0.75), labGranite);
      reagentCab.position.set(xCenter - dir * 3.0, 1.1, roomZMax - 0.72);
      etecInsideGroup.add(reagentCab);
      addObstacleBox(xCenter - dir * 3.0, roomZMax - 0.72, 3.3, 0.85, etecInsideObstacles);

      // Bancada Química NPK interativa em (-15.2, 0, 3.0)!
      const benchX = -15.2;
      const benchZ = 3.0;
      const chemBench = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.02, 1.4), labGranite);
      chemBench.position.set(benchX, 0.51, benchZ);
      etecInsideGroup.add(chemBench);
      addObstacleBox(benchX, benchZ, 4.9, 1.5, etecInsideObstacles);
      [
        [benchX - 1.6, 0x38bdf8],
        [benchX - 0.8, 0x4ade80],
        [benchX, 0xec4899],
        [benchX + 0.8, 0xa855f7],
        [benchX + 1.6, 0xfacc15],
      ].forEach(([fx, col]) => {
        const flask = new THREE.Mesh(
          new THREE.CylinderGeometry(0.1, 0.18, 0.44, 10),
          new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35 })
        );
        flask.position.set(fx, 1.24, benchZ);
        etecInsideGroup.add(flask);
      });

      // 2 bancadas extras de laboratório p/ os alunos de Química
      [7.4, 10.6].forEach((lz) => {
        const stuBench = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.94, 1.3), labGranite);
        stuBench.position.set(xCenter, 0.47, lz);
        etecInsideGroup.add(stuBench);
        addObstacleBox(xCenter, lz, 6.5, 1.4, etecInsideObstacles);
      });
      return;
    }

    if (customKind === "nurse") {
      // Lab Enfermagem ampliado: 2 macas hospitalares (principal em -11.2, 0, 27.4), armários médicos e mesa de triagem
      const bedX = -11.2;
      const bedZ = zCenter + 2.4; // 27.4
      [bedX, bedX - 4.4].forEach((bx, bi) => {
        const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.72, 1.05), silverMat);
        bedFrame.position.set(bx, 0.36, bedZ);
        const bedSheet = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.2, 0.96), nurseWhiteMat);
        bedSheet.position.set(bx, 0.8, bedZ);
        const bedPillow = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.72), nurseMintMat);
        bedPillow.position.set(bx + 0.72, 0.94, bedZ);
        etecInsideGroup.add(bedFrame, bedSheet, bedPillow);
        addObstacleBox(bx, bedZ, 2.3, 1.15, etecInsideObstacles);
        if (bi === 0) {
          // Biombo hospitalar entre as macas
          const screen = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.9, 1.6), nurseMintMat);
          screen.position.set(bx - 2.2, 0.95, bedZ);
          etecInsideGroup.add(screen);
        }
      });

      const medCab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.2, 0.7), nurseWhiteMat);
      medCab.position.set(outerX + 1.2, 1.1, zCenter - 2.0);
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.56, 0.05), nurseMintMat);
      crossV.position.set(outerX + 1.2, 1.55, zCenter - 1.62);
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.05), nurseMintMat);
      crossH.position.set(outerX + 1.2, 1.55, zCenter - 1.62);
      const triageDesk = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.85, 1.05), nurseWhiteMat);
      triageDesk.position.set(xCenter + 1.6, 0.425, zCenter - 2.0);
      etecInsideGroup.add(medCab, crossV, crossH, triageDesk);
      addObstacleBox(outerX + 1.2, zCenter - 2.0, 1.7, 0.8, etecInsideObstacles);
      addObstacleBox(xCenter + 1.6, zCenter - 2.0, 2.9, 1.15, etecInsideObstacles);
      return;
    }

    // Mesa do Professor detalhada (tampo, painel frontal, laptop, pilha de livros & cadeira!)
    const pdX = xCenter + dir * 4.6;
    const pdZ = zMin + 2.4;
    const profDeskTop = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.08, 0.88), deskTopMat);
    profDeskTop.position.set(pdX, 0.78, pdZ);
    profDeskTop.castShadow = true;
    const profDeskFront = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.64, 0.07), chairWoodMat);
    profDeskFront.position.set(pdX, 0.41, pdZ + 0.35);
    [-0.86, 0.86].forEach((lx) => {
      const pLeg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.736, 0.76), greenSteelMat);
      pLeg.position.set(pdX + lx, 0.368, pdZ);
      etecInsideGroup.add(pLeg);
    });
    const pLapBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.34), audFrameMat);
    pLapBase.position.set(pdX - 0.35, 0.839, pdZ);
    const pLapTop = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.03), pcScreenMat);
    pLapTop.position.set(pdX - 0.35, 0.988, pdZ + 0.16);
    const pBook = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.24), cpsRedMat);
    pBook.position.set(pdX + 0.48, 0.874, pdZ - 0.08);
    const pChairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.07, 0.5), audBlueMat);
    pChairSeat.position.set(pdX, 0.46, pdZ - 0.62);
    const pChairBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.5, 0.07), audBlueMat);
    pChairBack.position.set(pdX, 0.74, pdZ - 0.85);
    etecInsideGroup.add(profDeskTop, profDeskFront, pLapBase, pLapTop, pBook, pChairSeat, pChairBack);
    const roomCab = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.95, 1.5), lockerMat);
    roomCab.position.set(outerX + (isWest ? 0.45 : -0.45), 0.975, zMax - 1.4);
    const trashBin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.48, 8), audFrameMat);
    trashBin.position.set(corrX + (isWest ? -0.65 : 0.65), 0.24, zMax - 0.75);
    etecInsideGroup.add(roomCab, trashBin);
    addObstacleBox(xCenter + dir * 4.6, zMin + 2.4, 1.95, 0.95, etecInsideObstacles);
    addObstacleBox(outerX + (isWest ? 0.45 : -0.45), zMax - 1.4, 0.8, 1.6, etecInsideObstacles);

    const colOffsets = [-4.5, -1.5, 1.5, 4.5];
    const rowZ = [zMin + 4.7, zMin + 7.2, zMin + 9.7];
    colOffsets.forEach((ox) => {
      rowZ.forEach((rz) => {
        createPhotoDeskAndChair(xCenter + ox, rz, isComputerLab);
      });
    });
  }

  // ===================== ALA ESQUERDA (OESTE — 8 SETORES!) =====================
  buildPhotoRoom({ side: "west", bandIndex: 0, code: "LAB. INFO 24", subtitle: "B****** & T*******", isComputerLab: true });
  buildPhotoRoom({ side: "west", bandIndex: 1, code: "LAB. INFO 15", subtitle: "Informática • PCs", isComputerLab: true });
  buildPhotoRoom({ side: "west", bandIndex: 2, code: "LAB. INFO 7", subtitle: "Informática • Redes", isComputerLab: true });
  buildPhotoRoom({ side: "west", bandIndex: 3, code: "LAB. QUÍMICA", subtitle: "Kaio Wendell • Adubo", customKind: "chem" });
  buildPhotoRoom({ side: "west", bandIndex: 4, code: "LAB. ENFERMAGEM", subtitle: "Saúde & Curativos", customKind: "nurse" });
  buildPhotoRoom({ side: "west", bandIndex: 5, code: "AUDITÓRIO ETECAMP", subtitle: "TV & Apresentações", customKind: "auditorium" });
  buildPhotoRoom({ side: "west", bandIndex: 6, code: "SALA MAKER", subtitle: "Sala de Estudo • Mesas", customKind: "maker" });
  buildPhotoRoom({ side: "west", bandIndex: 7, code: "REFEITÓRIO ETECAMP", subtitle: "Merenda Escolar (Seg–Sex)", customKind: "refeitorio" });

  // ===================== ALA DIREITA (LESTE — 8 SETORES!) =====================
  buildPhotoRoom({ side: "east", bandIndex: 0, code: "SALA 3AI", subtitle: "Milton, Pão, PDF & Muzz" });
  buildPhotoRoom({ side: "east", bandIndex: 1, code: "SALA 2AI", subtitle: "Ensino Médio + Info" });
  buildPhotoRoom({ side: "east", bandIndex: 2, code: "SALA 1AI", subtitle: "Félix • Missões PAC" });
  buildPhotoRoom({ side: "east", bandIndex: 3, code: "BANHEIROS F/M", subtitle: "Bebedouros & Pias", customKind: "open_restrooms" });
  buildPhotoRoom({ side: "east", bandIndex: 4, code: "SALA 3A", subtitle: "3º Ano A • ETECAMP" });
  buildPhotoRoom({ side: "east", bandIndex: 5, code: "SALA 2A", subtitle: "2º Ano A • ETECAMP" });
  buildPhotoRoom({ side: "east", bandIndex: 6, code: "SALA 1A", subtitle: "1º Ano A • ETECAMP" });
  buildPhotoRoom({ side: "east", bandIndex: 7, code: "SALA DOS PROFESSORES", subtitle: "Reuniões & Café", customKind: "teachers" });

  flushInstancedDesks();

  // Mobiliário do Corredor Principal & Horizontal (armários, bancos e plantas!)
  addCorridorLockerBank(-4.5, -17.0, 6);
  addCorridorLockerBank(-4.5, 25.5, 6);
  addCorridorLockerBank(-4.5, 37.5, 6);
  addCorridorLockerBank(-4.5, 49.5, 6);
  addCorridorLockerBank(4.5, 25.5, 6);
  addCorridorLockerBank(4.5, 37.5, 6);
  addCorridorLockerBank(4.5, 49.5, 6);
  // Armários em (4.5, 61.5) removidos para liberar 100% a Saída do Estacionamento!

  addCorridorBench(-3.6, -5.0, Math.PI / 2);
  addCorridorBench(3.6, -5.0, Math.PI / 2);
  addCorridorBench(-12.0, 14.6, 0);
  addCorridorBench(12.0, 14.6, 0);
  // Entradas de todas as salas 100% livres (plantas removidas das portas!)


  // ===================== 2 EXTINTORES DE INCÊNDIO NO CORREDOR + FOGO DO LAB 15 + NPC LUCIA (FATEC!) =====================
  {
    const extRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.35, roughness: 0.32 });
    const extDarkMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65 });
    const extBrassMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.78, roughness: 0.25 });
    const extWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
    const extSignTex = createWoodSignTexture("EXTINTOR", "INCÊNDIO", "#b91c1c", "#ffffff");

    const addWallExtinguisher = (wx, wz, rotY, label) => {
      const holder = new THREE.Group();
      holder.position.set(wx, 0, wz);
      holder.rotation.y = rotY;

      // Placa vermelha de sinalização na parede + suporte metálico
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.34, 0.04),
        new THREE.MeshBasicMaterial({ map: extSignTex })
      );
      sign.position.set(0, 1.98, 0.03);
      const backPlate = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.92, 0.05), extRedMat);
      backPlate.position.set(0, 1.05, 0.03);
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.28), extDarkMat);
      shelf.position.set(0, 0.58, 0.15);
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.26), extDarkMat);
      strap.position.set(0, 1.12, 0.14);
      holder.add(sign, backPlate, shelf, strap);

      // Cilindro removível do extintor
      const cylGrp = new THREE.Group();
      cylGrp.position.set(0, 0.62, 0.17);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.12, 0.58, 12), extRedMat);
      body.position.y = 0.29;
      body.castShadow = true;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 8), extRedMat);
      dome.scale.set(1, 0.6, 1);
      dome.position.y = 0.58;
      const lbl = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.22, 0.24), extWhiteMat);
      lbl.position.y = 0.3;
      const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.042, 0.09, 8), extBrassMat);
      valve.position.y = 0.67;
      const lever = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.03, 0.18), extDarkMat);
      lever.position.set(0, 0.73, 0.04);
      lever.rotation.x = -0.25;
      const hose = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 6), extDarkMat);
      hose.position.set(0.13, 0.42, 0.02);
      hose.rotation.z = -0.14;
      const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.12, 8), extDarkMat);
      nozzle.rotation.x = Math.PI;
      nozzle.position.set(0.16, 0.18, 0.02);
      cylGrp.add(body, dome, lbl, valve, lever, hose, nozzle);
      holder.add(cylGrp);

      etecInsideGroup.add(holder);
      etecExtinguishers.push({
        label,
        pos: new THREE.Vector3(wx, 0, wz),
        holder,
        cylGrp,
        taken: false,
      });
    };

    // 2 Extintores no corredor principal (1 em frente ao Lab 15 na parede Leste, 1 perto do cruzamento/Química na parede Oeste!)
    addWallExtinguisher(4.36, -17.5, -Math.PI / 2, "Extintor Norte (Corredor Lab. 15)");
    addWallExtinguisher(-4.36, 8.5, Math.PI / 2, "Extintor Sul (Corredor Central)");

    // === SISTEMA DE INCÊNDIO 3D DO LABORATÓRIO 15 (5 FOCOS ANIMADOS + FUMAÇA + LUZ ALARANJADA) ===
    lab15FireGroup = new THREE.Group();
    lab15FireGroup.visible = false;
    const fRedMat = new THREE.MeshBasicMaterial({ color: 0xdc2626, transparent: true, opacity: 0.85 });
    const fOrangeMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.92 });
    const fYellowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.96 });
    const fSmokeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, transparent: true, opacity: 0.55, roughness: 1 });
    const fEmberMat = new THREE.MeshBasicMaterial({ color: 0xea580c });

    const fireCoords = [
      [-7.75, 0.88, -19.3],
      [-10.75, 0.88, -16.8],
      [-13.75, 0.88, -16.8],
      [-10.75, 0.88, -14.3],
      [-13.75, 0.88, -19.3],
    ];
    fireCoords.forEach(([fx, fy, fz], idx) => {
      const spotGrp = new THREE.Group();
      spotGrp.position.set(fx, fy, fz);

      const ember = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.08, 8), fEmberMat);
      ember.position.y = 0.04;
      const outerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.38, 7), fRedMat);
      outerFlame.position.y = 0.68;
      const midFlame = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.05, 7), fOrangeMat);
      midFlame.position.set(0.05, 0.54, -0.04);
      const innerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.68, 6), fYellowMat);
      innerFlame.position.set(-0.04, 0.36, 0.04);

      const smokePuffs = [];
      for (let sp = 0; sp < 3; sp++) {
        const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 + sp * 0.06, 0), fSmokeMat);
        puff.position.set((sp - 1) * 0.14, 1.15 + sp * 0.55, ((sp % 2) - 0.5) * 0.14);
        spotGrp.add(puff);
        smokePuffs.push(puff);
      }

      spotGrp.add(ember, outerFlame, midFlame, innerFlame);
      lab15FireGroup.add(spotGrp);
      lab15FireSpots.push({
        id: idx,
        pos: new THREE.Vector3(fx, fy, fz),
        group: spotGrp,
        outerFlame,
        midFlame,
        innerFlame,
        smokePuffs,
        hp: 0,
        maxHp: 100,
      });
    });

    lab15FireLight = new THREE.PointLight(0xff6b1a, 0, 18.0);
    lab15FireLight.position.set(-11.0, 2.8, -17.0);
    lab15FireGroup.add(lab15FireLight);
    etecInsideGroup.add(lab15FireGroup);

    // === NPC LUCIA (SENHORA DE MEIA IDADE, CABELO BOB PRETO PINTADO, VESTIDO VERMELHO, ÓCULOS ARREDONDADO, OLHOS MARROM!) ===
    const lGrp = new THREE.Group();
    const lSkin = new THREE.MeshStandardMaterial({ color: 0xdfb08c, roughness: 0.62 });
    const lSkinShade = new THREE.MeshStandardMaterial({ color: 0xc9926b, roughness: 0.7 });
    const lHair = new THREE.MeshStandardMaterial({ color: 0x101116, roughness: 0.32, metalness: 0.08 }); // Preto pintado brilhante!
    const lDress = new THREE.MeshStandardMaterial({ color: 0xc81e1e, roughness: 0.68 }); // Vestido vermelho!
    const lDressDark = new THREE.MeshStandardMaterial({ color: 0x881313, roughness: 0.72 });
    const lShoe = new THREE.MeshStandardMaterial({ color: 0x27201e, roughness: 0.45 });
    const lGlassFrame = new THREE.MeshStandardMaterial({ color: 0x3f2e22, metalness: 0.45, roughness: 0.35 });
    const lGlassLens = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.32, metalness: 0.25, roughness: 0.12 });
    const lEyeWhite = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const lEyeBrown = new THREE.MeshBasicMaterial({ color: 0x5c3317 }); // Olhos marrom!
    const lSmileMat = new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.5 });
    const lPearlMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.35, metalness: 0.2 });

    // Vestido vermelho (corpete + cinto + saia evasê rodada!)
    const lBodice = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.88, 0.42), lDress);
    lBodice.position.y = 1.44;
    lBodice.castShadow = true;
    const lBelt = new THREE.Mesh(new THREE.BoxGeometry(0.79, 0.1, 0.45), lDressDark);
    lBelt.position.y = 1.02;
    const lSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.56, 0.76, 12), lDress);
    lSkirt.scale.set(1.08, 1, 0.72);
    lSkirt.position.y = 0.64;
    lSkirt.castShadow = true;
    const lSkirtHem = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.57, 0.07, 12), lDressDark);
    lSkirtHem.scale.set(1.08, 1, 0.72);
    lSkirtHem.position.y = 0.28;
    // Colar de pérolas discreto no decote
    for (let p = -2; p <= 2; p++) {
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), lPearlMat);
      pearl.position.set(p * 0.075, 1.82 - Math.abs(p) * 0.015, 0.22);
      lGrp.add(pearl);
    }
    lGrp.add(lBodice, lBelt, lSkirt, lSkirtHem);

    // Cabeça articulada + Cabelo Bob Preto Pintado + Olhos Marrom + Óculos Arredondado!
    const lHeadGrp = new THREE.Group();
    lHeadGrp.position.set(0, 2.26, 0);
    const lNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.18, 8), lSkinShade);
    lNeck.position.y = -0.34;
    const lHead = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.58, 0.56), lSkin);
    lHead.castShadow = true;

    // Cabelo Bob Preto (coroa arredondada + mechas laterais até o queixo curvadas p/ dentro + nuca cheia + franja!)
    const bobTop = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.18, 0.66), lHair);
    bobTop.position.set(0, 0.28, -0.02);
    const bobCrown = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), lHair);
    bobCrown.scale.set(1.02, 0.55, 1.02);
    bobCrown.position.set(0, 0.3, -0.02);
    const bobBack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.66, 0.18), lHair);
    bobBack.position.set(0, -0.02, -0.28);
    const bobLeft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 0.52), lHair);
    bobLeft.position.set(-0.33, -0.02, -0.04);
    bobLeft.rotation.z = -0.08;
    const bobRight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 0.52), lHair);
    bobRight.position.set(0.33, -0.02, -0.04);
    bobRight.rotation.z = 0.08;
    const bobBangs = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.11, 0.08), lHair);
    bobBangs.position.set(0, 0.24, 0.27);
    lHeadGrp.add(lNeck, lHead, bobTop, bobCrown, bobBack, bobLeft, bobRight, bobBangs);

    // Olhos Marrom + Sobrancelhas + Óculos Arredondado (Torus!) + Sorriso simpático
    [-0.13, 0.13].forEach((ex) => {
      const sclera = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.015), lEyeWhite);
      sclera.position.set(ex, 0.03, 0.285);
      const iris = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.064, 0.016), lEyeBrown);
      iris.position.set(ex, 0.03, 0.293);
      const shine = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.014), lEyeWhite);
      shine.position.set(ex + 0.016, 0.048, 0.3);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.024, 0.016), lHair);
      brow.position.set(ex, 0.11, 0.288);
      // Aro circular dos óculos arredondados!
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.013, 7, 16), lGlassFrame);
      rim.position.set(ex, 0.03, 0.315);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.078, 14), lGlassLens);
      lens.position.set(ex, 0.03, 0.312);
      lHeadGrp.add(sclera, iris, shine, brow, rim, lens);
    });
    const gBridge = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.016, 0.016), lGlassFrame);
    gBridge.position.set(0, 0.04, 0.315);
    [-0.28, 0.28].forEach((tx) => {
      const temple = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, 0.32), lGlassFrame);
      temple.position.set(tx, 0.04, 0.16);
      lHeadGrp.add(temple);
    });
    const lNose = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.07, 0.04), lSkinShade);
    lNose.position.set(0, -0.04, 0.295);
    const lSmile = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.034, 0.018), lSmileMat);
    lSmile.position.set(0, -0.145, 0.286);
    lHeadGrp.add(gBridge, lNose, lSmile);
    lGrp.add(lHeadGrp);

    // Braços articulados (com o Cartão de Visita da FATEC na mão direita!)
    const makeLuciaArm = (sx) => {
      const ag = new THREE.Group();
      ag.position.set(sx * 0.49, 1.78, 0);
      const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.32, 0.24), lDress);
      sleeve.position.y = -0.15;
      sleeve.castShadow = true;
      const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.44, 0.18), lSkin);
      forearm.position.y = -0.49;
      forearm.castShadow = true;
      ag.add(sleeve, forearm);
      lGrp.add(ag);
      return ag;
    };
    const lLArm = makeLuciaArm(-1);
    const lRArm = makeLuciaArm(1);

    // Cartão de Visita da FATEC na mão direita da Lucia!
    const handCard = new THREE.Group();
    handCard.position.set(0, -0.7, 0.12);
    handCard.rotation.x = Math.PI / 2 - 0.35;
    const hcBg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.13, 0.012), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }));
    const hcRed = new THREE.Mesh(new THREE.BoxGeometry(0.224, 0.036, 0.015), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.4 }));
    hcRed.position.y = 0.046;
    const hcLine = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.014, 0.015), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    handCard.add(hcBg, hcRed, hcLine);
    handCard.visible = false;
    lRArm.add(handCard);

    // Pernas articuladas sob a saia + sapatos
    const makeLuciaLeg = (sx) => {
      const lg = new THREE.Group();
      lg.position.set(sx * 0.16, 0.56, 0);
      const calf = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.16), lSkin);
      calf.position.y = -0.22;
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.12, 0.29), lShoe);
      shoe.position.set(0, -0.48, 0.05);
      lg.add(calf, shoe);
      lGrp.add(lg);
      return lg;
    };
    const lLLeg = makeLuciaLeg(-1);
    const lRLeg = makeLuciaLeg(1);

    // Placa de nome acima da Lucia
    const lTagTex = createWoodSignTexture("LUCIA", "FATEC", "#991b1b", "#fef08a");
    const lTag = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.42), new THREE.MeshBasicMaterial({ map: lTagTex, side: THREE.DoubleSide }));
    lTag.position.set(0, 2.95, 0);
    lGrp.add(lTag);

    lGrp.position.set(-2.0, 0, -21.6);
    lGrp.visible = false;
    etecInsideGroup.add(lGrp);

    // Cartão voador animado que sai da mão da Lucia direto para o jogador!
    luciaFlyingCard = handCard.clone();
    luciaFlyingCard.visible = false;
    etecInsideGroup.add(luciaFlyingCard);

    luciaEntity = {
      mesh: lGrp,
      headGroup: lHeadGrp,
      lArm: lLArm,
      rArm: lRArm,
      lLeg: lLLeg,
      rLeg: lRLeg,
      handCard,
      tag: lTag,
      waypoints: [],
      flyStart: new THREE.Vector3(),
      flyT: 0,
      flying: false,
    };
  }

  // ===================== PORTAS DE ENTRADA E SAÍDA 3D DENTRO DA ESCOLA (FRENTE, FUNDOS & ESTACIONAMENTO!) =====================
  {
    const exFrameMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.35 });
    const exGlassMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.55, metalness: 0.25, roughness: 0.15 });
    const exPushBarMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.4, roughness: 0.35 });

    const addSchoolExitDoor = ({ x, z, rotY, width = 3.4, height = 3.4, leafMat = blueDoorMat, signText = "SAÍDA", signBg = "#14532d" }) => {
      const dg = new THREE.Group();
      dg.position.set(x, 0, z);
      dg.rotation.y = rotY;

      // Batente metálico externo (laterais + travessa superior)
      const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.16, height, 0.22), exFrameMat);
      jambL.position.set(-width * 0.5, height * 0.5, 0);
      const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.16, height, 0.22), exFrameMat);
      jambR.position.set(width * 0.5, height * 0.5, 0);
      const header = new THREE.Mesh(new THREE.BoxGeometry(width + 0.16, 0.16, 0.24), exFrameMat);
      header.position.set(0, height, 0);
      // Bandeira de vidro superior
      const transom = new THREE.Mesh(new THREE.BoxGeometry(width - 0.16, 0.46, 0.12), exGlassMat);
      transom.position.set(0, height - 0.31, 0);
      const transomBar = new THREE.Mesh(new THREE.BoxGeometry(width - 0.1, 0.08, 0.18), exFrameMat);
      transomBar.position.set(0, height - 0.56, 0);
      dg.add(jambL, jambR, header, transom, transomBar);

      // Duas folhas de porta com vidro, rodapé de aço e barra antipânico branca!
      const leafW = (width - 0.28) * 0.5;
      const leafH = height - 0.6;
      [-1, 1].forEach((side) => {
        const lx = side * (leafW * 0.5 + 0.03);
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, leafH, 0.1), leafMat);
        leaf.position.set(lx, leafH * 0.5, 0.02);
        const glass = new THREE.Mesh(new THREE.BoxGeometry(leafW * 0.64, leafH * 0.48, 0.12), exGlassMat);
        glass.position.set(lx, leafH * 0.65, 0.02);
        const kick = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.04, 0.26, 0.12), silverMat);
        kick.position.set(lx, 0.14, 0.02);
        const bar = new THREE.Mesh(new THREE.BoxGeometry(leafW * 0.72, 0.08, 0.1), exPushBarMat);
        bar.position.set(lx, 1.18, 0.1);
        dg.add(leaf, glass, kick, bar);
      });

      // Placa luminosa de SAÍDA acima da porta
      const exitSign = new THREE.Mesh(
        new THREE.BoxGeometry(Math.min(width * 0.78, 2.6), 0.44, 0.1),
        new THREE.MeshBasicMaterial({ map: createWoodSignTexture(signText, "", signBg, "#ffffff") })
      );
      exitSign.position.set(0, height + 0.38, 0.06);
      dg.add(exitSign);

      etecInsideGroup.add(dg);
    };

    // 1) Porta Dupla da Entrada / Saída Principal (Frente: z = 65.98, virada p/ Norte -Z)
    addSchoolExitDoor({ x: 0, z: 65.98, rotY: Math.PI, width: 3.6, signText: "ENTRADA / SAÍDA", signBg: "#991b1b" });
    // 2) Porta Dupla da Saída dos Fundos (z = -35.98, virada p/ Sul +Z)
    addSchoolExitDoor({ x: 0, z: -35.98, rotY: 0, width: 3.6, signText: "SAÍDA • FUNDOS", signBg: "#1e3a8a" });
    // 3) Porta Lateral da Saída do Estacionamento (x = 4.35, z = 62.2, virada p/ Oeste -X — 100% livre de armários!)
    addSchoolExitDoor({ x: 4.35, z: 62.2, rotY: -Math.PI / 2, width: 2.4, signText: "ESTACIONAMENTO", signBg: "#0f766e" });
  }

  // Tapetes das 3 saídas
  const exitMat = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.05, 1.4),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.85 })
  );
  exitMat.position.set(0, 0.025, 64.4);
  etecInsideGroup.add(exitMat);

  const exitBackMat = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.05, 1.4),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.85 })
  );
  exitBackMat.position.set(0, 0.025, -34.4);
  etecInsideGroup.add(exitBackMat);

  const exitParkMat = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.05, 2.2),
    new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.85 })
  );
  exitParkMat.position.set(3.85, 0.025, 62.2);
  etecInsideGroup.add(exitParkMat);

  // ===================== TODOS OS NPCs DA ETECAMP NAS SUAS SALAS EXPANDIDAS =====================
  const npcSpecs = [
    {
      id: "milton",
      name: "Presidente Milton",
      roleSub: "Representante 3AI • Ordem dos Atômicos",
      pos: new THREE.Vector3(13.9, 0, -33.6), // Mais para a direita na frente da Sala 3AI representando!
      yaw: 0,
      skinColor: 0x4b2c1a,  // Pele negra
      eyeColor: 0x0f0d0c,   // Olhos escuros
      shirtColor: 0x18181b,
      pantsColor: 0x1d4ed8, // Calça jeans
      shoeColor: 0x111827,  // Tênis Puma preto com faixa branca
      hairStyle: "crespo",  // Cabelo crespo
      hairColor: 0x111010,
      etecShirt: true,
      pumaShoes: true,
    },
    {
      id: "pdf",
      name: "PDF",
      roleSub: "Sala 3AI • Doces & Desafio 5 Lutas",
      pos: new THREE.Vector3(11.3, 0, -33.6), // Bem espaçado entre Pão e Presidente Milton!
      yaw: 0,
      skinColor: 0xdca580,
      shirtColor: 0x111214, // Camisa preta
      pantsColor: 0x4b5338, // Calça cargo
      shoeColor: 0x111111,  // Sapato preto
      hairStyle: "curly_middle_part", // Cabelo enrolado dividido ao meio na testa
      hairColor: 0x1a1512,
      smallMustache: true,
      athleticBody: true,
      cargoPants: true,
    },
    {
      id: "pao",
      name: "Pão",
      roleSub: "Sala 3AI • Missões",
      pos: new THREE.Vector3(8.8, 0, -33.6), // Bem espaçado ao lado do PDF!
      yaw: 0,
      skinColor: 0x8d5524,
      shirtColor: 0x18181b,
      pantsColor: 0x1d4ed8,
      shoeColor: 0xf8fafc,
      hairStyle: "short",
      hairColor: 0x171717,
      squareGlasses: true,
      etecShirt: true,
      smallMustache: true,
    },
    {
      id: "muzzonline",
      name: "Muzzonline",
      roleSub: "Sala 3AI • +Insanidade",
      pos: new THREE.Vector3(17.9, 0, -30.0), // Do lado da janela (parede Leste da Sala 3AI)!
      yaw: -Math.PI * 0.45,
      skinColor: 0xf3d2b8,
      shirtColor: 0x9ca3af,
      pantsColor: 0x4b5563,
      shoeColor: 0xdc2626,
      hairStyle: "messy",
      hairColor: 0x261c15,
      redGlasses: true,
      hoodie: true,
      acne: true,
    },
    {
      id: "capitao_patria",
      name: "Capitão Pátria",
      roleSub: "Sala 3AI • Compra Leite",
      pos: new THREE.Vector3(5.4, 0, -31.4), // Do lado da porta da Sala 3AI (espaçado do LeBranco)!
      yaw: Math.PI * 0.45,
      skinColor: 0x9c6b49,  // Pele um pouquinho morena (menos que Milton)
      eyeColor: 0x0f0d0c,   // Olhos escuros
      shirtColor: 0x18181b,
      pantsColor: 0x111214, // Calça preta
      shoeColor: 0x111214,  // Sapato vermelho e preto
      hairStyle: "curly_short", // Cabelo encaracolado
      hairColor: 0x181412,
      etecShirt: true,
      roundBlackGlasses: true,
      redBlackShoes: true,
    },
    {
      id: "lebranco",
      name: "LeBranco",
      roleSub: "Sala 3AI • Basquete & Frank Ocean",
      pos: new THREE.Vector3(5.4, 0, -28.6), // Do lado da porta da Sala 3AI (bem espaçado do Capitão Pátria)!
      yaw: Math.PI * 0.45,
      skinColor: 0xf5d6bd,  // Pele branca
      eyeColor: 0x4b3621,
      shirtColor: 0xf8fafc, // Camisa branca
      pantsColor: 0x60a5fa, // Calça jeans clara
      shoeColor: 0x111827,  // Tênis preto
      hairStyle: "parted_blonde", // Cabelo marrom bem claro / quase loiro bem dividido
      hairColor: 0xc29b61,
      heightScale: 1.07,    // Um pouquinho mais alto que os outros!
    },
    {
      id: "felix",
      name: "Félix",
      roleSub: "Sala 1AI • Missões PAC",
      pos: new THREE.Vector3(11.8, 0, -9.2), // Sala 1AI (East Band 2)
      yaw: -0.1,
      skinColor: 0xf3d2b8,
      shirtColor: 0x111827,
      pantsColor: 0x1e293b,
      shoeColor: 0x27272a,
      hairStyle: "curly_big",
      hairColor: 0x1c140d,
      metalRectGlasses: true,
    },
    {
      id: "kaio",
      name: "Kaio Wendell",
      roleSub: "Lab Química • Adubo",
      pos: new THREE.Vector3(-9.5, 0, 3.2), // Lab Química (West Band 3)
      yaw: 0.3,
      skinColor: 0xf3d2b8,
      shirtColor: 0x1e293b,
      pantsColor: 0x334155,
      shoeColor: 0x09090b,
      hairStyle: "sparse",
      hairColor: 0x292524,
      trenchCoat: true,
    },
    {
      id: "b_lab24",
      name: "B******",
      roleSub: "Lab Info 24 • +Insanidade",
      pos: new THREE.Vector3(-9.5, 0, -33.2), // Lab Info 24 (West Band 0)
      yaw: 0.2,
      skinColor: 0xf6dac4,
      shirtColor: 0x4338ca,
      pantsColor: 0x1e293b,
      shoeColor: 0x18181b,
      hairStyle: "wavy_medium",
      hairColor: 0x3b2417,
      squareGlasses: true,
      slimBody: true,
      bigHead: true,
    },
    {
      id: "t_lab24",
      name: "T*******",
      roleSub: "Lab Info 24 • +Insanidade",
      pos: new THREE.Vector3(-15.0, 0, -33.2), // Lab Info 24 (West Band 0)
      yaw: 0.35,
      skinColor: 0x9c6438,
      shirtColor: 0xbe123c,
      pantsColor: 0x1d4ed8,
      shoeColor: 0x27272a,
      hairStyle: "curly_long",
      hairColor: 0x1a120d,
      slimBody: true,
      bigHead: true,
    },
    {
      id: "marcelo",
      name: "Marcelo",
      roleSub: "Professor • Vaselina & Onças",
      pos: new THREE.Vector3(2.0, 0, 21.5), // Corredor Principal da ETECAMP
      yaw: -0.15,
      skinColor: 0xdca580,
      shirtColor: 0x94a3b8,
      pantsColor: 0x2563eb,
      shoeColor: 0x3b2618,
      hairStyle: "middle_aged",
      hairColor: 0x6b7280,
      squareGlasses: true,
      teacherShirt: true,
    },
    {
      id: "ph",
      name: "PH",
      roleSub: "Fundos ETEC • Escopeta & Balas",
      pos: new THREE.Vector3(-2.6, 0, -29.2), // Parte de trás dentro da ETECAMP!
      yaw: 0.42,
      skinColor: 0xe6bc98,
      shirtColor: 0x111214,
      pantsColor: 0x254b80,
      shoeColor: 0xdc2626,
      hairStyle: "short",
      hairColor: 0x111111,
      growthJacket: true,
      pabloMustache: true,
      athleticBody: true,
    },
  ];

  npcSpecs.forEach((spec) => {
    const mesh = createNpcModel(spec);
    mesh.position.copy(spec.pos);
    mesh.rotation.y = spec.yaw;
    etecInsideGroup.add(mesh);
    addObstacleBox(spec.pos.x, spec.pos.z, 1.15, 1.15, etecInsideObstacles);
    etecNpcs.push({ id: spec.id, name: spec.name, pos: spec.pos, mesh });
  });
}
buildEtecInside();

// Rain Particle System via THREE.InstancedMesh (200 gotas em 1 único draw call!)
function buildRainSystem() {
  const count = 200;
  const dropGeo = new THREE.BoxGeometry(0.04, 0.7, 0.04);
  const dropMat = new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.55 });
  rainInstancedMesh = new THREE.InstancedMesh(dropGeo, dropMat, count);
  rainInstancedMesh.frustumCulled = false;
  for (let i = 0; i < count; i++) {
    const d = {
      x: (Math.random() - 0.5) * 44,
      y: Math.random() * 20 + 1,
      z: (Math.random() - 0.5) * 44,
    };
    rainDrops.push(d);
    _rainDummy.position.set(d.x, d.y, d.z);
    _rainDummy.updateMatrix();
    rainInstancedMesh.setMatrixAt(i, _rainDummy.matrix);
  }
  rainInstancedMesh.instanceMatrix.needsUpdate = true;
  rainGroup.add(rainInstancedMesh);
}
buildRainSystem();

