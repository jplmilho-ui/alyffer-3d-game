// ============================================================================
// MODO ONLINE, SERVIDORES COM SENHA, ARENA PVP, RANKINGS E CLOUD SAVE
// - Save local (localStorage) + Cloud Save no Supabase (`player_saves`, RLS por dono)
// - Servidores com senha verificada NO SERVIDOR (RPC + bcrypt); o hash nunca chega ao navegador
// - Canal Realtime privado `srv:<room_token>` (token só é entregue após validar a senha)
// - ETEC / Botujuru / Terminal / Arena PvP compartilhados; Casa, Sítio e Porão são privados
// - Arena PvP: HP, kills, mortes e prêmios calculados no servidor (RPC `pvp_hit`)
// - Rankings só leitura para o cliente; escrita apenas via RPC com validação
// - Admin verificado no banco (`admin_users`); comandos entregues via tabela + Realtime
// ============================================================================

const SUPABASE_URL = "https://uffjhezaouqaxkwyvkxt.supabase.co";
// Chave publicável (pública por design) — a segurança vem do RLS + RPCs no banco
const SUPABASE_ANON_KEY = "sb_publishable_MC9yRewJ6t_28hUVjAq6oQ_0NDeM2Yr";
const ITEM_DROP_DESPAWN_MS = 60000;
const CHAT_LIVE_DURATION_MS = 6500;
const PVP_BASE_PRIZE = 250;
const PVP_STREAK_BONUS = 50;
const PVP_EXIT_DELAY_SEC = 5;
const MAX_SERVER_PLAYERS = 20;
const CLOUD_SAVE_DEBOUNCE_MS = 20000;
const SHARED_ONLINE_LOCS = new Set(["etec", "etec_inside", "terminal", "pvp_arena", "jundiai"]);

