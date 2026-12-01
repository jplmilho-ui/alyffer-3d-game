// ============================================================================
// ARENA PVP DO MACHO 3D — COLISEU RURAL DE PAU ARCADO
// Acessível pelo Menu Online • Prêmio em Dinheiro por Kill + Ranking de Kills
// ============================================================================

const pvpArenaGroup = new THREE.Group();
pvpArenaGroup.visible = false;
scene.add(pvpArenaGroup);

const pvpArenaObstacles = [];
const PVP_ARENA_BOUNDS = { minX: -21.2, maxX: 21.2, minZ: -21.2, maxZ: 21.2 };
const PVP_EXIT_POS = new THREE.Vector3(0, 0, 20.2);
const PVP_SPAWN_POINTS = [
  { x: -13.5, z: -13.5, yaw: Math.PI * 0.25 },
  { x: 13.5, z: -13.5, yaw: -Math.PI * 0.25 },
  { x: -13.5, z: 13.5, yaw: Math.PI * 0.75 },
  { x: 13.5, z: 13.5, yaw: -Math.PI * 0.75 },
  { x: 0, z: -15.5, yaw: 0 },
  { x: -15.5, z: 0, yaw: Math.PI * 0.5 },
  { x: 15.5, z: 0, yaw: -Math.PI * 0.5 },
  { x: 0, z: 15.0, yaw: Math.PI },
];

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
  ctx.font = "bold 48px Georgia, serif";
  ctx.fillText(title, c.width / 2, 84, c.width - 64);
  ctx.fillStyle = "#fcf7e8";
  ctx.font = "bold 26px Georgia, serif";
  ctx.fillText(sub, c.width / 2, 142, c.width - 64);
  const tex = new THREE.CanvasTexture(c);
  if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function createPvpFloorTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  // Terra batida quente de arena/rodeio
  ctx.fillStyle = "#c89d6c";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = i % 2 === 0 ? "rgba(110, 68, 34, 0.14)" : "rgba(255, 236, 200, 0.14)";
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 4, 4);
  }
  // Anéis pintados com cal branca & centro dourado
  ctx.strokeStyle = "rgba(252, 247, 232, 0.72)";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(256, 256, 210, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(181, 69, 36, 0.65)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(256, 256, 95, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(252, 247, 232, 0.45)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(46, 256);
  ctx.lineTo(466, 256);
  ctx.moveTo(256, 46);
  ctx.lineTo(256, 466);
  ctx.stroke();

  ctx.fillStyle = "rgba(181, 69, 36, 0.85)";
  ctx.beginPath();
  ctx.arc(256, 256, 22, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
  return tex;
}

(function buildPvpArenaWorld() {
  const grassOuter = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 140),
    new THREE.MeshStandardMaterial({ color: 0x3f6e39, roughness: 0.96 })
  );
  grassOuter.rotation.x = -Math.PI / 2;
  grassOuter.position.y = -0.05;
  grassOuter.receiveShadow = true;
  pvpArenaGroup.add(grassOuter);

  const arenaFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 46),
    new THREE.MeshStandardMaterial({ map: createPvpFloorTexture(), roughness: 0.92 })
  );
  arenaFloor.rotation.x = -Math.PI / 2;
  arenaFloor.position.y = 0.01;
  arenaFloor.receiveShadow = true;
  pvpArenaGroup.add(arenaFloor);

  const woodDarkMat = new THREE.MeshStandardMaterial({ color: 0x5c371c, roughness: 0.85 });
  const woodLightMat = new THREE.MeshStandardMaterial({ color: 0x8a5b32, roughness: 0.8 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x8d8376, roughness: 0.9 });
  const hayMat = new THREE.MeshStandardMaterial({ color: 0xd9a74a, roughness: 0.92 });
  const redBannerMat = new THREE.MeshStandardMaterial({ color: 0xb54524, roughness: 0.72 });
  const greenBannerMat = new THREE.MeshStandardMaterial({ color: 0x1d4430, roughness: 0.72 });
  const torchGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

  // Cercado alto de madeira ao redor da Arena (com abertura no Portão Sul)
  const addFenceWall = (cx, cz, w, d, h = 2.6) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), woodDarkMat);
    wall.position.set(cx, h / 2, cz);
    wall.castShadow = true;
    wall.receiveShadow = true;
    pvpArenaGroup.add(wall);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.24, d + 0.1), woodLightMat);
    rail.position.set(cx, h + 0.1, cz);
    pvpArenaGroup.add(rail);
  };
  addFenceWall(0, -22.6, 46, 0.9, 2.8); // Norte
  addFenceWall(-22.6, 0, 0.9, 46, 2.8); // Oeste
  addFenceWall(22.6, 0, 0.9, 46, 2.8); // Leste
  addFenceWall(-13.5, 22.6, 19, 0.9, 2.8); // Sul esquerdo
  addFenceWall(13.5, 22.6, 19, 0.9, 2.8); // Sul direito

  // Arquibancadas rústicas de madeira nos lados Norte, Oeste e Leste
  const buildBleacher = (x, z, rotY) => {
    const g = new THREE.Group();
    for (let step = 0; step < 4; step++) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(30, 0.45, 1.35), step % 2 === 0 ? woodLightMat : woodDarkMat);
      bench.position.set(0, 1.3 + step * 1.05, -step * 1.45);
      bench.castShadow = true;
      bench.receiveShadow = true;
      g.add(bench);
    }
    const back = new THREE.Mesh(new THREE.BoxGeometry(30.4, 5.8, 0.45), woodDarkMat);
    back.position.set(0, 2.9, -5.3);
    g.add(back);
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    pvpArenaGroup.add(g);
  };
  buildBleacher(0, -24.8, 0);
  buildBleacher(-24.8, 0, Math.PI / 2);
  buildBleacher(24.8, 0, -Math.PI / 2);

  // 4 Torres de iluminação com bandeiras nos cantos externos da arena
  [[-24.2, -24.2], [24.2, -24.2], [-24.2, 24.2], [24.2, 24.2]].forEach(([tx, tz], idx) => {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(1.5, 8.2, 1.5), woodDarkMat);
    tower.position.set(tx, 4.1, tz);
    tower.castShadow = true;
    pvpArenaGroup.add(tower);

    const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.65, 1.2), torchGlowMat);
    lamp.position.set(tx, 8.5, tz);
    pvpArenaGroup.add(lamp);

    const flag = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.0, 0.08), idx % 2 === 0 ? redBannerMat : greenBannerMat);
    flag.position.set(tx + (tx < 0 ? 1.3 : -1.3), 7.2, tz);
    pvpArenaGroup.add(flag);
  });

  // Placa Principal da Arena (Norte)
  const mainSign = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 4),
    new THREE.MeshBasicMaterial({ map: createPvpBannerTexture("⚔️ ARENA PVP DO MACHO", "DERROTE AMIGOS • +R$ 250,00 POR KILL + RANKING!") })
  );
  mainSign.position.set(0, 7.6, -24.2);
  pvpArenaGroup.add(mainSign);

  // Portão de Saída (Sul)
  const gatePillarL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 4.8, 0.9), woodDarkMat);
  gatePillarL.position.set(-3.8, 2.4, 22.2);
  const gatePillarR = new THREE.Mesh(new THREE.BoxGeometry(0.9, 4.8, 0.9), woodDarkMat);
  gatePillarR.position.set(3.8, 2.4, 22.2);
  const gateArch = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.8, 1.0), woodLightMat);
  gateArch.position.set(0, 4.8, 22.2);
  const exitSign = new THREE.Mesh(
    new THREE.PlaneGeometry(6.6, 1.65),
    new THREE.MeshBasicMaterial({ map: createPvpBannerTexture("🏡 VOLTAR AO SÍTIO", "Chegue perto e aperte E", "#1d4430", "#f0e6cc", "#86efac"), side: THREE.DoubleSide })
  );
  exitSign.position.set(0, 4.8, 21.65);
  exitSign.rotation.y = Math.PI;
  pvpArenaGroup.add(gatePillarL, gatePillarR, gateArch, exitSign);

  // Obstáculos de cobertura estratégicos (Pilares + Fardos de Feno) com colisão!
  const addCoverBox = (cx, cz, w, h, d, mat, accentMat = null) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(cx, h / 2, cz);
    m.castShadow = true;
    m.receiveShadow = true;
    pvpArenaGroup.add(m);
    if (accentMat) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.22, d + 0.16), accentMat);
      cap.position.set(cx, h + 0.08, cz);
      pvpArenaGroup.add(cap);
    }
    pvpArenaObstacles.push({
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
      hitHeight: h,
      standableTopY: h <= 1.45 ? h : undefined,
    });
  };

  // 4 Pilares de cobertura nas diagonais
  [[-8.5, -8.5], [8.5, -8.5], [-8.5, 8.5], [8.5, 8.5]].forEach(([px, pz]) => {
    addCoverBox(px, pz, 2.2, 3.2, 2.2, stoneMat, woodLightMat);
  });

  // 4 Barricadas de feno/caixotes nos eixos cardinais (ótimas pra se proteger de escopeta!)
  addCoverBox(-13.5, 0, 1.8, 1.4, 4.4, hayMat);
  addCoverBox(13.5, 0, 1.8, 1.4, 4.4, hayMat);
  addCoverBox(0, -11.5, 4.4, 1.4, 1.8, hayMat);
  addCoverBox(0, 11.5, 4.4, 1.4, 1.8, hayMat);

  // Luz ambiente quente na arena
  const arenaLight = new THREE.PointLight(0xffe7b3, 1.1, 62);
  arenaLight.position.set(0, 14, 0);
  pvpArenaGroup.add(arenaLight);
})();
