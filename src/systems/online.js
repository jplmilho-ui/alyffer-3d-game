// ============================================================================
// MODO ONLINE, LOGIN, MULTIPLAYER REALTIME & ARENA PVP (SUPABASE)
// - Save 100% local (sem save na nuvem)
// - Login/Cadastro via Supabase Auth (apelido + senha)
// - Multiplayer Realtime: Presença, Movimento 12.5Hz, Visuais, Chat e Host Co-op
// - Arena PvP: combate entre jogadores, prêmio em dinheiro por Kill e Ranking de Kills
// ============================================================================

const SUPABASE_URL = "https://uffjhezaouqaxkwyvkxt.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_MC9yRewJ6t_28hUVjAq6oQ_0NDeM2Yr";
const ONLINE_DEFAULT_ROOM = "sala-pau-arcado";
const ONLINE_ADMIN_EMAILS = ["jplmilho@gmail.com"];
const ONLINE_ADMIN_USER_IDS = [];
const PVP_BASE_PRIZE = 250;
const PVP_STREAK_BONUS = 50;

let sbClient = null;
const onlineState = {
  enabled: false,
  user: null,
  username: "",
  room: ONLINE_DEFAULT_ROOM,
  joinedAt: Date.now(),
  isHost: false,
  hostUserId: null,
  channel: null,
  presenceMap: {},
  remotes: {},
  chatLog: [],
  moveAccum: 0,
  heartbeatAccum: 0,
  lastSentSig: "",
  worldBroadcastAccum: 0,
  pvpKills: 0,
  pvpDeaths: 0,
  pvpPrizeMoney: 0,
  pvpStreak: 0,
  pvpRespawnInvuln: 0,
  remoteBossTargets: {
    jaguar: null,
    alligator: null,
    filipe: null,
    marcelo: null,
  },
};

function getSupabaseClient() {
  if (sbClient) return sbClient;
  if (typeof window !== "undefined" && window.supabase && typeof window.supabase.createClient === "function") {
    sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true },
      realtime: { params: { eventsPerSecond: 20 } },
    });
  }
  return sbClient;
}

function isOnlineMode() {
  return !!(onlineState.enabled && onlineState.user);
}

function isOnlineHost() {
  return !isOnlineMode() || onlineState.isHost;
}

function isOnlineClient() {
  return isOnlineMode() && !onlineState.isHost;
}

function isOnlineAdmin() {
  if (!isOnlineMode() || !onlineState.user) return true;
  const uid = onlineState.user.id || "";
  const email = String(onlineState.user.email || "").toLowerCase();
  return ONLINE_ADMIN_USER_IDS.includes(uid) || ONLINE_ADMIN_EMAILS.includes(email);
}

function normalizeUsernameToSlug(raw) {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9._-]/g, "")
    .slice(0, 24);
}

function sanitizeRoomName(raw) {
  const slug = String(raw || ONLINE_DEFAULT_ROOM)
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);
  return slug || ONLINE_DEFAULT_ROOM;
}

function resolveAuthEmail(usernameInput, emailInput) {
  const email = String(emailInput || "").trim().toLowerCase();
  if (email && email.includes("@")) return email;
  const slug = normalizeUsernameToSlug(usernameInput);
  return slug ? `${slug}@alyffer.game` : "";
}

// ============================================================================
// RANKING PVP (KILLS / MORTES / PRÊMIOS EM DINHEIRO NO SUPABASE)
// ============================================================================
async function loadOrInitPvpStats(user, preferredUsername = "") {
  const sb = getSupabaseClient();
  if (!sb || !user) return;
  const fallbackName =
    String(preferredUsername || "").trim() ||
    (user.user_metadata && user.user_metadata.username) ||
    (user.email ? user.email.split("@")[0] : "Macho");

  const { data, error } = await sb
    .from("pvp_rankings")
    .select("username, kills, deaths, prize_money")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) console.warn("[PvP] Erro ao carregar ranking:", error.message);

  if (data) {
    onlineState.username = data.username || fallbackName;
    onlineState.pvpKills = Number(data.kills) || 0;
    onlineState.pvpDeaths = Number(data.deaths) || 0;
    onlineState.pvpPrizeMoney = Number(data.prize_money) || 0;
  } else {
    onlineState.username = fallbackName;
    onlineState.pvpKills = 0;
    onlineState.pvpDeaths = 0;
    onlineState.pvpPrizeMoney = 0;
    await persistPvpStats();
  }
}

