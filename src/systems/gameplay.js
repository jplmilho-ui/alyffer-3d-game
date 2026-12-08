// Interactables & Context Detection across all 5 locations
const WELL_POS = new THREE.Vector3(-18.0, 0, -2.5);
const COOP_POS = new THREE.Vector3(-24.0, 0, -18.8);
const CHEST_POS = new THREE.Vector3(-18.0, 0, 6.5);
const STAND_POS = new THREE.Vector3(21.5, 0, -16.5);
const DOOR_POS = new THREE.Vector3(0, 0, -13.2);
const BUS_STOP_YARD_POS = new THREE.Vector3(22.2, 0, 42.0);
const JESSY_LAKE_POS = new THREE.Vector3(61.1, -1.68, -8.5);
const ARMOR_SHOP_POS = new THREE.Vector3(1.5, 0, 53.2);
const HOE_SHOP_POS = new THREE.Vector3(23.5, 0, 53.2);

const BED_POS = new THREE.Vector3(-7.0, 0, -5.0);
const MANGA_POS = new THREE.Vector3(-3.6, 0, -7.0);
const ETEC_POS = new THREE.Vector3(-8.2, 0, -0.55);
const COFFEE_POS = new THREE.Vector3(5.4, 0, -2.6);
const STOVE_POS = new THREE.Vector3(5.75, 0, -6.4);
const TOILET_POS = new THREE.Vector3(9.1, 0, 2.5);
const SECRET_SWITCH_1_POS = new THREE.Vector3(7.55, 0, -7.4);
const SECRET_SWITCH_2_POS = new THREE.Vector3(9.1, 0, 7.1);
const SECRET_HATCH_POS = new THREE.Vector3(-9.15, 0, -7.05);
const EXIT_POS = new THREE.Vector3(0, 0, 7.2);

const BASEMENT_EXIT_POS = new THREE.Vector3(0, 0, 7.8);

const TERM_BUS_BACK_POS = new THREE.Vector3(-15.0, 0, -18.6);
const TERM_JAGUAR_POS = new THREE.Vector3(1.5, 0.26, -10.0);
const TERM_SELL_POS = new THREE.Vector3(15.6, 0.95, -9.0);
const TERM_PASTEL_POS = new THREE.Vector3(15.6, 0.95, 7.0);
const TERM_STATION_SHOP_POS = new THREE.Vector3(15.6, 0.95, 13.0);
const TERM_TRAIN_POS = new THREE.Vector3(19.6, 0.95, -1.0);
const TERM_TRAIN_JUNDIAI_POS = new THREE.Vector3(34.2, 0.95, -1.0);

const ETEC_TRAIN_BACK_POS = new THREE.Vector3(23.0, 4.2, 69.5);
const ETEC_MORATO_TRAIN_POS = new THREE.Vector3(23.0, 4.2, 59.2);
const ETEC_DOOR_IN_POS = new THREE.Vector3(0, 0, 9.2);
const ETEC_PARKING_DOOR_POS = new THREE.Vector3(12.2, 0, 1.0);
const ETEC_BACK_DOOR_POS = new THREE.Vector3(0, 0, -17.6);
const ETEC_AUTOMATION_POS = new THREE.Vector3(-24.5, 0, -21.0);

const ETEC_EXIT_POS = new THREE.Vector3(0, 0, 64.4);
const ETEC_EXIT_BACK_POS = new THREE.Vector3(0, 0, -34.4);
const ETEC_EXIT_PARKING_POS = new THREE.Vector3(3.6, 0, 62.2);
const CHEM_BENCH_POS = new THREE.Vector3(-15.2, 0, 3.0);
const NURSE_BED_POS = new THREE.Vector3(-11.2, 0, 27.4);
const ETEC_FOUNTAIN_L_POS = new THREE.Vector3(11.8, 0, 5.2);
const ETEC_FOUNTAIN_R_POS = new THREE.Vector3(11.8, 0, 8.8);
const ETEC_REFEITORIO_POS = new THREE.Vector3(-13.65, 0, 58.6);
const ETEC_HOOP_RIM = new THREE.Vector3(-11.38, 3.24, 1.6);

let refeitorioGrabCd = 0;

function getTodayRefeitorioMenu(dayNum = state.day) {
  const cal = getCalendarInfo(dayNum);
  const dow = cal.dayOfWeek; // 0=Dom, 1=Seg, 2=Ter, 3=Qua, 4=Qui, 5=Sex, 6=Sab
  if (dow === 0 || dow === 6) {
    return { closed: true, label: "Fechado no fim de semana", items: [] };
  }
  if (dow === 1 || dow === 2) {
    return {
      closed: false,
      key: "mon_tue",
      label: "Bolacha da ETEC (Madeira Prensada) + Copo de Leite c/ Chocolate",
      items: ["merenda_bolacha", "merenda_leite_choc"],
    };
  }
  if (dow === 3) {
    return {
      closed: false,
      key: "wed",
      label: "Ração do Exército (Pote c/ Leite, Sucrilhos & Colher Azul)",
      items: ["merenda_racao"],
    };
  }
  if (dow === 4) {
    // Alterna entre Canjica e Arroz Doce às quintas (ambos no pote circular pequeno c/ colher azul!)
    const isArroz = Math.floor(Math.max(0, dayNum - 1) / 7) % 2 === 1;
    return isArroz
      ? {
          closed: false,
          key: "thu_arroz",
          label: "Arroz Doce (Pote Circular c/ Colher Azul)",
          items: ["merenda_arroz_doce"],
        }
      : {
          closed: false,
          key: "thu_canjica",
          label: "Canjica (Pote Circular c/ Colher Azul)",
          items: ["merenda_canjica"],
        };
  }
  return {
    closed: false,
    key: "fri",
    label: "Bolo de Cenoura Recheado com Chocolate",
    items: ["merenda_bolo"],
  };
}

function syncRefeitorioMenuVisual() {
  if (!refeitorioDisplay || !refeitorioDisplay.userData) return;
  const u = refeitorioDisplay.userData;
  const menu = getTodayRefeitorioMenu(state.day);
  u.monTueGrp.visible = !menu.closed && menu.key === "mon_tue";
  u.wedGrp.visible = !menu.closed && menu.key === "wed";
  u.thuCanjicaGrp.visible = !menu.closed && menu.key === "thu_canjica";
  u.thuArrozGrp.visible = !menu.closed && menu.key === "thu_arroz";
  u.friGrp.visible = !menu.closed && menu.key === "fri";
}

function distXZ(a, b) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

function getStandableObstacleTop(x, z, obsList) {
  if (!obsList || !obsList.length) return -999;
  let top = -999;
  for (let i = 0; i < obsList.length; i++) {
    const o = obsList[i];
    if (typeof o.standableTopY !== "number") continue;
    if (o.isActive && !o.isActive()) continue;
    if (x >= o.minX - 0.14 && x <= o.maxX + 0.14 && z >= o.minZ - 0.14 && z <= o.maxZ + 0.14) {
      if (o.standableTopY > top) top = o.standableTopY;
    }
  }
  return top;
}

function getFloorYAt(x, z, refY = null) {
  if (state.location === "yard") {
    if (state.landLevel >= 1 && x >= -52.6 && x <= -38.6 && z >= -28.8 && z <= -19.2) return 0.08;
    const rockTop = getStandableObstacleTop(x, z, obstacles);
    if (rockTop > 0) return rockTop;
    const ld = Math.hypot(x - LAKE_CENTER_X, z - LAKE_CENTER_Z);
    if (ld < LAKE_WATER_RADIUS + 0.08) {
      if (ld <= LAKE_DEEP_RADIUS) return -LAKE_MAX_DEPTH;
      const t = (ld - LAKE_DEEP_RADIUS) / (LAKE_WATER_RADIUS + 0.08 - LAKE_DEEP_RADIUS);
      const smooth = t * t * (3 - 2 * t);
      return -LAKE_MAX_DEPTH * (1 - smooth);
    }
    return 0;
  }
  if (state.location === "terminal") {
    const effY = refY !== null ? refY : (typeof player !== "undefined" && player ? player.pos.y : 0);
    // 0. Telhados das plataformas e passarela com hitbox subível (somente se os pés já estiverem no topo!)
    if (effY >= 7.6) {
      const roofTop = getStandableObstacleTop(x, z, terminalObstacles);
      if (roofTop > 6.8 && effY >= roofTop - 0.18) return roofTop;
    }
    // 1. Passarela Elevada no lado Sul (x = 16.4..37.4, z = 13.2..16.4, topo = 5.45)
    if (x >= 16.3 && x <= 37.5 && z >= 13.2 && z <= 16.4 && effY >= 3.2) {
      return 5.45;
    }
    // 2. Escada Plataforma 1 no lado Sul (x = 16.4..19.6, z = 5.3 -> 13.3: sobe de 0.95 p/ 5.45!)
    if (x >= 16.35 && x <= 19.65 && z >= 5.25 && z <= 13.35) {
      const t = THREE.MathUtils.clamp((z - 5.3) / 8.0, 0, 1);
      return 0.95 + t * 4.5;
    }
    // 3. Escada Plataforma 2 no lado Sul (x = 34.2..37.4, z = 5.3 -> 13.3: sobe de 0.95 p/ 5.45!)
    if (x >= 34.15 && x <= 37.45 && z >= 5.25 && z <= 13.35) {
      const t = THREE.MathUtils.clamp((z - 5.3) / 8.0, 0, 1);
      return 0.95 + t * 4.5;
    }
    // 4. Plataforma 2 (Leste — Sentido Várzea Paulista / Jundiaí)
    if (x >= 32.2 && x <= 41.6 && z >= -24.0 && z <= 22.0) return 0.95;
    // 5. Plataforma 1 (Oeste — Sentido Botujuru / Barra Funda)
    if (x >= 10.0 && x <= 22.0 && z >= -24.0 && z <= 22.0) return 0.95;
    // 6. Rampa Central & Praça Principal
    if (x >= 6.0 && x < 10.0 && z >= -6.0 && z <= 4.0) {
      return 0.26 + ((x - 6.0) / 4.0) * 0.69;
    }
    if (x >= -22.0 && x <= 6.0 && z >= -17.0 && z <= 15.0) return 0.26;
    return 0;
  }
  if (state.location === "etec") {
    // 0. Piso interno elevado da Sala de Automação (y = 0.22 — pés nunca afundam!)
    if (x >= -32.4 && x <= -16.6 && z >= -26.9 && z <= -14.6) return 0.22;
    const effY = refY !== null ? refY : (typeof player !== "undefined" && player ? player.pos.y : 0);
    // 0.5. Telhados da Estação Botujuru com hitbox subível (somente se os pés já estiverem no topo — zero teleporte por baixo!)
    if (effY >= 8.05 && z >= 51.5 && z <= 73.5) {
      const botRoofTop = getStandableObstacleTop(x, z, etecObstacles);
      if (botRoofTop > 7.5 && effY >= botRoofTop - 0.18) return botRoofTop;
    }
    // 1. Passarela Elevada no lado Leste recuada (x = 39.2..43.2, z = 55.6..73.2, y = 8.40)
    if (x >= 39.2 && x <= 43.2 && z >= 55.6 && z <= 73.2 && effY >= 6.2) return 8.4;
    // 2. Escada Norte na Plataforma 1 (x = 31.4 -> 39.4, z = 55.8..59.0): sobe de 4.20 p/ 8.40
    if (x >= 31.4 && x <= 39.4 && z >= 55.8 && z <= 59.0 && effY >= 3.2) {
      return 4.2 + ((x - 31.4) / 8.0) * 4.2;
    }
    // 3. Escada Sul na Plataforma 2 (x = 31.4 -> 39.4, z = 69.8..73.0): sobe de 4.20 p/ 8.40
    if (x >= 31.4 && x <= 39.4 && z >= 69.8 && z <= 73.0 && effY >= 3.2) {
      return 4.2 + ((x - 31.4) / 8.0) * 4.2;
    }
    // 3.8. Buraco / Toca do Francelino EMBAIXO da Estação Botujuru (x = 26.25..34.45, z = 51.7..60.3, y = 0.12 quando no térreo!)
    if (x >= 26.25 && x <= 34.45 && z >= 51.7 && z <= 60.3 && effY < 2.8) {
      return 0.12;
    }
    // 4. Saguão de Entrada, Plataforma 1 e Plataforma 2 (estendidas até x=39.6, y = 4.20)
    if (x >= 18.2 && x <= 34.4 && z >= 51.8 && z <= 55.6) return 4.2;
    if (x >= 10.2 && x <= 39.6 && z >= 55.6 && z <= 60.5) return 4.2;
    if (x >= 10.2 && x <= 39.6 && z >= 68.3 && z <= 73.2) return 4.2;
    // 5. Escadaria de Concreto + Rampa de Cadeirante (x = 26.2..32.8, z = 32.0..51.8): sobe de 0.14 p/ 4.20!
    if (x >= 26.2 && x <= 32.8 && z >= 32.0 && z <= 51.8) {
      return 0.14 + ((z - 32.0) / 19.8) * 4.06;
    }
    // 5.5. Carros estacionados (estacionamento, rua principal e rua leste — puláveis em cima!)
    if (typeof etecCarPlatforms !== "undefined" && etecCarPlatforms.length) {
      let carTop = -1;
      for (let ci = 0; ci < etecCarPlatforms.length; ci++) {
        const cp = etecCarPlatforms[ci];
        if (x >= cp.minX - 0.12 && x <= cp.maxX + 0.12 && z >= cp.minZ - 0.12 && z <= cp.maxZ + 0.12) {
          if (cp.topY > carTop) carTop = cp.topY;
        }
      }
      if (carTop > 0) return carTop;
    }
    // 6. Campus da ETECAMP, Rua João Julião Moreira e Calçadas (Norte, Sul-Oeste, Sul-Leste e Rua Direita!)
    if (x >= -32.5 && x <= -16.5 && z >= -27.0 && z <= -14.5) return 0.22;
    if (x >= -33.6 && x <= 33.6 && z >= -28.6 && z <= 19.6) return 0.12;
    // Calçada Norte (com aberturas nos cruzamentos x=-42 e x=88.6)
    if (z > 19.6 && z <= 23.2 && !(x > -45.1 && x < -38.9) && !(x > 85.0 && x < 92.2)) return 0.14;
    // Calçadas laterais da Rua Direita (x=83.4..85.0 e x=92.2..94.4)
    if (((x >= 83.4 && x <= 85.0) || (x >= 92.2 && x <= 94.4)) && z >= -48.2 && z <= 19.8) return 0.14;
    // Calçada Sul contínua (incluindo travessia sobre a ponte do riozinho!)
    if (z >= 29.9 && z <= 32.85) return 0.14;
    // Entradas pavimentadas exatas das casas sul (sem flutuar na grama entre casas!)
    if (typeof etecDriveways !== "undefined" && etecDriveways.length && z > 32.6 && z <= 37.5) {
      for (let di = 0; di < etecDriveways.length; di++) {
        const dw = etecDriveways[di];
        if (x >= dw.minX && x <= dw.maxX && z >= dw.minZ && z <= dw.maxZ) return 0.12;
      }
    }
    if (z > 23.2 && z < 30.0) return 0.05;
    // 7. Passarela de madeira em arco cruzando o riozinho em z = 0.65..3.35
    if (z >= 0.65 && z <= 3.35) {
      const fCx = getEtecCreekCenterX(2.0);
      if (x >= fCx - 6.3 && x <= fCx + 6.3) {
        const ft = (x - (fCx - 6.3)) / 12.6;
        return 0.14 + Math.sin(ft * Math.PI) * 0.46;
      }
    }
    // 8.2. Leito escavado do riozinho fundo ao lado da escola
    const creekY = getEtecCreekFloorY(x, z);
    if (creekY < -0.02) return creekY;
    // 8.5. Coreto/Gazebo caminhável (74.8, -6.0) + Escorregador subível (67.8, 12.4) + Objetos subíveis do parque!
    if (Math.hypot(x - 74.8, z - -6.0) <= 3.15) return 0.46;
    if (z >= 11.7 && z <= 13.1) {
      // Escada traseira do escorregador (66.1 -> 67.15): sobe de 0.20 até 2.22!
      if (x >= 66.1 && x < 67.15) return 0.2 + ((x - 66.1) / 1.05) * 2.02;
      // Torre superior do escorregador (67.15..68.55)
      if (x >= 67.15 && x <= 68.55) return 2.22;
      // Rampa amarela do escorregador (68.55 -> 71.0): desce de 2.22 até 0.20!
      if (x > 68.55 && x <= 71.0) return 2.22 - ((x - 68.55) / 2.45) * 2.02;
    }
    const etecPropTop = getStandableObstacleTop(x, z, etecObstacles);
    if (etecPropTop > 0) return etecPropTop;
    // 8.7. Via férrea (trilhos em y = 3.45, EXCETO sob o vão da ponte do riozinho x=34.4..49.6 p/ poder andar embaixo!) e taludes gramados
    if (z >= 60.3 && z <= 68.5 && x >= -222.0 && x <= 242.0 && !(x >= 34.4 && x <= 49.6)) return 3.45;
    if (x >= -222.0 && x <= 26.25) {
      if (z >= 51.8 && z < 60.3) return 4.18;
      if (z >= 46.0 && z < 51.8) return 0.04 + ((z - 46.0) / 5.8) * 4.14;
      if (z > 68.5 && z <= 76.8) return 4.18;
      if (z > 76.8 && z <= 85.8) return 4.18 * (1 - (z - 76.8) / 9.0);
    }
    if (x >= 49.5 && x <= 242.0) {
      if (z >= 59.5 && z <= 70.0) return 3.35;
      if (z >= 53.0 && z < 59.5) return 0.04 + ((z - 53.0) / 6.5) * 3.31;
      if (z > 70.0 && z <= 79.0) return 3.35 * (1 - (z - 70.0) / 9.0);
    }
    // 9. Parquinho de Areia (0.20m) & Praça Botujuru (0.16m)
    if (x >= 56.0 && x <= 72.2 && z >= 2.0 && z <= 16.2) return 0.2;
    if (x >= 53.0 && x <= 83.5 && z >= -26.5 && z <= 19.6) return 0.16;
    return 0.04;
  }
  if (state.location === "etec_inside") {
    const insideTop = getStandableObstacleTop(x, z, etecInsideObstacles);
    if (insideTop > 0) return insideTop;
    return 0;
  }
  if (state.location === "jundiai" && typeof getJundiaiFloorY === "function") {
    return getJundiaiFloorY(x, z, refY);
  }
  if (state.location === "pvp_arena" && typeof getPvpArenaFloorY === "function") {
    return getPvpArenaFloorY(x, z);
  }
  return 0;
}

function switchLocation(loc, x, z, facingYaw, camYaw, camPitch, camDist, keepJaguarMount = false) {
  if (typeof clearFilipeFireballs === "function") clearFilipeFireballs();
  state.location = loc;
  if (!keepJaguarMount && state.ridingJaguar) {
    state.ridingJaguar = false;
  }
  if (state.ridingHorse) {
    dismountHorse(true);
  }
  if (state.ridingAlligator) {
    dismountTamedAlligator(true);
  }
  if (loc === "etec" || loc === "etec_inside") {
    state.visitedEtecToday = true;
    if (typeof trackGoalProgress === "function") trackGoalProgress("etec", 1);
  }
  setActiveSceneVisibility();
  player.vy = 0;
  player.jumpOffset = 0;
  player.blastVx = 0;
  player.blastVz = 0;
  player.blastTimer = 0;
  player.pos.set(x, getFloorYAt(x, z), z);
  player.facingYaw = facingYaw;
  state.camYaw = state.firstPerson ? facingYaw + Math.PI : camYaw;
  state.camPitch = camPitch;
  state.fpPitch = 0;
  state.camDist = camDist;
  playerMesh.position.copy(player.pos);
  playerMesh.rotation.y = player.facingYaw;
  sfx.play("plant");
  updateSkyAndTime(0);
  updateCamera(0.016, true);
  updateHUD();
  saveGame();
  renderer.render(scene, camera);
}

function syncPointerLockUI() {
  const locked = document.pointerLockElement === renderer.domElement;
  const needLock = state.firstPerson && state.mode === "playing" && !IS_MOBILE_DEVICE && !locked;
  if (typeof fpLockHint !== "undefined" && fpLockHint) {
    fpLockHint.classList.toggle("hidden", !needLock);
  }
  if (renderer && renderer.domElement) {
    renderer.domElement.classList.toggle("fp-no-cursor", state.firstPerson && state.mode === "playing");
  }
}

function requestFirstPersonPointerLock() {
  if (!state.firstPerson || state.mode !== "playing" || IS_MOBILE_DEVICE) return;
  try {
    const el = renderer && renderer.domElement;
    if (el && document.pointerLockElement !== el && el.requestPointerLock) {
      const res = el.requestPointerLock();
      if (res && typeof res.catch === "function") {
        res.catch(() => {
          syncPointerLockUI();
        });
      }
    }
  } catch (_) {
    // ignore pointer lock denial
  }
  syncPointerLockUI();
}

function exitFirstPersonPointerLock() {
  try {
    if (document.pointerLockElement && document.exitPointerLock) {
      document.exitPointerLock();
    }
  } catch (_) {
    // ignore
  }
  syncPointerLockUI();
}

function toggleFirstPerson() {
  state.firstPerson = !state.firstPerson;
  if (state.firstPerson) {
    state.camYaw = player.facingYaw + Math.PI;
    state.fpPitch = 0;
    requestFirstPersonPointerLock();
  } else {
    exitFirstPersonPointerLock();
    state.camPitch = 0.46;
  }
  sfx.play("plant");
  syncPointerLockUI();
  updateHUD();
  updateCamera(0.016, true);
}

function triggerPlayerDeath(reason) {
  if (state.mode === "dead") return;
  clearSleepTimers();
  clearActiveInputs();
  closeAllModals();
  state.ridingJaguar = false;
  state.ridingHorse = false;
  state.activeHorseId = null;
  state.ridingAlligator = false;
  state.flyMode = false;
  state.mode = "dead";
  state.isSleeping = false;
  if (sleepOverlay) {
    sleepOverlay.classList.remove("visible");
    sleepOverlay.classList.add("hidden");
  }
  if (jaguarHudBar) jaguarHudBar.classList.add("hidden");
  if (maluquinhoBubble) maluquinhoBubble.classList.add("hidden");
  if (kickDogBtn) kickDogBtn.classList.add("hidden");

  sfx.play("death");
  if (reason === "orelha") {
    deathIcon.textContent = "🐕😡💀";
    deathTitle.textContent = "DEVORADO PELO ORELHA!";
    deathMsg.textContent =
      "Você chutou demais o Orelha! Ele ficou furioso, correu atrás de você e deu uma mordida HITKILL!";
  } else if (reason === "jaguar") {
    deathIcon.textContent = "🐆💀";
    deathTitle.textContent = "DERROTADO PELA ONÇA!";
    deathMsg.textContent =
      "A Onça Pintada foi mais rápida! Na próxima vez, segure a ENXADA na Hotbar (1–9) e mantenha distância golpeando com E!";
  } else if (reason === "alligator") {
    deathIcon.textContent = "🐊💀";
    deathTitle.textContent = "MORDIDO PELO JACARÉ DO LAGO!";
    deathMsg.textContent =
      "O Jacaré do Lago de Pau Arcado não perdoou! Use uma ENXADA (1–9) para espantá-lo antes de entrar na água!";
  } else if (reason === "filipe") {
    deathIcon.textContent = "🔥😡💀";
    deathTitle.textContent = "TORRADO PELO BOSS FILIPE!";
    deathMsg.textContent =
      "Você chutou o Filipe 50 vezes até ele explodir de raiva, levantar voo e te queimar com bolas de fogo!";
  } else if (reason === "pdf") {
    deathIcon.textContent = "💪🍺💀";
    deathTitle.textContent = "NOCAUTEADO PELO PDF!";
    deathMsg.textContent =
      "O PDF te derrubou na mão! Se cure, equipe Escopeta, Bombas Caseiras ou Enxada e desafie ele de novo na Sala 3AI!";
  } else if (reason === "dark_forest") {
    deathIcon.textContent = "😈🐝💀";
    deathTitle.textContent = "DEVORADO NA FLORESTA NEGRA!";
    deathMsg.textContent =
      "Os demônios da Floresta de Sata e Nás (Cleides e Abelhas Rainhas) te derrubaram! Leve Escopeta, Bombas Caseiras, Enxada forte ou seus pets domados!";
  } else if (reason === "gordao") {
    deathIcon.textContent = "🌀🍔💀";
    deathTitle.textContent = "ESMAGADO PELO BOSS GORDÃO!";
    deathMsg.textContent =
      "Você deu merenda da escola pro Gordão e ele ativou o Modo Buraco Negro (1250 HP)! Use Escopeta, Bombas, Enxada ou chame o Prof. Marcelo no Teams!";
  } else if (reason === "bomb") {
    deathIcon.textContent = "💣💥💀";
    deathTitle.textContent = "EXPLODIDO PELA BOMBA DO KAIO!";
    deathMsg.textContent =
      "A Bomba Caseira do Kaio não perdoa ninguém — nem quem jogou! Mantenha distância da explosão!";
  } else {
    deathIcon.textContent = "💀";
    deathTitle.textContent = "VOCÊ MORREU!";
    deathMsg.textContent = "O Macho desmaiou em Pau Arcado!";
  }
  deathModal.classList.remove("hidden");
  updateHUD();
}

function respawnPlayer() {
  deathModal.classList.add("hidden");
  state.playerHp = state.maxHp;
  state.jaguar.active = false;
  state.jaguar.hp = state.jaguar.maxHp;
  state.jaguar.spawnCooldown = 55;
  state.jaguarDefeated = false;
  if (jaguarEntity) {
    jaguarEntity.mesh.rotation.z = 0;
    jaguarEntity.mesh.position.y = 0;
  }
  state.maluquinho.active = false;
  state.maluquinho.announced = false;
  if (jaguarEntity) jaguarEntity.mesh.visible = false;
  if (maluquinhoEntity) maluquinhoEntity.mesh.visible = false;
  resetDogOrelha();
  resetAlligator();
  if (typeof resetFilipeBoss === "function") resetFilipeBoss(true);
  if (typeof resetGordaoBoss === "function") resetGordaoBoss();
  if (typeof resetPdfFight === "function") resetPdfFight();

  playerMesh.rotation.set(0, 0, 0);
  state.mode = "playing";
  switchLocation("yard", 0, -11.5, 0, 0.2, 0.48, 16.5);
  showToast("❤️", "DE VOLTA AO SÍTIO", "Você acordou bem em Pau Arcado! Respeite o Orelha e fique atento à Onça.");
}

function resetDogOrelha() {
  if (!dogOrelha) return;
  dogOrelha.ragdoll = false;
  dogOrelha.ragdollTimer = 0;
  dogOrelha.angry = false;
  dogOrelha.pendingAngry = false;
  dogOrelha.angryTimer = 0;
  dogOrelha.kickCount = 0;
  dogOrelha.vel.set(0, 0, 0);
  dogOrelha.angVel.set(0, 0, 0);
  dogOrelha.mesh.position.copy(dogOrelha.home);
  dogOrelha.mesh.rotation.set(0, 0, 0);
  dogOrelha.target.copy(dogOrelha.home);
  dogOrelha.wait = 1.5;
  if (dogOrelha.eyeMat) {
    dogOrelha.eyeMat.color.setHex(0x111111);
    dogOrelha.eyeMat.emissive.setHex(0x000000);
    dogOrelha.eyeMat.emissiveIntensity = 0;
  }
}

function getSuperMachistaKnockMult() {
  const isSSJ = (state.superMachistaTimer || 0) > 0;
  const isMacho = state.activeTitle === "Macho";
  if (isSSJ && isMacho) return 3.6;
  if (isSSJ) return 2.45;
  if (isMacho) return 1.45;
  return 1.0;
}

function kickOrelha(forceMult = 1.0, skipRangeCheck = false) {
  if (state.location !== "yard" || !dogOrelha) return;
  if (!skipRangeCheck && distXZ(player.pos, dogOrelha.mesh.position) > 3.8) {
    showToast("🐕", "ORELHA", "O Orelha está longe demais!");
    return;
  }
  const dx = dogOrelha.mesh.position.x - player.pos.x;
  const dz = dogOrelha.mesh.position.z - player.pos.z;
  const d = Math.hypot(dx, dz);
  const dirX = d > 0.1 ? dx / d : Math.sin(player.facingYaw);
  const dirZ = d > 0.1 ? dz / d : Math.cos(player.facingYaw);

  // Lança o Orelha voando MUITO longe no modo Super Machista Opressor (principalmente com o Macho!)
  const kbMult = getSuperMachistaKnockMult() * forceMult;
  const power = (14.5 + Math.random() * 3.5) * kbMult;
  const lift = (9.2 + Math.random() * 2.4) * Math.min(2.2, 0.75 + kbMult * 0.45);
  dogOrelha.vel.set(dirX * power, lift, dirZ * power);
  dogOrelha.angVel.set(
    (Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * 7),
    (Math.random() - 0.5) * 14,
    (Math.random() > 0.5 ? 1 : -1) * (9 + Math.random() * 7)
  );
  dogOrelha.ragdoll = true;
  dogOrelha.ragdollTimer = 2.5;
  dogOrelha.mesh.position.y = Math.max(0.38, dogOrelha.mesh.position.y);
  dogOrelha.kickCount = (dogOrelha.kickCount || 0) + 1;

  state.swingTimer = 0.25;
  sfx.play("hit");
  sfx.play("bark");
  spawnParticles(dogOrelha.mesh.position.clone().add(new THREE.Vector3(0, 0.6, 0)), 0xfacc15, 16);

  // Quanto mais chuta, maior a chance de ele levantar FURIOSO (hitkill)!
  if (!dogOrelha.angry && !dogOrelha.pendingAngry && dogOrelha.kickCount >= 3) {
    const angerChance = dogOrelha.kickCount === 3 ? 0.35 : dogOrelha.kickCount === 4 ? 0.7 : 1.0;
    if (Math.random() < angerChance) {
      dogOrelha.pendingAngry = true;
    }
  }

  // Sem spam de notificação ao chutar — só alerta quando ele realmente fica furioso!
}

function kickMaluquinho(forceMult = 1.0, skipRangeCheck = false) {
  if (state.location !== "terminal" || !state.maluquinho.active || !maluquinhoEntity) return false;
  const dist = distXZ(player.pos, maluquinhoEntity.mesh.position);
  if (!skipRangeCheck && dist > 4.0) {
    showToast("🍲", "MENINO MALUQUINHO", "Ele está longe demais para chutar!");
    return false;
  }
  const dx = maluquinhoEntity.mesh.position.x - player.pos.x;
  const dz = maluquinhoEntity.mesh.position.z - player.pos.z;
  const d = Math.hypot(dx, dz);
  const dirX = d > 0.1 ? dx / d : Math.sin(player.facingYaw);
  const dirZ = d > 0.1 ? dz / d : Math.cos(player.facingYaw);

  const kbMult = getSuperMachistaKnockMult() * forceMult;
  const power = (15.0 + Math.random() * 3.0) * kbMult;
  const lift = (8.2 + Math.random() * 2.0) * Math.min(2.2, 0.75 + kbMult * 0.45);
  maluquinhoEntity.vel.set(dirX * power, lift, dirZ * power);
  maluquinhoEntity.angVel.set(
    (Math.random() > 0.5 ? 1 : -1) * 9.5,
    (Math.random() - 0.5) * 12,
    (Math.random() > 0.5 ? 1 : -1) * 8.5
  );
  maluquinhoEntity.ragdoll = true;
  maluquinhoEntity.ragdollTimer = 2.4;
  state.maluquinho.tormentCd = 5.5;
  state.swingTimer = 0.25;
  sfx.play("hit");
  sfx.play("maluquinho");
  spawnParticles(maluquinhoEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0)), 0x38bdf8, 16);
  return true;
}

function attackMaluquinhoWithHoe() {
  if (state.location !== "terminal" || !state.maluquinho.active || !maluquinhoEntity) return false;
  if (state.equippedTool !== "hoe") return false;
  const dist = distXZ(player.pos, maluquinhoEntity.mesh.position);
  const dy = Math.abs(player.pos.y - maluquinhoEntity.mesh.position.y);
  if (dist > 4.4 || dy > 2.5) return false;

  const dx = maluquinhoEntity.mesh.position.x - player.pos.x;
  const dz = maluquinhoEntity.mesh.position.z - player.pos.z;
  const d = Math.hypot(dx, dz);
  const dirX = d > 0.1 ? dx / d : Math.sin(player.facingYaw);
  const dirZ = d > 0.1 ? dz / d : Math.cos(player.facingYaw);

  const hoeDef = typeof HOES !== "undefined" && HOES[state.equippedHoe] ? HOES[state.equippedHoe] : null;
  const hoeBonus = hoeDef && hoeDef.damage ? Math.min(8, hoeDef.damage * 0.15) : 0;
  const power = 17.5 + hoeBonus + Math.random() * 2.5;

  if (maluquinhoEntity.ragdoll) {
    maluquinhoEntity.vel.x = THREE.MathUtils.clamp(maluquinhoEntity.vel.x * 0.45 + dirX * power, -28, 28);
    maluquinhoEntity.vel.z = THREE.MathUtils.clamp(maluquinhoEntity.vel.z * 0.45 + dirZ * power, -28, 28);
    maluquinhoEntity.vel.y = Math.max(maluquinhoEntity.vel.y, 7.8);
  } else {
    maluquinhoEntity.vel.set(dirX * power, 8.8 + Math.random() * 1.8, dirZ * power);
  }
  maluquinhoEntity.angVel.set(
    (Math.random() > 0.5 ? 1 : -1) * 10.5,
    (Math.random() - 0.5) * 13,
    (Math.random() > 0.5 ? 1 : -1) * 9.5
  );
  maluquinhoEntity.ragdoll = true;
  maluquinhoEntity.ragdollTimer = 2.6;
  state.maluquinho.tormentCd = 6.0;
  state.swingTimer = 0.28;
  sfx.play("hit");
  sfx.play("maluquinho");
  spawnParticles(maluquinhoEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.1, 0)), 0x38bdf8, 18);
  spawnFloatingText(maluquinhoEntity.mesh.position.clone().add(new THREE.Vector3(0, 2.2, 0)), "⛏️💥 ENXADADA!", "#38bdf8");
  return true;
}


const _filipeBaseSkinCol = new THREE.Color(0xf1cba8);
const _filipeRageSkinCol = new THREE.Color(0xdc2626);
const _filipeBaseShadeCol = new THREE.Color(0xdfb28b);
const _filipeRageShadeCol = new THREE.Color(0x991b1b);
const _filipeBaseShirtCol = new THREE.Color(0xf8fafc);
const _filipeRageShirtCol = new THREE.Color(0xfca5a5);

function clearFilipeFireballs() {
  for (let i = filipeFireballs.length - 1; i >= 0; i--) {
    if (filipeFireballs[i].mesh) scene.remove(filipeFireballs[i].mesh);
    filipeFireballs.splice(i, 1);
  }
  if (typeof marceloKiBlasts !== "undefined") {
    for (let i = marceloKiBlasts.length - 1; i >= 0; i--) {
      if (marceloKiBlasts[i].mesh) scene.remove(marceloKiBlasts[i].mesh);
      marceloKiBlasts.splice(i, 1);
    }
  }
  if (typeof marceloBeamMesh !== "undefined" && marceloBeamMesh) {
    marceloBeamMesh.visible = false;
  }
  if (typeof thrownBombs !== "undefined") {
    for (let i = thrownBombs.length - 1; i >= 0; i--) {
      if (thrownBombs[i].mesh) scene.remove(thrownBombs[i].mesh);
      thrownBombs.splice(i, 1);
    }
  }
  if (typeof pdfProjectiles !== "undefined") {
    for (let i = pdfProjectiles.length - 1; i >= 0; i--) {
      if (pdfProjectiles[i].mesh) scene.remove(pdfProjectiles[i].mesh);
      pdfProjectiles.splice(i, 1);
    }
  }
}

