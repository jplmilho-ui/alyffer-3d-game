// ============================================================================
// GRANDE ARENA PVP DO MACHO 3D (76m x 76m) — COLISEU RURAL DIVERSIFICADO
// - Palco central elevado com 4 rampas caminháveis
// - 4 zonas táticas: Forte de Madeira (N), Curral/Carroça (O), Ruínas de Pedra (L), Portão/Tenda (S)
// - Hitboxes 100% sólidas com suporte real a getPvpArenaFloorY (sem afundar em caixas!)
// ============================================================================

const pvpArenaGroup = new THREE.Group();
pvpArenaGroup.visible = false;
scene.add(pvpArenaGroup);

const pvpArenaObstacles = [];
const PVP_ARENA_BOUNDS = { minX: -36.2, maxX: 36.2, minZ: -36.2, maxZ: 36.2 };
const PVP_EXIT_POS = new THREE.Vector3(0, 0, 34.0);
const PVP_SPAWN_POINTS = [
  { x: -28, z: -28, yaw: Math.PI * 0.25 },
  { x: 28, z: -28, yaw: -Math.PI * 0.25 },
  { x: -28, z: 26, yaw: Math.PI * 0.75 },
  { x: 28, z: 26, yaw: -Math.PI * 0.75 },
  { x: 0, z: -30, yaw: 0 },
  { x: -30, z: 0, yaw: Math.PI * 0.5 },
  { x: 30, z: 0, yaw: -Math.PI * 0.5 },
  { x: -16, z: -29, yaw: 0.2 },
  { x: 16, z: -29, yaw: -0.2 },
  { x: -29, z: -14, yaw: Math.PI * 0.4 },
  { x: 29, z: -14, yaw: -Math.PI * 0.4 },
  { x: 0, z: 26, yaw: Math.PI },
];

// Altura exata do piso na Grande Arena PvP (palco central + 4 rampas + caixas subíveis!)
function getPvpArenaFloorY(x, z) {
  let y = 0;

  // Palco Central Elevado (x: -6.5..6.5, z: -6.5..6.5, altura 1.10m)
  if (x >= -6.5 && x <= 6.5 && z >= -6.5 && z <= 6.5) {
    y = Math.max(y, 1.1);
  }
  // Rampa Norte (z: -10.5 -> -6.5, x: -2.2..2.2)
  if (x >= -2.2 && x <= 2.2 && z >= -10.5 && z < -6.5) {
    y = Math.max(y, ((z - -10.5) / 4.0) * 1.1);
  }
  // Rampa Sul (z: 6.5 -> 10.5, x: -2.2..2.2)
  if (x >= -2.2 && x <= 2.2 && z > 6.5 && z <= 10.5) {
    y = Math.max(y, ((10.5 - z) / 4.0) * 1.1);
  }
  // Rampa Oeste (x: -10.5 -> -6.5, z: -2.2..2.2)
  if (z >= -2.2 && z <= 2.2 && x >= -10.5 && x < -6.5) {
    y = Math.max(y, ((x - -10.5) / 4.0) * 1.1);
  }
  // Rampa Leste (x: 6.5 -> 10.5, z: -2.2..2.2)
  if (z >= -2.2 && z <= 2.2 && x > 6.5 && x <= 10.5) {
    y = Math.max(y, ((10.5 - x) / 4.0) * 1.1);
  }

  // Caixas/fardos subíveis (usando a mesma lógica sólida do jogo!)
  if (typeof getStandableObstacleTop === "function") {
    const propTop = getStandableObstacleTop(x, z, pvpArenaObstacles);
    if (propTop > y) y = propTop;
  }
  return y;
}

