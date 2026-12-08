// Seletor de Quantidade reutilizável para TODAS as lojas do jogo (- [Qtd] + [Comprar R$ X])
function createShopQtyControl({ unitPrice, maxQty = 999, stateKey = null, initialQty = 1, onBuy, disabledText = null }) {
  const wrap = document.createElement("div");
  wrap.className = "shop-qty-wrap";
  wrap.style.cssText = "display:flex;align-items:center;gap:4px;flex-wrap:wrap;justify-content:flex-end";

  if (maxQty <= 0) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mini-btn green";
    btn.disabled = true;
    btn.textContent = disabledText || "Esgotado";
    wrap.appendChild(btn);
    return wrap;
  }

  const saved = stateKey && window._shopQtyMem && window._shopQtyMem[stateKey] ? window._shopQtyMem[stateKey] : initialQty;
  const startQty = Math.max(1, Math.min(maxQty, Math.floor(Number(saved) || 1)));

  const minusBtn = document.createElement("button");
  minusBtn.type = "button";
  minusBtn.className = "mini-btn";
  minusBtn.style.cssText = "min-width:28px;padding:5px 7px";
  minusBtn.textContent = "-";

  const inp = document.createElement("input");
  inp.type = "number";
  inp.className = "tabua-input";
  inp.min = "1";
  inp.max = String(maxQty);
  inp.value = String(startQty);
  inp.style.cssText = "width:54px;text-align:center;padding:4px 4px";

  const plusBtn = document.createElement("button");
  plusBtn.type = "button";
  plusBtn.className = "mini-btn";
  plusBtn.style.cssText = "min-width:28px;padding:5px 7px";
  plusBtn.textContent = "+";

  const buyBtn = document.createElement("button");
  buyBtn.type = "button";
  buyBtn.className = "mini-btn green";

  const readQty = () => {
    const n = Math.floor(Number(inp.value) || 1);
    return Math.max(1, Math.min(maxQty, n));
  };
  const sync = () => {
    const q = readQty();
    if (stateKey) {
      if (!window._shopQtyMem) window._shopQtyMem = {};
      window._shopQtyMem[stateKey] = q;
    }
    const total = Math.round(q * unitPrice * 100) / 100;
    buyBtn.textContent = `Comprar ${formatBRL(total)}`;
    buyBtn.disabled = state.money < total;
    minusBtn.disabled = q <= 1;
    plusBtn.disabled = q >= maxQty;
  };

  minusBtn.addEventListener("click", () => { inp.value = String(Math.max(1, readQty() - 1)); sync(); });
  plusBtn.addEventListener("click", () => { inp.value = String(Math.min(maxQty, readQty() + 1)); sync(); });
  inp.addEventListener("input", sync);
  inp.addEventListener("blur", () => { inp.value = String(readQty()); sync(); });
  buyBtn.addEventListener("click", () => {
    const q = readQty();
    const total = Math.round(q * unitPrice * 100) / 100;
    if (state.money < total) return;
    onBuy(q, total);
  });

  sync();
  wrap.append(minusBtn, inp, plusBtn, buyBtn);
  return wrap;
}

// Sell Modal Logic (Selling is only enabled at Terminal de Campo Limpo Paulista!)
function openSellModal() {
  if (state.isSleeping || state.mode === "dead" || state.mode === "start") return;
  clearActiveInputs();
  closeAllModals();
  state.mode = "modal";
  renderSellModal();
  sellModal.classList.remove("hidden");
}

function closeSellModal() {
  sellModal.classList.add("hidden");
  state.mode = "playing";
}

function renderSellModal() {
  const atTerminal = state.location === "terminal";
  const canSellNow = atTerminal && !isAfterWorkHours();
  sellModeNotice.textContent = !atTerminal
    ? "Para vender seus produtos, pegue o Ônibus 402 (nos horários da JundMob) até o Terminal de Campo Limpo Paulista!"
    : isAfterWorkHours()
      ? "🌙 Já passou das 19:00! O expediente terminou e as bancas de venda fecharam. Pegue o 402 de volta e vá dormir!"
      : "Você está nas Bancas do Terminal de Campo Limpo Paulista! Venda sua colheita ou entregue encomendas.";
  sellActionArea.classList.toggle("hidden", !atTerminal);

  sellInventoryList.innerHTML = "";
  let totalPotential = 0;

  CROP_KEYS.forEach((id) => {
    const crop = CROPS[id];
    const qty = state.inventory[id] || 0;
    const price = getCropSellPrice(id);
    const subtotal = qty * price;
    totalPotential += subtotal;

    const isHot = state.hotCropId === id;
    const row = document.createElement("div");
    row.className = "row-card";
    row.innerHTML = `
      <div class="row-info">
        <span class="row-emoji">${crop.emoji}</span>
        <div>
          <div class="row-title">${crop.name} ${isHot ? "🔥 Em Alta!" : ""}</div>
          <div class="row-sub">Na cesta: <strong>${qty}</strong> • Preço hoje: <strong>${formatBRL(price)}</strong>/un</div>
        </div>
      </div>
      <button class="mini-btn" ${qty <= 0 || !canSellNow ? "disabled" : ""}>${isAfterWorkHours() ? "Fechado (19h+)" : `Vender (${formatBRL(subtotal)})`}</button>
    `;
    row.querySelector("button").addEventListener("click", () => {
      if (!canSellNow || state.inventory[id] <= 0) return;
      state.money += subtotal;
      removeItemFromInventory(id, qty, false);
      if (typeof trackGoalProgress === "function") trackGoalProgress("sell", Math.round(subtotal));
      sfx.play("sell");
      
      updateHUD();
      renderSellModal();
      saveGame();
    });
    sellInventoryList.appendChild(row);
  });

  if (atTerminal && getItemCount("celular") <= 0) {
    const phoneCard = document.createElement("div");
    phoneCard.className = "row-card";
    const phonePrice = 180;
    phoneCard.innerHTML = `
      <div class="row-info">
        <span class="row-emoji">📱</span>
        <div>
          <div class="row-title">Celular do Macho (Banca de Eletrônicos do Terminal)</div>
          <div class="row-sub">Item para o inventário! Segure na mão e aperte E para acessar Only-Resenha, Zap e Pega-Alface!</div>
        </div>
      </div>
      <button class="mini-btn green" type="button" ${state.money < phonePrice ? "disabled" : ""}>Comprar ${formatBRL(phonePrice)}</button>
    `;
    phoneCard.querySelector("button").addEventListener("click", () => {
      if (state.money < phonePrice) return;
      if (!canAddItemToInventory("celular", 1)) {
        sfx.play("error");
        showToast("🎒", "MOCHILA LOTADA!", "Libere 1 slot no Inventário (I) antes de comprar o Celular!");
        return;
      }
      state.money -= phonePrice;
      addItemToInventory("celular", 1);
      equipItemToHotbar("celular");
      sfx.play("phone_notif");
      showDayBanner("📱 CELULAR DO MACHO COMPRADO NO TERMINAL!");
      
      updateHUD();
      renderSellModal();
      saveGame();
    });
    sellInventoryList.appendChild(phoneCard);
  }

  sellAllBtn.disabled = !canSellNow || totalPotential <= 0;
  sellAllBtn.textContent = isAfterWorkHours()
    ? "🌙 Bancas Fechadas após 19:00"
    : totalPotential > 0
      ? `Vender Tudo da Cesta (+${formatBRL(totalPotential)})`
      : "Cesta Vazia — Colha no Quintal!";

  ordersList.innerHTML = "";
  state.orders.forEach((order) => {
    const crop = CROPS[order.cropId];
    const have = state.inventory[order.cropId] || 0;
    const canDeliver = canSellNow && !order.completed && have >= order.qty;
    const row = document.createElement("div");
    row.className = "row-card";
    row.innerHTML = `
      <div class="row-info">
        <span class="row-emoji">${crop.emoji}</span>
        <div>
          <div class="row-title">${order.buyer}</div>
          <div class="row-sub">Quer <strong>${order.qty}x ${crop.name}</strong> (Você tem ${have}) • Paga <strong>${formatBRL(order.reward)}</strong> + ⭐1</div>
        </div>
      </div>
      <button class="mini-btn green" ${canDeliver ? "" : "disabled"}>
        ${order.completed ? "Entregue ✓" : isAfterWorkHours() ? "Fechado 19h+" : atTerminal ? "Entregar" : "Vá ao Terminal"}
      </button>
    `;
    row.querySelector("button").addEventListener("click", () => {
      if (!canSellNow || order.completed || (state.inventory[order.cropId] || 0) < order.qty) return;
      removeItemFromInventory(order.cropId, order.qty, false);
      state.money += order.reward;
      state.reputation += 1;
      order.completed = true;
      sfx.play("upgrade");
      showToast("📦", "ENCOMENDA ENTREGUE!", `${order.buyer} pagou ${formatBRL(order.reward)}!`);
      updateHUD();
      renderSellModal();
      saveGame();
    });
    ordersList.appendChild(row);
  });
}

sellAllBtn.addEventListener("click", () => {
  if (state.location !== "terminal" || isAfterWorkHours()) return;
  let earned = 0;
  CROP_KEYS.forEach((id) => {
    const qty = state.inventory[id] || 0;
    if (qty > 0) {
      earned += qty * getCropSellPrice(id);
      removeItemFromInventory(id, qty, false);
    }
  });
  if (earned <= 0) return;
  state.money += earned;
  if (typeof trackGoalProgress === "function") trackGoalProgress("sell", Math.round(earned));
  sfx.play("sell");
  
  updateHUD();
  renderSellModal();
  saveGame();
});

// NPC Modal & Title Quests (Muzzonline, Kaio Wendell, Félix, Pão, PH)
const FELIX_QUESTS = [
  {
    title: "Missão 1 do Félix: Lanche pro Homi Lindo",
    req: { alface_crespa: 6, cenoura: 3 },
    reqLabel: "6x Alface Crespa 🥬 + 3x Cenoura 🥕",
    rewardMoney: 260,
    rewardTitle: "PAC",
    quote: "Eita, chegou meu homi lindo! Ô Alyffer, se tu não trouxer 6 Alfaces Crespas e 3 Cenouras logo eu vou acabar é te comendo aqui mesmo na Sala 1AI, seu homi guloso!",
  },
  {
    title: "Missão 2 do Félix: Banquete do Homi Guloso",
    req: { alface_roxa: 6, tomate: 5, salada_macho: 2 },
    reqLabel: "6x Alface Roxa 🟣 + 5x Tomate 🍅 + 2x Salada Gourmet 🥗",
    rewardMoney: 680,
    rewardTitle: "Homem Guloso",
    quote: "Ai ai, Alyffer... cada dia tu fica um homi mais lindo, viu! Traz 6 Alfaces Roxas, 5 Tomates e 2 Saladas Gourmet pro teu Félix — e cuidado pra eu não te comer junto, seu homi guloso!",
  },
];

const FELIX_FLIRT_LINES = [
  "Félix: 'Ô Alyffer, meu homi lindo! Fica dando mole aqui na Sala 1AI não que eu vou te comer, viu seu homi guloso!'",
  "Félix: 'Nossa, olha o naipe desse homi lindo chegando... Alyffer, tu é muito homi guloso, dá vontade de te comer todinho!'",
  "Félix: 'Psiu, Alyffer... vem mais perto do Félix, seu homi lindo! Hoje eu tô com fome e acho que vou te comer de sobremesa!'",
  "Félix: 'Valeu pelos rangos, meu homi guloso! Mas fala a verdade: tu só vem na minha sala porque sabe que o Félix te acha um homi lindo demais!'",
  "Félix: 'Eita, que cheiro de roça gostoso, Alyffer! Meu homi lindo, se eu te pego no corredor sem o Marcelo ver eu te como vivo!'",
  "Félix: 'Aí sim hein, meu homi guloso! Esse chapéu de palha te deixa tão lindo que o Félix nem consegue prestar atenção na aula!'",
  "Félix: 'Ô Alyffer, esquece o refeitório hoje... o único prato que eu quero comer é esse homi lindo parado na minha frente!'",
  "Félix: 'Meu Deus do céu, que homi lindo! Vem cá, Alyffer, dá um abraço apertado no Félix antes que eu perca o controle, seu homi guloso!'",
  "Félix: 'Sabe por que eu te dei o título de Homem Guloso? Porque eu olho pra você e fico com água na boca, meu homi lindo!'",
  "Félix: 'Fica se fazendo de difícil não, Alyffer... todo mundo na ETECAMP já sabe que o Félix é doidinho pra te comer, seu homi guloso!'",
  "Félix: 'Ô meu homi lindo, tu plantou alface ou plantou charme em Pau Arcado? Porque tá impossível resistir a você hoje!'",
  "Félix: 'Se a luz da Sala 1AI acabar agora, eu não respondo por mim não, Alyffer... vou agarrar esse homi lindo e guloso na hora!'",
  "Félix: 'Pode trazer cenoura, tomate, o que quiser... mas o melhor lanche de Botujuru continua sendo você, meu homi lindo!'",
  "Félix: 'Ai Alyffer, para de me olhar com essa carinha de Macho da roça que o Félix fica todo bobo e doido pra te comer!'",
];

const MARCELO_GENERAL_LINES = [
  `Marcelo: "Oh meu, fala Alyffer! Olha o documento que mandei aí no Teams antes do sinal, viu! Se precisar de vigia contra a Onça ou Vaselina, tô por aqui!"`,
  `Marcelo: "Ô pessoal, vamos prestar atenção! Oh meu, se quiser contratar minha vigia pro sítio ou levar uma Vaselina, é só escolher aqui. E olha o documento que mandei aí no Teams!"`,
  `Marcelo: "Oh meu, o pessoal do 3AI tá agitado hoje! Olha o documento que mandei aí no Teams, e se a Onça aparecer na roça pode me contratar!"`,
  `Marcelo: "Ô pessoal! Já falei na sala e vou repetir aqui no corredor: olha o documento que mandei aí no Teams que tá tudo explicadinho lá!"`,
  `Marcelo: "Oh meu, eu passo o dia inteiro tentando parar os meninos nessa escola! Ainda bem que você tá focado na horta lá em Pau Arcado, Alyffer."`,
  `Marcelo: "Ô pessoal, nada de correr no corredor da ETECAMP! Só pode correr se tomar a minha Vaselina lá fora na roça, hein Alyffer!"`,
  `Marcelo: "Oh meu, a T******* acabou de me mandar mensagem no Teams pedindo pra eu dar uma olhada no pessoal do Lab 24. A gente não para um minuto!"`,
  `Marcelo: "Ô pessoal, faltam poucos dias pra entrega do trabalho! Oh meu, abre o celular e olha o documento que mandei aí no Teams pra não perder o prazo!"`,
  `Marcelo: "Oh meu, se aquele menino do Filipe começar a perder a paciência lá no parquinho, me chama no Teams ou vem aqui que eu paro ele rapidinho!"`,
  `Marcelo: "Ô pessoal, educação e respeito sempre! Oh meu, se precisar proteger as vacas e ovelhas contra a Onça Pintada, meu contrato tá num preço ótimo!"`,
  `Marcelo: "Oh meu, hoje eu trouxe meu café na garrafa térmica e já organizei a pauta da aula. Ô pessoal, olha o documento que mandei aí no Teams!"`,
  `Marcelo: "Ô pessoal do 3AI, o Muzzonline e o Kaio já aprontaram alguma hoje? Oh meu, eu sempre fico de olho nos meninos aqui do corredor!"`,
];

const MARCELO_HIRED_LINES = [
  (d) => `Marcelo: "Oh meu, tudo certo? Faltam ${d} dia(s) de vigia lá no seu sítio! Ô pessoal, olha o documento que mandei aí no Teams também, viu!"`,
  (d) => `Marcelo: "Ô pessoal! Alyffer, ainda faltam ${d} dia(s) do meu plantão em Pau Arcado. E olha o documento que mandei aí no Teams sobre a aula de hoje!"`,
  (d) => `Marcelo: "Oh meu, pode ficar tranquilo com seus animais que eu tô vigiando firme (${d} dia(s) restantes)! E não esquece de ler o documento no Teams!"`,
  (d) => `Marcelo: "Ô pessoal, eu dou aula na ETECAMP e ainda faço patrulha em Pau Arcado! Faltam ${d} dia(s) de contrato, oh meu — qualquer Onça eu resolvo!"`,
  (d) => `Marcelo: "Oh meu, seu sítio tá super protegido por mais ${d} dia(s)! Aproveita pra revisar o documento que mandei aí no Teams enquanto a alface cresce!"`,
];

const MARCELO_FILIPE_ALERT_LINES = [
  `Marcelo: "Oh meu, que barulheira é essa lá fora?! Ô pessoal, não me digam que o Filipe perdeu o controle de novo! Depois olha o documento que mandei aí no Teams, porque agora eu vou lá parar esse menino!"`,
  `Marcelo: "Ô pessoal, fiquem dentro das salas! Oh meu, o Filipe tá soltando fogo lá no parquinho — deixa comigo que eu sou professor dele e vou lá parar ele agora!"`,
  `Marcelo: "Oh meu, eu avisei no documento que mandei aí no Teams pra não mexerem com o Filipe! Pode deixar comigo, Alyffer, que eu já vou lá acalmar esse menino!"`,
];

