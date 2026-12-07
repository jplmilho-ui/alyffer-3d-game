// Shop Modal Logic (suporta modo completo da Cooperativa OU compra focada de 1 Canteiro / 1 Terreno!)
let shopModalContext = { mode: "full" };

function openShopModal(opts = null) {
  if (state.isSleeping || state.mode === "dead" || state.mode === "start") return;
  clearActiveInputs();
  closeAllModals();
  shopModalContext = opts && typeof opts === "object" ? opts : { mode: "full" };
  state.mode = "modal";
  renderShopModal();
  shopModal.classList.remove("hidden");
}

function closeShopModal() {
  shopModal.classList.add("hidden");
  state.mode = "playing";
}

function openCookModal() {
  if (!cookModal || state.isSleeping || state.mode === "dead" || state.mode === "start") return;
  clearActiveInputs();
  closeAllModals();
  state.mode = "modal";
  renderCookModal();
  cookModal.classList.remove("hidden");
}

function closeCookModal() {
  if (!cookModal) return;
  cookModal.classList.add("hidden");
  state.mode = "playing";
}

function renderCookModal() {
  if (!cookRecipesList) return;
  cookRecipesList.innerHTML = "";
  KITCHEN_RECIPES.forEach((rec) => {
    const canCook = canFulfillReq(rec.req);
    const ownedQty = state.inventory[rec.id] || 0;
    const sellPrice = getCropSellPrice(rec.id);
    const row = document.createElement("div");
    row.className = "row-card";
    row.innerHTML = `
      <div class="row-info">
        <span class="row-emoji">${rec.emoji}</span>
        <div>
          <div class="row-title">${rec.name} (Na cesta: ${ownedQty})</div>
          <div class="row-sub">Ingredientes: <strong>${rec.reqLabel}</strong><br/>Venda no Terminal: <strong>${formatBRL(sellPrice)}</strong> • Comer: ${rec.eatEffect.msg}</div>
        </div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
        <button class="mini-btn green cook-make-btn" ${canCook ? "" : "disabled"}>🍳 Cozinhar</button>
        <button class="mini-btn cook-eat-btn" ${ownedQty > 0 ? "" : "disabled"}>😋 Comer (${ownedQty})</button>
      </div>
    `;
    row.querySelector(".cook-make-btn").addEventListener("click", () => {
      if (!canFulfillReq(rec.req)) return;
      if (!canAddItemToInventory(rec.id, 1)) {
        sfx.play("error");
        showToast("🎒", "MOCHILA LOTADA!", "Libere 1 slot no Inventário (I) antes de cozinhar!");
        return;
      }
      consumeReq(rec.req);
      addItemToInventory(rec.id, 1);
      if (typeof trackGoalProgress === "function") trackGoalProgress("cook", 1);
      sfx.play("cook");
      spawnFloatingText(STOVE_POS, `+1 ${rec.emoji}`, "#facc15");
      
      updateHUD();
      renderCookModal();
      saveGame();
    });
    row.querySelector(".cook-eat-btn").addEventListener("click", () => {
      if ((state.inventory[rec.id] || 0) <= 0) return;
      removeItemFromInventory(rec.id, 1, false);
      state.playerHp = Math.min(state.maxHp, rec.eatEffect.hp || state.maxHp);
      state.energyTimer = Math.max(state.energyTimer, rec.eatEffect.energy || 60);
      if (rec.eatEffect.insanityDelta) {
        state.insanity = THREE.MathUtils.clamp(state.insanity + rec.eatEffect.insanityDelta, 0, 100);
        state.isCrazy = state.insanity >= 100;
      }
      sfx.play("upgrade");
      
      updateHUD();
      renderCookModal();
      saveGame();
    });
    cookRecipesList.appendChild(row);
  });
}

function getLandPurchaseDef(landId) {
  if (landId === 1) {
    return {
      id: 1,
      emoji: "🌾",
      title: "Pasto Oeste",
      sub: "Estábulo grande, +8 animais e 12 canteiros.",
      cost: 3500,
      owned: state.landLevel >= 1,
      available: true,
      buy: () => {
        state.landLevel = 1;
        syncUnlockedPlots();
        showToast("🌾", "Pasto Oeste desbloqueado", "Estábulo e +8 animais liberados.");
      },
    };
  }
  return {
    id: 2,
    emoji: "🚜",
    title: "Fazenda Leste",
    sub: state.landLevel < 1 ? "Requer Pasto Oeste primeiro." : "Acesso ao Lago, +8 animais e 12 canteiros.",
    cost: 8500,
    owned: state.landLevel >= 2,
    available: state.landLevel >= 1,
    buy: () => {
      state.landLevel = 2;
      syncUnlockedPlots();
      showToast("🚜", "Fazenda Leste desbloqueada", "Lago e +8 animais liberados.");
    },
  };
}

