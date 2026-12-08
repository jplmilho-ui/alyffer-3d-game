// Update Day/Night Sky & Lighting (Zero-GC pre-allocated colors!)
const indoorBgColor = new THREE.Color(0x181420);
const rainySkyColor = new THREE.Color(0x526375);
const morningColor = new THREE.Color(0x9bd6ee);
const noonColor = new THREE.Color(0x7cc6f2);
const duskColor = new THREE.Color(0xe68a5c);
const nightColor = new THREE.Color(0x16213e);
const darkForestBgColor = new THREE.Color(0x040208);


// Calcula folga vertical exata p/ que NENHUM mob/NPC afunde no chão durante ragdoll ou explosão!
function getRagdollGroundOffset(rx, rz, halfH = 0.7, bodyR = 0.34) {
  const upY = Math.cos(rx || 0) * Math.cos(rz || 0);
  const sinTilt = Math.sqrt(Math.max(0, 1 - upY * upY));
  if (upY >= 0) {
    return bodyR * sinTilt;
  }
  return -upY * (halfH * 2) + bodyR * sinTilt;
}

function updateSkyAndTime(dt) {
  state.dayMinutes += dt * 4.5;
  if (state.day >= 7 && state.day % 7 === 0 && state.dayMinutes >= 22 * 60 && state.lambiTriggeredDay !== state.day) {
    activateLambiHomem();
  }
  if (state.dayMinutes >= 24 * 60) {
    state.dayMinutes -= 24 * 60;
    if (typeof rolloverMidnightDay === "function") rolloverMidnightDay();
    else {
      state.day += 1;
      state.workEndNotifiedToday = false;
    }
  }
  if (state.dayMinutes >= WORK_END_MINUTES && !state.workEndNotifiedToday) {
    state.workEndNotifiedToday = true;
    showDayBanner("🌙 19:00 — EXPEDIENTE ENCERRADO! DEPOIS DAS 19H O MACHO NÃO PODE TRABALHAR!");
    
  }
  syncBusModelsVisibility();
  if (typeof yardBusClock !== "undefined" && yardBusClock) yardBusClock.update("pauArcado");
  if (typeof termBusClock !== "undefined" && termBusClock) termBusClock.update("terminal");

  rainGroup.visible =
    gameSettings.rainEnabled &&
    state.isRainy &&
    state.location !== "room" &&
    state.location !== "etec_inside" &&
    state.location !== "basement" &&
    state.location !== "monark_house" &&
    state.location !== "mcdonalds_inside";
  if (rainGroup.visible) {
    rainGroup.position.set(player.pos.x, 0, player.pos.z);
  }

  if (state.location === "room" || state.location === "etec_inside" || state.location === "basement" || state.location === "monark_house" || state.location === "mcdonalds_inside") {
    scene.background = indoorBgColor;
    scene.fog.color.copy(indoorBgColor);
    sunLight.intensity = state.location === "basement" ? 0.35 : 0.68;
    hemiLight.intensity = state.location === "basement" ? 0.48 : 0.85;
    return;
  }

  const hour = state.dayMinutes / 60;
  const tDay = THREE.MathUtils.clamp((hour - 6) / 14, 0, 1);
  const sunArc = hour < 6 ? 0 : Math.sin(tDay * Math.PI);

  if (hour < 5) {
    skyColor.copy(nightColor);
  } else if (hour < 6) {
    skyColor.lerpColors(nightColor, morningColor, hour - 5);
  } else if (hour < 12) {
    skyColor.lerpColors(morningColor, noonColor, THREE.MathUtils.clamp((hour - 6) / 6, 0, 1));
  } else if (hour < 17.5) {
    skyColor.lerpColors(noonColor, duskColor, THREE.MathUtils.clamp((hour - 15) / 2.5, 0, 1));
  } else {
    skyColor.lerpColors(duskColor, nightColor, THREE.MathUtils.clamp((hour - 17.5) / 2.5, 0, 1));
  }

  if (state.isRainy) {
    skyColor.lerp(rainySkyColor, 0.72);
  }

  scene.background = skyColor;
  scene.fog.color.copy(skyColor);

  sunLight.intensity = (state.isRainy ? 0.55 : 1) * (0.3 + sunArc * 1.05);
  // Sombra acompanha o jogador (alinhada em grade de 2m p/ evitar tremor) cobrindo Pasto Oeste/Leste inteiros!
  const snapX = Math.round(player.pos.x * 0.5) * 2;
  const snapZ = Math.round(player.pos.z * 0.5) * 2;
  sunLight.target.position.set(snapX, 0, snapZ);
  sunLight.position.set(snapX + Math.cos(tDay * Math.PI) * 38, 12 + sunArc * 36, snapZ + 20);
  hemiLight.intensity = 0.35 + sunArc * 0.55;

  // Escuridão sombria dinâmica ao atravessar o desfiladeiro das montanhas e entrar na Floresta Negra!
  if (state.location === "yard") {
    const inZ = THREE.MathUtils.clamp(1.0 - Math.max(0, -8 - player.pos.z, player.pos.z - 102) / 12.0, 0, 1);
    const inX = THREE.MathUtils.clamp((-124.0 - player.pos.x) / 20.0, 0, 1);
    const darkT = inX * inZ;
    if (darkT > 0.005) {
      skyColor.lerp(darkForestBgColor, darkT * 0.97);
      scene.background = skyColor;
      scene.fog.color.copy(skyColor);
      scene.fog.near = THREE.MathUtils.lerp(55, 3.8, darkT);
      scene.fog.far = THREE.MathUtils.lerp(185, 32, darkT);
      sunLight.intensity *= (1.0 - darkT * 0.90);
      hemiLight.intensity *= (1.0 - darkT * 0.80);
    } else {
      scene.fog.near = 55;
      scene.fog.far = 185;
    }
  } else {
    scene.fog.near = 55;
    scene.fog.far = 185;
  }

  const nightFactor =
    hour < 5 ? 1 : hour < 6 ? 1 - (hour - 5) : THREE.MathUtils.clamp((hour - 17) / 2.5, 0, 1);
  porchLight.intensity = 0.2 + nightFactor * 1.6;
  windowMat.emissiveIntensity = 0.2 + nightFactor * 0.9;
  lanternMat.emissiveIntensity = 0.35 + nightFactor * 1.0;

  fireflies.forEach((f) => {
    f.mesh.material.opacity = state.isRainy
      ? 0
      : nightFactor * (0.45 + 0.45 * Math.sin(state.animTime * 4 + f.phase));
    f.mesh.position.x = f.base.x + Math.sin(state.animTime * 0.9 + f.phase) * 0.9;
    f.mesh.position.y = f.base.y + Math.sin(state.animTime * 1.4 + f.phase) * 0.35;
  });
}

// Main Game Loop Update
let hudTickAccum = 0;
let lastCtxSignature = "";
const headProjVec = new THREE.Vector3();
const CONTEXT_ICONS = {
  fight_jaguar: "⛏️",
  fight_alligator: "🐊",
  well: "💧",
  coop: "🥚",
  chest: "🧰",
  dog: "🐕",
  shop: "🛒",
  bus_to_term: "🚌",
  bus_to_yard: "🚌",
  train_to_etec: "🚆",
  train_to_term: "🚆",
  enter_etec: "🏫",
  exit_etec: "🚪",
  use_automation: "🤖",
  shoot_ball: "🏀",
  stove: "🍳",
  chem_bench: "🧪",
  nurse_care: "🏥",
  refeitorio_merenda: "🍽️",
  drink_fountain: "💧",
  pastel: "🥟",
  station_shop: "🚉",
  term_sell: "💰",
  npc: "💬",
  npc_knocked: "👅",
  door: "🏠",
  exit_room: "🚪",
  bed: "🛏️",
  manga: "📚",
  etec: "🎒",
  tame_jaguar: "❤️",
  tamed_jaguar_idle: "🐆",
  tamed_jaguar_down: "💤",
  mounted_jaguar: "🚉",
  talk_marcelo_yard: "👨‍🏫",
  talk_jessy: "🧮",
  collect_animal: "🥛",
  pet_animal: "🐄",
  coffee: "☕",
  toilet: "🚽",
  secret_sw1: "⚙️",
  secret_sw2: "🔧",
  secret_hatch: "🪜",
  exit_basement: "🪜",
  macho_clone: "🌀",
};

let airfryerHintCd = 0;
let footstepAccum = 0;
const _moveInputVec = new THREE.Vector2();
const _worldMoveVec = new THREE.Vector3();

function updateGame(dt) {
  state.animTime += dt;
  if (state.energyTimer > 0) {
    state.energyTimer = Math.max(0, state.energyTimer - dt);
  }
  if (state.vaselinaTimer > 0) {
    state.vaselinaTimer = Math.max(0, state.vaselinaTimer - dt);
  }
  if (airfryerHintCd > 0) {
    airfryerHintCd = Math.max(0, airfryerHintCd - dt);
  }
  if (state.location === "etec" || state.location === "etec_inside") {
    state.visitedEtecToday = true;
  }
  updateSkyAndTime(dt);

  if (keys["KeyQ"]) state.camYaw += 2.0 * dt;
  if (keys["KeyC"]) state.camYaw -= 2.0 * dt;
  if (
    state.firstPerson &&
    document.pointerLockElement !== renderer.domElement &&
    typeof fpEdgeTurnDir === "number" &&
    fpEdgeTurnDir !== 0
  ) {
    state.camYaw -= fpEdgeTurnDir * 2.2 * (gameSettings.sensitivity || 1.0) * dt;
  }

  let moveX = 0;
  let moveZ = 0;
  if (keys["KeyW"] || keys["ArrowUp"]) moveZ -= 1;
  if (keys["KeyS"] || keys["ArrowDown"]) moveZ += 1;
  if (keys["KeyA"] || keys["ArrowLeft"]) moveX -= 1;
  if (keys["KeyD"] || keys["ArrowRight"]) moveX += 1;

  const hasKb = moveX !== 0 || moveZ !== 0;
  if (!hasKb && joyVec.lengthSq() > 0) {
    moveX = joyVec.x;
    moveZ = joyVec.y;
  }

  _moveInputVec.set(moveX, moveZ);
  const inputLen = _moveInputVec.length();
  const isAirfryerStatic = state.activeTitle === "Airfryer";
  if (isAirfryerStatic && inputLen > 0.01 && airfryerHintCd <= 0) {
    airfryerHintCd = 4.5;
    showToast("🍟", "MODO AIRFRYER PARADA!", "Com o título Airfryer você fica parado! Clique no título ou aperte G para trocar.");
  }
  const inLakeWater =
    (state.location === "yard" && player.pos.y < LAKE_WATER_Y - 0.12) ||
    (state.location === "etec" && player.pos.y < ETEC_CREEK_WATER_Y - 0.08);
  player.grounded = player.jumpOffset <= 0.05;
  const moving = !isAirfryerStatic && inputLen > 0.01;
  if (moving && player.grounded && !state.ridingJaguar && !state.flyMode) {
    footstepAccum += dt * (state.vaselinaTimer > 0 ? 1.55 : state.energyTimer > 0 ? 1.25 : 1.0);
    if (footstepAccum >= (inLakeWater ? 0.38 : 0.34)) {
      footstepAccum = 0;
      if (inLakeWater) {
        sfx.play("splash");
        const splashSurfY = state.location === "etec" ? ETEC_CREEK_WATER_Y + 0.06 : LAKE_WATER_Y + 0.06;
        spawnParticles(new THREE.Vector3(player.pos.x, splashSurfY, player.pos.z), 0xbae6fd, 5);
      } else {
        const isGrass = state.location === "yard" && player.pos.z < 36;
        sfx.play(isGrass ? "step_grass" : "step_hard");
      }
    }
  } else if (!moving) {
    footstepAccum = 0.24;
  }
  if (moving) {
    const analogScale = hasKb ? 1 : Math.min(1, inputLen);
    _moveInputVec.normalize();
    const sinY = Math.sin(state.camYaw);
    const cosY = Math.cos(state.camYaw);
    const worldMove = _worldMoveVec
      .set(
        _moveInputVec.x * cosY + _moveInputVec.y * sinY,
        0,
        -_moveInputVec.x * sinY + _moveInputVec.y * cosY
      )
      .normalize();

    const activeHoeData = HOES[state.activeHoe] || HOES.comum;
    const hoeSpeed = state.equippedTool === "hoe" ? (activeHoeData.speedBoost || 1.0) : 1.0;
    const baseSpeed = state.location === "room" || state.location === "monark_house" || state.location === "mcdonalds_inside" ? 5.2 : 7.6;
    const vaselinaBoost = state.vaselinaTimer > 0 ? 1.65 : 1.0;
    const activeHorseEnt = state.ridingHorse && state.activeHorseId && typeof horseEntities !== "undefined" ? horseEntities[state.activeHorseId] : null;
    const rideBoost = state.ridingJaguar ? 1.58 : state.ridingAlligator ? 1.48 : activeHorseEnt ? activeHorseEnt.def.speedBoost : 1.0;
    const machoSlow = state.activeTitle === "Macho" ? ((state.superMachistaTimer || 0) > 0 ? 0.84 : 0.72) : 1.0;
    const ssjSpeed = (state.superMachistaTimer || 0) > 0 ? 1.26 : 1.0;
    const boostMult = (state.isCrazy ? 1.25 : 1.0) * (state.energyTimer > 0 ? 1.32 : 1.0) * vaselinaBoost * hoeSpeed * ssjSpeed * machoSlow;
    const waterSlow = inLakeWater && !state.flyMode && !state.ridingAlligator ? 0.68 : 1.0;
    const flyBoost = state.flyMode ? 1.55 : 1.0;
    const walkSpeed = baseSpeed * boostMult * rideBoost * waterSlow * flyBoost * analogScale;

    // Sem paredes invisíveis no sítio! Limites amplos no vale; as cercas reais têm colisor pulável com Espaço!
    let minX = -330.0;
    let maxX = 82.0;
    let minZ = player.pos.x < -135 ? -8.0 : -36.0;
    let maxZ = player.pos.x < -135 ? 100.0 : 83.0;
    let activeObstacles = obstacles;

    if (state.location === "room") {
      minX = -9.4;
      maxX = 9.4;
      minZ = -7.4;
      maxZ = 7.4;
      activeObstacles = interiorObstacles;
    } else if (state.location === "basement") {
      minX = -10.4;
      maxX = 10.4;
      minZ = -8.4;
      maxZ = 8.4;
      activeObstacles = basementObstacles;
    } else if (state.location === "terminal") {
      minX = -38.0;
      maxX = 40.8;
      minZ = -26.6;
      maxZ = 24.0;
      activeObstacles = terminalObstacles;
    } else if (state.location === "etec") {
      minX = -46.5;
      maxX = 94.2;
      minZ = -28.2;
      maxZ = 76.6;
      activeObstacles = etecObstacles;
    } else if (state.location === "etec_inside") {
      minX = -19.4;
      maxX = 19.4;
      minZ = -35.3;
      maxZ = 65.3;
      activeObstacles = etecInsideObstacles;
    } else if (state.location === "pvp_arena") {
      minX = typeof PVP_ARENA_BOUNDS !== "undefined" ? PVP_ARENA_BOUNDS.minX : -21.2;
      maxX = typeof PVP_ARENA_BOUNDS !== "undefined" ? PVP_ARENA_BOUNDS.maxX : 21.2;
      minZ = typeof PVP_ARENA_BOUNDS !== "undefined" ? PVP_ARENA_BOUNDS.minZ : -21.2;
      maxZ = typeof PVP_ARENA_BOUNDS !== "undefined" ? PVP_ARENA_BOUNDS.maxZ : 21.2;
      activeObstacles = typeof pvpArenaObstacles !== "undefined" ? pvpArenaObstacles : [];
    } else if (state.location === "monark_house") {
      minX = typeof MONARK_HOUSE_BOUNDS !== "undefined" ? MONARK_HOUSE_BOUNDS.minX : -5.85;
      maxX = typeof MONARK_HOUSE_BOUNDS !== "undefined" ? MONARK_HOUSE_BOUNDS.maxX : 5.85;
      minZ = typeof MONARK_HOUSE_BOUNDS !== "undefined" ? MONARK_HOUSE_BOUNDS.minZ : -4.25;
      maxZ = typeof MONARK_HOUSE_BOUNDS !== "undefined" ? MONARK_HOUSE_BOUNDS.maxZ : 4.35;
      activeObstacles = typeof monarkHouseObstacles !== "undefined" ? monarkHouseObstacles : [];
    } else if (state.location === "jundiai") {
      minX = typeof JUNDIAI_BOUNDS !== "undefined" ? JUNDIAI_BOUNDS.minX : -66.0;
      maxX = typeof JUNDIAI_BOUNDS !== "undefined" ? JUNDIAI_BOUNDS.maxX : 30.0;
      minZ = typeof JUNDIAI_BOUNDS !== "undefined" ? JUNDIAI_BOUNDS.minZ : -42.0;
      maxZ = typeof JUNDIAI_BOUNDS !== "undefined" ? JUNDIAI_BOUNDS.maxZ : 42.0;
      activeObstacles = typeof jundiaiObstacles !== "undefined" ? jundiaiObstacles : [];
    } else if (state.location === "mcdonalds_inside") {
      minX = typeof MCDONALDS_INSIDE_BOUNDS !== "undefined" ? MCDONALDS_INSIDE_BOUNDS.minX : -7.35;
      maxX = typeof MCDONALDS_INSIDE_BOUNDS !== "undefined" ? MCDONALDS_INSIDE_BOUNDS.maxX : 7.35;
      minZ = typeof MCDONALDS_INSIDE_BOUNDS !== "undefined" ? MCDONALDS_INSIDE_BOUNDS.minZ : -2.9;
      maxZ = typeof MCDONALDS_INSIDE_BOUNDS !== "undefined" ? MCDONALDS_INSIDE_BOUNDS.maxZ : 6.35;
      activeObstacles = typeof mcdonaldsInsideObstacles !== "undefined" ? mcdonaldsInsideObstacles : [];
    }

    const totalMoveX = worldMove.x * walkSpeed * dt;
    const totalMoveZ = worldMove.z * walkSpeed * dt;
    const moveSteps = Math.hypot(totalMoveX, totalMoveZ) > 0.22 ? 2 : 1;
    const prevWorldY = player.pos.y;
    const canClearFence = player.jumpOffset >= 0.42;
    let finalX = player.pos.x;
    let finalZ = player.pos.z;

    for (let ms = 0; ms < moveSteps; ms++) {
      finalX = THREE.MathUtils.clamp(finalX + totalMoveX / moveSteps, minX, maxX);
      finalZ = THREE.MathUtils.clamp(finalZ + totalMoveZ / moveSteps, minZ, maxZ);

      // 2-pass AABB obstacle push-out com suporte a `minY`/`maxY` (grades de passarela 100% sólidas!)
      for (let iter = 0; iter < 2; iter++) {
        for (const obs of activeObstacles) {
          if (obs.isActive && !obs.isActive()) continue;
          if (typeof obs.minY === "number" && prevWorldY + 1.65 < obs.minY) continue;
          if (typeof obs.maxY === "number" && prevWorldY >= obs.maxY) continue;
          if (obs.jumpable && canClearFence) continue;
          const standTol = (typeof obs.minY === "number" && obs.minY > 2.5) ? 0.16 : 0.5;
          if (typeof obs.standableTopY === "number" && prevWorldY >= obs.standableTopY - standTol) continue;
          if (state.flyMode) {
            const flyClearH =
              typeof obs.hitHeight === "number"
                ? obs.hitHeight
                : typeof obs.standableTopY === "number"
                  ? obs.standableTopY
                  : obs.jumpable
                    ? 1.35
                    : 4.8;
            if (prevWorldY >= flyClearH - 0.25) continue;
          }
          if (
            finalX + player.radius > obs.minX &&
            finalX - player.radius < obs.maxX &&
            finalZ + player.radius > obs.minZ &&
            finalZ - player.radius < obs.maxZ
          ) {
            const dLeft = Math.abs(finalX - obs.minX);
            const dRight = Math.abs(obs.maxX - finalX);
            const dTop = Math.abs(finalZ - obs.minZ);
            const dBot = Math.abs(obs.maxZ - finalZ);
            const minPen = Math.min(dLeft, dRight, dTop, dBot);
            if (minPen === dLeft) finalX = obs.minX - player.radius;
            else if (minPen === dRight) finalX = obs.maxX + player.radius;
            else if (minPen === dTop) finalZ = obs.minZ - player.radius;
            else finalZ = obs.maxZ + player.radius;
          }
        }
        finalX = THREE.MathUtils.clamp(finalX, minX, maxX);
        finalZ = THREE.MathUtils.clamp(finalZ, minZ, maxZ);
      }
    }
    player.pos.x = finalX;
    player.pos.z = finalZ;
    // Mantém altura contínua ao subir no capô/teto de um carro ou descer dele caindo suavemente!
    const movedFloorY = getFloorYAt(player.pos.x, player.pos.z);
    if (player.jumpOffset > 0 || prevWorldY > movedFloorY + 0.35) {
      player.jumpOffset = Math.max(0, prevWorldY - movedFloorY);
    }

    const targetYaw = Math.atan2(worldMove.x, worldMove.z);
    let diff = targetYaw - player.facingYaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    player.facingYaw += diff * Math.min(1, 14 * dt);
  }

  // Empurrão aéreo no jogador ao levar explosão de Bomba Caseira!
  if (player.blastTimer > 0) {
    player.blastTimer = Math.max(0, player.blastTimer - dt);
    const bMinX = state.location === "room" ? -9.4 : state.location === "monark_house" ? -5.85 : state.location === "basement" ? -10.4 : state.location === "etec_inside" ? -19.4 : state.location === "pvp_arena" ? -36.2 : state.location === "terminal" ? -38.0 : state.location === "etec" ? -46.5 : -66.0;
    const bMaxX = state.location === "room" ? 9.4 : state.location === "monark_house" ? 5.85 : state.location === "basement" ? 10.4 : state.location === "etec_inside" ? 19.4 : state.location === "pvp_arena" ? 36.2 : state.location === "terminal" ? 21.2 : state.location === "etec" ? 94.2 : 76.0;
    const bMinZ = state.location === "room" ? -7.4 : state.location === "monark_house" ? -4.25 : state.location === "basement" ? -8.4 : state.location === "etec_inside" ? -35.3 : state.location === "pvp_arena" ? -36.2 : state.location === "terminal" ? -26.6 : state.location === "etec" ? -28.2 : -36.0;
    const bMaxZ = state.location === "room" ? 7.4 : state.location === "monark_house" ? 4.35 : state.location === "basement" ? 8.4 : state.location === "etec_inside" ? 65.3 : state.location === "pvp_arena" ? 36.2 : state.location === "terminal" ? 24.0 : state.location === "etec" ? 76.6 : 64.0;
    const bObs = state.location === "room" ? interiorObstacles : state.location === "monark_house" ? (typeof monarkHouseObstacles !== "undefined" ? monarkHouseObstacles : []) : state.location === "basement" ? basementObstacles : state.location === "etec_inside" ? etecInsideObstacles : state.location === "pvp_arena" ? (typeof pvpArenaObstacles !== "undefined" ? pvpArenaObstacles : []) : state.location === "terminal" ? terminalObstacles : state.location === "etec" ? etecObstacles : obstacles;
    player.pos.x = THREE.MathUtils.clamp(player.pos.x + player.blastVx * dt, bMinX, bMaxX);
    player.pos.z = THREE.MathUtils.clamp(player.pos.z + player.blastVz * dt, bMinZ, bMaxZ);
    resolveEntityObstacles(player.pos, player.radius, bObs, null, player.pos.y);
    const bDamp = Math.pow(0.06, dt);
    player.blastVx *= bDamp;
    player.blastVz *= bDamp;
    if (player.blastTimer <= 0) {
      player.blastVx = 0;
      player.blastVz = 0;
    }
  }

  // Física vertical: Modo Voar (/fly — PC e Celular!) ou Pulo normal
  const curFloorNow = getFloorYAt(player.pos.x, player.pos.z);
  if (isAirfryerStatic) {
    player.vy = 0;
    player.jumpOffset = 0;
  } else if (state.flyMode) {
    const flyUp = !!(keys["Space"] || (typeof touchFlyUpHeld !== "undefined" && touchFlyUpHeld));
    const flyDown = !!(
      keys["ShiftLeft"] ||
      keys["ShiftRight"] ||
      keys["ControlLeft"] ||
      keys["ControlRight"] ||
      keys["KeyC"] ||
      (typeof touchFlyDownHeld !== "undefined" && touchFlyDownHeld)
    );
    const flyVertSpd = 10.5;
    const isIndoorFly = state.location === "room" || state.location === "basement" || state.location === "etec_inside" || state.location === "monark_house" || state.location === "mcdonalds_inside";
    const maxFlyOff = isIndoorFly ? 2.15 : 42.0;
    player.vy = 0;
    if (flyUp) player.jumpOffset = Math.min(maxFlyOff, player.jumpOffset + flyVertSpd * dt);
    if (flyDown) player.jumpOffset = Math.max(0, player.jumpOffset - flyVertSpd * dt);
    if (player.jumpOffset > 0.25 && Math.random() < (moving || flyUp ? 0.32 : 0.12)) {
      spawnParticles(new THREE.Vector3(player.pos.x, curFloorNow + player.jumpOffset + 0.15, player.pos.z), 0x7dd3fc, 1);
    }
  } else if (player.jumpOffset > 0 || player.vy !== 0) {
    player.vy -= 24.0 * dt;
    player.jumpOffset += player.vy * dt;
    if (player.jumpOffset <= 0) {
      player.jumpOffset = 0;
      player.vy = 0;
    }
  }
  // Colisão vertical de teto (impede atravessar tetos/coberturas por baixo ao pular ou voar!)
  const prevFootY = player.pos.y;
  let desiredFootY = curFloorNow + player.jumpOffset;
  const ceilObsList =
    state.location === "etec"
      ? etecObstacles
      : state.location === "terminal"
        ? terminalObstacles
        : state.location === "jundiai"
          ? (typeof jundiaiObstacles !== "undefined" ? jundiaiObstacles : [])
          : null;
  if (ceilObsList && desiredFootY > prevFootY) {
    const playerH = 1.72;
    for (let ci = 0; ci < ceilObsList.length; ci++) {
      const o = ceilObsList[ci];
      if (typeof o.minY !== "number" || o.minY <= 2.5 || typeof o.maxY !== "number") continue;
      if (
        player.pos.x + player.radius > o.minX &&
        player.pos.x - player.radius < o.maxX &&
        player.pos.z + player.radius > o.minZ &&
        player.pos.z - player.radius < o.maxZ
      ) {
        if (prevFootY + playerH <= o.minY + 0.14 && desiredFootY + playerH > o.minY) {
          desiredFootY = Math.max(curFloorNow, o.minY - playerH);
          player.jumpOffset = Math.max(0, desiredFootY - curFloorNow);
          if (player.vy > 0) player.vy = 0;
        }
      }
    }
  }
  player.pos.y = desiredFootY;
  player.grounded = player.jumpOffset <= 0.05;

  // Animate Macho Character & Title Skins
  if (state.firstPerson) {
    player.facingYaw = state.camYaw + Math.PI;
  }
  const isMountedAny = !!(state.ridingJaguar || state.ridingHorse || state.ridingAlligator);
  const rideYOffset = state.ridingHorse ? 0.92 : state.ridingJaguar ? 0.37 : state.ridingAlligator ? 0.28 : 0;
  const rideGallop = isMountedAny && moving ? Math.sin(state.animTime * 14) * 0.68 : 0;
  const rideBounce = isMountedAny
    ? (moving ? Math.abs(rideGallop) * 0.06 : Math.sin(state.animTime * 2.4) * 0.015)
    : 0;
  const rideBackDist = state.ridingHorse ? -0.06 : state.ridingJaguar ? -0.13 : 0;
  const seatOffX = rideBackDist ? Math.sin(player.facingYaw) * rideBackDist : 0;
  const seatOffZ = rideBackDist ? Math.cos(player.facingYaw) * rideBackDist : 0;

  playerMesh.position.set(player.pos.x + seatOffX, player.pos.y + rideYOffset + rideBounce, player.pos.z + seatOffZ);
  playerMesh.rotation.y = player.facingYaw;
  playerMesh.rotation.z = state.isCrazy && !isAirfryerStatic ? Math.sin(state.animTime * 11) * 0.08 : 0;

  if (state.ridingHorse && state.activeHorseId && typeof horseEntities !== "undefined" && horseEntities[state.activeHorseId]) {
    const hEnt = horseEntities[state.activeHorseId];
    hEnt.mesh.visible = state.location === "yard";
    hEnt.mesh.position.set(player.pos.x, player.pos.y + rideBounce, player.pos.z);
    hEnt.mesh.rotation.y = player.facingYaw;
    hEnt.mesh.rotation.x = moving ? Math.cos(state.animTime * 14) * 0.05 : 0;
    if (hEnt.legs && hEnt.legs.length === 4) {
      hEnt.legs[0].rotation.x = rideGallop;
      hEnt.legs[3].rotation.x = rideGallop;
      hEnt.legs[1].rotation.x = -rideGallop;
      hEnt.legs[2].rotation.x = -rideGallop;
    }
    if (hEnt.tail) hEnt.tail.rotation.y = Math.sin(state.animTime * (moving ? 12 : 4)) * (moving ? 0.32 : 0.14);
    if (hEnt.headGrp) hEnt.headGrp.rotation.x = moving ? Math.sin(state.animTime * 14) * 0.08 : Math.sin(state.animTime * 2.2) * 0.04;
  }
  if (state.location === "yard" && state.landLevel >= 1 && typeof horseEntities !== "undefined") {
    HORSE_CATALOG.forEach((h, hi) => {
      const ent = horseEntities[h.id];
      if (!ent || !ent.mesh.visible) return;
      if (state.ridingHorse && state.activeHorseId === h.id) return;
      if (ent.legs) ent.legs.forEach((lg) => (lg.rotation.x = THREE.MathUtils.lerp(lg.rotation.x, 0, 8 * dt)));
      if (ent.headGrp) {
        ent.headGrp.rotation.x = Math.sin(state.animTime * 1.8 + hi * 1.7) * 0.08;
        ent.headGrp.rotation.y = Math.sin(state.animTime * 0.9 + hi * 2.1) * 0.14;
      }
      if (ent.tail) ent.tail.rotation.y = Math.sin(state.animTime * 3.2 + hi) * 0.18;
    });
  }
  if (state.ridingAlligator && typeof tamedAlligatorEntity !== "undefined" && tamedAlligatorEntity) {
    tamedAlligatorEntity.mesh.visible = state.location === "yard";
    tamedAlligatorEntity.mesh.position.set(player.pos.x, Math.max(player.pos.y, LAKE_WATER_Y - 0.1) + rideBounce * 0.5, player.pos.z);
    tamedAlligatorEntity.mesh.rotation.set(0, player.facingYaw, 0);
  }
  if (state.ridingJaguar) {
    const mountJag = getActiveTamedJaguar();
    if (mountJag) {
      mountJag.mesh.visible = true;
      setJagTagVisible(mountJag, false);
      mountJag.mesh.position.set(player.pos.x, player.pos.y + rideBounce, player.pos.z);
      mountJag.mesh.rotation.y = player.facingYaw;
      mountJag.mesh.rotation.z = 0;
      mountJag.mesh.rotation.x = moving ? Math.cos(state.animTime * 14) * 0.045 : 0;
      if (mountJag.legs && mountJag.legs.length === 4) {
        mountJag.legs[0].rotation.x = rideGallop;
        mountJag.legs[3].rotation.x = rideGallop;
        mountJag.legs[1].rotation.x = -rideGallop;
        mountJag.legs[2].rotation.x = -rideGallop;
      }
      if (mountJag.tail) {
        mountJag.tail.rotation.y = Math.sin(state.animTime * (moving ? 12 : 4)) * (moving ? 0.34 : 0.16);
      }
    }
  }

  const {
    leftEye,
    rightEye,
    normalFaceGroup,
    crazyFaceGroup,
    leftCrazyEye,
    rightCrazyEye,
    lPupil,
    rPupil,
    tongueGroup,
    torsoMesh,
    skinMat,
    shirtMat,
    chestDetail,
    hatBrim,
    hatCrown,
    hatBand,
    lambiHairTop,
    bareChestGroup,
    lambiEyeGroup,
    lambiTongueGroup,
  } = playerMesh.userData;
  const rig = playerMesh.userData.activeRig || playerMesh.userData;
  const lambi = !!state.isLambiHomem;

  // Skin do Lambi Homem (sem camisa, sem chapéu, olhos vermelhos, língua gigante até o joelho!)
  if (torsoMesh && skinMat && shirtMat) torsoMesh.material = lambi ? skinMat : shirtMat;
  if (chestDetail) chestDetail.visible = !lambi;
  if (bareChestGroup) bareChestGroup.visible = lambi;
  const wearingHelmet = !!(state.armor && state.armor.head);
  if (hatBrim) hatBrim.visible = !lambi && !wearingHelmet;
  if (hatCrown) hatCrown.visible = !lambi && !wearingHelmet;
  if (hatBand) hatBand.visible = !lambi && !wearingHelmet;
  if (lambiHairTop) lambiHairTop.visible = lambi;
  if (lambiEyeGroup) lambiEyeGroup.visible = lambi;
  if (lambiTongueGroup) {
    lambiTongueGroup.visible = lambi;
    if (lambi) {
      lambiTongueGroup.rotation.z = Math.sin(state.animTime * 9) * 0.14;
      lambiTongueGroup.rotation.x = 0.08 + Math.sin(state.animTime * 14) * 0.1;
    }
  }

  // Alterna rosto normal x Coringando x Lambi Homem
  if (leftEye && rightEye && crazyFaceGroup) {
    const showNormalFace = !state.isCrazy && !lambi;
    if (normalFaceGroup) normalFaceGroup.visible = showNormalFace;
    leftEye.visible = showNormalFace;
    rightEye.visible = showNormalFace;
    crazyFaceGroup.visible = state.isCrazy && !lambi;
    if (state.isCrazy && !lambi) {
      const bulge = 1.0 + Math.sin(state.animTime * 18) * 0.14;
      leftCrazyEye.scale.set(1.0, 1.0, bulge);
      rightCrazyEye.scale.set(1.0, 1.0, 2.0 - bulge);
      if (lPupil && rPupil) {
        lPupil.position.x = Math.sin(state.animTime * 23) * 0.032;
        lPupil.position.y = Math.cos(state.animTime * 19) * 0.028;
        rPupil.position.x = -Math.cos(state.animTime * 25) * 0.032;
        rPupil.position.y = Math.sin(state.animTime * 21) * 0.028;
      }
      if (tongueGroup) {
        tongueGroup.rotation.z = Math.sin(state.animTime * 16) * 0.24;
        tongueGroup.rotation.x = Math.sin(state.animTime * 22) * 0.18;
      }
    }
  }
  syncHeldToolVisibility();
  if (playerMesh.userData.heldItemGroup && playerMesh.userData.heldItemGroup.userData && playerMesh.userData.heldItemGroup.userData.extinguisherGroup) {
    const tpExt = playerMesh.userData.heldItemGroup.userData.extinguisherGroup;
    const tpJet = tpExt.userData && tpExt.userData.sprayJet;
    if (tpJet) {
      const sprayingNow = tpExt.visible && !state.firstPerson && state.extinguisherSprayTimer > 0;
      tpJet.visible = sprayingNow;
      if (sprayingNow) {
        const pulse = 0.88 + Math.sin(state.animTime * 46) * 0.16;
        tpJet.scale.set(pulse, pulse, 0.9 + Math.cos(state.animTime * 38) * 0.18);
        tpJet.rotation.z = state.animTime * 14;
      }
    }
  }

  if (state.swingTimer > 0) {
    state.swingTimer = Math.max(0, state.swingTimer - dt);
  }
  if (state.extinguisherSprayTimer > 0) {
    state.extinguisherSprayTimer = Math.max(0, state.extinguisherSprayTimer - dt);
  }
  // Segurar E, Botão de Ação (Mobile) ou Clique em 1ª pessoa com Extintor borrifa espuma contínua!
  if (state.mode === "playing" && !state.isSleeping) {
    const heldExtNow = typeof getHeldItem === "function" ? getHeldItem() : null;
    const extInputHeld = (typeof extinguisherMouseHeld !== "undefined" && extinguisherMouseHeld) || keys["KeyE"] || touchActionHeld;
    if (heldExtNow && heldExtNow.id === "extintor" && extInputHeld) {
      const ctxExt = typeof findCurrentContext === "function" ? findCurrentContext() : null;
      if (!ctxExt || ctxExt.type === "spray_lab15_fire") {
        if (typeof sprayFireExtinguisher === "function") sprayFireExtinguisher();
      }
    }
  }
  // Atualiza nuvens 3D de espuma do extintor (expandem, desaceleram e dissipam suavemente!)
  if (typeof extinguisherFoamPuffs !== "undefined" && extinguisherFoamPuffs.length > 0) {
    for (let fi = extinguisherFoamPuffs.length - 1; fi >= 0; fi--) {
      const pf = extinguisherFoamPuffs[fi];
      pf.age += dt;
      if (pf.age >= pf.life) {
        if (pf.parent && pf.mesh) pf.parent.remove(pf.mesh);
        if (pf.mesh && pf.mesh.material) pf.mesh.material.dispose();
        extinguisherFoamPuffs.splice(fi, 1);
        continue;
      }
      const t = pf.age / pf.life;
      pf.mesh.position.x += pf.vx * dt;
      pf.mesh.position.y += pf.vy * dt;
      pf.mesh.position.z += pf.vz * dt;
      const drag = Math.pow(0.14, dt);
      pf.vx *= drag;
      pf.vz *= drag;
      pf.vy = pf.vy * drag + 0.35 * dt;
      if (pf.mesh.position.y < 0.14) {
        pf.mesh.position.y = 0.14;
        pf.vy = Math.max(0, pf.vy);
      }
      pf.mesh.rotation.x += pf.spinX * dt;
      pf.mesh.rotation.y += pf.spinY * dt;
      pf.mesh.scale.setScalar(THREE.MathUtils.lerp(pf.startScale, pf.endScale, Math.sqrt(t)));
      pf.mesh.material.opacity = Math.max(0, (1 - t * t) * 0.88);
    }
  }
  if (state.shotgunRecoilTimer > 0) {
    state.shotgunRecoilTimer = Math.max(0, state.shotgunRecoilTimer - dt);
  }
  if (state.shotgunPumpTimer > 0) {
    state.shotgunPumpTimer = Math.max(0, state.shotgunPumpTimer - dt);
  }
  // Máquina de estados da recarga da Escopeta (cartucho por cartucho + pump final!)
  if (state.shotgunReloadPhase !== "idle") {
    const curHeldSg = typeof getHeldItem === "function" ? getHeldItem() : null;
    if (!curHeldSg || curHeldSg.id !== "escopeta") {
      if (typeof cancelShotgunReload === "function") cancelShotgunReload();
    } else {
      state.shotgunReloadTimer -= dt;
      if (state.shotgunReloadPhase === "loading" && state.shotgunReloadTimer <= 0) {
        if (state.shotgunMag < SHOTGUN_MAG_SIZE && state.shotgunReloadQueue > 0 && removeItemFromInventory("bala_escopeta", 1, false)) {
          state.shotgunMag += 1;
          state.shotgunReloadQueue -= 1;
          sfx.play("reload_shell");
          updateHUD();
          saveGame();
        } else {
          state.shotgunReloadQueue = 0;
        }
        if (state.shotgunReloadQueue > 0 && state.shotgunMag < SHOTGUN_MAG_SIZE && getItemCount("bala_escopeta") > 0) {
          state.shotgunReloadTimer = 0.42;
        } else {
          state.shotgunReloadPhase = "pump";
          state.shotgunReloadTimer = 0.38;
          sfx.play("pump_rack");
        }
      } else if (state.shotgunReloadPhase === "pump" && state.shotgunReloadTimer <= 0) {
        state.shotgunReloadPhase = "idle";
        state.shotgunReloadTimer = 0;
        state.shotgunReloadQueue = 0;
        updateHUD();
      }
    }
  }
  if (playerMesh.userData.tpShotgunGroup && (!rig || rig.isStatic)) {
    playerMesh.userData.tpShotgunGroup.visible = false;
  }
  if (rig && !rig.isStatic && rig.leftArm && rig.rightArm && rig.leftLeg && rig.rightLeg) {
    const { leftArm, rightArm, leftForearm, rightForearm, leftLeg, rightLeg, leftShin, rightShin, modelRoot } = rig;
    const gaitFreq = state.vaselinaTimer > 0 ? 15.8 : state.energyTimer > 0 ? 13.0 : state.isCrazy ? 14.2 : 10.6;
    const phase = state.animTime * gaitFreq;
    const stride = Math.sin(phase);
    const liftL = Math.max(0, -Math.cos(phase));
    const liftR = Math.max(0, Math.cos(phase));
    const inAir = player.jumpOffset > 0.06;

    // 1. PERNAS, JOELHOS & BALANÇO DO CORPO (nunca travam ao usar ferramenta andando!)
    if (state.ridingJaguar || state.ridingHorse || state.ridingAlligator) {
      // Pernas abertas para fora (-Z na esquerda, +Z na direita) abraçando a sela sem atravessar o corpo!
      leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, -0.52, 14 * dt);
      rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, -0.52, 14 * dt);
      leftLeg.rotation.z = THREE.MathUtils.lerp(leftLeg.rotation.z, -0.54, 14 * dt);
      rightLeg.rotation.z = THREE.MathUtils.lerp(rightLeg.rotation.z, 0.54, 14 * dt);
      if (leftShin) {
        leftShin.rotation.x = THREE.MathUtils.lerp(leftShin.rotation.x, 0.72, 14 * dt);
        leftShin.rotation.z = THREE.MathUtils.lerp(leftShin.rotation.z, 0.42, 14 * dt);
      }
      if (rightShin) {
        rightShin.rotation.x = THREE.MathUtils.lerp(rightShin.rotation.x, 0.72, 14 * dt);
        rightShin.rotation.z = THREE.MathUtils.lerp(rightShin.rotation.z, -0.42, 14 * dt);
      }
      if (modelRoot) {
        modelRoot.position.y = THREE.MathUtils.lerp(modelRoot.position.y, 0, 14 * dt);
        modelRoot.rotation.x = THREE.MathUtils.lerp(modelRoot.rotation.x, moving ? 0.14 : 0.06, 10 * dt);
      }
    } else if (inAir) {
      leftLeg.rotation.z = THREE.MathUtils.lerp(leftLeg.rotation.z, 0, 14 * dt);
      rightLeg.rotation.z = THREE.MathUtils.lerp(rightLeg.rotation.z, 0, 14 * dt);
      leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, 0.38, 14 * dt);
      rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, -0.32, 14 * dt);
      if (leftShin) {
        leftShin.rotation.x = THREE.MathUtils.lerp(leftShin.rotation.x, 0.56, 14 * dt);
        leftShin.rotation.z = THREE.MathUtils.lerp(leftShin.rotation.z, 0, 14 * dt);
      }
      if (rightShin) {
        rightShin.rotation.x = THREE.MathUtils.lerp(rightShin.rotation.x, 0.44, 14 * dt);
        rightShin.rotation.z = THREE.MathUtils.lerp(rightShin.rotation.z, 0, 14 * dt);
      }
      if (modelRoot) {
        const flyHoverY = state.flyMode ? Math.sin(state.animTime * 4.5) * 0.08 : 0;
        const flyLeanX = state.flyMode ? (moving ? 0.28 : 0.08) : 0.06;
        modelRoot.position.y = THREE.MathUtils.lerp(modelRoot.position.y, flyHoverY, 10 * dt);
        modelRoot.rotation.x = THREE.MathUtils.lerp(modelRoot.rotation.x, flyLeanX, 10 * dt);
      }
    } else if (moving) {
      leftLeg.rotation.z = THREE.MathUtils.lerp(leftLeg.rotation.z, 0, 14 * dt);
      rightLeg.rotation.z = THREE.MathUtils.lerp(rightLeg.rotation.z, 0, 14 * dt);
      const legAmp = state.vaselinaTimer > 0 ? 0.78 : state.isCrazy ? 0.82 : 0.66;
      leftLeg.rotation.x = -stride * legAmp;
      rightLeg.rotation.x = stride * legAmp;
      if (leftShin) {
        leftShin.rotation.x = liftL * 0.62 + 0.05;
        leftShin.rotation.z = THREE.MathUtils.lerp(leftShin.rotation.z, 0, 14 * dt);
      }
      if (rightShin) {
        rightShin.rotation.x = liftR * 0.62 + 0.05;
        rightShin.rotation.z = THREE.MathUtils.lerp(rightShin.rotation.z, 0, 14 * dt);
      }
      if (modelRoot) {
        modelRoot.position.y = Math.abs(stride) * (state.vaselinaTimer > 0 ? 0.085 : 0.062);
        const targetLean = state.vaselinaTimer > 0 ? 0.14 : state.energyTimer > 0 ? 0.09 : 0.065;
        modelRoot.rotation.x = THREE.MathUtils.lerp(modelRoot.rotation.x, targetLean, 10 * dt);
      }
    } else {
      leftLeg.rotation.z = THREE.MathUtils.lerp(leftLeg.rotation.z, 0, 14 * dt);
      rightLeg.rotation.z = THREE.MathUtils.lerp(rightLeg.rotation.z, 0, 14 * dt);
      const idleLeg = state.isCrazy ? Math.sin(state.animTime * 9.5) * 0.14 : 0;
      leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, idleLeg, 11 * dt);
      rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, -idleLeg, 11 * dt);
      if (leftShin) {
        leftShin.rotation.x = THREE.MathUtils.lerp(leftShin.rotation.x, state.isCrazy ? 0.12 : 0, 11 * dt);
        leftShin.rotation.z = THREE.MathUtils.lerp(leftShin.rotation.z, 0, 14 * dt);
      }
      if (rightShin) {
        rightShin.rotation.x = THREE.MathUtils.lerp(rightShin.rotation.x, state.isCrazy ? 0.12 : 0, 11 * dt);
        rightShin.rotation.z = THREE.MathUtils.lerp(rightShin.rotation.z, 0, 14 * dt);
      }
      if (modelRoot) {
        modelRoot.position.y = Math.sin(state.animTime * 2.4) * 0.015;
        modelRoot.rotation.x = THREE.MathUtils.lerp(modelRoot.rotation.x, 0, 10 * dt);
      }
    }

    // 2. BRAÇOS, COTOVELOS & GOLPE DE FERRAMENTA (independentes das pernas!)
    const heldNowAnim = typeof getHeldItem === "function" ? getHeldItem() : null;
    const holdingTwoHandGun = !!(heldNowAnim && heldNowAnim.id === "escopeta");
    if (!holdingTwoHandGun) {
      rightArm.rotation.y = THREE.MathUtils.lerp(rightArm.rotation.y, 0, 14 * dt);
      leftArm.rotation.y = THREE.MathUtils.lerp(leftArm.rotation.y, 0, 14 * dt);
    }

    const tpSg = playerMesh.userData.tpShotgunGroup;
    if (tpSg) tpSg.visible = holdingTwoHandGun && !isAirfryerStatic;

    if (holdingTwoHandGun) {
      // SEGURANDO ESCOPETA COM AS DUAS MÃOS EM 3ª PESSOA (cinemática exata: mão direita na coronha, mão esquerda na telha, cano reto +Z!)
      const bobY = modelRoot ? modelRoot.position.y : 0;
      const swayY = moving ? Math.sin(state.animTime * 10.0) * 0.018 : Math.sin(state.animTime * 2.4) * 0.008;
      const skinGunY =
        !state.isLambiHomem && state.activeTitle === "Macho"
          ? 1.62
          : !state.isLambiHomem && state.activeTitle === "PAC"
            ? 1.56
            : !state.isLambiHomem && state.activeTitle === "Homem Guloso"
              ? 1.44
              : 1.48;
      const skinGunZ = !state.isLambiHomem && state.activeTitle === "Macho" ? 0.58 : !state.isLambiHomem && state.activeTitle === "Homem Guloso" ? 0.62 : 0.48;
      const k = Math.min(1, 20 * dt);
      let pumpSlide = 0;

      if (state.shotgunReloadPhase === "loading") {
        // Recarga cartucho por cartucho: escopeta inclina levemente, mão esquerda desce ao cinto e empurra cartucho na abertura inferior!
        const p = 1 - THREE.MathUtils.clamp(state.shotgunReloadTimer / 0.42, 0, 1);
        const push = Math.sin(p * Math.PI);

        rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, -1.05, k);
        rightArm.rotation.y = THREE.MathUtils.lerp(rightArm.rotation.y, -1.05, k);
        rightArm.rotation.z = THREE.MathUtils.lerp(rightArm.rotation.z, -0.50, k);
        if (rightForearm) rightForearm.rotation.x = THREE.MathUtils.lerp(rightForearm.rotation.x, -1.18, k);

        leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, THREE.MathUtils.lerp(-0.42, -1.14, push), k);
        leftArm.rotation.y = THREE.MathUtils.lerp(leftArm.rotation.y, THREE.MathUtils.lerp(0.62, 0.60, push), k);
        leftArm.rotation.z = THREE.MathUtils.lerp(leftArm.rotation.z, THREE.MathUtils.lerp(0.18, 0.72, push), k);
        if (leftForearm) leftForearm.rotation.x = THREE.MathUtils.lerp(leftForearm.rotation.x, THREE.MathUtils.lerp(-0.78, -0.49, push), k);

        if (tpSg) {
          tpSg.position.set(0.05, skinGunY + bobY + swayY + push * 0.02, skinGunZ);
          tpSg.rotation.set(-0.22 - push * 0.05, -0.22, 0.28);
          if (tpSg.userData.tpLoadShell) {
            tpSg.userData.tpLoadShell.visible = true;
            tpSg.userData.tpLoadShell.position.set(0, -0.18 + push * 0.16, 0.08);
          }
        }
      } else if (state.shotgunReloadPhase === "pump") {
        // Pump final ("chk-chk"): mão esquerda desliza a telha de madeira para trás e para frente!
        const p = 1 - THREE.MathUtils.clamp(state.shotgunReloadTimer / 0.38, 0, 1);
        const rack = Math.sin(p * Math.PI);
        pumpSlide = rack;

        rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, -1.34, k);
        rightArm.rotation.y = THREE.MathUtils.lerp(rightArm.rotation.y, -1.03, k);
        rightArm.rotation.z = THREE.MathUtils.lerp(rightArm.rotation.z, -0.72, k);
        if (rightForearm) rightForearm.rotation.x = THREE.MathUtils.lerp(rightForearm.rotation.x, -0.97, k);

        leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, THREE.MathUtils.lerp(-1.42, -1.29, rack), k);
        leftArm.rotation.y = THREE.MathUtils.lerp(leftArm.rotation.y, THREE.MathUtils.lerp(0.50, 0.79, rack), k);
        leftArm.rotation.z = THREE.MathUtils.lerp(leftArm.rotation.z, 0.72, k);
        if (leftForearm) leftForearm.rotation.x = THREE.MathUtils.lerp(leftForearm.rotation.x, THREE.MathUtils.lerp(-0.18, -0.70, rack), k);

        if (tpSg) {
          tpSg.position.set(0.01, skinGunY + bobY + swayY - rack * 0.015, skinGunZ - rack * 0.03);
          tpSg.rotation.set(-rack * 0.07, 0, rack * 0.05);
          if (tpSg.userData.tpLoadShell) tpSg.userData.tpLoadShell.visible = false;
        }
      } else {
        // Pose de mira horizontal com as DUAS mãos + recuo do tiro + pump pós-disparo!
        const recoil = state.shotgunRecoilTimer > 0 ? Math.sin((state.shotgunRecoilTimer / 0.24) * Math.PI) : 0;
        const postPump =
          state.shotgunRecoilTimer <= 0.04 && state.shotgunPumpTimer > 0
            ? Math.sin((state.shotgunPumpTimer / 0.36) * Math.PI)
            : 0;
        pumpSlide = postPump;

        rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, THREE.MathUtils.lerp(-1.34, -1.24, recoil), k);
        rightArm.rotation.y = THREE.MathUtils.lerp(rightArm.rotation.y, THREE.MathUtils.lerp(-1.03, -1.05, recoil), k);
        rightArm.rotation.z = THREE.MathUtils.lerp(rightArm.rotation.z, -0.72, k);
        if (rightForearm) rightForearm.rotation.x = THREE.MathUtils.lerp(rightForearm.rotation.x, THREE.MathUtils.lerp(-0.97, -1.22, recoil), k);

        const lTargetX = recoil > 0.02 ? THREE.MathUtils.lerp(-1.42, -1.45, recoil) : THREE.MathUtils.lerp(-1.42, -1.29, postPump);
        const lTargetY = recoil > 0.02 ? THREE.MathUtils.lerp(0.50, 0.74, recoil) : THREE.MathUtils.lerp(0.50, 0.79, postPump);
        const lForeX = recoil > 0.02 ? THREE.MathUtils.lerp(-0.18, -0.65, recoil) : THREE.MathUtils.lerp(-0.18, -0.70, postPump);

        leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, lTargetX, k);
        leftArm.rotation.y = THREE.MathUtils.lerp(leftArm.rotation.y, lTargetY, k);
        leftArm.rotation.z = THREE.MathUtils.lerp(leftArm.rotation.z, 0.72, k);
        if (leftForearm) leftForearm.rotation.x = THREE.MathUtils.lerp(leftForearm.rotation.x, lForeX, k);

        if (tpSg) {
          tpSg.position.set(0.01, skinGunY + bobY + swayY + recoil * 0.04, skinGunZ - recoil * 0.09 - postPump * 0.02);
          tpSg.rotation.set(-recoil * 0.24 - postPump * 0.05, 0, postPump * 0.04);
          if (tpSg.userData.tpLoadShell) tpSg.userData.tpLoadShell.visible = false;
        }
      }

      if (tpSg && tpSg.userData && tpSg.userData.tpPump) {
        tpSg.userData.tpPump.position.z = tpSg.userData.pumpRestZ - pumpSlide * 0.14;
      }
    } else if (typeof getHeldItem === "function" && getHeldItem() && getHeldItem().id === "extintor" && state.extinguisherSprayTimer > 0) {
      // Pose de extintor disparando espuma: braço direito aponta o cilindro e esquerdo firma a mangueira com vibração!
      const vib = Math.sin(state.animTime * 48) * 0.045;
      rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, -1.24 + vib, 18 * dt);
      rightArm.rotation.z = THREE.MathUtils.lerp(rightArm.rotation.z, -0.1, 16 * dt);
      if (rightForearm) rightForearm.rotation.x = THREE.MathUtils.lerp(rightForearm.rotation.x, -0.34, 18 * dt);
      leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, -1.06 - vib * 0.8, 18 * dt);
      leftArm.rotation.y = THREE.MathUtils.lerp(leftArm.rotation.y, 0.48, 16 * dt);
      leftArm.rotation.z = THREE.MathUtils.lerp(leftArm.rotation.z, 0.24, 16 * dt);
      if (leftForearm) leftForearm.rotation.x = THREE.MathUtils.lerp(leftForearm.rotation.x, -0.52, 18 * dt);
    } else if (state.swingTimer > 0) {
      rightArm.rotation.x = -1.48 + Math.sin(state.swingTimer * 26) * 0.68;
      rightArm.rotation.z = -0.06;
      if (rightForearm) rightForearm.rotation.x = -0.38;
      if (moving) {
        leftArm.rotation.x = stride * 0.54;
        leftArm.rotation.z = 0.05;
        if (leftForearm) leftForearm.rotation.x = -0.18 - Math.max(0, -stride) * 0.24;
      } else {
        leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, 0.12, 10 * dt);
        leftArm.rotation.z = THREE.MathUtils.lerp(leftArm.rotation.z, 0.06, 10 * dt);
        if (leftForearm) leftForearm.rotation.x = THREE.MathUtils.lerp(leftForearm.rotation.x, -0.12, 10 * dt);
      }
    } else if (state.isCrazy) {
      // Gesto "6-7" (67): ambos braços dobrados pra frente com palmas p/ cima subindo e descendo alternadamente!
      const pump67 = Math.sin(state.animTime * 9.5);
      leftArm.rotation.x = -0.58 + pump67 * 0.36;
      rightArm.rotation.x = -0.58 - pump67 * 0.36;
      leftArm.rotation.z = 0.14;
      rightArm.rotation.z = -0.14;
      if (leftForearm) leftForearm.rotation.x = -1.35 + pump67 * 0.25;
      if (rightForearm) rightForearm.rotation.x = -1.35 - pump67 * 0.25;
    } else if (state.ridingJaguar) {
      const reinBob = moving ? Math.sin(state.animTime * 14) * 0.06 : 0;
      leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, -0.76 + reinBob, 14 * dt);
      leftArm.rotation.z = THREE.MathUtils.lerp(leftArm.rotation.z, 0.14, 14 * dt);
      if (leftForearm) leftForearm.rotation.x = THREE.MathUtils.lerp(leftForearm.rotation.x, -0.46, 14 * dt);
      const holdingTool = typeof getHeldItem === "function" && !!getHeldItem();
      rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, (holdingTool ? -0.58 : -0.76) - reinBob, 14 * dt);
      rightArm.rotation.z = THREE.MathUtils.lerp(rightArm.rotation.z, holdingTool ? -0.06 : -0.14, 14 * dt);
      if (rightForearm) rightForearm.rotation.x = THREE.MathUtils.lerp(rightForearm.rotation.x, holdingTool ? -0.32 : -0.46, 14 * dt);
    } else if (inAir) {
      leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, -0.78, 14 * dt);
      rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, -0.72, 14 * dt);
      leftArm.rotation.z = THREE.MathUtils.lerp(leftArm.rotation.z, 0.22, 12 * dt);
      rightArm.rotation.z = THREE.MathUtils.lerp(rightArm.rotation.z, -0.22, 12 * dt);
      if (leftForearm) leftForearm.rotation.x = THREE.MathUtils.lerp(leftForearm.rotation.x, -0.35, 12 * dt);
      if (rightForearm) rightForearm.rotation.x = THREE.MathUtils.lerp(rightForearm.rotation.x, -0.35, 12 * dt);
    } else if (moving) {
      const armAmp = state.vaselinaTimer > 0 ? 0.68 : 0.56;
      leftArm.rotation.x = stride * armAmp;
      rightArm.rotation.x = -stride * (armAmp * 0.85) - 0.12;
      leftArm.rotation.z = 0.05;
      rightArm.rotation.z = -0.05;
      if (leftForearm) leftForearm.rotation.x = -0.16 - Math.max(0, -stride) * 0.28;
      if (rightForearm) rightForearm.rotation.x = -0.24 - Math.max(0, stride) * 0.22;
    } else {
      const breath = Math.sin(state.animTime * 2.4) * 0.03;
      leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, breath, 10 * dt);
      rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, -0.18 - breath, 10 * dt);
      leftArm.rotation.z = THREE.MathUtils.lerp(leftArm.rotation.z, 0.04, 10 * dt);
      rightArm.rotation.z = THREE.MathUtils.lerp(rightArm.rotation.z, -0.04, 10 * dt);
      if (leftForearm) leftForearm.rotation.x = THREE.MathUtils.lerp(leftForearm.rotation.x, -0.08, 10 * dt);
      if (rightForearm) rightForearm.rotation.x = THREE.MathUtils.lerp(rightForearm.rotation.x, -0.16, 10 * dt);
    }
  }

  // Segurar E (ou botão AGIR) na horta: ação contínua inteligente (arar / plantar / regar / colher em sequência!)
  if ((keys["KeyE"] || touchActionHeld) && state.mode === "playing" && !state.isSleeping && state.location === "yard" && !state.jaguar.active) {
    holdActionState.timer -= dt;
    if (holdActionState.timer <= 0) {
      holdActionState.timer = 0.13;
      const holdCtx = findCurrentContext();
      if (holdCtx && holdCtx.type === "plot" && holdCtx.plot) {
        const res = interactWithPlot(holdCtx.plot, {
          lockedAction: holdActionState.lockedMode,
          silentToast: !!holdActionState.lockedMode,
        });
        if (res && !holdActionState.lockedMode) {
          holdActionState.lockedMode = res;
        }
      }
    }
  }

  // Modo Coringando (100%): Fala frases cheias de besteiras acima da cabeça!
  if (state.isCrazy) {
    state.coringaTimer -= dt;
    if (state.coringaTimer <= 0) {
      triggerCoringaBurst(false);
    }
    if (coringaBubble) {
      coringaBubble.classList.remove("hidden");
      if (state.firstPerson) {
        coringaBubble.style.left = `${window.innerWidth * 0.5}px`;
        coringaBubble.style.top = `145px`;
      } else {
        headProjVec.set(player.pos.x, player.pos.y + 3.35, player.pos.z);
        headProjVec.project(camera);
        const halfPad = Math.min(155, Math.max(85, window.innerWidth * 0.34));
        const sx = THREE.MathUtils.clamp((headProjVec.x * 0.5 + 0.5) * window.innerWidth, halfPad, window.innerWidth - halfPad);
        const sy = THREE.MathUtils.clamp((-headProjVec.y * 0.5 + 0.5) * window.innerHeight, 92, Math.max(100, window.innerHeight - 150));
        coringaBubble.style.left = `${sx}px`;
        coringaBubble.style.top = `${sy}px`;
      }
    }
  } else if (coringaBubble && !coringaBubble.classList.contains("hidden")) {
    coringaBubble.classList.add("hidden");
  }

  // Irrigação Automática (Aspersores 3D giram e regam todos os canteiros!)
  if (state.upgrades.autoWaterLevel >= 1) {
    if (sprinklerGroup) sprinklerGroup.visible = true;
    state.autoWaterAccum += dt;
    const waterInterval = state.upgrades.autoWaterLevel >= 2 ? 1.2 : 2.6;
    if (state.autoWaterAccum >= waterInterval) {
      state.autoWaterAccum = 0;
      plots.forEach((p) => {
        if (p.unlocked && p.stage === "growing" && p.waterTimer <= 3) {
          p.waterTimer = 18;
          refreshPlotAppearance(p);
        }
      });
      if (state.location === "yard") {
        sprinklerHeads.forEach((sh) => {
          if ((sh.landReq || 0) <= (state.landLevel || 0)) {
            spawnParticles(new THREE.Vector3(sh.x, 0.72, sh.z), 0x38bdf8, 4);
          }
        });
      }
    }
  }

  // Update Crops Growth (Rain & Auto-Water keep plots watered; Adubo do Kaio dobra a velocidade!)
  const growMult = getGrowthMultiplier();
  let anyPlotChanged = false;
  plots.forEach((p) => {
    if (!p.unlocked) return;
    if (p.popTimer > 0) {
      p.popTimer = Math.max(0, p.popTimer - dt);
    }
    if (p.stage === "growing") {
      if (state.isRainy || state.upgrades.autoWaterLevel >= 2) {
        p.waterTimer = Math.max(p.waterTimer, 12);
      }
      if (p.waterTimer > 0) {
        const dryRate = state.landStructures && state.landStructures.estufa ? 0.5 : 1.0;
        p.waterTimer = Math.max(0, p.waterTimer - dt * dryRate);
        const crop = CROPS[p.cropId];
        const fertSpeed = p.fertilized ? 2.0 : 1.0;
        p.growth += (dt * growMult * fertSpeed) / crop.growTime;
        if (p.growth >= 1) {
          p.growth = 1;
          p.stage = "ready";
          p.popTimer = 0.3;
          anyPlotChanged = true;
          spawnParticles(new THREE.Vector3(p.x, 0.7, p.z), 0xfacc15, 8);
        }
      }
      refreshPlotAppearance(p);
      if (p.popTimer > 0) {
        const popBoost = 1 + Math.sin((p.popTimer / 0.28) * Math.PI) * 0.22;
        p.cropGroup.scale.setScalar(popBoost);
      } else {
        p.cropGroup.scale.setScalar(1);
      }
      p.cropGroup.rotation.z = Math.sin(state.animTime * 2.2 + p.index * 0.7) * 0.04;
      if (p.dryDrop && p.dryDrop.visible) {
        p.dryDrop.position.y = 1.08 + Math.sin(state.animTime * 4.4 + p.index) * 0.1;
      }
    } else if (p.stage === "ready") {
      if (p.popTimer > 0) {
        const popBoost = 1 + Math.sin((p.popTimer / 0.3) * Math.PI) * 0.18;
        p.cropGroup.scale.setScalar(popBoost);
      } else {
        p.cropGroup.scale.setScalar(1);
      }
      p.readyHalo.rotation.y += 2.4 * dt;
      p.readyHalo.position.y = 1.4 + Math.sin(state.animTime * 3.5 + p.index) * 0.14;
      p.cropGroup.rotation.y = Math.sin(state.animTime * 1.6 + p.index) * 0.05;
      p.cropGroup.rotation.z = Math.sin(state.animTime * 2.1 + p.index * 0.7) * 0.045;
    } else {
      p.cropGroup.scale.setScalar(1);
      p.cropGroup.rotation.z = 0;
    }
  });
  if (anyPlotChanged) saveGame();

  // Animate Chickens & Dog Caramelo in the yard
  if (state.location === "yard") {
    chickens.forEach((ch, idx) => {
      if (ch.blastTimer > 0 && ch.blastVel) {
        ch.blastTimer -= dt;
        ch.blastVel.y -= 24.0 * dt;
        ch.mesh.position.x = THREE.MathUtils.clamp(ch.mesh.position.x + ch.blastVel.x * dt, -34.0, 28.0);
        ch.mesh.position.z = THREE.MathUtils.clamp(ch.mesh.position.z + ch.blastVel.z * dt, -30.0, 32.0);
        ch.mesh.position.y += ch.blastVel.y * dt;
        ch.mesh.rotation.x += (ch.blastSpinX || 10) * dt;
        ch.mesh.rotation.z += (ch.blastSpinZ || -9) * dt;
        const chFloor = Math.max(0, getFloorYAt(ch.mesh.position.x, ch.mesh.position.z, ch.mesh.position.y)) + getRagdollGroundOffset(ch.mesh.rotation.x, ch.mesh.rotation.z, 0.28, 0.24);
        if (ch.mesh.position.y <= chFloor) {
          ch.mesh.position.y = chFloor;
          if (Math.abs(ch.blastVel.y) > 2.2) {
            ch.blastVel.y = Math.abs(ch.blastVel.y) * 0.45;
          } else {
            ch.blastVel.y = 0;
          }
          ch.blastVel.x *= Math.pow(0.08, dt);
          ch.blastVel.z *= Math.pow(0.08, dt);
          ch.blastSpinX *= Math.pow(0.05, dt);
          ch.blastSpinZ *= Math.pow(0.05, dt);
        }
        if (ch.blastTimer <= 0 && ch.mesh.position.y <= chFloor + 0.05) {
          ch.blastTimer = 0;
          ch.mesh.position.y = 0;
          ch.mesh.rotation.x = 0;
          ch.mesh.rotation.z = 0;
          ch.wait = 0.2;
          ch.target.copy(ch.home);
        }
        return;
      }
      if (ch.wait > 0) {
        ch.wait -= dt;
        ch.mesh.position.y = 0;
        ch.mesh.rotation.x = Math.sin(state.animTime * 9 + idx) > 0.6 ? 0.25 : 0;
        if (ch.wait <= 0) {
          ch.target.set(
            THREE.MathUtils.clamp(ch.home.x + (Math.random() - 0.5) * 6.5, -29.4, -18.6),
            0,
            THREE.MathUtils.clamp(ch.home.z + (Math.random() - 0.5) * 6.5, -25.4, -13.6)
          );
        }
      } else {
        ch.mesh.rotation.x = 0;
        const dx = ch.target.x - ch.mesh.position.x;
        const dz = ch.target.z - ch.mesh.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.2) {
          ch.wait = 1.5 + Math.random() * 2.5;
          ch.mesh.position.y = 0;
        } else {
          ch.mesh.position.x += (dx / dist) * 1.4 * dt;
          ch.mesh.position.z += (dz / dist) * 1.4 * dt;
          ch.mesh.position.y = Math.abs(Math.sin(state.animTime * 14 + idx)) * 0.055;
          ch.mesh.rotation.y = Math.atan2(dx, dz);
        }
      }
    });

    const getYardEntityFloorY = (ex, ez) => {
      const raw = getFloorYAt(ex, ez);
      return raw < -0.55 ? -0.55 : raw;
    };
    if (dogOrelha) {
      if (dogOrelha.ragdoll) {
        // Física Ragdoll 3D: voa, gira nos 3 eixos, quica no chão e chacoalha patas/orelhas (nunca morre!)
        dogOrelha.ragdollTimer -= dt;
        dogOrelha.vel.y -= 24.0 * dt;
        // Orelha atravessa paredes/cercas do sítio ao voar longe!
        dogOrelha.mesh.position.x += dogOrelha.vel.x * dt;
        dogOrelha.mesh.position.z += dogOrelha.vel.z * dt;
        dogOrelha.mesh.position.y += dogOrelha.vel.y * dt;

        dogOrelha.mesh.rotation.x += dogOrelha.angVel.x * dt;
        dogOrelha.mesh.rotation.y += dogOrelha.angVel.y * dt;
        dogOrelha.mesh.rotation.z += dogOrelha.angVel.z * dt;

        const oFloorY = getYardEntityFloorY(dogOrelha.mesh.position.x, dogOrelha.mesh.position.z);
        const oMinY = oFloorY + Math.max(0.28, getRagdollGroundOffset(dogOrelha.mesh.rotation.x, dogOrelha.mesh.rotation.z, 0.48, 0.36));
        if (dogOrelha.mesh.position.y <= oMinY) {
          dogOrelha.mesh.position.y = oMinY;
          if (Math.abs(dogOrelha.vel.y) > 1.8) {
            dogOrelha.vel.y = Math.abs(dogOrelha.vel.y) * 0.44;
            sfx.play(oFloorY < -0.15 ? "water" : "dig");
            spawnParticles(dogOrelha.mesh.position.clone(), oFloorY < -0.15 ? 0x38bdf8 : 0xd6b588, 6);
          } else {
            dogOrelha.vel.y = 0;
          }
          dogOrelha.vel.x *= Math.pow(0.08, dt);
          dogOrelha.vel.z *= Math.pow(0.08, dt);
          dogOrelha.angVel.multiplyScalar(Math.pow(0.06, dt));
        }

        // Patas, orelhas e rabo soltos no ragdoll
        const flail = Math.sin(state.animTime * 28);
        if (dogOrelha.legs) {
          dogOrelha.legs.forEach((lg, idx) => {
            lg.rotation.x = flail * (idx % 2 === 0 ? 1.15 : -1.15);
            lg.rotation.z = Math.cos(state.animTime * 24 + idx) * 0.55;
          });
        }
        if (dogOrelha.leftEar && dogOrelha.rightEar) {
          dogOrelha.leftEar.rotation.z = 0.8 + flail * 0.5;
          dogOrelha.rightEar.rotation.z = -0.8 - flail * 0.5;
        }
        dogOrelha.tail.rotation.z = flail * 0.9;

        const speedSq = dogOrelha.vel.lengthSq();
        if (dogOrelha.ragdollTimer <= 0 && speedSq < 1.2) {
          dogOrelha.ragdoll = false;
          dogOrelha.vel.set(0, 0, 0);
          dogOrelha.angVel.set(0, 0, 0);
          dogOrelha.mesh.position.y = getYardEntityFloorY(dogOrelha.mesh.position.x, dogOrelha.mesh.position.z);
          dogOrelha.mesh.rotation.x = 0;
          dogOrelha.mesh.rotation.z = 0;
          if (dogOrelha.legs) {
            dogOrelha.legs.forEach((lg) => {
              lg.rotation.set(0, 0, 0);
            });
          }
          if (dogOrelha.pendingAngry && !dogOrelha.angry) {
            dogOrelha.pendingAngry = false;
            dogOrelha.angry = true;
            dogOrelha.angryTimer = 28.0;
            dogOrelha.barkCd = 0;
            if (dogOrelha.eyeMat) {
              dogOrelha.eyeMat.color.setHex(0xff1111);
              dogOrelha.eyeMat.emissive.setHex(0xef4444);
              dogOrelha.eyeMat.emissiveIntensity = 1.2;
            }
            sfx.play("roar");
            sfx.play("bark");
            showDayBanner("😡 O ORELHA FICOU FURIOSO! CORRE QUE É HITKILL!");
            
          }
        }
      } else if (dogOrelha.angry) {
        // Modo Orelha Furioso: corre muito rápido atrás do jogador e mata com 1 toque (HITKILL)!
        dogOrelha.angryTimer -= dt;
        dogOrelha.barkCd -= dt;
        if (dogOrelha.barkCd <= 0) {
          dogOrelha.barkCd = 1.4;
          sfx.play("bark");
          spawnParticles(dogOrelha.mesh.position.clone().add(new THREE.Vector3(0, 0.9, 0)), 0xef4444, 6);
        }
        const dx = player.pos.x - dogOrelha.mesh.position.x;
        const dz = player.pos.z - dogOrelha.mesh.position.z;
        const dist = Math.hypot(dx, dz) || 0.01;
        const chaseSpd = 9.2;
        dogOrelha.mesh.position.x = THREE.MathUtils.clamp(dogOrelha.mesh.position.x + (dx / dist) * chaseSpd * dt, -63.5, 73.5);
        dogOrelha.mesh.position.z = THREE.MathUtils.clamp(dogOrelha.mesh.position.z + (dz / dist) * chaseSpd * dt, -34.0, 47.0);
        // Colisão sólida perseguindo: respeita casa, cercas e paredes!
        resolveEntityObstacles(dogOrelha.mesh.position, 0.52, obstacles, null, 0);
        dogOrelha.mesh.rotation.x = 0;
        dogOrelha.mesh.rotation.z = 0;
        dogOrelha.mesh.rotation.y = Math.atan2(dx, dz);

        const sprint = Math.sin(state.animTime * 26) * 0.9;
        dogOrelha.mesh.position.y = getYardEntityFloorY(dogOrelha.mesh.position.x, dogOrelha.mesh.position.z) + Math.abs(sprint) * 0.14;
        dogOrelha.tail.rotation.z = Math.sin(state.animTime * 24) * 0.55;
        if (dogOrelha.leftEar && dogOrelha.rightEar) {
          dogOrelha.leftEar.rotation.z = 0.55 + Math.sin(state.animTime * 20) * 0.2;
          dogOrelha.rightEar.rotation.z = -0.55 - Math.sin(state.animTime * 20) * 0.2;
        }
        if (dogOrelha.legs && dogOrelha.legs.length === 4) {
          dogOrelha.legs[0].rotation.x = sprint;
          dogOrelha.legs[3].rotation.x = sprint;
          dogOrelha.legs[1].rotation.x = -sprint;
          dogOrelha.legs[2].rotation.x = -sprint;
        }

        if (dist < 1.35 && player.jumpOffset < 0.72) {
          state.playerHp = 0;
          if (typeof triggerDamageFeedback === "function") triggerDamageFeedback(0.8);
          spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xef4444, 24);
          triggerPlayerDeath("orelha");
          return;
        }

        if (dogOrelha.angryTimer <= 0) {
          dogOrelha.angry = false;
          dogOrelha.kickCount = 0;
          if (dogOrelha.eyeMat) {
            dogOrelha.eyeMat.color.setHex(0x111111);
            dogOrelha.eyeMat.emissive.setHex(0x000000);
            dogOrelha.eyeMat.emissiveIntensity = 0;
          }
          
        }
      } else {
        dogOrelha.mesh.rotation.x = THREE.MathUtils.lerp(dogOrelha.mesh.rotation.x, 0, 12 * dt);
        dogOrelha.mesh.rotation.z = THREE.MathUtils.lerp(dogOrelha.mesh.rotation.z, 0, 12 * dt);
        dogOrelha.tail.rotation.z = Math.sin(state.animTime * 14) * 0.35;
        if (dogOrelha.leftEar && dogOrelha.rightEar) {
          dogOrelha.leftEar.rotation.z = 0.18 + Math.sin(state.animTime * 7) * 0.08;
          dogOrelha.rightEar.rotation.z = -0.18 - Math.sin(state.animTime * 7) * 0.08;
        }
        if (dogOrelha.wait > 0) {
          dogOrelha.wait -= dt;
          dogOrelha.mesh.position.y = THREE.MathUtils.lerp(dogOrelha.mesh.position.y, getYardEntityFloorY(dogOrelha.mesh.position.x, dogOrelha.mesh.position.z), 12 * dt);
          if (dogOrelha.legs) {
            dogOrelha.legs.forEach((lg) => {
              lg.rotation.x = THREE.MathUtils.lerp(lg.rotation.x, 0, 12 * dt);
              lg.rotation.z = THREE.MathUtils.lerp(lg.rotation.z, 0, 12 * dt);
            });
          }
          if (dogOrelha.wait <= 0) {
            dogOrelha.target.set(
              dogOrelha.home.x + (Math.random() - 0.5) * 5,
              0,
              dogOrelha.home.z + (Math.random() - 0.5) * 5
            );
          }
        } else {
          const dx = dogOrelha.target.x - dogOrelha.mesh.position.x;
          const dz = dogOrelha.target.z - dogOrelha.mesh.position.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 0.25) {
            dogOrelha.wait = 2 + Math.random() * 2.5;
          } else {
            dogOrelha.mesh.position.x = THREE.MathUtils.clamp(dogOrelha.mesh.position.x + (dx / dist) * 2.1 * dt, -63.5, 73.5);
            dogOrelha.mesh.position.z = THREE.MathUtils.clamp(dogOrelha.mesh.position.z + (dz / dist) * 2.1 * dt, -34.0, 47.0);
            if (resolveEntityObstacles(dogOrelha.mesh.position, 0.52, obstacles, null, 0)) {
              dogOrelha.wait = 0.8 + Math.random() * 1.2;
            }
            dogOrelha.mesh.rotation.y = Math.atan2(dx, dz);
            const trot = Math.sin(state.animTime * 15) * 0.55;
            dogOrelha.mesh.position.y = getYardEntityFloorY(dogOrelha.mesh.position.x, dogOrelha.mesh.position.z) + Math.abs(trot) * 0.05;
            if (dogOrelha.legs && dogOrelha.legs.length === 4) {
              dogOrelha.legs[0].rotation.x = trot;
              dogOrelha.legs[3].rotation.x = trot;
              dogOrelha.legs[1].rotation.x = -trot;
              dogOrelha.legs[2].rotation.x = -trot;
            }
          }
        }
      }
    }


    // Jacaré 3D no Lago de Pau Arcado: patrulha na água e ataca o jogador quando chega perto! (Sítio privado!)
    if (alligatorEntity) {
      const g = alligatorEntity;
      if (!g.alive) {
        if (state.alligatorDefeated) {
          g.mesh.visible = true;
          state.alligatorDownTimer -= dt;
          if (state.alligatorDownTimer <= 0) {
            state.alligatorDefeated = false;
            g.mesh.visible = false;
            g.mesh.rotation.set(0, 0, 0);
            showToast("🐊", "JACARÉ MERGULHOU", "O Jacaré se recuperou e voltou pro fundo do lago antes de ser domado!");
          }
        } else {
          g.mesh.visible = false;
          g.respawnTimer -= dt;
          if (g.respawnTimer <= 0) {
            resetAlligator();
          }
        }
      } else {
        g.mesh.visible = true;
        if (g.attackCd > 0) g.attackCd = Math.max(0, g.attackCd - dt);
        if (g.biteAnim > 0) g.biteAnim = Math.max(0, g.biteAnim - dt);
        if (g.hitFlash > 0) {
          g.hitFlash = Math.max(0, g.hitFlash - dt);
          g.bodyMat.emissive.setHex(g.hitFlash > 0 ? 0xdc2626 : 0x000000);
          g.bodyMat.emissiveIntensity = g.hitFlash > 0 ? 0.85 : 0;
        }

        const gPos = g.mesh.position;
        if (g.blastTimer > 0 && g.blastVel) {
          g.blastTimer -= dt;
          g.blastVel.y -= 23.0 * dt;
          let gx = gPos.x + g.blastVel.x * dt;
          let gz = gPos.z + g.blastVel.z * dt;
          const glx = gx - LAKE_CENTER_X;
          const glz = gz - LAKE_CENTER_Z;
          const gld = Math.hypot(glx, glz);
          if (gld > 12.5) {
            gx = LAKE_CENTER_X + (glx / gld) * 12.5;
            gz = LAKE_CENTER_Z + (glz / gld) * 12.5;
            g.blastVel.x *= -0.45;
            g.blastVel.z *= -0.45;
          }
          gPos.x = gx;
          gPos.z = gz;
          gPos.y += g.blastVel.y * dt;
          g.mesh.rotation.x += (g.blastSpinX || 8) * dt;
          g.mesh.rotation.z += (g.blastSpinZ || -8) * dt;
          const gLandY = Math.max(getFloorYAt(gPos.x, gPos.z, gPos.y) + 0.05, LAKE_WATER_Y - 0.12) + getRagdollGroundOffset(g.mesh.rotation.x, g.mesh.rotation.z, 0.34, 0.36);
          if (gPos.y <= gLandY) {
            gPos.y = gLandY;
            if (Math.abs(g.blastVel.y) > 2.4) {
              g.blastVel.y = Math.abs(g.blastVel.y) * 0.42;
              sfx.play("splash");
              spawnParticles(gPos.clone(), 0xbae6fd, 10);
            } else {
              g.blastVel.y = 0;
            }
            g.blastVel.x *= Math.pow(0.06, dt);
            g.blastVel.z *= Math.pow(0.06, dt);
            g.blastSpinX *= Math.pow(0.05, dt);
            g.blastSpinZ *= Math.pow(0.05, dt);
          }
          if (g.blastTimer <= 0 && gPos.y <= gLandY + 0.08) {
            g.blastTimer = 0;
            g.mesh.rotation.x = 0;
            g.mesh.rotation.z = 0;
          }
        } else {
        if (g.provokedTimer > 0) g.provokedTimer = Math.max(0, g.provokedTimer - dt);
        const distPlayerToLake = Math.hypot(player.pos.x - LAKE_CENTER_X, player.pos.z - LAKE_CENTER_Z);
        const distToPlayer = distXZ(gPos, player.pos);
        // Fica na dele no lago: só ataca se o jogador entrar na beira/água do lago (<8.4m) OU se provocar atacando ele!
        const shouldAggro = !state.isSleeping && state.mode === "playing" && (distPlayerToLake < 8.4 || (g.provokedTimer > 0 && distPlayerToLake < 15.0));
        g.aggro = shouldAggro;

        let targetX, targetZ, moveSpeed;
        if (shouldAggro) {
          // Persegue o jogador na água e até a margem arenosa (r <= 9.6)
          const pdx = player.pos.x - LAKE_CENTER_X;
          const pdz = player.pos.z - LAKE_CENTER_Z;
          const pd = Math.hypot(pdx, pdz) || 1;
          const maxChaseR = 9.5;
          if (pd > maxChaseR) {
            targetX = LAKE_CENTER_X + (pdx / pd) * maxChaseR;
            targetZ = LAKE_CENTER_Z + (pdz / pd) * maxChaseR;
          } else {
            targetX = player.pos.x;
            targetZ = player.pos.z;
          }
          const gDistLake = Math.hypot(gPos.x - LAKE_CENTER_X, gPos.z - LAKE_CENTER_Z);
          g.lungeCd = Math.max(0, (g.lungeCd || 0) - dt);
          if (g.lungeCd <= 0 && distToPlayer > 2.5 && distToPlayer < 8.2) {
            g.lungeCd = 4.6;
            g.biteAnim = 0.5;
            sfx.play("roar");
            sfx.play("splash");
            const ldx = player.pos.x - gPos.x;
            const ldz = player.pos.z - gPos.z;
            const ld = Math.hypot(ldx, ldz) || 1;
            gPos.x += (ldx / ld) * 2.4;
            gPos.z += (ldz / ld) * 2.4;
            spawnParticles(gPos.clone().add(new THREE.Vector3(0, 0.5, 0)), 0xbae6fd, 16);
            spawnFloatingText(gPos.clone().add(new THREE.Vector3(0, 1.3, 0)), "🐊 BOTE DO JACARÉ!!", "#38bdf8");
          }
          moveSpeed = gDistLake < LAKE_WATER_RADIUS ? 6.9 : 4.8;
        } else {
          // Patrulha tranquila circulando dentro do lago
          g.patrolAngle += dt * 0.48;
          const pr = 3.8 + Math.sin(g.patrolAngle * 1.7) * 1.25;
          targetX = LAKE_CENTER_X + Math.cos(g.patrolAngle) * pr;
          targetZ = LAKE_CENTER_Z + Math.sin(g.patrolAngle) * pr;
          moveSpeed = 2.4;
        }

        const mdx = targetX - gPos.x;
        const mdz = targetZ - gPos.z;
        const mdist = Math.hypot(mdx, mdz);
        if (mdist > (shouldAggro ? 1.55 : 0.25)) {
          let nx = gPos.x + (mdx / mdist) * moveSpeed * dt;
          let nz = gPos.z + (mdz / mdist) * moveSpeed * dt;
          // Evita encostar no Jessy (o jacaré respeita o Jessy!)
          if (jessyEntity) {
            const jdx = nx - jessyEntity.worldPos.x;
            const jdz = nz - jessyEntity.worldPos.z;
            const jd = Math.hypot(jdx, jdz);
            if (jd < 2.0 && jd > 0.01) {
              nx = jessyEntity.worldPos.x + (jdx / jd) * 2.0;
              nz = jessyEntity.worldPos.z + (jdz / jd) * 2.0;
            }
          }
          gPos.x = nx;
          gPos.z = nz;
        }

        // Rotação suave na direção do alvo (ou do jogador se bem perto)
        const faceDx = shouldAggro ? player.pos.x - gPos.x : mdx;
        const faceDz = shouldAggro ? player.pos.z - gPos.z : mdz;
        if (Math.hypot(faceDx, faceDz) > 0.15) {
          const wantYaw = Math.atan2(faceDx, faceDz);
          let gDiff = wantYaw - g.mesh.rotation.y;
          while (gDiff > Math.PI) gDiff -= Math.PI * 2;
          while (gDiff < -Math.PI) gDiff += Math.PI * 2;
          g.mesh.rotation.y += gDiff * Math.min(1, (shouldAggro ? 7.5 : 3.5) * dt);
        }

        // Altura realista: flutua na linha d'água dentro do lago e sobe na areia quando ataca na margem!
        const gFloorY = getFloorYAt(gPos.x, gPos.z);
        const targetGatorY = Math.max(gFloorY + 0.04, LAKE_WATER_Y - 0.16 + Math.sin(state.animTime * 3.0) * 0.03);
        gPos.y = THREE.MathUtils.lerp(gPos.y, targetGatorY, Math.min(1, 10 * dt));

        // Animação da cauda, patas, mandíbula e ondinha na água
        const swimRate = shouldAggro ? 11.5 : 5.0;
        const swimWave = Math.sin(state.animTime * swimRate);
        if (g.tail1) g.tail1.rotation.y = swimWave * (shouldAggro ? 0.42 : 0.28);
        if (g.tail2) g.tail2.rotation.y = Math.sin(state.animTime * swimRate - 0.9) * (shouldAggro ? 0.52 : 0.34);
        if (g.legs && g.legs.length === 4) {
          g.legs[0].rotation.y = swimWave * 0.45;
          g.legs[3].rotation.y = swimWave * 0.45;
          g.legs[1].rotation.y = -swimWave * 0.45;
          g.legs[2].rotation.y = -swimWave * 0.45;
        }
        if (g.jawGroup) {
          const biteOpen = g.biteAnim > 0 ? Math.sin((g.biteAnim / 0.45) * Math.PI) * 0.72 : (shouldAggro && distToPlayer < 4.5 ? 0.22 : 0.03);
          g.jawGroup.rotation.x = THREE.MathUtils.lerp(g.jawGroup.rotation.x, biteOpen, Math.min(1, 18 * dt));
        }
        if (g.ripple) {
          const gInWater = gFloorY < LAKE_WATER_Y - 0.05;
          g.ripple.visible = gInWater;
          if (gInWater) {
            const rs = 0.9 + ((state.animTime * 0.65) % 1) * 0.55;
            g.ripple.scale.setScalar(rs);
            g.ripple.material.opacity = Math.max(0, 0.5 * (1 - ((state.animTime * 0.65) % 1)));
          }
        }

        // Mordida quando chega perto do jogador!
        if (shouldAggro && distToPlayer < 2.25 && g.attackCd <= 0 && player.jumpOffset < 0.85) {
          g.attackCd = 1.7;
          g.biteAnim = 0.45;
          sfx.play("roar");
          sfx.play("hit");
          sfx.play("splash");
          if (typeof triggerDamageFeedback === "function") triggerDamageFeedback(0.55);

          // Empurra o jogador para longe das mandíbulas
          const kdx = player.pos.x - gPos.x;
          const kdz = player.pos.z - gPos.z;
          const kd = Math.hypot(kdx, kdz) || 1;
          player.pos.x = THREE.MathUtils.clamp(player.pos.x + (kdx / kd) * 1.45, -66.0, 76.0);
          player.pos.z = THREE.MathUtils.clamp(player.pos.z + (kdz / kd) * 1.45, -36.0, 49.0);

          if (state.ridingJaguar) {
            damageTamedJaguar(32);
            state.playerHp = Math.max(0, state.playerHp - 18);
          } else {
            state.playerHp = Math.max(0, state.playerHp - 38);
            spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 0.9, 0)), 0xef4444, 18);
            spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 0.5, 0)), 0xbae6fd, 12);
            spawnFloatingText(player.pos, "🐊 MORDIDA BRUTAL -38 HP!", "#ef4444");
          }
          updateHUD();
          if (state.playerHp <= 0) {
            triggerPlayerDeath("alligator");
            return;
          }
        }
        }
      }
    }

    // Evento Aleatório: Onça Pintada no Quintal! (Sítio privado por jogador!)
    if (state.jaguarDefeated && jaguarEntity) {
      jaguarEntity.mesh.visible = true;
      state.jaguarDownTimer -= dt;
      if (state.jaguarDownTimer <= 0) {
        state.jaguarDefeated = false;
        jaguarEntity.mesh.visible = false;
        jaguarEntity.mesh.rotation.z = 0;
        jaguarEntity.mesh.position.y = 0;
        showToast("🐆", "A ONÇA FUGIU", "A Onça acordou e fugiu para a mata antes de ser domada!");
      }
    } else if (!state.jaguar.active) {
      // Sorteio diário exato: ~25% de chance da Onça Pintada aparecer em cada dia do jogo!
      if (state.jaguar.rolledDay !== state.day) {
        state.jaguar.rolledDay = state.day;
        state.jaguar.willAttackToday = Math.random() < 0.25;
        state.jaguar.attackedToday = false;
        state.jaguar.spawnCooldown = 25 + Math.random() * 35;
      }
      if (state.jaguar.willAttackToday && !state.jaguar.attackedToday && !state.isSleeping) {
        state.jaguar.spawnCooldown = Math.max(0, state.jaguar.spawnCooldown - dt);
        if (state.jaguar.spawnCooldown <= 0) {
          state.jaguar.attackedToday = true;
          spawnJaguar();
        }
      }
    } else if (jaguarEntity) {
      jaguarEntity.mesh.visible = true;
      const jpos = jaguarEntity.mesh.position;

      // Escolhe alvo: prioriza animais vivos; só foca no player se ele estiver perto dela!
      const playerDist = distXZ(jpos, player.pos);
      const tamedActive =
        state.hasTamedJaguar &&
        !state.tamedJaguarDown &&
        !state.ridingJaguar &&
        tamedJaguarEntity &&
        tamedJaguarEntity.mesh.visible;
      const tamedDist = tamedActive ? distXZ(jpos, tamedJaguarEntity.mesh.position) : Infinity;

      let targetPos = null;
      let targetEnt = null;
      let targetType = "roam";
      let bestAnimalDist = Infinity;
      livestockEntities.forEach((ent) => {
        if (!ent.animal.alive) return;
        const d = distXZ(jpos, ent.mesh.position);
        if (d < bestAnimalDist) {
          bestAnimalDist = d;
          targetEnt = ent;
        }
      });

      if (playerDist < 5.2 && (!targetEnt || bestAnimalDist > 2.4)) {
        targetType = "player";
        targetPos = player.pos;
        targetEnt = null;
      } else if (tamedActive && tamedDist < 2.6 && (!targetEnt || bestAnimalDist > 2.4)) {
        targetType = "tamed";
        targetPos = tamedJaguarEntity.mesh.position;
        targetEnt = null;
      } else if (targetEnt) {
        targetType = "animal";
        targetPos = targetEnt.mesh.position;
      } else if (tamedActive && tamedDist < 6.5) {
        targetType = "tamed";
        targetPos = tamedJaguarEntity.mesh.position;
      } else if (playerDist < 7.5) {
        targetType = "player";
        targetPos = player.pos;
      } else {
        targetType = "roam";
        if (!state.jaguar.roamTarget || distXZ(jpos, state.jaguar.roamTarget) < 1.6) {
          const b = getFarmBounds();
          state.jaguar.roamTarget = {
            x: THREE.MathUtils.clamp((Math.random() - 0.5) * 34, b.minX + 2, b.maxX - 2),
            z: THREE.MathUtils.clamp((Math.random() - 0.5) * 36, -24, 24),
          };
        }
        targetPos = state.jaguar.roamTarget;
      }

      const dx = targetPos.x - jpos.x;
      const dz = targetPos.z - jpos.z;
      const dist = Math.hypot(dx, dz) || 0.01;

      // Efeitos das enxadas: congelamento e queimadura
      let speedMult = 1;
      if (state.jaguar.slowTimer > 0) {
        state.jaguar.slowTimer = Math.max(0, state.jaguar.slowTimer - dt);
        speedMult = 0.4;
      }
      if (state.jaguar.burnTimer > 0) {
        state.jaguar.burnTimer = Math.max(0, state.jaguar.burnTimer - dt);
        state.jaguar.hp = Math.max(0, state.jaguar.hp - ((HOES.fogo.burnDamage || 11) / 3) * dt);
        if (Math.random() < 0.3) spawnParticles(jpos.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xf97316, 2);
        if (state.jaguar.hp <= 0) {
          defeatJaguar("player");
          return;
        }
      }

      if (jaguarEntity.blastTimer > 0 && jaguarEntity.blastVel) {
        jaguarEntity.blastTimer -= dt;
        jaguarEntity.blastVel.y -= 23.0 * dt;
        const bJag = getFarmBounds();
        jpos.x = THREE.MathUtils.clamp(jpos.x + jaguarEntity.blastVel.x * dt, bJag.minX + 0.5, bJag.maxX - 0.5);
        jpos.z = THREE.MathUtils.clamp(jpos.z + jaguarEntity.blastVel.z * dt, -30.0, 32.0);
        jpos.y += jaguarEntity.blastVel.y * dt;
        jaguarEntity.mesh.rotation.x += (jaguarEntity.blastSpinX || 9) * dt;
        jaguarEntity.mesh.rotation.z += (jaguarEntity.blastSpinZ || -9) * dt;
        const jFloor = getYardEntityFloorY(jpos.x, jpos.z) + getRagdollGroundOffset(jaguarEntity.mesh.rotation.x, jaguarEntity.mesh.rotation.z, 0.54, 0.4);
        if (jpos.y <= jFloor) {
          jpos.y = jFloor;
          if (Math.abs(jaguarEntity.blastVel.y) > 2.4) {
            jaguarEntity.blastVel.y = Math.abs(jaguarEntity.blastVel.y) * 0.44;
            sfx.play("dig");
            spawnParticles(jpos.clone(), 0xd6b588, 8);
          } else {
            jaguarEntity.blastVel.y = 0;
          }
          jaguarEntity.blastVel.x *= Math.pow(0.06, dt);
          jaguarEntity.blastVel.z *= Math.pow(0.06, dt);
          jaguarEntity.blastSpinX *= Math.pow(0.05, dt);
          jaguarEntity.blastSpinZ *= Math.pow(0.05, dt);
        }
        if (jaguarEntity.blastTimer <= 0 && jpos.y <= jFloor + 0.08) {
          jaguarEntity.blastTimer = 0;
          jaguarEntity.mesh.rotation.x = 0;
          jaguarEntity.mesh.rotation.z = 0;
        }
      } else {
        jaguarEntity.mesh.rotation.x = THREE.MathUtils.lerp(jaguarEntity.mesh.rotation.x, 0, 12 * dt);
        jaguarEntity.mesh.rotation.z = THREE.MathUtils.lerp(jaguarEntity.mesh.rotation.z, 0, 12 * dt);
        state.jaguar.lungeCd = Math.max(0, (state.jaguar.lungeCd || 0) - dt);
        if (targetType !== "roam" && state.jaguar.lungeCd <= 0 && dist > 2.6 && dist < 8.5) {
          state.jaguar.lungeCd = 4.4;
          sfx.play("roar");
          const bL = getFarmBounds();
          jpos.x = THREE.MathUtils.clamp(jpos.x + (dx / dist) * 2.5, bL.minX, bL.maxX);
          jpos.z = THREE.MathUtils.clamp(jpos.z + (dz / dist) * 2.5, -28.5, 28.5);
          spawnParticles(jpos.clone().add(new THREE.Vector3(0, 0.8, 0)), 0xfacc15, 10);
          spawnFloatingText(jpos.clone().add(new THREE.Vector3(0, 1.5, 0)), "🐆 SALTO DA ONÇA!", "#f97316");
        }
        const jagSpeed = 5.4 * speedMult;
        if (dist > 1.3) {
          const b = getFarmBounds();
          jpos.x = THREE.MathUtils.clamp(jpos.x + (dx / dist) * jagSpeed * dt, b.minX, b.maxX);
          jpos.z = THREE.MathUtils.clamp(jpos.z + (dz / dist) * jagSpeed * dt, -28.5, 28.5);
        }
        jaguarEntity.mesh.rotation.y = Math.atan2(dx, dz);
        jpos.y = THREE.MathUtils.lerp(jpos.y, getYardEntityFloorY(jpos.x, jpos.z), 10 * dt);
      }
      // Animação de corrida e flash ao levar enxadada
      const runCycle = Math.sin(state.animTime * 15 * speedMult);
      jaguarEntity.legs[0].rotation.x = runCycle * 0.65;
      jaguarEntity.legs[3].rotation.x = runCycle * 0.65;
      jaguarEntity.legs[1].rotation.x = -runCycle * 0.65;
      jaguarEntity.legs[2].rotation.x = -runCycle * 0.65;
      jaguarEntity.tail.rotation.y = Math.sin(state.animTime * 12) * 0.35;
      if (state.jaguar.hitFlash > 0) {
        state.jaguar.hitFlash = Math.max(0, state.jaguar.hitFlash - dt);
        jaguarEntity.bodyMat.emissive.setHex(0xef4444);
        jaguarEntity.bodyMat.emissiveIntensity = 0.7;
      } else if (state.jaguar.slowTimer > 0) {
        jaguarEntity.bodyMat.emissive.setHex(0x0ea5e9);
        jaguarEntity.bodyMat.emissiveIntensity = 0.5;
      } else if (state.jaguar.burnTimer > 0) {
        jaguarEntity.bodyMat.emissive.setHex(0xea580c);
        jaguarEntity.bodyMat.emissiveIntensity = 0.45;
      } else {
        jaguarEntity.bodyMat.emissive.setHex(0x000000);
        jaguarEntity.bodyMat.emissiveIntensity = 0;
      }
      // Ataque da Onça (em animais, na onça domada ou no Alyffer)
      state.jaguar.attackCd = Math.max(0, state.jaguar.attackCd - dt);
      if (targetType !== "roam" && state.jaguar.attackCd <= 0) {
        const hitAnimal = targetType === "animal" && targetEnt && dist <= 1.75;
        const hitTamed = !hitAnimal && tamedActive && tamedDist <= 2.35 && (targetType === "tamed" || tamedDist <= playerDist);
        const hitPlayer = !hitAnimal && !hitTamed && targetType === "player" && playerDist <= 1.85;
        if (hitAnimal || hitTamed || hitPlayer) {
          state.jaguar.attackCd = 1.55;
          sfx.play("roar");
          if (hitAnimal) {
            const a = targetEnt.animal;
            a.hp = Math.max(0, a.hp - 48);
            spawnParticles(targetEnt.mesh.position.clone().add(new THREE.Vector3(0, 1.1, 0)), 0xef4444, 14);
            if (a.hp <= 0) {
              killAnimal(targetEnt);
            } else {
              const info = ANIMAL_TYPES[a.type];
              showToast("🐆", `ONÇA ATACANDO ${a.name.toUpperCase()}!`, `${info.emoji} ${a.name}: ${a.hp}/${info.maxHp} HP • Defenda com a Enxada!`);
            }
          } else if (hitTamed) {
            damageTamedJaguar(28);
          } else {
            if (typeof triggerDamageFeedback === "function") triggerDamageFeedback(state.ridingJaguar ? 0.28 : 0.45);
            if (state.ridingJaguar) {
              damageTamedJaguar(24);
              state.playerHp = Math.max(0, state.playerHp - 12);
            } else {
              state.playerHp = Math.max(0, state.playerHp - 30);
              spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xef4444, 16);
              spawnFloatingText(player.pos, "🐆 -30 HP", "#ef4444");
            }
            updateHUD();
            if (state.playerHp <= 0) {
              triggerPlayerDeath("jaguar");
              return;
            }
          }
        }
      }
    }

    // Marcelo Segurança: patrulha a fazenda e caça a Onça
    if (marceloYardEntity && state.marceloHired) {
      const mm = marceloYardEntity;
      mm.mesh.visible = true;
      let tgt;
      let running = false;
      if (state.jaguar.active && jaguarEntity) {
        tgt = jaguarEntity.mesh.position;
        running = true;
      } else {
        if (mm.wait > 0) {
          mm.wait -= dt;
          if (mm.wait <= 0) {
            const b = getFarmBounds();
            mm.target.set(
              THREE.MathUtils.clamp(mm.home.x + (Math.random() - 0.5) * 28, b.minX + 1, b.maxX - 1),
              0,
              THREE.MathUtils.clamp(mm.home.z + (Math.random() - 0.5) * 28, -27, 27)
            );
          }
        }
        tgt = mm.target;
      }
      const mdx = tgt.x - mm.mesh.position.x;
      const mdz = tgt.z - mm.mesh.position.z;
      const md = Math.hypot(mdx, mdz) || 0.01;
      const mSpeed = running ? 5.6 : 2.4;
      if (md > (running ? 1.8 : 0.3)) {
        mm.mesh.position.x += (mdx / md) * mSpeed * dt;
        mm.mesh.position.z += (mdz / md) * mSpeed * dt;
        mm.mesh.position.y = Math.abs(Math.sin(state.animTime * (running ? 15 : 9))) * 0.05;
        mm.mesh.rotation.y = Math.atan2(mdx, mdz);
        const sw = Math.sin(state.animTime * (running ? 15 : 9)) * 0.62;
        mm.lLeg.rotation.x = sw;
        mm.rLeg.rotation.x = -sw;
        mm.lArm.rotation.x = -sw * 0.85;
      } else {
        mm.mesh.position.y = THREE.MathUtils.lerp(mm.mesh.position.y, getYardEntityFloorY(mm.mesh.position.x, mm.mesh.position.z), 10 * dt);
        mm.lLeg.rotation.x = THREE.MathUtils.lerp(mm.lLeg.rotation.x, 0, 10 * dt);
        mm.rLeg.rotation.x = THREE.MathUtils.lerp(mm.rLeg.rotation.x, 0, 10 * dt);
        mm.lArm.rotation.x = THREE.MathUtils.lerp(mm.lArm.rotation.x, 0, 10 * dt);
        if (!running && mm.wait <= 0) {
          mm.wait = 2 + Math.random() * 3;
        }
      }
      mm.attackCd = Math.max(0, mm.attackCd - dt);
      if (mm.swingTimer > 0) {
        mm.swingTimer = Math.max(0, mm.swingTimer - dt);
        mm.rArm.rotation.x = -1.4 + Math.sin(mm.swingTimer * 22) * 0.7;
      } else {
        mm.rArm.rotation.x = THREE.MathUtils.lerp(mm.rArm.rotation.x, -0.2, 8 * dt);
      }
      if (running && md <= 2.3 && mm.attackCd <= 0 && state.jaguar.active) {
        mm.attackCd = 1.1;
        mm.swingTimer = 0.3;
        sfx.play("hit");
        damageJaguar(30, mm.mesh.position, 2.2);
        if (state.jaguar.hp <= 0) defeatJaguar("marcelo");
        updateHUD();
      }
    }

    // === 2 ONÇAS SELVAGENS DA MATA OESTE (patrulham a mata e têm chance de invadir o sítio!) ===
    if (typeof wildWestJaguars !== "undefined" && wildWestJaguars.length > 0) {
      for (let wi = 0; wi < wildWestJaguars.length; wi++) {
        const wj = wildWestJaguars[wi];
        if (wj.invading) { wj.mesh.visible = false; continue; }
        if (!wj.alive) {
          wj.respawnTimer -= dt;
          if (wj.respawnTimer <= 0) {
            wj.alive = true;
            wj.hp = wj.maxHp;
            wj.mesh.position.copy(wj.home);
            wj.mesh.visible = true;
          }
          continue;
        }
        wj.mesh.visible = true;
        if (wj.tag && camera) {
          const dTag = distXZ(player.pos, wj.mesh.position);
          wj.tag.visible = dTag < 22.0;
          if (wj.tag.visible) wj.tag.lookAt(camera.position);
        }
        if (wj.attackCd > 0) wj.attackCd = Math.max(0, wj.attackCd - dt);
        if (wj.hitFlash > 0) {
          wj.hitFlash = Math.max(0, wj.hitFlash - dt);
          if (wj.bodyMat) { wj.bodyMat.emissive.setHex(0xffffff); wj.bodyMat.emissiveIntensity = 0.8; }
        } else if (wj.bodyMat) {
          wj.bodyMat.emissive.setHex(0x000000); wj.bodyMat.emissiveIntensity = 0;
        }
        const wp = wj.mesh.position;
        const dP = distXZ(player.pos, wp);
        const chasing = state.mode === "playing" && !state.isSleeping && dP < 17.5 && player.pos.x < -58 && player.pos.x > -108;
        let tx = wj.home.x + Math.cos(state.animTime * 0.45 + wj.phase) * 7.5;
        let tz = wj.home.z + Math.sin(state.animTime * 0.38 + wj.phase) * 7.5;
        if (chasing) { tx = player.pos.x; tz = player.pos.z; }
        const wdx = tx - wp.x, wdz = tz - wp.z;
        const wd = Math.hypot(wdx, wdz) || 0.01;
        if (wd > (chasing ? 1.8 : 0.4)) {
          const spd = chasing ? 6.2 : 2.1;
          wp.x = THREE.MathUtils.clamp(wp.x + (wdx / wd) * spd * dt, -98, -62);
          wp.z = THREE.MathUtils.clamp(wp.z + (wdz / wd) * spd * dt, -34, 40);
          wj.mesh.rotation.y = Math.atan2(wdx, wdz);
          const str = Math.sin(state.animTime * (chasing ? 13 : 5) + wj.phase);
          if (wj.legs && wj.legs.length >= 4) {
            wj.legs[0].rotation.x = str * 0.7; wj.legs[1].rotation.x = -str * 0.7;
            wj.legs[2].rotation.x = -str * 0.7; wj.legs[3].rotation.x = str * 0.7;
          }
        }
        if (chasing && dP < 2.2 && wj.attackCd <= 0) {
          wj.attackCd = 1.25;
          const isSSJ = (state.superMachistaTimer || 0) > 0;
          const dmg = isSSJ ? 8 : 22;
          state.playerHp = Math.max(0, state.playerHp - dmg);
          if (typeof triggerDamageFeedback === "function") triggerDamageFeedback(0.45);
          sfx.play("roar");
          spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.1, 0)), 0xef4444, 12);
          spawnFloatingText(player.pos.clone().add(new THREE.Vector3(0, 2.0, 0)), `🐆 -${dmg} HP!`, "#ef4444");
          updateHUD();
          if (state.playerHp <= 0) { triggerPlayerDeath("jaguar"); return; }
        }
      }
    }

    // === FLORESTA DE SATA E NÁS: CULLING DE PERFORMANCE + BRASAS + IA DOS DEMÔNIOS ===
    const nearDarkForest = player.pos.x < -82.0;
    if (window.darkForestInnerGroup) {
      window.darkForestInnerGroup.visible = nearDarkForest;
    }
    if (nearDarkForest && typeof darkForestEmbers !== "undefined" && darkForestEmbers.length > 0) {
      for (let ei = 0; ei < darkForestEmbers.length; ei++) {
        const em = darkForestEmbers[ei];
        em.mesh.position.y = em.base.y + Math.sin(state.animTime * 2.2 + em.phase) * 0.55;
        em.mesh.position.x = em.base.x + Math.cos(state.animTime * 1.1 + em.phase) * 0.45;
        em.mesh.rotation.y += dt * 2.4;
      }
    }
    if (typeof darkForestMobs !== "undefined" && darkForestMobs.length > 0) {
      for (let mi = 0; mi < darkForestMobs.length; mi++) {
        const mob = darkForestMobs[mi];
        if (!mob.alive) {
          mob.respawnTimer -= dt;
          if (mob.respawnTimer <= 0) {
            mob.alive = true;
            mob.hp = mob.maxHp;
            mob.mesh.position.copy(mob.home);
            mob.mesh.visible = true;
            mob.blastTimer = 0;
            mob.lungePrep = 0;
            mob.lungeTimer = 0;
            if (typeof drawDarkForestMobTagCanvas === "function") drawDarkForestMobTagCanvas(mob);
          }
          continue;
        }
        const dCull = distXZ(player.pos, mob.mesh.position);
        if (!nearDarkForest || dCull > 68.0) {
          mob.mesh.visible = false;
          continue;
        }
        mob.mesh.visible = true;
        if (mob.tag && camera) {
          const dTag = distXZ(player.pos, mob.mesh.position);
          mob.tag.visible = dTag < 26.0 && player.pos.x < -128.0;
          if (mob.tag.visible) mob.tag.lookAt(camera.position);
        }
        if (mob.attackCd > 0) mob.attackCd = Math.max(0, mob.attackCd - dt);
        if (mob.specialCd > 0) mob.specialCd = Math.max(0, mob.specialCd - dt);
        if (mob.hitFlash > 0) {
          mob.hitFlash = Math.max(0, mob.hitFlash - dt);
          if (mob.bodyMat) {
            mob.bodyMat.emissive.setHex(0xffffff);
            mob.bodyMat.emissiveIntensity = 1.6;
          }
        } else if (mob.bodyMat) {
          mob.bodyMat.emissive.setHex(mob.kind === "abelha_rainha" ? 0xdc2626 : 0xdc2626);
          mob.bodyMat.emissiveIntensity = mob.kind === "abelha_rainha" ? 0.95 : (1.5 + Math.sin(state.animTime * 6 + mob.phase) * 0.35);
        }

        if (mob.blastTimer > 0 && mob.blastVel) {
          mob.blastTimer -= dt;
          mob.mesh.position.x = THREE.MathUtils.clamp(mob.mesh.position.x + mob.blastVel.x * dt, -328, -142);
          mob.mesh.position.z = THREE.MathUtils.clamp(mob.mesh.position.z + mob.blastVel.z * dt, -6, 100);
          mob.blastVel.multiplyScalar(Math.pow(0.08, dt));
          continue;
        }

        const mp = mob.mesh.position;
        const dToP = distXZ(player.pos, mp);
        const aggroR = mob.kind === "abelha_rainha" ? 24.0 : 21.0;
        const isChasing = state.mode === "playing" && !state.isSleeping && dToP < aggroR && player.pos.x < -130;

        // Especial da Cleide: Investida Sombria (telegraph + dash ultrarrápido!)
        if (mob.kind === "cleide") {
          if (mob.lungePrep > 0) {
            mob.lungePrep -= dt;
            mob.mesh.rotation.y = Math.atan2(player.pos.x - mp.x, player.pos.z - mp.z);
            if (mob.lArm && mob.rArm) {
              mob.lArm.rotation.x = -2.2;
              mob.rArm.rotation.x = -2.2;
            }
            if (mob.lungePrep <= 0) {
              mob.lungeTimer = 0.42;
              mob.lungeHitDone = false;
              const ldx = player.pos.x - mp.x;
              const ldz = player.pos.z - mp.z;
              const ld = Math.hypot(ldx, ldz) || 1;
              mob.lungeDir.set(ldx / ld, 0, ldz / ld);
              sfx.play("hit");
              spawnParticles(mp.clone().add(new THREE.Vector3(0, 1.5, 0)), 0xdc2626, 16);
            }
            continue;
          }
          if (mob.lungeTimer > 0) {
            mob.lungeTimer -= dt;
            mp.x = THREE.MathUtils.clamp(mp.x + mob.lungeDir.x * 15.8 * dt, -328, -142);
            mp.z = THREE.MathUtils.clamp(mp.z + mob.lungeDir.z * 15.8 * dt, -6, 100);
            if (typeof resolveEntityObstacles === "function") resolveEntityObstacles(mp, 0.58, obstacles, null, mp.y);
            if (!mob.lungeHitDone && distXZ(player.pos, mp) < 2.35) {
              mob.lungeHitDone = true;
              const isSSJ = (state.superMachistaTimer || 0) > 0;
              const dmg = isSSJ ? Math.max(5, Math.round(38 * 0.35)) : 38;
              const ins = isSSJ ? 2 : 7;
              state.playerHp = Math.max(0, state.playerHp - dmg);
              state.insanity = THREE.MathUtils.clamp(state.insanity + ins, 0, 100);
              if (typeof triggerDamageFeedback === "function") triggerDamageFeedback(isSSJ ? 0.25 : 0.6);
              sfx.play("hit");
              spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), isSSJ ? 0xfacc15 : 0xff1e42, 20);
              spawnFloatingText(player.pos.clone().add(new THREE.Vector3(0, 2.2, 0)), isSSJ ? `⚡ RESISTIDO! -${dmg} HP` : `😈 INVESTIDA! -${dmg} HP`, isSSJ ? "#facc15" : "#ef4444");
              updateHUD();
              if (state.playerHp <= 0) {
                triggerPlayerDeath("dark_forest");
                return;
              }
            }
            continue;
          }
          // Falas da Cleide chamando o Alyffer pelos nomes errados e cobrando atividades de Física!
          if (typeof mob.tauntCd !== "number") mob.tauntCd = 1.6 + mi * 0.8;
          mob.tauntCd = Math.max(0, mob.tauntCd - dt);
          if (isChasing && mob.tauntCd <= 0 && dToP < 22.0) {
            mob.tauntCd = 3.8 + Math.random() * 2.2;
            const cNames = ["Alefe", "Afrer", "Alaifi", "Aloifi", "Alaifo", "Alife", "Alefre"];
            const cName = cNames[Math.floor(Math.random() * cNames.length)];
            const cLines = [
              `${cName}!! Cadê as atividades de Física?!`,
              `${cName}, entrega logo as atividades de Física!!`,
              `${cName}!! Você não entregou as atividades de Física!`,
              `Ô ${cName}! Entrega as atividades de Física AGORA!`,
              `${cName}, sem as atividades de Física você não passa!`,
            ];
            const cMsg = cLines[Math.floor(Math.random() * cLines.length)];
            spawnFloatingText(mp.clone().add(new THREE.Vector3(0, 3.45, 0)), `😈 "${cMsg}"`, "#fda4af");
          }
          if (isChasing && mob.specialCd <= 0 && dToP > 4.5 && dToP < 13.5) {
            mob.specialCd = 4.6;
            mob.lungePrep = 0.45;
            const cNames = ["Alefe", "Afrer", "Alaifi", "Aloifi", "Alaifo", "Alife", "Alefre"];
            const cn = cNames[Math.floor(Math.random() * cNames.length)];
            spawnFloatingText(mp.clone().add(new THREE.Vector3(0, 3.3, 0)), `😈 ${cn.toUpperCase()}, ENTREGA A DE FÍSICA!!`, "#f43f5e");
            continue;
          }
        }

        // Especial da Abelha Rainha: Disparo de Ferrão Amaldiçoado à distância!
        if (mob.kind === "abelha_rainha" && isChasing && mob.specialCd <= 0 && dToP > 5.2 && dToP < 21.0) {
          mob.specialCd = 3.5;
          const bMesh = new THREE.Mesh(
            new THREE.ConeGeometry(0.14, 0.72, 6),
            new THREE.MeshBasicMaterial({ color: 0xe879f9 })
          );
          const origin = mp.clone().add(new THREE.Vector3(0, -0.1, 0));
          const targetP = player.pos.clone().add(new THREE.Vector3(0, 1.15, 0));
          const vel = targetP.sub(origin).normalize().multiplyScalar(17.5);
          bMesh.position.copy(origin);
          bMesh.lookAt(origin.clone().add(vel));
          bMesh.rotateX(Math.PI / 2);
          exteriorGroup.add(bMesh);
          darkForestProjectiles.push({ mesh: bMesh, vel, life: 2.2, dmg: 28 });
          spawnParticles(origin, 0xc026d3, 10);
          spawnFloatingText(mp.clone().add(new THREE.Vector3(0, 1.4, 0)), "👑🐝 FERRÃO MALDITO!", "#e879f9");
        }

        let tx = mob.home.x + Math.cos(state.animTime * 0.55 + mob.phase) * 4.2;
        let tz = mob.home.z + Math.sin(state.animTime * 0.45 + mob.phase) * 4.2;
        if (isChasing) {
          tx = player.pos.x;
          tz = player.pos.z;
        }
        const mdx = tx - mp.x;
        const mdz = tz - mp.z;
        const md = Math.hypot(mdx, mdz) || 0.01;
        const stopD = isChasing ? (mob.kind === "abelha_rainha" ? 2.0 : 1.85) : 0.3;
        if (md > stopD) {
          const spd = isChasing ? (mob.kind === "abelha_rainha" ? 7.0 : 6.4) : 1.9;
          mp.x = THREE.MathUtils.clamp(mp.x + (mdx / md) * spd * dt, -328, -142);
          mp.z = THREE.MathUtils.clamp(mp.z + (mdz / md) * spd * dt, -6, 100);
          if (mob.kind === "cleide" && typeof resolveEntityObstacles === "function") {
            resolveEntityObstacles(mp, 0.58, obstacles, null, mp.y);
          }
          mob.mesh.rotation.y = Math.atan2(mdx, mdz);
        }

        if (mob.kind === "abelha_rainha") {
          const hoverBase = isChasing && dToP < 3.8 ? 1.45 : 2.35;
          mp.y = THREE.MathUtils.lerp(mp.y, hoverBase + Math.sin(state.animTime * 8.0 + mob.phase) * 0.30, Math.min(1, 6 * dt));
          if (mob.wings) {
            const flap = Math.sin(state.animTime * 38 + mob.phase) * 0.68;
            mob.wings.forEach((w) => { w.group.rotation.z = w.side * (0.22 + flap); });
          }
          if (mob.legs) {
            mob.legs.forEach((lg) => {
              lg.group.rotation.x = Math.sin(state.animTime * 9 + lg.idx * 1.4 + mob.phase) * 0.22;
            });
          }
          if (mob.mandibles) {
            const snap = Math.abs(Math.sin(state.animTime * (isChasing ? 12 : 4) + mob.phase)) * 0.35;
            mob.mandibles.forEach((mn) => { mn.group.rotation.y = mn.side * snap; });
          }
          if (mob.venomOrb) {
            const vs = 0.85 + Math.sin(state.animTime * 8 + mob.phase) * 0.25;
            mob.venomOrb.scale.setScalar(vs);
          }
        } else {
          mp.y = 0.08 + Math.sin(state.animTime * (isChasing ? 9 : 3.5) + mob.phase) * 0.14;
          if (mob.lArm && mob.rArm) {
            const sw = Math.sin(state.animTime * (isChasing ? 13 : 4.2) + mob.phase);
            mob.lArm.rotation.x = isChasing ? -1.15 + sw * 0.62 : sw * 0.22;
            mob.rArm.rotation.x = isChasing ? -1.15 - sw * 0.62 : -sw * 0.22;
          }
          if (mob.halo) mob.halo.rotation.z += dt * (isChasing ? 3.2 : 1.1);
          if (mob.auraRing) mob.auraRing.rotation.z -= dt * 1.6;
          if (mob.heart) {
            const hs = 0.9 + Math.abs(Math.sin(state.animTime * 6.5 + mob.phase)) * 0.32;
            mob.heart.scale.setScalar(hs);
          }
          if (mob.jawG) {
            mob.jawG.rotation.x = isChasing ? 0.18 + Math.abs(Math.sin(state.animTime * 9 + mob.phase)) * 0.34 : 0.06;
          }
          if (mob.cloakStrips) {
            mob.cloakStrips.forEach((cs) => {
              cs.pivot.rotation.x = Math.sin(state.animTime * (isChasing ? 8 : 3.2) + cs.idx * 0.9 + mob.phase) * 0.16;
            });
          }
          if (mob.backTendrils) {
            mob.backTendrils.forEach((bt) => {
              bt.group.rotation.y = bt.side * (0.12 + Math.sin(state.animTime * 5 + bt.idx + mob.phase) * 0.14);
            });
          }
        }

        if (isChasing && dToP < 2.45 && mob.attackCd <= 0) {
          mob.attackCd = mob.kind === "abelha_rainha" ? 1.15 : 1.05;
          const isSSJ = (state.superMachistaTimer || 0) > 0;
          const baseDmg = mob.kind === "abelha_rainha" ? 36 : 32;
          const baseIns = mob.kind === "abelha_rainha" ? 8 : 5;
          const dmg = isSSJ ? Math.max(5, Math.round(baseDmg * 0.35)) : baseDmg;
          const ins = isSSJ ? Math.max(1, Math.round(baseIns * 0.25)) : baseIns;
          state.playerHp = Math.max(0, state.playerHp - dmg);
          state.insanity = THREE.MathUtils.clamp(state.insanity + ins, 0, 100);
          if (typeof triggerDamageFeedback === "function") triggerDamageFeedback(isSSJ ? 0.22 : 0.55);
          sfx.play("hit");
          spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), isSSJ ? 0xfacc15 : 0xef4444, 16);
          spawnFloatingText(player.pos.clone().add(new THREE.Vector3(0, 2.1, 0)), isSSJ ? `⚡ RESISTIDO! -${dmg} HP` : `${mob.emoji} -${dmg} HP!`, isSSJ ? "#facc15" : "#ef4444");
          updateHUD();
          if (state.playerHp <= 0) {
            triggerPlayerDeath("dark_forest");
            return;
          }
        }
      }
    }

    // Projéteis de Ferrão Maldito das Abelhas Rainhas
    if (typeof darkForestProjectiles !== "undefined" && darkForestProjectiles.length > 0) {
      for (let pi = darkForestProjectiles.length - 1; pi >= 0; pi--) {
        const pr = darkForestProjectiles[pi];
        pr.life -= dt;
        pr.mesh.position.addScaledVector(pr.vel, dt);
        let remove = pr.life <= 0 || pr.mesh.position.y < 0.05;
        if (!remove && state.location === "yard" && state.mode === "playing" && !state.isSleeping) {
          const hitD = distXZ(pr.mesh.position, player.pos);
          if (hitD < 0.95 && Math.abs(pr.mesh.position.y - (player.pos.y + 1.05)) < 1.2) {
            remove = true;
            const isSSJ = (state.superMachistaTimer || 0) > 0;
            const dmg = isSSJ ? Math.max(4, Math.round(pr.dmg * 0.35)) : pr.dmg;
            const ins = isSSJ ? 1 : 6;
            state.playerHp = Math.max(0, state.playerHp - dmg);
            state.insanity = THREE.MathUtils.clamp(state.insanity + ins, 0, 100);
            if (typeof triggerDamageFeedback === "function") triggerDamageFeedback(isSSJ ? 0.2 : 0.5);
            sfx.play("hit");
            spawnParticles(pr.mesh.position.clone(), isSSJ ? 0xfacc15 : 0xd946ef, 16);
            spawnFloatingText(player.pos.clone().add(new THREE.Vector3(0, 2.1, 0)), isSSJ ? `⚡ VENENO RESISTIDO! -${dmg} HP` : `🐝 VENENO -${dmg} HP!`, isSSJ ? "#facc15" : "#e879f9");
            updateHUD();
            if (state.playerHp <= 0) {
              exteriorGroup.remove(pr.mesh);
              darkForestProjectiles.splice(pi, 1);
              triggerPlayerDeath("dark_forest");
              return;
            }
          }
        }
        if (remove) {
          exteriorGroup.remove(pr.mesh);
          darkForestProjectiles.splice(pi, 1);
        }
      }
    }

    // Onça Domada: descansa no Estábulo OU segue o Alyffer e defende a fazenda!
    if (tamedJaguarEntity && state.hasTamedJaguar) {
      const tj = tamedJaguarEntity;
      if (state.tamedJaguarInBarn) {
        tj.mesh.visible = state.landLevel >= 1;
        tj.mesh.position.set(-50.3, 0.14, -21.2);
        tj.mesh.rotation.set(0, 0.4, 0);
        setJagTagVisible(tj, false);
        if (tj.tail) tj.tail.rotation.y = Math.sin(state.animTime * 2.5) * 0.15;
        state.tamedJaguarHp = Math.min(state.tamedJaguarMaxHp || 120, state.tamedJaguarHp + dt * 4);
      } else {
      tj.mesh.visible = true;
      if (state.tamedJaguarDown) {
        tj.mesh.rotation.z = Math.PI / 2;
        tj.mesh.position.y = 0.45;
        for (const lg of tj.legs || []) lg.rotation.x = 0;
        if (tj.tail) tj.tail.rotation.y = 0;
        state.tamedJaguarRecoverTimer = Math.max(0, state.tamedJaguarRecoverTimer - dt);
        if (state.tamedJaguarRecoverTimer <= 0) {
          state.tamedJaguarDown = false;
          state.tamedJaguarHp = Math.round((state.tamedJaguarMaxHp || 120) * 0.5);
          tj.mesh.rotation.z = 0;
          tj.mesh.position.y = 0;
          updateHUD();
          showToast("🐆", "ONÇA SE RECUPEROU!", `Ela levantou com ${state.tamedJaguarHp}/${state.tamedJaguarMaxHp || 120} HP!`);
        }
      } else if (!state.ridingJaguar) {
        setJagTagVisible(tj, true);
        tj.mesh.rotation.z = 0;
        let tgt = player.pos;
        let huntType = null;
        if (state.jaguar.active && jaguarEntity) {
          tgt = jaguarEntity.mesh.position;
          huntType = "jaguar";
        } else if (alligatorEntity && alligatorEntity.alive && distXZ(player.pos, alligatorEntity.mesh.position) < 26.0) {
          tgt = alligatorEntity.mesh.position;
          huntType = "alligator";
        } else if (typeof darkForestMobs !== "undefined" && darkForestMobs.length > 0 && darkForestMobs.some((m) => m.alive && distXZ(player.pos, m.mesh.position) < 22.0)) {
          let bestM = null, bestD = 22.0;
          for (const m of darkForestMobs) {
            if (!m.alive) continue;
            const d = distXZ(player.pos, m.mesh.position);
            if (d < bestD) { bestD = d; bestM = m; }
          }
          if (bestM) { tgt = bestM.mesh.position; huntType = "dark_mob"; tj._huntMob = bestM; }
        } else if (dogOrelha && dogOrelha.angry && !dogOrelha.ragdoll) {
          tgt = dogOrelha.mesh.position;
          huntType = "orelha";
        }
        const hunting = !!huntType;
        const tdx = tgt.x - tj.mesh.position.x;
        const tdz = tgt.z - tj.mesh.position.z;
        const td = Math.hypot(tdx, tdz) || 0.01;
        const followDist = hunting ? 1.7 : 3.2;
        if (td > followDist) {
          const sp = hunting ? 6.6 : td > 8 ? 6.5 : 3.6;
          tj.mesh.position.x += (tdx / td) * sp * dt;
          tj.mesh.position.z += (tdz / td) * sp * dt;
          tj.mesh.rotation.y = Math.atan2(tdx, tdz);
          const gallop = Math.sin(state.animTime * (sp > 5 ? 15 : 10)) * 0.62;
          tj.mesh.position.y = getYardEntityFloorY(tj.mesh.position.x, tj.mesh.position.z) + Math.abs(gallop) * 0.05;
          if (tj.legs && tj.legs.length === 4) {
            tj.legs[0].rotation.x = gallop;
            tj.legs[3].rotation.x = gallop;
            tj.legs[1].rotation.x = -gallop;
            tj.legs[2].rotation.x = -gallop;
          }
          if (tj.tail) tj.tail.rotation.y = Math.sin(state.animTime * 11) * 0.32;
        } else {
          tj.mesh.position.y = THREE.MathUtils.lerp(tj.mesh.position.y, getYardEntityFloorY(tj.mesh.position.x, tj.mesh.position.z), 10 * dt);
          if (tj.legs) {
            tj.legs.forEach((lg) => {
              lg.rotation.x = THREE.MathUtils.lerp(lg.rotation.x, 0, 10 * dt);
            });
          }
          if (tj.tail) tj.tail.rotation.y = Math.sin(state.animTime * 3.5) * 0.18;
        }
        tj.attackCd = Math.max(0, tj.attackCd - dt);
        if (hunting && td <= 2.25 && tj.attackCd <= 0) {
          tj.attackCd = 1.2;
          sfx.play("roar");
          if (huntType === "jaguar" && state.jaguar.active) {
            damageJaguar(24, tj.mesh.position, 2.0);
            spawnFloatingText(jaguarEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.5, 0)), "🐆 -24 HP!", "#f59e0b");
            if (state.jaguar.hp <= 0) defeatJaguar("tamed");
          } else if (huntType === "alligator" && alligatorEntity && alligatorEntity.alive) {
            damageAlligator(24, tj.mesh.position, 2.2);
            spawnFloatingText(alligatorEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.3, 0)), "🐆 -24 HP 🐊!", "#f59e0b");
          } else if (huntType === "dark_mob" && tj._huntMob && tj._huntMob.alive) {
            damageDarkForestMob(tj._huntMob, 28, tj.mesh.position, 9.0);
          } else if (huntType === "orelha" && dogOrelha && dogOrelha.angry) {
            const odx = dogOrelha.mesh.position.x - tj.mesh.position.x;
            const odz = dogOrelha.mesh.position.z - tj.mesh.position.z;
            const od = Math.hypot(odx, odz) || 1;
            dogOrelha.vel.set((odx / od) * 16, 8.5, (odz / od) * 16);
            dogOrelha.angVel.set(10, 10, -10);
            dogOrelha.ragdoll = true;
            dogOrelha.ragdollTimer = 2.2;
            spawnFloatingText(dogOrelha.mesh.position.clone().add(new THREE.Vector3(0, 1.3, 0)), "🐆 DEFENDEU!", "#facc15");
          }
          updateHUD();
        }
      }
      }
    }

    // Jacaré Domado: descansa no tanquinho do Estábulo OU segue o Alyffer e defende com mordida pesada de 34 HP!
    if (typeof tamedAlligatorEntity !== "undefined" && tamedAlligatorEntity && state.hasTamedAlligator) {
      const tg = tamedAlligatorEntity;
      if (state.tamedAlligatorInBarn) {
        tg.mesh.visible = state.landLevel >= 1;
        tg.mesh.position.set(-40.9, 0.24, -21.2);
        tg.mesh.rotation.set(0, -0.5, 0);
        state.tamedAlligatorHp = Math.min(state.tamedAlligatorMaxHp || 180, (state.tamedAlligatorHp || 180) + dt * 5);
      } else if (!state.ridingAlligator) {
        tg.mesh.visible = true;
        let gTgt = player.pos;
        let gHuntType = null;
        if (state.jaguar.active && jaguarEntity) {
          gTgt = jaguarEntity.mesh.position;
          gHuntType = "jaguar";
        } else if (alligatorEntity && alligatorEntity.alive && distXZ(player.pos, alligatorEntity.mesh.position) < 28.0) {
          gTgt = alligatorEntity.mesh.position;
          gHuntType = "alligator";
        } else if (dogOrelha && dogOrelha.angry && !dogOrelha.ragdoll) {
          gTgt = dogOrelha.mesh.position;
          gHuntType = "orelha";
        }
        const gHunt = !!gHuntType;
        const gdx = gTgt.x - tg.mesh.position.x;
        const gdz = gTgt.z - tg.mesh.position.z;
        const gd = Math.hypot(gdx, gdz) || 0.01;
        const gFollow = gHunt ? 1.9 : 3.8;
        if (gd > gFollow) {
          const gSp = gHunt ? 6.0 : gd > 8 ? 5.8 : 3.4;
          tg.mesh.position.x += (gdx / gd) * gSp * dt;
          tg.mesh.position.z += (gdz / gd) * gSp * dt;
          tg.mesh.rotation.y = Math.atan2(gdx, gdz);
          tg.mesh.position.y = Math.max(getFloorYAt(tg.mesh.position.x, tg.mesh.position.z) + 0.04, LAKE_WATER_Y - 0.14);
        }
        tg.attackCd = Math.max(0, (tg.attackCd || 0) - dt);
        if (gHunt && gd <= 2.45 && tg.attackCd <= 0) {
          tg.attackCd = 1.3;
          sfx.play("roar");
          if (gHuntType === "jaguar" && state.jaguar.active) {
            damageJaguar(34, tg.mesh.position, 2.8);
            spawnFloatingText(jaguarEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.5, 0)), "🐊 -34 HP!", "#10b981");
            if (state.jaguar.hp <= 0) defeatJaguar("tamed");
          } else if (gHuntType === "alligator" && alligatorEntity && alligatorEntity.alive) {
            damageAlligator(34, tg.mesh.position, 2.8);
            spawnFloatingText(alligatorEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.3, 0)), "🐊 -34 HP!", "#10b981");
          } else if (gHuntType === "orelha" && dogOrelha && dogOrelha.angry) {
            const odx = dogOrelha.mesh.position.x - tg.mesh.position.x;
            const odz = dogOrelha.mesh.position.z - tg.mesh.position.z;
            const od = Math.hypot(odx, odz) || 1;
            dogOrelha.vel.set((odx / od) * 18, 9.0, (odz / od) * 18);
            dogOrelha.angVel.set(11, 10, -11);
            dogOrelha.ragdoll = true;
            dogOrelha.ragdollTimer = 2.4;
            spawnFloatingText(dogOrelha.mesh.position.clone().add(new THREE.Vector3(0, 1.3, 0)), "🐊 DEFENDEU!", "#10b981");
          }
          updateHUD();
        }
      }
    }

    // Animais pastando
    livestockEntities.forEach((ent) => {
      const a = ent.animal;
      if (ent.blastTimer > 0 && ent.blastVel) {
        ent.blastTimer -= dt;
        ent.blastVel.y -= 23.0 * dt;
        const bFarm = getFarmBounds();
        ent.mesh.position.x = THREE.MathUtils.clamp(ent.mesh.position.x + ent.blastVel.x * dt, bFarm.minX + 1, bFarm.maxX - 1);
        ent.mesh.position.z = THREE.MathUtils.clamp(ent.mesh.position.z + ent.blastVel.z * dt, -30.0, 32.0);
        ent.mesh.position.y += ent.blastVel.y * dt;
        ent.mesh.rotation.x += (ent.blastSpinX || 8) * dt;
        ent.mesh.rotation.z += (ent.blastSpinZ || -8) * dt;
        const aFloor = Math.max(0, getFloorYAt(ent.mesh.position.x, ent.mesh.position.z, ent.mesh.position.y)) + getRagdollGroundOffset(ent.mesh.rotation.x, ent.mesh.rotation.z, 0.62, 0.44);
        if (ent.mesh.position.y <= aFloor) {
          ent.mesh.position.y = aFloor;
          if (Math.abs(ent.blastVel.y) > 2.2) {
            ent.blastVel.y = Math.abs(ent.blastVel.y) * 0.42;
            sfx.play("dig");
          } else {
            ent.blastVel.y = 0;
          }
          ent.blastVel.x *= Math.pow(0.08, dt);
          ent.blastVel.z *= Math.pow(0.08, dt);
          ent.blastSpinX *= Math.pow(0.05, dt);
          ent.blastSpinZ *= Math.pow(0.05, dt);
        }
        a.x = ent.mesh.position.x;
        a.z = ent.mesh.position.z;
        if (ent.blastTimer <= 0 && ent.mesh.position.y <= aFloor + 0.06) {
          ent.blastTimer = 0;
          ent.mesh.position.y = 0;
          ent.mesh.rotation.x = 0;
          ent.mesh.rotation.z = 0;
          ent.wait = 0.2;
        }
        return;
      }
      if (ent.woolGroup) ent.woolGroup.visible = !a.sheared;
      ent.mesh.scale.setScalar(a.isBaby ? 0.65 : 1);
      ent.readyHalo.visible = !!a.hasProduct;
      if (a.hasProduct) {
        ent.readyHalo.rotation.y += 2.4 * dt;
        ent.readyHalo.position.y = 2.25 + Math.sin(state.animTime * 3 + a.id) * 0.12;
      }
      const pen = getAnimalPenBounds(a.type);
      // Foge da Onça se ela estiver perto (dentro do próprio cercado)!
      let fleeing = false;
      if (state.jaguar.active && jaguarEntity && distXZ(ent.mesh.position, jaguarEntity.mesh.position) < 7) {
        fleeing = true;
        const fx = ent.mesh.position.x - jaguarEntity.mesh.position.x;
        const fz = ent.mesh.position.z - jaguarEntity.mesh.position.z;
        const fl = Math.hypot(fx, fz) || 1;
        ent.target.set(
          THREE.MathUtils.clamp(ent.mesh.position.x + (fx / fl) * 4, pen.minX, pen.maxX),
          0,
          THREE.MathUtils.clamp(ent.mesh.position.z + (fz / fl) * 4, pen.minZ, pen.maxZ)
        );
        ent.wait = 0;
      }
      if (ent.wait > 0) {
        ent.wait -= dt;
        ent.legs.forEach((leg) => {
          leg.rotation.x = THREE.MathUtils.lerp(leg.rotation.x, 0, 10 * dt);
        });
        if (ent.head) {
          ent.head.rotation.x = THREE.MathUtils.lerp(
            ent.head.rotation.x,
            0.16 + Math.sin(state.animTime * 2.6 + a.id) * 0.1,
            6 * dt
          );
        }
        if (ent.wait <= 0) {
          ent.target.set(
            pen.minX + Math.random() * (pen.maxX - pen.minX),
            0,
            pen.minZ + Math.random() * (pen.maxZ - pen.minZ)
          );
        }
      } else {
        const adx = ent.target.x - ent.mesh.position.x;
        const adz = ent.target.z - ent.mesh.position.z;
        const ad = Math.hypot(adx, adz);
        if (ad < 0.25) {
          ent.wait = 2.5 + Math.random() * 4;
        } else {
          const sp = fleeing ? 3.4 : 1.1;
          ent.mesh.position.x = THREE.MathUtils.clamp(ent.mesh.position.x + (adx / ad) * sp * dt, pen.minX, pen.maxX);
          ent.mesh.position.z = THREE.MathUtils.clamp(ent.mesh.position.z + (adz / ad) * sp * dt, pen.minZ, pen.maxZ);
          a.x = ent.mesh.position.x;
          a.z = ent.mesh.position.z;
          ent.mesh.rotation.y = Math.atan2(adx, adz);
          if (ent.head) ent.head.rotation.x = THREE.MathUtils.lerp(ent.head.rotation.x, 0, 8 * dt);
          const lc = Math.sin(state.animTime * (fleeing ? 14 : 7)) * 0.45;
          ent.legs.forEach((leg, i) => (leg.rotation.x = i % 3 === 0 ? lc : -lc));
        }
      }
    });
  } else {
    // Se sair do quintal, a Onça recua para a mata
    if (state.jaguar.active && jaguarEntity) {
      state.jaguar.active = false;
      state.jaguar.spawnCooldown = 45;
      jaguarEntity.mesh.visible = false;
    }
  }

  // Física da Bola de Basquete 3D na Quadra Aberta da ETECAMP (drible + arremesso na cesta isolada!)
  if (state.location === "etec" && etecBall && etecBall.mesh) {
    const bPos = etecBall.mesh.position;
    if (etecBall.scoredCd > 0) etecBall.scoredCd = Math.max(0, etecBall.scoredCd - dt);
    const groundY = bPos.x > -15.5 ? 0.385 : 0.405;
    const bdx = bPos.x - player.pos.x;
    const bdz = bPos.z - player.pos.z;
    const bDist = Math.hypot(bdx, bdz);
    if (bDist < 0.88 && bPos.y < groundY + 0.55 && player.jumpOffset < 0.65) {
      const nx = bDist > 0.02 ? bdx / bDist : Math.sin(player.facingYaw);
      const nz = bDist > 0.02 ? bdz / bDist : Math.cos(player.facingYaw);
      const pushSpeed = moving ? (state.vaselinaTimer > 0 ? 10.5 : 7.5) : 3.8;
      if (Math.hypot(etecBall.vx, etecBall.vz) < 1.8) sfx.play("phone_tap");
      etecBall.vx = nx * pushSpeed;
      etecBall.vz = nz * pushSpeed;
      etecBall.vy = Math.max(etecBall.vy, moving ? 2.5 : 1.4);
      bPos.x = player.pos.x + nx * 0.90;
      bPos.z = player.pos.z + nz * 0.90;
    }

    const speedH = Math.hypot(etecBall.vx, etecBall.vz);
    const airborne = bPos.y > groundY + 0.005 || Math.abs(etecBall.vy) > 0.04;
    if (speedH > 0.02 || airborne) {
      if (airborne) {
        etecBall.vy -= 18.5 * dt;
        bPos.y += etecBall.vy * dt;
      }
      bPos.x += etecBall.vx * dt;
      bPos.z += etecBall.vz * dt;
      etecBall.mesh.rotation.x += etecBall.vz * dt * 3.1;
      etecBall.mesh.rotation.z -= etecBall.vx * dt * 3.1;

      if (bPos.y <= groundY) {
        bPos.y = groundY;
        if (etecBall.vy < -1.15) {
          etecBall.vy = -etecBall.vy * 0.56;
          sfx.play("phone_tap");
        } else {
          etecBall.vy = 0;
        }
        const damp = Math.exp(-2.1 * dt);
        etecBall.vx *= damp;
        etecBall.vz *= damp;
        if (speedH < 0.05) {
          etecBall.vx = 0;
          etecBall.vz = 0;
        }
      }

      // Rebote direto na parede oeste do prédio onde a rede está colada (x = -11.0)!
      if (bPos.x > -11.28) {
        bPos.x = -11.28;
        etecBall.vx = -Math.abs(etecBall.vx) * 0.62;
      }

      // Cesta! Bola descendo pelo aro colado na parede oeste
      const rimDist = Math.hypot(bPos.x - ETEC_HOOP_RIM.x, bPos.z - ETEC_HOOP_RIM.z);
      if (etecBall.vy < 0 && etecBall.scoredCd <= 0 && rimDist < 0.52 && Math.abs(bPos.y - ETEC_HOOP_RIM.y) < 0.54) {
        etecBall.scoredCd = 1.6;
        etecBall.vx = -0.85;
        etecBall.vz *= 0.2;
        sfx.play("goal");
        spawnParticles(ETEC_HOOP_RIM.clone(), 0xf97316, 24);
        spawnParticles(ETEC_HOOP_RIM.clone(), 0xfacc15, 16);
        spawnFloatingText(ETEC_HOOP_RIM, "🏀 CESTA!!", "#f97316");
        if (!state.goalScoredToday) {
          state.goalScoredToday = true;
          state.money += 10;
          state.insanity = Math.max(0, state.insanity - 10);
          if (state.insanity < 100) state.isCrazy = false;
          showDayBanner("🏀 CESTA NA QUADRA DA ETECAMP! +R$ 10 & -10% INSANIDADE!");
          if (typeof trackGoalProgress === "function") trackGoalProgress("hoop", 1);
          updateHUD();
          saveGame();
        }
      }

      if (bPos.x > -11.28) {
        bPos.x = -11.28;
        etecBall.vx = -Math.abs(etecBall.vx) * 0.68;
      } else if (bPos.x < -30.6) {
        bPos.x = -30.6;
        etecBall.vx = Math.abs(etecBall.vx) * 0.68;
      }
      if (bPos.z < -3.05) {
        bPos.z = -3.05;
        etecBall.vz = Math.abs(etecBall.vz) * 0.68;
      } else if (bPos.z > 15.45) {
        bPos.z = 15.45;
        etecBall.vz = -Math.abs(etecBall.vz) * 0.68;
      }
    }
  }

  // Menino Maluquinho no Terminal à Noite (>= 18:30): persegue e atormenta o Alyffer!
  const MALUQUINHO_LINES = [
    "OI MOÇO!! TEM JOGUINHO NO SEU CELULAR?! HEHEHE!!",
    "A PANELA NA MINHA CABEÇA TÁ PEGANDO WI-FI DO TERMINAL!!",
    "EI ALYFFER!! VAI PERDER O ÔNIBUS 402!! KKKKKKK!!",
    "MOÇO, ME DÁ UMA ALFACE E R$ 2 PRO PASTEL?! POR FAVORZINHOOO!!",
    "PÓ-PÓ-PÓ!! TÔ TE PERSEGUINDO ATÉ A LINHA 7-RUBI!!",
    "VOCÊ É O MACHO DE PAU ARCADO?! DEIXA EU MEXER NA SUA CESTA!!",
  ];
  const isNightTerminal = state.location === "terminal" && (state.dayMinutes >= 18.5 * 60 || state.dayMinutes < 5.5 * 60);
  if (isNightTerminal && maluquinhoEntity) {
    if (!state.maluquinho.active) {
      state.maluquinho.active = true;
      const sx = player.pos.x > -4 ? -15.5 : 4.5;
      const sz = player.pos.z > 2 ? -5.0 : 9.5;
      maluquinhoEntity.mesh.position.set(sx, getFloorYAt(sx, sz), sz);
      maluquinhoEntity.mesh.visible = true;
      state.maluquinho.tormentCd = 1.2;
      state.maluquinho.bubbleTimer = 0;
      if (!state.maluquinho.announced) {
        state.maluquinho.announced = true;
        sfx.play("maluquinho");
        showDayBanner("🍲 CUIDADO! O MENINO MALUQUINHO APARECEU NO TERMINAL À NOITE!");
        
      }
    }
    const mx = maluquinhoEntity.mesh.position.x;
    const mz = maluquinhoEntity.mesh.position.z;
    const dx = player.pos.x - mx;
    const dz = player.pos.z - mz;
    const dist = Math.hypot(dx, dz) || 0.01;

    if (maluquinhoEntity.ragdoll) {
      // Ragdoll após levar chute (com colisão sólida nos obstáculos do Terminal!)
      maluquinhoEntity.ragdollTimer -= dt;
      maluquinhoEntity.vel.y -= 23.0 * dt;
      // Menino Maluquinho atravessa as paredes do Terminal ao ser lançado!
      maluquinhoEntity.mesh.position.x = mx + maluquinhoEntity.vel.x * dt;
      maluquinhoEntity.mesh.position.z = mz + maluquinhoEntity.vel.z * dt;
      maluquinhoEntity.mesh.position.y += maluquinhoEntity.vel.y * dt;

      const mRx = maluquinhoEntity.bodyGroup ? maluquinhoEntity.bodyGroup.rotation.x : 0;
      const mRz = maluquinhoEntity.bodyGroup ? maluquinhoEntity.bodyGroup.rotation.z : 0;
      const floorNow = getFloorYAt(maluquinhoEntity.mesh.position.x, maluquinhoEntity.mesh.position.z, maluquinhoEntity.mesh.position.y);
      const mMinY = floorNow + Math.max(0.28, getRagdollGroundOffset(mRx, mRz, 0.85, 0.35));
      if (maluquinhoEntity.mesh.position.y <= mMinY) {
        maluquinhoEntity.mesh.position.y = mMinY;
        if (Math.abs(maluquinhoEntity.vel.y) > 1.8) {
          maluquinhoEntity.vel.y = Math.abs(maluquinhoEntity.vel.y) * 0.42;
          sfx.play("dig");
        } else {
          maluquinhoEntity.vel.y = 0;
        }
        maluquinhoEntity.vel.x *= Math.pow(0.08, dt);
        maluquinhoEntity.vel.z *= Math.pow(0.08, dt);
        maluquinhoEntity.angVel.multiplyScalar(Math.pow(0.06, dt));
      }

      if (maluquinhoEntity.bodyGroup) {
        maluquinhoEntity.bodyGroup.rotation.x += maluquinhoEntity.angVel.x * dt;
        maluquinhoEntity.bodyGroup.rotation.z += maluquinhoEntity.angVel.z * dt;
      }
      const mFlail = Math.sin(state.animTime * 26);
      maluquinhoEntity.lArm.rotation.x = mFlail * 1.4;
      maluquinhoEntity.rArm.rotation.x = -mFlail * 1.4;
      maluquinhoEntity.lLeg.rotation.x = -mFlail * 1.1;
      maluquinhoEntity.rLeg.rotation.x = mFlail * 1.1;

      if (maluquinhoEntity.ragdollTimer <= 0 && maluquinhoEntity.vel.lengthSq() < 1.2) {
        maluquinhoEntity.ragdoll = false;
        maluquinhoEntity.vel.set(0, 0, 0);
        maluquinhoEntity.angVel.set(0, 0, 0);
        if (maluquinhoEntity.bodyGroup) maluquinhoEntity.bodyGroup.rotation.set(0, 0, 0);
        maluquinhoEntity.mesh.position.y = floorNow;
      }
    } else {
      const chaseSpeed = 5.4;
      const maluRunning = dist > 1.7;
      if (maluRunning) {
        const nx = THREE.MathUtils.clamp(mx + (dx / dist) * chaseSpeed * dt, -36.5, 20.4);
        const nz = THREE.MathUtils.clamp(mz + (dz / dist) * chaseSpeed * dt, -25.5, 22.5);
        maluquinhoEntity.mesh.position.x = nx;
        maluquinhoEntity.mesh.position.z = nz;
        resolveEntityObstacles(maluquinhoEntity.mesh.position, 0.52, terminalObstacles, null, 0);
        maluquinhoEntity.mesh.position.y = getFloorYAt(maluquinhoEntity.mesh.position.x, maluquinhoEntity.mesh.position.z);
      }
      const targetMaluYaw = Math.atan2(dx, dz);
      let mDiff = targetMaluYaw - maluquinhoEntity.mesh.rotation.y;
      while (mDiff > Math.PI) mDiff -= Math.PI * 2;
      while (mDiff < -Math.PI) mDiff += Math.PI * 2;
      maluquinhoEntity.mesh.rotation.y += mDiff * Math.min(1, 10 * dt);

      // Animação articulada fluida do Menino Maluquinho (corrida real com braços/pernas em oposição + panela balançando!)
      const baseFloor = getFloorYAt(maluquinhoEntity.mesh.position.x, maluquinhoEntity.mesh.position.z);
      if (maluRunning) {
        const mStride = Math.sin(state.animTime * 14);
        maluquinhoEntity.mesh.position.y = baseFloor + Math.abs(mStride) * 0.11;
        if (maluquinhoEntity.bodyGroup) {
          maluquinhoEntity.bodyGroup.rotation.x = THREE.MathUtils.lerp(maluquinhoEntity.bodyGroup.rotation.x, 0.14, 10 * dt);
          maluquinhoEntity.bodyGroup.rotation.z = mStride * 0.05;
        }
        if (maluquinhoEntity.headGroup) {
          maluquinhoEntity.headGroup.rotation.y = Math.sin(state.animTime * 7) * 0.12;
          maluquinhoEntity.headGroup.rotation.x = -0.06;
        }
        maluquinhoEntity.potGroup.rotation.z = -0.18 + mStride * 0.12;
        maluquinhoEntity.lLeg.rotation.x = -mStride * 0.78;
        maluquinhoEntity.rLeg.rotation.x = mStride * 0.78;
        maluquinhoEntity.lArm.rotation.x = mStride * 0.82;
        maluquinhoEntity.rArm.rotation.x = -mStride * 0.82;
        maluquinhoEntity.lArm.rotation.z = 0.1;
        maluquinhoEntity.rArm.rotation.z = -0.1;
      } else {
        const hop = Math.abs(Math.sin(state.animTime * 10));
        maluquinhoEntity.mesh.position.y = baseFloor + hop * 0.18;
        if (maluquinhoEntity.bodyGroup) {
          maluquinhoEntity.bodyGroup.rotation.x = THREE.MathUtils.lerp(maluquinhoEntity.bodyGroup.rotation.x, 0, 10 * dt);
          maluquinhoEntity.bodyGroup.rotation.z = Math.sin(state.animTime * 10) * 0.06;
        }
        if (maluquinhoEntity.headGroup) {
          maluquinhoEntity.headGroup.rotation.y = Math.sin(state.animTime * 5) * 0.16;
          maluquinhoEntity.headGroup.rotation.x = -0.08;
        }
        maluquinhoEntity.potGroup.rotation.z = -0.18 + Math.sin(state.animTime * 12) * 0.15;
        maluquinhoEntity.lLeg.rotation.x = THREE.MathUtils.lerp(maluquinhoEntity.lLeg.rotation.x, -hop * 0.25, 12 * dt);
        maluquinhoEntity.rLeg.rotation.x = THREE.MathUtils.lerp(maluquinhoEntity.rLeg.rotation.x, -hop * 0.25, 12 * dt);
        maluquinhoEntity.lArm.rotation.x = -2.2 + Math.sin(state.animTime * 14) * 0.35;
        maluquinhoEntity.rArm.rotation.x = -2.2 - Math.sin(state.animTime * 14) * 0.35;
        maluquinhoEntity.lArm.rotation.z = 0.28;
        maluquinhoEntity.rArm.rotation.z = -0.28;
      }
    }

    state.maluquinho.bubbleTimer -= dt;
    if (state.maluquinho.bubbleTimer <= 0) {
      state.maluquinho.bubbleTimer = 3.2;
      state.maluquinho.currentLine = MALUQUINHO_LINES[Math.floor(Math.random() * MALUQUINHO_LINES.length)];
      if (maluquinhoBubbleText) maluquinhoBubbleText.textContent = `"${state.maluquinho.currentLine}"`;
    }
    if (maluquinhoBubble) {
      maluquinhoBubble.classList.remove("hidden");
      headProjVec.set(
        maluquinhoEntity.mesh.position.x,
        maluquinhoEntity.mesh.position.y + 3.25,
        maluquinhoEntity.mesh.position.z
      );
      headProjVec.project(camera);
      const halfPad = Math.min(155, Math.max(85, window.innerWidth * 0.34));
      const sx = THREE.MathUtils.clamp((headProjVec.x * 0.5 + 0.5) * window.innerWidth, halfPad, window.innerWidth - halfPad);
      const sy = THREE.MathUtils.clamp((-headProjVec.y * 0.5 + 0.5) * window.innerHeight, 92, Math.max(100, window.innerHeight - 150));
      maluquinhoBubble.style.left = `${sx}px`;
      maluquinhoBubble.style.top = `${sy}px`;
    }

    // Atormentando o Alyffer quando chega perto!
    state.maluquinho.tormentCd = Math.max(0, state.maluquinho.tormentCd - dt);
    if (!maluquinhoEntity.ragdoll && dist < 2.8 && state.maluquinho.tormentCd <= 0) {
      state.maluquinho.tormentCd = 2.4;
      sfx.play("maluquinho");
      spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.8, 0)), 0x38bdf8, 10);
      addInsanity(8, false);
      spawnFloatingText(player.pos, "🍲 +8% Insanidade", "#f97316");
    }
  } else {
    if (state.maluquinho.active) {
      state.maluquinho.active = false;
      state.maluquinho.announced = false;
      if (maluquinhoEntity) maluquinhoEntity.mesh.visible = false;
    }
    if (maluquinhoBubble) maluquinhoBubble.classList.add("hidden");
  }

  // Cooldown/animação do Esmagão do Macho (3ª pessoa: inclina p/ frente tipo HULK socando o chão!)
  if (state.machoSlamCd > 0) state.machoSlamCd = Math.max(0, state.machoSlamCd - dt);
  if (state.machoSlamTimer > 0) {
    state.machoSlamTimer = Math.max(0, state.machoSlamTimer - dt);
    if (typeof playerMachoModel !== "undefined" && playerMachoModel && playerMachoModel.userData && state.activeTitle === "Macho") {
      const mRig = playerMachoModel.userData;
      const prog = 1.0 - (state.machoSlamTimer / 0.68); // 0 -> 1
      let bodyPitch = 0;
      let bodyDrop = 0;
      let armX = 0;
      let armZ = 0;
      if (prog < 0.34) {
        // Fase 1: prepara erguendo os braços lá no alto e jogando o tronco ligeiramente para trás
        const k = prog / 0.34;
        bodyPitch = -0.22 * k;
        bodyDrop = 0.10 * k;
        armX = -2.85 * k;
        armZ = 0.25 * k;
      } else if (prog < 0.70) {
        // Fase 2: ESMAGÃO TIPO HULK — inclina fortemente para frente e crava os dois punhos no chão!
        const k = Math.min(1, (prog - 0.34) / 0.16);
        bodyPitch = THREE.MathUtils.lerp(-0.22, 0.64, k);
        bodyDrop = THREE.MathUtils.lerp(0.10, -0.26, k);
        armX = THREE.MathUtils.lerp(-2.85, -0.95, k);
        armZ = THREE.MathUtils.lerp(0.25, -0.18, k);
      } else {
        // Fase 3: recuperação suave para postura normal
        const k = (prog - 0.70) / 0.30;
        bodyPitch = THREE.MathUtils.lerp(0.64, 0, k);
        bodyDrop = THREE.MathUtils.lerp(-0.26, 0, k);
        armX = THREE.MathUtils.lerp(-0.95, 0, k);
        armZ = THREE.MathUtils.lerp(-0.18, 0, k);
      }
      playerMachoModel.rotation.x = bodyPitch;
      playerMachoModel.position.y = bodyDrop;
      if (mRig.leftArm) {
        mRig.leftArm.rotation.x = armX;
        mRig.leftArm.rotation.z = -armZ;
      }
      if (mRig.rightArm) {
        mRig.rightArm.rotation.x = armX;
        mRig.rightArm.rotation.z = armZ;
      }
    }
  } else if (typeof playerMachoModel !== "undefined" && playerMachoModel) {
    playerMachoModel.rotation.x = THREE.MathUtils.lerp(playerMachoModel.rotation.x, 0, Math.min(1, 14 * dt));
    playerMachoModel.position.y = THREE.MathUtils.lerp(playerMachoModel.position.y, 0, Math.min(1, 14 * dt));
  }

  // Cooldown e animação da Bundada Aérea do Homem Guloso!
  if (state.gulosoSlamCd > 0) state.gulosoSlamCd = Math.max(0, state.gulosoSlamCd - dt);
  if (state.gulosoSlamTimer > 0) {
    state.gulosoSlamTimer = Math.max(0, state.gulosoSlamTimer - dt);
    const totalT = 1.28;
    const prog = 1.0 - (state.gulosoSlamTimer / totalT); // 0 -> 1
    const gModel = typeof playerGulosoModel !== "undefined" ? playerGulosoModel : null;
    if (prog < 0.48) {
      // Fase 1: Pulo alto em arco (até +5.8m) já abrindo as pernas para frente na pose de sentar!
      const u = prog / 0.48;
      player.jumpOffset = Math.sin(u * Math.PI * 0.5) * 5.8;
      player.vy = 0;
      if (gModel) {
        gModel.position.y = 0;
        gModel.rotation.x = -0.22 * u;
        gModel.scale.set(1.10, 1.10 * (1 + u * 0.08), 1.10);
        const gd = gModel.userData || {};
        if (gd.leftLeg) gd.leftLeg.rotation.x = -1.55 * u;
        if (gd.rightLeg) gd.rightLeg.rotation.x = -1.55 * u;
        if (gd.leftArm) { gd.leftArm.rotation.x = -2.35 * u; gd.leftArm.rotation.z = -0.45 * u; }
        if (gd.rightArm) { gd.rightArm.rotation.x = -2.35 * u; gd.rightArm.rotation.z = 0.45 * u; }
      }
    } else if (prog < 0.72) {
      // Fase 2: Queda meteórica SENTADO DE BUNDA no chão!
      const u = (prog - 0.48) / 0.24;
      player.jumpOffset = (1.0 - u * u) * 5.8;
      player.vy = 0;
      if (gModel) {
        gModel.position.y = -0.42 * u;
        gModel.rotation.x = -0.26;
        gModel.scale.set(1.10 * (1 + u * 0.16), 1.10 * (1 - u * 0.14), 1.10 * (1 + u * 0.16));
        const gd = gModel.userData || {};
        if (gd.leftLeg) gd.leftLeg.rotation.x = -1.62;
        if (gd.rightLeg) gd.rightLeg.rotation.x = -1.62;
        if (gd.leftArm) { gd.leftArm.rotation.x = -2.45; gd.leftArm.rotation.z = -0.52; }
        if (gd.rightArm) { gd.rightArm.rotation.x = -2.45; gd.rightArm.rotation.z = 0.52; }
      }
    } else {
      // Fase 3: Aterrissagem sentada de bunda no chão + squash & stretch + levantar suave!
      player.jumpOffset = 0;
      player.vy = 0;
      if (!state.gulosoSlamHitDone) {
        state.gulosoSlamHitDone = true;
        if (typeof resolveGulosoButtSlamImpact === "function") resolveGulosoButtSlamImpact();
      }
      const u = (prog - 0.72) / 0.28;
      const sitHold = u < 0.45 ? 1.0 : Math.max(0, 1.0 - (u - 0.45) / 0.55);
      if (gModel) {
        gModel.position.y = -0.52 * sitHold;
        gModel.rotation.x = -0.24 * sitHold;
        gModel.scale.set(1.10 * (1 + sitHold * 0.28), 1.10 * (1 - sitHold * 0.26), 1.10 * (1 + sitHold * 0.28));
        const gd = gModel.userData || {};
        if (gd.leftLeg) gd.leftLeg.rotation.x = -1.62 * sitHold;
        if (gd.rightLeg) gd.rightLeg.rotation.x = -1.62 * sitHold;
        if (gd.leftArm) { gd.leftArm.rotation.x = -1.2 * sitHold; gd.leftArm.rotation.z = -0.45 * sitHold; }
        if (gd.rightArm) { gd.rightArm.rotation.x = -1.2 * sitHold; gd.rightArm.rotation.z = 0.45 * sitHold; }
      }
    }
    if (state.gulosoSlamTimer === 0 && gModel) {
      gModel.position.y = 0;
      gModel.rotation.x = 0;
      gModel.scale.setScalar(1.10);
    }
  } else if (typeof playerGulosoModel !== "undefined" && playerGulosoModel) {
    playerGulosoModel.rotation.x = THREE.MathUtils.lerp(playerGulosoModel.rotation.x, 0, Math.min(1, 14 * dt));
    playerGulosoModel.position.y = THREE.MathUtils.lerp(playerGulosoModel.position.y, 0, Math.min(1, 14 * dt));
    playerGulosoModel.scale.lerp(new THREE.Vector3(1.10, 1.10, 1.10), Math.min(1, 12 * dt));
  }

  // Transformação: Super Machista Opressor — CADA FORMA TEM AURA DIFERENTE!
  const AURA_THEMES = {
    "Estudante ETEC": {
      outer: 0xfacc15, mid: 0xf59e0b, inner: 0xfffbeb, ring1: 0xfacc15, ring2: 0xfef08a, bolt: 0xe0f2fe,
      light: 0xfacc15, glow: "inset 0 0 85px rgba(250,204,21,0.44),inset 0 0 28px rgba(245,158,11,0.36)",
      btnShadow: "0 0 16px rgba(250, 204, 21, 0.85)", btnBorder: "#facc15", scale: 1.05,
      tagBg: "rgba(24,14,4,0.88)", tagBorder: "#facc15", tagFg: "#fef08a", tagText: "⚡ SUPER MACHISTA OPRESSOR ⚡",
    },
    "Macho": {
      outer: 0x22c55e, mid: 0x4ade80, inner: 0xdcfce7, ring1: 0x22c55e, ring2: 0x86efac, bolt: 0xecfccb,
      light: 0x22c55e, glow: "inset 0 0 95px rgba(34,197,94,0.48),inset 0 0 32px rgba(74,222,128,0.40)",
      btnShadow: "0 0 18px rgba(34, 197, 94, 0.92)", btnBorder: "#22c55e", scale: 1.35,
      tagBg: "rgba(4,24,12,0.90)", tagBorder: "#22c55e", tagFg: "#bbf7d0", tagText: "💚⚡ SUPER MACHISTA OPRESSOR ⚡💚",
    },
    "PAC": {
      outer: 0x0ea5e9, mid: 0x38bdf8, inner: 0xe0f2fe, ring1: 0x0ea5e9, ring2: 0x7dd3fc, bolt: 0xffffff,
      light: 0x38bdf8, glow: "inset 0 0 88px rgba(14,165,233,0.46),inset 0 0 30px rgba(56,189,248,0.38)",
      btnShadow: "0 0 16px rgba(56, 189, 248, 0.90)", btnBorder: "#38bdf8", scale: 1.02,
      tagBg: "rgba(4,16,28,0.90)", tagBorder: "#38bdf8", tagFg: "#bae6fd", tagText: "💎⚡ SUPER MACHISTA OPRESSOR ⚡💎",
    },
    "Homem Guloso": {
      outer: 0xa855f7, mid: 0xd946ef, inner: 0xfae8ff, ring1: 0xc026d3, ring2: 0xf0abfc, bolt: 0xf5d0fe,
      light: 0xd946ef, glow: "inset 0 0 92px rgba(168,85,247,0.48),inset 0 0 30px rgba(217,70,239,0.40)",
      btnShadow: "0 0 18px rgba(217, 70, 239, 0.90)", btnBorder: "#d946ef", scale: 1.22,
      tagBg: "rgba(22,6,32,0.90)", tagBorder: "#d946ef", tagFg: "#f5d0fe", tagText: "🟣⚡ SUPER MACHISTA OPRESSOR ⚡🟣",
    },
    "Airfryer": {
      outer: 0xf97316, mid: 0xef4444, inner: 0xfef08a, ring1: 0xf97316, ring2: 0xfdba74, bolt: 0xfef08a,
      light: 0xf97316, glow: "inset 0 0 92px rgba(249,115,22,0.50),inset 0 0 32px rgba(239,68,68,0.40)",
      btnShadow: "0 0 18px rgba(249, 115, 22, 0.92)", btnBorder: "#f97316", scale: 0.92,
      tagBg: "rgba(32,10,4,0.90)", tagBorder: "#f97316", tagFg: "#fed7aa", tagText: "🔥🍟 SUPER AIRFRYER 200°C 🍟🔥",
    },
  };
  const activeAuraKey = AURA_THEMES[state.activeTitle] ? state.activeTitle : "Estudante ETEC";
  const auraTheme = AURA_THEMES[activeAuraKey];
  const isBrolyActive = state.activeTitle === "Macho";

  if (state.superMachistaTimer > 0) {
    state.superMachistaTimer = Math.max(0, state.superMachistaTimer - dt);
    if (state.playerHp > 0 && state.playerHp < state.maxHp) {
      state.playerHp = Math.min(state.maxHp, state.playerHp + 2.4 * dt);
    }
    // SUPER AIRFRYER: solta batatas explosivas equilibradas em volta a cada 1.35s!
    if (state.activeTitle === "Airfryer" && state.mode === "playing" && !state.isSleeping) {
      if (typeof window._airfryerFryCd !== "number") window._airfryerFryCd = 0.5;
      window._airfryerFryCd -= dt;
      if (window._airfryerFryCd <= 0) {
        window._airfryerFryCd = 1.50;
        if (!window._airfryerBombs) window._airfryerBombs = [];
        const baseA = state.animTime * 2.1;
        for (let k = 0; k < 3; k++) {
          const ang = baseA + (k / 3) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
          const fg = new THREE.Group();
          const fMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xea580c, emissiveIntensity: 0.75, roughness: 0.45 });
          const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.16), fMat);
          const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 0.14), fMat);
          p2.position.set(0.08, 0.04, 0.05); p2.rotation.z = -0.35;
          const p3 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.14), fMat);
          p3.position.set(-0.08, -0.02, -0.04); p3.rotation.z = 0.32;
          fg.add(p1, p2, p3);
          fg.position.set(player.pos.x, player.pos.y + 1.35, player.pos.z);
          scene.add(fg);
          const hSpd = 7.2 + Math.random() * 4.4;
          window._airfryerBombs.push({
            mesh: fg,
            vel: new THREE.Vector3(Math.cos(ang) * hSpd, 8.2 + Math.random() * 2.2, Math.sin(ang) * hSpd),
            life: 2.5,
            location: state.location,
            dmg: 48,
          });
        }
        spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.4, 0)), 0xf97316, 10);
      }
    }
    if (state.superMachistaTimer === 0) {
      spawnFloatingText(player.pos.clone().add(new THREE.Vector3(0, 2.4, 0)), "⚡ Modo Super Machista encerrou", auraTheme.tagFg);
    }
  }

  // Atualiza batatas explosivas da Super Airfryer!
  if (window._airfryerBombs && window._airfryerBombs.length > 0) {
    for (let fi = window._airfryerBombs.length - 1; fi >= 0; fi--) {
      const fb = window._airfryerBombs[fi];
      fb.life -= dt;
      fb.vel.y -= 20.0 * dt;
      fb.mesh.position.addScaledVector(fb.vel, dt);
      fb.mesh.rotation.x += dt * 9.0;
      fb.mesh.rotation.z += dt * 7.5;
      const fFloor = getFloorYAt(fb.mesh.position.x, fb.mesh.position.z, fb.mesh.position.y);
      let boom = fb.life <= 0 || fb.location !== state.location || fb.mesh.position.y <= fFloor + 0.14;
      if (boom && fb.location === state.location) {
        const bp = fb.mesh.position.clone();
        bp.y = Math.max(bp.y, fFloor + 0.15);
        const blastR = 6.4;
        const dmg = fb.dmg;
        spawnShockwaveRing(bp, 0xf97316, blastR, 0.42);
        spawnParticles(bp, 0xfacc15, 14);
        spawnParticles(bp, 0xef4444, 12);
        sfx.play("hit");
        if (state.location === "yard") {
          if (dogOrelha && distXZ(bp, dogOrelha.mesh.position) <= blastR) {
            const odx = dogOrelha.mesh.position.x - bp.x;
            const odz = dogOrelha.mesh.position.z - bp.z;
            const od = Math.hypot(odx, odz) || 1;
            dogOrelha.vel.set((odx / od) * 34.0, 15.5, (odz / od) * 34.0);
            dogOrelha.angVel.set(16, 14, -14);
            dogOrelha.ragdoll = true;
            dogOrelha.ragdollTimer = 3.4;
            sfx.play("bark");
          }
          if (typeof wildWestJaguars !== "undefined" && Array.isArray(wildWestJaguars)) {
            wildWestJaguars.forEach((wj) => {
              if (wj && wj.alive && !wj.invading && distXZ(bp, wj.mesh.position) <= blastR) {
                damageWildWestJaguar(wj, dmg);
              }
            });
          }
          if (typeof darkForestMobs !== "undefined" && Array.isArray(darkForestMobs)) {
            darkForestMobs.forEach((mob) => {
              if (mob && mob.alive && distXZ(bp, mob.mesh.position) <= blastR) {
                damageDarkForestMob(mob, Math.round(dmg * 0.45), bp, 8.0);
              }
            });
          }
          if (state.jaguar.active && jaguarEntity && distXZ(bp, jaguarEntity.mesh.position) <= blastR) {
            damageJaguar(dmg, bp, 7.0);
            if (state.jaguar.hp <= 0) defeatJaguar("player");
          }
          if (alligatorEntity && alligatorEntity.alive && distXZ(bp, alligatorEntity.mesh.position) <= blastR) {
            damageAlligator(dmg, bp, 7.0);
          }
        } else if (state.location === "etec") {
          if (pdfFightEntity && pdfFightEntity.active && distXZ(bp, pdfFightEntity.mesh.position) <= blastR) {
            damagePdfFight(dmg, pdfFightEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.3, 0)));
          }
          if (filipeEntity && distXZ(bp, filipeEntity.mesh.position) <= blastR) {
            if (filipeEntity.bossMode) damageFilipeBoss(dmg, filipeEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0)), false);
            else if (!filipeEntity.ragdoll) kickFilipe(2.1);
          }
          if (typeof gordaoEntity !== "undefined" && gordaoEntity && gordaoEntity.bossMode && distXZ(bp, gordaoEntity.mesh.position) <= blastR + 0.8) {
            damageGordaoBoss(dmg, gordaoEntity.mesh.position.clone().add(new THREE.Vector3(0, 1.8, 0)), false);
          }
        } else if (state.location === "terminal") {
          if (state.maluquinho.active && maluquinhoEntity && distXZ(bp, maluquinhoEntity.mesh.position) <= blastR) {
            kickMaluquinho(2.1, true);
          }
        }
      }
      if (boom) {
        scene.remove(fb.mesh);
        window._airfryerBombs.splice(fi, 1);
      }
    }
  }

  if (!window._ssjWorldLight && typeof scene !== "undefined" && scene) {
    window._ssjWorldLight = new THREE.PointLight(0xfacc15, 0, 22);
    scene.add(window._ssjWorldLight);
  }
  if (window._ssjWorldLight) {
    const activeSSJLight = (state.superMachistaTimer || 0) > 0;
    window._ssjWorldLight.color.setHex(auraTheme.light);
    window._ssjWorldLight.position.set(player.pos.x, player.pos.y + 2.0, player.pos.z);
    window._ssjWorldLight.intensity = activeSSJLight ? (2.6 + Math.sin(state.animTime * 16) * 0.55) : 0;
  }
  if (!window._ssjScreenGlow && typeof document !== "undefined" && document.body) {
    const gDiv = document.createElement("div");
    gDiv.id = "ssjScreenGlow";
    gDiv.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:12;transition:opacity 0.25s ease;opacity:0;";
    document.body.appendChild(gDiv);
    window._ssjScreenGlow = gDiv;
  }
  if (window._ssjScreenGlow) {
    window._ssjScreenGlow.style.boxShadow = auraTheme.glow;
    window._ssjScreenGlow.style.opacity = (state.superMachistaTimer || 0) > 0 && state.mode === "playing" ? "1" : "0";
  }
  if (typeof playerMesh !== "undefined" && playerMesh && playerMesh.userData && playerMesh.userData.superMachistaGroup) {
    const smg = playerMesh.userData.superMachistaGroup;
    const activeSSJ = (state.superMachistaTimer || 0) > 0;
    smg.visible = activeSSJ;
    if (activeSSJ && smg.userData) {
      const sd = smg.userData;
      const t = state.animTime;
      if (sd.lastThemeKey !== activeAuraKey && sd.mats) {
        sd.lastThemeKey = activeAuraKey;
        sd.mats.auraOuterMat.color.setHex(auraTheme.outer);
        sd.mats.auraMidMat.color.setHex(auraTheme.mid);
        sd.mats.auraInnerMat.color.setHex(auraTheme.inner);
        sd.mats.ringMat1.color.setHex(auraTheme.ring1);
        sd.mats.ringMat2.color.setHex(auraTheme.ring2);
        sd.mats.boltMat.color.setHex(auraTheme.bolt);
        if (sd.ssjTagCanvas && sd.ssjTagTex) {
          const sctx = sd.ssjTagCanvas.getContext("2d");
          sctx.clearRect(0, 0, 420, 56);
          sctx.fillStyle = auraTheme.tagBg;
          sctx.fillRect(6, 6, 408, 44);
          sctx.strokeStyle = auraTheme.tagBorder;
          sctx.lineWidth = 4;
          sctx.strokeRect(6, 6, 408, 44);
          sctx.fillStyle = auraTheme.tagFg;
          sctx.font = "900 20px sans-serif";
          sctx.textAlign = "center";
          sctx.fillText(auraTheme.tagText, 210, 35);
          sd.ssjTagTex.needsUpdate = true;
        }
      }
      if (sd.flameTexOuter) sd.flameTexOuter.offset.y -= dt * 2.4;
      if (sd.flameTexMid) sd.flameTexMid.offset.y -= dt * 3.3;
      if (sd.flameTexInner) sd.flameTexInner.offset.y -= dt * 4.2;
      smg.scale.set(auraTheme.scale, auraTheme.scale, auraTheme.scale);
      if (sd.auraOuter) {
        sd.auraOuter.rotation.y += dt * 5.4;
        const sc = 0.94 + Math.sin(t * 20) * 0.12;
        sd.auraOuter.scale.set(sc, 0.96 + Math.cos(t * 16) * 0.10, sc);
      }
      if (sd.auraMid) sd.auraMid.rotation.y -= dt * 4.2;
      if (sd.auraInner) {
        sd.auraInner.rotation.y -= dt * 7.2;
        const sc2 = 0.92 + Math.cos(t * 24) * 0.14;
        sd.auraInner.scale.set(sc2, 1.02 + Math.sin(t * 18) * 0.12, sc2);
      }
      if (sd.flameBlades) {
        sd.flameBlades.forEach((fb) => {
          const a = fb.baseAng + t * 3.8;
          fb.mesh.position.x = Math.cos(a) * 0.92;
          fb.mesh.position.z = Math.sin(a) * 0.92;
          fb.mesh.position.y = 1.22 + Math.sin(t * 16 + fb.idx) * 0.25;
          fb.mesh.scale.y = 0.85 + Math.abs(Math.sin(t * 14 + fb.idx)) * 0.45;
        });
      }
      if (sd.groundRing) {
        sd.groundRing.rotation.z += dt * 4.2;
        const rs = 0.95 + Math.sin(t * 14) * 0.14;
        sd.groundRing.scale.set(rs, rs, 1);
      }
      if (sd.groundRing2) sd.groundRing2.rotation.z -= dt * 3.0;
      if (sd.lightningBolts) {
        sd.lightningBolts.forEach((b) => {
          const ang = b.baseAng + t * 6.0;
          b.group.position.x = Math.cos(ang) * (0.95 + Math.sin(t * 18 + b.idx) * 0.18);
          b.group.position.z = Math.sin(ang) * (0.95 + Math.cos(t * 18 + b.idx) * 0.18);
          b.group.position.y = 0.75 + ((t * 3.8 + b.idx * 0.38) % 2.25);
          b.group.visible = Math.sin(t * 32 + b.idx * 2.1) > -0.15;
        });
      }
      if (sd.floatPebbles) {
        sd.floatPebbles.forEach((p) => {
          const pa = p.ang + t * 2.8;
          p.mesh.position.x = Math.cos(pa) * 1.32;
          p.mesh.position.z = Math.sin(pa) * 1.32;
          p.mesh.position.y = 0.28 + Math.sin(t * 6.0 + p.idx * 1.2) * 0.26;
          p.mesh.rotation.x += dt * 2.8;
          p.mesh.rotation.y += dt * 3.4;
        });
      }
      if (sd.ssjTagSprite) sd.ssjTagSprite.visible = false;
      if (Math.random() < dt * 16) {
        spawnParticles(
          player.pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.3, 0.3 + Math.random() * 1.9, (Math.random() - 0.5) * 1.3)),
          auraTheme.outer,
          1
        );
      }
    }
  }
  if (state.pdfUltimateCd > 0) {
    state.pdfUltimateCd = Math.max(0, state.pdfUltimateCd - dt);
  }
  if (typeof pdfUltimateBtn !== "undefined" && pdfUltimateBtn) {
    const showPdfBtn = !!state.hasPdfUltimate && state.mode === "playing";
    pdfUltimateBtn.classList.toggle("hidden", !showPdfBtn);
    if (showPdfBtn && typeof pdfUltimateLabel !== "undefined" && pdfUltimateLabel) {
      if ((state.superMachistaTimer || 0) > 0) {
        pdfUltimateLabel.textContent = `⚡ SUPER MACHISTA (${Math.ceil(state.superMachistaTimer)}s)`;
        pdfUltimateBtn.style.boxShadow = auraTheme.btnShadow;
        pdfUltimateBtn.style.borderColor = auraTheme.btnBorder;
      } else {
        pdfUltimateLabel.textContent =
          state.pdfUltimateCd > 0
            ? `⚡ Super Machista (${Math.ceil(state.pdfUltimateCd)}s)`
            : "⚡ Super Machista (PDF Ult)";
        pdfUltimateBtn.style.boxShadow = "";
        pdfUltimateBtn.style.borderColor = "";
      }
      pdfUltimateBtn.disabled = state.pdfUltimateCd > 0;
    }
  }

  // Botão secundário "Chutar" aparece perto do Orelha (Sítio), Menino Maluquinho (Terminal) OU Filipe (Parque da ETEC)
  if (kickDogBtn) {
    const nearOrelha = state.location === "yard" && dogOrelha && distXZ(player.pos, dogOrelha.mesh.position) < 3.0;
    const nearMalu =
      state.location === "terminal" &&
      state.maluquinho.active &&
      maluquinhoEntity &&
      !maluquinhoEntity.ragdoll &&
      distXZ(player.pos, maluquinhoEntity.mesh.position) < 3.4;
    const nearFilipe =
      state.location === "etec" &&
      filipeEntity &&
      !filipeEntity.bossMode &&
      !filipeEntity.ragdoll &&
      distXZ(player.pos, filipeEntity.mesh.position) < 3.4;
    kickDogBtn.classList.toggle("hidden", !(nearOrelha || nearMalu || nearFilipe));
    const kickLbl = kickDogBtn.querySelector(".kick-label");
    if (kickLbl) {
      kickLbl.textContent = nearMalu
        ? "🦵 Chutar o Maluquinho"
        : nearFilipe
          ? "🦵 Chutar o Filipe"
          : "🦵 Chutar o Orelha";
    }
  }

  // Update Context Prompt only when changed
  const ctx = findCurrentContext();
  if (typeof quickBuySeedBtn !== "undefined" && quickBuySeedBtn) {
    const heldNow = typeof getHeldItem === "function" ? getHeldItem() : null;
    const showQuickSeed =
      state.mode === "playing" &&
      state.location === "yard" &&
      ctx &&
      ctx.type === "plot" &&
      ctx.plot &&
      ctx.plot.stage === "tilled" &&
      !(heldNow && heldNow.seedCropId);
    quickBuySeedBtn.classList.toggle("hidden", !showQuickSeed);
  }

  // Sincroniza botões rápidos mobile (Recarregar, Montar Onça, Especial F, Reproduzir, Celular)
  const heldMob = typeof getHeldItem === "function" ? getHeldItem() : null;
  if (typeof touchReloadBtn !== "undefined" && touchReloadBtn) {
    const showReload = !!(heldMob && heldMob.id === "escopeta" && state.mode === "playing");
    touchReloadBtn.classList.toggle("hidden", !showReload);
  }
  if (typeof touchMountBtn !== "undefined" && touchMountBtn) {
    const nearH = typeof findNearbyOwnedHorse === "function" ? findNearbyOwnedHorse(3.3) : null;
    const nearG = typeof canMountTamedAlligator === "function" && canMountTamedAlligator();
    const canM = state.mode === "playing" && (state.ridingJaguar || state.ridingHorse || state.ridingAlligator || !!nearH || nearG || (typeof canMountTamedJaguar === "function" && canMountTamedJaguar()));
    touchMountBtn.classList.toggle("hidden", !canM);
    if (canM && typeof touchMountLabel !== "undefined" && touchMountLabel) {
      touchMountLabel.textContent = (state.ridingJaguar || state.ridingHorse || state.ridingAlligator) ? "Descer" : "Montar";
    }
  }
  if (typeof touchSpecialFBtn !== "undefined" && touchSpecialFBtn) {
    let fText = "";
    if (state.mode === "playing") {
      if (state.ridingJaguar) fText = "Viajar";
      else if (state.isLambiHomem && state.location === "etec_inside" && ctx && ctx.type === "npc" && ctx.npc) fText = "Lamber";
      else if (ctx && ctx.plot && ctx.plot.stage === "growing" && (state.kaioAdubo > 0 || state.kaioSuperAdubo > 0)) fText = "Adubar";
    }
    touchSpecialFBtn.classList.toggle("hidden", !fText);
    if (fText && typeof touchSpecialFLabel !== "undefined" && touchSpecialFLabel) {
      touchSpecialFLabel.textContent = fText;
    }
  }
  if (typeof touchBreedBtn !== "undefined" && touchBreedBtn) {
    const canBreed = state.mode === "playing" && !!ctx && (ctx.type === "animal" || ctx.type === "coop");
    touchBreedBtn.classList.toggle("hidden", !canBreed);
  }
  if (typeof touchPhoneBtn !== "undefined" && touchPhoneBtn) {
    const hasPhone = state.mode === "playing" && typeof getItemCount === "function" && getItemCount("celular") > 0;
    touchPhoneBtn.classList.toggle("hidden", !hasPhone);
  }
  const touchActLbl = document.getElementById("touchActionLabel");
  if (touchActLbl) {
    if (heldMob && heldMob.id === "escopeta") touchActLbl.textContent = "ATIRAR";
    else if (heldMob && (heldMob.id === "bomba_caseira" || heldMob.id === "ovo_caipira")) touchActLbl.textContent = "JOGAR";
    else if (ctx) touchActLbl.textContent = "USAR";
    else touchActLbl.textContent = "AGIR";
  }

  const sig = ctx ? `${ctx.key}|${ctx.text}` : "";
  if (sig !== lastCtxSignature) {
    lastCtxSignature = sig;
    if (ctx) {
      contextKey.textContent = ctx.key;
      contextText.textContent = ctx.text;
      contextPrompt.classList.remove("hidden");
      if (touchActionBtn) touchActionBtn.classList.add("ready");
      if (touchActionEmoji) {
        touchActionEmoji.textContent = CONTEXT_ICONS[ctx.type] || (ctx.plot && ctx.plot.stage === "ready" ? "🥬" : "🌱");
      }
    } else {
      contextPrompt.classList.add("hidden");
      if (touchActionBtn) touchActionBtn.classList.remove("ready");
      if (touchActionEmoji) touchActionEmoji.textContent = "🌱";
    }
  }

  hudTickAccum += dt;
  if (hudTickAccum >= 0.4) {
    hudTickAccum = 0;
    updateHUD();
  }
}

function updateAmbient(dt) {
  clouds.forEach((c) => {
    c.mesh.position.x += c.speed * dt;
    if (c.mesh.position.x > 85) c.mesh.position.x = -85;
  });

  if (typeof updateMonarkHouseAmbient === "function" && state.location === "monark_house") {
    updateMonarkHouseAmbient(state.animTime || 0);
  }
  if (ceilingFanMesh && state.location === "room") {
    ceilingFanMesh.rotation.y += 3.2 * dt;
  }

  if (state.location === "etec_inside") {
    for (let i = 0; i < classroomFans.length; i++) {
      classroomFans[i].rotation.x += 12 * dt;
    }
    // === ANIMAÇÃO DO INCÊNDIO NO LAB. 15 (CHAMAS, FUMAÇA & LUZ PISCANDO!) ===
    if (state.lab15Fire && state.lab15Fire.active && typeof lab15FireGroup !== "undefined" && lab15FireGroup) {
      lab15FireGroup.visible = true;
      const pct = (state.lab15Fire.intensity || 0) / 100;
      if (lab15FireLight) {
        lab15FireLight.intensity = (1.6 + Math.sin(state.animTime * 19) * 0.45 + Math.cos(state.animTime * 31) * 0.25) * Math.max(0.25, pct);
      }
      for (let fi = 0; fi < lab15FireSpots.length; fi++) {
        const sp = lab15FireSpots[fi];
        if (sp.hp <= 0) continue;
        const ph = state.animTime * 11 + fi * 1.7;
        sp.outerFlame.scale.set(0.92 + Math.sin(ph) * 0.14, 0.88 + Math.cos(ph * 1.3) * 0.22, 0.92 + Math.cos(ph) * 0.14);
        sp.outerFlame.rotation.y = ph * 0.4;
        sp.midFlame.scale.set(0.9 + Math.cos(ph * 1.2) * 0.16, 0.85 + Math.sin(ph * 1.5) * 0.24, 0.9 + Math.sin(ph) * 0.16);
        sp.innerFlame.scale.setScalar(0.85 + Math.sin(ph * 1.8) * 0.2);
        for (let si = 0; si < sp.smokePuffs.length; si++) {
          const pf = sp.smokePuffs[si];
          const cyc = ((state.animTime * 0.55 + fi * 0.23 + si * 0.33) % 1);
          pf.position.y = 1.05 + cyc * 1.9;
          pf.scale.setScalar(0.65 + cyc * 0.9);
          pf.rotation.y = state.animTime * 0.8 + si;
        }
        if (Math.random() < dt * 2.4) {
          spawnParticles(sp.pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.5, 0.9, (Math.random() - 0.5) * 0.5)), 0xf97316, 1);
        }
      }
    }

    // === ANIMAÇÃO COMPLETA DA LUCIA (ENTRANDO, AGRADECENDO, ESTENDENDO A MÃO COM O CARTÃO FATEC & SAINDO!) ===
    if (state.lab15Fire && state.lab15Fire.luciaPhase !== "idle" && typeof luciaEntity !== "undefined" && luciaEntity) {
      const lu = luciaEntity;
      const lf = state.lab15Fire;
      lu.mesh.visible = true;
      lf.luciaTimer += dt;
      if (lu.tag && camera) lu.tag.lookAt(camera.position);

      const walkToward = (tx, tz, speed = 3.2) => {
        const dx = tx - lu.mesh.position.x;
        const dz = tz - lu.mesh.position.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.22) return true;
        const step = Math.min(d, speed * dt);
        lu.mesh.position.x += (dx / d) * step;
        lu.mesh.position.z += (dz / d) * step;
        const wantY = Math.atan2(dx, dz);
        let diff = wantY - lu.mesh.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        lu.mesh.rotation.y += diff * Math.min(1, 9 * dt);
        const stride = Math.sin(state.animTime * 11) * 0.52;
        lu.lLeg.rotation.x = stride;
        lu.rLeg.rotation.x = -stride;
        lu.lArm.rotation.x = -stride * 0.55;
        lu.rArm.rotation.x = stride * 0.55;
        lu.mesh.position.y = Math.abs(stride) * 0.05;
        return false;
      };

      const facePlayerSmooth = () => {
        const wantY = Math.atan2(player.pos.x - lu.mesh.position.x, player.pos.z - lu.mesh.position.z);
        let diff = wantY - lu.mesh.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        lu.mesh.rotation.y += diff * Math.min(1, 8 * dt);
      };

      if (lf.luciaPhase === "enter") {
        if (lu.waypoints && lu.waypoints.length > 0) {
          const wp = lu.waypoints[0];
          if (walkToward(wp.x, wp.z, 3.6)) lu.waypoints.shift();
        } else {
          // Para a ~2.0m na frente do jogador dentro do Lab 15 (ou corredor)
          const pdx = lu.mesh.position.x - player.pos.x;
          const pdz = lu.mesh.position.z - player.pos.z;
          const pd = Math.hypot(pdx, pdz) || 1;
          const goalX = THREE.MathUtils.clamp(player.pos.x + (pdx / pd) * 2.0, -18.5, 3.5);
          const goalZ = THREE.MathUtils.clamp(player.pos.z + (pdz / pd) * 2.0, -23.0, -13.0);
          if (pd <= 2.3 || walkToward(goalX, goalZ, 3.5)) {
            lf.luciaPhase = "thank";
            lf.luciaTimer = 0;
            sfx.play("phone_notif");
            showToast("👩🏻", "Lucia", "Muito obrigada por apagar o fogo no Lab. 15! O passeio para a FATEC é algo incrível, muito melhor que ir para a Gamescom! Toma meu cartão e R$ 150,00!", 5500);
          }
        }
      } else if (lf.luciaPhase === "thank") {
        facePlayerSmooth();
        lu.mesh.position.y = THREE.MathUtils.lerp(lu.mesh.position.y, 0, 10 * dt);
        lu.lLeg.rotation.x = THREE.MathUtils.lerp(lu.lLeg.rotation.x, 0, 10 * dt);
        lu.rLeg.rotation.x = THREE.MathUtils.lerp(lu.rLeg.rotation.x, 0, 10 * dt);
        // Aceno simpático com a mão esquerda + cabeça concordando!
        lu.lArm.rotation.x = THREE.MathUtils.lerp(lu.lArm.rotation.x, -2.15, 8 * dt);
        lu.lArm.rotation.z = -0.35 + Math.sin(state.animTime * 11) * 0.25;
        lu.rArm.rotation.x = THREE.MathUtils.lerp(lu.rArm.rotation.x, -0.35, 6 * dt);
        lu.headGroup.rotation.x = Math.sin(state.animTime * 5.5) * 0.1;
        if (lf.luciaTimer >= 2.8) {
          lf.luciaPhase = "handover";
          lf.luciaTimer = 0;
          lu.handCard.visible = true;
        }
      } else if (lf.luciaPhase === "handover") {
        facePlayerSmooth();
        lu.lArm.rotation.x = THREE.MathUtils.lerp(lu.lArm.rotation.x, 0, 8 * dt);
        lu.lArm.rotation.z = THREE.MathUtils.lerp(lu.lArm.rotation.z, 0, 8 * dt);
        // Estende o braço direito oferecendo o Cartão de Visita da FATEC com a mão!
        const liftTarget = lf.cardGiven ? -0.45 : -1.42;
        lu.rArm.rotation.x = THREE.MathUtils.lerp(lu.rArm.rotation.x, liftTarget, 7 * dt);
        lu.headGroup.rotation.x = 0.08;

        if (!lf.cardGiven && lf.luciaTimer >= 0.85) {
          lf.cardGiven = true;
          lu.handCard.visible = false;
          if (typeof luciaFlyingCard !== "undefined" && luciaFlyingCard) {
            lu.handCard.getWorldPosition(lu.flyStart);
            luciaFlyingCard.position.copy(lu.flyStart);
            luciaFlyingCard.visible = true;
            lu.flying = true;
            lu.flyT = 0;
          }
          state.money = Math.round((state.money + 150) * 100) / 100;
          state.hasFatecCard = true;
          if (getItemCount("cartao_fatec") <= 0) {
            addItemToInventory("cartao_fatec", 1);
          }
          sfx.play("upgrade");
          spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.4, 0)), 0xfacc15, 22);
          spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 0x38bdf8, 14);
          spawnFloatingText(player.pos.clone().add(new THREE.Vector3(0, 2.0, 0)), "+R$ 150,00 • 🪪 Cartão FATEC!", "#4ade80");
          updateHUD();
          saveGame();
        }
        if (lu.flying && typeof luciaFlyingCard !== "undefined" && luciaFlyingCard) {
          lu.flyT = Math.min(1, lu.flyT + dt * 1.9);
          const pChest = new THREE.Vector3(player.pos.x, player.pos.y + 1.35, player.pos.z);
          luciaFlyingCard.position.lerpVectors(lu.flyStart, pChest, lu.flyT);
          luciaFlyingCard.position.y += Math.sin(lu.flyT * Math.PI) * 0.45;
          luciaFlyingCard.rotation.y += 10 * dt;
          if (lu.flyT >= 1) {
            lu.flying = false;
            luciaFlyingCard.visible = false;
          }
        }
        if (lf.luciaTimer >= 2.2) {
          lf.luciaPhase = "linger";
          lf.luciaTimer = 0;
          showToast("🪪", "Cartão da FATEC (+R$ 150)", "Lucia: \"Guarda esse cartão! O passeio para a FATEC é incrível e muito melhor que ir para a Gamescom!\"", 5200);
        }
      } else if (lf.luciaPhase === "linger") {
        facePlayerSmooth();
        lu.rArm.rotation.x = THREE.MathUtils.lerp(lu.rArm.rotation.x, 0, 8 * dt);
        lu.lArm.rotation.x = THREE.MathUtils.lerp(lu.lArm.rotation.x, -1.9, 6 * dt);
        lu.lArm.rotation.z = -0.3 + Math.sin(state.animTime * 9) * 0.2;
        lu.headGroup.rotation.x = Math.sin(state.animTime * 4) * 0.06;
        if (lf.luciaTimer >= 2.4) {
          lf.luciaPhase = "leave";
          lf.luciaTimer = 0;
          lu.lArm.rotation.z = 0;
          lu.waypoints = [new THREE.Vector3(-5.8, 0, -21.6), new THREE.Vector3(-1.2, 0, -21.6), new THREE.Vector3(0, 0, -32.0)];
        }
      } else if (lf.luciaPhase === "leave") {
        if (lu.waypoints && lu.waypoints.length > 0) {
          const wp = lu.waypoints[0];
          if (walkToward(wp.x, wp.z, 3.2)) lu.waypoints.shift();
        } else {
          lu.mesh.visible = false;
          lf.luciaPhase = "idle";
        }
      }
    }

    for (let i = 0; i < etecNpcs.length; i++) {
      const npc = etecNpcs[i];
      if (npc.blastTimer > 0 && npc.blastVel) {
        npc.blastTimer -= dt;
        npc.blastVel.y -= 23.0 * dt;
        npc.mesh.position.x = THREE.MathUtils.clamp(npc.mesh.position.x + npc.blastVel.x * dt, -19.0, 19.0);
        npc.mesh.position.z = THREE.MathUtils.clamp(npc.mesh.position.z + npc.blastVel.z * dt, -35.0, 64.5);
        npc.mesh.position.y = Math.min(3.4, npc.mesh.position.y + npc.blastVel.y * dt);
        npc.mesh.rotation.x += (npc.blastSpinX || 9) * dt;
        npc.mesh.rotation.z += (npc.blastSpinZ || -9) * dt;
        const npcMinY = getRagdollGroundOffset(npc.mesh.rotation.x, npc.mesh.rotation.z, 1.05, 0.36);
        if (npc.mesh.position.y <= npcMinY) {
          npc.mesh.position.y = npcMinY;
          if (Math.abs(npc.blastVel.y) > 2.2) {
            npc.blastVel.y = Math.abs(npc.blastVel.y) * 0.42;
            sfx.play("dig");
          } else {
            npc.blastVel.y = 0;
          }
          npc.blastVel.x *= Math.pow(0.06, dt);
          npc.blastVel.z *= Math.pow(0.06, dt);
          npc.blastSpinX *= Math.pow(0.05, dt);
          npc.blastSpinZ *= Math.pow(0.05, dt);
        }
        if (npc.blastTimer <= 0 && npc.mesh.position.y <= npcMinY + 0.08) {
          npc.blastTimer = 0;
          npc.mesh.rotation.x = 0;
        }
        continue;
      }
      npc.mesh.position.x = THREE.MathUtils.lerp(npc.mesh.position.x, npc.pos.x, Math.min(1, 3.2 * dt));
      npc.mesh.position.z = THREE.MathUtils.lerp(npc.mesh.position.z, npc.pos.z, Math.min(1, 3.2 * dt));
      npc.mesh.rotation.x = THREE.MathUtils.lerp(npc.mesh.rotation.x, 0, Math.min(1, 10 * dt));
      const down = isNpcKnockedOut(npc.id);
      npc.mesh.rotation.z = THREE.MathUtils.lerp(npc.mesh.rotation.z, down ? Math.PI / 2 : 0, Math.min(1, 10 * dt));
      npc.mesh.position.y = THREE.MathUtils.lerp(npc.mesh.position.y, down ? 0.42 : 0, Math.min(1, 10 * dt));
      if (!down && npc.mesh.userData && npc.mesh.userData.headGroup) {
        const phase = state.animTime * 2.0 + i * 1.3;
        npc.mesh.userData.headGroup.rotation.y = Math.sin(phase * 0.7) * 0.08;
        npc.mesh.userData.headGroup.rotation.x = Math.sin(phase) * 0.03;
      }
    }
  }

  // Portão automático do estacionamento da ETECAMP + Sala de Automação (teto, robô e esteira!)
  if (state.location === "etec") {
    if (etecAutoGateMesh && etecAutoGateCollider) {
      const distGate = Math.hypot(player.pos.x - 24.0, player.pos.z - 20.0);
      const targetOpen = distGate < 6.0 ? 1 : 0;
      etecAutoGateOpen += (targetOpen - etecAutoGateOpen) * Math.min(1, dt * 4.5);
      const gateX = 24.0 + etecAutoGateOpen * 5.8;
      etecAutoGateMesh.position.x = gateX;
      etecAutoGateCollider.minX = gateX - 4.0;
      etecAutoGateCollider.maxX = gateX + 4.0;
      if (etecAutoGateLightMat) {
        const isOpen = etecAutoGateOpen > 0.25;
        etecAutoGateLightMat.color.setHex(isOpen ? 0x22c55e : 0xef4444);
        etecAutoGateLightMat.emissive.setHex(isOpen ? 0x22c55e : 0xef4444);
      }
    }
    if (etecAutoRoofGroup) {
      const insideAuto =
        player.pos.x >= -32.8 && player.pos.x <= -16.2 && player.pos.z >= -27.2 && player.pos.z <= -14.2;
      etecAutoRoofGroup.visible = !insideAuto;
    }
    // NPC Filipe no Parquinho: fica mais vermelho e bravo a cada chute e no chute 50 vira BOSS VOADOR DE 500 HP!
    // Atualiza garrafas de Cachaça 51 jogadas pelo PDF durante o x1
    if (window._pdf51Bottles && window._pdf51Bottles.length > 0) {
      for (let bi = window._pdf51Bottles.length - 1; bi >= 0; bi--) {
        const bt = window._pdf51Bottles[bi];
        bt.life -= dt;
        bt.vel.y -= 18.0 * dt;
        bt.mesh.position.addScaledVector(bt.vel, dt);
        bt.mesh.rotation.x += dt * 11.0;
        bt.mesh.rotation.z += dt * 6.5;
        const floorY = getFloorYAt(bt.mesh.position.x, bt.mesh.position.z, bt.mesh.position.y);
        let remove = bt.life <= 0 || state.location !== "etec" || bt.mesh.position.y <= floorY + 0.12;
        if (!remove && state.mode === "playing" && !state.isSleeping) {
          const hd = distXZ(bt.mesh.position, player.pos);
          if (hd < 0.95 && Math.abs(bt.mesh.position.y - (player.pos.y + 1.05)) < 1.25) {
            remove = true;
            const isSSJ = (state.superMachistaTimer || 0) > 0;
            const dmg = isSSJ ? Math.max(4, Math.round(bt.dmg * 0.35)) : bt.dmg;
            state.playerHp = Math.max(0, state.playerHp - dmg);
            state.insanity = THREE.MathUtils.clamp(state.insanity + (isSSJ ? 2 : 8), 0, 100);
            if (typeof triggerDamageFeedback === "function") triggerDamageFeedback(0.45);
            sfx.play("hit");
            spawnParticles(bt.mesh.position.clone(), 0x22c55e, 16);
            spawnParticles(bt.mesh.position.clone(), 0xfef08a, 10);
            spawnFloatingText(player.pos.clone().add(new THREE.Vector3(0, 2.2, 0)), `🍾 TOMOU UMA 51! -${dmg} HP`, "#4ade80");
            updateHUD();
            if (state.playerHp <= 0) {
              etecGroup.remove(bt.mesh);
              window._pdf51Bottles.splice(bi, 1);
              if (typeof endPdfFight === "function") endPdfFight();
              triggerPlayerDeath("pdf");
              return;
            }
          }
        }
        if (remove) {
          if (state.location === "etec") {
            spawnParticles(bt.mesh.position.clone(), 0x22c55e, 10);
          }
          etecGroup.remove(bt.mesh);
          window._pdf51Bottles.splice(bi, 1);
        }
      }
    }

    // Animação do Murilo tocando guitarra e cantando atrás da ETEC!
    if (typeof muriloEntity !== "undefined" && muriloEntity) {
      const m = muriloEntity;
      if (m.tag) m.tag.visible = false;
      if (m.rArm) {
        m.rArm.rotation.x = Math.sin(state.animTime * 11.5) * 0.24;
      }
      if (m.headGroup) {
        m.headGroup.rotation.x = Math.sin(state.animTime * 4.8) * 0.10;
        m.headGroup.rotation.y = Math.sin(state.animTime * 2.1) * 0.14;
      }
      if (m.mouth) {
        m.mouth.scale.y = 0.65 + Math.abs(Math.sin(state.animTime * 9.5)) * 0.75;
      }
      m.singCd = Math.max(0, (m.singCd || 0) - dt);
      if (m.singCd <= 0 && distXZ(player.pos, m.pos) < 16.0 && state.mode === "playing") {
        m.singCd = 4.6 + Math.random() * 2.8;
        const singLines = [
          "🎸 Testando esse riff novo pro Vybe... 🎶",
          "🎤 Compondo letra nova nos fundos da escola... 🎸",
          "🎶 Som autoral no talo, porra!! 🎸🔥",
          "🎤 Esse refrão ficou brabo demais, caralho! 🎶",
          "🎸 Solo novo inspirado em Queen & Foo Fighters! 🎶",
          "🎤 Gravando demo nova pro Vybe do Filipe! 🎸",
        ];
        spawnFloatingText(
          m.pos.clone().add(new THREE.Vector3(0, 2.75, 0)),
          singLines[Math.floor(Math.random() * singLines.length)],
          "#fda4af"
        );
      }
    }

    if (filipeEntity) {
      const f = filipeEntity;
      const fPos = f.mesh.position;

      if (f.bossMode && (typeof isOnlineClient !== "function" || !isOnlineClient())) {
        // === FILIPE TA PUTASSO!!! (500 HP): VOA, SOLTA ESFERAS DE FOGO VERMELHAS, SUPER BOLA DE FOGO ENORME & CAI NO SOCO COM O MARCELO! ===
        f.swoopClock = (f.swoopClock || 0) + dt;
        const speedMult = f.slowTimer > 0 ? 0.45 : 1.0;
        if (f.slowTimer > 0) f.slowTimer = Math.max(0, f.slowTimer - dt);
        if (f.burnTimer > 0) {
          f.burnTimer = Math.max(0, f.burnTimer - dt);
          f.hp = Math.max(0, f.hp - ((HOES.fogo.burnDamage || 11) / 3) * dt);
          if (Math.random() < 0.35) spawnParticles(fPos.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xef4444, 2);
          if (f.hp <= 0) {
            defeatFilipeBoss(false);
          } else {
            updateHUD();
          }
        }

        if (f.bossMode) {
          const enraged = f.hp <= 250;
          const mActive =
            typeof marceloFightEntity !== "undefined" &&
            marceloFightEntity &&
            marceloFightEntity.active &&
            marceloFightEntity.phase !== "victory";
          const m = mActive ? marceloFightEntity : null;
          const tgtPos = m ? m.mesh.position : player.pos;
          const tgtAimY = m ? m.mesh.position.y + 1.35 : player.pos.y + 1.15;

          const spawnFilipeRedOrb = (origin, dirVec, isSuper = false) => {
            const fbGroup = new THREE.Group();
            const rCore = isSuper ? 0.92 : 0.3;
            const rOuter = isSuper ? 1.42 : 0.46;
            const fbCore = new THREE.Mesh(
              new THREE.SphereGeometry(rCore, 12, 10),
              new THREE.MeshBasicMaterial({ color: isSuper ? 0xfca5a5 : 0xff6b6b })
            );
            const fbShell = new THREE.Mesh(
              new THREE.SphereGeometry(rOuter, 12, 10),
              new THREE.MeshBasicMaterial({ color: isSuper ? 0xb91c1c : 0xdc2626, transparent: true, opacity: 0.78 })
            );
            fbGroup.add(fbCore, fbShell);
            if (isSuper) {
              const fbRing = new THREE.Mesh(
                new THREE.TorusGeometry(1.55, 0.09, 8, 22),
                new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85 })
              );
              fbGroup.add(fbRing);
            }
            fbGroup.position.copy(origin);
            scene.add(fbGroup);

            const fbSpeed = isSuper ? 15.0 : enraged ? 20.0 : 17.5;
            filipeFireballs.push({
              mesh: fbGroup,
              vel: new THREE.Vector3(dirVec.x * fbSpeed, dirVec.y * fbSpeed, dirVec.z * fbSpeed),
              life: isSuper ? 4.4 : 3.4,
              location: "etec",
              isSuper,
              hitRadius: isSuper ? 1.85 : 1.0,
              dmgPlayer: isSuper ? 30 : 16,
              dmgMarcelo: isSuper ? 56 : 14,
            });
          };

          const inMeleeDuel = m && m.phase === "melee";
          if (f.blastTimer > 0 && f.blastVel) {
            f.blastTimer -= dt;
            fPos.x = THREE.MathUtils.clamp(fPos.x + f.blastVel.x * dt, -42.0, 92.0);
            fPos.z = THREE.MathUtils.clamp(fPos.z + f.blastVel.z * dt, -26.0, 74.0);
            fPos.y = Math.max(getFloorYAt(fPos.x, fPos.z) + 1.2, Math.min(24.0, fPos.y + f.blastVel.y * dt));
            f.blastVel.multiplyScalar(Math.pow(0.18, dt));
            if (f.bodyGroup) {
              f.bodyGroup.rotation.x += (f.blastSpinX || 10) * dt;
              f.bodyGroup.rotation.z += (f.blastSpinZ || -10) * dt;
            }
            if (f.blastTimer <= 0 && f.bodyGroup) {
              f.bodyGroup.rotation.set(0, 0, 0);
            }
          } else if (f.superChargeTimer > 0) {
            f.superChargeTimer -= dt;
            fPos.y = THREE.MathUtils.lerp(fPos.y, Math.max(5.2, fPos.y), 3.0 * dt);
            if (f.superChargeOrb) {
              f.superChargeOrb.visible = true;
              const prog = 1 - Math.max(0, f.superChargeTimer / 1.45);
              f.superChargeOrb.scale.setScalar(0.35 + prog * 0.85);
              f.superChargeOrb.rotation.y += dt * 5.0;
              f.superChargeOrb.rotation.x += dt * 3.5;
            }
            f.lArm.rotation.x = -3.0;
            f.rArm.rotation.x = -3.0;
            f.lArm.rotation.z = 0.25;
            f.rArm.rotation.z = -0.25;
            if (Math.random() < 0.65) {
              spawnParticles(fPos.clone().add(new THREE.Vector3(0, 2.7, 0)), 0xdc2626, 2);
            }
            if (f.superChargeTimer <= 0) {
              if (f.superChargeOrb) f.superChargeOrb.visible = false;
              const origin = fPos.clone().add(new THREE.Vector3(0, 2.6, 0));
              const dir = new THREE.Vector3(tgtPos.x - origin.x, tgtAimY - origin.y, tgtPos.z - origin.z).normalize();
              spawnFilipeRedOrb(origin, dir, true);
              sfx.play("roar");
              spawnParticles(origin, 0xef4444, 24);
              spawnFloatingText(fPos.clone().add(new THREE.Vector3(0, 2.1, 0)), "🔥🔴 SUPER BOLA DE FOGO!!", "#ef4444");
              f.fireballCd = 1.6;
            }
          } else if (inMeleeDuel) {
            if (f.superChargeOrb) f.superChargeOrb.visible = false;
            const dToM = distXZ(fPos, m.mesh.position);
            const targetSpot = m.mesh.position.clone().add(
              new THREE.Vector3(Math.cos(state.animTime * 4.2) * 1.45, 0.25, Math.sin(state.animTime * 4.2) * 1.45)
            );
            fPos.x = THREE.MathUtils.lerp(fPos.x, targetSpot.x, Math.min(1, 7.5 * dt));
            fPos.z = THREE.MathUtils.lerp(fPos.z, targetSpot.z, Math.min(1, 7.5 * dt));
            fPos.y = THREE.MathUtils.lerp(fPos.y, m.mesh.position.y + 0.15, Math.min(1, 6.5 * dt));
            const punchCycle = Math.sin(state.animTime * 26);
            f.lArm.rotation.x = -1.55 + punchCycle * 0.95;
            f.rArm.rotation.x = -1.55 - punchCycle * 0.95;
            f.lArm.rotation.z = 0.25;
            f.rArm.rotation.z = -0.25;
            f.meleeCd = Math.max(0, (f.meleeCd || 0) - dt);
            if (dToM < 2.5 && f.meleeCd <= 0) {
              f.meleeCd = 0.58;
              sfx.play("hit");
              const midPt = fPos.clone().lerp(m.mesh.position, 0.5).add(new THREE.Vector3(0, 1.1, 0));
              spawnParticles(midPt, 0xfef08a, 10);
              spawnParticles(midPt, 0xef4444, 6);
              damageMarceloBoss(15, midPt);
            }
          } else {
            if (f.superChargeOrb) f.superChargeOrb.visible = false;
            const swoopPhase = f.swoopClock % 9.5;
            const isSwooping = !m && swoopPhase > 6.8;
            f.flyAngle = (f.flyAngle || 0) + dt * (enraged ? 1.2 : 0.85) * speedMult;
            const orbitR = m ? 11.5 : isSwooping ? 3.2 : enraged ? 6.8 : 8.2;
            const desiredX = THREE.MathUtils.clamp(tgtPos.x + Math.cos(f.flyAngle) * orbitR, -36.0, 88.0);
            const desiredZ = THREE.MathUtils.clamp(tgtPos.z + Math.sin(f.flyAngle) * orbitR, -22.0, 70.0);
            const baseGround = Math.max(0.05, getFloorYAt(desiredX, desiredZ));
            const hoverY = isSwooping
              ? baseGround + 1.45 + Math.sin(state.animTime * 6) * 0.25
              : baseGround + (m ? 5.2 : enraged ? 4.4 : 3.8) + Math.sin(state.animTime * 3.8) * 0.7;

            const flySpd = (enraged ? 6.8 : 5.2) * speedMult;
            fPos.x = THREE.MathUtils.lerp(fPos.x, desiredX, Math.min(1, flySpd * 0.45 * dt));
            fPos.z = THREE.MathUtils.lerp(fPos.z, desiredZ, Math.min(1, flySpd * 0.45 * dt));
            fPos.y = THREE.MathUtils.lerp(fPos.y, hoverY, Math.min(1, 3.6 * dt));
            if (typeof resolveEntityObstacles === "function") {
              resolveEntityObstacles(fPos, 0.72, etecObstacles, null, fPos.y);
            }

            f.lArm.rotation.x = -1.65 + Math.sin(state.animTime * 11) * 0.28;
            f.rArm.rotation.x = -1.65 - Math.sin(state.animTime * 11) * 0.28;
            f.lArm.rotation.z = 0.42;
            f.rArm.rotation.z = -0.42;

            f.specialCd = (f.specialCd || 5.5) - dt;
            if (f.specialCd <= 0 && state.mode === "playing") {
              f.specialCd = enraged ? 6.5 : 8.5;
              f.superChargeTimer = 1.45;
              sfx.play("roar");
              spawnFloatingText(
                fPos.clone().add(new THREE.Vector3(0, 2.0, 0)),
                m ? "🔥🤬 SEGURA ESSA, PROFESSOR!!" : "🔥🤬 CARREGANDO SUPER BOLA DE FOGO!!",
                "#ef4444"
              );
            } else {
              f.fireballCd = (f.fireballCd || 0) - dt;
              if (f.fireballCd <= 0 && state.mode === "playing") {
                f.fireballCd = (enraged ? 1.2 : 1.65) / speedMult;
                f.shotCount = (f.shotCount || 0) + 1;
                const spreadCount = enraged && f.shotCount % 3 === 0 ? 3 : 1;
                const origin = fPos.clone().add(new THREE.Vector3(0, 1.05, 0));
                const toTgt = new THREE.Vector3(tgtPos.x - origin.x, tgtAimY - origin.y, tgtPos.z - origin.z).normalize();

                for (let s = 0; s < spreadCount; s++) {
                  const yawOff = spreadCount === 3 ? (s - 1) * 0.2 : 0;
                  const cosO = Math.cos(yawOff);
                  const sinO = Math.sin(yawOff);
                  const dirV = new THREE.Vector3(
                    toTgt.x * cosO - toTgt.z * sinO,
                    toTgt.y,
                    toTgt.x * sinO + toTgt.z * cosO
                  );
                  spawnFilipeRedOrb(origin, dirV, false);
                }
                sfx.play("throw");
                spawnParticles(origin, 0xdc2626, 8);
              }
            }
          }

          if (typeof resolveEntityObstacles === "function") {
            resolveEntityObstacles(fPos, 0.72, etecObstacles, null, fPos.y);
          }
          const lookDx = tgtPos.x - fPos.x;
          const lookDz = tgtPos.z - fPos.z;
          const targetYaw = Math.atan2(lookDx, lookDz);
          let fDiff = targetYaw - f.mesh.rotation.y;
          while (fDiff > Math.PI) fDiff -= Math.PI * 2;
          while (fDiff < -Math.PI) fDiff += Math.PI * 2;
          f.mesh.rotation.y += fDiff * Math.min(1, 12 * dt);

          if (f.bodyGroup) {
            f.bodyGroup.rotation.x = THREE.MathUtils.lerp(f.bodyGroup.rotation.x, inMeleeDuel ? 0.34 : 0.2, 8 * dt);
            f.bodyGroup.rotation.z = Math.sin(state.animTime * 5) * 0.1;
          }
          if (f.headGroup) f.headGroup.rotation.y = Math.sin(state.animTime * 8) * 0.08;
          f.lLeg.rotation.x = 0.28 + Math.sin(state.animTime * 7) * 0.14;
          f.rLeg.rotation.x = -0.18 - Math.sin(state.animTime * 7) * 0.14;

          if (f.bossAura) {
            f.bossAura.visible = true;
            if (f.auraOuter) f.auraOuter.rotation.z += dt * 4.5;
            if (f.auraShell) {
              f.auraShell.rotation.y -= dt * 2.4;
              f.auraShell.rotation.x += dt * 1.5;
            }
          }
          if (Math.random() < 0.45) {
            spawnParticles(fPos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.6, 0.2, (Math.random() - 0.5) * 0.6)), 0xdc2626, 1);
          }

          if (f.hitFlash > 0) {
            f.hitFlash = Math.max(0, f.hitFlash - dt);
            if (f.skinMat) {
              f.skinMat.emissive.setHex(0xffffff);
              f.skinMat.emissiveIntensity = 1.0;
            }
          } else if (f.slowTimer > 0 && f.skinMat) {
            f.skinMat.emissive.setHex(0x38bdf8);
            f.skinMat.emissiveIntensity = 0.65;
          } else if (f.skinMat) {
            f.skinMat.emissive.setHex(0xdc2626);
            f.skinMat.emissiveIntensity = 0.62;
          }

          f.shoutCd = (f.shoutCd || 0) - dt;
          if (f.shoutCd <= 0) {
            f.shoutCd = 5.2 + Math.random() * 2.8;
            const bossShouts = m
              ? [
                  "🤬 FODA-SE A COORDENAÇÃO, PROFESSOR MARCELO!!",
                  "🔥 VOCÊ NÃO VAI ME PARAR NEM FUDENDO, PORRA!!",
                  "😡 SAI FORA CARALHO, EU TÔ PUTASSO!!",
                  "🔥 TOMA ESSA PORRA DE ESFERA DE FOGO, MARCELO!!",
                ]
              : [
                  "🔥🤬 TOMA ESSA PORRA DE BOLA DE FOGO!!",
                  "🔥😡 50 CHUTES, SEU ARROMBADO?! AGORA TU QUEIMA!!",
                  "🔥🤬 NINGUÉM MEXE COM O FILIPE, CARALHO!!",
                  "🔥😡 VAI CORRER PRA ONDE, FILHO DA PUTA?!",
                ];
            spawnFloatingText(
              fPos.clone().add(new THREE.Vector3(0, 1.9, 0)),
              bossShouts[Math.floor(Math.random() * bossShouts.length)],
              "#ef4444"
            );
          }
        }
      } else if (f.ragdoll) {
        f.ragdollTimer -= dt;
        f.vel.y -= 23.0 * dt;
        // Filipe atravessa as paredes de Botujuru ao voar longe!
        fPos.x += f.vel.x * dt;
        fPos.z += f.vel.z * dt;
        fPos.y += f.vel.y * dt;

        // Se o Filipe voar longe demais, ele fica PUTASSO NA HORA!
        const filFlyDist = f.home ? distXZ(fPos, f.home) : distXZ(fPos, player.pos);
        if (!f.bossMode && (filFlyDist > 26.0 || distXZ(fPos, player.pos) > 28.0)) {
          f.kickCount = 50;
          f.ragdoll = false;
          f.vel.set(0, 0, 0);
          fPos.set(
            THREE.MathUtils.clamp(player.pos.x + 7.5, -36, 80),
            6.5,
            THREE.MathUtils.clamp(player.pos.z + 7.5, -22, 65)
          );
          if (typeof activateFilipeBoss === "function") activateFilipeBoss();
          showDayBanner("🔥😡 FILIPE VOOU LONGE DEMAIS E FICOU PUTASSO NA HORA!!");
        }

        const fRx = f.bodyGroup ? f.bodyGroup.rotation.x : 0;
        const fRz = f.bodyGroup ? f.bodyGroup.rotation.z : 0;
        const fFloor = getFloorYAt(fPos.x, fPos.z, fPos.y);
        const fMinY = fFloor + Math.max(0.24, getRagdollGroundOffset(fRx, fRz, 0.68, 0.3));
        if (fPos.y <= fMinY) {
          fPos.y = fMinY;
          if (Math.abs(f.vel.y) > 1.8) {
            f.vel.y = Math.abs(f.vel.y) * 0.44;
            sfx.play(fFloor < ETEC_CREEK_WATER_Y ? "splash" : "dig");
            spawnParticles(fPos.clone(), fFloor < ETEC_CREEK_WATER_Y ? 0xbae6fd : 0xd6b588, 6);
          } else {
            f.vel.y = 0;
          }
          f.vel.x *= Math.pow(0.08, dt);
          f.vel.z *= Math.pow(0.08, dt);
          f.angVel.multiplyScalar(Math.pow(0.06, dt));
        }

        if (f.bodyGroup) {
          f.bodyGroup.rotation.x += f.angVel.x * dt;
          f.bodyGroup.rotation.z += f.angVel.z * dt;
        }
        const fFlail = Math.sin(state.animTime * 28);
        f.lArm.rotation.x = fFlail * 1.4;
        f.rArm.rotation.x = -fFlail * 1.4;
        f.lLeg.rotation.x = -fFlail * 1.1;
        f.rLeg.rotation.x = fFlail * 1.1;

        if (f.ragdollTimer <= 0 && f.vel.lengthSq() < 1.2) {
          f.ragdoll = false;
          f.vel.set(0, 0, 0);
          f.angVel.set(0, 0, 0);
          if (f.bodyGroup) f.bodyGroup.rotation.set(0, 0, 0);
          fPos.y = fFloor;
          f.returning = true;
          f.returnTimer = 0;
        }
      } else {
        // Física vertical do pulo do Filipe!
        if (f.jumpOffset > 0 || f.jumpVy !== 0) {
          f.jumpVy -= 22.0 * dt;
          f.jumpOffset += f.jumpVy * dt;
          if (f.jumpOffset <= 0) {
            f.jumpOffset = 0;
            f.jumpVy = 0;
          }
        } else {
          f.jumpCd -= dt;
          if (f.jumpCd <= 0) {
            f.jumpVy = 6.8 + Math.random() * 1.4;
            f.jumpOffset = 0.02;
            f.jumpCd = f.returning ? 1.4 + Math.random() * 1.2 : 1.7 + Math.random() * 1.7;
          }
        }

        const isJumping = f.jumpOffset > 0.04;
        let strideSpeed = 12.0;

        // Frases de raiva periódicas sobre a cabeça do Filipe quando o jogador está perto do parquinho!
        f.shoutCd = (f.shoutCd || 0) - dt;
        if (f.shoutCd <= 0 && distXZ(player.pos, fPos) < 12.5) {
          f.shoutCd = 5.5 + Math.random() * 4.0;
          const angryShouts = [
            "😡 SAI DA FRENTE, PORRA!!",
            "🤬 QUE MERDA DE DIA, CARALHO!!",
            "😠 VAI TOMAR NO CU, ME DEIXA EM PAZ!",
            "😡 NÃO ENCOSTA NO MEU ALL STAR, ARROMBADO!",
            "🤬 TÔ PUTASSO PRA CARALHO!!",
          ];
          spawnFloatingText(
            fPos.clone().add(new THREE.Vector3(0, 1.55, 0)),
            angryShouts[Math.floor(Math.random() * angryShouts.length)],
            "#f87171"
          );
        }

        const wps = f.waypoints;
        const curWp = wps[f.wpIndex % wps.length];
        const tgtX = curWp[0];
        const tgtZ = curWp[1];
        const dx = tgtX - fPos.x;
        const dz = tgtZ - fPos.z;
        const distWp = Math.hypot(dx, dz);

        if (f.returning) {
          // Sempre corre de volta para o seu ciclo no parquinho infantil!
          f.returnTimer += dt;
          if (distWp < 0.4) {
            f.returning = false;
            f.returnTimer = 0;
            f.wpIndex = (f.wpIndex + 1) % wps.length;
          } else {
            const retSpd = 5.4;
            const prevX = fPos.x;
            const prevZ = fPos.z;
            fPos.x = THREE.MathUtils.clamp(fPos.x + (dx / distWp) * retSpd * dt, -45.5, 93.2);
            fPos.z = THREE.MathUtils.clamp(fPos.z + (dz / distWp) * retSpd * dt, -27.2, 75.5);
            const blocked = resolveEntityObstacles(fPos, 0.34, etecObstacles, null, fPos.y);
            if (blocked || Math.hypot(fPos.x - prevX, fPos.z - prevZ) < retSpd * dt * 0.25) {
              const sideX = -dz / distWp;
              const sideZ = dx / distWp;
              fPos.x = THREE.MathUtils.clamp(fPos.x + sideX * retSpd * 0.85 * dt, -45.5, 93.2);
              fPos.z = THREE.MathUtils.clamp(fPos.z + sideZ * retSpd * 0.85 * dt, -27.2, 75.5);
              resolveEntityObstacles(fPos, 0.34, etecObstacles, null, fPos.y);
              if (f.jumpOffset <= 0.02 && f.jumpVy <= 0) {
                f.jumpVy = 7.4;
                f.jumpOffset = 0.02;
              }
            }
            if (f.returnTimer > 9.0) {
              fPos.x = tgtX;
              fPos.z = tgtZ;
              f.returning = false;
              f.returnTimer = 0;
              f.jumpVy = 6.5;
              f.jumpOffset = 0.05;
            }
            const wantYaw = Math.atan2(dx, dz);
            let fDiff = wantYaw - f.mesh.rotation.y;
            while (fDiff > Math.PI) fDiff -= Math.PI * 2;
            while (fDiff < -Math.PI) fDiff += Math.PI * 2;
            f.mesh.rotation.y += fDiff * Math.min(1, 12 * dt);
            strideSpeed = 16.0;
          }
        } else {
          // Fumaça/faíscas de raiva subindo conforme o Filipe fica mais vermelho!
          if ((f.kickCount || 0) >= 15 && Math.random() < Math.min(0.45, ((f.kickCount - 12) / 38) * 0.45)) {
            spawnParticles(fPos.clone().add(new THREE.Vector3(0, 1.5, 0)), f.kickCount >= 35 ? 0xef4444 : 0xf97316, 1);
          }
          // Passando entre todos os brinquedos do parquinho em ciclo contínuo (anda mais nervoso conforme apanha)!
          const cycleSpd = 2.65 + Math.min(1.0, (f.kickCount || 0) / 50) * 0.95;
          if (distWp < 0.28) {
            f.wpIndex = (f.wpIndex + 1) % wps.length;
          } else {
            fPos.x += (dx / distWp) * Math.min(distWp, cycleSpd * dt);
            fPos.z += (dz / distWp) * Math.min(distWp, cycleSpd * dt);
            const wantYaw = Math.atan2(dx, dz);
            let fDiff = wantYaw - f.mesh.rotation.y;
            while (fDiff > Math.PI) fDiff -= Math.PI * 2;
            while (fDiff < -Math.PI) fDiff += Math.PI * 2;
            f.mesh.rotation.y += fDiff * Math.min(1, 12 * dt);
          }
        }

        const baseF = getFloorYAt(fPos.x, fPos.z);
        const fStride = Math.sin(state.animTime * strideSpeed);
        const stepBounce = isJumping ? 0 : Math.abs(fStride) * 0.06;
        fPos.y = baseF + f.jumpOffset + stepBounce;

        if (f.bodyGroup) {
          f.bodyGroup.rotation.x = THREE.MathUtils.lerp(f.bodyGroup.rotation.x, f.returning ? 0.14 : 0.05, 10 * dt);
          f.bodyGroup.rotation.z = THREE.MathUtils.lerp(f.bodyGroup.rotation.z, isJumping ? 0 : fStride * 0.04, 10 * dt);
        }
        if (f.headGroup) {
          f.headGroup.rotation.y = Math.sin(state.animTime * 4.5) * 0.14;
        }

        if (isJumping) {
          // Pose alegre de pulo (braços erguidos e joelhos levemente dobrados!)
          f.lArm.rotation.x = THREE.MathUtils.lerp(f.lArm.rotation.x, -2.15, 16 * dt);
          f.rArm.rotation.x = THREE.MathUtils.lerp(f.rArm.rotation.x, -2.15, 16 * dt);
          f.lArm.rotation.z = THREE.MathUtils.lerp(f.lArm.rotation.z, 0.3, 16 * dt);
          f.rArm.rotation.z = THREE.MathUtils.lerp(f.rArm.rotation.z, -0.3, 16 * dt);
          f.lLeg.rotation.x = THREE.MathUtils.lerp(f.lLeg.rotation.x, 0.36, 16 * dt);
          f.rLeg.rotation.x = THREE.MathUtils.lerp(f.rLeg.rotation.x, -0.32, 16 * dt);
        } else {
          f.lLeg.rotation.x = -fStride * 0.72;
          f.rLeg.rotation.x = fStride * 0.72;
          f.lArm.rotation.x = fStride * 0.7;
          f.rArm.rotation.x = -fStride * 0.7;
          f.lArm.rotation.z = THREE.MathUtils.lerp(f.lArm.rotation.z, 0.08, 12 * dt);
          f.rArm.rotation.z = THREE.MathUtils.lerp(f.rArm.rotation.z, -0.08, 12 * dt);
        }
      }
    }


    // === PROFESSOR MARCELO VOADOR (750 HP): CAI NO SOCO, SOLTA RAJADAS DE KI & KAMEHAMEHA PRA PARAR O FILIPE! ===
    if (marceloFightEntity && marceloFightEntity.active && (typeof isOnlineClient !== "function" || !isOnlineClient())) {
      const m = marceloFightEntity;
      const mPos = m.mesh.position;
      m.mesh.visible = true;

      if (m.auraRing) m.auraRing.rotation.z -= dt * 4.2;
      if (m.auraShell) {
        m.auraShell.rotation.y += dt * 2.4;
        m.auraShell.rotation.x -= dt * 1.4;
      }

      if (m.hitFlash > 0) {
        m.hitFlash = Math.max(0, m.hitFlash - dt);
        if (m.shirtMat) {
          m.shirtMat.emissive.setHex(0xffffff);
          m.shirtMat.emissiveIntensity = 0.85;
        }
      } else if (m.shirtMat) {
        m.shirtMat.emissive.setHex(0x0284c7);
        m.shirtMat.emissiveIntensity = 0.22;
      }

      const isVsGordao = m.targetBoss === "gordao";
      const targetEnt = isVsGordao ? gordaoEntity : filipeEntity;
      if (m.phase === "victory" || !targetEnt || !targetEnt.bossMode) {
        if (marceloBeamMesh) marceloBeamMesh.visible = false;
        if (m.chargeOrb) m.chargeOrb.visible = false;
        const groundY = getFloorYAt(mPos.x, mPos.z);
        mPos.y = THREE.MathUtils.lerp(mPos.y, groundY, Math.min(1, 3.0 * dt));
        if (m.bodyGroup) m.bodyGroup.rotation.set(0, 0, 0);
        m.lArm.rotation.set(0, 0, 0.08);
        m.rArm.rotation.set(0, 0, -0.08);
        m.lLeg.rotation.x = 0;
        m.rLeg.rotation.x = 0;
        m.victoryTimer = (m.victoryTimer || 4.0) - dt;
        if (m.victoryTimer <= 0) {
          m.active = false;
          m.mesh.visible = false;
          setActiveSceneVisibility();
          updateHUD();
        }
      } else {
        const fPos = targetEnt.mesh.position;
        const dx = fPos.x - mPos.x;
        const dz = fPos.z - mPos.z;
        const distF = Math.hypot(dx, dz) || 0.01;
        const lookYaw = Math.atan2(dx, dz);
        let mDiff = lookYaw - m.mesh.rotation.y;
        while (mDiff > Math.PI) mDiff -= Math.PI * 2;
        while (mDiff < -Math.PI) mDiff += Math.PI * 2;
        m.mesh.rotation.y += mDiff * Math.min(1, 12 * dt);

        if (Math.random() < 0.4) {
          spawnParticles(mPos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.7, 0.3, (Math.random() - 0.5) * 0.7)), 0x38bdf8, 1);
        }

        m.specialCd = (m.specialCd || 5.0) - dt;
        m.phaseTimer = (m.phaseTimer || 0) - dt;

        if (m.phase === "ranged") {
          if (marceloBeamMesh) marceloBeamMesh.visible = false;
          if (m.chargeOrb) m.chargeOrb.visible = false;

          m.orbitAngle = (m.orbitAngle || 0) - dt * 0.75;
          const wantX = THREE.MathUtils.clamp(fPos.x + Math.cos(m.orbitAngle) * 10.5, -34.0, 86.0);
          const wantZ = THREE.MathUtils.clamp(fPos.z + Math.sin(m.orbitAngle) * 10.5, -20.0, 68.0);
          const wantY = Math.max(4.6, fPos.y + 0.4 + Math.sin(state.animTime * 3.2) * 0.55);
          mPos.x = THREE.MathUtils.lerp(mPos.x, wantX, Math.min(1, 3.2 * dt));
          mPos.z = THREE.MathUtils.lerp(mPos.z, wantZ, Math.min(1, 3.2 * dt));
          mPos.y = THREE.MathUtils.lerp(mPos.y, wantY, Math.min(1, 3.2 * dt));
          if (typeof resolveEntityObstacles === "function") {
            resolveEntityObstacles(mPos, 0.72, etecObstacles, null, mPos.y);
          }

          if (m.bodyGroup) m.bodyGroup.rotation.x = THREE.MathUtils.lerp(m.bodyGroup.rotation.x, 0.16, 8 * dt);
          m.lArm.rotation.x = -1.45 + Math.sin(state.animTime * 14) * 0.35;
          m.rArm.rotation.x = -1.45 - Math.sin(state.animTime * 14) * 0.35;
          m.lArm.rotation.z = 0.22;
          m.rArm.rotation.z = -0.22;
          m.lLeg.rotation.x = 0.25;
          m.rLeg.rotation.x = -0.15;

          // RAJADAS DE KI (burst de 4 esferas ciano rápidas!)
          m.kiCd = (m.kiCd || 0) - dt;
          if (m.kiCd <= 0 && state.mode === "playing") {
            if (m.kiBurstLeft <= 0) m.kiBurstLeft = 4;
            m.kiBurstLeft -= 1;
            m.kiCd = m.kiBurstLeft > 0 ? 0.19 : 1.55;
            const sideHand = m.kiBurstLeft % 2 === 0 ? 0.55 : -0.55;
            const rightX = Math.cos(m.mesh.rotation.y);
            const rightZ = -Math.sin(m.mesh.rotation.y);
            const kiOrigin = mPos.clone().add(new THREE.Vector3(rightX * sideHand, 1.5, rightZ * sideHand));
            const kiDir = new THREE.Vector3(
              fPos.x - kiOrigin.x + (Math.random() - 0.5) * 0.4,
              (fPos.y + 0.95) - kiOrigin.y + (Math.random() - 0.5) * 0.3,
              fPos.z - kiOrigin.z + (Math.random() - 0.5) * 0.4
            ).normalize();

            const kbGrp = new THREE.Group();
            kbGrp.add(
              new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf0f9ff })),
              new THREE.Mesh(
                new THREE.SphereGeometry(0.38, 8, 8),
                new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 })
              )
            );
            kbGrp.position.copy(kiOrigin);
            scene.add(kbGrp);
            marceloKiBlasts.push({
              mesh: kbGrp,
              vel: kiDir.multiplyScalar(25.5),
              life: 2.5,
              dmg: 9,
            });
            sfx.play("ki_blast");
            spawnParticles(kiOrigin, 0x38bdf8, 5);
          }

          if (m.specialCd <= 0) {
            m.phase = "kamehameha_charge";
            m.kameTimer = 1.35;
            m.kameHitDone = false;
            m.specialCd = 10.5;
            sfx.play("kamehameha");
            spawnFloatingText(
              mPos.clone().add(new THREE.Vector3(0, 2.7, 0)),
              "⚡ KA... ME... HA... ME...",
              "#7dd3fc"
            );
          } else if (m.phaseTimer <= 0) {
            m.phase = "melee";
            m.phaseTimer = 3.4;
            spawnFloatingText(
              mPos.clone().add(new THREE.Vector3(0, 2.5, 0)),
              "👊 VEM CÁ, FILIPE!!",
              "#38bdf8"
            );
          }
        } else if (m.phase === "melee") {
          if (marceloBeamMesh) marceloBeamMesh.visible = false;
          if (m.chargeOrb) m.chargeOrb.visible = false;
          const dashX = fPos.x - (dx / distF) * 1.45;
          const dashZ = fPos.z - (dz / distF) * 1.45;
          mPos.x = THREE.MathUtils.lerp(mPos.x, dashX, Math.min(1, 7.5 * dt));
          mPos.z = THREE.MathUtils.lerp(mPos.z, dashZ, Math.min(1, 7.5 * dt));
          mPos.y = THREE.MathUtils.lerp(mPos.y, Math.max(2.6, fPos.y - 0.15), Math.min(1, 6.5 * dt));
          if (typeof resolveEntityObstacles === "function") {
            resolveEntityObstacles(mPos, 0.72, etecObstacles, null, mPos.y);
          }

          if (m.bodyGroup) m.bodyGroup.rotation.x = THREE.MathUtils.lerp(m.bodyGroup.rotation.x, 0.32, 10 * dt);
          const mPunch = Math.sin(state.animTime * 28);
          m.lArm.rotation.x = -1.6 + mPunch * 1.05;
          m.rArm.rotation.x = -1.6 - mPunch * 1.05;
          m.lArm.rotation.z = 0.18;
          m.rArm.rotation.z = -0.18;
          m.lLeg.rotation.x = 0.35;
          m.rLeg.rotation.x = -0.25;

          m.meleeCd = Math.max(0, (m.meleeCd || 0) - dt);
          if (distF < 2.6 && m.meleeCd <= 0) {
            m.meleeCd = 0.56;
            sfx.play("hit");
            const clashPt = mPos.clone().lerp(fPos, 0.5).add(new THREE.Vector3(0, 1.15, 0));
            spawnParticles(clashPt, 0x38bdf8, 10);
            spawnParticles(clashPt, 0xfef08a, 8);
            if (Math.random() < 0.45) {
              spawnFloatingText(clashPt.clone().add(new THREE.Vector3(0, 0.8, 0)), Math.random() < 0.5 ? "💥 POW!!" : "⚡ CLASH!!", "#fde047");
            }
            if (isVsGordao) damageGordaoBoss(16, clashPt, true); else damageFilipeBoss(12, clashPt, true);
          }

          if (m.phaseTimer <= 0) {
            const pushDirX = -(dx / distF);
            const pushDirZ = -(dz / distF);
            mPos.x = THREE.MathUtils.clamp(mPos.x + pushDirX * 3.5, -34, 86);
            mPos.z = THREE.MathUtils.clamp(mPos.z + pushDirZ * 3.5, -20, 68);
            spawnParticles(mPos.clone().add(new THREE.Vector3(0, 1.3, 0)), 0xfef08a, 18);
            m.phase = "ranged";
            m.phaseTimer = 4.2;
          }
        } else if (m.phase === "kamehameha_charge") {
          m.kameTimer -= dt;
          if (marceloBeamMesh) marceloBeamMesh.visible = false;
          if (m.chargeOrb) {
            m.chargeOrb.visible = true;
            const p = 1 - Math.max(0, m.kameTimer / 1.35);
            m.chargeOrb.scale.setScalar(0.35 + p * 0.95);
            m.chargeOrb.rotation.y += dt * 8.0;
          }
          if (m.bodyGroup) m.bodyGroup.rotation.x = THREE.MathUtils.lerp(m.bodyGroup.rotation.x, -0.15, 8 * dt);
          m.lArm.rotation.x = -1.25;
          m.rArm.rotation.x = -1.25;
          m.lArm.rotation.z = -0.35;
          m.rArm.rotation.z = 0.35;
          if (Math.random() < 0.7) {
            spawnParticles(mPos.clone().add(new THREE.Vector3(0, 1.45, 0)), 0x38bdf8, 2);
          }
          if (m.kameTimer <= 0) {
            m.phase = "kamehameha_fire";
            m.kameTimer = 1.15;
            m.kameHitDone = false;
            if (m.chargeOrb) m.chargeOrb.visible = false;
            sfx.play("kamehameha");
            spawnFloatingText(
              mPos.clone().add(new THREE.Vector3(0, 2.7, 0)),
              "⚡🔥 HAAAAAAAAA!! (KAMEHAMEHA!!)",
              "#38bdf8"
            );
          }
        } else if (m.phase === "kamehameha_fire") {
          m.kameTimer -= dt;
          m.lArm.rotation.x = -1.55;
          m.rArm.rotation.x = -1.55;
          m.lArm.rotation.z = -0.12;
          m.rArm.rotation.z = 0.12;
          if (m.bodyGroup) m.bodyGroup.rotation.x = 0.12;

          const beamStart = mPos.clone().add(new THREE.Vector3(0, 1.5, 0));
          const beamEnd = fPos.clone().add(new THREE.Vector3(0, 1.0, 0));
          const beamLen = Math.max(2.0, beamStart.distanceTo(beamEnd));
          if (marceloBeamMesh) {
            marceloBeamMesh.visible = true;
            marceloBeamMesh.position.copy(beamStart);
            marceloBeamMesh.lookAt(beamEnd);
            const pulse = 0.85 + Math.sin(state.animTime * 42) * 0.18;
            marceloBeamMesh.scale.set(pulse, pulse, beamLen);
          }
          if (Math.random() < 0.85) {
            spawnParticles(beamEnd.clone(), 0x38bdf8, 3);
            spawnParticles(beamEnd.clone(), 0xf0f9ff, 2);
          }
          if (!m.kameHitDone && m.kameTimer <= 0.72) {
            m.kameHitDone = true;
            if (isVsGordao) damageGordaoBoss(72, beamEnd, true); else damageFilipeBoss(56, beamEnd, true);
            spawnParticles(beamEnd, 0x38bdf8, 28);
          }
          if (m.kameTimer <= 0) {
            if (marceloBeamMesh) marceloBeamMesh.visible = false;
            m.phase = "ranged";
            m.phaseTimer = 3.8;
          }
        }

        m.shoutCd = (m.shoutCd || 0) - dt;
        if (m.shoutCd <= 0 && m.phase !== "kamehameha_charge" && m.phase !== "kamehameha_fire") {
          m.shoutCd = 4.6 + Math.random() * 2.5;
          const teacherLines = [
            "👨‍🏫 OH MEU! FILIPE, ABAIXA ESSE FOGO, EU SOU SEU PROFESSOR!",
            "⚡ Ô PESSOAL, FICA LONGE QUE EU PARO OS MENINOS!!",
            "📘 FILIPE, OLHA O DOCUMENTO QUE MANDEI AÍ NO TEAMS DEPOIS!!",
            "👨‍🏫 OH MEU, RESPEITA O PROFESSOR MARCELO!!",
            "⚡ Ô PESSOAL, CALMA AÍ QUE EU RESOLVO ISSO AGORA!!",
            "👨‍🏫 OH MEU! DESSE JEITO VOCÊ VAI PRA COORDENAÇÃO, FILIPE!!",
            "📘 Ô PESSOAL, ISSO AQUI NÃO TÁ NO CRONOGRAMA DO TEAMS NÃO!!",
            "⚡ FILIPE, VAMOS CONVERSAR COMO GENTE GRANDE — TOMA ESSA RAJADA DE KI!!",
            "👨‍🏫 OH MEU, A T******* TÁ VENDO ESSA BAGUNÇA LÁ DO LAB 24!!",
            "⚡ Ô PESSOAL, RELAXA QUE O PROFESSOR MARCELO SEMPRE DÁ UM JEITO!!",
          ];
          spawnFloatingText(
            mPos.clone().add(new THREE.Vector3(0, 2.55, 0)),
            teacherLines[Math.floor(Math.random() * teacherLines.length)],
            "#7dd3fc"
          );
        }
      }
    }


    // === LUTA CONTRA O PDF (5 ROUNDS CADA VEZ MAIS DIFÍCEIS P/ APRENDER PDF ULTIMATE!) ===
    if (pdfFightEntity && pdfFightEntity.active) {
      const p = pdfFightEntity;
      const tier = getPdfFightTier(p.round);
      const pPos = p.mesh.position;
      p.mesh.visible = true;

      if (p.aura && p.aura.visible && p.auraRing) {
        p.auraRing.rotation.z += dt * 4.5;
      }

      const spdMult = p.slowTimer > 0 ? 0.48 : 1.0;
      if (p.slowTimer > 0) p.slowTimer = Math.max(0, p.slowTimer - dt);
      if (p.burnTimer > 0) {
        p.burnTimer = Math.max(0, p.burnTimer - dt);
        p.hp = Math.max(0, p.hp - ((HOES.fogo.burnDamage || 11) / 3) * dt);
        if (Math.random() < 0.35) spawnParticles(pPos.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xf97316, 2);
        if (p.hp <= 0) {
          defeatPdfFight();
        } else {
          updateHUD();
        }
      }

      if (p.active) {
        if (p.hitFlash > 0) {
          p.hitFlash = Math.max(0, p.hitFlash - dt);
          if (p.shirtMat) {
            p.shirtMat.emissive.setHex(0xffffff);
            p.shirtMat.emissiveIntensity = 0.85;
          }
        } else if (p.slowTimer > 0 && p.shirtMat) {
          p.shirtMat.emissive.setHex(0x38bdf8);
          p.shirtMat.emissiveIntensity = 0.55;
        } else if (p.shirtMat) {
          p.shirtMat.emissive.setHex(p.round >= 4 ? 0x7f1d1d : 0x000000);
          p.shirtMat.emissiveIntensity = p.round >= 4 ? 0.3 : 0;
        }

        if (p.blastTimer > 0 && p.blastVel) {
          p.blastTimer -= dt;
          p.blastVel.y -= 23.0 * dt;
          pPos.x = THREE.MathUtils.clamp(pPos.x + p.blastVel.x * dt, -32.6, 32.6);
          pPos.z = THREE.MathUtils.clamp(pPos.z + p.blastVel.z * dt, -27.2, 19.0);
          resolveEntityObstacles(pPos, 0.46, etecObstacles, p.blastVel, pPos.y);
          pPos.y += p.blastVel.y * dt;
          p.mesh.rotation.x += (p.blastSpinX || 9) * dt;
          p.mesh.rotation.z += (p.blastSpinZ || -9) * dt;
          const pFloor = getFloorYAt(pPos.x, pPos.z, pPos.y) + getRagdollGroundOffset(p.mesh.rotation.x, p.mesh.rotation.z, 1.08, 0.38);
          if (pPos.y <= pFloor) {
            pPos.y = pFloor;
            if (Math.abs(p.blastVel.y) > 2.4) {
              p.blastVel.y = Math.abs(p.blastVel.y) * 0.44;
              sfx.play("dig");
              spawnParticles(pPos.clone(), 0xd6b588, 8);
            } else {
              p.blastVel.y = 0;
            }
            p.blastVel.x *= Math.pow(0.06, dt);
            p.blastVel.z *= Math.pow(0.06, dt);
            p.blastSpinX *= Math.pow(0.05, dt);
            p.blastSpinZ *= Math.pow(0.05, dt);
          }
          if (p.blastTimer <= 0 && pPos.y <= pFloor + 0.1) {
            p.blastTimer = 0;
            p.mesh.rotation.x = 0;
            p.mesh.rotation.z = 0;
          }
        } else {
        p.mesh.rotation.x = THREE.MathUtils.lerp(p.mesh.rotation.x, 0, 12 * dt);
        p.mesh.rotation.z = THREE.MathUtils.lerp(p.mesh.rotation.z, 0, 12 * dt);
        const dx = player.pos.x - pPos.x;
        const dz = player.pos.z - pPos.z;
        const distP = Math.hypot(dx, dz) || 0.01;
        const wantYaw = Math.atan2(dx, dz);
        let pdiff = wantYaw - p.mesh.rotation.y;
        while (pdiff > Math.PI) pdiff -= Math.PI * 2;
        while (pdiff < -Math.PI) pdiff += Math.PI * 2;
        p.mesh.rotation.y += pdiff * Math.min(1, 12 * dt);

        // PDF arremessa garrafas de Cachaça 51 durante o x1!
        if (typeof p.bottle51Cd !== "number") p.bottle51Cd = 2.4;
        p.bottle51Cd = Math.max(0, p.bottle51Cd - dt);
        if (p.bottle51Cd <= 0 && distP > 3.0 && distP < 22.0 && state.mode === "playing" && !state.isSleeping) {
          p.bottle51Cd = Math.max(1.8, 3.5 - p.round * 0.28);
          if (!window._pdf51Bottles) window._pdf51Bottles = [];
          const bg = typeof window.createCachaca51BottleMesh === "function"
            ? window.createCachaca51BottleMesh(1.25)
            : new THREE.Group();
          const startPos = pPos.clone().add(new THREE.Vector3(0, 1.55, 0));
          bg.position.copy(startPos);
          etecGroup.add(bg);
          const flightT = THREE.MathUtils.clamp(distP / 14.5, 0.45, 1.35);
          const vx = (player.pos.x - startPos.x) / flightT;
          const vz = (player.pos.z - startPos.z) / flightT;
          const vy = ((player.pos.y + 1.1 - startPos.y) + 0.5 * 18.0 * flightT * flightT) / flightT;
          window._pdf51Bottles.push({
            mesh: bg,
            vel: new THREE.Vector3(vx, vy, vz),
            life: 3.0,
            dmg: 15 + p.round * 3,
          });
          if (p.rArm) p.rArm.rotation.x = -2.0;
          spawnFloatingText(pPos.clone().add(new THREE.Vector3(0, 2.35, 0)), "🍾 TOMA UMA 51!!", "#4ade80");
        }

        const moveSpd = tier.speed * spdMult;
        if (distP > 1.75) {
          pPos.x = THREE.MathUtils.clamp(pPos.x + (dx / distP) * moveSpd * dt, -32.6, 32.6);
          pPos.z = THREE.MathUtils.clamp(pPos.z + (dz / distP) * moveSpd * dt, -27.2, 19.0);
          resolveEntityObstacles(pPos, 0.46, etecObstacles, null, pPos.y);
          const pStride = Math.sin(state.animTime * (10 + p.round * 1.4));
          pPos.y = getFloorYAt(pPos.x, pPos.z) + Math.abs(pStride) * 0.08;
          if (p.lLeg && p.rLeg) {
            p.lLeg.rotation.x = -pStride * 0.72;
            p.rLeg.rotation.x = pStride * 0.72;
          }
          if (p.punchAnim <= 0 && p.lArm && p.rArm) {
            p.lArm.rotation.x = pStride * 0.65;
            p.rArm.rotation.x = -pStride * 0.65;
          }
        } else {
          pPos.y = getFloorYAt(pPos.x, pPos.z);
          if (p.lLeg && p.rLeg) {
            p.lLeg.rotation.x = THREE.MathUtils.lerp(p.lLeg.rotation.x, 0, 10 * dt);
            p.rLeg.rotation.x = THREE.MathUtils.lerp(p.rLeg.rotation.x, 0, 10 * dt);
          }
        }

        // Soco pesado corpo-a-corpo!
        p.attackCd = Math.max(0, (p.attackCd || 0) - dt);
        if (p.punchAnim > 0) {
          p.punchAnim = Math.max(0, p.punchAnim - dt);
          if (p.rArm && p.lArm) {
            p.rArm.rotation.x = -1.75 + Math.sin(p.punchAnim * 24) * 0.55;
            p.lArm.rotation.x = -1.1;
          }
        }
        if (distP <= 2.15 && p.attackCd <= 0 && state.mode === "playing") {
          p.attackCd = Math.max(0.75, 1.35 - p.round * 0.11);
          p.punchAnim = 0.34;
          sfx.play("hit");
          if (player.jumpOffset < 0.85) {
            state.playerHp = Math.max(0, state.playerHp - tier.punchDmg);
            if (typeof triggerDamageFeedback === "function") triggerDamageFeedback(0.45);
            spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.3, 0)), 0xef4444, 14);
            spawnFloatingText(player.pos.clone().add(new THREE.Vector3(0, 1.9, 0)), `👊 -${tier.punchDmg} HP!`, "#ef4444");
            updateHUD();
            if (state.playerHp <= 0) {
              triggerPlayerDeath("pdf");
            }
          }
        }

        // Arremesso de garrafas / projéteis (escala de 1 até 3 garrafas nos rounds 3..5!)
        p.throwCd = (p.throwCd || 2.0) - dt;
        if (p.active && p.throwCd <= 0 && distP > 3.2 && state.mode === "playing") {
          p.throwCd = tier.throwCd / spdMult;
          p.punchAnim = 0.28;
          const origin = pPos.clone().add(new THREE.Vector3(0, 1.65, 0));
          const toP = new THREE.Vector3(player.pos.x - origin.x, (player.pos.y + 1.05) - origin.y, player.pos.z - origin.z).normalize();
          for (let b = 0; b < tier.bottles; b++) {
            const yawOff = tier.bottles === 1 ? 0 : (b - (tier.bottles - 1) * 0.5) * 0.22;
            const cosO = Math.cos(yawOff);
            const sinO = Math.sin(yawOff);
            const vx = toP.x * cosO - toP.z * sinO;
            const vz = toP.x * sinO + toP.z * cosO;
            const bottle = new THREE.Group();
            const bBase = new THREE.Mesh(
              new THREE.CylinderGeometry(0.11, 0.12, 0.34, 8),
              new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.25, metalness: 0.2 })
            );
            const bNeck = new THREE.Mesh(
              new THREE.CylinderGeometry(0.045, 0.09, 0.18, 8),
              new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.25 })
            );
            bNeck.position.y = 0.24;
            bottle.add(bBase, bNeck);
            bottle.position.copy(origin);
            scene.add(bottle);
            const bSpd = 15.5 + p.round * 1.1;
            pdfProjectiles.push({
              mesh: bottle,
              vel: new THREE.Vector3(vx * bSpd, toP.y * bSpd + 2.2, vz * bSpd),
              life: 3.0,
              dmg: tier.bottleDmg,
            });
          }
          sfx.play("throw");
        }

        // Onda de choque no chão (Rounds 3, 4 e 5!)
        if (p.active && tier.slamDmg > 0) {
          p.slamCd = (p.slamCd || 4.5) - dt;
          if (p.slamCd <= 0 && distP < 7.5 && state.mode === "playing") {
            p.slamCd = Math.max(3.4, 6.2 - p.round * 0.5);
            sfx.play("explosion");
            spawnShockwaveRing(pPos.clone(), 0xef4444, 4.8, 0.42);
            spawnParticles(pPos.clone().add(new THREE.Vector3(0, 0.5, 0)), 0xf97316, 18);
            spawnFloatingText(pPos.clone().add(new THREE.Vector3(0, 2.4, 0)), "💥 SOCO NO CHÃO!!", "#f97316");
            if (distP < 4.6 && player.jumpOffset < 0.7) {
              state.playerHp = Math.max(0, state.playerHp - tier.slamDmg);
              if (typeof triggerDamageFeedback === "function") triggerDamageFeedback(0.5);
              spawnFloatingText(player.pos.clone().add(new THREE.Vector3(0, 1.9, 0)), `💥 -${tier.slamDmg} HP!`, "#ef4444");
              updateHUD();
              if (state.playerHp <= 0) triggerPlayerDeath("pdf");
            }
          }
        }

        // Falas do PDF durante a luta
        p.shoutCd = (p.shoutCd || 0) - dt;
        if (p.active && p.shoutCd <= 0) {
          p.shoutCd = 5.0 + Math.random() * 2.5;
          const pdfFightShouts = [
            "💪 BORA VER SE AGUENTA ESSA LUTA!!",
            "🍺 EU TÔ CALIBRADO HOJE, ALYFFER!!",
            "😡 VEM CÁ QUE EU TE ENSINO NA PORRADA!!",
            "👊 QUER A PDF ULTIMATE? VAI TER QUE ME DERRUBAR!!",
          ];
          spawnFloatingText(
            pPos.clone().add(new THREE.Vector3(0, 2.5, 0)),
            pdfFightShouts[Math.floor(Math.random() * pdfFightShouts.length)],
            "#fb923c"
          );
        }
        }
      }
    }

    if (typeof francelinoEntity !== "undefined" && francelinoEntity) {
      if (francelinoEntity.headGroup) {
        francelinoEntity.headGroup.rotation.y = Math.sin(state.animTime * 1.4) * 0.16;
        francelinoEntity.headGroup.rotation.x = 0.06 + Math.sin(state.animTime * 2.2) * 0.05;
      }
      if (francelinoEntity.rArm) {
        francelinoEntity.rArm.rotation.x = -0.95 + Math.sin(state.animTime * 2.6) * 0.14;
      }
      if (francelinoEntity.slides && francelinoEntity.slides.length) {
        for (let si = 0; si < francelinoEntity.slides.length; si++) {
          const sl = francelinoEntity.slides[si];
          sl.mesh.position.y = sl.baseY + Math.sin(state.animTime * 2.2 + sl.phase) * 0.04;
        }
      }
    }


    // === NPC / BOSS GORDÃO (1250 HP, SEM KNOCKBACK, ESMAGÃO C/ 2 BRAÇOS, CAMBALHOTA LONGA & ESPECIAL GRAVIDADE — ATACA MARCELO TAMBÉM!) ===
    if (typeof gordaoEntity !== "undefined" && gordaoEntity && gordaoEntity.mesh) {
      const gd = gordaoEntity;
      if (gd.tag && camera) gd.tag.lookAt(camera.position);
      if (gd.calmTimer > 0) gd.calmTimer = Math.max(0, gd.calmTimer - dt);
      if (gd.tauntCd > 0) gd.tauntCd = Math.max(0, gd.tauntCd - dt);

      // Flash de dano no moletom preto
      if (gd.hitFlash > 0) {
        gd.hitFlash = Math.max(0, gd.hitFlash - dt);
        if (gd.hoodieMat) {
          gd.hoodieMat.emissive.setHex(0xd946ef);
          gd.hoodieMat.emissiveIntensity = 0.75;
        }
      } else if (gd.hoodieMat) {
        if (gd.bossMode) {
          gd.hoodieMat.emissive.setHex(0x581c87);
          gd.hoodieMat.emissiveIntensity = gd.bossState === "gravity_pull" ? 0.65 : 0.22;
        } else {
          gd.hoodieMat.emissive.setHex(0x000000);
          gd.hoodieMat.emissiveIntensity = 0;
        }
      }

      const gp = gd.mesh.position;
      const dGd = distXZ(player.pos, gp);
      const rp = gd.rollPivot || gd.mesh;

      if (gd.bossMode && state.mode === "playing" && !state.isSleeping) {
        // Anéis de gravidade sempre intensos no modo Boss!
        if (gd.auraRing1) {
          gd.auraRing1.visible = true;
          const spdR = gd.bossState === "gravity_pull" ? 2.1 : 1.05;
          const pulse = 1.0 - ((state.animTime * spdR) % 1.0);
          gd.auraRing1.scale.setScalar(0.6 + pulse * (gd.bossState === "gravity_pull" ? 2.6 : 1.65));
          gd.auraRing1.material.opacity = 0.65 * (1.0 - Math.abs(pulse - 0.5) * 1.4);
        }
        if (gd.auraRing2) {
          gd.auraRing2.visible = true;
          const spdR2 = gd.bossState === "gravity_pull" ? 2.1 : 1.05;
          const pulse2 = 1.0 - (((state.animTime * spdR2) + 0.5) % 1.0);
          gd.auraRing2.scale.setScalar(0.5 + pulse2 * (gd.bossState === "gravity_pull" ? 2.4 : 1.5));
          gd.auraRing2.material.opacity = 0.45 * (1.0 - Math.abs(pulse2 - 0.5) * 1.4);
        }

        gd.slamCd = Math.max(0, (gd.slamCd || 0) - dt);
        gd.rollCd = Math.max(0, (gd.rollCd || 0) - dt);
        gd.specialCd = Math.max(0, (gd.specialCd || 0) - dt);
        gd.rollHitCd = Math.max(0, (gd.rollHitCd || 0) - dt);
        gd.rollHitMarceloCd = Math.max(0, (gd.rollHitMarceloCd || 0) - dt);

        // Verifica se o Prof. Marcelo está lutando contra ele — se sim, Gordão também foca e ataca o Marcelo!
        const marceloFighting =
          typeof marceloFightEntity !== "undefined" &&
          marceloFightEntity &&
          marceloFightEntity.active &&
          marceloFightEntity.phase !== "victory" &&
          marceloFightEntity.targetBoss === "gordao";
        const mEnt = marceloFighting ? marceloFightEntity : null;

        gd.aggroSwitchCd = Math.max(0, (gd.aggroSwitchCd || 0) - dt);
        if (marceloFighting && gd.aggroSwitchCd <= 0) {
          gd.aggroSwitchCd = 4.5 + Math.random() * 2.5;
          const dMarc = distXZ(mEnt.mesh.position, gp);
          gd.focusMarcelo = dMarc < dGd + 4.5 || Math.random() < 0.62;
        }
        if (!marceloFighting) gd.focusMarcelo = false;

        const targetPos = gd.focusMarcelo && mEnt ? mEnt.mesh.position : player.pos;
        const toTx = targetPos.x - gp.x;
        const toTz = targetPos.z - gp.z;
        const distT = Math.hypot(toTx, toTz) || 0.01;
        const dirTx = toTx / distT;
        const dirTz = toTz / distT;

        const faceTarget = (turnRate = 7.0) => {
          const wantY = Math.atan2(toTx, toTz);
          let diff = wantY - gd.mesh.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          gd.mesh.rotation.y += diff * Math.min(1, turnRate * dt);
        };

        const resetRollPose = (lerpSpeed = 10) => {
          gd.mesh.rotation.x = 0;
          gd.mesh.rotation.z = 0;
          if (gd.rollPivot) {
            // Normaliza ângulo para [-PI, PI] antes de interpolar p/ 0 sem dar giro reverso!
            let rx = gd.rollPivot.rotation.x % (Math.PI * 2);
            if (rx > Math.PI) rx -= Math.PI * 2;
            if (rx < -Math.PI) rx += Math.PI * 2;
            gd.rollPivot.rotation.x = THREE.MathUtils.lerp(rx, 0, Math.min(1, lerpSpeed * dt));
            gd.rollPivot.position.y = THREE.MathUtils.lerp(gd.rollPivot.position.y, 1.44, Math.min(1, lerpSpeed * dt));
            gd.rollPivot.scale.lerp(new THREE.Vector3(1, 1, 1), Math.min(1, lerpSpeed * dt));
          }
          if (gd.headGroup) gd.headGroup.rotation.x = THREE.MathUtils.lerp(gd.headGroup.rotation.x, 0, Math.min(1, lerpSpeed * dt));
        };

        const hurtPlayerByGordao = (dmg, label, launchSpd = 0, launchUp = 0) => {
          if (state.mode !== "playing") return;
          state.playerHp = Math.max(0, state.playerHp - dmg);
          if (typeof triggerDamageFeedback === "function") triggerDamageFeedback(0.55);
          if (launchSpd > 0) {
            const pDx = player.pos.x - gp.x;
            const pDz = player.pos.z - gp.z;
            const pD = Math.hypot(pDx, pDz) || 1;
            player.blastVx = (pDx / pD) * launchSpd;
            player.blastVz = (pDz / pD) * launchSpd;
            player.blastTimer = 0.9;
            if (!state.flyMode) {
              player.vy = Math.max(player.vy, launchUp);
              player.jumpOffset = Math.max(player.jumpOffset, 0.14);
            }
          }
          spawnFloatingText(player.pos.clone().add(new THREE.Vector3(0, 2.2, 0)), label, "#ef4444");
          updateHUD();
          if (state.playerHp <= 0) triggerPlayerDeath("gordao");
        };

        // 1) ESTADO: CHASE (Vem andando pesado até o alvo — SEM KNOCKBACK!)
        if (gd.bossState === "chase") {
          resetRollPose(10);
          faceTarget(6.5);

          if (distT > 2.6) {
            const walkSpd = 4.7;
            gp.x = THREE.MathUtils.clamp(gp.x + dirTx * walkSpd * dt, -44.0, 90.0);
            gp.z = THREE.MathUtils.clamp(gp.z + dirTz * walkSpd * dt, -26.0, 50.0);
            if (typeof resolveEntityObstacles === "function") {
              resolveEntityObstacles(gp, 1.15, etecObstacles, null, gp.y);
            }
          }
          const gFloor = Math.max(0.14, getFloorYAt(gp.x, gp.z, gp.y));
          const stomp = Math.sin(state.animTime * 8.5);
          gp.y = gFloor + Math.abs(stomp) * 0.12;
          if (gd.lLeg) gd.lLeg.rotation.x = stomp * 0.65;
          if (gd.rLeg) gd.rLeg.rotation.x = -stomp * 0.65;
          if (gd.lArm) gd.lArm.rotation.x = -stomp * 0.5;
          if (gd.rArm) gd.rArm.rotation.x = stomp * 0.5;

          // Decisão de ataque!
          if (gd.specialCd <= 0 && distT < 25.0) {
            gd.bossState = "gravity_pull";
            gd.stateTimer = 2.25;
            gd.specialBlastDone = false;
            sfx.play("kamehameha");
            const spMsg = gd.focusMarcelo
              ? "🌀 VEM PRO CHÃO, PROFESSOR MARCELO!! GRAVIDADE MÁXIMA!!"
              : "🌀 ESPECIAL: PUXÃO GRAVITACIONAL, ARROMBADO!!";
            spawnFloatingText(gp.clone().add(new THREE.Vector3(0, 3.6, 0)), spMsg, "#e879f9");
          } else if (gd.rollCd <= 0 && distT > 4.5 && distT < 26.0) {
            gd.bossState = "roll_windup";
            gd.stateTimer = 0.55;
            gd.rollDirX = dirTx;
            gd.rollDirZ = dirTz;
            gd.rollHitCd = 0;
            gd.rollHitMarceloCd = 0;
            const rMsg = gd.focusMarcelo
              ? "🤸‍♂️ TOMA CAMBALHOTA, MARCELO!!"
              : "🤸‍♂️ TOMA CAMBALHOTA, ARROMBADO!!";
            spawnFloatingText(gp.clone().add(new THREE.Vector3(0, 3.6, 0)), rMsg, "#facc15");
          } else if (gd.slamCd <= 0 && (distT < 4.8 || dGd < 4.5)) {
            gd.bossState = "slam_windup";
            gd.stateTimer = 0.62;
            gd.slamHitDone = false;
          }

        // 2) ATAQUE PADRÃO: LEVANTA OS DOIS BRAÇOS E ESMAGA VOCÊ / MARCELO + O CHÃO!
        } else if (gd.bossState === "slam_windup") {
          resetRollPose(12);
          gd.stateTimer -= dt;
          faceTarget(9.0);
          if (gd.lArm) gd.lArm.rotation.x = THREE.MathUtils.lerp(gd.lArm.rotation.x, -2.95, Math.min(1, 14 * dt));
          if (gd.rArm) gd.rArm.rotation.x = THREE.MathUtils.lerp(gd.rArm.rotation.x, -2.95, Math.min(1, 14 * dt));
          if (gd.lLeg) gd.lLeg.rotation.x = 0;
          if (gd.rLeg) gd.rLeg.rotation.x = 0;
          if (gd.stateTimer <= 0) {
            gd.bossState = "slam_hit";
            gd.stateTimer = 0.55;
            gd.slamHitDone = false;
          }
        } else if (gd.bossState === "slam_hit") {
          resetRollPose(12);
          gd.stateTimer -= dt;
          if (gd.lArm) gd.lArm.rotation.x = THREE.MathUtils.lerp(gd.lArm.rotation.x, -0.35, Math.min(1, 22 * dt));
          if (gd.rArm) gd.rArm.rotation.x = THREE.MathUtils.lerp(gd.rArm.rotation.x, -0.35, Math.min(1, 22 * dt));
          if (!gd.slamHitDone && gd.stateTimer <= 0.44) {
            gd.slamHitDone = true;
            sfx.play("explosion");
            const slamPt = gp.clone().add(new THREE.Vector3(Math.sin(gd.mesh.rotation.y) * 1.4, 0.12, Math.cos(gd.mesh.rotation.y) * 1.4));
            spawnShockwaveRing(slamPt, 0xf97316, 6.8, 0.44);
            spawnParticles(slamPt.clone().add(new THREE.Vector3(0, 0.3, 0)), 0x94a3b8, 22);
            spawnParticles(slamPt.clone().add(new THREE.Vector3(0, 0.4, 0)), 0xfacc15, 14);
            if (typeof camShakeTimer === "number") {
              camShakeTimer = Math.max(camShakeTimer, 0.28);
              camShakeIntensity = Math.max(camShakeIntensity || 0, 0.45);
            }
            if (distXZ(player.pos, slamPt) < 4.5 && Math.abs(player.pos.y - gp.y) < 2.8) {
              hurtPlayerByGordao(22, "💥 ESMAGÃO DO GORDÃO! -22 HP!", 11.0, 5.5);
            }
            if (mEnt && distXZ(mEnt.mesh.position, slamPt) < 6.0 && mEnt.mesh.position.y < 6.0) {
              damageMarceloBoss(36, mEnt.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)));
              spawnFloatingText(mEnt.mesh.position.clone().add(new THREE.Vector3(0, 2.4, 0)), "💥 ESMAGÃO NO MARCELO!", "#f97316");
            }
          }
          if (gd.stateTimer <= 0) {
            gd.bossState = "chase";
            gd.slamCd = 1.9;
          }

        // 3) ATAQUE DE CAMBALHOTA MELHORADO (ENROLA COMO BOLA NO CENTRO DE MASSA, DURA 3.2s E FAZ CURVA PERSEGUINDO!)
        } else if (gd.bossState === "roll_windup") {
          gd.stateTimer -= dt;
          faceTarget(12.0);
          gd.rollDirX = dirTx;
          gd.rollDirZ = dirTz;
          if (gd.rollPivot) {
            gd.rollPivot.position.y = THREE.MathUtils.lerp(gd.rollPivot.position.y, 1.18, Math.min(1, 10 * dt));
            gd.rollPivot.scale.lerp(new THREE.Vector3(1.12, 0.86, 1.12), Math.min(1, 10 * dt));
            gd.rollPivot.rotation.x = THREE.MathUtils.lerp(gd.rollPivot.rotation.x, 0.55, Math.min(1, 10 * dt));
          }
          if (gd.headGroup) gd.headGroup.rotation.x = THREE.MathUtils.lerp(gd.headGroup.rotation.x, 0.85, Math.min(1, 12 * dt));
          if (gd.lArm) gd.lArm.rotation.x = THREE.MathUtils.lerp(gd.lArm.rotation.x, -2.15, Math.min(1, 12 * dt));
          if (gd.rArm) gd.rArm.rotation.x = THREE.MathUtils.lerp(gd.rArm.rotation.x, -2.15, Math.min(1, 12 * dt));
          if (gd.lLeg) gd.lLeg.rotation.x = THREE.MathUtils.lerp(gd.lLeg.rotation.x, -1.1, Math.min(1, 12 * dt));
          if (gd.rLeg) gd.rLeg.rotation.x = THREE.MathUtils.lerp(gd.rLeg.rotation.x, -1.1, Math.min(1, 12 * dt));
          if (Math.random() < 0.7) {
            spawnParticles(gp.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.2, 0.25, (Math.random() - 0.5) * 1.2)), 0xfacc15, 2);
          }
          if (gd.stateTimer <= 0) {
            gd.bossState = "roll";
            gd.stateTimer = 3.2; // Cambalhota bem mais longa e fluida!
            sfx.play("hit");
          }
        } else if (gd.bossState === "roll") {
          gd.stateTimer -= dt;
          // Curva suave perseguindo o alvo durante a cambalhota!
          const curAng = Math.atan2(gd.rollDirX, gd.rollDirZ);
          const wantAng = Math.atan2(toTx, toTz);
          let aDiff = wantAng - curAng;
          while (aDiff > Math.PI) aDiff -= Math.PI * 2;
          while (aDiff < -Math.PI) aDiff += Math.PI * 2;
          const nextAng = curAng + THREE.MathUtils.clamp(aDiff, -1.55 * dt, 1.55 * dt);
          gd.rollDirX = Math.sin(nextAng);
          gd.rollDirZ = Math.cos(nextAng);
          gd.mesh.rotation.y = nextAng;

          const rollSpd = 11.8;
          gp.x = THREE.MathUtils.clamp(gp.x + gd.rollDirX * rollSpd * dt, -44.0, 90.0);
          gp.z = THREE.MathUtils.clamp(gp.z + gd.rollDirZ * rollSpd * dt, -26.0, 50.0);
          if (typeof resolveEntityObstacles === "function") {
            resolveEntityObstacles(gp, 1.15, etecObstacles, null, gp.y);
          }
          const gFloor = Math.max(0.14, getFloorYAt(gp.x, gp.z, gp.y));
          gp.y = gFloor;
          // Gira perfeitamente no centro de massa sem afundar nem girar anéis/tag!
          if (gd.rollPivot) {
            gd.rollPivot.rotation.x += dt * 10.2;
            gd.rollPivot.position.y = 1.18 + Math.abs(Math.sin(state.animTime * 14)) * 0.14;
            gd.rollPivot.scale.set(1.1, 0.9, 1.1);
          }
          if (gd.headGroup) gd.headGroup.rotation.x = 0.85;
          if (gd.lArm) gd.lArm.rotation.x = -2.15;
          if (gd.rArm) gd.rArm.rotation.x = -2.15;
          if (gd.lLeg) gd.lLeg.rotation.x = -1.1;
          if (gd.rLeg) gd.rLeg.rotation.x = -1.1;

          if (Math.random() < 0.8) {
            spawnParticles(gp.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.1, 0.25, (Math.random() - 0.5) * 1.1)), 0x94a3b8, 2);
            if (Math.random() < 0.35) spawnParticles(gp.clone().add(new THREE.Vector3(0, 1.1, 0)), 0xa855f7, 1);
          }
          // Acerta o jogador (com cooldown de 0.85s p/ não dar instakill no mesmo frame)
          if (gd.rollHitCd <= 0 && distXZ(player.pos, gp) < 2.35 && Math.abs(player.pos.y - gp.y) < 2.6) {
            gd.rollHitCd = 0.85;
            sfx.play("hit");
            hurtPlayerByGordao(24, "🤸‍♂️ ATROPELADO PELA CAMBALHOTA! -24 HP!", 16.5, 7.5);
          }
          // Acerta o Prof. Marcelo também se ele estiver perto!
          if (mEnt && gd.rollHitMarceloCd <= 0 && distXZ(mEnt.mesh.position, gp) < 3.4 && mEnt.mesh.position.y < 5.8) {
            gd.rollHitMarceloCd = 0.9;
            sfx.play("hit");
            damageMarceloBoss(40, mEnt.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)));
            spawnFloatingText(mEnt.mesh.position.clone().add(new THREE.Vector3(0, 2.4, 0)), "🤸‍♂️ ATROPELOU O MARCELO!", "#facc15");
          }
          if (gd.stateTimer <= 0) {
            gd.bossState = "roll_recover";
            gd.stateTimer = 0.38;
          }
        } else if (gd.bossState === "roll_recover") {
          gd.stateTimer -= dt;
          resetRollPose(14);
          if (gd.lArm) gd.lArm.rotation.x = THREE.MathUtils.lerp(gd.lArm.rotation.x, 0, Math.min(1, 14 * dt));
          if (gd.rArm) gd.rArm.rotation.x = THREE.MathUtils.lerp(gd.rArm.rotation.x, 0, Math.min(1, 14 * dt));
          if (gd.lLeg) gd.lLeg.rotation.x = THREE.MathUtils.lerp(gd.lLeg.rotation.x, 0, Math.min(1, 14 * dt));
          if (gd.rLeg) gd.rLeg.rotation.x = THREE.MathUtils.lerp(gd.rLeg.rotation.x, 0, Math.min(1, 14 * dt));
          if (gd.stateTimer <= 0) {
            gd.bossState = "chase";
            gd.rollCd = 6.2;
          }

        // 4) ESPECIAL DE GRAVIDADE: PUXA FORTE (PLAYER E MARCELO!) E ARREMESSA PRA LONGE!
        } else if (gd.bossState === "gravity_pull") {
          resetRollPose(12);
          gd.stateTimer -= dt;
          faceTarget(8.0);
          if (gd.lArm) gd.lArm.rotation.x = -1.55 + Math.sin(state.animTime * 18) * 0.25;
          if (gd.rArm) gd.rArm.rotation.x = -1.55 - Math.sin(state.animTime * 18) * 0.25;
          // Puxa o jogador
          if (dGd < 24.0 && dGd > 2.0) {
            const strongPull = 11.2;
            player.pos.x += ((gp.x - player.pos.x) / dGd) * strongPull * dt;
            player.pos.z += ((gp.z - player.pos.z) / dGd) * strongPull * dt;
            if (typeof resolveEntityObstacles === "function") {
              resolveEntityObstacles(player.pos, 0.45, etecObstacles, null, player.pos.y);
            }
          }
          // Puxa o Prof. Marcelo pra baixo e pra perto também!
          if (mEnt) {
            const mp = mEnt.mesh.position;
            const dM = distXZ(mp, gp) || 0.01;
            if (dM < 28.0 && dM > 2.4) {
              mp.x += ((gp.x - mp.x) / dM) * 9.5 * dt;
              mp.z += ((gp.z - mp.z) / dM) * 9.5 * dt;
            }
            mp.y = THREE.MathUtils.lerp(mp.y, Math.max(1.8, gp.y + 1.6), Math.min(1, 3.8 * dt));
            if (Math.random() < 0.6) spawnParticles(mp.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xa855f7, 2);
          }
          if (Math.random() < 0.75) {
            spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xa855f7, 2);
            spawnParticles(gp.clone().add(new THREE.Vector3(0, 1.8, 0)), 0xd8b4fe, 2);
          }
          if (gd.stateTimer <= 0) {
            gd.bossState = "gravity_repulse";
            gd.stateTimer = 0.7;
            gd.specialBlastDone = false;
          }
        } else if (gd.bossState === "gravity_repulse") {
          gd.stateTimer -= dt;
          if (!gd.specialBlastDone) {
            gd.specialBlastDone = true;
            sfx.play("explosion");
            spawnShockwaveRing(gp.clone().add(new THREE.Vector3(0, 0.4, 0)), 0xa855f7, 15.0, 0.58);
            spawnParticles(gp.clone().add(new THREE.Vector3(0, 1.6, 0)), 0xe879f9, 36);
            spawnFloatingText(gp.clone().add(new THREE.Vector3(0, 3.6, 0)), "💥🌀 TOMA REPULSÃO GRAVITACIONAL, ARROMBADO!!", "#e879f9");
            if (typeof camShakeTimer === "number") {
              camShakeTimer = Math.max(camShakeTimer, 0.48);
              camShakeIntensity = Math.max(camShakeIntensity || 0, 0.72);
            }
            if (dGd < 13.0) {
              hurtPlayerByGordao(26, "💥🌀 ARREMESSADO PELA GRAVIDADE! -26 HP!", 25.0, 11.5);
            }
            if (mEnt) {
              const mp = mEnt.mesh.position;
              const dM = distXZ(mp, gp) || 1;
              if (dM < 15.0) {
                damageMarceloBoss(52, mp.clone().add(new THREE.Vector3(0, 1.2, 0)));
                mp.x = THREE.MathUtils.clamp(mp.x + ((mp.x - gp.x) / dM) * 9.0, -34, 86);
                mp.z = THREE.MathUtils.clamp(mp.z + ((mp.z - gp.z) / dM) * 9.0, -20, 68);
                mp.y = Math.max(mp.y, 6.2);
                spawnFloatingText(mp.clone().add(new THREE.Vector3(0, 2.5, 0)), "💥🌀 MARCELO ARREMESSADO!!", "#e879f9");
              }
            }
          }
          if (gd.stateTimer <= 0) {
            gd.bossState = "chase";
            gd.specialCd = 11.5;
          }
        }

        // Provocações no modo Boss
        if (gd.tauntCd <= 0) {
          gd.tauntCd = 5.5;
          const bossTaunts = marceloFighting
            ? [
                "😡🌀 VEM PRO PAU, PROFESSOR MARCELO!!",
                "😡🌀 NEM SEU KAMEHAMEHA SEGURA MINHA GRAVIDADE, MARCELO!!",
                "😡🌀 VOU ESMAGAR VOCÊ E O MARCELO JUNTO, ARROMBADO!!",
                "😡🌀 SUA MÃE TEM MAIS KI QUE O MARCELO, ARROMBADO!!",
              ]
            : [
                "😡🌀 BOLACHA DA ETEC NÃO, ARROMBADO!!",
                "😡🌀 VOU ESMAGAR VOCÊ E SUA MÃE, ARROMBADO!!",
                "😡🌀 SEM KNOCKBACK AQUI, ARROMBADO! SOU PESADO DEMAIS!!",
                "😡🌀 CHAMA O MARCELO SE TIVER CORAGEM, ARROMBADO!!",
              ];
          spawnFloatingText(gp.clone().add(new THREE.Vector3(0, 3.65, 0)), bossTaunts[Math.floor(Math.random() * bossTaunts.length)], "#f472b6");
        }
      } else {
        // MODO NORMAL NO CANTO DO ESTACIONAMENTO (CAMPO GRAVITACIONAL PASSIVO)
        if (gd.rollPivot) {
          gd.rollPivot.rotation.x = 0;
          gd.rollPivot.position.y = 1.44;
          gd.rollPivot.scale.set(1, 1, 1);
        }
        const gActive = gd.calmTimer <= 0 && !(gd.blastTimer > 0);
        if (gd.auraRing1) {
          gd.auraRing1.visible = gActive;
          if (gActive) {
            const pulse = 1.0 - ((state.animTime * 0.75) % 1.0);
            gd.auraRing1.scale.setScalar(0.55 + pulse * 1.45);
            gd.auraRing1.material.opacity = 0.55 * (1.0 - Math.abs(pulse - 0.5) * 1.6);
          }
        }
        if (gd.auraRing2) {
          gd.auraRing2.visible = gActive;
          if (gActive) {
            const pulse2 = 1.0 - (((state.animTime * 0.75) + 0.5) % 1.0);
            gd.auraRing2.scale.setScalar(0.45 + pulse2 * 1.35);
            gd.auraRing2.material.opacity = 0.38 * (1.0 - Math.abs(pulse2 - 0.5) * 1.6);
          }
        }

        if (!(gd.blastTimer > 0)) {
          const wantYaw = dGd < 16.0 ? Math.atan2(player.pos.x - gp.x, player.pos.z - gp.z) : gd.baseYaw;
          let gDiff = wantYaw - gd.mesh.rotation.y;
          while (gDiff > Math.PI) gDiff -= Math.PI * 2;
          while (gDiff < -Math.PI) gDiff += Math.PI * 2;
          gd.mesh.rotation.y += gDiff * Math.min(1, 4.5 * dt);
        }
        if (gd.headGroup) {
          gd.headGroup.rotation.y = Math.sin(state.animTime * 1.6) * 0.08;
        }

        if (dGd < 1.55 && dGd > 0.01 && Math.abs(player.pos.y - gp.y) < 3.0) {
          const pushOutX = (player.pos.x - gp.x) / dGd;
          const pushOutZ = (player.pos.z - gp.z) / dGd;
          player.pos.x = gp.x + pushOutX * 1.55;
          player.pos.z = gp.z + pushOutZ * 1.55;
        }

        const gravityRadius = 14.5;
        if (gActive && state.mode === "playing" && !state.isSleeping && dGd < gravityRadius && Math.abs(player.pos.y - gp.y) < 5.0) {
          if (dGd > 1.85) {
            const tPull = THREE.MathUtils.clamp(1.0 - dGd / gravityRadius, 0, 1);
            const pullSpeed = 3.2 + tPull * 7.8;
            const pullDx = (gp.x - player.pos.x) / dGd;
            const pullDz = (gp.z - player.pos.z) / dGd;
            player.pos.x += pullDx * pullSpeed * dt;
            player.pos.z += pullDz * pullSpeed * dt;
            if (typeof resolveEntityObstacles === "function") {
              resolveEntityObstacles(player.pos, 0.45, etecObstacles, null, player.pos.y);
            }
          }
          if (Math.random() < 0.28) {
            spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xa855f7, 1);
          }
          if (gd.tauntCd <= 0 && dGd < 11.5) {
            gd.tauntCd = 5.2;
            const pullTaunts = [
              "🌀 VEM PRO MEU CAMPO GRAVITACIONAL, ARROMBADO!",
              "🌀 SUA MÃE TEM MAIS GRAVIDADE QUE EU, ARROMBADO!",
              "🌀 TÁ TENTANDO FUGIR, ARROMBADO?! TRAZ COMIDA!",
              "🌀 COMO COMI SUA MÃE ONTEM, ARROMBADO!",
              "🌀 ORBITA AQUI, ARROMBADO! TUA MÃE ORBITOU ONTEM!",
              "🌀 SEM ALFACE, ARROMBADO! TRAZ UM RANGO DE VERDADE!",
              "🌀 SUA MÃE QUEBRA ATÉ A LEI DE NEWTON, ARROMBADO!",
              "🌀 CORRE NÃO, ARROMBADO! A GRAVIDADE NÃO PERDOA!",
              "🌀 SUA MÃE OCUPA DOIS CEPS, ARROMBADO!",
            ];
            spawnFloatingText(gp.clone().add(new THREE.Vector3(0, 3.55, 0)), pullTaunts[Math.floor(Math.random() * pullTaunts.length)], "#d8b4fe");
          }
        }
      }
    }

    // === NPC SILVIO SANTOS NO CANTO AO LADO DA SALA DE AUTOMAÇÃO (FALA E ÀS VEZES JOGA DINHEIRO!) ===
    if (typeof silvioEntity !== "undefined" && silvioEntity) {
      const sv = silvioEntity;
      if (sv.tag && camera) sv.tag.lookAt(camera.position);
      const dSv = distXZ(player.pos, sv.pos);

      // Vira suavemente para o jogador quando ele chega perto
      const wantYaw = dSv < 12.0 ? Math.atan2(player.pos.x - sv.pos.x, player.pos.z - sv.pos.z) : sv.baseYaw;
      let sDiff = wantYaw - sv.mesh.rotation.y;
      while (sDiff > Math.PI) sDiff -= Math.PI * 2;
      while (sDiff < -Math.PI) sDiff += Math.PI * 2;
      sv.mesh.rotation.y += sDiff * Math.min(1, 5.5 * dt);

      if (sv.headGroup) {
        sv.headGroup.rotation.y = Math.sin(state.animTime * 1.9) * 0.1;
        sv.headGroup.rotation.x = Math.sin(state.animTime * 3.1) * 0.04;
      }

      if (sv.throwAnim > 0) {
        sv.throwAnim = Math.max(0, sv.throwAnim - dt);
        const swing = Math.sin((sv.throwAnim / 0.7) * Math.PI);
        sv.rArm.rotation.x = -2.1 * swing;
        sv.lArm.rotation.x = -0.8 * swing;
      } else {
        sv.rArm.rotation.x = THREE.MathUtils.lerp(sv.rArm.rotation.x, -0.35 + Math.sin(state.animTime * 3.2) * 0.12, 8 * dt);
        sv.lArm.rotation.x = THREE.MathUtils.lerp(sv.lArm.rotation.x, -0.22 - Math.sin(state.animTime * 2.6) * 0.08, 8 * dt);
      }

      // Quando o jogador chega bem perto (< 6.5m), às vezes fala e raramente joga 1-2 notas!
      sv.throwCd = Math.max(0, (sv.throwCd || 0) - dt);
      if (state.mode === "playing" && !state.isSleeping && dSv < 6.5 && sv.throwCd <= 0) {
        if (Math.random() < 0.28 && typeof silvioThrowMoneyAtPlayer === "function") {
          silvioThrowMoneyAtPlayer();
          sv.throwCd = 28.0 + Math.random() * 16.0;
        } else {
          const line = Math.random() < 0.5 ? "Posso perguntar?" : "Maa hooiiii!";
          spawnFloatingText(sv.pos.clone().add(new THREE.Vector3(0, 2.8, 0)), `🎤 ${line}`, "#fef08a");
          sfx.play("chuckle");
          sv.throwCd = 14.0 + Math.random() * 8.0;
        }
      }
    }

    // Física & coleta das notas de dinheiro 3D jogadas pelo Silvio Santos!
    if (typeof silvioMoneyBills !== "undefined" && silvioMoneyBills.length > 0) {
      for (let bi = silvioMoneyBills.length - 1; bi >= 0; bi--) {
        const b = silvioMoneyBills[bi];
        b.life -= dt;
        if (b.life <= 0) {
          etecGroup.remove(b.mesh);
          silvioMoneyBills.splice(bi, 1);
          continue;
        }
        if (!b.grounded) {
          b.vy -= 7.8 * dt; // Cai flutuando leve feito aviãozinho de papel!
          b.mesh.position.x = THREE.MathUtils.clamp(b.mesh.position.x + b.vx * dt, -33.2, 33.2);
          b.mesh.position.z = THREE.MathUtils.clamp(b.mesh.position.z + b.vz * dt, -28.4, 19.2);
          b.mesh.position.y += b.vy * dt;
          const flutter = Math.sin(state.animTime * 9 + bi * 2) * 0.8;
          b.vx *= Math.pow(0.45, dt);
          b.vz *= Math.pow(0.45, dt);
          b.mesh.position.x += flutter * 0.25 * dt;
          b.mesh.rotation.x += b.spinX * dt;
          b.mesh.rotation.y += b.spinY * dt;
          b.mesh.rotation.z += b.spinZ * dt;
          if (b.mesh.position.y <= 0.18) {
            b.mesh.position.y = 0.18;
            b.mesh.rotation.x = 0;
            b.mesh.rotation.z = 0;
            b.grounded = true;
          }
        } else {
          b.mesh.rotation.y += 1.8 * dt;
        }
        // Jogador pega o dinheiro ao encostar ou ser atingido no ar!
        if (distXZ(player.pos, b.mesh.position) < 1.85 && Math.abs((player.pos.y + 1.0) - b.mesh.position.y) < 1.9) {
          state.money = Math.round((state.money + b.value) * 100) / 100;
          sfx.play("sell");
          spawnParticles(b.mesh.position.clone(), 0x4ade80, 10);
          spawnFloatingText(b.mesh.position.clone().add(new THREE.Vector3(0, 0.8, 0)), `+${formatBRL(b.value)} 💵`, "#4ade80");
          etecGroup.remove(b.mesh);
          silvioMoneyBills.splice(bi, 1);
          updateHUD();
          saveGame();
        }
      }
    }

    if (etecRobotPivot && etecRobotArm) {
      // Ciclo pick-and-place suave entre a Esteira (-X) e o Palete de Inspeção (+X)!
      const sweep = Math.sin(state.animTime * 1.1);
      const dip = Math.pow(Math.abs(sweep), 3);
      etecRobotPivot.rotation.y = sweep * 1.48;
      etecRobotArm.rotation.x = 0.18 + dip * 0.42;
      if (typeof etecRobotForearm !== "undefined" && etecRobotForearm) {
        etecRobotForearm.rotation.x = 0.15 + dip * 0.35;
      }
    }
    if (etecConveyorBoxes.length > 0) {
      for (let i = 0; i < etecConveyorBoxes.length; i++) {
        const crate = etecConveyorBoxes[i];
        crate.position.z += 1.35 * dt;
        if (crate.position.z > -17.9) {
          crate.position.z = -23.6;
        }
      }
    }
  }

  if (jessyEntity && state.location === "yard") {
    const t = state.animTime;
    // Ciclo natural de banho em 3 fases (9s): 0-3s esfrega cabeça/shampoo, 3-6s ensaboa ombros/braços, 6-9s joga água/enxágua!
    const bathCycle = t % 9.0;
    if (jessyEntity.bodyRoot) {
      jessyEntity.bodyRoot.position.y = Math.sin(t * 2.4) * 0.055;
      jessyEntity.bodyRoot.rotation.z = Math.sin(t * 1.8) * 0.04;
    }
    if (bathCycle < 3.0) {
      // Fase 1: Ensaboando o cabelo/cabeça vigorosamente
      if (jessyEntity.lArm) {
        jessyEntity.lArm.rotation.x = -2.35 + Math.sin(t * 10.5) * 0.22;
        jessyEntity.lArm.rotation.z = -0.32 + Math.cos(t * 9.0) * 0.1;
      }
      if (jessyEntity.rArm) {
        jessyEntity.rArm.rotation.x = -2.35 + Math.cos(t * 10.5) * 0.22;
        jessyEntity.rArm.rotation.z = 0.32 - Math.sin(t * 9.0) * 0.1;
      }
      if (jessyEntity.headGroup) {
        jessyEntity.headGroup.rotation.y = Math.sin(t * 4.5) * 0.14;
        jessyEntity.headGroup.rotation.x = 0.14 + Math.sin(t * 7.0) * 0.06;
      }
    } else if (bathCycle < 6.0) {
      // Fase 2: Passando sabonete nos braços e peito
      if (jessyEntity.lArm) {
        jessyEntity.lArm.rotation.x = -0.95 + Math.sin(t * 7.5) * 0.35;
        jessyEntity.lArm.rotation.z = -0.45 + Math.sin(t * 5.0) * 0.18;
      }
      if (jessyEntity.rArm) {
        jessyEntity.rArm.rotation.x = -1.05 + Math.cos(t * 7.5) * 0.35;
        jessyEntity.rArm.rotation.z = 0.48 + Math.cos(t * 5.0) * 0.18;
      }
      if (jessyEntity.headGroup) {
        jessyEntity.headGroup.rotation.y = Math.sin(t * 1.6) * 0.24;
        jessyEntity.headGroup.rotation.x = 0.18;
      }
    } else {
      // Fase 3: Pegando água do lago e jogando no rosto/cabeça para enxaguar
      const scoop = Math.sin((bathCycle - 6.0) * Math.PI * 1.33);
      if (jessyEntity.lArm) {
        jessyEntity.lArm.rotation.x = -0.85 - Math.max(0, scoop) * 1.25;
        jessyEntity.lArm.rotation.z = -0.2;
      }
      if (jessyEntity.rArm) {
        jessyEntity.rArm.rotation.x = -0.85 - Math.max(0, scoop) * 1.25;
        jessyEntity.rArm.rotation.z = 0.2;
      }
      if (jessyEntity.headGroup) {
        jessyEntity.headGroup.rotation.y = Math.sin(t * 1.2) * 0.1;
        jessyEntity.headGroup.rotation.x = -0.18 * Math.max(0, scoop);
      }
    }

    // Bolhas de sabão subindo em espiral
    if (jessyEntity.bubbles) {
      for (let i = 0; i < jessyEntity.bubbles.length; i++) {
        const b = jessyEntity.bubbles[i];
        const p = (t * 0.45 + b.userData.phase) % 1;
        const ang = b.userData.ang + t * 0.8;
        b.position.set(
          Math.cos(ang) * (b.userData.dist + p * 0.18),
          b.userData.baseY + p * 1.15,
          Math.sin(ang) * (b.userData.dist + p * 0.18)
        );
        const sc = Math.sin(p * Math.PI);
        b.scale.setScalar(Math.max(0.01, sc));
      }
    }

    // Gotinhas de água respingando do banho
    if (jessyEntity.splashes) {
      const wY = jessyEntity.waterLocalY || 1.6;
      for (let i = 0; i < jessyEntity.splashes.length; i++) {
        const sp = jessyEntity.splashes[i];
        const p = (t * 1.15 + sp.userData.phase) % 1;
        const r = 0.25 + p * 0.82;
        sp.position.set(
          Math.cos(sp.userData.ang) * r,
          wY + 0.08 + Math.sin(p * Math.PI) * 0.52,
          Math.sin(sp.userData.ang) * r
        );
        sp.scale.setScalar(Math.max(0.01, 1 - p * 0.7));
      }
    }

    // Patinho de borracha boiando ao lado
    if (jessyEntity.duck) {
      const wY = jessyEntity.waterLocalY || 1.6;
      jessyEntity.duck.position.y = wY + 0.06 + Math.sin(t * 3.2) * 0.04;
      jessyEntity.duck.rotation.y = Math.sin(t * 0.9) * 0.55 - 0.6;
      jessyEntity.duck.rotation.z = Math.cos(t * 2.8) * 0.12;
    }

    if (jessyEntity.ripple1 && jessyEntity.ripple2) {
      const r1 = 0.85 + ((t * 0.65) % 1) * 0.85;
      const r2 = 0.85 + (((t * 0.65) + 0.5) % 1) * 0.85;
      jessyEntity.ripple1.scale.setScalar(r1);
      jessyEntity.ripple1.material.opacity = Math.max(0, 0.76 * (1 - ((t * 0.65) % 1)));
      jessyEntity.ripple2.scale.setScalar(r2);
      jessyEntity.ripple2.material.opacity = Math.max(0, 0.66 * (1 - (((t * 0.65) + 0.5) % 1)));
    }
  }

  if (state.location === "etec" && etecCreekWaterTex) {
    etecCreekWaterTex.offset.y -= dt * 0.24;
  }
  if (state.location === "terminal") {
    if (termRiverWaterTex) termRiverWaterTex.offset.y -= dt * 0.22;
    if (typeof termOverpassRoofGroup !== "undefined" && termOverpassRoofGroup) {
      const onOverpass =
        !state.firstPerson &&
        player.pos.y >= 3.4 &&
        player.pos.x >= 15.8 &&
        player.pos.x <= 38.0 &&
        player.pos.z >= 13.0 &&
        player.pos.z <= 16.8;
      termOverpassRoofGroup.visible = !onOverpass;
    }
  }

  if (state.fishingCd > 0) {
    state.fishingCd = Math.max(0, state.fishingCd - dt);
  }
  if (typeof windmillBladePivot !== "undefined" && windmillBladePivot && state.location === "yard" && state.landStructures && state.landStructures.moinho) {
    windmillBladePivot.rotation.z -= dt * 1.45;
  }
  if (sprinklerGroup && sprinklerGroup.visible && state.location === "yard") {
    const spinSpeed = state.upgrades.autoWaterLevel >= 2 ? 7.0 : 4.2;
    sprinklerHeads.forEach((sh) => {
      if ((sh.landReq || 0) <= (state.landLevel || 0)) {
        sh.head.rotation.y += spinSpeed * dt;
      }
    });
  }

  if (rainGroup.visible && rainInstancedMesh) {
    for (let i = 0; i < rainDrops.length; i++) {
      const d = rainDrops[i];
      d.y -= 26 * dt;
      if (d.y < 0) d.y = 18 + Math.random() * 4;
      _rainDummy.position.set(d.x, d.y, d.z);
      _rainDummy.updateMatrix();
      rainInstancedMesh.setMatrixAt(i, _rainDummy.matrix);
    }
    rainInstancedMesh.instanceMatrix.needsUpdate = true;
  }
  if (typeof sfx !== "undefined" && typeof sfx.updateAmbient === "function") {
    const isNightNow = state.dayMinutes < 6 * 60 || state.dayMinutes >= 18.5 * 60;
    sfx.updateAmbient(dt, state.location, state.isRainy && gameSettings.rainEnabled, isNightNow, state.mode === "playing");
  }
  if (typeof updateMinimap === "function") {
    updateMinimap(dt);
  }

  // Tampa articulada do Baú do Sítio (abre suavemente quando chestModal está aberto!)
  if (yardChestLidPivot && state.location === "yard") {
    const chestOpen = chestModal && !chestModal.classList.contains("hidden");
    const targetLidRot = chestOpen ? -1.15 : 0;
    yardChestLidPivot.rotation.x = THREE.MathUtils.lerp(yardChestLidPivot.rotation.x, targetLidRot, Math.min(1, 10 * dt));
  }

  // Física e impacto das Balas de Escopeta (6 chumbos por disparo — alto dano contra Onça, Jacaré e ragdoll!)
  if (shotgunPellets.length > 0) {
    const curObs =
      state.location === "room"
        ? interiorObstacles
        : state.location === "basement"
          ? basementObstacles
          : state.location === "terminal"
            ? terminalObstacles
            : state.location === "etec"
              ? etecObstacles
              : state.location === "etec_inside"
                ? etecInsideObstacles
                : state.location === "pvp_arena"
                  ? (typeof pvpArenaObstacles !== "undefined" ? pvpArenaObstacles : [])
                  : obstacles;

    for (let i = shotgunPellets.length - 1; i >= 0; i--) {
      const pel = shotgunPellets[i];
      pel.life -= dt;
      if (pel.location !== state.location || pel.life <= 0) {
        scene.remove(pel.mesh);
        shotgunPellets.splice(i, 1);
        continue;
      }

      if (pel.trailColor && Math.random() < 0.7) {
        spawnParticles(pel.mesh.position.clone(), pel.trailColor, 1);
      }
      // Sub-stepping (2 passos) para projétil rápido nunca atravessar alvos/paredes finas!
      let hit = false;
      const subDt = dt * 0.5;
      for (let step = 0; step < 2 && !hit; step++) {
        pel.vel.y -= 4.0 * subDt;
        pel.mesh.position.addScaledVector(pel.vel, subDt);
        const pp = pel.mesh.position;
        const floorY = getFloorYAt(pp.x, pp.z);

        // 0) Acertou outro jogador na Arena PvP!
        if (state.location === "pvp_arena" && typeof pvpCheckShotgunPelletHit === "function" && pvpCheckShotgunPelletHit(pp, 14)) {
          hit = true;
          break;
        }

        // 1) Acertou a Onça Pintada!
        if (state.location === "yard" && state.jaguar.active && jaguarEntity && distXZ(pp, jaguarEntity.mesh.position) < 1.35 && pp.y < 2.2) {
          hit = true;
          damageJaguar(pel.damage, pp, 1.4);
          spawnParticles(pp.clone(), 0xef4444, 6);
          if (state.jaguar.hp <= 0) defeatJaguar("player");
          break;
        }

        // 2) Acertou o Jacaré do Lago!
        if (state.location === "yard" && alligatorEntity && alligatorEntity.alive && distXZ(pp, alligatorEntity.mesh.position) < 1.45 && pp.y < 1.3) {
          hit = true;
          damageAlligator(pel.damage, pp, 1.2);
          spawnParticles(pp.clone(), 0x38bdf8, 6);
          break;
        }

        // 3) Acertou o Orelha (voa em ragdoll e fica bravo mais rápido, imortal!)
        if (state.location === "yard" && dogOrelha && distXZ(pp, dogOrelha.mesh.position) < 0.95 && pp.y < 1.4) {
          hit = true;
          if (!dogOrelha.ragdoll) {
            const dx = dogOrelha.mesh.position.x - player.pos.x;
            const dz = dogOrelha.mesh.position.z - player.pos.z;
            const d = Math.hypot(dx, dz) || 1;
            dogOrelha.vel.set((dx / d) * 18.0, 10.5, (dz / d) * 18.0);
            dogOrelha.angVel.set(14, 10, -12);
            dogOrelha.ragdoll = true;
            dogOrelha.ragdollTimer = 2.6;
            dogOrelha.kickCount = (dogOrelha.kickCount || 0) + 2;
            if (!dogOrelha.angry && dogOrelha.kickCount >= 3) dogOrelha.pendingAngry = true;
            sfx.play("bark");
          }
          spawnParticles(pp.clone(), 0xfacc15, 6);
          break;
        }

        // 4) Acertou o Menino Maluquinho (TODOS os tiros e chumbos empurram ele longe, inclusive na passarela!)
        if (
          state.location === "terminal" &&
          state.maluquinho.active &&
          maluquinhoEntity &&
          distXZ(pp, maluquinhoEntity.mesh.position) < 1.2 &&
          Math.abs(pp.y - (maluquinhoEntity.mesh.position.y + 1.15)) < 1.6
        ) {
          hit = true;
          const dx = maluquinhoEntity.mesh.position.x - player.pos.x;
          const dz = maluquinhoEntity.mesh.position.z - player.pos.z;
          const d = Math.hypot(dx, dz) || 1;
          const dirX = dx / d;
          const dirZ = dz / d;
          if (!maluquinhoEntity.ragdoll) {
            maluquinhoEntity.vel.set(dirX * 20.0, 9.5, dirZ * 20.0);
            maluquinhoEntity.angVel.set(11, 10, -10);
            maluquinhoEntity.ragdoll = true;
            maluquinhoEntity.ragdollTimer = 2.8;
            state.maluquinho.tormentCd = 6.0;
            sfx.play("maluquinho");
            spawnFloatingText(maluquinhoEntity.mesh.position.clone().add(new THREE.Vector3(0, 2.2, 0)), "🔫💥 EMPURRADO!", "#38bdf8");
          } else {
            maluquinhoEntity.vel.x = THREE.MathUtils.clamp(maluquinhoEntity.vel.x + dirX * 5.8, -28, 28);
            maluquinhoEntity.vel.z = THREE.MathUtils.clamp(maluquinhoEntity.vel.z + dirZ * 5.8, -28, 28);
            maluquinhoEntity.vel.y = Math.max(maluquinhoEntity.vel.y, 5.2);
            maluquinhoEntity.ragdollTimer = Math.max(maluquinhoEntity.ragdollTimer, 2.0);
            state.maluquinho.tormentCd = Math.max(state.maluquinho.tormentCd, 5.5);
          }
          spawnParticles(pp.clone(), 0x38bdf8, 8);
          break;
        }

        // 4.4) Acertou PDF durante o desafio das 5 lutas!
        if (
          state.location === "etec" &&
          pdfFightEntity &&
          pdfFightEntity.active &&
          distXZ(pp, pdfFightEntity.mesh.position) < 1.05 &&
          Math.abs(pp.y - (pdfFightEntity.mesh.position.y + 1.35)) < 1.45
        ) {
          hit = true;
          damagePdfFight(pel.damage, pp.clone());
          spawnParticles(pp.clone(), 0xfacc15, 6);
          break;
        }

        // 4.45) Acertou Boss Gordão (1250 HP, sem knockback!)
        if (
          state.location === "etec" &&
          typeof gordaoEntity !== "undefined" &&
          gordaoEntity &&
          gordaoEntity.bossMode &&
          distXZ(pp, gordaoEntity.mesh.position) < 1.55 &&
          Math.abs(pp.y - (gordaoEntity.mesh.position.y + 1.5)) < 1.8
        ) {
          hit = true;
          damageGordaoBoss(pel.damage, pp.clone(), false);
          spawnParticles(pp.clone(), 0xa855f7, 6);
          break;
        }

        // 4.5) Acertou Filipe no Parque / Modo Boss Voador!
        if (
          state.location === "etec" &&
          filipeEntity &&
          distXZ(pp, filipeEntity.mesh.position) < (filipeEntity.bossMode ? 1.25 : 0.85) &&
          Math.abs(pp.y - (filipeEntity.mesh.position.y + (filipeEntity.bossMode ? 1.0 : 0.8))) < (filipeEntity.bossMode ? 1.45 : 1.1)
        ) {
          hit = true;
          if (filipeEntity.bossMode) {
            damageFilipeBoss(pel.damage, pp.clone());
          } else if (!filipeEntity.ragdoll && typeof kickFilipe === "function") {
            kickFilipe(1.25);
          }
          spawnParticles(pp.clone(), 0xfacc15, 8);
          break;
        }

        // 4.72) Acertou Onças Selvagens da Mata Oeste!
        if (state.location === "yard" && typeof wildWestJaguars !== "undefined" && wildWestJaguars.length > 0) {
          for (let wi = 0; wi < wildWestJaguars.length; wi++) {
            const wj = wildWestJaguars[wi];
            if (wj && wj.alive && !wj.invading && distXZ(pp, wj.mesh.position) < 1.35 && Math.abs(pp.y - (wj.mesh.position.y + 0.9)) < 1.3) {
              hit = true;
              if (typeof damageWildWestJaguar === "function") damageWildWestJaguar(wj, pel.damage || 20);
              break;
            }
          }
          if (hit) break;
        }

        // 4.75) Acertou Demônios da Floresta de Sata e Nás (Cleides & Abelhas Rainhas)!
        if (state.location === "yard" && typeof darkForestMobs !== "undefined" && darkForestMobs.length > 0) {
          for (let mi = 0; mi < darkForestMobs.length; mi++) {
            const mob = darkForestMobs[mi];
            const yOff = mob.kind === "abelha_rainha" ? 0.15 : 1.65;
            if (mob && mob.alive && distXZ(pp, mob.mesh.position) < 1.55 && Math.abs(pp.y - (mob.mesh.position.y + yOff)) < 1.85) {
              hit = true;
              if (typeof damageDarkForestMob === "function") {
                damageDarkForestMob(mob, pel.damage || 32, pp.clone(), 9.0);
              }
              break;
            }
          }
          if (hit) break;
        }

        // 4.8) Acertou Boi de Corte no pasto (abate para dropar Carne de Boi!)
        if (state.location === "yard" && typeof livestockEntities !== "undefined" && livestockEntities.length > 0) {
          for (let li = 0; li < livestockEntities.length; li++) {
            const ent = livestockEntities[li];
            if (ent && ent.animal && ent.animal.alive && ent.animal.type === "bull" && distXZ(pp, ent.mesh.position) < 1.3 && Math.abs(pp.y - (ent.mesh.position.y + 1.05)) < 1.25) {
              hit = true;
              if (typeof damageLivestockBull === "function") {
                damageLivestockBull(ent, pel.damage || 30, pp.clone(), 8.5);
              }
              spawnParticles(pp.clone(), 0xef4444, 6);
              break;
            }
          }
          if (hit) break;
        }

        // 5) Acertou NPC da ETECAMP!
        if (state.location === "etec_inside") {
          for (let n = 0; n < etecNpcs.length; n++) {
            const npc = etecNpcs[n];
            if (distXZ(pp, npc.pos) < 0.85 && pp.y < 3.1) {
              hit = true;
              spawnParticles(pp.clone(), 0xfacc15, 6);
              break;
            }
          }
          if (hit) break;
        }

        // 6) Acertou parede / obstáculo (respeitando altura real `hitHeight` — zero parede invisível no parque/escola!)
        for (let oi = 0; oi < curObs.length; oi++) {
          const o = curObs[oi];
          if (o.noBulletBlock) continue;
          if (o.isActive && !o.isActive()) continue;
          const obsMinY = typeof o.minY === "number" ? o.minY : -1.0;
          const obsH =
            typeof o.maxY === "number"
              ? o.maxY
              : typeof o.hitHeight === "number"
                ? o.hitHeight
                : typeof o.standableTopY === "number"
                  ? o.standableTopY
                  : o.jumpable
                    ? 1.35
                    : 6.5;
          if (pp.x > o.minX && pp.x < o.maxX && pp.z > o.minZ && pp.z < o.maxZ && pp.y > obsMinY && pp.y < obsH) {
            hit = true;
            spawnParticles(pp.clone(), 0xfde047, 5);
            break;
          }
        }
        if (hit) break;

        // 7) Acertou o chão
        if (pp.y <= floorY + 0.08) {
          pp.y = floorY + 0.08;
          hit = true;
          spawnParticles(pp.clone(), 0xd6b588, 5);
        }
      }

      if (hit) {
        scene.remove(pel.mesh);
        shotgunPellets.splice(i, 1);
      }
    }
  }


  // Física e impacto das Esferas de Fogo Vermelhas & Super Bola de Fogo Enorme do Filipe!
  if (filipeFireballs.length > 0) {
    for (let i = filipeFireballs.length - 1; i >= 0; i--) {
      const fb = filipeFireballs[i];
      fb.life -= dt;
      if (fb.location !== state.location || fb.life <= 0) {
        scene.remove(fb.mesh);
        filipeFireballs.splice(i, 1);
        continue;
      }
      fb.mesh.position.addScaledVector(fb.vel, dt);
      fb.mesh.rotation.x += dt * (fb.isSuper ? 5.0 : 9.0);
      fb.mesh.rotation.y += dt * (fb.isSuper ? 4.0 : 7.0);
      const fp = fb.mesh.position;

      if (Math.random() < (fb.isSuper ? 0.9 : 0.55)) {
        spawnParticles(fp.clone(), fb.isSuper ? 0xdc2626 : 0xef4444, fb.isSuper ? 2 : 1);
      }

      const hRad = fb.hitRadius || 1.05;

      // 1) Acertou o Professor Marcelo no ar!
      if (
        marceloFightEntity &&
        marceloFightEntity.active &&
        marceloFightEntity.phase !== "victory" &&
        distXZ(fp, marceloFightEntity.mesh.position) < hRad + 0.65 &&
        Math.abs(fp.y - (marceloFightEntity.mesh.position.y + 1.3)) < hRad + 0.85
      ) {
        scene.remove(fb.mesh);
        filipeFireballs.splice(i, 1);
        sfx.play(fb.isSuper ? "roar" : "hit");
        spawnParticles(fp.clone(), 0xdc2626, fb.isSuper ? 30 : 14);
        spawnParticles(fp.clone(), 0xf97316, fb.isSuper ? 22 : 8);
        damageMarceloBoss(fb.dmgMarcelo || 14, fp.clone());
        continue;
      }

      // 2) Acertou o jogador!
      const pDistH = distXZ(fp, player.pos);
      const pDistY = Math.abs(fp.y - (player.pos.y + 1.1));
      if (state.mode === "playing" && pDistH < hRad && pDistY < hRad + 0.3) {
        const dmgP = fb.dmgPlayer || 16;
        scene.remove(fb.mesh);
        filipeFireballs.splice(i, 1);
        state.playerHp = Math.max(0, state.playerHp - dmgP);
        if (typeof triggerDamageFeedback === "function") triggerDamageFeedback(fb.isSuper ? 0.7 : 0.45);
        sfx.play("hit");
        spawnParticles(fp.clone(), 0xef4444, fb.isSuper ? 28 : 16);
        spawnParticles(fp.clone(), 0xfacc15, fb.isSuper ? 18 : 10);
        spawnFloatingText(player.pos.clone().add(new THREE.Vector3(0, 1.8, 0)), `🔥 -${dmgP} HP!`, "#ef4444");
        updateHUD();
        if (state.playerHp <= 0) {
          triggerPlayerDeath("filipe");
          break;
        }
        continue;
      }

      // 3) Acertou o chão!
      const fY = getFloorYAt(fp.x, fp.z);
      if (fp.y <= fY + (fb.isSuper ? 0.9 : 0.25)) {
        spawnParticles(fp.clone(), 0xdc2626, fb.isSuper ? 26 : 10);
        spawnParticles(fp.clone(), 0xf97316, fb.isSuper ? 16 : 6);
        scene.remove(fb.mesh);
        filipeFireballs.splice(i, 1);
      }
    }
  }

  // Física e impacto das Rajadas de Ki do Professor Marcelo!
  if (marceloKiBlasts.length > 0) {
    for (let i = marceloKiBlasts.length - 1; i >= 0; i--) {
      const kb = marceloKiBlasts[i];
      kb.life -= dt;
      if (state.location !== "etec" || kb.life <= 0) {
        scene.remove(kb.mesh);
        marceloKiBlasts.splice(i, 1);
        continue;
      }
      kb.mesh.position.addScaledVector(kb.vel, dt);
      const kp = kb.mesh.position;
      if (Math.random() < 0.45) spawnParticles(kp.clone(), 0x38bdf8, 1);

      if (
        filipeEntity &&
        filipeEntity.bossMode &&
        distXZ(kp, filipeEntity.mesh.position) < 1.25 &&
        Math.abs(kp.y - (filipeEntity.mesh.position.y + 1.0)) < 1.35
      ) {
        scene.remove(kb.mesh);
        marceloKiBlasts.splice(i, 1);
        sfx.play("hit");
        damageFilipeBoss(kb.dmg || 9, kp.clone(), true);
        continue;
      }
      if (
        typeof gordaoEntity !== "undefined" &&
        gordaoEntity &&
        gordaoEntity.bossMode &&
        distXZ(kp, gordaoEntity.mesh.position) < 1.7 &&
        Math.abs(kp.y - (gordaoEntity.mesh.position.y + 1.5)) < 1.85
      ) {
        scene.remove(kb.mesh);
        marceloKiBlasts.splice(i, 1);
        sfx.play("hit");
        damageGordaoBoss((kb.dmg || 9) + 3, kp.clone(), true);
        continue;
      }
      if (kp.y <= getFloorYAt(kp.x, kp.z) + 0.2) {
        spawnParticles(kp.clone(), 0x38bdf8, 8);
        scene.remove(kb.mesh);
        marceloKiBlasts.splice(i, 1);
      }
    }
  }


  // Física das Bombas Caseiras do Kaio: 6 sub-passos, quica em paredes/obstáculos, cai no chão e explode jogando mobs longe!
  if (thrownBombs.length > 0) {
    const curObsB =
      state.location === "room"
        ? interiorObstacles
        : state.location === "basement"
          ? basementObstacles
          : state.location === "terminal"
            ? terminalObstacles
            : state.location === "etec"
              ? etecObstacles
              : state.location === "etec_inside"
                ? etecInsideObstacles
                : state.location === "monark_house"
                  ? (typeof monarkHouseObstacles !== "undefined" ? monarkHouseObstacles : [])
                  : state.location === "mcdonalds_inside"
                    ? (typeof mcdonaldsInsideObstacles !== "undefined" ? mcdonaldsInsideObstacles : [])
                    : state.location === "jundiai"
                      ? (typeof jundiaiObstacles !== "undefined" ? jundiaiObstacles : [])
                      : state.location === "pvp_arena"
                        ? (typeof pvpArenaObstacles !== "undefined" ? pvpArenaObstacles : [])
                        : obstacles;

    const bombR = 0.28;
    const bBounds =
      state.location === "room"
        ? { minX: -9.55, maxX: 9.55, minZ: -7.55, maxZ: 7.55, ceilY: 4.1 }
        : state.location === "basement"
          ? { minX: -10.55, maxX: 10.55, minZ: -8.55, maxZ: 8.55, ceilY: 4.3 }
          : state.location === "monark_house"
            ? { minX: -5.8, maxX: 5.8, minZ: -4.2, maxZ: 4.3, ceilY: 3.6 }
            : state.location === "mcdonalds_inside"
              ? { minX: -7.6, maxX: 7.6, minZ: -6.2, maxZ: 7.8, ceilY: 3.8 }
              : state.location === "jundiai"
                ? { minX: -65.5, maxX: 29.5, minZ: -41.5, maxZ: 41.5, ceilY: 99 }
                : state.location === "etec_inside"
                  ? { minX: -19.55, maxX: 19.55, minZ: -35.55, maxZ: 65.55, ceilY: 4.65 }
                  : state.location === "terminal"
                    ? { minX: -39.0, maxX: 42.5, minZ: -27.5, maxZ: 25.0, ceilY: 99 }
                    : state.location === "etec"
                      ? { minX: -48.0, maxX: 95.5, minZ: -29.5, maxZ: 77.5, ceilY: 99 }
                      : { minX: -148.0, maxX: 83.0, minZ: -37.0, maxZ: 84.0, ceilY: 99 };

    for (let i = thrownBombs.length - 1; i >= 0; i--) {
      const bm = thrownBombs[i];
      bm.life -= dt;
      if (bm.location !== state.location) {
        scene.remove(bm.mesh);
        thrownBombs.splice(i, 1);
        continue;
      }

      const bp = bm.mesh.position;
      bm.mesh.rotation.x += dt * 8.0;
      bm.mesh.rotation.z += dt * 6.0;
      if (Math.random() < 0.75) {
        spawnParticles(bp.clone().add(new THREE.Vector3(0, 0.2, 0)), 0xfacc15, 1);
      }

      let boom = bm.life <= 0;
      const subSteps = 6;
      const subDt = dt / subSteps;

      for (let st = 0; st < subSteps && !boom; st++) {
        bm.vel.y -= 24.0 * subDt;
        const prevX = bp.x;
        const prevY = bp.y;
        const prevZ = bp.z;

        // Passo 1: Avança X e resolve colisão lateral com paredes/obstáculos (quica, NUNCA atravessa!)
        bp.x += bm.vel.x * subDt;
        if (bp.x - bombR <= bBounds.minX) {
          bp.x = bBounds.minX + bombR;
          bm.vel.x = Math.abs(bm.vel.x) * 0.42;
          bm.vel.z *= 0.75;
          sfx.play("dig");
        } else if (bp.x + bombR >= bBounds.maxX) {
          bp.x = bBounds.maxX - bombR;
          bm.vel.x = -Math.abs(bm.vel.x) * 0.42;
          bm.vel.z *= 0.75;
          sfx.play("dig");
        }

        // Passo 2: Avança Z e resolve colisão com paredes externas
        bp.z += bm.vel.z * subDt;
        if (bp.z - bombR <= bBounds.minZ) {
          bp.z = bBounds.minZ + bombR;
          bm.vel.z = Math.abs(bm.vel.z) * 0.42;
          bm.vel.x *= 0.75;
          sfx.play("dig");
        } else if (bp.z + bombR >= bBounds.maxZ) {
          bp.z = bBounds.maxZ - bombR;
          bm.vel.z = -Math.abs(bm.vel.z) * 0.42;
          bm.vel.x *= 0.75;
          sfx.play("dig");
        }

        // Passo 3: Avança Y e resolve teto / chão (ao tocar o chão -> EXPLODE!)
        bp.y += bm.vel.y * subDt;
        if (bp.y + bombR >= bBounds.ceilY) {
          bp.y = bBounds.ceilY - bombR;
          bm.vel.y = -Math.abs(bm.vel.y) * 0.4;
          sfx.play("dig");
        }

        const floorNow = getFloorYAt(bp.x, bp.z, bp.y);
        if (bp.y - bombR <= floorNow + 0.03) {
          bp.y = floorNow + bombR;
          boom = true;
          break;
        }

        // Passo 4: Colisão sólida com TODOS os obstáculos (paredes, prédios, muros, grades da passarela, trens, mesas, árvores!)
        for (let oi = 0; oi < curObsB.length; oi++) {
          const ob = curObsB[oi];
          if (ob.isActive && !ob.isActive()) continue;
          const obMinY = typeof ob.minY === "number" ? ob.minY : -1.0;
          const obFloorRef = Math.max(0, getFloorYAt((ob.minX + ob.maxX) * 0.5, (ob.minZ + ob.maxZ) * 0.5));
          const obMaxY =
            typeof ob.maxY === "number"
              ? ob.maxY
              : typeof ob.hitHeight === "number"
                ? ob.hitHeight
                : typeof ob.standableTopY === "number"
                  ? ob.standableTopY
                  : ob.jumpable
                    ? obFloorRef + 1.35
                    : Math.max(8.5, obFloorRef + 6.5);

          if (bp.y + bombR <= obMinY || bp.y - bombR >= obMaxY) continue;
          if (
            bp.x + bombR > ob.minX &&
            bp.x - bombR < ob.maxX &&
            bp.z + bombR > ob.minZ &&
            bp.z - bombR < ob.maxZ
          ) {
            // Se caiu de cima sobre o topo de um obstáculo (mesa/carro/pedra/teto de trem), explode nele!
            if (prevY - bombR >= obMaxY - 0.12) {
              bp.y = obMaxY + bombR;
              boom = true;
              break;
            }
            // Senão bateu na lateral da parede -> rebate para trás e cai no chão para explodir!
            const wasOutX = prevX + bombR <= ob.minX || prevX - bombR >= ob.maxX;
            const wasOutZ = prevZ + bombR <= ob.minZ || prevZ - bombR >= ob.maxZ;
            if (wasOutX && !wasOutZ) {
              bp.x = prevX < (ob.minX + ob.maxX) * 0.5 ? ob.minX - bombR - 0.01 : ob.maxX + bombR + 0.01;
              bm.vel.x = -bm.vel.x * 0.38;
              bm.vel.z *= 0.65;
            } else if (wasOutZ && !wasOutX) {
              bp.z = prevZ < (ob.minZ + ob.maxZ) * 0.5 ? ob.minZ - bombR - 0.01 : ob.maxZ + bombR + 0.01;
              bm.vel.z = -bm.vel.z * 0.38;
              bm.vel.x *= 0.65;
            } else {
              bp.x = prevX;
              bp.z = prevZ;
              bm.vel.x = -bm.vel.x * 0.35;
              bm.vel.z = -bm.vel.z * 0.35;
            }
            bm.bounces = (bm.bounces || 0) + 1;
            sfx.play("dig");
            spawnParticles(bp.clone(), 0xfde047, 5);
            if (bm.bounces >= 3 || bp.y - bombR <= floorNow + 0.25) {
              boom = true;
              break;
            }
          }
        }
        if (boom) break;

        // Passo 5: Impacto direto em TODOS os mobs e NPCs do mapa!
        if (state.location === "yard") {
          if (state.jaguar.active && jaguarEntity && distXZ(bp, jaguarEntity.mesh.position) < 1.55 && Math.abs(bp.y - (jaguarEntity.mesh.position.y + 1.0)) < 1.35) {
            boom = true; break;
          }
          if (alligatorEntity && alligatorEntity.alive && distXZ(bp, alligatorEntity.mesh.position) < 1.65 && Math.abs(bp.y - (alligatorEntity.mesh.position.y + 0.55)) < 1.05) {
            boom = true; break;
          }
          if (dogOrelha && distXZ(bp, dogOrelha.mesh.position) < 1.15 && Math.abs(bp.y - (dogOrelha.mesh.position.y + 0.6)) < 0.95) {
            boom = true; break;
          }
          if (typeof jessyEntity !== "undefined" && jessyEntity && jessyEntity.worldPos && distXZ(bp, jessyEntity.worldPos) < 1.25 && Math.abs(bp.y - (jessyEntity.worldPos.y + 1.4)) < 1.6) {
            boom = true; break;
          }
          if (typeof marceloYardEntity !== "undefined" && marceloYardEntity && marceloYardEntity.mesh && marceloYardEntity.mesh.visible && distXZ(bp, marceloYardEntity.mesh.position) < 1.05 && Math.abs(bp.y - (marceloYardEntity.mesh.position.y + 1.2)) < 1.4) {
            boom = true; break;
          }
          if (typeof livestockEntities !== "undefined") {
            for (let li = 0; li < livestockEntities.length; li++) {
              const le = livestockEntities[li];
              if (le && le.mesh && distXZ(bp, le.mesh.position) < 1.35 && Math.abs(bp.y - (le.mesh.position.y + 1.0)) < 1.2) {
                boom = true; break;
              }
            }
            if (boom) break;
          }
          if (typeof chickens !== "undefined") {
            for (let ci = 0; ci < chickens.length; ci++) {
              const ch = chickens[ci];
              if (ch && ch.mesh && distXZ(bp, ch.mesh.position) < 0.9 && Math.abs(bp.y - (ch.mesh.position.y + 0.45)) < 0.75) {
                boom = true; break;
              }
            }
            if (boom) break;
          }
        } else if (state.location === "etec") {
          if (filipeEntity && distXZ(bp, filipeEntity.mesh.position) < (filipeEntity.bossMode ? 1.65 : 1.25) && Math.abs(bp.y - (filipeEntity.mesh.position.y + 0.95)) < 1.55) {
            boom = true; break;
          }
          if (pdfFightEntity && pdfFightEntity.active && distXZ(bp, pdfFightEntity.mesh.position) < 1.35 && Math.abs(bp.y - (pdfFightEntity.mesh.position.y + 1.3)) < 1.55) {
            boom = true; break;
          }
          if (typeof silvioEntity !== "undefined" && silvioEntity && silvioEntity.mesh && silvioEntity.mesh.visible && distXZ(bp, silvioEntity.mesh.position) < 1.1 && Math.abs(bp.y - (silvioEntity.mesh.position.y + 1.2)) < 1.4) {
            boom = true; break;
          }
          if (typeof gordaoEntity !== "undefined" && gordaoEntity && gordaoEntity.mesh && gordaoEntity.mesh.visible && distXZ(bp, gordaoEntity.mesh.position) < 1.55 && Math.abs(bp.y - (gordaoEntity.mesh.position.y + 1.5)) < 1.8) {
            boom = true; break;
          }
          if (typeof francelinoEntity !== "undefined" && francelinoEntity && francelinoEntity.mesh && francelinoEntity.mesh.visible && distXZ(bp, francelinoEntity.mesh.position) < 1.1 && Math.abs(bp.y - (francelinoEntity.mesh.position.y + 1.2)) < 1.4) {
            boom = true; break;
          }
        } else if (state.location === "terminal") {
          if (state.maluquinho.active && maluquinhoEntity && distXZ(bp, maluquinhoEntity.mesh.position) < 1.25 && Math.abs(bp.y - (maluquinhoEntity.mesh.position.y + 1.1)) < 1.35) {
            boom = true; break;
          }
        } else if (state.location === "etec_inside") {
          if (Array.isArray(etecNpcs)) {
            for (let ni = 0; ni < etecNpcs.length; ni++) {
              const npc = etecNpcs[ni];
              if (npc && npc.mesh && npc.mesh.visible && distXZ(bp, npc.mesh.position) < 1.05 && Math.abs(bp.y - (npc.mesh.position.y + 1.3)) < 1.45) {
                boom = true; break;
              }
            }
          }
          if (!boom && typeof luciaEntity !== "undefined" && luciaEntity && luciaEntity.mesh && luciaEntity.mesh.visible && distXZ(bp, luciaEntity.mesh.position) < 1.05 && Math.abs(bp.y - (luciaEntity.mesh.position.y + 1.2)) < 1.4) {
            boom = true;
          }
          if (boom) break;
        } else if (state.location === "monark_house" && typeof monarkHouseNpcs !== "undefined") {
          for (let ni = 0; ni < monarkHouseNpcs.length; ni++) {
            const npc = monarkHouseNpcs[ni];
            if (npc && npc.mesh && npc.mesh.visible && distXZ(bp, npc.mesh.position) < 1.05 && Math.abs(bp.y - (npc.mesh.position.y + 1.1)) < 1.35) {
              boom = true; break;
            }
          }
          if (boom) break;
        } else if (state.location === "mcdonalds_inside" && typeof mcdonaldsCrewEntity !== "undefined" && mcdonaldsCrewEntity && mcdonaldsCrewEntity.mesh) {
          if (distXZ(bp, mcdonaldsCrewEntity.mesh.position) < 1.15 && Math.abs(bp.y - (mcdonaldsCrewEntity.mesh.position.y + 1.2)) < 1.4) {
            boom = true; break;
          }
        }
      }

      if (boom) {
        const boomPos = bp.clone();
        scene.remove(bm.mesh);
        thrownBombs.splice(i, 1);
        if (typeof detonateHomemadeBomb === "function") {
          detonateHomemadeBomb(boomPos, state.location);
        }
      }
    }
  }

  // Física de explosão universal para TODOS os NPCs (Jessy, Marcelo, Silvio, Francelino, Lucia, Monark, Mauhe, Filho de Vó)
  {
    const stepUniversalNpcBlast = (ent, bounds, homePos, baseYaw, defaultY = 0, returnHome = true) => {
      if (!ent || !ent.mesh) return;
      if (ent.blastTimer > 0 && ent.blastVel) {
        ent.blastTimer -= dt;
        ent.blastVel.y -= 23.0 * dt;
        ent.mesh.position.x = THREE.MathUtils.clamp(ent.mesh.position.x + ent.blastVel.x * dt, bounds.minX, bounds.maxX);
        ent.mesh.position.z = THREE.MathUtils.clamp(ent.mesh.position.z + ent.blastVel.z * dt, bounds.minZ, bounds.maxZ);
        ent.mesh.position.y = Math.min(bounds.ceilY || 18, ent.mesh.position.y + ent.blastVel.y * dt);
        ent.mesh.rotation.x += (ent.blastSpinX || 9) * dt;
        ent.mesh.rotation.z += (ent.blastSpinZ || -9) * dt;
        const floorY = Math.max(defaultY, getFloorYAt(ent.mesh.position.x, ent.mesh.position.z, ent.mesh.position.y));
        const minY = floorY + getRagdollGroundOffset(ent.mesh.rotation.x, ent.mesh.rotation.z, 0.95, 0.34);
        if (ent.mesh.position.y <= minY) {
          ent.mesh.position.y = minY;
          if (Math.abs(ent.blastVel.y) > 2.2) {
            ent.blastVel.y = Math.abs(ent.blastVel.y) * 0.42;
            sfx.play("dig");
          } else {
            ent.blastVel.y = 0;
          }
          ent.blastVel.x *= Math.pow(0.06, dt);
          ent.blastVel.z *= Math.pow(0.06, dt);
          ent.blastSpinX = (ent.blastSpinX || 0) * Math.pow(0.05, dt);
          ent.blastSpinZ = (ent.blastSpinZ || 0) * Math.pow(0.05, dt);
        }
        if (ent.blastTimer <= 0 && ent.mesh.position.y <= minY + 0.1) {
          ent.blastTimer = 0;
          ent.blastVel.set(0, 0, 0);
          ent.mesh.rotation.x = 0;
          ent.mesh.rotation.z = 0;
        }
      } else if (returnHome && homePos) {
        const dxH = homePos.x - ent.mesh.position.x;
        const dzH = homePos.z - ent.mesh.position.z;
        const dyH = defaultY - ent.mesh.position.y;
        if (Math.abs(dxH) > 0.01 || Math.abs(dzH) > 0.01 || Math.abs(dyH) > 0.01 || Math.abs(ent.mesh.rotation.x) > 0.01 || Math.abs(ent.mesh.rotation.z) > 0.01) {
          ent.mesh.position.x = THREE.MathUtils.lerp(ent.mesh.position.x, homePos.x, Math.min(1, 3.6 * dt));
          ent.mesh.position.z = THREE.MathUtils.lerp(ent.mesh.position.z, homePos.z, Math.min(1, 3.6 * dt));
          ent.mesh.position.y = THREE.MathUtils.lerp(ent.mesh.position.y, defaultY, Math.min(1, 6.0 * dt));
          ent.mesh.rotation.x = THREE.MathUtils.lerp(ent.mesh.rotation.x, 0, Math.min(1, 10 * dt));
          ent.mesh.rotation.z = THREE.MathUtils.lerp(ent.mesh.rotation.z, 0, Math.min(1, 10 * dt));
          if (typeof baseYaw === "number") {
            let yDiff = baseYaw - ent.mesh.rotation.y;
            while (yDiff > Math.PI) yDiff -= Math.PI * 2;
            while (yDiff < -Math.PI) yDiff += Math.PI * 2;
            ent.mesh.rotation.y += yDiff * Math.min(1, 6 * dt);
          }
        }
      } else if (ent.mesh.rotation.x !== 0 || ent.mesh.rotation.z !== 0) {
        ent.mesh.rotation.x = THREE.MathUtils.lerp(ent.mesh.rotation.x, 0, Math.min(1, 10 * dt));
        ent.mesh.rotation.z = THREE.MathUtils.lerp(ent.mesh.rotation.z, 0, Math.min(1, 10 * dt));
      }
    };

    if (state.location === "yard") {
      const yB = { minX: -66, maxX: 76, minZ: -36, maxZ: 64, ceilY: 30 };
      if (typeof jessyEntity !== "undefined" && jessyEntity) {
        if (!jessyEntity._homePos && jessyEntity.mesh) jessyEntity._homePos = jessyEntity.mesh.position.clone();
        const jB = { minX: -14, maxX: 14, minZ: -14, maxZ: 14, ceilY: 20 };
        stepUniversalNpcBlast(jessyEntity, jB, jessyEntity._homePos, jessyEntity.baseYaw, jessyEntity._homePos ? jessyEntity._homePos.y : -1.2, true);
      }
      if (typeof marceloYardEntity !== "undefined" && marceloYardEntity && state.marceloHired) {
        stepUniversalNpcBlast(marceloYardEntity, yB, null, null, 0, false);
      }
      if (typeof tamedJaguarEntity !== "undefined" && tamedJaguarEntity && !state.ridingJaguar) {
        stepUniversalNpcBlast(tamedJaguarEntity, yB, null, null, 0, false);
      }
      if (typeof tamedAlligatorEntity !== "undefined" && tamedAlligatorEntity && !state.ridingAlligator) {
        stepUniversalNpcBlast(tamedAlligatorEntity, yB, null, null, 0, false);
      }
    } else if (state.location === "etec") {
      const eB = { minX: -47, maxX: 94, minZ: -29, maxZ: 76, ceilY: 30 };
      if (typeof gordaoEntity !== "undefined" && gordaoEntity && !gordaoEntity.bossMode) {
        stepUniversalNpcBlast(gordaoEntity, eB, gordaoEntity.home, gordaoEntity.baseYaw, 0.14, true);
      }
      if (typeof silvioEntity !== "undefined" && silvioEntity) {
        stepUniversalNpcBlast(silvioEntity, eB, silvioEntity.pos, silvioEntity.baseYaw, 0, true);
      }
      if (typeof francelinoEntity !== "undefined" && francelinoEntity) {
        if (!francelinoEntity._homePos && francelinoEntity.mesh) francelinoEntity._homePos = francelinoEntity.mesh.position.clone();
        stepUniversalNpcBlast(francelinoEntity, eB, francelinoEntity._homePos, francelinoEntity.baseYaw, francelinoEntity._homePos ? francelinoEntity._homePos.y : 0, true);
      }
      if (typeof marceloFightEntity !== "undefined" && marceloFightEntity && marceloFightEntity.mesh && marceloFightEntity.mesh.visible) {
        stepUniversalNpcBlast(marceloFightEntity, eB, null, null, 0, false);
      }
    } else if (state.location === "etec_inside") {
      const eiB = { minX: -19, maxX: 19, minZ: -35, maxZ: 64.5, ceilY: 3.6 };
      if (typeof luciaEntity !== "undefined" && luciaEntity && luciaEntity.mesh && luciaEntity.mesh.visible) {
        stepUniversalNpcBlast(luciaEntity, eiB, null, null, 0, false);
      }
    } else if (state.location === "monark_house" && typeof monarkHouseNpcs !== "undefined") {
      const mhB = { minX: -5.4, maxX: 5.4, minZ: -3.8, maxZ: 3.9, ceilY: 3.1 };
      for (let i = 0; i < monarkHouseNpcs.length; i++) {
        const npc = monarkHouseNpcs[i];
        stepUniversalNpcBlast(npc, mhB, npc.home, npc.baseYaw, 0, true);
      }
    } else if (state.location === "mcdonalds_inside" && typeof mcdonaldsCrewEntity !== "undefined" && mcdonaldsCrewEntity) {
      const mcB = { minX: -7.1, maxX: 7.1, minZ: -5.8, maxZ: 7.2, ceilY: 3.3 };
      stepUniversalNpcBlast(mcdonaldsCrewEntity, mcB, mcdonaldsCrewEntity.home, mcdonaldsCrewEntity.baseYaw, 0, true);
    }
  }

  // Animação de ondas de choque 3D (Bomba Caseira & PDF Ultimate!)
  if (shockwaveEffects.length > 0) {
    for (let i = shockwaveEffects.length - 1; i >= 0; i--) {
      const sw = shockwaveEffects[i];
      sw.age += dt;
      const p = Math.min(1, sw.age / sw.duration);
      const sc = 0.5 + p * sw.maxScale;
      sw.mesh.scale.set(sc, 0.5 + p * (sw.maxScale * 0.45), sc);
      sw.ringMat.opacity = Math.max(0, 0.85 * (1 - p));
      sw.domeMat.opacity = Math.max(0, 0.42 * (1 - p));
      if (sw.age >= sw.duration) {
        scene.remove(sw.mesh);
        shockwaveEffects.splice(i, 1);
      }
    }
  }


  // Física das garrafas jogadas pelo PDF durante as 5 lutas!
  if (pdfProjectiles.length > 0) {
    for (let i = pdfProjectiles.length - 1; i >= 0; i--) {
      const pr = pdfProjectiles[i];
      pr.life -= dt;
      if (state.location !== "etec" || pr.life <= 0) {
        scene.remove(pr.mesh);
        pdfProjectiles.splice(i, 1);
        continue;
      }
      pr.vel.y -= 14.5 * dt;
      pr.mesh.position.addScaledVector(pr.vel, dt);
      pr.mesh.rotation.x += dt * 11.0;
      pr.mesh.rotation.z += dt * 7.5;
      const pp = pr.mesh.position;

      if (state.mode === "playing" && distXZ(pp, player.pos) < 0.95 && Math.abs(pp.y - (player.pos.y + 1.1)) < 1.2) {
        scene.remove(pr.mesh);
        pdfProjectiles.splice(i, 1);
        state.playerHp = Math.max(0, state.playerHp - (pr.dmg || 12));
        if (typeof triggerDamageFeedback === "function") triggerDamageFeedback(0.42);
        sfx.play("egg_crack");
        spawnParticles(pp.clone(), 0x4ade80, 14);
        spawnFloatingText(player.pos.clone().add(new THREE.Vector3(0, 1.8, 0)), `🍺 -${pr.dmg || 12} HP!`, "#ef4444");
        updateHUD();
        if (state.playerHp <= 0) {
          triggerPlayerDeath("pdf");
          break;
        }
        continue;
      }
      if (pp.y <= getFloorYAt(pp.x, pp.z) + 0.16) {
        sfx.play("egg_crack");
        spawnParticles(pp.clone(), 0x4ade80, 10);
        scene.remove(pr.mesh);
        pdfProjectiles.splice(i, 1);
      }
    }
  }

  // Física e impacto dos Ovos Jogados (3D projectile + splash de gema + chance de nascer pintinho!)
  if (thrownEggs.length > 0) {
    const curObs =
      state.location === "room"
        ? interiorObstacles
        : state.location === "basement"
          ? basementObstacles
          : state.location === "terminal"
            ? terminalObstacles
            : state.location === "etec"
              ? etecObstacles
              : state.location === "etec_inside"
                ? etecInsideObstacles
                : state.location === "pvp_arena"
                  ? (typeof pvpArenaObstacles !== "undefined" ? pvpArenaObstacles : [])
                  : obstacles;

    for (let i = thrownEggs.length - 1; i >= 0; i--) {
      const eg = thrownEggs[i];
      eg.life -= dt;
      if (eg.location !== state.location || eg.life <= 0) {
        scene.remove(eg.mesh);
        thrownEggs.splice(i, 1);
        continue;
      }

      eg.vel.y -= 18.5 * dt;
      eg.mesh.position.addScaledVector(eg.vel, dt);
      eg.mesh.rotation.x += 12 * dt;
      eg.mesh.rotation.z += 8 * dt;

      const ep = eg.mesh.position;
      const floorY = getFloorYAt(ep.x, ep.z);
      let hit = false;
      let hitEntity = false;

      // 1) Acertou a Onça Pintada no sítio!
      if (state.location === "yard" && state.jaguar.active && jaguarEntity && distXZ(ep, jaguarEntity.mesh.position) < 1.35 && ep.y < 2.2) {
        hit = true;
        hitEntity = true;
        damageJaguar(12, ep, 2.2);
        if (state.jaguar.hp <= 0) {
          defeatJaguar("player");
        } else {
          
        }
      }

      // 1.5) Acertou o Jacaré no lago!
      if (!hit && state.location === "yard" && alligatorEntity && alligatorEntity.alive && distXZ(ep, alligatorEntity.mesh.position) < 1.35 && ep.y < 1.2) {
        hit = true;
        hitEntity = true;
        damageAlligator(10, ep, 1.8);
        spawnFloatingText(ep, "🥚 -10 HP 🐊", "#facc15");
      }

      // 2) Acertou Jessy no lago!
      if (!hit && state.location === "yard" && jessyEntity && distXZ(ep, jessyEntity.worldPos) < 1.15 && ep.y < 3.4) {
        hit = true;
        hitEntity = true;
        spawnFloatingText(ep, "🥚 SPLASH!", "#facc15");
      }

      // 3) Acertou Orelha no sítio!
      if (!hit && state.location === "yard" && dogOrelha && distXZ(ep, dogOrelha.mesh.position) < 1.0 && ep.y < 1.4) {
        hit = true;
        hitEntity = true;
        sfx.play("bark");
        spawnFloatingText(ep, "🐕 😋", "#facc15");
      }

      // 3.4) Acertou PDF durante a luta!
      if (!hit && state.location === "etec" && pdfFightEntity && pdfFightEntity.active && distXZ(ep, pdfFightEntity.mesh.position) < 1.1 && Math.abs(ep.y - (pdfFightEntity.mesh.position.y + 1.35)) < 1.45) {
        hit = true;
        hitEntity = true;
        damagePdfFight(14, ep.clone());
      }

      // 3.45) Acertou Boss Gordão
      if (
        !hit &&
        state.location === "etec" &&
        typeof gordaoEntity !== "undefined" &&
        gordaoEntity &&
        gordaoEntity.bossMode &&
        distXZ(ep, gordaoEntity.mesh.position) < 1.6 &&
        Math.abs(ep.y - (gordaoEntity.mesh.position.y + 1.5)) < 1.85
      ) {
        hit = true;
        hitEntity = true;
        damageGordaoBoss(16, ep.clone(), false);
      }

      // 3.5) Acertou Filipe no Parque / Modo Boss Voador!
      if (
        !hit &&
        state.location === "etec" &&
        filipeEntity &&
        distXZ(ep, filipeEntity.mesh.position) < (filipeEntity.bossMode ? 1.3 : 0.9) &&
        Math.abs(ep.y - (filipeEntity.mesh.position.y + (filipeEntity.bossMode ? 1.0 : 0.8))) < (filipeEntity.bossMode ? 1.5 : 1.15)
      ) {
        hit = true;
        hitEntity = true;
        if (filipeEntity.bossMode) {
          damageFilipeBoss(14, ep.clone());
        } else if (!filipeEntity.ragdoll && typeof kickFilipe === "function") {
          kickFilipe(0.75);
        }
      }

      // 4) Acertou NPC da ETECAMP!
      if (!hit && state.location === "etec_inside") {
        for (let n = 0; n < etecNpcs.length; n++) {
          const npc = etecNpcs[n];
          if (distXZ(ep, npc.pos) < 0.95 && ep.y < 3.2) {
            hit = true;
            hitEntity = true;
            spawnFloatingText(ep, "🥚 SPLASH!", "#facc15");
            break;
          }
        }
      }

      // 5) Acertou animal da fazenda
      if (!hit && state.location === "yard" && livestockEntities.length > 0) {
        for (let k = 0; k < livestockEntities.length; k++) {
          const lv = livestockEntities[k];
          if (lv.animal && lv.animal.alive && distXZ(ep, lv.mesh.position) < 1.15 && ep.y < 1.8) {
            hit = true;
            hitEntity = true;
            spawnFloatingText(ep, "🥚 SPLASH!", "#facc15");
            break;
          }
        }
      }

      // 6) Acertou parede / obstáculo (respeitando `hitHeight` real!)
      if (!hit) {
        for (let oi = 0; oi < curObs.length; oi++) {
          const o = curObs[oi];
          if (o.noBulletBlock) continue;
          if (o.isActive && !o.isActive()) continue;
          const obsH =
            typeof o.hitHeight === "number"
              ? o.hitHeight
              : typeof o.standableTopY === "number"
                ? o.standableTopY
                : o.jumpable
                  ? 1.35
                  : 4.2;
          if (ep.x > o.minX && ep.x < o.maxX && ep.z > o.minZ && ep.z < o.maxZ && ep.y < obsH) {
            hit = true;
            break;
          }
        }
      }

      // 7) Acertou o chão
      if (!hit && ep.y <= floorY + 0.12) {
        ep.y = floorY + 0.12;
        hit = true;
      }

      if (hit) {
        sfx.play("egg_crack");
        spawnParticles(ep.clone(), 0xfacc15, 10);
        spawnParticles(ep.clone(), 0xfef3c7, 8);
        // Chance de 15% de nascer um pintinho quando o ovo quebra no quintal (igual Minecraft!)
        if (!hitEntity && state.location === "yard" && state.chickenCount < 12 && Math.random() < 0.15) {
          state.chickenCount = Math.min(12, state.chickenCount + 1);
          syncChickensToCount(state.chickenCount, 1);
          sfx.play("upgrade");
          
          updateHUD();
          saveGame();
        }
        scene.remove(eg.mesh);
        thrownEggs.splice(i, 1);
      }
    }
  }

  for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
    const pt = particlePool[i];
    if (!pt.active) continue;
    pt.life -= dt;
    pt.vel.y -= 11 * dt;
    pt.mesh.position.addScaledVector(pt.vel, dt);
    const ratio = Math.max(0, pt.life / pt.maxLife);
    pt.mesh.material.opacity = ratio;
    pt.mesh.scale.setScalar(Math.max(0.05, ratio));
    if (pt.life <= 0) {
      pt.active = false;
      pt.mesh.visible = false;
    }
  }
}

const _camDesiredPos = new THREE.Vector3();
const _camLookDir = new THREE.Vector3();
const _camLookAt = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _camGoalPos = new THREE.Vector3();

function updateCamera(dt, immediate = false) {
  if (state.mode === "start" && !immediate) {
    state.camYaw += 0.16 * dt;
  }

  if (state.firstPerson && state.mode !== "start") {
    playerMesh.visible = false;
    const skinEyeMap = { "Airfryer": 1.12, "PAC": 1.92, "Estudante ETEC": 2.25, "Homem Guloso": 2.68, "Macho": 3.18 };
    const wantEyeH = (skinEyeMap[state.activeTitle] || 2.25) + (state.ridingHorse ? 0.92 : state.ridingJaguar ? 0.37 : 0);
    if (typeof window._smoothEyeH !== "number") window._smoothEyeH = wantEyeH;
    window._smoothEyeH = THREE.MathUtils.lerp(window._smoothEyeH, wantEyeH, Math.min(1, 7.5 * dt));
    const baseEyeH = window._smoothEyeH;
    const isMovingNow =
      state.mode === "playing" &&
      (keys["KeyW"] || keys["KeyS"] || keys["KeyA"] || keys["KeyD"] ||
       keys["ArrowUp"] || keys["ArrowDown"] || keys["ArrowLeft"] || keys["ArrowRight"] ||
       joyVec.lengthSq() > 0.01);
    const walkBob = isMovingNow && player.grounded && !state.ridingJaguar ? Math.sin(state.animTime * 10.5) * 0.032 : 0;
    const crazyBob = state.isCrazy && state.activeTitle !== "Airfryer" ? Math.sin(state.animTime * 14) * 0.035 : 0;

    let fpShakeX = 0, fpShakeY = 0;
    if (typeof camShakeTimer === "number" && camShakeTimer > 0 && state.mode === "playing") {
      camShakeTimer = Math.max(0, camShakeTimer - dt);
      const amp = camShakeIntensity * 0.35 * (camShakeTimer / 0.34);
      fpShakeX = (Math.random() - 0.5) * amp;
      fpShakeY = (Math.random() - 0.5) * amp;
    }

    // Posição e rotação 100% travadas ao jogador (zero lerp atrasado -> zero travamento ao andar!)
    camera.position.set(player.pos.x + fpShakeX, player.pos.y + baseEyeH + walkBob + crazyBob + fpShakeY, player.pos.z);
    camera.rotation.order = "YXZ";
    camera.rotation.set(state.fpPitch, state.camYaw, 0);

    // Braços em 1ª pessoa: gesto "6-7" quando Coringando, ou item segurado na Hotbar!
    const fpHeld = typeof getHeldItem === "function" ? getHeldItem() : null;
    fpCrazyArmsGroup.visible = state.isCrazy && state.activeTitle !== "Airfryer" && state.mode === "playing";
    fpToolGroup.visible = !state.isCrazy && state.activeTitle !== "Airfryer" && state.mode === "playing" && !!fpHeld;
    if (fpToolGroup.visible) {
      const isFpShotgun = fpHeld.id === "escopeta";
      fpToolGroup.userData.fpCan.visible = fpHeld.id === "regador";
      fpToolGroup.userData.fpHoe.visible = !!fpHeld.hoeId;
      if (fpToolGroup.userData.fpShotgunGroup) {
        fpToolGroup.userData.fpShotgunGroup.visible = isFpShotgun;
      }
      if (fpToolGroup.userData.fpHeldItem && typeof updateGenericHeldItemRig === "function") {
        if (fpHeld.id !== "regador" && !fpHeld.hoeId && !isFpShotgun) {
          updateGenericHeldItemRig(fpToolGroup.userData.fpHeldItem, fpHeld);
        } else {
          fpToolGroup.userData.fpHeldItem.visible = false;
        }
      }

      if (isFpShotgun && fpToolGroup.userData.fpShotgunGroup) {
        fpToolGroup.rotation.x = 0;
        const sgU = fpToolGroup.userData.fpShotgunGroup.userData;
        const gunPiv = sgU.fpGunPivot;
        const swayX = isMovingNow ? Math.cos(state.animTime * 8.5) * 0.016 : Math.sin(state.animTime * 1.8) * 0.004;
        const swayY = isMovingNow ? Math.abs(Math.sin(state.animTime * 8.5)) * 0.014 : Math.cos(state.animTime * 1.8) * 0.003;

        if (state.shotgunReloadPhase === "loading") {
          // Recarga cartucho por cartucho: inclina a escopeta, mão esquerda desce e empurra cartucho vermelho p/ dentro!
          const p = 1 - THREE.MathUtils.clamp(state.shotgunReloadTimer / 0.42, 0, 1);
          const push = Math.sin(p * Math.PI);
          gunPiv.position.set(swayX - 0.06, swayY - 0.03 + push * 0.015, 0.05);
          gunPiv.rotation.set(0.28 + push * 0.05, 0.22, -0.34);
          sgU.fpPump.position.z = sgU.pumpRestZ;
          sgU.fpLeftHandGrp.position.set(-0.04, -0.24 + push * 0.16, -0.06 - (1 - push) * 0.08);
          sgU.fpLeftHandGrp.rotation.set(0.35 - push * 0.25, 0.3, 0.2);
          sgU.fpLoadShell.visible = true;
          sgU.fpLoadShell.position.set(0, -0.18 + push * 0.16, -0.05);
        } else if (state.shotgunReloadPhase === "pump") {
          // Pump final ("chk-chk") após carregar os cartuchos!
          const p = 1 - THREE.MathUtils.clamp(state.shotgunReloadTimer / 0.38, 0, 1);
          const rack = Math.sin(p * Math.PI);
          gunPiv.position.set(swayX, swayY - rack * 0.015, rack * 0.03);
          gunPiv.rotation.set(rack * 0.08, 0.04, -0.06 * rack);
          sgU.fpPump.position.z = sgU.pumpRestZ + rack * 0.14;
          sgU.fpLeftHandGrp.position.set(
            sgU.leftHandRestPos.x,
            sgU.leftHandRestPos.y,
            sgU.leftHandRestPos.z + rack * 0.14
          );
          sgU.fpLeftHandGrp.rotation.set(0, 0, 0);
          sgU.fpLoadShell.visible = false;
        } else {
          // Mira 1ª pessoa com as duas mãos + recuo + pump pós-tiro!
          const recoil = state.shotgunRecoilTimer > 0 ? Math.sin((state.shotgunRecoilTimer / 0.24) * Math.PI) : 0;
          const postPump =
            state.shotgunRecoilTimer <= 0.04 && state.shotgunPumpTimer > 0
              ? Math.sin((state.shotgunPumpTimer / 0.36) * Math.PI)
              : 0;
          gunPiv.position.set(swayX, swayY + recoil * 0.035, recoil * 0.12 + postPump * 0.025);
          gunPiv.rotation.set(recoil * 0.26 + postPump * 0.06, 0, -postPump * 0.05);
          sgU.fpPump.position.z = sgU.pumpRestZ + postPump * 0.14;
          sgU.fpLeftHandGrp.position.set(
            sgU.leftHandRestPos.x,
            sgU.leftHandRestPos.y,
            sgU.leftHandRestPos.z + postPump * 0.14
          );
          sgU.fpLeftHandGrp.rotation.set(0, 0, 0);
          sgU.fpLoadShell.visible = false;
        }
      } else if (fpHeld.id === "extintor") {
        const isSprayingFp = state.extinguisherSprayTimer > 0;
        const fpExt = fpToolGroup.userData.fpHeldItem && fpToolGroup.userData.fpHeldItem.userData && fpToolGroup.userData.fpHeldItem.userData.extinguisherGroup;
        if (fpExt && fpExt.userData && fpExt.userData.sprayJet) {
          const fpJet = fpExt.userData.sprayJet;
          fpJet.visible = isSprayingFp;
          if (isSprayingFp) {
            const pScale = 0.9 + Math.sin(state.animTime * 48) * 0.16;
            fpJet.scale.set(pScale, pScale, 0.92 + Math.cos(state.animTime * 40) * 0.18);
            fpJet.rotation.z = state.animTime * 15;
          }
        }
        fpToolGroup.rotation.x = isSprayingFp ? 0.14 + Math.sin(state.animTime * 52) * 0.035 : 0;
        fpToolGroup.rotation.z = isSprayingFp ? Math.cos(state.animTime * 44) * 0.025 : 0;
      } else {
        const swingAmt = state.swingTimer > 0 ? Math.sin(state.swingTimer * 24) * 0.65 : 0;
        fpToolGroup.rotation.x = -swingAmt;
        fpToolGroup.rotation.z = 0;
      }
    }
    if (typeof fpMachoHandsGroup !== "undefined" && fpMachoHandsGroup) {
      const showBareHands = !state.isCrazy && state.activeTitle !== "Airfryer" && state.mode === "playing" && !fpHeld;
      fpMachoHandsGroup.visible = showBareHands;
      if (showBareHands && fpMachoHandsGroup.userData) {
        const { fpMachoL, fpMachoR, fpPacArm, fpDefaultArm, fpDefaultSleeveMat, mGlowMat } = fpMachoHandsGroup.userData;
        const isMachoFp = state.activeTitle === "Macho";
        const isPacFp = state.activeTitle === "PAC";
        const isGulosoFp = state.activeTitle === "Homem Guloso";
        const isSSJFp = (state.superMachistaTimer || 0) > 0;

        fpMachoL.visible = isMachoFp;
        fpMachoR.visible = isMachoFp;
        if (fpPacArm) fpPacArm.visible = isPacFp;
        if (fpDefaultArm) fpDefaultArm.visible = !isMachoFp && !isPacFp;
        if (fpDefaultSleeveMat) {
          fpDefaultSleeveMat.color.setHex(isGulosoFp ? 0xf8fafc : 0x3f7d58);
        }
        if (mGlowMat) {
          const glowCol = isMachoFp ? 0x4ade80 : isPacFp ? 0x38bdf8 : isGulosoFp ? 0xd946ef : 0xfacc15;
          mGlowMat.color.setHex(glowCol);
          mGlowMat.opacity = isSSJFp ? (0.28 + Math.sin(state.animTime * 16) * 0.08) : 0;
        }

        const bobX = isMovingNow ? Math.cos(state.animTime * 6.5) * 0.024 : Math.sin(state.animTime * 2.0) * 0.007;
        const bobY = isMovingNow ? Math.abs(Math.sin(state.animTime * 6.5)) * 0.024 : Math.cos(state.animTime * 2.0) * 0.007;

        if (isMachoFp) {
          if (state.machoSlamTimer > 0) {
            const prog = 1.0 - (state.machoSlamTimer / 0.68);
            let dy = 0, dz = 0, rx = 0.18, inward = 0;
            if (prog < 0.34) {
              const k = prog / 0.34;
              dy = 0.42 * k;
              dz = 0.08 * k;
              rx = 0.18 + 0.85 * k;
              inward = 0.06 * k;
            } else if (prog < 0.72) {
              const k = Math.min(1, (prog - 0.34) / 0.16);
              dy = THREE.MathUtils.lerp(0.42, -0.32, k);
              dz = THREE.MathUtils.lerp(0.08, -0.22, k);
              rx = THREE.MathUtils.lerp(1.03, -0.78, k);
              inward = THREE.MathUtils.lerp(0.06, 0.14, k);
            } else {
              const k = (prog - 0.72) / 0.28;
              dy = THREE.MathUtils.lerp(-0.32, 0, k);
              dz = THREE.MathUtils.lerp(-0.22, 0, k);
              rx = THREE.MathUtils.lerp(-0.78, 0.18, k);
              inward = THREE.MathUtils.lerp(0.14, 0, k);
            }
            fpMachoL.position.set(-0.44 + inward, -0.36 + dy, -0.58 + dz);
            fpMachoR.position.set(0.44 - inward, -0.36 + dy, -0.58 + dz);
            fpMachoL.rotation.set(rx, 0.18, -0.14);
            fpMachoR.rotation.set(rx, -0.18, 0.14);
          } else {
            fpMachoL.position.set(-0.44 + bobX, -0.36 + bobY, -0.58);
            fpMachoR.position.set(0.44 - bobX, -0.36 + bobY, -0.58);
            fpMachoL.rotation.set(0.18, 0.18, -0.14);
            fpMachoR.rotation.set(0.18, -0.18, 0.14);
          }
        } else {
          // Mão do PAC (Minecraft) ou Skin Padrão/Guloso — soco limpo para frente sem cortar o braço!
          const activeArm = isPacFp ? fpPacArm : fpDefaultArm;
          if (activeArm) {
            if (state.swingTimer > 0) {
              const pPunch = Math.sin(THREE.MathUtils.clamp(state.swingTimer / 0.28, 0, 1) * Math.PI);
              activeArm.position.set(
                0.38 - pPunch * 0.16,
                -0.33 + pPunch * 0.08,
                -0.50 - pPunch * 0.26
              );
              activeArm.rotation.set(
                0.22 - pPunch * 0.34,
                -0.22 + pPunch * 0.28,
                0.10 + pPunch * 0.18
              );
            } else {
              activeArm.position.set(0.38 - bobX, -0.33 + bobY, -0.50);
              activeArm.rotation.set(0.22, -0.22, 0.10);
            }
          }
        }
      }
    }
    if (fpCrazyArmsGroup.visible) {
      const p67 = Math.sin(state.animTime * 9.5);
      fpCrazyArmsGroup.userData.fpLeftHand.position.y = -0.3 + p67 * 0.12;
      fpCrazyArmsGroup.userData.fpRightHand.position.y = -0.3 - p67 * 0.12;
      fpCrazyArmsGroup.userData.fpLeftHand.rotation.x = p67 * 0.22;
      fpCrazyArmsGroup.userData.fpRightHand.rotation.x = -p67 * 0.22;
    }
    return;
  }

  playerMesh.visible = true;
  fpCrazyArmsGroup.visible = false;
  fpToolGroup.visible = false;
  if (typeof fpMachoHandsGroup !== "undefined" && fpMachoHandsGroup) fpMachoHandsGroup.visible = false;

  const skinCamYMap = { "Airfryer": 1.0, "PAC": 1.45, "Estudante ETEC": 1.6, "Homem Guloso": 1.92, "Macho": 2.28 };
  const wantCamY = skinCamYMap[state.activeTitle] || 1.6;
  if (typeof window._smoothTpCamY !== "number") window._smoothTpCamY = wantCamY;
  window._smoothTpCamY = THREE.MathUtils.lerp(window._smoothTpCamY, wantCamY, Math.min(1, 7.5 * dt));
  const target =
    state.mode === "start"
      ? _camTarget.set(-1, 1.5, -1)
      : _camTarget.set(player.pos.x, player.pos.y + window._smoothTpCamY, player.pos.z);

  let dist = state.mode === "start" ? 26 : state.camDist;
  const pitch = state.mode === "start" ? 0.36 : state.camPitch;
  const dirX = Math.sin(state.camYaw) * Math.cos(pitch);
  const dirY = Math.sin(pitch);
  const dirZ = Math.cos(state.camYaw) * Math.cos(pitch);

  // Spring-arm anti-parede em interiores (Casa, Porão, ETECAMP) para a câmera nunca atravessar paredes!
  if (state.mode !== "start" && (state.location === "room" || state.location === "basement" || state.location === "etec_inside" || state.location === "monark_house" || state.location === "mcdonalds_inside")) {
    const camBounds =
      state.location === "room"
        ? { minX: -9.8, maxX: 9.8, minZ: -7.8, maxZ: 7.8, maxY: 4.1 }
        : state.location === "mcdonalds_inside"
          ? { minX: -7.65, maxX: 7.65, minZ: -6.65, maxZ: 6.65, maxY: 4.0 }
          : state.location === "monark_house"
            ? { minX: -6.15, maxX: 6.15, minZ: -4.65, maxZ: 4.65, maxY: 3.9 }
          : state.location === "basement"
            ? { minX: -10.5, maxX: 10.5, minZ: -8.5, maxZ: 8.5, maxY: 4.1 }
            : { minX: -19.6, maxX: 19.6, minZ: -35.6, maxZ: 65.6, maxY: 4.45 };

    let maxSafeT = dist;
    if (dirX > 0.001) maxSafeT = Math.min(maxSafeT, (camBounds.maxX - target.x) / dirX);
    else if (dirX < -0.001) maxSafeT = Math.min(maxSafeT, (camBounds.minX - target.x) / dirX);
    if (dirZ > 0.001) maxSafeT = Math.min(maxSafeT, (camBounds.maxZ - target.z) / dirZ);
    else if (dirZ < -0.001) maxSafeT = Math.min(maxSafeT, (camBounds.minZ - target.z) / dirZ);
    if (dirY > 0.001) maxSafeT = Math.min(maxSafeT, (camBounds.maxY - target.y) / dirY);

    const wallObs =
      state.location === "room"
        ? interiorObstacles
        : state.location === "mcdonalds_inside"
          ? (typeof mcdonaldsInsideObstacles !== "undefined" ? mcdonaldsInsideObstacles : [])
          : state.location === "monark_house"
            ? (typeof monarkHouseObstacles !== "undefined" ? monarkHouseObstacles : [])
          : state.location === "basement"
            ? basementObstacles
            : etecInsideObstacles;
    for (let i = 0; i < wallObs.length; i++) {
      const o = wallObs[i];
      const w = o.maxX - o.minX;
      const d = o.maxZ - o.minZ;
      if (!((w <= 0.45 && d >= 1.2) || (d <= 0.45 && w >= 1.2))) continue;
      let tmin = 0.0;
      let tmax = maxSafeT;
      const invX = Math.abs(dirX) > 1e-5 ? 1 / dirX : 1e9;
      const tx1 = (o.minX - 0.18 - target.x) * invX;
      const tx2 = (o.maxX + 0.18 - target.x) * invX;
      tmin = Math.max(tmin, Math.min(tx1, tx2));
      tmax = Math.min(tmax, Math.max(tx1, tx2));
      const invZ = Math.abs(dirZ) > 1e-5 ? 1 / dirZ : 1e9;
      const tz1 = (o.minZ - 0.18 - target.z) * invZ;
      const tz2 = (o.maxZ + 0.18 - target.z) * invZ;
      tmin = Math.max(tmin, Math.min(tz1, tz2));
      tmax = Math.min(tmax, Math.max(tz1, tz2));
      if (tmax >= tmin && tmin > 0.35 && tmin < maxSafeT) {
        maxSafeT = tmin - 0.25;
      }
    }
    dist = Math.max(2.6, Math.min(dist, maxSafeT));
  } else if (
    state.mode !== "start" &&
    state.location === "etec" &&
    player.pos.y < 2.8 &&
    player.pos.x >= 26.1 &&
    player.pos.x <= 34.6 &&
    player.pos.z >= 51.4 &&
    player.pos.z <= 60.4
  ) {
    // Câmera inteligente dentro do buraco embaixo da estação (evita atravessar o teto ou paredes!)
    const hBounds = { minX: 26.6, maxX: 34.2, minZ: 52.0, maxZ: 59.95, maxY: 3.22 };
    let maxH = Math.min(dist, 5.4);
    if (dirX > 0.001) maxH = Math.min(maxH, (hBounds.maxX - target.x) / dirX);
    else if (dirX < -0.001) maxH = Math.min(maxH, (hBounds.minX - target.x) / dirX);
    if (dirZ > 0.001) maxH = Math.min(maxH, (hBounds.maxZ - target.z) / dirZ);
    else if (dirZ < -0.001) maxH = Math.min(maxH, (hBounds.minZ - target.z) / dirZ);
    if (dirY > 0.001) maxH = Math.min(maxH, (hBounds.maxY - target.y) / dirY);
    dist = Math.max(2.2, Math.min(dist, maxH));
  } else if (
    state.mode !== "start" &&
    state.location === "yard" &&
    state.landLevel >= 1 &&
    player.pos.x >= -52.6 &&
    player.pos.x <= -38.6 &&
    player.pos.z >= -28.8 &&
    player.pos.z <= -19.0
  ) {
    // Câmera suave dentro do Estábulo Ampliado (14.0m × 9.6m!)
    const bCam = { minX: -52.1, maxX: -39.1, minZ: -28.3, maxZ: -16.8, maxY: 4.3 };
    let maxB = Math.min(dist, 5.8);
    if (dirX > 0.001) maxB = Math.min(maxB, (bCam.maxX - target.x) / dirX);
    else if (dirX < -0.001) maxB = Math.min(maxB, (bCam.minX - target.x) / dirX);
    if (dirZ > 0.001) maxB = Math.min(maxB, (bCam.maxZ - target.z) / dirZ);
    else if (dirZ < -0.001) maxB = Math.min(maxB, (bCam.minZ - target.z) / dirZ);
    if (dirY > 0.001) maxB = Math.min(maxB, (bCam.maxY - target.y) / dirY);
    dist = Math.max(2.3, Math.min(dist, maxB));
  }

  let shakeX = 0, shakeY = 0;
  if (typeof camShakeTimer === "number" && camShakeTimer > 0 && state.mode === "playing") {
    camShakeTimer = Math.max(0, camShakeTimer - dt);
    const amp = camShakeIntensity * (camShakeTimer / 0.34);
    shakeX = (Math.random() - 0.5) * amp;
    shakeY = (Math.random() - 0.5) * amp;
  }

  const camX = target.x + dirX * dist + shakeX;
  const camY = target.y + dirY * dist + shakeY;
  const camZ = target.z + dirZ * dist;

  if (immediate) {
    camera.position.set(camX, camY, camZ);
  } else {
    _camGoalPos.set(camX, camY, camZ);
    camera.position.lerp(
      _camGoalPos,
      state.mode === "start" ? 0.05 : Math.min(1, 12 * dt)
    );
  }
  camera.lookAt(target);
  // Coberturas do Terminal & Estação agora são 100% sólidas e opacas!
}

// Initialize farm state
const hasSave = loadSavedGame();
if (!hasSave) {
  resetToNewFarm();
} else {
  state.location = "yard";
  player.pos.set(0, 0, -11.5);
  player.facingYaw = 0;
  setActiveSceneVisibility();
  syncUnlockedPlots();
  state.water = getMaxWater();
  rollDailyMarket();
  generateCityOrders();
  if (!Array.isArray(state.dailyGoals) || state.dailyGoals.length === 0) {
    if (typeof generateDailyGoals === "function") generateDailyGoals();
  }
  resetSaveBtn.classList.remove("hidden");
  saveInfoLine.textContent = `Sítio salvo encontrado: Dia ${state.day} • Caixa ${formatBRL(state.money)} • Título: ${state.activeTitle}`;
  startBtn.textContent = "Continuar no Sítio do Macho";
}
if (typeof bindSettingsControls === "function") bindSettingsControls();
if (typeof syncRefeitorioMenuVisual === "function") syncRefeitorioMenuVisual();
updateHUD();
if (typeof updateMinimap === "function") updateMinimap(1, true);
playerMesh.position.copy(player.pos);
playerMesh.rotation.y = player.facingYaw;
updateSkyAndTime(0);
updateCamera(0.016, true);
renderer.render(scene, camera);

let lastTime = performance.now();
let rafId = null;

function animate(now) {
  if (document.hidden) {
    rafId = null;
    return;
  }
  rafId = requestAnimationFrame(animate);
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  // Watchdog: se state.mode ficar "modal" sem nenhum modal visível na tela, destrava automaticamente!
  if (state.mode === "modal") {
    const anyOverlayOpen =
      (document.querySelector && document.querySelector(".overlay:not(.hidden)")) ||
      (typeof cmdBar !== "undefined" && cmdBar && !cmdBar.classList.contains("hidden"));
    if (!anyOverlayOpen) {
      state.mode = "playing";
    }
  }
  try {
    updateAmbient(dt);
  } catch (errAmb) {
    console.error("updateAmbient error:", errAmb);
  }
  if (state.mode === "playing") {
    try {
      updateGame(dt);
    } catch (errGame) {
      console.error("updateGame error:", errGame);
    }
  }
  if (typeof updateOnlineMultiplayer === "function") {
    try {
      updateOnlineMultiplayer(dt);
    } catch (errOnl) {
      console.error("updateOnlineMultiplayer error:", errOnl);
    }
  }
  updateCamera(dt);
  renderer.render(scene, camera);
}

function startRenderLoop() {
  if (rafId === null && !document.hidden) {
    lastTime = performance.now();
    rafId = requestAnimationFrame(animate);
  }
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    clearActiveInputs();
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  } else {
    startRenderLoop();
  }
});

if (typeof initOnlineSystem === "function") initOnlineSystem();
startRenderLoop();

window.addEventListener("resize", updateCameraProjection);
window.addEventListener("orientationchange", () => {
  updateCameraProjection();
  setTimeout(updateCameraProjection, 160);
});