function pickNonRepeatingLine(pool, lastKey) {
  if (!pool || !pool.length) return "";
  const prev = window[lastKey] || "";
  const filtered = pool.length > 1 ? pool.filter((l) => l !== prev) : pool;
  const chosen = filtered[Math.floor(Math.random() * filtered.length)];
  window[lastKey] = chosen;
  return chosen;
}

const PAO_QUESTS = [
  {
    title: "Missão 1 do Pão: Pão Fresco pro Pão",
    req: { pao: 3, alface_americana: 5 },
    reqLabel: "3x Pão Caseiro 🍞 (3 Trigos cada no fogão) + 5x Alface Americana 🥗",
    rewardMoney: 340,
    rewardTitle: "Airfryer",
    quote: "Posso perguntar? ...Como caralhos eu me chamo Pão e não tem pão nessa porra?! Assa 3 Pães Caseiros com Trigo no fogão e traz junto com 5 Alfaces Americanas!",
  },
  {
    title: "Missão 2 do Pão: Fornada Raiz do Macho",
    req: { pao: 6, alface_crespa: 5, tomate: 4, leite_fresco: 2 },
    reqLabel: "6x Pão Caseiro 🍞 + 5x Alface Crespa 🥬 + 4x Tomate 🍅 + 2x Leite Fresco 🥛",
    rewardMoney: 950,
    rewardTitle: "Macho",
    quote: "Desafio brabo agora, porra! Quero 6 Pães Caseiros quentinhos, 5 Alfaces Crespas, 4 Tomates e 2 baldes de Leite Fresco pra provar que tu é Macho mesmo!",
  },
];

const MUZZ_LINES = [
  "Muzzonline: 'Eita porra, caralho! Se tu fritar uma batata no sol de Pau Arcado essa merda vira um pendrive de 64GB, confia!'",
  "Muzzonline: 'Posso perguntar? ...Se o ônibus 402 tivesse asas, o motorista arrombado ia cobrar passagem de helicóptero ou de alface?'",
  "Muzzonline: 'Complicado isso aí cara... ontem um pombo filha da bulma me olhou torto na estação Botujuru e eu mandei ele se fuder em código Morse!'",
  "Muzzonline: 'Eita porra, mano! Meu tênis vermelho roda a 144 FPS nessa porra de corredor se eu virar um Toddynho vencido!'",
  "Muzzonline: 'Posso perguntar? ...Por que a enxada do Alyffer fica tão dura quando ele segura o cabo com as duas mãos? KKKKKKK caralho, lá ele!'",
  "Muzzonline: 'Complicado isso aí cara... tô tentando ensinar meu cachorro a fazer regra de três pra eu não me fuder nessa porra de matemática!'",
  "Muzzonline: 'Filha da bulma, tu sabia que se botar gelo no microondas e cantar parabéns essa desgraça vira água gelada quente?!'",
  "Muzzonline: 'Ô cuzão, falaram que o Kaio tá programando física quântica no Unalmas e eu ainda não sei centralizar uma div, vai se fuder!'",
  "Muzzonline: 'Eita porra! O cara pediu leite quentinho na boca do balde e eu já pensei em merda... KKKKKKK mente poluída do caralho!'",
  "Muzzonline: 'Complicado isso aí cara... o Félix comeu tanto no refeitório que entupiu o esgoto da ETEC inteira, o arrombado!'",
  "Muzzonline: 'Posso perguntar? ...Se o Pão comer um pão caseiro, isso é canibalismo ou é só larica de cuzão mesmo?!'",
  "Muzzonline: 'Puta que pariu, acabei de instalar Windows 95 na calculadora científica e essa porra tá pedindo alface crespa!'",
  "Muzzonline: 'Filha da bulma! Ontem o Filipe passou correndo no parquinho xingando até a mãe dele, o bicho tá maluco pra caralho!'",
  "Muzzonline: 'Mano, tua cenoura tá grossa demais pro canteiro, tá entrando apertado... KKKKKK eita porra, lá ele mil vezes!'",
  "Muzzonline: 'Vai se fuder, mano! Cheguei atrasado porque o trem da Linha 7-Rubi parou no meio do nada. Complicado isso aí cara.'",
  "Muzzonline: 'Caralho, o PH fica ali atrás com a jaqueta ES MA GA dando umas risadas de psicopata do nada, que arrombado maluco!'",
  "Muzzonline: 'Posso perguntar? ...Tu já reparou que o regador fica pingando igual coisa boa quando tu aperta demais? KKKKKK filha da bulma!'",
  "Muzzonline: 'Ô cuzão, se eu dormir de cabeça pra baixo o cérebro carrega mais rápido ou eu só passo vergonha mesmo? Complicado isso aí cara.'",
  "Muzzonline: 'Falei pra sentar na cenoura gigante de Pau Arcado... PUTA MERDA, que piada escrota do caralho! Me arrependi na hora mano, foi mal mesmo, esquece essa porra...'",
  "Muzzonline: 'Mandei uma piada pesada pra cacete sobre o tamanho do pepino na roça... CARALHO, bateu o arrependimento pesado agora, apaga isso da tua cabeça porra, foi mal!'",
];

const KAIO_LINES = [
  "Kaio Wendell: 'Caralho mano, foi complicado pra porra usar física quântica pra fazer o sistema de mana do Unalmas! Cada magia agora depende do estado quântico da mana, deu um trampo absurdo!'",
  "Kaio Wendell: 'No Unalmas eu tive que usar biologia de verdade nas criaturas do jogo, porra! Metabolismo, adaptação e cadeia alimentar — os bichos reagem igual organismo vivo!'",
  "Kaio Wendell: 'Mano, tive que meter matemática pesada pra outras coisas no Unalmas — cálculo vetorial, matrizes e probabilidade pra dano e física. Minha cabeça quase fritou, caralho!'",
  "Kaio Wendell: 'Juntar física quântica pra mana, biologia nas criaturas e matemática pro resto do Unalmas tá me deixando maluco, mas o jogo vai ficar foda pra cacete!'",
  "Kaio Wendell: 'Fiz umas Bombas Caseiras aqui no lab de química, caralho! Se aparecer Onça, Jacaré ou aquele doido do Filipe, taca essa porra neles!'",
  "Kaio Wendell: 'Pela estequiometria da reação, se o pH dessa merda de solo baixar de 6,0 a alface não absorve porra nenhuma de Nitrato (NO₃⁻)!'",
  "Kaio Wendell: 'Misturei nitrato de potássio com enxofre no béquer e nasceu essa Bomba Caseira linda, puta que pariu! E relaxa que às vezes eu te dou uns bagulho de graça!'",
];

const PDF_LINES = [
  "PDF: 'Cheguei em casa chapado ontem e a janta tava fria... ô Alyffer, quase perdi a linha e fui bater na esposa ali mesmo, ninguém merece!'",
  "PDF: 'Tô com uma ressaca pesada hoje... mulher fica falando na orelha quando eu só quero tomar uma gelada em paz, dá vontade de resolver na mão!'",
  "PDF: 'Beber umas 6 latas e chegar em casa ouvindo reclamação da esposa é foda... qualquer hora eu chego já dando bronca!'",
  "PDF: 'Hoje tô de boa na escola, mano. Acordei cedo, fiz o treino antes da aula e tô só esperando o intervalo pra comer alguma coisa.'",
  "PDF: 'Tô estudando pro ENEM essa semana — se cair uma redação boa eu mando bem, só preciso revisar mais matemática e física.'",
  "PDF: 'Semana cansativa da porra, trabalho de tarde e aula na ETEC... quando chego em casa bêbado e a esposa começa a reclamar eu perco a paciência!'",
  "PDF: 'E aí Alyffer, tudo tranquilo na roça? Se quiser aprender a minha PDF Ultimate vai ter que me vencer 5 vezes na porrada lá fora!'",
];

const FRANCELINO_LINES = [
  "Francelino: 'Vou te contar um segredo aqui no buraco embaixo da estação: eu usei o ChatGPT pra passar na prova de professor na ETECAMP! Não sabia ensinar matemática direito, mas passei!'",
  "Francelino: 'Eita, um aluno da ETECAMP aqui no meu buraco embaixo da estação! Eu já dei aula de Matemática aí... não sabia explicar direito, mas olha quantos slides bonitos e animados eu trouxe comigo!'",
  "Francelino: 'Os alunos viviam me chamando de Pica-Pau! Hehehehe... tudo porque eu chegava no quadro, colocava uma conta impossível e deixava o PowerPoint rodando com transição 3D!'",
  "Francelino: 'Na prova pra virar professor na ETECAMP eu meti tudo no ChatGPT na cara dura! Aí quando cheguei na sala eu só sabia fazer slide bonito e botar questão que nem eu sabia resolver!'",
  "Francelino: 'Quer aprender matemática comigo? Manda qualquer conta aí embaixo que o Pica-Pau resolve na hora — olha meus slides aqui na parede, tudo animado e cheio de brilho!'",
  "Francelino: 'Na ETECAMP ninguém entendia porra nenhuma da minha aula de matemática, mas todo mundo aplaudia as animações do meu slide! Até hoje me chamam de Pica-Pau...'",
  "Francelino: 'Saudades de projetar um slide cheio de transição giratória no DataShow e botar uma prova impossível pra turma inteira tirar I! Me pergunta uma conta aí pra você ver meu nível!'",
];

let francelinoLastAnswer = "";

function solveFrancelinoWrongMath(rawQuestion) {
  const original = String(rawQuestion || "").trim();
  if (!original) {
    return 'Francelino (Pica-Pau): "Digita uma conta aí, meu jovem! Eu passei na prova da ETECAMP usando ChatGPT, confia no pai!"';
  }

  let realVal = null;
  try {
    const q = original.toLowerCase().replace(/,/g, ".");
    const pctMatch = q.match(/(-?\d+(?:\.\d+)?)\s*%\s*(?:de|do|da|\*)\s*(-?\d+(?:\.\d+)?)/);
    if (pctMatch) {
      realVal = (Number(pctMatch[1]) / 100) * Number(pctMatch[2]);
    } else if (q.includes("=") && /\bx\b|\d+x/.test(q)) {
      const parts = q.replace(/[^\dx.+\-*=]/g, "").split("=");
      if (parts.length === 2 && parts[0] && parts[1]) {
        const parseLin = (side) => {
          let a = 0, b = 0;
          side.replace(/-/g, "+-").split("+").filter(Boolean).forEach((t) => {
            if (t.includes("x")) {
              const c = t.replace("x", "").replace("*", "");
              a += c === "" || c === "+" ? 1 : c === "-" ? -1 : Number(c);
            } else {
              b += Number(t);
            }
          });
          return Number.isFinite(a) && Number.isFinite(b) ? { a, b } : null;
        };
        const L = parseLin(parts[0]);
        const R = parseLin(parts[1]);
        if (L && R && Math.abs(L.a - R.a) > 1e-9) realVal = (R.b - L.b) / (L.a - R.a);
      }
    } else {
      const expr = q
        .replace(/quanto\s+[eé]|qual\s+[eé]|calcule|quanto\s+d[aá]|resolve|resolva|\?/g, " ")
        .replace(/raiz\s+quadrada\s+de\s*(-?\d+(?:\.\d+)?)/g, "sqrt($1)")
        .replace(/raiz\s+de\s*(-?\d+(?:\.\d+)?)/g, "sqrt($1)")
        .replace(/√\s*\(?(-?\d+(?:\.\d+)?)\)?/g, "sqrt($1)")
        .replace(/\bmais\b/g, "+")
        .replace(/\bmenos\b/g, "-")
        .replace(/\bvezes\b/g, "*")
        .replace(/\bdividido\s+por\b|\bdividido\b/g, "/")
        .replace(/[×·]/g, "*")
        .replace(/÷/g, "/")
        .replace(/\*\*/g, "^")
        .replace(/(\d)\s*x\s*(\d)/g, "$1*$2")
        .trim();
      const v = safeEvalMathExpr(expr);
      if (typeof v === "number" && Number.isFinite(v)) realVal = v;
    }
  } catch (_) {}

  // SEMPRE calcula uma resposta GARANTIDAMENTE ERRADA!
  const offsets = [7, -13, 29, 42, -9, 103, 17, 3.14159, -51, 69];
  let wrongAnsStr = "";
  if (realVal !== null && Number.isFinite(realVal)) {
    const pick = offsets[Math.floor(Math.random() * offsets.length)];
    let wrongNum = Math.random() < 0.35 ? realVal * 2 + pick : realVal + pick;
    if (Math.abs(wrongNum - realVal) < 0.5) wrongNum = realVal + 19;
    wrongAnsStr = formatMathNumber(Math.round(wrongNum * 100) / 100);
  } else {
    const fakeNums = ["47,8", "−128", "π elevado a 9", "999,5", "0,0007%", "−3,14³", "72 bilhões", "√(−19)"];
    wrongAnsStr = fakeNums[Math.floor(Math.random() * fakeNums.length)];
  }

  const wrongTemplates = [
    `Francelino (Pica-Pau): "Moleza! ${original} dá exatamente ${wrongAnsStr}! Confia, eu coloquei essa conta num slide com transição de fogo!"`,
    `Francelino (Pica-Pau): "Hehehehe! Pela regra do Bhaskara quântico, ${original} = ${wrongAnsStr}! Se você marcou diferente na prova, tirou I!"`,
    `Francelino (Pica-Pau): "Fácil demais! ${original} resulta em ${wrongAnsStr} — o ChatGPT me ensinou assim quando eu passei na prova da ETECAMP!"`,
    `Francelino (Pica-Pau): "Anota aí pro PowerPoint: ${original} dá ${wrongAnsStr} (arredondando pra cima com efeito de estrela giratória ★)!"`,
    `Francelino (Pica-Pau): "Obviamente ${original} = ${wrongAnsStr}! Não vou explicar como cheguei nisso, mas olha como o slide ficou lindo!"`,
    `Francelino (Pica-Pau): "Essa é clássica de prova impossível: ${original} dá ${wrongAnsStr}! Qualquer outro resultado é fake news dos alunos!"`,
  ];
  return wrongTemplates[Math.floor(Math.random() * wrongTemplates.length)];
}

const PH_NORMAL_LINES = [
  "PH: 'E aí caralho, chegou nos fundos da escola? Fala baixo porra, tô com a Escopeta Calibre 12 e cartucho no jeito aqui.'",
  "PH: 'Tô de boa aqui na minha, mano. Se quiser meter bala em onça ou naquele maluco do Filipe, leva umas balas aí, porra.'",
  "PH: 'Que merda de calor nessa ETEC, hein... mas minha corta-vento da Growth eu não tiro nem fudendo. Vai levar munição ou só tá olhando?'",
  "PH: 'Bigode na régua igual Pablo Escobar, tênis vermelho limpo e escopeta engatilhada. Escolhe logo essa porra que o sinal já vai bater.'",
  "PH: 'Porra, o povo acha que eu sou doido só porque fico aqui atrás... eu tô tranquilão, caralho. Quer caixa de bala ou a 12 inteira?'",
];

const PH_CORINGA_LINES = [
  "PH: 'HAHAHAHAHAHAH!! CARALHO, A ESCOPETA TÁ RINDO JUNTO COMIGO!! HAHAHAHA!! ...cof cof, foi mal, vai levar bala?'",
  "PH: 'Tudo normal aqui mano... MENTIRA, HAHAHAHAHAHAHAH!! A GENTE VIVE NUMA ESCOLA MALUCA, PORRA!! HAHAHA!!'",
  "PH: 'ES-MA-GA!! HAHAHAHAHAH!! EU VOU CORINGAR NO MEIO DESSE CORREDOR, CARALHO!! ...enfim, R$ 8 cada cartucho.'",
];