function renderShopModal() {
  shopMoneyVal.textContent = formatBRL(state.money);
  shopItemsList.innerHTML = "";

  const mode = (shopModalContext && shopModalContext.mode) || "full";
  if (typeof shopModalPanel !== "undefined" && shopModalPanel) {
    shopModalPanel.classList.toggle("wide", mode === "full");
  }

  // === MODO FOCADO 1: COMPRAR SOMENTE O CANTEIRO SELECIONADO ===
  if (mode === "plot" && shopModalContext.plot) {
    const plot = shopModalContext.plot;
    const zoneName =
      plot.landReq === 1 ? "Pasto Oeste" : plot.landReq === 2 ? "Fazenda Leste" : "Horta Principal";
    const zoneTotal = plot.landReq === 0 ? 36 : 12;
    const zoneOwned = getZoneUnlockedCount(plot.landReq || 0);
    const price = getSinglePlotPrice(plot);
    const canBuy = !plot.unlocked && state.money >= price;

    if (typeof shopModalBadge !== "undefined" && shopModalBadge) {
      shopModalBadge.textContent = `${zoneName.toUpperCase()} • COMPRA INDIVIDUAL`;
    }
    if (typeof shopModalTitle !== "undefined" && shopModalTitle) {
      shopModalTitle.textContent = `🌱 Canteiro #${plot.index + 1}`;
    }

    const row = document.createElement("div");
    row.className = "row-card";
    row.innerHTML = `
      <div class="row-info">
        <span class="row-emoji">🌱</span>
        <div>
          <div class="row-title">Canteiro #${plot.index + 1}</div>
          <div class="row-sub">${zoneName} (${zoneOwned}/${zoneTotal})</div>
        </div>
      </div>
      <button class="mini-btn green" type="button" ${canBuy ? "" : "disabled"}>
        ${plot.unlocked ? "Já Comprado ✓" : `Comprar ${formatBRL(price)}`}
      </button>
    `;
    row.querySelector("button").addEventListener("click", () => {
      if (plot.unlocked || state.money < price) return;
      state.money -= price;
      unlockSinglePlot(plot);
      sfx.play("upgrade");
      updateHUD();
      saveGame();
      closeShopModal();
    });
    shopItemsList.appendChild(row);
    return;
  }

  // === MODO FOCADO 2: COMPRAR SOMENTE O TERRENO BLOQUEADO ATUAL ===
  if (mode === "land" && shopModalContext.landId) {
    const it = getLandPurchaseDef(shopModalContext.landId);
    const canBuy = !it.owned && it.available && state.money >= it.cost;

    if (typeof shopModalBadge !== "undefined" && shopModalBadge) {
      shopModalBadge.textContent = "EXPANSÃO DA FAZENDA • PAU ARCADO";
    }
    if (typeof shopModalTitle !== "undefined" && shopModalTitle) {
      shopModalTitle.textContent = it.id === 1 ? "🌾 Pasto Oeste" : "🚜 Fazenda Leste";
    }

    const row = document.createElement("div");
    row.className = "row-card";
    row.innerHTML = `
      <div class="row-info">
        <span class="row-emoji">${it.emoji}</span>
        <div>
          <div class="row-title">${it.title}</div>
          <div class="row-sub">${it.sub}</div>
        </div>
      </div>
      <button class="mini-btn green" type="button" ${canBuy ? "" : "disabled"}>
        ${it.owned ? "Comprado ✓" : !it.available ? "Compre Pasto Oeste Primeiro" : `Comprar ${formatBRL(it.cost)}`}
      </button>
    `;
    row.querySelector("button").addEventListener("click", () => {
      if (it.owned || !it.available || state.money < it.cost) return;
      state.money -= it.cost;
      it.buy();
      sfx.play("upgrade");
      updateHUD();
      saveGame();
      closeShopModal();
    });
    shopItemsList.appendChild(row);
    return;
  }


  // === MODO FOCADO 3: COMPRAR ESTRUTURA EXCLUSIVA DO TERRENO ===
  if (mode === "structure_buy" && shopModalContext.structureId && LAND_STRUCTURES[shopModalContext.structureId]) {
    const def = LAND_STRUCTURES[shopModalContext.structureId];
    const owned = !!(state.landStructures && state.landStructures[def.id]);
    const canBuy = !owned && state.money >= def.cost;

    if (typeof shopModalBadge !== "undefined" && shopModalBadge) {
      shopModalBadge.textContent = `${def.zoneName.toUpperCase()} • ESTRUTURA EXCLUSIVA`;
    }
    if (typeof shopModalTitle !== "undefined" && shopModalTitle) {
      shopModalTitle.textContent = `${def.emoji} ${def.name}`;
    }

    const row = document.createElement("div");
    row.className = "row-card";
    row.innerHTML = `
      <div class="row-info">
        <span class="row-emoji">${def.emoji}</span>
        <div>
          <div class="row-title">Construir ${def.name}</div>
          <div class="row-sub">${def.desc}</div>
        </div>
      </div>
      <button class="mini-btn green" type="button" ${canBuy ? "" : "disabled"}>
        ${owned ? "Construído ✓" : `Construir ${formatBRL(def.cost)}`}
      </button>
    `;
    row.querySelector("button").addEventListener("click", () => {
      if (owned || state.money < def.cost) return;
      state.money -= def.cost;
      state.landStructures[def.id] = true;
      syncLandExpansion();
      sfx.play("upgrade");
      spawnParticles(new THREE.Vector3(def.x, 1.4, def.z), 0xfacc15, 26);
      spawnParticles(new THREE.Vector3(def.x, 1.0, def.z), 0x4ade80, 18);
      showDayBanner(`${def.emoji} ${def.name.toUpperCase()} CONSTRUÍDA NO ${def.zoneName.toUpperCase()}!`);
      updateHUD();
      saveGame();
      closeShopModal();
    });
    shopItemsList.appendChild(row);
    return;
  }

  // === MODO FOCADO 4: QUEIJARIA CAIPIRA ===
  if (mode === "queijaria") {
    if (typeof shopModalBadge !== "undefined" && shopModalBadge) shopModalBadge.textContent = "PASTO OESTE • QUEIJARIA CAIPIRA";
    if (typeof shopModalTitle !== "undefined" && shopModalTitle) shopModalTitle.textContent = "🧀 Queijaria Caipira";
    const milkQty = getItemCount("leite_fresco");
    const cheeseQty = getItemCount("queijo_mineiro");
    const cheeseVal = getCropSellPrice("queijo_mineiro");
    const row = document.createElement("div");
    row.className = "row-card";
    row.innerHTML = `
      <div class="row-info">
        <span class="row-emoji">🧀</span>
        <div>
          <div class="row-title">Produzir Queijo Mineiro Artesanal (Você tem: ${cheeseQty}x)</div>
          <div class="row-sub">Usa <strong>1x Leite Fresco 🥛</strong> (você tem ${milkQty}x) • Vende por ~<strong>${formatBRL(cheeseVal)}</strong> no Terminal CLP!</div>
        </div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
        <button class="mini-btn green q-one" type="button" ${milkQty >= 1 ? "" : "disabled"}>Fazer 1x</button>
        <button class="mini-btn green q-all" type="button" ${milkQty >= 2 ? "" : "disabled"}>Fazer Tudo (${milkQty}x)</button>
      </div>
    `;
    const makeCheese = (qty) => {
      if (qty <= 0 || getItemCount("leite_fresco") < qty) return;
      if (!canAddItemToInventory("queijo_mineiro", qty)) {
        sfx.play("error");
        showToast("🎒", "MOCHILA LOTADA!", "Libere 1 slot no Inventário (I)!");
        return;
      }
      removeItemFromInventory("leite_fresco", qty, false);
      addItemToInventory("queijo_mineiro", qty);
      sfx.play("cook");
      spawnParticles(new THREE.Vector3(LAND_STRUCTURES.queijaria.x, 1.5, LAND_STRUCTURES.queijaria.z), 0xfacc15, 16);
      spawnFloatingText(new THREE.Vector3(LAND_STRUCTURES.queijaria.x, 1.8, LAND_STRUCTURES.queijaria.z), `+${qty}x 🧀 Queijo Mineiro!`, "#facc15");
      updateHUD();
      saveGame();
      renderShopModal();
    };
    row.querySelector(".q-one").addEventListener("click", () => makeCheese(1));
    row.querySelector(".q-all").addEventListener("click", () => makeCheese(milkQty));
    shopItemsList.appendChild(row);
    return;
  }

  // === MODO FOCADO 5: MOINHO DE TRIGO ===
  if (mode === "moinho") {
    if (typeof shopModalBadge !== "undefined" && shopModalBadge) shopModalBadge.textContent = "PASTO OESTE • MOINHO DE TRIGO";
    if (typeof shopModalTitle !== "undefined" && shopModalTitle) shopModalTitle.textContent = "🌬️ Moinho de Trigo";
    const wheatQty = getItemCount("trigo");
    const breadQty = getItemCount("pao");
    const maxMake = Math.floor(wheatQty / 2);
    const row = document.createElement("div");
    row.className = "row-card";
    row.innerHTML = `
      <div class="row-info">
        <span class="row-emoji">🍞</span>
        <div>
          <div class="row-title">Moer Trigo &amp; Assar Pão Caseiro (Você tem: ${breadQty}x)</div>
          <div class="row-sub">Receita econômica do Moinho: <strong>2x Trigo 🌾 → 1x Pão Caseiro 🍞</strong> (você tem ${wheatQty}x Trigo)</div>
        </div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
        <button class="mini-btn green m-one" type="button" ${maxMake >= 1 ? "" : "disabled"}>+1 Pão (2 🌾)</button>
        <button class="mini-btn green m-all" type="button" ${maxMake >= 2 ? "" : "disabled"}>Fazer ${maxMake}x</button>
      </div>
    `;
    const millBread = (qty) => {
      if (qty <= 0 || getItemCount("trigo") < qty * 2) return;
      if (!canAddItemToInventory("pao", qty)) {
        sfx.play("error");
        showToast("🎒", "MOCHILA LOTADA!", "Libere 1 slot no Inventário (I)!");
        return;
      }
      removeItemFromInventory("trigo", qty * 2, false);
      addItemToInventory("pao", qty);
      sfx.play("cook");
      spawnParticles(new THREE.Vector3(LAND_STRUCTURES.moinho.x, 1.8, LAND_STRUCTURES.moinho.z), 0xfde047, 16);
      spawnFloatingText(new THREE.Vector3(LAND_STRUCTURES.moinho.x, 2.2, LAND_STRUCTURES.moinho.z), `+${qty}x 🍞 Pão Caseiro!`, "#facc15");
      updateHUD();
      saveGame();
      renderShopModal();
    };
    row.querySelector(".m-one").addEventListener("click", () => millBread(1));
    row.querySelector(".m-all").addEventListener("click", () => millBread(maxMake));
    shopItemsList.appendChild(row);
    return;
  }

  // === MODO FOCADO 6: CHURRASQUEIRA CAIPIRA ===
  if (mode === "churrasqueira") {
    if (typeof shopModalBadge !== "undefined" && shopModalBadge) shopModalBadge.textContent = "FAZENDA LESTE • CHURRASQUEIRA NA BRASA";
    if (typeof shopModalTitle !== "undefined" && shopModalTitle) shopModalTitle.textContent = "🍖 Churrasqueira Caipira";
    GRILL_RECIPES.forEach((rec) => {
      const canCook = canFulfillReq(rec.req);
      const ownedQty = getItemCount(rec.id);
      const sellPrice = getCropSellPrice(rec.id);
      const row = document.createElement("div");
      row.className = "row-card";
      row.innerHTML = `
        <div class="row-info">
          <span class="row-emoji">${rec.emoji}</span>
          <div>
            <div class="row-title">${rec.name} (Na mochila: ${ownedQty})</div>
            <div class="row-sub">Ingredientes: <strong>${rec.reqLabel}</strong><br/>Terminal CLP: <strong>${formatBRL(sellPrice)}</strong> • Comer: ${rec.eatEffect.msg}</div>
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
          <button class="mini-btn green g-make" type="button" ${canCook ? "" : "disabled"}>🔥 Assar</button>
          <button class="mini-btn g-eat" type="button" ${ownedQty > 0 ? "" : "disabled"}>😋 Comer (${ownedQty})</button>
        </div>
      `;
      row.querySelector(".g-make").addEventListener("click", () => {
        if (!canFulfillReq(rec.req)) return;
        if (!canAddItemToInventory(rec.id, 1)) {
          sfx.play("error");
          showToast("🎒", "MOCHILA LOTADA!", "Libere 1 slot no Inventário (I)!");
          return;
        }
        consumeReq(rec.req);
        addItemToInventory(rec.id, 1);
        sfx.play("cook");
        spawnParticles(new THREE.Vector3(LAND_STRUCTURES.churrasqueira.x, 1.5, LAND_STRUCTURES.churrasqueira.z), 0xf97316, 16);
        spawnFloatingText(new THREE.Vector3(LAND_STRUCTURES.churrasqueira.x, 1.9, LAND_STRUCTURES.churrasqueira.z), `+1 ${rec.emoji}`, "#facc15");
        updateHUD();
        saveGame();
        renderShopModal();
      });
      row.querySelector(".g-eat").addEventListener("click", () => {
        if (getItemCount(rec.id) <= 0) return;
        removeItemFromInventory(rec.id, 1, false);
        state.playerHp = Math.min(state.maxHp, rec.eatEffect.hp || state.maxHp);
        state.energyTimer = Math.max(state.energyTimer, rec.eatEffect.energy || 90);
        if (rec.eatEffect.insanityDelta) {
          state.insanity = THREE.MathUtils.clamp(state.insanity + rec.eatEffect.insanityDelta, 0, 100);
          state.isCrazy = state.insanity >= 100;
        }
        sfx.play("upgrade");
        updateHUD();
        saveGame();
        renderShopModal();
      });
      shopItemsList.appendChild(row);
    });
    return;
  }

  // === MODO FOCADO 7: FEIRINHA DO QUINTAL (Renda Diária Passiva + Venda Rápida a 80%) ===
  if (mode === "feirinha") {
    if (typeof shopModalBadge !== "undefined" && shopModalBadge) shopModalBadge.textContent = "FAZENDA LESTE • FEIRINHA PRÓPRIA";
    if (typeof shopModalTitle !== "undefined" && shopModalTitle) shopModalTitle.textContent = "🧺 Feirinha do Quintal";
    const dailyRate = 180 + (state.reputation || 1) * 45;
    const savedCash = Math.round((state.feirinhaCash || 0) * 100) / 100;
    const incomeRow = document.createElement("div");
    incomeRow.className = "row-card";
    incomeRow.innerHTML = `
      <div class="row-info">
        <span class="row-emoji">💰</span>
        <div>
          <div class="row-title">Caixa da Feirinha: ${formatBRL(savedCash)}</div>
          <div class="row-sub">Renda passiva todo amanhecer: <strong>+${formatBRL(dailyRate)}/dia</strong> (cresce com sua ⭐ Reputação!)</div>
        </div>
      </div>
      <button class="mini-btn green f-collect" type="button" ${savedCash > 0 ? "" : "disabled"}>
        ${savedCash > 0 ? `Sacar ${formatBRL(savedCash)}` : "Volte Amanhã"}
      </button>
    `;
    incomeRow.querySelector(".f-collect").addEventListener("click", () => {
      if ((state.feirinhaCash || 0) <= 0) return;
      const amt = state.feirinhaCash;
      state.money = Math.round((state.money + amt) * 100) / 100;
      state.feirinhaCash = 0;
      sfx.play("sell");
      spawnFloatingText(new THREE.Vector3(LAND_STRUCTURES.feirinha.x, 1.8, LAND_STRUCTURES.feirinha.z), `+${formatBRL(amt)}`, "#4ade80");
      updateHUD();
      saveGame();
      renderShopModal();
    });
    shopItemsList.appendChild(incomeRow);

    // Venda rápida de excedentes a 80% do preço base (mantendo Terminal CLP como melhor lugar p/ lucro máximo!)
    let totalQuickVal = 0;
    let totalItems = 0;
    CROP_KEYS.forEach((cid) => {
      const q = state.inventory[cid] || 0;
      if (q > 0) {
        totalItems += q;
        totalQuickVal += Math.round(CROPS[cid].basePrice * 0.8) * q;
      }
    });
    const sellRow = document.createElement("div");
    sellRow.className = "row-card";
    sellRow.innerHTML = `
      <div class="row-info">
        <span class="row-emoji">🥬</span>
        <div>
          <div class="row-title">Venda Rápida na Estrada (${totalItems} item(ns))</div>
          <div class="row-sub">Vende seus produtos sem sair do sítio por 80% do preço base (no Terminal CLP você ganha bem mais + bônus de +40%!).</div>
        </div>
      </div>
      <button class="mini-btn green f-sell" type="button" ${totalItems > 0 ? "" : "disabled"}>
        ${totalItems > 0 ? `Vender (${formatBRL(totalQuickVal)})` : "Sem produtos"}
      </button>
    `;
    sellRow.querySelector(".f-sell").addEventListener("click", () => {
      if (totalItems <= 0) return;
      let earned = 0;
      CROP_KEYS.forEach((cid) => {
        const q = state.inventory[cid] || 0;
        if (q > 0) {
          earned += Math.round(CROPS[cid].basePrice * 0.8) * q;
          removeItemFromInventory(cid, q, false);
        }
      });
      state.money = Math.round((state.money + earned) * 100) / 100;
      sfx.play("sell");
      spawnFloatingText(new THREE.Vector3(LAND_STRUCTURES.feirinha.x, 2.0, LAND_STRUCTURES.feirinha.z), `+${formatBRL(earned)}`, "#facc15");
      updateHUD();
      saveGame();
      renderShopModal();
    });
    shopItemsList.appendChild(sellRow);
    return;
  }


  // === MODO FOCADO 8: ESTÁBULO (PETS ESPECIAIS & 4 BAIAS DE CAVALOS) ===
  if (mode === "horse_barn") {
    if (typeof shopModalBadge !== "undefined" && shopModalBadge) shopModalBadge.textContent = "PASTO OESTE";
    if (typeof shopModalTitle !== "undefined" && shopModalTitle) shopModalTitle.textContent = "Estábulo";

    const addBarnSec = (txt) => {
      const h = document.createElement("div");
      h.className = "shop-section-title";
      h.textContent = txt;
      shopItemsList.appendChild(h);
    };

    addBarnSec("🐾 PETS ESPECIAIS");
    {
      const row = document.createElement("div");
      row.className = "row-card";
      if (!state.hasTamedJaguar) {
        row.innerHTML = `
          <div class="row-info">
            <span class="row-emoji">🐆</span>
            <div>
              <div class="row-title">Onça</div>
              <div class="row-sub">Não domada</div>
            </div>
          </div>
          <button class="mini-btn" type="button" disabled>Bloqueada</button>
        `;
      } else {
        const inBarn = !!state.tamedJaguarInBarn;
        row.innerHTML = `
          <div class="row-info">
            <span class="row-emoji">🐆</span>
            <div>
              <div class="row-title">Onça (${Math.round(state.tamedJaguarHp)}/${state.tamedJaguarMaxHp || 120} HP)</div>
              <div class="row-sub">${inBarn ? "No estábulo" : state.ridingJaguar ? "Montada" : "No quintal"}</div>
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
            ${
              inBarn
                ? `<button class="mini-btn green j-out" type="button">Soltar</button>
                   <button class="mini-btn j-ride" type="button">Montar</button>`
                : `<button class="mini-btn green j-store" type="button">Guardar</button>`
            }
          </div>
        `;
        const outB = row.querySelector(".j-out");
        if (outB) outB.addEventListener("click", () => { if (typeof setJaguarInBarn === "function") setJaguarInBarn(false); renderShopModal(); });
        const rideB = row.querySelector(".j-ride");
        if (rideB) rideB.addEventListener("click", () => {
          if (typeof setJaguarInBarn === "function") setJaguarInBarn(false);
          closeShopModal();
          if (typeof mountTamedJaguar === "function") mountTamedJaguar();
        });
        const stB = row.querySelector(".j-store");
        if (stB) stB.addEventListener("click", () => { if (typeof setJaguarInBarn === "function") setJaguarInBarn(true); renderShopModal(); });
      }
      shopItemsList.appendChild(row);
    }

    {
      const row = document.createElement("div");
      row.className = "row-card";
      if (!state.hasTamedAlligator) {
        row.innerHTML = `
          <div class="row-info">
            <span class="row-emoji">🐊</span>
            <div>
              <div class="row-title">Jacaré</div>
              <div class="row-sub">Não domado</div>
            </div>
          </div>
          <button class="mini-btn" type="button" disabled>Bloqueado</button>
        `;
      } else {
        const inBarn = !!state.tamedAlligatorInBarn;
        row.innerHTML = `
          <div class="row-info">
            <span class="row-emoji">🐊</span>
            <div>
              <div class="row-title">Jacaré (${Math.round(state.tamedAlligatorHp || 180)}/${state.tamedAlligatorMaxHp || 180} HP)</div>
              <div class="row-sub">${inBarn ? "No tanquinho" : state.ridingAlligator ? "Montado" : "No quintal"}</div>
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
            ${
              inBarn
                ? `<button class="mini-btn green g-out" type="button">Soltar</button>
                   <button class="mini-btn g-ride" type="button">Montar</button>`
                : `<button class="mini-btn green g-store" type="button">Guardar</button>`
            }
          </div>
        `;
        const outB = row.querySelector(".g-out");
        if (outB) outB.addEventListener("click", () => { if (typeof setAlligatorInBarn === "function") setAlligatorInBarn(false); renderShopModal(); });
        const rideB = row.querySelector(".g-ride");
        if (rideB) rideB.addEventListener("click", () => {
          if (typeof setAlligatorInBarn === "function") setAlligatorInBarn(false);
          closeShopModal();
          if (typeof mountTamedAlligator === "function") mountTamedAlligator();
        });
        const stB = row.querySelector(".g-store");
        if (stB) stB.addEventListener("click", () => { if (typeof setAlligatorInBarn === "function") setAlligatorInBarn(true); renderShopModal(); });
      }
      shopItemsList.appendChild(row);
    }

    addBarnSec("🐴 BAIAS DE CAVALOS (4 BAIAS)");
    HORSE_CATALOG.forEach((h, idx) => {
      const owned = !!(state.horses && state.horses[h.id]);
      const isRidingThis = state.ridingHorse && state.activeHorseId === h.id;
      const hEnt = typeof horseEntities !== "undefined" ? horseEntities[h.id] : null;
      const isOutside = hEnt && !hEnt.inBarn;
      const canBuy = !owned && state.money >= h.cost;

      const row = document.createElement("div");
      row.className = "row-card";
      if (!owned) {
        row.innerHTML = `
          <div class="row-info">
            <span class="row-emoji">${h.emoji}</span>
            <div>
              <div class="row-title">Baia ${idx + 1}: ${h.name} (${h.breed})</div>
              <div class="row-sub">${h.desc}</div>
            </div>
          </div>
          <button class="mini-btn green h-buy" type="button" ${canBuy ? "" : "disabled"}>
            Comprar ${formatBRL(h.cost)}
          </button>
        `;
        row.querySelector(".h-buy").addEventListener("click", () => {
          if (state.money < h.cost) return;
          state.money -= h.cost;
          state.horses[h.id] = true;
          if (typeof syncHorsesVisual === "function") syncHorsesVisual();
          sfx.play("upgrade");
          spawnParticles(new THREE.Vector3(h.stallX, 1.4, h.stallZ), 0xfacc15, 18);
          updateHUD();
          saveGame();
          renderShopModal();
        });
      } else {
        row.innerHTML = `
          <div class="row-info">
            <span class="row-emoji">${h.emoji}</span>
            <div>
              <div class="row-title">Baia ${idx + 1}: ${h.name}</div>
              <div class="row-sub">${h.desc} • ${isRidingThis ? "Montado" : isOutside ? "No quintal" : "Na baia"}</div>
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
            <button class="mini-btn h-pet" type="button">🥕 Carinho</button>
            ${
              isRidingThis || isOutside
                ? `<button class="mini-btn h-store" type="button">Guardar</button>`
                : `<button class="mini-btn green h-ride" type="button">Montar</button>`
            }
          </div>
        `;
        row.querySelector(".h-pet").addEventListener("click", () => {
          state.energyTimer = Math.max(state.energyTimer || 0, 40);
          state.insanity = Math.max(0, state.insanity - 10);
          state.isCrazy = state.insanity >= 100;
          sfx.play("upgrade");
          if (hEnt) spawnParticles(hEnt.mesh.position.clone().add(new THREE.Vector3(0, 1.5, 0)), 0xf472b6, 14);
          updateHUD();
          saveGame();
        });
        const rideBtn = row.querySelector(".h-ride");
        if (rideBtn) {
          rideBtn.addEventListener("click", () => {
            closeShopModal();
            if (typeof mountHorse === "function") mountHorse(h.id);
          });
        }
        const storeBtn = row.querySelector(".h-store");
        if (storeBtn) {
          storeBtn.addEventListener("click", () => {
            if (typeof storeHorseInBarn === "function") storeHorseInBarn(h.id);
            renderShopModal();
          });
        }
      }
      shopItemsList.appendChild(row);
    });
    return;
  }


  // === MODO FOCADO 9: LOJA DE ARMADURAS (EM FRENTE AO SÍTIO — ESQUERDA) ===
  if (mode === "armor_shop") {
    if (typeof shopModalBadge !== "undefined" && shopModalBadge) shopModalBadge.textContent = "PAU ARCADO";
    if (typeof shopModalTitle !== "undefined" && shopModalTitle) shopModalTitle.textContent = "Armaduras";

    const addArmHead = (txt) => {
      const h = document.createElement("div");
      h.className = "shop-section-title";
      h.textContent = txt;
      shopItemsList.appendChild(h);
    };

    ARMOR_TIERS.forEach((tier) => {
      const tierPieces = ARMOR_KEYS.map((k) => ARMOR_CATALOG[k]).filter((a) => a.tier === tier.id);
      const setHp = tierPieces.reduce((s, p) => s + p.hpBonus, 0);
      addArmHead(`${tier.emoji} ${tier.name.toUpperCase()} (Set: +${setHp} HP)`);

      tierPieces.forEach((a) => {
        const isEquipped = !!(state.armor && state.armor[a.slot] === a.id);
        const inBagCount = getItemCount(a.id);
        const owned = isEquipped || inBagCount > 0;
        const canBuy = !owned && state.money >= a.cost;

        const row = document.createElement("div");
        row.className = "row-card";
        row.innerHTML = `
          <div class="row-info">
            <span class="row-emoji">${a.emoji}</span>
            <div>
              <div class="row-title">${a.name} ${isEquipped ? "✓ Equipada" : inBagCount > 0 ? "• Na mochila" : ""}</div>
              <div class="row-sub">+${a.hpBonus} Vida Máxima</div>
            </div>
          </div>
          <button class="mini-btn ${owned ? "" : "green"}" type="button" ${owned || !canBuy ? "disabled" : ""}>
            ${isEquipped ? "Equipada ✓" : owned ? "Comprada ✓" : `Comprar ${formatBRL(a.cost)}`}
          </button>
        `;
        row.querySelector("button").addEventListener("click", () => {
          if (owned || state.money < a.cost) return;
          if (!state.armor) state.armor = { head: null, chest: null, legs: null, boots: null };
          const autoEquip = !state.armor[a.slot];
          if (!autoEquip && !canAddItemToInventory(a.id, 1)) {
            sfx.play("error");
            showToast("🎒", "Mochila lotada", "Libere 1 slot no Inventário.");
            return;
          }
          state.money = Math.round((state.money - a.cost) * 100) / 100;
          if (autoEquip) {
            state.armor[a.slot] = a.id;
            if (typeof recalcPlayerMaxHp === "function") recalcPlayerMaxHp(true);
            showToast("🛡️", a.name, `Equipada! +${a.hpBonus} Vida Máxima.`);
          } else {
            addItemToInventory(a.id, 1);
            showToast("🛡️", a.name, "Guardada na mochila.");
          }
          sfx.play("upgrade");
          updateHUD();
          saveGame();
          renderShopModal();
        });
        shopItemsList.appendChild(row);
      });
    });
    return;
  }

  // === MODO FOCADO 10: LOJA DE ENXADAS (EM FRENTE AO SÍTIO — DIREITA) ===
  if (mode === "hoe_shop") {
    if (typeof shopModalBadge !== "undefined" && shopModalBadge) shopModalBadge.textContent = "PAU ARCADO";
    if (typeof shopModalTitle !== "undefined" && shopModalTitle) shopModalTitle.textContent = "Enxadas";

    HOE_KEYS.forEach((hoeKey) => {
      const hoe = HOES[hoeKey];
      const isOwned = state.ownedHoes.includes(hoe.id);
      const isActive = state.activeHoe === hoe.id;
      const canBuy = !isOwned && state.money >= hoe.cost;

      const row = document.createElement("div");
      row.className = "row-card";
      row.innerHTML = `
        <div class="row-info">
          <span class="row-emoji">${hoe.emoji}</span>
          <div>
            <div class="row-title">${hoe.name} ${isActive ? "⭐ Equipada" : ""}</div>
            <div class="row-sub">${hoe.effectDesc}</div>
          </div>
        </div>
        <button class="mini-btn ${isActive ? "" : "green"}" type="button" ${isActive || (!isOwned && !canBuy) ? "disabled" : ""}>
          ${isActive ? "Equipada ✓" : isOwned ? "Equipar" : `Comprar ${formatBRL(hoe.cost)}`}
        </button>
      `;
      row.querySelector("button").addEventListener("click", () => {
        if (isActive) return;
        if (isOwned) {
          equipItemToHotbar(`hoe_${hoe.id}`);
          sfx.play("upgrade");
        } else if (state.money >= hoe.cost) {
          if (!canAddItemToInventory(`hoe_${hoe.id}`, 1)) {
            sfx.play("error");
            showToast("🎒", "Mochila lotada", "Libere 1 slot no Inventário.");
            return;
          }
          state.money = Math.round((state.money - hoe.cost) * 100) / 100;
          state.ownedHoes.push(hoe.id);
          addItemToInventory(`hoe_${hoe.id}`, 1);
          equipItemToHotbar(`hoe_${hoe.id}`);
          sfx.play("upgrade");
        }
        applyHoeVisual();
        updateHUD();
        renderShopModal();
        saveGame();
      });
      shopItemsList.appendChild(row);
    });
    return;
  }

  // === MODO COMPLETO: COOPERATIVA RURAL ===
  if (typeof shopModalBadge !== "undefined" && shopModalBadge) {
    shopModalBadge.textContent = "COOPERATIVA RURAL DE PAU ARCADO";
  }
  if (typeof shopModalTitle !== "undefined" && shopModalTitle) {
    shopModalTitle.textContent = "Melhorias do Quintal";
  }

  const addHeader = (text) => {
    const h = document.createElement("div");
    h.className = "shop-section-title";
    h.textContent = text;
    shopItemsList.appendChild(h);
  };

  // 0. SEMENTES (com seletor de quantidade!)
  addHeader("🌱 SEMENTES");
  SEED_KEYS.forEach((cropId) => {
    const c = CROPS[cropId];
    const owned = getItemCount(`seed_${cropId}`);
    const isHot = cropId === state.hotCropId;
    const unlockInfo = typeof getSeedUnlockStatus === "function" ? getSeedUnlockStatus(cropId) : { unlocked: true, reqText: "" };
    const row = document.createElement("div");
    row.className = "row-card";
    row.innerHTML = `
      <div class="row-info">
        <span class="row-emoji">${unlockInfo.unlocked ? c.emoji : "🔒"}</span>
        <div>
          <div class="row-title">${c.name} ${isHot && unlockInfo.unlocked ? '<span class="hot-pill">🔥 +40%</span>' : ""}</div>
          <div class="row-sub">${
            unlockInfo.unlocked
              ? `Você tem: ${owned}x • Venda: ~${formatBRL(getCropSellPrice(cropId))}`
              : unlockInfo.reqText
          }</div>
        </div>
      </div>
    `;
    if (unlockInfo.unlocked) {
      row.appendChild(
        createShopQtyControl({
          unitPrice: c.seedCost,
          maxQty: 999,
          stateKey: `seed_${cropId}`,
          initialQty: 1,
          onBuy: (qty) => {
            if (buySeedPack(cropId, qty)) renderShopModal();
          },
        })
      );
    } else {
      const lockBtn = document.createElement("button");
      lockBtn.type = "button";
      lockBtn.className = "mini-btn";
      lockBtn.disabled = true;
      lockBtn.textContent = "Bloqueada";
      row.appendChild(lockBtn);
    }
    shopItemsList.appendChild(row);
  });

  // 1. TERRENOS
  addHeader("🏞️ TERRENOS");
  const landItems = [getLandPurchaseDef(1), getLandPurchaseDef(2)];
  landItems.forEach((it) => {
    const row = document.createElement("div");
    row.className = "row-card";
    const canBuy = !it.owned && it.available && state.money >= it.cost;
    row.innerHTML = `
      <div class="row-info">
        <span class="row-emoji">${it.emoji}</span>
        <div>
          <div class="row-title">${it.title}</div>
          <div class="row-sub">${it.sub}</div>
        </div>
      </div>
      <button class="mini-btn green" ${canBuy ? "" : "disabled"}>
        ${it.owned ? "Comprado ✓" : !it.available ? "Bloqueado" : `Comprar ${formatBRL(it.cost)}`}
      </button>
    `;
    row.querySelector("button").addEventListener("click", () => {
      if (!canBuy) return;
      state.money -= it.cost;
      it.buy();
      sfx.play("upgrade");
      updateHUD();
      renderShopModal();
      saveGame();
    });
    shopItemsList.appendChild(row);
  });

  // 2. ANIMAIS (com seletor de quantidade até a capacidade disponível!)
  const aliveAnimals = state.animals.filter((a) => a.alive).length;
  const maxAn = getMaxAnimals();
  const freeSlots = Math.max(0, maxAn - aliveAnimals);
  addHeader(`🐄 ANIMAIS (${aliveAnimals}/${maxAn})`);
  const animalList = [
    { type: "cow", emoji: "🐄", title: "Vaca", sub: `Leite (${formatBRL(CROPS.leite_fresco.basePrice)})`, cost: ANIMAL_TYPES.cow.cost },
    { type: "sheep", emoji: "🐑", title: "Ovelha", sub: `Lã (${formatBRL(CROPS.la_ovelha.basePrice)})`, cost: ANIMAL_TYPES.sheep.cost },
    { type: "pig", emoji: "🐷", title: "Porco", sub: `Trufa (${formatBRL(CROPS.trufa_porco.basePrice)})`, cost: ANIMAL_TYPES.pig.cost },
    { type: "bull", emoji: "🐂", title: "Boi de Corte", sub: `Carne de Boi (${formatBRL(CROPS.carne_vaca.basePrice)} • McDonald's paga R$ 275!)`, cost: ANIMAL_TYPES.bull.cost },
  ];

  animalList.forEach((an) => {
    const row = document.createElement("div");
    row.className = "row-card";
    const count = state.animals.filter((a) => a.alive && a.type === an.type).length;
    row.innerHTML = `
      <div class="row-info">
        <span class="row-emoji">${an.emoji}</span>
        <div>
          <div class="row-title">${an.title} (${count}x)</div>
          <div class="row-sub">${an.sub} • ${formatBRL(an.cost)}/un</div>
        </div>
      </div>
    `;
    row.appendChild(
      createShopQtyControl({
        unitPrice: an.cost,
        maxQty: freeSlots,
        stateKey: `animal_${an.type}`,
        initialQty: 1,
        disabledText: "Lotado",
        onBuy: (qty) => {
          let bought = 0;
          for (let q = 0; q < qty; q++) {
            if (state.money < an.cost) break;
            if (buyAnimal(an.type)) {
              state.money = Math.round((state.money - an.cost) * 100) / 100;
              bought++;
            } else break;
          }
          if (bought > 0) {
            sfx.play("sell");
            updateHUD();
            renderShopModal();
            saveGame();
          }
        },
      })
    );
    shopItemsList.appendChild(row);
  });

  // Opção rápida: Açougue da Roça (trocar 1 Vaca ou Boi do pasto por 3x Carne de Boi para o McDonald's!)
  const cattleList = state.animals.filter((a) => a.alive && (a.type === "cow" || a.type === "bull"));
  const butcherRow = document.createElement("div");
  butcherRow.className = "row-card";
  butcherRow.innerHTML = `
    <div class="row-info">
      <span class="row-emoji">🥩</span>
      <div>
        <div class="row-title">Açougue da Roça (3x Carne de Boi)</div>
        <div class="row-sub">Converte 1 Vaca ou Boi do pasto em 3x Carne de Boi p/ vender no McDonald's • Gado: ${cattleList.length}x</div>
      </div>
    </div>
  `;
  const butcherBtn = document.createElement("button");
  butcherBtn.className = "btn small primary";
  butcherBtn.textContent = cattleList.length > 0 ? "Obter 3x 🥩" : "Sem Gado";
  butcherBtn.disabled = cattleList.length <= 0;
  butcherBtn.addEventListener("click", () => {
    const target = state.animals.find((a) => a.alive && a.type === "bull") || state.animals.find((a) => a.alive && a.type === "cow");
    if (!target) return;
    if (!canAddItemToInventory("carne_vaca", 3)) {
      showToast("🎒", "MOCHILA LOTADA!", "Libere 1 slot no Inventário (I) antes de receber a Carne de Boi!");
      return;
    }
    target.alive = false;
    state.animals = state.animals.filter((a) => a.alive);
    addItemToInventory("carne_vaca", 3);
    rebuildLivestockMeshes();
    sfx.play("sell");
    showToast("🥩", "CARNE DE BOI PRONTA!", "+3x Carne de Boi (Vaca) na mochila! Leve ao McDonald's da Vila Arens!");
    updateHUD();
    renderShopModal();
    saveGame();
  });
  butcherRow.appendChild(butcherBtn);
  shopItemsList.appendChild(butcherRow);

  // 3. MELHORIAS DO SÍTIO (enxuto e direto!)
  addHeader("💧 MELHORIAS");
  const basePlotsUnlocked = getZoneUnlockedCount(0);
  const westPlotsUnlocked = getZoneUnlockedCount(1);
  const eastPlotsUnlocked = getZoneUnlockedCount(2);
  const plotCost = 180 + Math.floor(Math.max(0, basePlotsUnlocked - 6) / 3) * 180;
  const westPlotCost = 750 + Math.floor(westPlotsUnlocked / 3) * 450;
  const eastPlotCost = 1400 + Math.floor(eastPlotsUnlocked / 3) * 700;
  const canCost = 160 * state.upgrades.canLevel;
  const autoWaterCost = state.upgrades.autoWaterLevel === 0 ? 650 : 1600;
  const fertCost = 220 * state.upgrades.fertLevel;
  const standCost = 280 * state.upgrades.standLevel;

  const items = [
    {
      emoji: "🌱",
      title: `Horta Principal (+3 Canteiros)`,
      sub: `${basePlotsUnlocked}/36 liberados`,
      cost: plotCost,
      maxed: basePlotsUnlocked >= 36,
      buy: () => unlockNextPlotsInZone(0, 3),
    },
    ...(state.landLevel >= 1
      ? [{
          emoji: "🌾",
          title: `Pasto Oeste (+3 Canteiros)`,
          sub: `${westPlotsUnlocked}/12 liberados`,
          cost: westPlotCost,
          maxed: westPlotsUnlocked >= 12,
          buy: () => unlockNextPlotsInZone(1, 3),
        }]
      : []),
    ...(state.landLevel >= 2
      ? [{
          emoji: "🚜",
          title: `Fazenda Leste (+3 Canteiros)`,
          sub: `${eastPlotsUnlocked}/12 liberados`,
          cost: eastPlotCost,
          maxed: eastPlotsUnlocked >= 12,
          buy: () => unlockNextPlotsInZone(2, 3),
        }]
      : []),
    {
      emoji: "💦",
      title: `Irrigação Automática (${state.upgrades.autoWaterLevel}/2)`,
      sub: state.upgrades.autoWaterLevel === 0 ? "Aspersores regam automaticamente" : "+15% velocidade nas plantas",
      cost: autoWaterCost,
      maxed: state.upgrades.autoWaterLevel >= 2,
      buy: () => {
        state.upgrades.autoWaterLevel += 1;
        if (sprinklerGroup) {
          sprinklerGroup.visible = true;
          sprinklerHeads.forEach((shd) => {
            if (shd.mesh) shd.mesh.visible = (shd.landReq || 0) <= (state.landLevel || 0);
          });
        }
      },
    },
    {
      emoji: "🚿",
      title: `Regador (Nv. ${state.upgrades.canLevel}/4)`,
      sub: state.upgrades.canLevel < 3 ? `Capacidade: ${getMaxWater()}` : `Rega canteiro vizinho`,
      cost: canCost,
      maxed: state.upgrades.canLevel >= 4,
      buy: () => {
        state.upgrades.canLevel += 1;
        state.water = getMaxWater();
      },
    },
    {
      emoji: "🌿",
      title: `Solo Fértil (Nv. ${state.upgrades.fertLevel}/4)`,
      sub: `+${(state.upgrades.fertLevel - 1) * 25}% crescimento • colheita dupla`,
      cost: fertCost,
      maxed: state.upgrades.fertLevel >= 4,
      buy: () => { state.upgrades.fertLevel += 1; },
    },
    {
      emoji: "🚚",
      title: `Fama no Terminal (Nv. ${state.upgrades.standLevel}/4)`,
      sub: `+16% preço de venda por nível`,
      cost: standCost,
      maxed: state.upgrades.standLevel >= 4,
      buy: () => { state.upgrades.standLevel += 1; },
    },
  ];

  items.forEach((it) => {
    const row = document.createElement("div");
    row.className = "row-card";
    const affordable = !it.maxed && state.money >= it.cost;
    row.innerHTML = `
      <div class="row-info">
        <span class="row-emoji">${it.emoji}</span>
        <div>
          <div class="row-title">${it.title}</div>
          <div class="row-sub">${it.sub}</div>
        </div>
      </div>
      <button class="mini-btn green" ${affordable ? "" : "disabled"}>
        ${it.maxed ? "Nível Máx ✓" : `Comprar ${formatBRL(it.cost)}`}
      </button>
    `;
    row.querySelector("button").addEventListener("click", () => {
      if (it.maxed || state.money < it.cost) return;
      state.money -= it.cost;
      it.buy();
      sfx.play("upgrade");
      
      updateHUD();
      renderShopModal();
      saveGame();
    });
    shopItemsList.appendChild(row);
  });
}