let sbClient = null;
const onlineState = {
  enabled: false,
  user: null,
  username: "",
  isAdmin: false, // definido SOMENTE pelo RPC am_i_admin()
  serverId: "",
  serverName: "",
  roomToken: "",
  joinedAt: Date.now(),
  isHost: false,
  hostUserId: null,
  channel: null,
  personalChannel: null,
  presenceMap: {}, // uid -> { username, day, money, loc, joinedAt }
  remotes: {},
  chatLog: [],
  moveAccum: 0,
  heartbeatAccum: 0,
  presenceSyncAccum: 0,
  serverHeartbeatAccum: 0,
  statsSyncAccum: 0,
  chatFadeAccum: 0,
  worldDrops: [],
  lastSentSig: "",
  lastPresenceSig: "",
  lastStatsSig: "",
  worldBroadcastAccum: 0,
  // PvP state (espelho do que o servidor informa)
  pvpKills: 0,
  pvpDeaths: 0,
  pvpPrizeMoney: 0,
  pvpStreak: 0,
  pvpRespawnInvuln: 0,
  pvpExitCountdown: 0, // >0 = contagem regressiva de 5s para sair da arena
  pvpServerHp: null,
  pvpLeaving: false,
  // Cloud save
  cloudSaveTimer: null,
  cloudSaveDirty: false,
  cloudSaveBusy: false,
  openedFromStart: false,
  activeModalTab: "servers", // "arena" | "servers" | "rankings"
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

function isOnlineInServer() {
  return !!(isOnlineMode() && onlineState.channel && onlineState.serverId);
}

function isOnlineHost() {
  return !isOnlineInServer() || onlineState.isHost;
}

function isOnlineClient() {
  return isOnlineInServer() && !onlineState.isHost;
}

// Offline = comandos livres (save local). Online = só quem o BANCO diz que é admin.
function isOnlineAdmin() {
  if (!isOnlineMode() || !onlineState.user) return true;
  return onlineState.isAdmin === true;
}

function escHtml(s) {
  return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function normalizeSlug(raw, maxLen = 28) {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, maxLen);
}

function resolveAuthEmail(usernameInput, emailInput) {
  const email = String(emailInput || "").trim().toLowerCase();
  if (email && email.includes("@")) return email;
  const slug = normalizeSlug(usernameInput, 24);
  return slug ? `${slug}@alyffer.game` : "";
}

function friendlyRpcError(error, fallback = "Erro no servidor.") {
  const msg = String((error && (error.message || error.details)) || "");
  const map = {
    not_authenticated: "Faça login Online primeiro.",
    invalid_name: "Digite um nome de servidor (mín. 2 caracteres).",
    server_exists_other_password: "Já existe um servidor online com esse nome e outra senha.",
    server_not_found: "Servidor não encontrado ou offline.",
    password_required: "Digite a senha do servidor para entrar.",
    wrong_password: "Senha incorreta para este servidor!",
    server_full: "Servidor lotado (máximo 20 jogadores).",
    not_in_server: "Você não está conectado a este servidor.",
    not_admin: "Apenas administradores podem usar este comando.",
    rate_limited: "Calma! Golpes rápidos demais.",
    cooldown: "Habilidade em recarga.",
  };
  const key = Object.keys(map).find((k) => msg.includes(k));
  return key ? map[key] : msg || fallback;
}

// ============================================================================
// PERFIL, ADMIN E RANKINGS (SOMENTE VIA RPC NO SUPABASE)
// ============================================================================
async function loadOrInitOnlineProfile(user, preferredUsername = "") {
  const sb = getSupabaseClient();
  if (!sb || !user) return;
  const fallbackName =
    String(preferredUsername || "").trim() ||
    (user.user_metadata && user.user_metadata.username) ||
    (user.email ? user.email.split("@")[0] : "Macho");

  const { data, error } = await sb.rpc("ensure_ranking_profile", { p_username: fallbackName });
  if (error) console.warn("[Online] Erro ao carregar perfil:", error.message);
  const row = Array.isArray(data) ? data[0] : data;
  onlineState.username = (row && row.username) || fallbackName;
  onlineState.pvpKills = Number(row && row.kills) || 0;
  onlineState.pvpDeaths = Number(row && row.deaths) || 0;
  onlineState.pvpPrizeMoney = Number(row && row.prize_money) || 0;

  try {
    const { data: adm } = await sb.rpc("am_i_admin");
    onlineState.isAdmin = adm === true;
  } catch (_) {
    onlineState.isAdmin = false;
  }
  await persistOnlineRankingRow();
}

// Envia apenas dinheiro/dia da fazenda; o servidor aplica limites de plausibilidade.
// Kills, mortes e prêmios NÃO são enviados pelo cliente (são calculados no servidor).
async function persistOnlineRankingRow() {
  if (!isOnlineMode() || !onlineState.user) return;
  const sb = getSupabaseClient();
  if (!sb) return;
  try {
    const { error } = await sb.rpc("report_farm_stats", {
      p_money: Math.max(0, Math.round((Number(state.money) || 0) * 100) / 100),
      p_day: Math.max(1, Math.floor(Number(state.day) || 1)),
    });
    if (error) console.warn("[Ranking] Erro ao atualizar:", error.message);
  } catch (err) {
    console.warn("[Ranking] Exceção:", err);
  }
}

async function fetchKillsRanking() {
  const sb = getSupabaseClient();
  if (!sb) return [];
  const { data, error } = await sb
    .from("pvp_rankings")
    .select("username, kills, deaths, prize_money")
    .order("kills", { ascending: false })
    .order("prize_money", { ascending: false })
    .limit(15);
  return error || !Array.isArray(data) ? [] : data;
}

async function fetchMoneyRanking() {
  const sb = getSupabaseClient();
  if (!sb) return [];
  const { data, error } = await sb
    .from("pvp_rankings")
    .select("username, money, day")
    .order("money", { ascending: false })
    .order("day", { ascending: false })
    .limit(15);
  return error || !Array.isArray(data) ? [] : data;
}

// ============================================================================
// CLOUD SAVE (`player_saves`) — localStorage continua como cache/offline
// ============================================================================
function readLocalSaveObject() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function scheduleCloudSave(immediate = false) {
  if (!isOnlineMode()) return;
  onlineState.cloudSaveDirty = true;
  if (immediate) {
    if (onlineState.cloudSaveTimer) clearTimeout(onlineState.cloudSaveTimer);
    onlineState.cloudSaveTimer = null;
    uploadCloudSave();
    return;
  }
  if (onlineState.cloudSaveTimer) return;
  onlineState.cloudSaveTimer = setTimeout(() => {
    onlineState.cloudSaveTimer = null;
    uploadCloudSave();
  }, CLOUD_SAVE_DEBOUNCE_MS);
}

async function uploadCloudSave() {
  if (!isOnlineMode() || onlineState.cloudSaveBusy || !onlineState.cloudSaveDirty) return;
  const sb = getSupabaseClient();
  const data = readLocalSaveObject();
  if (!sb || !data) return;
  onlineState.cloudSaveBusy = true;
  onlineState.cloudSaveDirty = false;
  try {
    const { error } = await sb.from("player_saves").upsert(
      {
        user_id: onlineState.user.id,
        data,
        client_saved_at: new Date(Number(data.savedAt) || Date.now()).toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );
    if (error) {
      onlineState.cloudSaveDirty = true;
      console.warn("[CloudSave] Erro ao enviar:", error.message);
    }
  } catch (err) {
    onlineState.cloudSaveDirty = true;
    console.warn("[CloudSave] Exceção:", err);
  } finally {
    onlineState.cloudSaveBusy = false;
  }
}

// Ao logar: decide entre o save da nuvem e o save local
async function syncCloudSaveOnLogin() {
  const sb = getSupabaseClient();
  if (!sb || !onlineState.user) return;
  let cloud = null;
  try {
    const { data, error } = await sb
      .from("player_saves")
      .select("data, client_saved_at, updated_at")
      .eq("user_id", onlineState.user.id)
      .maybeSingle();
    if (error) {
      console.warn("[CloudSave] Erro ao baixar:", error.message);
      return;
    }
    cloud = data;
  } catch (_) {
    return;
  }

  const local = readLocalSaveObject();
  if (!cloud || !cloud.data) {
    if (local) scheduleCloudSave(true);
    return;
  }
  const cloudAt = Date.parse(cloud.client_saved_at || cloud.updated_at) || 0;
  const localAt = Number(local && local.savedAt) || 0;
  const sameSave = local && localAt && Math.abs(cloudAt - localAt) < 1500;
  if (sameSave) return;

  let useCloud = false;
  if (!local) {
    useCloud = true;
  } else if (cloudAt > localAt) {
    useCloud = true;
  } else {
    // Local mais recente: confirma se o local parece "menor" que a nuvem (ex.: sítio novo em outro aparelho)
    const cDay = Number(cloud.data.day) || 1;
    const lDay = Number(local.day) || 1;
    if (lDay < cDay) {
      useCloud = window.confirm(
        `☁️ Encontramos um save na nuvem (Dia ${cDay}, ${formatBRL(Number(cloud.data.money) || 0)}) mais avançado que o deste aparelho (Dia ${lDay}).\n\nOK = usar o save da NUVEM\nCancelar = manter o save LOCAL e enviar para a nuvem`
      );
    }
  }

  if (useCloud) {
    if (state.mode !== "start") {
      const ok = window.confirm(`☁️ Carregar o save da nuvem (Dia ${Number(cloud.data.day) || 1})? O jogo será recarregado.`);
      if (!ok) {
        scheduleCloudSave(true);
        return;
      }
    }
    try {
      const guardKey = "macho_cloud_reload_at";
      const last = Number(sessionStorage.getItem(guardKey)) || 0;
      if (Date.now() - last < 15000) return; // evita loop de recarga
      sessionStorage.setItem(guardKey, String(Date.now()));
      const payload = { ...cloud.data, savedAt: cloudAt || Date.now() };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      if (typeof showToast === "function") showToast("☁️", "SAVE DA NUVEM", "Carregando seu sítio salvo na conta...");
      setTimeout(() => window.location.reload(), 400);
    } catch (err) {
      console.warn("[CloudSave] Falha ao aplicar save:", err);
    }
  } else {
    scheduleCloudSave(true);
  }
}

async function deleteCloudSave() {
  if (!isOnlineMode() || !onlineState.user) return;
  const sb = getSupabaseClient();
  if (!sb) return;
  onlineState.cloudSaveDirty = false;
  if (onlineState.cloudSaveTimer) {
    clearTimeout(onlineState.cloudSaveTimer);
    onlineState.cloudSaveTimer = null;
  }
  try {
    await sb.from("player_saves").delete().eq("user_id", onlineState.user.id);
  } catch (_) {}
}

// ============================================================================
// LISTA DE SERVIDORES ONLINE (RPCs — hash de senha nunca sai do banco)
// ============================================================================
async function fetchOnlineServers() {
  const sb = getSupabaseClient();
  if (!sb) return [];
  const { data, error } = await sb.rpc("list_game_servers");
  return error || !Array.isArray(data) ? [] : data;
}

// Todos os membros (não só o host) mantêm a sala viva a cada 15s
async function pingCurrentServerHeartbeat() {
  if (!isOnlineInServer()) return;
  const sb = getSupabaseClient();
  if (!sb) return;
  try {
    const { data } = await sb.rpc("heartbeat_game_server", { p_server: onlineState.serverId });
    if (data === -1 && onlineState.serverId) {
      // Fomos removidos (timeout): tenta reentrar sem senha não é possível; avisa o jogador
      appendOnlineChatMessage("Sistema", "Conexão com a sala expirou. Entre novamente pelo Menu Online.", true);
    }
  } catch (_) {}
}

async function createAndJoinServer(rawName, rawPassword) {
  const sb = getSupabaseClient();
  if (!sb || !isOnlineMode()) return { ok: false, error: "Faça login Online primeiro." };
  const name = String(rawName || "").trim().slice(0, 32);
  const password = String(rawPassword || "").trim();
  if (name.length < 2) return { ok: false, error: "Digite um nome de servidor (mín. 2 caracteres)." };

  const { data, error } = await sb.rpc("create_game_server", { p_name: name, p_password: password });
  if (error) return { ok: false, error: friendlyRpcError(error, "Erro ao criar servidor.") };
  const srv = Array.isArray(data) ? data[0] : data;
  if (!srv || !srv.room_token) return { ok: false, error: "Erro ao criar servidor." };
  await connectOnlineServer(srv.id, srv.name, srv.room_token);
  return { ok: true };
}

async function joinProtectedServer(serverId, rawPassword) {
  const sb = getSupabaseClient();
  if (!sb || !isOnlineMode()) return { ok: false, error: "Faça login Online primeiro." };
  const { data, error } = await sb.rpc("join_game_server", {
    p_server: serverId,
    p_password: String(rawPassword || "").trim(),
  });
  if (error) return { ok: false, error: friendlyRpcError(error, "Não foi possível entrar.") };
  const srv = Array.isArray(data) ? data[0] : data;
  if (!srv || !srv.room_token) return { ok: false, error: "Servidor não encontrado ou offline." };
  await connectOnlineServer(srv.id, srv.name, srv.room_token);
  return { ok: true };
}

// ============================================================================
// ARENA PVP — ESTADO AUTORITATIVO NO SERVIDOR (`pvp_players` + RPC `pvp_hit`)
// ============================================================================
function pickPvpSpawnPoint() {
  if (typeof PVP_SPAWN_POINTS !== "undefined" && PVP_SPAWN_POINTS.length > 0) {
    return PVP_SPAWN_POINTS[Math.floor(Math.random() * PVP_SPAWN_POINTS.length)];
  }
  return { x: 0, z: 22, yaw: Math.PI };
}

async function enterPvpArena() {
  if (!isOnlineInServer()) {
    closeOnlineModal();
    showToast("🌐", "ENTRE EM UM SERVIDOR", "Entre em um servidor Online no Menu Online para acessar a Arena PvP!");
    openOnlineModal();
    return;
  }
  const sb = getSupabaseClient();
  if (!sb) return;
  const { data: srvMaxHp, error } = await sb.rpc("pvp_enter", {
    p_server: onlineState.serverId,
    p_max_hp: Math.round(state.maxHp || 100),
  });
  if (error) {
    showToast("⚠️", "ARENA INDISPONÍVEL", friendlyRpcError(error, "Não foi possível entrar na Arena PvP."));
    return;
  }

  closeOnlineModal();
  if (typeof closeAllModals === "function") closeAllModals();
  onlineState.pvpExitCountdown = 0;
  onlineState.pvpLeaving = false;
  updatePvpExitBar();

  state.mode = "playing";
  state.flyMode = false;
  const capHp = Math.min(state.maxHp || 100, Number(srvMaxHp) || 100);
  state.playerHp = capHp;
  onlineState.pvpServerHp = capHp;
  onlineState.pvpRespawnInvuln = 2.0;

  const sp = pickPvpSpawnPoint();
  if (typeof switchLocation === "function") {
    switchLocation("pvp_arena", sp.x, sp.z, sp.yaw, sp.yaw + Math.PI, 0.45, 15.0);
  }
  if (typeof showDayBanner === "function") {
    showDayBanner("⚔️ GRANDE ARENA PVP DO MACHO! +R$ 250 POR KILL!");
  }
  if (typeof showToast === "function") {
    showToast("⚔️", "ARENA PVP ATIVA", "Enxada, Escopeta, Bomba e PDF Ultimate (U) liberados! Saída tem delay de 5s.");
  }
  broadcastOnlineAction("pvp_join", { loc: "pvp_arena" });
  updateOnlineHudBadge();
}

function requestLeavePvpArena() {
  if (state.location !== "pvp_arena") return;
  closeOnlineModal();
  if (onlineState.pvpExitCountdown > 0) {
    showToast("⏳", "SAÍDA EM ANDAMENTO", `Aguarde ${Math.ceil(onlineState.pvpExitCountdown)}s para voltar ao Sítio!`);
    return;
  }
  onlineState.pvpExitCountdown = PVP_EXIT_DELAY_SEC;
  updatePvpExitBar();
  showToast("⏳", "SAINDO DA ARENA (5s)", "Aguarde 5 segundos sem levar dano para voltar ao Sítio!");
}

function cancelLeavePvpArena(reasonMsg = "") {
  if (onlineState.pvpExitCountdown <= 0) return;
  onlineState.pvpExitCountdown = 0;
  updatePvpExitBar();
  if (reasonMsg) showToast("⚔️", "SAÍDA CANCELADA", reasonMsg);
}

async function attemptCompleteLeavePvpArena() {
  if (onlineState.pvpLeaving) return;
  onlineState.pvpLeaving = true;
  try {
    const sb = getSupabaseClient();
    if (sb && isOnlineInServer()) {
      const { data: allowed, error } = await sb.rpc("pvp_leave", {
        p_server: onlineState.serverId,
        p_force: false,
      });
      if (!error && allowed === false) {
        cancelLeavePvpArena("Você entrou em combate! Contagem de 5s cancelada.");
        return;
      }
    }
    completeLeavePvpArena(false);
  } finally {
    onlineState.pvpLeaving = false;
  }
}

function completeLeavePvpArena(fromDeath = false) {
  onlineState.pvpExitCountdown = 0;
  updatePvpExitBar();
  if (typeof closeOnlineModal === "function") closeOnlineModal();
  if (fromDeath && isOnlineInServer()) {
    const sb = getSupabaseClient();
    if (sb) sb.rpc("pvp_leave", { p_server: onlineState.serverId, p_force: true }).then(() => {}, () => {});
  }
  state.playerHp = state.maxHp;
  onlineState.pvpServerHp = null;
  onlineState.pvpStreak = 0;
  onlineState.pvpRespawnInvuln = 0;
  if (typeof switchLocation === "function") {
    switchLocation("yard", 0, -11.5, 0, 0.2, 0.48, 16.5);
  }
  updateOnlineHudBadge();
  if (!fromDeath && typeof showToast === "function") {
    showToast("🏡", "DE VOLTA AO SÍTIO", "Você saiu da Arena PvP com vida restaurada!");
  }
}

function updatePvpExitBar() {
  const bar = document.getElementById("pvpExitBar");
  const txt = document.getElementById("pvpExitText");
  if (!bar || !txt) return;
  if (state.location === "pvp_arena" && onlineState.pvpExitCountdown > 0) {
    bar.classList.remove("hidden");
    txt.textContent = `⏳ Saindo da Arena PvP em ${Math.ceil(onlineState.pvpExitCountdown)}s... (não leve dano!)`;
  } else {
    bar.classList.add("hidden");
  }
}

function findNearestPvpTarget(maxDist = 4.2) {
  if (state.location !== "pvp_arena" || !isOnlineInServer()) return null;
  let best = null;
  let bestD = maxDist;
  Object.values(onlineState.remotes).forEach((r) => {
    if (!r || r.loc !== "pvp_arena" || !r.root || !r.root.visible) return;
    const d = Math.min(distXZ(player.pos, r.root.position), distXZ(player.pos, r.targetPos));
    if (d <= bestD) {
      bestD = d;
      best = r;
    }
  });
  return best;
}

function pvpSendHitToRemote(remote, dmg, weapon = "Enxada", knockback = 6.5) {
  if (!remote || !isOnlineInServer() || !onlineState.channel || state.location !== "pvp_arena") return false;
  const sb = getSupabaseClient();
  if (!sb) return false;
  const finalDmg = Math.max(1, Math.round(dmg));
  const targetUid = remote.userId;
  const targetName = remote.username || "Rival";
  const ax = +player.pos.x.toFixed(2);
  const az = +player.pos.z.toFixed(2);

  sb.rpc("pvp_hit", {
    p_server: onlineState.serverId,
    p_target: targetUid,
    p_weapon: String(weapon || "Enxada").slice(0, 24),
    p_dmg: finalDmg,
  }).then(({ data, error }) => {
    if (error) return;
    const res = Array.isArray(data) ? data[0] : data;
    if (!res || !res.applied) return;

    const rNow = onlineState.remotes[targetUid];
    if (rNow) {
      rNow.hp = Number(res.target_hp) || 0;
      rNow.maxHp = Number(res.target_max_hp) || rNow.maxHp;
      updateRemoteNameSprite(rNow);
      if (typeof spawnParticles === "function") {
        spawnParticles(rNow.root.position.clone().add(new THREE.Vector3(0, 1.35, 0)), 0xef4444, 10);
      }
      if (typeof spawnFloatingText === "function") {
        spawnFloatingText(rNow.root.position.clone().add(new THREE.Vector3(0, 2.45, 0)), `⚔️ -${res.applied} HP`, "#facc15");
      }
    }

    // Broadcast apenas de knockback/efeito visual (HP e morte vêm do Postgres)
    broadcastOnlineAction("pvp_fx", {
      targetUid,
      dmg: res.applied,
      weapon,
      kb: knockback,
      ax,
      az,
      loc: "pvp_arena",
    });

    if (res.killed) {
      const prize = Number(res.prize) || PVP_BASE_PRIZE;
      onlineState.pvpKills = Number(res.kills) || onlineState.pvpKills + 1;
      onlineState.pvpStreak = Number(res.streak) || onlineState.pvpStreak + 1;
      onlineState.pvpPrizeMoney = Math.round((onlineState.pvpPrizeMoney + prize) * 100) / 100;
      state.money = Math.round((state.money + prize) * 100) / 100;
      if (typeof saveGame === "function") saveGame();
      if (typeof updateHUD === "function") updateHUD();
      syncOwnPresenceMetadata();

      broadcastOnlineAction("pvp_kill_msg", {
        killerName: onlineState.username || "Macho",
        victimName: targetName,
        weapon,
        loc: "pvp_arena",
      });
      appendOnlineChatMessage("Arena PvP", `⚔️ ${onlineState.username || "Você"} derrotou ${targetName} (${weapon})!`, true);

      if (typeof sfx !== "undefined" && sfx.play) {
        sfx.play("upgrade");
        sfx.play("sell");
      }
      if (typeof spawnParticles === "function") {
        spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 0xfacc15, 28);
      }
      const streakTxt = onlineState.pvpStreak >= 2 ? ` • 🔥 ${onlineState.pvpStreak}x STREAK!` : "";
      if (typeof showDayBanner === "function") {
        showDayBanner(`🏆 KILL! ${targetName.toUpperCase()} DERROTADO • +${formatBRL(prize)}${streakTxt}`);
      }
      if (typeof showToast === "function") {
        showToast("💰", `PRÊMIO PVP: +${formatBRL(prize)}`, `Total: ${onlineState.pvpKills} kills no Ranking PvP!`);
      }
    }
  });
  return true;
}

function attackPvpWithHoe() {
  if (state.location !== "pvp_arena" || !isOnlineInServer()) return false;
  const held = typeof getHeldItem === "function" ? getHeldItem() : null;
  if (!held || !held.hoeId) return false;
  if (typeof consumeHoeAttackCooldown === "function" && !consumeHoeAttackCooldown()) return true;
  const hoe = typeof getActiveHoe === "function" ? getActiveHoe() : { damage: 22, name: "Enxada" };
  state.swingTimer = 0.28;
  const target = findNearestPvpTarget(4.1);
  if (!target) {
    if (typeof sfx !== "undefined" && sfx.play) sfx.play("dig");
    return true;
  }
  if (typeof sfx !== "undefined" && sfx.play) sfx.play("hit");
  pvpSendHitToRemote(target, hoe.damage || 22, hoe.name || "Enxada", 7.5);
  return true;
}

function pvpCheckShotgunPelletHit(pelletPos, dmg = 14) {
  if (state.location !== "pvp_arena" || !isOnlineInServer()) return false;
  const remotes = Object.values(onlineState.remotes);
  for (let i = 0; i < remotes.length; i++) {
    const r = remotes[i];
    if (!r || r.loc !== "pvp_arena" || !r.root || !r.root.visible) continue;
    const rp = r.root.position;
    if (distXZ(pelletPos, rp) < 1.0 && pelletPos.y >= rp.y - 0.1 && pelletPos.y <= rp.y + 2.6) {
      pvpSendHitToRemote(r, dmg, "Escopeta", 5.5);
      return true;
    }
  }
  return false;
}

function pvpApplyAreaDamage(centerPos, radius, maxDmg, weapon = "Bomba", knockback = 14.0) {
  if (state.location !== "pvp_arena" || !isOnlineInServer()) return 0;
  let hits = 0;
  Object.values(onlineState.remotes).forEach((r) => {
    if (!r || r.loc !== "pvp_arena" || !r.root || !r.root.visible) return;
    const d = Math.min(distXZ(centerPos, r.root.position), distXZ(centerPos, r.targetPos));
    if (d <= radius) {
      const falloff = THREE.MathUtils.clamp(1.0 - d / (radius * 1.15), 0.45, 1.0);
      pvpSendHitToRemote(r, Math.round(maxDmg * falloff), weapon, knockback * falloff);
      hits++;
    }
  });
  return hits;
}

function triggerPvpPdfUltimate(origin, radius, dmg) {
  if (state.location !== "pvp_arena" || !isOnlineInServer()) return;
  const pvpRadius = Math.max(radius || 7.0, 10.0);
  broadcastOnlineAction("pdf_ultimate", {
    x: +origin.x.toFixed(2),
    y: +origin.y.toFixed(2),
    z: +origin.z.toFixed(2),
    r: pvpRadius,
    loc: "pvp_arena",
  });
  const hitCount = pvpApplyAreaDamage(origin, pvpRadius, dmg || 85, "PDF Ultimate", 18.0);
  if (hitCount > 0 && typeof showToast === "function") {
    showToast("💥", "PDF ULTIMATE NO PVP!", `Acertou ${hitCount} ${hitCount === 1 ? "adversário" : "adversários"} na Arena!`);
  }
}

// Aplica apenas o empurrão visual do golpe; HP e morte vêm do banco em handleServerPvpPlayerUpdate
function handleIncomingPvpFx(payload) {
  if (!isOnlineInServer() || state.location !== "pvp_arena") return;
  if (!payload || payload.targetUid !== onlineState.user.id) return;
  if (onlineState.pvpRespawnInvuln > 0) return;

  const dx = player.pos.x - (Number(payload.ax) || 0);
  const dz = player.pos.z - (Number(payload.az) || 0);
  const d = Math.hypot(dx, dz) || 1;
  const kb = Math.min(20, Number(payload.kb) || 6);
  player.blastVx = (dx / d) * kb;
  player.blastVz = (dz / d) * kb;
  player.blastTimer = 0.28;
}

function handleServerPvpPlayerUpdate(row) {
  if (!row || !isOnlineInServer() || !onlineState.user) return;
  if (row.user_id !== onlineState.user.id || row.server_id !== onlineState.serverId) return;
  if (state.location !== "pvp_arena") return;

  const srvHp = Math.max(0, Number(row.hp) || 0);
  const prevHp = onlineState.pvpServerHp != null ? onlineState.pvpServerHp : state.playerHp;
  onlineState.pvpServerHp = srvHp;

  if (srvHp < prevHp) {
    const dmg = Math.max(1, Math.round(prevHp - srvHp));
    if (onlineState.pvpExitCountdown > 0) {
      cancelLeavePvpArena("Você entrou em combate! Contagem de 5s cancelada.");
    }
    state.playerHp = srvHp;
    if (typeof triggerDamageFeedback === "function") triggerDamageFeedback(0.45);
    if (typeof sfx !== "undefined" && sfx.play) sfx.play("hit");
    if (typeof spawnParticles === "function") {
      spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xef4444, 14);
    }
    if (typeof spawnFloatingText === "function") {
      spawnFloatingText(player.pos.clone().add(new THREE.Vector3(0, 2.2, 0)), `-${dmg} HP (${row.last_killer_name || "Rival"})`, "#ef4444");
    }
    if (typeof updateHUD === "function") updateHUD();
  } else {
    state.playerHp = Math.min(state.maxHp || 100, srvHp);
  }

  if (srvHp <= 0 && !row.in_arena) {
    onlineState.pvpDeaths += 1;
    onlineState.pvpStreak = 0;
    completeLeavePvpArena(true);
    if (typeof showDayBanner === "function") {
      showDayBanner(`💀 DERROTADO POR ${String(row.last_killer_name || "RIVAL").toUpperCase()}! VOCÊ VOLTOU P/ SUA FAZENDA!`);
    }
    if (typeof showToast === "function") {
      showToast("🏡", "RESPAWN NA FAZENDA", "Você morreu na Arena PvP e voltou para o seu Sítio com vida cheia!");
    }
  }
}