function updateFilipeRageVisuals() {
  if (!filipeEntity) return;
  const f = filipeEntity;
  const rage = f.bossMode ? 1.0 : Math.min(1, (f.kickCount || 0) / 50);

  if (f.skinMat) {
    f.skinMat.color.copy(_filipeBaseSkinCol).lerp(_filipeRageSkinCol, rage);
    if (f.bossMode) {
      f.skinMat.emissive.setHex(0xdc2626);
      f.skinMat.emissiveIntensity = 0.62;
    } else if (rage > 0.2) {
      f.skinMat.emissive.setHex(0x991b1b);
      f.skinMat.emissiveIntensity = (rage - 0.2) * 0.55;
    } else {
      f.skinMat.emissive.setHex(0x000000);
      f.skinMat.emissiveIntensity = 0;
    }
  }
  if (f.skinShadeMat) {
    f.skinShadeMat.color.copy(_filipeBaseShadeCol).lerp(_filipeRageShadeCol, rage);
  }
  if (f.shirtMat) {
    // Camisa fica levemente avermelhada/incandescente só perto do limite de raiva e no Modo Boss
    const shirtT = f.bossMode ? 0.55 : Math.max(0, (rage - 0.65) * 1.1);
    f.shirtMat.color.copy(_filipeBaseShirtCol).lerp(_filipeRageShirtCol, shirtT);
    f.shirtMat.emissive.setHex(f.bossMode ? 0x7f1d1d : 0x000000);
    f.shirtMat.emissiveIntensity = f.bossMode ? 0.35 : 0;
  }
  if (f.eyePupilMat && f.eyeWhiteMat) {
    if (f.bossMode) {
      f.eyePupilMat.color.setHex(0xfef08a);
      f.eyeWhiteMat.color.setHex(0xef4444);
    } else {
      f.eyePupilMat.color.setHex(0x6b3a1e); // Olhos marrons normais
      f.eyeWhiteMat.color.setHex(rage > 0.72 ? 0xfecaca : 0xf8fafc);
    }
  }
  if (f.brows && f.brows.length) {
    const browTilt = 0.24 + rage * 0.34;
    f.brows.forEach((b) => {
      b.mesh.rotation.z = b.side * browTilt;
    });
  }
  if (f.bossAura) {
    f.bossAura.visible = !!f.bossMode;
  }
  if (f.bodyGroup) {
    const sc = f.bossMode ? 1.28 : 1.0 + rage * 0.08;
    f.bodyGroup.scale.set(0.64 * sc, 0.56 * sc, 0.64 * sc);
  }
}

function activateFilipeBoss() {
  if (!filipeEntity || filipeEntity.bossMode) return;
  const f = filipeEntity;
  f.bossMode = true;
  f.hp = 500;
  f.maxHp = 500;
  f.ragdoll = false;
  f.ragdollTimer = 0;
  f.returning = false;
  f.vel.set(0, 0, 0);
  f.angVel.set(0, 0, 0);
  f.hitFlash = 0;
  f.slowTimer = 0;
  f.burnTimer = 0;
  f.fireballCd = 1.8;
  f.shotCount = 0;
  f.swoopClock = 0;
  f.flyAngle = Math.atan2(f.mesh.position.z - player.pos.z, f.mesh.position.x - player.pos.x);
  if (f.bodyGroup) f.bodyGroup.rotation.set(0, 0, 0);
  f.mesh.position.y = Math.max(f.mesh.position.y, getFloorYAt(f.mesh.position.x, f.mesh.position.z) + 2.6);

  updateFilipeRageVisuals();
  sfx.play("roar");
  spawnParticles(f.mesh.position.clone().add(new THREE.Vector3(0, 0.9, 0)), 0xef4444, 34);
  spawnParticles(f.mesh.position.clone().add(new THREE.Vector3(0, 1.1, 0)), 0xf97316, 28);
  spawnFloatingText(f.mesh.position.clone().add(new THREE.Vector3(0, 2.0, 0)), "🔥😡 CHEGAAA!! AGORA VOCÊ VAI VER!!", "#ef4444");
  f.superChargeTimer = 0;
  f.attackPhase = "ranged";
  f.phaseTimer = 3.5;
  f.specialCd = 5.5;
  if (f.superChargeOrb) f.superChargeOrb.visible = false;
  showDayBanner("🔥😡 FILIPE TA PUTASSO!!! CHAME O PROFESSOR MARCELO NO TEAMS OU NA ESCOLA!");
  updateHUD();
}

function resetFilipeBoss(resetKicks = false) {
  if (!filipeEntity) return;
  const f = filipeEntity;
  clearFilipeFireballs();
  f.bossMode = false;
  f.superChargeTimer = 0;
  if (f.superChargeOrb) f.superChargeOrb.visible = false;
  if (typeof marceloFightEntity !== "undefined" && marceloFightEntity) {
    marceloFightEntity.active = false;
    marceloFightEntity.mesh.visible = false;
    marceloFightEntity.hp = marceloFightEntity.maxHp;
    if (marceloFightEntity.chargeOrb) marceloFightEntity.chargeOrb.visible = false;
  }
  if (typeof setActiveSceneVisibility === "function") setActiveSceneVisibility();
  f.hp = 500;
  f.maxHp = 500;
  f.hitFlash = 0;
  f.slowTimer = 0;
  f.burnTimer = 0;
  f.ragdoll = false;
  f.ragdollTimer = 0;
  f.returning = false;
  f.vel.set(0, 0, 0);
  f.angVel.set(0, 0, 0);
  if (resetKicks) f.kickCount = 0;
  if (f.bodyGroup) f.bodyGroup.rotation.set(0, 0, 0);
  if (f.waypoints && f.waypoints.length) {
    f.mesh.position.set(f.waypoints[0][0], 0.2, f.waypoints[0][1]);
    f.wpIndex = 1;
  }
  updateFilipeRageVisuals();
  updateHUD();
}

function summonMarceloVsFilipe(source = "teams") {
  if (!filipeEntity || !filipeEntity.bossMode || !marceloFightEntity) return false;
  const m = marceloFightEntity;
  if (m.active && m.phase !== "victory") {
    showToast("👨‍🏫", "MARCELO JÁ ESTÁ LUTANDO!", "O Professor Marcelo já está voando lá fora segurando o Filipe!");
    return false;
  }

  m.active = true;
  m.targetBoss = "filipe";
  m.hp = 750;
  m.maxHp = 750;
  m.hitFlash = 0;
  m.phase = "ranged";
  m.phaseTimer = 3.2;
  m.kiBurstLeft = 0;
  m.kiCd = 0.8;
  m.meleeCd = 0;
  m.specialCd = 5.5;
  m.kameTimer = 0;
  m.kameHitDone = false;
  m.victoryTimer = 0;
  m.shoutCd = 1.2;
  m.orbitAngle = Math.random() * Math.PI * 2;
  if (m.bodyGroup) m.bodyGroup.rotation.set(0, 0, 0);
  if (m.chargeOrb) m.chargeOrb.visible = false;
  if (marceloBeamMesh) marceloBeamMesh.visible = false;

  if (state.location === "etec_inside") {
    switchLocation("etec", 0, 14.5, 0, 0, 0.36, 20.0);
  }

  const spawnX = filipeEntity.mesh.position.x > 20 ? filipeEntity.mesh.position.x - 10 : 2.0;
  const spawnZ = filipeEntity.mesh.position.z > 20 ? filipeEntity.mesh.position.z - 8 : 16.0;
  m.mesh.position.set(THREE.MathUtils.clamp(spawnX, -30, 86), 4.2, THREE.MathUtils.clamp(spawnZ, -20, 68));
  m.mesh.visible = true;

  filipeEntity.attackPhase = "ranged";
  filipeEntity.phaseTimer = 3.2;
  filipeEntity.specialCd = 6.2;

  setActiveSceneVisibility();
  sfx.play("kamehameha");
  spawnParticles(m.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0x38bdf8, 32);
  spawnFloatingText(
    m.mesh.position.clone().add(new THREE.Vector3(0, 2.5, 0)),
    "👨‍🏫⚡ OH MEU! FILIPE, PARA COM ISSO!! Ô PESSOAL, EU PARO OS MENINOS!!",
    "#38bdf8"
  );
  showDayBanner(
    source === "teams"
      ? "💼 TEAMS RECEBIDO! PROFESSOR MARCELO DECOLOU PRA PARAR O FILIPE!"
      : "👨‍🏫⚡ PROFESSOR MARCELO SAIU VOANDO PRA PARAR O FILIPE!"
  );
  updateHUD();
  return true;
}

function damageMarceloBoss(dmg, hitPos = null, fromHost = false) {
  if (!marceloFightEntity || !marceloFightEntity.active || marceloFightEntity.phase === "victory") return;
  const m = marceloFightEntity;
  const p = hitPos || m.mesh.position.clone().add(new THREE.Vector3(0, 1.3, 0));
  if (!fromHost && typeof sendOnlineBossHit === "function" && sendOnlineBossHit("marcelo", dmg)) {
    spawnParticles(p, 0xef4444, 10);
    spawnFloatingText(p.clone().add(new THREE.Vector3(0, 0.6, 0)), `-${Math.round(dmg)} HP`, "#fca5a5");
    return;
  }
  m.hp = Math.max(0, m.hp - dmg);
  m.hitFlash = 0.2;
  spawnParticles(p, 0xef4444, 10);
  spawnFloatingText(p.clone().add(new THREE.Vector3(0, 0.6, 0)), `-${Math.round(dmg)} HP`, "#fca5a5");
  if (m.hp <= 0) {
    m.active = false;
    m.mesh.visible = false;
    if (m.chargeOrb) m.chargeOrb.visible = false;
    if (marceloBeamMesh) marceloBeamMesh.visible = false;
    sfx.play("hit");
    spawnParticles(m.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0x38bdf8, 24);
    spawnFloatingText(
      m.mesh.position.clone().add(new THREE.Vector3(0, 2.0, 0)),
      "😵 Oh meu, esse menino tá agitado demais... Ô pessoal, segura ele aí enquanto eu recupero o fôlego!",
      "#bae6fd"
    );
    showDayBanner("😵 PROFESSOR MARCELO RECUOU PRA RECUPERAR O KI! CHAME DE NOVO OU FINALIZE O FILIPE!");
    setActiveSceneVisibility();
  }
  updateHUD();
}

function defeatFilipeBoss(byMarcelo = false) {
  if (!filipeEntity || !filipeEntity.bossMode) return;
  const f = filipeEntity;
  const pos = f.mesh.position.clone();
  f.bossDefeats = (f.bossDefeats || 0) + 1;
  clearFilipeFireballs();
  f.bossMode = false;
  f.superChargeTimer = 0;
  if (f.superChargeOrb) f.superChargeOrb.visible = false;
  f.kickCount = 0;
  f.hp = 500;
  f.hitFlash = 0;
  f.slowTimer = 0;
  f.burnTimer = 0;
  f.ragdoll = true;
  f.ragdollTimer = 2.8;
  f.vel.set((Math.random() - 0.5) * 6, 6.5, (Math.random() - 0.5) * 6);
  f.angVel.set(9, 12, -9);
  updateFilipeRageVisuals();

  if (marceloFightEntity && marceloFightEntity.active) {
    marceloFightEntity.phase = "victory";
    marceloFightEntity.victoryTimer = 4.8;
    if (marceloFightEntity.chargeOrb) marceloFightEntity.chargeOrb.visible = false;
    if (marceloBeamMesh) marceloBeamMesh.visible = false;
    spawnFloatingText(
      marceloFightEntity.mesh.position.clone().add(new THREE.Vector3(0, 2.4, 0)),
      "👨‍🏫 Oh meu, prontinho! Ô pessoal, agora olha o documento que mandei aí no Teams!",
      "#38bdf8"
    );
  }

  state.money += 350;
  state.reputation += 3;
  sfx.play("upgrade");
  sfx.play("goal");
  spawnParticles(pos.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xfacc15, 36);
  spawnParticles(pos.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xf97316, 26);
  spawnFloatingText(pos.clone().add(new THREE.Vector3(0, 1.6, 0)), "🏆 FILIPE ACALMOU! +R$ 350", "#facc15");
  showDayBanner(
    byMarcelo
      ? "🏆 PROFESSOR MARCELO PAROU O FILIPE! +R$ 350,00 & +3 ⭐ REPUTAÇÃO!"
      : "🏆 VOCÊ DERROTOU O FILIPE! +R$ 350,00 & +3 ⭐ REPUTAÇÃO!"
  );
  updateHUD();
  saveGame();
}

function damageFilipeBoss(dmg, hitPos = null, byMarcelo = false, fromHost = false) {
  if (!filipeEntity || !filipeEntity.bossMode) return false;
  const f = filipeEntity;
  const p = hitPos || f.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0));
  if (!fromHost && typeof sendOnlineBossHit === "function" && sendOnlineBossHit("filipe", dmg)) {
    spawnParticles(p, byMarcelo ? 0x38bdf8 : 0xfacc15, 10);
    spawnFloatingText(p.clone().add(new THREE.Vector3(0, 0.5, 0)), `-${Math.round(dmg)} HP`, byMarcelo ? "#7dd3fc" : "#facc15");
    return true;
  }
  f.hp = Math.max(0, f.hp - dmg);
  f.hitFlash = 0.22;
  spawnParticles(p, byMarcelo ? 0x38bdf8 : 0xfacc15, 10);
  spawnFloatingText(p.clone().add(new THREE.Vector3(0, 0.5, 0)), `-${Math.round(dmg)} HP`, byMarcelo ? "#7dd3fc" : "#facc15");
  if (f.hp <= 0) {
    defeatFilipeBoss(byMarcelo);
  } else {
    updateHUD();
  }
  return true;
}

let hoeAttackLastMs = 0;
const HOE_ATTACK_COOLDOWN_MS = 420;
function consumeHoeAttackCooldown() {
  const now = performance.now();
  if (now - hoeAttackLastMs < HOE_ATTACK_COOLDOWN_MS) return false;
  hoeAttackLastMs = now;
  return true;
}

function attackFilipeBossWithHoe() {
  if (state.location !== "etec" || !filipeEntity || !filipeEntity.bossMode) return false;
  const held = getHeldItem();
  if (!held || !held.hoeId) return false;
  if (!consumeHoeAttackCooldown()) return true;
  const hoe = getActiveHoe();
  state.swingTimer = 0.3;
  const f = filipeEntity;
  const distH = distXZ(player.pos, f.mesh.position);
  const distY = Math.abs((player.pos.y + 1.2) - (f.mesh.position.y + 0.8));
  if (distH > 4.6 || distY > 3.6) {
    sfx.play("dig");
    spawnFloatingText(player.pos.clone().add(new THREE.Vector3(0, 2.0, 0)), "🔥 Muito alto! Use Escopeta ou espere o rasante!", "#facc15");
    return true;
  }
  sfx.play("hit");
  if (hoe.burnDamage) f.burnTimer = 3.0;
  if (hoe.slowDuration) f.slowTimer = hoe.slowDuration;
  damageFilipeBoss(hoe.damage, f.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0)));
  return true;
}

function kickFilipe(powerMult = 1.0) {
  if (state.location !== "etec" || !filipeEntity) return false;
  const f = filipeEntity;
  if (f.bossMode) {
    sfx.play("roar");
    spawnFloatingText(f.mesh.position.clone().add(new THREE.Vector3(0, 1.6, 0)), "🤬 CHUTE NÃO FUNCIONA NO MODO BOSS!", "#ef4444");
    return false;
  }
  const dist = distXZ(player.pos, f.mesh.position);
  if (dist > 3.8 && powerMult === 1.0) {
    showToast("👟", "FILIPE NO PARQUINHO", "Chegue mais perto do Filipe para chutar!");
    return false;
  }
  f.kickCount = (f.kickCount || 0) + 1;
  state.swingTimer = 0.25;

  // NO CHUTE 50: FILIPE EXPLODE DE RAIVA, LEVANTA VOO E VIRA BOSS DE 500 HP!
  if (f.kickCount >= 50) {
    activateFilipeBoss();
    return true;
  }

  const dx = f.mesh.position.x - player.pos.x;
  const dz = f.mesh.position.z - player.pos.z;
  const d = Math.hypot(dx, dz);
  const dirX = d > 0.1 ? dx / d : Math.sin(player.facingYaw);
  const dirZ = d > 0.1 ? dz / d : Math.cos(player.facingYaw);

  const kbMult = getSuperMachistaKnockMult() * powerMult;
  const power = (15.5 + Math.random() * 3.5) * kbMult;
  f.vel.set(dirX * power, (8.6 + Math.random() * 2.2) * Math.min(2.25, 0.75 + kbMult * 0.45), dirZ * power);
  f.angVel.set(
    (Math.random() > 0.5 ? 1 : -1) * 11.0,
    (Math.random() - 0.5) * 14.0,
    (Math.random() > 0.5 ? 1 : -1) * 9.5
  );
  f.ragdoll = true;
  f.ragdollTimer = 2.0;
  f.returning = false;
  f.jumpOffset = 0;
  f.jumpVy = 0;

  updateFilipeRageVisuals();
  sfx.play("hit");
  const sparkCol = f.kickCount >= 35 ? 0xef4444 : f.kickCount >= 18 ? 0xf97316 : 0xf8fafc;
  spawnParticles(f.mesh.position.clone().add(new THREE.Vector3(0, 0.7, 0)), sparkCol, 14);

  const k = f.kickCount;
  const msg =
    k >= 45
      ? `🔥🤬 (${k}/50) EU VOU EXPLODIR ESSA PORRA TODA, CARALHO!!`
      : k >= 35
        ? `😡🔥 (${k}/50) SEU FILHO DA PUTA, TU VAI SE FUDER!!`
        : k >= 20
          ? `🤬 (${k}/50) TÔ PUTASSO PRA CARALHO, ARROMBADO!!`
          : `😠 (${k}/50) PARA DE ME CHUTAR, PORRA!!`;
  spawnFloatingText(f.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0)), msg, k >= 35 ? "#ef4444" : "#f87171");
  return true;
}

function damageWildWestJaguar(wj, dmg) {
  if (!wj || !wj.alive) return false;
  wj.hp = Math.max(0, wj.hp - dmg);
  wj.hitFlash = 0.18;
  sfx.play("hit");
  spawnParticles(wj.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xf59e0b, 12);
  if (wj.hp > 0) {
    spawnFloatingText(wj.mesh.position.clone().add(new THREE.Vector3(0, 1.9, 0)), `🐆 -${Math.round(dmg)} HP (${Math.round(wj.hp)}/${wj.maxHp})`, "#fde68a");
    return true;
  }
  wj.alive = false;
  wj.respawnTimer = 65.0;
  wj.mesh.visible = false;
  state.money = Math.round((state.money + wj.reward) * 100) / 100;
  state.totalEarned = Math.round(((state.totalEarned || 0) + wj.reward) * 100) / 100;
  sfx.play("sell");
  spawnParticles(wj.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xfacc15, 22);
  spawnFloatingText(wj.mesh.position.clone().add(new THREE.Vector3(0, 2.1, 0)), `🐆 ONÇA DERROTADA! +${formatBRL(wj.reward)}`, "#4ade80");
  updateHUD();
  saveGame();
  return true;
}

function spawnJaguar() {
  if (!jaguarEntity || state.jaguar.active || state.jaguarDefeated || state.location !== "yard") return;
  let invPos = null;
  if (typeof wildWestJaguars !== "undefined" && wildWestJaguars.length > 0) {
    const aliveWild = wildWestJaguars.filter((w) => w.alive && !w.invading);
    if (aliveWild.length === 0) return; // Sem onças vivas na Mata Oeste para invadir agora!
    const chosen = aliveWild[Math.floor(Math.random() * aliveWild.length)];
    chosen.invading = true;
    chosen.mesh.visible = false;
    invPos = chosen.mesh.position.clone();
  }
  const b = getFarmBounds();
  const best = invPos || new THREE.Vector3(b.minX + 2.0, 0, -14.0);
  jaguarEntity.mesh.position.copy(best);
  jaguarEntity.mesh.rotation.set(0, 0, 0);
  jaguarEntity.mesh.visible = true;
  if (jaguarEntity.tagMesh) jaguarEntity.tagMesh.visible = true;
  state.jaguar.active = true;
  state.jaguar.hp = state.jaguar.maxHp;
  state.jaguar.attackCd = 1.0;
  state.jaguar.hitFlash = 0;
  state.jaguar.slowTimer = 0;
  state.jaguar.burnTimer = 0;
  sfx.play("roar");
  showToast("🐆", "Onça na fazenda", "Uma onça apareceu no sítio.");
  updateHUD();
}

// Onça derrotada: pelo jogador fica caída (pode ser DOMADA); por Marcelo ou pela Onça domada, foge/morre
function defeatJaguar(byWho = "player") {
  if (!jaguarEntity) return;
  state.jaguar.active = false;
  if (typeof wildWestJaguars !== "undefined") {
    wildWestJaguars.forEach((w) => {
      if (w.invading) {
        w.invading = false;
        w.alive = false;
        w.respawnTimer = 80.0;
        w.mesh.visible = false;
      }
    });
  }
  state.jaguar.spawnCooldown = 210;
  state.jaguar.burnTimer = 0;
  state.jaguar.slowTimer = 0;
  jaguarEntity.bodyMat.emissive.setHex(0x000000);
  jaguarEntity.bodyMat.emissiveIntensity = 0;
  state.playerHp = state.maxHp;

  if (byWho === "player") {
    state.jaguarDefeated = true;
    state.jaguarDownTimer = 30;
    state.jaguarDownPos = { x: jaguarEntity.mesh.position.x, z: jaguarEntity.mesh.position.z };
    // Onça deitada de lado, atordoada
    jaguarEntity.mesh.rotation.z = Math.PI / 2;
    jaguarEntity.mesh.position.y = 0.45;
    if (jaguarEntity.tagMesh) jaguarEntity.tagMesh.visible = false;
    state.money += 120;
    sfx.play("upgrade");
    showToast("🐆", "Onça derrotada (+R$ 120)", state.hasTamedJaguar ? "Aproxime-se para soltar (+R$ 40)." : "Aproxime-se e aperte E para domar.");
  } else {
    jaguarEntity.mesh.visible = false;
    state.money += 40;
    sfx.play("upgrade");
    const who = byWho === "marcelo" ? "O Marcelo" : "Sua Onça domada";
    showDayBanner(`🛡️ ${who.toUpperCase()} DERROTOU A ONÇA SELVAGEM! +R$ 40`);
    
  }
  updateHUD();
  saveGame();
}

function tameJaguar() {
  if (!state.jaguarDefeated || !jaguarEntity) return;
  state.jaguarDefeated = false;
  jaguarEntity.mesh.visible = false;
  jaguarEntity.mesh.rotation.z = 0;
  jaguarEntity.mesh.position.y = 0;
  if (state.hasTamedJaguar) {
    state.money += 40;
    sfx.play("sell");
    showToast("🌳", "ONÇA SOLTA NA MATA", "Você soltou a Onça longe da fazenda e ganhou R$ 40 do IBAMA de Pau Arcado!");
  } else {
    state.hasTamedJaguar = true;
    state.tamedJaguarHp = state.tamedJaguarMaxHp || 120;
    state.tamedJaguarDown = false;
    state.tamedJaguarRecoverTimer = 0;
    if (tamedJaguarEntity) {
      tamedJaguarEntity.mesh.position.set(state.jaguarDownPos.x, 0, state.jaguarDownPos.z);
      tamedJaguarEntity.mesh.rotation.z = 0;
      tamedJaguarEntity.target.copy(tamedJaguarEntity.mesh.position);
      tamedJaguarEntity.mesh.visible = state.location === "yard";
    }
    sfx.play("upgrade");
    spawnParticles(new THREE.Vector3(state.jaguarDownPos.x, 1.2, state.jaguarDownPos.z), 0xf472b6, 22);
    showToast("🐆", "Onça domada", "R para montar • F para ir à Estação.");
    
  }
  updateHUD();
  saveGame();
}

function damageJaguar(amount, sourcePos, knockback = 2.8, fromHost = false) {
  if (!state.jaguar.active || !jaguarEntity) return;
  if (!fromHost && typeof sendOnlineBossHit === "function" && sendOnlineBossHit("jaguar", amount, { sx: sourcePos ? sourcePos.x : player.pos.x, sz: sourcePos ? sourcePos.z : player.pos.z, kb: knockback })) {
    spawnParticles(jaguarEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xfacc15, 14);
    return;
  }
  state.jaguar.hp = Math.max(0, state.jaguar.hp - amount);
  state.jaguar.hitFlash = 0.25;
  const kx = jaguarEntity.mesh.position.x - sourcePos.x;
  const kz = jaguarEntity.mesh.position.z - sourcePos.z;
  const klen = Math.hypot(kx, kz) || 1;
  const b = getFarmBounds();
  jaguarEntity.mesh.position.x = THREE.MathUtils.clamp(jaguarEntity.mesh.position.x + (kx / klen) * knockback, b.minX + 1, b.maxX - 1);
  jaguarEntity.mesh.position.z = THREE.MathUtils.clamp(jaguarEntity.mesh.position.z + (kz / klen) * knockback, -27.5, 28.0);
  spawnParticles(jaguarEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xfacc15, 14);
  spawnParticles(jaguarEntity.mesh.position.clone().add(new THREE.Vector3(0, 0.9, 0)), 0xef4444, 8);
}

function attackJaguarWithHoe() {
  if (!state.jaguar.active || !jaguarEntity || state.location !== "yard") return false;
  if (state.equippedTool !== "hoe") {
    sfx.play("error");
    showToast("⛏️", "Segure a Enxada", "Selecione uma enxada na hotbar.");
    return true;
  }
  if (!consumeHoeAttackCooldown()) return true;
  const hoe = getActiveHoe();
  state.swingTimer = 0.3;
  const dist = distXZ(player.pos, jaguarEntity.mesh.position);
  if (dist > 4.2) {
    sfx.play("dig");
    showToast(hoe.emoji, "GOLPE DE ENXADA!", "Chegue um pouco mais perto da Onça para acertar!");
    return true;
  }
  sfx.play("hit");
  damageJaguar(hoe.damage, player.pos, hoe.knockback);

  // Efeitos especiais das Enxadas
  let effectMsg = "";
  if (hoe.burnDamage) {
    state.jaguar.burnTimer = 3.0;
    effectMsg = " 🔥 Queimando!";
    spawnParticles(jaguarEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xf97316, 16);
  }
  if (hoe.slowDuration) {
    state.jaguar.slowTimer = hoe.slowDuration;
    effectMsg = " ❄️ Congelada!";
    spawnParticles(jaguarEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0x7dd3fc, 16);
  }
  if (hoe.id === "relampago") {
    effectMsg = " ⚡ Eletrocutada!";
    spawnParticles(jaguarEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.6, 0)), 0xfde047, 20);
  }
  if (hoe.id === "diamante") {
    effectMsg = " 💎 Golpe Crítico!";
    spawnParticles(jaguarEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.3, 0)), 0x67e8f9, 20);
  }

  if (state.jaguar.hp <= 0) {
    defeatJaguar("player");
  } else {
    spawnFloatingText(jaguarEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.3, 0)), `-${hoe.damage} HP${effectMsg}`, "#facc15");
  }
  updateHUD();
  return true;
}

// Animais da Fazenda

function resetAlligator() {
  if (!alligatorEntity) return;
  alligatorEntity.hp = alligatorEntity.maxHp;
  alligatorEntity.alive = true;
  alligatorEntity.respawnTimer = 0;
  alligatorEntity.attackCd = 0;
  alligatorEntity.lungeCd = 3.8;
  alligatorEntity.provokedTimer = 0;
  alligatorEntity.biteAnim = 0;
  alligatorEntity.hitFlash = 0;
  alligatorEntity.aggro = false;
  state.alligatorDefeated = false;
  state.alligatorDownTimer = 0;
  alligatorEntity.mesh.visible = state.location === "yard";
  alligatorEntity.mesh.rotation.set(0, 0, 0);
  alligatorEntity.mesh.position.set(LAKE_CENTER_X + 2.4, LAKE_WATER_Y - 0.16, LAKE_CENTER_Z - 1.4);
  if (alligatorEntity.jawGroup) alligatorEntity.jawGroup.rotation.x = 0;
  if (alligatorEntity.bodyMat) {
    alligatorEntity.bodyMat.emissive.setHex(0x000000);
    alligatorEntity.bodyMat.emissiveIntensity = 0;
  }
}

function damageAlligator(amount, sourcePos, knockback = 2.6, fromHost = false) {
  if (!alligatorEntity || !alligatorEntity.alive) return;
  if (!fromHost && typeof sendOnlineBossHit === "function" && sendOnlineBossHit("alligator", amount, { sx: sourcePos ? sourcePos.x : player.pos.x, sz: sourcePos ? sourcePos.z : player.pos.z, kb: knockback })) {
    spawnParticles(alligatorEntity.mesh.position.clone().add(new THREE.Vector3(0, 0.5, 0)), 0x38bdf8, 12);
    return;
  }
  // Escamas grossas blindadas: reduz 20% do dano e deixa o Jacaré provocado!
  const effDmg = Math.max(4, Math.round(amount * 0.8));
  alligatorEntity.hp = Math.max(0, alligatorEntity.hp - effDmg);
  alligatorEntity.hitFlash = 0.24;
  alligatorEntity.provokedTimer = 22.0;
  alligatorEntity.aggro = true;
  const dx = alligatorEntity.mesh.position.x - sourcePos.x;
  const dz = alligatorEntity.mesh.position.z - sourcePos.z;
  const d = Math.hypot(dx, dz) || 1;
  let nx = alligatorEntity.mesh.position.x + (dx / d) * (knockback * 0.65);
  let nz = alligatorEntity.mesh.position.z + (dz / d) * (knockback * 0.65);
  const ldx = nx - LAKE_CENTER_X;
  const ldz = nz - LAKE_CENTER_Z;
  const ld = Math.hypot(ldx, ldz);
  if (ld > 9.4) {
    nx = LAKE_CENTER_X + (ldx / ld) * 9.4;
    nz = LAKE_CENTER_Z + (ldz / ld) * 9.4;
  }
  alligatorEntity.mesh.position.x = nx;
  alligatorEntity.mesh.position.z = nz;
  spawnParticles(alligatorEntity.mesh.position.clone().add(new THREE.Vector3(0, 0.5, 0)), 0x38bdf8, 12);

  if (alligatorEntity.hp <= 0) {
    alligatorEntity.alive = false;
    alligatorEntity.respawnTimer = 85.0;
    alligatorEntity.aggro = false;
    alligatorEntity.provokedTimer = 0;
    state.alligatorDefeated = true;
    state.alligatorDownTimer = 38.0;
    const shoreX = LAKE_CENTER_X - 7.9;
    const shoreZ = LAKE_CENTER_Z + 0.8;
    state.alligatorDownPos = { x: shoreX, z: shoreZ };
    alligatorEntity.mesh.visible = true;
    alligatorEntity.mesh.position.set(shoreX, 0.22, shoreZ);
    alligatorEntity.mesh.rotation.set(0, 0.4, Math.PI * 0.85);
    state.money += 180;
    sfx.play("upgrade");
    spawnParticles(new THREE.Vector3(shoreX, 0.8, shoreZ), 0xfacc15, 28);
    showToast("🐊", "Jacaré derrotado (+R$ 180)", state.hasTamedAlligator ? "Aproxime-se para soltar (+R$ 80)." : "Aproxime-se e aperte E para domar.");
    updateHUD();
    saveGame();
  }
}

function tameAlligator() {
  if (!state.alligatorDefeated || !alligatorEntity) return;
  state.alligatorDefeated = false;
  state.alligatorDownTimer = 0;
  alligatorEntity.mesh.visible = false;
  alligatorEntity.mesh.rotation.set(0, 0, 0);
  if (state.hasTamedAlligator) {
    state.money += 80;
    sfx.play("sell");
    showToast("🌊", "JACARÉ SOLTO NO LAGO", "Você devolveu o Jacaré ao lago e ganhou R$ 80!");
  } else {
    state.hasTamedAlligator = true;
    state.tamedAlligatorHp = state.tamedAlligatorMaxHp || 180;
    state.tamedAlligatorInBarn = false;
    if (typeof tamedAlligatorEntity !== "undefined" && tamedAlligatorEntity) {
      tamedAlligatorEntity.mesh.position.set(state.alligatorDownPos.x, 0.08, state.alligatorDownPos.z);
      tamedAlligatorEntity.mesh.rotation.set(0, 0, 0);
      tamedAlligatorEntity.mesh.visible = state.location === "yard";
    }
    sfx.play("upgrade");
    spawnParticles(new THREE.Vector3(state.alligatorDownPos.x, 1.0, state.alligatorDownPos.z), 0x10b981, 26);
    showToast("🐊", "Jacaré domado", "R para montar ou guarde no Estábulo.");
  }
  updateHUD();
  saveGame();
}

function syncSpecialPetsVisual() {
  if (typeof tamedJaguarEntity !== "undefined" && tamedJaguarEntity) {
    if (state.hasTamedJaguar && state.tamedJaguarInBarn) {
      tamedJaguarEntity.mesh.visible = state.location === "yard" && state.landLevel >= 1;
      tamedJaguarEntity.mesh.position.set(-50.3, 0.14, -21.2);
      tamedJaguarEntity.mesh.rotation.set(0, 0.4, 0);
      if (typeof setJagTagVisible === "function") setJagTagVisible(tamedJaguarEntity, false);
    }
  }
  if (typeof tamedAlligatorEntity !== "undefined" && tamedAlligatorEntity) {
    if (!state.hasTamedAlligator || state.location !== "yard") {
      tamedAlligatorEntity.mesh.visible = false;
    } else if (state.tamedAlligatorInBarn) {
      tamedAlligatorEntity.mesh.visible = state.landLevel >= 1;
      tamedAlligatorEntity.mesh.position.set(-40.9, 0.24, -21.2);
      tamedAlligatorEntity.mesh.rotation.set(0, -0.5, 0);
    } else {
      tamedAlligatorEntity.mesh.visible = true;
    }
  }
}

function setJaguarInBarn(putInBarn) {
  if (!state.hasTamedJaguar) return;
  if (putInBarn) {
    if (state.ridingJaguar && typeof dismountTamedJaguar === "function") dismountTamedJaguar(true);
    state.tamedJaguarInBarn = true;
    state.tamedJaguarDown = false;
    state.tamedJaguarRecoverTimer = 0;
    state.tamedJaguarHp = state.tamedJaguarMaxHp || 120;
    syncSpecialPetsVisual();
    sfx.play("plant");
    showToast("🏠", "Onça no Estábulo", "Vida restaurada.");
  } else {
    state.tamedJaguarInBarn = false;
    if (tamedJaguarEntity) {
      tamedJaguarEntity.mesh.position.set(-45.6, 0.08, -17.4);
      tamedJaguarEntity.mesh.visible = state.location === "yard";
    }
    sfx.play("bark");
    showToast("🐆", "Onça solta", "Patrulhando o sítio.");
  }
  updateHUD();
  saveGame();
}

function setAlligatorInBarn(putInBarn) {
  if (!state.hasTamedAlligator) return;
  if (putInBarn) {
    if (state.ridingAlligator) dismountTamedAlligator(true);
    state.tamedAlligatorInBarn = true;
    state.tamedAlligatorHp = state.tamedAlligatorMaxHp || 180;
    syncSpecialPetsVisual();
    sfx.play("splash");
    showToast("🏠", "Jacaré no Estábulo", "Vida restaurada.");
  } else {
    state.tamedAlligatorInBarn = false;
    if (tamedAlligatorEntity) {
      tamedAlligatorEntity.mesh.position.set(-44.0, 0.08, -17.4);
      tamedAlligatorEntity.mesh.visible = state.location === "yard";
    }
    sfx.play("splash");
    showToast("🐊", "Jacaré solto", "Patrulhando o sítio.");
  }
  updateHUD();
  saveGame();
}

function canMountTamedAlligator() {
  if (state.mode !== "playing" || state.isSleeping || state.location !== "yard") return false;
  if (!state.hasTamedAlligator || state.ridingAlligator || state.tamedAlligatorInBarn) return false;
  if (!tamedAlligatorEntity || !tamedAlligatorEntity.mesh.visible) return false;
  return distXZ(player.pos, tamedAlligatorEntity.mesh.position) <= 3.6;
}

function mountTamedAlligator() {
  if (state.mode !== "playing" || state.isSleeping || state.location !== "yard" || !state.hasTamedAlligator) return false;
  if (!tamedAlligatorEntity) return false;
  if (state.ridingJaguar && typeof dismountTamedJaguar === "function") dismountTamedJaguar(true);
  if (state.ridingHorse && typeof dismountHorse === "function") dismountHorse(true);
  if (state.flyMode) state.flyMode = false;
  state.tamedAlligatorInBarn = false;
  state.ridingAlligator = true;
  if (tamedAlligatorEntity.mesh.position.z < -19.0 && tamedAlligatorEntity.mesh.position.x < -38.5) {
    player.pos.set(-45.6, 0.08, -17.6);
  } else {
    player.pos.set(tamedAlligatorEntity.mesh.position.x, getFloorYAt(tamedAlligatorEntity.mesh.position.x, tamedAlligatorEntity.mesh.position.z), tamedAlligatorEntity.mesh.position.z);
  }
  tamedAlligatorEntity.mesh.visible = true;
  sfx.play("splash");
  spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 0.8, 0)), 0x10b981, 16);
  showToast("🐊", "Montado no Jacaré", "R para descer.");
  updateHUD();
  return true;
}

function dismountTamedAlligator(silent = false) {
  if (!state.ridingAlligator) return false;
  state.ridingAlligator = false;
  if (tamedAlligatorEntity) {
    if (player.pos.x >= -52.6 && player.pos.x <= -38.6 && player.pos.z >= -28.8 && player.pos.z <= -19.0) {
      setAlligatorInBarn(true);
      return true;
    }
    tamedAlligatorEntity.mesh.position.set(player.pos.x, getFloorYAt(player.pos.x, player.pos.z), player.pos.z);
    tamedAlligatorEntity.mesh.rotation.y = player.facingYaw;
    player.pos.x = THREE.MathUtils.clamp(player.pos.x + Math.cos(player.facingYaw) * 1.45, -53.0, 68.0);
    player.pos.z = THREE.MathUtils.clamp(player.pos.z - Math.sin(player.facingYaw) * 1.45, -29.0, 48.0);
  }
  if (!silent) sfx.play("plant");
  updateHUD();
  return true;
}