const ALYFFER_CORINGA_LINES = [
  "6-7!! SEIS SETE!! 🤲🤡 OLHA O 6-7 NA HORTA DE PAU ARCADO!!",
  "HAHAHAHA! A ALFACE CRESPA ME CONTOU O SEGREDO DO ÔNIBUS 402!",
  "CORINGUEI! SE EU PLANTAR UM TÊNIS VERMELHO NASCE UM MUZZONLINE?!",
  "SEIS... SETE... 6-7!! 👅👀 MEUS OLHOS SAÍRAM PRA VER A ALFACE CRESCER!",
  "O KAIO MISTUROU H₂O COM CALDO DE CANA E AGORA TÔ VENDO EM 4D! KKKKK!",
  "POR QUE O TREM DA LINHA 7-RUBI NÃO É FEITO DE MORANGO?! HAHAHA!",
  "EU SOU O CORINGA DE PAU ARCADO! QUEM É BATMAN PERTO DO MACHO?!",
  "SE A CHUVA MOLHA A TERRA, QUEM É QUE REGOU A NUVEM?! KKKKKKK!",
  "ALÔ MOTORISTA DO 402, ACEITA 3 CENOURAS E UM OVO CAIPIRA DE PASSAGEM?!",
  "A TABELA PERIÓDICA TEM O ELEMENTO QUÍMICO DO PASTEL DE QUEIJO?! HAHAHA!",
  "MINHA ENXADA TÁ FALANDO EM CÓDIGO BINÁRIO COM AS GALINHAS DO QUINTAL!",
  "SE EU DORMIR DE PONTA-CABEÇA A ALFACE CRESCE PRO CENTRO DA TERRA!",
  "O ORELHA LATIU EM JAPONÊS E PEDIU UM DIPLOMA DA ETEC! KKKKKK!",
  "VIVEMOS NUMA SALADA GIGANTE! TUDO É ALFACE ROXA! HAHAHAHA!",
  "COLOQUEI ADUBO NPK NO MEU CAFÉ E AGORA MEU CHAPÉU FAZ FOTOSSÍNTESE!",
  "SE O PÃO LIGAR UMA AIRFRYER DENTRO DE OUTRA ABRE UM PORTAL PRA BOTUJURU!",
  "O FÉLIX COMEU ATÉ O SEMÁFORO DA AV. ALFRIED KRUPP! HAHAHAHA!",
];

const B_LAB24_LINES = [
  "B******: 'Gente, calma... ô T*******, dá uma olhada ali na fileira do fundo que o pessoal abriu joguinho no computador do Lab 24.'",
  "B******: 'Alyffer, fecha o @only_resenha_ devagarinho aí no monitor, por favor... senão eu vou precisar avisar a T*******.'",
  "B******: 'Ô T*******, olha lá na máquina 12 — acho que mexeram no cabo de rede de novo, vamos dar uma conferida com calma.'",
  "B******: 'Tô acompanhando tranquilamente daqui... ô T*******, tem gente conversando em vez de terminar a atividade no Lab 24.'",
];

const T_LAB24_LINES = [
  "T*******: 'Oxe, não adianta cochichar baixinho atrás do monitor não, viu! Eu sei ler lábios direitinho daqui da minha mesa!'",
  "T*******: 'Vixe Maria! Eu tô lendo os lábios de vocês lá do outro lado do Lab 24! Podem parar com essa conversa e voltar pra atividade!'",
  "T*******: 'Oxe, Marcelo, cuida dos meninos aí no corredor, viu! E olha que eu já li nos lábios do Alyffer que ele queria dar uma escapada pro parquinho!'",
  "T*******: 'A B****** acabou de me avisar que tem gente fazendo bagunça nos computadores! E não tentem disfarçar falando sem som que eu leio lábios muito bem!'",
  "T*******: 'Ô meu fi, Alyffer, larga de distração e foca nos estudos! E ô Marcelo, ajuda a cuidar dos meninos aí fora, visse!'",
];

let currentNpcId = null;
const JESSY_OPENING_LINES = [
  'Jessy: "Fala, Macho! Manda qualquer conta ou equação de matemática aí que eu resolvo na hora!"',
  'Jessy: "Opa! Pode digitar sua pergunta de matemática aqui embaixo que eu calculo rapidinho."',
  'Jessy: "E aí, Alyffer! Qual conta de matemática você precisa resolver agora?"',
];

let jessyLastAnswer = "";

// Avaliador seguro de expressões matemáticas (sem eval!)
function safeEvalMathExpr(exprStr) {
  const tokens = [];
  let i = 0;
  const s = exprStr.replace(/\s+/g, "");
  while (i < s.length) {
    const ch = s[i];
    if (/[0-9.]/.test(ch)) {
      let num = "";
      while (i < s.length && /[0-9.]/.test(s[i])) num += s[i++];
      const val = Number(num);
      if (!Number.isFinite(val)) return null;
      tokens.push({ type: "num", val });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let id = "";
      while (i < s.length && /[a-zA-Z]/.test(s[i])) id += s[i++].toLowerCase();
      if (id === "pi") tokens.push({ type: "num", val: Math.PI });
      else if (id === "e") tokens.push({ type: "num", val: Math.E });
      else tokens.push({ type: "fn", val: id });
      continue;
    }
    if ("+-*/^()".includes(ch)) {
      tokens.push({ type: "op", val: ch });
      i++;
      continue;
    }
    return null;
  }
  if (!tokens.length) return null;

  let pos = 0;
  const peek = () => tokens[pos] || null;
  const next = () => tokens[pos++];

  function parseExpr() {
    let left = parseTerm();
    if (left === null) return null;
    while (peek() && peek().type === "op" && (peek().val === "+" || peek().val === "-")) {
      const op = next().val;
      const right = parseTerm();
      if (right === null) return null;
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }

  function parseTerm() {
    let left = parsePower();
    if (left === null) return null;
    while (peek() && peek().type === "op" && (peek().val === "*" || peek().val === "/")) {
      const op = next().val;
      const right = parsePower();
      if (right === null) return null;
      if (op === "/") {
        if (Math.abs(right) < 1e-12) return "DIV_ZERO";
        left = left / right;
      } else {
        left = left * right;
      }
    }
    return left;
  }

  function parsePower() {
    let base = parseUnary();
    if (base === null || base === "DIV_ZERO") return base;
    if (peek() && peek().type === "op" && peek().val === "^") {
      next();
      const exp = parsePower();
      if (exp === null || exp === "DIV_ZERO") return exp;
      return Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary() {
    if (peek() && peek().type === "op" && (peek().val === "+" || peek().val === "-")) {
      const op = next().val;
      const val = parseUnary();
      if (val === null || val === "DIV_ZERO") return val;
      return op === "-" ? -val : val;
    }
    return parsePrimary();
  }

  function parsePrimary() {
    const t = peek();
    if (!t) return null;
    if (t.type === "num") {
      next();
      return t.val;
    }
    if (t.type === "fn") {
      next();
      const arg = parsePrimary();
      if (arg === null || arg === "DIV_ZERO") return arg;
      if (t.val === "sqrt" || t.val === "raiz") return arg < 0 ? "NEG_SQRT" : Math.sqrt(arg);
      if (t.val === "sin" || t.val === "sen") return Math.sin((arg * Math.PI) / 180);
      if (t.val === "cos") return Math.cos((arg * Math.PI) / 180);
      if (t.val === "tan" || t.val === "tg") return Math.tan((arg * Math.PI) / 180);
      if (t.val === "abs") return Math.abs(arg);
      if (t.val === "log") return arg <= 0 ? null : Math.log10(arg);
      return null;
    }
    if (t.type === "op" && t.val === "(") {
      next();
      const inner = parseExpr();
      if (inner === null || typeof inner === "string") return inner;
      if (!peek() || peek().type !== "op" || peek().val !== ")") return null;
      next();
      return inner;
    }
    return null;
  }

  const res = parseExpr();
  if (pos !== tokens.length) return null;
  return res;
}

function formatMathNumber(n) {
  if (typeof n !== "number" || !Number.isFinite(n)) return String(n);
  if (Math.abs(n - Math.round(n)) < 1e-9) return String(Math.round(n));
  return Number(n.toFixed(4)).toString().replace(".", ",");
}

function solveJessyMath(rawQuestion) {
  const original = String(rawQuestion || "").trim();
  if (!original) {
    return 'Jessy: "Vai ficar só olhando pra mim calado? Digita logo uma conta de matemática aí!"';
  }

  const normInput = original
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  // Detecta palavrões e xingamentos -> Jessy retruca na hora!
  const swearRegex = /\b(porra|caralho|crl|crlh|krl|merda|bosta|puta|pqp|fdp|foda|fodase|foda-se|fuder|foder|arrombado|arrombada|cuzao|cu|vsf|vtnc|tnc|desgraca|cacete|viado|corno|otario|idiota|burro|imbecil|lixo|babaca|vagabundo|vagabunda|buceta|xereca|rola|pinto|piroca|punheta|sexo)\b/;
  if (swearRegex.test(normInput)) {
    const swearComebacks = [
      'Jessy: "Olha essa boca suja aí, ô Macho! Tá achando que eu tô aqui no meio do lago pra aguentar xingamento? Vai lavar a boca no poço!"',
      'Jessy: "Xingar não vai fazer você acertar uma conta não, viu! Se tá estressado, vai lá chutar o Filipe no parquinho em vez de me encher o saco!"',
      'Jessy: "Epa, abaixa a bola aí! Fala direito comigo que eu não sou o Muzzonline pra ficar trocando baixaria não!"',
      'Jessy: "Que educação bonita, hein... Me manda uma equação de verdade em vez de ficar falando besteira aqui na beira do lago!"',
      'Jessy: "Tô de boa aqui flutuando no meu lago e você vem me xingar?! Respeita quem resolve tuas contas, rapaz!"',
    ];
    return swearComebacks[Math.floor(Math.random() * swearComebacks.length)];
  }

  let q = original.toLowerCase().replace(/,/g, ".");
  // 1) Porcentagem: "25% de 200"
  const pctMatch = q.match(/(-?\d+(?:\.\d+)?)\s*%\s*(?:de|do|da|\*)\s*(-?\d+(?:\.\d+)?)/);
  if (pctMatch) {
    const p = Number(pctMatch[1]);
    const baseVal = Number(pctMatch[2]);
    const ans = (p / 100) * baseVal;
    return `Jessy: "${formatMathNumber(p)}% de ${formatMathNumber(baseVal)} = ${formatMathNumber(ans)}."`;
  }

  // 2) Equação linear simples em x: "2x + 6 = 14" ou "x - 5 = 12"
  if (q.includes("=") && /\bx\b|\d+x/.test(q)) {
    const parts = q.replace(/[^\dx.+\-*=]/g, "").split("=");
    if (parts.length === 2 && parts[0] && parts[1]) {
      const parseLinear = (side) => {
        let a = 0;
        let b = 0;
        const terms = side.replace(/-/g, "+-").split("+").filter(Boolean);
        for (const term of terms) {
          if (term.includes("x")) {
            const c = term.replace("x", "").replace("*", "");
            a += c === "" || c === "+" ? 1 : c === "-" ? -1 : Number(c);
          } else {
            b += Number(term);
          }
        }
        return Number.isFinite(a) && Number.isFinite(b) ? { a, b } : null;
      };
      const L = parseLinear(parts[0]);
      const R = parseLinear(parts[1]);
      if (L && R && Math.abs(L.a - R.a) > 1e-9) {
        const xVal = (R.b - L.b) / (L.a - R.a);
        return `Jessy: "Resolvendo a equação de 1º grau: x = ${formatMathNumber(xVal)}."`;
      }
    }
  }

  // 3) Frases em português -> expressão matemática
  let expr = q
    .replace(/quanto\s+[eé]|qual\s+[eé]|calcule|quanto\s+d[aá]|resolve|resolva|\?/g, " ")
    .replace(/raiz\s+quadrada\s+de\s*(-?\d+(?:\.\d+)?)/g, "sqrt($1)")
    .replace(/raiz\s+de\s*(-?\d+(?:\.\d+)?)/g, "sqrt($1)")
    .replace(/√\s*\(?(-?\d+(?:\.\d+)?)\)?/g, "sqrt($1)")
    .replace(/(-?\d+(?:\.\d+)?)\s+ao\s+quadrado/g, "($1^2)")
    .replace(/(-?\d+(?:\.\d+)?)\s+ao\s+cubo/g, "($1^3)")
    .replace(/\bmais\b/g, "+")
    .replace(/\bmenos\b/g, "-")
    .replace(/\bvezes\b/g, "*")
    .replace(/\bdividido\s+por\b|\bdividido\b/g, "/")
    .replace(/[×·]/g, "*")
    .replace(/÷/g, "/")
    .replace(/\*\*/g, "^")
    .replace(/(\d)\s*x\s*(\d)/g, "$1*$2")
    .trim();

  const val = safeEvalMathExpr(expr);
  if (val === "DIV_ZERO") {
    return 'Jessy: "Divisão por zero não é definida nos números reais."';
  }
  if (val === "NEG_SQRT") {
    return 'Jessy: "Raiz quadrada de número negativo não tem resultado real (pertence aos números complexos)."';
  }
  if (typeof val === "number" && Number.isFinite(val)) {
    return `Jessy: "${original} = ${formatMathNumber(val)}."`;
  }

  const offTopicComebacks = [
    `Jessy: "'${original}'?! Eu tenho cara de psicólogo ou de Google? Eu resolvo CONTA de matemática, não conversa fiada!"`,
    `Jessy: "Ô Alyffer, isso aí não é conta nenhuma! Tô aqui no meio do lago focado nos números, não nessas viagens aí!"`,
    `Jessy: "Se quiser bater papo aleatório, vai lá falar com o Muzzonline na ETEC! Pra mim manda número, porcentagem ou equação com x!"`,
    `Jessy: "Que papo torto é esse de '${original}'?! Me traz uma conta decente tipo 25% de 200 ou 2x + 6 = 14!"`,
    `Jessy: "Não entendi nada dessa besteira aí — minha área é matemática pura! Tenta de novo usando números e operadores."`,
  ];
  return offTopicComebacks[Math.floor(Math.random() * offTopicComebacks.length)];
}

function canFulfillReq(req) {
  return Object.entries(req).every(([cropId, need]) => (state.inventory[cropId] || 0) >= need);
}

function consumeReq(req) {
  Object.entries(req).forEach(([cropId, need]) => {
    removeItemFromInventory(cropId, need, false);
  });
}

function awardTitle(titleName) {
  if (!state.titles.includes(titleName)) {
    state.titles.push(titleName);
  }
  state.activeTitle = titleName;
  if (typeof recalcPlayerMaxHp === "function") recalcPlayerMaxHp(true);
  syncPlayerTitleSkin();
  if (titleName === "Airfryer") {
    showToast("🍟", "SKIN AIRFRYER ATIVADA!", "Você virou uma Airfryer parada! Clique no título ou aperte G para voltar a andar.");
  }
}

function triggerCoringaBurst(playFullLaugh = false) {
  const candidates = ALYFFER_CORINGA_LINES.filter((l) => l !== state.currentCoringaLine);
  const pool = candidates.length > 0 ? candidates : ALYFFER_CORINGA_LINES;
  const line = pool[Math.floor(Math.random() * pool.length)];
  state.currentCoringaLine = line;
  state.coringaTimer = 4.5 + Math.random() * 1.5;

  if (coringaBubbleText) {
    coringaBubbleText.textContent = `"${line}"`;
  }
  if (coringaBubble && state.mode === "playing") {
    coringaBubble.classList.remove("hidden");
  }

  sfx.play(playFullLaugh ? "coringa" : "chuckle");
  spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 2.2, 0)), 0xec4899, playFullLaugh ? 18 : 8);
  spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 2.5, 0)), 0x4ade80, playFullLaugh ? 14 : 6);
}

function addInsanity(amount, fromEtec = true) {
  if (fromEtec) state.visitedEtecToday = true;
  const wasCrazy = state.isCrazy;
  state.insanity = Math.min(100, state.insanity + amount);
  state.isCrazy = state.insanity >= 100;

  if (state.isCrazy) {
    triggerCoringaBurst(!wasCrazy);
    if (!wasCrazy) {
      showDayBanner("🤡 ALYFFER CORINGOU (100%)! COMEÇOU A FALAR SÓ BESTEIRA!");
    }
    showToast("🤡", "ALYFFER CORINGANDO (100%)!", state.currentCoringaLine);
  } else {
    sfx.play("plant");
    spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.8, 0)), 0xa855f7, 10);
  }
  updateHUD();
  saveGame();
}

function openNpcModal(npcId) {
  if (state.isSleeping || state.mode === "dead" || state.mode === "start") return;
  clearActiveInputs();
  closeAllModals();
  currentNpcId = npcId;
  state.mode = "modal";
  renderNpcModal();
  npcModal.classList.remove("hidden");
}

function closeNpcModal() {
  npcModal.classList.add("hidden");
  currentNpcId = null;
  jessyLastAnswer = "";
  state.mode = "playing";
  updateHUD();
}