function handlePvpKillMessage(payload) {
  if (!payload) return;
  const killerName = payload.killerName || "Macho";
  const victimName = payload.victimName || "Rival";
  const weapon = payload.weapon || "Combate";
  appendOnlineChatMessage("Arena PvP", `⚔️ ${killerName} derrotou ${victimName} (${weapon})!`, true);
}

// ============================================================================
// AVATARES REMOTOS (CLONE DO MACHO + VISIBILIDADE PRIVADA vs COMPARTILHADA)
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
  const jagMat = (typeof window !== "undefined" && window._jaguarFurTexture)
    ? new THREE.MeshStandardMaterial({ color: 0xffffff, map: window._jaguarFurTexture, roughness: 0.76 })
    : new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.72 });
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
    rawX: 0,
    rawY: 0,
    rawZ: -11.5,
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

// Regra de visibilidade: ETEC, Botujuru, Terminal e Arena PvP são compartilhados; Sítio, Casa e Porão são individuais!
function computeRemoteVisibilityAndOffset(remote) {
  if (!remote) return { visible: false, xOff: 0 };
  if (remote.loc !== state.location) return { visible: false, xOff: 0 };
  if (SHARED_ONLINE_LOCS.has(state.location)) {
    return { visible: true, xOff: 0 };
  }
  return { visible: false, xOff: 0 };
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
  remote.rawX = Number(payload.x) || 0;
  remote.rawY = Number(payload.y) || 0;
  remote.rawZ = Number(payload.z) || 0;

  const vis = computeRemoteVisibilityAndOffset(remote);
  remote.targetPos.set(remote.rawX + vis.xOff, remote.rawY, remote.rawZ);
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
// CHAT & AÇÕES PONTUAIS (TIRO, BOMBA, EXTINTOR, PDF ULTIMATE, VISITA, PVP)
// ============================================================================
function appendOnlineChatMessage(sender, text, isSystem = false) {
  const entry = {
    sender: String(sender || "Sistema"),
    text: String(text || "").slice(0, 180),
    isSystem: !!isSystem,
    ts: Date.now(),
  };
  onlineState.chatLog.push(entry);
  if (onlineState.chatLog.length > 120) onlineState.chatLog.shift();
  renderOnlineChatFeed();
  const hist = document.getElementById("onlineChatHistory");
  if (hist && !hist.classList.contains("hidden")) renderOnlineChatHistory(true);
}

function renderOnlineChatFeed() {
  const feed = document.getElementById("onlineChatFeed");
  if (!feed) return;
  const cmdOpen = typeof cmdBar !== "undefined" && cmdBar && !cmdBar.classList.contains("hidden");
  if (!isOnlineInServer() || cmdOpen || onlineState.chatLog.length === 0) {
    feed.classList.add("hidden");
    return;
  }
  const now = Date.now();
  const visibleMsgs = onlineState.chatLog.filter((m) => now - m.ts < CHAT_LIVE_DURATION_MS).slice(-5);
  if (visibleMsgs.length === 0) {
    feed.classList.add("hidden");
    return;
  }
  feed.classList.remove("hidden");
  feed.innerHTML = visibleMsgs
    .map((m) => {
      if (m.isSystem) return `<div class="chat-line sys">⚡ ${escHtml(m.text)}</div>`;
      return `<div class="chat-line"><strong>${escHtml(m.sender)}:</strong> ${escHtml(m.text)}</div>`;
    })
    .join("");
}

function renderOnlineChatHistory(show) {
  const hist = document.getElementById("onlineChatHistory");
  if (!hist) return;
  if (!show || !isOnlineInServer()) {
    hist.classList.add("hidden");
    renderOnlineChatFeed();
    return;
  }
  const feed = document.getElementById("onlineChatFeed");
  if (feed) feed.classList.add("hidden");
  hist.classList.remove("hidden");
  if (onlineState.chatLog.length === 0) {
    hist.innerHTML = `<div class="chat-line sys">💬 Nenhuma mensagem desde que você entrou no servidor.</div>`;
  } else {
    hist.innerHTML = onlineState.chatLog
      .map((m) => {
        if (m.isSystem) return `<div class="chat-line sys">⚡ ${escHtml(m.text)}</div>`;
        return `<div class="chat-line"><strong>${escHtml(m.sender)}:</strong> ${escHtml(m.text)}</div>`;
      })
      .join("");
  }
  hist.scrollTop = hist.scrollHeight;
}

// ============================================================================
// SISTEMA DE DROPS NO CHÃO (TECLA Q / BOTÃO DROPAR — SINCRONIZADO E DESAPARECE)
// ============================================================================
function createDropLabelSprite(label) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "rgba(47, 32, 20, 0.85)";
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(6, 6, 244, 52, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fcf7e8";
  ctx.font = "bold 20px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(String(label || "Item").slice(0, 22), 128, 39);
  const tex = new THREE.CanvasTexture(c);
  if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.scale.set(1.6, 0.4, 1);
  sp.position.set(0, 1.05, 0);
  sp.renderOrder = 18;
  return sp;
}

function spawnWorldItemDrop(info) {
  if (!info || !info.dropId || !info.itemId) return null;
  if (onlineState.worldDrops.some((d) => d.id === info.dropId)) return null;
  const def = typeof getItemDef === "function" ? getItemDef(info.itemId) : null;
  if (!def) return null;

  const grp = new THREE.Group();
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.42, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45, metalness: 0.2 })
  );
  box.position.y = 0.36;
  box.castShadow = true;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.56, 20),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  const label = createDropLabelSprite(`${def.emoji || "📦"} ${def.name}${info.qty > 1 ? ` x${info.qty}` : ""}`);
  grp.add(box, ring, label);

  const drop = {
    id: info.dropId,
    itemId: info.itemId,
    qty: Math.max(1, Math.floor(Number(info.qty) || 1)),
    loc: info.loc || "yard",
    rawX: Number(info.x) || 0,
    rawY: Number(info.y) || 0,
    rawZ: Number(info.z) || 0,
    dropperUid: info.dropperUid || "",
    createdMs: performance.now(),
    group: grp,
    box,
  };
  grp.position.set(drop.rawX, drop.rawY, drop.rawZ);
  scene.add(grp);
  onlineState.worldDrops.push(drop);
  return drop;
}