function createPvpBannerTexture(title, sub, bg = "#173826", border = "#f0e6cc", accent = "#facc15") {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 192;
  const ctx = c.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, c.width - 20, c.height - 20);
  ctx.textAlign = "center";
  ctx.fillStyle = accent;
  ctx.font = "bold 46px Georgia, serif";
  ctx.fillText(title, c.width / 2, 82, c.width - 64);
  ctx.fillStyle = "#fcf7e8";
  ctx.font = "bold 25px Georgia, serif";
  ctx.fillText(sub, c.width / 2, 140, c.width - 64);
  const tex = new THREE.CanvasTexture(c);
  if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function createPvpFloorTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#c59865";
  ctx.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 4200; i++) {
    ctx.fillStyle = i % 3 === 0 ? "rgba(105, 64, 32, 0.14)" : i % 3 === 1 ? "rgba(255, 236, 198, 0.13)" : "rgba(85, 98, 52, 0.08)";
    ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 6, 6);
  }
  // Anéis táticos de combate
  ctx.strokeStyle = "rgba(252, 247, 232, 0.68)";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(512, 512, 430, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(181, 69, 36, 0.58)";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(512, 512, 250, 0, Math.PI * 2);
  ctx.stroke();

  // Cruz cardinal
  ctx.strokeStyle = "rgba(252, 247, 232, 0.36)";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(82, 512);
  ctx.lineTo(942, 512);
  ctx.moveTo(512, 82);
  ctx.lineTo(512, 942);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
  return tex;
}

