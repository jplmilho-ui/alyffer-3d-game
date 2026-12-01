// ============================================================================
// MODO ONLINE, LOGIN, SAVE NA NUVEM E MULTIPLAYER REALTIME (SUPABASE)
// Etapa A: Login, Save na Nuvem c/ debounce, Presença, Movimento 10-15Hz, Visuais e Chat
// Etapa B: Co-op Compartilhado (Host da Sala p/ Onça, Jacaré, Filipe Boss, Marcelo e Incêndio Lab 15)
// ============================================================================

const SUPABASE_URL = "https://uffjhezaouqaxkwyvkxt.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_MC9yRewJ6t_28hUVjAq6oQ_0NDeM2Yr";
const ONLINE_DEFAULT_ROOM = "sala-pau-arcado";
const ONLINE_ADMIN_EMAILS = ["jplmilho@gmail.com"];
const ONLINE_ADMIN_USER_IDS = [];

let sbClient = null;
const onlineState = {
  enabled: false, // true = logado no Modo Online; false = Modo Offline
  connecting: false,
  user: null,
  username: "",
  room: ONLINE_DEFAULT_ROOM,
  joinedAt: Date.now(),
  isHost: false,
  hostUserId: null,
  channel: null,
  presenceMap: {}, // userId -> { username, joinedAt }
  remotes: {}, // userId -> remote avatar entity
  chatLog: [],
  moveAccum: 0,
  heartbeatAccum: 0,
  lastSentSig: "",
  worldBroadcastAccum: 0,
  cloudSaveTimer: null,
  cloudSavePendingData: null,
  cloudSaveInFlight: false,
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
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
      realtime: {
        params: { eventsPerSecond: 20 },
      },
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
  if (!isOnlineMode() || !onlineState.user) return true; // offline permite comandos livres
  const uid = onlineState.user.id || "";
  const email = String(onlineState.user.email || "").toLowerCase();
  return ONLINE_ADMIN_USER_IDS.includes(uid) || ONLINE_ADMIN_EMAILS.includes(email);
}