function removeWorldItemDrop(dropId) {
  const idx = onlineState.worldDrops.findIndex((d) => d.id === dropId);
  if (idx === -1) return;
  const d = onlineState.worldDrops[idx];
  if (d.group && d.group.parent) d.group.parent.remove(d.group);
  onlineState.worldDrops.splice(idx, 1);
}

function clearAllWorldItemDrops() {
  while (onlineState.worldDrops.length > 0) {
    removeWorldItemDrop(onlineState.worldDrops[0].id);
  }
}

function dropHeldItem(dropWholeStack = false) {
  if (state.mode !== "playing" || state.isSleeping) return false;
  const slotIdx = state.activeHotbarSlot || 0;
  const slotObj = Array.isArray(state.slots) ? state.slots[slotIdx] : null;
  if (!slotObj || !slotObj.id || slotObj.qty <= 0) {
    showToast("🎒", "MÃO VAZIA", "Selecione um item na Hotbar (1–9) e aperte Q para dropar!");
    return false;
  }
  const def = typeof getItemDef === "function" ? getItemDef(slotObj.id) : null;
  if (!def) return false;
  const qty = dropWholeStack ? slotObj.qty : 1;
  if (!removeItemFromInventory(slotObj.id, qty, true)) return false;

  const fx = Math.sin(player.facingYaw);
  const fz = Math.cos(player.facingYaw);
  const myUid = onlineState.user ? onlineState.user.id : "offline";
  const dx = player.pos.x + fx * 1.6;
  const dz = player.pos.z + fz * 1.6;
  const dy = typeof getFloorYAt === "function" ? getFloorYAt(dx, dz) : 0;
  const dropId = `${myUid}_${Date.now()}_${Math.floor(Math.random() * 9999)}`;

  const payload = {
    dropId,
    itemId: def.id,
    qty,
    loc: state.location,
    x: +dx.toFixed(2),
    y: +dy.toFixed(2),
    z: +dz.toFixed(2),
    dropperUid: myUid,
  };
  spawnWorldItemDrop(payload);
  if (isOnlineInServer() && SHARED_ONLINE_LOCS.has(state.location)) broadcastOnlineAction("item_drop", payload);
  if (typeof sfx !== "undefined" && sfx.play) sfx.play("plant");
  if (typeof updateHUD === "function") updateHUD();
  if (typeof saveGame === "function") saveGame();
  showToast("⬇️", "ITEM DROPADO", `${def.emoji || "📦"} ${qty}x ${def.name} jogado no chão (some em 60s ou quando pegarem).`);
  return true;
}

function updateWorldDrops(dt) {
  if (!onlineState.worldDrops.length) return;
  const now = performance.now();
  const myUid = onlineState.user ? onlineState.user.id : "offline";

  for (let i = onlineState.worldDrops.length - 1; i >= 0; i--) {
    const d = onlineState.worldDrops[i];
    const age = now - d.createdMs;
    if (age >= ITEM_DROP_DESPAWN_MS) {
      removeWorldItemDrop(d.id);
      continue;
    }

    // Verifica visibilidade no mapa atual (sítio/casa são privados p/ quem dropou; mapas públicos são compartilhados!)
    let visible = d.loc === state.location;
    if (visible && !SHARED_ONLINE_LOCS.has(d.loc) && d.dropperUid !== myUid) {
      visible = false;
    }

    // Pisca nos últimos 5 segundos antes de sumir
    const blinkHide = age > ITEM_DROP_DESPAWN_MS - 5000 && Math.floor(age / 180) % 2 === 0;
    d.group.visible = visible && !blinkHide;
    if (!visible) continue;

    d.group.position.set(d.rawX, d.rawY, d.rawZ);
    d.box.rotation.y += 2.2 * dt;
    d.box.position.y = 0.36 + Math.sin(now * 0.005 + i) * 0.1;

    // Coleta automática ao encostar (com 1.4s de proteção p/ quem acabou de dropar)
    if (state.mode === "playing" && !state.isSleeping) {
      const canGrab = d.dropperUid !== myUid || age >= 1400;
      if (canGrab && Math.hypot(player.pos.x - d.group.position.x, player.pos.z - d.group.position.z) <= 1.75) {
        const def = typeof getItemDef === "function" ? getItemDef(d.itemId) : null;
        if (def && typeof addItemToInventory === "function" && addItemToInventory(d.itemId, d.qty)) {
          const pickedId = d.id;
          removeWorldItemDrop(pickedId);
          if (isOnlineInServer()) broadcastOnlineAction("item_pickup", { dropId: pickedId });
          if (typeof sfx !== "undefined" && sfx.play) sfx.play("harvest");
          if (typeof spawnFloatingText === "function") {
            spawnFloatingText(player.pos.clone().add(new THREE.Vector3(0, 2.0, 0)), `+${d.qty}x ${def.emoji || ""} ${def.name}`, "#4ade80");
          }
          if (typeof updateHUD === "function") updateHUD();
          if (typeof saveGame === "function") saveGame();
        }
      }
    }
  }
}

// ============================================================================
// MODO ADMINISTRADOR (verificado no banco via `admin_users` + `admin_commands`)
// ============================================================================
function findOnlinePlayerByName(query) {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return null;
  const entries = Object.entries(onlineState.presenceMap);
  let exact = entries.find(([, info]) => String(info.username || "").toLowerCase() === q);
  if (!exact) exact = entries.find(([, info]) => String(info.username || "").toLowerCase().includes(q));
  return exact ? { uid: exact[0], ...exact[1] } : null;
}