async function persistPvpStats() {
  if (!isOnlineMode() || !onlineState.user) return;
  const sb = getSupabaseClient();
  if (!sb) return;
  try {
    const { error } = await sb.from("pvp_rankings").upsert(
      {
        user_id: onlineState.user.id,
        username: onlineState.username || "Macho",
        kills: Math.max(0, Math.floor(onlineState.pvpKills || 0)),
        deaths: Math.max(0, Math.floor(onlineState.pvpDeaths || 0)),
        prize_money: Math.max(0, Math.round((onlineState.pvpPrizeMoney || 0) * 100) / 100),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );
    if (error) console.warn("[PvP] Erro ao salvar kills:", error.message);
  } catch (err) {
    console.warn("[PvP] Exceção ao salvar ranking:", err);
  }
}

async function fetchPvpRanking() {
  const sb = getSupabaseClient();
  if (!sb) return [];
  const { data, error } = await sb
    .from("pvp_rankings")
    .select("username, kills, deaths, prize_money")
    .order("kills", { ascending: false })
    .order("prize_money", { ascending: false })
    .limit(15);
  if (error || !Array.isArray(data)) return [];
  return data;
}

// ============================================================================
// ARENA PVP — ENTRAR, SAIR, COMBATE E PRÊMIOS EM DINHEIRO
// ============================================================================
function pickPvpSpawnPoint() {
  if (typeof PVP_SPAWN_POINTS !== "undefined" && PVP_SPAWN_POINTS.length > 0) {
    return PVP_SPAWN_POINTS[Math.floor(Math.random() * PVP_SPAWN_POINTS.length)];
  }
  return { x: 0, z: 14, yaw: Math.PI };
}

function enterPvpArena() {
  if (!isOnlineMode()) {
    closeOnlineModal();
    showToast("🌐", "LOGIN NECESSÁRIO", "Entre na sua conta Online para batalhar na Arena PvP!");
    state.mode = "start";
    if (typeof hud !== "undefined" && hud) hud.classList.add("hidden");
    showAuthModal();
    return;
  }
  closeOnlineModal();
  if (typeof closeAllModals === "function") closeAllModals();
  state.mode = "playing";
  state.flyMode = false;
  state.playerHp = state.maxHp;
  onlineState.pvpRespawnInvuln = 2.0;

  const sp = pickPvpSpawnPoint();
  if (typeof switchLocation === "function") {
    switchLocation("pvp_arena", sp.x, sp.z, sp.yaw, sp.yaw + Math.PI, 0.45, 14.5);
  }
  if (typeof showDayBanner === "function") {
    showDayBanner("⚔️ ARENA PVP DO MACHO! DERROTE AMIGOS POR +R$ 250,00!");
  }
  if (typeof showToast === "function") {
    showToast("⚔️", "ARENA PVP ATIVA", "Use Enxada (E), Escopeta, Bomba ou PDF Ultimate! Cada kill dá +R$ 250,00!");
  }
  broadcastOnlineAction("pvp_join", { loc: "pvp_arena" });
  updateOnlineHudBadge();
}

function leavePvpArena() {
  if (typeof closeOnlineModal === "function") closeOnlineModal();
  state.playerHp = state.maxHp;
  onlineState.pvpStreak = 0;
  onlineState.pvpRespawnInvuln = 0;
  if (typeof switchLocation === "function") {
    switchLocation("yard", 0, -11.5, 0, 0.2, 0.48, 16.5);
  }
  if (typeof showToast === "function") {
    showToast("🏡", "DE VOLTA AO SÍTIO", "Você saiu da Arena PvP com vida restaurada!");
  }
  updateOnlineHudBadge();
}

function findNearestPvpTarget(maxDist = 4.0) {
  if (state.location !== "pvp_arena" || !isOnlineMode()) return null;
  let best = null;
  let bestD = maxDist;
  Object.values(onlineState.remotes).forEach((r) => {
    if (!r || r.loc !== "pvp_arena" || !r.root || !r.root.visible) return;
    const d = distXZ(player.pos, r.root.position);
    if (d <= bestD) {
      bestD = d;
      best = r;
    }
  });
  return best;
}

function pvpSendHitToRemote(remote, dmg, weapon = "Enxada", knockback = 6.5) {
  if (!remote || !isOnlineMode() || !onlineState.channel || state.location !== "pvp_arena") return false;
  const finalDmg = Math.max(1, Math.round(dmg));
  onlineState.channel.send({
    type: "broadcast",
    event: "action",
    payload: {
      kind: "pvp_hit",
      uid: onlineState.user.id,
      name: onlineState.username || "Macho",
      targetUid: remote.userId,
      dmg: finalDmg,
      weapon,
      kb: knockback,
      ax: +player.pos.x.toFixed(2),
      az: +player.pos.z.toFixed(2),
      loc: "pvp_arena",
    },
  });
  if (typeof spawnParticles === "function") {
    spawnParticles(remote.root.position.clone().add(new THREE.Vector3(0, 1.35, 0)), 0xef4444, 10);
  }
  if (typeof spawnFloatingText === "function") {
    spawnFloatingText(remote.root.position.clone().add(new THREE.Vector3(0, 2.35, 0)), `⚔️ -${finalDmg} HP`, "#facc15");
  }
  return true;
}

function attackPvpWithHoe() {
  if (state.location !== "pvp_arena" || !isOnlineMode()) return false;
  const held = typeof getHeldItem === "function" ? getHeldItem() : null;
  if (!held || !held.hoeId) return false;
  if (typeof consumeHoeAttackCooldown === "function" && !consumeHoeAttackCooldown()) return true;
  const hoe = typeof getActiveHoe === "function" ? getActiveHoe() : { damage: 22, name: "Enxada" };
  state.swingTimer = 0.28;
  const target = findNearestPvpTarget(3.9);
  if (!target) {
    if (typeof sfx !== "undefined" && sfx.play) sfx.play("dig");
    return true;
  }
  if (typeof sfx !== "undefined" && sfx.play) sfx.play("hit");
  pvpSendHitToRemote(target, hoe.damage || 22, hoe.name || "Enxada", 7.5);
  return true;
}

function pvpCheckShotgunPelletHit(pelletPos, dmg = 14) {
  if (state.location !== "pvp_arena" || !isOnlineMode()) return false;
  const remotes = Object.values(onlineState.remotes);
  for (let i = 0; i < remotes.length; i++) {
    const r = remotes[i];
    if (!r || r.loc !== "pvp_arena" || !r.root || !r.root.visible) continue;
    const rp = r.root.position;
    if (distXZ(pelletPos, rp) < 0.92 && pelletPos.y >= rp.y - 0.1 && pelletPos.y <= rp.y + 2.55) {
      pvpSendHitToRemote(r, dmg, "Escopeta", 5.5);
      return true;
    }
  }
  return false;
}

function pvpApplyAreaDamage(centerPos, radius, maxDmg, weapon = "Bomba") {
  if (state.location !== "pvp_arena" || !isOnlineMode()) return;
  Object.values(onlineState.remotes).forEach((r) => {
    if (!r || r.loc !== "pvp_arena" || !r.root || !r.root.visible) return;
    const d = distXZ(centerPos, r.root.position);
    if (d <= radius) {
      const falloff = THREE.MathUtils.clamp(1.0 - d / (radius * 1.1), 0.35, 1.0);
      pvpSendHitToRemote(r, Math.round(maxDmg * falloff), weapon, 14.0 * falloff);
    }
  });
}

function handleIncomingPvpHit(payload) {
  if (!isOnlineMode() || state.location !== "pvp_arena") return;
  if (!payload || payload.targetUid !== onlineState.user.id) return;
  if (onlineState.pvpRespawnInvuln > 0) return;

  const dmg = Math.min(200, Math.max(1, Number(payload.dmg) || 15));
  state.playerHp = Math.max(0, state.playerHp - dmg);

  // Knockback leve no PvP
  const dx = player.pos.x - (Number(payload.ax) || 0);
  const dz = player.pos.z - (Number(payload.az) || 0);
  const d = Math.hypot(dx, dz) || 1;
  const kb = Math.min(16, Number(payload.kb) || 6);
  player.blastVx = (dx / d) * kb;
  player.blastVz = (dz / d) * kb;
  player.blastTimer = 0.25;

  if (typeof triggerDamageFeedback === "function") triggerDamageFeedback(0.42);
  if (typeof sfx !== "undefined" && sfx.play) sfx.play("hit");
  if (typeof spawnParticles === "function") {
    spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xef4444, 12);
  }
  if (typeof spawnFloatingText === "function") {
    spawnFloatingText(player.pos.clone().add(new THREE.Vector3(0, 2.1, 0)), `-${dmg} HP (${payload.name || "Rival"})`, "#ef4444");
  }
  if (typeof updateHUD === "function") updateHUD();

  if (state.playerHp <= 0) {
    onlineState.pvpDeaths += 1;
    onlineState.pvpStreak = 0;
    persistPvpStats();

    // Notifica toda a sala para creditar a Kill + Prêmio em dinheiro ao vencedor!
    broadcastOnlineAction("pvp_kill", {
      killerUid: payload.uid,
      killerName: payload.name || "Macho",
      victimUid: onlineState.user.id,
      victimName: onlineState.username || "Macho",
      weapon: payload.weapon || "Combate",
      loc: "pvp_arena",
    });

    // Respawn imediato na Arena PvP (sem perder itens nem dinheiro!)
    const sp = pickPvpSpawnPoint();
    player.pos.set(sp.x, 0, sp.z);
    player.facingYaw = sp.yaw;
    player.vy = 0;
    player.jumpOffset = 0;
    state.playerHp = state.maxHp;
    onlineState.pvpRespawnInvuln = 2.5;
    if (typeof showToast === "function") {
      showToast("💀", `DERROTADO POR ${(payload.name || "RIVAL").toUpperCase()}!`, "Você renasceu na Arena PvP com escudo de 2,5s!");
    }
    if (typeof updateHUD === "function") updateHUD();
  }
}

function handlePvpKillEvent(payload) {
  if (!payload) return;
  const killerName = payload.killerName || "Macho";
  const victimName = payload.victimName || "Rival";
  const weapon = payload.weapon || "Combate";
  appendOnlineChatMessage("Arena PvP", `⚔️ ${killerName} derrotou ${victimName} (${weapon})!`, true);

  if (onlineState.user && payload.killerUid === onlineState.user.id) {
    onlineState.pvpStreak += 1;
    const streakBonus = Math.min(250, Math.max(0, (onlineState.pvpStreak - 1) * PVP_STREAK_BONUS));
    const prize = PVP_BASE_PRIZE + streakBonus;

    onlineState.pvpKills += 1;
    onlineState.pvpPrizeMoney += prize;
    state.money = Math.round((state.money + prize) * 100) / 100;
    if (typeof saveGame === "function") saveGame();
    if (typeof updateHUD === "function") updateHUD();
    persistPvpStats();

    if (typeof sfx !== "undefined" && sfx.play) {
      sfx.play("upgrade");
      sfx.play("sell");
    }
    if (typeof spawnParticles === "function") {
      spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 0xfacc15, 28);
    }
    const streakTxt = onlineState.pvpStreak >= 2 ? ` • 🔥 ${onlineState.pvpStreak}x STREAK!` : "";
    if (typeof showDayBanner === "function") {
      showDayBanner(`🏆 KILL! ${victimName.toUpperCase()} DERROTADO • +${formatBRL(prize)}${streakTxt}`);
    }
    if (typeof showToast === "function") {
      showToast("💰", `PRÊMIO PVP: +${formatBRL(prize)}`, `Total: ${onlineState.pvpKills} kills no Ranking PvP!`);
    }
  }
}

// ============================================================================
// AVATARES REMOTOS (CLONE DO MACHO + PLAQUINHA + BARRA HP PVP + INTERPOLAÇÃO)
// ============================================================================
function drawRemoteNameCanvas(c, username, title, isHost, inPvp, hp, maxHp) {
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, c.width, c.height);

  ctx.fillStyle = "rgba(47, 32, 20, 0.86)";
  ctx.strokeStyle = inPvp ? "#ef4444" : isHost ? "#facc15" : "#86efac";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(10, 6, 300, inPvp ? 94 : 74, 14);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#fcf7e8";
  ctx.font = "bold 25px Georgia, serif";
  const prefix = inPvp ? "⚔️ " : isHost ? "👑 " : "";
  ctx.fillText((prefix + username).slice(0, 19), 160, 36);

  ctx.fillStyle = isHost ? "#fde047" : "#d8c28a";
  ctx.font = "600 17px Georgia, serif";
  ctx.fillText(String(title || "Estudante ETEC").slice(0, 24), 160, 62);

  if (inPvp) {
    const ratio = Math.max(0, Math.min(1, (Number(hp) || 0) / Math.max(1, Number(maxHp) || 100)));
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(36, 74, 248, 16);
    ctx.fillStyle = ratio > 0.5 ? "#22c55e" : ratio > 0.25 ? "#f59e0b" : "#ef4444";
    ctx.fillRect(38, 76, Math.round(244 * ratio), 12);
    ctx.strokeStyle = "#f0e6cc";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(36, 74, 248, 16);
  }
}

function createRemoteNameSprite(username, title, isHost) {
  const c = document.createElement("canvas");
  c.width = 320;
  c.height = 108;
  drawRemoteNameCanvas(c, username, title, isHost, false, 100, 100);
  const tex = new THREE.CanvasTexture(c);
  if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.45, 0.82, 1);
  sprite.position.set(0, 3.4, 0);
  sprite.renderOrder = 20;
  return { sprite, canvas: c, tex };
}