// ============================================================================
// INVENTÁRIO (TECLA I) & LOJA DA ESTAÇÃO CLP (ENXADAS, BALDE & TESOURA)
// ============================================================================
function openInventoryModal() {
  if (!inventoryModal || state.isSleeping || state.mode === "dead" || state.mode === "start") return;
  clearActiveInputs();
  closeAllModals();
  state.mode = "modal";
  invSelectedInspectSlot = state.activeHotbarSlot;
  renderInventoryModal();
  inventoryModal.classList.remove("hidden");
}

function closeInventoryModal() {
  if (!inventoryModal) return;
  if (typeof invHelpPopover !== "undefined" && invHelpPopover) invHelpPopover.classList.add("hidden");
  if (typeof returnCursorItemToInventory === "function") returnCursorItemToInventory();
  invHoveredSlot = -1;
  inventoryModal.classList.add("hidden");
  state.mode = "playing";
  updateHUD();
}

function renderInventoryModal() {
  if (typeof renderMcInventoryGrid === "function") {
    renderMcInventoryGrid();
  }
}

function openStationShopModal() {
  if (!stationShopModal || state.isSleeping || state.mode === "dead" || state.mode === "start") return;
  clearActiveInputs();
  closeAllModals();
  state.mode = "modal";
  renderStationShopModal();
  stationShopModal.classList.remove("hidden");
}