async function sendVerifiedAdminCommand(targetUid, kind, payload) {
  if (!isOnlineAdmin() || !isOnlineInServer()) return false;
  const sb = getSupabaseClient();
  if (!sb) return false;
  const { error } = await sb.rpc("admin_send_command", {
    p_server: onlineState.serverId,
    p_target: targetUid,
    p_kind: kind,
    p_payload: payload,
  });
  if (error) {
    showToast("🔒", "ADMIN NEGADO", friendlyRpcError(error, "Comando não autorizado."));
    return false;
  }
  return true;
}

async function applyVerifiedAdminCommand(cmd) {
  if (!cmd || !cmd.id || !onlineState.user || cmd.target_user_id !== onlineState.user.id || cmd.consumed_at) return;
  const sb = getSupabaseClient();
  if (!sb) return;
  const { data: acked, error } = await sb.rpc("ack_admin_command", { p_id: cmd.id });
  if (error || acked !== true) return;

  const by = cmd.issued_by_name || "Admin";
  const p = cmd.payload || {};
  if (cmd.kind === "tp" && typeof switchLocation === "function") {
    onlineState.pvpExitCountdown = 0;
    updatePvpExitBar();
    const tLoc = p.targetLoc || "yard";
    if (tLoc === "pvp_arena") {
      await enterPvpArena();
      return;
    }
    switchLocation(tLoc, Number(p.tx) || 0, Number(p.tz) || 0, 0, 0, 0.45, 15.0);
    showToast("🛡️", "TELEPORTADO PELO ADMIN", `${by} moveu você para ${LOCATION_LABELS[tLoc] || tLoc}!`);
  } else if (cmd.kind === "give") {
    const def = typeof getItemDef === "function" ? getItemDef(p.itemId) : null;
    if (def && typeof addItemToInventory === "function") {
      const q = Math.max(1, Math.floor(Number(p.qty) || 1));
      addItemToInventory(def.id, def.stackable ? q : 1);
      if (def.id === "escopeta") state.shotgunMag = SHOTGUN_MAG_SIZE;
      if (typeof sfx !== "undefined" && sfx.play) sfx.play("upgrade");
      if (typeof updateHUD === "function") updateHUD();
      if (typeof saveGame === "function") saveGame();
      showToast("🛡️", "PRESENTE DO ADMIN!", `${by} deu ${q}x ${def.name} para você!`);
    }
  } else if (cmd.kind === "money") {
    const val = Number(p.amount);
    if (Number.isFinite(val)) {
      state.money = Math.max(0, Math.round((state.money + val) * 100) / 100);
      if (typeof sfx !== "undefined" && sfx.play) sfx.play("sell");
      if (typeof updateHUD === "function") updateHUD();
      if (typeof saveGame === "function") saveGame();
      showToast("🛡️", "DINHEIRO DO ADMIN!", `${by} enviou ${formatBRL(val)}!`);
    }
  }
}

async function fetchPendingAdminCommands() {
  if (!isOnlineMode() || !onlineState.user) return;
  const sb = getSupabaseClient();
  if (!sb) return;
  try {
    const { data } = await sb
      .from("admin_commands")
      .select("*")
      .eq("target_user_id", onlineState.user.id)
      .is("consumed_at", null)
      .order("id", { ascending: true })
      .limit(10);
    if (Array.isArray(data)) {
      for (const cmd of data) await applyVerifiedAdminCommand(cmd);
    }
  } catch (_) {}
}

function adminTeleportPlayer(targetUid, targetName, loc, x = 0, z = 0) {
  if (!isOnlineAdmin() || !isOnlineInServer()) return false;
  sendVerifiedAdminCommand(targetUid, "tp", {
    targetLoc: loc,
    tx: Number(x) || 0,
    tz: Number(z) || 0,
  }).then((ok) => {
    if (ok) showToast("🛡️", "ADMIN TP", `Teleportou ${targetName} para ${LOCATION_LABELS[loc] || loc}!`);
  });
  return true;
}

function adminPullPlayerHere(targetUid, targetName) {
  return adminTeleportPlayer(targetUid, targetName, state.location, +player.pos.x.toFixed(2), +player.pos.z.toFixed(2));
}

function adminTeleportToPlayer(targetUid, targetName) {
  if (!isOnlineAdmin() || !isOnlineInServer()) return false;
  const rem = onlineState.remotes[targetUid];
  const info = onlineState.presenceMap[targetUid];
  const loc = (rem && rem.loc) || (info && info.loc) || "yard";
  const tx = rem ? rem.rawX : 0;
  const tz = rem ? rem.rawZ : -10;
  if (typeof switchLocation === "function") {
    switchLocation(loc, tx, tz, 0, 0, 0.45, 15.0);
  }
  closeOnlineModal();
  showToast("🛡️", "ADMIN TP", `Você foi até ${targetName} (${LOCATION_LABELS[loc] || loc})!`);
  return true;
}

function adminGiveItemToPlayer(targetUid, targetName, itemId, qty = 1) {
  if (!isOnlineAdmin() || !isOnlineInServer()) return false;
  const def = typeof getItemDef === "function" ? getItemDef(itemId) : null;
  if (!def) {
    showToast("❓", "ITEM INVÁLIDO", `Item "${itemId}" não encontrado.`);
    return false;
  }
  const amount = Math.max(1, Math.floor(Number(qty) || 1));
  sendVerifiedAdminCommand(targetUid, "give", { itemId: def.id, qty: amount }).then((ok) => {
    if (ok) showToast("🛡️", "ADMIN GIVE", `Enviou ${amount}x ${def.name} para ${targetName}!`);
  });
  return true;
}

function adminGiveMoneyToPlayer(targetUid, targetName, amount) {
  if (!isOnlineAdmin() || !isOnlineInServer()) return false;
  const val = Math.round(Number(amount) * 100) / 100;
  if (!Number.isFinite(val)) return false;
  sendVerifiedAdminCommand(targetUid, "money", { amount: val }).then((ok) => {
    if (ok) showToast("🛡️", "ADMIN DINHEIRO", `Enviou ${formatBRL(val)} para ${targetName}!`);
  });
  return true;
}

function showRemoteChatBubble(userId, text) {
  const remote = onlineState.remotes[userId];
  if (!remote || !remote.root) return;
  if (remote.chatSprite && remote.chatSprite.parent) remote.chatSprite.parent.remove(remote.chatSprite);
  remote.chatSprite = createRemoteChatSprite(text);
  remote.chatTimer = 5.5;
  remote.root.add(remote.chatSprite);
}

function sendOnlineChat(text) {
  const clean = String(text || "").trim().slice(0, 160);
  if (!clean) return;
  if (!isOnlineInServer()) {
    showToast("💬", "CHAT ONLINE", "Entre em um servidor Online para conversar no chat!");
    return;
  }
  appendOnlineChatMessage(onlineState.username || "Você", clean, false);
  onlineState.channel.send({
    type: "broadcast",
    event: "action",
    payload: { kind: "chat", uid: onlineState.user.id, name: onlineState.username || "Amigo", loc: state.location, text: clean },
  });
}

function broadcastOnlineAction(kind, data = {}) {
  if (!isOnlineInServer()) return;
  onlineState.channel.send({
    type: "broadcast",
    event: "action",
    payload: { kind, uid: onlineState.user.id, name: onlineState.username || "Amigo", loc: state.location, ...data },
  });
}

function handleRemoteAction(payload) {
  if (!payload || (onlineState.user && payload.uid === onlineState.user.id)) return;
  const myUid = onlineState.user ? onlineState.user.id : "";

  if (payload.kind === "chat") {
    appendOnlineChatMessage(payload.name || "Amigo", payload.text || "", false);
    showRemoteChatBubble(payload.uid, payload.text || "");
    if (typeof sfx !== "undefined" && sfx.play) sfx.play("phone_tap");
    return;
  }
  if (payload.kind === "item_drop") {
    spawnWorldItemDrop(payload);
    return;
  }
  if (payload.kind === "item_pickup") {
    removeWorldItemDrop(payload.dropId);
    return;
  }
  if (payload.kind === "pvp_join") {
    appendOnlineChatMessage("Arena PvP", `⚔️ ${payload.name || "Um amigo"} entrou na Grande Arena PvP!`, true);
    return;
  }
  if (payload.kind === "pvp_fx") {
    handleIncomingPvpFx(payload);
    return;
  }
  if (payload.kind === "pvp_kill_msg") {
    handlePvpKillMessage(payload);
    return;
  }

  if (payload.loc && payload.loc !== state.location) return;

  if (payload.kind === "pdf_ultimate") {
    const origin = new THREE.Vector3(Number(payload.x) || 0, Number(payload.y) || 1.0, Number(payload.z) || 0);
    const rad = Number(payload.r) || 10.0;
    if (typeof spawnShockwaveRing === "function") {
      spawnShockwaveRing(origin, 0xef4444, rad, 0.6);
      spawnShockwaveRing(origin, 0xfacc15, rad * 0.72, 0.48);
    }
    if (typeof spawnParticles === "function") {
      spawnParticles(origin, 0xfacc15, 28);
      spawnParticles(origin, 0xef4444, 22);
    }
    if (typeof sfx !== "undefined" && sfx.play) sfx.play("pdf_ultimate");
  } else if (payload.kind === "shotgun") {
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
    } else if (b === "lab15_fire") {
      if (typeof completeLab15FireEvent === "function" && state.lab15Fire && state.lab15Fire.active) {
        completeLab15FireEvent();
      }
    }
  }
}

// ============================================================================
// HOST DA SALA PARA MAPAS COMPARTILHADOS (ETEC: FILIPE, MARCELO & INCÊNDIO LAB 15)
// (Onça e Jacaré ficam locais pois o Sítio de cada jogador é privado!)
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
  // Onça e Jacaré pertencem ao sítio privado de cada jogador (sempre locais!)
  if (boss === "jaguar" || boss === "alligator") return false;
  if (!isOnlineClient() || !onlineState.channel) return false;
  onlineState.channel.send({
    type: "broadcast",
    event: "hit_boss",
    payload: { uid: onlineState.user.id, name: onlineState.username || "Amigo", boss, dmg: Math.max(1, Number(dmg) || 10), ...extra },
  });
  return true;
}