function updateRemoteNameSprite(remote) {
  if (!remote || !remote.nameTag) return;
  const isHost = remote.userId === onlineState.hostUserId;
  const inPvp = remote.loc === "pvp_arena";
  const hp = Math.round(remote.hp ?? 100);
  const maxHp = Math.round(remote.maxHp ?? 100);
  const sig = `${remote.username}|${remote.activeTitle}|${isHost ? 1 : 0}|${inPvp ? 1 : 0}|${hp}|${maxHp}`;
  if (remote._nameSig === sig) return;
  remote._nameSig = sig;
  drawRemoteNameCanvas(remote.nameTag.canvas, remote.username, remote.activeTitle, isHost, inPvp, hp, maxHp);
  remote.nameTag.tex.needsUpdate = true;
}

function createRemoteChatSprite(text) {
  const c = document.createElement("canvas");
  c.width = 420;
  c.height = 84;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fcf7eb";
  ctx.strokeStyle = "#5b381e";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(8, 8, 404, 68, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#2f2014";
  ctx.font = "bold 22px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(String(text || "").slice(0, 32), 210, 50);
  const tex = new THREE.CanvasTexture(c);
  if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sprite.scale.set(3.2, 0.65, 1);
  sprite.position.set(0, 4.25, 0);
  sprite.renderOrder = 25;
  return sprite;
}

function createRemoteMountRig() {
  const mountRoot = new THREE.Group();
  const jag = new THREE.Group();
  const jagMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.72 });
  const jagBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.52, 1.35), jagMat);
  jagBody.position.set(0, 0.58, 0);
  const jagHead = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.4, 0.48), jagMat);
  jagHead.position.set(0, 0.8, 0.76);
  jag.add(jagBody, jagHead);
  [[-0.22, 0.44], [0.22, 0.44], [-0.22, -0.44], [0.22, -0.44]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 0.16), jagMat);
    leg.position.set(lx, 0.25, lz);
    jag.add(leg);
  });
  jag.visible = false;

  const horse = new THREE.Group();
  const horseMat = new THREE.MeshStandardMaterial({ color: 0x7c3f1c, roughness: 0.78 });
  const hBody = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.68, 1.55), horseMat);
  hBody.position.set(0, 0.92, 0);
  const hNeck = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.65, 0.34), horseMat);
  hNeck.position.set(0, 1.35, 0.72);
  hNeck.rotation.x = 0.28;
  const hHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.54), horseMat);
  hHead.position.set(0, 1.62, 0.96);
  horse.add(hBody, hNeck, hHead);
  [[-0.25, 0.54], [0.25, 0.54], [-0.25, -0.54], [0.25, -0.54]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.75, 0.16), horseMat);
    leg.position.set(lx, 0.38, lz);
    horse.add(leg);
  });
  horse.visible = false;

  const gator = new THREE.Group();
  const gatorMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.82 });
  const gBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.34, 1.75), gatorMat);
  gBody.position.set(0, 0.28, 0);
  const gSnout = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.75), gatorMat);
  gSnout.position.set(0, 0.26, 1.15);
  gator.add(gBody, gSnout);
  gator.visible = false;

  mountRoot.add(jag, horse, gator);
  mountRoot.userData = { jag, horse, gator };
  return mountRoot;
}

function buildRemoteAvatar(userId, username) {
  const root = new THREE.Group();
  const model = createMachoPlayerModel();
  root.add(model);

  const mountRig = createRemoteMountRig();
  root.add(mountRig);

  const nameTag = createRemoteNameSprite(username || "Amigo", "Estudante ETEC", userId === onlineState.hostUserId);
  root.add(nameTag.sprite);

  root.visible = false;
  scene.add(root);

  const remote = {
    userId,
    username: username || "Amigo",
    root,
    model,
    mountRig,
    nameTag,
    chatSprite: null,
    chatTimer: 0,
    loc: "yard",
    targetPos: new THREE.Vector3(0, 0, -11.5),
    targetYaw: 0,
    heldId: null,
    armor: { head: null, chest: null, legs: null, boots: null },
    mount: "none",
    spraying: false,
    sprayAccum: 0,
    activeTitle: "Estudante ETEC",
    machoSkin: "clone_classic",
    isCrazy: false,
    isLambiHomem: false,
    hp: 100,
    maxHp: 100,
    walkPhase: 0,
    lastSeenMs: performance.now(),
    _armorSig: "",
    _skinSig: "",
    _heldSig: "",
    _nameSig: "",
  };
  onlineState.remotes[userId] = remote;
  return remote;
}

function removeRemoteAvatar(userId) {
  const r = onlineState.remotes[userId];
  if (!r) return;
  if (r.root && r.root.parent) r.root.parent.remove(r.root);
  delete onlineState.remotes[userId];
}

function clearAllRemoteAvatars() {
  Object.keys(onlineState.remotes).forEach(removeRemoteAvatar);
}

function applyRemoteVisuals(remote) {
  if (!remote || !remote.model || !remote.model.userData) return;
  const u = remote.model.userData;

  if (remote._skinSig !== remote.machoSkin) {
    remote._skinSig = remote.machoSkin;
    const cfg =
      (typeof MACHO_ALTERNATIVES !== "undefined" &&
        (MACHO_ALTERNATIVES.find((c) => c.id === remote.machoSkin) || MACHO_ALTERNATIVES[0])) ||
      null;
    if (cfg) {
      if (u.shirtMat) u.shirtMat.color.setHex(cfg.shirt);
      if (u.pocketMat) u.pocketMat.color.setHex(cfg.pocket);
      if (u.jeansMat) u.jeansMat.color.setHex(cfg.pants);
      if (u.bootsMat) u.bootsMat.color.setHex(cfg.boots);
      if (u.strawMat) u.strawMat.color.setHex(cfg.hat);
      if (u.hatBandMat) u.hatBandMat.color.setHex(cfg.band);
      if (u.skinMat) u.skinMat.color.setHex(cfg.skin);
    }
  }

  const armor = remote.armor || {};
  const armorSig = `${armor.head || ""}|${armor.chest || ""}|${armor.legs || ""}|${armor.boots || ""}`;
  if (remote._armorSig !== armorSig && u.armorVisuals && typeof ARMOR_CATALOG !== "undefined" && typeof ARMOR_TIERS !== "undefined") {
    remote._armorSig = armorSig;
    const av = u.armorVisuals;
    const applyTier = (mat, itemId) => {
      const piece = itemId && ARMOR_CATALOG[itemId];
      if (!piece) return false;
      const tier = ARMOR_TIERS.find((t) => t.id === piece.tier);
      if (!tier) return false;
      mat.color.setHex(tier.color);
      mat.metalness = tier.metalness;
      mat.roughness = tier.roughness;
      mat.emissive.setHex(tier.emissive);
      mat.emissiveIntensity = tier.emissiveIntensity;
      return true;
    };
    const hasHead = applyTier(av.headMat, armor.head);
    const hasChest = applyTier(av.chestMat, armor.chest);
    const hasLegs = applyTier(av.legsMat, armor.legs);
    const hasBoots = applyTier(av.bootsMat, armor.boots);
    av.headGrp.visible = hasHead;
    av.chestGrp.visible = hasChest;
    av.pauldronL.visible = hasChest;
    av.pauldronR.visible = hasChest;
    av.belt.visible = hasLegs;
    av.thighL.visible = hasLegs;
    av.thighR.visible = hasLegs;
    av.bootL.visible = hasBoots;
    av.bootR.visible = hasBoots;
  }

  const heldSig = `${remote.heldId || ""}|${remote.isCrazy ? 1 : 0}`;
  if (remote._heldSig !== heldSig) {
    remote._heldSig = heldSig;
    const held = remote.heldId && typeof getItemDef === "function" ? getItemDef(remote.heldId) : null;
    const canShow = !remote.isCrazy;
    if (u.canGroup) u.canGroup.visible = canShow && !!(held && held.id === "regador");
    if (u.hoeGroup) u.hoeGroup.visible = canShow && !!(held && held.hoeId);
    if (u.heldItemGroup && typeof updateGenericHeldItemRig === "function") {
      if (canShow && held && held.id !== "regador" && !held.hoeId) {
        updateGenericHeldItemRig(u.heldItemGroup, held);
      } else {
        u.heldItemGroup.visible = false;
      }
    }
  }

  if (u.normalFaceGroup) u.normalFaceGroup.visible = !remote.isCrazy && !remote.isLambiHomem;
  if (u.crazyFaceGroup) u.crazyFaceGroup.visible = !!remote.isCrazy && !remote.isLambiHomem;
  if (u.lambiEyeGroup) u.lambiEyeGroup.visible = !!remote.isLambiHomem;
  if (u.lambiTongueGroup) u.lambiTongueGroup.visible = !!remote.isLambiHomem;
  if (u.bareChestGroup) u.bareChestGroup.visible = !!remote.isLambiHomem;

  const m = remote.mount || "none";
  if (remote.mountRig && remote.mountRig.userData) {
    remote.mountRig.userData.jag.visible = m === "jaguar";
    remote.mountRig.userData.horse.visible = m === "horse";
    remote.mountRig.userData.gator.visible = m === "alligator";
  }
  remote.model.position.y = m === "horse" ? 0.92 : m === "jaguar" ? 0.42 : m === "alligator" ? 0.28 : 0;

  updateRemoteNameSprite(remote);
}