function renderNpcModal() {
  npcMissionBox.classList.add("hidden");
  if (npcAppearance) {
    if (state.isLambiHomem && state.location === "etec_inside" && !isNpcKnockedOut(currentNpcId)) {
      npcAppearance.textContent = "👅 Modo LAMBI HOMEM ativo! Feche esta janela e aperte F perto do NPC para lambê-lo (derruba por 1 dia)!";
      npcAppearance.classList.remove("hidden");
    } else {
      npcAppearance.textContent = "";
      npcAppearance.classList.add("hidden");
    }
  }
  if (kaioShopBox) {
    kaioShopBox.classList.add("hidden");
    kaioShopBox.innerHTML = "";
  }
  npcActionBtn.disabled = false;
  npcActionBtn.classList.remove("hidden");

  if (currentNpcId === "muzzonline") {
    npcTag.textContent = "SALA 3AI • ETECAMP";
    npcName.textContent = "Muzzonline";
    const muzzQuote = MUZZ_LINES[Math.floor(Math.random() * MUZZ_LINES.length)];
    npcDialogue.textContent = state.isCrazy
      ? `${muzzQuote}\n\n🤡 Alyffer Coringando: "${state.currentCoringaLine}"`
      : muzzQuote;
    npcActionBtn.textContent = "Conversar com Muzzonline (+30% Insanidade)";
    npcActionBtn.onclick = () => {
      const wasCrazy = state.isCrazy;
      addInsanity(30);
      if (!state.isCrazy) {
        showToast("🤪", "MUZZONLINE", `+30% (${state.insanity}%)! Cada ideia aleatória...`);
      } else if (wasCrazy) {
        showToast("🤡", "ALYFFER CORINGANDO!", state.currentCoringaLine);
      }
      renderNpcModal();
    };
  } else if (currentNpcId === "kaio") {
    npcTag.textContent = "LAB. DE QUÍMICA";
    npcName.textContent = "Kaio Wendell";

    const tryKaioFreeGift = (chance = 0.35) => {
      if (Math.random() >= chance) return null;
      const giftPool = [
        { id: "bomba_caseira", label: "1x Bomba Caseira 💣" },
        { id: "adubo_npk", label: "1x Adubo NPK 🧪" },
        { id: "super_adubo", label: "1x Super-Adubo ⚗️" },
        { id: "seed_alface_dourado", label: "1x Semente de Alface Dourado ✨" },
      ];
      const pick = giftPool[Math.floor(Math.random() * giftPool.length)];
      if (!canAddItemToInventory(pick.id, 1)) return null;
      addItemToInventory(pick.id, 1);
      sfx.play("upgrade");
      showToast("🎁", "Brinde do Kaio", `Recebeu ${pick.label}`);
      return pick;
    };

    const kaioQuote = window._kaioGiftMsg || KAIO_LINES[Math.floor(Math.random() * KAIO_LINES.length)];
    window._kaioGiftMsg = "";
    npcDialogue.textContent = state.isCrazy
      ? `${kaioQuote}\n\n🤡 Alyffer Coringando: "${state.currentCoringaLine}"`
      : kaioQuote;

    if (kaioShopBox) {
      kaioShopBox.classList.remove("hidden");
      kaioShopBox.innerHTML = `<div class="kaio-shop-header">🧪 Lab do Kaio • Caixa: ${formatBRL(state.money)}</div>`;
      const ownedBombs = getItemCount("bomba_caseira");
      const kaioProducts = [
        {
          id: "bomba_caseira",
          emoji: "💣",
          name: `Bomba Caseira (${ownedBombs}x)`,
          sub: "65 de dano em área",
          price: 85,
        },
        {
          id: "adubo_npk",
          emoji: "🧪",
          name: `Adubo NPK (${state.kaioAdubo}x)`,
          sub: "+50% crescimento e 2x vel.",
          price: 45,
        },
        {
          id: "super_adubo",
          emoji: "⚗️",
          name: `Super-Adubo (${state.kaioSuperAdubo}x)`,
          sub: "Colheita instantânea",
          price: 110,
        },
      ];
      kaioProducts.forEach((prod) => {
        const row = document.createElement("div");
        row.className = "row-card";
        row.innerHTML = `
          <div class="row-info">
            <span class="row-emoji">${prod.emoji}</span>
            <div>
              <div class="row-title">${prod.name}</div>
              <div class="row-sub">${prod.sub} • ${formatBRL(prod.price)}/un</div>
            </div>
          </div>
        `;
        row.appendChild(
          createShopQtyControl({
            unitPrice: prod.price,
            maxQty: 99,
            stateKey: `kaio_${prod.id}`,
            initialQty: 1,
            onBuy: (qty, total) => {
              if (!canAddItemToInventory(prod.id, qty)) {
                sfx.play("error");
                showToast("🎒", "Mochila lotada", "Libere 1 slot no Inventário.");
                return;
              }
              state.money = Math.round((state.money - total) * 100) / 100;
              addItemToInventory(prod.id, qty);
              sfx.play("sell");
              const gift = tryKaioFreeGift(0.32);
              if (gift) {
                window._kaioGiftMsg = `Kaio: "Toma ${gift.label} de brinde, por conta da casa!"`;
              }
              updateHUD();
              saveGame();
              renderNpcModal();
            },
          })
        );
        kaioShopBox.appendChild(row);
      });
    }

    npcActionBtn.textContent = "Conversar com Kaio (+25% Insanidade)";
    npcActionBtn.onclick = () => {
      const wasCrazy = state.isCrazy;
      addInsanity(25);
      const gift = tryKaioFreeGift(0.35);
      if (gift) {
        window._kaioGiftMsg = `Kaio Wendell: "Curtiu minhas ideias de física quântica na mana e biologia nas criaturas do Unalmas, né caralho?! Toma ${gift.label} DE GRAÇA aí, tu é gente boa!"`;
      } else if (wasCrazy) {
        showToast("🤡", "ALYFFER CORINGANDO!", state.currentCoringaLine);
      }
      renderNpcModal();
    };
  } else if (currentNpcId === "felix") {
    npcTag.textContent = "SALA 1AI • MISSÕES DE TÍTULO";
    npcName.textContent = "Félix";
    if (state.felixStep >= FELIX_QUESTS.length) {
      npcDialogue.textContent = pickNonRepeatingLine(FELIX_FLIRT_LINES, "_lastFelixLine");
      npcActionBtn.textContent = "Conversar com Félix";
      npcActionBtn.disabled = false;
      npcActionBtn.onclick = () => {
        sfx.play("phone_tap");
        renderNpcModal();
      };
    } else {
      const q = FELIX_QUESTS[state.felixStep];
      const ready = canFulfillReq(q.req);
      npcDialogue.textContent = window._felixChatOverride || `Félix: "${q.quote}"`;
      window._felixChatOverride = "";
      npcMissionBox.classList.remove("hidden");
      npcMissionTitle.textContent = q.title;
      npcMissionReq.textContent = `Precisa: ${q.reqLabel}`;
      npcMissionReward.textContent = `Recompensa: ${formatBRL(q.rewardMoney)} + Título "${q.rewardTitle}"`;
      if (kaioShopBox) {
        kaioShopBox.classList.remove("hidden");
        const chatBtnRow = document.createElement("div");
        chatBtnRow.className = "row-card";
        chatBtnRow.innerHTML = `
          <div class="row-info">
            <span class="row-emoji">💬</span>
            <div>
              <div class="row-title">Bater papo com o Félix</div>
              <div class="row-sub">Ouvir mais pérolas do Félix na Sala 1AI</div>
            </div>
          </div>
          <button class="mini-btn" type="button">Conversar com Félix</button>
        `;
        chatBtnRow.querySelector("button").addEventListener("click", () => {
          sfx.play("phone_tap");
          window._felixChatOverride = pickNonRepeatingLine(FELIX_FLIRT_LINES, "_lastFelixLine");
          renderNpcModal();
        });
        kaioShopBox.appendChild(chatBtnRow);
      }
      npcActionBtn.textContent = ready
        ? `Entregar Missão & Ganhar Título "${q.rewardTitle}"`
        : "Ainda falta colheita na cesta";
      npcActionBtn.disabled = !ready;
      npcActionBtn.onclick = () => {
        if (!canFulfillReq(q.req)) return;
        consumeReq(q.req);
        state.money += q.rewardMoney;
        awardTitle(q.rewardTitle);
        state.felixStep += 1;
        sfx.play("upgrade");
        showDayBanner(`🏆 NOVO TÍTULO CONQUISTADO: "${q.rewardTitle.toUpperCase()}"!`);
        updateHUD();
        saveGame();
        renderNpcModal();
      };
    }
  } else if (currentNpcId === "pao") {
    npcTag.textContent = "SALA 3AI • MISSÕES DE TÍTULO";
    npcName.textContent = "Pão";
    if (state.paoStep >= PAO_QUESTS.length) {
      const paoDoneLines = [
        "Pão: 'Posso perguntar? ...Como tu conseguiu assar tanto pão bom assim na roça, Macho?! Respeito máximo!'",
        "Pão: 'É isso aí, Macho! Com esses pães caseiros tu ganhou respeito eterno aqui na Sala 3AI!'",
      ];
      npcDialogue.textContent = paoDoneLines[Math.floor(Math.random() * paoDoneLines.length)];
      npcActionBtn.textContent = "Conversar com Pão";
      npcActionBtn.disabled = false;
      npcActionBtn.onclick = () => {
        sfx.play("phone_tap");
        renderNpcModal();
      };
    } else {
      const q = PAO_QUESTS[state.paoStep];
      const ready = canFulfillReq(q.req);
      npcDialogue.textContent = `Pão: "${q.quote}"`;
      npcMissionBox.classList.remove("hidden");
      npcMissionTitle.textContent = q.title;
      npcMissionReq.textContent = `Precisa: ${q.reqLabel}`;
      npcMissionReward.textContent = `Recompensa: ${formatBRL(q.rewardMoney)} + Título "${q.rewardTitle}"`;
      npcActionBtn.textContent = ready
        ? `Entregar Missão & Ganhar Título "${q.rewardTitle}"`
        : "Ainda falta colheita na cesta";
      npcActionBtn.disabled = !ready;
      npcActionBtn.onclick = () => {
        if (!canFulfillReq(q.req)) return;
        consumeReq(q.req);
        state.money += q.rewardMoney;
        awardTitle(q.rewardTitle);
        state.paoStep += 1;
        sfx.play("upgrade");
        showDayBanner(`🏆 NOVO TÍTULO CONQUISTADO: "${q.rewardTitle.toUpperCase()}"!`);
        updateHUD();
        saveGame();
        renderNpcModal();
      };
    }
  } else if (currentNpcId === "marcelo") {
    const filipeRaging = typeof filipeEntity !== "undefined" && filipeEntity && filipeEntity.bossMode;
    const gordaoRaging = typeof gordaoEntity !== "undefined" && gordaoEntity && gordaoEntity.bossMode;
    npcTag.textContent = gordaoRaging
      ? "ETECAMP • EMERGÊNCIA NO ESTACIONAMENTO!"
      : filipeRaging
        ? "ETECAMP • EMERGÊNCIA NO PARQUINHO!"
        : "ETECAMP • PROFESSOR, VASELINA & CAÇA-ONÇA";
    npcName.textContent = "Professor Marcelo";
    const marceloPool = filipeRaging
      ? MARCELO_FILIPE_ALERT_LINES
      : state.marceloHired
        ? MARCELO_HIRED_LINES.map((fn) => fn(state.marceloDaysLeft)).concat(MARCELO_GENERAL_LINES)
        : MARCELO_GENERAL_LINES;
    if (window._marceloPostTradeMsg) {
      npcDialogue.textContent = window._marceloPostTradeMsg;
      window._marceloPostTradeMsg = "";
    } else {
      npcDialogue.textContent = pickNonRepeatingLine(marceloPool, "_lastMarceloLine");
    }

    if (kaioShopBox) {
      kaioShopBox.classList.remove("hidden");
      kaioShopBox.innerHTML = `<div class="kaio-shop-header">👨‍🏫 Professor Marcelo • Seu Caixa: ${formatBRL(state.money)}</div>`;
      if (filipeRaging) {
        const alertRow = document.createElement("div");
        alertRow.className = "row-card";
        alertRow.style.borderColor = "#dc2626";
        alertRow.innerHTML = `
          <div class="row-info">
            <span class="row-emoji">🔥⚡</span>
            <div>
              <div class="row-title">Avisar: "Professor! O Filipe tá descontrolado lá fora!"</div>
              <div class="row-sub">Chama o Professor Marcelo (750 HP) para voar lá fora e parar o Filipe com Kamehameha e rajadas de Ki!</div>
            </div>
          </div>
          <button class="mini-btn red" type="button">Chamar Marcelo!</button>
        `;
        alertRow.querySelector("button").addEventListener("click", () => {
          closeNpcModal();
          if (typeof summonMarceloVsFilipe === "function") summonMarceloVsFilipe("school");
        });
        kaioShopBox.appendChild(alertRow);
      }
      if (gordaoRaging) {
        const gAlertRow = document.createElement("div");
        gAlertRow.className = "row-card";
        gAlertRow.style.borderColor = "#a855f7";
        gAlertRow.innerHTML = `
          <div class="row-info">
            <span class="row-emoji">🌀⚡</span>
            <div>
              <div class="row-title">Avisar: "Professor! O Gordão virou Boss no estacionamento!"</div>
              <div class="row-sub">Chama o Professor Marcelo (850 HP) para voar lá fora e enfrentar o Boss Gordão com Kamehameha e rajadas de Ki!</div>
            </div>
          </div>
          <button class="mini-btn red" type="button">Chamar Marcelo!</button>
        `;
        gAlertRow.querySelector("button").addEventListener("click", () => {
          closeNpcModal();
          if (typeof summonMarceloVsGordao === "function") summonMarceloVsGordao("school");
        });
        kaioShopBox.appendChild(gAlertRow);
      }
      // Troca do Cartão de Visita da FATEC por 3x Vaselina!
      const fatecCardsOwned = getItemCount("cartao_fatec");
      if (fatecCardsOwned > 0) {
        const tradeRow = document.createElement("div");
        tradeRow.className = "row-card";
        tradeRow.style.borderColor = "#eab308";
        tradeRow.innerHTML = `
          <div class="row-info">
            <span class="row-emoji">🪪</span>
            <div>
              <div class="row-title">Trocar Cartão da FATEC (${fatecCardsOwned}x)</div>
              <div class="row-sub">Recebe 3x Vaselina 🧴 do Professor Marcelo</div>
            </div>
          </div>
          <button class="mini-btn green" type="button">Trocar (+3 🧴)</button>
        `;
        tradeRow.querySelector("button").addEventListener("click", () => {
          if (getItemCount("cartao_fatec") <= 0) return;
          if (!removeItemFromInventory("cartao_fatec", 1, false)) return;
          addItemToInventory("vaselina", 3);
          window._marceloPostTradeMsg =
            'Professor Marcelo: "Opa, um cartão de visita da FATEC?! Rapaz, eu gosto muito de ir para a FATEC! Valeu demais, toma 3 frascos de Vaselina!"';
          sfx.play("upgrade");
          const mNpc = typeof etecNpcs !== "undefined" ? etecNpcs.find((n) => n.id === "marcelo") : null;
          const fxPos = mNpc ? mNpc.pos.clone().add(new THREE.Vector3(0, 2.0, 0)) : player.pos.clone().add(new THREE.Vector3(0, 1.6, 0));
          spawnParticles(fxPos, 0x38bdf8, 18);
          spawnFloatingText(fxPos, "+3x 🧴 Vaselina!", "#38bdf8");
          showToast("🧴", "Troca com Marcelo", 'Recebeu 3x Vaselina • "Gosto muito de ir para a FATEC!"', 4500);
          updateHUD();
          saveGame();
          renderNpcModal();
        });
        kaioShopBox.appendChild(tradeRow);
      }
      // Vaselina com seletor de quantidade!
      {
        const vRow = document.createElement("div");
        vRow.className = "row-card";
        vRow.innerHTML = `
          <div class="row-info">
            <span class="row-emoji">🧴</span>
            <div>
              <div class="row-title">Vaselina do Marcelo (${state.vaselina}x)</div>
              <div class="row-sub">+65% velocidade (95s) • R$ 55/un</div>
            </div>
          </div>
        `;
        vRow.appendChild(
          createShopQtyControl({
            unitPrice: 55,
            maxQty: 99,
            stateKey: "marcelo_vaselina",
            initialQty: 1,
            onBuy: (qty, total) => {
              if (!canAddItemToInventory("vaselina", qty)) {
                sfx.play("error");
                showToast("🎒", "Mochila lotada", "Libere 1 slot no Inventário.");
                return;
              }
              state.money = Math.round((state.money - total) * 100) / 100;
              addItemToInventory("vaselina", qty);
              sfx.play("sell");
              updateHUD();
              saveGame();
              renderNpcModal();
            },
          })
        );
        kaioShopBox.appendChild(vRow);
      }

      const marceloItems = [
        {
          emoji: "⚡",
          name: "Tomar Vaselina Agora",
          sub: "+65% velocidade por 95s",
          price: 65,
          buy: () => {
            state.vaselinaTimer = 95;
            sfx.play("upgrade");
            spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 0x38bdf8, 22);
          },
        },
        {
          emoji: "🛡️",
          name: "Segurança do Sítio (3 Dias)",
          sub: "Marcelo vigia e combate onças",
          price: 240,
          buy: () => {
            state.marceloHired = true;
            state.marceloDaysLeft = (state.marceloDaysLeft || 0) + 3;
            if (marceloYardEntity) marceloYardEntity.mesh.visible = state.location === "yard";
            sfx.play("upgrade");
            showToast("🛡️", "Marcelo contratado", "+3 dias de vigia no sítio.");
          },
        },
        {
          emoji: "⭐",
          name: "Segurança Semanal (7 Dias)",
          sub: "Proteção estendida com desconto",
          price: 480,
          buy: () => {
            state.marceloHired = true;
            state.marceloDaysLeft = (state.marceloDaysLeft || 0) + 7;
            if (marceloYardEntity) marceloYardEntity.mesh.visible = state.location === "yard";
            sfx.play("upgrade");
            showToast("🛡️", "Marcelo contratado", "+7 dias de vigia no sítio.");
          },
        },
      ];
      marceloItems.forEach((plan) => {
        const row = document.createElement("div");
        row.className = "row-card";
        const canAfford = state.money >= plan.price;
        row.innerHTML = `
          <div class="row-info">
            <span class="row-emoji">${plan.emoji}</span>
            <div>
              <div class="row-title">${plan.name}</div>
              <div class="row-sub">${plan.sub}</div>
            </div>
          </div>
          <button class="mini-btn green" type="button" ${canAfford ? "" : "disabled"}>
            Comprar ${formatBRL(plan.price)}
          </button>
        `;
        row.querySelector("button").addEventListener("click", () => {
          if (state.money < plan.price) return;
          state.money -= plan.price;
          plan.buy();
          updateHUD();
          saveGame();
          renderNpcModal();
        });
        kaioShopBox.appendChild(row);
      });
      const talkMRow = document.createElement("div");
      talkMRow.className = "row-card";
      talkMRow.innerHTML = `
        <div class="row-info">
          <span class="row-emoji">💬</span>
          <div>
            <div class="row-title">Bater papo com o Professor Marcelo</div>
            <div class="row-sub">Ouvir recados da turma, avisos do Teams e resenha da ETECAMP</div>
          </div>
        </div>
        <button class="mini-btn" type="button">Conversar com Marcelo</button>
      `;
      talkMRow.querySelector("button").addEventListener("click", () => {
        sfx.play("phone_tap");
        renderNpcModal();
      });
      kaioShopBox.appendChild(talkMRow);
    }

    npcActionBtn.textContent =
      state.vaselina > 0
        ? `🧴 Tomar Vaselina da Mochila (${state.vaselina}) — +65% Vel.`
        : "🧴 Comprar & Tomar Vaselina Agora (R$ 65)";
    npcActionBtn.disabled = state.vaselina <= 0 && state.money < 65;
    npcActionBtn.onclick = () => {
      if (state.vaselina > 0) {
        removeItemFromInventory("vaselina", 1, true);
        state.vaselinaTimer = 95;
        sfx.play("upgrade");
        
      } else if (state.money >= 65) {
        state.money -= 65;
        state.vaselinaTimer = 95;
        sfx.play("upgrade");
        
      }
      updateHUD();
      saveGame();
      renderNpcModal();
    };
  } else if (currentNpcId === "b_lab24") {
    npcTag.textContent = "LAB. DE INFORMÁTICA 24 • ETECAMP";
    npcName.textContent = "B******";
    const quote = B_LAB24_LINES[Math.floor(Math.random() * B_LAB24_LINES.length)];
    npcDialogue.textContent = state.isCrazy
      ? `${quote}\n\n🤡 Alyffer Coringando: "${state.currentCoringaLine}"`
      : quote;
    npcActionBtn.textContent = "Conversar com B****** (+25% Insanidade)";
    npcActionBtn.onclick = () => {
      const wasCrazy = state.isCrazy;
      addInsanity(25);
      if (!state.isCrazy) {
        showToast("💻", "B****** (LAB 24)", `+25% Insanidade (${state.insanity}%)!`);
      } else if (wasCrazy) {
        showToast("🤡", "ALYFFER CORINGANDO!", state.currentCoringaLine);
      }
      renderNpcModal();
    };
  } else if (currentNpcId === "t_lab24") {
    npcTag.textContent = "LAB. DE INFORMÁTICA 24 • ETECAMP";
    npcName.textContent = "T*******";
    const quote = T_LAB24_LINES[Math.floor(Math.random() * T_LAB24_LINES.length)];
    npcDialogue.textContent = state.isCrazy
      ? `${quote}\n\n🤡 Alyffer Coringando: "${state.currentCoringaLine}"`
      : quote;
    npcActionBtn.textContent = "Conversar com T******* (+25% Insanidade)";
    npcActionBtn.onclick = () => {
      const wasCrazy = state.isCrazy;
      addInsanity(25);
      if (!state.isCrazy) {
        showToast("🗣️", "T******* (LAB 24)", `+25% Insanidade (${state.insanity}%)! Oxe, Marcelo, cuida dos mininos!`);
      } else if (wasCrazy) {
        showToast("🤡", "ALYFFER CORINGANDO!", state.currentCoringaLine);
      }
      renderNpcModal();
    };
  } else if (currentNpcId === "jessy") {
    npcTag.textContent = "LAGO DE PAU ARCADO • MATEMÁTICA";
    npcName.textContent = "Jessy";
    const baseText =
      jessyLastAnswer ||
      JESSY_OPENING_LINES[Math.floor(Math.random() * JESSY_OPENING_LINES.length)];
    npcDialogue.textContent = baseText;

    if (kaioShopBox) {
      kaioShopBox.classList.remove("hidden");
      kaioShopBox.innerHTML = `
        <div class="kaio-shop-header">🧮 Pergunte Matemática para o Jessy</div>
        <div style="display:flex;gap:6px">
          <input id="jessyMathInput" class="tabua-input" type="text" placeholder="Digite sua conta de matemática..." />
          <button id="jessyAskBtn" type="button" class="mini-btn green">Resolver</button>
        </div>
      `;
      const inp = kaioShopBox.querySelector("#jessyMathInput");
      const askBtn = kaioShopBox.querySelector("#jessyAskBtn");
      const runAsk = (qText) => {
        jessyLastAnswer = solveJessyMath(qText);
        sfx.play("phone_notif");
        renderNpcModal();
      };
      if (askBtn && inp) {
        askBtn.addEventListener("click", () => runAsk(inp.value));
        inp.addEventListener("keydown", (ev) => {
          if (ev.key === "Enter") {
            ev.preventDefault();
            runAsk(inp.value);
          }
        });
        setTimeout(() => inp.focus(), 30);
      }
    }

    npcActionBtn.classList.add("hidden");
    npcActionBtn.onclick = null;
  } else if (currentNpcId === "filipe") {
    npcTag.textContent = "PARQUINHO • PRAÇA BOTUJURU";
    npcName.textContent = "Filipe";
    if (npcAppearance) {
      npcAppearance.textContent =
        "Meia altura, olhos marrons, cabelo curto e simétrico, camisa branca, calça jeans e tênis All Star.";
    }
    const kicks = filipeEntity ? filipeEntity.kickCount || 0 : 0;
    const defeats = filipeEntity ? filipeEntity.bossDefeats || 0 : 0;
    const angryLines = [
      "Filipe: 'QUE PORRA VOCÊ TÁ OLHANDO?! ME DEIXA ANDAR NO PARQUINHO EM PAZ, CARALHO!'",
      "Filipe: 'SAI DA MINHA FRENTE, SEU ARROMBADO, QUE HOJE EU TÔ SEM PACIÊNCIA NENHUMA!'",
      "Filipe: 'NÃO ENCOSTA NO MEU ALL STAR NÃO, PORRA, SENÃO EU VOU TE ARREBENTAR!'",
      "Filipe: 'QUE MERDA DE DIA, NÃO PODE NEM ANDAR NOS BRINQUEDOS SEM UM CUZÃO ATRAPALHANDO!'",
      "Filipe: 'VAZA DAQUI, FILHO DA PUTA!! ESSE PARQUINHO É MEU E EU TÔ PUTASSO!'",
    ];
    const angryKickLines = [
      `Filipe: 'SEU ARROMBADO DO CARALHO!! JÁ ME CHUTOU ${kicks}/50!! CONTINUA PRA VER ESSA PORRA EXPLODIR!'`,
      `Filipe: '${kicks}/50 CHUTES?! VAI TOMAR NO CU, EU TÔ FERVENDO DE ÓDIO, QUASE VOANDO DE RAIVA!'`,
      `Filipe: 'PARA DE ME CHUTAR, FILHO DA PUTA!! (${kicks}/50!) FALTA SÓ ${Math.max(1, 50 - kicks)} PRA EU TE TORRAR VIVO!'`,
    ];
    npcDialogue.textContent =
      kicks > 0
        ? angryKickLines[Math.floor(Math.random() * angryKickLines.length)]
        : defeats > 0
          ? "Filipe: 'Acha que ganhou de mim só porque me derrubou do céu?! Me chuta 50 vezes de novo pra ver!!'"
          : angryLines[Math.floor(Math.random() * angryLines.length)];
    npcActionBtn.classList.add("hidden");
    npcActionBtn.onclick = null;
  } else if (currentNpcId === "ph") {
    npcTag.textContent = "FUNDOS DA ETECAMP • ESCOPETA & MUNIÇÃO";
    npcName.textContent = "PH";
    const isPhCoringaNow = Math.random() < 0.25;
    if (!window._phPostBuyLaugh) {
      npcDialogue.textContent = isPhCoringaNow
        ? PH_CORINGA_LINES[Math.floor(Math.random() * PH_CORINGA_LINES.length)]
        : PH_NORMAL_LINES[Math.floor(Math.random() * PH_NORMAL_LINES.length)];
    } else {
      npcDialogue.textContent = window._phPostBuyLaugh;
      window._phPostBuyLaugh = "";
    }

    if (kaioShopBox) {
      kaioShopBox.classList.remove("hidden");
      kaioShopBox.innerHTML = `<div class="kaio-shop-header">🔫 Loja Clandestina do PH • Seu Caixa: ${formatBRL(state.money)}</div>`;
      const ownedShotgun = getItemCount("escopeta") > 0;
      const ownedAmmo = getItemCount("bala_escopeta");

      const triggerPhBuyReaction = (forceLaugh = false) => {
        // Após comprar algo, o PH pode meter um "HAHAHAHAHAH" do nada!
        if (forceLaugh || Math.random() < 0.62) {
          sfx.play("coringa");
          window._phPostBuyLaugh =
            Math.random() < 0.5
              ? "PH: 'Valeu, mano... HAHAHAHAHAHAHAHAHAH!! 🤡🔥 TACA BALA NESSA PORRA TODA!!'"
              : "PH: 'Fechou, tá na mão... HAHAHAHAHAHAH!! 🤡 CARALHO, ADORO VENDER ESSA MERDA!!'";
          const phNpc = etecNpcs.find((n) => n.id === "ph");
          if (phNpc) {
            spawnParticles(phNpc.pos.clone().add(new THREE.Vector3(0, 2.2, 0)), 0xef4444, 14);
            spawnFloatingText(phNpc.pos.clone().add(new THREE.Vector3(0, 2.6, 0)), "HAHAHAHAHAH!! 🤡", "#f87171");
          }
        } else {
          window._phPostBuyLaugh = "PH: 'Tá na mão, caralho. Faz bom uso dessa porra aí.'";
        }
      };

      // 1) Escopeta Calibre 12
      const sgRow = document.createElement("div");
      sgRow.className = "row-card";
      const sgDisabled = ownedShotgun || state.money < 1150;
      sgRow.innerHTML = `
        <div class="row-info">
          <span class="row-emoji">🔫</span>
          <div>
            <div class="row-title">Escopeta Calibre 12 ${ownedShotgun ? "✓" : "(Carregada 6/6 + 4 extras!)"}</div>
            <div class="row-sub">${
              ownedShotgun
                ? `Carregada: ${state.shotgunMag}/${SHOTGUN_MAG_SIZE} • Reserva: ${ownedAmmo} bala(s).`
                : "Pump-action braba! Vem carregada (6/6) + 4 cartuchos extras (R recarrega)."
            }</div>
          </div>
        </div>
        <button class="mini-btn green" type="button" ${sgDisabled ? "disabled" : ""}>${ownedShotgun ? "Comprada ✓" : `Comprar ${formatBRL(1150)}`}</button>
      `;
      sgRow.querySelector("button").addEventListener("click", () => {
        if (ownedShotgun || state.money < 1150) return;
        if (!canAddItemToInventory("escopeta", 1)) {
          sfx.play("error");
          showToast("🎒", "MOCHILA LOTADA!", "Libere espaço no Inventário (I) antes de comprar a Escopeta!");
          return;
        }
        state.money -= 1150;
        addItemToInventory("escopeta", 1);
        state.shotgunMag = SHOTGUN_MAG_SIZE;
        addItemToInventory("bala_escopeta", 4);
        equipItemToHotbar("escopeta");
        sfx.play("pump_rack");
        showToast("🔫", "Escopeta comprada", "R para recarregar.");
        triggerPhBuyReaction(true);
        updateHUD();
        saveGame();
        renderNpcModal();
      });
      kaioShopBox.appendChild(sgRow);

      // 2) ÚNICA opção de compra de Balas com seletor dinâmico de quantidade (-, input numérico, +)!
      const unitAmmoPrice = 8;
      const savedQty = Math.max(1, Math.min(999, Math.floor(Number(window._phAmmoQty) || 8)));
      const ammoRow = document.createElement("div");
      ammoRow.className = "row-card";
      ammoRow.style.flexWrap = "wrap";
      ammoRow.style.gap = "8px";
      ammoRow.innerHTML = `
        <div class="row-info" style="flex:1;min-width:170px">
          <span class="row-emoji">🔴</span>
          <div>
            <div class="row-title">Balas de Escopeta Cal. 12 (Você tem: ${ownedAmmo})</div>
            <div class="row-sub">${formatBRL(unitAmmoPrice)} por cartucho • Escolha a quantidade que quiser:</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">
          <button id="phAmmoMinus" class="mini-btn" type="button" style="min-width:30px;padding:6px 8px">-</button>
          <input id="phAmmoQtyInput" class="tabua-input" type="number" min="1" max="999" value="${savedQty}" style="width:64px;text-align:center;padding:5px 6px" />
          <button id="phAmmoPlus" class="mini-btn" type="button" style="min-width:30px;padding:6px 8px">+</button>
          <button id="phAmmoBuyBtn" class="mini-btn green" type="button"></button>
        </div>
      `;
      const qtyInput = ammoRow.querySelector("#phAmmoQtyInput");
      const minusBtn = ammoRow.querySelector("#phAmmoMinus");
      const plusBtn = ammoRow.querySelector("#phAmmoPlus");
      const buyAmmoBtn = ammoRow.querySelector("#phAmmoBuyBtn");

      const syncAmmoBuyUI = () => {
        const q = Math.max(1, Math.min(999, Math.floor(Number(qtyInput.value) || 1)));
        window._phAmmoQty = q;
        const total = q * unitAmmoPrice;
        buyAmmoBtn.textContent = `Comprar ${q}x (${formatBRL(total)})`;
        buyAmmoBtn.disabled = state.money < total;
      };
      syncAmmoBuyUI();

      minusBtn.addEventListener("click", () => {
        const cur = Math.max(1, Math.floor(Number(qtyInput.value) || 1));
        qtyInput.value = String(Math.max(1, cur - 1));
        syncAmmoBuyUI();
      });
      plusBtn.addEventListener("click", () => {
        const cur = Math.max(1, Math.floor(Number(qtyInput.value) || 1));
        qtyInput.value = String(Math.min(999, cur + 1));
        syncAmmoBuyUI();
      });
      qtyInput.addEventListener("input", syncAmmoBuyUI);
      qtyInput.addEventListener("change", () => {
        const q = Math.max(1, Math.min(999, Math.floor(Number(qtyInput.value) || 1)));
        qtyInput.value = String(q);
        syncAmmoBuyUI();
      });
      buyAmmoBtn.addEventListener("click", () => {
        const q = Math.max(1, Math.min(999, Math.floor(Number(qtyInput.value) || 1)));
        const total = q * unitAmmoPrice;
        if (state.money < total) return;
        if (!canAddItemToInventory("bala_escopeta", q)) {
          sfx.play("error");
          showToast("🎒", "MOCHILA LOTADA!", "Libere 1 slot no Inventário (I)!");
          return;
        }
        state.money -= total;
        addItemToInventory("bala_escopeta", q);
        sfx.play("sell");
        triggerPhBuyReaction(false);
        updateHUD();
        saveGame();
        renderNpcModal();
      });
      kaioShopBox.appendChild(ammoRow);
    }

    npcActionBtn.textContent = "Conversar com PH (+20% Insanidade)";
    npcActionBtn.onclick = () => {
      const wasCrazy = state.isCrazy;
      addInsanity(20);
      if (Math.random() < 0.5) {
        sfx.play("coringa");
        window._phPostBuyLaugh = "PH: 'HAHAHAHAHAHAH!! PORRA, EU TÔ NORMAL CARALHO!! HAHAHAHA!!'";
      }
      if (wasCrazy) showToast("🤡", "ALYFFER CORINGANDO!", state.currentCoringaLine);
      renderNpcModal();
    };
  } else if (currentNpcId === "pdf") {
    const wins = Math.min(5, state.pdfWins || 0);
    const targetRound = state.hasPdfUltimate ? 5 : Math.min(5, wins + 1);
    const nextTier = typeof getPdfFightTier === "function" ? getPdfFightTier(targetRound) : { round: targetRound, hp: 160 };
    const fightCost = typeof getPdfFightCost === "function" ? getPdfFightCost(targetRound) : 250 * Math.pow(2, targetRound - 1);
    const canAffordFight = state.money >= fightCost;

    npcTag.textContent = `SALA 3AI • DESAFIO DO PDF (${wins}/5 VITÓRIAS)`;
    npcName.textContent = "PDF";
    npcDialogue.textContent = state.hasPdfUltimate
      ? 'PDF: "Você aguentou as 5 lutas e ganhou respeito, mano! Agora já sabe usar a PDF Ultimate (tecla U). Quer revanche? Custa R$ 4.000,00!"'
      : PDF_LINES[Math.floor(Math.random() * PDF_LINES.length)];

    if (kaioShopBox) {
      const pdfSweets = [
        { id: "cachaca_51", emoji: "🍾", name: "Cachaça 51", price: 500.0, san: "+10s na forma Super Machista Opressor" },
        { id: "pdf_bolo_pote", emoji: "🍰", name: "Bolo de Pote", price: 9.5, san: "-26% Insanidade" },
        { id: "pdf_pao_mel", emoji: "🍯", name: "Pão de Mel", price: 8.0, san: "-20% Insanidade" },
        { id: "pdf_brigadeiro", emoji: "🍫", name: "Brigadeiro", price: 6.0, san: "-14% Insanidade" },
      ];
      kaioShopBox.classList.remove("hidden");
      kaioShopBox.innerHTML = `
        <div class="kaio-shop-header">🎒 Lancheira do PDF (Doces p/ Sanidade) • Caixa: ${formatBRL(state.money)}</div>
        ${pdfSweets
          .map(
            (sw) => `
          <div class="row-card">
            <div class="row-info">
              <span class="row-emoji">${(ITEM_CATALOG[sw.id] && ITEM_CATALOG[sw.id].iconHtml) || sw.emoji}</span>
              <div>
                <div class="row-title">${sw.name} <span style="opacity:.75;">(Mochila: ${getItemCount(sw.id)})</span></div>
                <div class="row-sub">${sw.san} • Salva você da comida da escola • <strong>${formatBRL(sw.price)}</strong></div>
              </div>
            </div>
            <button class="btn small primary pdf-buy-sweet" data-id="${sw.id}" data-price="${sw.price}" data-name="${sw.name}" ${state.money < sw.price ? "disabled" : ""}>Comprar</button>
          </div>`
          )
          .join("")}
        <div class="kaio-shop-header" style="margin-top:8px;">⚔️ Treinamento do PDF • Vitórias: ${wins}/5</div>
        <div class="row-card">
          <div class="row-info">
            <span class="row-emoji">💥</span>
            <div>
              <div class="row-title">PDF Ultimate ${state.hasPdfUltimate ? "✓ (Desbloqueada — Tecla U)" : `(Vença 5 lutas: ${wins}/5)`}</div>
              <div class="row-sub">Habilidade do macho opressor e pode ser usado contra certas mulheres...<br/><strong>Taxa da Luta ${targetRound}/5: ${formatBRL(fightCost)}</strong></div>
            </div>
          </div>
        </div>
      `;
      kaioShopBox.querySelectorAll(".pdf-buy-sweet").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.id;
          const price = Number(btn.dataset.price);
          const nm = btn.dataset.name;
          if (state.money < price) return;
          if (!addItemToInventory(id, 1)) {
            showToast("🎒", "MOCHILA CHEIA", "Libere um slot na mochila antes de comprar o doce do PDF.");
            return;
          }
          state.money = Math.round((state.money - price) * 100) / 100;
          sfx.play("buy");
          showToast(id === "cachaca_51" ? "🍾" : "🍫", id === "cachaca_51" ? "CACHAÇA 51!" : "DOCE DO PDF!", id === "cachaca_51" ? `Comprou ${nm} por ${formatBRL(price)}! Beba (E ou Mochila) para ganhar +10s no Super Machista Opressor!` : `Comprou ${nm} por ${formatBRL(price)}. Coma na hotbar (E) para aumentar a sanidade!`);
          updateHUD();
          saveGame();
          renderNpcModal();
        });
      });
    }

    if (state.hasPdfUltimate) {
      npcActionBtn.textContent = canAffordFight
        ? `⚔️ Revanche com o PDF — Luta 5/5 (${formatBRL(fightCost)})`
        : `💸 Precisa de ${formatBRL(fightCost)} p/ Revanche (5/5)`;
      npcActionBtn.disabled = !canAffordFight;
      npcActionBtn.onclick = () => {
        if (state.money < fightCost) return;
        closeNpcModal();
        if (typeof startPdfFight === "function") startPdfFight(5);
      };
    } else {
      npcActionBtn.textContent = canAffordFight
        ? `⚔️ Lutar contra o PDF — Luta ${targetRound}/5 (${formatBRL(fightCost)} • ${nextTier.hp} HP)`
        : `💸 Precisa de ${formatBRL(fightCost)} p/ Luta ${targetRound}/5`;
      npcActionBtn.disabled = !canAffordFight;
      npcActionBtn.onclick = () => {
        if (state.money < fightCost) return;
        closeNpcModal();
        if (typeof startPdfFight === "function") startPdfFight(targetRound);
      };
    }
  } else if (currentNpcId === "murilo") {
    const MUROLA_LINES = [
      'Murola: "Fala aí, porra! Só vim pra escola hoje pra não estourar de falta... já matei aula pra caralho esse bimestre, foda-se!"',
      'Murola: "Caralho mano, acabei de compor um riff novo aqui na guitarra... pegada meio Queen com Foo Fighters, som 100% meu, sem essa porra de cover!"',
      'Murola: "Ô mano, baixa o Vybe aí, porra! É o app que o Filipe criou pra músicos independentes. Tô subindo todas as minhas músicas autorais lá, ficou foda demais!"',
      'Murola: "Pô, Freddie Mercury é minha maior inspiração, caralho... nunca fui num show do Queen, mas ouvir os discos dele me deu vontade de escrever minhas próprias músicas!"',
      'Murola: "A aula tá um saco do caralho hoje, mano. Prefiro mil vezes ficar nesse banco compondo música nova e testando vocal até ficar rouco."',
      'Murola: "Se me der 10 conto aí eu toco uma música autoral minha na guitarra e no gogó agora mesmo, vai baixar essa tua insanidade na hora, porra!"',
      'Murola: "Mano, Dave Grohl e Freddie Mercury carregam o rock nas costas, foda-se quem discordar! Faço meus próprios sons nessa pegada e posto tudo no Vybe!"',
    ];
    npcTag.textContent = "FUNDOS DA ETEC • MÚSICO AUTORAL (APP VYBE)";
    npcName.textContent = "Murola";
    npcDialogue.textContent = MUROLA_LINES[Math.floor(Math.random() * MUROLA_LINES.length)];
    if (kaioShopBox) {
      const canPayMurola = state.money >= 10;
      kaioShopBox.classList.remove("hidden");
      kaioShopBox.innerHTML = `
        <div class="kaio-shop-header">🎸 Som Autoral ao Vivo • App Vybe (by Filipe) • Caixa: ${formatBRL(state.money)}</div>
        <div class="row-card">
          <div class="row-info">
            <span class="row-emoji">🎤</span>
            <div>
              <div class="row-title">Dar R$ 10,00 pro Murola tocar uma música própria</div>
              <div class="row-sub">Ele manda um som autoral brabo na guitarra e reduz <strong>-25% Insanidade</strong> • <strong>R$ 10,00</strong></div>
            </div>
          </div>
          <button class="btn small primary" id="muriloJamBtn" ${!canPayMurola ? "disabled" : ""}>🎸 Pagar R$ 10</button>
        </div>
      `;
      const jamBtn = kaioShopBox.querySelector("#muriloJamBtn");
      if (jamBtn) {
        jamBtn.addEventListener("click", () => {
          if (state.money < 10) {
            sfx.play("error");
            showToast("🎸", "SEM 10 CONTO!", 'Murola: "Pô mano, tá duro assim? Arruma 10 reais aí que eu mando um som meu brabo!"');
            return;
          }
          state.money = Math.round((state.money - 10) * 100) / 100;
          state.insanity = THREE.MathUtils.clamp(state.insanity - 25, 0, 100);
          state.isCrazy = state.insanity >= 100;
          sfx.play("upgrade");
          const songs = [
            "🎸 'Falta na Segunda' (Original do Murola)",
            "🎤 'Riff dos Fundos' (Original do Murola)",
            "🎶 'Ecos no Vybe' (Original do Murola)",
            "🎸 'Grito de Botujuru' (Original do Murola)",
            "🎤 'Última Corda' (Original do Murola)",
          ];
          const song = songs[Math.floor(Math.random() * songs.length)];
          if (typeof muriloEntity !== "undefined" && muriloEntity) {
            spawnParticles(muriloEntity.pos.clone().add(new THREE.Vector3(0, 1.8, 0)), 0xf43f5e, 22);
            spawnFloatingText(muriloEntity.pos.clone().add(new THREE.Vector3(0, 2.7, 0)), `${song} • -25% INSANIDADE!`, "#fda4af");
          }
          showToast("🎸", "SOM AUTORAL DO MUROLA!", `Você deu R$ 10,00 e o Murola tocou ${song}! (-25% Insanidade) "Ouve lá no Vybe depois, porra!"`);
          updateHUD();
          saveGame();
          renderNpcModal();
        });
      }
    }
  } else if (currentNpcId === "gordao") {
    const gCalm = typeof gordaoEntity !== "undefined" && gordaoEntity && gordaoEntity.calmTimer > 0;
    npcTag.textContent = gCalm
      ? `ESTACIONAMENTO ETECAMP • GRAVIDADE DESLIGADA (${Math.ceil(gordaoEntity.calmTimer)}s)`
      : "ESTACIONAMENTO ETECAMP • CAMPO GRAVITACIONAL ATIVO 🌀";
    npcName.textContent = "Gordão";
    const gordaoLines = [
      'Gordão: "E aí, arrombado! Tava lembrando de como comi sua mãe ontem... inclusive, sua mãe tem mais gravidade que eu, mano!"',
      'Gordão: "Tô aqui no outro lado do estacionamento de boa e você vem colando na minha órbita, arrombado?! Se não trouxer comida de verdade eu não desligo a gravidade não!"',
      'Gordão: "Sua mãe é tão pesada que quando ela passa aqui no estacionamento os carros tudo puxam pro lado dela, arrombado!"',
      'Gordão: "Nem tenta me dar alface, tomate ou essas porra saudável não, arrombado! Eu quero pão, carne, churrasco, queijo ou doce — comida de macho!"',
      'Gordão: "Fica correndo aí igual um arrombado tentando escapar da minha gravidade... sua mãe não correu assim ontem não, hein!"',
      'Gordão: "Ô arrombado, a sua mãe me ligou perguntando se eu deixei o carregador lá na casa dela... me traz logo um rango gorduroso antes que eu te puxe de vez!"',
      'Gordão: "A NASA me ligou ontem achando que tinha nascido um planeta novo na ETECAMP, arrombado! Aí eu falei: calma, o planeta maior ainda é a mãe desse moleque aqui!"',
      'Gordão: "Olha a cara desse arrombado tentando andar contra a minha gravidade! Tá parecendo tua mãe subindo a escada de Botujuru sem fôlego!"',
      'Gordão: "Sua mãe é tão grande, arrombado, que quando ela tira foto 3x4 tem que ser por satélite do Google Maps!"',
      'Gordão: "Mudei pro outro canto do estacionamento pra ver se os arrombado paravam de orbitar em mim, mas tu veio igual lua, hein?! Tua mãe ontem também não desgrudou!"',
      'Gordão: "Se o Isaac Newton visse sua mãe cair da cama, arrombado, ele nem precisava de maçã pra descobrir a lei da gravidade!"',
      'Gordão: "Aí arrombado, passa no PDF ou faz um churrasco e traz pra mim! Se vier com verdura eu vou contar pra escola inteira como comi sua mãe ontem!"',
      'Gordão: "Sua mãe é tão pesada que quando ela entra no ônibus 402 o motorista já anuncia: atenção, próxima parada é no núcleo da Terra, arrombado!"',
      'Gordão: "Para de chorar, arrombado! Quer sair da minha órbita? Traz um pão, uma carne, um brigadeiro ou um espetinho... que sua mãe já me deu canseira demais ontem!"',
    ];
    const gQuote = pickNonRepeatingLine(gordaoLines, "_lastGordaoLine");
    npcDialogue.textContent = state.isCrazy
      ? `${gQuote}\n\n🤡 Alyffer Coringando: "${state.currentCoringaLine}"`
      : gQuote;

    if (kaioShopBox) {
      const invFoods = [];
      const allCandidateIds = [
        "pao", "carne_vaca", "churrasco_macho", "espetinho_macho", "queijo_mineiro",
        "omelete_caipira", "risoto_trufa", "pdf_brigadeiro", "pdf_pao_mel", "pdf_bolo_pote",
        "merenda_bolo", "merenda_bolacha", "merenda_leite_choc", "merenda_canjica",
        "merenda_arroz_doce", "merenda_racao", "tilapia", "pacu", "peixe_dourado",
        "alface_crespa", "alface_americana", "alface_roxa", "alface_guloso", "alface_dourado",
        "tomate", "cenoura", "morango", "batata", "salada_macho", "vitamina_morango",
      ];
      allCandidateIds.forEach((fid) => {
        const qty = getItemCount(fid);
        if (qty > 0) {
          const def = (typeof getItemDef === "function" ? getItemDef(fid) : null) || CROPS[fid];
          if (def) {
            invFoods.push({
              id: fid,
              emoji: def.emoji || "🍽️",
              name: def.name || fid,
              qty,
              healthy: isGordaoHealthyFood(fid),
            });
          }
        }
      });
      kaioShopBox.classList.remove("hidden");
      kaioShopBox.innerHTML = `
        <div class="kaio-shop-header">🍔 Dar Comida p/ Parar a Gravidade do Gordão (ZERO comida saudável!)</div>
        ${
          invFoods.length === 0
            ? `<div class="row-card"><div class="row-info"><span class="row-emoji">🌀</span><div><div class="row-title">Você não tem comida na mochila!</div><div class="row-sub">Traga Pão, Carne, Queijo, Churrasco, Doce do PDF ou Merenda (nada de alface/tomate/salada!).</div></div></div></div>`
            : invFoods
                .map(
                  (f) => `
          <div class="row-card">
            <div class="row-info">
              <span class="row-emoji">${f.emoji}</span>
              <div>
                <div class="row-title">${f.name} (${f.qty}x)</div>
                <div class="row-sub">${f.healthy ? "❌ Saudável — o Gordão vai recusar e ficar puto!" : (["merenda_bolacha","merenda_racao","merenda_leite_choc"].includes(f.id) ? "⚠️ Merenda da Escola — ele VAI SURTAR e virar BOSS (1250 HP)!" : "✅ Gorduroso / Comida de verdade — desliga a gravidade por 2 min!")}</div>
              </div>
            </div>
            <button class="btn small ${f.healthy ? "" : "primary"} gordao-feed-btn" data-id="${f.id}">${f.healthy ? "Tentar dar" : "Dar 🍔"}</button>
          </div>`
                )
                .join("")
        }
      `;
      kaioShopBox.querySelectorAll(".gordao-feed-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          feedGordao(btn.dataset.id);
          renderNpcModal();
        });
      });
    }

    npcActionBtn.textContent = "Puxar outro papo";
    npcActionBtn.disabled = false;
    npcActionBtn.onclick = () => {
      sfx.play("chuckle");
      renderNpcModal();
    };
  } else if (currentNpcId === "mcdonalds_crew") {
    const isAirfryerMode = state.activeTitle === "Airfryer";
    npcTag.textContent = "McDONALD'S VILA ARENS • FUNCIONÁRIO DO MÊS • ADM ONLY RESENHA";
    npcName.textContent = "Menino de Vó";
    const filhoDeVoLines = [
      'Menino de Vó: "Tô vivendo no modo sobrevivência, mano: de manhã TCC, de tarde tempo com a vovó e de noite virando hambúrguer aqui na Vila Arens... mas olha o quadro na parede, pai é Funcionário do Mês!"',
      'Menino de Vó: "A sala inteira me cobra os bolinhos de chuva até hoje... eu já falei, os verdadeiros bolinhos de chuva são os amigos que fizemos no caminho!"',
      'Menino de Vó: "Quando sobra 5 minutos no turno eu abro o mapa pra ficar vendo rota de ônibus, SIT Jundiaí e os trens da Linha 7-Rubi... sei até os horários do 402 de cabeça!"',
      'Menino de Vó: "Como adm do Only Resenha eu tento manter a postura, mas confesso que a Vó Rosinha do Muzzonline ainda mexe comigo... fala baixo pra ele não surtar lá na ETEC!"',
      'Menino de Vó: "Até hoje desconfio que o Mauhe sumiu com o meu Vó-Drive só porque apresentei o trabalho sobre gostar do frio... pelo menos aqui na chapa de batata é bem quentinho!"',
      'Menino de Vó: "Touca capilar no capricho pra não cair cabelo no lanche! Escolhe sua McOferta aí — e milagre: a máquina de McFlurry tá funcionando hoje!"',
    ];
    const fvQuote = isAirfryerMode
      ? 'Menino de Vó: "Opa... você tá no MODO AIRFRYER?! Mano, a fritadeira tá lotada hoje — se você quiser, eu frito uma batatinha crocante direto em você agora!"'
      : pickNonRepeatingLine(filhoDeVoLines, "_lastFilhoDeVoLine");
    npcDialogue.textContent = state.isCrazy
      ? `${fvQuote}\n\n🤡 Alyffer Coringando: "${state.currentCoringaLine}"`
      : fvQuote;

    if (kaioShopBox) {
      const mcMenu = [
        { id: "bigmac", emoji: "🍔", name: "Big Mac Combo", price: 28, hp: 100, en: 140, san: -32, desc: "Vida cheia + 140s Energia + -32% Insanidade" },
        { id: "cheddar", emoji: "🧀", name: "Cheddar McMelt", price: 22, hp: 80, en: 100, san: -24, desc: "+80 HP + 100s Energia + -24% Insanidade" },
        { id: "batata", emoji: "🍟", name: "Batata Frita Grande", price: 11, hp: 30, en: 70, san: -15, desc: "+30 HP + 70s Energia + -15% Insanidade" },
        { id: "mcflurry", emoji: "🍦", name: "McFlurry Ovomaltine", price: 13, hp: 20, en: 40, san: -28, desc: "-28% Insanidade (Máquina funcionando!)" },
      ];
      const mcSupplyDefs = [
        { id: "pao", emoji: "🍞", name: "Pão Caseiro", price: 250, use: "Pão de hambúrguer" },
        { id: "carne_vaca", emoji: "🥩", name: "Carne de Boi (Vaca)", price: 275, use: "Hambúrguer na chapa" },
        { id: "alface_crespa", emoji: "🥬", name: "Alface Crespa", price: 22, use: "Salada do Big Mac" },
        { id: "alface_americana", emoji: "🥗", name: "Alface Americana", price: 40, use: "Salada crocante" },
        { id: "alface_roxa", emoji: "🟣", name: "Alface Roxa", price: 68, use: "Linha Signature" },
        { id: "alface_guloso", emoji: "😋", name: "Alface Guloso", price: 235, use: "Edição Especial" },
        { id: "alface_dourado", emoji: "✨", name: "Alface Dourado", price: 540, use: "Big Mac Dourado" },
        { id: "batata", emoji: "🥔", name: "Batata", price: 56, use: "McFritas na fritadeira" },
        { id: "tomate", emoji: "🍅", name: "Tomate Cereja", price: 88, use: "Molho & salada" },
      ];
      const pacSaleMult = state.activeTitle === "PAC" ? 1.10 : 1.0;
      const mcSupplyRows = mcSupplyDefs.map((it) => ({ ...it, price: Math.round(it.price * pacSaleMult), qty: getItemCount(it.id) }));
      const totalSupplyQty = mcSupplyRows.reduce((acc, it) => acc + it.qty, 0);
      const totalSupplyVal = mcSupplyRows.reduce((acc, it) => acc + it.qty * it.price, 0);

      kaioShopBox.classList.remove("hidden");
      kaioShopBox.innerHTML = `
        <div class="kaio-shop-header">🚚 Fornecer Ingredientes p/ Hambúrguer & Fritas • Caixa: ${formatBRL(state.money)}</div>
        <div class="row-card" style="background:rgba(250,204,21,0.12);border-color:rgba(250,204,21,0.35);">
          <div class="row-info">
            <span class="row-emoji">💰</span>
            <div>
              <div class="row-title">Vender Todos os Ingredientes (${totalSupplyQty}x)</div>
              <div class="row-sub">Pão, Carne de Boi, Alfaces, Batata e Tomate para a chapa do McDonald's!</div>
            </div>
          </div>
          <button class="btn small primary mc-sell-all-btn" ${totalSupplyQty <= 0 ? "disabled" : ""}>${totalSupplyQty > 0 ? "Vender (" + formatBRL(totalSupplyVal) + ")" : "Sem itens"}</button>
        </div>
        ${mcSupplyRows
          .filter((it) => it.qty > 0 || ["pao", "carne_vaca", "alface_crespa", "batata", "tomate"].includes(it.id))
          .map(
            (it) => `
          <div class="row-card">
            <div class="row-info">
              <span class="row-emoji">${it.emoji}</span>
              <div>
                <div class="row-title">${it.name} <span style="opacity:0.8">(${it.qty}x)</span></div>
                <div class="row-sub">${it.use} • Paga <strong>${formatBRL(it.price)}/un</strong></div>
              </div>
            </div>
            <button class="btn small primary mc-sell-one-btn" data-id="${it.id}" ${it.qty <= 0 ? "disabled" : ""}>${it.qty > 0 ? "Vender (" + formatBRL(it.qty * it.price) + ")" : "0x"}</button>
          </div>`
          )
          .join("")}
        <div class="kaio-shop-header" style="margin-top:10px;">🍔 Cardápio McDonald's Vila Arens</div>
        ${mcMenu
          .map(
            (m) => `
          <div class="row-card">
            <div class="row-info">
              <span class="row-emoji">${m.emoji}</span>
              <div>
                <div class="row-title">${m.name}</div>
                <div class="row-sub">${m.desc} • <strong>${formatBRL(m.price)}</strong></div>
              </div>
            </div>
            <button class="btn small primary mc-order-btn" data-id="${m.id}" ${state.money < m.price ? "disabled" : ""}>Pedir</button>
          </div>`
          )
          .join("")}
      `;
      const sellAllBtn = kaioShopBox.querySelector(".mc-sell-all-btn");
      if (sellAllBtn) {
        sellAllBtn.addEventListener("click", () => {
          let earned = 0;
          let count = 0;
          mcSupplyRows.forEach((it) => {
            const q = getItemCount(it.id);
            if (q > 0) {
              removeItemFromInventory(it.id, q, false);
              earned += q * it.price;
              count += q;
            }
          });
          if (count <= 0) return;
          state.money = Math.round((state.money + earned) * 100) / 100;
          state.totalEarned = Math.round(((state.totalEarned || 0) + earned) * 100) / 100;
          sfx.play("sell");
          spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.4, 0)), 0xfacc15, 20);
          spawnFloatingText(player.pos.clone().add(new THREE.Vector3(0, 2.2, 0)), `+${formatBRL(earned)} 🍔`, "#4ade80");
          showToast("🍔", "FORNECEDOR DO McDONALD'S!", `Menino de Vó comprou ${count} ingrediente(s) por ${formatBRL(earned)}! "Valeu mano, vai sair Big Mac fresco na chapa!"`);
          updateHUD();
          saveGame();
          renderNpcModal();
        });
      }
      kaioShopBox.querySelectorAll(".mc-sell-one-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const def = mcSupplyRows.find((x) => x.id === btn.dataset.id);
          if (!def) return;
          const q = getItemCount(def.id);
          if (q <= 0) return;
          removeItemFromInventory(def.id, q, false);
          const earned = Math.round(q * def.price * 100) / 100;
          state.money = Math.round((state.money + earned) * 100) / 100;
          state.totalEarned = Math.round(((state.totalEarned || 0) + earned) * 100) / 100;
          sfx.play("sell");
          spawnFloatingText(player.pos.clone().add(new THREE.Vector3(0, 2.1, 0)), `+${formatBRL(earned)} ${def.emoji}`, "#4ade80");
          showToast(def.emoji, "VENDA NO McDONALD'S!", `Vendeu ${q}x ${def.name} para o Menino de Vó por ${formatBRL(earned)}!`);
          updateHUD();
          saveGame();
          renderNpcModal();
        });
      });
      kaioShopBox.querySelectorAll(".mc-order-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = mcMenu.find((x) => x.id === btn.dataset.id);
          if (!item || state.money < item.price) return;
          state.money = Math.round((state.money - item.price) * 100) / 100;
          state.playerHp = Math.min(state.maxHp, state.playerHp + item.hp);
          state.energyTimer = Math.max(state.energyTimer, item.en);
          state.insanity = THREE.MathUtils.clamp(state.insanity + item.san, 0, 100);
          if (state.insanity < 100) state.isCrazy = false;
          sfx.play("buy");
          showToast(item.emoji, `${item.name.toUpperCase()}!`, `${item.desc}!`);
          updateHUD();
          saveGame();
          renderNpcModal();
        });
      });
    }

    if (isAirfryerMode) {
      npcActionBtn.textContent = '🍟 "Frita uma batatinha em mim?" (Modo Airfryer!)';
      npcActionBtn.disabled = false;
      npcActionBtn.onclick = () => {
        state.playerHp = Math.min(state.maxHp, state.playerHp + 45);
        state.energyTimer = Math.max(state.energyTimer, 90);
        state.insanity = THREE.MathUtils.clamp(state.insanity - 20, 0, 100);
        if (state.insanity < 100) state.isCrazy = false;
        state.money = Math.round((state.money + 15) * 100) / 100;
        sfx.play("buy");
        spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.3, 0)), 0xfacc15, 22);
        spawnParticles(player.pos.clone().add(new THREE.Vector3(0, 1.6, 0)), 0xf8fafc, 12);
        spawnFloatingText(player.pos.clone().add(new THREE.Vector3(0, 2.2, 0)), "🍟 BATATINHA FRITA NA AIRFRYER! +R$ 15", "#facc15");
        showToast("🍟", "MENINO DE VÓ FRITOU EM VOCÊ!", 'Menino de Vó: "Ficou crocante demais na Airfryer!! Toma R$ 15 de gorjeta +45 HP + -20% Insanidade!"');
        updateHUD();
        saveGame();
        closeNpcModal();
      };
    } else {
      npcActionBtn.textContent = "Puxar outro papo";
      npcActionBtn.disabled = false;
      npcActionBtn.onclick = () => {
        sfx.play("chuckle");
        renderNpcModal();
      };
    }
  } else if (currentNpcId === "capitao_patria") {
    const milkQty = getItemCount("leite_fresco");
    const milkPrice = 225; // Preço equilibrado (+15% sobre base de R$ 195)
    npcTag.textContent = "SALA 3AI • BILIONÁRIO DA FORBES • COMPRA LEITE";
    npcName.textContent = "Capitão Pátria";
    const patriaLines = [
      'Capitão Pátria: "Sou mais rico que todos vocês! Trouxe meu pão com mortadela de todo dia só pra manter o foco e economizar depois daquele leilão da Linha 7-Rubi."',
      'Capitão Pátria: "Fiquei pobre por 1 hora inteira quando perdi a Linha 7-Rubi... eu odeio ser pobre, eu não sou como todos vocês, eu sou melhor [censurado pelo bem maior]."',
      'Capitão Pátria: "Dono da CPTM, da Tic Tac, mansões em Dubai, jatos particulares e lista da Forbes... mas o pão com mortadela no intervalo da ETEC continua sagrado."',
      'Capitão Pátria: "Se você tiver Leite Fresco da sua fazenda aí na mochila, eu compro agora por R$ 225,00 o balde. Pra mim isso é troco!"',
    ];
    const pQuote = pickNonRepeatingLine(patriaLines, "_lastPatriaLine");
    npcDialogue.textContent = state.isCrazy
      ? `${pQuote}\n\n🤡 Alyffer Coringando: "${state.currentCoringaLine}"`
      : pQuote;

    if (kaioShopBox) {
      kaioShopBox.classList.remove("hidden");
      kaioShopBox.innerHTML = `
        <div class="kaio-shop-header">🥛 Negócio do Capitão Pátria • Leite na Mochila: ${milkQty}x</div>
        <div class="row-card">
          <div class="row-info">
            <span class="row-emoji">🥛</span>
            <div>
              <div class="row-title">Vender Leite Fresco (Balde)</div>
              <div class="row-sub">Pátria paga <strong>${formatBRL(milkPrice)}</strong> por balde (preço equilibrado acima da feira!)</div>
            </div>
          </div>
          <button class="btn small primary" id="patriaSellOneBtn" ${milkQty < 1 ? "disabled" : ""}>Vender 1</button>
        </div>
      `;
      const sOne = kaioShopBox.querySelector("#patriaSellOneBtn");
      if (sOne) {
        sOne.addEventListener("click", () => {
          if (getItemCount("leite_fresco") < 1) return;
          if (!removeItemFromInventory("leite_fresco", 1, false)) return;
          state.money = Math.round((state.money + milkPrice) * 100) / 100;
          sfx.play("buy");
          showToast("🥛", "LEITE VENDIDO!", `Capitão Pátria pagou ${formatBRL(milkPrice)} pelo seu Leite Fresco!`);
          updateHUD();
          saveGame();
          renderNpcModal();
        });
      }
    }

    if (milkQty > 0) {
      const totalMilk = milkQty * milkPrice;
      npcActionBtn.textContent = `💰 Vender todos os ${milkQty} Leites (+${formatBRL(totalMilk)})`;
      npcActionBtn.disabled = false;
      npcActionBtn.onclick = () => {
        const curQty = getItemCount("leite_fresco");
        if (curQty <= 0) return;
        removeItemFromInventory("leite_fresco", curQty, false);
        const earned = curQty * milkPrice;
        state.money = Math.round((state.money + earned) * 100) / 100;
        sfx.play("buy");
        showToast("💰", "NEGÓCIO BILIONÁRIO!", `Vendeu ${curQty}x Leite Fresco para o Capitão Pátria por ${formatBRL(earned)}!`);
        updateHUD();
        saveGame();
        renderNpcModal();
      };
    } else {
      npcActionBtn.textContent = "Ouvir outra frase";
      npcActionBtn.disabled = false;
      npcActionBtn.onclick = () => {
        sfx.play("chuckle");
        renderNpcModal();
      };
    }
  } else if (currentNpcId === "lebranco") {
    npcTag.textContent = "SALA 3AI • BASQUETE & FRANK OCEAN";
    npcName.textContent = "LeBranco";
    const lebrancoLines = [
      'LeBranco: "Esse cara do Muzzonline só fala bosta, mano... vou colocar um Frank Ocean no fone e ir bater uma bola na quadra que eu ganho mais."',
      'LeBranco: "Ainda tô abalado com o fim da Virgem e do Zé Ruela... 5 anos de relacionamento acabando por causa do tigrinho mexe com dois pontos sensíveis meus."',
      'LeBranco: "Pelo menos o Presidente Milton decretou 3 dias de feriado nacional por causa da separação... dá pra emendar a semana jogando basquete e ouvindo Blonde."',
      'LeBranco: "Eu já fui apostador do tigrinho também, então nem julgo... mas hoje minha paz é arremesso de 3 pontos e Frank Ocean no talo."',
    ];
    const lbQuote = pickNonRepeatingLine(lebrancoLines, "_lastLeBrancoLine");
    npcDialogue.textContent = state.isCrazy
      ? `${lbQuote}\n\n🤡 Alyffer Coringando: "${state.currentCoringaLine}"`
      : lbQuote;

    npcActionBtn.textContent = "Conversar mais";
    npcActionBtn.disabled = false;
    npcActionBtn.onclick = () => {
      sfx.play("chuckle");
      renderNpcModal();
    };
  } else if (currentNpcId === "milton") {
    npcTag.textContent = "SALA 3AI • REPRESENTANTE • ORDEM DOS ATÔMICOS";
    npcName.textContent = "Presidente Milton";
    const miltonLines = [
      'Presidente Milton: "Pessoal, olhem as atividades lá no grupo Caps! O gatinho Bartolomeu informa:\n\n• Programação Web -> protótipo + revisão no GitHub\n• História -> seminário sobre Era Vargas\n• Inglês -> apresentação de slides (prepara o slide, Kaio!)\n• Vestibulares -> conferir simulados ENEM, FATEC e UNESP."',
      'Presidente Milton: "Ô Muzzonline! Para de mandar bosta no grupo Caps, mano! Eu tô aqui tentando manter a ordem dos Atômicos e você spammando figurinha em cima do aviso do gatinho Bartolomeu!"',
      'Presidente Milton: "Quem lembra da borboleta que mandava as atividades lá no 2º AI? 🦋 Bons tempos... agora no 3º AI o gatinho Bartolomeu assumiu o plantão oficial dos avisos!"',
      'Presidente Milton: "Atenção 3AI: eu sou o representante e mantenho a ordem dos Atômicos! Pão e PDF, fiquem de olho nos prazos do TCC, e Muzzonline, larga a janela e abre o Caps no celular pra ver as tarefas!"',
      'Presidente Milton: "O gatinho Bartolomeu informa de novo: entrega de Banco de Dados na sexta, trabalho de Física na semana que vem e inscrições dos vestibulares abertas! Abre o grupo Caps no Celular do Macho (tecla P) pra não perder nada."',
    ];
    const mLine = pickNonRepeatingLine(miltonLines, "_lastMiltonLine");
    npcDialogue.textContent = state.isCrazy
      ? `${mLine}\n\n🤡 Alyffer Coringando: "${state.currentCoringaLine}"`
      : mLine;

    npcActionBtn.textContent = "Ouvir outro aviso";
    npcActionBtn.disabled = false;
    npcActionBtn.onclick = () => {
      sfx.play("chuckle");
      renderNpcModal();
    };
  } else if (currentNpcId === "monark") {
    npcTag.textContent = "SOBRADO EM FRENTE À ETEC • EX-PROF. DE HISTÓRIA (3AI)";
    npcName.textContent = "Monark";
    const monarkLines = [
      'Monark: "Pô mano, meu nome é Bruno, eu não curtia muito esse apelido de Monark, mas já acostumei... agora segura aí que o Mauhe tá apelando nesse Mortal Kombat!"',
      'Monark: "No período Paleolítico os caras lascavam pedra pra sobreviver, mano. Hoje eu tô aqui lascado igual, tentando pagar as contas e jogando um Xbox Series X."',
      'Monark: "Lembra da turma do 3AI? Muzzonline, Pão, Kaio, PH... boa época demais, mano. Só dava resenha naquela sala, parecia a ágora de Atenas na Grécia Antiga!"',
      'Monark: "Essa história do Only Resenha de eu vender MB por R$ 5.000 na bimestral é foda... pô, a Abelha Rainha desviou o salário pra pagar parcela de carro, sobrou nada pro professor!"',
      'Monark: "Ó, dois brigadeiros por R$ 5,00 pra não dar aula na sexta-feira? Mano, era uma proposta irrecusável, nem o Senado de Roma recusaria um acordo diplomático desses."',
      'Monark: "Fui pra Roma Antiga na máquina do tempo tomar uma Itaipava gelada com o Júlio César... aí o Mauhe arrumou briga com um garçom plebeu por causa de água com gelo e o Império caiu. Falei: bora voltar pra 2025 que esse lugar acabou!"',
      'Monark: "Tão espalhando nos grupos de tricô que eu virei o Lobisomem de Várzea Paulista e ganho 70 mil reais... ô mano, eu trabalho o dobro e não recebo nem perto disso! E ainda veio vereador de SP só pra atrapalhar a coitada da onça!"',
      'Monark: "Na Grécia Antiga tinha Esparta e Atenas; na ETEC tinha o 3AI e a sala dos professores. Historicamente falando, o 3AI era muito mais caótico, mano."',
    ];
    const mQuote = pickNonRepeatingLine(monarkLines, "_lastMonarkLine");
    npcDialogue.textContent = state.isCrazy
      ? `${mQuote}\n\n🤡 Alyffer Coringando: "${state.currentCoringaLine}"`
      : mQuote;

    npcActionBtn.textContent = "Puxar outro papo";
    npcActionBtn.disabled = false;
    npcActionBtn.onclick = () => {
      sfx.play("chuckle");
      renderNpcModal();
    };
  } else if (currentNpcId === "mauhe") {
    npcTag.textContent = "SOBRADO EM FRENTE À ETEC • EX-PROF. DE INGLÊS (3AI)";
    npcName.textContent = "Mauhe";
    const mauheLines = [
      'Mauhe: "E aí, Alyffer... pera, ou você é o Muzzonline? Mano, sinceramente, pra mim Alyffer e Muzzonline são literalmente a mesma pessoa!"',
      'Mauhe: "Lê os slides aí, Kaio! Pô, deu até saudade do 3AI agora... Muzzonline, Pão, Kaio, PH, a galera toda. Os apelidos de vocês eu sei de cor e salteado!"',
      'Mauhe: "O pessoal do outro lado da sala reclama que eu erro os nomes... outro dia fui chamar a Malu e saiu Magazine Luiza, Magalu, Magali e Megazorde! E calma aí, Camila, prometo não errar o seu de novo!"',
      'Mauhe: "Quem gosta de frio não é normal pt2! I hate cold, I hate cold, I hate cold... nesse frio não dá nem pra tomar uma Water on the rocks direito!"',
      `Mauhe: "O Vó-Drive? Que Vó-Drive?! Eu não sei de nada não... mas convenhamos, apresentar trabalho chamado 'Why should you like the cold?' na minha aula foi sacanagem pura!"`,
      'Mauhe: "Tô quase voltando com a tabela da pobreza extrema: R$ 5 pra mexer no celular, R$ 10 pra ficar fora da sala, R$ 10 pra tirar R — melhor custo-benefício — e R$ 50 pelo MB!"',
      'Mauhe: "Naquela festa no Império Romano com o Bruno, eu só pedi uma água fresca com gelo em inglês e o garçom não entendeu nada! Ninguém sabe falar água fresca em inglês naquela época, por isso Roma caiu!"',
      'Mauhe: "A Moana ainda vai me ajudar a sair dessa pindaíba... enquanto isso, passa o controle aí que eu vou dar outro Fatality no Monark!"',
    ];
    const mhQuote = pickNonRepeatingLine(mauheLines, "_lastMauheLine");
    npcDialogue.textContent = state.isCrazy
      ? `${mhQuote}\n\n🤡 Alyffer Coringando: "${state.currentCoringaLine}"`
      : mhQuote;

    npcActionBtn.textContent = "Puxar outro papo";
    npcActionBtn.disabled = false;
    npcActionBtn.onclick = () => {
      sfx.play("chuckle");
      renderNpcModal();
    };
  } else if (currentNpcId === "silvio") {
    npcTag.textContent = "ETECAMP • PROGRAMA DO SILVIO";
    npcName.textContent = "Silvio Santos";
    const silvioLines = ["Posso perguntar?", "Maa hooiiii!"];
    const lastIdx = typeof window._lastSilvioIdx === "number" ? window._lastSilvioIdx : -1;
    const nextIdx = lastIdx === 0 ? 1 : 0;
    window._lastSilvioIdx = nextIdx;
    npcDialogue.textContent = `Silvio Santos: "${silvioLines[nextIdx]}"`;

    npcActionBtn.textContent = "Falar de novo";
    npcActionBtn.disabled = false;
    npcActionBtn.onclick = () => {
      sfx.play("chuckle");
      const canSilvioThrow = typeof silvioEntity !== "undefined" && silvioEntity && (silvioEntity.throwCd || 0) <= 0;
      if (canSilvioThrow && Math.random() < 0.2 && typeof silvioThrowMoneyAtPlayer === "function") {
        silvioEntity.throwCd = 28.0 + Math.random() * 14.0;
        closeNpcModal();
        silvioThrowMoneyAtPlayer();
      } else {
        renderNpcModal();
      }
    };
  } else if (currentNpcId === "francelino") {
    npcTag.textContent = "BURACO EMBAIXO DA ESTAÇÃO • EX-PROF. DE MATEMÁTICA";
    npcName.textContent = "Francelino (Pica-Pau)";
    const fQuote = francelinoLastAnswer || pickNonRepeatingLine(FRANCELINO_LINES, "_lastFrancelinoLine");
    francelinoLastAnswer = "";
    npcDialogue.textContent = state.isCrazy
      ? `${fQuote}\n\n🤡 Alyffer Coringando: "${state.currentCoringaLine}"`
      : fQuote;

    if (kaioShopBox) {
      kaioShopBox.classList.remove("hidden");
      kaioShopBox.innerHTML = `
        <div class="kaio-shop-header">🐦 Pergunte Matemática pro Francelino (Pica-Pau)</div>
        <div style="display:flex;gap:6px">
          <input id="francelinoMathInput" class="tabua-input" type="text" placeholder="Digite uma conta (ex: 2 + 2)..." />
          <button id="francelinoAskBtn" type="button" class="mini-btn green">Perguntar</button>
        </div>
      `;
      const fInp = kaioShopBox.querySelector("#francelinoMathInput");
      const fBtn = kaioShopBox.querySelector("#francelinoAskBtn");
      const runFrancelinoAsk = (qText) => {
        francelinoLastAnswer = solveFrancelinoWrongMath(qText);
        sfx.play("chuckle");
        renderNpcModal();
      };
      if (fBtn && fInp) {
        fBtn.addEventListener("click", () => runFrancelinoAsk(fInp.value));
        fInp.addEventListener("keydown", (ev) => {
          if (ev.key === "Enter") {
            ev.preventDefault();
            runFrancelinoAsk(fInp.value);
          }
        });
      }
    }

    npcActionBtn.textContent = "Conversar com Francelino (+20% Insanidade)";
    npcActionBtn.disabled = false;
    npcActionBtn.onclick = () => {
      const wasCrazy = state.isCrazy;
      francelinoLastAnswer = "";
      addInsanity(20);
      if (!state.isCrazy) {
        showToast("🐦", "FRANCELINO (PICA-PAU)", `+20% Insanidade (${state.insanity}%)! Conta impossível num slide animado!`);
      } else if (wasCrazy) {
        showToast("🤡", "ALYFFER CORINGANDO!", state.currentCoringaLine);
      }
      renderNpcModal();
    };
  }
}