function handleHostBossHit(payload) {
  if (!isOnlineHost() || !payload) return;
  const dmg = Math.min(350, Math.max(1, Number(payload.dmg) || 10));

  if (payload.boss === "filipe" && typeof filipeEntity !== "undefined" && filipeEntity && filipeEntity.bossMode) {
    if (typeof damageFilipeBoss === "function") damageFilipeBoss(dmg, null, false, true);
    if (!filipeEntity.bossMode) broadcastOnlineAction("boss_defeated", { boss: "filipe", by: payload.name || "Amigo", loc: "etec" });
  } else if (payload.boss === "marcelo" && typeof marceloFightEntity !== "undefined" && marceloFightEntity && marceloFightEntity.active) {
    if (typeof damageMarceloBoss === "function") damageMarceloBoss(dmg, null, true);
  } else if (payload.boss === "lab15_fire" && state.lab15Fire && state.lab15Fire.active && typeof lab15FireSpots !== "undefined") {
    const sp = lab15FireSpots[Number(payload.spotIdx)];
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
  if (!isOnlineInServer() || !isOnlineHost()) return;
  const payload = {
    hostId: onlineState.user.id,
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
// CONEXÃO REALTIME NO SERVIDOR SELECIONADO (PRESENCE COM DIA & DINHEIRO)
// ============================================================================
async function syncOwnPresenceMetadata() {
  if (!isOnlineInServer()) return;
  try {
    await onlineState.channel.track({
      username: onlineState.username || "Macho",
      day: Math.max(1, Math.floor(Number(state.day) || 1)),
      money: Math.round((Number(state.money) || 0) * 100) / 100,
      loc: state.location || "yard",
      joinedAt: onlineState.joinedAt,
    });
  } catch (_) {}
}

async function connectOnlinePersonalChannel(myUid) {
  const sb = getSupabaseClient();
  if (!sb || !myUid) return;
  if (onlineState.personalChannel) {
    try { await sb.removeChannel(onlineState.personalChannel); } catch (_) {}
    onlineState.personalChannel = null;
  }
  const ch = sb
    .channel("usr_" + myUid)
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "admin_commands", filter: "target_user_id=eq." + myUid },
      (payload) => applyVerifiedAdminCommand(payload.new)
    )
    .on(
      "postgres_changes",
      { event: "UPDATE", schema: "public", table: "pvp_players", filter: "user_id=eq." + myUid },
      (payload) => handleServerPvpPlayerUpdate(payload.new)
    );
  onlineState.personalChannel = ch;
  ch.subscribe();
}

async function connectOnlineServer(serverId, serverName, roomToken) {
  const sb = getSupabaseClient();
  if (!sb || !onlineState.user || !roomToken) return;
  await disconnectOnlineServer();

  onlineState.serverId = serverId;
  onlineState.serverName = serverName || serverId;
  onlineState.roomToken = roomToken;
  onlineState.joinedAt = Date.now();
  onlineState.presenceMap = {};
  onlineState.chatLog = []; // Só guarda mensagens a partir do momento que entrou no servidor!
  renderOnlineChatFeed();

  const myUid = onlineState.user.id;
  const channel = sb.channel("srv:" + roomToken, {
    config: { private: true, presence: { key: myUid }, broadcast: { self: false } },
  });

  channel.on("presence", { event: "sync" }, () => {
    const pState = channel.presenceState();
    const nextMap = {};
    Object.keys(pState).forEach((uid) => {
      const meta = (pState[uid] && pState[uid][0]) || {};
      nextMap[uid] = {
        username: meta.username || "Amigo",
        day: Number(meta.day) || 1,
        money: Number(meta.money) || 40,
        loc: meta.loc || "yard",
        joinedAt: meta.joinedAt || Date.now(),
      };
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
    appendOnlineChatMessage("Sistema", `${meta.username || "Um amigo"} entrou no servidor "${onlineState.serverName}".`, true);
    if (isOnlineHost()) broadcastHostWorldState();
  });

  channel.on("presence", { event: "leave" }, ({ key }) => {
    if (key === myUid) return;
    removeRemoteAvatar(key);
    appendOnlineChatMessage("Sistema", `Um amigo saiu do servidor.`, true);
  });

  channel.on("broadcast", { event: "move" }, ({ payload }) => updateRemotePlayerTarget(payload));
  channel.on("broadcast", { event: "action" }, ({ payload }) => handleRemoteAction(payload));
  channel.on("broadcast", { event: "world_state" }, ({ payload }) => applyHostWorldState(payload));
  channel.on("broadcast", { event: "hit_boss" }, ({ payload }) => handleHostBossHit(payload));

  onlineState.channel = channel;
  channel.subscribe(async (status, err) => {
    if (status === "SUBSCRIBED") {
      await syncOwnPresenceMetadata();
      await pingCurrentServerHeartbeat();
      appendOnlineChatMessage("Sistema", `Conectado em "${onlineState.serverName}"! Use / p/ chat ou Menu Online p/ Arena PvP!`, true);
      updateOnlineHudBadge();
      renderOnlineModalContent();
    } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
      console.warn("[Online] Erro no canal privado:", status, err);
      showToast("⚠️", "ERRO NA SALA", "Falha ao conectar no canal da sala. Tente novamente.");
    }
  });
}

async function disconnectOnlineServer() {
  const prevServerId = onlineState.serverId;

  if (state.location === "pvp_arena") completeLeavePvpArena(true);
  clearAllWorldItemDrops();

  if (prevServerId) {
    const sb = getSupabaseClient();
    if (sb) {
      try {
        await sb.rpc("leave_game_server", { p_server: prevServerId });
      } catch (_) {}
    }
  }

  if (onlineState.channel) {
    try {
      const sb = getSupabaseClient();
      if (sb) await sb.removeChannel(onlineState.channel);
      else await onlineState.channel.unsubscribe();
    } catch (_) {}
    onlineState.channel = null;
  }
  onlineState.serverId = "";
  onlineState.serverName = "";
  onlineState.roomToken = "";
  onlineState.presenceMap = {};
  onlineState.chatLog = [];
  renderOnlineChatFeed();
  clearAllRemoteAvatars();
  updateOnlineHudBadge();
}

// ============================================================================
// LOOP POR FRAME: MOVIMENTO 12.5Hz + DELAY 20s ARENA + HEARTBEAT SERVIDOR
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
  updateWorldDrops(dt);

  if (onlineState.pvpRespawnInvuln > 0) {
    onlineState.pvpRespawnInvuln = Math.max(0, onlineState.pvpRespawnInvuln - dt);
  }

  // Contagem regressiva de 5 segundos para sair da Arena PvP
  if (state.location === "pvp_arena" && onlineState.pvpExitCountdown > 0) {
    const prevSec = Math.ceil(onlineState.pvpExitCountdown);
    onlineState.pvpExitCountdown = Math.max(0, onlineState.pvpExitCountdown - dt);
    const curSec = Math.ceil(onlineState.pvpExitCountdown);
    if (curSec !== prevSec) updatePvpExitBar();
    if (onlineState.pvpExitCountdown <= 0) {
      attemptCompleteLeavePvpArena();
    }
  }

  if (!isOnlineInServer()) return;

  // Faz mensagens antigas sumirem automaticamente da tela (ficando visíveis só ao abrir "/")
  onlineState.chatFadeAccum += dt;
  if (onlineState.chatFadeAccum >= 0.5) {
    onlineState.chatFadeAccum = 0;
    renderOnlineChatFeed();
  }

  // Heartbeat de cada membro no banco (a cada 15s) para manter a sala ativa e a contagem exata
  onlineState.serverHeartbeatAccum += dt;
  if (onlineState.serverHeartbeatAccum >= 15.0) {
    onlineState.serverHeartbeatAccum = 0;
    pingCurrentServerHeartbeat();
  }

  // Atualiza Presence (Dia / Dinheiro / Local) na tabela de jogadores online a cada 2s se mudou
  onlineState.presenceSyncAccum += dt;
  if (onlineState.presenceSyncAccum >= 2.0) {
    onlineState.presenceSyncAccum = 0;
    const pSig = `${state.day}|${Math.round(state.money)}|${state.location}`;
    if (pSig !== onlineState.lastPresenceSig) {
      onlineState.lastPresenceSig = pSig;
      syncOwnPresenceMetadata();
    }
  }

  // Atualiza Ranking de Dinheiro no Supabase a cada 15s se mudou
  onlineState.statsSyncAccum += dt;
  if (onlineState.statsSyncAccum >= 15.0) {
    onlineState.statsSyncAccum = 0;
    const sSig = `${state.day}|${Math.round(state.money)}|${onlineState.pvpKills}`;
    if (sSig !== onlineState.lastStatsSig) {
      onlineState.lastStatsSig = sSig;
      persistOnlineRankingRow();
    }
  }

  if (state.mode !== "start") {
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
    const vis = computeRemoteVisibilityAndOffset(remote);
    remote.root.visible = vis.visible;
    if (!vis.visible) return;
    remote.targetPos.set(remote.rawX + vis.xOff, remote.rawY, remote.rawZ);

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
// UI: LOGIN, LISTA DE SERVIDORES C/ SENHA, TABELA JOGADORES & RANKINGS SEPARADOS
// ============================================================================
function updateOnlineHudBadge() {
  const btn = document.getElementById("onlineHudBtn");
  const lbl = document.getElementById("onlineHudLabel");
  if (!btn || !lbl) return;
  if (isOnlineInServer()) {
    const count = Math.max(1, Object.keys(onlineState.presenceMap).length);
    lbl.textContent = state.location === "pvp_arena" ? `⚔️ PvP (${count})` : `${onlineState.isHost ? "👑 " : ""}Online (${count})`;
    btn.classList.add("online-active");
  } else if (isOnlineMode()) {
    lbl.textContent = "Servidores";
    btn.classList.add("online-active");
  } else {
    lbl.textContent = "Offline";
    btn.classList.remove("online-active");
  }
}

async function renderServerListUI() {
  const listEl = document.getElementById("onlineServersList");
  if (!listEl) return;
  listEl.innerHTML = `<div class="row-sub">Buscando servidores online...</div>`;
  const servers = await fetchOnlineServers();
  if (!servers.length) {
    listEl.innerHTML = `<div class="row-sub">Nenhum servidor online agora. Crie o primeiro abaixo com sua senha!</div>`;
    return;
  }
  listEl.innerHTML = servers
    .map((s) => {
      const isCurrent = isOnlineInServer() && onlineState.serverId === s.id;
      const hasPwd = !!s.has_password;
      return `<div class="online-row server-row ${isCurrent ? "top-rank" : ""}">
        <div>
          <strong>🟢 ${escHtml(s.name)}</strong> <span class="rank-sub">• Host: ${escHtml(s.host_name)} • 👥 ${s.player_count || 1}/${s.max_players || 20} • ${hasPwd ? "🔒 Com senha" : "🔓 Sem senha"}</span>
        </div>
        ${
          isCurrent
            ? `<span class="online-loc-pill">Conectado</span>`
            : `<button class="mini-btn green join-srv-btn" type="button" data-srv-id="${escHtml(s.id)}" data-srv-name="${escHtml(s.name)}" data-has-pwd="${hasPwd ? "1" : "0"}">${hasPwd ? "🔒 Entrar" : "🔓 Entrar"}</button>`
        }
      </div>`;
    })
    .join("");

  listEl.querySelectorAll(".join-srv-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const srvId = btn.getAttribute("data-srv-id");
      const srvName = btn.getAttribute("data-srv-name");
      const hasPwd = btn.getAttribute("data-has-pwd") === "1";
      const pwdInp = document.getElementById("onlineJoinPassInput");
      let pwd = pwdInp ? pwdInp.value.trim() : "";
      if (hasPwd && !pwd) {
        pwd = window.prompt(`🔒 Digite a senha do servidor "${srvName}":`) || "";
        if (!pwd) return;
      }
      const res = await joinProtectedServer(srvId, pwd);
      if (!res.ok) {
        showToast("🔒", "ACESSO NEGADO", res.error);
      } else {
        if (pwdInp) pwdInp.value = "";
        showToast("📡", "CONECTADO!", `Você entrou no servidor "${srvName}"!`);
        if (onlineState.openedFromStart || state.mode === "start") {
          onlineState.openedFromStart = false;
          const modal = document.getElementById("onlineModal");
          if (modal) modal.classList.add("hidden");
          if (typeof enterFarm === "function") enterFarm();
        } else {
          renderOnlineModalContent();
        }
      }
    });
  });
}