function getActiveStorageKey() {
  if (isOnlineMode() && onlineState.user && onlineState.user.id) {
    return `${STORAGE_KEY}_online_${onlineState.user.id}`;
  }
  return STORAGE_KEY;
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
// SAVE NA NUVEM (SUPABASE POSTGRESQL + DEBOUNCE 6s)
// ============================================================================
function scheduleCloudSave(data) {
  if (!isOnlineMode() || !data) return;
  onlineState.cloudSavePendingData = data;
  if (onlineState.cloudSaveTimer) return;
  onlineState.cloudSaveTimer = setTimeout(() => {
    onlineState.cloudSaveTimer = null;
    flushCloudSave();
  }, 6000);
}

async function flushCloudSave(explicitData = null) {
  if (!isOnlineMode() || !onlineState.user) return;
  const sb = getSupabaseClient();
  if (!sb) return;
  if (explicitData) onlineState.cloudSavePendingData = explicitData;
  const payload = onlineState.cloudSavePendingData || (typeof buildSavePayload === "function" ? buildSavePayload() : null);
  if (!payload || onlineState.cloudSaveInFlight) return;

  if (onlineState.cloudSaveTimer) {
    clearTimeout(onlineState.cloudSaveTimer);
    onlineState.cloudSaveTimer = null;
  }
  onlineState.cloudSavePendingData = null;
  onlineState.cloudSaveInFlight = true;
  try {
    const row = {
      user_id: onlineState.user.id,
      username: onlineState.username || normalizeUsernameToSlug(onlineState.user.email?.split("@")[0]) || "Macho",
      money: Number(payload.money) || 40,
      reputation: Math.floor(Number(payload.reputation) || 1),
      save_data: payload,
      updated_at: new Date().toISOString(),
    };
    const { error } = await sb.from("player_saves").upsert(row, { onConflict: "user_id" });
    if (error) {
      console.warn("[Online] Cloud save error:", error.message);
    }
  } catch (err) {
    console.warn("[Online] Cloud save exception:", err);
  } finally {
    onlineState.cloudSaveInFlight = false;
    if (onlineState.cloudSavePendingData) {
      scheduleCloudSave(onlineState.cloudSavePendingData);
    }
  }
}

async function loadCloudSaveForUser(user, preferredUsername = "") {
  const sb = getSupabaseClient();
  if (!sb || !user) return false;

  const fallbackName =
    String(preferredUsername || "").trim() ||
    (user.user_metadata && user.user_metadata.username) ||
    (user.email ? user.email.split("@")[0] : "Macho");

  const { data, error } = await sb
    .from("player_saves")
    .select("username, money, reputation, save_data")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    console.warn("[Online] Erro ao buscar save na nuvem:", error.message);
  }

  onlineState.username = (data && data.username) || fallbackName;

  const cloudData = data && data.save_data && typeof data.save_data === "object" && Object.keys(data.save_data).length > 0 ? data.save_data : null;

  if (cloudData && typeof applySaveData === "function") {
    if (typeof resetToNewFarm === "function") resetToNewFarm(true);
    applySaveData(cloudData);
    state.location = "yard";
    player.pos.set(0, 0, -11.5);
    player.facingYaw = 0;
    if (typeof setActiveSceneVisibility === "function") setActiveSceneVisibility();
    if (typeof syncUnlockedPlots === "function") syncUnlockedPlots();
    state.water = typeof getMaxWater === "function" ? getMaxWater() : 8;
    if (typeof rollDailyMarket === "function") rollDailyMarket();
    if (typeof generateCityOrders === "function") generateCityOrders();
    if (typeof updateHUD === "function") updateHUD();
    try {
      localStorage.setItem(getActiveStorageKey(), JSON.stringify(cloudData));
    } catch (_) {}
    if (typeof resetSaveBtn !== "undefined" && resetSaveBtn) resetSaveBtn.classList.remove("hidden");
    if (typeof saveInfoLine !== "undefined" && saveInfoLine) {
      saveInfoLine.textContent = `☁️ Online (${onlineState.username}): Dia ${state.day} • Caixa ${formatBRL(state.money)} • Sala: ${onlineState.room}`;
    }
    if (typeof startBtn !== "undefined" && startBtn) startBtn.textContent = "Entrar Online no Sítio";
    return true;
  }

  // Novo save limpo para o Modo Online (economia separada do offline!)
  if (typeof resetToNewFarm === "function") resetToNewFarm(true);
  if (typeof saveGame === "function") saveGame();
  await flushCloudSave(typeof buildSavePayload === "function" ? buildSavePayload() : null);
  if (typeof saveInfoLine !== "undefined" && saveInfoLine) {
    saveInfoLine.textContent = `☁️ Nova conta Online (${onlineState.username}) • Sala: ${onlineState.room}`;
  }
  if (typeof startBtn !== "undefined" && startBtn) startBtn.textContent = "Ir Online para o Quintal";
  return false;
}

// ============================================================================
// AVATARES REMOTOS (CLONE DO MACHO + PLAQUINHA + INTERPOLAÇÃO + VISUAIS)
// ============================================================================
function createRemoteNameSprite(username, title, isHost) {
  const c = document.createElement("canvas");
  c.width = 320;
  c.height = 88;
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, c.width, c.height);

  ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
  ctx.strokeStyle = isHost ? "#facc15" : "#4ade80";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(10, 8, 300, 72, 16);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 26px Inter, sans-serif";
  const prefix = isHost ? "👑 " : "";
  ctx.fillText((prefix + username).slice(0, 20), 160, 40);

  ctx.fillStyle = isHost ? "#fde047" : "#86efac";
  ctx.font = "600 18px Inter, sans-serif";
  ctx.fillText(String(title || "Estudante ETEC").slice(0, 24), 160, 67);

  const tex = new THREE.CanvasTexture(c);
  if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.35, 0.65, 1);
  sprite.position.set(0, 3.35, 0);
  sprite.renderOrder = 20;
  return { sprite, canvas: c, tex };
}