(function buildPvpArenaWorld() {
  const grassOuter = new THREE.Mesh(
    new THREE.PlaneGeometry(210, 210),
    new THREE.MeshStandardMaterial({ color: 0x3b6935, roughness: 0.96 })
  );
  grassOuter.rotation.x = -Math.PI / 2;
  grassOuter.position.y = -0.06;
  grassOuter.receiveShadow = true;
  pvpArenaGroup.add(grassOuter);

  const arenaFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(76, 76),
    new THREE.MeshStandardMaterial({ map: createPvpFloorTexture(), roughness: 0.92 })
  );
  arenaFloor.rotation.x = -Math.PI / 2;
  arenaFloor.position.y = 0.01;
  arenaFloor.receiveShadow = true;
  pvpArenaGroup.add(arenaFloor);

  const woodDarkMat = new THREE.MeshStandardMaterial({ color: 0x543218, roughness: 0.86 });
  const woodMidMat = new THREE.MeshStandardMaterial({ color: 0x7b4e29, roughness: 0.82 });
  const woodLightMat = new THREE.MeshStandardMaterial({ color: 0xa47141, roughness: 0.78 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x8a8175, roughness: 0.9 });
  const brickMat = new THREE.MeshStandardMaterial({ color: 0x9b4632, roughness: 0.88 });
  const hayMat = new THREE.MeshStandardMaterial({ color: 0xdba848, roughness: 0.92 });
  const crateMat = new THREE.MeshStandardMaterial({ color: 0x946234, roughness: 0.84 });
  const barrelMat = new THREE.MeshStandardMaterial({ color: 0x6b3b1e, roughness: 0.8 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x3b3d42, roughness: 0.55, metalness: 0.5 });
  const redFabricMat = new THREE.MeshStandardMaterial({ color: 0xb54524, roughness: 0.74 });
  const greenFabricMat = new THREE.MeshStandardMaterial({ color: 0x1d4430, roughness: 0.74 });
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x3d6e2d, roughness: 0.9 });
  const torchGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

  // Helper de caixa sólida com hitbox exata (sem bug de afundar!)
  // standable=true só p/ caixas baixas (<= 1.25m) onde getPvpArenaFloorY devolve exatamente h!
  const addSolidBox = (cx, cz, w, h, d, mat, opts = {}) => {
    const baseY = opts.baseY || 0;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(cx, baseY + h / 2, cz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    pvpArenaGroup.add(mesh);

    if (opts.capMat) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.18, d + 0.14), opts.capMat);
      cap.position.set(cx, baseY + h + 0.06, cz);
      pvpArenaGroup.add(cap);
    }
    if (opts.straps) {
      // Cintas de feno / tiras de caixote para visual rico
      const strap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.1, d + 0.06), opts.straps);
      strap.position.set(cx, baseY + h * 0.5, cz);
      pvpArenaGroup.add(strap);
    }

    const obs = {
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
      hitHeight: baseY + h,
    };
    if (opts.standable) obs.standableTopY = baseY + h;
    if (opts.jumpable) obs.jumpable = true;
    pvpArenaObstacles.push(obs);
    return mesh;
  };

  // ==========================================================================
  // 1. CENTRO: PALCO ELEVADO DE DUELO (13x13, y=1.10) + 4 RAMPAS CAMINHÁVEIS
  // ==========================================================================
  const stageTop = new THREE.Mesh(new THREE.BoxGeometry(13, 1.1, 13), woodMidMat);
  stageTop.position.set(0, 0.55, 0);
  stageTop.receiveShadow = true;
  stageTop.castShadow = true;
  pvpArenaGroup.add(stageTop);

  const stageTrim = new THREE.Mesh(new THREE.BoxGeometry(13.3, 0.16, 13.3), woodDarkMat);
  stageTrim.position.set(0, 1.06, 0);
  pvpArenaGroup.add(stageTrim);

  // Emblema circular no centro do palco
  const stageRing = new THREE.Mesh(
    new THREE.RingGeometry(2.6, 3.3, 32),
    new THREE.MeshBasicMaterial({ color: 0xb54524, side: THREE.DoubleSide })
  );
  stageRing.rotation.x = -Math.PI / 2;
  stageRing.position.set(0, 1.15, 0);
  pvpArenaGroup.add(stageRing);

  // 4 Rampas inclinadas para subir no palco sem travar
  const makeRamp = (x, z, w, d, rotX, rotZ) => {
    const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.18, d), woodLightMat);
    r.position.set(x, 0.52, z);
    r.rotation.x = rotX;
    r.rotation.z = rotZ;
    r.receiveShadow = true;
    pvpArenaGroup.add(r);
  };
  const rampAngle = Math.atan2(1.1, 4.0);
  makeRamp(0, -8.5, 4.4, 4.15, -rampAngle, 0); // Norte
  makeRamp(0, 8.5, 4.4, 4.15, rampAngle, 0); // Sul
  makeRamp(-8.5, 0, 4.15, 4.4, 0, rampAngle); // Oeste
  makeRamp(8.5, 0, 4.15, 4.4, 0, -rampAngle); // Leste

  // 4 Postes baixos decorativos nos cantos do palco com tochas
  [[-6.1, -6.1], [6.1, -6.1], [-6.1, 6.1], [6.1, 6.1]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.3, 0.45), woodDarkMat);
    post.position.set(px, 2.25, pz);
    pvpArenaGroup.add(post);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), torchGlowMat);
    flame.position.set(px, 3.55, pz);
    pvpArenaGroup.add(flame);
  });

  // ==========================================================================
  // 2. ZONA NORTE: FORTE DE MADEIRA & TRINCHEIRA DE TORAS (z = -24..-15)
  // ==========================================================================
  addSolidBox(-10, -21, 8.5, 2.4, 1.3, woodDarkMat, { capMat: woodLightMat });
  addSolidBox(10, -21, 8.5, 2.4, 1.3, woodDarkMat, { capMat: woodLightMat });
  addSolidBox(0, -24.5, 6.0, 1.15, 1.6, crateMat, { standable: true, straps: ironMat });
  addSolidBox(-20, -17, 2.6, 3.6, 2.6, woodDarkMat, { capMat: redFabricMat });
  addSolidBox(20, -17, 2.6, 3.6, 2.6, woodDarkMat, { capMat: greenFabricMat });

  // ==========================================================================
  // 3. ZONA OESTE: CURRAL, CARROÇA TOMBADA & FARDOS DE FENO (x = -26..-15)
  // ==========================================================================
  // Pilha de fardos em L (100% sólida e subível!)
  addSolidBox(-21, -4, 2.2, 1.1, 5.2, hayMat, { standable: true, straps: woodDarkMat });
  addSolidBox(-23.5, 2.5, 4.8, 1.1, 2.2, hayMat, { standable: true, straps: woodDarkMat });
  addSolidBox(-16.5, 10, 2.2, 1.1, 3.6, hayMat, { standable: true, straps: woodDarkMat });

  // Carroça rural tombada como cobertura tática
  addSolidBox(-24, 15, 5.4, 1.75, 2.6, woodMidMat, { capMat: woodDarkMat });
  const wheelGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.22, 12);
  [-21.8, -26.2].forEach((wx) => {
    const wh = new THREE.Mesh(wheelGeo, woodDarkMat);
    wh.rotation.x = Math.PI / 2;
    wh.position.set(wx, 0.95, 16.4);
    pvpArenaGroup.add(wh);
  });

  // ==========================================================================
  // 4. ZONA LESTE: RUÍNAS DE TIJOLO & PILARES DE PEDRA (x = +15..+26)
  // ==========================================================================
  addSolidBox(20, -4, 1.8, 3.2, 6.2, brickMat, { capMat: stoneMat });
  addSolidBox(24, 6, 5.5, 2.8, 1.6, brickMat, { capMat: stoneMat });
  addSolidBox(17, 12, 2.4, 3.8, 2.4, stoneMat, { capMat: woodLightMat });
  addSolidBox(25, 17, 2.6, 1.15, 2.6, crateMat, { standable: true, straps: ironMat });
  // Arco decorativo ligando parede às ruínas
  const archTop = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.7, 5.6), stoneMat);
  archTop.position.set(20, 3.4, 1.8);
  pvpArenaGroup.add(archTop);

  // ==========================================================================
  // 5. ZONA SUL: TENDA DE APOIO, CAIXOTES & BARRIS (z = +15..+26)
  // ==========================================================================
  addSolidBox(-11, 20, 4.4, 1.15, 2.0, crateMat, { standable: true, straps: ironMat });
  addSolidBox(11, 20, 4.4, 1.15, 2.0, crateMat, { standable: true, straps: ironMat });

  // Tenda vermelha de suprimentos (Sudoeste)
  const tentRoof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 2.0, 4), redFabricMat);
  tentRoof.rotation.y = Math.PI / 4;
  tentRoof.position.set(-22, 4.2, 26);
  pvpArenaGroup.add(tentRoof);
  [[-24.4, 23.6], [-19.6, 23.6], [-24.4, 28.4], [-19.6, 28.4]].forEach(([px, pz]) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.4, 0.32), woodDarkMat);
    p.position.set(px, 1.7, pz);
    pvpArenaGroup.add(p);
  });
  addSolidBox(-22, 26, 2.4, 1.0, 2.4, crateMat, { standable: true, straps: ironMat });

  // Barris de madeira espalhados com colisão exata
  const addBarrelCluster = (cx, cz) => {
    addSolidBox(cx, cz, 2.0, 1.15, 2.0, barrelMat, { standable: true, straps: ironMat });
  };
  addBarrelCluster(-13, -12);
  addBarrelCluster(13, -12);
  addBarrelCluster(13, 18);
  addBarrelCluster(24, -15);

  // Árvores/arbustos rurais nos cantos internos (decoração + cobertura)
  const addArenaTree = (tx, tz) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 3.2, 8), woodDarkMat);
    trunk.position.set(tx, 1.6, tz);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.2, 1), foliageMat);
    crown.position.set(tx, 4.2, tz);
    pvpArenaGroup.add(trunk, crown);
    pvpArenaObstacles.push({ minX: tx - 0.7, maxX: tx + 0.7, minZ: tz - 0.7, maxZ: tz + 0.7, hitHeight: 4.5 });
  };
  addArenaTree(-32, -31);
  addArenaTree(32, -31);
  addArenaTree(-32, 31);
  addArenaTree(32, 31);

  // ==========================================================================
  // 6. PERÍMETRO, ARQUIBANCADAS, REFLETORES E PORTÃO SUL
  // ==========================================================================
  const addFenceWall = (cx, cz, w, d, h = 3.2) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), woodDarkMat);
    wall.position.set(cx, h / 2, cz);
    wall.castShadow = true;
    wall.receiveShadow = true;
    pvpArenaGroup.add(wall);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.28, d + 0.12), woodLightMat);
    rail.position.set(cx, h + 0.12, cz);
    pvpArenaGroup.add(rail);
  };
  addFenceWall(0, -37.6, 76, 1.0, 3.4); // Norte
  addFenceWall(-37.6, 0, 1.0, 76, 3.4); // Oeste
  addFenceWall(37.6, 0, 1.0, 76, 3.4); // Leste
  addFenceWall(-21.5, 37.6, 33, 1.0, 3.4); // Sul esquerdo
  addFenceWall(21.5, 37.6, 33, 1.0, 3.4); // Sul direito

  const buildBleacher = (x, z, rotY) => {
    const g = new THREE.Group();
    for (let step = 0; step < 5; step++) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(46, 0.5, 1.5), step % 2 === 0 ? woodLightMat : woodDarkMat);
      bench.position.set(0, 1.4 + step * 1.1, -step * 1.6);
      bench.castShadow = true;
      bench.receiveShadow = true;
      g.add(bench);
    }
    const back = new THREE.Mesh(new THREE.BoxGeometry(46.5, 7.2, 0.5), woodDarkMat);
    back.position.set(0, 3.6, -7.2);
    g.add(back);
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    pvpArenaGroup.add(g);
  };
  buildBleacher(0, -40.2, 0);
  buildBleacher(-40.2, 0, Math.PI / 2);
  buildBleacher(40.2, 0, -Math.PI / 2);

  // 4 Torres de Refletores nos cantos externos (fora da visão de spawn!)
  [[-40.5, -40.5], [40.5, -40.5], [-40.5, 40.5], [40.5, 40.5]].forEach(([tx, tz], idx) => {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(1.8, 12.0, 1.8), woodDarkMat);
    tower.position.set(tx, 6.0, tz);
    pvpArenaGroup.add(tower);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.9, 2.2), torchGlowMat);
    lamp.position.set(tx, 12.4, tz);
    pvpArenaGroup.add(lamp);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.2, 0.1), idx % 2 === 0 ? redFabricMat : greenFabricMat);
    flag.position.set(tx + (tx < 0 ? 1.8 : -1.8), 10.6, tz);
    pvpArenaGroup.add(flag);
  });

  // Placa Principal da Grande Arena (Norte)
  const mainSign = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 6),
    new THREE.MeshBasicMaterial({ map: createPvpBannerTexture("⚔️ GRANDE ARENA PVP DO MACHO", "+R$ 250 POR KILL • SAÍDA COM DELAY DE 20s") })
  );
  mainSign.position.set(0, 10.6, -39.5);
  pvpArenaGroup.add(mainSign);

  // Portão de Saída (Sul)
  const gatePillarL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 5.4, 1.1), woodDarkMat);
  gatePillarL.position.set(-4.6, 2.7, 37.2);
  const gatePillarR = new THREE.Mesh(new THREE.BoxGeometry(1.1, 5.4, 1.1), woodDarkMat);
  gatePillarR.position.set(4.6, 2.7, 37.2);
  const gateArch = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.9, 1.2), woodLightMat);
  gateArch.position.set(0, 5.4, 37.2);
  const exitSign = new THREE.Mesh(
    new THREE.PlaneGeometry(8.0, 2.0),
    new THREE.MeshBasicMaterial({ map: createPvpBannerTexture("🏡 SAÍDA P/ O SÍTIO", "Aperte E (delay de 20 segundos)", "#1d4430", "#f0e6cc", "#86efac"), side: THREE.DoubleSide })
  );
  exitSign.position.set(0, 5.4, 36.5);
  exitSign.rotation.y = Math.PI;
  pvpArenaGroup.add(gatePillarL, gatePillarR, gateArch, exitSign);

  const arenaLight = new THREE.PointLight(0xffe7b3, 1.25, 110);
  arenaLight.position.set(0, 22, 0);
  pvpArenaGroup.add(arenaLight);
})();