function setOnlineModalTab(tab) {
  const inServer = isOnlineInServer();
  // Arena PvP e Tabela de Jogadores só existem para quem está em um servidor!
  const targetTab = tab === "arena" && !inServer ? "servers" : tab;
  onlineState.activeModalTab = targetTab;

  const map = {
    arena: { btn: "onlineTabArenaBtn", pane: "onlineTabArena" },
    servers: { btn: "onlineTabServersBtn", pane: "onlineTabServers" },
    rankings: { btn: "onlineTabRankingsBtn", pane: "onlineTabRankings" },
  };
  Object.entries(map).forEach(([k, ids]) => {
    const b = document.getElementById(ids.btn);
    const p = document.getElementById(ids.pane);
    if (k === "arena") {
      if (b) b.classList.toggle("hidden", !inServer);
      if (p) p.classList.toggle("hidden", !inServer || targetTab !== "arena");
    } else {
      if (p) p.classList.toggle("hidden", targetTab !== k);
    }
    if (b) b.classList.toggle("active", targetTab === k);
  });
}

async function renderOnlineModalContent() {
  const statusEl = document.getElementById("onlineModalStatus");
  const titleEl = document.getElementById("onlineModalTitle");
  const badgeEl = document.getElementById("onlineModalBadge");
  const playersEl = document.getElementById("onlinePlayersTableBody");
  const killsEl = document.getElementById("onlineKillsRankingList");
  const moneyEl = document.getElementById("onlineMoneyRankingList");
  const loginSwitchBtn = document.getElementById("onlineOpenAuthBtn");
  const leaveServerBtn = document.getElementById("onlineLeaveServerBtn");
  const logoutBtn = document.getElementById("onlineLogoutBtn");
  const pvpBtn = document.getElementById("onlinePvpArenaBtn");
  const pvpStatsEl = document.getElementById("onlineMyPvpStats");
  if (!statusEl) return;

  const inServer = isOnlineInServer();
  setOnlineModalTab(onlineState.activeModalTab);

  if (titleEl) titleEl.textContent = inServer ? `🌐 ${onlineState.serverName}` : "🌐 Servidores Online";
  if (badgeEl) badgeEl.textContent = inServer ? "SERVIDOR CONECTADO • ARENA PVP" : "ESCOLHA OU CRIE UM SERVIDOR";

  if (pvpBtn) {
    if (state.location === "pvp_arena") {
      pvpBtn.textContent =
        onlineState.pvpExitCountdown > 0
          ? `⏳ Saindo da Arena (${Math.ceil(onlineState.pvpExitCountdown)}s)`
          : "🏡 Sair da Arena PvP (5s)";
      pvpBtn.classList.remove("pvp-cta-btn");
    } else {
      pvpBtn.textContent = "⚔️ Entrar na Arena PvP (+R$ 250 / Kill)";
      pvpBtn.classList.add("pvp-cta-btn");
    }
  }

  if (isOnlineMode()) {
    const count = inServer ? Math.max(1, Object.keys(onlineState.presenceMap).length) : 0;
    const admTag = isOnlineAdmin() ? ` <span class="admin-badge-pill">🛡️ ADMIN</span>` : "";
    statusEl.innerHTML = inServer
      ? `👤 <strong>${escHtml(onlineState.username)}</strong>${admTag} • 👥 ${count}/20 • ${onlineState.isHost ? "👑 Host" : "Jogador"}`
      : `👤 <strong>${escHtml(onlineState.username)}</strong>${admTag} • Entre ou crie um servidor abaixo`;
    if (pvpStatsEl) {
      pvpStatsEl.innerHTML = `<span>⚔️ Kills: <strong>${onlineState.pvpKills}</strong></span><span>💀 Mortes: <strong>${onlineState.pvpDeaths}</strong></span><span>🏆 Prêmios: <strong>${formatBRL(onlineState.pvpPrizeMoney)}</strong></span><span>💰 Caixa: <strong>${formatBRL(state.money)}</strong></span>`;
    }
    if (loginSwitchBtn) loginSwitchBtn.classList.add("hidden");
    if (leaveServerBtn) leaveServerBtn.classList.toggle("hidden", !inServer);
    if (logoutBtn) logoutBtn.classList.remove("hidden");
  } else {
    statusEl.innerHTML = `Modo Offline • Faça login para entrar em servidores`;
    if (loginSwitchBtn) loginSwitchBtn.classList.remove("hidden");
    if (leaveServerBtn) leaveServerBtn.classList.add("hidden");
    if (logoutBtn) logoutBtn.classList.add("hidden");
  }

  // Lista de servidores online
  renderServerListUI();

  // Tabela de Jogadores (só renderizada quando está dentro de um servidor)
  if (playersEl && inServer) {
    const entries = Object.entries(onlineState.presenceMap);
    if (!entries.length) {
      playersEl.innerHTML = `<tr><td colspan="5" class="online-empty-cell">Carregando jogadores...</td></tr>`;
    } else {
      playersEl.innerHTML = entries
        .map(([uid, info]) => {
          const isMe = uid === onlineState.user.id;
          const isH = uid === onlineState.hostUserId;
          const loc = isMe ? state.location : (onlineState.remotes[uid] && onlineState.remotes[uid].loc) || info.loc || "yard";
          const locName = (typeof LOCATION_LABELS !== "undefined" && LOCATION_LABELS[loc]) || loc;
          const pDay = isMe ? state.day : Number(info.day) || 1;
          const pMoney = isMe ? state.money : Number(info.money) || 40;
          const isAdm = isOnlineAdmin();
          const adminBtns =
            isAdm && !isMe
              ? `<div class="admin-btn-row"><button class="mini-btn adm-pull-btn" type="button" data-uid="${escHtml(uid)}" data-name="${escHtml(info.username)}" title="Puxar jogador até você">⚡ Puxar</button>
                 <button class="mini-btn adm-goto-btn" type="button" data-uid="${escHtml(uid)}" data-name="${escHtml(info.username)}" title="Ir até o jogador">🧭 Ir</button>
                 <button class="mini-btn adm-give-btn" type="button" data-uid="${escHtml(uid)}" data-name="${escHtml(info.username)}" title="Dar item ao jogador">🎁 Item</button></div>`
              : "";
          const actionHtml = isMe ? `<span class="rank-sub">Você</span>` : adminBtns || `<span class="rank-sub">Online</span>`;
          return `<tr>
            <td><strong>${isH ? "👑 " : ""}${escHtml(info.username)}</strong></td>
            <td><span class="online-loc-pill">${escHtml(locName)}</span></td>
            <td><strong>Dia ${pDay}</strong></td>
            <td><strong>${typeof formatBRL === "function" ? formatBRL(pMoney) : "R$ " + pMoney}</strong></td>
            <td>${actionHtml}</td>
          </tr>`;
        })
        .join("");

      playersEl.querySelectorAll(".adm-pull-btn").forEach((b) => {
        b.addEventListener("click", () => adminPullPlayerHere(b.getAttribute("data-uid"), b.getAttribute("data-name")));
      });
      playersEl.querySelectorAll(".adm-goto-btn").forEach((b) => {
        b.addEventListener("click", () => adminTeleportToPlayer(b.getAttribute("data-uid"), b.getAttribute("data-name")));
      });
      playersEl.querySelectorAll(".adm-give-btn").forEach((b) => {
        b.addEventListener("click", () => {
          const tName = b.getAttribute("data-name");
          const raw = window.prompt(`🎁 Dar item para ${tName} (ex: escopeta 1, bala_escopeta 20, bomba_caseira 5, pao 10):`);
          if (!raw) return;
          const [itemId, qtyStr] = raw.trim().split(/\s+/);
          adminGiveItemToPlayer(b.getAttribute("data-uid"), tName, itemId, Number(qtyStr) || 1);
        });
      });
    }
  }

  // Ranking SEPARADO 1: Kills (PvP)
  if (killsEl) {
    killsEl.innerHTML = `<div class="row-sub">Carregando ranking de kills...</div>`;
    const kRows = await fetchKillsRanking();
    killsEl.innerHTML = !kRows.length
      ? `<div class="row-sub">Nenhuma kill registrada ainda.</div>`
      : kRows
          .map((r, i) => {
            const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`;
            const prize = typeof formatBRL === "function" ? formatBRL(Number(r.prize_money) || 0) : `R$ ${r.prize_money || 0}`;
            return `<div class="online-row rank-row ${i < 3 ? "top-rank" : ""}"><span><strong class="rank-pos">${medal}</strong> <strong>${escHtml(r.username)}</strong> <small class="rank-sub">(${r.deaths || 0} 💀 • Prêmio ${prize})</small></span><span class="kills-pill">⚔️ ${r.kills || 0}</span></div>`;
          })
          .join("");
  }

  // Ranking SEPARADO 2: Dinheiro
  if (moneyEl) {
    moneyEl.innerHTML = `<div class="row-sub">Carregando ranking de dinheiro...</div>`;
    const mRows = await fetchMoneyRanking();
    moneyEl.innerHTML = !mRows.length
      ? `<div class="row-sub">Nenhum jogador no ranking ainda.</div>`
      : mRows
          .map((r, i) => {
            const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`;
            const moneyStr = typeof formatBRL === "function" ? formatBRL(Number(r.money) || 0) : `R$ ${r.money || 0}`;
            return `<div class="online-row rank-row ${i < 3 ? "top-rank" : ""}"><span><strong class="rank-pos">${medal}</strong> <strong>${escHtml(r.username)}</strong> <small class="rank-sub">(Dia ${r.day || 1})</small></span><span class="money-pill-rank">💰 ${moneyStr}</span></div>`;
          })
          .join("");
  }
}