function updateRemoteNameSprite(remote) {
  if (!remote || !remote.nameTag) return;
  const isHost = remote.userId === onlineState.hostUserId;
  const sig = `${remote.username}|${remote.activeTitle}|${isHost ? 1 : 0}`;
  if (remote._nameSig === sig) return;
  remote._nameSig = sig;
  const { canvas: c, tex } = remote.nameTag;
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, c.width, c.height);

  ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
  ctx.strokeStyle = isHost ? "#facc15" : "#4ade80";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(10, 8, 300, 72, 16);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 26px Inter, sans-serif";
  const prefix = isHost ? "👑 " : "";
  ctx.fillText((prefix + remote.username).slice(0, 20), 160, 40);

  ctx.fillStyle = isHost ? "#fde047" : "#86efac";
  ctx.font = "600 18px Inter, sans-serif";
  ctx.fillText(String(remote.activeTitle || "Estudante ETEC").slice(0, 24), 160, 67);
  tex.needsUpdate = true;
}

function createRemoteChatSprite(text) {
  const c = document.createElement("canvas");
  c.width = 420;
  c.height = 84;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(8, 8, 404, 68, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 22px Inter, sans-serif";
  ctx.textAlign = "center";
  const clean = String(text || "").slice(0, 32);
  ctx.fillText(clean, 210, 50);
  const tex = new THREE.CanvasTexture(c);
  if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sprite.scale.set(3.2, 0.65, 1);
  sprite.position.set(0, 4.15, 0);
  sprite.renderOrder = 25;
  return sprite;
}

function createRemoteMountRig() {
  const mountRoot = new THREE.Group();

  // Mini visual da Onça Domada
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

  // Mini visual do Cavalo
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

  // Mini visual do Jacaré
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

  // 1. Skin do Macho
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

  // 2. Armadura 3D (mesmas cores/tiers do jogador local!)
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

  // 3. Item segurado na mão (reaproveita updateGenericHeldItemRig / canGroup / hoeGroup!)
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

  // 4. Coringando / Lambi Homem
  if (u.normalFaceGroup) u.normalFaceGroup.visible = !remote.isCrazy && !remote.isLambiHomem;
  if (u.crazyFaceGroup) u.crazyFaceGroup.visible = !!remote.isCrazy && !remote.isLambiHomem;
  if (u.lambiEyeGroup) u.lambiEyeGroup.visible = !!remote.isLambiHomem;
  if (u.lambiTongueGroup) u.lambiTongueGroup.visible = !!remote.isLambiHomem;
  if (u.bareChestGroup) u.bareChestGroup.visible = !!remote.isLambiHomem;

  // 5. Montarias (Onça / Cavalo / Jacaré)
  const m = remote.mount || "none";
  if (remote.mountRig && remote.mountRig.userData) {
    remote.mountRig.userData.jag.visible = m === "jaguar";
    remote.mountRig.userData.horse.visible = m === "horse";
    remote.mountRig.userData.gator.visible = m === "alligator";
  }
  const rideY = m === "horse" ? 0.92 : m === "jaguar" ? 0.42 : m === "alligator" ? 0.28 : 0;
  remote.model.position.y = rideY;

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
  remote.lastSeenMs = performance.now();

  applyRemoteVisuals(remote);
}

// ============================================================================
// CHAT & AÇÕES PONTUAIS (TIRO, BOMBA, EXTINTOR)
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
      if (sp.hp <= 0) {
        sp.group.visible = false;
      } else {
        const sc = 0.36 + (sp.hp / sp.maxHp) * 0.64;
        sp.group.scale.setScalar(sc);
      }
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
  onlineState.channel.send({
    type: "broadcast",
    event: "world_state",
    payload,
  });
}