function attackAlligatorWithHoe() {
  if (!alligatorEntity || !alligatorEntity.alive || state.location !== "yard") return false;
  const dist = distXZ(player.pos, alligatorEntity.mesh.position);
  if (dist > 4.4) return false;
  if (state.equippedTool !== "hoe") {
    sfx.play("error");
    showToast("⛏️", "Segure a Enxada", "Selecione uma enxada na hotbar.");
    return true;
  }
  if (!consumeHoeAttackCooldown()) return true;
  const hoe = getActiveHoe();
  state.swingTimer = 0.28;
  sfx.play("hit");
  sfx.play("splash");
  damageAlligator(hoe.damage, player.pos, hoe.knockback || 2.8);
  if (alligatorEntity.alive) {
    spawnFloatingText(alligatorEntity.mesh.position, `-${hoe.damage} HP 🐊`, "#facc15");
  }
  updateHUD();
  return true;
}

function buyAnimal(type) {
  const info = ANIMAL_TYPES[type];
  const aliveCount = state.animals.filter((a) => a.alive).length;
  if (aliveCount >= getMaxAnimals()) {
    showToast("🐄", "CURRAL LOTADO", `Máximo de ${getMaxAnimals()} animais! Compre Pasto Oeste/Leste para expandir.`);
    return false;
  }
  const pos = getAnimalSpawnPos(type);
  const used = state.animals.filter((a) => a.type === type).length;
  const animal = {
    id: state.nextAnimalId++,
    type,
    name: info.names[used % info.names.length],
    x: pos.x,
    z: pos.z,
    hp: info.maxHp,
    alive: true,
    hasProduct: !info.noPassiveProduct,
    sheared: false,
    isBaby: false,
    inLove: false,
  };
  state.animals.push(animal);
  rebuildLivestockMeshes();
  return true;
}

function damageLivestockBull(ent, dmg, hitPos, knockPower = 9.0) {
  if (!ent || !ent.animal || !ent.animal.alive || ent.animal.type !== "bull") return false;
  const a = ent.animal;
  const info = ANIMAL_TYPES.bull;
  a.hp = Math.max(0, (typeof a.hp === "number" ? a.hp : info.maxHp) - dmg);
  sfx.play("hit");
  spawnParticles(ent.mesh.position.clone().add(new THREE.Vector3(0, 1.1, 0)), 0xef4444, 14);
  if (a.hp > 0) {
    if (hitPos && typeof launchMobFromBlast === "function") {
      launchMobFromBlast(ent, ent.mesh.position, hitPos, knockPower, 5.2, 0.55);
    }
    spawnFloatingText(ent.mesh.position.clone().add(new THREE.Vector3(0, 1.9, 0)), `🥩 -${Math.round(dmg)} HP (${Math.round(a.hp)}/${info.maxHp})`, "#facc15");
    return true;
  }
  // Boi abatido -> dropa 3x Carne de Boi (Vaca)!
  const dropPos = ent.mesh.position.clone();
  a.alive = false;
  state.animals = state.animals.filter((x) => x.alive);
  if (typeof livestockGroup !== "undefined" && ent.mesh) livestockGroup.remove(ent.mesh);
  const idx = livestockEntities.indexOf(ent);
  if (idx >= 0) livestockEntities.splice(idx, 1);

  const meatQty = a.isBaby ? 1 : 3;
  if (!addItemToInventory("carne_vaca", meatQty)) {
    showToast("🎒", "MOCHILA LOTADA!", "Libere 1 slot no Inventário (I) antes de abater o Boi!");
  } else {
    showToast("🐂", "BOI ABATIDO!", `Você conseguiu +${meatQty}x Carne de Boi 🥩! Leve ao McDonald's da Vila Arens!`);
  }
  sfx.play("harvest");
  spawnParticles(dropPos.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xdc2626, 22);
  spawnFloatingText(dropPos.clone().add(new THREE.Vector3(0, 1.9, 0)), `+${meatQty} 🥩 CARNE DE BOI!`, "#4ade80");
  updateHUD();
  saveGame();
  return true;
}

function attackBullWithHoe(targetEnt = null) {
  if (state.location !== "yard" || state.equippedTool !== "hoe") return false;
  let best = targetEnt && targetEnt.animal && targetEnt.animal.alive && targetEnt.animal.type === "bull" ? targetEnt : null;
  if (best && distXZ(player.pos, best.mesh.position) > 4.4) best = null;
  if (!best && typeof livestockEntities !== "undefined") {
    let bestD = 4.2;
    for (const ent of livestockEntities) {
      if (ent.animal && ent.animal.alive && ent.animal.type === "bull") {
        const d = distXZ(player.pos, ent.mesh.position);
        if (d < bestD) {
          bestD = d;
          best = ent;
        }
      }
    }
  }
  if (!best) return false;
  const hoeDef = typeof HOES !== "undefined" && HOES[state.equippedHoe] ? HOES[state.equippedHoe] : null;
  const dmg = hoeDef && hoeDef.damage ? Math.max(40, Math.round(hoeDef.damage * 1.4)) : 40;
  state.swingTimer = 0.28;
  return damageLivestockBull(best, dmg, player.pos, 9.5);
}

function collectAnimalProduct(ent) {
  const a = ent.animal;
  const info = ANIMAL_TYPES[a.type];
  if (blockAfterWorkHours()) return;
  if (!a.hasProduct) {
    showToast(info.emoji, a.name.toUpperCase(), `${a.name} ainda não está pronta(o). Volte amanhã! (Use B com ${CROPS[info.breedCrop].emoji} para reproduzir)`);
    return;
  }
  if (a.type === "cow") {
    if ((state.inventory.balde || 0) <= 0) {
      sfx.play("error");
      showToast("🪣", "PRECISA DE BALDE!", "Compre Balde Vazio na Loja da Estação CLP para tirar leite das vacas!");
      return;
    }
    removeItemFromInventory("balde", 1, true);
  } else if (a.type === "sheep") {
    if ((state.inventory.tesoura || 0) <= 0) {
      sfx.play("error");
      showToast("✂️", "PRECISA DE TESOURA!", "Compre a Tesoura de Tosa na Loja da Estação CLP para cortar a lã das ovelhas!");
      return;
    }
    a.sheared = true;
    if (ent.woolGroup) ent.woolGroup.visible = false;
  }
  a.hasProduct = false;
  ent.readyHalo.visible = false;
  if (!addItemToInventory(info.productId, 1)) {
    showToast("🎒", "MOCHILA LOTADA!", "Libere 1 slot no Inventário (I) antes de coletar!");
  } else if (typeof trackGoalProgress === "function") {
    trackGoalProgress("animal", 1);
  }
  state.swingTimer = 0.25;
  sfx.play("harvest");
  spawnParticles(ent.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xfacc15, 12);
  const product = CROPS[info.productId];
  spawnFloatingText(ent.mesh.position.clone().add(new THREE.Vector3(0, 1.4, 0)), `+1 ${product.emoji}`, "#facc15");
  updateHUD();
  saveGame();
}

function breedLivestock(ent) {
  if (blockAfterWorkHours()) return;
  const a = ent.animal;
  const info = ANIMAL_TYPES[a.type];
  const cropId = info.breedCrop;
  const crop = CROPS[cropId];
  if (a.isBaby) {
    showToast("🐣", a.name.toUpperCase(), `${a.name} ainda é filhote! Cresce amanhã para poder reproduzir.`);
    return;
  }
  const aliveCount = state.animals.filter((x) => x.alive).length;
  if (aliveCount >= getMaxAnimals()) {
    showToast("🐄", "CURRAL LOTADO", `Máximo de ${getMaxAnimals()} animais! Compre Pasto Oeste/Leste na Cooperativa.`);
    return;
  }
  const sameAdults = state.animals.filter((x) => x.alive && !x.isBaby && x.type === a.type);
  if (sameAdults.length < 2) {
    showToast(info.emoji, "PRECISA DE UM PAR!", `Compre ou tenha 2 adultos de ${info.label} para reproduzir!`);
    return;
  }
  const heldBreed = typeof getHeldItem === "function" ? getHeldItem() : null;
  if (!heldBreed || heldBreed.id !== cropId) {
    sfx.play("error");
    showToast(crop.emoji, `SEGURE ${crop.name.toUpperCase()} NA MÃO!`, `Selecione ${crop.emoji} ${crop.name} na Hotbar e clique nos dois ${info.label}s que deseja reproduzir!`);
    return;
  }
  if ((state.inventory[cropId] || 0) < 1) {
    sfx.play("error");
    showToast(crop.emoji, `PRECISA DE ${crop.name.toUpperCase()}!`, `Colha ${crop.name} na horta e segure na mão para reproduzir ${info.label}!`);
    return;
  }
  if (a.inLove) {
    showToast("❤️", a.name.toUpperCase(), `${a.name} já está apaixonada(o)! Alimente outro(a) ${info.label} com ${crop.emoji} ${crop.name}!`);
    return;
  }
  removeItemFromInventory(cropId, 1, true);
  state.swingTimer = 0.22;
  spawnParticles(ent.mesh.position.clone().add(new THREE.Vector3(0, 1.3, 0)), 0xf472b6, 14);
  const partner = sameAdults.find((x) => x.id !== a.id && x.inLove);
  if (partner) {
    partner.inLove = false;
    a.inLove = false;
    const bx = (a.x + partner.x) * 0.5;
    const bz = (a.z + partner.z) * 0.5;
    const used = state.animals.filter((x) => x.type === a.type).length;
    const baby = {
      id: state.nextAnimalId++,
      type: a.type,
      name: `${info.names[used % info.names.length]} Jr.`,
      x: bx,
      z: bz,
      hp: Math.round(info.maxHp * 0.75),
      alive: true,
      hasProduct: false,
      sheared: false,
      isBaby: true,
      inLove: false,
    };
    state.animals.push(baby);
    rebuildLivestockMeshes();
    sfx.play("upgrade");
    spawnFloatingText(ent.mesh.position.clone().add(new THREE.Vector3(0, 1.8, 0)), `💕 +1 ${info.emoji}`, "#f472b6");
  } else {
    a.inLove = true;
    sfx.play("plant");
  }
  updateHUD();
  saveGame();
}

function breedChicken() {
  if (blockAfterWorkHours()) return;
  if (state.chickenCount >= 12) {
    showToast("🐔", "GALINHEIRO LOTADO", "Você já tem o máximo de 12 galinhas no galinheiro!");
    return;
  }
  if ((state.inventory.milho || 0) < 1) {
    sfx.play("error");
    showToast("🌽", "PRECISA DE MILHO!", "Plante e colha Milho (tecla 9) para alimentar e reproduzir as galinhas com B!");
    return;
  }
  removeItemFromInventory("milho", 1, true);
  state.swingTimer = 0.22;
  spawnParticles(new THREE.Vector3(COOP_POS.x, 1.0, COOP_POS.z), 0xfacc15, 14);
  if (state.chickenLove <= 0) {
    state.chickenLove = 1;
    sfx.play("plant");
  } else {
    state.chickenLove = 0;
    state.chickenCount = Math.min(12, state.chickenCount + 1);
    state.coopEggs = Math.min(6, state.coopEggs + 1);
    syncChickensToCount(state.chickenCount, 1);
    syncCoopEggsVisual();
    sfx.play("upgrade");
    spawnFloatingText(new THREE.Vector3(COOP_POS.x, 1.6, COOP_POS.z), `🐣 +1 Galinha`, "#facc15");
  }
  updateHUD();
  saveGame();
}

function getCurrentAbsMinutes() {
  return state.day * 1440 + Math.floor(state.dayMinutes);
}

function isNpcKnockedOut(npcId) {
  return Boolean(state.knockedNpcs && state.knockedNpcs[npcId] > getCurrentAbsMinutes());
}

function activateLambiHomem() {
  state.isLambiHomem = true;
  state.lambiTriggeredDay = state.day;
  state.lambiUntilDay = state.day + 1;
  syncPlayerTitleSkin();
  sfx.play("roar");
  spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 0xf43f5e, 24);
  showDayBanner("👅 PASSOU DAS 22:00 NO DIA 7! ALYFFER VIROU O LAMBI HOMEM!");
  showToast(
    "👅",
    "TRANSFORMAÇÃO: LAMBI HOMEM!",
    "Você não dormiu antes das 22:00! Sem camisa, olhos vermelhos e língua gigante até amanhã à noite — vá à ETEC e aperte F para lamber alunos e NPCs!"
  );
  updateHUD();
  saveGame();
}

function lambiLickNpc(npc) {
  if (!state.isLambiHomem) return false;
  if (isNpcKnockedOut(npc.id)) {
    showToast("👅", `${npc.name.toUpperCase()} JÁ DERRUBADO(A)!`, "Já tomou uma lambida e vai ficar caído(a) por 1 dia inteiro.");
    return false;
  }
  state.knockedNpcs[npc.id] = getCurrentAbsMinutes() + 1440;
  state.swingTimer = 0.34;
  sfx.play("roar");
  spawnParticles(npc.pos.clone().add(new THREE.Vector3(0, 1.3, 0)), 0xfb7185, 22);
  spawnFloatingText(npc.pos.clone().add(new THREE.Vector3(0, 2.0, 0)), "👅 LAMBIDO! (-1 Dia)", "#fb7185");
  showDayBanner(`👅 LAMBI HOMEM LAMBEU ${npc.name.toUpperCase()}! FICOU DERRUBADO(A) POR 1 DIA!`);
  
  saveGame();
  return true;
}

function killAnimal(ent) {
  const a = ent.animal;
  const info = ANIMAL_TYPES[a.type];
  a.alive = false;
  a.hp = 0;
  spawnParticles(ent.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xef4444, 22);
  livestockGroup.remove(ent.mesh);
  const idx = livestockEntities.indexOf(ent);
  if (idx >= 0) livestockEntities.splice(idx, 1);
  state.animals = state.animals.filter((x) => x.alive);
  sfx.play("death");
  showDayBanner(`💀 A ONÇA PEGOU ${info.emoji} ${a.name.toUpperCase()}! CONTRATE O MARCELO NA ETECAMP!`);
  showToast("🐆", "ANIMAL PERDIDO!", `A Onça matou ${a.name} (${info.label}). Proteja seus animais!`);
  state.jaguar.targetAnimalId = null;
  saveGame();
}

// Animação suave de sono (evita pular o dia abruptamente!)
let sleepTimers = [];
function clearSleepTimers() {
  for (let i = 0; i < sleepTimers.length; i++) clearTimeout(sleepTimers[i]);
  sleepTimers.length = 0;
}

function startSleepTransition(fromBed = false) {
  if (state.isSleeping || state.mode === "dead") return;
  clearSleepTimers();
  clearActiveInputs();
  closeAllModals();
  state.ridingJaguar = false;
  state.isSleeping = true;
  state.mode = "sleeping";

  // Deita o Alyffer na cama se estiver no quarto!
  if (fromBed && state.location === "room") {
    playerMesh.position.set(-7.0, 0.9, -5.0);
    playerMesh.rotation.set(-Math.PI / 2, 0, 0);
  }

  sfx.play("sleep");
  const nextCal = getCalendarInfo(state.day + 1);
  if (sleepTitle) sleepTitle.textContent = "😴 Alyffer foi dormir...";
  if (sleepSub) sleepSub.textContent = "Descansando na roça de Pau Arcado até amanhecer...";
  if (sleepProgressFill) sleepProgressFill.style.width = "0%";
  if (sleepOverlay) {
    sleepOverlay.classList.remove("hidden");
    requestAnimationFrame(() => {
      sleepOverlay.classList.add("visible");
      if (sleepProgressFill) sleepProgressFill.style.width = "55%";
    });
  }

  sleepTimers.push(
    setTimeout(() => {
      if (state.mode === "dead" || !state.isSleeping) return;
      advanceToNextDay();
      if (sleepTitle) sleepTitle.textContent = `☀️ Amanhecendo — ${nextCal.weekdayFull}!`;
      if (sleepSub) {
        sleepSub.textContent = state.isRainy
          ? "🌧️ Dia chuvoso em Pau Arcado! Horta regada pela chuva."
          : "☀️ Sol raiando na Estrada do Garcia! Hora de cuidar da horta.";
      }
      if (sleepProgressFill) sleepProgressFill.style.width = "100%";
    }, 1250),
    setTimeout(() => {
      if (state.mode === "dead" || !state.isSleeping) return;
      if (sleepOverlay) sleepOverlay.classList.remove("visible");
    }, 2250),
    setTimeout(() => {
      if (state.mode === "dead" || !state.isSleeping) return;
      if (sleepOverlay) sleepOverlay.classList.add("hidden");
      playerMesh.rotation.set(0, player.facingYaw, 0);
      playerMesh.position.copy(player.pos);
      state.isSleeping = false;
      state.mode = "playing";
      sleepTimers.length = 0;
      updateHUD();
    }, 3100)
  );
}

function enterRoom() {
  switchLocation("room", 0, 5.8, Math.PI, 0, 0.4, 11.5);
  
}

function exitRoom() {
  switchLocation("yard", 0, -11.5, 0, 0.2, 0.48, 16.5);
}

function enterBasement() {
  switchLocation("basement", 0, 6.2, Math.PI, 0, 0.42, 13.5);
  sfx.play("upgrade");
  showDayBanner("🌀 PORÃO SECRETO DESCOBERTO! O MULTIVERSO DOS MACHOS!");
  showToast("🌀", "PORÃO SECRETO DO ALYFFER", "Fale com as cópias alternativas do Macho para vestir as roupas e cores delas!");
}

function exitBasement() {
  switchLocation("room", -8.95, -5.2, 0, 0, 0.4, 11.5);
  
}

function getActiveTamedJaguar() {
  if (!state.hasTamedJaguar) return null;
  if (state.location === "terminal" && typeof termJaguarMesh !== "undefined" && termJaguarMesh) {
    return { mesh: termJaguarMesh, legs: termJaguarMesh.userData.legs || [], tail: termJaguarMesh.userData.tail || null };
  }
  if (state.location === "yard" && tamedJaguarEntity) {
    return tamedJaguarEntity;
  }
  return null;
}

function canMountTamedJaguar() {
  if (!state.hasTamedJaguar || state.tamedJaguarDown || state.ridingJaguar || state.tamedJaguarInBarn) return false;
  const tj = getActiveTamedJaguar();
  return !!(tj && tj.mesh.visible && distXZ(player.pos, tj.mesh.position) < 2.9);
}

function setJagTagVisible(jagEnt, visible) {
  if (!jagEnt || !jagEnt.mesh) return;
  if (jagEnt.tagMesh) {
    jagEnt.tagMesh.visible = visible;
    return;
  }
  jagEnt.mesh.children.forEach((ch) => {
    if (ch.userData && ch.userData.isJagTag) ch.visible = visible;
  });
}

function mountTamedJaguar() {
  if (!state.hasTamedJaguar) return false;
  if (state.tamedJaguarDown) {
    showToast("💤", "ONÇA CAÍDA!", `Ela apanhou muito e está descansando no chão (${Math.ceil(state.tamedJaguarRecoverTimer)}s)!`);
    return false;
  }
  const tj = getActiveTamedJaguar();
  if (!tj || !tj.mesh.visible) return false;
  state.ridingJaguar = true;
  setJagTagVisible(tj, false);
  player.pos.x = tj.mesh.position.x;
  player.pos.z = tj.mesh.position.z;
  player.pos.y = getFloorYAt(player.pos.x, player.pos.z);
  player.vy = 0;
  player.grounded = true;
  const sOffX = Math.sin(player.facingYaw) * -0.13;
  const sOffZ = Math.cos(player.facingYaw) * -0.13;
  playerMesh.position.set(player.pos.x + sOffX, player.pos.y + 0.37, player.pos.z + sOffZ);
  sfx.play("roar");
  spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xfacc15, 14);
  
  updateHUD();
  return true;
}

function dismountTamedJaguar(silent = false) {
  if (!state.ridingJaguar) return false;
  state.ridingJaguar = false;
  const floorY = getFloorYAt(player.pos.x, player.pos.z);
  const tj = getActiveTamedJaguar();
  if (tj) {
    setJagTagVisible(tj, true);
    tj.mesh.position.set(player.pos.x, floorY, player.pos.z);
    tj.mesh.rotation.x = 0;
    tj.mesh.rotation.z = 0;
    if (tj.target) tj.target.copy(tj.mesh.position);
    for (const leg of tj.legs || []) leg.rotation.x = 0;
  }
  const sideX = Math.cos(player.facingYaw) * 1.35;
  const sideZ = -Math.sin(player.facingYaw) * 1.35;
  const b = state.location === "terminal"
    ? { minX: -38.0, maxX: 21.2, minZ: -26.6, maxZ: 24.0 }
    : { ...getFarmBounds(), minZ: -28.5, maxZ: 48.5 };
  player.pos.x = THREE.MathUtils.clamp(player.pos.x + sideX, b.minX, b.maxX);
  player.pos.z = THREE.MathUtils.clamp(player.pos.z + sideZ, b.minZ, b.maxZ);
  player.pos.y = getFloorYAt(player.pos.x, player.pos.z);
  playerMesh.position.copy(player.pos);
  if (!silent) {
    
  }
  updateHUD();
  return true;
}

function fastTravelJaguarToStation() {
  if (!state.hasTamedJaguar || !state.ridingJaguar || state.tamedJaguarDown) return false;
  sfx.play("roar");
  if (state.location === "yard") {
    switchLocation("terminal", TERM_JAGUAR_POS.x, TERM_JAGUAR_POS.z, 0.35, 0.15, 0.24, 15.0, true);
    if (typeof termJaguarMesh !== "undefined" && termJaguarMesh) {
      termJaguarMesh.position.set(TERM_JAGUAR_POS.x, getFloorYAt(TERM_JAGUAR_POS.x, TERM_JAGUAR_POS.z), TERM_JAGUAR_POS.z);
      termJaguarMesh.rotation.y = 0.35;
      termJaguarMesh.rotation.z = 0;
      setJagTagVisible({ mesh: termJaguarMesh }, false);
    }
    spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xfacc15, 22);
    showDayBanner("🚉 FAST TRAVEL DE ONÇA: ESTAÇÃO CAMPO LIMPO PAULISTA (LINHA 7-RUBI)!");
    
  } else if (state.location === "terminal") {
    switchLocation("yard", 12.5, 25.0, Math.PI, 0.2, 0.48, 16.5, true);
    if (tamedJaguarEntity) {
      tamedJaguarEntity.mesh.position.set(12.5, 0, 25.0);
      tamedJaguarEntity.mesh.rotation.y = Math.PI;
      tamedJaguarEntity.mesh.rotation.z = 0;
      tamedJaguarEntity.target.set(12.5, 0, 25.0);
    }
    spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xfacc15, 22);
    
  } else {
    showToast("🐆", "SEM CAMINHO", "Saia do cômodo antes do Fast Travel com a Onça!");
    return false;
  }
  updateHUD();
  return true;
}

function damageTamedJaguar(amount) {
  if (!state.hasTamedJaguar || state.tamedJaguarDown) return;
  const maxHp = state.tamedJaguarMaxHp || 120;
  state.tamedJaguarHp = Math.max(0, state.tamedJaguarHp - amount);
  const tj = getActiveTamedJaguar();
  if (tj) {
    spawnParticles(tj.mesh.position.clone().add(new THREE.Vector3(0, 0.8, 0)), 0xef4444, 8);
    spawnFloatingText(tj.mesh.position.clone().add(new THREE.Vector3(0, 1.6, 0)), `-${amount} HP`, "#fca5a5");
  }
  if (state.tamedJaguarHp <= 0) {
    state.tamedJaguarDown = true;
    state.tamedJaguarRecoverTimer = 45;
    if (state.ridingJaguar) {
      dismountTamedJaguar(true);
    }
    if (tamedJaguarEntity) {
      tamedJaguarEntity.mesh.rotation.z = Math.PI / 2;
      tamedJaguarEntity.mesh.position.y = 0.45;
      for (const leg of tamedJaguarEntity.legs || []) leg.rotation.x = 0;
    }
    sfx.play("death");
    showDayBanner("💤 SUA ONÇA APANHOU DEMAIS E CAIU INATIVA NO CHÃO!");
    
  }
  updateHUD();
}

function takeBus402ToTerminal() {
  if (state.isRainy) {
    sfx.play("error");
    showToast("🌧️", "ÔNIBUS 402 PARADO", "Está chovendo em Pau Arcado! O 402 não passa hoje. Durma até o próximo dia.");
    return;
  }
  const busInfo = getBus402Status("pauArcado");
  if (!busInfo.available) {
    sfx.play("error");
    const nextMsg = busInfo.nextTime
      ? `Próximo 402 (${busInfo.cal.scheduleLabel}) sai às ${busInfo.nextTime} (em ${busInfo.minsUntilNext} min). Aperte K p/ ver tabela!`
      : `Sem mais saídas do 402 hoje! Durma até amanhã.`;
    showToast("🚌", "ÔNIBUS 402 FORA DE HORÁRIO", nextMsg);
    return;
  }
  switchLocation("terminal", -7.5, -1.5, 0, 0.2, 0.24, 15.0);
  
}

function takeBus402ToYard() {
  if (state.isRainy) {
    sfx.play("error");
    showToast("🌧️", "ÔNIBUS 402 PARADO", "Chuva forte em Pau Arcado! Use Pausar (P) → Dormir se precisar voltar.");
    return;
  }
  const busInfo = getBus402Status("terminal");
  if (!busInfo.available) {
    sfx.play("error");
    const nextMsg = busInfo.nextTime
      ? `Próximo 402 (${busInfo.cal.scheduleLabel}) sai do Terminal às ${busInfo.nextTime} (em ${busInfo.minsUntilNext} min). Aperte K p/ ver tabela!`
      : `Sem mais saídas do 402 hoje no Terminal! Use P → Dormir até amanhã.`;
    showToast("🚌", "ÔNIBUS 402 FORA DE HORÁRIO", nextMsg);
    return;
  }
  switchLocation("yard", 21.8, 42.4, Math.PI, 0.2, 0.48, 16.5);
  
}

function takeTrainToEtec() {
  switchLocation("etec", 24.5, 57.6, Math.PI, 0, 0.44, 17.5);
  
}

function takeTrainToTerminal() {
  switchLocation("terminal", 17.6, 0, -Math.PI / 2, 0.2, 0.24, 15.0);
}

function takeTrainToJundiai() {
  switchLocation("jundiai", 14.5, 0, -Math.PI / 2, 0.25, 0.36, 15.0);
  showToast("🚆", "ESTAÇÃO JUNDIAÍ • LINHA 7-RUBI", "Bem-vindo a Jundiaí (Terra da Uva)! Fim da Linha 7-Rubi.");
}

function takeTrainFromJundiaiToTerminal() {
  switchLocation("terminal", 36.2, 0, Math.PI / 2, -0.25, 0.36, 15.0);
  showToast("🚆", "CAMPO LIMPO PAULISTA", "Você desembarcou na Plataforma 2 do Terminal Campo Limpo Paulista!");
}


// ===================== EVENTO INCÊNDIO NO LABORATÓRIO 15 + EXTINTORES + LUCIA (FATEC) =====================
function resetCorridorExtinguishers() {
  if (typeof etecExtinguishers === "undefined") return;
  etecExtinguishers.forEach((ex) => {
    ex.taken = false;
    if (ex.cylGrp) ex.cylGrp.visible = true;
  });
}

function getLab15FirePct() {
  if (typeof lab15FireSpots === "undefined" || lab15FireSpots.length === 0) return 0;
  let sum = 0;
  let maxSum = 0;
  for (let i = 0; i < lab15FireSpots.length; i++) {
    sum += Math.max(0, lab15FireSpots[i].hp);
    maxSum += lab15FireSpots[i].maxHp;
  }
  return maxSum > 0 ? (sum / maxSum) * 100 : 0;
}

function startLab15FireEvent(fromCommand = false) {
  if (!state.lab15Fire) {
    state.lab15Fire = { active: false, rolledDay: 0, completedToday: false, intensity: 0, extinguishedCount: 0, luciaPhase: "idle", luciaTimer: 0, cardGiven: false };
  }
  state.lab15Fire.active = true;
  state.lab15Fire.rolledDay = state.day;
  state.lab15Fire.completedToday = false;
  state.lab15Fire.intensity = 100;
  state.lab15Fire.luciaPhase = "idle";
  state.lab15Fire.luciaTimer = 0;
  state.lab15Fire.cardGiven = false;

  if (getItemCount("extintor") <= 0) resetCorridorExtinguishers();
  if (typeof lab15FireGroup !== "undefined" && lab15FireGroup) lab15FireGroup.visible = true;
  if (typeof lab15FireSpots !== "undefined") {
    lab15FireSpots.forEach((sp) => {
      sp.hp = sp.maxHp;
      sp.group.visible = true;
      sp.group.scale.setScalar(1);
    });
  }
  if (typeof luciaEntity !== "undefined" && luciaEntity) {
    luciaEntity.mesh.visible = false;
    luciaEntity.handCard.visible = false;
    luciaEntity.flying = false;
  }
  if (typeof luciaFlyingCard !== "undefined" && luciaFlyingCard) luciaFlyingCard.visible = false;

  if (fromCommand && state.location !== "etec_inside") {
    syncRefeitorioMenuVisual();
    switchLocation("etec_inside", 0, -11.5, Math.PI, Math.PI, 0.44, 14.5);
  }
  sfx.play("fire_alarm");
  showToast("🔥", "Incêndio no Lab. 15!", "Pegue um extintor no corredor e apague o fogo!");
  updateHUD();
}

function maybeTriggerLab15FireOnEnter() {
  if (!state.lab15Fire) return;
  if (state.lab15Fire.active) {
    sfx.play("fire_alarm");
    showToast("🔥", "Lab. 15 em chamas!", "Pegue um extintor no corredor!");
    return;
  }
  if (state.lab15Fire.rolledDay === state.day || state.lab15Fire.completedToday) return;
  state.lab15Fire.rolledDay = state.day;
  // 28% de chance por dia ao entrar na escola do Lab. 15 começar a pegar fogo!
  if (Math.random() < 0.28) {
    startLab15FireEvent(false);
  }
}

function pickupCorridorExtinguisher(extIdx) {
  const ex = typeof etecExtinguishers !== "undefined" ? etecExtinguishers[extIdx] : null;
  if (!ex) return false;

  // Se o suporte está vazio e o jogador está com o extintor, permite devolver para o suporte!
  if (ex.taken) {
    if (getItemCount("extintor") > 0) {
      removeItemFromInventory("extintor", 1, true);
      ex.taken = false;
      if (ex.cylGrp) ex.cylGrp.visible = true;
      sfx.play("plant");
      showToast("🧯", "Extintor devolvido", "Guardado no suporte da parede.");
      updateHUD();
      return true;
    }
    return false;
  }

  // Pode pegar o extintor na hora que quiser!
  if (getItemCount("extintor") > 0) {
    equipItemToHotbar("extintor");
    sfx.play("phone_tap");
    showToast("🧯", "Extintor já equipado", "Segure E ou clique mirando para jogar espuma!");
    return true;
  }
  if (!canAddItemToInventory("extintor", 1)) {
    sfx.play("error");
    showToast("🎒", "Mochila lotada", "Libere 1 slot no Inventário.");
    return false;
  }
  ex.taken = true;
  if (ex.cylGrp) ex.cylGrp.visible = false;
  addItemToInventory("extintor", 1);
  equipItemToHotbar("extintor");
  sfx.play("upgrade");
  spawnParticles(ex.pos.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xf8fafc, 10);
  showToast("🧯", "Extintor na mão", "Mire e segure E ou Clique para jogar espuma!");
  updateHUD();
  return true;
}

const _extFoamGeo = new THREE.DodecahedronGeometry(0.16, 1);
const _extAimVec = new THREE.Vector3();

function spawnExtinguisherFoamStream(origin, dirX, dirY, dirZ) {
  const targetParent =
    state.location === "etec_inside"
      ? etecInsideGroup
      : state.location === "etec"
        ? etecGroup
        : state.location === "terminal"
          ? terminalGroup
          : state.location === "room"
            ? interiorGroup
            : state.location === "basement"
              ? basementGroup
              : exteriorGroup;
  if (!targetParent || typeof extinguisherFoamPuffs === "undefined") return;

  for (let i = 0; i < 6; i++) {
    const isBlueTint = i % 3 === 0;
    const mat = new THREE.MeshStandardMaterial({
      color: isBlueTint ? 0xe0f2fe : 0xffffff,
      emissive: isBlueTint ? 0xbae6fd : 0xf1f5f9,
      emissiveIntensity: 0.28,
      roughness: 0.85,
      transparent: true,
      opacity: 0.9,
    });
    const puff = new THREE.Mesh(_extFoamGeo, mat);
    const spread = 0.16 + i * 0.025;
    const vx = (dirX + (Math.random() - 0.5) * spread) * (6.2 + Math.random() * 3.2);
    const vy = (dirY + (Math.random() - 0.5) * spread * 0.7 + 0.08) * (5.6 + Math.random() * 2.4);
    const vz = (dirZ + (Math.random() - 0.5) * spread) * (6.2 + Math.random() * 3.2);
    puff.position.set(
      origin.x + dirX * (0.25 + i * 0.12) + (Math.random() - 0.5) * 0.08,
      origin.y + dirY * (0.25 + i * 0.12) + (Math.random() - 0.5) * 0.08,
      origin.z + dirZ * (0.25 + i * 0.12) + (Math.random() - 0.5) * 0.08
    );
    const startScale = 0.45 + Math.random() * 0.3;
    puff.scale.setScalar(startScale);
    targetParent.add(puff);
    extinguisherFoamPuffs.push({
      mesh: puff,
      parent: targetParent,
      vx,
      vy,
      vz,
      age: 0,
      life: 0.55 + Math.random() * 0.32,
      startScale,
      endScale: 1.55 + Math.random() * 0.85,
      spinX: (Math.random() - 0.5) * 6,
      spinY: (Math.random() - 0.5) * 6,
    });
  }
}