function updateRemotePlayerTarget(payload) {
  if (!payload || !payload.uid || (onlineState.user && payload.uid === onlineState.user.id)) return;
  let remote = onlineState.remotes[payload.uid];
  if (!remote) {
    remote = buildRemoteAvatar(payload.uid, payload.name || "Amigo");
    remote.root.position.set(Number(payload.x) || 0, Number(payload.y) || 0, Number(payload.z) || -11.5);
    remote.root.rotation.y = Number(payload.yaw) || 0;
  }
  if (payload.name) remote.username = payload.name;
  const changedLoc = remote.loc !== payload.loc;
  remote.loc = payload.loc || "yard";
  remote.targetPos.set(Number(payload.x) || 0, Number(payload.y) || 0, Number(payload.z) || 0);
  remote.targetYaw = Number(payload.yaw) || 0;
  if (changedLoc) {
    remote.root.position.copy(remote.targetPos);
    remote.root.rotation.y = remote.targetYaw;
  }
  remote.heldId = payload.heldId || null;
  remote.armor = payload.armor || { head: null, chest: null, legs: null, boots: null };
  remote.mount = payload.mount || "none";
  remote.spraying = !!payload.spraying;
  remote.activeTitle = payload.activeTitle || "Estudante ETEC";
  remote.machoSkin = payload.machoSkin || "clone_classic";
  remote.isCrazy = !!payload.isCrazy;
  remote.isLambiHomem = !!payload.isLambiHomem;
  if (typeof payload.hp === "number") remote.hp = payload.hp;
  if (typeof payload.maxHp === "number") remote.maxHp = payload.maxHp;
  remote.lastSeenMs = performance.now();

  applyRemoteVisuals(remote);
}

// ============================================================================
// CHAT & AÇÕES PONTUAIS (TIRO, BOMBA, EXTINTOR, PVP)
// ============================================================================
function appendOnlineChatMessage(sender, text, isSystem = false) {
  const entry = {
    sender: String(sender || "Sistema"),
    text: String(text || "").slice(0, 180),
    isSystem: !!isSystem,
    ts: Date.now(),
  };
  onlineState.chatLog.push(entry);
  if (onlineState.chatLog.length > 18) onlineState.chatLog.shift();
  renderOnlineChatFeed();
}