function openOnlineModal(fromStart = false) {
  const modal = document.getElementById("onlineModal");
  if (!modal || state.isSleeping || state.mode === "dead") return;
  if (typeof exitFirstPersonPointerLock === "function") exitFirstPersonPointerLock();
  if (typeof clearActiveInputs === "function") clearActiveInputs();
  if (typeof closeAllModals === "function") closeAllModals();
  onlineState.openedFromStart = !!(fromStart || state.mode === "start");
  if (onlineState.openedFromStart) {
    if (typeof startScreen !== "undefined" && startScreen) startScreen.classList.add("hidden");
    const authM = document.getElementById("authModal");
    if (authM) authM.classList.add("hidden");
  } else {
    state.mode = "modal";
  }
  onlineState.activeModalTab = isOnlineInServer() ? "arena" : "servers";
  // Limpa inputs de senha ao abrir para evitar autofill do navegador criar cadeado fantasma
  const jp = document.getElementById("onlineJoinPassInput");
  const np = document.getElementById("onlineNewServerPass");
  if (jp) jp.value = "";
  if (np) np.value = "";
  modal.classList.remove("hidden");
  renderOnlineModalContent();
}

function closeOnlineModal() {
  const modal = document.getElementById("onlineModal");
  if (modal) modal.classList.add("hidden");
  if (onlineState.openedFromStart) {
    onlineState.openedFromStart = false;
    state.mode = "start";
    if (typeof startScreen !== "undefined" && startScreen) startScreen.classList.remove("hidden");
  } else if (state.mode === "modal") {
    state.mode = "playing";
  }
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

async function finishOnlineLogin(user, preferredUsername, openServerBrowser = true) {
  onlineState.user = user;
  onlineState.enabled = true;
  await loadOrInitOnlineProfile(user, preferredUsername);
  await connectOnlinePersonalChannel(user.id);
  fetchPendingAdminCommands();
  await syncCloudSaveOnLogin();
  updateOnlineHudBadge();
  setAuthMessage("");
  if (typeof saveInfoLine !== "undefined" && saveInfoLine) {
    saveInfoLine.textContent = `🌐 Online como ${onlineState.username} • Cloud Save ativo • Escolha ou crie um servidor!`;
  }
  const authM = document.getElementById("authModal");
  if (authM) authM.classList.add("hidden");
  if (openServerBrowser) {
    // Vai direto para a tela de servidores (sem entrar no mapa antes!)
    openOnlineModal(true);
  } else {
    hideAuthModalAndShowStart();
  }
}

async function handleAuthSubmit(mode) {
  const sb = getSupabaseClient();
  if (!sb) {
    setAuthMessage("SDK do Supabase indisponível. Use Continuar Offline.", true);
    return;
  }
  const userInp = document.getElementById("authUsernameInput");
  const emailInp = document.getElementById("authEmailInput");
  const passInp = document.getElementById("authPasswordInput");

  const username = String(userInp ? userInp.value : "").trim();
  const password = String(passInp ? passInp.value : "");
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
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: { username } } });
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
        await finishOnlineLogin(loginRes.data.user, username);
        return;
      }
      await finishOnlineLogin(data.user, username);
    } else {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        setAuthMessage("Usuário/e-mail ou senha incorretos.", true);
        return;
      }
      await finishOnlineLogin(data.user, username);
    }
  } catch (err) {
    setAuthMessage(`Falha de conexão: ${err.message || err}`, true);
  }
}

async function logoutToOffline() {
  if (onlineState.cloudSaveDirty) await uploadCloudSave();
  await disconnectOnlineServer();
  const sb = getSupabaseClient();
  if (sb) {
    if (onlineState.personalChannel) {
      try { await sb.removeChannel(onlineState.personalChannel); } catch (_) {}
      onlineState.personalChannel = null;
    }
    try {
      await sb.auth.signOut();
    } catch (_) {}
  }
  onlineState.enabled = false;
  onlineState.user = null;
  onlineState.username = "";
  onlineState.isAdmin = false;
  onlineState.isHost = false;
  onlineState.hostUserId = null;
  onlineState.cloudSaveDirty = false;
  onlineState.chatLog = [];
  renderOnlineChatFeed();
  updateOnlineHudBadge();
  closeOnlineModal();
  if (typeof showToast === "function") showToast("🚜", "MODO OFFLINE", "Você saiu da conta Online. Seu sítio local continua intacto!");
}

function bindOnlineUI() {
  const byId = (id) => document.getElementById(id);
  if (byId("authLoginBtn")) byId("authLoginBtn").addEventListener("click", () => handleAuthSubmit("login"));
  if (byId("authSignupBtn")) byId("authSignupBtn").addEventListener("click", () => handleAuthSubmit("signup"));
  if (byId("authOfflineBtn")) {
    byId("authOfflineBtn").addEventListener("click", () => {
      onlineState.enabled = false;
      updateOnlineHudBadge();
      hideAuthModalAndShowStart();
    });
  }
  if (byId("startOnlineSwitchBtn")) {
    byId("startOnlineSwitchBtn").addEventListener("click", () => {
      if (isOnlineMode()) openOnlineModal(true);
      else showAuthModal();
    });
  }
  if (byId("onlineHudBtn")) byId("onlineHudBtn").addEventListener("click", () => openOnlineModal(false));
  if (byId("closeOnlineModalBtn")) byId("closeOnlineModalBtn").addEventListener("click", closeOnlineModal);
  if (byId("onlineRefreshServersBtn")) byId("onlineRefreshServersBtn").addEventListener("click", renderServerListUI);
  ["onlineTabArenaBtn", "onlineTabServersBtn", "onlineTabRankingsBtn"].forEach((id) => {
    const b = byId(id);
    if (b) b.addEventListener("click", () => setOnlineModalTab(b.getAttribute("data-tab")));
  });
  if (byId("onlineLeaveServerBtn")) {
    byId("onlineLeaveServerBtn").addEventListener("click", async () => {
      await disconnectOnlineServer();
      onlineState.activeModalTab = "servers";
      renderOnlineModalContent();
      showToast("🚪", "SAIU DO SERVIDOR", "Escolha outro servidor ou crie um novo!");
    });
  }

  if (byId("onlineCreateServerBtn")) {
    byId("onlineCreateServerBtn").addEventListener("click", async () => {
      const nameInp = byId("onlineNewServerName");
      const passInp = byId("onlineNewServerPass");
      const res = await createAndJoinServer(nameInp ? nameInp.value : "", passInp ? passInp.value : "");
      if (!res.ok) {
        showToast("🔒", "ERRO NO SERVIDOR", res.error);
      } else {
        const hasPwd = Boolean(passInp && passInp.value.trim());
        if (nameInp) nameInp.value = "";
        if (passInp) passInp.value = "";
        showToast("🟢", "SERVIDOR CRIADO!", `Servidor "${onlineState.serverName}" online (${hasPwd ? "com senha" : "público"})!`);
        if (onlineState.openedFromStart || state.mode === "start") {
          onlineState.openedFromStart = false;
          const modal = document.getElementById("onlineModal");
          if (modal) modal.classList.add("hidden");
          if (typeof enterFarm === "function") enterFarm();
        } else {
          renderOnlineModalContent();
        }
      }
    });
  }

  if (byId("onlinePvpArenaBtn")) {
    byId("onlinePvpArenaBtn").addEventListener("click", () => {
      if (state.location === "pvp_arena") requestLeavePvpArena();
      else enterPvpArena();
    });
  }

  if (byId("pvpExitCancelBtn")) {
    byId("pvpExitCancelBtn").addEventListener("click", () => cancelLeavePvpArena("Você decidiu continuar lutando na Arena PvP!"));
  }

  ["pvpExitBar"].forEach((id) => {
    const el = byId(id);
    if (el) {
      el.addEventListener("pointerdown", (e) => e.stopPropagation());
      el.addEventListener("mousedown", (e) => e.stopPropagation());
      el.addEventListener("touchstart", (e) => e.stopPropagation());
    }
  });
  if (byId("touchDropBtn")) {
    byId("touchDropBtn").addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropHeldItem(false);
    });
  }

  // Ao fechar a aba, envia Cloud Save pendente e sai da sala via RPC com keepalive
  window.addEventListener("beforeunload", () => {
    if (!isOnlineMode() || !onlineState.user) return;
    const tokenKey = Object.keys(localStorage).find((k) => k.startsWith("sb-") && k.endsWith("-auth-token"));
    let jwt = "";
    try {
      if (tokenKey) {
        const parsed = JSON.parse(localStorage.getItem(tokenKey) || "{}");
        if (parsed && parsed.access_token) jwt = parsed.access_token;
      }
    } catch (_) {}
    if (!jwt) return;
    const headers = { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${jwt}`, "Content-Type": "application/json" };

    if (onlineState.cloudSaveDirty) {
      try {
        const data = readLocalSaveObject();
        if (data) {
          const body = JSON.stringify({
            user_id: onlineState.user.id,
            data,
            client_saved_at: new Date(Number(data.savedAt) || Date.now()).toISOString(),
            updated_at: new Date().toISOString(),
          });
          if (body.length < 60000) {
            fetch(`${SUPABASE_URL}/rest/v1/player_saves?on_conflict=user_id`, {
              method: "POST",
              headers: { ...headers, Prefer: "resolution=merge-duplicates" },
              body,
              keepalive: true,
            });
          }
        }
      } catch (_) {}
    }

    if (isOnlineInServer() && onlineState.serverId) {
      try {
        fetch(`${SUPABASE_URL}/rest/v1/rpc/leave_game_server`, {
          method: "POST",
          headers,
          body: JSON.stringify({ p_server: onlineState.serverId }),
          keepalive: true,
        });
      } catch (_) {}
    }
  });

  if (byId("onlineOpenAuthBtn")) {
    byId("onlineOpenAuthBtn").addEventListener("click", () => {
      closeOnlineModal();
      state.mode = "start";
      if (typeof hud !== "undefined" && hud) hud.classList.add("hidden");
      showAuthModal();
    });
  }
  if (byId("onlineLogoutBtn")) byId("onlineLogoutBtn").addEventListener("click", logoutToOffline);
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
      await finishOnlineLogin(data.session.user, "");
      return;
    }
  } catch (err) {
    console.warn("[Online] Sessão não restaurada:", err);
  }

  showAuthModal();
}