let lastExtSprayMs = 0;
let lastExtSoundMs = 0;
function sprayFireExtinguisher(aimTargetPos = null) {
  const now = performance.now();
  if (now - lastExtSprayMs < 110) {
    state.extinguisherSprayTimer = Math.max(state.extinguisherSprayTimer || 0, 0.2);
    return true;
  }
  lastExtSprayMs = now;
  state.extinguisherSprayTimer = 0.26;

  if (now - lastExtSoundMs >= 210) {
    lastExtSoundMs = now;
    sfx.play("extinguisher");
  }

  // Em 3ª pessoa com clique direcionado, vira o personagem exatamente na direção do clique!
  if (!state.firstPerson && aimTargetPos) {
    const adx = aimTargetPos.x - player.pos.x;
    const adz = aimTargetPos.z - player.pos.z;
    if (Math.hypot(adx, adz) > 0.25) {
      player.facingYaw = Math.atan2(adx, adz);
    }
  }

  // Calcula direção 3D real do jato do bico (câmera em 1ª pessoa; direção do corpo/clique em 3ª pessoa!)
  let dirX, dirY, dirZ;
  let nozzleOrigin;
  if (state.firstPerson && camera) {
    camera.getWorldDirection(_extAimVec).normalize();
    dirX = _extAimVec.x;
    dirY = _extAimVec.y;
    dirZ = _extAimVec.z;
    const rightX = -dirZ;
    const rightZ = dirX;
    const rLen = Math.hypot(rightX, rightZ) || 1;
    nozzleOrigin = new THREE.Vector3(
      camera.position.x + (rightX / rLen) * 0.26 + dirX * 0.45,
      camera.position.y - 0.22 + dirY * 0.35,
      camera.position.z + (rightZ / rLen) * 0.26 + dirZ * 0.45
    );
  } else {
    const fX = Math.sin(player.facingYaw);
    const fZ = Math.cos(player.facingYaw);
    const rX = fZ;
    const rZ = -fX;
    nozzleOrigin = new THREE.Vector3(
      player.pos.x + fX * 0.82 + rX * 0.32,
      player.pos.y + 1.32,
      player.pos.z + fZ * 0.82 + rZ * 0.32
    );
    if (aimTargetPos) {
      _extAimVec.set(
        aimTargetPos.x - nozzleOrigin.x,
        (aimTargetPos.y + 0.55) - nozzleOrigin.y,
        aimTargetPos.z - nozzleOrigin.z
      );
      if (_extAimVec.lengthSq() > 0.04) {
        _extAimVec.normalize();
        dirX = _extAimVec.x;
        dirY = THREE.MathUtils.clamp(_extAimVec.y, -0.45, 0.35);
        dirZ = _extAimVec.z;
      } else {
        dirX = fX; dirY = -0.06; dirZ = fZ;
      }
    } else {
      dirX = fX;
      dirY = -0.06;
      dirZ = fZ;
    }
    const dLen = Math.hypot(dirX, dirY, dirZ) || 1;
    dirX /= dLen; dirY /= dLen; dirZ /= dLen;
  }

  // Dispara nuvens 3D de espuma na direção exata da mira!
  spawnExtinguisherFoamStream(nozzleOrigin, dirX, dirY, dirZ);
  if (typeof broadcastOnlineAction === "function") {
    broadcastOnlineAction("extinguisher", {
      x: +nozzleOrigin.x.toFixed(2),
      y: +nozzleOrigin.y.toFixed(2),
      z: +nozzleOrigin.z.toFixed(2),
      dx: +dirX.toFixed(2),
      dy: +dirY.toFixed(2),
      dz: +dirZ.toFixed(2),
    });
  }

  if (state.location !== "etec_inside" || !state.lab15Fire || !state.lab15Fire.active) {
    return true;
  }

  // APAGA SOMENTE FOCOS ONDE O JATO DE ESPUMA ESTÁ DIRECIONADO!
  let hitAny = false;
  const maxReach = 6.2;
  for (let i = 0; i < lab15FireSpots.length; i++) {
    const sp = lab15FireSpots[i];
    if (sp.hp <= 0) continue;
    const targetY = sp.pos.y + 0.55;
    const vx = sp.pos.x - nozzleOrigin.x;
    const vy = targetY - nozzleOrigin.y;
    const vz = sp.pos.z - nozzleOrigin.z;
    const along = vx * dirX + vy * dirY + vz * dirZ;
    if (along < 0.15 || along > maxReach) continue;

    // Distância perpendicular do centro da chama até a linha do jato (cone estreito direcionado!)
    const distSq = vx * vx + vy * vy + vz * vz;
    const perpSq = Math.max(0, distSq - along * along);
    const perpDist = Math.sqrt(perpSq);
    const coneRadius = 0.68 + along * 0.15;
    if (perpDist <= coneRadius) {
      hitAny = true;
      const centerFactor = 1 - perpDist / coneRadius;
      const dmg = Math.round(11 + centerFactor * 14);
      if (typeof sendOnlineBossHit === "function" && sendOnlineBossHit("lab15_fire", dmg, { spotIdx: i })) {
        spawnParticles(sp.pos.clone().add(new THREE.Vector3(0, 0.65, 0)), 0xffffff, 7);
        continue;
      }
      sp.hp = Math.max(0, sp.hp - dmg);
      spawnParticles(sp.pos.clone().add(new THREE.Vector3(0, 0.65, 0)), 0xffffff, 7);
      if (sp.hp <= 0) {
        sp.group.visible = false;
        spawnParticles(sp.pos.clone().add(new THREE.Vector3(0, 0.7, 0)), 0xe0f2fe, 14);
        spawnFloatingText(sp.pos, "💨 Apagado!", "#7dd3fc");
      } else {
        const sc = 0.36 + (sp.hp / sp.maxHp) * 0.64;
        sp.group.scale.setScalar(sc);
      }
    }
  }

  if (hitAny) {
    state.lab15Fire.intensity = getLab15FirePct();
    updateHUD();
    if (state.lab15Fire.intensity <= 0.1) {
      completeLab15FireEvent();
    }
  }
  return true;
}

function completeLab15FireEvent() {
  state.lab15Fire.active = false;
  state.lab15Fire.intensity = 0;
  state.lab15Fire.completedToday = true;
  state.lab15Fire.extinguishedCount = (state.lab15Fire.extinguishedCount || 0) + 1;
  state.lab15Fire.luciaPhase = "enter";
  state.lab15Fire.luciaTimer = 0;
  state.lab15Fire.cardGiven = false;

  if (typeof lab15FireGroup !== "undefined" && lab15FireGroup) lab15FireGroup.visible = false;
  if (typeof lab15FireLight !== "undefined" && lab15FireLight) lab15FireLight.intensity = 0;

  // Mantém o extintor se o jogador quiser continuar usando (suportes ficam disponíveis normalmente!)

  // Spawna a Lucia na porta do Lab 15 para entrar animada e entregar o Cartão da FATEC!
  if (typeof luciaEntity !== "undefined" && luciaEntity) {
    luciaEntity.mesh.position.set(-2.0, 0, -21.6);
    luciaEntity.mesh.rotation.set(0, -Math.PI / 2, 0);
    luciaEntity.mesh.visible = true;
    luciaEntity.handCard.visible = false;
    luciaEntity.rArm.rotation.set(0, 0, 0);
    luciaEntity.lArm.rotation.set(0, 0, 0);
    luciaEntity.lLeg.rotation.set(0, 0, 0);
    luciaEntity.rLeg.rotation.set(0, 0, 0);
    luciaEntity.flying = false;
    // Trajeto suave: Corredor -> Porta do Lab 15 (-5.8, -21.6) -> Perto do jogador!
    luciaEntity.waypoints = [new THREE.Vector3(-5.8, 0, -21.6)];
  }
  sfx.play("goal");
  showToast("✅", "Fogo apagado!", "A Lucia está entrando no Lab. 15...");
  updateHUD();
  saveGame();
}

function enterEtecInside(entry = "front") {
  const cal = getCalendarInfo(state.day);
  if (cal.isWeekend) {
    sfx.play("error");
    showToast("🔒", "ETECAMP FECHADA", `Hoje é ${cal.weekdayFull}! A escola só abre de Segunda a Sexta.`);
    return;
  }
  syncRefeitorioMenuVisual();
  if (entry === "back") {
    switchLocation("etec_inside", 0, -32.0, 0, Math.PI, 0.46, 15.5);
  } else if (entry === "parking") {
    switchLocation("etec_inside", 2.2, 62.0, -Math.PI / 2, 0, 0.46, 15.5);
  } else {
    switchLocation("etec_inside", 0, 62.2, Math.PI, 0, 0.46, 15.5);
  }
  maybeTriggerLab15FireOnEnter();
}

function exitEtecInside(exitPoint = "front") {
  if (exitPoint === "back") {
    switchLocation("etec", 0, -19.5, Math.PI, Math.PI, 0.44, 18.0);
  } else if (exitPoint === "parking") {
    switchLocation("etec", 13.4, 1.0, Math.PI / 2, Math.PI / 2, 0.44, 18.0);
  } else {
    switchLocation("etec", 0, 10.6, 0, 0, 0.44, 18.5);
  }
}

function getLockedLandAt(x, z) {
  if (state.location !== "yard") return 0;
  if (z >= -30.5 && z <= 30.5) {
    if (state.landLevel < 1 && x <= -33.2 && x >= -54.5) return 1;
    if (state.landLevel < 2 && x >= 33.2 && x <= 54.5) return 2;
  }
  return 0;
}



function syncHorsesVisual() {
  if (typeof horseEntities === "undefined") return;
  HORSE_CATALOG.forEach((h) => {
    const ent = horseEntities[h.id];
    if (!ent) return;
    const owned = !!(state.horses && state.horses[h.id]);
    ent.mesh.visible = state.location === "yard" && state.landLevel >= 1 && owned;
    if (ent.inBarn) {
      ent.mesh.position.set(h.stallX, 0.08, h.stallZ);
      ent.mesh.rotation.set(0, 0, 0);
    }
  });
}

function findNearbyOwnedHorse(maxDist = 3.2) {
  if (state.location !== "yard" || state.landLevel < 1 || typeof horseEntities === "undefined") return null;
  let best = null;
  let bestD = maxDist;
  HORSE_CATALOG.forEach((h) => {
    if (!state.horses || !state.horses[h.id]) return;
    const ent = horseEntities[h.id];
    if (!ent || !ent.mesh.visible) return;
    const d = distXZ(player.pos, ent.mesh.position);
    if (d < bestD) {
      bestD = d;
      best = ent;
    }
  });
  return best;
}

function mountHorse(horseId) {
  if (state.mode !== "playing" || state.isSleeping || state.location !== "yard") return false;
  if (!state.horses || !state.horses[horseId]) return false;
  const ent = typeof horseEntities !== "undefined" ? horseEntities[horseId] : null;
  if (!ent) return false;
  if (state.ridingJaguar && typeof dismountTamedJaguar === "function") dismountTamedJaguar(true);
  if (state.flyMode) state.flyMode = false;
  if (state.ridingHorse && state.activeHorseId && state.activeHorseId !== horseId) {
    dismountHorse(true);
  }
  state.ridingHorse = true;
  state.activeHorseId = horseId;
  ent.inBarn = false;
  if (ent.mesh.position.z < -19.0 && ent.mesh.position.x < -38.5) {
    player.pos.set(-45.6, 0.08, -17.8);
    player.facingYaw = 0;
  } else {
    player.pos.set(ent.mesh.position.x, getFloorYAt(ent.mesh.position.x, ent.mesh.position.z), ent.mesh.position.z);
  }
  ent.mesh.visible = true;
  sfx.play("upgrade");
  spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xfacc15, 14);
  showToast("🐴", ent.def.name, "R para descer.");
  updateHUD();
  return true;
}

function dismountHorse(silent = false) {
  if (!state.ridingHorse) return false;
  const ent = state.activeHorseId && typeof horseEntities !== "undefined" ? horseEntities[state.activeHorseId] : null;
  state.ridingHorse = false;
  if (ent) {
    if (player.pos.x >= -52.6 && player.pos.x <= -38.6 && player.pos.z >= -28.8 && player.pos.z <= -19.0) {
      ent.inBarn = true;
      ent.mesh.position.set(ent.def.stallX, 0.08, ent.def.stallZ);
      ent.mesh.rotation.set(0, 0, 0);
      if (!silent) showToast("🏠", `${ent.def.name.toUpperCase()} GUARDADO!`, "Seu cavalo voltou para a baia no Celeiro.");
    } else {
      ent.inBarn = false;
      ent.mesh.position.set(player.pos.x, getFloorYAt(player.pos.x, player.pos.z), player.pos.z);
      ent.mesh.rotation.y = player.facingYaw;
      const sx = player.pos.x + Math.cos(player.facingYaw) * 1.45;
      const sz = player.pos.z - Math.sin(player.facingYaw) * 1.45;
      player.pos.x = THREE.MathUtils.clamp(sx, -53.0, 53.0);
      player.pos.z = THREE.MathUtils.clamp(sz, -29.0, 48.0);
    }
  }
  state.activeHorseId = null;
  if (!silent) sfx.play("plant");
  updateHUD();
  return true;
}

function storeHorseInBarn(horseId) {
  if (state.ridingHorse && state.activeHorseId === horseId) {
    state.ridingHorse = false;
    state.activeHorseId = null;
  }
  const ent = typeof horseEntities !== "undefined" ? horseEntities[horseId] : null;
  if (ent) {
    ent.inBarn = true;
    ent.mesh.position.set(ent.def.stallX, 0.08, ent.def.stallZ);
    ent.mesh.rotation.set(0, 0, 0);
    sfx.play("plant");
    showToast("🏠", `${ent.def.name.toUpperCase()} NA BAIA!`, "Cavalo guardado com conforto dentro do Celeiro.");
  }
  updateHUD();
}


const _silvioBillGeo = new THREE.BoxGeometry(0.28, 0.014, 0.14);
const _silvioBillMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.25, roughness: 0.55 });

function silvioThrowMoneyAtPlayer() {
  if (typeof silvioEntity === "undefined" || !silvioEntity || state.location !== "etec") return;
  const s = silvioEntity;
  s.throwAnim = 0.7;
  const line = Math.random() < 0.5 ? "Maa hooiiii!" : "Posso perguntar?";
  sfx.play("sell");
  spawnFloatingText(s.pos.clone().add(new THREE.Vector3(0, 2.8, 0)), `💵 ${line}`, "#facc15");

  const billCount = Math.random() < 0.35 ? 2 : 1; // Apenas 1 a 2 notas por vez!
  const origin = s.pos.clone().add(new THREE.Vector3(0, 1.75, 0));
  for (let i = 0; i < billCount; i++) {
    const bill = new THREE.Mesh(_silvioBillGeo, _silvioBillMat);
    const dx = player.pos.x - origin.x + (Math.random() - 0.5) * 2.2;
    const dz = player.pos.z - origin.z + (Math.random() - 0.5) * 2.2;
    const dist = Math.hypot(dx, dz) || 1;
    const speed = THREE.MathUtils.clamp(dist * 1.15, 3.6, 8.2) + (Math.random() - 0.5) * 1.2;
    bill.position.copy(origin);
    bill.position.x += (Math.random() - 0.5) * 0.3;
    bill.position.z += (Math.random() - 0.5) * 0.3;
    etecGroup.add(bill);
    const valPool = [2, 5, 5, 10];
    const value = valPool[Math.floor(Math.random() * valPool.length)];
    silvioMoneyBills.push({
      mesh: bill,
      vx: (dx / dist) * speed,
      vy: 3.4 + Math.random() * 1.6,
      vz: (dz / dist) * speed,
      spinX: (Math.random() - 0.5) * 8,
      spinY: (Math.random() - 0.5) * 9,
      spinZ: (Math.random() - 0.5) * 7,
      value,
      life: 14.0,
      grounded: false,
    });
  }
}

function castFishingLineAtLake() {
  if (blockAfterWorkHours()) return;
  const maxDaily = typeof MAX_DAILY_FISH === "number" ? MAX_DAILY_FISH : 10;
  if ((state.fishCaughtToday || 0) >= maxDaily) {
    sfx.play("error");
    showToast("🎣", "Pesca do dia esgotada", `Limite de ${maxDaily} pescas hoje. Volte amanhã.`);
    return;
  }
  if ((state.fishingCd || 0) > 0) {
    sfx.play("error");
    return;
  }

  const roll = Math.random();
  let catchId = "tilapia";
  if (roll < 0.08) catchId = "peixe_dourado";
  else if (roll < 0.35) catchId = "pacu";
  else if (roll < 0.85) catchId = "tilapia";
  else catchId = "bota_velha";

  const item = CROPS[catchId];
  if (!canAddItemToInventory(catchId, 1)) {
    sfx.play("error");
    showToast("🎒", "Mochila lotada", "Libere 1 slot no Inventário.");
    return;
  }
  state.fishingCd = 8.0;
  state.fishCaughtToday = (state.fishCaughtToday || 0) + 1;
  state.swingTimer = 0.35;
  sfx.play("splash");
  const splashPos = new THREE.Vector3(56.6, 0.25, -10.8);
  spawnParticles(splashPos, 0xbae6fd, 18);

  addItemToInventory(catchId, 1);
  if (catchId === "peixe_dourado") {
    sfx.play("upgrade");
    showToast("✨", "Peixe Dourado", "Pescou um Peixe Dourado raro!");
  } else {
    sfx.play("harvest");
  }
  spawnFloatingText(
    new THREE.Vector3(LAND_STRUCTURES.pesca.x + 1.5, 1.5, LAND_STRUCTURES.pesca.z),
    `🎣 +1 ${item.emoji} ${item.name}`,
    catchId === "peixe_dourado" ? "#facc15" : "#38bdf8"
  );
  updateHUD();
  saveGame();
}

function findCurrentContext() {
  plots.forEach((p) => (p.ring.visible = false));

  if (state.location === "pvp_arena") {
    if (typeof PVP_EXIT_POS !== "undefined" && distXZ(player.pos, PVP_EXIT_POS) < 3.4) {
      return { type: "exit_pvp_arena", key: "E", text: "Sair da Arena PvP (Delay de 5s)" };
    }
    const pvpTgt = typeof findNearestPvpTarget === "function" ? findNearestPvpTarget(4.1) : null;
    if (pvpTgt) {
      return { type: "pvp_attack", target: pvpTgt, key: "E", text: `⚔️ Atacar ${pvpTgt.username}` };
    }
    return null;
  }

  if (state.location === "mcdonalds_inside") {
    if (typeof MCDONALDS_EXIT_POS !== "undefined" && distXZ(player.pos, MCDONALDS_EXIT_POS) < 2.2) {
      return { type: "exit_mcdonalds", key: "E", text: "Sair para a Praça da Vila Arens (Jundiaí) 🚪" };
    }
    if (typeof MCDONALDS_COUNTER_POS !== "undefined" && distXZ(player.pos, MCDONALDS_COUNTER_POS) < 3.4) {
      return { type: "open_mcdonalds_menu", key: "E", text: "Falar / Pedir com Menino de Vó no Balcão 🍔" };
    }
    if (typeof MCDONALDS_KIOSK_POS !== "undefined" && distXZ(player.pos, MCDONALDS_KIOSK_POS) < 2.8) {
      return { type: "open_mcdonalds_menu", key: "E", text: "Usar Totem de Autoatendimento McDonald's 📱" };
    }
    if (typeof MCDONALDS_ICECREAM_POS !== "undefined" && distXZ(player.pos, MCDONALDS_ICECREAM_POS) < 2.6) {
      return { type: "open_mcdonalds_menu", key: "E", text: "Pedir McFlurry na Máquina de Sorvete (Funcionando!) 🍦" };
    }
    return null;
  }

  if (state.location === "jundiai") {
    if (typeof JUNDIAI_TRAIN_BACK_POS !== "undefined" && distXZ(player.pos, JUNDIAI_TRAIN_BACK_POS) < 4.5 && player.pos.x >= 12.0) {
      return { type: "train_jundiai_to_term", key: "E", text: "Embarcar no Trem 7-Rubi (Voltar p/ Campo Limpo Pta) 🚆" };
    }
    if (typeof JUNDIAI_GRAPE_STALL_POS !== "undefined" && distXZ(player.pos, JUNDIAI_GRAPE_STALL_POS) < 3.5) {
      return { type: "jundiai_grape_juice", key: "E", text: "Tomar Suco de Uva Niagara de Jundiaí (R$ 10 • +Sanidade & Energia) 🍇" };
    }
    if (typeof JUNDIAI_MCDONALDS_POS !== "undefined" && distXZ(player.pos, JUNDIAI_MCDONALDS_POS) < 4.2) {
      return { type: "enter_mcdonalds", key: "E", text: "Entrar no McDonald's da Vila Arens 🍔" };
    }
    if (typeof JUNDIAI_CAFE_POS !== "undefined" && distXZ(player.pos, JUNDIAI_CAFE_POS) < 3.5) {
      return { type: "jundiai_cafe", key: "E", text: "Café Expresso + Pão de Queijo da Estação (R$ 8 • +HP & Sanidade) ☕" };
    }
    return null;
  }

  if (state.location === "monark_house") {
    if (typeof MONARK_HOUSE_EXIT_POS !== "undefined" && distXZ(player.pos, MONARK_HOUSE_EXIT_POS) < 2.0) {
      return { type: "exit_monark_house", key: "E", text: "Sair para a Rua da ETECAMP 🚪" };
    }
    if (typeof MONARK_POS !== "undefined" && distXZ(player.pos, MONARK_POS) < 2.65) {
      return { type: "talk_monark", key: "E", text: "Conversar com Monark 🎮" };
    }
    if (typeof MAUHE_POS !== "undefined" && distXZ(player.pos, MAUHE_POS) < 2.65) {
      return { type: "talk_mauhe", key: "E", text: "Conversar com Mauhe 🎮" };
    }
    if (typeof MONARK_TV_POS !== "undefined" && distXZ(player.pos, MONARK_TV_POS) < 2.6) {
      return { type: "watch_mk_xbox", key: "E", text: "Olhar Mortal Kombat no Xbox Series X 🎮" };
    }
    return null;
  }

  if (state.location === "room") {
    if (distXZ(player.pos, EXIT_POS) < 1.8) {
      return { type: "exit_room", key: "E", text: "Sair para o Quintal (Pau Arcado)" };
    }
    if (state.basementUnlocked && distXZ(player.pos, SECRET_HATCH_POS) < 1.35) {
      return { type: "secret_hatch", key: "E", text: "Descer pelo Alçapão Secreto 🪜" };
    }
    if (!state.basementUnlocked && state.basementStep === 0 && distXZ(player.pos, SECRET_SWITCH_1_POS) < 1.05) {
      return { type: "secret_sw1", key: "E", text: "Mexer no pino enferrujado na fresta da parede" };
    }
    if (!state.basementUnlocked && state.basementStep === 1 && distXZ(player.pos, SECRET_SWITCH_2_POS) < 1.15) {
      return { type: "secret_sw2", key: "E", text: "Girar registro solto no ralo do box" };
    }
    if (distXZ(player.pos, BED_POS) < 2.5) {
      return { type: "bed", key: "E", text: "Dormir na Cama (Próximo Dia)" };
    }
    if (distXZ(player.pos, MANGA_POS) < 1.9) {
      return { type: "manga", key: "E", text: "Ler Mangá & Ver Pôster do PAC (TazerCraft)" };
    }
    if (distXZ(player.pos, ETEC_POS) < 2.1) {
      return { type: "etec", key: "E", text: "Revisar Cadernos da ETEC Campo Limpo Paulista" };
    }
    if (distXZ(player.pos, STOVE_POS) < 2.2) {
      return { type: "stove", key: "E", text: "Usar Fogão da Cozinha (Receitas da Roça) 🍳" };
    }
    if (distXZ(player.pos, COFFEE_POS) < 2.3) {
      return { type: "coffee", key: "E", text: "Tomar Café Coado na Cozinha (+Energia ⚡)" };
    }
    if (distXZ(player.pos, TOILET_POS) < 1.65) {
      return { type: "toilet", key: "E", text: "Usar o Banheiro da Casa" };
    }
    return null;
  }

  if (state.location === "basement") {
    if (distXZ(player.pos, BASEMENT_EXIT_POS) < 2.0) {
      return { type: "exit_basement", key: "E", text: "Subir Escada de Volta para o Quarto" };
    }
    for (const clone of basementClones) {
      if (distXZ(player.pos, clone.posVec) < 2.15) {
        const equipped = state.machoSkin === clone.id;
        return {
          type: "macho_clone",
          clone,
          key: "E",
          text: `Conversar com ${clone.name}`,
        };
      }
    }
    return null;
  }

  if (state.location === "terminal") {
    if (state.maluquinho.active && maluquinhoEntity) {
      const mDist = distXZ(player.pos, maluquinhoEntity.mesh.position);
      const mDy = Math.abs(player.pos.y - maluquinhoEntity.mesh.position.y);
      const hTerm = typeof getHeldItem === "function" ? getHeldItem() : null;
      if (hTerm && hTerm.id === "escopeta" && mDist < 16.0) {
        return { type: "fight_maluquinho", key: "E / Clique", text: "🔫 Atirar e empurrar Menino Maluquinho!" };
      }
      if (hTerm && hTerm.id === "bomba_caseira" && mDist < 14.0) {
        return { type: "fight_maluquinho", key: "E / Clique", text: "💣 Jogar Bomba no Menino Maluquinho!" };
      }
      if (state.equippedTool === "hoe" && mDist < 4.3 && mDy < 2.4) {
        return { type: "fight_maluquinho", key: "E", text: "⛏️ Dar Enxadada no Menino Maluquinho (Empurrar)!" };
      }
    }
    if (state.hasTamedJaguar && !state.ridingJaguar) {
      const tjPos = typeof termJaguarMesh !== "undefined" && termJaguarMesh ? termJaguarMesh.position : TERM_JAGUAR_POS;
      if (distXZ(player.pos, tjPos) < 2.9) {
        if (state.tamedJaguarDown) {
          return {
            type: "tamed_jaguar_down",
            key: "💤",
            text: `Onça caída no chão (${Math.ceil(state.tamedJaguarRecoverTimer)}s) • E: Acariciar (-5s)`,
          };
        }
        return {
          type: "tamed_jaguar_idle",
          key: "R",
          text: `🐆 Montar na Onça (R) • HP ${Math.round(state.tamedJaguarHp)}/${state.tamedJaguarMaxHp || 120} • E: Carinho`,
        };
      }
    }
    if (distXZ(player.pos, TERM_SELL_POS) < 3.4) {
      const items = getTotalBasketCount();
      return {
        type: "term_sell",
        key: "E",
        text: isAfterWorkHours()
          ? "Bancas fechadas após 19:00 (ver encomendas)"
          : items > 0
            ? `Vender Colheita no Terminal (${items})`
            : "Abrir Bancas & Encomendas de CLP",
      };
    }
    if (distXZ(player.pos, TERM_PASTEL_POS) < 3.2) {
      return { type: "pastel", key: "E", text: "Comprar Pastel + Caldo de Cana (R$ 24 • +Energia)" };
    }
    if (distXZ(player.pos, TERM_STATION_SHOP_POS) < 3.4) {
      return { type: "station_shop", key: "E", text: "Abrir Loja da Estação CLP (Enxadas, Balde & Tesoura) 🚉" };
    }
    if (distXZ(player.pos, TERM_BUS_BACK_POS) < 3.5) {
      const bus = getBus402Status("terminal");
      return {
        type: "bus_to_yard",
        key: "E",
        text: bus.available
          ? `Embarcar Ônibus 402 (${bus.activeTime}) → Pau Arcado`
          : bus.nextTime
            ? `Ônibus 402 fora de horário • Próximo às ${bus.nextTime} (em ${bus.minsUntilNext}m)`
            : "Ônibus 402 encerrou hoje • Pressione K p/ tabela",
      };
    }
    if (player.pos.y < 3.5 && distXZ(player.pos, TERM_TRAIN_POS) < 3.6) {
      return { type: "train_to_etec", key: "E", text: "🚆 Trem p/ ETEC Botujuru (Plat. 1)" };
    }
    if (player.pos.y < 3.5 && distXZ(player.pos, TERM_TRAIN_JUNDIAI_POS) < 3.6) {
      return { type: "train_to_jundiai", key: "E", text: "🚆 Trem Sentido Várzea Paulista / Jundiaí (Plat. 2)" };
    }
    if (state.ridingJaguar) {
      return {
        type: "mounted_jaguar",
        key: "F / R",
        text: "🐆 Em cima da Onça: F Fast Travel p/ Pau Arcado • R Descer",
      };
    }
    return null;
  }

  if (state.location === "etec") {
    if (distXZ(player.pos, ETEC_TRAIN_BACK_POS) < 3.6 && Math.abs(player.pos.y - 4.2) < 1.5) {
      return { type: "train_to_term", key: "E", text: "Plataforma 2: Pegar Trem p/ Campo Limpo Paulista (Terminal) 🚆" };
    }
    if (distXZ(player.pos, ETEC_MORATO_TRAIN_POS) < 3.6 && Math.abs(player.pos.y - 4.2) < 1.5) {
      return { type: "train_to_morato", key: "E", text: "Plataforma 1: Trem sentido Fco. Morato / Barra Funda 🚆" };
    }
    const isWknd = getCalendarInfo(state.day).isWeekend;
    if (distXZ(player.pos, ETEC_DOOR_IN_POS) < 2.8) {
      return {
        type: "enter_etec",
        entry: "front",
        key: isWknd ? "🔒" : "E",
        text: isWknd ? "ETECAMP fechada no fim de semana (Seg–Sex)" : "Entrar na ETECAMP (Frente)",
      };
    }
    if (distXZ(player.pos, ETEC_PARKING_DOOR_POS) < 2.8) {
      return {
        type: "enter_etec",
        entry: "parking",
        key: isWknd ? "🔒" : "E",
        text: isWknd ? "ETECAMP fechada no fim de semana (Seg–Sex)" : "Entrar na ETECAMP pelo Estacionamento",
      };
    }
    if (distXZ(player.pos, ETEC_BACK_DOOR_POS) < 2.8) {
      return {
        type: "enter_etec",
        entry: "back",
        key: isWknd ? "🔒" : "E",
        text: isWknd ? "ETECAMP fechada no fim de semana (Seg–Sex)" : "Entrar na ETECAMP pelos Fundos",
      };
    }
    if (distXZ(player.pos, ETEC_AUTOMATION_POS) < 4.6) {
      return {
        type: "use_automation",
        key: "E",
        text: state.automationDoneToday
          ? "Testar Braço Robótico & CLP na Sala de Automação 🤖"
          : "Programar CLP na Sala de Automação 🤖 (+35% Horta & -10% Insanidade)",
      };
    }
    if (pdfFightEntity && pdfFightEntity.active) {
      const heldP = getHeldItem();
      if (heldP && heldP.id === "escopeta") {
        return { type: "fight_pdf", key: "E / Clique", text: `🔫 Atirar no PDF (${Math.round(pdfFightEntity.hp)} HP)!` };
      }
      if (heldP && heldP.id === "bomba_caseira") {
        return { type: "fight_pdf", key: "E / Clique", text: `💣 Jogar Bomba no PDF (${Math.round(pdfFightEntity.hp)} HP)!` };
      }
      if (distXZ(player.pos, pdfFightEntity.mesh.position) < 4.3) {
        return { type: "fight_pdf", key: "E", text: `⛏️ Golpear PDF (${Math.round(pdfFightEntity.hp)} HP)!` };
      }
    }
    if (filipeEntity && filipeEntity.bossMode) {
      const heldFb = getHeldItem();
      if (heldFb && heldFb.id === "escopeta") {
        return { type: "fight_filipe_boss", key: "E / Clique", text: `🔫 Atirar no Boss Filipe (${Math.round(filipeEntity.hp)} HP)!` };
      }
      if (distXZ(player.pos, filipeEntity.mesh.position) < 4.6) {
        return { type: "fight_filipe_boss", key: "E", text: `⛏️ Golpear Boss Filipe (${Math.round(filipeEntity.hp)} HP)!` };
      }
    }
    if (filipeEntity && !filipeEntity.bossMode && !filipeEntity.ragdoll && distXZ(player.pos, filipeEntity.mesh.position) < 2.8) {
      const kicks = filipeEntity.kickCount || 0;
      const rageTag = kicks > 0 ? ` (${kicks}/50 😡)` : "";
      return { type: "talk_filipe", key: "E / X", text: `Conversar com Filipe${rageTag} • 🦵 X: Chutar!` };
    }
    if (typeof MONARK_HOUSE_GATE_POS !== "undefined" && distXZ(player.pos, MONARK_HOUSE_GATE_POS) < 2.75) {
      return { type: "enter_monark_house", key: "E", text: "Entrar no Sobrado (Casa do Monark & Mauhe) 🏠" };
    }
    if (typeof gordaoEntity !== "undefined" && gordaoEntity && gordaoEntity.bossMode) {
      const gdDist = distXZ(player.pos, gordaoEntity.mesh.position);
      const hGd = typeof getHeldItem === "function" ? getHeldItem() : null;
      if (hGd && hGd.id === "escopeta" && gdDist < 22.0) {
        return { type: "fight_gordao", key: "E / Clique", text: `🔫 Atirar no Boss Gordão (${Math.round(gordaoEntity.hp)}/1250 HP)!` };
      }
      if (hGd && hGd.id === "bomba_caseira" && gdDist < 18.0) {
        return { type: "fight_gordao", key: "E / Clique", text: `💣 Jogar Bomba no Boss Gordão (${Math.round(gordaoEntity.hp)}/1250 HP)!` };
      }
      if (state.equippedTool === "hoe" && gdDist < 4.9) {
        return { type: "fight_gordao", key: "E", text: `⛏️ Golpear Boss Gordão (${Math.round(gordaoEntity.hp)}/1250 HP)!` };
      }
    }
    if (typeof muriloEntity !== "undefined" && muriloEntity && distXZ(player.pos, muriloEntity.pos) < 4.2 && player.pos.y < 3.6) {
      return { type: "talk_murilo", key: "E", text: "🎸 Conversar com Murola (Fundos da ETEC)" };
    }
    if (typeof gordaoEntity !== "undefined" && gordaoEntity && !gordaoEntity.bossMode && gordaoEntity.mesh && distXZ(player.pos, gordaoEntity.mesh.position) < 4.5 && player.pos.y < 3.6) {
      const heldG = typeof getHeldItem === "function" ? getHeldItem() : null;
      const gCalm = (gordaoEntity.calmTimer || 0) > 0;
      if (heldG && typeof isGordaoAcceptedFood === "function" && isGordaoAcceptedFood(heldG.id)) {
        return {
          type: "talk_gordao",
          feedId: heldG.id,
          key: "E",
          text: `🍔 Dar ${heldG.emoji || "🍖"} ${heldG.name} pro Gordão (Parar Gravidade!)`,
        };
      }
      if (heldG && typeof isGordaoHealthyFood === "function" && isGordaoHealthyFood(heldG.id)) {
        return {
          type: "talk_gordao",
          feedId: heldG.id,
          key: "E",
          text: `🥗 Tentar dar ${heldG.emoji || "🥬"} ${heldG.name} pro Gordão (Saudável!)`,
        };
      }
      return {
        type: "talk_gordao",
        key: "E",
        text: gCalm
          ? `Falar com Gordão (Gravidade desligada: ${Math.ceil(gordaoEntity.calmTimer)}s)`
          : "🌀 Falar / Dar Comida pro Gordão (Parar Gravidade!)",
      };
    }
    if (typeof silvioEntity !== "undefined" && silvioEntity && distXZ(player.pos, silvioEntity.pos) < 3.4) {
      return { type: "talk_silvio", key: "E", text: "Conversar com Silvio Santos" };
    }
    if (typeof francelinoEntity !== "undefined" && francelinoEntity && player.pos.y < 2.8 && distXZ(player.pos, francelinoEntity.pos) < 3.4) {
      return { type: "talk_francelino", key: "E", text: "Conversar com Francelino" };
    }
    if (etecBall && distXZ(player.pos, etecBall.mesh.position) < 2.55) {
      return { type: "shoot_ball", key: "E", text: "Arremessar Bola na Cesta de Basquete! 🏀" };
    }
    return null;
  }

  if (state.location === "etec_inside") {
    if (distXZ(player.pos, ETEC_EXIT_POS) < 2.4) {
      return { type: "exit_etec", exitPoint: "front", key: "E", text: "Sair para a Área Aberta / Entrada Principal" };
    }
    if (distXZ(player.pos, ETEC_EXIT_BACK_POS) < 2.4) {
      return { type: "exit_etec", exitPoint: "back", key: "E", text: "Sair pela Entrada Aberta (Parte Externa Fundos)" };
    }
    if (distXZ(player.pos, ETEC_EXIT_PARKING_POS) < 2.2) {
      return { type: "exit_etec", exitPoint: "parking", key: "E", text: "Sair para o Estacionamento" };
    }
    if (state.lab15Fire && state.lab15Fire.active) {
      const heldExt = getHeldItem();
      if (heldExt && heldExt.id === "extintor" && player.pos.x < -3.5 && player.pos.z >= -24.5 && player.pos.z <= -11.5) {
        return {
          type: "spray_lab15_fire",
          key: "Segure E / Clique",
          text: `🧯 Mire no fogo para apagar (${Math.round(state.lab15Fire.intensity || 0)}%)`,
        };
      }
    }
    if (typeof etecExtinguishers !== "undefined") {
      for (let ei = 0; ei < etecExtinguishers.length; ei++) {
        const ex = etecExtinguishers[ei];
        if (distXZ(player.pos, ex.pos) < 2.65) {
          if (!ex.taken) {
            return {
              type: "pickup_extinguisher",
              extIdx: ei,
              key: "E",
              text: "🧯 Pegar Extintor",
            };
          } else if (getItemCount("extintor") > 0) {
            return {
              type: "pickup_extinguisher",
              extIdx: ei,
              key: "E",
              text: "🧯 Devolver Extintor",
            };
          }
        }
      }
    }
    if (distXZ(player.pos, CHEM_BENCH_POS) < 2.8) {
      return {
        type: "chem_bench",
        key: "E",
        text: isAfterWorkHours()
          ? "Lab fechado após 19:00 — Vá descansar!"
          : state.npkDoneToday
            ? "Fórmula NPK já sintetizada hoje ✓"
            : "Sintetizar Super-Adubo NPK no Lab de Química!",
      };
    }
    if (distXZ(player.pos, ETEC_REFEITORIO_POS) < 3.8) {
      const menu = getTodayRefeitorioMenu(state.day);
      const taken = state.merendaTakenToday || 0;
      return {
        type: "refeitorio_merenda",
        key: "E",
        text: menu.closed
          ? "Refeitório fechado no fim de semana"
          : taken >= 2
            ? "Limite diário da merenda atingido (2/2) ✓"
            : `Pegar Merenda (${2 - taken} restante${2 - taken === 1 ? "" : "s"}): ${menu.label} 🍽️`,
      };
    }
    if (distXZ(player.pos, NURSE_BED_POS) < 2.6) {
      return {
        type: "nurse_care",
        key: "E",
        text: "Fazer Curativo na Enfermaria (Recupera Vida ❤️)",
      };
    }
    if (distXZ(player.pos, ETEC_FOUNTAIN_L_POS) < 2.5 || distXZ(player.pos, ETEC_FOUNTAIN_R_POS) < 2.5) {
      const fPos = distXZ(player.pos, ETEC_FOUNTAIN_L_POS) <= distXZ(player.pos, ETEC_FOUNTAIN_R_POS)
        ? ETEC_FOUNTAIN_L_POS
        : ETEC_FOUNTAIN_R_POS;
      return {
        type: "drink_fountain",
        pos: fPos,
        key: "E",
        text: "Apertar Torneira e Beber Água na Pia 💧 (+Vida & -Insanidade)",
      };
    }
    for (const npc of etecNpcs) {
      if (npc.id === "marcelo" && marceloFightEntity && marceloFightEntity.active) continue;
      if (npc.id === "pdf" && pdfFightEntity && pdfFightEntity.active) continue;
      if (distXZ(player.pos, npc.pos) < 2.45) {
        if (isNpcKnockedOut(npc.id)) {
          const hrsLeft = Math.max(1, Math.ceil((state.knockedNpcs[npc.id] - getCurrentAbsMinutes()) / 60));
          return {
            type: "npc_knocked",
            npcId: npc.id,
            npc,
            key: "👅",
            text: `${npc.name} está derrubado(a) pela lambida do Lambi Homem! (${hrsLeft}h p/ acordar)`,
          };
        }
        const talkText =
          npc.id === "kaio"
            ? "Conversar com Kaio"
            : `Conversar com ${npc.name}`;
        return {
          type: "npc",
          npcId: npc.id,
          npc,
          key: state.isLambiHomem ? "E / F" : "E",
          text: state.isLambiHomem ? `${talkText} • 👅 F: LAMBER!` : talkText,
        };
      }
    }
    return null;
  }

  // Yard (Pau Arcado) stations
  // Onça caída atordoada pronta para ser domada!
  if (state.alligatorDefeated && alligatorEntity && alligatorEntity.mesh.visible && distXZ(player.pos, alligatorEntity.mesh.position) < 3.8) {
    return {
      type: "tame_alligator",
      key: "E",
      text: state.hasTamedAlligator
        ? "Soltar Jacaré no Lago (+R$ 80)"
        : "🐊 Domar Jacaré",
    };
  }
  if (state.jaguarDefeated && jaguarEntity && jaguarEntity.mesh.visible && distXZ(player.pos, jaguarEntity.mesh.position) < 3.2) {
    return {
      type: "tame_jaguar",
      key: "E",
      text: state.hasTamedJaguar
        ? "Soltar Onça (+R$ 40)"
        : "🐆 Domar Onça",
    };
  }

  // Onça domada seguindo ou caída no pasto
  if (state.hasTamedJaguar && !state.ridingJaguar && tamedJaguarEntity && tamedJaguarEntity.mesh.visible && distXZ(player.pos, tamedJaguarEntity.mesh.position) < 2.8) {
    if (state.tamedJaguarDown) {
      return {
        type: "tamed_jaguar_down",
        key: "💤",
        text: `Onça caída no chão (${Math.ceil(state.tamedJaguarRecoverTimer)}s) • E: Acalmar (-5s)`,
      };
    }
    return {
      type: "tamed_jaguar_idle",
      key: "R",
      text: `🐆 Montar na Onça (R) • HP ${Math.round(state.tamedJaguarHp)}/${state.tamedJaguarMaxHp || 120} • F montada p/ Estação!`,
    };
  }

  // Marcelo Segurança no quintal/pasto
  if (state.marceloHired && marceloYardEntity && marceloYardEntity.mesh.visible && distXZ(player.pos, marceloYardEntity.mesh.position) < 2.5) {
    return {
      type: "talk_marcelo_yard",
      key: "E",
      text: "Conversar com Marcelo",
    };
  }

  // Animais do sítio (Vacas, Bois, Ovelhas, Porcos)
  if (livestockEntities && livestockEntities.length > 0) {
    const heldLive = typeof getHeldItem === "function" ? getHeldItem() : null;
    for (const ent of livestockEntities) {
      if (ent.animal && ent.animal.alive && distXZ(player.pos, ent.mesh.position) < 3.0) {
        const info = ANIMAL_TYPES[ent.animal.type];
        const breedCrop = CROPS[info.breedCrop];
        const loveTag = ent.animal.inLove ? " ❤️" : "";
        const holdingFood = heldLive && heldLive.id === info.breedCrop;
        if (holdingFood && !ent.animal.isBaby) {
          return {
            type: "breed_animal",
            ent,
            key: "Clique / E",
            text: `❤️ Alimentar ${ent.animal.name} (${info.label}) com ${breedCrop.emoji} ${breedCrop.name} p/ reproduzir${loveTag}`,
          };
        }
        if (ent.animal.type === "bull") {
          const curHp = Math.round(typeof ent.animal.hp === "number" ? ent.animal.hp : info.maxHp);
          if (state.equippedTool === "hoe") {
            return {
              type: "attack_bull",
              ent,
              key: "E / Clique",
              text: `⛏️ Abater Boi ${ent.animal.name} (${curHp}/${info.maxHp} HP) p/ 3x Carne 🥩`,
            };
          }
          const bHint = ent.animal.isBaby ? " • 🐣 Filhote" : ` • Segure ${breedCrop.emoji} ${breedCrop.name} e clique p/ reproduzir`;
          return {
            type: "pet_animal",
            ent,
            key: "E",
            text: `🐂 ${ent.animal.name} (${curHp}/${info.maxHp} HP)${loveTag}${bHint}`,
          };
        }
        const breedHint = ent.animal.isBaby
          ? " • 🐣 Filhote"
          : ` • Segure ${breedCrop.emoji} e clique p/ reproduzir`;
        if (ent.animal.hasProduct) {
          return {
            type: "collect_animal",
            ent,
            key: "E",
            text: `${info.actionText} de ${ent.animal.name}${loveTag}${breedHint}`,
          };
        } else {
          return {
            type: "pet_animal",
            ent,
            key: "E",
            text: `Acariciar ${ent.animal.name} (${info.label})${loveTag}${breedHint}`,
          };
        }
      }
    }
  }

  if (typeof darkForestMobs !== "undefined" && darkForestMobs.length > 0) {
    let nearMob = null;
    let nearD = 4.6;
    for (const m of darkForestMobs) {
      if (!m.alive) continue;
      const d = distXZ(player.pos, m.mesh.position);
      if (d < nearD) { nearD = d; nearMob = m; }
    }
    if (nearMob) {
      const hDf = typeof getHeldItem === "function" ? getHeldItem() : null;
      return {
        type: "fight_dark_mob",
        mob: nearMob,
        key: hDf && (hDf.id === "escopeta" || hDf.id === "bomba_caseira") ? "E / Clique" : "E",
        text: `${nearMob.emoji} Atacar ${nearMob.name} (${Math.round(nearMob.hp)}/${nearMob.maxHp} HP)!`,
      };
    }
  }
  if (state.jaguar.active && jaguarEntity && distXZ(player.pos, jaguarEntity.mesh.position) < 4.3) {
    return {
      type: "fight_jaguar",
      key: state.equippedTool === "hoe" ? "E" : "1–9",
      text:
        state.equippedTool === "hoe"
          ? `⛏️ Bater na Onça com a Enxada! (${state.jaguar.hp} HP)`
          : "⚠️ Selecione a ENXADA na Hotbar (1–9) para enfrentar a Onça!",
    };
  }
  if (distXZ(player.pos, BUS_STOP_YARD_POS) < 4.5) {
    const bus = getBus402Status("pauArcado");
    return {
      type: "bus_to_term",
      key: "E",
      text: state.isRainy
        ? "Ônibus 402 parado pela chuva! Espere amanhã"
        : bus.available
          ? `Embarcar Ônibus 402 (${bus.activeTime}) → Terminal CLP`
          : bus.nextTime
            ? `Ônibus 402 fora de horário • Próximo às ${bus.nextTime} (em ${bus.minsUntilNext}m)`
            : "Sem mais ônibus 402 hoje • Veja Calendário (K)",
    };
  }
  if (distXZ(player.pos, COOP_POS) < 2.8) {
    return {
      type: "coop",
      key: "E / B",
      text: isAfterWorkHours()
        ? "🌙 Após 19:00 — Sem trabalho! Vá dormir"
        : state.coopEggs > 0
          ? `Recolher Ovos (${state.coopEggs} 🥚) • B: Reproduzir Galinhas (🌽 Milho)`
          : `Galinheiro (${state.chickenCount} galinhas) • B: Reproduzir (🌽 Milho)`,
    };
  }
  if (distXZ(player.pos, WELL_POS) < 3.4) {
    return {
      type: "well",
      key: "E",
      text: isAfterWorkHours() ? "🌙 Após 19:00 — Expediente encerrado!" : "Encher Regador no Poço",
    };
  }
  if (distXZ(player.pos, CHEST_POS) < 3.0) {
    return {
      type: "chest",
      key: "E",
      text: "Baú do Sítio",
    };
  }
  if (dogOrelha && distXZ(player.pos, dogOrelha.mesh.position) < 2.3) {
    return { type: "dog", key: "E", text: "Fazer carinho no Orelha 🐕" };
  }
  if (alligatorEntity && alligatorEntity.alive && distXZ(player.pos, alligatorEntity.mesh.position) < 4.2) {
    return {
      type: "fight_alligator",
      key: state.equippedTool === "hoe" ? "E" : "1–9",
      text:
        state.equippedTool === "hoe"
          ? `⛏️ Bater no Jacaré com a Enxada! (${Math.round(alligatorEntity.hp)} HP)`
          : "🐊 Jacaré atacando! Selecione a ENXADA (1–9) ou saia da água!",
    };
  }
  if (distXZ(player.pos, JESSY_LAKE_POS) < 6.4 || (jessyEntity && distXZ(player.pos, jessyEntity.worldPos) < 6.4)) {
    return { type: "talk_jessy", key: "E", text: "Conversar com Jessy" };
  }
  if (distXZ(player.pos, ARMOR_SHOP_POS) < 4.2) {
    return { type: "armor_shop", key: "E", text: "🛡️ Loja de Armaduras" };
  }
  if (distXZ(player.pos, HOE_SHOP_POS) < 4.2) {
    return { type: "hoe_shop", key: "E", text: "⛏️ Loja de Enxadas" };
  }
  if (distXZ(player.pos, STAND_POS) < 3.8) {
    return { type: "shop", key: "E", text: "Cooperativa Rural" };
  }
  if (distXZ(player.pos, DOOR_POS) < 2.3) {
    return { type: "door", key: "E", text: "Entrar em Casa (Quarto do Macho)" };
  }

  // Estábulo ampliado no Pasto Oeste
  if (state.landLevel >= 1 && player.pos.x >= -52.6 && player.pos.x <= -38.6 && player.pos.z >= -28.8 && player.pos.z <= -17.0) {
    return {
      type: "horse_barn",
      key: "E",
      text: "Abrir Estábulo",
    };
  }
  if (!state.ridingAlligator && !state.ridingHorse && !state.ridingJaguar && canMountTamedAlligator()) {
    return {
      type: "mount_alligator_prompt",
      key: "R",
      text: "🐊 Montar Jacaré",
    };
  }
  if (!state.ridingHorse && !state.ridingJaguar) {
    const nearH = findNearbyOwnedHorse(3.1);
    if (nearH) {
      return {
        type: "mount_horse_prompt",
        horseId: nearH.def.id,
        key: "R",
        text: `🐴 Montar em ${nearH.def.name} (R) • +${Math.round((nearH.def.speedBoost - 1) * 100)}% Vel.`,
      };
    }
  }

  // Estruturas Exclusivas nos terrenos desbloqueados (Pasto Oeste & Fazenda Leste)
  for (let si = 0; si < LAND_STRUCTURE_KEYS.length; si++) {
    const def = LAND_STRUCTURES[LAND_STRUCTURE_KEYS[si]];
    if ((state.landLevel || 0) < def.landReq) continue;
    const dS = Math.hypot(player.pos.x - def.x, player.pos.z - def.z);
    if (dS < (def.interactDist || 3.8)) {
      const built = !!(state.landStructures && state.landStructures[def.id]);
      if (!built) {
        return {
          type: "buy_land_structure",
          structureId: def.id,
          key: "E",
          text: `${def.emoji} Construir ${def.name} (${formatBRL(def.cost)})`,
        };
      }
      if (def.id === "estufa") {
        return {
          type: "info_estufa",
          key: "🏡",
          text: "Estufa de Vidro Ativa: +25% Crescimento & 2x Umidade na Horta!",
        };
      }
      if (def.id === "queijaria") {
        return { type: "use_structure", structureId: "queijaria", key: "E", text: "🧀 Usar Queijaria Caipira (Leite → Queijo Mineiro)" };
      }
      if (def.id === "moinho") {
        return { type: "use_structure", structureId: "moinho", key: "E", text: "🌬️ Usar Moinho de Trigo (2 Trigos → Pão Caseiro)" };
      }
      if (def.id === "feirinha") {
        const cashTag = (state.feirinhaCash || 0) > 0 ? ` • Sacar ${formatBRL(state.feirinhaCash)}!` : "";
        return { type: "use_structure", structureId: "feirinha", key: "E", text: `🧺 Abrir Feirinha do Quintal${cashTag}` };
      }
      if (def.id === "churrasqueira") {
        return { type: "use_structure", structureId: "churrasqueira", key: "E", text: "🍖 Usar Churrasqueira Caipira (Espetinho & Churrasco)" };
      }
      if (def.id === "pesca") {
        const cd = Math.ceil(state.fishingCd || 0);
        const maxDaily = typeof MAX_DAILY_FISH === "number" ? MAX_DAILY_FISH : 10;
        const left = Math.max(0, maxDaily - (state.fishCaughtToday || 0));
        return {
          type: "use_fishing_deck",
          key: left > 0 ? "E" : "🎣",
          text:
            left <= 0
              ? `🎣 Limite de pesca atingido hoje (${maxDaily}/${maxDaily})`
              : cd > 0
                ? `🎣 Aguarde ${cd}s (${left}/${maxDaily})`
                : `🎣 Pescar (${left}/${maxDaily})`,
        };
      }
    }
  }

  // Placas "COMPRAR TERRENO" na borda da cerca (Pasto Oeste x=-33.15 e Fazenda Leste x=33.15)
  if (state.landLevel < 1 && Math.hypot(player.pos.x - -33.15, player.pos.z - 0) < 2.2) {
    return {
      type: "locked_land",
      landId: 1,
      key: "E",
      text: `🌾 Placa: Comprar Pasto Oeste (${formatBRL(3500)})`,
    };
  }
  if (state.landLevel < 2 && Math.hypot(player.pos.x - 33.15, player.pos.z - 12.1) < 2.2) {
    return {
      type: "locked_land",
      landId: 2,
      key: "E",
      text:
        state.landLevel < 1
          ? "🔒 Placa: Fazenda Leste (Compre Pasto Oeste primeiro)"
          : `🚜 Placa: Comprar Fazenda Leste (${formatBRL(8500)})`,
    };
  }

  // Removido bloqueio automático de popup perto do lago/terrenos (só abre na placa de compra!)

  let bestPlot = null;
  let bestDist = 2.45;
  for (const p of plots) {
    if (p.group && !p.group.visible) continue;
    const d = Math.hypot(player.pos.x - p.x, player.pos.z - p.z);
    if (d < bestDist) {
      bestDist = d;
      bestPlot = p;
    }
  }

  if (bestPlot) {
    bestPlot.ring.visible = true;
    if (!bestPlot.unlocked) {
      const pPrice = typeof getSinglePlotPrice === "function" ? getSinglePlotPrice(bestPlot) : 60;
      return {
        type: "locked_plot",
        plot: bestPlot,
        key: "E",
        text: `Comprar Canteiro #${bestPlot.index + 1} (${formatBRL(pPrice)}) 🌱`,
      };
    }
    if (isAfterWorkHours()) {
      return {
        type: "plot",
        plot: bestPlot,
        key: "🌙 19h+",
        text: "Depois das 19:00 o Macho não trabalha! Vá dormir em casa",
      };
    }
    const held = getHeldItem();
    if (bestPlot.stage === "raw") {
      return {
        type: "plot",
        plot: bestPlot,
        key: held && held.hoeId ? "E" : "1–9",
        text: held && held.hoeId ? `Arar terra com ${held.emoji} ${held.shortName}` : "Segure uma Enxada (Hotbar 1–9) para arar!",
      };
    }
    if (bestPlot.stage === "tilled") {
      if (held && held.seedCropId) {
        const crop = CROPS[held.seedCropId];
        return {
          type: "plot",
          plot: bestPlot,
          key: "E",
          text: `Plantar 🌱 ${crop.emoji} ${crop.name} (na mão)`,
        };
      }
      return {
        type: "plot",
        plot: bestPlot,
        key: "1–9 / I",
        text: "Segure uma Semente 🌱 na Hotbar p/ plantar (compre no I ou Cooperativa)",
      };
    }
    if (bestPlot.stage === "growing") {
      const crop = CROPS[bestPlot.cropId];
      const pct = Math.min(99, Math.floor(bestPlot.growth * 100));
      const hasAnyFert = state.kaioAdubo > 0 || state.kaioSuperAdubo > 0;
      if (held && (held.id === "adubo_npk" || held.id === "super_adubo")) {
        return {
          type: "plot",
          plot: bestPlot,
          key: "E",
          text: `Aplicar ${held.emoji} ${held.shortName} em ${crop.name} (${pct}%)`,
        };
      }
      if (bestPlot.waterTimer <= 0) {
        const holdingCan = !!(held && held.id === "regador");
        return {
          type: "plot",
          plot: bestPlot,
          key: holdingCan ? "E" : "1–9",
          text: holdingCan
            ? (hasAnyFert ? `Regar ${crop.name} (${pct}%) • F: Adubo Kaio` : `Regar ${crop.name} (${pct}%)`)
            : `Segure o Regador 🚿 (Hotbar 1–9) para regar ${crop.name} (${pct}%)`,
        };
      }
      if (hasAnyFert) {
        const fertLabel =
          !bestPlot.fertilized && state.kaioAdubo > 0
            ? `Aplicar Adubo NPK do Kaio (+50% e 2x vel.)`
            : state.kaioSuperAdubo > 0
              ? `Aplicar Super-Adubo do Kaio (Colheita Já!)`
              : `Aplicar Adubo NPK do Kaio (+50%)`;
        return {
          type: "plot",
          plot: bestPlot,
          key: "E / F",
          text: `${crop.name} (${pct}%) — ${fertLabel}`,
        };
      }
      return {
        type: "info_plot",
        plot: bestPlot,
        key: "🌱",
        text: `${crop.name} crescendo (${pct}%) — ${bestPlot.fertilized ? "Adubado ⚡" : "Regado"}`,
      };
    }
    if (bestPlot.stage === "ready") {
      const crop = CROPS[bestPlot.cropId];
      return {
        type: "plot",
        plot: bestPlot,
        key: "E",
        text: `Colher ${crop.emoji} ${crop.name}!`,
      };
    }
  }

  if (state.ridingJaguar) {
    return {
      type: "mounted_jaguar",
      key: "F / R",
      text: "🐆 Montado na Onça: F Fast Travel p/ Estação CLP • R Descer",
    };
  }

  return null;
}