function applyHostWorldState(ws) {
  if (!isOnlineClient() || !ws) return;

  // Onça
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

  // Jacaré
  if (ws.alligator && typeof alligatorEntity !== "undefined" && alligatorEntity) {
    alligatorEntity.alive = !!ws.alligator.alive;
    state.alligatorDefeated = !!ws.alligator.defeated;
    alligatorEntity.hp = ws.alligator.hp;
    alligatorEntity.maxHp = ws.alligator.maxHp || alligatorEntity.maxHp;
    onlineState.remoteBossTargets.alligator = ws.alligator;
    alligatorEntity.mesh.visible = state.location === "yard" && (alligatorEntity.alive || state.alligatorDefeated);
  }

  // Filipe Boss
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

  // Marcelo Boss
  if (ws.marcelo && typeof marceloFightEntity !== "undefined" && marceloFightEntity) {
    marceloFightEntity.active = !!ws.marcelo.active;
    marceloFightEntity.hp = ws.marcelo.hp;
    marceloFightEntity.phase = ws.marcelo.phase || "idle";
    marceloFightEntity.mesh.visible = state.location === "etec" && marceloFightEntity.active;
    onlineState.remoteBossTargets.marcelo = ws.marcelo;
  }

  // Incêndio do Lab 15
  if (ws.lab15Fire && state.lab15Fire) {
    const wasActive = state.lab15Fire.active;
    state.lab15Fire.active = !!ws.lab15Fire.active;
    state.lab15Fire.intensity = ws.lab15Fire.intensity || 0;
    if (typeof lab15FireGroup !== "undefined" && lab15FireGroup) {
      lab15FireGroup.visible = state.lab15Fire.active;
    }
    if (Array.isArray(ws.lab15Fire.spots) && typeof lab15FireSpots !== "undefined") {
      ws.lab15Fire.spots.forEach((hp, i) => {
        const sp = lab15FireSpots[i];
        if (!sp) return;
        sp.hp = hp;
        sp.group.visible = state.lab15Fire.active && hp > 0;
        if (hp > 0) {
          const sc = 0.36 + (hp / sp.maxHp) * 0.64;
          sp.group.scale.setScalar(sc);
        }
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
    config: {
      presence: { key: myUid },
      broadcast: { self: false },
    },
  });

  channel.on("presence", { event: "sync" }, () => {
    const pState = channel.presenceState();
    const nextMap = {};
    Object.keys(pState).forEach((uid) => {
      const meta = (pState[uid] && pState[uid][0]) || {};
      nextMap[uid] = {
        username: meta.username || "Amigo",
        joinedAt: meta.joinedAt || Date.now(),
      };
    });
    onlineState.presenceMap = nextMap;

    // Remove avatares de quem saiu da sala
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

  channel.on("broadcast", { event: "move" }, ({ payload }) => {
    updateRemotePlayerTarget(payload);
  });

  channel.on("broadcast", { event: "action" }, ({ payload }) => {
    handleRemoteAction(payload);
  });

  channel.on("broadcast", { event: "world_state" }, ({ payload }) => {
    applyHostWorldState(payload);
  });

  channel.on("broadcast", { event: "hit_boss" }, ({ payload }) => {
    handleHostBossHit(payload);
  });

  onlineState.channel = channel;
  channel.subscribe(async (status) => {
    if (status === "SUBSCRIBED") {
      await channel.track({
        username: onlineState.username || "Macho",
        joinedAt: onlineState.joinedAt,
      });
      appendOnlineChatMessage("Sistema", `Conectado na sala "${cleanRoom}"! Use / para conversar.`, true);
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
// LOOP POR FRAME: ENVIO 10-15 Hz (80ms) + LERP SUAVE + HOST WORLD SYNC (150ms)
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
  if (!isOnlineMode()) return;

  // 1. Envio controlado a 12.5 Hz (a cada 80ms) apenas quando mudou ou heartbeat 2s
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
      const a = state.armor || {};
      const sig = `${state.location}|${px}|${py}|${pz}|${yaw}|${heldId}|${mount}|${spraying ? 1 : 0}|${state.activeTitle}|${state.machoSkin}|${a.head || ""}|${a.chest || ""}|${a.legs || ""}|${a.boots || ""}|${state.isCrazy ? 1 : 0}|${state.isLambiHomem ? 1 : 0}`;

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
          },
        });
      }
    }

    // 2. Etapa B: Host retransmite estado dos chefes e Incêndio Lab 15 a cada 150ms
    if (isOnlineHost()) {
      onlineState.worldBroadcastAccum += dt;
      if (onlineState.worldBroadcastAccum >= 0.15) {
        onlineState.worldBroadcastAccum = 0;
        broadcastHostWorldState();
      }
    }
  }

  // 3. Interpolação suave de todos os avatares remotos no mesmo mapa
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

    // Espuma do extintor remota contínua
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

    // Balão de chat temporário acima da cabeça
    if (remote.chatSprite) {
      remote.chatTimer -= dt;
      if (remote.chatTimer <= 0) {
        if (remote.chatSprite.parent) remote.chatSprite.parent.remove(remote.chatSprite);
        remote.chatSprite = null;
      }
    }
  });

  // 4. Etapa B: Clientes interpolam posição dos chefes enviados pelo Host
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
// UI DE LOGIN, MODAL DA SALA & RANKING GLOBAL
// ============================================================================
function updateOnlineHudBadge() {
  const btn = document.getElementById("onlineHudBtn");
  const lbl = document.getElementById("onlineHudLabel");
  if (!btn || !lbl) return;
  if (isOnlineMode()) {
    const count = Math.max(1, Object.keys(onlineState.presenceMap).length);
    lbl.textContent = `${onlineState.isHost ? "👑 " : ""}Online (${count})`;
    btn.classList.add("online-active");
  } else {
    lbl.textContent = "Offline";
    btn.classList.remove("online-active");
  }
  const importBtn = document.getElementById("importSaveBtn");
  if (importBtn) {
    importBtn.disabled = isOnlineMode() && !isOnlineAdmin();
    importBtn.title = isOnlineMode() && !isOnlineAdmin() ? "Importação desativada no Modo Online para proteger a economia" : "";
  }
}