// Calendar & Bus 402 Modal Logic
function openCalendarModal() {
  if (state.isSleeping || state.mode === "dead" || state.mode === "start") return;
  clearActiveInputs();
  closeAllModals();
  state.mode = "modal";
  renderCalendarModal();
  calendarModal.classList.remove("hidden");
}

function closeCalendarModal() {
  calendarModal.classList.add("hidden");
  state.mode = "playing";
}

function renderCalendarModal() {
  const cal = getCalendarInfo(state.day);
  calendarMonthTitle.textContent = `${cal.monthName} • Ano ${cal.year} (Dia ${state.day})`;

  const nowText = formatHHMM(state.dayMinutes);
  const workStatus = isAfterWorkHours()
    ? "🌙 Expediente encerrado (após 19:00 — vá dormir!)"
    : "☀️ Expediente ativo (trabalho permitido até 19:00)";
  calendarSummaryLine.innerHTML = `Hoje é <strong>${cal.weekdayFull}, ${String(cal.dayOfMonth).padStart(2, "0")} de ${cal.monthName}</strong> • Hora: <strong>${nowText}</strong> • Clima: <strong>${state.isRainy ? "Chuvoso 🌧️" : "Ensolarado ☀️"}</strong> • ${workStatus}`;

  calendarGrid.innerHTML = "";
  for (let i = 0; i < cal.firstDayOfMonthWeek; i++) {
    const empty = document.createElement("div");
    empty.className = "cal-cell empty";
    calendarGrid.appendChild(empty);
  }
  for (let d = 1; d <= cal.daysInMonth; d++) {
    const dow = (cal.firstDayOfMonthWeek + d - 1) % 7;
    const isWeekend = dow === 0 || dow === 6;
    const isToday = d === cal.dayOfMonth;
    const isPast = d < cal.dayOfMonth;
    const cell = document.createElement("div");
    cell.className = `cal-cell${isWeekend ? " weekend" : ""}${isPast ? " past" : ""}${isToday ? " today" : ""}`;
    const tagText = isToday
      ? state.isRainy
        ? "🌧️ Hoje"
        : "☀️ Hoje"
      : dow === 6
        ? "🚌 Sáb"
        : dow === 0
          ? "🚌 Dom"
          : "";
    cell.innerHTML = `<span class="cal-num">${d}</span><span class="cal-tag">${tagText}</span>`;
    calendarGrid.appendChild(cell);
  }

  busScheduleTitle.textContent = `🚌 Linha 402 — Horários Oficiais JundMob (${cal.scheduleLabel})`;
  const pauStatus = getBus402Status("pauArcado");
  const termStatus = getBus402Status("terminal");

  if (state.isRainy) {
    busStatusBanner.className = "bus-status-banner blocked";
    busStatusBanner.textContent = "🌧️ Dia chuvoso em Pau Arcado! O Ônibus 402 não circula hoje.";
  } else if (pauStatus.available || termStatus.available) {
    busStatusBanner.className = "bus-status-banner available";
    const parts = [];
    if (pauStatus.available) parts.push(`Pau Arcado: NO PONTO (${pauStatus.activeTime})`);
    if (termStatus.available) parts.push(`Terminal CLP: NO PONTO (${termStatus.activeTime})`);
    busStatusBanner.textContent = `✅ Ônibus 402 disponível agora! ${parts.join(" • ")}`;
  } else {
    busStatusBanner.className = "bus-status-banner";
    const nextP = pauStatus.nextTime ? `${pauStatus.nextTime} (em ${pauStatus.minsUntilNext}m)` : "amanhã";
    const nextT = termStatus.nextTime ? `${termStatus.nextTime} (em ${termStatus.minsUntilNext}m)` : "amanhã";
    busStatusBanner.textContent = `⏳ Fora de horário agora (${nowText}). Próximo Pau Arcado: ${nextP} • Próximo Terminal: ${nextT}`;
  }

  function fillTimesGrid(el, statusObj) {
    el.innerHTML = "";
    statusObj.rawList.forEach((label) => {
      const dep = parseHHMM(label);
      const chip = document.createElement("span");
      let cls = "bus-time-chip";
      if (statusObj.activeTime === label && !state.isRainy) {
        cls += " active";
      } else if (statusObj.nextTime === label) {
        cls += " next";
      } else if (dep + BUS_BOARD_AFTER < state.dayMinutes) {
        cls += " past";
      }
      chip.className = cls;
      chip.textContent = label;
      el.appendChild(chip);
    });
  }
  fillTimesGrid(busTimesPauArcado, pauStatus);
  fillTimesGrid(busTimesTerminal, termStatus);
}