function waterPlot(plot, isSplash = false) {
  if (!plot.unlocked || plot.stage !== "growing" || plot.waterTimer > 0) return false;
  plot.waterTimer = 16;
  refreshPlotAppearance(plot);
  spawnParticles(new THREE.Vector3(plot.x, 0.55, plot.z), 0x38bdf8, isSplash ? 7 : 12);
  return true;
}

function blockAfterWorkHours() {
  if (!isAfterWorkHours()) return false;
  sfx.play("error");
  showToast("🌙", "EXPEDIENTE ENCERRADO (19:00)", "Depois das 19:00 o Macho não pode mais trabalhar! Vá dormir em casa.");
  return true;
}

function applyKaioFertilizer(plot) {
  if (!plot || !plot.unlocked || plot.stage !== "growing") {
    sfx.play("error");
    showToast("🧪", "ADUBO DO KAIO", "Chegue perto de um canteiro com planta crescendo para aplicar o adubo!");
    return false;
  }
  if (blockAfterWorkHours()) return false;
  if (state.kaioAdubo <= 0 && state.kaioSuperAdubo <= 0) {
    sfx.play("error");
    showToast("🧪", "SEM ADUBO DO KAIO", "Compre Adubo NPK ou Super-Adubo com o Kaio Wendell no Lab de Química da ETEC!");
    return false;
  }

  const crop = CROPS[plot.cropId];
  const held = getHeldItem();
  const forceSuper = held && held.id === "super_adubo" && state.kaioSuperAdubo > 0;
  const forceNpk = held && held.id === "adubo_npk" && state.kaioAdubo > 0;
  if (!forceSuper && (forceNpk || (state.kaioAdubo > 0 && (!plot.fertilized || state.kaioSuperAdubo <= 0)))) {
    removeItemFromInventory("adubo_npk", 1, true);
    plot.fertilized = true;
    plot.growth = Math.min(1, plot.growth + 0.5);
    plot.waterTimer = Math.max(plot.waterTimer, 20);
    if (plot.growth >= 1) plot.stage = "ready";
    state.swingTimer = 0.25;
    sfx.play("upgrade");
    spawnParticles(new THREE.Vector3(plot.x, 0.55, plot.z), 0x84cc16, 16);

  } else if (state.kaioSuperAdubo > 0) {
    removeItemFromInventory("super_adubo", 1, true);
    plot.fertilized = true;
    plot.growth = 1;
    plot.stage = "ready";
    plot.waterTimer = Math.max(plot.waterTimer, 20);
    state.swingTimer = 0.28;
    sfx.play("upgrade");
    spawnParticles(new THREE.Vector3(plot.x, 0.65, plot.z), 0xfacc15, 20);
    
  }
  refreshPlotAppearance(plot);
  updateHUD();
  saveGame();
  return true;
}

function interactWithPlot(plot, opts = {}) {
  const lockedAction = opts.lockedAction || null;
  const silentToast = !!opts.silentToast;

  if (!plot.unlocked) {
    if (plot.group && !plot.group.visible) {
      if (!lockedAction && plot.landReq) openShopModal({ mode: "land", landId: plot.landReq });
      return null;
    }
    if (!lockedAction) openShopModal({ mode: "plot", plot });
    return null;
  }
  if (blockAfterWorkHours()) return null;

  const held = getHeldItem();

  if (plot.stage === "raw") {
    if (lockedAction && lockedAction !== "till") return null;
    if (!held || !held.hoeId) {
      if (!lockedAction) {
        sfx.play("error");
        showToast("⛏️", "SEGURE UMA ENXADA!", "Selecione sua Enxada na Hotbar (1–9) para arar a terra!");
      }
      return null;
    }
    const hoe = HOES[held.hoeId] || getActiveHoe();
    const tillOne = (p) => {
      if (!p.unlocked || p.stage !== "raw") return false;
      p.stage = "tilled";
      p.popTimer = 0.22;
      if (hoe.id === "gelo") p.waterTimer = 0;
      spawnParticles(new THREE.Vector3(p.x, 0.35, p.z), hoe.id === "comum" ? 0x8b5a2b : hoe.bladeColor, 10);
      refreshPlotAppearance(p);
      return true;
    };
    tillOne(plot);
    let extra = 0;
    if (hoe.aoeTill || hoe.id === "fogo") {
      const radius = hoe.aoeTill ? 4.6 : 3.5;
      const neighbors = plots
        .filter((o) => o !== plot && o.unlocked && o.stage === "raw" && Math.hypot(o.x - plot.x, o.z - plot.z) < radius)
        .sort((a, b) => Math.hypot(a.x - plot.x, a.z - plot.z) - Math.hypot(b.x - plot.x, b.z - plot.z));
      const limit = hoe.aoeTill ? 8 : 1;
      neighbors.slice(0, limit).forEach((n) => {
        if (tillOne(n)) extra++;
      });
    }
    spawnFloatingText(new THREE.Vector3(plot.x, 0.3, plot.z), extra > 0 ? `⛏️ Arou +${extra + 1}!` : "⛏️ Arado!", "#eab308");
    if (extra > 0 && !silentToast) {
      
    }
    state.swingTimer = 0.25;
    sfx.play("dig");
    saveGame();
    return "till";
  }

  if (plot.stage === "tilled") {
    if (lockedAction && lockedAction !== "plant") return null;
    if (!held || !held.seedCropId) {
      if (!lockedAction) {
        sfx.play("error");
        showToast("🌱", "SEGURE UMA SEMENTE!", "Selecione uma Semente 🌱 na Hotbar (1–9) ou compre no Inventário (I) / Cooperativa!");
      }
      return null;
    }
    const crop = CROPS[held.seedCropId];
    if (!removeItemFromInventory(held.id, 1, true)) {
      if (!lockedAction) {
        sfx.play("error");
        showToast("🌱", "SEM SEMENTES", `Compre mais Semente de ${crop.name} no Inventário (I) ou na Cooperativa!`);
      }
      return null;
    }
    plot.stage = "growing";
    plot.cropId = crop.id;
    plot.growth = 0;
    plot.fertilized = false;
    plot.popTimer = 0.28;
    const iceHoe = state.ownedHoes.includes("gelo") && state.activeHoe === "gelo";
    plot.waterTimer = state.upgrades.autoWaterLevel >= 1 || iceHoe ? 16 : 0;
    state.swingTimer = 0.22;
    sfx.play("plant");
    spawnParticles(new THREE.Vector3(plot.x, 0.45, plot.z), crop.color, 10);
    spawnFloatingText(new THREE.Vector3(plot.x, 0.4, plot.z), `🌱 ${crop.emoji} Plantado!`, "#4ade80");
    refreshPlotAppearance(plot);
    updateHUD();
    saveGame();
    return "plant";
  }

  if (plot.stage === "growing") {
    if (held && (held.id === "adubo_npk" || held.id === "super_adubo")) {
      applyKaioFertilizer(plot);
      return "fert";
    }
    if (plot.waterTimer <= 0) {
      if (lockedAction && lockedAction !== "water") return null;
      if (!held || held.id !== "regador") {
        if (!lockedAction) {
          sfx.play("error");
          showToast("🚿", "SEGURE O REGADOR!", "Selecione o Regador 🚿 na Hotbar (1–9) para molhar o canteiro!");
        }
        return null;
      }
      if (state.water <= 0) {
        if (!lockedAction) {
          sfx.play("error");
          showToast("💧", "REGADOR VAZIO", "Vá até o Poço d'Água à esquerda para encher!");
        }
        return null;
      }
      state.water -= 1;
      waterPlot(plot, false);
      let wateredCount = 1;
      if (state.upgrades.canLevel >= 3) {
        plots
          .filter(
            (other) =>
              other !== plot &&
              other.unlocked &&
              other.stage === "growing" &&
              other.waterTimer <= 0 &&
              Math.hypot(other.x - plot.x, other.z - plot.z) < 3.6
          )
          .slice(0, state.upgrades.canLevel >= 4 ? 2 : 1)
          .forEach((nb) => {
            if (waterPlot(nb, true)) wateredCount++;
          });
      }
      spawnFloatingText(
        new THREE.Vector3(plot.x, 0.5, plot.z),
        wateredCount > 1 ? `💦 Regou ${wateredCount}!` : "💦 Regado!",
        "#38bdf8"
      );
      if (typeof trackGoalProgress === "function") trackGoalProgress("water", wateredCount);
      state.swingTimer = 0.28;
      sfx.play("water");
      updateHUD();
      saveGame();
      return "water";
    } else if (!lockedAction && (state.kaioAdubo > 0 || state.kaioSuperAdubo > 0)) {
      applyKaioFertilizer(plot);
      return "fert";
    }
    return null;
  }

  if (plot.stage === "ready") {
    if (lockedAction && lockedAction !== "harvest") return null;
    const harvestSingle = (p) => {
      const crop = CROPS[p.cropId];
      const doubleChance = getDoubleHarvestChance() + (p.fertilized ? 0.35 : 0);
      let bonus = Math.random() < doubleChance ? 2 : 1;
      if (crop.id === "alface_guloso" && Math.random() < 0.65) bonus += 1;
      if (!addItemToInventory(crop.id, bonus)) {
        showToast("🎒", "MOCHILA LOTADA!", "45/45 slots ocupados! Organize o Inventário (I) para guardar mais colheitas.");
      }
      p.stage = "tilled";
      p.cropId = null;
      p.growth = 0;
      p.waterTimer = 0;
      p.fertilized = false;
      p.popTimer = 0.24;
      spawnParticles(new THREE.Vector3(p.x, 0.65, p.z), crop.color, 14);
      if (crop.id === "alface_dourado") {
        spawnParticles(new THREE.Vector3(p.x, 1.0, p.z), 0xfacc15, 18);
        state.reputation += 1;
      }
      spawnFloatingText(new THREE.Vector3(p.x, 0.65, p.z), `+${bonus} ${crop.emoji}`, "#facc15");
      refreshPlotAppearance(p);
      return { crop, bonus };
    };

    const mainRes = harvestSingle(plot);
    let totalCount = mainRes.bonus;
    let plotsHarvested = 1;
    // Colheita em Cesta Rápida: já colhe canteiros maduros vizinhos ao alcance do braço!
    const sweepLimit = state.activeHoe === "diamante" ? 4 : 2;
    plots
      .filter((o) => o !== plot && o.unlocked && o.stage === "ready" && Math.hypot(o.x - plot.x, o.z - plot.z) <= 3.35)
      .sort((a, b) => Math.hypot(a.x - plot.x, a.z - plot.z) - Math.hypot(b.x - plot.x, b.z - plot.z))
      .slice(0, sweepLimit)
      .forEach((nb) => {
        const r = harvestSingle(nb);
        totalCount += r.bonus;
        plotsHarvested++;
      });

    state.swingTimer = 0.25;
    sfx.play(mainRes.crop.id === "alface_dourado" ? "upgrade" : "harvest");

    if (typeof trackGoalProgress === "function") trackGoalProgress("harvest", plotsHarvested);
    updateHUD();
    saveGame();
    return "harvest";
  }
  return null;
}

function boostAllGrowingPlots(amount) {
  let count = 0;
  plots.forEach((p) => {
    if (p.unlocked && p.stage === "growing") {
      p.growth = Math.min(1, p.growth + amount);
      p.waterTimer = Math.max(p.waterTimer, 16);
      if (p.growth >= 1) p.stage = "ready";
      refreshPlotAppearance(p);
      count++;
    }
  });
  return count;
}

const _eggGeoShared = new THREE.SphereGeometry(0.11, 10, 8);
const _eggMatShared = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.35 });

const _pelletGeoShared = new THREE.SphereGeometry(0.055, 6, 6);
const _pelletMatShared = new THREE.MeshBasicMaterial({ color: 0xfef08a });
let shotgunLastFireMs = 0;

function cancelShotgunReload() {
  state.shotgunReloadPhase = "idle";
  state.shotgunReloadTimer = 0;
  state.shotgunReloadQueue = 0;
}

function startShotgunReload() {
  if (state.mode !== "playing" || state.isSleeping) return false;
  const held = typeof getHeldItem === "function" ? getHeldItem() : null;
  if (!held || held.id !== "escopeta") return false;
  if (state.shotgunReloadPhase !== "idle") return true;

  if (state.shotgunMag >= SHOTGUN_MAG_SIZE) {
    return false;
  }
  const reserve = getItemCount("bala_escopeta");
  if (reserve <= 0) {
    sfx.play("empty_click");
    showToast("🔴", "SEM BALAS NA MOCHILA!", "Compre Balas de Escopeta com o PH nos fundos da ETECAMP!");
    return true;
  }

  const needed = Math.min(SHOTGUN_MAG_SIZE - state.shotgunMag, reserve);
  state.shotgunReloadPhase = "loading";
  state.shotgunReloadQueue = needed;
  state.shotgunReloadTimer = 0.42;
  sfx.play("phone_tap");
  updateHUD();
  return true;
}


const _tapAimPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _tapAimHit = new THREE.Vector3();
const _tapAimTmp = new THREE.Vector3();

function spawnTapAimReticle(clientX, clientY) {
  if (!floatingFeedbackLayer) return;
  const el = document.createElement("div");
  el.className = "tap-aim-reticle";
  el.style.left = `${clientX}px`;
  el.style.top = `${clientY}px`;
  floatingFeedbackLayer.appendChild(el);
  setTimeout(() => el.remove(), 340);
}

function resolveAimPointFromScreen(clientX, clientY, isTouch = false) {
  if (!camera || !raycaster) return null;
  pointerNDC.x = (clientX / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);
  const ray = raycaster.ray;

  // 1) Auto-snap inteligente p/ qualquer mob/boss/NPC sob o toque ou clique (inclui Boss Filipe voando no ar!)
  const candidates = [];
  if (state.location === "yard") {
    if (state.jaguar.active && jaguarEntity) candidates.push({ pos: jaguarEntity.mesh.position, yOff: 1.0, rad: isTouch ? 1.85 : 1.35 });
    if (alligatorEntity && alligatorEntity.alive) candidates.push({ pos: alligatorEntity.mesh.position, yOff: 0.55, rad: isTouch ? 1.85 : 1.35 });
    if (dogOrelha) candidates.push({ pos: dogOrelha.mesh.position, yOff: 0.65, rad: isTouch ? 1.45 : 1.1 });
    if (jessyEntity && jessyEntity.worldPos) candidates.push({ pos: jessyEntity.worldPos, yOff: 1.4, rad: isTouch ? 1.55 : 1.15 });
  } else if (state.location === "etec") {
    if (filipeEntity) {
      candidates.push({
        pos: filipeEntity.mesh.position,
        yOff: filipeEntity.bossMode ? 1.05 : 0.85,
        rad: filipeEntity.bossMode ? (isTouch ? 2.4 : 1.8) : (isTouch ? 1.55 : 1.15),
      });
    }
    if (pdfFightEntity && pdfFightEntity.active) {
      candidates.push({ pos: pdfFightEntity.mesh.position, yOff: 1.35, rad: isTouch ? 1.85 : 1.35 });
    }
  } else if (state.location === "terminal") {
    if (state.maluquinho.active && maluquinhoEntity) {
      candidates.push({ pos: maluquinhoEntity.mesh.position, yOff: 1.1, rad: isTouch ? 1.7 : 1.25 });
    }
  } else if (state.location === "etec_inside" && Array.isArray(etecNpcs)) {
    etecNpcs.forEach((n) => {
      if (n.mesh && n.mesh.visible) candidates.push({ pos: n.pos, yOff: 1.3, rad: isTouch ? 1.4 : 1.05 });
    });
  }

  let bestTarget = null;
  let bestScore = Infinity;
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    _tapAimTmp.set(c.pos.x, c.pos.y + c.yOff, c.pos.z);
    const toPtX = _tapAimTmp.x - ray.origin.x;
    const toPtY = _tapAimTmp.y - ray.origin.y;
    const toPtZ = _tapAimTmp.z - ray.origin.z;
    const proj = toPtX * ray.direction.x + toPtY * ray.direction.y + toPtZ * ray.direction.z;
    if (proj <= 0.3 || proj > 55) continue;
    const dSq = ray.distanceSqToPoint(_tapAimTmp);
    if (dSq <= c.rad * c.rad && dSq < bestScore) {
      bestScore = dSq;
      bestTarget = _tapAimTmp.clone();
    }
  }
  if (bestTarget) return bestTarget;

  // 2) Interseção com plano horizontal na altura de disparo do jogador (atira exatamente onde clicou/tocou no mapa!)
  const planeY = player.pos.y + 1.05;
  _tapAimPlane.constant = -planeY;
  const hitPlane = ray.intersectPlane(_tapAimPlane, _tapAimHit);
  if (hitPlane) {
    const dx = _tapAimHit.x - player.pos.x;
    const dz = _tapAimHit.z - player.pos.z;
    const d = Math.hypot(dx, dz);
    if (d > 40) {
      _tapAimHit.x = player.pos.x + (dx / d) * 40;
      _tapAimHit.z = player.pos.z + (dz / d) * 40;
    }
    const groundAtHit = getFloorYAt(_tapAimHit.x, _tapAimHit.z);
    _tapAimHit.y = Math.max(planeY, groundAtHit + 0.95);
    return _tapAimHit.clone();
  }

  // 3) Se tocou/clicou apontando para o céu, atira direto nessa direção no ar!
  return ray.origin.clone().addScaledVector(ray.direction, 24);
}