async function fetchGlobalRanking() {
  const sb = getSupabaseClient();
  if (!sb) return [];
  const { data, error } = await sb
    .from("player_saves")
    .select("username, money, reputation, updated_at")
    .order("money", { ascending: false })
    .limit(15);
  if (error || !Array.isArray(data)) return [];
  return data;
}

async function renderOnlineModalContent() {
  const statusEl = document.getElementById("onlineModalStatus");
  const playersEl = document.getElementById("onlinePlayersList");
  const rankingEl = document.getElementById("onlineRankingList");
  const roomInput = document.getElementById("onlineRoomSwitchInput");
  const loginSwitchBtn = document.getElementById("onlineOpenAuthBtn");
  const logoutBtn = document.getElementById("onlineLogoutBtn");
  if (!statusEl) return;

  if (roomInput && document.activeElement !== roomInput) {
    roomInput.value = onlineState.room;
  }

  if (isOnlineMode()) {
    const count = Math.max(1, Object.keys(onlineState.presenceMap).length);
    statusEl.innerHTML = `Logado como <strong>${onlineState.username}</strong> • Sala <strong>${onlineState.room}</strong> • ${count} jogador(es) • ${onlineState.isHost ? "<strong>👑 Você é o Host da Sala</strong> (controla Chefes e Lab 15)" : "Conectado ao Host da Sala"}`;
    if (loginSwitchBtn) loginSwitchBtn.classList.add("hidden");
    if (logoutBtn) logoutBtn.classList.remove("hidden");

    if (playersEl) {
      const items = Object.entries(onlineState.presenceMap).map(([uid, info]) => {
        const isMe = uid === onlineState.user.id;
        const isH = uid === onlineState.hostUserId;
        const loc = isMe ? state.location : (onlineState.remotes[uid] && onlineState.remotes[uid].loc) || "yard";
        return `<div class="online-row"><span>${isH ? "👑 " : "👤 "}<strong>${info.username}</strong>${isMe ? " (Você)" : ""}</span><span class="badge-mini">${loc}</span></div>`;
      });
      playersEl.innerHTML = items.length ? items.join("") : `<div class="row-sub">Só você na sala por enquanto. Passe o código "${onlineState.room}" pros amigos!</div>`;
    }
  } else {
    statusEl.innerHTML = `Você está no <strong>Modo Offline</strong> (save local separado). Faça login para salvar na nuvem e jogar com amigos!`;
    if (loginSwitchBtn) loginSwitchBtn.classList.remove("hidden");
    if (logoutBtn) logoutBtn.classList.add("hidden");
    if (playersEl) playersEl.innerHTML = `<div class="row-sub">Entre no Modo Online para ver amigos na sala.</div>`;
  }

  if (rankingEl) {
    rankingEl.innerHTML = `<div class="row-sub">Carregando ranking global...</div>`;
    const rows = await fetchGlobalRanking();
    if (!rows.length) {
      rankingEl.innerHTML = `<div class="row-sub">Nenhum jogador salvo na nuvem ainda. Seja o primeiro!</div>`;
    } else {
      rankingEl.innerHTML = rows
        .map(
          (r, i) =>
            `<div class="online-row"><span><strong>#${i + 1}</strong> ${String(r.username || "Macho").replace(/[<>&"]/g, "")} <small>(⭐ ${r.reputation || 1})</small></span><strong>${typeof formatBRL === "function" ? formatBRL(Number(r.money) || 0) : "R$ " + r.money}</strong></div>`
        )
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
  el.style.color = isError ? "#fca5a5" : "#86efac";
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
  await loadCloudSaveForUser(user, preferredUsername);
  await connectOnlineRoom(onlineState.room);
  updateOnlineHudBadge();
  setAuthMessage("");
  hideAuthModalAndShowStart();
  if (typeof showToast === "function") {
    showToast("🌐", `ONLINE COMO ${onlineState.username.toUpperCase()}`, `Sala: ${onlineState.room} • Save na nuvem ativo!`);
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
        // Tenta login imediato caso a conta já tenha sido confirmada
        const loginRes = await sb.auth.signInWithPassword({ email, password });
        if (loginRes.error || !loginRes.data.user) {
          setAuthMessage("Conta criada! Confirme o e-mail ou clique em Entrar.", false);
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
  await flushCloudSave();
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

  // Recarrega save offline separado
  if (typeof resetToNewFarm === "function") resetToNewFarm(true);
  const hadOffline = typeof loadSavedGame === "function" ? loadSavedGame() : false;
  if (!hadOffline && typeof resetToNewFarm === "function") resetToNewFarm(true);
  if (typeof setActiveSceneVisibility === "function") setActiveSceneVisibility();
  if (typeof syncUnlockedPlots === "function") syncUnlockedPlots();
  if (typeof updateHUD === "function") updateHUD();
  updateOnlineHudBadge();
  closeOnlineModal();
  if (typeof showToast === "function") showToast("💾", "MODO OFFLINE", "Save local offline carregado!");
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
  const cloudSyncNowBtn = document.getElementById("onlineSyncNowBtn");

  if (loginBtn) loginBtn.addEventListener("click", () => handleAuthSubmit("login"));
  if (signupBtn) signupBtn.addEventListener("click", () => handleAuthSubmit("signup"));
  if (offlineBtn) {
    offlineBtn.addEventListener("click", () => {
      onlineState.enabled = false;
      updateOnlineHudBadge();
      hideAuthModalAndShowStart();
    });
  }
  if (startOnlineSwitchBtn) {
    startOnlineSwitchBtn.addEventListener("click", () => {
      showAuthModal();
    });
  }
  if (onlineHudBtn) onlineHudBtn.addEventListener("click", openOnlineModal);
  if (closeOnlineBtn) closeOnlineBtn.addEventListener("click", closeOnlineModal);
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
  if (cloudSyncNowBtn) {
    cloudSyncNowBtn.addEventListener("click", async () => {
      if (!isOnlineMode()) return;
      await flushCloudSave(typeof buildSavePayload === "function" ? buildSavePayload() : null);
      showToast("☁️", "SAVE SINCRONIZADO", "Progresso salvo na nuvem com sucesso!");
      renderOnlineModalContent();
    });
  }

  window.addEventListener("beforeunload", () => {
    if (isOnlineMode()) flushCloudSave();
  });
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

  // Sem sessão ativa: mostra tela de Login antes do menu inicial (com botão "Jogar Offline")
  showAuthModal();
}