function renderOnlineChatFeed() {
  const feed = document.getElementById("onlineChatFeed");
  if (!feed) return;
  if (!isOnlineMode() || onlineState.chatLog.length === 0) {
    feed.classList.add("hidden");
    return;
  }
  const now = Date.now();
  const visibleMsgs = onlineState.chatLog.filter((m) => now - m.ts < 28000).slice(-6);
  if (visibleMsgs.length === 0) {
    feed.classList.add("hidden");
    return;
  }
  feed.classList.remove("hidden");
  feed.innerHTML = visibleMsgs
    .map((m) => {
      const safeSender = m.sender.replace(/[<>&"]/g, "");
      const safeText = m.text.replace(/[<>&"]/g, "");
      if (m.isSystem) return `<div class="chat-line sys">⚡ ${safeText}</div>`;
      return `<div class="chat-line"><strong>${safeSender}:</strong> ${safeText}</div>`;
    })
    .join("");
}

function showRemoteChatBubble(userId, text) {
  const remote = onlineState.remotes[userId];
  if (!remote || !remote.root) return;
  if (remote.chatSprite && remote.chatSprite.parent) {
    remote.chatSprite.parent.remove(remote.chatSprite);
  }
  remote.chatSprite = createRemoteChatSprite(text);
  remote.chatTimer = 5.5;
  remote.root.add(remote.chatSprite);
}

function sendOnlineChat(text) {
  const clean = String(text || "").trim().slice(0, 160);
  if (!clean) return;
  if (!isOnlineMode() || !onlineState.channel) {
    showToast("💬", "CHAT ONLINE", "Entre no Modo Online para conversar com seus amigos na sala!");
    return;
  }
  appendOnlineChatMessage(onlineState.username || "Você", clean, false);
  onlineState.channel.send({
    type: "broadcast",
    event: "action",
    payload: {
      kind: "chat",
      uid: onlineState.user.id,
      name: onlineState.username || "Amigo",
      loc: state.location,
      text: clean,
    },
  });
}

function broadcastOnlineAction(kind, data = {}) {
  if (!isOnlineMode() || !onlineState.channel) return;
  onlineState.channel.send({
    type: "broadcast",
    event: "action",
    payload: {
      kind,
      uid: onlineState.user.id,
      name: onlineState.username || "Amigo",
      loc: state.location,
      ...data,
    },
  });
}

function handleRemoteAction(payload) {
  if (!payload || (onlineState.user && payload.uid === onlineState.user.id)) return;
  if (payload.kind === "chat") {
    appendOnlineChatMessage(payload.name || "Amigo", payload.text || "", false);
    showRemoteChatBubble(payload.uid, payload.text || "");
    if (typeof sfx !== "undefined" && sfx.play) sfx.play("phone_tap");
    return;
  }
  if (payload.kind === "pvp_join") {
    appendOnlineChatMessage("Arena PvP", `⚔️ ${payload.name || "Um amigo"} entrou na Arena PvP!`, true);
    return;
  }
  if (payload.kind === "pvp_hit") {
    handleIncomingPvpHit(payload);
    return;
  }
  if (payload.kind === "pvp_kill") {
    handlePvpKillEvent(payload);
    return;
  }

  if (payload.loc && payload.loc !== state.location) return;

  if (payload.kind === "shotgun") {
    const origin = new THREE.Vector3(Number(payload.x) || 0, Number(payload.y) || 1.4, Number(payload.z) || 0);
    if (typeof spawnParticles === "function") spawnParticles(origin, 0xfef08a, 10);
    if (typeof sfx !== "undefined" && sfx.play) sfx.play("shotgun");
  } else if (payload.kind === "bomb") {
    const pos = new THREE.Vector3(Number(payload.x) || 0, Number(payload.y) || 1.2, Number(payload.z) || 0);
    if (typeof spawnParticles === "function") {
      spawnParticles(pos, 0xf97316, 18);
      spawnParticles(pos, 0xfef08a, 10);
    }
    if (typeof sfx !== "undefined" && sfx.play) sfx.play("bomb_throw");
  } else if (payload.kind === "extinguisher") {
    const origin = new THREE.Vector3(Number(payload.x) || 0, Number(payload.y) || 1.3, Number(payload.z) || 0);
    if (typeof spawnExtinguisherFoamStream === "function") {
      spawnExtinguisherFoamStream(origin, Number(payload.dx) || 0, Number(payload.dy) || 0, Number(payload.dz) || 1);
    }
  } else if (payload.kind === "boss_defeated") {
    const b = payload.boss;
    if (b === "filipe") {
      showDayBanner(`🏆 ${payload.by || "A TURMA"} DERROTOU O FILIPE CO-OP! +R$ 350,00!`);
      state.money += 350;
      state.reputation += 3;
      if (typeof updateHUD === "function") updateHUD();
      if (typeof saveGame === "function") saveGame();
    } else if (b === "jaguar") {
      showToast("🐆", "ONÇA DERROTADA EM CO-OP!", `${payload.by || "Um amigo"} ajudou a derrubar a Onça! +R$ 150`);
      state.money += 150;
      if (typeof updateHUD === "function") updateHUD();
      if (typeof saveGame === "function") saveGame();
    } else if (b === "alligator") {
      showToast("🐊", "JACARÉ DERROTADO EM CO-OP!", "A turma derrotou o Jacaré! +R$ 180");
      state.money += 180;
      if (typeof updateHUD === "function") updateHUD();
      if (typeof saveGame === "function") saveGame();
    } else if (b === "lab15_fire") {
      if (typeof completeLab15FireEvent === "function" && state.lab15Fire && state.lab15Fire.active) {
        completeLab15FireEvent();
      }
    }
  }
}

// ============================================================================
// ETAPA B — CO-OP COMPARTILHADO (HOST DA SALA PARA CHEFES & INCÊNDIO LAB 15)
// ============================================================================
function recomputeRoomHost() {
  const entries = Object.entries(onlineState.presenceMap);
  if (entries.length === 0) {
    onlineState.isHost = true;
    onlineState.hostUserId = onlineState.user ? onlineState.user.id : null;
  } else {
    entries.sort((a, b) => {
      const ta = Number(a[1].joinedAt) || 0;
      const tb = Number(b[1].joinedAt) || 0;
      if (ta !== tb) return ta - tb;
      return String(a[0]).localeCompare(String(b[0]));
    });
    onlineState.hostUserId = entries[0][0];
    onlineState.isHost = !!(onlineState.user && onlineState.hostUserId === onlineState.user.id);
  }
  Object.values(onlineState.remotes).forEach(updateRemoteNameSprite);
  updateOnlineHudBadge();
}

function sendOnlineBossHit(boss, dmg, extra = {}) {
  if (!isOnlineClient() || !onlineState.channel) return false;
  onlineState.channel.send({
    type: "broadcast",
    event: "hit_boss",
    payload: {
      uid: onlineState.user.id,
      name: onlineState.username || "Amigo",
      boss,
      dmg: Math.max(1, Number(dmg) || 10),
      ...extra,
    },
  });
  return true;
}

function handleHostBossHit(payload) {
  if (!isOnlineHost() || !payload) return;
  const dmg = Math.min(350, Math.max(1, Number(payload.dmg) || 10));
  const srcPos = new THREE.Vector3(Number(payload.sx) || 0, 0, Number(payload.sz) || 0);

  if (payload.boss === "jaguar" && state.jaguar && state.jaguar.active) {
    if (typeof damageJaguar === "function") damageJaguar(dmg, srcPos, Number(payload.kb) || 2.4, true);
    if (state.jaguar.hp <= 0 && typeof defeatJaguar === "function") {
      defeatJaguar("player");
      broadcastOnlineAction("boss_defeated", { boss: "jaguar", by: payload.name || "Amigo", loc: "yard" });
    }
    if (typeof updateHUD === "function") updateHUD();
  } else if (payload.boss === "alligator" && typeof alligatorEntity !== "undefined" && alligatorEntity && alligatorEntity.alive) {
    if (typeof damageAlligator === "function") damageAlligator(dmg, srcPos, Number(payload.kb) || 2.2, true);
    if (!alligatorEntity.alive) {
      broadcastOnlineAction("boss_defeated", { boss: "alligator", by: payload.name || "Amigo", loc: "yard" });
    }
  } else if (payload.boss === "filipe" && typeof filipeEntity !== "undefined" && filipeEntity && filipeEntity.bossMode) {
    if (typeof damageFilipeBoss === "function") damageFilipeBoss(dmg, null, false, true);
    if (!filipeEntity.bossMode) {
      broadcastOnlineAction("boss_defeated", { boss: "filipe", by: payload.name || "Amigo", loc: "etec" });
    }
  } else if (payload.boss === "marcelo" && typeof marceloFightEntity !== "undefined" && marceloFightEntity && marceloFightEntity.active) {
    if (typeof damageMarceloBoss === "function") damageMarceloBoss(dmg, null, true);
  } else if (payload.boss === "lab15_fire" && state.lab15Fire && state.lab15Fire.active && typeof lab15FireSpots !== "undefined") {
    const idx = Number(payload.spotIdx);
    const sp = lab15FireSpots[idx];
    if (sp && sp.hp > 0) {
      sp.hp = Math.max(0, sp.hp - dmg);
      if (sp.hp <= 0) sp.group.visible = false;
      else sp.group.scale.setScalar(0.36 + (sp.hp / sp.maxHp) * 0.64);
      if (typeof getLab15FirePct === "function") state.lab15Fire.intensity = getLab15FirePct();
      if (state.lab15Fire.intensity <= 0.1 && typeof completeLab15FireEvent === "function") {
        completeLab15FireEvent();
        broadcastOnlineAction("boss_defeated", { boss: "lab15_fire", by: payload.name || "Amigo", loc: "etec_inside" });
      }
      if (typeof updateHUD === "function") updateHUD();
    }
  }
  broadcastHostWorldState();
}

function broadcastHostWorldState() {
  if (!isOnlineMode() || !isOnlineHost() || !onlineState.channel) return;
  const payload = {
    hostId: onlineState.user.id,
    jaguar: {
      active: !!(state.jaguar && state.jaguar.active),
      defeated: !!state.jaguarDefeated,
      hp: state.jaguar ? Math.round(state.jaguar.hp) : 0,
      maxHp: state.jaguar ? state.jaguar.maxHp : 220,
      x: typeof jaguarEntity !== "undefined" && jaguarEntity ? +jaguarEntity.mesh.position.x.toFixed(2) : 0,
      y: typeof jaguarEntity !== "undefined" && jaguarEntity ? +jaguarEntity.mesh.position.y.toFixed(2) : 0,
      z: typeof jaguarEntity !== "undefined" && jaguarEntity ? +jaguarEntity.mesh.position.z.toFixed(2) : 0,
      yaw: typeof jaguarEntity !== "undefined" && jaguarEntity ? +jaguarEntity.mesh.rotation.y.toFixed(2) : 0,
    },
    alligator:
      typeof alligatorEntity !== "undefined" && alligatorEntity
        ? {
            alive: !!alligatorEntity.alive,
            defeated: !!state.alligatorDefeated,
            hp: Math.round(alligatorEntity.hp),
            maxHp: alligatorEntity.maxHp,
            x: +alligatorEntity.mesh.position.x.toFixed(2),
            y: +alligatorEntity.mesh.position.y.toFixed(2),
            z: +alligatorEntity.mesh.position.z.toFixed(2),
            yaw: +alligatorEntity.mesh.rotation.y.toFixed(2),
          }
        : null,
    filipe:
      typeof filipeEntity !== "undefined" && filipeEntity
        ? {
            bossMode: !!filipeEntity.bossMode,
            hp: Math.round(filipeEntity.hp || 0),
            maxHp: filipeEntity.maxHp || 500,
            kickCount: filipeEntity.kickCount || 0,
            x: +filipeEntity.mesh.position.x.toFixed(2),
            y: +filipeEntity.mesh.position.y.toFixed(2),
            z: +filipeEntity.mesh.position.z.toFixed(2),
            yaw: +filipeEntity.mesh.rotation.y.toFixed(2),
          }
        : null,
    marcelo:
      typeof marceloFightEntity !== "undefined" && marceloFightEntity
        ? {
            active: !!marceloFightEntity.active,
            hp: Math.round(marceloFightEntity.hp || 0),
            maxHp: marceloFightEntity.maxHp || 750,
            phase: marceloFightEntity.phase || "idle",
            x: +marceloFightEntity.mesh.position.x.toFixed(2),
            y: +marceloFightEntity.mesh.position.y.toFixed(2),
            z: +marceloFightEntity.mesh.position.z.toFixed(2),
            yaw: +marceloFightEntity.mesh.rotation.y.toFixed(2),
          }
        : null,
    lab15Fire: state.lab15Fire
      ? {
          active: !!state.lab15Fire.active,
          intensity: Math.round(state.lab15Fire.intensity || 0),
          spots: typeof lab15FireSpots !== "undefined" ? lab15FireSpots.map((s) => Math.round(s.hp)) : [],
        }
      : null,
  };
  onlineState.channel.send({ type: "broadcast", event: "world_state", payload });
}

function applyHostWorldState(ws) {
  if (!isOnlineClient() || !ws) return;

  if (ws.jaguar && state.jaguar) {
    state.jaguar.active = !!ws.jaguar.active;
    state.jaguarDefeated = !!ws.jaguar.defeated;
    state.jaguar.hp = ws.jaguar.hp;
    state.jaguar.maxHp = ws.jaguar.maxHp || 220;
    onlineState.remoteBossTargets.jaguar = ws.jaguar;
    if (typeof jaguarEntity !== "undefined" && jaguarEntity) {
      jaguarEntity.mesh.visible = state.location === "yard" && (state.jaguar.active || state.jaguarDefeated);
    }
  }
  if (ws.alligator && typeof alligatorEntity !== "undefined" && alligatorEntity) {
    alligatorEntity.alive = !!ws.alligator.alive;
    state.alligatorDefeated = !!ws.alligator.defeated;
    alligatorEntity.hp = ws.alligator.hp;
    alligatorEntity.maxHp = ws.alligator.maxHp || alligatorEntity.maxHp;
    onlineState.remoteBossTargets.alligator = ws.alligator;
    alligatorEntity.mesh.visible = state.location === "yard" && (alligatorEntity.alive || state.alligatorDefeated);
  }
  if (ws.filipe && typeof filipeEntity !== "undefined" && filipeEntity) {
    const becameBoss = !filipeEntity.bossMode && !!ws.filipe.bossMode;
    filipeEntity.bossMode = !!ws.filipe.bossMode;
    filipeEntity.hp = ws.filipe.hp;
    filipeEntity.maxHp = ws.filipe.maxHp || 500;
    filipeEntity.kickCount = ws.filipe.kickCount || 0;
    onlineState.remoteBossTargets.filipe = ws.filipe;
    if (becameBoss && typeof updateFilipeRageVisuals === "function") {
      updateFilipeRageVisuals();
      if (state.location === "etec") showDayBanner("🔥😡 FILIPE FICOU PUTASSO NA SALA CO-OP!");
    }
  }
  if (ws.marcelo && typeof marceloFightEntity !== "undefined" && marceloFightEntity) {
    marceloFightEntity.active = !!ws.marcelo.active;
    marceloFightEntity.hp = ws.marcelo.hp;
    marceloFightEntity.phase = ws.marcelo.phase || "idle";
    marceloFightEntity.mesh.visible = state.location === "etec" && marceloFightEntity.active;
    onlineState.remoteBossTargets.marcelo = ws.marcelo;
  }
  if (ws.lab15Fire && state.lab15Fire) {
    const wasActive = state.lab15Fire.active;
    state.lab15Fire.active = !!ws.lab15Fire.active;
    state.lab15Fire.intensity = ws.lab15Fire.intensity || 0;
    if (typeof lab15FireGroup !== "undefined" && lab15FireGroup) lab15FireGroup.visible = state.lab15Fire.active;
    if (Array.isArray(ws.lab15Fire.spots) && typeof lab15FireSpots !== "undefined") {
      ws.lab15Fire.spots.forEach((hp, i) => {
        const sp = lab15FireSpots[i];
        if (!sp) return;
        sp.hp = hp;
        sp.group.visible = state.lab15Fire.active && hp > 0;
        if (hp > 0) sp.group.scale.setScalar(0.36 + (hp / sp.maxHp) * 0.64);
      });
    }
    if (!wasActive && state.lab15Fire.active && state.location === "etec_inside") {
      showToast("🔥", "INCÊNDIO CO-OP NO LAB. 15!", "Pegue um extintor no corredor e ajude a turma!");
    }
  }
  if (typeof updateHUD === "function") updateHUD();
}

// ============================================================================
// CONEXÃO REALTIME (PRESENCE + BROADCAST)
// ============================================================================
async function connectOnlineRoom(roomName) {
  const sb = getSupabaseClient();
  if (!sb || !onlineState.user) return;
  await disconnectOnlineRoom();

  const cleanRoom = sanitizeRoomName(roomName);
  onlineState.room = cleanRoom;
  onlineState.joinedAt = Date.now();
  onlineState.presenceMap = {};

  const myUid = onlineState.user.id;
  const channel = sb.channel(cleanRoom, {
    config: { presence: { key: myUid }, broadcast: { self: false } },
  });

  channel.on("presence", { event: "sync" }, () => {
    const pState = channel.presenceState();
    const nextMap = {};
    Object.keys(pState).forEach((uid) => {
      const meta = (pState[uid] && pState[uid][0]) || {};
      nextMap[uid] = { username: meta.username || "Amigo", joinedAt: meta.joinedAt || Date.now() };
    });
    onlineState.presenceMap = nextMap;
    Object.keys(onlineState.remotes).forEach((uid) => {
      if (!nextMap[uid]) removeRemoteAvatar(uid);
    });
    recomputeRoomHost();
    renderOnlineModalContent();
  });

  channel.on("presence", { event: "join" }, ({ key, newPresences }) => {
    if (key === myUid) return;
    const meta = (newPresences && newPresences[0]) || {};
    appendOnlineChatMessage("Sistema", `${meta.username || "Um amigo"} entrou na sala ${cleanRoom}.`, true);
    if (isOnlineHost()) broadcastHostWorldState();
  });

  channel.on("presence", { event: "leave" }, ({ key, leftPresences }) => {
    if (key === myUid) return;
    const meta = (leftPresences && leftPresences[0]) || {};
    removeRemoteAvatar(key);
    appendOnlineChatMessage("Sistema", `${meta.username || "Um amigo"} saiu da sala.`, true);
  });

  channel.on("broadcast", { event: "move" }, ({ payload }) => updateRemotePlayerTarget(payload));
  channel.on("broadcast", { event: "action" }, ({ payload }) => handleRemoteAction(payload));
  channel.on("broadcast", { event: "world_state" }, ({ payload }) => applyHostWorldState(payload));
  channel.on("broadcast", { event: "hit_boss" }, ({ payload }) => handleHostBossHit(payload));

  onlineState.channel = channel;
  channel.subscribe(async (status) => {
    if (status === "SUBSCRIBED") {
      await channel.track({ username: onlineState.username || "Macho", joinedAt: onlineState.joinedAt });
      appendOnlineChatMessage("Sistema", `Conectado na sala "${cleanRoom}"! Use / para chat ou entre na Arena PvP!`, true);
      updateOnlineHudBadge();
    }
  });
}

async function disconnectOnlineRoom() {
  if (onlineState.channel) {
    try {
      const sb = getSupabaseClient();
      if (sb) await sb.removeChannel(onlineState.channel);
      else await onlineState.channel.unsubscribe();
    } catch (_) {}
    onlineState.channel = null;
  }
  onlineState.presenceMap = {};
  clearAllRemoteAvatars();
  updateOnlineHudBadge();
}

// ============================================================================
// LOOP POR FRAME: ENVIO 12.5 Hz (80ms) + LERP + HOST WORLD SYNC (150ms)
// ============================================================================
function lerpAngleShortest(current, target, alpha) {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

function getLocalMountType() {
  if (state.ridingJaguar) return "jaguar";
  if (state.ridingHorse) return "horse";
  if (state.ridingAlligator) return "alligator";
  return "none";
}

function updateOnlineMultiplayer(dt) {
  if (onlineState.pvpRespawnInvuln > 0) {
    onlineState.pvpRespawnInvuln = Math.max(0, onlineState.pvpRespawnInvuln - dt);
  }
  if (!isOnlineMode()) return;

  if (onlineState.channel && state.mode !== "start") {
    onlineState.moveAccum += dt;
    onlineState.heartbeatAccum += dt;
    if (onlineState.moveAccum >= 0.08) {
      onlineState.moveAccum = 0;
      const held = typeof getHeldItem === "function" ? getHeldItem() : null;
      const heldId = held ? held.id : "";
      const mount = getLocalMountType();
      const spraying = (state.extinguisherSprayTimer || 0) > 0;
      const px = +player.pos.x.toFixed(2);
      const py = +(player.pos.y + (player.jumpOffset || 0)).toFixed(2);
      const pz = +player.pos.z.toFixed(2);
      const yaw = +player.facingYaw.toFixed(2);
      const hp = Math.round(state.playerHp || 100);
      const maxHp = Math.round(state.maxHp || 100);
      const a = state.armor || {};
      const sig = `${state.location}|${px}|${py}|${pz}|${yaw}|${heldId}|${mount}|${spraying ? 1 : 0}|${state.activeTitle}|${state.machoSkin}|${a.head || ""}|${a.chest || ""}|${a.legs || ""}|${a.boots || ""}|${state.isCrazy ? 1 : 0}|${state.isLambiHomem ? 1 : 0}|${hp}|${maxHp}`;

      if (sig !== onlineState.lastSentSig || onlineState.heartbeatAccum >= 2.0) {
        onlineState.lastSentSig = sig;
        onlineState.heartbeatAccum = 0;
        onlineState.channel.send({
          type: "broadcast",
          event: "move",
          payload: {
            uid: onlineState.user.id,
            name: onlineState.username || "Macho",
            loc: state.location,
            x: px,
            y: py,
            z: pz,
            yaw,
            heldId,
            armor: { head: a.head || null, chest: a.chest || null, legs: a.legs || null, boots: a.boots || null },
            mount,
            spraying,
            activeTitle: state.activeTitle,
            machoSkin: state.machoSkin,
            isCrazy: !!state.isCrazy,
            isLambiHomem: !!state.isLambiHomem,
            hp,
            maxHp,
          },
        });
      }
    }

    if (isOnlineHost()) {
      onlineState.worldBroadcastAccum += dt;
      if (onlineState.worldBroadcastAccum >= 0.15) {
        onlineState.worldBroadcastAccum = 0;
        broadcastHostWorldState();
      }
    }
  }

  const lerpAlpha = Math.min(1, 12 * dt);
  Object.values(onlineState.remotes).forEach((remote) => {
    const sameMap = remote.loc === state.location;
    remote.root.visible = sameMap;
    if (!sameMap) return;

    const prevX = remote.root.position.x;
    const prevZ = remote.root.position.z;
    remote.root.position.lerp(remote.targetPos, lerpAlpha);
    remote.root.rotation.y = lerpAngleShortest(remote.root.rotation.y, remote.targetYaw, lerpAlpha);

    const moved = Math.hypot(remote.root.position.x - prevX, remote.root.position.z - prevZ);
    const u = remote.model && remote.model.userData;
    if (u && u.leftLeg && u.rightLeg) {
      if (moved > 0.008 && remote.mount === "none") {
        remote.walkPhase += dt * 11;
        const swing = Math.sin(remote.walkPhase) * 0.65;
        u.leftLeg.rotation.x = swing;
        u.rightLeg.rotation.x = -swing;
        if (u.leftArm) u.leftArm.rotation.x = -swing * 0.6;
        if (u.rightArm) u.rightArm.rotation.x = swing * 0.6;
      } else {
        u.leftLeg.rotation.x = THREE.MathUtils.lerp(u.leftLeg.rotation.x, 0, lerpAlpha);
        u.rightLeg.rotation.x = THREE.MathUtils.lerp(u.rightLeg.rotation.x, 0, lerpAlpha);
        if (u.leftArm) u.leftArm.rotation.x = THREE.MathUtils.lerp(u.leftArm.rotation.x, 0, lerpAlpha);
        if (u.rightArm) u.rightArm.rotation.x = THREE.MathUtils.lerp(u.rightArm.rotation.x, 0, lerpAlpha);
      }
    }

    if (remote.spraying && typeof spawnExtinguisherFoamStream === "function") {
      remote.sprayAccum += dt;
      if (remote.sprayAccum >= 0.14) {
        remote.sprayAccum = 0;
        const fx = Math.sin(remote.root.rotation.y);
        const fz = Math.cos(remote.root.rotation.y);
        const origin = new THREE.Vector3(remote.root.position.x + fx * 0.75, remote.root.position.y + 1.32, remote.root.position.z + fz * 0.75);
        spawnExtinguisherFoamStream(origin, fx, -0.05, fz);
      }
    }

    if (remote.chatSprite) {
      remote.chatTimer -= dt;
      if (remote.chatTimer <= 0) {
        if (remote.chatSprite.parent) remote.chatSprite.parent.remove(remote.chatSprite);
        remote.chatSprite = null;
      }
    }
  });

  if (isOnlineClient()) {
    const bt = onlineState.remoteBossTargets;
    const bAlpha = Math.min(1, 10 * dt);
    if (bt.jaguar && state.location === "yard" && typeof jaguarEntity !== "undefined" && jaguarEntity && state.jaguar.active) {
      jaguarEntity.mesh.position.x = THREE.MathUtils.lerp(jaguarEntity.mesh.position.x, bt.jaguar.x, bAlpha);
      jaguarEntity.mesh.position.y = THREE.MathUtils.lerp(jaguarEntity.mesh.position.y, bt.jaguar.y, bAlpha);
      jaguarEntity.mesh.position.z = THREE.MathUtils.lerp(jaguarEntity.mesh.position.z, bt.jaguar.z, bAlpha);
      jaguarEntity.mesh.rotation.y = lerpAngleShortest(jaguarEntity.mesh.rotation.y, bt.jaguar.yaw, bAlpha);
    }
    if (bt.alligator && state.location === "yard" && typeof alligatorEntity !== "undefined" && alligatorEntity && alligatorEntity.alive) {
      alligatorEntity.mesh.position.x = THREE.MathUtils.lerp(alligatorEntity.mesh.position.x, bt.alligator.x, bAlpha);
      alligatorEntity.mesh.position.y = THREE.MathUtils.lerp(alligatorEntity.mesh.position.y, bt.alligator.y, bAlpha);
      alligatorEntity.mesh.position.z = THREE.MathUtils.lerp(alligatorEntity.mesh.position.z, bt.alligator.z, bAlpha);
      alligatorEntity.mesh.rotation.y = lerpAngleShortest(alligatorEntity.mesh.rotation.y, bt.alligator.yaw, bAlpha);
    }
    if (bt.filipe && state.location === "etec" && typeof filipeEntity !== "undefined" && filipeEntity && filipeEntity.bossMode) {
      filipeEntity.mesh.position.x = THREE.MathUtils.lerp(filipeEntity.mesh.position.x, bt.filipe.x, bAlpha);
      filipeEntity.mesh.position.y = THREE.MathUtils.lerp(filipeEntity.mesh.position.y, bt.filipe.y, bAlpha);
      filipeEntity.mesh.position.z = THREE.MathUtils.lerp(filipeEntity.mesh.position.z, bt.filipe.z, bAlpha);
      filipeEntity.mesh.rotation.y = lerpAngleShortest(filipeEntity.mesh.rotation.y, bt.filipe.yaw, bAlpha);
    }
    if (bt.marcelo && state.location === "etec" && typeof marceloFightEntity !== "undefined" && marceloFightEntity && marceloFightEntity.active) {
      marceloFightEntity.mesh.position.x = THREE.MathUtils.lerp(marceloFightEntity.mesh.position.x, bt.marcelo.x, bAlpha);
      marceloFightEntity.mesh.position.y = THREE.MathUtils.lerp(marceloFightEntity.mesh.position.y, bt.marcelo.y, bAlpha);
      marceloFightEntity.mesh.position.z = THREE.MathUtils.lerp(marceloFightEntity.mesh.position.z, bt.marcelo.z, bAlpha);
      marceloFightEntity.mesh.rotation.y = lerpAngleShortest(marceloFightEntity.mesh.rotation.y, bt.marcelo.yaw, bAlpha);
    }
  }
}

// ============================================================================
// UI DE LOGIN, MODAL ONLINE, ARENA PVP & RANKING DE KILLS
// ============================================================================
function updateOnlineHudBadge() {
  const btn = document.getElementById("onlineHudBtn");
  const lbl = document.getElementById("onlineHudLabel");
  if (!btn || !lbl) return;
  if (isOnlineMode()) {
    const count = Math.max(1, Object.keys(onlineState.presenceMap).length);
    if (state.location === "pvp_arena") {
      lbl.textContent = `⚔️ PvP (${count})`;
    } else {
      lbl.textContent = `${onlineState.isHost ? "👑 " : ""}Online (${count})`;
    }
    btn.classList.add("online-active");
  } else {
    lbl.textContent = "Offline";
    btn.classList.remove("online-active");
  }
}

async function renderOnlineModalContent() {
  const statusEl = document.getElementById("onlineModalStatus");
  const playersEl = document.getElementById("onlinePlayersList");
  const rankingEl = document.getElementById("onlineRankingList");
  const roomInput = document.getElementById("onlineRoomSwitchInput");
  const loginSwitchBtn = document.getElementById("onlineOpenAuthBtn");
  const logoutBtn = document.getElementById("onlineLogoutBtn");
  const pvpBtn = document.getElementById("onlinePvpArenaBtn");
  const pvpStatsEl = document.getElementById("onlineMyPvpStats");
  if (!statusEl) return;

  if (roomInput && document.activeElement !== roomInput) {
    roomInput.value = onlineState.room;
  }

  if (pvpBtn) {
    if (state.location === "pvp_arena") {
      pvpBtn.textContent = "🏡 Sair da Arena PvP (Voltar p/ Sítio)";
      pvpBtn.classList.remove("pvp-cta-btn");
    } else {
      pvpBtn.textContent = "⚔️ Ir para a Arena PvP (+R$ 250 / Kill)";
      pvpBtn.classList.add("pvp-cta-btn");
    }
  }

  if (isOnlineMode()) {
    const count = Math.max(1, Object.keys(onlineState.presenceMap).length);
    statusEl.innerHTML = `Logado como <strong>${onlineState.username}</strong> • Sala <strong>${onlineState.room}</strong> • ${count} jogador(es) • ${onlineState.isHost ? "<strong>👑 Host da Sala</strong>" : "Conectado ao Host"}`;
    if (pvpStatsEl) {
      pvpStatsEl.classList.remove("hidden");
      pvpStatsEl.innerHTML = `<span>⚔️ Suas Kills: <strong>${onlineState.pvpKills}</strong></span><span>💀 Mortes: <strong>${onlineState.pvpDeaths}</strong></span><span>💰 Prêmios: <strong>${formatBRL(onlineState.pvpPrizeMoney)}</strong></span>`;
    }
    if (loginSwitchBtn) loginSwitchBtn.classList.add("hidden");
    if (logoutBtn) logoutBtn.classList.remove("hidden");

    if (playersEl) {
      const items = Object.entries(onlineState.presenceMap).map(([uid, info]) => {
        const isMe = uid === onlineState.user.id;
        const isH = uid === onlineState.hostUserId;
        const loc = isMe ? state.location : (onlineState.remotes[uid] && onlineState.remotes[uid].loc) || "yard";
        const locName = (typeof LOCATION_LABELS !== "undefined" && LOCATION_LABELS[loc]) || loc;
        return `<div class="online-row"><span>${isH ? "👑 " : "👤 "}<strong>${String(info.username).replace(/[<>&"]/g, "")}</strong>${isMe ? " (Você)" : ""}</span><span class="online-loc-pill">${locName}</span></div>`;
      });
      playersEl.innerHTML = items.length ? items.join("") : `<div class="row-sub">Só você na sala por enquanto. Passe o código "${onlineState.room}" pros amigos!</div>`;
    }
  } else {
    statusEl.innerHTML = `Você está no <strong>Modo Offline</strong>. Faça login para jogar com amigos e lutar na <strong>Arena PvP</strong>!`;
    if (pvpStatsEl) pvpStatsEl.classList.add("hidden");
    if (loginSwitchBtn) loginSwitchBtn.classList.remove("hidden");
    if (logoutBtn) logoutBtn.classList.add("hidden");
    if (playersEl) playersEl.innerHTML = `<div class="row-sub">Entre no Modo Online para ver amigos na sala.</div>`;
  }

  if (rankingEl) {
    rankingEl.innerHTML = `<div class="row-sub">Carregando ranking de kills...</div>`;
    const rows = await fetchPvpRanking();
    if (!rows.length) {
      rankingEl.innerHTML = `<div class="row-sub">Nenhuma kill registrada ainda. Entre na Arena PvP e inaugure o ranking!</div>`;
    } else {
      rankingEl.innerHTML = rows
        .map((r, i) => {
          const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`;
          const name = String(r.username || "Macho").replace(/[<>&"]/g, "");
          const kills = Number(r.kills) || 0;
          const deaths = Number(r.deaths) || 0;
          const prize = typeof formatBRL === "function" ? formatBRL(Number(r.prize_money) || 0) : `R$ ${r.prize_money || 0}`;
          return `<div class="online-row rank-row ${i < 3 ? "top-rank" : ""}"><span><strong class="rank-pos">${medal}</strong> <strong>${name}</strong> <small class="rank-sub">(${deaths} 💀 • ${prize})</small></span><span class="kills-pill">⚔️ ${kills} ${kills === 1 ? "kill" : "kills"}</span></div>`;
        })
        .join("");
    }
  }
}

function openOnlineModal() {
  const modal = document.getElementById("onlineModal");
  if (!modal || state.isSleeping || state.mode === "dead") return;
  if (typeof exitFirstPersonPointerLock === "function") exitFirstPersonPointerLock();
  if (typeof clearActiveInputs === "function") clearActiveInputs();
  if (typeof closeAllModals === "function") closeAllModals();
  state.mode = "modal";
  modal.classList.remove("hidden");
  renderOnlineModalContent();
}

function closeOnlineModal() {
  const modal = document.getElementById("onlineModal");
  if (modal) modal.classList.add("hidden");
  if (state.mode === "modal") state.mode = "playing";
}

function setAuthMessage(msg, isError = false) {
  const el = document.getElementById("authMsg");
  if (!el) return;
  el.textContent = msg || "";
  el.classList.toggle("error", !!isError);
  el.classList.toggle("ok", !isError && !!msg);
}

function showAuthModal() {
  const modal = document.getElementById("authModal");
  if (!modal) return;
  modal.classList.remove("hidden");
  if (typeof startScreen !== "undefined" && startScreen) startScreen.classList.add("hidden");
}

function hideAuthModalAndShowStart() {
  const modal = document.getElementById("authModal");
  if (modal) modal.classList.add("hidden");
  if (typeof startScreen !== "undefined" && startScreen && state.mode === "start") {
    startScreen.classList.remove("hidden");
  }
}

async function finishOnlineLogin(user, preferredUsername, roomName) {
  onlineState.user = user;
  onlineState.enabled = true;
  onlineState.room = sanitizeRoomName(roomName || ONLINE_DEFAULT_ROOM);
  await loadOrInitPvpStats(user, preferredUsername);
  await connectOnlineRoom(onlineState.room);
  updateOnlineHudBadge();
  setAuthMessage("");
  if (typeof saveInfoLine !== "undefined" && saveInfoLine) {
    saveInfoLine.textContent = `🌐 Online como ${onlineState.username} (Sala: ${onlineState.room}) • Progresso salvo localmente no navegador.`;
  }
  hideAuthModalAndShowStart();
  if (typeof showToast === "function") {
    showToast("🌐", `ONLINE COMO ${onlineState.username.toUpperCase()}`, `Sala: ${onlineState.room} • Arena PvP liberada no Menu Online!`);
  }
}

async function handleAuthSubmit(mode) {
  const sb = getSupabaseClient();
  if (!sb) {
    setAuthMessage("SDK do Supabase indisponível. Use Jogar Offline.", true);
    return;
  }
  const userInp = document.getElementById("authUsernameInput");
  const emailInp = document.getElementById("authEmailInput");
  const passInp = document.getElementById("authPasswordInput");
  const roomInp = document.getElementById("authRoomInput");

  const username = String(userInp ? userInp.value : "").trim();
  const password = String(passInp ? passInp.value : "");
  const room = sanitizeRoomName(roomInp ? roomInp.value : ONLINE_DEFAULT_ROOM);
  const email = resolveAuthEmail(username, emailInp ? emailInp.value : "");

  if (!username || username.length < 2) {
    setAuthMessage("Digite um apelido com pelo menos 2 caracteres.", true);
    return;
  }
  if (!email) {
    setAuthMessage("Digite um apelido válido (letras/números) ou e-mail.", true);
    return;
  }
  if (password.length < 6) {
    setAuthMessage("A senha precisa ter pelo menos 6 caracteres.", true);
    return;
  }

  setAuthMessage(mode === "signup" ? "Criando conta..." : "Entrando...");

  try {
    if (mode === "signup") {
      const { data, error } = await sb.auth.signUp({
        email,
        password,
        options: { data: { username } },
      });
      if (error) {
        setAuthMessage(`Erro ao cadastrar: ${error.message}`, true);
        return;
      }
      if (!data.session) {
        const loginRes = await sb.auth.signInWithPassword({ email, password });
        if (loginRes.error || !loginRes.data.user) {
          setAuthMessage("Conta criada! Clique em Entrar Online.", false);
          return;
        }
        await finishOnlineLogin(loginRes.data.user, username, room);
        return;
      }
      await finishOnlineLogin(data.user, username, room);
    } else {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        setAuthMessage("Usuário/e-mail ou senha incorretos.", true);
        return;
      }
      await finishOnlineLogin(data.user, username, room);
    }
  } catch (err) {
    setAuthMessage(`Falha de conexão: ${err.message || err}`, true);
  }
}

async function logoutToOffline() {
  if (state.location === "pvp_arena") leavePvpArena();
  await disconnectOnlineRoom();
  const sb = getSupabaseClient();
  if (sb) {
    try {
      await sb.auth.signOut();
    } catch (_) {}
  }
  onlineState.enabled = false;
  onlineState.user = null;
  onlineState.username = "";
  onlineState.isHost = false;
  onlineState.hostUserId = null;
  onlineState.chatLog = [];
  renderOnlineChatFeed();
  updateOnlineHudBadge();
  closeOnlineModal();
  if (typeof showToast === "function") showToast("🚜", "MODO OFFLINE", "Você saiu da conta Online. Seu sítio local continua intacto!");
}

function bindOnlineUI() {
  const loginBtn = document.getElementById("authLoginBtn");
  const signupBtn = document.getElementById("authSignupBtn");
  const offlineBtn = document.getElementById("authOfflineBtn");
  const onlineHudBtn = document.getElementById("onlineHudBtn");
  const closeOnlineBtn = document.getElementById("closeOnlineModalBtn");
  const switchRoomBtn = document.getElementById("onlineSwitchRoomBtn");
  const openAuthBtn = document.getElementById("onlineOpenAuthBtn");
  const logoutBtn = document.getElementById("onlineLogoutBtn");
  const startOnlineSwitchBtn = document.getElementById("startOnlineSwitchBtn");
  const pvpArenaBtn = document.getElementById("onlinePvpArenaBtn");

  if (loginBtn) loginBtn.addEventListener("click", () => handleAuthSubmit("login"));
  if (signupBtn) signupBtn.addEventListener("click", () => handleAuthSubmit("signup"));
  if (offlineBtn) {
    offlineBtn.addEventListener("click", () => {
      onlineState.enabled = false;
      updateOnlineHudBadge();
      hideAuthModalAndShowStart();
    });
  }
  if (startOnlineSwitchBtn) startOnlineSwitchBtn.addEventListener("click", showAuthModal);
  if (onlineHudBtn) onlineHudBtn.addEventListener("click", openOnlineModal);
  if (closeOnlineBtn) closeOnlineBtn.addEventListener("click", closeOnlineModal);
  if (pvpArenaBtn) {
    pvpArenaBtn.addEventListener("click", () => {
      if (state.location === "pvp_arena") leavePvpArena();
      else enterPvpArena();
    });
  }
  if (switchRoomBtn) {
    switchRoomBtn.addEventListener("click", async () => {
      const inp = document.getElementById("onlineRoomSwitchInput");
      if (!isOnlineMode()) {
        showToast("🌐", "FAÇA LOGIN", "Entre no Modo Online para trocar de sala!");
        return;
      }
      await connectOnlineRoom(inp ? inp.value : ONLINE_DEFAULT_ROOM);
      renderOnlineModalContent();
      showToast("📡", "SALA ALTERADA", `Você entrou na sala: ${onlineState.room}`);
    });
  }
  if (openAuthBtn) {
    openAuthBtn.addEventListener("click", () => {
      closeOnlineModal();
      state.mode = "start";
      if (typeof hud !== "undefined" && hud) hud.classList.add("hidden");
      showAuthModal();
    });
  }
  if (logoutBtn) logoutBtn.addEventListener("click", logoutToOffline);
}

async function initOnlineSystem() {
  bindOnlineUI();
  updateOnlineHudBadge();

  const sb = getSupabaseClient();
  if (!sb) {
    hideAuthModalAndShowStart();
    return;
  }

  try {
    const { data } = await sb.auth.getSession();
    if (data && data.session && data.session.user) {
      await finishOnlineLogin(data.session.user, "", ONLINE_DEFAULT_ROOM);
      return;
    }
  } catch (err) {
    console.warn("[Online] Sessão não restaurada:", err);
  }

  showAuthModal();
}