function fireShotgun(aimWorldPoint = null) {
  if (state.mode !== "playing" || state.isSleeping) return false;
  const held = typeof getHeldItem === "function" ? getHeldItem() : null;
  if (!held || held.id !== "escopeta") return false;

  const nowMs = performance.now();
  if (nowMs - shotgunLastFireMs < 580) return true;

  // Permite interromper recarga no meio se já houver pelo menos 1 cartucho na arma!
  if (state.shotgunReloadPhase !== "idle") {
    if (state.shotgunMag > 0) {
      cancelShotgunReload();
    } else {
      return true;
    }
  }

  if (state.shotgunMag <= 0) {
    shotgunLastFireMs = nowMs - 260;
    sfx.play("empty_click");
    if (getItemCount("bala_escopeta") > 0) {
      showToast("🔫", "ESCOPETA DESCARREGADA!", "Aperte R para recarregar os cartuchos!");
    } else {
      showToast("🔴", "SEM BALAS!", "Compre Balas de Escopeta com o PH nos fundos da ETECAMP!");
    }
    return true;
  }

  state.shotgunMag = Math.max(0, state.shotgunMag - 1);
  shotgunLastFireMs = nowMs;
  state.shotgunRecoilTimer = 0.24;
  state.shotgunPumpTimer = 0.36;

  // Direção base do tiro (mira 1ª pessoa ou frente do personagem em 3ª pessoa)
  let baseDirX, baseDirY, baseDirZ;
  if (state.firstPerson) {
    baseDirX = -Math.sin(state.camYaw) * Math.cos(state.fpPitch);
    baseDirY = Math.sin(state.fpPitch);
    baseDirZ = -Math.cos(state.camYaw) * Math.cos(state.fpPitch);
  } else if (aimWorldPoint) {
    // Tiro em 3ª pessoa diretamente onde o dedo/mouse clicou — sem precisar olhar antes!
    const adx = aimWorldPoint.x - player.pos.x;
    const adz = aimWorldPoint.z - player.pos.z;
    const ahd = Math.hypot(adx, adz);
    if (ahd > 0.12) {
      player.facingYaw = Math.atan2(adx, adz);
      if (playerMesh) playerMesh.rotation.y = player.facingYaw;
    }
    baseDirX = adx;
    baseDirY = aimWorldPoint.y - (player.pos.y + 1.48);
    baseDirZ = adz;
  } else {
    baseDirX = Math.sin(player.facingYaw);
    baseDirY = 0.02;
    baseDirZ = Math.cos(player.facingYaw);
    // Mira vertical assistida em 3ª pessoa para acertar o Boss Filipe voando no ar!
    if (state.location === "etec" && filipeEntity && filipeEntity.bossMode) {
      const fdx = filipeEntity.mesh.position.x - player.pos.x;
      const fdz = filipeEntity.mesh.position.z - player.pos.z;
      const fhd = Math.hypot(fdx, fdz) || 1;
      if ((fdx / fhd) * baseDirX + (fdz / fhd) * baseDirZ > 0.35) {
        const fdy = (filipeEntity.mesh.position.y + 0.95) - (player.pos.y + 1.48);
        baseDirX = fdx;
        baseDirY = fdy;
        baseDirZ = fdz;
      }
    }
  }
  const bLen = Math.hypot(baseDirX, baseDirY, baseDirZ) || 1;
  baseDirX /= bLen;
  baseDirY /= bLen;
  baseDirZ /= bLen;

  const muzzleY = player.pos.y + (state.firstPerson ? 2.02 : 1.48);
  const muzzlePos = new THREE.Vector3(
    player.pos.x + baseDirX * 1.08,
    muzzleY + baseDirY * 0.65,
    player.pos.z + baseDirZ * 1.08
  );

  // Dispara 6 chumbos em cone! No Super Machista Opressor, o tiro ganha a COR DA TRANSFORMAÇÃO + efeitos pesados de poder!
  const isSSJShot = (state.superMachistaTimer || 0) > 0;
  const isMachoShot = isSSJShot && state.activeTitle === "Macho";
  const shotColorMap = {
    "Estudante ETEC": [0xfacc15, 0xfef08a],
    "Macho": [0x22c55e, 0x86efac],
    "PAC": [0x0ea5e9, 0x7dd3fc],
    "Homem Guloso": [0xd946ef, 0xf5d0fe],
    "Airfryer": [0xf97316, 0xfef08a],
  };
  const [shotCol1, shotCol2] = shotColorMap[state.activeTitle] || [0xfacc15, 0xfef08a];
  const pelletSpeed = isSSJShot ? 60.0 : 48.0;
  const pelletDmg = isMachoShot ? 23 : isSSJShot ? 20 : 11;
  const pelletMatUse = isSSJShot ? new THREE.MeshBasicMaterial({ color: shotCol1 }) : _pelletMatShared;
  for (let p = 0; p < 6; p++) {
    const spreadH = (Math.random() - 0.5) * 0.16;
    const spreadV = (Math.random() - 0.5) * 0.11;
    const rightX = -baseDirZ;
    const rightZ = baseDirX;
    let dx = baseDirX + rightX * spreadH;
    let dy = baseDirY + spreadV;
    let dz = baseDirZ + rightZ * spreadH;
    const dl = Math.hypot(dx, dy, dz) || 1;
    dx /= dl;
    dy /= dl;
    dz /= dl;

    const mesh = new THREE.Mesh(_pelletGeoShared, pelletMatUse);
    if (isSSJShot) mesh.scale.set(1.85, 1.85, 2.6);
    mesh.position.copy(muzzlePos);
    scene.add(mesh);

    shotgunPellets.push({
      mesh,
      vel: new THREE.Vector3(dx * pelletSpeed, dy * pelletSpeed, dz * pelletSpeed),
      life: isSSJShot ? 0.65 : 0.55,
      location: state.location,
      damage: pelletDmg,
      trailColor: isSSJShot ? shotCol1 : null,
    });
  }

  // Flash de boca + onda de energia + fumaça + recuo pesado quando transformado!
  if (isSSJShot) {
    spawnShockwaveRing(muzzlePos, shotCol1, 3.0, 0.24);
    spawnParticles(muzzlePos, shotCol1, 22);
    spawnParticles(muzzlePos, shotCol2, 16);
    spawnParticles(muzzlePos, 0xffffff, 8);
    if (typeof camShakeTimer === "number") {
      camShakeTimer = Math.max(camShakeTimer, 0.28);
      camShakeIntensity = Math.max(camShakeIntensity || 0, 0.48);
    }
  } else {
    spawnParticles(muzzlePos, 0xfacc15, 10);
    spawnParticles(muzzlePos, 0xf97316, 8);
    spawnParticles(muzzlePos, 0xcbd5e1, 8);
    if (typeof camShakeTimer === "number") {
      camShakeTimer = Math.max(camShakeTimer, 0.2);
      camShakeIntensity = Math.max(camShakeIntensity || 0, 0.32);
    }
  }
  sfx.play("shotgun");
  if (typeof broadcastOnlineAction === "function") {
    broadcastOnlineAction("shotgun", { x: +muzzlePos.x.toFixed(2), y: +muzzlePos.y.toFixed(2), z: +muzzlePos.z.toFixed(2) });
  }
  updateHUD();
  saveGame();
  return true;
}

function throwHeldEgg(aimWorldPoint = null) {
  if (state.mode !== "playing" || state.isSleeping) return false;
  const held = typeof getHeldItem === "function" ? getHeldItem() : null;
  if (!held || held.id !== "ovo_caipira") return false;
  if (!removeItemFromInventory("ovo_caipira", 1, true)) return false;

  const mesh = new THREE.Mesh(_eggGeoShared, _eggMatShared);
  mesh.scale.set(0.84, 1.2, 0.84);
  mesh.castShadow = true;

  let dirX, dirY, dirZ;
  if (state.firstPerson) {
    const pitch = state.fpPitch + 0.12;
    dirX = -Math.sin(state.camYaw) * Math.cos(pitch);
    dirY = Math.sin(pitch);
    dirZ = -Math.cos(state.camYaw) * Math.cos(pitch);
  } else if (aimWorldPoint) {
    const adx = aimWorldPoint.x - player.pos.x;
    const adz = aimWorldPoint.z - player.pos.z;
    const ahd = Math.hypot(adx, adz) || 1;
    player.facingYaw = Math.atan2(adx, adz);
    if (playerMesh) playerMesh.rotation.y = player.facingYaw;
    dirX = adx;
    dirY = (aimWorldPoint.y - (player.pos.y + 1.55)) + Math.min(4.5, ahd * 0.16);
    dirZ = adz;
  } else {
    dirX = Math.sin(player.facingYaw);
    dirY = 0.28;
    dirZ = Math.cos(player.facingYaw);
    if (state.location === "etec" && filipeEntity && filipeEntity.bossMode) {
      const fdx = filipeEntity.mesh.position.x - player.pos.x;
      const fdz = filipeEntity.mesh.position.z - player.pos.z;
      const fhd = Math.hypot(fdx, fdz) || 1;
      if ((fdx / fhd) * dirX + (fdz / fhd) * dirZ > 0.35) {
        const fdy = (filipeEntity.mesh.position.y + 1.1) - (player.pos.y + 1.55);
        dirX = fdx;
        dirY = fdy + fhd * 0.14;
        dirZ = fdz;
      }
    }
  }
  const len = Math.hypot(dirX, dirY, dirZ) || 1;
  dirX /= len;
  dirY /= len;
  dirZ /= len;

  const startY = player.pos.y + (state.firstPerson ? 2.0 : 1.55);
  mesh.position.set(player.pos.x + dirX * 0.65, startY, player.pos.z + dirZ * 0.65);
  scene.add(mesh);

  const speed = 19.5;
  thrownEggs.push({
    mesh,
    vel: new THREE.Vector3(dirX * speed, dirY * speed + (state.firstPerson ? 1.8 : 2.6), dirZ * speed),
    life: 4.0,
    location: state.location,
  });

  state.swingTimer = 0.24;
  sfx.play("throw");
  updateHUD();
  saveGame();
  return true;
}


function spawnShockwaveRing(pos, colorHex = 0xf97316, maxScale = 5.5, duration = 0.45) {
  const grp = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.95, 28),
    new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.6, 14, 10),
    new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.42 })
  );
  grp.add(ring, dome);
  grp.position.copy(pos);
  grp.position.y = Math.max(pos.y, getFloorYAt(pos.x, pos.z) + 0.15);
  scene.add(grp);
  shockwaveEffects.push({
    mesh: grp,
    ringMat: ring.material,
    domeMat: dome.material,
    age: 0,
    duration,
    maxScale,
  });
}

function throwHomemadeBomb(aimWorldPoint = null) {
  if (state.isSleeping || state.mode !== "playing") return false;
  const held = getHeldItem();
  if (!held || held.id !== "bomba_caseira") return false;
  if (!removeItemFromInventory("bomba_caseira", 1, true)) return false;

  const mesh = new THREE.Group();
  const bBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45, metalness: 0.45 })
  );
  const bBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.175, 0.024, 6, 14),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.7 })
  );
  bBand.rotation.x = Math.PI / 2;
  const bSpark = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  bSpark.position.y = 0.24;
  mesh.add(bBody, bBand, bSpark);

  let dirX, dirY, dirZ;
  if (state.firstPerson) {
    const pitch = state.fpPitch + 0.14;
    dirX = -Math.sin(state.camYaw) * Math.cos(pitch);
    dirY = Math.sin(pitch);
    dirZ = -Math.cos(state.camYaw) * Math.cos(pitch);
  } else if (aimWorldPoint) {
    const adx = aimWorldPoint.x - player.pos.x;
    const adz = aimWorldPoint.z - player.pos.z;
    const ahd = Math.hypot(adx, adz) || 1;
    player.facingYaw = Math.atan2(adx, adz);
    if (playerMesh) playerMesh.rotation.y = player.facingYaw;
    dirX = adx;
    dirY = (aimWorldPoint.y - (player.pos.y + 1.55)) + Math.min(5.0, ahd * 0.18);
    dirZ = adz;
  } else {
    dirX = Math.sin(player.facingYaw);
    dirY = 0.34;
    dirZ = Math.cos(player.facingYaw);
    if (state.location === "etec" && filipeEntity && filipeEntity.bossMode) {
      const fdx = filipeEntity.mesh.position.x - player.pos.x;
      const fdz = filipeEntity.mesh.position.z - player.pos.z;
      const fhd = Math.hypot(fdx, fdz) || 1;
      if ((fdx / fhd) * dirX + (fdz / fhd) * dirZ > 0.35) {
        const fdy = (filipeEntity.mesh.position.y + 1.0) - (player.pos.y + 1.55);
        dirX = fdx;
        dirY = fdy + fhd * 0.16;
        dirZ = fdz;
      }
    }
  }
  const len = Math.hypot(dirX, dirY, dirZ) || 1;
  dirX /= len;
  dirY /= len;
  dirZ /= len;

  const startY = player.pos.y + (state.firstPerson ? 1.85 : 1.45);
  mesh.position.set(player.pos.x + dirX * 0.18, startY, player.pos.z + dirZ * 0.18);
  scene.add(mesh);

  const speed = 23.0;
  thrownBombs.push({
    mesh,
    vel: new THREE.Vector3(dirX * speed, dirY * speed + (state.firstPerson ? 2.4 : 3.4), dirZ * speed),
    life: 3.8,
    bounces: 0,
    location: state.location,
  });

  state.swingTimer = 0.25;
  sfx.play("throw");
  if (typeof broadcastOnlineAction === "function") {
    broadcastOnlineAction("bomb", { x: +mesh.position.x.toFixed(2), y: +mesh.position.y.toFixed(2), z: +mesh.position.z.toFixed(2) });
  }
  updateHUD();
  saveGame();
  return true;
}

function launchMobFromBlast(entity, mobPos, blastPos, horizSpeed, upSpeed, stunTime = 1.35) {
  if (!entity || !mobPos) return;
  let dx = mobPos.x - blastPos.x;
  let dz = mobPos.z - blastPos.z;
  let d = Math.hypot(dx, dz);
  if (d < 0.15) {
    const a = Math.random() * Math.PI * 2;
    dx = Math.cos(a);
    dz = Math.sin(a);
    d = 1;
  }
  const distFactor = THREE.MathUtils.clamp(1.18 - d * 0.06, 0.58, 1.18);
  const hSpd = horizSpeed * distFactor;
  const vSpd = upSpeed * distFactor;
  if (!entity.blastVel) entity.blastVel = new THREE.Vector3();
  entity.blastVel.set((dx / d) * hSpd, vSpd, (dz / d) * hSpd);
  entity.blastTimer = stunTime;
  entity.blastSpinX = (Math.random() > 0.5 ? 1 : -1) * (8 + Math.random() * 6);
  entity.blastSpinZ = (Math.random() > 0.5 ? 1 : -1) * (8 + Math.random() * 6);
}

const GORDAO_HEALTHY_FOODS = new Set([
  "alface_crespa", "alface_americana", "alface_roxa", "alface_guloso", "alface_dourado",
  "tomate", "cenoura", "morango", "milho", "trigo", "batata", "salada_macho", "vitamina_morango",
]);
const GORDAO_ACCEPTED_FOODS = new Set([
  "pao", "carne_vaca", "omelete_caipira", "risoto_trufa", "queijo_mineiro",
  "espetinho_macho", "churrasco_macho", "pdf_brigadeiro", "pdf_pao_mel", "pdf_bolo_pote",
  "merenda_bolacha", "merenda_leite_choc", "merenda_racao", "merenda_canjica",
  "merenda_arroz_doce", "merenda_bolo", "tilapia", "pacu", "peixe_dourado",
]);

function isGordaoHealthyFood(id) {
  return GORDAO_HEALTHY_FOODS.has(id);
}
function isGordaoAcceptedFood(id) {
  return GORDAO_ACCEPTED_FOODS.has(id);
}

const GORDAO_TRIGGER_BOSS_FOODS = new Set(["merenda_bolacha", "merenda_racao", "merenda_leite_choc"]);

function activateGordaoBoss() {
  if (typeof gordaoEntity === "undefined" || !gordaoEntity) return;
  const gd = gordaoEntity;
  gd.bossMode = true;
  gd.hp = 1250;
  gd.maxHp = 1250;
  gd.calmTimer = 0;
  gd.hitFlash = 0;
  gd.blastTimer = 0;
  gd.bossState = "chase";
  gd.stateTimer = 0;
  gd.slamCd = 1.6;
  gd.rollCd = 5.0;
  gd.specialCd = 9.5;
  gd.rollHitDone = false;
  gd.slamHitDone = false;
  gd.specialBlastDone = false;
  gd.mesh.rotation.x = 0;
  gd.mesh.rotation.z = 0;
  if (typeof closeNpcModal === "function") closeNpcModal();
  sfx.play("explosion");
  spawnShockwaveRing(gd.mesh.position.clone(), 0xa855f7, 11.0, 0.55);
  spawnParticles(gd.mesh.position.clone().add(new THREE.Vector3(0, 1.8, 0)), 0xa855f7, 36);
  const schoolRageLines = [
    "Oh seu arrombado pq tu me deu essa merda, vou comer tu e tua mãe agora!!",
    "QUE PORRA DE MERENDA DA ESCOLA É ESSA, ARROMBADO?! VOU COMER TU E TUA MÃE AGORA!!",
    "BOLACHA DE MADEIRA E RAÇÃO É O CARALHO, ARROMBADO!! VOU ESMAGAR TU E TUA MÃE!!",
    "TU ME DEU LEITE DA ESCOLA, SEU ARROMBADO?! AGORA VOU COMER TU E TUA MÃE NO BURACO NEGRO!!",
  ];
  const rageQuote = schoolRageLines[Math.floor(Math.random() * schoolRageLines.length)];
  spawnFloatingText(gd.mesh.position.clone().add(new THREE.Vector3(0, 3.6, 0)), `🌀😡 ${rageQuote}`, "#e879f9");
  if (typeof camShakeTimer === "number") {
    camShakeTimer = Math.max(camShakeTimer, 0.5);
    camShakeIntensity = Math.max(camShakeIntensity || 0, 0.65);
  }
  showDayBanner("🌀😡 BOSS GORDÃO DESPERTOU (1250 HP)!! CHAME O PROF. MARCELO (NPC OU TEAMS)!");
  showToast("🌀", "BOSS GORDÃO PUTASSO (1250 HP)!", `Gordão: "${rageQuote}"`);
  updateHUD();
}

function resetGordaoBoss() {
  if (typeof gordaoEntity === "undefined" || !gordaoEntity) return;
  const gd = gordaoEntity;
  gd.bossMode = false;
  gd.hp = gd.maxHp || 1250;
  gd.bossState = "chase";
  gd.stateTimer = 0;
  gd.hitFlash = 0;
  gd.blastTimer = 0;
  gd.mesh.position.copy(gd.home);
  gd.mesh.rotation.set(0, gd.baseYaw || Math.PI * 0.25, 0);
  if (gd.lArm) gd.lArm.rotation.set(0, 0, 0);
  if (gd.rArm) gd.rArm.rotation.set(0, 0, 0);
  if (gd.lLeg) gd.lLeg.rotation.set(0, 0, 0);
  if (gd.rLeg) gd.rLeg.rotation.set(0, 0, 0);
  if (gd.hoodieMat) {
    gd.hoodieMat.emissive.setHex(0x000000);
    gd.hoodieMat.emissiveIntensity = 0;
  }
  if (typeof marceloFightEntity !== "undefined" && marceloFightEntity && marceloFightEntity.targetBoss === "gordao") {
    marceloFightEntity.active = false;
    marceloFightEntity.mesh.visible = false;
    if (marceloFightEntity.chargeOrb) marceloFightEntity.chargeOrb.visible = false;
    if (typeof marceloBeamMesh !== "undefined" && marceloBeamMesh) marceloBeamMesh.visible = false;
  }
  updateHUD();
}

function damageGordaoBoss(dmg, hitPos = null, byMarcelo = false) {
  if (typeof gordaoEntity === "undefined" || !gordaoEntity || !gordaoEntity.bossMode) return false;
  const gd = gordaoEntity;
  // IMUNE A KNOCKBACK! Só toma dano e flash visual!
  gd.hp = Math.max(0, gd.hp - dmg);
  gd.hitFlash = 0.16;
  const p = hitPos || gd.mesh.position.clone().add(new THREE.Vector3(0, 1.8, 0));
  spawnParticles(p, byMarcelo ? 0x38bdf8 : 0xfacc15, 10);
  spawnFloatingText(p.clone().add(new THREE.Vector3(0, 0.8, 0)), `-${Math.round(dmg)} HP`, byMarcelo ? "#38bdf8" : "#facc15");
  if (gd.hp <= 0) {
    gd.bossMode = false;
    gd.hp = gd.maxHp || 1250;
    gd.calmTimer = 240;
    gd.bossState = "chase";
    gd.mesh.rotation.set(0, gd.baseYaw || Math.PI * 0.25, 0);
    if (gd.lArm) gd.lArm.rotation.set(0, 0, 0);
    if (gd.rArm) gd.rArm.rotation.set(0, 0, 0);
    if (gd.lLeg) gd.lLeg.rotation.set(0, 0, 0);
    if (gd.rLeg) gd.rLeg.rotation.set(0, 0, 0);
    if (gd.hoodieMat) {
      gd.hoodieMat.emissive.setHex(0x000000);
      gd.hoodieMat.emissiveIntensity = 0;
    }
    const reward = 650;
    state.money = Math.round((state.money + reward) * 100) / 100;
    state.totalEarned = Math.round(((state.totalEarned || 0) + reward) * 100) / 100;
    sfx.play("sell");
    spawnShockwaveRing(gd.mesh.position.clone(), 0x4ade80, 10.0, 0.55);
    spawnParticles(gd.mesh.position.clone().add(new THREE.Vector3(0, 1.8, 0)), 0xfacc15, 36);
    if (typeof marceloFightEntity !== "undefined" && marceloFightEntity && marceloFightEntity.active && marceloFightEntity.targetBoss === "gordao") {
      marceloFightEntity.phase = "victory";
      marceloFightEntity.victoryTimer = 4.6;
      if (marceloFightEntity.chargeOrb) marceloFightEntity.chargeOrb.visible = false;
      if (typeof marceloBeamMesh !== "undefined" && marceloBeamMesh) marceloBeamMesh.visible = false;
      spawnFloatingText(marceloFightEntity.mesh.position.clone().add(new THREE.Vector3(0, 2.5, 0)), "👨‍🏫⚡ PRONTO PESSOAL, PAREI O GORDÃO TAMBÉM!!", "#4ade80");
    }
    showDayBanner("🏆 BOSS GORDÃO DERROTADO!! +R$ 650,00 • GRAVIDADE DESLIGADA POR 4 MIN!");
    showToast("🏆", "BOSS GORDÃO DERROTADO!", 'Gordão: "Tá bom, arrombado... você venceu! Vou voltar pro meu canto... só não conta pra sua mãe que eu apanhei!" (+R$ 650,00)');
    saveGame();
  }
  updateHUD();
  return true;
}

function attackGordaoBossWithHoe() {
  if (state.location !== "etec" || state.equippedTool !== "hoe") return false;
  if (typeof gordaoEntity === "undefined" || !gordaoEntity || !gordaoEntity.bossMode) return false;
  if (distXZ(player.pos, gordaoEntity.mesh.position) > 4.9) return false;
  const hoe = (typeof HOES !== "undefined" && HOES[state.equippedHoe]) || { damage: 25 };
  state.swingTimer = 0.28;
  sfx.play("hit");
  damageGordaoBoss(hoe.damage || 25, gordaoEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.8, 0)), false);
  return true;
}

function summonMarceloVsGordao(source = "teams") {
  if (typeof gordaoEntity === "undefined" || !gordaoEntity || !gordaoEntity.bossMode || !marceloFightEntity) return false;
  const m = marceloFightEntity;
  if (m.active && m.phase !== "victory") {
    showToast("👨‍🏫", "MARCELO JÁ ESTÁ LUTANDO!", "O Professor Marcelo já está voando lá fora em combate!");
    return false;
  }
  m.active = true;
  m.targetBoss = "gordao";
  m.hp = 850;
  m.maxHp = 850;
  m.hitFlash = 0;
  m.phase = "ranged";
  m.phaseTimer = 3.2;
  m.kiBurstLeft = 0;
  m.kiCd = 0.75;
  m.meleeCd = 0;
  m.specialCd = 5.2;
  m.kameTimer = 0;
  m.kameHitDone = false;
  m.victoryTimer = 0;
  m.shoutCd = 1.2;
  m.orbitAngle = Math.random() * Math.PI * 2;
  if (m.bodyGroup) m.bodyGroup.rotation.set(0, 0, 0);
  if (m.chargeOrb) m.chargeOrb.visible = false;
  if (typeof marceloBeamMesh !== "undefined" && marceloBeamMesh) marceloBeamMesh.visible = false;

  if (state.location === "etec_inside") {
    switchLocation("etec", 13.0, 1.0, 0, 0, 0.36, 20.0);
  }
  const gp = gordaoEntity.mesh.position;
  m.mesh.position.set(THREE.MathUtils.clamp(gp.x + 8.0, -30, 86), 4.5, THREE.MathUtils.clamp(gp.z + 6.0, -20, 68));
  m.mesh.visible = true;

  setActiveSceneVisibility();
  sfx.play("kamehameha");
  spawnParticles(m.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0x38bdf8, 32);
  spawnFloatingText(
    m.mesh.position.clone().add(new THREE.Vector3(0, 2.5, 0)),
    "👨‍🏫⚡ OH MEU! GORDÃO, PARA COM ESSA GRAVIDADE!! Ô PESSOAL, EU PARO OS MENINOS E O GORDÃO TAMBÉM!!",
    "#38bdf8"
  );
  showDayBanner(
    source === "teams"
      ? "💼 TEAMS RECEBIDO! PROF. MARCELO DECOLOU PRA ENFRENTAR O BOSS GORDÃO!"
      : "👨‍🏫⚡ PROF. MARCELO CHEGOU PRA ENFRENTAR O BOSS GORDÃO!"
  );
  updateHUD();
  return true;
}

function feedGordao(itemId) {
  if (typeof gordaoEntity === "undefined" || !gordaoEntity) return false;
  if (GORDAO_TRIGGER_BOSS_FOODS.has(itemId)) {
    if (getItemCount(itemId) <= 0) {
      sfx.play("error");
      showToast("🎒", "SEM ITEM", "Você não tem essa merenda na mochila!");
      return false;
    }
    removeItemFromInventory(itemId, 1, true);
    activateGordaoBoss();
    return true;
  }
  if (isGordaoHealthyFood(itemId)) {
    sfx.play("error");
    const rejectLines = [
      'Gordão: "QUE PORRA DE COMIDA SAUDÁVEL É ESSA, ARROMBADO?! TÁ ACHANDO QUE EU SOU COELHO?! LEVA ESSA SALADA PRA SUA MÃE!"',
      'Gordão: "ALFACE? TOMATE? VAI SE FUDER ARROMBADO!! EU SÓ QUERO GORDUROSO, DOCE, CARNE OU PÃO! SUA MÃE QUE COMA MATO!"',
      'Gordão: "TIRA ESSA MERDA SAUDÁVEL DA MINHA FRENTE, ARROMBADO! A GRAVIDADE VAI CONTINUAR TE PUXANDO ATÉ TRAZER COMIDA DE VERDADE!"',
      'Gordão: "TÁ TENTANDO ME MATAR DE VITAMINA, ARROMBADO?! ENFIA ESSA HORTA NO CU E TRAZ UM CHURRASCO OU DOCE!"',
      'Gordão: "SUA MÃE ONTEM NÃO ME DEU ALFACE NÃO, ARROMBADO! TRAZ COMIDA PESADA SE QUISER SAIR DA MINHA ÓRBITA!"',
    ];
    const line = rejectLines[Math.floor(Math.random() * rejectLines.length)];
    spawnFloatingText(gordaoEntity.mesh.position.clone().add(new THREE.Vector3(0, 3.4, 0)), "❌🥗 ODEIO SAUDÁVEL, ARROMBADO!", "#ef4444");
    showToast("😡", "GORDÃO RECUSOU!", line);
    return false;
  }
  if (!isGordaoAcceptedFood(itemId)) {
    sfx.play("error");
    showToast("🌀", "GORDÃO", 'Gordão: "Isso aí não mata minha fome não, arrombado! Traz pão, carne, churrasco, queijo ou doce!"');
    return false;
  }
  if (getItemCount(itemId) <= 0) {
    sfx.play("error");
    showToast("🎒", "SEM COMIDA", "Você não tem esse item na mochila!");
    return false;
  }
  removeItemFromInventory(itemId, 1, true);
  gordaoEntity.calmTimer = 120;
  sfx.play("buy");
  spawnParticles(gordaoEntity.mesh.position.clone().add(new THREE.Vector3(0, 2.1, 0)), 0xfacc15, 22);
  spawnFloatingText(gordaoEntity.mesh.position.clone().add(new THREE.Vector3(0, 3.5, 0)), "🍔 GRAVIDADE DESLIGADA (120s)!", "#4ade80");
  showToast("🍔", "GORDÃO SATISFEITO!", 'Gordão: "Aí sim, arrombado! Desliguei minha gravidade por 2 minutos... só não conta pra sua mãe que eu comi tudo!"');
  updateHUD();
  saveGame();
  return true;
}

function damageDarkForestMob(mob, dmg, hitPos = null, knockPower = 11.0) {
  if (!mob || !mob.alive) return false;
  const isSuperMachista = (state.superMachistaTimer || 0) > 0;
  const isBroly = isSuperMachista && state.activeTitle === "Macho";
  const finalDmg = isBroly ? Math.round(dmg * 3.15) : isSuperMachista ? Math.round(dmg * 2.7) : dmg;
  mob.hp = Math.max(0, mob.hp - finalDmg);
  mob.hitFlash = 0.18;
  sfx.play("hit");
  const p = hitPos || mob.mesh.position.clone().add(new THREE.Vector3(0, 1.3, 0));
  spawnParticles(p, isSuperMachista ? 0xfacc15 : (mob.kind === "abelha_rainha" ? 0xf59e0b : 0xef4444), isSuperMachista ? 18 : 12);
  if (typeof drawDarkForestMobTagCanvas === "function") {
    drawDarkForestMobTagCanvas(mob);
  }
  if (mob.hp > 0) {
    if (hitPos && typeof launchMobFromBlast === "function") {
      const resist = mob.kind === "abelha_rainha" ? 0.38 : 0.44;
      const ssjKb = typeof getSuperMachistaKnockMult === "function" ? getSuperMachistaKnockMult() : 1.0;
      launchMobFromBlast(mob, mob.mesh.position, hitPos, knockPower * resist * ssjKb, 3.0 * Math.min(2.0, ssjKb), 0.34);
    }
    spawnFloatingText(mob.mesh.position.clone().add(new THREE.Vector3(0, 2.5, 0)), `${isSuperMachista ? "⚡ " : ""}${mob.emoji} -${Math.round(finalDmg)} HP (${Math.round(mob.hp)}/${mob.maxHp})`, isSuperMachista ? "#facc15" : "#fca5a5");
    return true;
  }
  mob.alive = false;
  mob.respawnTimer = 35.0;
  mob.mesh.visible = false;
  state.money = Math.round((state.money + mob.reward) * 100) / 100;
  state.totalEarned = Math.round(((state.totalEarned || 0) + mob.reward) * 100) / 100;
  sfx.play("sell");
  spawnParticles(mob.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xa855f7, 26);
  spawnFloatingText(mob.mesh.position.clone().add(new THREE.Vector3(0, 2.2, 0)), `☠️ ${mob.name} DERROTADO! +${formatBRL(mob.reward)}`, "#4ade80");
  showToast(mob.emoji, `${mob.name.toUpperCase()} DERROTADO!`, `Você ganhou ${formatBRL(mob.reward)} na Floresta de Sata e Nás!`);
  updateHUD();
  saveGame();
  return true;
}

function attackDarkForestMobWithHoe(targetMob = null) {
  if (state.location !== "yard" || state.equippedTool !== "hoe") return false;
  if (typeof darkForestMobs === "undefined" || !darkForestMobs.length) return false;
  let best = targetMob && targetMob.alive ? targetMob : null;
  if (best && distXZ(player.pos, best.mesh.position) > 4.6) best = null;
  if (!best) {
    let bestD = 4.5;
    for (const m of darkForestMobs) {
      if (!m.alive) continue;
      const d = distXZ(player.pos, m.mesh.position);
      if (d < bestD) { bestD = d; best = m; }
    }
  }
  if (!best) return false;
  const hoe = (typeof HOES !== "undefined" && HOES[state.equippedHoe]) || { damage: 25 };
  state.swingTimer = 0.28;
  return damageDarkForestMob(best, Math.max(28, hoe.damage || 28), player.pos, 11.5);
}