function closeStationShopModal() {
  if (!stationShopModal) return;
  stationShopModal.classList.add("hidden");
  state.mode = "playing";
  updateHUD();
}

function renderStationShopModal() {
  if (!stationShopItemsList) return;
  if (stationShopMoneyVal) stationShopMoneyVal.textContent = formatBRL(state.money);
  stationShopItemsList.innerHTML = "";

  const addStHeader = (text) => {
    const h = document.createElement("div");
    h.className = "shop-section-title";
    h.textContent = text;
    stationShopItemsList.appendChild(h);
  };

  addStHeader("🪣 FERRAMENTAS DE MANEJO ANIMAL (ESTAÇÃO CLP)");
  const baldeInfo = STATION_TOOLS.balde;
  const tesouraInfo = STATION_TOOLS.tesoura;
  const ownedTesoura = (state.inventory.tesoura || 0) >= 1;
  const ownedCelular = getItemCount("celular") > 0;
  const celularCost = 180;

  const toolEntries = [
    {
      emoji: "📱",
      title: `Celular do Macho ${ownedCelular ? "✓" : ""}`,
      sub: ownedCelular ? "Já comprado." : "Only-Resenha, Zap, InstaRoça e Mini-Game.",
      cost: celularCost,
      disabled: ownedCelular || state.money < celularCost,
      btnText: ownedCelular ? "Comprado ✓" : `Comprar ${formatBRL(celularCost)}`,
      onBuy: () => {
        if (!canAddItemToInventory("celular", 1)) {
          sfx.play("error");
          showToast("🎒", "MOCHILA LOTADA!", "Libere 1 slot no Inventário (I) antes de comprar o Celular!");
          return;
        }
        state.money -= celularCost;
        addItemToInventory("celular", 1);
        equipItemToHotbar("celular");
        sfx.play("phone_notif");
        showDayBanner("📱 CELULAR DO MACHO COMPRADO NO TERMINAL! SEGURE NA MÃO E APERTE E!");
        
      },
    },
    {
      emoji: baldeInfo.emoji,
      title: `${baldeInfo.name} (${state.inventory.balde || 0}x)`,
      sub: `Para tirar leite das vacas • ${formatBRL(baldeInfo.cost)}/un`,
      cost: baldeInfo.cost,
      useQty: true,
      qtyKey: "station_balde",
      onBuyQty: (qty, total) => {
        if (!canAddItemToInventory("balde", qty)) {
          sfx.play("error");
          showToast("🎒", "Mochila lotada", "Libere 1 slot no Inventário.");
          return;
        }
        state.money = Math.round((state.money - total) * 100) / 100;
        addItemToInventory("balde", qty);
        sfx.play("sell");
      },
    },
    {
      emoji: tesouraInfo.emoji,
      title: `${tesouraInfo.name} ${ownedTesoura ? "✓" : ""}`,
      sub: tesouraInfo.desc,
      cost: tesouraInfo.cost,
      disabled: ownedTesoura || state.money < tesouraInfo.cost,
      btnText: ownedTesoura ? "Comprada ✓" : `Comprar ${formatBRL(tesouraInfo.cost)}`,
      onBuy: () => {
        if (!canAddItemToInventory("tesoura", 1)) {
          sfx.play("error");
          showToast("🎒", "MOCHILA LOTADA!", "Libere 1 slot no Inventário (I) antes de comprar!");
          return;
        }
        state.money -= tesouraInfo.cost;
        addItemToInventory("tesoura", 1);
        sfx.play("upgrade");
        showDayBanner("✂️ TESOURA DE TOSA COMPRADA! AGORA VOCÊ PODE TOSQUIAR AS OVELHAS!");
        
      },
    },
  ];

  toolEntries.forEach((it) => {
    const row = document.createElement("div");
    row.className = "row-card";
    row.innerHTML = `
      <div class="row-info">
        <span class="row-emoji">${it.emoji}</span>
        <div>
          <div class="row-title">${it.title}</div>
          <div class="row-sub">${it.sub}</div>
        </div>
      </div>
    `;
    if (it.useQty) {
      row.appendChild(
        createShopQtyControl({
          unitPrice: it.cost,
          maxQty: 99,
          stateKey: it.qtyKey,
          initialQty: 1,
          onBuy: (qty, total) => {
            it.onBuyQty(qty, total);
            updateHUD();
            renderStationShopModal();
            saveGame();
          },
        })
      );
    } else {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mini-btn green";
      btn.disabled = !!it.disabled;
      btn.textContent = it.btnText;
      btn.addEventListener("click", () => {
        if (it.disabled) return;
        it.onBuy();
        updateHUD();
        renderStationShopModal();
        saveGame();
      });
      row.appendChild(btn);
    }
    stationShopItemsList.appendChild(row);
  });

}