// Guide & Titles Modal Logic
function openGuideModal() {
  if (state.isSleeping || state.mode === "dead" || state.mode === "start") return;
  clearActiveInputs();
  closeAllModals();
  state.mode = "modal";
  renderGuideModal();
  guideModal.classList.remove("hidden");
}

function closeGuideModal() {
  guideModal.classList.add("hidden");
  state.mode = "playing";
}

function renderGuideModal() {
  titlesList.innerHTML = "";
  ALL_TITLES.forEach((t) => {
    const unlocked = state.titles.includes(t);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `title-chip ${state.activeTitle === t ? "active" : ""} ${unlocked ? "" : "locked"}`;
    btn.textContent = unlocked ? `🏆 ${t}` : `🔒 ${t}`;
    btn.disabled = !unlocked;
    btn.addEventListener("click", () => {
      if (!unlocked) return;
      state.activeTitle = t;
      if (typeof recalcPlayerMaxHp === "function") recalcPlayerMaxHp(true);
      syncPlayerTitleSkin();
      sfx.play("plant");
      if (t === "Airfryer") {
        showToast("🍟", "SKIN AIRFRYER EQUIPADA!", "Você virou uma Airfryer parada! Clique no título ou aperte G para trocar.");
      } else {
        
      }
      updateHUD();
      renderGuideModal();
      saveGame();
    });
    titlesList.appendChild(btn);
  });

  guideQuestsList.innerHTML = "";
  const questSummaries = [
    {
      npc: "Félix (Sala 1AI • ETECAMP)",
      done: state.felixStep >= FELIX_QUESTS.length,
      current: FELIX_QUESTS[Math.min(state.felixStep, FELIX_QUESTS.length - 1)],
      stepText: `${state.felixStep}/${FELIX_QUESTS.length}`,
    },
    {
      npc: "Pão (Sala 3AI • ETECAMP)",
      done: state.paoStep >= PAO_QUESTS.length,
      current: PAO_QUESTS[Math.min(state.paoStep, PAO_QUESTS.length - 1)],
      stepText: `${state.paoStep}/${PAO_QUESTS.length}`,
    },
  ];
  questSummaries.forEach((qs) => {
    const row = document.createElement("div");
    row.className = "row-card";
    row.innerHTML = `
      <div class="row-info">
        <span class="row-emoji">${qs.done ? "✅" : "🎯"}</span>
        <div>
          <div class="row-title">${qs.npc} (${qs.stepText})</div>
          <div class="row-sub">${
            qs.done
              ? "Todas as missões concluídas!"
              : `${qs.current.title} — Precisa: <strong>${qs.current.reqLabel}</strong> → Título <strong>"${qs.current.rewardTitle}"</strong>`
          }</div>
        </div>
      </div>
    `;
    guideQuestsList.appendChild(row);
  });
}