function detonateHomemadeBomb(pos, loc) {
  sfx.play("explosion");
  spawnShockwaveRing(pos, 0xf97316, 9.8, 0.52);
  spawnParticles(pos.clone().add(new THREE.Vector3(0, 0.5, 0)), 0xef4444, 42);
  spawnParticles(pos.clone().add(new THREE.Vector3(0, 0.7, 0)), 0xfacc15, 32);
  spawnParticles(pos.clone().add(new THREE.Vector3(0, 0.9, 0)), 0x475569, 20);
  spawnFloatingText(pos.clone().add(new THREE.Vector3(0, 1.4, 0)), "💣 KABOOM!!", "#f97316");
  if (typeof camShakeTimer === "number") {
    camShakeTimer = Math.max(camShakeTimer, 0.36);
    camShakeIntensity = Math.max(camShakeIntensity || 0, 0.62);
  }

  const blastR = 11.2;
  const blastDmg = 65;

  // A bomba também explode e joga o PRÓPRIO JOGADOR para longe se estiver no raio!
  if (state.mode === "playing" && !state.isSleeping && state.location === loc) {
    const pDistH = distXZ(pos, player.pos);
    const pDistY = Math.abs((player.pos.y + 1.0) - pos.y);
    if (pDistH <= blastR * 0.88 && pDistY <= 6.0) {
      const falloff = THREE.MathUtils.clamp(1.0 - pDistH / (blastR * 0.95), 0.24, 1.0);
      const selfDmg = Math.round(18 + 42 * falloff);
      state.playerHp = Math.max(0, state.playerHp - selfDmg);

      let pdx = player.pos.x - pos.x;
      let pdz = player.pos.z - pos.z;
      let pd = Math.hypot(pdx, pdz);
      if (pd < 0.15) {
        pdx = -Math.sin(player.facingYaw);
        pdz = -Math.cos(player.facingYaw);
        pd = 1;
      }
      const launchH = 12.0 + 13.0 * falloff;
      player.blastVx = (pdx / pd) * launchH;
      player.blastVz = (pdz / pd) * launchH;
      player.blastTimer = 0.75;
      if (!state.flyMode) {
        player.vy = Math.max(player.vy, 7.5 + 4.5 * falloff);
        player.jumpOffset = Math.max(player.jumpOffset, 0.12);
      }
      if (typeof triggerDamageFeedback === "function") triggerDamageFeedback(0.65);
      spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xef4444, 18);
      spawnFloatingText(player.pos.clone().add(new THREE.Vector3(0, 2.1, 0)), `💣 -${selfDmg} HP!`, "#ef4444");
      if (state.playerHp <= 0) {
        updateHUD();
        if (state.location === "pvp_arena" && typeof completeLeavePvpArena === "function") {
          completeLeavePvpArena(true);
          showToast("💣", "AUTODANO NA ARENA!", "Você se explodiu na Arena PvP e respawnou na sua Fazenda!");
          return;
        }
        triggerPlayerDeath("bomb");
        return;
      }
    }
  }

  if (loc === "pvp_arena" && typeof pvpApplyAreaDamage === "function") {
    pvpApplyAreaDamage(pos, 9.5, 70, "Bomba Caseira");
  }

  if (loc === "yard") {
    if (state.jaguar.active && jaguarEntity && distXZ(pos, jaguarEntity.mesh.position) <= blastR) {
      damageJaguar(blastDmg, pos, 1.8);
      launchMobFromBlast(jaguarEntity, jaguarEntity.mesh.position, pos, 23.0, 10.5, 1.45);
      spawnFloatingText(jaguarEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.4, 0)), `💣 -${blastDmg} HP`, "#facc15");
      if (state.jaguar.hp <= 0) defeatJaguar("player");
    }
    if (alligatorEntity && alligatorEntity.alive && distXZ(pos, alligatorEntity.mesh.position) <= blastR) {
      damageAlligator(blastDmg, pos, 1.6);
      if (alligatorEntity.alive) {
        launchMobFromBlast(alligatorEntity, alligatorEntity.mesh.position, pos, 21.0, 9.8, 1.35);
      }
      spawnFloatingText(alligatorEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0)), `💣 -${blastDmg} HP 🐊`, "#facc15");
    }
    if (dogOrelha && distXZ(pos, dogOrelha.mesh.position) <= blastR) {
      const dx = dogOrelha.mesh.position.x - pos.x;
      const dz = dogOrelha.mesh.position.z - pos.z;
      const d = Math.hypot(dx, dz) || 1;
      dogOrelha.vel.set((dx / d) * 25.0, 12.5, (dz / d) * 25.0);
      dogOrelha.angVel.set(13, 15, -11);
      dogOrelha.ragdoll = true;
      dogOrelha.ragdollTimer = 2.8;
      sfx.play("bark");
    }
    // Joga animais da fazenda e galinhas longe no ar (sem machucar seus bichos!)
    if (typeof wildWestJaguars !== "undefined" && Array.isArray(wildWestJaguars)) {
      wildWestJaguars.forEach((wj) => {
        if (wj && wj.alive && !wj.invading && distXZ(player.pos, wj.mesh.position) <= slamR) {
          damageWildWestJaguar(wj, slamDmg);
        }
      });
    }
    if (typeof livestockEntities !== "undefined" && Array.isArray(livestockEntities)) {
      const liveCopy = livestockEntities.slice();
      liveCopy.forEach((ent) => {
        if (ent && ent.mesh && distXZ(pos, ent.mesh.position) <= blastR) {
          if (ent.animal && ent.animal.alive && ent.animal.type === "bull") {
            damageLivestockBull(ent, blastDmg, pos, 18.0);
          } else {
            launchMobFromBlast(ent, ent.mesh.position, pos, 17.5, 9.2, 1.3);
          }
        }
      });
    }
    if (typeof chickens !== "undefined" && Array.isArray(chickens)) {
      chickens.forEach((ch) => {
        if (ch && ch.mesh && distXZ(pos, ch.mesh.position) <= blastR) {
          launchMobFromBlast(ch, ch.mesh.position, pos, 19.5, 10.2, 1.35);
        }
      });
    }
    // Jessy no lago e Professor Marcelo segurança no sítio!
    if (typeof jessyEntity !== "undefined" && jessyEntity && jessyEntity.mesh && jessyEntity.worldPos && distXZ(pos, jessyEntity.worldPos) <= blastR) {
      launchMobFromBlast(jessyEntity, jessyEntity.worldPos, pos, 17.5, 9.8, 1.85);
      spawnFloatingText(jessyEntity.worldPos.clone().add(new THREE.Vector3(0, 2.2, 0)), "💣🌊 AI MEU BANHO!!", "#38bdf8");
    }
    if (typeof marceloYardEntity !== "undefined" && marceloYardEntity && marceloYardEntity.mesh && marceloYardEntity.mesh.visible && distXZ(pos, marceloYardEntity.mesh.position) <= blastR) {
      launchMobFromBlast(marceloYardEntity, marceloYardEntity.mesh.position, pos, 18.5, 9.5, 1.75);
      spawnFloatingText(marceloYardEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.9, 0)), "💣👨‍🏫 Ô PESSOAL!!", "#facc15");
    }
    if (typeof tamedJaguarEntity !== "undefined" && tamedJaguarEntity && tamedJaguarEntity.mesh && tamedJaguarEntity.mesh.visible && !state.ridingJaguar && distXZ(pos, tamedJaguarEntity.mesh.position) <= blastR) {
      launchMobFromBlast(tamedJaguarEntity, tamedJaguarEntity.mesh.position, pos, 18.0, 9.0, 1.45);
    }
    if (typeof tamedAlligatorEntity !== "undefined" && tamedAlligatorEntity && tamedAlligatorEntity.mesh && tamedAlligatorEntity.mesh.visible && !state.ridingAlligator && distXZ(pos, tamedAlligatorEntity.mesh.position) <= blastR) {
      launchMobFromBlast(tamedAlligatorEntity, tamedAlligatorEntity.mesh.position, pos, 16.5, 8.5, 1.45);
    }
    if (typeof darkForestMobs !== "undefined" && Array.isArray(darkForestMobs)) {
      darkForestMobs.forEach((mob) => {
        if (mob && mob.alive && distXZ(pos, mob.mesh.position) <= blastR + 0.8) {
          damageDarkForestMob(mob, blastDmg, pos, 18.0);
        }
      });
    }
  } else if (loc === "terminal") {
    if (state.maluquinho.active && maluquinhoEntity && distXZ(pos, maluquinhoEntity.mesh.position) <= blastR) {
      const dx = maluquinhoEntity.mesh.position.x - pos.x;
      const dz = maluquinhoEntity.mesh.position.z - pos.z;
      const d = Math.hypot(dx, dz) || 1;
      maluquinhoEntity.vel.set((dx / d) * 25.0, 12.5, (dz / d) * 25.0);
      maluquinhoEntity.angVel.set(13, 13, -11);
      maluquinhoEntity.ragdoll = true;
      maluquinhoEntity.ragdollTimer = 3.0;
      state.maluquinho.tormentCd = 6.5;
      sfx.play("maluquinho");
    }
  } else if (loc === "etec") {
    if (pdfFightEntity && pdfFightEntity.active && distXZ(pos, pdfFightEntity.mesh.position) <= blastR + 0.8) {
      launchMobFromBlast(pdfFightEntity, pdfFightEntity.mesh.position, pos, 23.0, 10.5, 1.35);
      damagePdfFight(blastDmg, pdfFightEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.3, 0)));
    }
    if (filipeEntity) {
      const fPos = filipeEntity.mesh.position;
      if (distXZ(pos, fPos) <= blastR + 1.0 && Math.abs(pos.y - (fPos.y + 0.8)) <= 5.5) {
        if (filipeEntity.bossMode) {
          // Arremessa até o Boss Filipe voando longe pelo céu!
          launchMobFromBlast(filipeEntity, fPos, pos, 24.0, 5.5, 0.85);
          damageFilipeBoss(blastDmg, fPos.clone().add(new THREE.Vector3(0, 1.0, 0)), false);
        } else {
          // Arremessa o Filipe normal bem longe a partir do centro da explosão!
          const fdx = fPos.x - pos.x;
          const fdz = fPos.z - pos.z;
          const fd = Math.hypot(fdx, fdz) || 1;
          filipeEntity.kickCount = (filipeEntity.kickCount || 0) + 1;
          if (filipeEntity.kickCount >= 50) {
            activateFilipeBoss();
          } else {
            filipeEntity.vel.set((fdx / fd) * 26.0, 13.0, (fdz / fd) * 26.0);
            filipeEntity.angVel.set(13, 15, -11);
            filipeEntity.ragdoll = true;
            filipeEntity.ragdollTimer = 2.8;
            filipeEntity.returning = false;
            filipeEntity.jumpOffset = 0;
            filipeEntity.jumpVy = 0;
            updateFilipeRageVisuals();
            spawnFloatingText(fPos.clone().add(new THREE.Vector3(0, 1.2, 0)), `💣🤬 (${filipeEntity.kickCount}/50) CARALHO!!`, "#ef4444");
          }
        }
      }
    }
    if (etecBall && etecBall.mesh && distXZ(pos, etecBall.mesh.position) <= blastR) {
      const bdx = etecBall.mesh.position.x - pos.x;
      const bdz = etecBall.mesh.position.z - pos.z;
      const bd = Math.hypot(bdx, bdz) || 1;
      etecBall.vx = (bdx / bd) * 22.0;
      etecBall.vz = (bdz / bd) * 22.0;
      etecBall.vy = 11.5;
    }
    if (typeof silvioEntity !== "undefined" && silvioEntity && silvioEntity.mesh && silvioEntity.mesh.visible && distXZ(pos, silvioEntity.mesh.position) <= blastR) {
      launchMobFromBlast(silvioEntity, silvioEntity.mesh.position, pos, 17.5, 9.4, 1.75);
      spawnFloatingText(silvioEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.9, 0)), "💣🎤 MA ÔE!!", "#facc15");
    }
    if (typeof gordaoEntity !== "undefined" && gordaoEntity && gordaoEntity.mesh && gordaoEntity.mesh.visible && distXZ(pos, gordaoEntity.mesh.position) <= blastR + 1.0) {
      if (gordaoEntity.bossMode) {
        damageGordaoBoss(blastDmg, gordaoEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.8, 0)), false);
      } else {
        launchMobFromBlast(gordaoEntity, gordaoEntity.mesh.position, pos, 14.5, 8.2, 1.85);
        spawnFloatingText(gordaoEntity.mesh.position.clone().add(new THREE.Vector3(0, 3.2, 0)), "💣🌀 MINHA GRAVIDADE, ARROMBADO!!", "#a855f7");
      }
    }
    if (typeof francelinoEntity !== "undefined" && francelinoEntity && francelinoEntity.mesh && francelinoEntity.mesh.visible && distXZ(pos, francelinoEntity.mesh.position) <= blastR) {
      launchMobFromBlast(francelinoEntity, francelinoEntity.mesh.position, pos, 17.5, 9.4, 1.75);
      spawnFloatingText(francelinoEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.9, 0)), "💣📊 MEUS SLIDES!!", "#facc15");
    }
    if (typeof marceloFightEntity !== "undefined" && marceloFightEntity && marceloFightEntity.mesh && marceloFightEntity.mesh.visible && distXZ(pos, marceloFightEntity.mesh.position) <= blastR) {
      launchMobFromBlast(marceloFightEntity, marceloFightEntity.mesh.position, pos, 17.5, 9.2, 1.55);
    }
  } else if (loc === "etec_inside") {
    if (Array.isArray(etecNpcs)) {
      etecNpcs.forEach((npc) => {
        if (npc && npc.mesh && npc.mesh.visible && distXZ(pos, npc.mesh.position) <= blastR) {
          launchMobFromBlast(npc, npc.mesh.position, pos, 17.5, 8.6, 1.65);
          spawnFloatingText(npc.mesh.position.clone().add(new THREE.Vector3(0, 1.9, 0)), "💣💥", "#f97316");
        }
      });
    }
    if (typeof luciaEntity !== "undefined" && luciaEntity && luciaEntity.mesh && luciaEntity.mesh.visible && distXZ(pos, luciaEntity.mesh.position) <= blastR) {
      launchMobFromBlast(luciaEntity, luciaEntity.mesh.position, pos, 17.5, 8.8, 1.75);
      spawnFloatingText(luciaEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.9, 0)), "💣💳 MEU CARTÃO!!", "#facc15");
    }
  } else if (loc === "monark_house" && typeof monarkHouseNpcs !== "undefined" && Array.isArray(monarkHouseNpcs)) {
    monarkHouseNpcs.forEach((npc) => {
      if (npc && npc.mesh && npc.mesh.visible && distXZ(pos, npc.mesh.position) <= blastR) {
        launchMobFromBlast(npc, npc.mesh.position, pos, 15.0, 8.2, 1.85);
        const msg = npc.id === "monark" ? "💣🎮 MEU MORTAL KOMBAT!!" : "💣🍺 DERRUBOU A ITAIPAVA!!";
        spawnFloatingText(npc.mesh.position.clone().add(new THREE.Vector3(0, 1.8, 0)), msg, "#facc15");
      }
    });
  } else if (loc === "mcdonalds_inside" && typeof mcdonaldsCrewEntity !== "undefined" && mcdonaldsCrewEntity && mcdonaldsCrewEntity.mesh) {
    if (distXZ(pos, mcdonaldsCrewEntity.mesh.position) <= blastR) {
      launchMobFromBlast(mcdonaldsCrewEntity, mcdonaldsCrewEntity.mesh.position, pos, 15.5, 8.5, 1.85);
      spawnFloatingText(mcdonaldsCrewEntity.mesh.position.clone().add(new THREE.Vector3(0, 2.0, 0)), "💣🍔 MEU BIG MAC!!", "#facc15");
    }
  }
  updateHUD();
}


const PDF_FIGHT_TIERS = [
  { round: 1, hp: 160, speed: 4.1, punchDmg: 12, bottleDmg: 10, slamDmg: 0,  bottles: 1, throwCd: 2.7, reward: 70 },
  { round: 2, hp: 260, speed: 4.7, punchDmg: 15, bottleDmg: 13, slamDmg: 0,  bottles: 1, throwCd: 2.2, reward: 110 },
  { round: 3, hp: 380, speed: 5.3, punchDmg: 17, bottleDmg: 15, slamDmg: 16, bottles: 2, throwCd: 1.95, reward: 160 },
  { round: 4, hp: 520, speed: 5.9, punchDmg: 20, bottleDmg: 17, slamDmg: 19, bottles: 3, throwCd: 1.75, reward: 230 },
  { round: 5, hp: 700, speed: 6.5, punchDmg: 22, bottleDmg: 19, slamDmg: 22, bottles: 3, throwCd: 1.5, reward: 400 },
];

function getPdfFightTier(roundNum) {
  const idx = THREE.MathUtils.clamp((roundNum || 1) - 1, 0, PDF_FIGHT_TIERS.length - 1);
  return PDF_FIGHT_TIERS[idx];
}

function getPdfFightCost(roundNum) {
  const r = THREE.MathUtils.clamp(Math.floor(roundNum || 1), 1, 5);
  return 250 * Math.pow(2, r - 1);
}

function resetPdfFight() {
  if (typeof pdfProjectiles !== "undefined") {
    for (let i = pdfProjectiles.length - 1; i >= 0; i--) {
      if (pdfProjectiles[i].mesh) scene.remove(pdfProjectiles[i].mesh);
      pdfProjectiles.splice(i, 1);
    }
  }
  if (!pdfFightEntity) return;
  pdfFightEntity.active = false;
  pdfFightEntity.mesh.visible = false;
  if (pdfFightEntity.aura) pdfFightEntity.aura.visible = false;
  if (typeof setActiveSceneVisibility === "function") setActiveSceneVisibility();
}

function startPdfFight(roundNum) {
  if (!pdfFightEntity) return false;
  const tier = getPdfFightTier(roundNum);
  const fightCost = getPdfFightCost(tier.round);
  if (state.money < fightCost) {
    sfx.play("error");
    showToast(
      "💸",
      "SALDO INSUFICIENTE!",
      `A Luta ${tier.round}/5 contra o PDF custa ${formatBRL(fightCost)} (seu caixa: ${formatBRL(state.money)}).`
    );
    return false;
  }
  state.money = Math.round((state.money - fightCost) * 100) / 100;
  saveGame();
  const p = pdfFightEntity;
  clearFilipeFireballs();
  p.active = true;
  p.round = tier.round;
  p.hp = tier.hp;
  p.maxHp = tier.hp;
  p.hitFlash = 0;
  p.attackCd = 0.8;
  p.throwCd = tier.throwCd;
  p.slamCd = 4.2;
  p.punchAnim = 0;
  p.slowTimer = 0;
  p.burnTimer = 0;
  p.shoutCd = 1.6;
  p.mesh.position.set(-23.0, 0.145, 0.5);
  p.mesh.rotation.set(0, 0, 0);
  p.mesh.visible = true;
  if (p.aura) p.aura.visible = tier.round >= 4;

  // Move jogador e PDF para a quadra aberta da ETECAMP para a luta!
  switchLocation("etec", -23.0, 11.5, Math.PI, Math.PI, 0.42, 17.5);
  setActiveSceneVisibility();
  sfx.play("roar");
  spawnParticles(p.mesh.position.clone().add(new THREE.Vector3(0, 1.4, 0)), 0xef4444, 24);
  spawnFloatingText(
    p.mesh.position.clone().add(new THREE.Vector3(0, 2.5, 0)),
    `⚔️ LUTA ${tier.round}/5! VEM PRO PAU, ALYFFER!!`,
    "#f97316"
  );
  showDayBanner(`⚔️ DESAFIO DO PDF — LUTA ${tier.round}/5 (${tier.hp} HP)!`);
  updateHUD();
  return true;
}

function defeatPdfFight() {
  if (!pdfFightEntity || !pdfFightEntity.active) return;
  const p = pdfFightEntity;
  const tier = getPdfFightTier(p.round);
  const pos = p.mesh.position.clone();
  resetPdfFight();

  if (p.round > (state.pdfWins || 0)) {
    state.pdfWins = Math.min(5, p.round);
  }
  state.money += tier.reward;
  sfx.play("upgrade");
  sfx.play("goal");
  spawnParticles(pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xfacc15, 32);

  if (state.pdfWins >= 5 && !state.hasPdfUltimate) {
    state.hasPdfUltimate = true;
    state.pdfUltimateCd = 0;
    sfx.play("pdf_ultimate");
    showDayBanner(`🏆 VENCEU AS 5 LUTAS DO PDF! +${formatBRL(tier.reward)} • HABILIDADE "PDF ULTIMATE" DESBLOQUEADA (TECLA U)!`);
  } else {
    showDayBanner(
      state.pdfWins < 5
        ? `🏆 LUTA ${tier.round}/5 VENCIDA! +${formatBRL(tier.reward)} • FALE COM O PDF NA SALA 3AI P/ LUTA ${state.pdfWins + 1}/5!`
        : `🏆 REVANCHE CONTRA O PDF VENCIDA! +${formatBRL(tier.reward)}!`
    );
  }
  updateHUD();
  saveGame();
}

function damagePdfFight(dmg, hitPos = null) {
  if (!pdfFightEntity || !pdfFightEntity.active) return false;
  const p = pdfFightEntity;
  p.hp = Math.max(0, p.hp - dmg);
  p.hitFlash = 0.2;
  const pt = hitPos || p.mesh.position.clone().add(new THREE.Vector3(0, 1.3, 0));
  spawnParticles(pt, 0xfacc15, 10);
  spawnFloatingText(pt.clone().add(new THREE.Vector3(0, 0.5, 0)), `-${Math.round(dmg)} HP`, "#facc15");
  if (p.hp <= 0) {
    defeatPdfFight();
  } else {
    updateHUD();
  }
  return true;
}

function attackPdfWithHoe() {
  if (state.location !== "etec" || !pdfFightEntity || !pdfFightEntity.active) return false;
  const held = getHeldItem();
  if (!held || !held.hoeId) return false;
  if (!consumeHoeAttackCooldown()) return true;
  const hoe = getActiveHoe();
  state.swingTimer = 0.3;
  const p = pdfFightEntity;
  if (distXZ(player.pos, p.mesh.position) > 4.2) {
    sfx.play("dig");
    return true;
  }
  sfx.play("hit");
  if (hoe.burnDamage) p.burnTimer = 3.0;
  if (hoe.slowDuration) p.slowTimer = hoe.slowDuration;
  const dx = p.mesh.position.x - player.pos.x;
  const dz = p.mesh.position.z - player.pos.z;
  const d = Math.hypot(dx, dz) || 1;
  p.mesh.position.x = THREE.MathUtils.clamp(p.mesh.position.x + (dx / d) * (hoe.knockback || 2.5) * 0.45, -32.8, 32.8);
  p.mesh.position.z = THREE.MathUtils.clamp(p.mesh.position.z + (dz / d) * (hoe.knockback || 2.5) * 0.45, -27.5, 19.0);
  damagePdfFight(hoe.damage, p.mesh.position.clone().add(new THREE.Vector3(0, 1.3, 0)));
  return true;
}

function triggerPdfUltimate() {
  if (state.isSleeping || state.mode !== "playing") return false;
  if (!state.hasPdfUltimate) {
    sfx.play("error");
    showToast("💥", "PDF ULTIMATE BLOQUEADA", "Fale com o NPC PDF na Sala 3AI (ao lado do Pão) para aprender essa habilidade!");
    return false;
  }
  if ((state.pdfUltimateCd || 0) > 0) {
    sfx.play("error");
    return false;
  }

  state.superMachistaTimer = 20.0; // Transformação Super Machista Opressor (20s)
  state.pdfUltimateCd = 25.0;
  state.swingTimer = 0.42;
  sfx.play("pdf_ultimate");
  if (typeof camShakeTimer === "number") {
    camShakeTimer = Math.max(camShakeTimer, 0.48);
    camShakeIntensity = Math.max(camShakeIntensity || 0, 0.52);
  }

  const isBrolyMode = state.activeTitle === "Macho";
  const skinColMap = {
    "Macho": [0x22c55e, 0x86efac, "#4ade80"],
    "PAC": [0x0ea5e9, 0x7dd3fc, "#38bdf8"],
    "Homem Guloso": [0xa855f7, 0xf0abfc, "#e879f9"],
    "Airfryer": [0xf97316, 0xfef08a, "#fb923c"],
  };
  const [auraHex1, auraHex2, auraCss] = skinColMap[state.activeTitle] || [0xfacc15, 0xfef08a, "#facc15"];
  const origin = player.pos.clone().add(new THREE.Vector3(0, 1.0, 0));
  spawnShockwaveRing(origin, auraHex1, isBrolyMode ? 9.8 : 8.5, 0.68);
  spawnShockwaveRing(origin, auraHex2, 6.2, 0.52);
  spawnParticles(origin, auraHex1, 52);
  spawnParticles(origin, auraHex2, 34);
  spawnFloatingText(
    player.pos.clone().add(new THREE.Vector3(0, 2.7, 0)),
    isBrolyMode ? "💚⚡ SUPER MACHISTA OPRESSOR!! ⚡💚" : "⚡ SUPER MACHISTA OPRESSOR!! ⚡",
    auraCss
  );
  showToast(
    isBrolyMode ? "💚" : "⚡",
    "SUPER MACHISTA OPRESSOR!",
    isBrolyMode
      ? "Aura Verde Lendária ativada por 22s! Força 3.5x, tiros e esmagão turbinados + 75% de resistência! Beba 51 p/ +10s!"
      : "Aura ativada por 22s! Força 3x, dano de bala dobrado e 75% de resistência na Floresta de Sata e Nás! Beba 51 p/ +10s!"
  );

  const ultR = isBrolyMode ? 9.0 : 8.0;
  const ultDmg = isBrolyMode ? 130 : 103; // Explosão inicial equilibrada

  window.lastPdfUltimateEvent = {
    time: performance.now(),
    location: state.location,
    pos: origin.clone(),
    radius: ultR,
    damage: ultDmg,
    damageType: "pdf_ultimate",
  };
  if (typeof applyPdfUltimateToSpecialBosses === "function") {
    applyPdfUltimateToSpecialBosses(origin, ultR, ultDmg);
  }
  if (state.location === "etec" && pdfFightEntity && pdfFightEntity.active && distXZ(player.pos, pdfFightEntity.mesh.position) <= ultR) {
    damagePdfFight(ultDmg, pdfFightEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.3, 0)));
  }

  // Também causa dano massivo e empurrão em mobs ativos no mapa atual!
  if (state.location === "yard") {
    if (state.jaguar.active && jaguarEntity && distXZ(player.pos, jaguarEntity.mesh.position) <= ultR) {
      damageJaguar(ultDmg, player.pos, 6.0);
      if (state.jaguar.hp <= 0) defeatJaguar("player");
    }
    if (alligatorEntity && alligatorEntity.alive && distXZ(player.pos, alligatorEntity.mesh.position) <= ultR) {
      damageAlligator(ultDmg, player.pos, 5.5);
    }
    if (typeof darkForestMobs !== "undefined" && Array.isArray(darkForestMobs)) {
      darkForestMobs.forEach((mob) => {
        if (mob && mob.alive && distXZ(player.pos, mob.mesh.position) <= ultR) {
          damageDarkForestMob(mob, ultDmg, player.pos, 16.0);
        }
      });
    }
  } else if (state.location === "etec") {
    if (filipeEntity && distXZ(player.pos, filipeEntity.mesh.position) <= ultR) {
      if (filipeEntity.bossMode) {
        damageFilipeBoss(ultDmg, filipeEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0)), false);
      } else if (!filipeEntity.ragdoll) {
        kickFilipe(1.5);
      }
    }
    if (typeof gordaoEntity !== "undefined" && gordaoEntity && gordaoEntity.bossMode && distXZ(player.pos, gordaoEntity.mesh.position) <= ultR + 1.2) {
      damageGordaoBoss(ultDmg, gordaoEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.8, 0)), false);
    }
  } else if (state.location === "terminal") {
    if (state.maluquinho.active && maluquinhoEntity && distXZ(player.pos, maluquinhoEntity.mesh.position) <= ultR) {
      kickMaluquinho();
    }
  } else if (state.location === "pvp_arena" && typeof triggerPvpPdfUltimate === "function") {
    triggerPvpPdfUltimate(origin, ultR, ultDmg);
  }

  updateHUD();
  return true;
}

function drinkCachaca51(preferHotbar = true) {
  if (state.isSleeping || state.mode !== "playing") return false;
  if (!state.hasPdfUltimate) {
    sfx.play("error");
    showToast("🍾", "PRECISA DA PDF ULTIMATE!", "Vença o PDF 5 vezes na Sala 3AI para desbloquear a forma Super Machista Opressor antes de beber a 51!");
    return false;
  }
  if (!removeItemFromInventory("cachaca_51", 1, preferHotbar)) {
    sfx.play("error");
    showToast("🍾", "SEM CACHAÇA 51", "Compre Cachaça 51 com o PDF na Sala 3AI por R$ 500,00!");
    return false;
  }
  const wasActive = (state.superMachistaTimer || 0) > 0;
  state.superMachistaTimer = (state.superMachistaTimer || 0) + 10.0;
  const isBroly = state.activeTitle === "Macho";
  const colHex = isBroly ? 0x22c55e : 0xfacc15;
  state.swingTimer = 0.28;
  sfx.play("pdf_ultimate");
  spawnShockwaveRing(player.pos.clone().add(new THREE.Vector3(0, 0.9, 0)), colHex, 5.4, 0.45);
  spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), colHex, 26);
  spawnFloatingText(
    player.pos.clone().add(new THREE.Vector3(0, 2.6, 0)),
    wasActive ? `🍾 +10s FORMA! (${Math.ceil(state.superMachistaTimer)}s)` : "🍾 51 NA VEIA! FORMA ATIVADA (+10s)!",
    isBroly ? "#4ade80" : "#facc15"
  );
  showToast("🍾", "CACHAÇA 51!", `Forma Super Machista Opressor agora dura ${Math.ceil(state.superMachistaTimer)}s!`);
  updateHUD();
  saveGame();
  return true;
}

function performMachoGroundSlam() {
  if (state.isSleeping || state.mode !== "playing") return false;
  if (state.activeTitle !== "Macho") return false;
  if ((state.machoSlamCd || 0) > 0) return false;

  const isBroly = (state.superMachistaTimer || 0) > 0;
  state.machoSlamCd = isBroly ? 1.50 : 1.85;
  state.machoSlamTimer = 0.68;
  state.swingTimer = 0.42;
  sfx.play("explosion");
  if (typeof camShakeTimer === "number") {
    camShakeTimer = Math.max(camShakeTimer, isBroly ? 0.36 : 0.24);
    camShakeIntensity = Math.max(camShakeIntensity || 0, isBroly ? 0.48 : 0.30);
  }

  const origin = player.pos.clone().add(new THREE.Vector3(0, 0.25, 0));
  const slamR = isBroly ? 9.5 : 7.6;
  const slamDmg = isBroly ? 148 : 70;
  const ringCol = isBroly ? 0x22c55e : 0xd97706;
  spawnShockwaveRing(origin, ringCol, slamR, 0.48);
  if (isBroly) spawnShockwaveRing(origin, 0x86efac, slamR * 0.65, 0.38);
  spawnParticles(origin.clone().add(new THREE.Vector3(0, 0.3, 0)), ringCol, isBroly ? 34 : 22);
  spawnParticles(origin.clone().add(new THREE.Vector3(0, 0.2, 0)), 0x78716c, 16);
  spawnFloatingText(
    player.pos.clone().add(new THREE.Vector3(0, 2.6, 0)),
    isBroly ? "💚💥 ESMAGÃO SUPER MACHISTA!!" : "💪💥 ESMAGÃO DO MACHO!!",
    isBroly ? "#4ade80" : "#fb923c"
  );

  // Dano em área em TODOS os inimigos próximos no mapa atual!
  if (state.location === "yard") {
    if (dogOrelha && distXZ(player.pos, dogOrelha.mesh.position) <= slamR) {
      kickOrelha(1.25, true);
    }
    if (state.jaguar.active && jaguarEntity && distXZ(player.pos, jaguarEntity.mesh.position) <= slamR) {
      damageJaguar(slamDmg, player.pos, 10.0);
      if (state.jaguar.hp <= 0) defeatJaguar("player");
    }
    if (alligatorEntity && alligatorEntity.alive && distXZ(player.pos, alligatorEntity.mesh.position) <= slamR) {
      damageAlligator(slamDmg, player.pos, 9.5);
    }
    if (typeof darkForestMobs !== "undefined" && Array.isArray(darkForestMobs)) {
      darkForestMobs.forEach((mob) => {
        if (mob && mob.alive && distXZ(player.pos, mob.mesh.position) <= slamR) {
          damageDarkForestMob(mob, isBroly ? 55 : slamDmg, player.pos, 14.0);
        }
      });
    }
    if (typeof wildWestJaguars !== "undefined" && Array.isArray(wildWestJaguars)) {
      wildWestJaguars.forEach((wj) => {
        if (wj && wj.alive && !wj.invading && distXZ(player.pos, wj.mesh.position) <= slamR) {
          damageWildWestJaguar(wj, slamDmg);
        }
      });
    }
    if (typeof livestockEntities !== "undefined" && Array.isArray(livestockEntities)) {
      livestockEntities.forEach((ent) => {
        if (ent && ent.animal && ent.animal.alive && ent.animal.type === "bull" && distXZ(player.pos, ent.mesh.position) <= slamR) {
          damageLivestockBull(ent, slamDmg, player.pos, 10.0);
        }
      });
    }
  } else if (state.location === "etec") {
    if (pdfFightEntity && pdfFightEntity.active && distXZ(player.pos, pdfFightEntity.mesh.position) <= slamR) {
      damagePdfFight(slamDmg, pdfFightEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.3, 0)));
    }
    if (filipeEntity && distXZ(player.pos, filipeEntity.mesh.position) <= slamR) {
      if (filipeEntity.bossMode) damageFilipeBoss(slamDmg, filipeEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0)), false);
      else if (!filipeEntity.ragdoll) kickFilipe(1.3);
    }
    if (typeof gordaoEntity !== "undefined" && gordaoEntity && gordaoEntity.bossMode && distXZ(player.pos, gordaoEntity.mesh.position) <= slamR + 1.0) {
      damageGordaoBoss(slamDmg, gordaoEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.8, 0)), false);
    }
  } else if (state.location === "terminal") {
    if (state.maluquinho.active && maluquinhoEntity && distXZ(player.pos, maluquinhoEntity.mesh.position) <= slamR) {
      kickMaluquinho(1.25, true);
    }
  }
  updateHUD();
  return true;
}

let _lastBarePunchMs = 0;
function performGulosoButtSlam() {
  if (state.isSleeping || state.mode !== "playing") return false;
  if (state.activeTitle !== "Homem Guloso") return false;
  if ((state.gulosoSlamCd || 0) > 0 || (state.gulosoSlamTimer || 0) > 0) return false;

  const isSuper = (state.superMachistaTimer || 0) > 0;
  state.gulosoSlamCd = isSuper ? 2.10 : 2.65;
  state.gulosoSlamTimer = 1.28; // 0..0.50 sobe alto, 0.50..0.74 cai sentado de bunda, 0.74..1.00 impacto + recuperação!
  state.gulosoSlamHitDone = false;
  sfx.play("jump");
  spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 0.3, 0)), isSuper ? 0xd946ef : 0xf59e0b, 16);
  spawnFloatingText(player.pos.clone().add(new THREE.Vector3(0, 2.8, 0)), "🍑⬆️ PULO DO GULOSO!!", isSuper ? "#e879f9" : "#facc15");
  return true;
}

function resolveGulosoButtSlamImpact() {
  const isSuper = (state.superMachistaTimer || 0) > 0;
  const slamR = isSuper ? 9.2 : 7.2;
  const slamDmg = isSuper ? 166 : 82;
  const kbMult = typeof getSuperMachistaKnockMult === "function" ? getSuperMachistaKnockMult() : 1.0;
  const ringCol = isSuper ? 0xd946ef : 0xf59e0b;
  const origin = player.pos.clone().add(new THREE.Vector3(0, 0.25, 0));

  sfx.play("explosion");
  if (typeof camShakeTimer === "number") {
    camShakeTimer = Math.max(camShakeTimer, isSuper ? 0.44 : 0.32);
    camShakeIntensity = Math.max(camShakeIntensity || 0, isSuper ? 0.55 : 0.38);
  }
  spawnShockwaveRing(origin, ringCol, slamR, 0.52);
  if (isSuper) spawnShockwaveRing(origin, 0xf0abfc, slamR * 0.65, 0.40);
  spawnParticles(origin.clone().add(new THREE.Vector3(0, 0.35, 0)), ringCol, isSuper ? 38 : 26);
  spawnParticles(origin.clone().add(new THREE.Vector3(0, 0.2, 0)), 0x78716c, 18);
  spawnFloatingText(player.pos.clone().add(new THREE.Vector3(0, 2.7, 0)), "🍑💥 BUNDADA DO GULOSO!!", isSuper ? "#e879f9" : "#fbbf24");

  if (state.location === "yard") {
    if (dogOrelha && distXZ(player.pos, dogOrelha.mesh.position) <= slamR) {
      kickOrelha(1.3, true);
    }
    if (state.jaguar.active && jaguarEntity && distXZ(player.pos, jaguarEntity.mesh.position) <= slamR) {
      damageJaguar(slamDmg, player.pos, 11.0 * kbMult);
      if (state.jaguar.hp <= 0) defeatJaguar("player");
    }
    if (alligatorEntity && alligatorEntity.alive && distXZ(player.pos, alligatorEntity.mesh.position) <= slamR) {
      damageAlligator(slamDmg, player.pos, 10.5 * kbMult);
    }
    if (typeof darkForestMobs !== "undefined" && Array.isArray(darkForestMobs)) {
      darkForestMobs.forEach((mob) => {
        if (mob && mob.alive && distXZ(player.pos, mob.mesh.position) <= slamR) {
          damageDarkForestMob(mob, isSuper ? 60 : slamDmg, player.pos, 14.5);
        }
      });
    }
    if (typeof livestockEntities !== "undefined" && Array.isArray(livestockEntities)) {
      livestockEntities.forEach((ent) => {
        if (ent && ent.animal && ent.animal.alive && ent.animal.type === "bull" && distXZ(player.pos, ent.mesh.position) <= slamR) {
          damageLivestockBull(ent, slamDmg, player.pos, 11.0 * kbMult);
        }
      });
    }
  } else if (state.location === "etec") {
    if (pdfFightEntity && pdfFightEntity.active && distXZ(player.pos, pdfFightEntity.mesh.position) <= slamR) {
      damagePdfFight(slamDmg, pdfFightEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.3, 0)));
    }
    if (filipeEntity && distXZ(player.pos, filipeEntity.mesh.position) <= slamR) {
      if (filipeEntity.bossMode) damageFilipeBoss(slamDmg, filipeEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0)), false);
      else if (!filipeEntity.ragdoll) kickFilipe(1.35);
    }
    if (typeof gordaoEntity !== "undefined" && gordaoEntity && gordaoEntity.bossMode && distXZ(player.pos, gordaoEntity.mesh.position) <= slamR + 1.0) {
      damageGordaoBoss(slamDmg, gordaoEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.8, 0)), false);
    }
  } else if (state.location === "terminal") {
    if (state.maluquinho.active && maluquinhoEntity && distXZ(player.pos, maluquinhoEntity.mesh.position) <= slamR) {
      kickMaluquinho(1.3, true);
    }
  }
  updateHUD();
}

function performBareHandAttack() {
  if (state.isSleeping || state.mode !== "playing") return false;
  if (state.activeTitle === "Macho") {
    return performMachoGroundSlam();
  }
  if (state.activeTitle === "Homem Guloso") {
    return performGulosoButtSlam();
  }
  const now = performance.now();
  if (now - _lastBarePunchMs < 360) return false;
  _lastBarePunchMs = now;

  const isSSJ = (state.superMachistaTimer || 0) > 0;
  const punchR = isSSJ ? 4.8 : 4.0;
  const punchDmg = isSSJ ? 60 : 22;
  const kbMult = getSuperMachistaKnockMult();
  state.swingTimer = 0.28;
  sfx.play("hit");

  const hitFxPos = player.pos.clone().add(new THREE.Vector3(Math.sin(player.facingYaw) * 1.1, 1.35, Math.cos(player.facingYaw) * 1.1));
  spawnParticles(hitFxPos, isSSJ ? 0xfacc15 : 0xf8fafc, isSSJ ? 14 : 6);

  if (state.location === "yard") {
    if (dogOrelha && distXZ(player.pos, dogOrelha.mesh.position) <= punchR) {
      kickOrelha(1.0, true);
    }
    if (state.jaguar.active && jaguarEntity && distXZ(player.pos, jaguarEntity.mesh.position) <= punchR) {
      damageJaguar(punchDmg, player.pos, 6.0 * kbMult);
      if (state.jaguar.hp <= 0) defeatJaguar("player");
    }
    if (alligatorEntity && alligatorEntity.alive && distXZ(player.pos, alligatorEntity.mesh.position) <= punchR) {
      damageAlligator(punchDmg, player.pos, 6.0 * kbMult);
    }
    if (typeof darkForestMobs !== "undefined" && Array.isArray(darkForestMobs)) {
      darkForestMobs.forEach((mob) => {
        if (mob && mob.alive && distXZ(player.pos, mob.mesh.position) <= punchR) {
          damageDarkForestMob(mob, punchDmg, player.pos, 10.5);
        }
      });
    }
    if (typeof livestockEntities !== "undefined" && Array.isArray(livestockEntities)) {
      livestockEntities.forEach((ent) => {
        if (ent && ent.animal && ent.animal.alive && ent.animal.type === "bull" && distXZ(player.pos, ent.mesh.position) <= punchR) {
          damageLivestockBull(ent, punchDmg, player.pos, 7.0 * kbMult);
        }
      });
    }
  } else if (state.location === "etec") {
    if (pdfFightEntity && pdfFightEntity.active && distXZ(player.pos, pdfFightEntity.mesh.position) <= punchR) {
      damagePdfFight(punchDmg, pdfFightEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.3, 0)));
    }
    if (filipeEntity && distXZ(player.pos, filipeEntity.mesh.position) <= punchR) {
      if (filipeEntity.bossMode) damageFilipeBoss(punchDmg, filipeEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0)), false);
      else if (!filipeEntity.ragdoll) kickFilipe(1.1);
    }
    if (typeof gordaoEntity !== "undefined" && gordaoEntity && gordaoEntity.bossMode && distXZ(player.pos, gordaoEntity.mesh.position) <= punchR + 0.8) {
      damageGordaoBoss(punchDmg, gordaoEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.8, 0)), false);
    }
  } else if (state.location === "terminal") {
    if (state.maluquinho.active && maluquinhoEntity && distXZ(player.pos, maluquinhoEntity.mesh.position) <= punchR) {
      kickMaluquinho(1.0, true);
    }
  }
  updateHUD();
  return true;
}

function triggerContextAction() {
  if (state.isSleeping || state.mode !== "playing") return;
  const heldCtx = typeof getHeldItem === "function" ? getHeldItem() : null;
  const ctx = findCurrentContext();
  if (!ctx) {
    if (heldCtx && heldCtx.id === "escopeta") {
      fireShotgun();
      return;
    }
    if (heldCtx && heldCtx.id === "bomba_caseira") {
      throwHomemadeBomb();
      return;
    }
    if (state.location === "pvp_arena" && typeof attackPvpWithHoe === "function" && attackPvpWithHoe()) {
      return;
    }
    if (state.location === "yard" && state.jaguar.active) {
      attackJaguarWithHoe();
    } else if (state.location === "yard" && alligatorEntity && alligatorEntity.alive && distXZ(player.pos, alligatorEntity.mesh.position) < 4.4) {
      attackAlligatorWithHoe();
    } else if (state.location === "yard" && state.equippedTool === "hoe" && attackDarkForestMobWithHoe()) {
      return;
    } else if (state.location === "yard" && state.equippedTool === "hoe" && attackBullWithHoe()) {
      return;
    } else if (state.location === "etec" && pdfFightEntity && pdfFightEntity.active) {
      attackPdfWithHoe();
    } else if (state.location === "etec" && filipeEntity && filipeEntity.bossMode) {
      attackFilipeBossWithHoe();
    } else if (state.location === "etec" && typeof gordaoEntity !== "undefined" && gordaoEntity && gordaoEntity.bossMode) {
      attackGordaoBossWithHoe();
    } else if (state.location === "terminal" && state.maluquinho.active && state.equippedTool === "hoe" && attackMaluquinhoWithHoe()) {
      return;
    } else if (useHeldConsumable()) {
      return;
    } else if (!heldCtx) {
      performBareHandAttack();
    } else if (state.equippedTool === "hoe") {
      state.swingTimer = 0.28;
      sfx.play("dig");
    }
    return;
  }
  // Sobre canteiro não-maduro segurando Escopeta, Celular, Ovo, Vaselina ou Comida, prioriza usar o item na mão!
  if (
    ctx.type === "plot" &&
    ctx.plot &&
    ctx.plot.stage !== "ready" &&
    heldCtx &&
    (heldCtx.id === "escopeta" || heldCtx.id === "bomba_caseira" || heldCtx.id === "celular" || heldCtx.id === "ovo_caipira" || heldCtx.id === "vaselina" || heldCtx.id === "cachaca_51" || heldCtx.foodEffect)
  ) {
    if (useHeldConsumable()) return;
  }
  if (ctx.type === "exit_pvp_arena") {
    if (typeof requestLeavePvpArena === "function") requestLeavePvpArena();
    return;
  }
  if (ctx.type === "pvp_attack") {
    const hPvp = typeof getHeldItem === "function" ? getHeldItem() : null;
    if (hPvp && hPvp.id === "escopeta") fireShotgun();
    else if (hPvp && hPvp.id === "bomba_caseira") throwHomemadeBomb();
    else if (!hPvp) performBareHandAttack();
    else if (typeof attackPvpWithHoe === "function") attackPvpWithHoe();
    return;
  }
  if (ctx.type === "fight_dark_mob") {
    const hDf = typeof getHeldItem === "function" ? getHeldItem() : null;
    if (hDf && hDf.id === "escopeta") fireShotgun();
    else if (hDf && hDf.id === "bomba_caseira") throwHomemadeBomb();
    else if (!hDf) performBareHandAttack();
    else attackDarkForestMobWithHoe(ctx.mob);
    return;
  }
  if (ctx.type === "fight_jaguar") {
    const hJag = typeof getHeldItem === "function" ? getHeldItem() : null;
    if (hJag && hJag.id === "escopeta") fireShotgun();
    else if (hJag && hJag.id === "bomba_caseira") throwHomemadeBomb();
    else if (!hJag) performBareHandAttack();
    else attackJaguarWithHoe();
    return;
  }
  if (ctx.type === "fight_alligator") {
    const hGat = typeof getHeldItem === "function" ? getHeldItem() : null;
    if (hGat && hGat.id === "escopeta") fireShotgun();
    else if (hGat && hGat.id === "bomba_caseira") throwHomemadeBomb();
    else if (!hGat) performBareHandAttack();
    else attackAlligatorWithHoe();
    return;
  }
  if (ctx.type === "fight_pdf") {
    const hPdf = typeof getHeldItem === "function" ? getHeldItem() : null;
    if (hPdf && hPdf.id === "escopeta") fireShotgun();
    else if (hPdf && hPdf.id === "bomba_caseira") throwHomemadeBomb();
    else if (!hPdf) performBareHandAttack();
    else attackPdfWithHoe();
    return;
  }
  if (ctx.type === "fight_filipe_boss") {
    const hFil = typeof getHeldItem === "function" ? getHeldItem() : null;
    if (hFil && hFil.id === "escopeta") fireShotgun();
    else if (hFil && hFil.id === "bomba_caseira") throwHomemadeBomb();
    else if (!hFil) performBareHandAttack();
    else attackFilipeBossWithHoe();
    return;
  }
  if (ctx.type === "fight_gordao") {
    const hGd = typeof getHeldItem === "function" ? getHeldItem() : null;
    if (hGd && hGd.id === "escopeta") fireShotgun();
    else if (hGd && hGd.id === "bomba_caseira") throwHomemadeBomb();
    else if (!hGd) performBareHandAttack();
    else attackGordaoBossWithHoe();
    return;
  }
  if (ctx.type === "fight_maluquinho") {
    const hMal = typeof getHeldItem === "function" ? getHeldItem() : null;
    if (hMal && hMal.id === "escopeta") fireShotgun();
    else if (hMal && hMal.id === "bomba_caseira") throwHomemadeBomb();
    else if (!hMal) performBareHandAttack();
    else attackMaluquinhoWithHoe();
    return;
  }
  if (ctx.type === "well") {
    if (blockAfterWorkHours()) return;
    state.water = getMaxWater();
    state.swingTimer = 0.25;
    sfx.play("refill");
    spawnParticles(new THREE.Vector3(WELL_POS.x, 1.3, WELL_POS.z), 0x38bdf8, 16);
    
    updateHUD();
  } else if (ctx.type === "coop") {
    if (blockAfterWorkHours()) return;
    const heldCoop = getHeldItem();
    if (heldCoop && heldCoop.id === "milho") {
      breedChicken();
      return;
    }
    if (state.coopEggs <= 0) {
      showToast("🐔", "GALINHEIRO", "As galinhas já botaram hoje! Segure 🌽 Milho e aperte E (ou B) para reproduzir.");
      return;
    }
    const eggs = state.coopEggs;
    if (!addItemToInventory("ovo_caipira", eggs)) {
      showToast("🎒", "MOCHILA LOTADA!", "Libere 1 slot no Inventário (I) para recolher ovos!");
      return;
    }
    if (typeof trackGoalProgress === "function") trackGoalProgress("animal", 1);
    state.coopEggs = 0;
    syncCoopEggsVisual();
    sfx.play("harvest");
    spawnParticles(new THREE.Vector3(COOP_POS.x, 0.8, COOP_POS.z), 0xfacc15, 14);
    
    updateHUD();
    saveGame();
  } else if (ctx.type === "chest") {
    openChestModal();
  } else if (ctx.type === "dog") {
    sfx.play("bark");
    spawnParticles(dogOrelha.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xfacc15, 10);
    spawnFloatingText(dogOrelha.mesh.position, "🐕 ❤️", "#facc15");
    updateHUD();
    saveGame();
  } else if (ctx.type === "tame_alligator") {
    tameAlligator();
  } else if (ctx.type === "tame_jaguar") {
    tameJaguar();
  } else if (ctx.type === "tamed_jaguar_idle") {
    const tj = getActiveTamedJaguar();
    if (tj) {
      sfx.play("bark");
      spawnParticles(tj.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0)), 0x22c55e, 14);
    }
    if (state.tamedJaguarHp < (state.tamedJaguarMaxHp || 120)) {
      state.tamedJaguarHp = Math.min(state.tamedJaguarMaxHp || 120, state.tamedJaguarHp + 15);
      updateHUD();
      showToast("❤️", "CARINHO NA ONÇA!", `Onça ronronou e recuperou +15 HP (${Math.round(state.tamedJaguarHp)}/${state.tamedJaguarMaxHp || 120})! Aperte R p/ montar.`);
    } else {
      
    }
  } else if (ctx.type === "tamed_jaguar_down") {
    state.tamedJaguarRecoverTimer = Math.max(0, state.tamedJaguarRecoverTimer - 5);
    sfx.play("bark");
    if (tamedJaguarEntity) {
      spawnParticles(tamedJaguarEntity.mesh.position.clone().add(new THREE.Vector3(0, 0.7, 0)), 0x4ade80, 10);
    }
    updateHUD();
    
  } else if (ctx.type === "mounted_jaguar") {
    fastTravelJaguarToStation();
  } else if (ctx.type === "talk_jessy") {
    openNpcModal("jessy");
  } else if (ctx.type === "talk_marcelo_yard") {
    sfx.play("plant");
    const yardMarceloLines = [
      `Oh meu, tô de plantão aqui no sítio! Restam ${state.marceloDaysLeft} dia(s). Qualquer coisa olha o documento que mandei aí no Teams!`,
      `Ô pessoal, fiquem tranquilos que a Onça não passa por mim não! Ainda tenho ${state.marceloDaysLeft} dia(s) de vigia aqui em Pau Arcado.`,
      `Oh meu, tudo certinho na horta? Já conferiu o documento que mandei aí no Teams hoje? Restam ${state.marceloDaysLeft} dia(s) de contrato!`,
      `Ô pessoal! Enquanto eu vigio as vacas e ovelhas (${state.marceloDaysLeft}d), lembra de entregar as atividades da ETECAMP no prazo, viu!`,
      `Oh meu, tô de olho na mata aqui! Se a Onça aparecer eu paro ela rapidinho — afinal de contas eu paro os meninos e as onças também!`,
      `Ô pessoal, aproveita o tempo bom em Pau Arcado! Faltam ${state.marceloDaysLeft} dia(s) do meu plantão e já subi o documento novo lá no Teams.`,
    ];
    showToast("👨‍🏫", "PROFESSOR MARCELO", yardMarceloLines[Math.floor(Math.random() * yardMarceloLines.length)]);
  } else if (ctx.type === "breed_animal") {
    breedLivestock(ctx.ent);
  } else if (ctx.type === "attack_bull") {
    const hBull = typeof getHeldItem === "function" ? getHeldItem() : null;
    if (hBull && hBull.id === "escopeta") fireShotgun();
    else if (hBull && hBull.id === "bomba_caseira") throwHomemadeBomb();
    else attackBullWithHoe(ctx.ent);
  } else if (ctx.type === "collect_animal") {
    const heldA = getHeldItem();
    const aInfo = ANIMAL_TYPES[ctx.ent.animal.type];
    if (heldA && heldA.id === aInfo.breedCrop) {
      breedLivestock(ctx.ent);
    } else {
      collectAnimalProduct(ctx.ent);
    }
  } else if (ctx.type === "pet_animal") {
    const heldP = getHeldItem();
    const pInfo = ANIMAL_TYPES[ctx.ent.animal.type];
    if (heldP && heldP.id === pInfo.breedCrop) {
      breedLivestock(ctx.ent);
      return;
    }
    sfx.play("bark");
    spawnParticles(ctx.ent.mesh.position.clone().add(new THREE.Vector3(0, 0.9, 0)), 0xfacc15, 10);
    const info = ANIMAL_TYPES[ctx.ent.animal.type];
    
  } else if (ctx.type === "armor_shop") {
    openShopModal({ mode: "armor_shop" });
  } else if (ctx.type === "hoe_shop") {
    openShopModal({ mode: "hoe_shop" });
  } else if (ctx.type === "shop") {
    openShopModal();
  } else if (ctx.type === "bus_to_term") {
    takeBus402ToTerminal();
  } else if (ctx.type === "bus_to_yard") {
    takeBus402ToYard();
  } else if (ctx.type === "train_to_etec") {
    takeTrainToEtec();
  } else if (ctx.type === "train_to_jundiai") {
    takeTrainToJundiai();
  } else if (ctx.type === "train_jundiai_to_term") {
    takeTrainFromJundiaiToTerminal();
  } else if (ctx.type === "jundiai_grape_juice") {
    if (state.money < 10) {
      showToast("💸", "SEM DINHEIRO", "O Suco de Uva Niagara de Jundiaí custa R$ 10,00.");
      return;
    }
    state.money = Math.round((state.money - 10) * 100) / 100;
    state.energyTimer = Math.max(state.energyTimer, 95);
    state.insanity = THREE.MathUtils.clamp(state.insanity - 25, 0, 100);
    if (state.insanity < 100) state.isCrazy = false;
    sfx.play("buy");
    showToast("🍇", "SUCO DE UVA NIAGARA!", "Direto da Terra da Uva! -25% Insanidade + 95s Energia!");
    updateHUD();
    saveGame();
  } else if (ctx.type === "enter_mcdonalds") {
    switchLocation("mcdonalds_inside", 0, 5.2, Math.PI, 0, 0.36, 9.5);
    showToast("🍔", "McDONALD'S VILA ARENS", "Bem-vindo! Use os Totens ou o Balcão (E) para fazer seu pedido.");
  } else if (ctx.type === "exit_mcdonalds") {
    switchLocation("jundiai", -38.0, -1.5, Math.PI / 2, -0.2, 0.42, 15.0);
  } else if (ctx.type === "open_mcdonalds_menu") {
    openNpcModal("mcdonalds_crew");
  } else if (ctx.type === "jundiai_mcdonalds") {
    if (state.money < 28) {
      showToast("💸", "SEM DINHEIRO", "O Big Mac Combo no McDonald's da Vila Arens custa R$ 28,00.");
      return;
    }
    state.money = Math.round((state.money - 28) * 100) / 100;
    state.playerHp = state.maxHp;
    state.energyTimer = Math.max(state.energyTimer, 140);
    state.insanity = THREE.MathUtils.clamp(state.insanity - 32, 0, 100);
    if (state.insanity < 100) state.isCrazy = false;
    sfx.play("buy");
    showToast("🍔", "McDONALD'S VILA ARENS!", "Big Mac + Batata + Refri! Vida cheia + 140s Energia + -32% Insanidade!");
    updateHUD();
    saveGame();
  } else if (ctx.type === "jundiai_cafe") {
    if (state.money < 8) {
      showToast("💸", "SEM DINHEIRO", "O Café + Pão de Queijo da Estação Jundiaí custa R$ 8,00.");
      return;
    }
    state.money = Math.round((state.money - 8) * 100) / 100;
    state.playerHp = Math.min(state.maxHp, state.playerHp + 60);
    state.energyTimer = Math.max(state.energyTimer, 80);
    state.insanity = THREE.MathUtils.clamp(state.insanity - 18, 0, 100);
    if (state.insanity < 100) state.isCrazy = false;
    sfx.play("buy");
    showToast("☕", "CAFÉ HISTÓRICO DE JUNDIAÍ!", "+60 HP + 80s Energia + -18% Insanidade!");
    updateHUD();
    saveGame();
  } else if (ctx.type === "train_to_term") {
    takeTrainToTerminal();
  } else if (ctx.type === "talk_filipe") {
    openNpcModal("filipe");
  } else if (ctx.type === "talk_murilo") {
    openNpcModal("murilo");
    return;
  }
  if (ctx.type === "talk_gordao") {
    if (ctx.feedId && typeof feedGordao === "function") {
      feedGordao(ctx.feedId);
    } else {
      openNpcModal("gordao");
    }
  } else if (ctx.type === "talk_silvio") {
    openNpcModal("silvio");
  } else if (ctx.type === "enter_monark_house") {
    switchLocation("monark_house", 0, 3.6, Math.PI, 0, 0.38, 8.8);
    showToast("🎮", "CASA DO SOBRADO", "Monark e Mauhe estão no sofá jogando Mortal Kombat no Xbox Series X!");
  } else if (ctx.type === "exit_monark_house") {
    switchLocation("etec", -4.02, 33.1, Math.PI, 0, 0.46, 15.0);
  } else if (ctx.type === "talk_monark") {
    openNpcModal("monark");
  } else if (ctx.type === "talk_mauhe") {
    openNpcModal("mauhe");
  } else if (ctx.type === "watch_mk_xbox") {
    sfx.play("phone_tap");
    showToast("🥊", "MORTAL KOMBAT • XBOX SERIES X", "Mauhe tá spamando combo na Kitana e o Monark tá reclamando que o controle tá puxando pro lado!");
  } else if (ctx.type === "talk_francelino") {
    openNpcModal("francelino");
  } else if (ctx.type === "train_to_morato") {
    sfx.play("phone_tap");
    showToast(
      "🚆",
      "SENTIDO MORATO / BARRA FUNDA",
      "Este lado vai para Francisco Morato e Barra Funda! Suba a passarela sobre os trilhos até a Plataforma 2 para ir a Campo Limpo Paulista."
    );
  } else if (ctx.type === "enter_etec") {
    enterEtecInside(ctx.entry || "front");
  } else if (ctx.type === "exit_etec") {
    exitEtecInside(ctx.exitPoint || "front");
  } else if (ctx.type === "use_automation") {
    sfx.play("automation");
    spawnParticles(new THREE.Vector3(-24.5, 1.9, -20.75), 0x38bdf8, 18);
    if (!state.automationDoneToday) {
      state.automationDoneToday = true;
      const boosted = boostAllGrowingPlots(0.35);
      state.insanity = Math.max(0, state.insanity - 10);
      spawnFloatingText(new THREE.Vector3(-24.5, 1.8, -20.75), "🤖 CLP +35% HORTA!", "#38bdf8");
      showToast(
        "🤖",
        "SALA DE AUTOMAÇÃO ATIVADA!",
        `CLP calibrado! ${boosted} canteiro(s) avançaram +35% e irrigados • Insanidade -10%!`
      );
      updateHUD();
      saveGame();
    } else {
      showToast("🤖", "LABORATÓRIO DE AUTOMAÇÃO", "Braço robótico e esteira operando em ciclo ótimo! Volte amanhã p/ novo boost.");
    }
  } else if (ctx.type === "shoot_ball") {
    if (etecBall) {
      const bPos = etecBall.mesh.position;
      const dx = ETEC_HOOP_RIM.x - bPos.x;
      const dz = ETEC_HOOP_RIM.z - bPos.z;
      const dist = Math.hypot(dx, dz);
      const g = 18.5;
      const flightT = THREE.MathUtils.clamp(0.68 + dist * 0.042, 0.72, 1.24);
      player.facingYaw = Math.atan2(dx, dz);
      etecBall.vx = dx / flightT;
      etecBall.vz = dz / flightT;
      etecBall.vy = (ETEC_HOOP_RIM.y - bPos.y + 0.5 * g * flightT * flightT) / flightT;
      state.swingTimer = 0.24;
      sfx.play("dig");
      spawnParticles(bPos.clone(), 0xf97316, 10);
    }
  } else if (ctx.type === "stove") {
    openCookModal();
  } else if (ctx.type === "pickup_extinguisher") {
    pickupCorridorExtinguisher(ctx.extIdx);
  } else if (ctx.type === "spray_lab15_fire") {
    sprayFireExtinguisher();
  } else if (ctx.type === "chem_bench") {
    if (blockAfterWorkHours()) return;
    if (state.npkDoneToday) {
      showToast("🧪", "LABORATÓRIO DE QUÍMICA", "A síntese NPK já foi feita hoje! Volte amanhã.");
      return;
    }
    state.npkDoneToday = true;
    const boosted = boostAllGrowingPlots(0.45);
    sfx.play("upgrade");
    spawnParticles(CHEM_BENCH_POS.clone().add(new THREE.Vector3(0, 1.5, 0)), 0x38bdf8, 18);
    showToast(
      "🧪",
      "SÍNTESE NPK NO LAB DE QUÍMICA!",
      `Reação química perfeita! ${boosted} canteiro(s) em Pau Arcado avançaram +45%!`
    );
    saveGame();
  } else if (ctx.type === "refeitorio_merenda") {
    const nowMs = performance.now();
    if (nowMs < refeitorioGrabCd) return;
    const menu = getTodayRefeitorioMenu(state.day);
    if (menu.closed || !menu.items.length) {
      sfx.play("error");
      showToast("🔒", "REFEITÓRIO FECHADO", "A escola e o refeitório funcionam de Segunda a Sexta!");
      return;
    }
    if ((state.merendaTakenToday || 0) >= 2) {
      sfx.play("error");
      showToast("🍽️", "MERENDA ESGOTADA HOJE", "A tia da merenda só libera 2 porções por dia! Volte amanhã.");
      return;
    }
    for (let i = 0; i < menu.items.length; i++) {
      if (!canAddItemToInventory(menu.items[i], 1)) {
        sfx.play("error");
        showToast("🎒", "MOCHILA LOTADA!", "Libere espaço no Inventário (I) para pegar a merenda!");
        return;
      }
    }
    refeitorioGrabCd = nowMs + 850;
    state.merendaTakenToday = (state.merendaTakenToday || 0) + 1;
    menu.items.forEach((id) => addItemToInventory(id, 1));
    equipItemToHotbar(menu.items[0]);
    state.swingTimer = 0.24;
    sfx.play("harvest");
    spawnParticles(ETEC_REFEITORIO_POS.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xfacc15, 14);
    spawnFloatingText(ETEC_REFEITORIO_POS, `🍽️ Pegou Merenda!`, "#facc15");
    updateHUD();
    saveGame();
  } else if (ctx.type === "drink_fountain") {
    const fPos = ctx.pos || ETEC_FOUNTAIN_L_POS;
    state.playerHp = Math.min(state.maxHp, state.playerHp + 15);
    state.insanity = Math.max(0, state.insanity - 5);
    state.isCrazy = state.insanity >= 100;
    state.energyTimer = Math.max(state.energyTimer || 0, 20);
    sfx.play("water");
    spawnParticles(fPos.clone().add(new THREE.Vector3(0, 1.15, -0.15)), 0x38bdf8, 16);
    spawnFloatingText(fPos, "💧 +15 HP • -5% Insanidade", "#38bdf8");
    updateHUD();
    saveGame();
  } else if (ctx.type === "nurse_care") {
    state.playerHp = state.maxHp;
    state.insanity = Math.max(0, state.insanity - 5);
    state.isCrazy = state.insanity >= 100;
    sfx.play("upgrade");
    spawnParticles(NURSE_BED_POS.clone().add(new THREE.Vector3(0, 1.1, 0)), 0x10b981, 16);
    spawnFloatingText(NURSE_BED_POS, "🏥 Vida Cheia!", "#4ade80");
    updateHUD();
    saveGame();
  } else if (ctx.type === "pastel") {
    if (state.money < 24) {
      sfx.play("error");
      showToast("💸", "SEM TROCO", "Precisa de R$ 24,00 para o Pastel + Caldo de Cana!");
      return;
    }
    state.money -= 24;
    state.energyTimer = 90;
    sfx.play("upgrade");
    
    updateHUD();
    saveGame();
  } else if (ctx.type === "station_shop") {
    openStationShopModal();
  } else if (ctx.type === "npc_knocked") {
    const hrsLeft = Math.max(1, Math.ceil((state.knockedNpcs[ctx.npcId] - getCurrentAbsMinutes()) / 60));
    sfx.play("error");
    showToast("👅", "NPC DERRUBADO!", `${ctx.npc.name} foi lambido(a) pelo Lambi Homem e fica no chão por ${hrsLeft}h!`);
  } else if (ctx.type === "term_sell") {
    openSellModal();
  } else if (ctx.type === "npc") {
    openNpcModal(ctx.npcId);
  } else if (ctx.type === "door") {
    enterRoom();
  } else if (ctx.type === "exit_room") {
    exitRoom();
  } else if (ctx.type === "bed") {
    startSleepTransition(true);
  } else if (ctx.type === "manga") {
    sfx.play("harvest");
    showToast(
      "📚",
      "MANGÁS & PAC (TAZERCRAFT)",
      state.insanity > 0
        ? "Leu mangá! (Para descer 25% da sanidade, fique o dia inteiro longe da ETEC!)"
        : "Leu um capítulo de mangá e viu o pôster do PAC (TazerCraft)!"
    );
    updateHUD();
    saveGame();
  } else if (ctx.type === "etec") {
    sfx.play("plant");
    
  } else if (ctx.type === "coffee") {
    state.energyTimer = Math.max(state.energyTimer, 35);
    sfx.play("upgrade");
    spawnParticles(new THREE.Vector3(COFFEE_POS.x, 1.25, COFFEE_POS.z), 0xd97706, 12);
    
    updateHUD();
  } else if (ctx.type === "toilet") {
    sfx.play("water");
    
  } else if (ctx.type === "secret_sw1") {
    state.basementStep = 1;
    sfx.play("dig");
    spawnParticles(new THREE.Vector3(7.55, 0.72, -7.85), 0xf97316, 10);
    showToast("⚙️", "*CLIQUE METÁLICO*", "Você apertou um pino oculto atrás da geladeira... Um barulho estranho ecoou no encanamento do banheiro!");
    saveGame();
  } else if (ctx.type === "secret_sw2") {
    state.basementStep = 2;
    state.basementUnlocked = true;
    if (secretTrapdoorMesh) secretTrapdoorMesh.visible = true;
    sfx.play("upgrade");
    spawnParticles(new THREE.Vector3(9.1, 0.35, 7.1), 0x38bdf8, 18);
    showToast("🔧", "*ESTRONDOS SOB O PISO*", "O registro do ralo girou! Algo pesado deslizou no assoalho do quarto, atrás da cama...");
    saveGame();
  } else if (ctx.type === "secret_hatch") {
    enterBasement();
  } else if (ctx.type === "exit_basement") {
    exitBasement();
  } else if (ctx.type === "macho_clone" && ctx.clone) {
    state.machoSkin = ctx.clone.id;
    state.activeTitle = "Estudante ETEC";
    applyMachoSkin(ctx.clone.id);
    syncPlayerTitleSkin();
    sfx.play("upgrade");
    spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.6, 0)), ctx.clone.shirt, 20);
    showToast("🌀", `${ctx.clone.name.toUpperCase()} (${ctx.clone.sub})`, `"${ctx.clone.quote}" • Roupa equipada!`);
    updateHUD();
    saveGame();
  } else if (ctx.type === "horse_barn") {
    openShopModal({ mode: "horse_barn" });
    return null;
  } else if (ctx.type === "mount_horse_prompt") {
    mountHorse(ctx.horseId);
    return null;
  } else if (ctx.type === "mount_alligator_prompt") {
    mountTamedAlligator();
    return null;
  } else if (ctx.type === "buy_land_structure") {
    openShopModal({ mode: "structure_buy", structureId: ctx.structureId });
    return null;
  } else if (ctx.type === "use_structure") {
    openShopModal({ mode: ctx.structureId });
    return null;
  } else if (ctx.type === "use_fishing_deck") {
    castFishingLineAtLake();
    return null;
  } else if (ctx.type === "locked_land") {
    openShopModal({ mode: "land", landId: ctx.landId });
    return null;
  } else if (ctx.type === "plot" || ctx.type === "locked_plot") {
    return interactWithPlot(ctx.plot);
  }
  return null;
}

function advanceToNextDay() {
  const wasAtEtecToday = state.visitedEtecToday || state.location === "etec" || state.location === "etec_inside";
  const prevInsanity = state.insanity;

  state.day += 1;
  state.dayMinutes = 6.5 * 60;
  state.fishCaughtToday = 0;
  if (state.lab15Fire) {
    state.lab15Fire.active = false;
    state.lab15Fire.completedToday = false;
    state.lab15Fire.intensity = 0;
    state.lab15Fire.luciaPhase = "idle";
    state.lab15Fire.cardGiven = false;
  }
  if (typeof lab15FireGroup !== "undefined" && lab15FireGroup) lab15FireGroup.visible = false;
  if (typeof luciaEntity !== "undefined" && luciaEntity) luciaEntity.mesh.visible = false;
  resetCorridorExtinguishers();
  if (state.landLevel >= 2 && state.landStructures && state.landStructures.feirinha) {
    const dailyFeirinha = 180 + (state.reputation || 1) * 45;
    state.feirinhaCash = Math.round(((state.feirinhaCash || 0) + dailyFeirinha) * 100) / 100;
  }
  state.workEndNotifiedToday = false;
  state.isRainy = Math.random() < 0.35;
  state.playerHp = state.maxHp;
  state.jaguar.active = false;
  state.jaguar.hp = state.jaguar.maxHp;
  state.jaguar.spawnCooldown = 25 + Math.random() * 30;
  state.jaguar.rolledDay = state.day;
  state.jaguar.willAttackToday = Math.random() < 0.25;
  state.jaguar.attackedToday = false;
  state.jaguarDefeated = false;
  state.alligatorDefeated = false;
  state.alligatorDownTimer = 0;
  state.jaguarDownTimer = 0;
  if (jaguarEntity) {
    jaguarEntity.mesh.visible = false;
    jaguarEntity.mesh.rotation.z = 0;
    jaguarEntity.mesh.position.y = 0;
  }
  state.tamedJaguarHp = state.tamedJaguarMaxHp || 120;
  state.tamedJaguarDown = false;
  state.tamedJaguarRecoverTimer = 0;
  state.ridingJaguar = false;
  if (tamedJaguarEntity) {
    tamedJaguarEntity.mesh.rotation.z = 0;
    tamedJaguarEntity.mesh.position.y = 0;
  }
  state.maluquinho.active = false;
  state.maluquinho.announced = false;
  if (maluquinhoEntity) maluquinhoEntity.mesh.visible = false;
  if (typeof resetDogOrelha === "function") resetDogOrelha();
  if (typeof resetAlligator === "function") resetAlligator();

  // Animais crescem, recuperam lã e produção diária
  let needAnimalRebuild = false;
  if (state.animals && state.animals.length > 0) {
    state.animals.forEach((a) => {
      if (a.alive) {
        if (a.isBaby) needAnimalRebuild = true;
        a.hasProduct = !(ANIMAL_TYPES[a.type] && ANIMAL_TYPES[a.type].noPassiveProduct);
        a.sheared = false;
        a.isBaby = false;
        a.inLove = false;
      }
    });
    if (needAnimalRebuild) {
      rebuildLivestockMeshes();
    } else if (typeof livestockEntities !== "undefined" && livestockEntities) {
      livestockEntities.forEach((ent) => {
        if (ent.readyHalo) ent.readyHalo.visible = true;
        if (ent.woolGroup) ent.woolGroup.visible = true;
        ent.mesh.scale.setScalar(1);
      });
    }
  }

  // Maldição do Lambi Homem expira após o dia seguinte à transformação; NPCs lambidos acordam após 24h
  if (state.isLambiHomem && state.day > (state.lambiUntilDay || 0)) {
    state.isLambiHomem = false;
    showToast("👕", "FIM DO LAMBI HOMEM", "Alyffer vestiu a camisa e voltou ao normal! Cuidado com 22:00 a cada 7 dias.");
  }
  if (state.knockedNpcs) {
    const curAbs = getCurrentAbsMinutes();
    Object.keys(state.knockedNpcs).forEach((id) => {
      if (state.knockedNpcs[id] <= curAbs) delete state.knockedNpcs[id];
    });
  }

  // Contrato do Marcelo Segurança
  if (state.marceloHired) {
    state.marceloDaysLeft = (state.marceloDaysLeft || 1) - 1;
    if (state.marceloDaysLeft <= 0) {
      state.marceloHired = false;
      state.marceloDaysLeft = 0;
      if (marceloYardEntity) marceloYardEntity.mesh.visible = false;
      showToast("🛡️", "CONTRATO DO MARCELO", "O contrato do Marcelo segurança terminou! Renove na ETECAMP.");
    }
  }
  if (maluquinhoEntity) maluquinhoEntity.mesh.visible = false;

  // Para a sanidade descer ele precisa ficar sem ir para a ETEC (cada dia longe reduz 25%)
  if (!wasAtEtecToday && state.insanity > 0) {
    state.insanity = Math.max(0, state.insanity - 25);
  }
  state.isCrazy = state.insanity >= 100;
  state.visitedEtecToday = false;

  // Se dormiu fora do sítio (ex: menu de pausa), acorda no quintal de Pau Arcado
  if (state.location !== "yard" && state.location !== "room") {
    state.location = "yard";
    player.pos.set(0, 0, -11.5);
    player.facingYaw = 0;
    state.camYaw = state.firstPerson ? Math.PI : 0.2;
    state.camPitch = 0.48;
    state.fpPitch = 0;
    state.camDist = 16.5;
    playerMesh.position.copy(player.pos);
    playerMesh.rotation.y = player.facingYaw;
  }

  state.npkDoneToday = false;
  state.automationDoneToday = false;
  state.goalScoredToday = false;
  state.merendaTakenToday = 0;
  state.chickenLove = 0;
  syncChickensToCount(state.chickenCount, 0);
  state.coopEggs = Math.min(6, Math.max(2, state.chickenCount - 1 + Math.floor(Math.random() * 2)));
  if (state.phone) {
    state.phone.postedFakeToday = false;
    state.phone.postedInstaToday = false;
    state.phone.unread = Math.min(9, (state.phone.unread || 0) + 1);
  }

  plots.forEach((p) => {
    if (p.unlocked && p.stage === "growing") {
      p.growth = Math.min(1, p.growth + (p.fertilized ? 0.36 : 0.22));
      p.waterTimer = Math.max(p.waterTimer, state.isRainy || state.upgrades.autoWaterLevel >= 1 ? 20 : 10);
      if (p.growth >= 1) p.stage = "ready";
      refreshPlotAppearance(p);
    }
  });
  setActiveSceneVisibility();
  rollDailyMarket();
  generateCityOrders();
  if (typeof generateDailyGoals === "function") generateDailyGoals();
  if (typeof syncRefeitorioMenuVisual === "function") syncRefeitorioMenuVisual();
  sfx.play("sleep");
  const hotCrop = CROPS[state.hotCropId];
  const cal = getCalendarInfo(state.day);
  const dateLabel = `${cal.weekdayShort}, ${String(cal.dayOfMonth).padStart(2, "0")}/${cal.monthShort}`;
  if (state.isRainy) {
    showDayBanner(`${dateLabel} • CHUVOSO 🌧️ • ÔNIBUS 402 PARADO! HORTA REGADA!`);
  } else {
    showDayBanner(`BOM DIA, MACHO! ${dateLabel} ☀️ • ${hotCrop.emoji} ${hotCrop.name} EM ALTA!`);
  }


  if (state.isCrazy) {
    triggerCoringaBurst(false);
  }
  updateHUD();
  saveGame();
}

// Virada completa de dia quando o jogador passa da meia-noite (24:00) acordado!
function rolloverMidnightDay() {
  state.day += 1;
  state.workEndNotifiedToday = false;
  state.visitedEtecToday = state.location === "etec" || state.location === "etec_inside";
  state.npkDoneToday = false;
  state.automationDoneToday = false;
  state.goalScoredToday = false;
  state.merendaTakenToday = 0;
  state.chickenLove = 0;
  syncChickensToCount(state.chickenCount, 0);
  state.coopEggs = Math.min(6, Math.max(2, state.chickenCount - 1 + Math.floor(Math.random() * 2)));
  state.animals.forEach((a) => {
    if (!a.alive) return;
    a.productReady = true;
    a.bredToday = false;
    a.hp = ANIMAL_TYPES[a.type] ? ANIMAL_TYPES[a.type].maxHp : a.hp;
  });
  if (state.phone) {
    state.phone.postedFakeToday = false;
    state.phone.postedInstaToday = false;
  }
  state.isRainy = Math.random() < 0.25;
  rollDailyMarket();
  generateCityOrders();
  if (typeof generateDailyGoals === "function") generateDailyGoals();
  if (typeof syncRefeitorioMenuVisual === "function") syncRefeitorioMenuVisual();

  const cal = getCalendarInfo(state.day);
  if (state.location === "etec_inside" && !isEtecOpenDay(state.day)) {
    switchLocation("etec", new THREE.Vector3(0, 0.14, 15.0), 0);
    showToast("🏫", "FIM DE SEMANA!", `Virou ${cal.weekdayFull}: a ETEC fechou as salas até segunda!`);
  }
  const dateLabel = `${cal.weekdayShort}, ${String(cal.dayOfMonth).padStart(2, "0")}/${cal.monthShort}`;
  showDayBanner(`🌙 MEIA-NOITE! NOVO DIA: ${dateLabel}`);
  updateHUD();
  saveGame();
}
